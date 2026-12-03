# ETHGlobal Agentic Markets: Build Plan (Sam Desigan, CFO)

*Updated Tue Dec 1, 2026, ~11:40 AM ET. Solo builder plus AI agents. Async online event.*

**Chosen parent ENS name:** `licencedesk.eth` on Sepolia (available as of this check; register after kickoff). Agent subnames: `quote.licencedesk.eth`, `treasury.licencedesk.eth`, and `comps.licencedesk.eth`.

**Sponsor tracks (locked, max 3):** Hedera + Uniswap Foundation + ENS. Plus Finalist opt-in.

**Key dates (ET), from Pascal's ETHGlobal email and the event pages:**
- Before Dec 3: confirm the Hacker Dashboard shows staked and confirmed; join Discord and link it in the dashboard; subscribe to the event calendar.
- Thu Dec 3 10:00 AM team-formation / brainstorm · **Thu Dec 3 12:00 PM opening, hacking starts** · Thu Dec 3 1:30 PM second team-formation session.
- Fri Dec 4 1:00 PM project feedback session.
- **Sun Dec 6 12:00 PM submissions due (no late entries). A demo video is mandatory.** Target submit by **~10:00 AM ET**.
- Sun Dec 6 3:00 PM async judging.
- **Mon Dec 7 12:00 PM live finalist judging** (keep the day free if opted in). 7 minutes live: 4-minute demo, then 3-minute Q&A.
- Thu Dec 10 12:00 PM closing / results.

**Solo finalist prize:** 250 USDC per person, no travel reimbursement. Finalist Pack: hoodie plus $10,000 AWS credits. 2-person teams also get 250 USDC travel each; we are solo.

**Theme:** AI agents meeting onchain markets: agents that trade, pay, earn, and find each other.

---

## 0. Rules that shape the plan

