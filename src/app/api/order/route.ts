import { NextRequest, NextResponse } from "next/server";
import { getOrder } from "@/lib/dflow/trading";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const inputMint = searchParams.get("inputMint");
  const outputMint = searchParams.get("outputMint");
  const amount = searchParams.get("amount");
  const slippageBps = searchParams.get("slippageBps");
  const userPublicKey = searchParams.get("userPublicKey") || undefined;

  if (!inputMint || !outputMint || !amount || !slippageBps) {
    return NextResponse.json(
      { error: "Missing required parameters: inputMint, outputMint, amount, slippageBps" },
      { status: 400 }
    );
  }

  try {
    const order = await getOrder({
      inputMint,
      outputMint,
      amount,
      slippageBps: parseInt(slippageBps),
      userPublicKey,
      predictionMarketSlippageBps: 200,
      platformFeeBps: parseInt(process.env.PLATFORM_FEE_BPS || "50"),
      feeAccount: process.env.PLATFORM_FEE_ACCOUNT || undefined,
    });

    return NextResponse.json(order);
  } catch (err) {
    console.error("Order API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get order" },
      { status: 500 }
    );
  }
}
