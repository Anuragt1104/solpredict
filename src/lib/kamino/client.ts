// Kamino integration for yield vaults
// Uses Kamino public REST API: https://api.kamino.finance

const KAMINO_API = "https://api.kamino.finance";

export interface KaminoVault {
  address: string;
  name: string;
  token: string;
  tokenMint: string;
  apy: number;
  tvl: number;
  depositCap: number | null;
  utilizationRate: number;
}

export interface KaminoUserPosition {
  vaultAddress: string;
  depositedAmount: number;
  depositedValue: number;
  earnedYield: number;
  shareBalance: number;
}

export async function getUSDCVaults(): Promise<KaminoVault[]> {
  try {
    const res = await fetch(`${KAMINO_API}/strategies?status=LIVE`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return getMockVaults();
    const data = await res.json();

    // Filter for USDC-related strategies
    const usdcVaults = (data || [])
      .filter((s: Record<string, unknown>) =>
        typeof s.tokenASymbol === "string" && s.tokenASymbol.includes("USDC") ||
        typeof s.tokenBSymbol === "string" && s.tokenBSymbol.includes("USDC")
      )
      .slice(0, 5)
      .map((s: Record<string, unknown>) => ({
        address: s.address as string,
        name: s.name as string || `${s.tokenASymbol}/${s.tokenBSymbol}`,
        token: "USDC",
        tokenMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        apy: typeof s.apy === "number" ? s.apy * 100 : 0,
        tvl: typeof s.tvlUsd === "number" ? s.tvlUsd : 0,
        depositCap: null,
        utilizationRate: 0,
      }));

    return usdcVaults.length > 0 ? usdcVaults : getMockVaults();
  } catch {
    return getMockVaults();
  }
}

export async function getUserPositions(walletAddress: string): Promise<KaminoUserPosition[]> {
  try {
    const res = await fetch(`${KAMINO_API}/users/${walletAddress}/positions`);
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

function getMockVaults(): KaminoVault[] {
  return [
    {
      address: "6LKbpcg7mLD6wiAZFNBREYbT5Wv7nEAnsXEnNcsKRD3P",
      name: "USDC Lending Vault",
      token: "USDC",
      tokenMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      apy: 8.42,
      tvl: 15_200_000,
      depositCap: null,
      utilizationRate: 0.73,
    },
    {
      address: "7nFHm3T1d3JvCYAoC5USpBNYPcZNnBwKwNqMFWpfFhW2",
      name: "USDC-SOL Vault",
      token: "USDC",
      tokenMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      apy: 12.15,
      tvl: 8_750_000,
      depositCap: null,
      utilizationRate: 0.68,
    },
  ];
}