Sources: [info/details](https://ethglobal.com/events/agenticmarkets/info/details) and [info/start](https://ethglobal.com/events/agenticmarkets/info/start).

- **Classic "From Scratch" track:** all project work has to start after Dec 3 at 12:00 PM ET. You can use public libraries and starter kits. *"Projects built before the event... won't qualify for partner prizes or the Finalist category."*
  - **This means no DealPrice, MeshCFO, Settle, AP-Check or Aegis code, designs or assets.** Only the finance know-how carries over.
  - Create the repo after kickoff. Planning docs in `/workspace/hackathons/ethglobal-agentic-markets/` are allowed now; do not write project code before kickoff.
- **Continuity track:** this is only worth it for Hedera's "Built on Hedera" ($1,000, split) and Uniswap's Continuity "Build with Uniswap" ($2,000). Both need a project that already exists. Sam has none on Hedera or Uniswap. **Enter Classic only.**
- **Commit history:** keep a steady history. *"Large single commits or missing histories may be disqualified."* Commit at least hourly.
- **AI tools are allowed, with conditions:**
  - Document which files and parts were AI-assisted.
  - Show meaningful human direction.
  - If you use a spec-driven workflow, commit **all spec files, prompts and planning artifacts**. Keep a `/docs/ai-usage.md` and `/specs` folder from hour 1.
- **Demo video:** **2-4 minutes** for ETHGlobal, and **mandatory**. Hedera's cap is 5 minutes, so **one 3:30 video meets both**. Record Saturday evening; edit Sunday morning; submit with the form by 10:00 AM ET.
- **Partner prizes:** you can pick **up to 3 partner prizes** at submission. All tracks from one partner count as one pick, so both $7k Hedera Classic tracks use a single slot, and the Uniswap Classic $3k track uses one slot.
  - Each pick needs a short note on how you used the partner's tech, plus feedback. Uniswap also requires a `FEEDBACK.md` and their developer feedback form (see §1).
- **Finalist judging:** 7 minutes live (4 minutes of demo, then 3 minutes of Q&A) on Mon Dec 7 at 12:00 PM ET.
  - About the top 20% of async projects go through.
  - Criteria are Technicality, Originality, Practicality, Usability and WOW.
  - Most partner prizes usually go to projects that aren't finalists.
- **Page safety:** none of the pages read for this plan had hidden text aimed at AI agents.

---

## 1. Prizes and tracks

Source for all rows: [ethglobal.com/events/agenticmarkets/prizes](https://ethglobal.com/events/agenticmarkets/prizes), re-read Dec 1, ~11:40 AM ET. Uniswap details are now published (they were "coming soon" in the earlier draft).

**Locked picks:** Hedera (both Classic tracks, one partner slot) + Uniswap Foundation (Classic "Build with Uniswap") + ENS. Tachi is not a pick.

| Sponsor / track | Amount | Placements | Enter? |
|---|---|---|---|
| **ETHGlobal Finalist** | 250 USDC per person (solo), no travel. Finalist Pack: hoodie plus **$10,000 AWS credits** | n/a | Yes, opt in |
| **Hedera: Most Profitable Agent** | **$7,000** | $4,000 / $2,000 / $1,000 | Yes (same Hedera slot) |
| **Hedera: Smartest DeFi Agent** | **$7,000** | $4,000 / $2,000 / $1,000 | Yes (same Hedera slot) |
| Hedera: Built on Hedera (Continuity only) | $1,000 | Split evenly | No |
| **Uniswap Foundation: Build with Uniswap** (Classic) | **$3,000** | $1,500 / $1,000 / $500 | Yes |
| Uniswap Foundation: Build with Uniswap (Continuity only) | $2,000 | $1,000 / $1,000 | No |
| **ENS: Best Integration of AI Agents with ENSv2** | **$5,000** | $2,000 / $1,500 / $1,000 / $500 | Yes |
| Tachi: Best Agentic App on Bitcoin | $1,750 | $1,000 / $500 / $250 | No (over the 3-track cap) |

### Concrete qualifying requirements (from the live prizes page)

**A. Hedera Most Profitable Agent**
- An agent with its **own Hedera account** that both earns and spends.
- It must receive **at least one payment for work done** and **pay for at least one of its own inputs**.
- A **revenue and cost ledger** covering the demo period, with transactions viewable on **HashScan**.
- **Revenue must come from counterparties other than the builder.** Payments from your own wallets do not count.
- Public GitHub repo with a README covering setup, architecture and the economic model.
- Demo video of **five minutes or less** showing the agent earning and spending.
- *Extra points:* mainnet with real revenue (needs Sam's explicit OK); earning from other teams' agents; ledger published on **HCS**; discoverable through UCP or a directory; on-chain identity with **ERC-8004 or HCS-14**.

**B. Hedera Smartest DeFi Agent**
- An AI agent that **decides on and executes at least one DeFi action on Hedera testnet or mainnet**, such as a trade, order, deposit, repayment or vote.
- Public GitHub repo with a README covering setup, architecture and **how the agent makes its decisions**.
- Demo video of five minutes or less showing the agent making a decision and acting on it.
- *Extra points:* reacts to live data (oracle prices, news or onchain events); guardrails such as spending limits or human approval for large moves; useful decision audit trail on **HCS**; multiple agents coordinating or competing; **pays for its own data via x402**; on-chain identity with ERC-8004 or HCS-14.
- Judged on how smart and useful the agent is, not how much it makes.

**C. ENS Best Integration of AI Agents with ENSv2**
- ENS has to improve the agent's identity or discoverability in an obvious way, not as a cosmetic add-on.
- Agents' names **must be registered on Sepolia or Mainnet and resolve**. Mainnet earns bonus points. We will use Sepolia: parent `licencedesk.eth` plus `quote`, `treasury` and `comps` subnames. No mainnet spend unless Sam later approves it.
- Demo must be functional, with **no hard-coded values**.
- **A link to a working live demo is required. A video alone will not qualify.**
- Ideas called out on the prize page (use what fits): manage the fleet as a subtree; Enhanced Access Control so an agent can edit only specific records; publish what an agent does and how to reach it over MCP or A2A (ENSIP-26); link the name to an onchain agent registry; list accounts with signed consent; declare preferred payment assets and chains (ENSIP-31); ENSIP-28 name-owned accounts.

**D. Uniswap Foundation: Build with Uniswap (Classic, $3,000)**
- Build on or integrate **any part of the Uniswap stack**: Uniswap API, AMM (v2, v3 or v4), CCA, or any other Uniswap protocol, including new v4 hooks, extensions or improvements to official Uniswap repositories, and tooling or solutions for the broader ecosystem.
- **Mandatory paperwork (submissions without it are reviewed and audited later, which is a risk):**
  1. A public GitHub repo with open-source code.
  2. A `FEEDBACK.md` file in the repo.
  3. A completed [Uniswap Developer Feedback Form](https://developers.uniswap.org/hackathon-feedback) that includes the link to that `FEEDBACK.md`.
- The README must clearly point to the relevant contracts and lines of code so they can verify the integration.
- **LicenceDesk qualifying path (keep it small):** the Treasury Agent uses the Uniswap API (and, if a testnet pool is usable, one actual swap on Sepolia or Unichain) as a market-price input and/or to convert a test asset. That is separate from the Hedera DeFi action, which still has to happen on Hedera. Do not start a v4 hook unless Saturday still has slack. Confirm the exact testnet and a pool at kickoff.

**Maximum the recommended stack can win (1st place everywhere, not a forecast):**
- Hedera 1st in both Classic tracks ($4k + $4k), Uniswap Classic 1st ($1.5k), ENS 1st ($2k), plus the Finalist prize of 250 USDC and $10k AWS credits.

---

## 2. Project: LicenceDesk

**Idea A is locked.** A small fleet of agents, each with an ENS subname under `licencedesk.eth` on Sepolia, sells deal and data-licence pricing over x402 on Hedera, and runs its own books.

- **Quote Agent (`quote.licencedesk.eth`):** sells priced quotes for a data licence or a small deal behind an **x402 paywall**, settled in HBAR or USDC on Hedera testnet through the Blocky402 facilitator. A quote covers a fair price range, suggested licence terms and the reasons behind them.
- **Comps Agent (`comps.licencedesk.eth`):** sells comparables over x402, which the Quote Agent pays for as an input.
- **Paying for its own inputs:** the Quote Agent also pays for model inference from a paid endpoint over x402.
- **Treasury Agent (`treasury.licencedesk.eth`):** watches the desk's balance and makes the DeFi moves. It converts revenue, keeps an operating float, adjusts list prices as margins change, and shuts down gracefully when funds run low. Guardrails: spending caps, and human approval above a set amount. One Hedera DeFi action (for example on SaucerSwap) is logged to HCS. Separately, it reads Uniswap prices (and optionally swaps on a Uniswap testnet) so the Uniswap pick is real, not decorative.
- **Records on HCS:** every revenue and cost event, and every decision, goes on an HCS topic. That gives a public P&L the judges can check on HashScan.
- **Identity:** ENS text records (ENSIP-26 `agent-context` and `agent-endpoint[mcp]` / `[a2a]` / `[web]`) publish what each agent sells, how to reach it, its price, and which asset and chain it wants to be paid in. They also link to its ERC-8004 or HCS-14 identity.
- **Live dashboard:** a public Vercel page with the fleet, its live P&L, and a "hire this agent" flow that other hackers' agents can call. This is the live demo link ENS requires.

**Why it suits Sam:** it reuses his domain (deal pricing and licensing economics) and his CFO angle that an agent is a business with books, without reusing any old code. It's finance and agent tooling, with nothing about mining.

**Main risk:** Hedera Most Profitable needs **revenue from counterparties other than the builder**.
- **Fix:** list the desk in the ETHGlobal Discord from Dec 3 as a paid MCP and x402 service for other teams' agents, at very low testnet prices. Publish an `agent-context` record that other agents can read. Paying ourselves from our own wallets doesn't count.

### ENS name check (read-only, Dec 1 late morning ET) — do not register until after kickoff

Checked on the **live Sepolia ENSv2** set that the ENS app actually uses. Confirmed by reading `ROOT_REGISTRY()` on the Universal Resolver proxy `0xeEeEEEeE14D718C2B47D9923Deab1335E144EeEe`, which returned `0xB458D6a3a77919449d03e7A6903C26827c1eC43f` (the set published on [docs.ens.domains/learn/deployments](https://docs.ens.domains/learn/deployments/)). Older Sepolia ENSv2 deployments still have code and will answer `isAvailable`; ignore them.

| Item | Value |
|---|---|
| ETHRegistrar | `0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3` |
| ETHRegistry | `0xD4eBcbBdF463C9c45784603Db0dDD499BC44A8B4` |
| StandardRentPriceOracle | `0x8196665D4ca7488B6474a9EC8E7d2719FB42263A` |
| MockUSDC (freely mintable) | `0x240b0316df57887dbbe58b586508b19e633a14aa` |
| `licencedesk` | **Available.** `isAvailable()` is true; registry `getState` status `0` (AVAILABLE), no owner. |
| `cubiczan-licence` | Also available; not needed. Backup only if `licencedesk` is taken at registration time. |
| 1-year rent (5+ character name) | **8.000021 MockUSDC** (`getRegisterPrice` returned base `8000021` units at 6 decimals, premium `0`). Official rate is **$8 / year**. Same figure in official Circle Sepolia USDC. Rent is **not** charged in Sepolia ETH. |
| Agent wallet | `0x2033C83b15d05E13eF93dB9c5f2FbEDF3B908466` holds **0.05 Sepolia ETH**. Sepolia `gasPrice` was ~26 wei at the check, so 0.05 ETH is far more than enough for gas (commit, register, approvals, subnames, records). Mint MockUSDC for the rent; do not spend the 0.05 ETH on rent. |

Register from the Sepolia app ([sepolia.app.ens.domains](https://sepolia.app.ens.domains/)) or the script outlined in `PREP.md`, **after Dec 3 12:00 PM ET**. Re-check `isAvailable('licencedesk')` immediately before the commit, in case someone else takes it during the event.

---

## 3. Stack

| Layer | Choice |
|---|---|
| Chains | **Hedera testnet** for x402 payments, HTS and the HCS ledger, with a mainnet stretch only if Sam approves it. **Ethereum Sepolia** for ENSv2 names and, if needed, a Uniswap testnet swap. Optional Unichain if the Uniswap API or a pool is easier there. |
| Payments | x402 v2: `@x402/fetch`, `@x402/core`, `@x402/hedera` (ExactHederaScheme with `setSpendControls` caps). **Blocky402** hosted Hedera testnet facilitator (MIT, no API key). |
| Hedera SDKs | `@hashgraph/sdk`, **Hedera Agent Kit JS**, Scaffold HBAR templates, Hedera Skills. HCS for the ledger and audit topics. HCS-14 or ERC-8004 for identity. SaucerSwap for the Treasury Agent's Hedera DeFi action (confirm testnet support on Dec 3). |
| Uniswap | Uniswap API first; one swap on a documented testnet if a pool exists. `FEEDBACK.md` plus the [developer feedback form](https://developers.uniswap.org/hackathon-feedback). README citations to the exact integration lines. |
| ENS | Live Sepolia ENSv2 contracts above (Permissioned Registry and Resolver, Enhanced Access Control), `ensdomains/ens-cli`, viem. ENSIP-26 agent records, ENSIP-28 name-owned accounts, ENSIP-31 payment preferences. |
| Agent framework | TypeScript and Node 22. Hedera Agent Kit tools wrapped as an **MCP server** for each agent, plus a simple A2A JSON endpoint. LLM called through a paid endpoint so the cost shows in the ledger. |
| Hosting | **Vercel** (Cubiczan account) for the Next.js dashboard and x402 API routes, giving the live link ENS requires. Long-running treasury loop on **AWS** (Cubiczan credits; Lambda with EventBridge, or a small App Runner service) or Vercel Cron. |
| Dev | New public repo in GitHub org **Cubiczan**, created **after Dec 3 at 12:00 PM ET**. Free-Pi (`npx -y free-pi-cli@latest`) as an extra coding agent. Specs and prompts committed in `/specs` and `/docs/ai-usage.md`. |

---

## 4. Day-by-day plan (Dec 3 12:00 PM to Dec 6 10:00 AM ET)

About 70 hours of wall clock, with submissions targeted **two hours before** the hard 12:00 PM ET deadline. Sleep 11:00 PM–7:00 AM both nights. No project code before Thursday 12:00 PM ET.

**Before kickoff (now through Thu 12:00 PM, no project code):**
- Finish faucets and Discord (see `PREP.md` and open decisions below).
- Re-read Hedera, ENS, Uniswap and x402 docs.
- Attend the **10:00 AM ET** brainstorm / team formation on Dec 3 to find agents that might pay us.
- At 12:00 PM, watch the opening and start the repo, not before.

### Thursday Dec 3 — foundation and first paid loop

| Time (ET) | Work |
|---|---|
| 12:00–1:00 PM | Opening ceremony. Recheck the prizes page. Create the public Cubiczan repo. Commit the spec, architecture, economic model and `ai-usage.md`. First scaffold commit. |
| 1:00–2:00 PM | Keep scaffolding (agents, env, README skeleton). |
| 1:30 PM | Second team-formation session. Pitch "LicenceDesk buys and sells over x402" to find counterparty agents. |
| 2:00–5:00 PM | Hedera accounts for the three agents. Create HCS ledger and audit topics. Wrap the Agent Kit as MCP tools. |
| 5:00–8:00 PM | x402 paywall on the Quote Agent (Vercel route with Blocky402). Comps Agent endpoint. First paid call between our own agents (a test only, not counted as revenue). |
| 8:00–10:00 PM | Ledger writer: every payment in or out goes to HCS. Show HashScan links. |
| 10:00–11:00 PM | Buffer. Push. Fill in the README skeleton. |
| 11:00 PM–7:00 AM | Sleep. |

### Friday Dec 4 — quotes, ENS names, feedback, Treasury

| Time (ET) | Work |
|---|---|
| 7:00–10:00 AM | Quote logic: an LLM call that pays for its own inference, comps data and a structured quote. Dynamic pricing based on balance and margin. |
| 10:00 AM–1:00 PM | **ENS (after a fresh `isAvailable` check):** register `licencedesk.eth` on Sepolia from the agent wallet, then `quote`, `treasury` and `comps` subnames. Set ENSIP-26 / payment-preference records. Resolve them live in the dashboard with no hard-coded values. |
| 1:00–2:00 PM | **Feedback session.** Demo the paid quote flow and the ENS lookup. Note what judges ask. |
| 2:00–6:00 PM | Treasury Agent: guardrails (caps, an approval threshold), a decision loop on live price data, and one real DeFi action on Hedera testnet with the decision logged to HCS. Start the Uniswap API price feed here if the Hedera action lands early. |
| 6:00–8:00 PM | Post the desk in Discord as a paid service. Publish the MCP endpoint. Help the first outside agents call it. |
| 8:00–10:00 PM | ENS Enhanced Access Control: the Treasury Agent may edit only its own price record. ERC-8004 or HCS-14 identity link. |
| 10:00–11:00 PM | Buffer and commits. |
| 11:00 PM–7:00 AM | Sleep. Keep the desk running if an outside payer might call overnight. |

### Saturday Dec 5 — dashboard, Uniswap, video

| Time (ET) | Work |
|---|---|
| 7:00–11:00 AM | Next.js dashboard: the fleet's ENS profiles, live P&L from HCS, the decision log, and a "hire agent" button. Deploy to Vercel (the live demo link). |
| 11:00 AM–2:00 PM | **Uniswap pick:** integrate the Uniswap API (and one testnet swap if a pool is available). Add `FEEDBACK.md`. Note the exact files and lines in the README. Leave the feedback form until Sunday morning, when the repo URL is stable. |
| 2:00–4:00 PM | Graceful shutdown and price rises when the balance runs low. Optional mainnet stretch with a tiny real payment, only if Sam approves the funds. |
| 4:00–6:00 PM | End-to-end test on the live URL with no hard-coded values. Fix bugs. Confirm ENS resolution, HashScan links, one outside payment if it has arrived, and the Uniswap integration. |
| 6:00–8:00 PM | README: setup, architecture diagram, economic model, decision logic, new-vs-reused section, AI usage, Uniswap line citations, screenshots. |
| 8:00–11:00 PM | Script and **record the 3:30 demo video**. Show earning, spending, the Hedera decision and action, the Uniswap use, and a live ENS lookup. |
| 11:00 PM–7:00 AM | Sleep. Keep the desk running overnight so it can earn from outside agents. |

### Sunday Dec 6 — submit by 10:00 AM ET

| Time (ET) | Work |
|---|---|
| 7:00–8:30 AM | Export the final ledger with HashScan links. Put screenshots in the README. Edit the video. File the Uniswap Developer Feedback Form with the `FEEDBACK.md` link. |
| 8:30–10:00 AM | Fill in the ETHGlobal submission: Finalist plus the 3 locked partner picks (Hedera, Uniswap Foundation, ENS), a short note on each sponsor's tech, and feedback. Attach the live URL and the video. |
| **10:00 AM** | **Target time to submit.** |
| 10:00 AM–12:00 PM | **Hard buffer.** Final check of the live URL, ENS resolution and the video link. **Deadline at 12:00 PM ET. No late entries.** |

After submitting: keep the agents running for async judging (Dec 6, 3:00 PM ET) and live judging (Dec 7, 12:00 PM ET). Rehearse the 4-minute demo and the 3-minute Q&A. Keep Mon Dec 7 free.

---

## 5. Submission checklist

**General**
- [ ] Public repo in Cubiczan, created after kickoff, with steady commits (no huge single commit)
- [ ] README with setup, architecture, economic model, decision logic, a "what's new vs. libraries/boilerplate" section, Uniswap line citations, and **screenshots**
- [ ] `/docs/ai-usage.md` (which tools, which files) and `/specs` with all prompts and planning files
- [ ] **Demo video of 2-4 minutes** (aim for 3:30, which also fits Hedera's 5-minute cap). Show earning, spending, the decision, the Hedera action, the Uniswap use and the ENS lookup.
- [ ] Live demo URL on Vercel
- [ ] Opt in to Finalist judging. Pick Hedera, Uniswap Foundation and ENS, each with an integration note and feedback.

**Hedera**
- [ ] Each agent has its own Hedera account. At least one payment received **from an outside counterparty** for work done.
- [ ] At least one input paid for (data or inference) through x402
- [ ] Revenue and cost ledger for the demo period, with HashScan links. Ledger on HCS for extra points.
- [ ] At least one DeFi action decided and executed on Hedera. Guardrails and the HCS audit trail shown.
- [ ] ERC-8004 or HCS-14 identity (extra points)

**ENS**
- [ ] Parent `licencedesk.eth` and subnames `quote`, `treasury` and `comps` registered on Sepolia (mainnet only with Sam's OK) and resolving
- [ ] ENSIP-26 records set and read live by the app, with no hard-coded values
- [ ] Live demo link included (a video alone doesn't qualify)

**Uniswap Foundation**
- [ ] Real integration of the Uniswap API and/or a testnet swap, cited by file and line in the README
- [ ] `FEEDBACK.md` in the repo
- [ ] [Uniswap Developer Feedback Form](https://developers.uniswap.org/hackathon-feedback) submitted, including the `FEEDBACK.md` link

---

## 6. Open decisions for Sam

Resolved this morning: build LicenceDesk (Idea A); third partner pick is Uniswap Foundation; parent name is `licencedesk.eth` on Sepolia.

Still open:

1. **Sign-ups and funding (each one needs your OK if it isn't already done):**
   - Hedera testnet faucet for `0x2033C83b15d05E13eF93dB9c5f2FbEDF3B908466` (see `PREP.md`).
   - Join / connect ETHGlobal Discord from the Hacker Dashboard, to find outside paying agents.
   - Use sam@impactquadrant.info wherever sam@cubiczan.com already has an account.
2. **Wallet:** the agent wallet is funded with 0.05 Sepolia ETH and is testnet-only. Confirm we register `licencedesk.eth` from that wallet after kickoff, rather than from your daily wallet.
3. **Mainnet stretch:** spend a tiny amount of real HBAR or ETH for bonus points? This is outside the free-credits rule, so it needs your explicit OK. Default is testnets only.
4. **Finalist opt-in:** you need to be available for live judging on Mon Dec 7 at 12:00 PM ET.

