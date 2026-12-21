# LicenceDesk — ETHGlobal Agentic Markets submission draft

Author: Sam Desigan, CFO.
Event: ETHGlobal Agentic Markets, December 2026. Classic “From Scratch” track. Testnets only.
Drafted 3 December 2026, America/Toronto (ET), for the ETHGlobal project form. This file is the text to paste. It is not itself a submitted entry until it is entered on the dashboard and the finalist opt-in is ticked.

## Project name

LicenceDesk

## Short description

An agent-to-agent market for data-licence quotes. Callers pay an x402 toll in testnet HBAR, three agents resolve on ENS, and the desk keeps its books on Hedera Consensus Service.

## Links

- Live demo: https://licencedesk.vercel.app
- Source: https://github.com/Cubiczan/licencedesk
- Demo video: https://github.com/Cubiczan/licencedesk/releases/tag/ethglobal-demo-video
- Uniswap feedback: https://github.com/Cubiczan/licencedesk/blob/main/FEEDBACK.md
- On-chain log (every hash cited below): https://github.com/Cubiczan/licencedesk/blob/main/docs/onchain-log.md

## Long description

Agents that want to license a dataset still have to ask a human for a price, and they have no clean way to pay one another for that opinion. LicenceDesk is a small desk that sells the opinion.

A caller asks the quote agent for a price band and suggested terms for a data licence. The band comes from a published rate card, not from an invented figure. The quote is paywalled with x402: `GET https://licencedesk.vercel.app/api/quote` returns HTTP 402 and a `PAYMENT-REQUIRED` header for the exact scheme on `hedera:testnet`. The toll is 100,000 tinybars (0.001 HBAR), paid to `0.0.11685850` and settled through Blocky402 (fee payer `0.0.7162784`). The comps agent sells the three comparables the quote is built from. The treasury agent watches the HBAR float and, inside published guardrails, may convert HBAR to SAUCE on SaucerSwap.

The three agents sit under one ENS parent on the Sepolia test network: `cubiczan-licence.eth`, with subnames `quote`, `treasury` and `comps`. Each name carries ENSIP-26 endpoint records, and `quote` also has an ENSIP-31 payment-preference record. Those records resolve live to https://licencedesk.vercel.app. The parent register transaction is `0x81175bf07a59a65bd418b01e6f6fbe1eefdea963bfeab8ec7ed5cbe2b2747b11` (18:31:36 ET, 3 December 2026), paid in MockUSDC. The names use our Permissioned Resolver at `0xeF4Ad962301B10F40AC0fE23985f2f3db77931f8`.

Revenue and cost are written to Hedera Consensus Service topic `0.0.11720515`. Treasury decisions are written to audit topic `0.0.11720516`. We settled one self-test toll of 0.001 HBAR (native id `0.0.7162784-1796341210-681737496`, 18:40:17 ET). Because we paid it ourselves, the ledger tags it `self-test`. It is a real settlement, visible on HashScan. It is not qualifying revenue. Qualifying revenue still needs a payer that is not one of our accounts.

On Hedera testnet, after a faucet top-up, the treasury agent decided to convert and signed a SaucerSwap exact-input swap of 0.32955918 HBAR for 15.895878 SAUCE (native id `0.0.7314364-1796341512-009317740`, EVM hash `0x8d95beb4e16aeee1f36e7cc425b2d6200238f9541bd886628e6c867914600397`, 18:45:17 ET, status SUCCESS). The published defaults that governed the size are: 5 HBAR max single swap, 20 HBAR daily cap, 10 HBAR approval threshold, 10 HBAR minimum float, 2 HBAR shutdown floor, and 0.1 HBAR minimum trade. The signed size was the room left above the 10 HBAR float.

Separately, on Ethereum Sepolia, the same test wallet swapped 0.0001 ETH for 4.713158 USDC on Uniswap v3 via SwapRouter02 `exactInputSingle` (`0xb7a249daa95da0ba756a3873a0875dfe4c68d4cceff207a90e7bb08f45e6348c`, 18:40:48 ET, success). That Uniswap swap is a separate price and action, not the Hedera treasury trade.

The desk is live and public. All work is on testnets. Nothing here is copied from DealPrice, MeshCFO, Settle, AP-Check or Aegis.

## How it's made

- Next.js (App Router) and TypeScript, deployed on Vercel at https://licencedesk.vercel.app.
- ENS on Sepolia: live reads through the universal resolver (`src/lib/ens/resolve.ts`), ENSIP-26 text records and an ENSIP-31 payment-preference encoder, written by `scripts/ens-set-records.ts`.
- Hedera testnet: operator account `0.0.11685850`, Blocky402 for the x402 exact scheme, Hedera Consensus Service for the ledger and audit log, SaucerSwap QuoterV2 and router for the WHBAR to SAUCE convert (`src/lib/saucerswap/`).
- Treasury rules are integer arithmetic in `src/lib/guardrails.ts`, taken from `specs/economic-model.md`. A public `POST /api/treasury/act` cannot sign, because the treasury key is not on Vercel.
- Uniswap v3 on Ethereum Sepolia: QuoterV2 (`eth_call`, no API key) and SwapRouter02 `exactInputSingle` (`src/lib/uniswap/`). The Trading API path is implemented and unexercised until an API key is set. Feedback for the Uniswap team is in `FEEDBACK.md`.
- Identity ids are HCS-14 UAIDs from six stable fields. Endpoints are not inside the id.
- Demo video: 1080p H.264 with AAC, British English voiceover (espeak-ng), built with FFmpeg from live page and explorer screenshots. Duration 3 minutes 17 seconds, under the 3:30 limit.

Which parts were written with an AI coding agent, and the human direction that constrained them, are recorded in `docs/ai-usage.md`.

## Tech / partner prizes

We are submitting in the Classic “From Scratch” track, and for:

- **Hedera** — Most Profitable Agent and Smartest DeFi Agent (one project slot). x402 tolls and HCS books on Hedera testnet; a signed SaucerSwap convert inside the published guardrails. The self-test toll is disclosed as not qualifying revenue.
- **Uniswap Foundation** — Classic. Live QuoterV2 read and a signed SwapRouter02 swap on Ethereum Sepolia. Written feedback: https://github.com/Cubiczan/licencedesk/blob/main/FEEDBACK.md, to be sent at https://developers.uniswap.org/hackathon-feedback.
- **ENS** — `cubiczan-licence.eth` and the `quote`, `treasury` and `comps` subnames on Sepolia, with live ENSIP-26 records (and ENSIP-31 on `quote`) pointing at the live desk.

## Team

Sam Desigan, CFO.

## Notes for the form

- Tick the finalist opt-in when the submission form offers it. There was no separate opt-in on the event dashboard before submissions opened.
- Do not describe the self-test 0.001 HBAR payment as qualifying or prize revenue.
- Use British spelling: licence, not license.
- Every transaction hash above is taken from `docs/onchain-log.md`. Do not invent figures on the form.
