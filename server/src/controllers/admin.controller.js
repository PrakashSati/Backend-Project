import { z } from 'zod';
import Member from '../models/Member.js';
import Plan from '../models/Plan.js';
import Order from '../models/Order.js';
import Membership from '../models/Membership.js';
import Card from '../models/Card.js';
import Enquiry from '../models/Enquiry.js';
import Partner from '../models/Partner.js';
import path from 'node:path';
import ApiError, { asyncHandler } from '../utils/ApiError.js';
import { audit } from '../models/AuditLog.js';
import { slugify } from '../utils/ids.js';
import { cardQrDataUrl, fulfilPaidOrder } from '../services/membership.service.js';
import { sendEmail } from '../services/email.service.js';
import { cardActivatedEmail, cardSuspendedEmail } from '../services/emailTemplates.js';
import { sendWhatsAppCardUpdate } from '../services/whatsapp.service.js';
import { gst, PHYSICAL_CARD_FEE_PAISE } from '../config/business.js';
import { createGatewayOrder, verifyPaymentSignature, gatewayMode } from '../services/payment.service.js';
import env from '../config/env.js';
import { removePartnerImageFiles } from './partner.controller.js';

// A synthesised mobile/guest placeholder email — never send real mail to these.
const isPlaceholderEmail = (e) =>
  /@(mobile|guest)\.arogyabachat\.in$/i.test(String(e || ''));

// Builds a { $gte, $lte } createdAt filter from ?from & ?to (ISO dates). `to`
// is treated as the END of that day so a single-day range includes everything.
function dateRange(from, to) {
  const r = {};
  if (from) { const d = new Date(from); if (!Number.isNaN(d.getTime())) r.$gte = d; }
  if (to) { const d = new Date(to); if (!Number.isNaN(d.getTime())) { d.setHours(23, 59, 59, 999); r.$lte = d; } }
  return Object.keys(r).length ? r : null;
}

// UTC YYYY-MM-DD keys for the last n days (oldest first).
function lastNDayKeys(n) {
  const keys = [];
  for (let i = n - 1; i >= 0; i--) keys.push(new Date(Date.now() - i * 86400000).toISOString().slice(0, 10));
  return keys;
}

