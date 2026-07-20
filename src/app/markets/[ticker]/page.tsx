"use client";

import { use } from "react";
import Link from "next/link";
import { useDFlowEvent } from "@/hooks/useDFlowMarkets";
import TradePanel from "@/components/trading/TradePanel";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";

function formatVolume(vol: number): string {
  if (vol >= 1_000_000) return `$${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `$${(vol / 1_000).toFixed(1)}K`;
  return `$${vol.toFixed(0)}`;
}

export default function MarketDetailPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = use(params);
  const { event, loading, error } = useDFlowEvent(ticker);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
        <p className="text-red-400">{error || "Market not found"}</p>
        <Link href="/markets" className="mt-4 inline-block text-purple-400 hover:underline">
          Back to Markets
        </Link>
      </div>
    );
  }

  const market = event.markets?.[0];
  const yesPrice = market?.yesPrice ?? market?.yesBid ?? 0.5;
  const noPrice = market?.noPrice ?? market?.noBid ?? 0.5;
  const yesPct = Math.round(yesPrice * 100);
  const noPct = Math.round(noPrice * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/markets" className="hover:text-white">
          Markets
        </Link>
        <span>/</span>
        <span className="text-gray-300">{event.title}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="space-y-6 lg:col-span-2">
          {/* Event header */}
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <div className="mb-2 flex flex-wrap gap-2">
              {event.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs text-purple-300"
                >
                  {tag}
                </span>
              ))}
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs ${
                  event.status === "active"
                    ? "bg-green-500/10 text-green-300"
                    : "bg-gray-500/10 text-gray-300"
                }`}
              >
                {event.status}
              </span>
            </div>

            <h1 className="mb-2 text-xl font-bold sm:text-2xl">{event.title}</h1>
            {event.subtitle && <p className="mb-4 text-gray-400">{event.subtitle}</p>}
            {event.description && <p className="text-sm text-gray-500">{event.description}</p>}

            {/* Key metrics */}
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-xs text-gray-500">Volume</p>
                <p className="text-lg font-semibold">{formatVolume(event.volume || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Open Interest</p>
                <p className="text-lg font-semibold">{formatVolume(market?.openInterest || 0)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Expires</p>
                <p className="text-lg font-semibold">
                  {new Date(event.expirationDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Liquidity</p>
                <p className="text-lg font-semibold">{formatVolume(event.liquidity || 0)}</p>
              </div>
            </div>
          </div>

          {/* Price display */}
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h2 className="mb-4 text-sm font-semibold text-gray-400">Current Prices</h2>

            <div className="grid grid-cols-2 gap-4">
              {/* Yes */}
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 text-center">
                <p className="mb-1 text-sm text-green-400">Yes</p>
                <p className="text-4xl font-bold text-green-400">{yesPct}c</p>
                <p className="mt-1 text-xs text-gray-500">
                  {market?.yesBid !== null && market?.yesAsk !== null
                    ? `${Math.round((market.yesBid ?? 0) * 100)}c / ${Math.round((market.yesAsk ?? 0) * 100)}c`
                    : "No quotes"}
                </p>
              </div>

              {/* No */}
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
                <p className="mb-1 text-sm text-red-400">No</p>
                <p className="text-4xl font-bold text-red-400">{noPct}c</p>
                <p className="mt-1 text-xs text-gray-500">
                  {market?.noBid !== null && market?.noAsk !== null
                    ? `${Math.round((market.noBid ?? 0) * 100)}c / ${Math.round((market.noAsk ?? 0) * 100)}c`
                    : "No quotes"}
                </p>
              </div>
            </div>

            {/* Probability bar */}
            <div className="mt-4">
              <div className="flex h-4 overflow-hidden rounded-full bg-gray-800">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-400 transition-all"
                  style={{ width: `${yesPct}%` }}
                />
                <div
                  className="bg-gradient-to-r from-red-400 to-red-500 transition-all"
                  style={{ width: `${noPct}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-gray-500">
                <span>Yes: {yesPct}%</span>
                <span>No: {noPct}%</span>
              </div>
            </div>
          </div>

          {/* Market info */}
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6">
            <h2 className="mb-4 text-sm font-semibold text-gray-400">Market Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Market Ticker</span>
                <span className="font-mono text-gray-300">{market?.ticker}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Event Ticker</span>
                <span className="font-mono text-gray-300">{event.ticker}</span>
              </div>
              {market?.yesMint && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Yes Token</span>
                  <span className="truncate max-w-[200px] font-mono text-xs text-gray-300">
                    {market.yesMint}
                  </span>
                </div>
              )}
              {market?.noMint && (
                <div className="flex justify-between">
                  <span className="text-gray-500">No Token</span>
                  <span className="truncate max-w-[200px] font-mono text-xs text-gray-300">
                    {market.noMint}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Status</span>
                <span className="text-gray-300">{market?.status || event.status}</span>
              </div>
              {market?.redemptionStatus && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Redemption</span>
                  <span className="text-gray-300">{market.redemptionStatus}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Trade panel */}
        <div className="space-y-6">
          {market && <TradePanel market={market} />}

          {/* Related info */}
          <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
            <h3 className="mb-3 text-sm font-semibold text-gray-400">How it works</h3>
            <div className="space-y-3 text-xs text-gray-500">
              <p>
                1. Choose <span className="text-green-400">Yes</span> or{" "}
                <span className="text-red-400">No</span> on the outcome
              </p>
              <p>2. Enter USDC amount to spend</p>
              <p>3. DFlow finds the best execution price</p>
              <p>4. Sign the transaction with your wallet</p>
              <p>
                5. If correct, each share redeems for{" "}
                <span className="text-white font-semibold">$1.00</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
