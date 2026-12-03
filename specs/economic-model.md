# Economic model

Author: Sam Desigan, CFO.

An agent here is a small business. It has a price list, a cost of inputs, a float, and a rule for when it stops spending. The numbers below are testnet tolls and a published rate card. They are not a claim about the market price of anyone's data.

## Two different prices

1. **Toll.** What a caller pays, in HBAR, to receive a piece of work. This is the x402 amount. Default quote toll: 100,000 tinybars (0.001 HBAR). Default comps toll: 50,000 tinybars (0.0005 HBAR). The quote agent's toll is the revenue line. The comps toll, when the quote agent pays it, is a cost line.
2. **Licence band.** What the quote recommends a buyer should pay the data owner for the licence itself. The desk does not collect that sum. It sells the opinion.

## Rate card (licence band)

Version `2026-12-desk-1`. Denominated in tinybars so the quote does not depend on a GBP oracle.

A non-exclusive, internal-use, United Kingdom, static dataset, for twelve months:

- minimum fee: 50,000,000 tinybars (0.5 HBAR)
- plus 200 tinybars per record
- the per-record portion is capped at 2,000,000,000 tinybars (20 HBAR) so a huge file cannot blow the band up on testnet

Multipliers, applied to the sum of minimum and variable, then rounded to the nearest tinybar:

| Term | Multiplier |
|---|---|
| Exclusive | 3.0 |
| Sole | 1.8 |
| Commercial use | 1.6 |
| Sublicensable | 2.2 |
| European Union | 1.2 |
| Worldwide | 1.5 |
| Monthly refresh | 1.4 |
| Live feed | 2.0 |

Term length: `months / 12`, with a 0.85 factor on each full year after the first (a simple duration discount, not compound interest). Below one month is treated as one month.

The published band is mid, low = 85% of mid, high = 120% of mid.

The comps agent returns three anchors from this same card (the base case, an exclusive worldwide commercial case, and a live-feed case) for the requested record count. The quote agent prices off the card and cites the anchors. It does not invent a fourth source.

## Desk adjustments

Read at quote time from the ledger and the treasury balance, when those are available:

- Operating margin below 40% of toll revenue: mid × 1.15. Reason recorded.
- Treasury float under the minimum float: mid × 1.25. Reason recorded.
- Float at or under the shutdown floor: the quote route refuses with 503. The desk is closed, not discounting.

These adjustments are how the treasury "sets list prices". They are rules, not a model call. A model call, when `OPENAI_API_KEY` is set, may rewrite the prose reasons. It may not change the numbers.

## Treasury decision

Each pass looks at:

- HBAR balance of the treasury account (mirror node)
- toll revenue and comps cost over the lines it can see
- a SaucerSwap quote for the proposed HBAR size into SAUCE
- a Uniswap WETH/USDC spot on Sepolia, used as an external reference, not as the swap venue

Rules, in order:

1. No treasury account configured: report `observe` and do not spend.
2. Balance at or under the shutdown floor: `shutdown`. No swap. Quotes should already be refusing.
3. Proposed swap above the single-swap cap: cut it down to the cap, and say so.
4. Proposed swap would leave less than the minimum float: shrink it, or hold if even the minimum size would breach the float.
5. Spend so far today (UTC) plus this swap would exceed the daily cap: hold.
6. Swap size at or above the approval threshold and no matching `TREASURY_APPROVAL_TOKEN`: `needs_approval`. Nothing is signed.
7. Otherwise `convert`: size is the lesser of 10% of balance and the caps above, and at least the minimum trade (0.1 HBAR) when balance allows.

Default guardrails (tinybars), overridable by env:

| Rule | Default |
|---|---|
| Max single swap | 500,000,000 (5 HBAR) |
| Daily cap | 2,000,000,000 (20 HBAR) |
| Approval threshold | 1,000,000,000 (10 HBAR) |
| Minimum float kept | 1,000,000,000 (10 HBAR) |
| Shutdown floor | 200,000,000 (2 HBAR) |
| Minimum trade | 10,000,000 (0.1 HBAR) |

Slippage on the SaucerSwap trade: 1% (100 bps) under the quoted SAUCE out.

## What counts as revenue

Hedera's profitable-agent prize ignores payments from the builder's own wallets. The ledger field `counterparty` is `self-test` when the payer account is one of the three desk accounts, and `outside` only when the payer is someone else. The UI sums them separately. A self-test is still a real settlement and still appears on HashScan. It is not presented as qualifying revenue.

## Inference cost

If a paid inference URL is set and answers 402, the quote agent pays it with its own key and books the toll as a cost. If only an API key for a model vendor is set, the call is booked as a cost at `INFERENCE_COST_TINYBARS` (default 10,000) so the books show the input. The vendor invoice is off-chain. The entry says so.
