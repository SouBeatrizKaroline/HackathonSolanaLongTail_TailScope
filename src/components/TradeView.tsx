import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Route,
  ShieldCheck
} from 'lucide-react';
import type { PoolTelemetry } from '../types';
import { simulateExitImpact } from '../lib/scoring';
import { fetchLiveJupiterExitQuote, type LiveJupiterQuote } from '../lib/jupiter';
import { auditSolanaMint } from '../lib/solana';

interface TradeViewProps {
  pool: PoolTelemetry;
}

export const TradeView: React.FC<TradeViewProps> = ({ pool }) => {
  const [customSizeUsd, setCustomSizeUsd] = useState(1000);
  const [liveQuote, setLiveQuote] = useState<LiveJupiterQuote | null>(null);
  const [quoting, setQuoting] = useState(false);

  const simulation = useMemo(
    () => simulateExitImpact(pool, [250, 1000, customSizeUsd, 10000]),
    [pool, customSizeUsd]
  );

  const loadLiveQuote = async (sizeUsd: number) => {
    setQuoting(true);
    const audit = await auditSolanaMint(pool.baseTokenAddress);
    const quote = await fetchLiveJupiterExitQuote(
      pool.baseTokenAddress,
      sizeUsd,
      pool.priceUsd,
      audit.decimals
    );
    setLiveQuote(quote);
    setQuoting(false);
  };

  useEffect(() => {
    void loadLiveQuote(customSizeUsd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool.id, customSizeUsd]);

  const jupiterUrl = `https://jup.ag/swap/${pool.baseTokenAddress}-EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-solanaGreen" />
            <h2 className="text-lg font-bold text-white">
              Live Exit Liquidity &amp; Position Sizer — {pool.name}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Real-time Jupiter DEX quote + pool depth sizing (${Math.round(pool.liquidityUsd).toLocaleString()} reserves).
          </p>
        </div>

        <a
          href={jupiterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-solanaGreen px-4 py-2 text-sm font-semibold text-obsidian transition hover:brightness-110"
        >
          Execute on Jupiter
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {/* Live Jupiter Quote Banner */}
      <div className="rounded-2xl border border-solanaGreen/30 bg-solanaGreen/5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Route className="h-4 w-4 text-solanaGreen" />
            Live Jupiter Quote for ${customSizeUsd.toLocaleString()} Exit → USDC
          </div>
          <button
            onClick={() => loadLiveQuote(customSizeUsd)}
            disabled={quoting}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-surface px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-surfaceLight"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${quoting ? 'animate-spin' : ''}`} />
            Refresh Quote
          </button>
        </div>

        {quoting ? (
          <div className="mt-3 text-xs text-slate-400">Fetching live Solana DEX route from Jupiter...</div>
        ) : liveQuote ? (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <div>
              <div className="text-xs text-slate-400">Executable Output</div>
              <div className="text-xl font-bold text-solanaGreen">
                ${liveQuote.estimatedOutputUsdc.toLocaleString()} USDC
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Live Price Impact</div>
              <div className="text-xl font-bold text-white">
                {liveQuote.priceImpactPct}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Active DEX Route</div>
              <div className="mt-1 text-xs font-semibold text-purple-300">
                {liveQuote.routeLabels.join(' → ')}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-3 text-xs text-amber-300">
            No direct Jupiter route returned for this micro-cap right now — showing AMM reserve depth model below.
          </div>
        )}
      </div>

      {/* Position Sizer Control & Tiers */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-surface p-5">
          <div className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Recommended Max Position (&lt;2% Slippage)
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-solanaGreen">
              ${simulation.maxSafePositionUsd.toLocaleString()}
            </span>
            <span className="text-xs text-slate-400">USDC</span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-solanaGreen" />
            Sized at 2% of quote-side pool depth to protect exit execution.
          </p>

          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="text-slate-400">Exit Trade Size</span>
              <span className="font-semibold text-white">${customSizeUsd.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={100}
              max={25000}
              step={100}
              value={customSizeUsd}
              onChange={(e) => setCustomSizeUsd(Number(e.target.value))}
              className="w-full accent-solanaGreen"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
          {simulation.tiers.map((tier, idx) => (
            <div
              key={`${tier.tradeSizeUsd}-${idx}`}
              className="rounded-2xl border border-slate-800 bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-300">
                  Exit ${tier.tradeSizeUsd.toLocaleString()}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                    tier.estimatedSlippagePct >= 10
                      ? 'bg-rose-500/20 text-rose-300'
                      : tier.estimatedSlippagePct >= 3
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  -{tier.estimatedSlippagePct}% Impact
                </span>
              </div>

              <div className="mt-3 text-xl font-bold text-white">
                Net: ${tier.netProceedsUsd.toLocaleString()}
              </div>
              <div className="mt-1 text-xs text-slate-400">
                Effective Price: ${tier.effectivePriceUsd}
              </div>

              {tier.warning && (
                <div className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-500/10 p-2 text-[11px] text-amber-300">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  {tier.warning}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
