import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToStock, unsubscribeFromStock, getSubscriptions } from '../services/api';
import { connectSocket, disconnectSocket, joinStockRoom, leaveStockRoom, rejoinAllRooms } from '../sockets/stockSocket';
import Sidebar from '../components/Sidebar';
import StockList from '../components/StockList';
import Portfolio from '../components/Portfolio';
import LoadingSpinner from '../components/LoadingSpinner';
import type { StockSymbol, StockPrice, ConnectionStatus } from '../types';

export default function DashboardPage() {
  const { token, user, clearAuth } = useAuth();
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<StockSymbol[]>(user?.subscriptions ?? []);
  const [prices, setPrices] = useState<Record<string, StockPrice>>({});
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [loadingSymbol, setLoadingSymbol] = useState<StockSymbol | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const subscriptionsRef = useRef<StockSymbol[]>(subscriptions);
  subscriptionsRef.current = subscriptions;

  const handlePriceUpdate = useCallback((data: StockPrice) => {
    setPrices((prev) => ({ ...prev, [data.symbol]: data }));
  }, []);

  const handleStatusChange = useCallback((status: ConnectionStatus) => {
    setConnectionStatus(status);
    if (status === 'connected') {
      rejoinAllRooms(subscriptionsRef.current);
    }
  }, []);

  useEffect(() => {
    if (!token) { navigate('/', { replace: true }); return; }

    let mounted = true;

    const init = async () => {
      try {
        const data = await getSubscriptions();
        if (!mounted) return;

        setSubscriptions(data.subscriptions);
        subscriptionsRef.current = data.subscriptions;

        connectSocket(token, handleStatusChange, handlePriceUpdate);
      } catch (err: any) {
        if (mounted) {
          if (err?.response?.status === 401) {
            clearAuth();
            navigate('/', { replace: true });
          } else {
            setPageError('Failed to load dashboard. Please refresh the page.');
          }
        }
      } finally {
        if (mounted) setPageLoading(false);
      }
    };

    init();
    return () => { mounted = false; disconnectSocket(); };
  }, [token, navigate, handleStatusChange, handlePriceUpdate, clearAuth]);

  const handleSubscribe = useCallback(async (symbol: StockSymbol) => {
    setLoadingSymbol(symbol);
    try {
      const data = await subscribeToStock(symbol);
      setSubscriptions(data.subscriptions);
      joinStockRoom(symbol);
    } catch (err: any) {
      console.error('Subscribe failed:', err?.response?.data?.message ?? err.message);
    } finally {
      setLoadingSymbol(null);
    }
  }, []);

  const handleUnsubscribe = useCallback(async (symbol: StockSymbol) => {
    setLoadingSymbol(symbol);
    try {
      const data = await unsubscribeFromStock(symbol);
      setSubscriptions(data.subscriptions);
      leaveStockRoom(symbol);
      setPrices((prev) => { const next = { ...prev }; delete next[symbol]; return next; });
    } catch (err: any) {
      console.error('Unsubscribe failed:', err?.response?.data?.message ?? err.message);
    } finally {
      setLoadingSymbol(null);
    }
  }, []);

  const handleLogout = useCallback(() => {
    disconnectSocket();
    clearAuth();
    navigate('/', { replace: true });
  }, [clearAuth, navigate]);

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <LoadingSpinner size="lg" label="Loading dashboard..." />
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-red-400 font-medium mb-3">{pageError}</p>
          <button onClick={() => window.location.reload()} className="text-brand-400 hover:text-brand-300 text-sm underline underline-offset-2">
            Refresh page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-900 flex">
      <Sidebar connectionStatus={connectionStatus} onLogout={handleLogout} />

      <main className="flex-1 ml-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 bg-surface-900/95 backdrop-blur-sm border-b border-slate-800/70 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Market Dashboard</h1>
              <p className="text-slate-500 text-xs mt-0.5">Prices update every second · WebSocket</p>
            </div>
            <div className="text-right">
              <p className="text-slate-500 text-[11px]">Signed in as</p>
              <p id="dashboard-user-email" className="text-white text-sm font-semibold">{user?.email}</p>
            </div>
          </div>
        </header>

        <div className="flex-1 p-6 space-y-10">
          <Portfolio
            subscriptions={subscriptions}
            prices={prices}
            loadingSymbol={loadingSymbol}
            onSubscribe={handleSubscribe}
            onUnsubscribe={handleUnsubscribe}
          />

          <div className="border-t border-slate-800/60" />

          <StockList
            prices={prices}
            subscriptions={subscriptions}
            loadingSymbol={loadingSymbol}
            onSubscribe={handleSubscribe}
            onUnsubscribe={handleUnsubscribe}
          />
        </div>
      </main>
    </div>
  );
}
