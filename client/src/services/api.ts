import axios, { AxiosResponse } from 'axios';
import type {
  LoginResponse,
  SubscriptionsResponse,
  SubscribeResponse,
  StockSymbol,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (email: string): Promise<LoginResponse> => {
  const res: AxiosResponse<LoginResponse> = await api.post('/auth/login', { email });
  return res.data;
};

export const getSubscriptions = async (): Promise<SubscriptionsResponse> => {
  const res: AxiosResponse<SubscriptionsResponse> = await api.get('/stocks/subscriptions');
  return res.data;
};

export const subscribeToStock = async (symbol: StockSymbol): Promise<SubscribeResponse> => {
  const res: AxiosResponse<SubscribeResponse> = await api.post('/stocks/subscribe', { symbol });
  return res.data;
};

export const unsubscribeFromStock = async (symbol: StockSymbol): Promise<SubscribeResponse> => {
  const res: AxiosResponse<SubscribeResponse> = await api.post('/stocks/unsubscribe', { symbol });
  return res.data;
};

export default api;
