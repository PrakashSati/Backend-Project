import { customAlphabet } from 'nanoid';

// No ambiguous chars (0/O, 1/I/L). Non-sequential, non-guessable card IDs so the
// member count can't be estimated and neighbouring cards can't be probed.
const CARD_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const cardSuffix = customAlphabet(CARD_ALPHABET, 6);

// Opaque, high-entropy verification token — the one member-linked value exposed
// publicly. URL-safe, 32 chars.
const TOKEN_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const makeToken = customAlphabet(TOKEN_ALPHABET, 32);

export function generateCardId(year = new Date().getFullYear()) {
  return `AB-${year}-${cardSuffix()}`;
}

export function generateVerifyToken() {
  return makeToken();
}

// 6-digit numeric OTP.
export function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
