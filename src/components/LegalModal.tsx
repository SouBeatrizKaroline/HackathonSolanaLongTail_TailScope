import React, { useState } from 'react';
import { FileCheck2, Lock, ShieldAlert, X } from 'lucide-react';

export type LegalTab = 'disclaimer' | 'privacy' | 'terms';

interface LegalModalProps {
  isOpen: boolean;
  initialTab: LegalTab;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab,
  onClose
}) => {
  const [tab, setTab] = useState<LegalTab>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-800 bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-solanaGreen" />
            <h2 className="text-base font-bold text-white">Legal, Privacy & Risk Disclosures</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close legal modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-800 px-6 py-2.5">
          <button
            onClick={() => setTab('disclaimer')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'disclaimer'
                ? 'bg-solanaGreen text-obsidian'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Risk Disclaimer (NFA)
          </button>
          <button
            onClick={() => setTab('privacy')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'privacy'
                ? 'bg-solanaGreen text-obsidian'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Privacy Policy
          </button>
          <button
            onClick={() => setTab('terms')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              tab === 'terms'
                ? 'bg-solanaGreen text-obsidian'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            Terms of Use
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 text-xs leading-relaxed text-slate-300 space-y-3">
          {tab === 'disclaimer' && (
            <>
              <p className="font-semibold text-white">Not Financial, Investment, or Legal Advice</p>
              <p>
                TailScope is an analytical, educational, and informational tool built for the CoinGecko API × Superteam Long Tail Hackathon. Nothing displayed in TailScope—including TailScores, AI Agent verdicts (ACCUMULATE, WATCH, AVOID), risk flags, or exit slippage simulations—constitutes financial, investment, trading, tax, or legal advice.
              </p>
              <p className="font-semibold text-white">Non-Custodial & Read-Only Architecture</p>
              <p>
                TailScope never requests private keys, seed phrases, or transaction signatures. All Solana RPC queries and CoinGecko API calls are strictly read-only. Any swap execution occurs externally on third-party protocols such as Jupiter.
              </p>
              <p className="font-semibold text-white">Data Attribution & Accuracy</p>
              <p>
                Market data is provided by CoinGecko API and on-chain state is queried from Solana JSON-RPC nodes. Long-tail digital assets and tokenized RWAs carry high volatility, smart-contract risk, and liquidity risk. Always verify primary on-chain data before making decisions.
              </p>
            </>
          )}

          {tab === 'privacy' && (
            <>
              <p className="font-semibold text-white">Zero-Server, Local-First Privacy</p>
              <p>
                TailScope operates as a client-side Progressive Web App (PWA) with no proprietary backend database. We do not collect, store, sell, or log personal data, IP addresses, or wallet histories on external servers.
              </p>
              <p className="font-semibold text-white">API Keys & RPC Credentials</p>
              <p>
                If you enter a CoinGecko API key or custom Solana RPC URL in Settings, those credentials are stored exclusively in your browser&apos;s <code className="text-solanaGreen">localStorage</code> and sent only to the official CoinGecko API or your configured RPC endpoint.
              </p>
              <p className="font-semibold text-white">Public Blockchain Data</p>
              <p>
                Wallet addresses scanned in the Consumer Wallet view are public Solana addresses queried directly against Solana JSON-RPC nodes.
              </p>
            </>
          )}

          {tab === 'terms' && (
            <>
              <p className="font-semibold text-white">1. Acceptance & Hackathon Software</p>
              <p>
                By using TailScope, you acknowledge that this software is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, express or implied, including merchantability or fitness for a particular purpose.
              </p>
              <p className="font-semibold text-white">2. User Responsibility</p>
              <p>
                You are solely responsible for safeguarding your own API keys, verifying token contract addresses on Solana, and complying with applicable local laws and regulations regarding digital assets and tokenized securities.
              </p>
              <p className="font-semibold text-white">3. Third-Party Services</p>
              <p>
                TailScope integrates with CoinGecko API, Solana Mainnet RPC, and external links to Jupiter. Use of those services is governed by their respective terms and privacy policies.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
