// DFlow Metadata API types

export interface DFlowEvent {
  ticker: string;
  title: string;
  subtitle: string;
  description: string;
  seriesTicker: string;
  status: "active" | "closed" | "determined" | "settled";
  expirationDate: string;
  markets: DFlowMarket[];
  tags: string[];
  volume: number;
  liquidity: number;
  createdAt: string;
}

export interface DFlowMarket {
  ticker: string;
  eventTicker: string;
  title: string;
  yesMint: string;
  noMint: string;
  yesPrice: number | null;
  noPrice: number | null;
  yesBid: number | null;
  yesAsk: number | null;
  noBid: number | null;
  noAsk: number | null;
  volume: number;
  openInterest: number;
  status: "active" | "closed" | "determined" | "settled";
  result: "yes" | "no" | null;
  settlementMint: string;
  redemptionStatus: "pending" | "open" | "closed" | null;
  expirationDate: string;
}

export interface DFlowSeries {
  ticker: string;
  title: string;
  description: string;
  tags: string[];
}

export interface DFlowTag {
  name: string;
  slug: string;
  count: number;
}

// DFlow Trade API types

export interface DFlowOrderRequest {
  inputMint: string;
  outputMint: string;
  amount: string;
  slippageBps: number;
  userPublicKey: string;
  predictionMarketSlippageBps?: number;
  platformFeeBps?: number;
  platformFeeMode?: "inputMint" | "outputMint";
  feeAccount?: string;
}

export interface DFlowOrderResponse {
  transaction: string; // base64 encoded transaction
  inputMint: string;
  outputMint: string;
  inputAmount: string;
  outputAmount: string;
  priceImpactPct: number;
  platformFee?: {
    amount: string;
    feeBps: number;
    feeAccount: string;
  };
  routePlan: DFlowRoutePlan[];
}

export interface DFlowRoutePlan {
  swapInfo: {
    ammKey: string;
    label: string;
    inputMint: string;
    outputMint: string;
    inAmount: string;
    outAmount: string;
    feeAmount: string;
    feeMint: string;
  };
  percent: number;
}

export interface DFlowOrderStatus {
  signature: string;
  status: "pending" | "open" | "pendingClose" | "closed" | "failed" | "expired";
  inputMint: string;
  outputMint: string;
  inputAmount: string;
  outputAmount: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DFlowVerifyResponse {
  verified: boolean;
  publicKey: string;
}

// WebSocket types

export interface DFlowPriceUpdate {
  channel: "prices";
  data: {
    marketTicker: string;
    yesBid: number | null;
    yesAsk: number | null;
    noBid: number | null;
    noAsk: number | null;
    lastTradePrice: number | null;
    volume24h: number;
    timestamp: string;
  };
}

// App-specific types

export interface Position {
  marketTicker: string;
  eventTicker: string;
  eventTitle: string;
  marketTitle: string;
  side: "yes" | "no";
  quantity: number;
  mint: string;
  currentPrice: number | null;
  entryPrice: number;
  unrealizedPnl: number;
  status: "active" | "settled" | "redeemable";
  result: "yes" | "no" | null;
}

export interface MarketCategory {
  name: string;
  slug: string;
  icon: string;
  count: number;
}

export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
export const USDC_DECIMALS = 6;

export const DFLOW_METADATA_API = process.env.NEXT_PUBLIC_DFLOW_METADATA_API || "https://prediction-markets-api.dflow.net";
export const DFLOW_TRADE_API = process.env.NEXT_PUBLIC_DFLOW_TRADE_API || "https://quote-api.dflow.net";
export const DFLOW_WS_URL = process.env.NEXT_PUBLIC_DFLOW_WS_URL || "wss://prediction-markets-api.dflow.net/api/v1/ws";
