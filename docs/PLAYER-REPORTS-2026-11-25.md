# Player reports, 2026-11-22 to 2026-11-25

Discord reports and ideas. Bugs are fixed (uncommitted, no save change). The ideas wait for the
owner's picks.

## Fixed

| Report | Who | What changed for the player |
| --- | --- | --- |
| Soul Clarity can't be regained at a full soul | Inirlan | A full soul blocked sitting entirely, so a clouded Sea could never clear before the trial that asks for Clarity. Still Contemplation now runs at a full soul until Clarity is back to 100 (force stays capped; a Deep sit there counts as Still and spends no Essence). |
| "This save is from a newer version", other PC's save not loading | Black Jester | A page not yet updated read the account's newer save as "cloud unreachable" and opened its own older copy to play, which then had to be chosen against the newer one. It now refuses to open that cultivator and says to reload, with a Reload button; found while playing, it puts the cultivator down the same way. Nothing was ever overwritten (writes are conditional). |
| Dao of Life insight doesn't rise from farming | Polite Hoppip | Farming fed only Wood. Harvests (auto-farm too) now feed Wood and Life through the same path every other profession uses. |
| Beyond Peak sound with fine crafts switched off | Legion | The gong added on 11-24 ignored the Chronicle's "Fine crafts" switch. Switched off, there is no gong and no craft banner now. |
| Partner never breaks through | rayquaza | Not reproduced for an ordinary partner. A partner already at their ceiling (a rival partner cannot pass their own cap) kept being offered the breakthrough card, and the lift was banked with nothing to show. The card now comes only when the partner can rise. |
| Five Elements Primordial Sutra has two penalties | Bubacz | It has one: the second "×0.8" was the total (×1.5 × 0.53) printed like another cut. It now reads "…(×0.53), in all ×0.8". |
| Treasure fed 3.4K shows "+0% potency" | Laughterer | A top-rank treasure is born at the potency cap, so feeding can never add potency; the card said +0% beside +108% on a rank 13. It now says "Nothing: born at the cap", and the others say what they grew from. |
| Town plaque lists goods its market doesn't sell | Legion | "What grows here" is the wilds around the town, not the market. It now says so. |
| Tempering or soul starts on the road by itself | WhirlyKing | The queue and the "when nothing is scheduled" choice ignored the road block the buttons obey. On the road they now wait (meditating, as the road allows) and start the moment you arrive. |
| Travelling merchant asks 1.4Qa for a pill | Aaru | The Wandering Alchemist's prices grew ×4 a realm while his goods' worth did not (1.4Qa is his Dao Enlightenment Tea at realm 21). A choice that sells goods is now capped at what a travelling merchant would charge for them: about 458,000 for that tea. Realm 0 prices unchanged; realms 1-3 a little lower (tea 1,280 → about 1,130 at realm 1). |
| Inheritance gave a different scripture | Inner Sect Janitor Elder | Already fixed in 50b442c (11-23): it goes to the ring, apart from the haul. |
| Bloodline purity stuck at 30 / 20 | jkr621, Aaru | Already recounted by save 137 (50b442c). Aaru's 20 at level 10: worth asking whether that save opened after 50b442c. |

## Needs the owner

1. **Farming splits its insight between Wood and Life** once Life opens, as every profession with
   two Daos does. Owner, 2026-11-25: keep the split.
2. **Companions levelling faster while you cultivate together** — you told rayquaza you would do
   this. Not built: it is a balance change. Say how fast.

## Ideas, grouped

**Small quality of life (recommend next)**
- Spirit stones and vitality in the top bar, always visible (hentaiko, Zercal, Bubacz).
- Gear Work's piece list grouped by slot (weapons, robes, charms…) instead of one long list (Adorian).
- Mark scrolls already learned in "The Sect's Own Teachings" (Adorian).
- "Comprehend all" for pending scrolls in the ring (Dreamare).
- Dao picker: "lowest level Dao" as an option when one fills (leandro).
- Dao ability picker shows each ability's effect; a saved set shows what it adds up to (Fordal; also on the 11-23 list).
- Search box when selling; gift one item to every friend; queue Body Road stages (all on the 11-23 list).
- A clarity pill, or "use incense automatically when a stage begins" (Inirlan).

**Pacing and fairness**
- Heaven gate cap +2% per past life that opened that gate, up to 95% (hentaiko); failures raising the next chance (Legion, also on the 11-23 list).
- Secret realms open more often, e.g. 20 minutes every 2 hours (Onionitis). lan0306 points out seals already open one any time, once a day; an auto-run with chosen odds (rayquaza).
- Faster tournament resets; a master's task after a won spar; more lifespan burns (all on the 11-23 list).
- Heaven-ranked treasures (ranks 1-4) may devour crafted treasures, Immortal ones unchanged (Laughterer, Atyi; hentaiko agrees as a stopgap).

**Bigger features**
- Forged gear worth having again after natal treasures: stronger set bonuses rather than weaker natal upgrades (Yul, hentaiko).
- A very rare treasure that remakes your spirit root, rarer for better roots (rayquaza).
- Defending your sect's gate without the 3D walk (Jesus Kistus Amogus).
- Codex keeps every heavenly and immortal treasure you have had, with its stats (Legion).
- Expensive legacy trait to choose an unlocked body (hentaiko, also on the 11-23 list).
- Fewer sidebar entries, grouped with tabs (Jesus Kistus Amogus). hentaiko notes the pages are already long; probably not.
- A town's market could stock some of what grows around it (from Legion's report).
