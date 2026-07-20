import { Connection, clusterApiUrl } from "@solana/web3.js";

const RPC_URL = process.env.NEXT_PUBLIC_QUICKNODE_RPC_URL || clusterApiUrl("mainnet-beta");

let connection: Connection | null = null;

export function getConnection(): Connection {
  if (!connection) {
    connection = new Connection(RPC_URL, "confirmed");
  }
  return connection;
}

export const SOLANA_NETWORK = (process.env.NEXT_PUBLIC_SOLANA_NETWORK || "mainnet-beta") as "mainnet-beta" | "devnet";
