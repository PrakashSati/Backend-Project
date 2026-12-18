import { z } from 'zod';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Member from '../models/Member.js';
import Membership from '../models/Membership.js';
import Card from '../models/Card.js';
import ApiError, { asyncHandler } from '../utils/ApiError.js';
import { gst, PHYSICAL_CARD_FEE_PAISE } from '../config/business.js';
import {
  createGatewayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  gatewayMode,
} from '../services/payment.service.js';
import { fulfilPaidOrder } from '../services/membership.service.js';
import { sendCardIssuedSms } from '../services/sms.service.js';
import { sendWhatsAppCardUpdate } from '../services/whatsapp.service.js';
import { audit } from '../models/AuditLog.js';

const familySchema = z.object({
  name: z.string().min(1).max(80),
  relation: z.string().min(1).max(30),
  dob: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
});

const checkoutSchema = z.object({
  planId: z.string(),
  physicalCard: z.boolean().optional().default(false),
  familyMembers: z.array(familySchema).optional().default([]),
});

// POST /orders/checkout  — creates a server-priced order + a gateway order.
export const createCheckout = asyncHandler(async (req, res) => {
  const data = checkoutSchema.parse(req.body);

  // KYC must be on file before any purchase — the admin verifies it and then
  // activates the card.
  const kycStatus = req.member.kyc?.status;
  if (kycStatus !== 'submitted' && kycStatus !== 'approved') {
    throw ApiError.forbidden('Please complete your KYC before purchasing a plan', 'KYC_REQUIRED');
  }

  const plan = await Plan.findOne({ _id: data.planId, active: true, deletedAt: null });
  if (!plan) throw ApiError.notFound('Plan not available');

  // Enforce the family cap SERVER-SIDE (primary + dependents ≤ cap).
  const covered = 1 + data.familyMembers.length;
  if (covered > plan.memberCap) {
    throw ApiError.badRequest(
      `The ${plan.name} covers up to ${plan.memberCap} members (including you). Remove ${covered - plan.memberCap} to continue.`,
      'CAP_EXCEEDED'
    );
  }

  // Amount is computed HERE from the plan record. The client never sends a price.
  const physicalFee = data.physicalCard ? PHYSICAL_CARD_FEE_PAISE : 0;
  const totalPaise = plan.pricePaise + physicalFee;
  const { basePaise, taxPaise } = gst.splitInclusive(plan.pricePaise);

  const order = await Order.create({
    member: req.member._id,
    plan: plan._id,
    planKey: plan.key,
    planName: plan.name,
    planValidityDays: plan.validityDays,
    memberCap: plan.memberCap,
    basePaise,
    taxPaise,
    physicalCardFeePaise: physicalFee,
    totalPaise,
    physicalCard: data.physicalCard,
    familyMembers: data.familyMembers.map((f) => ({ ...f, dob: f.dob ? new Date(f.dob) : undefined })),
    status: 'created',
    gateway: gatewayMode,
  });

  const gatewayOrder = await createGatewayOrder({
    amountPaise: totalPaise,
    receipt: String(order._id),
    notes: { planKey: plan.key, memberId: String(req.member._id) },
  });

  order.razorpayOrderId = gatewayOrder.id;
  order.status = 'pending';
  await order.save();

  res.status(201).json({
    success: true,
    data: {
      orderId: order._id,
      gateway: gatewayMode,
      keyId: gatewayOrder.keyId,
      razorpayOrderId: gatewayOrder.id,
      amountPaise: totalPaise,
      amountRupees: totalPaise / 100,
      breakdown: {
        basePaise,
        taxPaise,
        physicalCardFeePaise: physicalFee,
        gstRate: gst.ratePercent,
      },
      prefill: { name: req.member.name, email: req.member.email, contact: req.member.mobile },
    },
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Guest checkout — buy a plan WITHOUT logging in first. Contact + KYC are
// captured on the order; on successful payment the account is auto-created (see
// promoteGuestToMember) and the customer verifies themselves later to sign in.
// ─────────────────────────────────────────────────────────────────────────────
const guestCheckoutSchema = z.object({
  planId: z.string().min(1),
  physicalCard: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((v) => v === true || v === 'true'),
  name: z.string().min(2, 'Enter your full name').max(80),
  // Email is OPTIONAL now — the account can be keyed by mobile instead.
  email: z
    .union([z.string().email('Enter a valid email address'), z.literal('')])
    .optional()
    .transform((v) => (v ? v.toLowerCase() : undefined)),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  // KYC — simplified: no ID type / document, just an optional Aadhaar number.
  dob: z.string().refine((v) => {
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return false;
    const age = (Date.now() - d.getTime()) / 31557600000;
    return age >= 18 && age < 120;
  }, 'Enter a valid date of birth (you must be 18 or older)'),
  gender: z.enum(['male', 'female', 'other']),
  address: z.string().min(5).max(240),
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  aadhaar: z.string().optional(), // validated below (optional, 12 digits)
  // Attribution — how the customer found us (+ agent code when referred).
  heardFrom: z.union([z.enum(['agent', 'online', 'friend', 'others']), z.literal('')]).optional(),
  agentCode: z.string().max(60).optional(),
  familyMembers: z.string().optional(), // JSON string (multipart)
});

// POST /orders/guest-checkout  (multipart form fields) — public.
export const createGuestCheckout = asyncHandler(async (req, res) => {
  const data = guestCheckoutSchema.parse(req.body);

  // Aadhaar is optional, but if given it must be a 12-digit number.
  const aadhaar = (data.aadhaar || '').replace(/\D/g, '');
  if (aadhaar && !/^\d{12}$/.test(aadhaar)) {
    throw ApiError.badRequest('Aadhaar must be a 12-digit number', 'BAD_AADHAAR');
  }
  // If they came via an agent, the reference code is required.
  if (data.heardFrom === 'agent' && !(data.agentCode || '').trim()) {
    throw ApiError.badRequest('Agent reference code is required', 'AGENT_CODE_REQUIRED');
  }

  let familyMembers = [];
  if (data.familyMembers) {
    try {
      familyMembers = z.array(familySchema).parse(JSON.parse(data.familyMembers));
    } catch {
      throw ApiError.badRequest('Invalid family member details', 'BAD_FAMILY');
    }
  }

  const plan = await Plan.findOne({ _id: data.planId, active: true, deletedAt: null });
  if (!plan) throw ApiError.notFound('Plan not available');

  const covered = 1 + familyMembers.length;
  if (covered > plan.memberCap) {
    throw ApiError.badRequest(
      `The ${plan.name} covers up to ${plan.memberCap} members (including you). Remove ${covered - plan.memberCap} to continue.`,
      'CAP_EXCEEDED'
    );
  }

  const physicalFee = data.physicalCard ? PHYSICAL_CARD_FEE_PAISE : 0;
  const totalPaise = plan.pricePaise + physicalFee;
  const { basePaise, taxPaise } = gst.splitInclusive(plan.pricePaise);

  const order = await Order.create({
    // No member yet — the guest snapshot is promoted on payment.
    guest: {
      name: data.name,
      email: data.email, // already lowercased or undefined
      mobile: data.mobile,
      kyc: {
        fullName: data.name,
        dob: new Date(data.dob),
        gender: data.gender,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        aadhaar: aadhaar || undefined,
        docImage: req.file ? req.file.filename : undefined,
      },
      source: {
        heardFrom: data.heardFrom || undefined,
        agentCode: data.heardFrom === 'agent' ? (data.agentCode || '').trim() : undefined,
      },
    },
    plan: plan._id,
    planKey: plan.key,
    planName: plan.name,
    planValidityDays: plan.validityDays,
    memberCap: plan.memberCap,
    basePaise,
    taxPaise,
    physicalCardFeePaise: physicalFee,
    totalPaise,
    physicalCard: data.physicalCard,
    familyMembers: familyMembers.map((f) => ({ ...f, dob: f.dob ? new Date(f.dob) : undefined })),
    status: 'created',
    gateway: gatewayMode,
  });

  const gatewayOrder = await createGatewayOrder({
    amountPaise: totalPaise,
    receipt: String(order._id),
    notes: { planKey: plan.key, guestEmail: data.email || '', guestMobile: data.mobile },
  });

  order.razorpayOrderId = gatewayOrder.id;
  order.status = 'pending';
  await order.save();

  res.status(201).json({
    success: true,
    data: {
      orderId: order._id,
      gateway: gatewayMode,
      keyId: gatewayOrder.keyId,
      razorpayOrderId: gatewayOrder.id,
      amountPaise: totalPaise,
      amountRupees: totalPaise / 100,
      prefill: { name: data.name, email: data.email, contact: data.mobile },
    },
  });
});

// Promotes a paid guest order into a real Member account. Email is now optional,
// so we find-or-create by email when present, otherwise by mobile. Idempotent: a
// second call for the same guest reuses the account.
async function promoteGuestToMember(order) {
  const g = order.guest || {};
  const email = (g.email || '').toLowerCase();
  const mobile = g.mobile || '';

  let member = email
    ? await Member.findOne({ email })
    : mobile
      ? await Member.findOne({ mobile })
      : null;

  if (!member) {
    // The schema still requires a unique email. Use the real one if given;
    // otherwise synthesise a private placeholder from the mobile — the customer
    // can add a real email later from their profile.
    const accountEmail = email || `m${mobile}@guest.arogyabachat.in`;
    member = new Member({ name: g.name, email: accountEmail, status: 'pending_verification', emailVerified: false });
    if (mobile && !(await Member.findOne({ mobile }))) member.mobile = mobile;
  } else {
    if (g.name) member.name = g.name;
    if (!member.mobile && mobile && !(await Member.findOne({ mobile, _id: { $ne: member._id } }))) {
      member.mobile = mobile;
    }
  }

  // Apply the submitted KYC unless this account is already verified.
  if (member.kyc?.status !== 'approved' && g.kyc) {
    const k = g.kyc;
    member.kyc = {
      status: 'submitted',
      fullName: k.fullName,
      dob: k.dob,
      gender: k.gender,
      address: k.address,
      city: k.city,
      state: k.state,
      pincode: k.pincode,
      aadhaar: k.aadhaar,
      docImage: k.docImage,
      submittedAt: new Date(),
    };
  }

  // Record attribution (how they heard about us + agent code).
  if (g.source && (g.source.heardFrom || g.source.agentCode)) {
    member.source = { heardFrom: g.source.heardFrom, agentCode: g.source.agentCode };
  }

  await member.save();
  return member;
}

// Shared fulfilment used by both the browser-confirm and the webhook paths.
async function markPaidAndFulfil(order, { paymentId, signature }) {
  if (order.status === 'paid') {
    return { order }; // idempotent — already done
  }
  order.status = 'paid';
  order.razorpayPaymentId = paymentId;
  order.razorpaySignature = signature;
  order.paidAt = new Date();

  // Guest order: payment == purchase == account creation.
  if (!order.member) {
    const promoted = await promoteGuestToMember(order);
    order.member = promoted._id;
  }
  await order.save();

  const member = await Member.findById(order.member);
  const { card, membership, alreadyFulfilled } = await fulfilPaidOrder(order, member);

  // Thank-you SMS + WhatsApp with the freshly issued card — first fulfilment
  // only, fire-and-forget so a delivery hiccup never fails the paid order.
  // (Both no-op to a console log until their gateway creds are configured.)
  if (!alreadyFulfilled) {
    sendCardIssuedSms(member, card, order.planName);
    sendWhatsAppCardUpdate(member.mobile || order.guest?.mobile, { name: member.name, planName: order.planName, cardId: card?.cardId, statusLine: 'is issued — activation pending verification', verifyToken: card?.verifyToken });
  }

  await audit({
    actor: member._id,
    actorLabel: member.name,
    action: 'order.paid',
    targetType: 'Order',
    targetId: String(order._id),
    meta: { amount: order.totalPaise / 100, cardId: card?.cardId },
  });

  return { order, card, membership };
}

// POST /orders/:id/confirm  — browser callback after checkout.
// The signature is verified; but the WEBHOOK remains the true source of record.
export const confirmPayment = asyncHandler(async (req, res) => {
  const { razorpayPaymentId, razorpaySignature } = z
    .object({
      razorpayPaymentId: z.string().optional(),
      razorpaySignature: z.string().optional(),
    })
    .parse(req.body);

  const order = await Order.findOne({ _id: req.params.id, member: req.member._id });
  if (!order) throw ApiError.notFound('Order not found');
  if (order.status === 'paid') {
    return res.json({ success: true, message: 'Already confirmed', data: { orderId: order._id } });
  }

  const valid = verifyPaymentSignature({
    orderId: order.razorpayOrderId,
    paymentId: razorpayPaymentId || `mock_pay_${order._id}`,
    signature: razorpaySignature,
  });
  if (!valid) throw ApiError.badRequest('Payment verification failed', 'SIGNATURE_INVALID');

  await markPaidAndFulfil(order, {
    paymentId: razorpayPaymentId || `mock_pay_${order._id}`,
    signature: razorpaySignature || 'mock',
  });

  res.json({ success: true, message: 'Payment confirmed, card issued', data: { orderId: order._id } });
});

// POST /orders/:id/guest-confirm  — public browser callback for guest checkout.
// No auth: the Razorpay signature (or mock) is the proof of payment. Creates the
// account and returns the freshly issued card summary for the success screen.
export const confirmGuestPayment = asyncHandler(async (req, res) => {
  const { razorpayPaymentId, razorpaySignature } = z
    .object({
      razorpayPaymentId: z.string().optional(),
      razorpaySignature: z.string().optional(),
    })
    .parse(req.body);

  const order = await Order.findById(req.params.id);
  if (!order) throw ApiError.notFound('Order not found');

  let result = {};
  if (order.status !== 'paid') {
    const valid = verifyPaymentSignature({
      orderId: order.razorpayOrderId,
      paymentId: razorpayPaymentId || `mock_pay_${order._id}`,
      signature: razorpaySignature,
    });
    if (!valid) throw ApiError.badRequest('Payment verification failed', 'SIGNATURE_INVALID');

    result = await markPaidAndFulfil(order, {
      paymentId: razorpayPaymentId || `mock_pay_${order._id}`,
      signature: razorpaySignature || 'mock',
    });
  }

  // Resolve the card + account for the confirmation screen.
  const membership = await Membership.findOne({ order: order._id });
  const card = result.card || (membership ? await Card.findOne({ membership: membership._id }) : null);
  const member = order.member ? await Member.findById(order.member) : null;

  res.json({
    success: true,
    message: 'Payment confirmed, card issued',
    data: {
      orderId: order._id,
      email: member?.email,
      name: member?.name,
      card: card
        ? { cardId: card.cardId, planName: card.planName, holderName: card.holderName, status: 'pending' }
        : null,
    },
  });
});

// POST /orders/webhook  — Razorpay server-to-server (raw body). Idempotent.
export const razorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const raw = req.rawBody || JSON.stringify(req.body);
  if (!verifyWebhookSignature(raw, signature)) {
    throw ApiError.badRequest('Invalid webhook signature', 'WEBHOOK_INVALID');
  }

  const event = req.body?.event;
  if (event === 'payment.captured' || event === 'order.paid') {
    const entity = req.body.payload?.payment?.entity || {};
    const order = await Order.findOne({ razorpayOrderId: entity.order_id });
    if (order) await markPaidAndFulfil(order, { paymentId: entity.id, signature: 'webhook' });
  }
  // Always 200 quickly so Razorpay doesn't retry a handled event.
  res.json({ success: true });
});
