import React, { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import type { CoinGeckoPlan } from '../types';
import { saveCoinGeckoConfig, type CoinGeckoConfig } from '../lib/coingecko';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: CoinGeckoConfig;
  rpcUrl: string;
  onSave: (config: CoinGeckoConfig, rpcUrl: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  rpcUrl,
  onSave
}) => {
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [plan, setPlan] = useState<CoinGeckoPlan>(config.plan);
  const [rpc, setRpc] = useState(rpcUrl);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nextConfig: CoinGeckoConfig = { apiKey: apiKey.trim(), plan };
    saveCoinGeckoConfig(nextConfig);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('tailscope_solana_rpc', rpc.trim() || 'https://api.mainnet-beta.solana.com');
    }
    onSave(nextConfig, rpc.trim() || 'https://api.mainnet-beta.solana.com');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-surface p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-solanaGreen" />
            <h2 className="text-lg font-semibold text-white">API & RPC Configuration</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              CoinGecko API Plan
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlan('pro')}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  plan === 'pro'
                    ? 'border-solanaGreen bg-solanaGreen/10 text-solanaGreen'
                    : 'border-slate-800 bg-obsidian text-slate-400 hover:border-slate-700'
                }`}
              >
                Analyst / Pro
              </button>
              <button
                type="button"
                onClick={() => setPlan('demo')}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
                  plan === 'demo'
                    ? 'border-solanaGreen bg-solanaGreen/10 text-solanaGreen'
                    : 'border-slate-800 bg-obsidian text-slate-400 hover:border-slate-700'
                }`}
              >
                Demo Plan
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Optional personal API key
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="CG-..."
              className="w-full rounded-xl border border-slate-800 bg-obsidian px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-solanaGreen focus:outline-none"
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-solanaGreen" />
              Session only. Never enter a shared or production secret. Leave blank for the public feed.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Solana Mainnet JSON-RPC URL
            </label>
            <input
              type="url"
              value={rpc}
              onChange={(e) => setRpc(e.target.value)}
              placeholder="https://api.mainnet-beta.solana.com"
              className="w-full rounded-xl border border-slate-800 bg-obsidian px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-solanaPurple focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-solanaGreen px-5 py-2.5 text-sm font-semibold text-obsidian hover:brightness-110"
            >
              Save & Refresh
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
