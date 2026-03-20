import "@nomicfoundation/hardhat-ethers";

import type { HardhatUserConfig } from "hardhat/config";

import hardhatToolboxViemPlugin from "@nomicfoundation/hardhat-toolbox-viem";
import dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  plugins: [hardhatToolboxViemPlugin],
  verify: {
    etherscan: {
      apiKey: process.env.ETHERSCAN_API_KEY || "",
    },
  },
  chainDescriptors: {
    314: {
      name: "Filecoin Mainnet",
      blockExplorers: {
        etherscan: {
          url: "https://filecoin.blockscout.com",
          apiUrl: "https://filecoin.blockscout.com/api",
        },
      },
    },
    314159: {
      name: "Filecoin Testnet",
      blockExplorers: {
        etherscan: {
          url: "https://filecoin-testnet.blockscout.com",
          apiUrl: "https://filecoin-testnet.blockscout.com/api",
        },
      },
    },
  },
  solidity: {
    profiles: {
      default: {
        version: "0.8.24",
        settings: {
          evmVersion: "shanghai",
          optimizer: {
            enabled: true,
            runs: 200,
          },
          viaIR: true,
        },
      },
      production: {
        version: "0.8.24",
        settings: {
          evmVersion: "shanghai",
          optimizer: {
            enabled: true,
            runs: 200,
          },
          viaIR: true,
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    localhost: {
      type: "http",
      chainType: "l1",
      url: process.env.LOCALHOST_RPC_URL || "http://127.0.0.1:8545",
      accounts: process.env.LOCALHOST_PRIVATE_KEY ? [process.env.LOCALHOST_PRIVATE_KEY] : [],
    },
    filecoinMainnet: {
      type: "http",
      chainType: "l1",
      chainId: 314,
      url: process.env.FILECOIN_MAINNET_RPC_URL || "https://filecoin.chain.love/rpc/v1",
      accounts: process.env.FILECOIN_MAINNET_PRIVATE_KEY ? [process.env.FILECOIN_MAINNET_PRIVATE_KEY] : [],
    },
    filecoinTestnet: {
      type: "http",
      chainType: "l1",
      chainId: 314159,
      url: process.env.FILECOIN_TESTNET_RPC_URL || "https://calibration.filecoin.chain.love/rpc/v1",
      accounts: process.env.FILECOIN_TESTNET_PRIVATE_KEY ? [process.env.FILECOIN_TESTNET_PRIVATE_KEY] : [],
    },
  },
};

export default config;
