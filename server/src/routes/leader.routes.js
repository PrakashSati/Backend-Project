import { Router } from 'express';
import { listLeaders, serveLeaderImage } from '../controllers/leader.controller.js';

const router = Router();

router.get('/', listLeaders);
router.get('/images/:filename', serveLeaderImage);

export default router;
