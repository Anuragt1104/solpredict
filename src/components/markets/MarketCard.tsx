"use client";

import Link from "next/link";
import { DFlowEvent } from "@/lib/dflow/types";

function formatVolume(vol: number): string {
  if (vol >= 1_000_000) return `$${(vol / 1_000_000).toFixed(1)}M`;
  if (vol >= 1_000) return `$${(vol / 1_000).toFixed(1)}K`;
  return `$${vol.toFixed(0)}`;
}

function formatDate(date: string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return "Expired";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return `${days}d left`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getCategoryColor(tag: string): string {
  const colors: Record<string, string> = {
    politics: "bg-blue-500/20 text-blue-300",
    crypto: "bg-orange-500/20 text-orange-300",
    sports: "bg-green-500/20 text-green-300",
    economics: "bg-yellow-500/20 text-yellow-300",
    entertainment: "bg-pink-500/20 text-pink-300",
    science: "bg-cyan-500/20 text-cyan-300",
    weather: "bg-teal-500/20 text-teal-300",
  };
  return colors[tag.toLowerCase()] || "bg-gray-500/20 text-gray-300";
}

export default function MarketCard({ event }: { event: DFlowEvent }) {
  const market = event.markets?.[0];
  const yesPrice = market?.yesPrice ?? market?.yesBid ?? 0.5;
  const noPrice = market?.noPrice ?? market?.noBid ?? 0.5;
  const yesPct = Math.round(yesPrice * 100);
  const noPct = Math.round(noPrice * 100);
  const tag = event.tags?.[0] || "other";

  return (
    <Link
      href={`/markets/${event.ticker}`}
      className="group block rounded-xl border border-gray-800 bg-gray-900/50 p-5 transition-all hover:border-purple-500/50 hover:bg-gray-900"
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getCategoryColor(tag)}`}>
          {tag}
        </span>
        <span className="text-xs text-gray-500">{formatDate(event.expirationDate)}</span>
      </div>

      {/* Title */}
      <h3 className="mb-3 line-clamp-2 text-sm font-semibold leading-snug text-white group-hover:text-purple-200">
        {event.title}
      </h3>

      {/* Price bars */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-8 text-xs font-medium text-green-400">Yes</span>
          <div className="flex-1 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-2 rounded-full bg-green-500 transition-all"
              style={{ width: `${yesPct}%` }}
            />
          </div>
          <span className="w-10 text-right text-xs font-bold text-green-400">{yesPct}c</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-8 text-xs font-medium text-red-400">No</span>
          <div className="flex-1 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-2 rounded-full bg-red-500 transition-all"
              style={{ width: `${noPct}%` }}
            />
          </div>
          <span className="w-10 text-right text-xs font-bold text-red-400">{noPct}c</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>Vol: {formatVolume(event.volume || 0)}</span>
        {market && <span>OI: {formatVolume(market.openInterest || 0)}</span>}
      </div>
    </Link>
  );
}
