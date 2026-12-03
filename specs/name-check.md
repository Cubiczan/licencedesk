# ENS name check at build time

Author: Sam Desigan, CFO. Read live from the Sepolia ETHRegistrar
`0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3` on 3 December 2026, after kickoff.

| Label | isAvailable | One-year base rent |
|---|---|---|
| licencedesk | false | n/a, the name was taken between the 1 Dec check and kickoff |
| cubiczan-licence | true | 8.000021 MockUSDC |

The plan named `cubiczan-licence` as the backup if `licencedesk` was gone. The desk default is now `ENS_PARENT_NAME=cubiczan-licence.eth`. Subnames are `quote`, `treasury` and `comps` under that parent. Set the env var back only if the original label becomes available again.

`getRegisterPrice(label, duration, paymentToken)` takes the MockUSDC address as the third argument. A price call on an unavailable label reverts.
