"use client";

import { useState, useEffect, useCallback } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { Position } from "@/lib/dflow/types";

export function usePositions() {
  const { publicKey } = useWallet();
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPositions = useCallback(async () => {
    if (!publicKey) {
      setPositions([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/positions?wallet=${publicKey.toBase58()}`);
      if (!res.ok) throw new Error("Failed to fetch positions");
      const data = await res.json();
      setPositions(data.positions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load positions");
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    fetchPositions();
  }, [fetchPositions]);

  const activePositions = positions.filter((p) => p.status === "active");
  const settledPositions = positions.filter((p) => p.status === "settled" || p.status === "redeemable");

  const totalValue = positions.reduce((sum, p) => {
    if (p.currentPrice !== null) {
      return sum + p.quantity * p.currentPrice;
    }
    return sum + p.quantity * p.entryPrice;
  }, 0);

  const totalPnl = positions.reduce((sum, p) => sum + p.unrealizedPnl, 0);

  return {
    positions,
    activePositions,
    settledPositions,
    totalValue,
    totalPnl,
    loading,
    error,
    refetch: fetchPositions,
  };
}
