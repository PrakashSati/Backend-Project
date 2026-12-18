import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import Member from '../models/Member.js';
import { asyncHandler } from '../utils/ApiError.js';
import { signRefreshToken, REFRESH_COOKIE, refreshCookieOptions } from '../utils/tokens.js';
import env from '../config/env.js';

// ─────────────────────────────────────────────────────────────────────────────
// Social sign-in (Google / Facebook / Microsoft) via the standard OAuth 2.0
// authorization-code flow. Each provider activates automatically once its
// client id + secret are present in the environment — no code changes needed.
//
//   GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
//   FACEBOOK_APP_ID / FACEBOOK_APP_SECRET
//   MICROSOFT_CLIENT_ID / MICROSOFT_CLIENT_SECRET
//
// Redirect URI to register with each provider:
//   {CLIENT_ORIGIN}/api/v1/auth/oauth/<provider>/callback
// ─────────────────────────────────────────────────────────────────────────────

const PROVIDERS = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid email profile',
    id: () => process.env.GOOGLE_CLIENT_ID,
    secret: () => process.env.GOOGLE_CLIENT_SECRET,
    profile: (p) => ({ id: p.sub, email: p.email, name: p.name }),
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v19.0/oauth/access_token',
    userUrl: 'https://graph.facebook.com/me?fields=id,name,email',
    scope: 'email public_profile',
    id: () => process.env.FACEBOOK_APP_ID,
    secret: () => process.env.FACEBOOK_APP_SECRET,
    profile: (p) => ({ id: p.id, email: p.email, name: p.name }),
  },
  microsoft: {
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    userUrl: 'https://graph.microsoft.com/v1.0/me',
    scope: 'openid email profile User.Read',
    id: () => process.env.MICROSOFT_CLIENT_ID,
    secret: () => process.env.MICROSOFT_CLIENT_SECRET,
    profile: (p) => ({ id: p.id, email: p.mail || p.userPrincipalName, name: p.displayName }),
  },
};

const redirectUri = (provider) => `${env.clientOrigin}/api/v1/auth/oauth/${provider}/callback`;
const toLogin = (res, error) => res.redirect(`${env.clientOrigin}/login?oauthError=${error}`);

// GET /auth/oauth/providers — which providers are configured (for the UI).
export const providers = asyncHandler(async (_req, res) => {
  const out = {};
  for (const [name, p] of Object.entries(PROVIDERS)) out[name] = Boolean(p.id() && p.secret());
  res.json({ success: true, data: out });
});

// GET /auth/oauth/:provider — kick off the provider's consent screen.
export const start = asyncHandler(async (req, res) => {
  const name = req.params.provider;
  const p = PROVIDERS[name];
  if (!p) return toLogin(res, 'unknown_provider');
  if (!p.id() || !p.secret()) return toLogin(res, `${name}_not_configured`);

  // Stateless CSRF protection: a short-lived signed state token.
  const state = jwt.sign(
    { n: crypto.randomBytes(8).toString('hex'), next: String(req.query.next || '') },
    env.jwt.accessSecret,
    { expiresIn: '10m' }
  );

  const url = new URL(p.authUrl);
  url.searchParams.set('client_id', p.id());
  url.searchParams.set('redirect_uri', redirectUri(name));
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', p.scope);
  url.searchParams.set('state', state);
  res.redirect(url.toString());
});

// GET /auth/oauth/:provider/callback — exchange the code, sign the member in.
export const callback = asyncHandler(async (req, res) => {
  const name = req.params.provider;
  const p = PROVIDERS[name];
  if (!p || !p.id() || !p.secret()) return toLogin(res, 'not_configured');

  const { code, state } = req.query;
  if (!code) return toLogin(res, 'denied');

  let next = '';
  try {
    next = jwt.verify(String(state), env.jwt.accessSecret).next || '';
  } catch {
    return toLogin(res, 'state_invalid');
  }

  try {
    // 1) code → access token
    const tokenRes = await fetch(p.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: p.id(),
        client_secret: p.secret(),
        code: String(code),
        grant_type: 'authorization_code',
        redirect_uri: redirectUri(name),
      }),
    });
    const token = await tokenRes.json();
    if (!token.access_token) throw new Error(token.error_description || 'token exchange failed');

    // 2) access token → profile
    const userRes = await fetch(p.userUrl, { headers: { Authorization: `Bearer ${token.access_token}` } });
    const profile = p.profile(await userRes.json());
    if (!profile.email) return toLogin(res, 'no_email');
    const email = String(profile.email).toLowerCase();

    // 3) upsert: match by linked provider id first, then by email (links the
    //    social identity to an existing password account with the same email).
    let member =
      (await Member.findOne({ [`providers.${name}`]: profile.id })) ||
      (await Member.findOne({ email }));

    if (member) {
      if (member.status === 'deactivated') return toLogin(res, 'deactivated');
      member.providers = { ...(member.providers?.toObject?.() || member.providers || {}), [name]: profile.id };
      member.emailVerified = true; // the provider has verified this email
      if (member.status === 'pending_verification') member.status = 'active';
      member.lastLoginAt = new Date();
      await member.save();
    } else {
      member = await Member.create({
        name: profile.name || email.split('@')[0],
        email,
        emailVerified: true,
        status: 'active',
        providers: { [name]: profile.id },
        lastLoginAt: new Date(),
      });
    }

    // 4) session cookie + back to the app (the client picks the session up
    //    via /auth/refresh on the callback page).
    res.cookie(REFRESH_COOKIE, signRefreshToken(member), refreshCookieOptions());
    res.redirect(`${env.clientOrigin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ''}`);
  } catch (e) {
    console.error(`OAuth ${name} failed:`, e.message);
    return toLogin(res, 'failed');
  }
});
