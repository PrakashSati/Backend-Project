import rateLimit from 'express-rate-limit';

const json = (req, res) =>
  res.status(429).json({ success: false, error: 'Too many requests, please slow down', code: 'RATE_LIMITED' });

// OTP is the costliest endpoint (each send = real SMS money) → tightest limit.
export const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json,
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json,
});

export const verifyLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20, // guards /verify/:token against enumeration
  standardHeaders: true,
  legacyHeaders: false,
  handler: json,
});

export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: json,
});