// GET /admin/stats — dashboard (A2). All counts live from the DB, plus 30-day
// trend series for the charts.
export const stats = asyncHandler(async (_req, res) => {
 const dayKeys = lastNDayKeys(30);
 const sinceKey = dayKeys[0];
 const since = new Date(`${sinceKey}T00:00:00.000Z`);

 const [totalMembers, activeMembers, deactivated, paidOrders, partners, newEnquiries, revenueAgg, byPlan, signupAgg, revAgg] =
 await Promise.all([
 Member.countDocuments({ role: 'member' }),
 Member.countDocuments({ role: 'member', status: 'active' }),
 Member.countDocuments({ role: 'member', status: 'deactivated' }),
 Order.countDocuments({ status: 'paid' }),
 Partner.countDocuments({ active: true }),
 Enquiry.countDocuments({ status: 'new' }),
 Order.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalPaise' } } }]),
 Membership.aggregate([{ $group: { _id: '$planName', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
 // New members per day (last 30d)
 Member.aggregate([
 { $match: { role: 'member', createdAt: { $gte: since } } },
 { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
 ]),
 // Revenue + paid orders per day (last 30d), by payment date
 Order.aggregate([
 { $match: { status: 'paid' } },
 { $addFields: { day: { $dateToString: { format: '%Y-%m-%d', date: { $ifNull: ['$paidAt', '$createdAt'] } } } } },
 { $match: { day: { $gte: sinceKey } } },
 { $group: { _id: '$day', amount: { $sum: '$totalPaise' }, orders: { $sum: 1 } } },
 ]),
 ]);

 const signupMap = Object.fromEntries(signupAgg.map((s) => [s._id, s.count]));
 const revMap = Object.fromEntries(revAgg.map((r) => [r._id, r]));
 const signupsSeries = dayKeys.map((date) => ({ date, count: signupMap[date] || 0 }));
 const revenueSeries = dayKeys.map((date) => ({
 date,
 amount: (revMap[date]?.amount || 0) / 100,
 orders: revMap[date]?.orders || 0,
 }));

 res.json({
 success: true,
 data: {
 totalMembers,
 activeMembers,
 deactivatedMembers: deactivated,
 paidOrders,
 partners,
 newEnquiries,
 revenueRupees: (revenueAgg[0]?.total || 0) / 100,
 membersByPlan: byPlan.map((b) => ({ plan: b._id || 'None', count: b.count })),
 signupsSeries,
 revenueSeries,
 },
 });
});

// GET /admin/members
export const listMembers = asyncHandler(async (req, res) => {
 const { q, status, kyc, page = 1, limit = 15 } = req.query;
 const filter = { role: 'member' };
 if (status) filter.status = status;
 // KYC filter — 'none' also matches legacy members with no kyc field yet.
 if (kyc === 'none') filter['kyc.status'] = { $in: ['none', null] };
 else if (kyc) filter['kyc.status'] = kyc;
 if (q) {
 const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
 const or = [{ name: rx }, { email: rx }, { mobile: rx }];
 // Also let admins search by CARD NUMBER → resolve it to the owning member.
 const cards = await Card.find({ cardId: rx }).select('member').limit(50);
 if (cards.length) or.push({ _id: { $in: cards.map((c) => c.member).filter(Boolean) } });
 filter.$or = or;
 }
 const dr = dateRange(req.query.from, req.query.to);
 if (dr) filter.createdAt = dr;
 const perPage = Math.min(Number(limit) || 15, 50);
 const skip = (Math.max(Number(page) || 1, 1) - 1) * perPage;

 const [members, total] = await Promise.all([
 Member.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage),
 Member.countDocuments(filter),
 ]);

 res.json({
 success: true,
 data: { members: members.map((m) => m.toPublic()), total, page: Number(page), pages: Math.ceil(total / perPage) },
 });
});

// GET /admin/members/:id
export const getMember = asyncHandler(async (req, res) => {
 const member = await Member.findById(req.params.id);
 if (!member || member.role !== 'member') throw ApiError.notFound('Member not found');
 const [membership, orders, card] = await Promise.all([
 Membership.findOne({ member: member._id }).sort({ createdAt: -1 }),
 Order.find({ member: member._id }).sort({ createdAt: -1 }),
 Card.findOne({ member: member._id }).sort({ createdAt: -1 }),
 ]);

 // Full card view so admin can render + download/share the exact same card the
 // member sees (QR included). A deactivated account suspends the card.
 let cardView = null;
 if (card) {
 let cardStatus = membership ? membership.effectiveStatus() : 'expired';
 if (member.status === 'deactivated') cardStatus = 'suspended';
 const verifyUrl = `${env.clientOrigin}/verify/${card.verifyToken}`;
 cardView = {
 cardId: card.cardId,
 validThru: card.validThru,
 holderName: card.holderName,
 planName: card.planName,
 coveredCount: card.coveredCount,
 design: card.design || 'emerald',
 status: cardStatus,
 verifyUrl,
 qr: await cardQrDataUrl(verifyUrl),
 };
 }

 res.json({
 success: true,
 data: {
 member: member.toPublic(),
 kyc: member.kyc && member.kyc.status !== 'none'
 ? {
 status: member.kyc.status,
 fullName: member.kyc.fullName,
 dob: member.kyc.dob,
 gender: member.kyc.gender,
 address: member.kyc.address,
 city: member.kyc.city,
 state: member.kyc.state,
 pincode: member.kyc.pincode,
 aadhaar: member.kyc.aadhaar,
 idType: member.kyc.idType,
 idNumber: member.kyc.idNumber,
 hasDocument: Boolean(member.kyc.docImage),
 submittedAt: member.kyc.submittedAt,
 reviewedAt: member.kyc.reviewedAt,
 rejectReason: member.kyc.rejectReason,
 }
 : null,
 source: member.source && (member.source.heardFrom || member.source.agentCode)
 ? { heardFrom: member.source.heardFrom, agentCode: member.source.agentCode }
 : null,
 membership: membership && {
 id: membership._id,
 planName: membership.planName,
 status: membership.effectiveStatus(),
 rawStatus: membership.status,
 validThru: membership.validThru,
 familyMembers: membership.familyMembers,
 },
 card: cardView,
 orders: orders.map((o) => ({
 id: o._id,
 planName: o.planName,
 totalRupees: o.totalPaise / 100,
 status: o.status,
 createdAt: o.createdAt,
 })),
 },
 });
});

// PATCH /admin/members/:id — edit basic profile fields (name, mobile, email).
// Adding a mobile here lets the member receive the WhatsApp card notification.
export const updateMember = asyncHandler(async (req, res) => {
 const data = z
 .object({
 name: z.string().trim().min(1).max(120).optional(),
 mobile: z.string().trim().optional(),
 email: z.string().trim().email('Enter a valid email').optional().or(z.literal('')),
 })
 .parse(req.body);

 const member = await Member.findById(req.params.id);
 if (!member || member.role !== 'member') throw ApiError.notFound('Member not found');

 if (data.name !== undefined) {
 member.name = data.name;
 // Keep the already-issued card's holder name in sync with the edited name.
 await Card.updateMany({ member: member._id }, { $set: { holderName: data.name } });
 }

 if (data.mobile !== undefined) {
 const m = data.mobile.replace(/\D/g, '');
 if (m) {
 if (!/^[6-9]\d{9}$/.test(m)) throw ApiError.badRequest('Enter a valid 10-digit mobile number', 'BAD_MOBILE');
 const clash = await Member.findOne({ mobile: m, _id: { $ne: member._id } });
 if (clash) throw ApiError.badRequest('Another member already uses this mobile number', 'MOBILE_TAKEN');
 member.mobile = m;
 } else {
 member.mobile = undefined;
 }
 }

 if (data.email !== undefined && data.email) {
 const e = data.email.toLowerCase();
 const clash = await Member.findOne({ email: e, _id: { $ne: member._id } });
 if (clash) throw ApiError.badRequest('Another member already uses this email', 'EMAIL_TAKEN');
 member.email = e;
 }

 await member.save();
 await audit({ actor: req.member._id, actorLabel: req.member.name, action: 'member.update', targetType: 'Member', targetId: String(member._id), meta: {} });
 res.json({ success: true, message: 'Member updated', data: { member: member.toPublic() } });
});

// PATCH /admin/members/:id/status — activate / deactivate (A3)
export const setMemberStatus = asyncHandler(async (req, res) => {
 const { status, reason } = z
.object({ status: z.enum(['active', 'deactivated']), reason: z.string().max(200).optional() })
.parse(req.body);

 const member = await Member.findById(req.params.id);
 if (!member || member.role !== 'member') throw ApiError.notFound('Member not found');

 member.status = status;
 await member.save();

 // Deactivation must have teeth: suspend the live membership so the card
 // verifies SUSPENDED at partner hospitals.
 await Membership.updateMany(
 { member: member._id, status: { $in: ['active', 'suspended'] } },
 { status: status === 'deactivated' ? 'suspended' : 'active' }
 );

 // Notify the member their card was suspended / reactivated (email if real +
 // WhatsApp when configured). Fire-and-forget — never fail the status change.
 const card = await Card.findOne({ member: member._id }).sort({ createdAt: -1 });
 if (card) {
 const real = member.email && !isPlaceholderEmail(member.email);
 if (status === 'deactivated') {
 if (real) { const m = cardSuspendedEmail({ name: member.name, cardId: card.cardId, reason }); sendEmail(member.email, m.subject, m.text, m.html); }
 sendWhatsAppCardUpdate(member.mobile, { name: member.name, planName: card.planName, cardId: card.cardId, statusLine: 'has been SUSPENDED', verifyToken: card.verifyToken });
 } else {
 if (real) { const m = cardActivatedEmail({ name: member.name, planName: card.planName, cardId: card.cardId, validThru: card.validThru }); sendEmail(member.email, m.subject, m.text, m.html); }
 sendWhatsAppCardUpdate(member.mobile, { name: member.name, planName: card.planName, cardId: card.cardId, statusLine: 'is ACTIVE again', verifyToken: card.verifyToken });
 }
 }

 await audit({
 actor: req.member._id,
 actorLabel: req.member.name,
 action: status === 'deactivated' ? 'member.deactivate' : 'member.activate',
 targetType: 'Member',
 targetId: String(member._id),
 meta: { reason },
 });

 res.json({ success: true, message: `Member ${status}`, data: { member: member.toPublic() } });
});

// POST /admin/members/:id/kyc — approve (auto-activates a pending card) / reject.
export const reviewKyc = asyncHandler(async (req, res) => {
 const { action, reason } = z
 .object({ action: z.enum(['approve', 'reject']), reason: z.string().max(300).optional() })
 .parse(req.body);

 const member = await Member.findById(req.params.id);
 if (!member || member.role !== 'member') throw ApiError.notFound('Member not found');
 if (!member.kyc?.status || member.kyc.status === 'none') throw ApiError.badRequest('No KYC submitted yet', 'NO_KYC');

 member.kyc.status = action === 'approve' ? 'approved' : 'rejected';
 member.kyc.reviewedAt = new Date();
 member.kyc.rejectReason = action === 'reject' ? reason || 'Details could not be verified' : undefined;
 await member.save();

 // Approving KYC activates any card waiting on verification.
 let activated = 0;
 if (action === 'approve') {
 const r = await Membership.updateMany(
 { member: member._id, status: 'pending_activation' },
 { status: 'active' }
 );
 activated = r.modifiedCount;

 // Tell the member their card is live — email (if a real one) + WhatsApp
 // (no-op until its creds are configured). Fire-and-forget: a delivery
 // hiccup must never fail the approval.
 if (activated) {
 const card = await Card.findOne({ member: member._id }).sort({ createdAt: -1 });
 if (card) {
 if (member.email && !isPlaceholderEmail(member.email)) {
 const mail = cardActivatedEmail({ name: member.name, planName: card.planName, cardId: card.cardId, validThru: card.validThru });
 sendEmail(member.email, mail.subject, mail.text, mail.html);
 }
 sendWhatsAppCardUpdate(member.mobile, { name: member.name, planName: card.planName, cardId: card.cardId, statusLine: 'is now ACTIVE', verifyToken: card.verifyToken });
 }
 }
 }

 await audit({
 actor: req.member._id,
 actorLabel: req.member.name,
 action: `kyc.${action}`,
 targetType: 'Member',
 targetId: String(member._id),
 meta: { reason, activated },
 });

 res.json({
 success: true,
 message: action === 'approve' ? `KYC approved${activated ? ' — card activated' : ''}` : 'KYC rejected',
 data: { member: member.toPublic() },
 });
});

// DELETE /admin/members/:id — permanently removes a member and ALL their data
// (memberships, cards, orders). Admin accounts are protected.
export const deleteMember = asyncHandler(async (req, res) => {
 const member = await Member.findById(req.params.id);
 if (!member) throw ApiError.notFound('Member not found');
 if (member.role === 'admin') throw ApiError.badRequest('Admin accounts cannot be deleted', 'CANNOT_DELETE_ADMIN');

 await Promise.all([
 Membership.deleteMany({ member: member._id }),
 Card.deleteMany({ member: member._id }),
 Order.deleteMany({ member: member._id }),
 ]);
 await member.deleteOne();

 await audit({
 actor: req.member._id,
 actorLabel: req.member.name,
 action: 'member.deleted',
 targetType: 'Member',
 targetId: String(member._id),
 meta: { name: member.name, email: member.email },
 });

 res.json({ success: true, message: 'Member and all their data deleted' });
});

// PATCH /admin/memberships/:id/status — manual card activate / suspend.
export const setMembershipStatus = asyncHandler(async (req, res) => {
 const { status, reason } = z
 .object({ status: z.enum(['active', 'suspended']), reason: z.string().max(300).optional() })
 .parse(req.body);

 const membership = await Membership.findById(req.params.id);
 if (!membership) throw ApiError.notFound('Membership not found');

 membership.status = status;
 await membership.save();

 // Notify the member — email (if real) + WhatsApp with the card PDF. Same as the
 // other activate/suspend paths. Fire-and-forget: delivery never fails the change.
 const member = await Member.findById(membership.member);
 const card = await Card.findOne({ membership: membership._id });
 if (member && card) {
 const real = member.email && !isPlaceholderEmail(member.email);
 if (status === 'active') {
 if (real) { const m = cardActivatedEmail({ name: member.name, planName: card.planName, cardId: card.cardId, validThru: card.validThru }); sendEmail(member.email, m.subject, m.text, m.html); }
 sendWhatsAppCardUpdate(member.mobile, { name: member.name, planName: card.planName, cardId: card.cardId, statusLine: 'is now ACTIVE', verifyToken: card.verifyToken });
 } else {
 if (real) { const m = cardSuspendedEmail({ name: member.name, cardId: card.cardId, reason }); sendEmail(member.email, m.subject, m.text, m.html); }
 sendWhatsAppCardUpdate(member.mobile, { name: member.name, planName: card.planName, cardId: card.cardId, statusLine: 'has been SUSPENDED', verifyToken: card.verifyToken });
 }
 }

 await audit({
 actor: req.member._id,
 actorLabel: req.member.name,
 action: status === 'active' ? 'card.activate' : 'card.suspend',
 targetType: 'Membership',
 targetId: String(membership._id),
 meta: { reason },
 });

 res.json({ success: true, message: status === 'active' ? 'Card activated' : 'Card suspended', data: { status: membership.effectiveStatus() } });
});

// ── Plans CRUD (A1) ──────────────────────────────────────────────────────────
const planInput = z.object({
 key: z.string().min(2).max(20),
 name: z.string().min(2).max(60),
 tagline: z.string().max(120).optional(),
 priceRupees: z.number().min(0),
 validityDays: z.number().int().min(1).default(365),
 memberCap: z.number().int().min(1),
 features: z.array(z.string()).default([]),
 highlight: z.boolean().default(false),
 order: z.number().int().default(0),
 active: z.boolean().default(true),
});

export const listAllPlans = asyncHandler(async (req, res) => {
 const filter = { deletedAt: null };
 const dr = dateRange(req.query.from, req.query.to);
 if (dr) filter.createdAt = dr;
 const plans = await Plan.find(filter).sort({ order: 1 });
 res.json({ success: true, data: plans.map((p) => p.toPublic()) });
});

export const createPlan = asyncHandler(async (req, res) => {
 const d = planInput.parse(req.body);
 const plan = await Plan.create({...d, key: d.key.toLowerCase(), pricePaise: Math.round(d.priceRupees * 100) });
 await audit({ actor: req.member._id, actorLabel: req.member.name, action: 'plan.create', targetType: 'Plan', targetId: String(plan._id) });
 res.status(201).json({ success: true, data: plan.toPublic() });
});

export const updatePlan = asyncHandler(async (req, res) => {
 const d = planInput.partial().parse(req.body);
 const plan = await Plan.findById(req.params.id);
 if (!plan) throw ApiError.notFound('Plan not found');
 if (d.priceRupees != null) plan.pricePaise = Math.round(d.priceRupees * 100);
 ['name', 'tagline', 'validityDays', 'memberCap', 'features', 'highlight', 'order', 'active'].forEach((k) => {
 if (d[k] !== undefined) plan[k] = d[k];
 });
 await plan.save();
 await audit({ actor: req.member._id, actorLabel: req.member.name, action: 'plan.update', targetType: 'Plan', targetId: String(plan._id) });
 res.json({ success: true, data: plan.toPublic() });
});

// Soft delete — historical orders/invoices must survive.
export const deletePlan = asyncHandler(async (req, res) => {
 const plan = await Plan.findById(req.params.id);
 if (!plan) throw ApiError.notFound('Plan not found');
 plan.deletedAt = new Date();
 plan.active = false;
 await plan.save();
 await audit({ actor: req.member._id, actorLabel: req.member.name, action: 'plan.delete', targetType: 'Plan', targetId: String(plan._id) });
 res.json({ success: true, message: 'Plan archived' });
});

// ── Enquiries (A1 / U5) ──────────────────────────────────────────────────────
export const listEnquiries = asyncHandler(async (req, res) => {
 const { status, page = 1, limit = 15 } = req.query;
 const filter = status ? { status } : {};
 const dr = dateRange(req.query.from, req.query.to);
 if (dr) filter.createdAt = dr;
 const perPage = Math.min(Number(limit) || 15, 100);
 const skip = (Math.max(Number(page) || 1, 1) - 1) * perPage;
 const [items, total] = await Promise.all([
 Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage),
 Enquiry.countDocuments(filter),
 ]);
 res.json({ success: true, data: { items, total, page: Number(page), pages: Math.ceil(total / perPage) } });
});

export const setEnquiryStatus = asyncHandler(async (req, res) => {
 const { status } = z.object({ status: z.enum(['new', 'handled']) }).parse(req.body);
 const enq = await Enquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
 if (!enq) throw ApiError.notFound('Enquiry not found');
 res.json({ success: true, data: enq });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
 const enq = await Enquiry.findByIdAndDelete(req.params.id);
 if (!enq) throw ApiError.notFound('Enquiry not found');
 res.json({ success: true, message: 'Enquiry deleted' });
});

// ── Orders (A1) ──────────────────────────────────────────────────────────────
export const listOrders = asyncHandler(async (req, res) => {
 const { status, page = 1, limit = 15 } = req.query;
 const filter = status ? { status } : {};
 const dr = dateRange(req.query.from, req.query.to);
 if (dr) filter.createdAt = dr;
 const perPage = Math.min(Number(limit) || 15, 100);
 const skip = (Math.max(Number(page) || 1, 1) - 1) * perPage;

 const [orders, total, summaryAgg] = await Promise.all([
 Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage).populate('member', 'name email mobile'),
 Order.countDocuments(filter),
 // Summary across ALL matching orders (not just this page).
 Order.aggregate([
 { $match: filter },
 {
 $group: {
 _id: null,
 count: { $sum: 1 },
 paidCount: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] } },
 paidPaise: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$totalPaise', 0] } },
 },
 },
 ]),
 ]);
 const s = summaryAgg[0] || { count: 0, paidCount: 0, paidPaise: 0 };

 res.json({
 success: true,
 data: {
 orders: orders.map((o) => ({
 id: o._id,
 member: o.member && { name: o.member.name, email: o.member.email, mobile: o.member.mobile },
 planName: o.planName,
 totalRupees: o.totalPaise / 100,
 status: o.status,
 gateway: o.gateway,
 razorpayPaymentId: o.razorpayPaymentId,
 createdAt: o.createdAt,
 paidAt: o.paidAt,
 })),
 total,
 page: Number(page),
 pages: Math.ceil(total / perPage),
 summary: { count: s.count, paidCount: s.paidCount, paidSumRupees: s.paidPaise / 100 },
 },
 });
});

