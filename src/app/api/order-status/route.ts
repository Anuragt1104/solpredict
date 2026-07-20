import { NextRequest, NextResponse } from "next/server";
import { getOrderStatus } from "@/lib/dflow/trading";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const signature = searchParams.get("signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  try {
    const status = await getOrderStatus(signature);
    return NextResponse.json(status);
  } catch (err) {
    console.error("Order status API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to get order status" },
      { status: 500 }
    );
  }
}
