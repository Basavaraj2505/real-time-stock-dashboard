import { Server as SocketIOServer } from 'socket.io';
import {
  StockSymbol,
  SUPPORTED_STOCKS,
  BASE_PRICES,
  PRICE_UPDATE_INTERVAL_MS,
  PRICE_VOLATILITY,
} from '../config/constants';
import { logger } from '../utils/logger';

/**
 * Payload emitted to clients on every price update.
 */
export interface StockPricePayload {
  symbol: StockSymbol;
  price: number;
  prevPrice: number;
  change: number;
  changePercent: number;
  direction: 'up' | 'down' | 'flat';
  timestamp: string;
}

// Maintain current prices in memory, initialized from base prices
const currentPrices: Record<StockSymbol, number> = { ...BASE_PRICES };

/**
 * Geometric Brownian Motion-inspired random walk.
 * Generates the next price with a bounded ±0.2% fluctuation.
 */
function generateNextPrice(symbol: StockSymbol): StockPricePayload {
  const prevPrice = currentPrices[symbol];

  // Random drift in [-volatility, +volatility]
  const drift = (Math.random() - 0.5) * 2 * PRICE_VOLATILITY;
  const newPrice = parseFloat((prevPrice * (1 + drift)).toFixed(2));
  currentPrices[symbol] = newPrice;

  const change = parseFloat((newPrice - prevPrice).toFixed(2));
  const changePercent = parseFloat(((change / prevPrice) * 100).toFixed(4));
  const direction: 'up' | 'down' | 'flat' =
    change > 0 ? 'up' : change < 0 ? 'down' : 'flat';

  return {
    symbol,
    price: newPrice,
    prevPrice,
    change,
    changePercent,
    direction,
    timestamp: new Date().toISOString(),
  };
}

let intervalId: ReturnType<typeof setInterval> | null = null;

/**
 * Start the price generator.
 * Every 1 second, generates new prices for all 5 stocks and emits
 * them ONLY to the Socket.IO room for that symbol.
 * Only users who have joined the room (i.e. subscribed) receive the update.
 */
export function startPriceGenerator(io: SocketIOServer): void {
  if (intervalId) {
    logger.warn('Price generator is already running — skipping duplicate start');
    return;
  }

  logger.info(`Starting price generator | interval: ${PRICE_UPDATE_INTERVAL_MS}ms | stocks: ${SUPPORTED_STOCKS.join(', ')}`);

  intervalId = setInterval(() => {
    for (const symbol of SUPPORTED_STOCKS) {
      const payload = generateNextPrice(symbol);
      // Emit ONLY to the room for this symbol — not a global broadcast
      io.to(symbol).emit('stock_price_update', payload);
    }
  }, PRICE_UPDATE_INTERVAL_MS);
}

/**
 * Stop the price generator (used for graceful shutdown).
 */
export function stopPriceGenerator(): void {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    logger.info('Price generator stopped');
  }
}

/**
 * Get a snapshot of current prices.
 */
export function getCurrentPrices(): Record<StockSymbol, number> {
  return { ...currentPrices };
}
