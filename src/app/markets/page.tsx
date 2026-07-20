"use client";

import { useState, useMemo } from "react";
import { useDFlowMarkets } from "@/hooks/useDFlowMarkets";
import MarketCard from "@/components/markets/MarketCard";
import CategoryFilter from "@/components/markets/CategoryFilter";
import { MarketGridSkeleton } from "@/components/shared/LoadingSkeleton";

type SortOption = "volume" | "newest" | "closing";

export default function MarketsPage() {
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("volume");

  const { events, tags, loading, error } = useDFlowMarkets({
    tag: selectedTag || undefined,
    search: search || undefined,
    sort,
  });

  const categories = useMemo(() => tags.map((t) => t.name), [tags]);

  const filteredEvents = useMemo(() => {
    if (!search) return events;
    const q = search.toLowerCase();
    return events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle?.toLowerCase().includes(q) ||
        e.tags?.some((t) => t.toLowerCase().includes(q))
    );
  }, [events, search]);

  // Stats
  const totalVolume = events.reduce((sum, e) => sum + (e.volume || 0), 0);
  const activeCount = events.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Prediction Markets</h1>
        <p className="text-gray-400">
          Browse and trade Kalshi prediction markets on Solana with MEV-protected execution
        </p>
      </div>

      {/* Stats bar */}
      <div className="mb-6 flex flex-wrap gap-4">
        <div className="rounded-lg bg-gray-900/50 px-4 py-2 text-sm">
          <span className="text-gray-500">Active Markets: </span>
          <span className="font-semibold text-white">{activeCount}</span>
        </div>
        <div className="rounded-lg bg-gray-900/50 px-4 py-2 text-sm">
          <span className="text-gray-500">Total Volume: </span>
          <span className="font-semibold text-white">
            ${totalVolume >= 1_000_000
              ? `${(totalVolume / 1_000_000).toFixed(1)}M`
              : totalVolume >= 1_000
                ? `${(totalVolume / 1_000).toFixed(1)}K`
                : totalVolume.toFixed(0)}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div className="flex gap-3">
          <div className="flex-1">
            <div className="flex rounded-lg border border-gray-800 bg-gray-900/50 focus-within:border-purple-500">
              <span className="flex items-center pl-3 text-gray-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search markets..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>
          </div>

          {/* Sort */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="rounded-lg border border-gray-800 bg-gray-900/50 px-3 py-2 text-sm text-white outline-none"
          >
            <option value="volume">Trending</option>
            <option value="newest">Newest</option>
            <option value="closing">Closing Soon</option>
          </select>
        </div>

        {/* Categories */}
        <CategoryFilter
          categories={categories}
          selected={selectedTag}
          onSelect={setSelectedTag}
        />
      </div>

      {/* Market grid */}
      {loading ? (
        <MarketGridSkeleton count={9} />
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 text-sm text-purple-400 hover:underline"
          >
            Try again
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-500">No markets found</p>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="mt-2 text-sm text-purple-400 hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <MarketCard key={event.ticker} event={event} />
          ))}
        </div>
      )}
    </div>
  );
}
