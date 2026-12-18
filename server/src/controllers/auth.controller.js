import { z } from 'zod';
import Member from '../models/Member.js';
import { asyncHandler } from '../utils/ApiError.js';
import ApiError from '../utils/ApiError.js';
import { issueOtp, verifyOtp, issuePasswordReset, verifyPasswordReset, issueMobileOtp, verifyMobileOtp } from '../services/otp.service.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  REFRESH_COOKIE,
  refreshCookieOptions,
} from '../utils/tokens.js';

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  // Optional — useful for the card & support, but verification happens on email.
  mobile: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')
    .optional()
    .or(z.literal('').transform(() => undefined)),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

function issueSession(res, member) {
  const accessToken = signAccessToken(member);
  const refreshToken = signRefreshToken(member);
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions());
  return accessToken;
}

// POST /auth/register
export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const or = [{ email: data.email }];
  if (data.mobile) or.push({ mobile: data.mobile });
  const exists = await Member.findOne({ $or: or });
  // Generic message — never confirm which identifier already exists.
  if (exists) throw ApiError.conflict('An account with these details already exists', 'DUPLICATE');

  const member = new Member({ name: data.name, email: data.email, mobile: data.mobile });
  await member.setPassword(data.password);
  await member.save();

  const otp = await issueOtp(member);

  res.status(201).json({
    success: true,
    message: 'Account created. Verify the code sent to your email.',
    data: { memberId: member._id, email: member.email, devCode: otp.devCode },
  });
});

// POST /auth/verify-otp
export const verifyOtpHandler = asyncHandler(async (req, res) => {
  const { memberId, code } = z
    .object({ memberId: z.string(), code: z.string().length(6) })
    .parse(req.body);

  const result = await verifyOtp(memberId, code);
  if (!result.ok) throw ApiError.badRequest(result.reason, 'OTP_INVALID');

  const accessToken = issueSession(res, result.member);
  res.json({
    success: true,
    message: 'Email verified',
    data: { accessToken, member: result.member.toPublic() },
  });
});

// POST /auth/resend-otp
export const resendOtp = asyncHandler(async (req, res) => {
  const { memberId } = z.object({ memberId: z.string() }).parse(req.body);
  const member = await Member.findById(memberId);
  if (!member) throw ApiError.notFound('Account not found');
  if (member.emailVerified) throw ApiError.badRequest('Already verified');

  const otp = await issueOtp(member);
  if (!otp.ok) throw ApiError.tooMany(`Please wait ${otp.wait}s before requesting another code`);
  res.json({ success: true, message: 'OTP resent', data: { devCode: otp.devCode } });
});

// POST /auth/login
export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = z
    .object({ identifier: z.string().min(3), password: z.string().min(1) })
    .parse(req.body);

  const query = identifier.includes('@')
    ? { email: identifier.toLowerCase() }
    : { mobile: identifier.replace(/\D/g, '').slice(-10) };

  const member = await Member.findOne(query).select('+passwordHash');
  // verifyPassword is false for social-only accounts (no password set) — the
  // same generic message avoids confirming how an account signs in.
  const ok = member && (await member.verifyPassword(password));
  if (!ok) throw ApiError.unauthorized('Invalid credentials', 'BAD_CREDENTIALS');

  if (member.status === 'deactivated') throw ApiError.forbidden('This account has been deactivated', 'DEACTIVATED');

  if (!member.emailVerified) {
    const otp = await issueOtp(member);
    return res.json({
      success: true,
      message: 'Please verify your email to continue',
      data: { needsVerification: true, memberId: member._id, email: member.email, devCode: otp.devCode },
    });
  }

  member.lastLoginAt = new Date();
  await member.save();
  const accessToken = issueSession(res, member);
  res.json({ success: true, message: 'Signed in', data: { accessToken, member: member.toPublic() } });
});

// ─────────────────────────────────────────────────────────────────────────────
// Passwordless mobile sign-in (WhatsApp OTP) — built for users who have a phone
// number but no email (rural India). Find-or-create by mobile, OTP, then sign in.
// ─────────────────────────────────────────────────────────────────────────────
const mobileStartSchema = z.object({
  name: z.string().min(2).max(80).optional().or(z.literal('').transform(() => undefined)),
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
});

// POST /auth/mobile/start — sends an OTP to the number (via WhatsApp).
export const mobileStart = asyncHandler(async (req, res) => {
  const data = mobileStartSchema.parse(req.body);

  let member = await Member.findOne({ mobile: data.mobile });
  if (!member) {
    // Mobile-first account. Email stays a private placeholder until the member
    // adds a real one from their profile (kept unique to satisfy the schema).
    member = new Member({
      name: data.name || 'Member',
      mobile: data.mobile,
      email: `m${data.mobile}@mobile.arogyabachat.in`,
      status: 'pending_verification',
    });
    await member.save();
  } else if (data.name && (!member.name || member.name === 'Member')) {
    member.name = data.name;
    await member.save();
  }

  const otp = await issueMobileOtp(member);
  if (!otp.ok) throw ApiError.tooMany(`Please wait ${otp.wait}s before requesting another code`);

  res.json({
    success: true,
    message: 'Verification code sent to your WhatsApp',
    data: { memberId: member._id, mobile: member.mobile, devCode: otp.devCode },
  });
});