// ── Partners CRUD (CR-06) ────────────────────────────────────────────────────
// Multipart form: text fields as strings, `services` + `existingImages` as JSON,
// and image files in req.files.
const partnerInput = z.object({
 name: z.string().min(2).max(120),
 owner: z.string().max(120).optional().default(''),
 city: z.string().min(2).max(60),
 state: z.string().max(60).optional().default(''),
 address: z.string().max(300).optional().default(''),
 contact: z.string().max(60).optional().default(''),
 discountText: z.string().max(120).optional().default(''),
 addOns: z.string().max(200).optional().default(''),
 active: z.union([z.boolean(), z.string()]).optional(),
 comingSoon: z.union([z.boolean(), z.string()]).optional(),
 services: z.string().optional(), // JSON [{ name, discount }]
 existingImages: z.string().optional(), // JSON [filename] — edit only
});

function parseServices(json) {
 if (!json) return [];
 let arr;
 try { arr = JSON.parse(json); } catch { throw ApiError.badRequest('Invalid specialties data', 'BAD_SERVICES'); }
 if (!Array.isArray(arr)) return [];
 return arr
 .map((s) => ({ name: String(s?.name || '').trim(), discount: String(s?.discount || '').trim() }))
 .filter((s) => s.name);
}
const toActive = (v) => (v === undefined ? true : v === true || v === 'true');
const toBool = (v) => v === true || v === 'true';

