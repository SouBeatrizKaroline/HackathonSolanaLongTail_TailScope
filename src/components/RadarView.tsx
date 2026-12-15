import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  Copy,
  Flame,
  Newspaper,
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
  { id: 'all', label: 'All' },
  { id: 'tokenized-stock', label: 'Stocks / RWA' },
  { id: 'defi', label: 'DeFi' },
  { id: 'long-tail', label: 'Long-Tail' },
  { id: 'meme', label: 'Meme' }
];

function formatUsd(n: number): string {
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function formatPrice(p: number): string {
  if (p >= 1) return `$${p.toFixed(2)}`;
  if (p >= 0.01) return `$${p.toFixed(4)}`;
  return `$${p.toFixed(6)}`;
}

function buildSparklinePoints(change24h: number, change1h: number): string {
  const start = 20;
  const end =
    change24h >= 0
      ? Math.max(4, 16 - Math.min(12, change24h * 0.35))
      : Math.min(26, 16 + Math.min(10, Math.abs(change24h) * 0.35));
  const mid1 = Math.max(3, Math.min(27, (start + end) / 2 + (change1h >= 0 ? -3 : 3)));
  const mid2 = Math.max(3, Math.min(27, end + (change1h >= 0 ? 2 : -2)));
  return `0,${start} 24,${(start + mid1) / 2} 48,${mid1} 72,${mid2} 96,${end}`;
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
  const [copiedRecap, setCopiedRecap] = useState(false);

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

  const dailyRecap = useMemo(() => {
    if (filtered.length === 0) return null;
    const topGainer = [...filtered].sort((a, b) => b.priceChange24h - a.priceChange24h)[0];
    const topVolume = [...filtered].sort((a, b) => b.volume24hUsd - a.volume24hUsd)[0];
    const thinRisk = filtered.find((p) => p.liquidityUsd < 25_000);

    const summary = `${topGainer.name} leads 24h momentum (${
      topGainer.priceChange24h >= 0 ? '+' : ''
    }${topGainer.priceChange24h.toFixed(1)}%), while ${topVolume.name} tops volume (${formatUsd(
      topVolume.volume24hUsd
    )}).${
      thinRisk ? ` Thin-depth alert: ${thinRisk.name} (${formatUsd(thinRisk.liquidityUsd)}).` : ''
    }`;

    const demo = filtered.some(p => p.source === 'demo-fixture');
    const thread = [
      `1/2 📊 Solana Long-Tail Recap (Data by @coingecko API)\n• Liquidity: ${formatUsd(
        kpis.totalLiq
      )} | 24h Vol: ${formatUsd(kpis.totalVol)} | Avg. TailScore: ${kpis.avgScore}/100`,
      `2/2 🔥 Movers:\n• 24h leader: ${topGainer.name} (${
        topGainer.priceChange24h >= 0 ? '+' : ''
      }${topGainer.priceChange24h.toFixed(1)}%)\n• Volume Leader: ${topVolume.name} (${formatUsd(
        topVolume.volume24hUsd
      )})\n${
        thinRisk
          ? `• ⚠️ Thin Pool: ${thinRisk.name} (${formatUsd(thinRisk.liquidityUsd)})`
          : '• ✅ No sampled pool below $25K reserves'
      }`
    ].join('\n\n---\n\n');

    return { summary, thread: (demo ? 'ILLUSTRATIVE DEMO — NOT LIVE MARKET DATA\n\n' : '') + thread };
  }, [filtered, kpis]);

  const handleCopyRecap = async () => {
    if (!dailyRecap) return;
    await navigator.clipboard.writeText(dailyRecap.thread);
    setCopiedRecap(true);
    setTimeout(() => setCopiedRecap(false), 2000);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="space-y-4">
      {/* Compact Insight Bar */}
      {dailyRecap && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-500/20 bg-[#0D131F] px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5 text-xs text-slate-300 sm:items-center">
            <Newspaper className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400 sm:mt-0" />
            <span>
              <strong className="text-emerald-400">Market recap:</strong> {dailyRecap.summary}
            </span>
          </div>
          <button
            onClick={handleCopyRecap}
            className="flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Copy className="h-3.5 w-3.5" />
            {copiedRecap ? 'Copied!' : 'Copy recap'}
          </button>
        </div>
      )}

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#0D131F] px-4 py-3">
          <div className="text-[11px] text-slate-400">Liquidity</div>
          <div className="text-base font-bold text-white">{formatUsd(kpis.totalLiq)}</div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#0D131F] px-4 py-3">
          <div className="text-[11px] text-slate-400">24h Volume</div>
          <div className="text-base font-bold text-emerald-400">{formatUsd(kpis.totalVol)}</div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#0D131F] px-4 py-3">
          <div className="text-[11px] text-slate-400">Avg TailScore</div>
          <div className="text-base font-bold text-white">{kpis.avgScore}/100</div>
        </div>
        <div className="rounded-xl border border-slate-800/80 bg-[#0D131F] px-4 py-3">
          <div className="text-[11px] text-slate-400">Stocks / RWA</div>
          <div className="text-base font-bold text-violet-300">{kpis.rwaCount} Pools</div>
        </div>
      </div>

      {/* Controls & Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => onChangeFeed('trending')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              feed === 'trending'
                ? 'bg-emerald-400 text-slate-950'
                : 'border border-slate-800 bg-[#0D131F] text-slate-300 hover:border-slate-700'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Trending
          </button>
          <button
            onClick={() => onChangeFeed('new')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              feed === 'new'
                ? 'bg-violet-500 text-white'
                : 'border border-slate-800 bg-[#0D131F] text-slate-300 hover:border-slate-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Pools
          </button>

          <div className="mx-1 hidden h-5 w-px bg-slate-800 sm:block" />

          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                category === c.id
                  ? 'bg-slate-200 text-slate-950'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search token symbol or mint address"
            placeholder="Symbol or mint..."
            className="w-full rounded-lg border border-slate-800 bg-[#0D131F] py-2 pl-8 pr-16 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700"
          >
            Go
          </button>
        </form>
      </div>

      {/* Pool Cards */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-xl border border-slate-800 bg-[#0D131F]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-[#0D131F] p-8 text-center text-xs text-slate-400">
          No Solana pools matched this filter.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((pool) => {
            const report = evaluateLongTailRisk(pool);
            const isUp = pool.priceChange24h >= 0;
            const sparkPoints = buildSparklinePoints(pool.priceChange24h, pool.priceChange1h);

            return (
              <div
                key={pool.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0D131F] p-4 transition hover:border-emerald-500/40"
              >
                <div>
                  <div className="mb-2.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="truncate text-sm font-bold text-white">{pool.name}</h3>
                        <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300">
                          {pool.dexName}
                        </span>
                      </div>
                      <p className="font-mono text-[10px] text-slate-500">
                        {pool.baseTokenAddress.slice(0, 6)}…{pool.baseTokenAddress.slice(-4)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                        report.tailScore >= 75
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : report.tailScore >= 50
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-rose-500/15 text-rose-400'
                      }`}
                    >
                      {report.tailScore}
                    </span>
                  </div>

                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xl font-bold tracking-tight text-white">
                        {formatPrice(pool.priceUsd)}
                      </div>
                      <div
                        className={`flex items-center gap-1 text-xs font-semibold ${
                          isUp ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {isUp ? '+' : ''}
                        {pool.priceChange24h.toFixed(1)}%
                      </div>
                    </div>

                    <svg role="img" aria-label="Illustrative momentum indicator, not historical prices" width="96" height="28" viewBox="0 0 96 28" className="shrink-0 overflow-visible">
                      <polyline
                        fill="none"
                        stroke={isUp ? '#34D399' : '#FB7185'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={sparkPoints}
                      />
                    </svg>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-[#070A12] px-3 py-2 text-[11px]">
                    <div>
                      <span className="text-slate-500">Liq</span>{' '}
                      <span className="font-semibold text-slate-200">{formatUsd(pool.liquidityUsd)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Vol</span>{' '}
                      <span className="font-semibold text-slate-200">{formatUsd(pool.volume24hUsd)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Buy</span>{' '}
                      <span className="font-semibold text-slate-200">{report.buyPressurePct}%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onInspectAgent(pool)}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-violet-500/15 py-2 text-xs font-semibold text-violet-300 transition hover:bg-violet-500/25"
                  >
                    <Bot className="h-3.5 w-3.5" />
                    Research
                  </button>
                  <button
                    onClick={() => onSimulateTrade(pool)}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <Activity className="h-3.5 w-3.5" />
                    Liquidity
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
