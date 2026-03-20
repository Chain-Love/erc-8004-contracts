import { Hex } from "viem";

export type NetworkType = "mainnet" | "testnet";

export type DeploymentConfig = {
  chainId: number;
  networkType: NetworkType;
  owner: `0x${string}`;
  minimalUUPSContract: "MinimalUUPS" | "MinimalUUPSMainnet";
  minimalUUPSSalt: Hex;
  proxySalts: {
    identityRegistry: Hex;
    reputationRegistry: Hex;
    validationRegistry: Hex;
  };
};

/**
 * Supported deployment chainIds.
 * Keep this list intentionally small for this fork; add new networks by inserting
 * a new entry into DEPLOYMENT_CONFIGS below.
 */
export const MAINNET_CHAIN_IDS = [314] as const;
export const TESTNET_CHAIN_IDS = [31337, 314159] as const;

/**
 * SAFE Singleton CREATE2 Factory address (same on all chains)
 */
export const SAFE_SINGLETON_FACTORY = "0x914d7Fec6aaC8cd542e72Bca78B30650d45643d7" as const;

/**
 * Shared owner for this fork's deployments
 */
export const EXPECTED_OWNER = "0x4F19EfE9f5Ba60bf6810C22E8FDecc001767e4Fe" as const;

/**
 * Filecoin testnet / localhost salts for this fork
 */
export const TESTNET_VANITY_SALTS = {
  identityRegistry: "0x0000000000000000000000000000000000000000000000000000000000000315" as Hex,
  reputationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000316" as Hex,
  validationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000317" as Hex,
} as const;

/**
 * Filecoin mainnet salts for this fork
 */
export const MAINNET_VANITY_SALTS = {
  identityRegistry: "0x0000000000000000000000000000000000000000000000000000000000000415" as Hex,
  reputationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000416" as Hex,
  validationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000417" as Hex,
} as const;

/**
 * Implementation salts (same for both mainnet and testnet)
 */
export const IMPLEMENTATION_SALTS = {
  identityRegistry: "0x0000000000000000000000000000000000000000000000000000000000000005" as Hex,
  reputationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000006" as Hex,
  validationRegistry: "0x0000000000000000000000000000000000000000000000000000000000000007" as Hex,
} as const;

/**
 * MinimalUUPS salts
 */
export const TESTNET_MINIMAL_UUPS_SALT = "0x0000000000000000000000000000000000000000000000000000000000000314" as Hex;
export const MAINNET_MINIMAL_UUPS_SALT = "0x0000000000000000000000000000000000000000000000000000000000000414" as Hex;

export const DEPLOYMENT_CONFIGS: Record<number, DeploymentConfig> = {
  31337: {
    chainId: 31337,
    networkType: "testnet",
    owner: EXPECTED_OWNER,
    minimalUUPSContract: "MinimalUUPS",
    minimalUUPSSalt: TESTNET_MINIMAL_UUPS_SALT,
    proxySalts: TESTNET_VANITY_SALTS,
  },
  314159: {
    chainId: 314159,
    networkType: "testnet",
    owner: EXPECTED_OWNER,
    minimalUUPSContract: "MinimalUUPS",
    minimalUUPSSalt: TESTNET_MINIMAL_UUPS_SALT,
    proxySalts: TESTNET_VANITY_SALTS,
  },
  314: {
    chainId: 314,
    networkType: "mainnet",
    owner: EXPECTED_OWNER,
    minimalUUPSContract: "MinimalUUPSMainnet",
    minimalUUPSSalt: MAINNET_MINIMAL_UUPS_SALT,
    proxySalts: MAINNET_VANITY_SALTS,
  },
};

export function isMainnet(chainId: number): boolean {
  return chainId in DEPLOYMENT_CONFIGS && DEPLOYMENT_CONFIGS[chainId].networkType === "mainnet";
}

export function isTestnet(chainId: number): boolean {
  return chainId in DEPLOYMENT_CONFIGS && DEPLOYMENT_CONFIGS[chainId].networkType === "testnet";
}

export function validateChainId(chainId: number): void {
  if (!(chainId in DEPLOYMENT_CONFIGS)) {
    throw new Error(
      `Unsupported chainId: ${chainId}. ` +
      `Add a config entry to DEPLOYMENT_CONFIGS in scripts/addresses.ts`,
    );
  }
}

export function getDeploymentConfig(chainId: number): DeploymentConfig {
  validateChainId(chainId);
  return DEPLOYMENT_CONFIGS[chainId];
}

export function getNetworkType(chainId: number): NetworkType {
  return getDeploymentConfig(chainId).networkType;
}

export function getVanitySalts(chainId: number) {
  return getDeploymentConfig(chainId).proxySalts;
}

export function getMinimalUUPSContract(chainId: number): DeploymentConfig["minimalUUPSContract"] {
  return getDeploymentConfig(chainId).minimalUUPSContract;
}

export function getMinimalUUPSSalt(chainId: number): Hex {
  return getDeploymentConfig(chainId).minimalUUPSSalt;
}

export function getExpectedOwner(chainId: number): string {
  return getDeploymentConfig(chainId).owner;
}
