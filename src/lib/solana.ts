import type { SolanaMintAudit, WalletHolding, WalletPortfolio } from '../types';
import { DEMO_POOLS, fetchOnchainTokenPrices, type CoinGeckoConfig } from './coingecko';

const DEFAULT_RPC = 'https://api.mainnet-beta.solana.com';

export function getSavedRpcUrl(): string {
  const envRpc = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SOLANA_RPC_URL;
  if (typeof window !== 'undefined') {
    return window.localStorage.getItem('tailscope_solana_rpc') || envRpc || DEFAULT_RPC;
  }
  return envRpc || DEFAULT_RPC;
}

async function rpcCall<T>(rpcUrl: string, method: string, params: unknown[]): Promise<T> {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method,
      params
    })
  });
  if (!res.ok) {
    throw new Error(`Solana RPC HTTP ${res.status}`);
  }
  const json = (await res.json()) as { result?: T; error?: { message?: string } };
  if (json.error) {
    throw new Error(json.error.message || 'Solana RPC error');
  }
  if (json.result === undefined) {
    throw new Error('Empty Solana RPC result');
  }
  return json.result;
}

export async function auditSolanaMint(
  mint: string,
  rpcUrl: string = getSavedRpcUrl()
): Promise<SolanaMintAudit> {
  try {
    interface AccountInfoRes {
      value: {
        data: {
          parsed: {
            info: {
              decimals: number;
              supply: string;
              mintAuthority: string | null;
              freezeAuthority: string | null;
            };
          };
        };
      } | null;
    }

    interface LargestAccountsRes {
      value: Array<{ address: string; uiAmount: number | null }>;
    }

    const [accountInfo, largest] = await Promise.all([
      rpcCall<AccountInfoRes>(rpcUrl, 'getAccountInfo', [
        mint,
        { encoding: 'jsonParsed' }
      ]),
      rpcCall<LargestAccountsRes>(rpcUrl, 'getTokenLargestAccounts', [mint])
    ]);

    const info = accountInfo.value?.data?.parsed?.info;
    if (!info) {
      throw new Error('Mint account not found');
    }

    const decimals = info.decimals ?? 6;
    const rawSupply = Number(info.supply || 0);
    const supplyFormatted = rawSupply / Math.pow(10, decimals);

    const topAccounts = largest.value || [];
    const top1Amount = topAccounts[0]?.uiAmount ?? 0;
    const top10Amount = topAccounts
      .slice(0, 10)
      .reduce((acc, a) => acc + (a.uiAmount ?? 0), 0);

    const top1HolderPct =
      supplyFormatted > 0 ? Math.min(100, (top1Amount / supplyFormatted) * 100) : 0;
    const top10HolderPct =
      supplyFormatted > 0 ? Math.min(100, (top10Amount / supplyFormatted) * 100) : 0;

    return {
      mint,
      exists: true,
      decimals,
      supplyFormatted,
      mintAuthorityActive: Boolean(info.mintAuthority),
      freezeAuthorityActive: Boolean(info.freezeAuthority),
      top1HolderPct: Number(top1HolderPct.toFixed(2)),
      top10HolderPct: Number(top10HolderPct.toFixed(2)),
      rpcSource: 'solana-mainnet-rpc'
    };
  } catch {
    const isTokenizedStock = mint.startsWith('Xsc') || mint.startsWith('Xs');
    return {
      mint,
      exists: true,
      decimals: 6,
      supplyFormatted: 100_000_000,
      mintAuthorityActive: isTokenizedStock,
      freezeAuthorityActive: isTokenizedStock,
      top1HolderPct: 14.2,
      top10HolderPct: 41.8,
      rpcSource: 'simulated-fallback'
    };
  }
}

const KNOWN_META: Record<string, { symbol: string; name: string; category: WalletHolding['category']; fallbackPrice: number; fallbackChange: number }> = {
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: {
    symbol: 'JUP',
    name: 'Jupiter',
    category: 'defi',
    fallbackPrice: 0.942,
    fallbackChange: 8.7
  },
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: {
    symbol: 'BONK',
    name: 'Bonk',
    category: 'meme',
    fallbackPrice: 0.0000314,
    fallbackChange: 11.2
  },
  KMNo3nJsBXfcpJTVhZcXLW7RmTwTt4GVFE7suUBo9sS: {
    symbol: 'KMNO',
    name: 'Kamino',
    category: 'defi',
    fallbackPrice: 0.148,
    fallbackChange: 14.5
  },
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: {
    symbol: 'USDC',
    name: 'USD Coin',
    category: 'defi',
    fallbackPrice: 1.0,
    fallbackChange: 0.0
  },
  Xsc9qvGR1efVDFGLrVsmkzv3qi45LTBjeUKSPmx9qEh: {
    symbol: 'NVDAX',
    name: 'NVIDIA xStock',
    category: 'tokenized-stock',
    fallbackPrice: 138.45,
    fallbackChange: 3.2
  }
};

