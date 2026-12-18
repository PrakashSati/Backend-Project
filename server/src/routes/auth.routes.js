import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import * as oauth from '../controllers/oauth.controller.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register', authLimiter, ctrl.register);
router.post('/verify-otp', authLimiter, ctrl.verifyOtpHandler);
router.post('/resend-otp', otpLimiter, ctrl.resendOtp);
router.post('/login', authLimiter, ctrl.login);

// Passwordless mobile sign-in (WhatsApp OTP)
router.post('/mobile/start', otpLimiter, ctrl.mobileStart);
router.post('/mobile/verify', authLimiter, ctrl.mobileVerify);

router.post('/forgot-password', otpLimiter, ctrl.forgotPassword);
router.post('/reset-password', authLimiter, ctrl.resetPassword);

// Guest-checkout account activation (set a password after buying).
router.post('/activate-request', otpLimiter, ctrl.activateRequest);
router.post('/activate', authLimiter, ctrl.activate);

// Social sign-in (Google / Facebook / Microsoft)
router.get('/oauth/providers', oauth.providers);
router.get('/oauth/:provider', authLimiter, oauth.start);
router.get('/oauth/:provider/callback', authLimiter, oauth.callback);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', authenticate, ctrl.me);

export default router;
