# G1's ground paint, judged (28 December)

Every view was played plain and with `-nopaint all`. A sub-agent took the first look (`look/paint.md`, not committed); what is written here I saw myself. Moss and foam got new views (`probe4.txt`), because the list's moss views have no bare rock and two of its three foam views no shore.

| Paint | Verdict | Mend for the next pack |
| --- | --- | --- |
| moss | Stays. Very good on the sect's peaks and at Cloudpiercer: 10 to 36% of the picture. The stone needles of the Foothills carry none | none needed; put `moss-sect-2`, `moss-cloud-2`, `moss-cloud-3` in place of the old moss views |
| stone | Stays. Cracks and plates instead of drawn-out streaks | none |
| mud | Stays. A wet dark belt in the Fens | none |
| ruts | Stays. Cart tracks on earth roads | The green strip between them is too strong in rain, and it also grows on Pearlhaven's sand beach, where it does not belong |
| coral | Stays for the reefs, which have their colours now. **But** the clear water covers all Pearlhaven's harbour: the turquoise is gone, and with the foam gone too one hardly sees where the water begins | Keep the water's own colour in shallow water over plain sand, or keep the clear water to the reefs |
| foam | Stays. The white double line along beaches and round the lighthouse is gone. In the Fens and at Pearlhaven almost nothing is left, and the water's jagged edge shows | A little more of it at the very edge |
| banks | Changes little that one can see. Does no harm | none; the views `banks-willow` and `banks-drop-down` look at a tree |
| drifts | Not seen by eye in any view, though two of three pass by number | Stronger, or out |
| lawns | Do not reach Azure and Willowmere; mended (`g1-lawns`) | judge again |

None of this is worth holding G1 up for.

## The four mends, for the next pack

Ready as patches from prep-code (`0bc75b16`): `g1-reef-water`, `g1-shore-edge`, `g1-ruts-grass`, `g1-drifts-seen`; with the six of `FAULTS.md` that makes ten. Not compiled in Unity and not run in the game. When they are packed:

- look at the harbour (`coralno-pearl`, which must not change), `foam-pearl`, `mud-fens`, `ruts-pearl`, `ruts-willow-rain`, and the drifts (`drifts-open` is a guessed place). If the drifts still cannot be seen, take `drifts` out of `Names`;
- cost: `-paintcost coral` at `coral-above`, `-paintcost ruts` at `ruts-willow`. `cost.sh scenes` takes the same two on G1, to compare with;
- known and left: the lighthouse's foot shows as tall see-through blocks over the reef; grass may grow between tracks on Leviathan's dark sand.
