# MOPSY pairs (V3)

**V3 is not deployed yet.** It has no addresses, and nothing below can be read or traded on chain until it is. The
ABIs and event topics are in this repository so integrators can prepare. When V3 goes live, its addresses will be
added to the `v3` section of [`deployment.json`](../deployment.json); until then every V3 address there is `null`
and its status is `not deployed`. V2 (WOKB pairs) is unchanged by V3.

V3 launches are quoted in MOPSY (18 decimals) instead of WOKB: each
launch is a TOKEN/MOPSY pair. Both launch modes exist, Direct and Bonding.

## What is new, what is shared

| | V3 |
|---|---|
| FairLaunchFactoryV3 | New. No owner. One quote, MOPSY. [`abis/FairLaunchFactoryV3.json`](../abis/FairLaunchFactoryV3.json) |
| BondingCurveV3 | New. Pays and is paid in MOPSY only, no native coin. [`abis/BondingCurveV3.json`](../abis/BondingCurveV3.json) |
| V3 hook | The V2 `FairLaunchHook` code, deployed again with MOPSY as its quote. It uses [`abis/FairLaunchHook.json`](../abis/FairLaunchHook.json); its `wokb()` getter returns MOPSY |
| SocialFeeVaultV3 | New. Pays MOPSY. [`abis/SocialFeeVaultV3.json`](../abis/SocialFeeVaultV3.json) |
| ProtocolLPLocker, VestingVault | New instances of the V2 code and ABIs |
| LaunchToken | V2 code; holder rewards are paid in MOPSY (`rewardToken` = MOPSY) |
| ProtocolFeeVault | Shared with V2 |
| TokenLocker | Shared with V2. Locks V3 tokens unchanged |

## Find V3 launches (once deployed)

V3 emits the same events as V2, with the same signatures, so **the topics are identical**. An indexer that follows
both versions must filter logs by the emitting address, never by topic alone.

| Event (emitter) | topic0 |
|---|---|
| `Launched(uint256 indexed id, address indexed token, address indexed creator, address quote, bytes32 poolId, uint256 positionId, uint256 totalSupply, uint256 liquidityTokens, int24 startTick, bool pureFair)` (V3 factory) | `0x993dfa6bd8fd740bc503cca5803f79921c73612b55234898e77598617cdd8bc0` |
| `InitialBuy(uint256 indexed launchId, address indexed creator, uint256 quoteIn, uint256 tokensOut, uint256 locked, uint256 scheduleId, uint64 lockUntil)` (V3 factory) | `0xb0545d543bd79fd58f77d6cc3a78e8ffb88163373adf5955f3c478bf068dba37` |
| `Trade(address indexed token, address indexed trader, bool isBuy, uint256 quote, uint256 tokens, uint256 fee, uint256 q, uint256 t)` (V3 curve) | `0x2c76e7a47fd53e2854856ac3f0a5f3ee40d15cfaa82266357ea9779c486ab9c3` |
| `Graduated(address indexed token, uint256 indexed launchId, uint256 tokens, uint256 quote)` (V3 curve) | `0xcb64f2436060c9575db20c5dcf9cdc11657017ee5b0301949f531b3dd7da6b19` |
| `PoolRegistered(bytes32 indexed id, address indexed launchToken, address quote, uint16 buyFeeBps, uint16 sellFeeBps, uint16 rewardBps, uint16 shareBps, address feeRecipient, address shareRecipient)` (V3 hook) | `0xfadf264ce9dd882e008af45dba125bc7659bd49b88da6b0a80ffc2f40e8b1d7f` |

Every V3 event is listed in [`events.json`](../events.json) under the contract names ending in `V3` (the hook as
`FairLaunchHookV3`). V2's `QuoteAssetSet` and `RefStartMcapSet` do not exist in V3. A launch is identified by its
factory and its id: V2 and V3 ids both start at 1. The `quote` field of `Launched` is MOPSY for every V3 launch.

## Amounts are in MOPSY

Prices, reserves, fees, curve `quote` amounts and holder rewards of a V3 launch are MOPSY, 18 decimals. An OKB or USD
price is TOKEN/MOPSY times MOPSY/OKB (from the MOPSY/WOKB pool), times OKB/USD. Show it as an estimate.

- **Bonding** opens at a fixed market cap of 10M MOPSY (`BONDING_START_MCAP`) and graduates at 50/3 of that, about
  166.7M MOPSY, after raising about 32.8M MOPSY, all of it locked in the launch's pool.
