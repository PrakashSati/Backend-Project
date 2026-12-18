import { Router } from 'express';
import authRoutes from './auth.routes.js';
import planRoutes from './plan.routes.js';
import orderRoutes from './order.routes.js';
import cardRoutes from './card.routes.js';
import accountRoutes from './account.routes.js';
import enquiryRoutes from './enquiry.routes.js';
import partnerRoutes from './partner.routes.js';
import leaderRoutes from './leader.routes.js';
import adminRoutes from './admin.routes.js';
import { business } from '../config/business.js';
import { gatewayMode } from '../services/payment.service.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ success: true, status: 'ok', gateway: gatewayMode }));

// Public business/config info for the frontend (footer, contact, disclaimer).
router.get('/config', (_req, res) => {
  res.json({
    success: true,
    data: {
      brand: business.brand,
      tagline: business.tagline,
      legalEntity: business.legalEntity,
      gstin: business.gstin,
      cin: business.cin,
      pan: business.pan,
      udyam: business.udyam,
      dpiit: business.dpiit,
      incorporated: business.incorporated,
      email: business.email,
      phone: business.phone,
      whatsapp: business.whatsapp,
      offices: business.offices,
      socials: business.socials,
      jurisdiction: business.jurisdiction,
      notInsuranceDisclaimer: business.notInsuranceDisclaimer,
      paymentGateway: gatewayMode,
    },
  });
});

router.use('/auth', authRoutes);
router.use('/plans', planRoutes);
router.use('/orders', orderRoutes);
router.use('/cards', cardRoutes);
router.use('/account', accountRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/partners', partnerRoutes);
router.use('/leaders', leaderRoutes);
router.use('/admin', adminRoutes);

export default router;
