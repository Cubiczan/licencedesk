# LicenceDesk

Author: Sam Desigan, CFO.

An agent-to-agent market for data-licence quotes. A caller pays an x402 toll in testnet HBAR and receives a price band, suggested terms, and the reasons. A comps agent sells the comparables the quote is built from. A treasury agent watches the float and, inside published caps, converts HBAR to SAUCE on SaucerSwap. The names are ENS on Sepolia. The books are Hedera Consensus Service topics. Uniswap on Sepolia is a separate price, and an optional swap, and is not the Hedera action.

ETHGlobal Agentic Markets, December 2026. Classic "From Scratch". Testnets only.

Live demo: https://licencedesk.vercel.app

Demo video: https://github.com/Cubiczan/licencedesk/releases/tag/ethglobal-demo-video

![The desk, with live ENS reads and a live Uniswap quote](docs/screenshots/desk.png)

## What works without a key

- `GET /api/quote` prices a licence from the rate card in `specs/economic-model.md`. With `X402_ENABLED` unset it is labelled unpaid and books nothing.
- `GET /api/comps` returns three anchors from the same card.
- `GET /api/fleet` reads `cubiczan-licence.eth` and the three subnames from the Sepolia universal resolver at request time. Empty records stay empty. `licencedesk.eth` was taken before this repo existed; see `specs/name-check.md`.
- `GET /api/markets` quotes 0.0001 WETH to USDC on Uniswap v3 QuoterV2 and 1 HBAR to SAUCE on SaucerSwap QuoterV2.
- `GET /api/treasury/decide` applies the guardrails. With no treasury account the decision is `observe` and nothing is signed.
- `POST /api/mcp` lists tools. Calling a tool returns the paid URL rather than a free quote.
- `GET /.well-known/agent.json` is the A2A card. Endpoint fields are the ENS text records only.

With `X402_ENABLED=true` and a quote account id, `GET /api/quote` returns **402** and a `PAYMENT-REQUIRED` header for the exact scheme on `hedera:testnet`, settled by Blocky402 (`https://api.testnet.blocky402.com`, fee payer advertised as `0.0.7162784`). That was checked against the live facilitator. One toll was settled on 3 Dec; see `docs/onchain-log.md`.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Node 22. Open http://localhost:3000.

## Scripts to run with the funded wallet

Do these from a machine that holds the keys. Nothing here is committed.

| Command | Env vars | What it does |
|---|---|---|
| `npm run ens:status` | `SEPOLIA_RPC_URL` optional | Live `isAvailable` and one-year MockUSDC rent. No key. |
| `npm run ens:register` | none | Re-checks availability and prints the Sepolia app steps. It does not broadcast. |
| `npm run ens:records` | `AGENT_ETH_PRIVATE_KEY`, `PUBLIC_BASE_URL` | Writes ENSIP-26 text records once the names resolve, and waits for each receipt before the next write. Also tries the ENSIP-31 `payment-preference` data record (native ETH on Sepolia). |
| `npm run hedera:setup` | `HEDERA_OPERATOR_ID`, `HEDERA_OPERATOR_KEY` | Creates three ECDSA accounts and two HCS topics. Writes each new id and key to `.env` before creating the next account. Private keys are not printed. |
| `npm run buy:quote` | `HEDERA_COMPS_ACCOUNT_ID`, `HEDERA_COMPS_KEY`, server running, `X402_ENABLED=true` | Pays the quote toll. Tagged `self-test`, so it is not qualifying revenue. For an outside payer set `HEDERA_PAYER_ID` and `HEDERA_PAYER_KEY` instead. |
| `npm run treasury:act` | `HEDERA_TREASURY_ACCOUNT_ID`, `HEDERA_TREASURY_KEY` | Prints the decision. Add `--execute` to sign the SaucerSwap swap. Add `--approve` when the size is over the threshold (`TREASURY_APPROVAL_TOKEN`). |
| `npm run uniswap:swap` | none to quote; `AGENT_ETH_PRIVATE_KEY` and `--execute` to swap | Quotes Sepolia QuoterV2. Optionally quotes the Trading API when `UNISWAP_API_KEY` and `AGENT_ETH_ADDRESS` are set. |

Registration, in order: `ens:status`, register `cubiczan-licence.eth` on https://sepolia.app.ens.domains/ with MockUSDC (not ETH), create subnames `quote`, `treasury`, `comps`, then `ens:records`. Faucet the Hedera operator before `hedera:setup`. Then set `X402_ENABLED=true` and restart.

`HEDERA_INITIAL_HBAR` (default 20) is the testnet HBAR each new account receives from the operator. Keep it small.

## Architecture

```
caller  --x402 HBAR-->  quote agent  --x402 HBAR-->  comps agent
                              |                         |
                              v                         v
                        HCS ledger topic          rate card
                              |
                              v
                        treasury agent
                          guardrails
                          SaucerSwap WHBAR -> SAUCE     (Hedera testnet)
                          Uniswap WETH -> USDC quote    (Sepolia, separate)
                          HCS audit topic
```

ENS parent: `ENS_PARENT_NAME` (default `cubiczan-licence.eth`). Subnames `quote`, `treasury`, `comps`. Identity ids are HCS-14 UAIDs from six stable fields (`src/lib/identity/hcs14.ts`). Endpoints are not inside the id.

