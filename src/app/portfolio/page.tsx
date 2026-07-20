"use client";

import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { usePositions } from "@/hooks/usePositions";
import { Position } from "@/lib/dflow/types";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import dynamic from "next/dynamic";

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

function PositionCard({ position }: { position: Position }) {
  const pnlColor =
    position.unrealizedPnl > 0
      ? "text-green-400"
      : position.unrealizedPnl < 0
        ? "text-red-400"
        : "text-gray-400";

  const sideColor = position.side === "yes" ? "text-green-400" : "text-red-400";
  const sideBg = position.side === "yes" ? "bg-green-500/10" : "bg-red-500/10";

  return (
    <Link
      href={`/markets/${position.eventTicker}`}
      className="block rounded-xl border border-gray-800 bg-gray-900/50 p-5 transition-all hover:border-purple-500/50"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex-1">
          <h3 className="text-sm font-semibold text-white">{position.eventTitle}</h3>
          <p className="mt-0.5 text-xs text-gray-500">{position.marketTitle}</p>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-semibold ${sideBg} ${sideColor}`}
        >
          {position.side.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-xs text-gray-500">Quantity</p>
          <p className="font-medium text-white">{position.quantity.toFixed(2)}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Current</p>
          <p className="font-medium text-white">
            {position.currentPrice !== null ? `${Math.round(position.currentPrice * 100)}c` : "—"}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500">P&L</p>
          <p className={`font-medium ${pnlColor}`}>
            {position.unrealizedPnl >= 0 ? "+" : ""}
            ${position.unrealizedPnl.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Status badges */}
      {position.status === "redeemable" && (
        <div className="mt-3 flex items-center justify-between rounded-lg bg-green-500/10 px-3 py-2">
          <span className="text-xs font-medium text-green-400">Ready to redeem</span>
          <span className="text-xs text-green-400">
            {position.result === position.side ? "WON" : "LOST"}
          </span>
        </div>
      )}
      {position.status === "settled" && (
        <div className="mt-3 rounded-lg bg-gray-800/50 px-3 py-2">
          <span className="text-xs text-gray-400">
            Settled — {position.result === position.side ? "Won" : "Lost"}
          </span>
        </div>
      )}
    </Link>
  );
}

export default function PortfolioPage() {
  const { publicKey } = useWallet();
  const { activePositions, settledPositions, totalValue, totalPnl, loading, error } =
    usePositions();

  if (!publicKey) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto max-w-md">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-500/10">
              <svg
                className="h-8 w-8 text-purple-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
          </div>
          <h2 className="mb-2 text-xl font-bold">Connect your wallet</h2>
          <p className="mb-6 text-gray-400">
            Connect your Solflare wallet to view your prediction market positions.
          </p>
          <WalletMultiButton
            style={{
              backgroundColor: "rgb(147 51 234)",
              borderRadius: "0.75rem",
              margin: "0 auto",
            }}
          />
        </div>
      </div>
    );
  }

  const pnlColor =
    totalPnl > 0 ? "text-green-400" : totalPnl < 0 ? "text-red-400" : "text-gray-400";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold">Portfolio</h1>

      {/* Summary cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-500">Portfolio Value</p>
          <p className="text-2xl font-bold">${totalValue.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-500">Total P&L</p>
          <p className={`text-2xl font-bold ${pnlColor}`}>
            {totalPnl >= 0 ? "+" : ""}${totalPnl.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
          <p className="text-sm text-gray-500">Active Positions</p>
          <p className="text-2xl font-bold">{activePositions.length}</p>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      ) : activePositions.length === 0 && settledPositions.length === 0 ? (
        <div className="py-16 text-center">
          <p className="mb-4 text-gray-500">No positions yet</p>
          <Link href="/markets" className="text-sm text-purple-400 hover:underline">
            Browse markets to start trading
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Active positions */}
          {activePositions.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">Active Positions</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {activePositions.map((p) => (
                  <PositionCard key={`${p.marketTicker}-${p.side}`} position={p} />
                ))}
              </div>
            </div>
          )}

          {/* Settled / redeemable */}
          {settledPositions.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">Settled & Redeemable</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {settledPositions.map((p) => (
                  <PositionCard key={`${p.marketTicker}-${p.side}`} position={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
