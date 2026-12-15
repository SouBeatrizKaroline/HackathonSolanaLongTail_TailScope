import React, { useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  KeyRound,
  Radar,
  Smartphone,
  Wallet
} from 'lucide-react';
import type { PoolTelemetry } from './types';
import {
  DEMO_POOLS,
  fetchSolanaPools,
  getSavedCoinGeckoConfig,
  searchSolanaPools,
  type CoinGeckoConfig
} from './lib/coingecko';
import { getSavedRpcUrl } from './lib/solana';
import { RadarView } from './components/RadarView';
import { AgentView } from './components/AgentView';
import { WalletView } from './components/WalletView';
import { TradeView } from './components/TradeView';
import { SettingsModal } from './components/SettingsModal';

type TabId = 'radar' | 'agent' | 'wallet' | 'trade';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('radar');
  const [cgConfig, setCgConfig] = useState<CoinGeckoConfig>(() => getSavedCoinGeckoConfig());
  const [rpcUrl, setRpcUrl] = useState<string>(() => getSavedRpcUrl());
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [feed, setFeed] = useState<'trending' | 'new'>('trending');
  const [pools, setPools] = useState<PoolTelemetry[]>(DEMO_POOLS);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPool, setSelectedPool] = useState<PoolTelemetry>(DEMO_POOLS[0]);

  const loadPools = async (targetFeed: 'trending' | 'new', cfg: CoinGeckoConfig) => {
    setLoading(true);
    const res = await fetchSolanaPools(targetFeed, cfg);
    setPools(res.pools);
    setIsLive(res.isLive);
    if (res.pools.length > 0) {
      setSelectedPool(res.pools[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    void loadPools(feed, cgConfig);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFeedChange = (nextFeed: 'trending' | 'new') => {
    setFeed(nextFeed);
    void loadPools(nextFeed, cgConfig);
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    const res = await searchSolanaPools(query, cgConfig);
    setPools(res.pools);
    setIsLive(res.isLive);
    setLoading(false);
  };

  const handleSaveSettings = (nextCfg: CoinGeckoConfig, nextRpc: string) => {
    setCgConfig(nextCfg);
    setRpcUrl(nextRpc);
    void loadPools(feed, nextCfg);
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'radar', label: 'Radar', icon: <Radar className="h-4 w-4" /> },
    { id: 'agent', label: 'AI Agent', icon: <Bot className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="h-4 w-4" /> },
    { id: 'trade', label: 'Trade Sim', icon: <Activity className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-obsidian pb-24 text-slate-100 md:pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-obsidian/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="TailScope" className="h-9 w-9 rounded-xl" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  TailScope
                </h1>
                <span className="hidden items-center gap-1 rounded-full border border-solanaPurple/40 bg-solanaPurple/15 px-2 py-0.5 text-[10px] font-semibold text-purple-300 sm:inline-flex">
                  <Smartphone className="h-3 w-3" />
                  Seeker PWA
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Solana Long-Tail Intelligence · Data by{' '}
                <span className="font-semibold text-geckoGreen">CoinGecko API</span>
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-xl border border-slate-800 bg-surface p-1 md:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === item.id
                    ? 'bg-solanaGreen text-obsidian'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* API Key / Status Button */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-800 bg-surface px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-700"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLive ? 'bg-solanaGreen' : 'bg-amber-400'
              }`}
            />
            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">
              {cgConfig.apiKey ? (isLive ? 'Live CoinGecko' : 'Key Set') : 'Add API Key'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-6">
        {activeTab === 'radar' && (
          <RadarView
            pools={pools}
            feed={feed}
            loading={loading}
            onChangeFeed={handleFeedChange}
            onSearch={handleSearch}
            onInspectAgent={(pool) => {
              setSelectedPool(pool);
              setActiveTab('agent');
            }}
            onSimulateTrade={(pool) => {
              setSelectedPool(pool);
              setActiveTab('trade');
            }}
          />
        )}

        {activeTab === 'agent' && <AgentView pool={selectedPool} rpcUrl={rpcUrl} />}

        {activeTab === 'wallet' && <WalletView cgConfig={cgConfig} rpcUrl={rpcUrl} />}

        {activeTab === 'trade' && <TradeView pool={selectedPool} />}
      </main>

      {/* Mobile Bottom Tab Bar (Solana Seeker Ergonomics) */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-800 bg-obsidian/95 px-2 py-2 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium transition ${
                activeTab === item.id
                  ? 'bg-solanaGreen/15 text-solanaGreen'
                  : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={cgConfig}
        rpcUrl={rpcUrl}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default App;
