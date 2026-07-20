import { DFlowOrderResponse, DFlowOrderStatus, DFlowVerifyResponse } from "./types";

const TRADE_API = process.env.DFLOW_TRADE_API || "https://quote-api.dflow.net";
const API_KEY = process.env.DFLOW_API_KEY || "";

function headers(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (API_KEY) h["x-api-key"] = API_KEY;
  return h;
}

export async function getOrder(params: {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps: number;
  userPublicKey?: string;
  predictionMarketSlippageBps?: number;
  platformFeeBps?: number;
  feeAccount?: string;
}): Promise<DFlowOrderResponse> {
  const url = new URL(`${TRADE_API}/order`);
  url.searchParams.set("inputMint", params.inputMint);
  url.searchParams.set("outputMint", params.outputMint);
  url.searchParams.set("amount", params.amount);
  url.searchParams.set("slippageBps", params.slippageBps.toString());
  if (params.userPublicKey) url.searchParams.set("userPublicKey", params.userPublicKey);
  if (params.predictionMarketSlippageBps) {
    url.searchParams.set("predictionMarketSlippageBps", params.predictionMarketSlippageBps.toString());
  }
  if (params.platformFeeBps) url.searchParams.set("platformFeeBps", params.platformFeeBps.toString());
  if (params.feeAccount) url.searchParams.set("feeAccount", params.feeAccount);

  const res = await fetch(url.toString(), { headers: headers() });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`DFlow order error: ${res.status} - ${error}`);
  }
  return res.json();
}

export async function getOrderStatus(signature: string): Promise<DFlowOrderStatus> {
  const url = new URL(`${TRADE_API}/order-status`);
  url.searchParams.set("signature", signature);

  const res = await fetch(url.toString(), { headers: headers() });
  if (!res.ok) throw new Error(`DFlow order status error: ${res.status}`);
  return res.json();
}

export async function verifyWallet(publicKey: string): Promise<DFlowVerifyResponse> {
  const url = new URL(`${TRADE_API}/verify`);
  url.searchParams.set("publicKey", publicKey);

  const res = await fetch(url.toString(), { headers: headers() });
  if (!res.ok) throw new Error(`DFlow verify error: ${res.status}`);
  return res.json();
}

export async function getQuote(params: {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps: number;
}): Promise<DFlowOrderResponse> {
  // Quote without userPublicKey returns price info without signable tx
  return getOrder({
    inputMint: params.inputMint,
    outputMint: params.outputMint,
    amount: params.amount,
    slippageBps: params.slippageBps,
  });
}
