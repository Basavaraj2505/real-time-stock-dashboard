import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import {
  getSubscriptions,
  subscribe,
  unsubscribe,
} from '../controllers/stocks.controller';

const router = Router();

// All stock routes are JWT-protected
router.use(authMiddleware as any);

/**
 * GET /api/stocks/subscriptions
 */
router.get('/subscriptions', getSubscriptions as any);

/**
 * POST /api/stocks/subscribe
 */
router.post('/subscribe', subscribe as any);

/**
 * POST /api/stocks/unsubscribe
 */
router.post('/unsubscribe', unsubscribe as any);

export default router;
