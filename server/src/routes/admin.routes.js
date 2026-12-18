import { Router } from 'express';
import * as ctrl from '../controllers/admin.controller.js';
import { kycDocument } from '../controllers/kyc.controller.js';
import { partnerImagesUpload } from '../controllers/partner.controller.js';
import * as leaderCtrl from '../controllers/leader.controller.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/stats', ctrl.stats);

router.get('/members', ctrl.listMembers);
router.post('/members/create-with-card', ctrl.createMemberWithCard);
router.post('/orders/:id/confirm', ctrl.confirmAdminOrder);
router.get('/members/:id', ctrl.getMember);
router.patch('/members/:id', ctrl.updateMember);
router.patch('/members/:id/status', ctrl.setMemberStatus);
router.post('/members/:id/kyc', ctrl.reviewKyc);
router.get('/members/:id/kyc-document', kycDocument);
router.delete('/members/:id', ctrl.deleteMember);
router.patch('/memberships/:id/status', ctrl.setMembershipStatus);

router.get('/plans', ctrl.listAllPlans);
router.post('/plans', ctrl.createPlan);
router.patch('/plans/:id', ctrl.updatePlan);
router.delete('/plans/:id', ctrl.deletePlan);

router.get('/orders', ctrl.listOrders);

router.get('/enquiries', ctrl.listEnquiries);
router.patch('/enquiries/:id', ctrl.setEnquiryStatus);
router.delete('/enquiries/:id', ctrl.deleteEnquiry);

// Leadership / team (admin-managed, shown on About)
router.get('/leaders', leaderCtrl.listAllLeaders);
router.post('/leaders', leaderCtrl.leaderImageUpload, leaderCtrl.createLeader);
router.patch('/leaders/:id', leaderCtrl.leaderImageUpload, leaderCtrl.updateLeader);
router.delete('/leaders/:id', leaderCtrl.deleteLeader);

router.get('/partners', ctrl.listAllPartners);
router.post('/partners', partnerImagesUpload, ctrl.createPartner);
router.patch('/partners/:id', partnerImagesUpload, ctrl.updatePartner);
router.delete('/partners/:id', ctrl.deletePartner);

export default router;
