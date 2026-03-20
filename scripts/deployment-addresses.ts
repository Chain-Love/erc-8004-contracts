import hre from "hardhat";
import { Hex, encodeAbiParameters, encodeFunctionData, getCreate2Address, keccak256 } from "viem";
import {
  SAFE_SINGLETON_FACTORY,
  getDeploymentConfig,
} from "./addresses";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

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
  const config = getDeploymentConfig(chainId);
  const minimalUUPSArtifact = await hre.artifacts.readArtifact(config.minimalUUPSContract);

  const minimalUUPSAddress = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: config.minimalUUPSSalt,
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
    salt: config.proxySalts.identityRegistry,
    bytecodeHash: keccak256(identityProxyBytecode),
  });

  const dependentInitData = encodeFunctionData({
    abi: minimalUUPSArtifact.abi,
    functionName: "initialize",
    args: [identityRegistry],
  });

  const reputationProxyBytecode = await getProxyBytecode(minimalUUPSAddress, dependentInitData);
  const reputationRegistry = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: config.proxySalts.reputationRegistry,
    bytecodeHash: keccak256(reputationProxyBytecode),
  });

  const validationProxyBytecode = await getProxyBytecode(minimalUUPSAddress, dependentInitData);
  const validationRegistry = getCreate2Address({
    from: SAFE_SINGLETON_FACTORY,
    salt: config.proxySalts.validationRegistry,
    bytecodeHash: keccak256(validationProxyBytecode),
  });

  return {
    identityRegistry,
    reputationRegistry,
    validationRegistry,
  } as const;
}
