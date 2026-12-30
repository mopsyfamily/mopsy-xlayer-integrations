// Reads a launch's links and image from its launch transaction: JSON appended to the calldata, after the arguments.
// Layout: utf8 JSON ‖ uint16 length (big-endian) ‖ "MOPSY" 0x01. Treat it as untrusted input.
//   node examples/metadata.ts <token address>
import { hexToBytes, parseEventLogs, type Abi } from "viem";
import { client, deployment, factory, tokenArg, LOG_STEP } from "./mopsy.ts";

const token = tokenArg();
const id = ((await client.readContract({ ...factory, functionName: "launchIdOf", args: [token] })) as bigint) - 1n;
if (id < 0n) throw new Error(`${token} is not a MOPSY launch`);
const launch = (await client.readContract({ ...factory, functionName: "getLaunch", args: [id] })) as { launchedAt: bigint };

// Find the Launched event: search from the deployment block, in windows the RPC accepts.
const head = await client.getBlockNumber();
let txHash: `0x${string}` | undefined;
for (let from = BigInt(deployment.startBlock); from <= head && !txHash; from += LOG_STEP) {
  const logs = await client.getLogs({ address: factory.address, fromBlock: from, toBlock: from + LOG_STEP - 1n > head ? head : from + LOG_STEP - 1n });
  const hit = parseEventLogs({ abi: factory.abi as Abi, logs, eventName: "Launched" }).find((l) => (l.args as { id: bigint }).id === id);
  txHash = hit?.transactionHash;
}
if (!txHash) throw new Error("Launched event not found");

const input = hexToBytes((await client.getTransaction({ hash: txHash })).input);
const MARKER = [0x4d, 0x4f, 0x50, 0x53, 0x59, 0x01]; // "MOPSY" 0x01
const end = input.length - MARKER.length;
if (!MARKER.every((b, i) => input[end + i] === b)) console.log("This launch has no metadata.");
else {
  const length = (input[end - 2] << 8) | input[end - 1];
  const raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(input.slice(end - 2 - length, end - 2)));
  // Compact keys on chain. Anyone can append anything to their own launch: keep only well-formed https links.
  const url = (v: unknown) => (typeof v === "string" && /^https:\/\/[^\s]+$/.test(v) ? v : undefined);
  const metadata = {
    website: url(raw.w),
    x: url(raw.x),
    telegram: url(raw.t),
    extra: Array.isArray(raw.l) ? raw.l.filter((p: unknown) => Array.isArray(p) && typeof p[0] === "string" && url(p[1])) : [],
    description: typeof raw.d === "string" ? raw.d : undefined,
    image: Array.isArray(raw.i) ? { cid: raw.i[0], mime: raw.i[1], sha256: raw.i[2] } : undefined,
    valuation: Array.isArray(raw.g) ? { openUsd: raw.g[0], targetUsd: raw.g[1], okbUsdAtLaunch: raw.g[2] } : undefined,
  };
  console.log(`launched ${new Date(Number(launch.launchedAt) * 1000).toISOString()} in ${txHash}`);
  console.log(metadata);
  if (metadata.image) console.log(`image: ipfs://${metadata.image.cid} (check its SHA-256 against image.sha256)`);
}
