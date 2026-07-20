import { DFlowEvent, DFlowTag, DFlowSeries, DFlowMarket } from "./types";

const METADATA_API = process.env.DFLOW_METADATA_API || "https://prediction-markets-api.dflow.net";
const API_KEY = process.env.DFLOW_API_KEY || "";

function headers(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (API_KEY) h["x-api-key"] = API_KEY;
  return h;
}

export async function getEvents(params?: {
  status?: string;
  seriesTickers?: string;
  tags?: string;
  limit?: number;
  cursor?: string;
}): Promise<{ events: DFlowEvent[]; cursor: string | null }> {
  const url = new URL(`${METADATA_API}/api/v1/events`);
  url.searchParams.set("withNestedMarkets", "true");
  if (params?.status) url.searchParams.set("status", params.status);
  if (params?.seriesTickers) url.searchParams.set("seriesTickers", params.seriesTickers);
  if (params?.tags) url.searchParams.set("tags", params.tags);
  if (params?.limit) url.searchParams.set("limit", params.limit.toString());
  if (params?.cursor) url.searchParams.set("cursor", params.cursor);

  const res = await fetch(url.toString(), { headers: headers(), next: { revalidate: 30 } });
  if (!res.ok) throw new Error(`DFlow metadata error: ${res.status}`);
  return res.json();
}

export async function getEvent(ticker: string): Promise<DFlowEvent> {
  const res = await fetch(`${METADATA_API}/api/v1/events/${ticker}?withNestedMarkets=true`, {
    headers: headers(),
    next: { revalidate: 15 },
  });
  if (!res.ok) throw new Error(`DFlow event error: ${res.status}`);
  return res.json();
}

export async function getTags(): Promise<DFlowTag[]> {
  const res = await fetch(`${METADATA_API}/api/v1/tags`, {
    headers: headers(),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`DFlow tags error: ${res.status}`);
  return res.json();
}

export async function getSeries(): Promise<DFlowSeries[]> {
  const res = await fetch(`${METADATA_API}/api/v1/series`, {
    headers: headers(),
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error(`DFlow series error: ${res.status}`);
  return res.json();
}

export async function filterOutcomeMints(mints: string[]): Promise<{
  outcomeMints: { mint: string; marketTicker: string; side: "yes" | "no" }[];
}> {
  const res = await fetch(`${METADATA_API}/api/v1/filter_outcome_mints`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ mints }),
  });
  if (!res.ok) throw new Error(`DFlow filter mints error: ${res.status}`);
  return res.json();
}

export async function getMarketsBatch(tickers: string[]): Promise<DFlowMarket[]> {
  const res = await fetch(`${METADATA_API}/api/v1/markets/batch`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ tickers }),
  });
  if (!res.ok) throw new Error(`DFlow markets batch error: ${res.status}`);
  return res.json();
}

export async function searchEvents(query: string): Promise<{ events: DFlowEvent[] }> {
  const url = new URL(`${METADATA_API}/api/v1/events`);
  url.searchParams.set("withNestedMarkets", "true");
  url.searchParams.set("status", "active");
  url.searchParams.set("search", query);

  const res = await fetch(url.toString(), { headers: headers() });
  if (!res.ok) throw new Error(`DFlow search error: ${res.status}`);
  return res.json();
}
