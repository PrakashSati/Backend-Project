import nodemailer from 'nodemailer';
import { business } from '../config/business.js';

// SMTP is optional — set SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS
// (and optionally SMTP_FROM) to deliver real email. Without SMTP configured
// the message is logged to the console instead, so the verification flow
// stays fully testable in every environment.
const smtp = {
  host: process.env.SMTP_HOST || '',
  port: Number(process.env.SMTP_PORT || 587),
  user: process.env.SMTP_USER || '',
  pass: process.env.SMTP_PASS || '',
  from: process.env.SMTP_FROM || `${business.brand} <no-reply@arogyabachat.com>`,
  get enabled() {
    return Boolean(this.host && this.user && this.pass);
  },
};

let transporter = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: { user: smtp.user, pass: smtp.pass },
    });
  }
  return transporter;
}

export async function sendEmail(to, subject, text, html) {
  if (!to) return { ok: false, reason: 'missing recipient' };

  if (!smtp.enabled) {
    console.log(`\n📧 EMAIL → ${to}\nSubject: ${subject}\n${'-'.repeat(48)}\n${text}\n${'-'.repeat(48)}\n`);
    return { ok: true, dev: true };
  }

  try {
    await getTransporter().sendMail({ from: smtp.from, to, subject, text, ...(html ? { html } : {}) });
    return { ok: true };
  } catch (e) {
    console.error('Email send failed:', e.message);
    return { ok: false, error: e.message };
  }
}
