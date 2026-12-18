import Member from '../models/Member.js';
import { verifyAccessToken } from '../utils/tokens.js';
import ApiError from '../utils/ApiError.js';

// Populates req.member from the Bearer access token. Throws 401 if absent/invalid.
export async function authenticate(req, _res, next) {
 try {
 const header = req.headers.authorization || '';
 const token = header.startsWith('Bearer ') ? header.slice(7) : null;
 if (!token) throw ApiError.unauthorized();

 const payload = verifyAccessToken(token);
 const member = await Member.findById(payload.sub);
 if (!member) throw ApiError.unauthorized();
 if (member.status === 'deactivated') throw ApiError.forbidden('Account deactivated', 'DEACTIVATED');

 req.member = member;
 next();
 } catch (err) {
 if (err instanceof ApiError) return next(err);
 next(ApiError.unauthorized('Invalid or expired session'));
 }
}

// Admin-only. Returns 404 (not 403) to non-admins so the route's existence is
// not confirmed.
export function requireAdmin(req, _res, next) {
 if (!req.member || req.member.role !== 'admin') return next(ApiError.notFound());
 next();
}

export default authenticate;
