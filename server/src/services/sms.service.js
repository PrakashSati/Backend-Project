import env from '../config/env.js';
import { business } from '../config/business.js';

// Sends a transactional SMS. In development we log the message to the console
// (no gateway needed to test the flow), mirroring otp.service. In production
// this is where an SMS gateway (MSG91 / Twilio) would deliver it, using the
// credentials in env.
export async function sendSms(mobile, message) {
  if (!mobile || !message) return { ok: false, reason: 'missing mobile/message' };

  if (!env.isProd) {
    console.log(`\n📩 SMS → ${mobile}\n${'-'.repeat(48)}\n${message}\n${'-'.repeat(48)}\n`);
    return { ok: true, dev: true };
  }

  // TODO: integrate the SMS gateway (MSG91 / Twilio) here using env credentials.
  // e.g. await msg91.send({ mobile, message, sender: 'ARGYBC', templateId });
  return { ok: true };
}

// Thank-you + card details, sent to the buyer's mobile right after a successful
// purchase. Never throws — a delivery failure must not fail the order.
export async function sendCardIssuedSms(member, card, planName) {
  if (!member?.mobile || !card) return { ok: false };
  const link = `${env.clientOrigin}/account/card`;
  const message =
    `Thank you for joining ${business.brand}! 🎉\n` +
    `Your ${planName || 'membership'} plan is confirmed.\n` +
    `Card No: ${card.cardId}\n` +
    `Your card will be ACTIVATED shortly after our team verifies your details.\n` +
    `Track it here: ${link}\n` +
    `Need help? ${business.phone.support}\n` +
    `— Team ${business.brand}`;
  try {
    return await sendSms(member.mobile, message);
  } catch (e) {
    console.error('Card-issued SMS failed:', e.message);
    return { ok: false, error: e.message };
  }
}