export const listAllPartners = asyncHandler(async (req, res) => {
 const { q, page = 1, limit = 20 } = req.query;
 const filter = {};
 if (q) {
 const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
 filter.$or = [{ name: rx }, { city: rx }];
 }
 const dr = dateRange(req.query.from, req.query.to);
 if (dr) filter.createdAt = dr;
 const perPage = Math.min(Number(limit) || 20, 100);
 const skip = (Math.max(Number(page) || 1, 1) - 1) * perPage;
 const [partners, total] = await Promise.all([
 Partner.find(filter).sort({ name: 1 }).skip(skip).limit(perPage),
 Partner.countDocuments(filter),
 ]);
 res.json({ success: true, data: { partners, total, page: Number(page), pages: Math.ceil(total / perPage) } });
});

export const createPartner = asyncHandler(async (req, res) => {
 const d = partnerInput.parse(req.body);
 const services = parseServices(d.services);
 const partner = await Partner.create({
 name: d.name,
 owner: d.owner,
 city: d.city,
 state: d.state,
 address: d.address,
 contact: d.contact,
 discountText: d.discountText,
 addOns: d.addOns,
 active: toActive(d.active),
 comingSoon: toBool(d.comingSoon),
 services,
 specialties: services.map((s) => s.name),
 images: (req.files || []).map((f) => f.filename),
 slug: `${slugify(d.name)}-${slugify(d.city)}`,
 });
 res.status(201).json({ success: true, data: partner.toPublic() });
});

