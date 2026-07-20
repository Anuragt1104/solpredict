# SolPredict - Prediction Market Trading Terminal

Trade Kalshi prediction markets on Solana with MEV-protected execution powered by DFlow.

**Built for the Eitherway Frontier Hackathon on Superteam Earn.**

## Partner Integrations

| Partner | Role | Integration |
|---------|------|-------------|
| **DFlow** | Trading Engine | Metadata API, Trade API, WebSocket, Proof KYC |
| **Solflare** | Wallet | Authentication, transaction signing |
| **Quicknode** | RPC | On-chain reads, tx confirmation, token balances |
| **Kamino** | Yield | USDC lending vaults for idle capital |

## Features

- **Market Explorer** -- Browse/filter Kalshi prediction markets by category, search, sort
- **MEV-Protected Trading** -- Buy Yes/No outcome tokens via DFlow routing
- **Real-time Prices** -- Live streaming via DFlow WebSocket
- **Portfolio Dashboard** -- Track positions with live P&L, settle/redeem
- **Yield Vaults** -- Earn on idle USDC through Kamino Finance

## Setup

```bash
npm install
cp .env.example .env.local
# Fill in DFLOW_API_KEY and NEXT_PUBLIC_QUICKNODE_RPC_URL
npm run dev
```

## Architecture

```
src/
├── app/                    # Pages + API routes
│   ├── markets/            # Market explorer + detail + trade
│   ├── portfolio/          # Position tracking
│   ├── yield/              # Kamino yield vaults
│   └── api/                # Server-side DFlow proxy
├── lib/dflow/              # DFlow API clients (metadata, trading, websocket)
├── lib/kamino/             # Kamino vault integration
├── lib/solana/             # Quicknode RPC connection
├── hooks/                  # React hooks for data fetching
└── components/             # UI components
```

## Tech Stack

Next.js 16, TypeScript, Tailwind CSS, Solana Web3.js, Wallet Adapter, DFlow APIs, Kamino API

## Deploy

```bash
npm run build && npm start
```