// POST /auth/mobile/verify — verifies the OTP and signs the member in.
export const mobileVerify = asyncHandler(async (req, res) => {
  const { memberId, code } = z
    .object({ memberId: z.string(), code: z.string().length(6) })
    .parse(req.body);

  const result = await verifyMobileOtp(memberId, code);
  if (!result.ok) throw ApiError.badRequest(result.reason, 'OTP_INVALID');

  const accessToken = issueSession(res, result.member);
  res.json({
    success: true,
    message: 'Signed in',
    data: { accessToken, member: result.member.toPublic() },
  });
});

// POST /auth/forgot-password — emails a reset code. Always responds the same,
// so it never reveals whether an email is registered.
export const forgotPassword = asyncHandler(async (req, res) => {
  const { identifier } = z.object({ identifier: z.string().min(3) }).parse(req.body);
  const query = identifier.includes('@')
    ? { email: identifier.toLowerCase() }
    : { mobile: identifier.replace(/\D/g, '').slice(-10) };

  const member = await Member.findOne(query).select('+passwordHash');
  let devCode;
  // Only send if the account exists AND has a password (social-only logins have none).
  if (member && member.passwordHash) {
    const r = await issuePasswordReset(member);
    devCode = r.devCode;
  }

  res.json({
    success: true,
    message: 'If an account with those details exists, a reset code has been sent to its email.',
    data: { devCode }, // present only in non-production, for testing
  });
});

// POST /auth/reset-password — verifies the code and sets a new password.
export const resetPassword = asyncHandler(async (req, res) => {
  const { identifier, code, password } = z
    .object({
      identifier: z.string().min(3),
      code: z.string().length(6),
      password: z.string().min(8, 'Password must be at least 8 characters').max(72),
    })
    .parse(req.body);

  const query = identifier.includes('@')
    ? { email: identifier.toLowerCase() }
    : { mobile: identifier.replace(/\D/g, '').slice(-10) };
  const member = await Member.findOne(query);
  if (!member) throw ApiError.badRequest('Invalid or expired reset code', 'RESET_INVALID');

  const result = await verifyPasswordReset(member._id, code);
  if (!result.ok) throw ApiError.badRequest(result.reason, 'RESET_INVALID');

  await result.member.setPassword(password);
  result.member.reset = undefined;
  result.member.emailVerified = true; // proven control of the email
  if (result.member.status === 'pending_verification') result.member.status = 'active';
  await result.member.save();

  res.json({ success: true, message: 'Password updated — you can sign in now' });
});

// ── Guest-checkout account activation ────────────────────────────────────────
// After a guest buys a plan we auto-create their account (no password). To reach
// the dashboard they verify themselves: request an email code, then set a
// password. Works for any account without a password (guest or social).

// POST /auth/activate-request — emails an email-verification code. Generic reply.
export const activateRequest = asyncHandler(async (req, res) => {
  const { email } = z.object({ email: z.string().email() }).parse(req.body);
  const member = await Member.findOne({ email: email.toLowerCase() });

  let devCode;
  if (member) {
    const otp = await issueOtp(member);
    devCode = otp.devCode;
  }

  res.json({
    success: true,
    message: 'If an account with that email exists, a verification code has been sent to it.',
    data: { devCode }, // present only in non-production, for testing
  });
});

// POST /auth/activate — verify the code, set a password, and sign in.
export const activate = asyncHandler(async (req, res) => {
  const { email, code, password } = z
    .object({
      email: z.string().email(),
      code: z.string().length(6),
      password: z.string().min(8, 'Password must be at least 8 characters').max(72),
    })
    .parse(req.body);

  const member = await Member.findOne({ email: email.toLowerCase() });
  if (!member) throw ApiError.badRequest('Invalid or expired code', 'OTP_INVALID');

  const result = await verifyOtp(member._id, code); // sets emailVerified + activates
  if (!result.ok) throw ApiError.badRequest(result.reason, 'OTP_INVALID');

  await result.member.setPassword(password);
  result.member.lastLoginAt = new Date();
  await result.member.save();

  const accessToken = issueSession(res, result.member);
  res.json({
    success: true,
    message: 'Your account is ready',
    data: { accessToken, member: result.member.toPublic() },
  });
});

// POST /auth/refresh  — silent access-token renewal from the httpOnly cookie
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw ApiError.unauthorized('No session');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Session expired');
  }
  const member = await Member.findById(payload.sub);
  if (!member || member.status === 'deactivated') throw ApiError.unauthorized('Session invalid');

  const accessToken = signAccessToken(member);
  res.json({ success: true, data: { accessToken, member: member.toPublic() } });
});

// POST /auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(REFRESH_COOKIE, { ...refreshCookieOptions(), maxAge: 0 });
  res.json({ success: true, message: 'Signed out' });
});

// GET /auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { member: req.member.toPublic() } });
});
