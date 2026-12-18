import { business } from '../config/business.js';
import env from '../config/env.js';

// WhatsApp delivery. Two providers are supported, picked by whichever env is set:
//   • TWILIO  (TWILIO_ACCOUNT_SID + TWILIO_AUTH_TOKEN + TWILIO_WHATSAPP_FROM) —
//     works instantly with Twilio's WhatsApp Sandbox (free, no template approval;
//     the recipient must first send "join <code>" to the sandbox number).
//   • META    (WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID) — Cloud API + approved
//     templates, for full production.
// With neither set, the message is logged to the console so the flow stays
// testable. Public functions build BOTH a plain-text body (Twilio) and a Meta
// template payload, and the dispatcher sends whichever provider is configured.

const TW = {
  sid: process.env.TWILIO_ACCOUNT_SID || '',
  token: process.env.TWILIO_AUTH_TOKEN || '',
  from: process.env.TWILIO_WHATSAPP_FROM || '', // e.g. whatsapp:+14155238886
  get enabled() { return Boolean(this.sid && this.token && this.from); },
};

const WA = {
  token: process.env.WHATSAPP_TOKEN || '',
  phoneId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
  otpTemplate: process.env.WHATSAPP_OTP_TEMPLATE || 'otp_verification',
  cardTemplate: process.env.WHATSAPP_CARD_TEMPLATE || 'card_update',
  // When true, the card template carries a PDF document header + a dynamic
  // "View my card" URL button (verify link). Enable once `card_ready` is approved.
  cardHasDoc: process.env.WHATSAPP_CARD_DOC === 'true',
  lang: process.env.WHATSAPP_TEMPLATE_LANG || 'en',
  apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
  get enabled() { return Boolean(this.token && this.phoneId); },
};

// Normalise an Indian mobile to full international form (no +).
const toWaNumber = (mobile) => {
  const d = String(mobile || '').replace(/\D/g, '');
  if (!d) return '';
  return d.length === 10 ? `91${d}` : d;
};

async function sendViaTwilio(toDigits, body) {
  const params = new URLSearchParams({
    From: TW.from.startsWith('whatsapp:') ? TW.from : `whatsapp:${TW.from}`,
    To: `whatsapp:+${toDigits}`,
    Body: body,
  });
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TW.sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${TW.sid}:${TW.token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    });
    const data = await res.json();
    if (!res.ok) {
      console.error('Twilio WhatsApp failed:', JSON.stringify(data?.message || data));
      return { ok: false, error: data };
    }
    return { ok: true, data };
  } catch (e) {
    console.error('Twilio WhatsApp error:', e.message);
    return { ok: false, error: e.message };
  }
}

async function sendViaMeta(toDigits, template) {
  try {
    const res = await fetch(`https://graph.facebook.com/${WA.apiVersion}/${WA.phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${WA.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to: toDigits, type: 'template', template }),
    });
    const data = await res.json();
    if (!res.ok) {
      console.error('WhatsApp send failed:', JSON.stringify(data?.error || data));
      return { ok: false, error: data?.error || data };
    }
    return { ok: true, data };
  } catch (e) {
    console.error('WhatsApp send error:', e.message);
    return { ok: false, error: e.message };
  }
}

// Dispatch: prefer Twilio (instant sandbox) → Meta templates → console log.
async function dispatch(mobile, { text, template }) {
  const to = toWaNumber(mobile);
  if (!to) return { ok: false, reason: 'missing number' };
  if (TW.enabled) return sendViaTwilio(to, text);
  if (WA.enabled) return sendViaMeta(to, template);
  console.log(`\n💬 WHATSAPP → ${to}\n${'-'.repeat(48)}\n${text}\n${'-'.repeat(48)}\n`);
  return { ok: true, dev: true };
}

export async function sendWhatsAppOtp(mobile, code) {
  return dispatch(mobile, {
    text: `Your Arogya Bachat verification code is ${code}. It is valid for 10 minutes. Please don't share it with anyone.`,
    template: {
      name: WA.otpTemplate,
      language: { code: WA.lang },
      components: [
        { type: 'body', parameters: [{ type: 'text', text: String(code) }] },
        { type: 'button', sub_type: 'url', index: 0, parameters: [{ type: 'text', text: String(code) }] },
      ],
    },
  });
}

// Card status update (issued / activated / suspended / reactivated). When the
// card template carries the PDF (WA.cardHasDoc), attaches the rendered card PDF
// as a document header and fills the dynamic "View my card" verify-link button.
export async function sendWhatsAppCardUpdate(mobile, { name, planName, cardId, statusLine, verifyToken }) {
  const components = [
    {
      type: 'body',
      parameters: [
        { type: 'text', text: name || 'Member' },
        { type: 'text', text: planName || 'membership' },
        { type: 'text', text: cardId || '' },
        { type: 'text', text: statusLine || 'updated' },
      ],
    },
  ];

  if (WA.cardHasDoc && verifyToken) {
    const pdfUrl = `${env.clientOrigin}/api/v1/cards/pdf/${verifyToken}`;
    components.unshift({
      type: 'header',
      parameters: [{ type: 'document', document: { link: pdfUrl, filename: 'Arogya Bachat Card.pdf' } }],
    });
    components.push({
      type: 'button', sub_type: 'url', index: 0,
      parameters: [{ type: 'text', text: verifyToken }],
    });
  }

  const cardLink = verifyToken ? `${env.clientOrigin}/verify/${verifyToken}` : `${env.clientOrigin}/account/card`;
  return dispatch(mobile, {
    text:
      `Hi ${name || 'Member'}! 🎉 Your Arogya Bachat ${planName || 'membership'} card ${cardId || ''} ${statusLine || 'was updated'}.\n\n` +
      `View & download your card: ${cardLink}\n— Team Arogya Bachat`,
    template: {
      name: WA.cardTemplate,
      language: { code: WA.lang },
      components,
    },
  });
}

// Plain-text helper (Twilio, or Meta within the 24-hour service window).
export async function sendWhatsAppText(mobile, text) {
  return dispatch(mobile, { text, template: null });
}

export const whatsappEnabled = () => TW.enabled || WA.enabled;
export { business };
