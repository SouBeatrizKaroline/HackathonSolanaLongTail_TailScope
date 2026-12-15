import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Search, Wallet } from 'lucide-react';
import type { WalletPortfolio } from '../types';
import type { CoinGeckoConfig } from '../lib/coingecko';
import { scanSolanaWallet } from '../lib/solana';

interface WalletViewProps {
  cgConfig: CoinGeckoConfig;
  rpcUrl: string;
}

const SAMPLE_WALLET = '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

export const WalletView: React.FC<WalletViewProps> = ({ cgConfig, rpcUrl }) => {
  const [address, setAddress] = useState(SAMPLE_WALLET);
  const [portfolio, setPortfolio] = useState<WalletPortfolio | null>(null);
  const [loading, setLoading] = useState(false);

  const handleScan = async (targetAddr = address) => {
    setLoading(true);
    const res = await scanSolanaWallet(targetAddr, cgConfig, rpcUrl);
    setPortfolio(res);
    setLoading(false);
  };

  useEffect(() => {
    void handleScan(SAMPLE_WALLET);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleScan(address);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-800 bg-surface p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <Wallet className="h-5 w-5 text-solanaGreen" />
          <h2 className="text-lg font-bold text-white">Consumer Wallet Long-Tail Scanner</h2>
        </div>
        <p className="mb-4 text-xs text-slate-400">
          Paste any Solana wallet address to see SPL holdings, tokenized stocks, and what moved your portfolio today.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter Solana address..."
              className="min-h-[44px] w-full rounded-xl border border-slate-800 bg-obsidian pl-10 pr-4 font-mono text-xs text-white placeholder-slate-500 focus:border-solanaGreen focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] rounded-xl bg-solanaGreen px-5 py-2.5 text-sm font-semibold text-obsidian transition hover:brightness-110 disabled:opacity-60"
          >
            {loading ? 'Scanning...' : 'Scan Wallet'}
          </button>
        </form>
      </div>

      {portfolio && (
        <>
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <div className="text-xs text-slate-400">Portfolio Value</div>
              <div className="mt-1 text-2xl font-bold text-white">
                ${portfolio.totalValueUsd.toLocaleString()}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Source: {portfolio.source === 'live' ? 'Solana RPC + CoinGecko' : 'Demo Fixture'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <div className="text-xs text-slate-400">24h Weighted Move</div>
              <div
                className={`mt-1 flex items-center gap-1 text-2xl font-bold ${
                  portfolio.weightedChange24hPct >= 0 ? 'text-solanaGreen' : 'text-rose-400'
                }`}
              >
                {portfolio.weightedChange24hPct >= 0 ? (
                  <ArrowUpRight className="h-5 w-5" />
                ) : (
                  <ArrowDownRight className="h-5 w-5" />
                )}
                {portfolio.weightedChange24hPct >= 0 ? '+' : ''}
                {portfolio.weightedChange24hPct}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">Priced via CoinGecko Onchain</div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <div className="text-xs text-slate-400">Long-Tail & RWA Share</div>
              <div className="mt-1 text-2xl font-bold text-purple-300">
                {portfolio.longTailSharePct}%
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Tokenized stocks & non-major SPLs
              </div>
            </div>
          </div>

          {/* Plain-English Insight */}
          <div className="rounded-2xl border border-solanaGreen/25 bg-solanaGreen/5 p-4 text-sm text-slate-200">
            <span className="font-semibold text-solanaGreen">What moved my portfolio today: </span>
            {portfolio.narrativeSummary}
          </div>

          {/* Holdings Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-800 bg-obsidian/60 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-3.5">Asset</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5 text-right">Balance</th>
                    <th className="px-5 py-3.5 text-right">Price</th>
                    <th className="px-5 py-3.5 text-right">24h</th>
                    <th className="px-5 py-3.5 text-right">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {portfolio.holdings.map((h) => (
                    <tr key={h.mint} className="hover:bg-surfaceLight/50">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-white">{h.symbol}</div>
                        <div className="text-xs text-slate-400">{h.name}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-md bg-surfaceLight px-2 py-1 text-xs text-slate-300">
                          {h.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-slate-300">
                        {h.balance.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right text-slate-300">
                        ${h.priceUsd < 0.01 ? h.priceUsd.toFixed(6) : h.priceUsd.toFixed(2)}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-semibold ${
                          h.change24h >= 0 ? 'text-solanaGreen' : 'text-rose-400'
                        }`}
                      >
                        {h.change24h >= 0 ? '+' : ''}
                        {h.change24h.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-white">
                        ${h.valueUsd.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
