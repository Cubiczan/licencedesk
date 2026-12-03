# Initial build brief

Recorded from the kickoff request (Sam Desigan, CFO), 3 December 2026.

Build LicenceDesk for ETHGlobal Agentic Markets, Classic "From Scratch". Follow `specs/PLAN.md`: architecture, feature scope, and the sponsor checklists for Hedera Most Profitable Agent, Hedera Smartest DeFi Agent, Uniswap Foundation Build with Uniswap, and ENS Best Integration of AI Agents with ENSv2.

LicenceDesk is an agent-to-agent data-licensing market. x402-paid quote agents price data licences. A treasury DeFi agent acts on Hedera testnet. Agents are identified by ENS Sepolia names under the parent `licencedesk.eth`, with subnames `quote`, `treasury` and `comps`.

Constraints given with the request:

- Do not copy code, designs or assets from any prior Cubiczan project. Public libraries and starter kits are allowed.
- Commit in small steps. Do not squash. Keep `/docs/ai-usage.md` and `/specs` from the first commit, including this plan.
- Add `FEEDBACK.md` and a README that cites partner integrations by file and line.
- Testnets only. No private keys, mnemonics or API keys in the repo. Read them from environment variables and ship `.env.example`.
- Wallet steps (ENS registration on Sepolia, Hedera testnet funding) are scripts with instructions, run later from a machine that holds the key.
- British spelling. The author is Sam Desigan, CFO.

First-pass target: a working path through scaffold, specs, the quote agent and x402, live ENS resolution, the treasury agent with one Hedera DeFi action plus guardrails and an HCS audit log, a Uniswap API or testnet swap, and a simple web UI. Open a pull request to `main`.
