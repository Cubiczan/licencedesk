# Architecture

Author: Sam Desigan, CFO.

LicenceDesk is three agents under one ENS parent, plus a public desk UI. The parent defaults to `cubiczan-licence.eth` because `licencedesk.eth` was taken by kickoff (see `specs/name-check.md`). Hedera testnet is where money moves and where the books are kept. Ethereum Sepolia is where the names live, and where the Uniswap read (and optional swap) happens. The two chains are not bridged. The treasury looks at both and writes its decision down on Hedera.

```
hire agent / MCP / A2A
        |
        v
  quote.cubiczan-licence.eth          comps.cubiczan-licence.eth
  x402 toll in HBAR              x402 toll in HBAR
  prices a data licence          returns the rate-card comparables
        |                                ^
        +----------- pays for comps -----+
        |
        v
  HCS ledger topic  (revenue and cost)
        |
        v
  treasury.cubiczan-licence.eth
  reads float, margin, SaucerSwap quote, Uniswap spot
  guardrails: caps, approval threshold, shutdown floor
  one DeFi action on Hedera (SaucerSwap WHBAR to SAUCE)
  decision written to the HCS audit topic
```

## Processes

- `apps` are one Next.js server. API routes are the agents. The UI is the live demo link.
- `src/lib` holds the desk rules (pricing, guardrails), chain readers, and the x402 wiring. Routes stay thin.
- `scripts/` holds every step that signs. The server can also sign when the same env vars are present. Without them it refuses, and says which script to run.

## Identity

ENS text records are the source for what an agent sells and how to reach it (ENSIP-26). The UI and the agent card read those records at request time. A missing name is shown as unregistered. It is not filled in from a constant.

ENSIP-31 `payment-preference` is a data record of ERC-7930 entries. The draft's worked example is EIP-155 only, so the script publishes native ETH on Sepolia (the chain the name is on). The commercial rail, HBAR on Hedera testnet via x402, is stated in `agent-context` and enforced by the 402 challenge. Inventing a Hedera chain-type byte would make the whole record invalid.

HCS-14 supplies a universal agent id from six stable fields. The id is deterministic and does not contain the endpoint. Endpoints stay on the ENS name and in the HCS profile message.

## Payments

x402 v2 exact scheme, Hedera testnet, Blocky402 facilitator `https://api.testnet.blocky402.com`. Asset `0.0.0` is HBAR. Amounts are tinybars. The quote toll and the comps toll are different numbers. A payment from one of our own accounts is tagged `self-test` and is not counted as qualifying revenue.

## Books

Every toll, comps purchase, and treasury decision is an append-only ledger line. When `HCS_LEDGER_TOPIC_ID` or `HCS_AUDIT_TOPIC_ID` is set and a key is present, the same line is submitted to Hedera Consensus Service. The UI prefers the mirror node. HashScan links are built from the topic id and the transaction id. A local JSONL file is only a buffer for lines that have not reached the mirror yet.

## DeFi

The Hedera action is a SaucerSwap V2 exact-input swap of a sized slice of HBAR (WHBAR path, fee tier 3000) into SAUCE, inside the guardrails. The Uniswap action is separate: a Trading API quote when `UNISWAP_API_KEY` is set, and a Sepolia QuoterV2 read that does not need that key. A swap transaction is built only when a key is present and the quote is fresh.

## What is deliberately not in this pass

Mainnet. A v4 hook. A deployed ERC-8004 registry (the text record is set only if `ERC8004_REGISTRY` is provided). Revenue from an outside team (that requires the desk to be listed and called by someone else).
