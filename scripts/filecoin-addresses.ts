import hre from "hardhat";
import { Hex, encodeAbiParameters, encodeFunctionData, getCreate2Address, keccak256 } from "viem";
import {
  SAFE_SINGLETON_FACTORY,
  FILECOIN_VANITY_SALTS,
  TESTNET_ADDRESSES,
  MAINNET_ADDRESSES,
  getMinimalUUPSContract,
  getMinimalUUPSSalt,
  isMainnet,
} from "./addresses";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

function isFilecoinChain(chainId: number): boolean {
  return chainId === 314 || chainId === 314159;
}

async function getProxyBytecode(
  implementationAddress: string,
  initCalldata: Hex,
): Promise<Hex> {
  const proxyArtifact = await hre.artifacts.readArtifact("ERC1967Proxy");

  const constructorArgs = encodeAbiParameters(
    [
      { name: "implementation", type: "address" },
      { name: "data", type: "bytes" },
    ],
    [implementationAddress as `0x${string}`, initCalldata],
  );

  return (proxyArtifact.bytecode + constructorArgs.slice(2)) as Hex;
}

export async function getExpectedAddresses(chainId: number) {
  if (!isFilecoinChain(chainId)) {
    return isMainnet(chainId) ? MAINNET_ADDRESSES : TESTNET_ADDRESSES;
  }

  const minimalUUPSContract = getMinimalUUPSContract(chainId);
  const minimalUUPSSalt = getMinimalUUPSSalt(chainId);
  const minimalUUPSArtifact = await hre.artifacts.readArtifact(minimalUUPSContract);

  const minimalUUPSAddress = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: minimalUUPSSalt,
    bytecodeHash: keccak256(minimalUUPSArtifact.bytecode as Hex),
  });

  const identityInitData = encodeFunctionData({
    abi: minimalUUPSArtifact.abi,
    functionName: "initialize",
    args: [ZERO_ADDRESS],
  });
  const identityProxyBytecode = await getProxyBytecode(minimalUUPSAddress, identityInitData);
  const identityRegistry = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: FILECOIN_VANITY_SALTS.identityRegistry,
    bytecodeHash: keccak256(identityProxyBytecode),
  });

  const reputationInitData = encodeFunctionData({
    abi: minimalUUPSArtifact.abi,
    functionName: "initialize",
    args: [identityRegistry],
  });
  const reputationProxyBytecode = await getProxyBytecode(minimalUUPSAddress, reputationInitData);
  const reputationRegistry = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: FILECOIN_VANITY_SALTS.reputationRegistry,
    bytecodeHash: keccak256(reputationProxyBytecode),
  });

  const validationInitData = encodeFunctionData({
    abi: minimalUUPSArtifact.abi,
    functionName: "initialize",
    args: [identityRegistry],
  });
  const validationProxyBytecode = await getProxyBytecode(minimalUUPSAddress, validationInitData);
  const validationRegistry = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: FILECOIN_VANITY_SALTS.validationRegistry,
    bytecodeHash: keccak256(validationProxyBytecode),
  });

  return {
    identityRegistry,
    reputationRegistry,
    validationRegistry,
  } as const;
}
