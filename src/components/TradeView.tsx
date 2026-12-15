import React, { useMemo, useState } from 'react';
import { Activity, AlertCircle, ExternalLink, ShieldCheck } from 'lucide-react';
import type { PoolTelemetry } from '../types';
import { simulateExitImpact } from '../lib/scoring';

interface TradeViewProps {
  pool: PoolTelemetry;
}

export const TradeView: React.FC<TradeViewProps> = ({ pool }) => {
  const [customSizeUsd, setCustomSizeUsd] = useState(2500);

  const simulation = useMemo(
    () => simulateExitImpact(pool, [250, 1000, customSizeUsd, 10000]),
    [pool, customSizeUsd]
  );

  const jupiterUrl = `https://jup.ag/swap/${pool.baseTokenAddress}-EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-solanaGreen" />
            <h2 className="text-lg font-bold text-white">
              Exit Liquidity & Position Sizer — {pool.name}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Simulate AMM price impact against pool reserves (${Math.round(pool.liquidityUsd).toLocaleString()}) before sizing a trade.
          </p>
        </div>

        <a
          href={jupiterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-solanaGreen px-4 py-2 text-sm font-semibold text-obsidian transition hover:brightness-110"
        >
          Trade on Jupiter
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {/* Position Sizer Control */}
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
              <span className="text-slate-400">Custom Exit Size</span>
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

        {/* Slippage Tiers */}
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
