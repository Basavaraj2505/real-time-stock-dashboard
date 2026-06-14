// Supported stock symbols — exactly 5 as per assignment requirements
export type StockSymbol = 'GOOG' | 'TSLA' | 'AMZN' | 'META' | 'NVDA';

export const SUPPORTED_STOCKS: StockSymbol[] = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

// Realistic base prices for each stock
export const BASE_PRICES: Record<StockSymbol, number> = {
  GOOG: 175.00,
  TSLA: 310.00,
  AMZN: 185.00,
  META: 510.00,
  NVDA: 900.00,
};

export const JWT_EXPIRES_IN = '7d';
export const PRICE_UPDATE_INTERVAL_MS = 1000; // 1 second
export const PRICE_VOLATILITY = 0.002;         // ±0.2% max move per tick
