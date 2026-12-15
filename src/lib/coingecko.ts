import type { AssetCategory, CoinGeckoPlan, PoolTelemetry } from '../types';

export interface CoinGeckoConfig {
  apiKey: string;
  plan: CoinGeckoPlan;
}

const PRO_BASE = 'https://pro-api.coingecko.com/api/v3';
const DEMO_BASE = 'https://api.coingecko.com/api/v3';

export function getSavedCoinGeckoConfig(): CoinGeckoConfig {
  const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_COINGECKO_API_KEY || '';
  const envPlan = ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_COINGECKO_PLAN as CoinGeckoPlan) || 'pro';

  if (typeof window === 'undefined') {
    return { apiKey: envKey, plan: envPlan };
  }
  const storedKey = window.localStorage.getItem('tailscope_cg_key') || '';
  const storedPlan = (window.localStorage.getItem('tailscope_cg_plan') as CoinGeckoPlan) || envPlan;
  return {
    apiKey: storedKey || envKey,
    plan: storedPlan
  };
}

export function saveCoinGeckoConfig(config: CoinGeckoConfig): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('tailscope_cg_key', config.apiKey.trim());
  window.localStorage.setItem('tailscope_cg_plan', config.plan);
}

function buildHeaders(config: CoinGeckoConfig): HeadersInit {
  if (!config.apiKey) return { Accept: 'application/json' };
  return {
    Accept: 'application/json',
    [config.plan === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key']: config.apiKey
  };
}

function getBaseUrl(config: CoinGeckoConfig): string {
  return config.plan === 'pro' && config.apiKey ? PRO_BASE : DEMO_BASE;
}

function classifyCategory(name: string, symbol: string): AssetCategory {
  const upper = `${name} ${symbol}`.toUpperCase();
  if (
    upper.includes('XSTOCK') ||
    upper.includes('ONDO') ||
    upper.includes('NVDAX') ||
    upper.includes('TSLAX') ||
    upper.includes('AAPLX') ||
    upper.includes('SPCX')
  ) {
    return 'tokenized-stock';
  }
  if (
    upper.includes('JUP') ||
    upper.includes('RAY') ||
    upper.includes('ORCA') ||
    upper.includes('KMNO') ||
    upper.includes('DRIFT') ||
    upper.includes('PYTH')
  ) {
    return 'defi';
  }
  if (
    upper.includes('BONK') ||
    upper.includes('WIF') ||
    upper.includes('POPCAT') ||
    upper.includes('MOODENG') ||
    upper.includes('PENGU') ||
    upper.includes('TRUMP')
  ) {
    return 'meme';
  }
  return 'long-tail';
}

interface RawPoolItem {
  id: string;
  attributes: {
    address: string;
    name: string;
    base_token_price_usd?: string;
    fdv_usd?: string;
    market_cap_usd?: string | null;
    reserve_in_usd?: string;
    pool_created_at?: string;
    price_change_percentage?: { h1?: string; h24?: string };
    volume_usd?: { h24?: string };
    transactions?: {
      h24?: {
        buys?: number;
        sells?: number;
        buyers?: number;
        sellers?: number;
      };
    };
  };
  relationships?: {
    base_token?: { data?: { id?: string } };
    dex?: { data?: { id?: string } };
  };
}

function mapRawPool(item: RawPoolItem): PoolTelemetry {
  const attr = item.attributes;
  const parts = (attr.name || 'TOKEN / SOL').split('/').map((s) => s.trim());
  const symbol = parts[0] || 'TOKEN';
  const quoteSymbol = parts[1] || 'SOL';
  const baseTokenRaw = item.relationships?.base_token?.data?.id || '';
  const baseTokenAddress = baseTokenRaw.replace(/^solana_/, '') || attr.address;
  const dexName = (item.relationships?.dex?.data?.id || 'raydium')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const tx24 = attr.transactions?.h24;

  return {
    id: item.id,
    address: attr.address,
    name: attr.name,
    symbol,
    baseTokenAddress,
    quoteSymbol,
    dexName,
    category: classifyCategory(attr.name, symbol),
    priceUsd: Number(attr.base_token_price_usd || 0),
    priceChange1h: Number(attr.price_change_percentage?.h1 || 0),
    priceChange24h: Number(attr.price_change_percentage?.h24 || 0),
    volume24hUsd: Number(attr.volume_usd?.h24 || 0),
    liquidityUsd: Number(attr.reserve_in_usd || 0),
    fdvUsd: Number(attr.fdv_usd || 0),
    marketCapUsd: attr.market_cap_usd ? Number(attr.market_cap_usd) : null,
    buys24h: tx24?.buys ?? 0,
    sells24h: tx24?.sells ?? 0,
    buyers24h: tx24?.buyers ?? 0,
    sellers24h: tx24?.sellers ?? 0,
    poolCreatedAt: attr.pool_created_at || new Date().toISOString(),
    source: 'coingecko-live'
  };
}

export const DEMO_POOLS: PoolTelemetry[] = [
  {
    id: 'solana_jup_usdc',
    address: 'C1MgLojNLWBKADvu9BHdtgzz1oZX4dZ5zGdGcgvvW8Wz',
    name: 'JUP / USDC',
    symbol: 'JUP',
    baseTokenAddress: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN',
    quoteSymbol: 'USDC',
    dexName: 'Orca Whirlpool',
    category: 'defi',
    priceUsd: 0.942,
    priceChange1h: 1.4,
    priceChange24h: 8.7,
    volume24hUsd: 4_850_000,
    liquidityUsd: 3_420_000,
    fdvUsd: 9_420_000_000,
    marketCapUsd: 1_270_000_000,
    buys24h: 4120,
    sells24h: 2980,
    buyers24h: 1850,
    sellers24h: 1320,
    poolCreatedAt: '2024-01-31T15:00:00Z',
    source: 'demo-fixture'
  },
  {
    id: 'solana_nvdax_usdc',
    address: 'XstckNVDAxPool11111111111111111111111111111',
    name: 'NVIDIA xStock / USDC',
    symbol: 'NVDAX',
    baseTokenAddress: 'Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh',
    quoteSymbol: 'USDC',
    dexName: 'Raydium CLMM',
    category: 'tokenized-stock',
    priceUsd: 138.45,
    priceChange1h: 0.6,
    priceChange24h: 3.2,
    volume24hUsd: 1_240_000,
    liquidityUsd: 980_000,
    fdvUsd: 42_000_000,
    marketCapUsd: 42_000_000,
    buys24h: 890,
    sells24h: 510,
    buyers24h: 420,
    sellers24h: 280,
    poolCreatedAt: '2025-07-10T12:00:00Z',
    source: 'demo-fixture'
  },
  {
    id: 'solana_tslax_usdc',
    address: 'XstckTSLAxPool11111111111111111111111111111',
    name: 'Tesla xStock / USDC',
    symbol: 'TSLAX',
    baseTokenAddress: 'XsDoVfqeBukxuZHWhdvWHBhgEHjGNst4MLodqsJHzoB',
    quoteSymbol: 'USDC',
    dexName: 'Raydium CLMM',
    category: 'tokenized-stock',
    priceUsd: 401.77,
    priceChange1h: -0.3,
    priceChange24h: 1.9,
    volume24hUsd: 890_000,
    liquidityUsd: 740_000,
    fdvUsd: 69_500_000,
    marketCapUsd: 69_500_000,
    buys24h: 640,
    sells24h: 520,
    buyers24h: 310,
    sellers24h: 270,
    poolCreatedAt: '2025-07-10T12:00:00Z',
    source: 'demo-fixture'
  },
  {
    id: 'solana_kmno_sol',
    address: 'KmnoPool11111111111111111111111111111111111',
    name: 'KMNO / USDC',
    symbol: 'KMNO',
    baseTokenAddress: 'KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS',
    quoteSymbol: 'USDC',
    dexName: 'Meteora DLMM',
    category: 'defi',
    priceUsd: 0.148,
    priceChange1h: 2.8,
    priceChange24h: 14.5,
    volume24hUsd: 615_000,
    liquidityUsd: 290_000,
    fdvUsd: 148_000_000,
    marketCapUsd: 19_900_000,
    buys24h: 1120,
    sells24h: 740,
    buyers24h: 530,
    sellers24h: 340,
    poolCreatedAt: '2024-04-30T10:00:00Z',
    source: 'demo-fixture'
  },
  {
    id: 'solana_bonk_sol',
    address: 'BonkPool11111111111111111111111111111111111',
    name: 'BONK / SOL',
    symbol: 'BONK',
    baseTokenAddress: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    quoteSymbol: 'SOL',
    dexName: 'Raydium',
    category: 'meme',
    priceUsd: 0.0000314,
    priceChange1h: 1.9,
    priceChange24h: 11.2,
    volume24hUsd: 7_900_000,
    liquidityUsd: 2_100_000,
    fdvUsd: 2_890_000_000,
    marketCapUsd: 2_350_000_000,
    buys24h: 6200,
    sells24h: 4900,
    buyers24h: 2400,
    sellers24h: 1950,
    poolCreatedAt: '2023-01-05T00:00:00Z',
    source: 'demo-fixture'
  },
  {
    id: 'solana_micro_tail',
    address: 'MicroTailPool111111111111111111111111111111',
    name: 'TAILAI / SOL',
    symbol: 'TAILAI',
    baseTokenAddress: 'So11111111111111111111111111111111111111112',
    quoteSymbol: 'SOL',
    dexName: 'PumpSwap',
    category: 'long-tail',
    priceUsd: 0.0042,
    priceChange1h: 18.4,
    priceChange24h: 64.2,
    volume24hUsd: 380_000,
    liquidityUsd: 16_200,
    fdvUsd: 4_200_000,
    marketCapUsd: null,
    buys24h: 1450,
    sells24h: 1680,
    buyers24h: 310,
    sellers24h: 295,
    poolCreatedAt: '2026-12-14T08:00:00Z',
    source: 'demo-fixture'
  }
];

export async function fetchSolanaPools(
  feed: 'trending' | 'new',
  config: CoinGeckoConfig
): Promise<{ pools: PoolTelemetry[]; isLive: boolean; error?: string }> {
  const endpoint =
    feed === 'trending'
      ? '/onchain/networks/solana/trending_pools?page=1'
      : '/onchain/networks/solana/new_pools?page=1';

  if (!config.apiKey) {
    return { pools: DEMO_POOLS, isLive: false };
  }

  try {
    const res = await fetch(`${getBaseUrl(config)}${endpoint}`, {
      headers: buildHeaders(config)
    });
    if (!res.ok) {
      throw new Error(`CoinGecko API ${res.status}`);
    }
    const json = (await res.json()) as { data?: RawPoolItem[] };
    const mapped = (json.data || []).slice(0, 20).map(mapRawPool);
    if (mapped.length === 0) {
      return { pools: DEMO_POOLS, isLive: false, error: 'Empty pool response, showing demo fixtures.' };
    }
    return { pools: mapped, isLive: true };
  } catch (err) {
    return {
      pools: DEMO_POOLS,
      isLive: false,
      error: err instanceof Error ? err.message : 'CoinGecko request failed'
    };
  }
}

export async function searchSolanaPools(
  query: string,
  config: CoinGeckoConfig
): Promise<{ pools: PoolTelemetry[]; isLive: boolean }> {
  const q = query.trim();
  if (!q) return { pools: DEMO_POOLS, isLive: false };

  if (!config.apiKey) {
    const filtered = DEMO_POOLS.filter(
      (p) =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.symbol.toLowerCase().includes(q.toLowerCase()) ||
        p.baseTokenAddress.toLowerCase().includes(q.toLowerCase())
    );
    return { pools: filtered, isLive: false };
  }

  try {
    const res = await fetch(
      `${getBaseUrl(config)}/onchain/search/pools?query=${encodeURIComponent(q)}&network=solana`,
      { headers: buildHeaders(config) }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { data?: RawPoolItem[] };
    return { pools: (json.data || []).slice(0, 15).map(mapRawPool), isLive: true };
  } catch {
    const filtered = DEMO_POOLS.filter(
      (p) =>
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.symbol.toLowerCase().includes(q.toLowerCase())
    );
    return { pools: filtered, isLive: false };
  }
}

export async function fetchOnchainTokenPrices(
  addresses: string[],
  config: CoinGeckoConfig
): Promise<Record<string, { usd: number; usd_24h_change: number }>> {
  if (!config.apiKey || addresses.length === 0) {
    return {};
  }

  try {
    const joined = addresses.slice(0, 30).join(',');
    const res = await fetch(
      `${getBaseUrl(config)}/onchain/simple/networks/solana/token_price/${joined}?include_24hr_price_change=true`,
      { headers: buildHeaders(config) }
    );
    if (!res.ok) return {};
    const json = (await res.json()) as {
      data?: {
        attributes?: {
          token_prices?: Record<string, string>;
          h24_price_change_percentage?: Record<string, string>;
        };
      };
    };
    const prices = json.data?.attributes?.token_prices || {};
    const changes = json.data?.attributes?.h24_price_change_percentage || {};
    const out: Record<string, { usd: number; usd_24h_change: number }> = {};
    for (const addr of addresses) {
      if (prices[addr]) {
        out[addr] = {
          usd: Number(prices[addr]),
          usd_24h_change: Number(changes[addr] || 0)
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}