## Economic model and decisions

The rate card, the tolls, and the treasury rules are in `specs/economic-model.md`. The decision function is `decideTreasury` in `src/lib/guardrails.ts` (starts at line 40): 10% of balance, then the single-swap cap, the minimum float, the daily cap, then human approval at the threshold. A float at or under the shutdown floor refuses new quotes.

A payment from one of our own accounts is `self-test`. Qualifying revenue is `counterparty: "outside"`. The buy script sets the tag. An outside caller that omits it is counted as outside. The HashScan payer is the check.

## What is new, and what is a library

New, and written for this desk: the rate card, the guardrails, the quote and comps responses, the HCS-14 canonical hash, the ENSIP-31 entry encoder, the ledger shape, the desk UI.

Used as libraries, not modified: `@x402/next`, `@x402/hedera`, `@x402/core`, `@x402/fetch`, `@hashgraph/sdk`, `viem`, Next.js. SaucerSwap and Uniswap are called at their published testnet addresses. No code, design, or asset from DealPrice, MeshCFO, Settle, AP-Check, or Aegis is in this repo.

AI assistance is recorded in `docs/ai-usage.md`. The kickoff plan is `specs/PLAN.md`.

## Partner integrations, by file and line

### Hedera

- x402 resource server and the HBAR toll: `src/lib/x402/server.ts` lines 8–22 (Blocky402 client, `ExactHederaScheme`, asset `0.0.0`) and lines 24–46 (the payment option).
- Quote paywall: `src/app/api/quote/route.ts` lines 40–54 (`withX402` around the quote). Comps paywall: `src/app/api/comps/route.ts` lines 46–58.
- Client payment, with a spend cap: `scripts/buy-quote.ts` lines 22–32.
- HCS topic create and message submit: `src/lib/hedera/hcs.ts` lines 61–88. Ledger writer: `src/lib/ledger/record.ts` lines 7–41. Mirror read: `src/lib/hedera/mirror.ts` lines 51–70.
- SaucerSwap QuoterV2 quote: `src/lib/saucerswap/quote.ts` lines 69–97. Swap calldata (exact input, then `refundETH`): lines 100–131. Broadcast: `src/lib/saucerswap/execute.ts` lines 10–48, called from `src/app/api/treasury/act/route.ts` lines 36–45.
- Decision: `src/lib/guardrails.ts` lines 40–114. HCS-14 id: `src/lib/identity/hcs14.ts` lines 55–65.

### Uniswap Foundation

- Sepolia addresses (QuoterV2, SwapRouter02, WETH, USDC): `src/lib/uniswap/sepolia.ts` lines 6–16.
- QuoterV2 `quoteExactInputSingle`: `src/lib/uniswap/quote.ts` lines 24–78.
- Trading API `POST /quote`: `src/lib/uniswap/quote.ts` lines 80–124.
- SwapRouter02 `exactInputSingle`: `src/lib/uniswap/execute.ts` lines 8–38.
- The markets route that serves both quotes to the page: `src/app/api/markets/route.ts` lines 7–22.

Feedback for the Uniswap team is `FEEDBACK.md`. Submit it at https://developers.uniswap.org/hackathon-feedback once this file has a public URL.

### ENS

- Live text records, no fallback values: `src/lib/ens/resolve.ts` lines 57–84 (`getEnsText` for the ENSIP-26 keys). Fleet: lines 96–104. Availability and rent: lines 107–145.
- Record writer: `scripts/ens-set-records.ts` lines 75–130.
- ENSIP-31 entry encoding, checked against the spec's USDC example: `src/lib/ens/payment-preference.ts` lines 7–21.
- Agent card, endpoints only from those records: `src/app/api/agent-card/route.ts` lines 9–26.

## Still open against the prize checklists

On-chain results from 3 Dec are in `docs/onchain-log.md`.

- Names: `cubiczan-licence.eth` is registered on Sepolia, with `quote`, `treasury` and `comps` registered in its subregistry. All three subnames carry their ENSIP-26 records, and `quote` has the ENSIP-31 `payment-preference` record. The endpoint records point at https://licencedesk.vercel.app.
- Hedera: ledger topic `0.0.11720515` and audit topic `0.0.11720516` exist. One x402 toll of 0.001 HBAR settled through Blocky402, tagged `self-test`. Qualifying revenue still needs a payer that is not one of our accounts. Two accounts created by an earlier `hedera:setup` run (3 HBAR each) have lost keys. The script now writes each key to `.env` before the next create.
- Swaps: the Uniswap swap on Sepolia and the SaucerSwap WHBAR to SAUCE swap on Hedera testnet are both signed. See `docs/onchain-log.md`.
- ERC-8004 registry link is not set. HCS-14 ids are computed locally.
- Enhanced Access Control (treasury key limited to its own price record) is not granted.
- The desk is live at https://licencedesk.vercel.app. The ENS endpoint records point there. Uniswap feedback is `FEEDBACK.md` at https://github.com/Cubiczan/licencedesk/blob/main/FEEDBACK.md.
- Demo video (1080p, 3:17, under the 3:30 limit): https://github.com/Cubiczan/licencedesk/releases/tag/ethglobal-demo-video. Submission draft: `docs/ethglobal-submission.md`.
- The Trading API path is implemented and unexercised until `UNISWAP_API_KEY` is set.
