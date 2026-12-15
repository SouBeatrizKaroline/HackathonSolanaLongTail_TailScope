import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bot,
  KeyRound,
  Radar,
  Sparkles,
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
import { LegalModal, type LegalTab } from './components/LegalModal';

type TabId = 'radar' | 'agent' | 'wallet' | 'trade';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('radar');
  const [cgConfig, setCgConfig] = useState<CoinGeckoConfig>(() => getSavedCoinGeckoConfig());
  const [rpcUrl, setRpcUrl] = useState<string>(() => getSavedRpcUrl());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<{ open: boolean; tab: LegalTab }>({
    open: false,
    tab: 'disclaimer'
  });

  const [feed, setFeed] = useState<'trending' | 'new'>('trending');
  const [pools, setPools] = useState<PoolTelemetry[]>(DEMO_POOLS);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPool, setSelectedPool] = useState<PoolTelemetry>(DEMO_POOLS[0]);

  const request = useRef(0);
  const [snapshot, setSnapshot] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const loadPools = async (targetFeed: 'trending' | 'new', cfg: CoinGeckoConfig, query = '') => {
    const id = ++request.current;
    setLoading(true);
    const res = query
      ? await searchSolanaPools(query, cfg)
      : await fetchSolanaPools(targetFeed, cfg);
    if (id !== request.current) return;
    setSearchTerm(query);
    setPools(res.pools);
    setIsLive(res.isLive);
    setSnapshot(res.isLive
      ? `${res.provider} · ${query ? 'Search' : targetFeed === 'new' ? 'New pools' : 'Trending'} · Retrieved ${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC`
      : 'Illustrative sample');
    if (res.pools.length) setSelectedPool(res.pools[0]);
    setLoading(false);
  };

  useEffect(() => {
    void loadPools(feed, cgConfig);
  }, []);

  const handleFeedChange = (nextFeed: 'trending' | 'new') => {
    setFeed(nextFeed);
    void loadPools(nextFeed, cgConfig);
  };

  const handleSearch = (query: string) => loadPools(feed, cgConfig, query.trim());

  const handleSaveSettings = (nextCfg: CoinGeckoConfig, nextRpc: string) => {
    setCgConfig(nextCfg);
    setRpcUrl(nextRpc);
    void loadPools(feed, nextCfg, searchTerm);
  };

  const navItems: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: 'radar', label: 'Market', icon: <Radar className="h-4 w-4" /> },
    { id: 'agent', label: 'Research', icon: <Bot className="h-4 w-4" /> },
    { id: 'wallet', label: 'Wallet', icon: <Wallet className="h-4 w-4" /> },
    { id: 'trade', label: 'Liquidity', icon: <Activity className="h-4 w-4" /> }
  ];

  return (
    <div className="relative flex min-h-screen flex-col bg-obsidian  pb-24 text-slate-100 lg:pb-6">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-obsidian/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-br from-solanaPurple/30 to-solanaGreen/30 p-0.5 shadow-[0_0_20px_rgba(20,241,149,0.18)]">
              <img src="/icon.svg" alt="TailScope" className="h-9 w-9 rounded-[10px]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="bg-gradient-to-r from-white via-slate-100 to-solanaGreen bg-clip-text text-base font-extrabold tracking-tight text-transparent sm:text-lg">
                  TailScope
                </h1>
                <span className="hidden items-center gap-1 rounded-full border border-solanaPurple/40 bg-solanaPurple/15 px-2.5 py-0.5 text-[10px] font-semibold text-purple-300 sm:inline-flex">
                  <Sparkles className="h-3 w-3" />
                  Analytics &amp; Data
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                <span className="hidden sm:inline">Solana Market Intelligence · </span>Data by{' '}
                <a
                  href="https://www.coingecko.com/en/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-geckoGreen hover:underline"
                >
                  CoinGecko API
                </a>
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-white/[0.08] bg-surface/90 p-1 shadow-inner lg:flex">
            {navItems.map((item) => (
              <button
                key={item.id}
                aria-current={activeTab === item.id ? 'page' : undefined}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  activeTab === item.id
                    ? 'bg-gradient-to-r from-solanaGreen to-emerald-400 text-obsidian shadow-[0_0_16px_rgba(20,241,149,0.28)]'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          {/* API Key / Live Status Pill */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex min-h-[40px] items-center gap-2 rounded-xl border border-white/[0.09] bg-surface/90 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-solanaGreen/40"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isLive
                  ? 'bg-solanaGreen shadow-[0_0_8px_#14F195]'
                  : 'bg-amber-400'
              }`}
            />
            <KeyRound className="h-3.5 w-3.5 text-slate-400" />
            <span className="whitespace-nowrap">
              {isLive
                ? 'Live feed'
                : 'Demo'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6">
        <section className="mb-6 border-b border-slate-800 pb-5">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{({radar:'Market overview',agent:'Token research',wallet:'Wallet insights',trade:'Liquidity analysis'})[activeTab]}</h2>
          <p className="mt-2 text-sm text-slate-400">{({radar:'Discover trends and turn market activity into shareable insights.',agent:'Understand token risks and export your findings.',wallet:'Explore public wallet holdings and price movements.',trade:'Explore exit liquidity and estimated price impact.'})[activeTab]}</p>
          {activeTab !== 'wallet' && (
            <p role="status" className={`mt-3 text-xs ${loading || isLive ? 'text-slate-300' : 'text-amber-200'}`}>
              {loading ? 'Updating pools…' : isLive ? snapshot : 'Live pools unavailable. Showing illustrative data only.'}
            </p>
          )}
        </section>
        {activeTab === 'radar' && (
          <RadarView
            snapshot={snapshot}
            searchTerm={searchTerm}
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

        {(activeTab === 'agent' || activeTab === 'trade') && !loading && (
          !pools.length ? <p>No matching pool. Search again in Market.</p>
          : activeTab === 'agent' ? <AgentView key={selectedPool.id} snapshot={snapshot} pool={selectedPool} rpcUrl={rpcUrl} />
          : <TradeView key={selectedPool.id} pool={selectedPool} />
        )}

        {activeTab === 'wallet' && <WalletView cgConfig={cgConfig} rpcUrl={rpcUrl} />}


      </main>

      {/* Footer with Legal & Attribution */}
      <footer className="mx-auto mt-12 flex w-full max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/[0.07] px-4 pt-5 text-xs text-slate-500 sm:flex-row">
        <div>
          Read-only &amp; non-custodial · Data by{' '}
          <a
            href="https://www.coingecko.com/en/api"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-geckoGreen hover:underline"
          >
            CoinGecko API
          </a>{' '}
          × Solana Mainnet RPC × Jupiter
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLegalModal({ open: true, tab: 'disclaimer' })}
            className="hover:text-slate-200"
          >
            Risk Disclaimer (NFA)
          </button>
          <button
            onClick={() => setLegalModal({ open: true, tab: 'privacy' })}
            className="hover:text-slate-200"
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setLegalModal({ open: true, tab: 'terms' })}
            className="hover:text-slate-200"
          >
            Terms of Use
          </button>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/[0.08] bg-obsidian/95 px-2 py-2 backdrop-blur-xl lg:hidden">
        <div className="grid grid-cols-4 gap-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              aria-current={activeTab === item.id ? 'page' : undefined}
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

      <LegalModal
        isOpen={legalModal.open}
        initialTab={legalModal.tab}
        onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default App;