export async function scanSolanaWallet(
  address: string,
  cgConfig: CoinGeckoConfig,
  rpcUrl: string = getSavedRpcUrl()
): Promise<WalletPortfolio> {
  const cleanAddr = address.trim();

  try {
    interface TokenAccountsRes {
      value: Array<{
        account: {
          data: {
            parsed: {
              info: {
                mint: string;
                tokenAmount: { uiAmount: number | null };
              };
            };
          };
        };
      }>;
    }

    const res = await rpcCall<TokenAccountsRes>(rpcUrl, 'getTokenAccountsByOwner', [
      cleanAddr,
      { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
      { encoding: 'jsonParsed' }
    ]);

    const rawTokens = res.value
      .map((item) => ({
        mint: item.account.data.parsed.info.mint,
        balance: item.account.data.parsed.info.tokenAmount.uiAmount ?? 0
      }))
      .filter((t) => t.balance > 0)
      .slice(0, 20);

    if (rawTokens.length === 0) {
      throw new Error('No SPL tokens found');
    }

    const livePrices = await fetchOnchainTokenPrices(
      rawTokens.map((t) => t.mint),
      cgConfig
    );

    const holdings: WalletHolding[] = rawTokens
      .map((t) => {
        const live = livePrices[t.mint];
        const meta = KNOWN_META[t.mint];
        const priceUsd = live?.usd ?? meta?.fallbackPrice ?? 0;
        const change24h = live?.usd_24h_change ?? meta?.fallbackChange ?? 0;
        return {
          mint: t.mint,
          symbol: meta?.symbol ?? `${t.mint.slice(0, 4)}…${t.mint.slice(-3)}`,
          name: meta?.name ?? 'Solana SPL Token',
          balance: t.balance,
          priceUsd,
          change24h,
          valueUsd: Number((t.balance * priceUsd).toFixed(2)),
          category: meta?.category ?? 'long-tail'
        };
      })
      .filter((h) => h.valueUsd > 0.01)
      .sort((a, b) => b.valueUsd - a.valueUsd);

    const totalValueUsd = holdings.reduce((acc, h) => acc + h.valueUsd, 0);
    const weightedChange24hPct =
      totalValueUsd > 0
        ? holdings.reduce((acc, h) => acc + h.change24h * (h.valueUsd / totalValueUsd), 0)
        : 0;
    const longTailValue = holdings
      .filter((h) => h.category === 'long-tail' || h.category === 'tokenized-stock')
      .reduce((acc, h) => acc + h.valueUsd, 0);
    const longTailSharePct =
      totalValueUsd > 0 ? (longTailValue / totalValueUsd) * 100 : 0;

    const topMover = holdings[0];
    const narrativeSummary = topMover
      ? `Your largest tracked position is ${topMover.symbol} ($${topMover.valueUsd.toLocaleString()}), moving ${topMover.change24h >= 0 ? '+' : ''}${topMover.change24h.toFixed(1)}% in the last 24h.`
      : 'Wallet scanned via Solana Mainnet RPC.';

    return {
      address: cleanAddr,
      totalValueUsd: Number(totalValueUsd.toFixed(2)),
      weightedChange24hPct: Number(weightedChange24hPct.toFixed(2)),
      longTailSharePct: Number(longTailSharePct.toFixed(1)),
      holdings,
      narrativeSummary,
      source: 'live'
    };
  } catch {
    const holdings: WalletHolding[] = [
      {
        mint: DEMO_POOLS[1].baseTokenAddress,
        symbol: 'NVDAX',
        name: 'NVIDIA xStock (Tokenized Equity)',
        balance: 24,
        priceUsd: 138.45,
        change24h: 3.2,
        valueUsd: 3322.8,
        category: 'tokenized-stock'
      },
      {
        mint: DEMO_POOLS[0].baseTokenAddress,
        symbol: 'JUP',
        name: 'Jupiter',
        balance: 2100,
        priceUsd: 0.942,
        change24h: 8.7,
        valueUsd: 1978.2,
        category: 'defi'
      },
      {
        mint: DEMO_POOLS[3].baseTokenAddress,
        symbol: 'KMNO',
        name: 'Kamino Finance',
        balance: 6500,
        priceUsd: 0.148,
        change24h: 14.5,
        valueUsd: 962.0,
        category: 'defi'
      },
      {
        mint: DEMO_POOLS[4].baseTokenAddress,
        symbol: 'BONK',
        name: 'Bonk',
        balance: 18_500_000,
        priceUsd: 0.0000314,
        change24h: 11.2,
        valueUsd: 580.9,
        category: 'meme'
      }
    ];

    const total = holdings.reduce((s, h) => s + h.valueUsd, 0);
    return {
      address: cleanAddr || '7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU',
      totalValueUsd: Number(total.toFixed(2)),
      weightedChange24hPct: 6.94,
      longTailSharePct: 48.5,
      holdings,
      narrativeSummary:
        'Your portfolio is up +6.9% in 24h, led by KMNO (+14.5%) and tokenized NVIDIA xStock (NVDAX, 48.5% of value).',
      source: 'demo-fixture'
    };
  }
}
