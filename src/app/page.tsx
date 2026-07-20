import Link from "next/link";

const features = [
  {
    icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    title: "MEV-Protected Trades",
    desc: "Every trade routed through DFlow's intelligent execution engine for optimal pricing and MEV protection.",
  },
  {
    icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6",
    title: "Live Market Data",
    desc: "Real-time prices streamed via WebSocket. Track prediction markets as they move with sub-second updates.",
  },
  {
    icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    title: "Portfolio Tracking",
    desc: "Monitor your prediction market positions with live P&L, track settlements, and redeem winnings.",
  },
  {
    icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    title: "Earn While You Wait",
    desc: "Deposit idle USDC into Kamino vaults to earn yield while waiting for markets to settle.",
  },
];

const partners = [
  { name: "DFlow", role: "Trading Engine", color: "from-purple-500 to-indigo-500" },
  { name: "Solflare", role: "Wallet", color: "from-orange-500 to-yellow-500" },
  { name: "Quicknode", role: "RPC Infrastructure", color: "from-blue-500 to-cyan-500" },
  { name: "Kamino", role: "Yield Layer", color: "from-green-500 to-emerald-500" },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        {/* Background gradient */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-purple-600/10 blur-[120px]" />
        </div>

        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-purple-500/10 px-4 py-1.5 text-sm text-purple-300 ring-1 ring-purple-500/30">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Live on Solana Mainnet
          </div>

          <h1 className="mb-6 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Trade Prediction Markets
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              on Solana
            </span>
          </h1>

          <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-gray-400">
            Discover and trade Kalshi prediction markets with MEV-protected execution powered by
            DFlow. Real markets, real-time data, real edge.
          </p>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/markets"
              className="inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-8 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:shadow-purple-500/40 hover:brightness-110"
            >
              Launch App
            </Link>
            <Link
              href="/markets"
              className="inline-flex h-12 items-center rounded-xl border border-gray-700 px-8 text-sm font-medium text-gray-300 transition-colors hover:border-gray-600 hover:text-white"
            >
              Explore Markets
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="mb-12 text-center text-2xl font-bold sm:text-3xl">
          Everything you need to trade prediction markets
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-gray-800 bg-gray-900/50 p-6 transition-colors hover:border-purple-500/30"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10">
                <svg
                  className="h-5 w-5 text-purple-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
                </svg>
              </div>
              <h3 className="mb-2 font-semibold text-white">{f.title}</h3>
              <p className="text-sm leading-relaxed text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Partners */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="mb-4 text-center text-2xl font-bold sm:text-3xl">Powered by the best</h2>
        <p className="mb-12 text-center text-gray-400">
          Deep integrations with Solana&apos;s leading infrastructure
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {partners.map((p) => (
            <div
              key={p.name}
              className="flex flex-col items-center rounded-xl border border-gray-800 bg-gray-900/50 p-6 text-center"
            >
              <div
                className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${p.color}`}
              >
                <span className="text-lg font-bold text-white">{p.name[0]}</span>
              </div>
              <h3 className="font-semibold text-white">{p.name}</h3>
              <p className="text-sm text-gray-500">{p.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h2 className="mb-4 text-3xl font-bold">Ready to trade smarter?</h2>
        <p className="mb-8 text-gray-400">
          Connect your Solflare wallet and start trading prediction markets in seconds.
        </p>
        <Link
          href="/markets"
          className="inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-8 text-sm font-semibold text-white shadow-lg shadow-purple-500/25 transition-all hover:shadow-purple-500/40"
        >
          Get Started
        </Link>
      </section>
    </div>
  );
}
