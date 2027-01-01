# SET 10: what World-e10 would hold

Kunlun and the Venom Jungle are each built once in it. Begun on 1 January with the kit pieces; the expansion orders the rest.

## Before any land is built

| What | For | How |
|---|---|---|
| `horn-post-beast-hoop` (structures): `hornPost`, `beastHoop`, two new small models | Hornfold in Kunlun (E309.play), the Beast Track in the Venom Jungle (E223.1a); the patches that name them are ex-lands-2's | apply `prep/faults/horn-post-beast-hoop.patch` (main, da10f9bd8), run `take.mjs` of the folder `kit-for-e10` (coordinator's side-session notes) on `art/models/steam/kit`, import the two. Built and looked at in Blender, not in the game |

## The lands of ex-lands-2, after the pieces

| Patch | Land | Waits for | What is built anew |
|---|---|---|---|
| `e10-kunlun-hornfold` | Kunlun | `hornPost`, `lowWallDry` | the land, plans, engine |
| `e10-jungle-halls-and-hoops` | Venom Jungle | `beastHoop`, six `court...` pieces | the land, plans, engine |
| `e10-jungle-fernwater-jetty` | Venom Jungle | nothing | plans, engine |
| `e10-coast-pond-and-pier` | Leviathan Coast | nothing | the land (Dewfield's pond), plans, engine |
| `e10-isles-goldsteps-pier` | Thousand Isles | nothing | plans, engine |

In this order; all five go on one after another (tried on a copy of the tip, 1 January). The last three share a test and go on together.
