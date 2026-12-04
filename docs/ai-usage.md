# AI usage

Author: Sam Desigan, CFO.
Event: ETHGlobal Agentic Markets, December 2026. Classic "From Scratch" track.

This file is the running record of which parts of LicenceDesk were written with an AI coding agent, and the human direction that shaped them. It is updated as the repo grows. Nothing here is copied from DealPrice, MeshCFO, Settle, AP-Check or Aegis.

## Human direction

Sam Desigan asked for LicenceDesk as specified in `specs/PLAN.md` (the kickoff build plan): an agent-to-agent data-licensing market, testnets only, British spelling, with the sponsor work for Hedera (profitable agent and DeFi agent), Uniswap Foundation, and ENS. The first build pass had to reach a demoable quote agent (x402), live ENS reads with no hard-coded agent records, a treasury agent with guardrails, one Hedera DeFi action and an HCS audit log, a Uniswap integration, and a simple web UI. On-chain steps that need the funded wallet are scripts, not something the agent runs without keys. No private keys in the repo.

## Tool

Cursor cloud agent (Grok 4.7), writing this repository after the 3 December 2026 12:00 ET kickoff. Public documentation and libraries only: x402, Hedera, ENS, Uniswap, SaucerSwap, viem.

## Files

| Path | What the agent wrote | Human direction that constrained it |
|---|---|---|
| `specs/PLAN.md` | Copied the attached build plan into the repo unchanged | Keep every planning artefact in `/specs` from the first commit |
| `specs/architecture.md` | Architecture for the desk, the three agents, and the two chains | Follow the plan's stack; do not invent a mainnet path |
| `specs/economic-model.md` | Rate card, tolls, guardrails, what counts as revenue | CFO framing: an agent is a business with books; outside payers only |
| `specs/name-check.md` | Live registrar result: `licencedesk` taken, backup free | The plan's own backup rule |
| `specs/prompts/initial-build.md` | The build brief taken from the kickoff request | Commit prompts with the specs |
| `src/lib/pricing.ts`, `guardrails.ts`, `money.ts` | Rate card and treasury rules as integer arithmetic | The numbers in the economic model, British wording in the reasons |
| `src/lib/identity/hcs14.ts` | SHA-384 UAID, routing parameters outside the hash | Use HCS-14, do not put endpoints in the id |
| `src/lib/ens/` | Live resolver reads and the ENSIP-31 encoder | No hard-coded agent records; do not invent a Hedera chain type |
| `src/lib/hedera/`, `src/lib/ledger/` | Mirror reads, HCS submit, local buffer | Testnet only; keys from the environment |
| `src/lib/saucerswap/` | QuoterV2 quote and router calldata | One real Hedera DeFi action, inside the caps |
| `src/lib/uniswap/` | Sepolia QuoterV2, Trading API quote, SwapRouter02 swap | Real integration, cited by line; feedback in `FEEDBACK.md` |
| `src/lib/x402/`, `src/app/api/quote`, `src/app/api/comps` | Blocky402 paywall | HBAR on Hedera testnet, not a fake 402 |
| `src/app/` | Desk UI | A page a judge can open; show an unregistered name as unregistered |
| `scripts/` | Wallet steps | Do not run them without a key; print keys once and do not store them |
| `README.md`, `FEEDBACK.md`, `docs/screenshots/desk.png` | Setup, line citations, Uniswap feedback, a render of the desk | Cite partners by file and line |
| `docs/ai-usage.md` | This record | Required from the first commit |

The agent chose library versions from the current npm registry (`@x402/*` 2.3x needs Next.js 16) and the Sepolia registrar ABI from the verified contract, after `getRegisterPrice` reverted on a two-argument guess. The parent name default changed only after `isAvailable("licencedesk")` returned false on the live registrar.

## Demo video and submission draft (3 December 2026, evening ET)

The 1080p demo video was assembled with FFmpeg, Python/Pillow slides, live screenshots of https://licencedesk.vercel.app, HashScan and Etherscan, and a British English espeak-ng voiceover. Captions and hashes are taken from `docs/onchain-log.md`. The ETHGlobal form text is in `docs/ethglobal-submission.md`. Neither file copies code or assets from DealPrice, MeshCFO, Settle, AP-Check or Aegis.
