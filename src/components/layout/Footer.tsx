export default function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-gray-950 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-gradient-to-br from-purple-500 to-blue-500">
              <span className="text-xs font-bold text-white">SP</span>
            </div>
            <span className="text-sm font-semibold text-white">
              Sol<span className="text-purple-400">Predict</span>
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-gray-500">
            <span>Powered by DFlow</span>
            <span>Wallet by Solflare</span>
            <span>RPC by Quicknode</span>
            <span>Yield by Kamino</span>
          </div>
          <p className="text-xs text-gray-600">
            Built for the Eitherway Frontier Hackathon
          </p>
        </div>
      </div>
    </footer>
  );
}
