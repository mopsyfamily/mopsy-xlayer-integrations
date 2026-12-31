<p align="center">
  <a href="https://mopsy.family"><img src="assets/banner.png" width="100%" alt="MOPSY Integrations: addresses, ABIs and event topics for building on MOPSY, X Layer"></a>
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
  <a href="https://www.oklink.com/xlayer/address/0xCb578a03efE1375479D75373a4fd9637dBaBb50B"><img alt="X Layer: mainnet 196" src="https://img.shields.io/badge/X%20Layer-mainnet%20196-3b3f46?style=flat-square&labelColor=111113"></a>
</p>

Everything a third party needs to integrate the MOPSY V2 launchpad on X Layer (chain 196): the ABIs,
the contract addresses, every event topic, guides for trackers, aggregators, bots and apps, and runnable examples.

**MOPSY V2 is live on X Layer mainnet since 2026-12-31.** CI checks the manifest against the chain on every push: every
address, its deploy block and code hash, the factory's wiring, the roles, and that every view function in the ABIs answers.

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
| FairLaunchFactory | [`0xCb578a03efE1375479D75373a4fd9637dBaBb50B`](https://www.oklink.com/xlayer/address/0xCb578a03efE1375479D75373a4fd9637dBaBb50B) | Launch registry; both launch modes |
| BondingCurve | [`0x761e4AE29C894BEfa367026C733e9e91B3EEcdcB`](https://www.oklink.com/xlayer/address/0x761e4AE29C894BEfa367026C733e9e91B3EEcdcB) | Curve trading until graduation |
| FairLaunchHook | [`0x3241C0f699de31C4d1537bc9D1d2B57e1b5de0Cc`](https://www.oklink.com/xlayer/address/0x3241C0f699de31C4d1537bc9D1d2B57e1b5de0Cc) | Uniswap v4 hook: trading fees |
| ProtocolLPLocker | [`0xFA58b110363fAE2fc6632c97C2d5878d97BC8d62`](https://www.oklink.com/xlayer/address/0xFA58b110363fAE2fc6632c97C2d5878d97BC8d62) | Holds every LP position, forever |
| VestingVault | [`0x47Be29D80b28D451cb6ACe3828DF4dB94e9245F6`](https://www.oklink.com/xlayer/address/0x47Be29D80b28D451cb6ACe3828DF4dB94e9245F6) | Creator token locks |
| SocialFeeVault | [`0x3A6d7F123B7170Aaf8F716d71D733c821fbA9Ef7`](https://www.oklink.com/xlayer/address/0x3A6d7F123B7170Aaf8F716d71D733c821fbA9Ef7) | Fees owed to GitHub accounts |
| ProtocolFeeVault | [`0x814E8170dADE0C76a9D47a31EFFe47687Dc5cE6a`](https://www.oklink.com/xlayer/address/0x814E8170dADE0C76a9D47a31EFFe47687Dc5cE6a) | Forwards the protocol's fee share |
| LaunchToken | one per launch | Fixed-supply ERC-20 with holder rewards; addresses come from `Launched` events |
| TokenLocker | [`0x0553779B1A993e20b81d8B1a3360d84D305Ce41F`](https://www.oklink.com/xlayer/address/0x0553779B1A993e20b81d8B1a3360d84D305Ce41F) | Standalone locks and vesting for any ERC-20 |
| TokenLock | one per lock | EIP-1167 clone of `TokenLocker.implementation()` holding one lock; addresses come from `LockCreated` events |

Launches are quoted in WOKB [`0xe538905cf8410324e03A5A23C1c177a474D59b2b`](https://www.oklink.com/xlayer/address/0xe538905cf8410324e03A5A23C1c177a474D59b2b).
Start indexing at block 79938932, `startBlock` in [`deployment.json`](deployment.json).

There is no official MOPSY token on X Layer yet. Its address will be published in these repositories and on mopsy.family first; treat any other token using the name as unofficial.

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
node examples/quote.ts <token address>      # a buy quote on the curve or in the pool
node examples/metadata.ts <token address>   # links and image from the launch transaction
node examples/watch-trades.ts --follow       # every curve trade and pool swap
```

They use viem and the files in this repository only. Node 22.18 or newer runs them directly. For a typed library,
use [mopsy-xlayer-sdk](https://github.com/mopsyfamily/mopsy-xlayer-sdk).

`MOPSY_DEPLOYMENT=<manifest file>` points them at a fork.

## Tests

```sh
npm test            # offline: events.json matches the ABIs, addresses are checksummed, guides use known addresses and topics
npm run test:live   # read-only against mainnet: code, deploy blocks, code hashes, factory wiring, every view function
```

## MOPSY repositories

| Repository | |
|---|---|
| [mopsy-xlayer](https://github.com/mopsyfamily/mopsy-xlayer) | Contracts, the mopsy.family app, keeper |
| [mopsy-xlayer-sdk](https://github.com/mopsyfamily/mopsy-xlayer-sdk) | TypeScript SDK |
| [mopsy-xlayer-indexer](https://github.com/mopsyfamily/mopsy-xlayer-indexer) | Event indexer with SQLite and a small HTTP API |
| **mopsy-xlayer-integrations** | This repository |
| [mopsy-xlayer-docs](https://github.com/mopsyfamily/mopsy-xlayer-docs) | Documentation for creators, traders and developers |

## License

No license has been chosen yet, so all rights are reserved for now. The contract
sources carry their own license headers.
