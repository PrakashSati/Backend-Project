import { Router } from 'express';
import { listPartners, partnerFacets, servePartnerImage } from '../controllers/partner.controller.js';

const router = Router();
router.get('/', listPartners);
router.get('/facets', partnerFacets);
router.get('/images/:filename', servePartnerImage);
export default router;
