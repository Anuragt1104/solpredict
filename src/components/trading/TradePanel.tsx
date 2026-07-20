"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useDFlowOrder } from "@/hooks/useDFlowOrder";
import { DFlowMarket, USDC_MINT, USDC_DECIMALS } from "@/lib/dflow/types";

interface TradePanelProps {
  market: DFlowMarket;
}

export default function TradePanel({ market }: TradePanelProps) {
  const { publicKey } = useWallet();
  const { phase, quote, error, getQuote, executeOrder, reset } = useDFlowOrder();
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [amount, setAmount] = useState("");
  const [slippage, setSlippage] = useState(200); // 2% default
  const [showConfirm, setShowConfirm] = useState(false);

  const outputMint = side === "yes" ? market.yesMint : market.noMint;
  const currentPrice = side === "yes"
    ? (market.yesPrice ?? market.yesAsk ?? 0.5)
    : (market.noPrice ?? market.noAsk ?? 0.5);

  const estimatedShares = amount ? parseFloat(amount) / currentPrice : 0;

  const handleGetQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    const amountLamports = (parseFloat(amount) * Math.pow(10, USDC_DECIMALS)).toString();
    const result = await getQuote({
      inputMint: USDC_MINT,
      outputMint,
      amount: amountLamports,
      slippageBps: slippage,
    });
    if (result) setShowConfirm(true);
  };

  const handleConfirmTrade = async () => {
    setShowConfirm(false);
    await executeOrder();
  };

  const phaseLabels: Record<string, string> = {
    quoting: "Getting quote...",
    signing: "Sign in wallet...",
    submitting: "Submitting...",
    polling: "Confirming...",
    success: "Trade complete!",
    error: "Trade failed",
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-5">
      <h3 className="mb-4 text-sm font-semibold text-white">Trade</h3>

      {/* Side selector */}
      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          onClick={() => { setSide("yes"); reset(); }}
          className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
            side === "yes"
              ? "bg-green-500/20 text-green-400 ring-1 ring-green-500/50"
              : "bg-gray-800 text-gray-400 hover:text-white"
          }`}
        >
          Buy Yes {market.yesPrice ? `@ ${Math.round(market.yesPrice * 100)}c` : ""}
        </button>
        <button
          onClick={() => { setSide("no"); reset(); }}
          className={`rounded-lg py-2.5 text-sm font-semibold transition-all ${
            side === "no"
              ? "bg-red-500/20 text-red-400 ring-1 ring-red-500/50"
              : "bg-gray-800 text-gray-400 hover:text-white"
          }`}
        >
          Buy No {market.noPrice ? `@ ${Math.round(market.noPrice * 100)}c` : ""}
        </button>
      </div>

      {/* Amount input */}
      <div className="mb-4">
        <label className="mb-1.5 block text-xs text-gray-400">Amount (USDC)</label>
        <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 focus-within:border-purple-500">
          <span className="flex items-center pl-3 text-sm text-gray-500">$</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => { setAmount(e.target.value); reset(); }}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="w-full bg-transparent px-2 py-2.5 text-sm text-white outline-none placeholder:text-gray-600"
          />
          <div className="flex items-center gap-1 pr-2">
            {[1, 5, 10, 25].map((v) => (
              <button
                key={v}
                onClick={() => setAmount(v.toString())}
                className="rounded bg-gray-700 px-2 py-0.5 text-xs text-gray-300 hover:bg-gray-600"
              >
                ${v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Slippage */}
      <div className="mb-4">
        <label className="mb-1.5 block text-xs text-gray-400">Slippage Tolerance</label>
        <div className="flex gap-2">
          {[100, 200, 500].map((bps) => (
            <button
              key={bps}
              onClick={() => setSlippage(bps)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                slippage === bps
                  ? "bg-purple-500/20 text-purple-300"
                  : "bg-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {bps / 100}%
            </button>
          ))}
        </div>
      </div>

      {/* Estimate */}
      {amount && parseFloat(amount) > 0 && (
        <div className="mb-4 rounded-lg bg-gray-800/50 p-3 text-xs">
          <div className="flex justify-between text-gray-400">
            <span>Est. shares</span>
            <span className="text-white">{estimatedShares.toFixed(2)}</span>
          </div>
          <div className="mt-1 flex justify-between text-gray-400">
            <span>Price per share</span>
            <span className="text-white">{Math.round(currentPrice * 100)}c</span>
          </div>
          <div className="mt-1 flex justify-between text-gray-400">
            <span>Max payout</span>
            <span className="text-green-400">${estimatedShares.toFixed(2)}</span>
          </div>
          <div className="mt-1 flex justify-between text-gray-400">
            <span>Potential profit</span>
            <span className="text-green-400">
              +${(estimatedShares - parseFloat(amount)).toFixed(2)}
            </span>
          </div>
        </div>
      )}

      {/* MEV Protection badge */}
      <div className="mb-4 flex items-center gap-2 rounded-lg bg-purple-500/10 px-3 py-2 text-xs text-purple-300">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        MEV-Protected via DFlow
      </div>

      {/* Action button */}
      {!publicKey ? (
        <p className="text-center text-sm text-gray-500">Connect wallet to trade</p>
      ) : phase === "idle" || phase === "error" ? (
        <>
          <button
            onClick={handleGetQuote}
            disabled={!amount || parseFloat(amount) <= 0}
            className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {side === "yes" ? "Buy Yes" : "Buy No"} {amount ? `for $${amount}` : ""}
          </button>
          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-lg bg-gray-800/50 p-3">
            {(phase as string) !== "success" && (phase as string) !== "error" && (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
            )}
            {(phase as string) === "success" && (
              <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
            <span className="text-sm text-white">{phaseLabels[phase] || phase}</span>
          </div>

          {/* Progress steps */}
          <div className="flex gap-1">
            {["quoting", "signing", "submitting", "polling", "success"].map((step, i) => {
              const steps = ["quoting", "signing", "submitting", "polling", "success"];
              const currentIdx = steps.indexOf(phase);
              const isComplete = i < currentIdx || phase === "success";
              const isCurrent = step === phase;
              return (
                <div
                  key={step}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    isComplete ? "bg-green-500" : isCurrent ? "bg-purple-500" : "bg-gray-700"
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      {showConfirm && quote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-700 bg-gray-900 p-6">
            <h3 className="mb-4 text-lg font-semibold text-white">Confirm Trade</h3>

            <div className="space-y-3 rounded-lg bg-gray-800/50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Side</span>
                <span className={side === "yes" ? "font-semibold text-green-400" : "font-semibold text-red-400"}>
                  {side.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Spending</span>
                <span className="text-white">{amount} USDC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Est. output</span>
                <span className="text-white">
                  {(parseInt(quote.outputAmount) / Math.pow(10, USDC_DECIMALS)).toFixed(2)} shares
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Price impact</span>
                <span className="text-yellow-400">{quote.priceImpactPct.toFixed(2)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Slippage</span>
                <span className="text-white">{slippage / 100}%</span>
              </div>
              {quote.platformFee && (
                <div className="flex justify-between">
                  <span className="text-gray-400">Platform fee</span>
                  <span className="text-white">{quote.platformFee.feeBps / 100}%</span>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => { setShowConfirm(false); reset(); }}
                className="flex-1 rounded-lg border border-gray-700 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmTrade}
                className="flex-1 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Confirm Trade
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
