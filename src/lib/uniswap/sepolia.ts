/**
 * Uniswap v3 on Ethereum Sepolia.
 * QuoterV2 and WETH: developers.uniswap.org deployments.
 * SwapRouter02: the documented periphery router on Sepolia.
 * USDC candidates are Circle's official Sepolia USDC and the Aave faucet USDC,
 * tried in that order because pool liquidity moves.
 */
export const UNISWAP_SEPOLIA = {
  chainId: 11_155_111,
  quoterV2: "0xEd1f6473345F45b75F8179591dd5bA1888cf2FB3" as const,
  swapRouter02: "0x3bFA4769FB09eefC5a80d6E87c3B9C650f7Ae48E" as const,
  weth: "0xfff9976782d46cc05630d1f6ebab18b2324d6b14" as const,
  usdc: [
    "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
    "0x94a9D9AC8a22534E3FaCa9F4e7F2E2Cf85d5E4C8",
  ] as const,
  fees: [500, 3000, 10_000] as const,
};

export const quoterV2Abi = [
  {
    name: "quoteExactInputSingle",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "params",
        type: "tuple",
        components: [
          { name: "tokenIn", type: "address" },
          { name: "tokenOut", type: "address" },
          { name: "amountIn", type: "uint256" },
          { name: "fee", type: "uint24" },
          { name: "sqrtPriceLimitX96", type: "uint160" },
        ],
      },
    ],
    outputs: [
      { name: "amountOut", type: "uint256" },
      { name: "sqrtPriceX96After", type: "uint160" },
      { name: "initializedTicksCrossed", type: "uint32" },
      { name: "gasEstimate", type: "uint256" },
    ],
  },
] as const;

export const swapRouter02Abi = [
  {
    name: "exactInputSingle",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "params",
        type: "tuple",
        components: [
          { name: "tokenIn", type: "address" },
          { name: "tokenOut", type: "address" },
          { name: "fee", type: "uint24" },
          { name: "recipient", type: "address" },
          { name: "amountIn", type: "uint256" },
          { name: "amountOutMinimum", type: "uint256" },
          { name: "sqrtPriceLimitX96", type: "uint160" },
        ],
      },
    ],
    outputs: [{ name: "amountOut", type: "uint256" }],
  },
] as const;
