import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { SUPPORTED_STOCKS, StockSymbol } from '../config/constants';
import {
  getUserSubscriptions,
  addSubscription,
  removeSubscription,
} from '../services/user.service';
import { logger } from '../utils/logger';

/**
 * GET /api/stocks/subscriptions
 * Returns the current user's list of subscribed stocks.
 */
export const getSubscriptions = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const subscriptions = await getUserSubscriptions(req.userId!);
    res.status(200).json({ subscriptions });
  } catch (err) {
    logger.error('getSubscriptions error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * POST /api/stocks/subscribe
 * Adds a stock symbol to the user's subscriptions.
 * Idempotent — duplicate subscription is a no-op.
 */
export const subscribe = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { symbol } = req.body as { symbol?: string };

    if (!symbol || typeof symbol !== 'string') {
      res.status(400).json({ message: 'Stock symbol is required' });
      return;
    }

    const upperSymbol = symbol.toUpperCase();
    if (!SUPPORTED_STOCKS.includes(upperSymbol as StockSymbol)) {
      res.status(400).json({
        message: `Unsupported stock symbol "${upperSymbol}". Supported symbols: ${SUPPORTED_STOCKS.join(', ')}`,
      });
      return;
    }

    const subscriptions = await addSubscription(req.userId!, upperSymbol as StockSymbol);
    logger.info(`User ${req.userEmail} subscribed to ${upperSymbol}`);

    res.status(200).json({
      subscriptions,
      message: `Subscribed to ${upperSymbol}`,
    });
  } catch (err) {
    logger.error('subscribe error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * POST /api/stocks/unsubscribe
 * Removes a stock symbol from the user's subscriptions.
 */
export const unsubscribe = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { symbol } = req.body as { symbol?: string };

    if (!symbol || typeof symbol !== 'string') {
      res.status(400).json({ message: 'Stock symbol is required' });
      return;
    }

    const upperSymbol = symbol.toUpperCase();
    if (!SUPPORTED_STOCKS.includes(upperSymbol as StockSymbol)) {
      res.status(400).json({
        message: `Unsupported stock symbol "${upperSymbol}". Supported symbols: ${SUPPORTED_STOCKS.join(', ')}`,
      });
      return;
    }

    const subscriptions = await removeSubscription(req.userId!, upperSymbol as StockSymbol);
    logger.info(`User ${req.userEmail} unsubscribed from ${upperSymbol}`);

    res.status(200).json({
      subscriptions,
      message: `Unsubscribed from ${upperSymbol}`,
    });
  } catch (err) {
    logger.error('unsubscribe error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
