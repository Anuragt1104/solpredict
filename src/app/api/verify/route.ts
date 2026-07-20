import { NextRequest, NextResponse } from "next/server";
import { verifyWallet } from "@/lib/dflow/trading";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const publicKey = searchParams.get("publicKey");

  if (!publicKey) {
    return NextResponse.json({ error: "Missing publicKey" }, { status: 400 });
  }

  try {
    const result = await verifyWallet(publicKey);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Verify API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to verify wallet" },
      { status: 500 }
    );
  }
}
