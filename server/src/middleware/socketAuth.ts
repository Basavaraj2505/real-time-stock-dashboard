import { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JwtPayload } from './auth.middleware';
import { logger } from '../utils/logger';

/**
 * Socket with authenticated user data attached.
 */
export interface AuthSocket extends Socket {
  userId?: string;
  userEmail?: string;
}

/**
 * Socket.IO authentication middleware.
 * Validates the JWT token from the socket handshake auth object.
 * Rejects the connection if the token is missing or invalid.
 */
export const socketAuthMiddleware = (
  socket: AuthSocket,
  next: (err?: Error) => void
): void => {
  const token = socket.handshake.auth?.token as string | undefined;

  if (!token) {
    logger.warn(`[Socket] Connection rejected — no token | id: ${socket.id}`);
    next(new Error('Authentication required: no token provided'));
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    logger.error('JWT_SECRET is not configured');
    next(new Error('Server configuration error'));
    return;
  }

  try {
    const decoded = jwt.verify(token, secret) as JwtPayload;
    socket.userId = decoded.userId;
    socket.userEmail = decoded.email;
    next();
  } catch {
    logger.warn(`[Socket] Connection rejected — invalid token | id: ${socket.id}`);
    next(new Error('Invalid or expired token'));
  }
};
