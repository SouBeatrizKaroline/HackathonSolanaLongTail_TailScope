import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Braces,
  CheckCircle2,
  Copy,
  FileText,
  RefreshCw,
  Share2,
  ShieldAlert
} from 'lucide-react';
import type { AgentBrief, PoolTelemetry } from '../types';
import { runTailSentinelAgent } from '../lib/agent';

interface AgentViewProps {
  snapshot: string;
  pool: PoolTelemetry;
  rpcUrl: string;
}

export const AgentView: React.FC<AgentViewProps> = ({ pool, rpcUrl, snapshot }) => {
  const [brief, setBrief] = useState<AgentBrief | null>(null);
  const [running, setRunning] = useState(false);
  const [copiedType, setCopiedType] = useState<'dossier' | 'thread' | 'json' | null>(null);

  const executeAgent = async () => {
    setBrief(null);
    setRunning(true);
    const result = await runTailSentinelAgent(pool, rpcUrl);
    if (result.audit.rpcSource !== 'simulated-fallback') setBrief(result);
    setRunning(false);
  };

  useEffect(() => {
    void executeAgent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool.id, rpcUrl]);

  const copyText = async (text: string, type: 'dossier' | 'thread' | 'json') => {
    const output = type === 'json' ? text : snapshot + '\n\n' + text;
    try {
      await navigator.clipboard.writeText(output);
    } catch {
      window.prompt('Copy research', output);
      return;
    }
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-solanaPurple/20 text-purple-300">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Token research brief</h2>
            <p className="text-xs text-slate-400">
              Auditing <span className="font-semibold text-slate-200">{pool.name}</span> via Solana RPC
            </p>
          </div>
        </div>

        <button
          onClick={executeAgent}
          disabled={running}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-solanaPurple px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${running ? 'animate-spin' : ''}`} />
          {running ? 'Checking mint…' : 'Refresh research'}
        </button>
      </div>

      {!running && !brief && (
        <p role="status" className="rounded-xl border border-amber-400/30 p-4 text-sm text-amber-200">
          Solana could not verify this mint. Research exports are paused. Check the RPC endpoint or retry.
        </p>
      )}
      {brief && (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Left: Verdict & Steps */}
          <div className="space-y-4 lg:col-span-2">
            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                    brief.risk.action === 'ACCUMULATE'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : brief.risk.action === 'WATCH'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  Risk signal: {brief.risk.action}
                </span>
                <span className="text-sm font-semibold text-slate-300">
                  TailScore: {brief.risk.tailScore}/100 ({brief.risk.riskLevel} Risk)
                </span>
              </div>

              <h3 className="text-base font-semibold text-white">{brief.headline}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{brief.thesis}</p>

              {/* Agent Execution Trace */}
              <div className="mt-5 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Research methodology
                </div>
                {brief.steps.map((s) => (
                  <div
                    key={s.step}
                    className="flex items-start gap-2.5 rounded-xl bg-obsidian/70 px-3.5 py-2.5 text-xs"
                  >
                    {s.status === 'done' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-solanaGreen" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <div>
                      <span className="font-mono font-semibold text-slate-200">[{s.step}]</span>{' '}
                      <span className="text-slate-300">{s.summary}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Flags */}
            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-solanaGreen" />
                On-Chain & Microstructure Flags
              </h4>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {brief.risk.flags.map((f) => (
                  <div
                    key={f.code}
                    className={`rounded-xl border p-3 text-xs ${
                      f.severity === 'critical'
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                        : f.severity === 'warn'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                        : 'border-emerald-500/20 bg-emerald-500/5 text-emerald-200'
                    }`}
                  >
                    <div className="font-semibold">{f.label}</div>
                    <div className="mt-1 opacity-85">{f.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Solana RPC Audit & Media / Agent Export */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <h4 className="mb-3 text-sm font-semibold text-white">Solana SPL Mint Audit</h4>
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-400">Mint Authority</dt>
                  <dd className={brief.audit.mintAuthorityActive ? 'font-semibold text-rose-400' : 'font-semibold text-solanaGreen'}>
                    {brief.audit.mintAuthorityActive ? 'Active (Risk)' : 'Renounced'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Freeze Authority</dt>
                  <dd className={brief.audit.freezeAuthorityActive ? 'font-semibold text-amber-400' : 'font-semibold text-solanaGreen'}>
                    {brief.audit.freezeAuthorityActive ? 'Active' : 'Renounced'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Top-1 Holder</dt>
                  <dd className="font-semibold text-slate-200">{brief.audit.top1HolderPct}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Top-10 Holders</dt>
                  <dd className="font-semibold text-slate-200">{brief.audit.top10HolderPct}%</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-400">Source</dt>
                  <dd className="font-mono text-[11px] text-slate-400">{brief.audit.rpcSource}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-surface p-5">
              <h4 className="mb-2 text-sm font-semibold text-white">Share research</h4>
              <p className="mb-4 text-xs text-slate-400">
                Export findings with their data sources.
              </p>
              <div className="space-y-2.5">
                <button
                  onClick={() => copyText(brief.markdownDossier, 'dossier')}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-surfaceLight px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  {copiedType === 'dossier' ? <Copy className="h-4 w-4 text-solanaGreen" /> : <FileText className="h-4 w-4" />}
                  {copiedType === 'dossier' ? 'Copied Markdown Dossier!' : 'Copy research brief'}
                </button>
                <button
                  onClick={() => copyText(brief.xThread.join('\n\n---\n\n'), 'thread')}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-solanaGreen/15 px-4 py-2 text-xs font-semibold text-solanaGreen hover:bg-solanaGreen/25"
                >
                  <Share2 className="h-4 w-4" />
                  {copiedType === 'thread' ? 'Copied X Thread!' : 'Copy 3-Part X Thread'}
                </button>
                <button
                  onClick={() =>
                    copyText(
                      JSON.stringify(
                        {
                          snapshot,
                          illustrative: pool.source === 'demo-fixture',
                          rpc: brief.audit.rpcSource,
                          attribution: 'Data by CoinGecko API',
                          mint: brief.audit.mint,
                          symbol: brief.pool.symbol,
                          tailScore: brief.risk.tailScore,
                          riskLevel: brief.risk.riskLevel,
                          action: brief.risk.action,
                          flags: brief.risk.flags.map((f) => f.code)
                        },
                        null,
                        2
                      ),
                      'json'
                    )
                  }
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-purple-500/30 bg-solanaPurple/15 px-4 py-2 text-xs font-semibold text-purple-200 hover:bg-solanaPurple/25"
                >
                  <Braces className="h-4 w-4" />
                  {copiedType === 'json' ? 'Copied Agent JSON!' : 'Copy JSON'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
