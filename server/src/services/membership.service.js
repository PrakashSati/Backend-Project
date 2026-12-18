import dayjs from 'dayjs';
import QRCode from 'qrcode';
import Membership from '../models/Membership.js';
import Card from '../models/Card.js';
import { generateCardId, generateVerifyToken } from '../utils/ids.js';
import { audit } from '../models/AuditLog.js';

// Idempotently fulfils a PAID order: creates the Membership + Card exactly once,
// even if the payment webhook is delivered more than once.
export async function fulfilPaidOrder(order, member) {
 const existing = await Membership.findOne({ order: order._id });
 if (existing) {
 const card = await Card.findOne({ membership: existing._id });
 return { membership: existing, card, alreadyFulfilled: true };
 }

 const validThru = dayjs().add(order.planValidityDays || 365, 'day').toDate();
 const coveredCount = 1 + (order.familyMembers?.length || 0);

 // Cards start PENDING — the admin verifies the member's KYC and then
 // activates the card manually.
 const membership = await Membership.create({
 member: member._id,
 order: order._id,
 plan: order.plan,
 planKey: order.planKey,
 planName: order.planName,
 memberCap: order.memberCap,
 startDate: new Date(),
 validThru,
 status: 'pending_activation',
 familyMembers: order.familyMembers || [],
 });

 // Retry a few times on the astronomically unlikely ID/token collision.
 let card;
 for (let attempt = 0; attempt < 5 && !card; attempt++) {
 try {
 card = await Card.create({
 membership: membership._id,
 member: member._id,
 cardId: generateCardId(dayjs(validThru).year() - 1),
 verifyToken: generateVerifyToken(),
 holderName: member.name,
 planName: order.planName,
 validThru,
 coveredCount,
 });
 } catch (e) {
 if (e.code !== 11000) throw e;
 }
 }

 await audit({
 actor: member._id,
 actorLabel: member.name,
 action: 'membership.issued',
 targetType: 'Membership',
 targetId: String(membership._id),
 meta: { plan: order.planName, cardId: card?.cardId },
 });

 return { membership, card, alreadyFulfilled: false };
}

// Data-URL QR encoding the public verification URL (not the raw card id).
export async function cardQrDataUrl(verifyUrl) {
 return QRCode.toDataURL(verifyUrl, { margin: 1, width: 512, errorCorrectionLevel: 'M', color: { dark: '#0f2e2a', light: '#ffffff' } });
}
