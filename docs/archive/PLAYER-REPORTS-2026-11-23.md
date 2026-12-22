# Player reports, 2026-11-21 to 2026-11-23

Discord reports and ideas from the last three days. Bugs are fixed (uncommitted, save 137). The
ideas wait for the owner's picks.

## Fixed

| Report | Who | What changed for the player |
| --- | --- | --- |
| Teleport stops what you are doing | Legion | The array keeps your activity running. Only an invasion defence stops. Walking still pauses everything but meditation, as before. |
| Friends only trade for a plain dish | Legion | A friend's trade, and a companion's "bring me" ask, take any grade of what they love, plainest first. |
| Natal treasure: can't forge or merge, can't let one go | LaughtererOP | A spare copy of your natal treasure can be forged (one spare) or merged (two spares); the bond stays on the copy you keep. A new "Release the bond" button frees a natal slot. |
| Hermit's token, Tear in the Sky, Illusion of the Heart always Fire | LaughtererOP | "Your best Dao" broke ties by list order, and Fire is first. With every Dao level (or all at Unity) it was always Fire. Ties now go to fortune. |
| Same-element devour doesn't raise potency | LaughtererOP | A meal's potency was capped at one meal, so a same-element treasure (worth 2) grew potency no more than ten scraps. It now counts up to two meals. Potency caps (100 / 200) are unchanged. |
| Inheritance said Thunder Body, haul showed Sword Marrow | Inner Sect Janitor Elder | Not lost: the inheritance goes straight to the ring, and the haul line only lists the bag (which had a different Method). The message now says it is already in the ring, apart from the haul. |
| Sanctuary world says its offering isn't made | Aaru | A sanctuary no longer shows a Resume button or asks for an offering. |
| Treatise on the Crafts never refreshes | geprochi | "Keep up" only fired while meditating. A profession bonus is now kept up while you work a profession, and the tick says so. |
| Soul seclusion gives insight, not soul strength | Inirlan | It does pay soul force, a little each day. The page promised the Deep pace for the whole term; without spare Soul Essence you sit Still (40%), which is the gap Inirlan saw. The estimate now counts that, and the exit text says it paid daily. |
| Bloodline purity stuck at 30 | jkr621 | Saves awakened before purity existed were set to 30. Save 137 recounts it from the body road: 20, plus 4 a trial and 2 a stage since Blood Refining (stages counted as bathed, since the save never said). Never lowered. jkr621's case reads 74. |
| Art card shows two different numbers | multi, Atyi | The top line is the art's own figure, the bullet includes mastery. The bullet now says "(560% before mastery)" too. |

Tests: `src/engine/playerReports-2026-11-23.test.ts`, plus additions in `friendship.test.ts`,
`m15.test.ts`, `gearForge.test.ts`.

## Needs the owner

1. **Later art chapters weaker than earlier ones** (Atyi, multi). Done, owner said raise them:
   `src/data/chapterFloor.ts` raises any strike or flurry to the best damage per second of a lower
   realm in its family, never past it (an outlier makes a plateau, not a lifted late game). Same-realm
   arts may still differ. 268 generated arts moved; card figures move with them. Guard test:
   `src/data/chapterFloor.test.ts`.
2. **Retroactive purity counts every stage as bathed.** Generous by design; say if it should count
   only trials.

## Ideas, grouped

**Small quality of life (recommend next)**
- Search box when selling (Adorian). Buying has one already.
- Gift one item to every friend at once (hentaiko).
- Dao ability picker shows each ability's effect, not just its name (Fordal); a loadout summary of
  what a saved set adds up to (Fordal).
- Beast Dao at Unity: say "removes extra hatching requirements" and include Moonlit Bai Ze (hentaiko).
- Seal drop chances shown on dungeons (Atyi).
- Queue body road stages when the items are there (Aaru).

**Pacing and fairness**
- Body trials and Heaven gates: each failure raises the next chance and its cap, so players stop
  save-scumming (Legion). Raise the gate cap from 60% to 75% (hentaiko).
- Faster sect tournament resets (hentaiko's list: Outer monthly in game, Inner and Open daily,
  Elder weekly).
- A master's task after a won spar, so they are not missed while idle (Atyi).
- Soul Essence and Blood Essence on your sect's shelf once Blood Moon Palace is subjugated (Inirlan).

**Bigger features**
- More lifespan burns: tempering, soul, Dao comprehension (lan0306).
- Fortune legacy "Dreamer": pick a root type and an element for rerolls to lean toward (hentaiko).
- Expensive legacy to choose an unlocked body at birth (hentaiko); past bodies stacking in part (Aaru).
- Fusion and deeds for robes and charms, not only weapons (Yul).
- Auction auto-bid with a stone floor; auto trading caravan; choose what your own sect produces;
  auto-attack lower realms (Fordal).
- Combat path levels to 120 (Yul; already planned, low priority).
- House pet that grows into a spirit beast (Dreamare).
- New Daos (Qi, Martial Arts, Wealth, Madness, Limits) and cosmological Daos as an ultimate art;
  more opportunities (Adorian).

**Discussion only**
- Imprint farming by early resets (Xardio vs hentaiko). hentaiko's point holds: wheels need realm 7,
  so spam resets are not optimal. No change suggested.
- Gentle vs Steady circulation: Gentle adds Qi Purity three times as fast (WNGMN05 answered it).
