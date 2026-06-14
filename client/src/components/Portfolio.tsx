import React from 'react';
import StockCard from './StockCard';
import type { StockSymbol, StockPrice } from '../types';
import { TrendingUp, Sparkles } from 'lucide-react';

interface Props {
  subscriptions: StockSymbol[];
  prices: Record<string, StockPrice>;
  loadingSymbol: StockSymbol | null;
  onSubscribe: (symbol: StockSymbol) => void;
  onUnsubscribe: (symbol: StockSymbol) => void;
}

export default function Portfolio({ subscriptions, prices, loadingSymbol, onSubscribe, onUnsubscribe }: Props) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp size={18} className="text-brand-400" />
          <h2 className="text-base font-semibold text-white">My Portfolio</h2>
        </div>
        {subscriptions.length > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs bg-brand-500/15 text-brand-400 border border-brand-500/25 px-2.5 py-0.5 rounded-full font-medium">
            <Sparkles size={10} />
            {subscriptions.length} live
          </span>
        ) : (
          <span className="text-xs text-slate-500 bg-slate-800/80 px-2.5 py-0.5 rounded-full border border-slate-700/50">
            0 subscriptions
          </span>
        )}
      </div>

      {subscriptions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700/60 p-10 text-center animate-fade-in">
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-800/80 flex items-center justify-center border border-slate-700/40">
              <TrendingUp size={22} className="text-slate-600" />
            </div>
          </div>
          <p className="text-slate-300 text-sm font-medium mb-1">No stocks in your portfolio</p>
          <p className="text-slate-600 text-xs">Subscribe to stocks below to track live prices here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
          {subscriptions.map((symbol) => (
            <StockCard
              key={symbol}
              symbol={symbol}
              priceData={prices[symbol] ?? null}
              isSubscribed
              onSubscribe={onSubscribe}
              onUnsubscribe={onUnsubscribe}
              isLoading={loadingSymbol === symbol}
            />
          ))}
        </div>
      )}
    </section>
  );
}
