import { Router } from 'express';
import { myCard, verifyCard, updateCardDesign, cardPdf } from '../controllers/card.controller.js';
import { authenticate } from '../middleware/auth.js';
import { verifyLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/me', authenticate, myCard);
router.patch('/me/design', authenticate, updateCardDesign);
router.get('/verify/:token', verifyLimiter, verifyCard); // public partner-facing check
router.get('/pdf/:token', verifyLimiter, cardPdf); // public — card PDF (WhatsApp attachment + download)

export default router;
