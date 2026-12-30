<p align="center">
  <a href="https://mopsy.family"><img src="assets/banner.png" width="100%" alt="MOPSY Integrations: ABIs, addresses, events and guides for MOPSY V2 on X Layer"></a>
</p>

<p align="center">
  <a href="https://mopsy.family"><b>mopsy.family</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/mopsyfamily/mopsy-xlayer-docs">Docs</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/mopsyfamily/mopsy-xlayer-sdk">SDK</a>
  &nbsp;·&nbsp;
  <a href="https://x.com/mopsyfamily">X</a>
  &nbsp;·&nbsp;
  <a href="https://t.me/mopsyfamily">Telegram</a>
</p>

<p align="center">
  <a href="https://github.com/mopsyfamily/mopsy-xlayer-integrations/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/mopsyfamily/mopsy-xlayer-integrations/ci.yml?branch=main&style=flat-square&label=CI&labelColor=111113&color=3b3f46"></a>
  <img alt="X Layer chain 196" src="https://img.shields.io/badge/X%20Layer-chain%20196-3b3f46?style=flat-square&labelColor=111113">
</p>

Everything a third party needs to integrate the MOPSY V2 launchpad on X Layer (chain 196): the ABIs,
the contract addresses, every event topic, guides for trackers, aggregators, bots and apps, and runnable examples.

**MOPSY is not deployed on X Layer mainnet yet.** Every MOPSY address here is `null` until it is. The ABIs, events and
constants are those of the contracts that will be deployed, and the Uniswap v4, WOKB and Permit2 addresses are live.

CI checks the manifest against mainnet on every push: today, that the external contracts are there and wired to one
PoolManager; after deployment also every MOPSY address, its deploy block and code hash, and the factory's wiring.

## Contents

| | |
|---|---|
| [`deployment.json`](deployment.json) | Chain, contract addresses and deploy blocks, Uniswap v4 and Permit2 addresses, pool constants, fee tiers, roles |
| [`abis/`](abis) | ABIs of the V2 and V3 contracts, built from mopsy-xlayer |
| [`events.json`](events.json) | All 65 events, V3 included: emitter, signature, topic0 and fields. Generated from `abis/` by `npm run events` |
| [`guides/`](guides) | How to integrate, by audience |
| [`examples/`](examples) | Runnable TypeScript that reads mainnet and sends nothing |
| [`brand/`](brand) | The MOPSY mark and wordmark, SVG and PNG, for listing MOPSY in your product |

## Contracts

| Contract | Address | |
|---|---|---|
| FairLaunchFactory | not deployed yet | Launch registry; both launch modes |
| BondingCurve | not deployed yet | Curve trading until graduation |
| FairLaunchHook | not deployed yet | Uniswap v4 hook: trading fees |
| ProtocolLPLocker | not deployed yet | Holds every LP position, forever |
| VestingVault | not deployed yet | Creator token locks |
| SocialFeeVault | not deployed yet | Fees owed to GitHub accounts |
| ProtocolFeeVault | not deployed yet | Forwards the protocol's fee share |
| LaunchToken | one per launch | Fixed-supply ERC-20 with holder rewards; addresses come from `Launched` events |
| TokenLocker | not deployed yet | Standalone locks and vesting for any ERC-20 |
| TokenLock | one per lock | EIP-1167 clone of `TokenLocker.implementation()` holding one lock; addresses come from `LockCreated` events |

Launches are quoted in WOKB `0xe538905cf8410324e03A5A23C1c177a474D59b2b`. Start indexing at
`startBlock` in [`deployment.json`](deployment.json).

**V3 (TOKEN/MOPSY pairs) is not deployed yet.** Its ABIs, event topics and constants are in `abis/`, `events.json`
and the `v3` section of `deployment.json`, with every address `null`. See [MOPSY pairs](guides/mopsy-pairs.md).

## Guides

| Guide | For |
|---|---|
| [GMGN and token trackers](guides/gmgn.md) | Identifying launches, bonding progress, graduation, fee display, metadata, branding |
| [Aggregators and routers](guides/aggregators.md) | The two venues, the v4 pool key, the hook's fee, fill rules, liquidity |
| [Trading bots](guides/trading-bots.md) | New-launch detection, curve and pool trading, graduation edge cases |
| [Wallets and apps](guides/apps.md) | Token pages, token locks, holder rewards, social fee claims |
| [MOPSY pairs (V3, not deployed yet)](guides/mopsy-pairs.md) | TOKEN/MOPSY launches: detection, MOPSY amounts, curve and pool trading, routes from OKB and their fees, risks |

## Examples

```sh
npm ci
node examples/identify.ts <token address>   # launch mode, fee split, bonding progress
node examples/quote.ts <token address>   # a buy quote on the curve or in the pool
node examples/metadata.ts <token address>   # links and image from the launch transaction
node examples/watch-trades.ts --follow                                  # every curve trade and pool swap
```

They use viem and the files in this repository only. Node 22.18 or newer runs them directly. For a typed library,
use [mopsy-sdk](https://github.com/mopsyfamily/mopsy-xlayer-sdk).

Until MOPSY is deployed they stop with a message saying so; `MOPSY_DEPLOYMENT=<manifest file>` points them at a fork.

## Tests

```sh
npm test            # offline: events.json matches the ABIs, addresses are checksummed, guides use known addresses and topics
npm run test:live   # read-only against mainnet: code, deploy blocks, code hashes, factory wiring, every view function
```

## MOPSY repositories

| Repository | |
|---|---|
| [mopsy-xlayer](https://github.com/mopsyfamily/mopsy-xlayer) | Contracts, the mopsy.family app, keeper |
| [mopsy-sdk](https://github.com/mopsyfamily/mopsy-xlayer-sdk) | TypeScript SDK |
| [mopsy-indexer](https://github.com/mopsyfamily/mopsy-xlayer-indexer) | Event indexer with SQLite and a small HTTP API |
| **mopsy-integrations** | This repository |
| [mopsy-docs](https://github.com/mopsyfamily/mopsy-xlayer-docs) | Documentation for creators, traders and developers |

## License

No license has been chosen yet, so all rights are reserved for now. The contract
sources carry their own license headers.
