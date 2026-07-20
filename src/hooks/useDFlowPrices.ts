"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getDFlowWS } from "@/lib/dflow/websocket";
import { DFlowPriceUpdate } from "@/lib/dflow/types";

export function useDFlowPrices(tickers: string[]) {
  const [prices, setPrices] = useState<Map<string, DFlowPriceUpdate["data"]>>(new Map());
  const wsRef = useRef(getDFlowWS());

  const handleUpdate = useCallback((data: DFlowPriceUpdate["data"]) => {
    setPrices((prev) => {
      const next = new Map(prev);
      next.set(data.marketTicker, data);
      return next;
    });
  }, []);

  useEffect(() => {
    const ws = wsRef.current;
    tickers.forEach((ticker) => ws.subscribe(ticker, handleUpdate));

    return () => {
      tickers.forEach((ticker) => ws.unsubscribe(ticker, handleUpdate));
    };
  }, [tickers, handleUpdate]);

  return prices;
}

export function useDFlowAllPrices() {
  const [prices, setPrices] = useState<Map<string, DFlowPriceUpdate["data"]>>(new Map());
  const wsRef = useRef(getDFlowWS());

  const handleUpdate = useCallback((data: DFlowPriceUpdate["data"]) => {
    setPrices((prev) => {
      const next = new Map(prev);
      next.set(data.marketTicker, data);
      return next;
    });
  }, []);

  useEffect(() => {
    const ws = wsRef.current;
    ws.subscribeAll(handleUpdate);
    return () => ws.unsubscribe("__all__", handleUpdate);
  }, [handleUpdate]);

  return prices;
}
