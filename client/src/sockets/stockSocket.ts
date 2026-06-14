import { io, Socket } from 'socket.io-client';
import type { StockPrice, StockSymbol, ConnectionStatus } from '../types';

const SOCKET_URL = 'http://localhost:5000';

let socket: Socket | null = null;

export function getSocket(): Socket | null {
  return socket;
}

export function connectSocket(
  token: string,
  onStatusChange: (status: ConnectionStatus) => void,
  onPriceUpdate: (data: StockPrice) => void
): Socket {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
  }

  socket = io(SOCKET_URL, {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.info('[Socket] Connected:', socket?.id);
    onStatusChange('connected');
  });

  socket.on('disconnect', (reason) => {
    console.info('[Socket] Disconnected:', reason);
    onStatusChange('disconnected');
  });

  socket.on('connect_error', (err) => {
    console.warn('[Socket] Connection error:', err.message);
    onStatusChange('reconnecting');
  });

  socket.on('stock_price_update', (data: StockPrice) => {
    onPriceUpdate(data);
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}

export function joinStockRoom(symbol: StockSymbol): void {
  if (socket?.connected) {
    socket.emit('subscribe_stock', { symbol });
    console.info(`[Socket] Joined room: ${symbol}`);
  } else {
    console.warn('[Socket] Cannot join room — socket not connected');
  }
}

export function leaveStockRoom(symbol: StockSymbol): void {
  if (socket?.connected) {
    socket.emit('unsubscribe_stock', { symbol });
    console.info(`[Socket] Left room: ${symbol}`);
  } else {
    console.warn('[Socket] Cannot leave room — socket not connected');
  }
}

export function rejoinAllRooms(subscriptions: StockSymbol[]): void {
  if (!socket?.connected || subscriptions.length === 0) return;
  subscriptions.forEach((symbol) => {
    socket!.emit('subscribe_stock', { symbol });
  });
  console.info('[Socket] Re-joined rooms:', subscriptions.join(', '));
}
