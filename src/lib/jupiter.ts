export interface LiveJupiterQuote {
  inputUsd: number;
  estimatedOutputUsdc: number;
  priceImpactPct: number;
  routeLabels: string[];
  source: 'jupiter-v6-live' | 'amm-fallback';
}

const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export async function fetchLiveJupiterExitQuote(
  tokenMint: string,
  tradeSizeUsd: number,
  tokenPriceUsd: number,
  decimals: number = 6
): Promise<LiveJupiterQuote | null> {
  if (!tokenMint || tokenMint === USDC_MINT || tokenPriceUsd <= 0) {
    return null;
  }

  try {
    const tokenAmountUi = tradeSizeUsd / tokenPriceUsd;
    const rawAmount = Math.max(1, Math.floor(tokenAmountUi * Math.pow(10, decimals)));

    const url = `https://lite-api.jup.ag/swap/v1/quote?inputMint=${encodeURIComponent(
      tokenMint
    )}&outputMint=${USDC_MINT}&amount=${rawAmount}&slippageBps=50`;

    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;

    const json = (await res.json()) as {
      outAmount?: string;
      priceImpactPct?: string;
      routePlan?: Array<{ swapInfo?: { label?: string } }>;
    };

    if (!json.outAmount) return null;

    const outUsdc = Number(json.outAmount) / 1_000_000;
    const impact = Math.abs(Number(json.priceImpactPct || 0) * 100);
    const routes = Array.from(
      new Set(
        (json.routePlan || [])
          .map((r) => r.swapInfo?.label)
          .filter((l): l is string => Boolean(l))
      )
    );

    return {
      inputUsd: tradeSizeUsd,
      estimatedOutputUsdc: Number(outUsdc.toFixed(2)),
      priceImpactPct: Number(impact.toFixed(3)),
      routeLabels: routes.length > 0 ? routes : ['Jupiter Smart Route'],
      source: 'jupiter-v6-live'
    };
  } catch {
    return null;
  }
}
