# GMGN and token trackers

> MOPSY V2 is live on X Layer mainnet (chain 196). FairLaunchFactory: [`0xCb578a03efE1375479D75373a4fd9637dBaBb50B`](https://www.oklink.com/xlayer/address/0xCb578a03efE1375479D75373a4fd9637dBaBb50B).
> Every address is in [`deployment.json`](../deployment.json).

How a token tracker such as GMGN can index MOPSY launches: identify them, follow bonding progress and graduation,
show trades and charts on the curve and in the pool, and display fees correctly.

## What MOPSY is

MOPSY (https://mopsy.family) is a token launchpad on X Layer (chain id 196). Every launch is a
fixed-supply ERC-20 (no mint, no transfer tax) quoted in WOKB, in one of two modes:

- **Direct** (`launch`): the whole supply goes straight into a Uniswap v4 pool with the MOPSY hook (liquidity locked forever).
- **Bonding** (`launchBonding`, "Dual Launch"): the token trades on the MOPSY bonding curve first and graduates into the same kind of
  Uniswap v4 hook pool automatically when the curve sells out.

A tracker that separates launchpads by venue can list curve launches and pool launches apart, in the same way as
other launchpads with a curve and a v4 pool (for example `mopsy` and `mopsy_v4`). Everything below is public and
verifiable on chain.

## Contracts (X Layer 196)

| Contract | Address | Deploy block |
|---|---|---|
| FairLaunchFactory (launch registry) | [`0xCb578a03efE1375479D75373a4fd9637dBaBb50B`](https://www.oklink.com/xlayer/address/0xCb578a03efE1375479D75373a4fd9637dBaBb50B) | 79938944 |
| BondingCurve (curve trading) | [`0x761e4AE29C894BEfa367026C733e9e91B3EEcdcB`](https://www.oklink.com/xlayer/address/0x761e4AE29C894BEfa367026C733e9e91B3EEcdcB) | 79938944 |
| FairLaunchHook (Uniswap v4 hook, fees) | [`0x3241C0f699de31C4d1537bc9D1d2B57e1b5de0Cc`](https://www.oklink.com/xlayer/address/0x3241C0f699de31C4d1537bc9D1d2B57e1b5de0Cc) | 79938941 |
| ProtocolLPLocker (holds every LP position) | [`0xFA58b110363fAE2fc6632c97C2d5878d97BC8d62`](https://www.oklink.com/xlayer/address/0xFA58b110363fAE2fc6632c97C2d5878d97BC8d62) | 79938944 |
| SocialFeeVault (fees owed to GitHub accounts) | [`0x3A6d7F123B7170Aaf8F716d71D733c821fbA9Ef7`](https://www.oklink.com/xlayer/address/0x3A6d7F123B7170Aaf8F716d71D733c821fbA9Ef7) | 79938936 |
| VestingVault (creator token locks) | [`0x47Be29D80b28D451cb6ACe3828DF4dB94e9245F6`](https://www.oklink.com/xlayer/address/0x47Be29D80b28D451cb6ACe3828DF4dB94e9245F6) | 79938944 |
| Quote asset WOKB | [`0xe538905cf8410324e03A5A23C1c177a474D59b2b`](https://www.oklink.com/xlayer/address/0xe538905cf8410324e03A5A23C1c177a474D59b2b) | |
| Uniswap v4 PoolManager / PositionManager | `0x360E68faCcca8cA495c1B759Fd9EEe466db9FB32` / `0xcF1EAFC6928dC385A342E7C6491d371d2871458b` | |

Launch tokens are all deployed by the factory from one source (`LaunchToken`). ABIs are in [`abis/`](../abis).
[`deployment.json`](../deployment.json) lists the addresses and the start block, and [`events.json`](../events.json)
every event topic, in machine-readable form.

## Identifying a MOPSY token

A token is a MOPSY launch if and only if `FairLaunchFactory.launchIdOf(token) != 0` (it returns id + 1), or equivalently
it appears in a `Launched` event from the factory. `getLaunch(id)` returns the full record (creator, pool id, fee tiers,
recipients, `bonding` flag, launch time). In `Launched`, `pureFair` is `true` for a Direct launch and `false` for a bonding launch.

## Events

| Event (emitter) | topic0 | Meaning |
|---|---|---|
| `Launched(uint256 indexed id, address indexed token, address indexed creator, address quote, bytes32 poolId, uint256 positionId, uint256 totalSupply, uint256 liquidityTokens, int24 startTick, bool pureFair)` (factory) | `0x993dfa6bd8fd740bc503cca5803f79921c73612b55234898e77598617cdd8bc0` | New launch (both modes). For a bonding launch `positionId` is 0 until graduation. |
| `InitialBuy(uint256 indexed launchId, address indexed creator, uint256 quoteIn, uint256 tokensOut, uint256 locked, uint256 scheduleId, uint64 lockUntil)` (factory) | `0xb0545d543bd79fd58f77d6cc3a78e8ffb88163373adf5955f3c478bf068dba37` | Creator's optional buy in the launch tx; `locked` tokens vest in a lock. Useful for "dev buy" display. |
| `Opened(address indexed token, uint256 indexed launchId, uint256 supply, uint256 startMcap, (uint256 q0, uint256 t0, uint256 tGrad) curve)` (curve) | `0xe10cb8e1e97ea0c1e6894bbfdb8043f10ad88ddfd0ab6799e1c8da2a8d9c667c` | A bonding launch's curve opens. |
| `Trade(address indexed token, address indexed trader, bool isBuy, uint256 quote, uint256 tokens, uint256 fee, uint256 q, uint256 t)` (curve) | `0x2c76e7a47fd53e2854856ac3f0a5f3ee40d15cfaa82266357ea9779c486ab9c3` | Every curve buy and sell. `quote` is the WOKB that moved the curve, `fee` is charged on top (buy) or deducted (sell), `q`/`t` are the virtual reserves after the trade. |
| `GraduationPending(address indexed token, bytes reason)` (curve) | `0xc2d491e543c4c0c651c4fc86e4fc3f6356409035dc3e6d8849d22b55f67eefcd` | Curve sold out but the pool step failed; anyone finishes it with `graduate(token)`. Trading is paused meanwhile. |
| `Graduated(address indexed token, uint256 indexed launchId, uint256 tokens, uint256 quote)` (curve) | `0xcb64f2436060c9575db20c5dcf9cdc11657017ee5b0301949f531b3dd7da6b19` | Curve finished; liquidity moved to the v4 pool. |
| `BondingGraduated(uint256 indexed id, uint256 positionId, uint128 liquidity, uint256 tokens, uint256 quote)` (factory) | `0xbe88c251a93d215dadbfe3dec67d68cae453c6b9244e41a2b3125ca72de8ec1e` | Same moment, from the factory, with the locked LP position. |
| `PoolRegistered(bytes32 indexed id, address indexed launchToken, address quote, uint16 buyFeeBps, uint16 sellFeeBps, uint16 rewardBps, uint16 shareBps, address feeRecipient, address shareRecipient)` (hook) | `0xfadf264ce9dd882e008af45dba125bc7659bd49b88da6b0a80ffc2f40e8b1d7f` | A launch's v4 pool and its fee configuration. |
| `FeeTaken(bytes32 indexed id, bool isBuy, uint256 amount, uint256 protocolFee)` (hook) | `0x6db99c89e7a1431b600f2a091622e384cb8d1dd77acd42d234af103d6d1a24a0` | The trading fee of one swap or curve trade, in WOKB. |
| `FeesDistributed(bytes32 indexed id, uint256 toRecipient, uint256 toHolders, uint256 toShare)` (hook) | `0xf1784212d3b3139f8ab9a2337b0f155c0fdf0dee048156e8533c6a1d12bbd089` | Accrued creator-side fees paid out. |
| `ScheduleCreated(uint256 indexed id, address indexed token, address indexed beneficiary, uint256 total, uint64 cliff, uint64 end)` (vault) | `0x7d6009e51ba0add6576385d2e26087c56d365b0ca9b563e7a1111b6fd712dfde` | A creator's tokens locked at launch. Nothing unlocks before `end`; everything does at it. |
| `Released(uint256 indexed id, address indexed beneficiary, uint256 amount)` (vault) | `0x3bfce8de0db7450cc169b94323c210e69a36c6a4a58c9f5d96bec4973adce392` | Unlocked tokens sent to the beneficiary. |

Pool swaps after graduation (and on Direct launches) are ordinary Uniswap v4 `Swap` events on the PoolManager for the
pool id above.

## Lifecycle and bonding progress

`BondingCurve.saleOf(token)` returns `{ curve: {q0, t0, tGrad}, q, t, supply, launchId, poolId, buyFeeBps, sellFeeBps, state }`,
with `state` 1 = trading, 2 = pending graduation, 3 = graduated. Mapping to GMGN's fields:

| GMGN | MOPSY |
|---|---|
| `launchpad_status` 1 (live) | Bonding launch with `state == 1` (or 2, pending) |
| `launchpad_status` 2 (migrated) | `state == 3`, or any Direct launch (it is in its pool from the start) |
| `launchpad_progress` (0–1) | `(t0 − t) / (t0 − tGrad)`: the share of the curve's sellable tokens already sold. Also computable from the `t` in each `Trade` event. 1 at graduation. |
| Price on the curve | `q / t` WOKB per token (virtual reserves, 18 decimals both) |
| `migrated_pool` | the v4 pool id from `Launched` / `PoolRegistered` (hook pool, fee 1%, tick spacing 200) |
| `migration_market_cap` | the curve price at graduation × supply; graduation sells about 80.3% of supply on the curve |

MOPSY adds no pool liquidity before graduation: until then a bonding token trades only on the curve. Buy them with
`BondingCurve.buy(token, amountIn, minOut, deadline)` (native OKB as `msg.value`, or WOKB with `amountIn`), and sell
them with `sell(token, tokensIn, minOut, deadline, unwrap)`. View quotes come from `quoteBuy(token, amountIn)` and `quoteSell(token, tokensIn)`. The
buy that reaches graduation is partly refunded and graduates the token in the same transaction.

## Fees (please show them, and keep them intact)

A MOPSY token has **no transfer tax**. Traders pay two different fees, and neither shows up as a token tax, so a
tracker that reads only token taxes shows "Buy 0% / Sell 0%" and understates what traders pay.

| | Trading fee | LP fee |
|---|---|---|
| Rate | Set per launch, buy and sell separately: 1%, 2%, 3% or 5%, fixed at launch | Always 1% |
| Applies to | Pool swaps and curve trades | Pool swaps only (not curve trades) |
| Charged by | The hook (`beforeSwapReturnDelta` / `afterSwapReturnDelta`), in WOKB; the curve charges the same tier | Uniswap v4 itself, as the pool's LP fee (`fee_ratio` 0.01) |
| Goes to | 0.4% of the trade to the protocol; the rest to the destinations recorded at launch: holder rewards, the creator wallet and/or one recipient (a wallet or a GitHub account) | The locked LP position (protocol) |
| Where to read it | `PoolRegistered` (`buyFeeBps`, `sellFeeBps`, `rewardBps`, `shareBps`, recipients), `getLaunch(id)`, or `saleOf(token)` on the curve | The pool key (fee 10000) |

So a buy of a token with a 1% / 1% trading fee in its pool costs the 1% trading fee plus the 1% LP fee. A buy of a
1% / 2% token on its curve costs the 1% trading fee only, since the curve is not a pool.

Fee distribution needs nothing from the tracker: the hook and the curve apply it on every route, multi-hop included, and any
router may trade (the hook doesn't restrict the sender).

### Fill rules: v4 partial fills versus the graduation refund

These are two separate cases:

- **v4 pool swaps must fill exactly.** When the WOKB side is the amount you specify (an exact-in buy or an exact-out
  sell), the hook takes its fee from that amount up front, so the pool must then swap exactly the rest. If a
  `sqrtPriceLimitX96` stops the swap partway, the hook reverts the whole swap with `PartialFill()`. Use the price limit
  of the swap direction (`MIN_SQRT_PRICE + 1` / `MAX_SQRT_PRICE − 1`) and enforce slippage with the router's
  minimum-out / maximum-in instead. Exact-in sells and exact-out buys have no such restriction.
- **The curve's graduation buy is refunded, not reverted.** On the bonding curve, a buy larger than what is left before
  graduation is not rejected: it gets exactly the remaining tokens, pays the trading fee only on what it actually spent,
  and the unspent WOKB or OKB comes back in the same transaction (the `Trade` event shows the quote actually used).
  That buy then graduates the token in the same transaction. If graduation itself fails, the buy still stands, the
  token emits `GraduationPending`, and anyone can finish with `graduate(token)`. A buy sent with too little gas to
  graduate reverts (`GraduationGas`), so it never leaves the curve half-finished.

## Social fee recipients

A launch can send part of its trading fee to a GitHub account instead of a wallet. The fee builds up in the
`SocialFeeVault` until the account owner signs in on https://mopsy.family/claim and claims it to a wallet.
GitHub claims work from launch. **X claims are disabled**: the site offers no X recipients or X sign-in, so no
claim for an X account can be authorized. The contracts keep provider id 2 (X) for later, but the app never sets an
X account. Vault events: `Bound`, `Credited`, `Claimed`.

## Token metadata

The factory has no `tokenURI`. A token's description, website, X, Telegram, extra links and image (IPFS CID plus SHA-256)
are JSON appended to the calldata of the creator's launch transaction (`launch` or `launchBonding`), after the ABI-encoded arguments. They are fixed at launch and not editable. Layout: `utf8 JSON ‖ uint16
length (big-endian) ‖ "MOPSY" 0x01`. Treat the JSON as untrusted and validate it. The keys are short: `w` website, `x`, `t` Telegram, `l` extra links
as `[label, url]` pairs, `d` description, `i` image as `[cid, mime, sha256]`, `g` the valuation preset. At most
2,048 bytes. [`examples/metadata.ts`](../examples/metadata.ts) reads it.

## Branding

| | |
|---|---|
| Name | MOPSY (suggested platform ids `mopsy` for curve launches, `mopsy_v4` for v4 pools) |
| Website | https://mopsy.family |
| Token page | `https://mopsy.family/token/<address>` |
| X | https://x.com/mopsyfamily |
| Telegram | https://t.me/mopsyfamily |
| GitHub | https://github.com/mopsyfamily |

Logo: the MOPSY ripple mark, white on dark. Files in [`brand/`](../brand):

| File | Use |
|---|---|
| `mopsy-mark.svg` | Launchpad icon, square vector (mark on the dark ground) |
| `mopsy-mark-512.png`, `mopsy-mark-200.png` | Launchpad icon, raster |
| `mopsy-logo-white.svg` | The mark alone, white on transparent, for your own dark backgrounds |
| `mopsy-wordmark-1200x300.png`, `mopsy-banner-1500x500.png` | Mark with the MOPSY wordmark |

Colours: background `#050506`, mark white `#ffffff` with a light silver sheen (`#e2e5ea`), wordmark `#efe9e1`.

The contracts and the app are public in [mopsy-xlayer](https://github.com/mopsyfamily/mopsy-xlayer).
Everything needed for indexing is on chain and in this repository.
