import React, { useEffect, useRef, useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { StockPrice, StockSymbol } from '../types';

interface Props {
  symbol: StockSymbol;
  priceData: StockPrice | null;
  isSubscribed: boolean;
  onSubscribe: (symbol: StockSymbol) => void;
  onUnsubscribe: (symbol: StockSymbol) => void;
  isLoading?: boolean;
  showActions?: boolean;
}

const STOCK_META: Record<StockSymbol, { name: string; accent: string; bg: string }> = {
  GOOG: { name: 'Alphabet Inc.',    accent: '#4285F4', bg: 'from-blue-500/10' },
  TSLA: { name: 'Tesla Inc.',       accent: '#E31937', bg: 'from-red-500/10'  },
  AMZN: { name: 'Amazon.com Inc.', accent: '#FF9900', bg: 'from-orange-500/10' },
  META: { name: 'Meta Platforms',   accent: '#0668E1', bg: 'from-blue-600/10' },
  NVDA: { name: 'NVIDIA Corp.',     accent: '#76B900', bg: 'from-green-500/10' },
};

export default function StockCard({
  symbol,
  priceData,
  isSubscribed,
  onSubscribe,
  onUnsubscribe,
  isLoading = false,
  showActions = true,
}: Props) {
  const [flashClass, setFlashClass] = useState<string>('');
  const prevPriceRef = useRef<number | null>(null);
  const meta = STOCK_META[symbol];

  useEffect(() => {
    if (!priceData) return;
    const prev = prevPriceRef.current;
    prevPriceRef.current = priceData.price;
    if (prev === null || prev === priceData.price) return;

    const cls = priceData.price > prev ? 'animate-price-up' : 'animate-price-down';
    setFlashClass(cls);
    const timer = setTimeout(() => setFlashClass(''), 650);
    return () => clearTimeout(timer);
  }, [priceData?.price]);

  const price = priceData?.price ?? null;
  const change = priceData?.change ?? 0;
  const changePercent = priceData?.changePercent ?? 0;
  const direction = priceData?.direction ?? 'flat';

  const isGain = direction === 'up';
  const isLoss = direction === 'down';

  const changeColor = isGain ? 'text-emerald-400' : isLoss ? 'text-red-400' : 'text-slate-400';

  return (
    <div
      className={[
        'relative overflow-hidden rounded-2xl border transition-all duration-300 group',
        `bg-gradient-to-br ${meta.bg} to-slate-900/90 backdrop-blur-sm`,
        isSubscribed
          ? 'border-brand-500/30 shadow-card shadow-brand-500/10'
          : 'border-slate-700/40 hover:border-slate-600/50',
        flashClass,
        'p-5',
      ].join(' ')}
    >
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ backgroundColor: meta.accent }}
      />

      {isSubscribed && (
        <div className="absolute inset-0 bg-brand-500/3 pointer-events-none" />
      )}

      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-base font-bold text-white tracking-wide leading-none">
              {symbol}
            </span>
            {isSubscribed && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30 uppercase tracking-wider">
                LIVE
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{meta.name}</p>
        </div>

        {showActions && (
          <button
            id={`stock-${symbol}-${isSubscribed ? 'unsubscribe' : 'subscribe'}-btn`}
            onClick={() => isSubscribed ? onUnsubscribe(symbol) : onSubscribe(symbol)}
            disabled={isLoading}
            className={[
              'ml-2 flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200',
              isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95',
              isSubscribed
                ? 'bg-slate-700/80 text-slate-300 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 border border-slate-600/60'
                : 'bg-brand-600 text-white hover:bg-brand-500 border border-brand-500/40 shadow-sm shadow-brand-500/20',
            ].join(' ')}
          >
            {isLoading ? '...' : isSubscribed ? 'Remove' : 'Subscribe'}
          </button>
        )}
      </div>

      <div>
        {price !== null ? (
          <>
            <div className="text-2xl font-bold text-white font-mono tabular leading-none">
              ${price.toFixed(2)}
            </div>
            <div className={`flex items-center gap-1.5 mt-1.5 text-xs font-semibold ${changeColor}`}>
              {isGain ? <TrendingUp size={13} /> : isLoss ? <TrendingDown size={13} /> : <Minus size={13} />}
              <span>{isGain ? '+' : ''}{change.toFixed(2)}</span>
              <span className="text-slate-600">|</span>
              <span>{isGain ? '+' : ''}{changePercent.toFixed(3)}%</span>
            </div>
          </>
        ) : (
          <div className="space-y-2">
            <div className="h-7 w-28 bg-slate-700/50 rounded-lg animate-pulse" />
            <div className="h-3.5 w-20 bg-slate-700/30 rounded animate-pulse" />
          </div>
        )}
      </div>

      {priceData?.timestamp && (
        <p className="text-[10px] text-slate-700 mt-3 font-mono">
          {new Date(priceData.timestamp).toLocaleTimeString()}
        </p>
      )}
    </div>
  );
}
