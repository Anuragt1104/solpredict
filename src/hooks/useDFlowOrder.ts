"use client";

import { useState, useCallback } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { VersionedTransaction } from "@solana/web3.js";
import { getConnection } from "@/lib/solana/connection";
import { DFlowOrderResponse, DFlowOrderStatus } from "@/lib/dflow/types";

type OrderPhase = "idle" | "quoting" | "signing" | "submitting" | "polling" | "success" | "error";

export function useDFlowOrder() {
  const { publicKey, signTransaction } = useWallet();
  const [phase, setPhase] = useState<OrderPhase>("idle");
  const [quote, setQuote] = useState<DFlowOrderResponse | null>(null);
  const [status, setStatus] = useState<DFlowOrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signature, setSignature] = useState<string | null>(null);

  const getQuote = useCallback(
    async (params: {
      inputMint: string;
      outputMint: string;
      amount: string;
      slippageBps: number;
    }) => {
      setPhase("quoting");
      setError(null);
      try {
        const searchParams = new URLSearchParams({
          inputMint: params.inputMint,
          outputMint: params.outputMint,
          amount: params.amount,
          slippageBps: params.slippageBps.toString(),
          ...(publicKey ? { userPublicKey: publicKey.toBase58() } : {}),
        });

        const res = await fetch(`/api/order?${searchParams.toString()}`);
        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || "Failed to get quote");
        }
        const data = await res.json();
        setQuote(data);
        setPhase("idle");
        return data;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Quote failed");
        setPhase("error");
        return null;
      }
    },
    [publicKey]
  );

  const executeOrder = useCallback(async () => {
    if (!quote || !publicKey || !signTransaction) {
      setError("Wallet not connected");
      return;
    }

    try {
      // Sign transaction
      setPhase("signing");
      const txBuf = Buffer.from(quote.transaction, "base64");
      const tx = VersionedTransaction.deserialize(txBuf);
      const signed = await signTransaction(tx);

      // Submit transaction
      setPhase("submitting");
      const connection = getConnection();
      const sig = await connection.sendRawTransaction(signed.serialize(), {
        skipPreflight: true,
        maxRetries: 3,
      });
      setSignature(sig);

      // Poll for order status
      setPhase("polling");
      let attempts = 0;
      const maxAttempts = 60; // 2 minutes at 2s intervals

      while (attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        const res = await fetch(`/api/order-status?signature=${sig}`);
        if (!res.ok) {
          attempts++;
          continue;
        }
        const orderStatus: DFlowOrderStatus = await res.json();
        setStatus(orderStatus);

        if (orderStatus.status === "closed") {
          setPhase("success");
          return orderStatus;
        }
        if (orderStatus.status === "failed" || orderStatus.status === "expired") {
          setError(`Order ${orderStatus.status}`);
          setPhase("error");
          return orderStatus;
        }
        attempts++;
      }

      setError("Order timed out");
      setPhase("error");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order execution failed");
      setPhase("error");
    }
  }, [quote, publicKey, signTransaction]);

  const reset = useCallback(() => {
    setPhase("idle");
    setQuote(null);
    setStatus(null);
    setError(null);
    setSignature(null);
  }, []);

  return { phase, quote, status, error, signature, getQuote, executeOrder, reset };
}
