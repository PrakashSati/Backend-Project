import { Router } from 'express';
import { createEnquiry } from '../controllers/enquiry.controller.js';
import { writeLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.post('/', writeLimiter, createEnquiry);
export default router;
