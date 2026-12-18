import { Router } from 'express';
import * as ctrl from '../controllers/order.controller.js';
import { guestKycUpload } from '../controllers/kyc.controller.js';
import { authenticate } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';

const router = Router();

// Webhook is public (verified by signature) and needs the raw body — mounted
// in app.js before the JSON body parser for that route. Here we expose the rest.

// Guest checkout (no login) — buy a plan, account is created on payment.
router.post('/guest-checkout', writeLimiter, guestKycUpload, ctrl.createGuestCheckout);
router.post('/:id/guest-confirm', writeLimiter, ctrl.confirmGuestPayment);

// Logged-in member checkout.
router.post('/checkout', authenticate, writeLimiter, ctrl.createCheckout);
router.post('/:id/confirm', authenticate, writeLimiter, ctrl.confirmPayment);

export default router;
