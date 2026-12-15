export type CoinGeckoPlan = 'pro' | 'demo';

export type AssetCategory = 'long-tail' | 'tokenized-stock' | 'defi' | 'meme';

export interface PoolTelemetry {
  id: string;
  address: string;
  name: string;
  symbol: string;
  baseTokenAddress: string;
  quoteSymbol: string;
  dexName: string;
  category: AssetCategory;
  priceUsd: number;
  priceChange1h: number;
  priceChange24h: number;
  volume24hUsd: number;
  liquidityUsd: number;
  fdvUsd: number;
  marketCapUsd: number | null;
  buys24h: number;
  sells24h: number;
  buyers24h: number;
  sellers24h: number;
  poolCreatedAt: string;
  imageUrl?: string;
  source: 'coingecko-live' | 'demo-fixture';
}

export interface SolanaMintAudit {
  mint: string;
  exists: boolean;
  decimals: number;
  supplyFormatted: number;
  mintAuthorityActive: boolean;
  freezeAuthorityActive: boolean;
  top1HolderPct: number;
  top10HolderPct: number;
  rpcSource: 'solana-mainnet-rpc' | 'simulated-fallback';
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AgentAction = 'ACCUMULATE' | 'WATCH' | 'AVOID';

export interface RiskFlag {
  code: string;
  severity: 'info' | 'warn' | 'critical';
  label: string;
  detail: string;
}

export interface TailRiskReport {
  tailScore: number; // 0 (worst) to 100 (safest / highest quality)
  riskLevel: RiskLevel;
  action: AgentAction;
  liquidityToFdvPct: number;
  turnover24h: number;
  buyPressurePct: number;
  flags: RiskFlag[];
}

export interface AgentStepLog {
  step: 'DISCOVER' | 'SCORE' | 'VERIFY_RPC' | 'SIMULATE_EXIT' | 'SYNTHESIZE';
  status: 'done' | 'warn';
  summary: string;
  timestampMs: number;
}

export interface AgentBrief {
  pool: PoolTelemetry;
  audit: SolanaMintAudit;
  risk: TailRiskReport;
  steps: AgentStepLog[];
  headline: string;
  thesis: string;
  markdownDossier: string;
  xThread: string[];
}

export interface WalletHolding {
  mint: string;
  symbol: string;
  name: string;
  balance: number;
  priceUsd: number;
  change24h: number;
  valueUsd: number;
  category: AssetCategory;
}

export interface WalletPortfolio {
  address: string;
  totalValueUsd: number;
  weightedChange24hPct: number;
  longTailSharePct: number;
  holdings: WalletHolding[];
  narrativeSummary: string;
  source: 'live' | 'demo-fixture';
}

export interface ExitSimulationTier {
  tradeSizeUsd: number;
  estimatedSlippagePct: number;
  effectivePriceUsd: number;
  netProceedsUsd: number;
  warning: string | null;
}

export interface ExitSimulation {
  poolSymbol: string;
  liquidityUsd: number;
  maxSafePositionUsd: number;
  tiers: ExitSimulationTier[];
}
