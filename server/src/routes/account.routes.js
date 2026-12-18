import { Router } from 'express';
import * as ctrl from '../controllers/member.controller.js';
import { kycUpload, submitKyc } from '../controllers/kyc.controller.js';
import { authenticate } from '../middleware/auth.js';
import { writeLimiter } from '../middleware/rateLimit.js';

const router = Router();
router.use(authenticate);

router.get('/overview', ctrl.overview);
router.patch('/profile', writeLimiter, ctrl.updateProfile);
router.post('/kyc', writeLimiter, kycUpload, submitKyc);
router.get('/family', ctrl.getFamily);
router.post('/family', writeLimiter, ctrl.addFamily);
router.delete('/family/:memberId', writeLimiter, ctrl.removeFamily);
router.get('/orders', ctrl.listMyOrders);

export default router;
