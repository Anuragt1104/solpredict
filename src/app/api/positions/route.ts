import { NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { getConnection } from "@/lib/solana/connection";
import { filterOutcomeMints, getMarketsBatch } from "@/lib/dflow/metadata";
import { Position } from "@/lib/dflow/types";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const wallet = searchParams.get("wallet");

  if (!wallet) {
    return NextResponse.json({ error: "Missing wallet" }, { status: 400 });
  }

  try {
    const connection = getConnection();
    const pubkey = new PublicKey(wallet);

    // Get all token accounts
    const tokenAccounts = await connection.getParsedTokenAccountsByOwner(pubkey, {
      programId: new PublicKey("TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"),
    });

    const mints = tokenAccounts.value
      .map((ta) => ta.account.data.parsed.info.mint as string)
      .filter(Boolean);

    if (mints.length === 0) {
      return NextResponse.json({ positions: [] });
    }

    // Filter for DFlow outcome mints
    const outcomeData = await filterOutcomeMints(mints);
    if (!outcomeData.outcomeMints || outcomeData.outcomeMints.length === 0) {
      return NextResponse.json({ positions: [] });
    }

    // Get market details for the outcome tokens
    const marketTickers = [...new Set(outcomeData.outcomeMints.map((m) => m.marketTicker))];
    const markets = await getMarketsBatch(marketTickers);
    const marketMap = new Map(markets.map((m) => [m.ticker, m]));

    // Build positions
    const tokenBalances = new Map(
      tokenAccounts.value.map((ta) => [
        ta.account.data.parsed.info.mint as string,
        (ta.account.data.parsed.info.tokenAmount.uiAmount as number) || 0,
      ])
    );

    const positions: Position[] = outcomeData.outcomeMints
      .map((om) => {
        const market = marketMap.get(om.marketTicker);
        if (!market) return null;

        const quantity = tokenBalances.get(om.mint) || 0;
        if (quantity === 0) return null;

        const currentPrice =
          om.side === "yes" ? (market.yesPrice ?? market.yesBid) : (market.noPrice ?? market.noBid);

        const entryPrice = 0.5; // Default — would need trade history for accurate entry
        const unrealizedPnl = currentPrice ? (currentPrice - entryPrice) * quantity : 0;

        let status: Position["status"] = "active";
        if (market.status === "determined" || market.status === "settled") {
          status = market.redemptionStatus === "open" ? "redeemable" : "settled";
        }

        return {
          marketTicker: market.ticker,
          eventTicker: market.eventTicker,
          eventTitle: market.title,
          marketTitle: market.title,
          side: om.side,
          quantity,
          mint: om.mint,
          currentPrice,
          entryPrice,
          unrealizedPnl,
          status,
          result: market.result,
        } satisfies Position;
      })
      .filter((p): p is Position => p !== null);

    return NextResponse.json({ positions });
  } catch (err) {
    console.error("Positions API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch positions" },
      { status: 500 }
    );
  }
}
