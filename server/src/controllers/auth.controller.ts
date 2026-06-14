import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { findOrCreateUser } from '../services/user.service';
import { JWT_EXPIRES_IN } from '../config/constants';
import { logger } from '../utils/logger';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/login
 * Finds or creates a user by email and returns a JWT token.
 * No password required — email-only authentication.
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body as { email?: string };

    // Validate presence
    if (!email || typeof email !== 'string') {
      res.status(400).json({ message: 'Email is required' });
      return;
    }

    // Validate format
    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      res.status(400).json({ message: 'Invalid email format' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      logger.error('JWT_SECRET is not configured in environment variables');
      res.status(500).json({ message: 'Server configuration error' });
      return;
    }

    // Find or create user (upsert pattern)
    const user = await findOrCreateUser(trimmedEmail);

    // Sign JWT with userId and email
    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      secret,
      { expiresIn: JWT_EXPIRES_IN }
    );

    logger.info(`Login successful: ${user.email}`);

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        email: user.email,
        subscriptions: user.subscriptions,
      },
    });
  } catch (err) {
    logger.error('Login controller error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