export const updatePartner = asyncHandler(async (req, res) => {
 const d = partnerInput.partial().parse(req.body);
 const partner = await Partner.findById(req.params.id);
 if (!partner) throw ApiError.notFound('Partner not found');

 ['name', 'owner', 'city', 'state', 'address', 'contact', 'discountText', 'addOns'].forEach((k) => {
 if (d[k] !== undefined) partner[k] = d[k];
 });
 if (d.active !== undefined) partner.active = toActive(d.active);
 if (d.comingSoon !== undefined) partner.comingSoon = toBool(d.comingSoon);
 if (d.services !== undefined) {
 const services = parseServices(d.services);
 partner.services = services;
 partner.specialties = services.map((s) => s.name);
 }

 // Reconcile images: keep what the form kept, delete the rest, append new uploads.
 if (d.existingImages !== undefined) {
 let keep = [];
 try { keep = (JSON.parse(d.existingImages) || []).map((x) => path.basename(String(x))); } catch { keep = []; }
 removePartnerImageFiles((partner.images || []).filter((f) => !keep.includes(f)));
 partner.images = keep;
 }
 const added = (req.files || []).map((f) => f.filename);
 if (added.length) partner.images = [...(partner.images || []), ...added];

 await partner.save();
 res.json({ success: true, data: partner.toPublic() });
});

