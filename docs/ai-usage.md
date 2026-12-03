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
| `specs/prompts/initial-build.md` | The build brief taken from the kickoff request | Commit prompts with the specs |
| `docs/ai-usage.md` | This record | Required from the first commit |

Later commits extend this table as code lands.
