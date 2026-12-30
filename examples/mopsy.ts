// Shared setup for the examples: a viem client for X Layer, and this repository's ABIs and addresses. MOPSY_DEPLOYMENT may
// name another manifest in deployment.json's shape, for example a local fork's.
import { readFileSync } from "node:fs";
import { createPublicClient, http, type Abi, type Address } from "viem";

const json = (path: string) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
export const deployment = process.env.MOPSY_DEPLOYMENT ? JSON.parse(readFileSync(process.env.MOPSY_DEPLOYMENT, "utf8")) : json("deployment.json");
if (!deployment.contracts.FairLaunchFactory.address) throw new Error("MOPSY is not deployed on X Layer yet: deployment.json has no addresses");
const contract = (name: string) => ({ address: deployment.contracts[name].address as Address, abi: json(deployment.contracts[name].abi) as Abi });

export const factory = contract("FairLaunchFactory");
export const curve = contract("BondingCurve");
export const launchTokenAbi = json("abis/LaunchToken.json") as Abi;
export const WOKB = deployment.external.WOKB as Address;
export const client = createPublicClient({ transport: http(process.env.XLAYER_RPC_URL ?? deployment.chain.rpc, { retryCount: 5 }) });

/** Blocks per eth_getLogs request: the public RPC answers 100, dedicated ones usually 10,000. */
export const LOG_STEP = process.env.XLAYER_RPC_URL ? 10_000n : 100n;

export function tokenArg(): Address {
  const a = process.argv.find((x) => /^0x[0-9a-fA-F]{40}$/.test(x));
  if (!a) throw new Error("pass a token address");
  return a as Address;
}
