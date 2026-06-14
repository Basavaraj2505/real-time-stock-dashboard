import { Router } from 'express';
import { login } from '../controllers/auth.controller';

const router = Router();

/**
 * POST /api/auth/login
 * Public endpoint — no auth middleware required.
 */
router.post('/login', login);

export default router;
