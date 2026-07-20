"use client";

import { useState, useEffect, useCallback } from "react";
import { DFlowEvent, DFlowTag } from "@/lib/dflow/types";

export function useDFlowMarkets(params?: {
  tag?: string;
  search?: string;
  sort?: "volume" | "newest" | "closing";
}) {
  const [events, setEvents] = useState<DFlowEvent[]>([]);
  const [tags, setTags] = useState<DFlowTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMarkets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const searchParams = new URLSearchParams();
      if (params?.tag) searchParams.set("tag", params.tag);
      if (params?.search) searchParams.set("search", params.search);
      if (params?.sort) searchParams.set("sort", params.sort);

      const res = await fetch(`/api/markets?${searchParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch markets");
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load markets");
    } finally {
      setLoading(false);
    }
  }, [params?.tag, params?.search, params?.sort]);

  const fetchTags = useCallback(async () => {
    try {
      const res = await fetch("/api/markets?type=tags");
      if (!res.ok) return;
      const data = await res.json();
      setTags(data.tags || []);
    } catch {
      // Tags are non-critical
    }
  }, []);

  useEffect(() => {
    fetchMarkets();
    fetchTags();
  }, [fetchMarkets, fetchTags]);

  return { events, tags, loading, error, refetch: fetchMarkets };
}

export function useDFlowEvent(ticker: string) {
  const [event, setEvent] = useState<DFlowEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ticker) return;

    const fetchEvent = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/markets?type=event&ticker=${ticker}`);
        if (!res.ok) throw new Error("Failed to fetch event");
        const data = await res.json();
        setEvent(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load event");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [ticker]);

  return { event, loading, error };
}
