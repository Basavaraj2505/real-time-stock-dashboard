export type StockSymbol = 'GOOG' | 'TSLA' | 'AMZN' | 'META' | 'NVDA';

export const SUPPORTED_STOCKS: StockSymbol[] = ['GOOG', 'TSLA', 'AMZN', 'META', 'NVDA'];

export interface User {
  _id: string;
  email: string;
  subscriptions: StockSymbol[];
}

export interface AuthState {
  token: string | null;
  user: User | null;
}

export interface StockPrice {
  symbol: StockSymbol;
  price: number;
  prevPrice: number;
  change: number;
  changePercent: number;
  direction: 'up' | 'down' | 'flat';
  timestamp: string;
}

export type ConnectionStatus = 'connected' | 'disconnected' | 'reconnecting';

export interface LoginResponse {
  token: string;
  user: User;
}

export interface SubscriptionsResponse {
  subscriptions: StockSymbol[];
}

export interface SubscribeResponse {
  subscriptions: StockSymbol[];
  message: string;
}

export interface ConnectionAck {
  message: string;
  userId: string;
  subscriptions: StockSymbol[];
}

export interface ApiError {
  message: string;
}
