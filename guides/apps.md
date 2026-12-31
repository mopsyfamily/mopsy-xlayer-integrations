# Wallets, portfolios and other apps

> MOPSY V2 is live on X Layer mainnet (chain 196). FairLaunchFactory: [`0xCb578a03efE1375479D75373a4fd9637dBaBb50B`](https://www.oklink.com/xlayer/address/0xCb578a03efE1375479D75373a4fd9637dBaBb50B).
> Every address is in [`deployment.json`](../deployment.json).

What an app can show about a MOPSY token or a MOPSY user, and the contract calls behind it. All of it is public, on
chain, and readable with plain `eth_call`.

## Token pages

| Show | Read |
|---|---|
| Is it a MOPSY launch? | `FairLaunchFactory.launchIdOf(token)`: 0 if not, otherwise id + 1 |
| Mode, fees, fee destinations, creator, launch time | `getLaunch(id)` |
| Links, description, image | The JSON at the end of the launch transaction's calldata: see [`examples/metadata.ts`](../examples/metadata.ts). Validate it: it is whatever the creator wrote |
| Bonding progress and curve price | `BondingCurve.saleOf(token)`: progress `(t0 - t) / (t0 - tGrad)`, price `q / t` |
| Pool price | Uniswap's StateView `0x76Fd297e2D437cd7f76d50F01AfE6160f86e9990`, `getSlot0(poolId)` |
| The creator's locked tokens | `getLaunch(id).lockedTokens` and `lockUntil`, or the lock itself in VestingVault |
| A link to the token on MOPSY | `https://mopsy.family/token/<address>` |

## Token locks

A creator can lock some or all of their launch buy in VestingVault,
for 1 day to 4 years. A lock releases nothing before it ends and everything when it ends. The beneficiary is the
creator, and can't be changed.

| | Call |
|---|---|
| Find a wallet's locks | `ScheduleCreated(id, token, beneficiary, total, cliff, end)` events, filtered on the indexed `beneficiary` |
| Read one | `getSchedule(id)`: token, beneficiary, total, released, start, cliff, end |
| Unlockable now | `releasable(id)` |
| Release | `release(id)`. Anyone may call it; the tokens always go to the beneficiary |

### Standalone locks

TokenLocker lets anyone lock or
vest any ERC-20, MOPSY launch tokens included, before or after a launch, for any beneficiary, for up to 1,460 days. It has no owner and no
fee. Each lock is its own contract (an EIP-1167 clone); the locked token leaves it only through the beneficiary's
`claim`.

| | Call |
|---|---|
| Find a wallet's locks | `locksOfBeneficiary(wallet)` or `locksOfCreator(wallet)`, or `LockCreated` events filtered on the indexed `beneficiary` |
| Find a token's locks | `locksOfToken(token)`, or `LockCreated` filtered on the indexed `token` |
| Read one | `getLock(id)`: lock contract, token, creator, beneficiary, start, cliff, end, total, claimed |
| Claimable now | `claimable()` on the lock contract |
| Claim | `claim()` on the lock contract, from the beneficiary |
| Holder rewards earned while locked | `claimRewards()` on the lock contract: the launch token's WOKB rewards, forwarded to the beneficiary |

## Holder rewards

A launch can send part of its trading fees to its holders, in WOKB, streamed over an hour. The token contract keeps
the accounting:

| | Call on the token |
|---|---|
| Claimable by a holder | `claimable(holder)` |
| Claim | `claimRewards()`, from the holder |
| Rewards paid so far | `claimedRewards(holder)` |
| Is this launch paying rewards at all? | `rewardToken()` is WOKB if so, the zero address if not |

Pool reserves, the LP locker and the vault are excluded and earn nothing. A launch pays holder rewards only while at
least a minimum share of its supply is held by eligible holders; otherwise that part of the fee goes to the creator
wallet.

## Social fee recipients

A creator can send part of their fee share to a GitHub account instead of a wallet. The fees wait in SocialFeeVault until the account's owner signs in with GitHub on
https://mopsy.family/claim and claims them to a wallet of their choice.

- `claimable(provider, userId)` shows what an account is owed; `provider` 1 is GitHub, and `userId` is the numeric
  GitHub user id, not the login.
- A claim needs a signature from MOPSY's attester, issued after the GitHub sign-in. An app can show balances but
  can't claim for a user. Send them to https://mopsy.family/claim.
- Claims are rate-limited: together, at most 20% of what the vault owes per rolling 24 hours, or 7.5 WOKB if that is
  more. A larger claim pays what fits and the rest stays owed. The guardian can pause claims; `claimsPaused()` says
  whether they are.
- The contracts reserve provider 2 for X, but X claims are not enabled, and mopsy.family doesn't offer X recipients.

## History

For trade history, lock history and lists of launches, follow the events in [`events.json`](../events.json). Or run
[mopsy-xlayer-indexer](https://github.com/mopsyfamily/mopsy-xlayer-indexer), which keeps them in SQLite behind a small HTTP API.
[mopsy-xlayer-sdk](https://github.com/mopsyfamily/mopsy-xlayer-sdk) wraps every read on this page in TypeScript.
