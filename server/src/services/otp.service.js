import bcrypt from 'bcryptjs';
import Member from '../models/Member.js';
import { generateOtp } from '../utils/ids.js';
import { sendEmail } from './email.service.js';
import { verificationEmail, passwordResetEmail } from './emailTemplates.js';
import { sendWhatsAppOtp } from './whatsapp.service.js';
import env from '../config/env.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;

// Issues a 6-digit verification code and emails it to the member. Without
// SMTP configured the email is logged instead (see email.service), so the
// flow works in every environment.
export async function issueOtp(member) {
  const now = Date.now();
  const last = member.otp?.lastSentAt ? new Date(member.otp.lastSentAt).getTime() : 0;
  if (now - last < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((RESEND_COOLDOWN_MS - (now - last)) / 1000);
    return { ok: false, wait };
  }

  const code = generateOtp();
  member.otp = {
    codeHash: await bcrypt.hash(code, 8),
    expiresAt: new Date(now + OTP_TTL_MS),
    attempts: 0,
    lastSentAt: new Date(now),
  };
  await member.save();

  const mail = verificationEmail({ name: member.name, code, minutes: OTP_TTL_MS / 60000 });
  await sendEmail(member.email, mail.subject, mail.text, mail.html);

  return { ok: true, devCode: env.isProd ? undefined : code };
}

export async function verifyOtp(memberId, code) {
  const member = await Member.findById(memberId).select('+otp.codeHash +otp.expiresAt +otp.attempts');
  if (!member || !member.otp?.codeHash) return { ok: false, reason: 'No code pending' };
  if (new Date(member.otp.expiresAt).getTime() < Date.now()) return { ok: false, reason: 'Code expired' };
  if (member.otp.attempts >= 5) return { ok: false, reason: 'Too many attempts, request a new code' };

  const match = await bcrypt.compare(String(code), member.otp.codeHash);
  if (!match) {
    member.otp.attempts += 1;
    await member.save();
    return { ok: false, reason: 'Incorrect code' };
  }

  member.emailVerified = true;
  if (member.status === 'pending_verification') member.status = 'active';
  member.otp = undefined;
  await member.save();
  return { ok: true, member };
}

// ── Mobile OTP (WhatsApp) — passwordless phone signup/login ──────────────────
// Reuses the same member.otp store; only the delivery channel differs. Built for
// India where many users have a phone number but no email.
export async function issueMobileOtp(member) {
  const now = Date.now();
  const last = member.otp?.lastSentAt ? new Date(member.otp.lastSentAt).getTime() : 0;
  if (now - last < RESEND_COOLDOWN_MS) {
    return { ok: false, wait: Math.ceil((RESEND_COOLDOWN_MS - (now - last)) / 1000) };
  }

  const code = generateOtp();
  member.otp = {
    codeHash: await bcrypt.hash(code, 8),
    expiresAt: new Date(now + OTP_TTL_MS),
    attempts: 0,
    lastSentAt: new Date(now),
  };
  await member.save();

  await sendWhatsAppOtp(member.mobile, code);
  return { ok: true, devCode: env.isProd ? undefined : code };
}

export async function verifyMobileOtp(memberId, code) {
  const member = await Member.findById(memberId).select('+otp.codeHash +otp.expiresAt +otp.attempts');
  if (!member || !member.otp?.codeHash) return { ok: false, reason: 'No code pending — request a new one' };
  if (new Date(member.otp.expiresAt).getTime() < Date.now()) return { ok: false, reason: 'Code expired — request a new one' };
  if (member.otp.attempts >= 5) return { ok: false, reason: 'Too many attempts — request a new code' };

  const match = await bcrypt.compare(String(code), member.otp.codeHash);
  if (!match) {
    member.otp.attempts += 1;
    await member.save();
    return { ok: false, reason: 'Incorrect code' };
  }

  member.mobileVerified = true;
  if (member.status === 'pending_verification') member.status = 'active';
  member.otp = undefined;
  await member.save();
  return { ok: true, member };
}

// ── Password reset (emailed 6-digit code) ────────────────────────────────────
export async function issuePasswordReset(member) {
  const now = Date.now();
  const last = member.reset?.lastSentAt ? new Date(member.reset.lastSentAt).getTime() : 0;
  if (now - last < RESEND_COOLDOWN_MS) {
    return { ok: false, wait: Math.ceil((RESEND_COOLDOWN_MS - (now - last)) / 1000) };
  }
  const code = generateOtp();
  member.reset = {
    codeHash: await bcrypt.hash(code, 8),
    expiresAt: new Date(now + RESET_TTL_MS),
    attempts: 0,
    lastSentAt: new Date(now),
  };
  await member.save();

  const mail = passwordResetEmail({ name: member.name, code, minutes: RESET_TTL_MS / 60000 });
  await sendEmail(member.email, mail.subject, mail.text, mail.html);

  return { ok: true, devCode: env.isProd ? undefined : code };
}

export async function verifyPasswordReset(memberId, code) {
  const member = await Member.findById(memberId).select('+reset.codeHash +reset.expiresAt +reset.attempts');
  if (!member?.reset?.codeHash) return { ok: false, reason: 'No reset request found — please start again' };
  if (new Date(member.reset.expiresAt).getTime() < Date.now()) return { ok: false, reason: 'Reset code expired — request a new one' };
  if (member.reset.attempts >= 5) return { ok: false, reason: 'Too many attempts — request a new code' };

  const match = await bcrypt.compare(String(code), member.reset.codeHash);
  if (!match) {
    member.reset.attempts += 1;
    await member.save();
    return { ok: false, reason: 'Incorrect code' };
  }
  return { ok: true, member };
}
