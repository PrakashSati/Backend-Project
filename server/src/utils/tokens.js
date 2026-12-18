import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export function signAccessToken(member) {
 return jwt.sign({ sub: String(member._id), role: member.role }, env.jwt.accessSecret, {
 expiresIn: env.jwt.accessTtl,
 });
}

export function signRefreshToken(member) {
 return jwt.sign({ sub: String(member._id), typ: 'refresh' }, env.jwt.refreshSecret, {
 expiresIn: env.jwt.refreshTtl,
 });
}

export function verifyAccessToken(token) {
 return jwt.verify(token, env.jwt.accessSecret);
}

export function verifyRefreshToken(token) {
 return jwt.verify(token, env.jwt.refreshSecret);
}

// Refresh token rides in an httpOnly cookie (never localStorage)
export const REFRESH_COOKIE = 'as_refresh';

export function refreshCookieOptions() {
 // Secure cookies require HTTPS. Default to on in production, but allow an
 // explicit override (COOKIE_SECURE=false) so auth still works on an http-only
 // IP deploy before a domain + SSL are in place. A non-secure cookie must use
 // SameSite=Lax (browsers reject SameSite=None without Secure).
 const secure =
 process.env.COOKIE_SECURE != null ? process.env.COOKIE_SECURE === 'true' : env.isProd;
 return {
 httpOnly: true,
 secure,
 sameSite: secure ? 'none' : 'lax',
 maxAge: 30 * 24 * 60 * 60 * 1000,
 path: '/api/v1/auth',
 };
}
