# ENS name check at build time

Author: Sam Desigan, CFO. Read live from the Sepolia ETHRegistrar
`0xf633e7fc17e2bbe0d0965d18ec1821dcb754a3d3` on 3 December 2026, after kickoff.

| Label | isAvailable | One-year base rent |
|---|---|---|
| licencedesk | false | n/a, the name was taken between the 1 Dec check and kickoff |
| cubiczan-licence | true | 8.000021 MockUSDC |

The plan named `cubiczan-licence` as the backup if `licencedesk` was gone. The desk default is now `ENS_PARENT_NAME=cubiczan-licence.eth`. Subnames are `quote`, `treasury` and `comps` under that parent. Set the env var back only if the original label becomes available again.

`getRegisterPrice(label, duration, paymentToken)` takes the MockUSDC address as the third argument. A price call on an unavailable label reverts.

## After registration, 3 Dec 2026

`cubiczan-licence.eth` was registered to the agent wallet at 18:31 ET (register tx `0x81175bf07a59a65bd418b01e6f6fbe1eefdea963bfeab8ec7ed5cbe2b2747b11`). The subnames `quote`, `treasury` and `comps` are registered in the parent's UserRegistry `0xacFBd148A7891e46e22FC75AFAdd2d5801Abe894`. Records live on the per-account Permissioned Resolver `0xeF4Ad962301B10F40AC0fE23985f2f3db77931f8`.

`licencedesk.eth` is held by the same agent wallet: it was registered on 2 Dec before kickoff, which is why it showed as taken. Sam chose `cubiczan-licence.eth` on 3 Dec.
