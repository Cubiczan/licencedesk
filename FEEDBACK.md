# Uniswap developer feedback

Author: Sam Desigan, CFO. Written while building LicenceDesk for ETHGlobal Agentic Markets, December 2026.

The Treasury agent uses two Uniswap surfaces, and they are not equal.

## What we integrated

1. **Uniswap v3 QuoterV2 on Ethereum Sepolia**, called with `eth_call` (no API key). Contract `0xEd1f6473345F45b75F8179591dd5bA1888cf2FB3`. For 0.0001 WETH in, the 0.05% pool against Circle's Sepolia USDC (`0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238`) returned about 4.73 USDC. The Aave faucet USDC was not needed. Code: `src/lib/uniswap/quote.ts` (`quoteWethToUsdc`) and `src/lib/uniswap/sepolia.ts`.
2. **SwapRouter02** `exactInputSingle` for a native-ETH input, value equal to `amountIn`, recipient the agent wallet. Code: `src/lib/uniswap/execute.ts`. This was broadcast on 3 December 2026 from the funded Sepolia test wallet: transaction [`0xb7a249daa95da0ba756a3873a0875dfe4c68d4cceff207a90e7bb08f45e6348c`](https://sepolia.etherscan.io/tx/0xb7a249daa95da0ba756a3873a0875dfe4c68d4cceff207a90e7bb08f45e6348c), status success, 0.0001 ETH in and 4.713158 USDC out, at 18:40:48 ET. See `docs/onchain-log.md`. `npm run uniswap:swap -- --execute` is the command.
3. **Trading API** `POST /quote` at `https://trade-api.gateway.uniswap.org/v1/quote`, chain id 11155111, when `UNISWAP_API_KEY` is set. Code: `quoteTradingApi` in `src/lib/uniswap/quote.ts`. Without a key the desk says so and keeps the on-chain quote. It does not invent an API price.

## What got in the way

- A hackathon integration cannot show a Trading API quote until someone mints an API key. The on-chain quoter was the path that worked on the first try, with a public RPC. A testnet key with a published sample request for Sepolia (token addresses, fee tier, a swapper that needs no Permit2) would let a judge replay the API path without our account.
- It is not obvious which Sepolia USDC has a live pool. Circle's USDC at fee 500 quoted. The Aave faucet USDC is widely copied in examples and was the second candidate. One sentence on the deployments page, next to QuoterV2, naming a pool that currently quotes, would have saved the search.
- SwapRouter02's `exactInputSingle` struct has no deadline. That is correct for this router and easy to get wrong if you copy a SwapRouter (v1) example. The docs I used describe the Trading API in detail and the v3 quoter in less detail. A short "build the same swap without the API" note for Sepolia, with the router address and the struct, would match what the quoter page already does for addresses.
- The Trading API's `/swap` step is the right way to get calldata when a permit is involved. For a native-ETH in, exact-input, single-pool testnet swap, the router call is enough, and the API is extra machinery. That split is fine. Saying it outright would stop people from blocking a demo on an API key they cannot get during the event.

## What worked

The quoter's revert-or-return behaviour was handleable with `eth_call`. A missing pool failed cleanly and the next fee tier was tried. The price the desk shows is that call, not a cached number.

Form to submit with this file: https://developers.uniswap.org/hackathon-feedback
