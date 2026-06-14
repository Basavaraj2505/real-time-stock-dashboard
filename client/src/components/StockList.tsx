import React from 'react';
import StockCard from './StockCard';
import { SUPPORTED_STOCKS } from '../types';
import type { StockSymbol, StockPrice } from '../types';
import { BarChart2 } from 'lucide-react';

interface Props {
  prices: Record<string, StockPrice>;
  subscriptions: StockSymbol[];
  loadingSymbol: StockSymbol | null;
  onSubscribe: (symbol: StockSymbol) => void;
  onUnsubscribe: (symbol: StockSymbol) => void;
}

export default function StockList({ prices, subscriptions, loadingSymbol, onSubscribe, onUnsubscribe }: Props) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <BarChart2 size={18} className="text-slate-400" />
          <h2 className="text-base font-semibold text-white">All Markets</h2>
        </div>
        <span className="text-xs text-slate-500 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700/50">
          {SUPPORTED_STOCKS.length} stocks
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {SUPPORTED_STOCKS.map((symbol) => (
          <StockCard
            key={symbol}
            symbol={symbol}
            priceData={prices[symbol] ?? null}
            isSubscribed={subscriptions.includes(symbol)}
            onSubscribe={onSubscribe}
            onUnsubscribe={onUnsubscribe}
            isLoading={loadingSymbol === symbol}
          />
        ))}
      </div>
    </section>
  );
}
