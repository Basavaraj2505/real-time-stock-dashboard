import { Server as SocketIOServer } from 'socket.io';
import { AuthSocket, socketAuthMiddleware } from '../middleware/socketAuth';
import { SUPPORTED_STOCKS, StockSymbol } from '../config/constants';
import { getUserSubscriptions } from '../services/user.service';
import { logger } from '../utils/logger';

/**
 * Initialize all Socket.IO event handlers.
 *
 * Room architecture:
 * - Each supported stock symbol is a Socket.IO room (e.g. "GOOG", "TSLA").
 * - When a user subscribes, their socket joins that room.
 * - The price generator emits only to the room, so only subscribed users receive updates.
 */
export function initializeSocketIO(io: SocketIOServer): void {
  // Apply JWT authentication middleware to every socket connection
  io.use((socket, next) => socketAuthMiddleware(socket as AuthSocket, next));

  io.on('connection', async (socket) => {
    const authSocket = socket as AuthSocket;
    const userId = authSocket.userId!;
    const userEmail = authSocket.userEmail!;

    logger.info(`[Socket] Connected — id: ${socket.id} | user: ${userEmail}`);

    // On connect: auto-join all rooms for the user's existing subscriptions
    try {
      const subscriptions = await getUserSubscriptions(userId);

      for (const symbol of subscriptions) {
        await socket.join(symbol);
        logger.info(`[Socket] Auto-joined room "${symbol}" for user: ${userEmail}`);
      }

      socket.emit('connection_ack', {
        message: 'Connected to StockPulse',
        userId,
        subscriptions,
      });
    } catch (err) {
      logger.error(`[Socket] Failed to restore subscriptions for ${userEmail}:`, err);
    }

    // Handle subscribe_stock event
    socket.on('subscribe_stock', async (data: { symbol: string }) => {
      const symbol = (data?.symbol ?? '').toUpperCase() as StockSymbol;

      if (!SUPPORTED_STOCKS.includes(symbol)) {
        socket.emit('error', {
          message: `Unsupported stock symbol: "${symbol}". Supported: ${SUPPORTED_STOCKS.join(', ')}`,
        });
        return;
      }

      await socket.join(symbol);
      logger.info(`[Socket] ${userEmail} joined room "${symbol}"`);
      socket.emit('subscribe_ack', { symbol, message: `Subscribed to ${symbol}` });
    });

    // Handle unsubscribe_stock event
    socket.on('unsubscribe_stock', async (data: { symbol: string }) => {
      const symbol = (data?.symbol ?? '').toUpperCase() as StockSymbol;

      if (!SUPPORTED_STOCKS.includes(symbol)) {
        socket.emit('error', {
          message: `Unsupported stock symbol: "${symbol}". Supported: ${SUPPORTED_STOCKS.join(', ')}`,
        });
        return;
      }

      await socket.leave(symbol);
      logger.info(`[Socket] ${userEmail} left room "${symbol}"`);
      socket.emit('unsubscribe_ack', { symbol, message: `Unsubscribed from ${symbol}` });
    });

    socket.on('disconnect', (reason) => {
      logger.info(`[Socket] Disconnected — id: ${socket.id} | reason: ${reason} | user: ${userEmail}`);
    });
  });
}