// Hard delete — permanently removes the partner and its uploaded images.
// (Deactivation is a PATCH { active:false }; this is the real delete.)
export const deletePartner = asyncHandler(async (req, res) => {
 const partner = await Partner.findByIdAndDelete(req.params.id);
 if (!partner) throw ApiError.notFound('Partner not found');
 removePartnerImageFiles(partner.images || []);
 res.json({ success: true, message: 'Partner deleted' });
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin: create a member + card in one go (walk-in / agent sale). KYC is taken
// as verified in person by the admin. On CASH the card is issued & activated
// immediately; on RAZORPAY a gateway order is returned for on-the-spot payment
// and finalised via confirmAdminOrder. A welcome email goes out on success.
// ─────────────────────────────────────────────────────────────────────────────
const adminFamilySchema = z.object({
 name: z.string().min(1).max(80),
 relation: z.string().min(1).max(30),
 dob: z.string().optional(),
 gender: z.enum(['male', 'female', 'other']).optional(),
});

const adminCreateSchema = z.object({
 name: z.string().min(2).max(80),
 email: z.union([z.string().email(), z.literal('')]).optional().transform((v) => (v ? v.toLowerCase() : undefined)),
 mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
 dob: z.string(),
 gender: z.enum(['male', 'female', 'other']),
 address: z.union([z.string().max(240), z.literal('')]).optional(),
 city: z.string().min(2).max(60),
 state: z.string().min(2).max(60),
 pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
 aadhaar: z.string().optional(),
 idType: z.enum(['pan', 'voter_id', 'driving_licence', 'passport', '']).optional(),
 idNumber: z.string().optional(),
 planId: z.string().min(1),
 physicalCard: z.boolean().optional().default(false),
 familyMembers: z.array(adminFamilySchema).optional().default([]),
 paymentMethod: z.enum(['cash', 'razorpay']),
});

const adminCardSummary = (card) =>
 card ? { cardId: card.cardId, planName: card.planName, holderName: card.holderName, validThru: card.validThru } : null;

// Marks the order paid, issues the card, activates it (admin verified in person)
// and sends the welcome email + WhatsApp. Idempotent via fulfilPaidOrder.
async function issueAndActivate(order, member, { paymentId, actor, mobile }) {
 if (order.status !== 'paid') {
 order.status = 'paid';
 order.razorpayPaymentId = paymentId;
 order.paidAt = new Date();
 await order.save();
 }
 const { card, membership } = await fulfilPaidOrder(order, member);
 if (membership && membership.status !== 'active') {
 membership.status = 'active';
 await membership.save();
 }
 if (member.email && !isPlaceholderEmail(member.email)) {
 const mail = cardActivatedEmail({ name: member.name, planName: order.planName, cardId: card?.cardId, validThru: card?.validThru });
 sendEmail(member.email, mail.subject, mail.text, mail.html);
 }
 sendWhatsAppCardUpdate(mobile || member.mobile, { name: member.name, planName: order.planName, cardId: card?.cardId, statusLine: 'is active — show it at any partner to save', verifyToken: card?.verifyToken });
 await audit({ actor: actor._id, actorLabel: actor.name, action: 'member.created_with_card', targetType: 'Member', targetId: String(member._id), meta: { cardId: card?.cardId, plan: order.planName, via: order.gateway } });
 return { card, membership };
}

// POST /admin/members/create-with-card
export const createMemberWithCard = asyncHandler(async (req, res) => {
 const data = adminCreateSchema.parse(req.body);

 const aadhaar = (data.aadhaar || '').replace(/\D/g, '');
 if (aadhaar && !/^\d{12}$/.test(aadhaar)) throw ApiError.badRequest('Aadhaar must be a 12-digit number', 'BAD_AADHAAR');

 const plan = await Plan.findOne({ _id: data.planId, active: true, deletedAt: null });
 if (!plan) throw ApiError.notFound('Plan not available');

 const family = data.familyMembers || [];
 const covered = 1 + family.length;
 if (covered > plan.memberCap) {
 throw ApiError.badRequest(`The ${plan.name} covers up to ${plan.memberCap} members (including the primary). Remove ${covered - plan.memberCap}.`, 'CAP_EXCEEDED');
 }

 // Find or create the member (by email if given, else by mobile).
 let member = data.email ? await Member.findOne({ email: data.email }) : await Member.findOne({ mobile: data.mobile });
 if (!member) {
 const accountEmail = data.email || `m${data.mobile}@guest.arogyabachat.in`;
 member = new Member({ name: data.name, email: accountEmail, emailVerified: Boolean(data.email) });
 if (data.mobile && !(await Member.findOne({ mobile: data.mobile }))) member.mobile = data.mobile;
 } else {
 if (!member.name) member.name = data.name;
 if (!member.mobile && !(await Member.findOne({ mobile: data.mobile, _id: { $ne: member._id } }))) member.mobile = data.mobile;
 }
 if (member.status !== 'deactivated') member.status = 'active';
 member.kyc = {
 status: 'approved',
 fullName: data.name,
 dob: new Date(data.dob),
 gender: data.gender,
 address: data.address,
 city: data.city,
 state: data.state,
 pincode: data.pincode,
 aadhaar: aadhaar || undefined,
 idType: data.idType || '',
 idNumber: data.idNumber || undefined,
 submittedAt: new Date(),
 reviewedAt: new Date(),
 };
 if (!member.source?.heardFrom) member.source = { heardFrom: 'agent', agentCode: `admin:${req.member.name}` };
 await member.save();

 const physicalFee = data.physicalCard ? PHYSICAL_CARD_FEE_PAISE : 0;
 const totalPaise = plan.pricePaise + physicalFee;
 const { basePaise, taxPaise } = gst.splitInclusive(plan.pricePaise);

 const order = await Order.create({
 member: member._id,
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
 familyMembers: family.map((f) => ({ ...f, dob: f.dob ? new Date(f.dob) : undefined })),
 status: 'created',
 gateway: data.paymentMethod === 'cash' ? 'cash' : gatewayMode,
 });

 if (data.paymentMethod === 'cash') {
 const { card } = await issueAndActivate(order, member, { paymentId: 'cash', actor: req.member, mobile: data.mobile });
 return res.status(201).json({ success: true, data: { paid: true, memberId: member._id, card: adminCardSummary(card) } });
 }

 // Razorpay — hand back a gateway order for the admin UI to collect payment.
 const gatewayOrder = await createGatewayOrder({ amountPaise: totalPaise, receipt: String(order._id), notes: { planKey: plan.key, memberId: String(member._id), adminCreated: '1' } });
 order.razorpayOrderId = gatewayOrder.id;
 order.status = 'pending';
 await order.save();

 res.status(201).json({
 success: true,
 data: {
 paid: false,
 memberId: member._id,
 orderId: order._id,
 gateway: gatewayMode,
 keyId: gatewayOrder.keyId,
 razorpayOrderId: gatewayOrder.id,
 amountPaise: totalPaise,
 amountRupees: totalPaise / 100,
 prefill: { name: member.name, email: data.email, contact: data.mobile },
 },
 });
});

// POST /admin/orders/:id/confirm — finalise a razorpay admin order (after checkout).
export const confirmAdminOrder = asyncHandler(async (req, res) => {
 const { razorpayPaymentId, razorpaySignature } = z
 .object({ razorpayPaymentId: z.string().optional(), razorpaySignature: z.string().optional() })
 .parse(req.body);

 const order = await Order.findById(req.params.id);
 if (!order) throw ApiError.notFound('Order not found');
 const member = await Member.findById(order.member);
 if (!member) throw ApiError.notFound('Member not found');

 if (order.status !== 'paid') {
 const valid = verifyPaymentSignature({ orderId: order.razorpayOrderId, paymentId: razorpayPaymentId || `mock_pay_${order._id}`, signature: razorpaySignature });
 if (!valid) throw ApiError.badRequest('Payment verification failed', 'SIGNATURE_INVALID');
 }
 const { card } = await issueAndActivate(order, member, { paymentId: razorpayPaymentId || 'admin', actor: req.member });
 res.json({ success: true, data: { card: adminCardSummary(card) } });
});