- **Direct** launches open at a market cap the creator signs. The app offers 10M, 30M and 100M MOPSY, or a custom
  value.
- **Creator buy** is `buyAmount` MOPSY in the launch parameters, pulled with `transferFrom`: the creator approves the
  V3 factory first. `launch` and `launchBonding` are not payable.
- **Social fee claims** pay MOPSY. All claims together pay at most 20% of what the vault owes per rolling 24 hours,
  or 5M MOPSY (`windowFloor`) if that is larger.

## Trade on the V3 curve

```
BondingCurveV3 (not deployed yet)
buy(address token, uint256 amountIn, uint256 minOut, uint256 deadline)    not payable
sell(address token, uint256 tokensIn, uint256 minOut, uint256 deadline)
quoteBuy(address token, uint256 quoteIn)   view
quoteSell(address token, uint256 tokensIn) view
```

- **Buy**: approve the curve for `amountIn` MOPSY, then call `buy`. Sending native OKB reverts.
- **Sell**: approve the curve for the token, then call `sell`. It pays MOPSY; there is no `unwrap` argument.
- `minOut`, `deadline` and graduation work as in V2: see [Trading bots](trading-bots.md).
- **The curve cannot be called from inside a Uniswap v4 unlock**, so a Universal Router route cannot end on the
  curve. An OKB holder buys MOPSY first (in the MOPSY/WOKB pool), then calls the curve in a second transaction.

## Trade in a V3 pool

Direct and graduated V3 launches trade in a Uniswap v4 pool: the token and MOPSY (sorted), fee `10000`, tick spacing
`200`, hooks = the V3 hook. Use Universal Router `0x1cd182C94fcF42277B80DBB9060F88024809E61E` with Permit2
`0x000000000022D473030F116dDEE9F6B43aC78BA3` and V4Quoter `0x8928074CA1b241D8Ec02815881c1Af11E8bC5219`, as for V2.
The fill rules are V2's: no partial price limit, minimum-out for slippage.

### From OKB: two hops, two sets of fees

OKB reaches a V3 pool only through the MOPSY/WOKB pool:

| Hop | Pool key |
|---|---|
| WOKB → MOPSY | MOPSY and WOKB `0xe538905cf8410324e03A5A23C1c177a474D59b2b` (sorted), fee `10000`, tick spacing `200`, hooks = the V2 hook |
| MOPSY → TOKEN | TOKEN/MOPSY, fee `10000`, tick spacing `200`, hooks = V3 hook |

Both hops can run in one Universal Router `V4_SWAP` (pool-to-pool only; see the curve above). Each hook takes its own
fee: the V2 hook in WOKB on hop 1, the V3 hook in MOPSY on hop 2. Each pool also takes its 1% LP fee.

| Route from OKB | Fees paid |
|---|---|
| Buy | MOPSY's buy tier + 1% LP, then the launch's buy tier + 1% LP: **4% or more** |
| Sell | The launch's sell tier + 1% LP, then MOPSY's sell tier + 1% LP: **4% or more** |

Show the total before the user signs. Quote the whole route with V4Quoter and set minimum-out on the whole route.

## Where V3 fees go

The 0.4% protocol share goes through the shared ProtocolFeeVault to the Treasury Safe, in MOPSY. The 1% LP fees of V3 pools go to the same Safe directly.
No contract converts, buys back or burns them. The rest of the trading fee goes to the destinations fixed at launch,
as in V2, in MOPSY.

## Risks to show your users

- **Thin pools.** A graduated V3 pool holds about 32.8M MOPSY of quote liquidity. What that is worth depends on the
  price of MOPSY.
- **Every V3 price follows MOPSY.** A MOPSY move reprices every V3 token at once. The MOPSY/WOKB pool starts
  small, so a few OKB can move MOPSY by several percent, and large MOPSY holders can move every V3
  pair.
- **Supply locked by graduation.** Each graduation locks about 3.3% of MOPSY's supply permanently in that launch's
  pool.
- **Stacked fees** from OKB, above.
- **Tracker support.** GMGN and other aggregators may not support pairs quoted in a token other than the native coin.
  Do not assume a V3 token will be listed.

## See also

- [Trading bots](trading-bots.md): curve and pool mechanics shared with V2.
- [Wallets and apps](apps.md): token locks, holder rewards (MOPSY for V3 tokens) and social claims.
