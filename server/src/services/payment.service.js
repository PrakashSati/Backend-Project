import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import env from '../config/env.js';

// Abstracts the gateway. With real Razorpay test keys it uses Razorpay; without
// them it runs a MOCK gateway so the entire purchase flow works end-to-end
// locally with no real money (build now, swap keys later).

let rzp = null;
if (env.razorpay.enabled) {
 rzp = new Razorpay({ key_id: env.razorpay.keyId, key_secret: env.razorpay.keySecret });
}

export const gatewayMode = env.razorpay.enabled ? 'razorpay' : 'mock';

export async function createGatewayOrder({ amountPaise, receipt, notes }) {
 if (gatewayMode === 'razorpay') {
 const order = await rzp.orders.create({ amount: amountPaise, currency: 'INR', receipt, notes });
 return { id: order.id, amount: order.amount, keyId: env.razorpay.keyId };
 }
 // Mock: deterministic id, no external call.
 return { id: `mock_order_${receipt}_${Date.now()}`, amount: amountPaise, keyId: 'mock' };
}

// Verifies the checkout signature Razorpay returns to the browser.
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
 if (gatewayMode === 'mock') return true; // mock always "verifies"
 const expected = crypto
.createHmac('sha256', env.razorpay.keySecret)
.update(`${orderId}|${paymentId}`)
.digest('hex');
 return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature || ''));
}

// Verifies a Razorpay webhook signature (server-to-server source of truth).
export function verifyWebhookSignature(rawBody, signature) {
 if (gatewayMode === 'mock') return true;
 if (!env.razorpay.webhookSecret) return false;
 const expected = crypto
.createHmac('sha256', env.razorpay.webhookSecret)
.update(rawBody)
.digest('hex');
 try {
 return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature || ''));
 } catch {
 return false;
 }
}
