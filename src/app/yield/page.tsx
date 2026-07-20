"use client";

import { useState, useEffect } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { KaminoVault, getUSDCVaults } from "@/lib/kamino/client";
import { CardSkeleton } from "@/components/shared/LoadingSkeleton";
import dynamic from "next/dynamic";

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

function VaultCard({
  vault,
  connected,
}: {
  vault: KaminoVault;
  connected: boolean;
}) {
  const [depositAmount, setDepositAmount] = useState("");
  const [showDeposit, setShowDeposit] = useState(false);

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-colors hover:border-purple-500/30">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-white">{vault.name}</h3>
          <p className="text-xs text-gray-500">Kamino Finance</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-green-500 to-emerald-500">
          <span className="text-sm font-bold text-white">K</span>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-500">APY</p>
          <p className="text-2xl font-bold text-green-400">{vault.apy.toFixed(2)}%</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">TVL</p>
          <p className="text-lg font-semibold">
            ${vault.tvl >= 1_000_000
              ? `${(vault.tvl / 1_000_000).toFixed(1)}M`
              : `${(vault.tvl / 1_000).toFixed(1)}K`}
          </p>
        </div>
      </div>

      {vault.utilizationRate > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Utilization</span>
            <span>{(vault.utilizationRate * 100).toFixed(0)}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full rounded-full bg-green-500"
              style={{ width: `${vault.utilizationRate * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Info badge */}
      <div className="mb-4 rounded-lg bg-purple-500/10 px-3 py-2 text-xs text-purple-300">
        Earn yield on idle USDC while waiting for markets to settle
      </div>

      {connected ? (
        <>
          {!showDeposit ? (
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeposit(true)}
                className="flex-1 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              >
                Deposit
              </button>
              <button className="flex-1 rounded-lg border border-gray-700 py-2.5 text-sm font-medium text-gray-300 hover:bg-gray-800">
                Withdraw
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex rounded-lg border border-gray-700 bg-gray-800/50 focus-within:border-green-500">
                <span className="flex items-center pl-3 text-sm text-gray-500">$</span>
                <input
                  type="number"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className="w-full bg-transparent px-2 py-2.5 text-sm text-white outline-none"
                  autoFocus
                />
                <span className="flex items-center pr-3 text-sm text-gray-500">USDC</span>
              </div>
              {depositAmount && parseFloat(depositAmount) > 0 && (
                <div className="rounded-lg bg-gray-800/50 p-3 text-xs">
                  <div className="flex justify-between text-gray-400">
                    <span>Est. daily yield</span>
                    <span className="text-green-400">
                      ${((parseFloat(depositAmount) * vault.apy) / 100 / 365).toFixed(4)}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-between text-gray-400">
                    <span>Est. monthly yield</span>
                    <span className="text-green-400">
                      ${((parseFloat(depositAmount) * vault.apy) / 100 / 12).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeposit(false)}
                  className="flex-1 rounded-lg border border-gray-700 py-2 text-sm text-gray-300 hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  disabled={!depositAmount || parseFloat(depositAmount) <= 0}
                  className="flex-1 rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
                >
                  Confirm Deposit
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="text-center text-xs text-gray-500">Connect wallet to deposit</p>
      )}

      <p className="mt-3 text-center text-xs text-gray-600">
        Vault: {vault.address.slice(0, 8)}...{vault.address.slice(-4)}
      </p>
    </div>
  );
}

export default function YieldPage() {
  const { publicKey } = useWallet();
  const [vaults, setVaults] = useState<KaminoVault[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUSDCVaults().then((v) => {
      setVaults(v);
      setLoading(false);
    });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="mb-2 text-2xl font-bold sm:text-3xl">Yield Vaults</h1>
        <p className="text-gray-400">
          Earn yield on idle USDC through Kamino Finance while waiting for prediction markets to
          settle.
        </p>
      </div>

      {/* How it works */}
      <div className="mb-8 rounded-xl border border-purple-500/20 bg-purple-500/5 p-6">
        <h2 className="mb-3 text-sm font-semibold text-purple-300">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-sm font-bold text-purple-300">
              1
            </div>
            <p className="text-sm text-gray-300">
              Deposit USDC that you&apos;re not actively trading
            </p>
          </div>
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-sm font-bold text-purple-300">
              2
            </div>
            <p className="text-sm text-gray-300">
              Kamino puts it to work in DeFi strategies
            </p>
          </div>
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/20 text-sm font-bold text-purple-300">
              3
            </div>
            <p className="text-sm text-gray-300">
              Withdraw anytime to fund your next trade
            </p>
          </div>
        </div>
      </div>

      {!publicKey && (
        <div className="mb-8 flex items-center justify-center gap-4 rounded-xl border border-gray-800 bg-gray-900/50 p-6">
          <p className="text-gray-400">Connect your wallet to deposit and earn yield</p>
          <WalletMultiButton
            style={{
              backgroundColor: "rgb(147 51 234)",
              borderRadius: "0.5rem",
              fontSize: "0.875rem",
            }}
          />
        </div>
      )}

      {/* Vault grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {vaults.map((vault) => (
            <VaultCard key={vault.address} vault={vault} connected={!!publicKey} />
          ))}
        </div>
      )}
    </div>
  );
}
