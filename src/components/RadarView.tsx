import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  Flame,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import type { AssetCategory, PoolTelemetry } from '../types';
import { evaluateLongTailRisk } from '../lib/scoring';

interface RadarViewProps {
  pools: PoolTelemetry[];
  feed: 'trending' | 'new';
  loading: boolean;
  onChangeFeed: (feed: 'trending' | 'new') => void;
  onSearch: (query: string) => void;
  onInspectAgent: (pool: PoolTelemetry) => void;
  onSimulateTrade: (pool: PoolTelemetry) => void;
}

const CATEGORIES: Array<{ id: 'all' | AssetCategory; label: string }> = [
  { id: 'all', label: 'All Assets' },
  { id: 'tokenized-stock', label: 'Tokenized Stocks' },
  { id: 'defi', label: 'Solana DeFi' },
  { id: 'long-tail', label: 'Long-Tail' },
  { id: 'meme', label: 'Meme' }
];

function formatUsd(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

function formatPrice(p: number): string {
  if (p >= 1) return `$${p.toFixed(2)}`;
  if (p >= 0.01) return `$${p.toFixed(4)}`;
  return `$${p.toFixed(7)}`;
}

function buildSparklinePoints(change24h: number, change1h: number): string {
  const start = 22;
  const end = change24h >= 0 ? Math.max(4, 18 - Math.min(14, change24h * 0.4)) : Math.min(28, 18 + Math.min(10, Math.abs(change24h) * 0.4));
  const mid1 = Math.max(3, Math.min(29, (start + end) / 2 + (change1h >= 0 ? -3 : 3)));
  const mid2 = Math.max(3, Math.min(29, end + (change1h >= 0 ? 2 : -2)));
  return `0,${start} 28,${(start + mid1) / 2} 56,${mid1} 84,${mid2} 112,${end}`;
}

export const RadarView: React.FC<RadarViewProps> = ({
  pools,
  feed,
  loading,
  onChangeFeed,
  onSearch,
  onInspectAgent,
  onSimulateTrade
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | AssetCategory>('all');

  const filtered = useMemo(() => {
    if (category === 'all') return pools;
    return pools.filter((p) => p.category === category);
  }, [pools, category]);

  const kpis = useMemo(() => {
    const totalLiq = filtered.reduce((s, p) => s + p.liquidityUsd, 0);
    const totalVol = filtered.reduce((s, p) => s + p.volume24hUsd, 0);
    const avgScore =
      filtered.length > 0
        ? Math.round(
            filtered.reduce((s, p) => s + evaluateLongTailRisk(p).tailScore, 0) /
              filtered.length
          )
        : 0;
    const rwaCount = pools.filter((p) => p.category === 'tokenized-stock').length;
    return { totalLiq, totalVol, avgScore, rwaCount };
  }, [filtered, pools]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="space-y-5">
      {/* Market KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-surface p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Tracked Liquidity</div>
          <div className="mt-1 text-lg font-bold text-white">{formatUsd(kpis.totalLiq)}</div>
        </div>
        <div className="rounded-2xl border border-slate-800/90 bg-surface p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">24h DEX Volume</div>
          <div className="mt-1 text-lg font-bold text-solanaGreen">{formatUsd(kpis.totalVol)}</div>
        </div>
        <div className="rounded-2xl border border-slate-800/90 bg-surface p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Avg TailScore</div>
          <div className="mt-1 text-lg font-bold text-white">{kpis.avgScore}/100</div>
        </div>
        <div className="rounded-2xl border border-slate-800/90 bg-surface p-4">
          <div className="text-[11px] uppercase tracking-wider text-slate-400">Tokenized Stocks</div>
          <div className="mt-1 text-lg font-bold text-purple-300">{kpis.rwaCount} Pools</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onChangeFeed('trending')}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              feed === 'trending'
                ? 'bg-solanaGreen text-obsidian'
                : 'border border-slate-800 bg-surface text-slate-300 hover:border-slate-700'
            }`}
          >
            <Flame className="h-4 w-4" />
            Trending Pools
          </button>
          <button
            onClick={() => onChangeFeed('new')}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
              feed === 'new'
                ? 'bg-solanaPurple text-white'
                : 'border border-slate-800 bg-surface text-slate-300 hover:border-slate-700'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            New Long-Tail
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol, pool, or mint..."
            className="min-h-[44px] w-full rounded-xl border border-slate-800 bg-surface pl-10 pr-20 text-sm text-white placeholder-slate-500 focus:border-solanaGreen focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-surfaceLight px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            Search
          </button>
        </form>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              category === c.id
                ? 'bg-slate-100 text-obsidian'
                : 'border border-slate-800 bg-surface text-slate-400 hover:text-slate-200'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-surface p-5"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-surface p-8 text-center text-sm text-slate-400">
          No Solana pools matched this filter. Try switching to All Assets or clearing your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pool) => {
            const report = evaluateLongTailRisk(pool);
            const isUp = pool.priceChange24h >= 0;
            const sparkPoints = buildSparklinePoints(pool.priceChange24h, pool.priceChange1h);

            return (
              <div
                key={pool.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-surface p-5 transition hover:border-slate-700"
              >
                <div>
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-semibold text-white">{pool.name}</h3>
                        <span className="rounded-md bg-surfaceLight px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {pool.dexName}
                        </span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {pool.baseTokenAddress.slice(0, 6)}…{pool.baseTokenAddress.slice(-4)}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl px-2.5 py-1 text-right text-xs font-bold ${
                        report.tailScore >= 75
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : report.tailScore >= 50
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      Score {report.tailScore}
                    </div>
                  </div>

                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-2xl font-bold tracking-tight text-white">
                        {formatPrice(pool.priceUsd)}
                      </span>
                      <div
                        className={`mt-0.5 flex items-center gap-1 text-xs font-semibold ${
                          isUp ? 'text-solanaGreen' : 'text-rose-400'
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {isUp ? '+' : ''}
                        {pool.priceChange24h.toFixed(1)}% (24h)
                      </div>
                    </div>

                    <svg width="112" height="32" viewBox="0 0 112 32" className="shrink-0 overflow-visible">
                      <polyline
                        fill="none"
                        stroke={isUp ? '#14F195' : '#FB7185'}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={sparkPoints}
                      />
                    </svg>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-obsidian/70 p-3 text-xs">
                    <div>
                      <div className="text-slate-500">Liquidity</div>
                      <div className="mt-0.5 font-semibold text-slate-200">
                        {formatUsd(pool.liquidityUsd)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">24h Vol</div>
                      <div className="mt-0.5 font-semibold text-slate-200">
                        {formatUsd(pool.volume24hUsd)}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500">Buy Flow</div>
                      <div className="mt-0.5 font-semibold text-slate-200">
                        {report.buyPressurePct}%
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onInspectAgent(pool)}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-solanaPurple/20 px-3 py-2 text-xs font-semibold text-purple-300 transition hover:bg-solanaPurple/30"
                  >
                    <Bot className="h-4 w-4" />
                    AI Audit
                  </button>
                  <button
                    onClick={() => onSimulateTrade(pool)}
                    className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-solanaGreen/15 px-3 py-2 text-xs font-semibold text-solanaGreen transition hover:bg-solanaGreen/25"
                  >
                    <Activity className="h-4 w-4" />
                    Exit Sim
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
