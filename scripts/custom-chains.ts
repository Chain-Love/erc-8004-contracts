import { defineChain } from "viem";

/**
 * External deployment targets for this fork.
 * Add new networks here when extending beyond Filecoin.
 */
export const customChains: Record<string, ReturnType<typeof defineChain>> = {
  filecoinMainnet: defineChain({
    id: 314,
    name: "Filecoin Mainnet",
    nativeCurrency: { name: "FIL", symbol: "FIL", decimals: 18 },
    rpcUrls: { default: { http: ["https://filecoin.chain.love/rpc/v1"] } },
  }),
  filecoinTestnet: defineChain({
    id: 314159,
    name: "Filecoin Testnet",
    nativeCurrency: { name: "tFIL", symbol: "tFIL", decimals: 18 },
    rpcUrls: { default: { http: ["https://calibration.filecoin.chain.love/rpc/v1"] } },
  }),
};
