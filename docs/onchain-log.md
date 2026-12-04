# On-chain log, 3 December 2026

Author: Sam Desigan, CFO. Testnets only: Ethereum Sepolia and Hedera testnet. No mainnet transaction was sent.
All ENS and Uniswap transactions were signed by the testnet agent wallet `0x2033C83b15d05E13eF93dB9c5f2FbEDF3B908466`. Times are America/New_York (ET).

## ENS on Sepolia: parent `cubiczan-licence.eth`

The agent wallet also owns `licencedesk.eth`, registered on 2 Dec before kickoff. Sam chose the backup `cubiczan-licence.eth` on 3 Dec, so that is the desk's parent.

| Step | Transaction | Time (ET) |
|---|---|---|
| Approve MockUSDC to the ETH registrar | [0x072ae9dd…9833](https://sepolia.etherscan.io/tx/0x072ae9ddde1eafc27a479275d4633073cebc964810b9793e54697d1adc6f9833) | 18:29:36 |
| Commit | [0x102e0c21…8081](https://sepolia.etherscan.io/tx/0x102e0c211515a6a31eaeab94a7578c3b2c6604fd4ffa6db46d490f3002758081) | 18:29:48 |
| Register (28 days, expires 31 Dec 2026 23:31 UTC) | [0x81175bf0…7b11](https://sepolia.etherscan.io/tx/0x81175bf07a59a65bd418b01e6f6fbe1eefdea963bfeab8ec7ed5cbe2b2747b11) | 18:31:36 |

Rent paid: 0.613701 MockUSDC for the 28-day minimum duration.

## ENS subnames `quote`, `treasury`, `comps`

The name was registered with the shared `PublicResolverV2` (`0xdC4a…386F`). That resolver only authorises names that are in the ENSv1 NameWrapper, so `setText` on it reverts for this name. The fix follows the ENSv2 pattern:

- Deploy a per-account Permissioned Resolver through the Verifiable Factory: `0xeF4Ad962301B10F40AC0fE23985f2f3db77931f8`, [0x2198be4e…6d80](https://sepolia.etherscan.io/tx/0x2198be4e8e3a223ee5687ffd98c843f0e8b0beb2ea4848f1db31b7d5f7446d80), 18:33:36.
- Deploy a UserRegistry for the subnames: `0xacFBd148A7891e46e22FC75AFAdd2d5801Abe894`, [0xee579df6…167e](https://sepolia.etherscan.io/tx/0xee579df6500fad25db326893f62336bf715125d393f126b49779552a7a4e167e), 18:34:00.
- Point the parent at the new resolver, [0xda60dcde…c243](https://sepolia.etherscan.io/tx/0xda60dcde899d1b2a02ccced1df702fe8234247bc30cfe21eb66d96d7655bc243), 18:34:24, and at the subregistry, [0x5c6d66c7…c694](https://sepolia.etherscan.io/tx/0x5c6d66c7db222a725b0e13a065736830b538dfdb3def18cea4a5d5da094bc694), 18:34:36.
- Set the subregistry's parent pointer, [0x75b2f47c…3241](https://sepolia.etherscan.io/tx/0x75b2f47c7b731e34d704c905c7342ecdab04aa92bd3a10e2b00a9c65f3073241), 18:34:48.
- Register `quote`, [0x5484694b…81e5](https://sepolia.etherscan.io/tx/0x5484694b6636d1e44277c9f988af9eada634464687281246db9f99e0358981e5), 18:35:00.
- Register `treasury`, [0xaf11f7e2…7ded](https://sepolia.etherscan.io/tx/0xaf11f7e2a96030a105e1fa4cbbc617f4cb27ef78c4cae62b4e35e3a758e67ded), 18:35:36.
- Register `comps`, [0xbf99a6a0…34cb](https://sepolia.etherscan.io/tx/0xbf99a6a0a937c81dcfbd0e03286b568d9f484f3e9157d7da1ca2b0538e8534cb), 18:35:48.

## ENSIP-26 and ENSIP-31 records

`npm run ens:records` wrote the records but, in that run, did not wait for receipts, so two of its transactions collided on the nonce (`replacement transaction underpriced`). A follow-up pass sent only the missing records one at a time and waited for each receipt. The script now waits for each receipt before the next write. Read back through the universal resolver, all three subnames now have `agent-context`, `agent-endpoint[mcp]`, `agent-endpoint[a2a]`, `agent-endpoint[web]`, `description` and `url`. `quote` also has the ENSIP-31 `payment-preference` data record.

- First record, `quote` `agent-context`: [0x9f872f1c…bd5](https://sepolia.etherscan.io/tx/0x9f872f1c91d9931be646e1edd806e923251a4f3ec315c046a253ef8080049bd5)
- `quote` `payment-preference`: [0x5b78b5b0…b658](https://sepolia.etherscan.io/tx/0x5b78b5b0173b835c3a76ba47a8039b8c0836a0de5122eb8e1b182457f958b658)
- Follow-up `comps` `description`: [0x892a36e0…a6](https://sepolia.etherscan.io/tx/0x892a36e04d55ea52d5c41837a3d2eaab146e17fd31c0a2c7db9a3f3464079ca6)
- Follow-up `comps` `url`: [0xd572a205…f7fb](https://sepolia.etherscan.io/tx/0xd572a205c9cdd798fada5e0a8b50e98b649ca26eff9251e1f6f7842c6cc9f7fb)

The endpoint records first pointed at `http://localhost:3000`. They were rewritten to https://licencedesk.vercel.app on 3 Dec after the Vercel deploy (see below).

## Hedera testnet

The Hedera faucet could not be used from this machine. The web faucet and the Faucet API at `portal.hedera.com` both return a Cloudflare challenge, and the Faucet API also needs a Portal personal access token. The operator is the hollow account that was auto-created for the agent wallet earlier, `0.0.11685850`, which held 10 HBAR.

- `hedera:setup` ran with `HEDERA_INITIAL_HBAR=3`. It created `0.0.11720510` and `0.0.11720511` with 3 HBAR each, then failed on the third account with `INSUFFICIENT_PAYER_BALANCE`. The script prints the new keys only at the end, so the keys for those two accounts were lost. Their 6 HBAR cannot be spent. Each account creation cost about 0.985 HBAR in fees.
- Ledger topic (revenue and cost): [0.0.11720515](https://hashscan.io/testnet/topic/0.0.11720515)
- Audit topic (treasury decisions): [0.0.11720516](https://hashscan.io/testnet/topic/0.0.11720516)
- Outside payer for the toll: `0.0.11720524`, funded with 0.3 HBAR from the operator.

The quote, treasury and comps roles all use the operator `0.0.11685850`. The x402 exact scheme rejects a payment whose payer is also the payee (`invalid_exact_hedera_payload_amount_mismatch`), so the toll was paid from `0.0.11720524`. That payer is still ours, so the payment is tagged `counterparty: self-test` and is not qualifying revenue.

- Settled x402 toll, 0.001 HBAR from `0.0.11720524` to `0.0.11685850`, fee payer Blocky402 `0.0.7162784`: [0.0.7162784-1796341210-681737496](https://hashscan.io/testnet/transaction/0.0.7162784-1796341210-681737496), 18:40:17. The quote response returned HTTP 200 with `paid: true`.
- Revenue line on the ledger topic: sequence 1, 18:40:16.
- Treasury decision on the audit topic: sequence 1, `hold`, 18:40:39. The treasury float was about 0.34 HBAR, under the 10 HBAR minimum float, so no SaucerSwap swap was signed at that time.
- To let quotes run at all, the local `.env` sets `TREASURY_SHUTDOWN_TINYBARS=10000000` (0.1 HBAR) instead of the default 2 HBAR. The committed defaults are unchanged.

## Uniswap on Sepolia

- SwapRouter02 `exactInputSingle`, 0.0001 ETH to 4.713158 USDC: [0xb7a249da…348c](https://sepolia.etherscan.io/tx/0xb7a249daa95da0ba756a3873a0875dfe4c68d4cceff207a90e7bb08f45e6348c), 18:40:48, status success.

The Hedera faucet later sent 10 HBAR to operator `0.0.11685850`, bringing the balance to about 10.34 HBAR. No faucet transaction id was shown.

## SaucerSwap on Hedera testnet

`npm run treasury:act --execute --approve` at 18:45 ET. The 10 HBAR minimum float was left as the committed default. The balance was just above that floor, so the size was cut to the room left (0.32955918 HBAR), which is still above the 0.1 HBAR minimum trade. The local `.env` float was not lowered.

- Audit topic [0.0.11720516](https://hashscan.io/testnet/topic/0.0.11720516) sequence 2 is a preview `convert` of 0.33706197 HBAR, written when the decision was printed without `--execute`.
- Audit topic sequence 3 is the signed decision: `convert` 32,955,918 tinybars (0.32955918 HBAR), 18:45:15 ET.
- SAUCE token associate: [0.0.11685850-1796341511-815196249](https://hashscan.io/testnet/transaction/0.0.11685850-1796341511-815196249), 18:45:16 ET.
- SaucerSwap exact-input swap, status SUCCESS: native id [0.0.7314364-1796341512-009317740](https://hashscan.io/testnet/transaction/0.0.7314364-1796341512-009317740), EVM hash [0x8d95beb4…0397](https://hashscan.io/testnet/transaction/0x8d95beb4e16aeee1f36e7cc425b2d6200238f9541bd886628e6c867914600397), 18:45:17 ET. 0.32955918 HBAR in, 15.895878 SAUCE received (token `0.0.1183558`).
- Cost line on the ledger topic: sequence 2, 18:45:17 ET.

After the swap the operator held about 8.693 HBAR and 15.895878 SAUCE.

## Live deployment

The desk is at https://licencedesk.vercel.app, on the Cubiczan Vercel team, with Deployment Protection (SSO) turned off so the page is public. Production uses the committed treasury defaults. `HEDERA_TREASURY_KEY` and `AGENT_ETH_PRIVATE_KEY` were not set on Vercel, so a public `POST /api/treasury/act` cannot sign a swap. The operator key is set so a paid quote can write the HCS ledger.

Checked at 21:58 ET on 3 Dec 2026:

- `GET /` returns 200 and the LicenceDesk page. No authentication wall.
- `GET /api/quote?dataset=trade-tape&records=1000` returns 402 with a `PAYMENT-REQUIRED` header for the exact scheme on `hedera:testnet`, amount 100000 tinybars, asset `0.0.0`, payTo `0.0.11685850`, fee payer `0.0.7162784`.
- `GET /api/comps?dataset=trade-tape&records=1000` also returns 402.
- `GET /api/markets` and `GET /.well-known/agent.json` return 200. The agent card endpoints are the live URL.

Uniswap feedback to submit: https://github.com/Cubiczan/licencedesk/blob/main/FEEDBACK.md

The first production deploy accidentally included the local `.env` (the CLI upload did not honour `.gitignore`). A `.vercelignore` was added, the app was redeployed without that file, and the first deployment (`dpl_GKZbBj21tbon8ZbFFa9eDiMMTxaF`) was deleted. The keys are testnet-only. Source was only visible to the Cubiczan Vercel team during the few minutes that deploy existed.

## ENS records pointed at the live URL

`npm run ens:records` with `PUBLIC_BASE_URL=https://licencedesk.vercel.app`, 21:58–22:02 ET on 3 Dec. Each write waited for a successful receipt. Read back through the Sepolia universal resolver and through `GET https://licencedesk.vercel.app/api/fleet`, all three subnames now have `url`, `agent-endpoint[web]`, `agent-endpoint[mcp]` and `agent-endpoint[a2a]` set to the live origin.

Endpoint writes (all status success):

| Name | Key | Transaction | Time (ET) |
|---|---|---|---|
| quote | agent-endpoint[mcp] | [0xeb52236a…d9fc](https://sepolia.etherscan.io/tx/0xeb52236a10535796dfda27e9c061b98e0751f6fd82953aefa8ee402e3866d9fc) | 21:58:48 |
| quote | agent-endpoint[a2a] | [0x41f2a59f…7801](https://sepolia.etherscan.io/tx/0x41f2a59f89c1eeba2b35a7599dec3b29302fe80ca3d8670c70c89c009d8e7801) | |
| quote | agent-endpoint[web] | [0xb7347b37…e7db](https://sepolia.etherscan.io/tx/0xb7347b370f5fa041545771ffc44bd8767d134f15a9afc7c3ce655b8874e4e7db) | |
| quote | url | [0x397e5db4…2dbc](https://sepolia.etherscan.io/tx/0x397e5db426e0fb009a1349e58229073b216b855b6ffd1a1e6b1d5e5f12ba2dbc) | |
| treasury | agent-endpoint[mcp] | [0x1f11b94b…bc7f](https://sepolia.etherscan.io/tx/0x1f11b94b1afeef6202a604fd352be36debd14c91a4e980716e075fc5f919bc7f) | |
| treasury | agent-endpoint[a2a] | [0x675afab7…8d79](https://sepolia.etherscan.io/tx/0x675afab7b26fac9b92274adfa161d001bea0841d8f04d464c85479cf626a8d79) | |
| treasury | agent-endpoint[web] | [0x6a5095b4…c26c](https://sepolia.etherscan.io/tx/0x6a5095b4878c69baf120bc1537bd7e31bf7152b5aa46b6588b1feff81222c26c) | |
| treasury | url | [0xa16d845a…6716](https://sepolia.etherscan.io/tx/0xa16d845abff86cad80de632d9304cd54688e18e02786344d0eac6702ff346716) | |
| comps | agent-endpoint[mcp] | [0xfb6626dc…f89c](https://sepolia.etherscan.io/tx/0xfb6626dc2159dc8f3a4e3c84f7a52bc0798b1e0987621806b404372b9fcff89c) | |
| comps | agent-endpoint[a2a] | [0x84c6f527…7b26](https://sepolia.etherscan.io/tx/0x84c6f527708eda6f53466a87839cdec4297e2105646f9445f32cb98a61867b26) | |
| comps | agent-endpoint[web] | [0xbea0287e…2949](https://sepolia.etherscan.io/tx/0xbea0287e90bf03496193193cbcf0df28a8ea13a483c321f6cf47217eed132949) | |
| comps | url | [0x93573551…33e6](https://sepolia.etherscan.io/tx/0x935735516bd7b4028f0edfac66085005d8baf80ae0d38c9ba4f2c1305ab533e6) | 22:02:48 |
