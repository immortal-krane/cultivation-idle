# The 48 secrets as they are today (27 December 2026)

Read-only: code, build reports and check logs. No game, Unity or Blender was run. Nothing here shows a thing moving or making a sound.
Sources: **code** = read in source; **report** = `unity/out/<land>-report.txt` (files dated 23 and 24 December); **pictures** = F1 pack, `unity/out/overhaul/f1/sites/`.

## The same for all 48

- **Learning of it (code):** townsfolk of that land may say its hint, one line per person per real day (`src/steam/folk.ts`). Guards, disciples, stallholders and hosts do not. No map mark and no sign found. 34 also have a side story (`Stories.Book.cs`); 14 have none.
- **Doing it (code):** within 2.8 m of the find or of its standing spot, a prompt names the verb; the use key searches it. Only counts if the save says you are in that land.
- **At the find (code):** a toast (name, text, stones, items), a "Found" banner, a chime, a gold ring on the ground and a chest sound.
- **Afterwards (code):** the model swaps to its searched form (`SecretFind.cs`). No prompt any more.
- **Remembered (code):** per life (`walk.secrets`); rebirth clears it, so it can be found and paid again. With the perk Incense Across Lifetimes it stays found for good. Every life's finds are kept for that perk's bonus. The "all 48" achievement counts what `walk.secrets` holds.
- **Coming back (code):** the searched form, plus a small stack of flat stones beside the spot on a later visit (`Returns.cs`). No new words, no reward. Townsfolk still say its hint.
- **Fits its place:** "yes" is F1's judgement on pictures (`PLACES-REST.md` part 3: 45 fit, 3 weak), not re-looked here. WEAK is theirs. NOT SEEN is new, from one picture each looked at for this table (one angle only).
- **Stands there:** read from `art/blender/steamkit/finds.py` (code), the searched form too. Coordinates: E, N, height in metres (report).

| Land | Secret | Where (report) | Clue (short) | Side story and who or what tells | Fits | Stands -> once searched | Do | Differs |
|---|---|---|---|---|---|---|---|---|
| azureFoothills | azureCairn | -1162, 171, 56 | disciple hid savings high, out of the sect bells’ hearing | – | yes | small stone cairn, purse note -> top off, note lies out | search cairn | as all |
| azureFoothills | azureUrn | 658, 860, 88 | buried in the old pine’s roots before the sect | – (near Patriarch’s Pine) | yes | sealed jar in roots on a mound -> lid off, seed spilt | open urn | as all |
| azureFoothills | azureChest | -463, 726, 10 | fisherman banked money in the water’s bank | – | yes | red lacquer box in mud, hook and line -> lid open, copper hooks | open chest | as all |
| blackwindMarsh | marshBones | -24, -3898, 7 | the marsh keeps its dead furthest out | – | WEAK: open meadow, few reeds | body face down with ring, own reeds -> ring gone | search remains | as all |
| blackwindMarsh | marshUrn | -2285, -3637, -2 | drowned shrine’s offerings stay fresh | – (near Drowned Shrine) | NOT SEEN: no jar in its picture | jar under a stone step, fruit on it -> cloth off the jar | open urn | searched from the shore 28 m off |
| blackwindMarsh | marshCairn | -57, -2628, 14 | Blood Moon scouts cache on the dry high ground | Scout’s Cache: Hei Yao; a seat | yes | low cairn with red-cut stake -> top off | search cairn | as all |
| emberWastes | emberChest | 6101, 87, 177 | first furnace, first hiding place | First Hiding Place: Gao Bai, Wen Shuyi | yes | tin box under firebricks -> lid open, silk out | open chest | model moved 8 m out to the searcher |
| emberWastes | emberBones | 7681, -766, 9 | ash covers prospectors, out toward the mountains | Cut Their Own: townsfolk; Glass Crater | yes | body with pick by a glowing seam -> seam dark, chips | search remains | as all |
| emberWastes | emberCairn | 6306, -1120, 253 | Hundred Pills survey cairns on ridges | Yearly Measuring: Pei Ruolan, giant, pass seat | yes | cairn with banded staff and flag -> top off | search cairn | as all |
| frostpeak | frostHollow | 1045, 2185, 186 | failed talismans in the split pine | Talisman: Kong Jue, Mo Gang, the pine | yes | split limb stuffed with talismans -> two bright ones and crystal gone | reach in | as all |
| frostpeak | frostCairn | 5006, 2725, 207 | ice-walkers leave a cairn atop each climb | Where Cairns End: Bai Luoxue, pass seat | yes | tall cairn, snow, ice staff -> top off | search cairn | as all |
| frostpeak | frostUrn | 3470, 811, 7 | hermit on the peak buried medicine to keep cold | – | WEAK: green forest, one white patch | jar sunk in its own snow, straw -> opened, straws out | open urn | 7 m up, not on a peak |
| leviathanCoast | coastChest | 10174, 168, 0 | storms throw things above the tideline | Third Try: Shang Yinniang; chest holds twice | yes | banded sea chest with weed -> lid open, lock off | open chest | story: two presses say it does not give |
| leviathanCoast | coastUrn | 10724, 786, 2 | the leviathan died guarding something | – (near the Great Jaw) | yes | jar half under a tooth, black sand -> opened, water shows | open urn | as all |
| leviathanCoast | coastBones | 8466, -321, 43 | one hunter made it back to shore | Came Back: townsfolk point the way; ferry seat | WEAK: inland grass | curled body, harpoon, rolled coat -> coat spread out | search remains | 43 m up, 276 m from road |
| soulValley | soulStones | -2792, 2173, 65 | circle has twelve stones, masters count thirteen | Count the Stones: a seat, Hua Mian | yes | hollow standing stone -> a box stands open in it | reach in | moved to the searcher’s side |
| soulValley | soulCairn | -330, 2501, 97 | wailing quieter on the highest ground | – | yes | cairn, hung orchids, sitting stone -> top off, orchids gone | search cairn | as all |
| soulValley | soulUrn | -1986, 3109, 60 | star master studied backward qi at the valley’s edge | Master at the Edge: Xuan Ji, Lin Shou | yes | jar in a half-laid ring of flags -> opened, crystals gone | open urn | as all |
| venomJungle | jungleUrn | 3941, -5315, 77 | idol’s bowl is empty by morning | Where Venom Goes: Tuoba Ye; dusk and dawn at idol | yes | uncovered venom jar at a cracked wall -> a cloth lies by (little change) | open urn | moved to the searcher’s side |
| venomJungle | jungleHollow | 4405, -5653, 73 | Mother Tree gives to the barefoot | Barefoot: Ba Tieshan; seat, no beast | yes | hollow under a root, ginseng -> ginseng gone, cloth out | reach in | moved 21 m to the searcher |
| venomJungle | jungleBones | 6904, -4257, 11 | body cultivator went deep to beat poison | Went Deep: townsfolk; seat above pens | yes | seated body, iron wristbands, scroll -> scroll gone | search remains | 974 m from a road |
| fallenBattlefield | fieldSword | 2057, -3135, 47 | one sword in the grave is not rusted | Unrusted Sword: Wei Zhaoyan; the grave | NOT SEEN: grave’s own swords look bright | one bright sword among four rusty -> cord undone | reach in | searched 9 m off; verb says hollow |
| fallenBattlefield | fieldChest | 3030, -3469, 2 | a dead army’s paymaster | – | yes | iron-bound chest and cart wheel -> lid open, coins | open chest | as all |
| fallenBattlefield | fieldCairn | 696, -3948, 62 | the last banner was carried up the hill | Standard-Bearer: banner; seat | yes | man-length cairn, broken banner staff -> stones moved, basket out | search cairn | as all |
| willowmere | willowUrn | -826, -1637, 3 | first rice bowl set for the Rice Mother | First Bowl: townsfolk; dawn at her feet | yes | stacked bowls and a jar -> jar uncovered | open urn | as all |
| willowmere | willowChest | -2807, -107, 1 | miller trusted the river, not the bank | Mill Grinds: townsfolk; mill at dawn | yes | box sunk in mud, roped to a root -> lid open | open chest | as all |
| willowmere | willowCairn | -1340, 180, 30 | shepherd watched from the only high ground | – | yes | river-stone cairn and crook -> top off, whistle out | search cairn | report: "0 places would do" |
| redDust | customsChest | 3210, -1084, 35 | toll-keeper never handed in the last takings | Last Day: milestone, banners, customs house | NOT SEEN: no trap door in its picture | stone trap door with ring in paving -> slab aside, steps and coin | open chest | searched 5 m off |
| redDust | redDustBones | 2575, -1829, 35 | caravan master’s short cut round the toll fort | – | yes | body against a rock, arrow, purse -> purse open, coins | search remains | as all |
| redDust | redDustUrn | 4120, -1646, 39 | smugglers watched the roads from a hill (Steam wording) | – | yes | jar in a broken crate with salt -> opened, salt spilt | open urn | 570 m from a road |
| kunlun | kunlunHollow | 7985, 964, 203 | gatekeepers hid something in the gatehouse wall | Name Face Down: townsfolk; the gate | yes (wall seen) | length of wall, one stone proud -> stone out, cloth | reach in | searched 5.5 m off |
| kunlun | kunlunBones | 8737, 1515, 6 | one disciple ran instead of leaving his sword | Went Round: cliff; First Step | yes | body, empty scabbard, manual -> manual gone | search remains | as all |
| kunlun | kunlunCairn | 7873, 947, 208 | miners add a stone for each rich vein | Stone for Each: townsfolk | yes | head-high cairn, gold in its foot -> nuggets gone | search cairn | as all |
| mirageSands | sandUrn | 7475, -3121, 27 | queen’s watcher cannot see behind her | From Her Shoulder: townsfolk; seat | NOT SEEN: no urn in its picture | gilded tomb jar in sand -> lid off beside it | open urn | searched 15.5 m off |
| mirageSands | sandBones | 5888, -3704, 38 | man walked to a second oasis | Second Oasis: townsfolk; seat at noon | yes | body in sand with full water skin -> skin lies flat, wet patch | search remains | as all |
| mirageSands | sandChest | 8269, -3033, 0 | robbers hide takings where guards will not look | Same Well: townsfolk, twice (second points) | yes | tied cloth bundle in reeds -> unrolled, loot | open chest | verb says chest |
| thousandIsles | isleChest | 9783, -2884, 0 | pirate who wrote his spot down badly | – | yes | sea chest, black flag -> lid open, coins | open chest | same builder as coastChest |
| thousandIsles | isleUrn | 9475, -2011, 104 | stele cutters left something for those after | Cut Your Own: stele; seat | yes | glazed jar, eight small offerings -> opened, note | open urn | as all |
| thousandIsles | isleBones | 9182, -2957, 1 | pearl diver went to the farthest reef | Diver’s Pearl: townsfolk | yes | body among coral holding a pearl -> pearl gone | search remains | as all |
| ghostlightFens | fenUrn | -3135, -5333, -2 | sunken shrine’s bell; offerings still kept | Service Hours: shrine and seat on still nights | yes | small gilt shrine-box on tiles -> doors open | open urn | found text says on the roof; stands on the floor |
| ghostlightFens | fenHollow | -3040, -4806, 2 | nobody sees where the lamp-maker gets oil | Lamp-Maker’s Oil: Lantern Tree at night | yes | root hollow with oil jars -> inner jars gone | reach in | moved to the searcher’s side |
| ghostlightFens | fenBones | -13, -6556, 1 | do not follow the lights | Lights: townsfolk; south shore seat at night | yes | body, dead lantern, scroll case -> case open | search remains | as all |
| cloudpiercer | peakCairn | 7815, 2365, 118 | pilgrims turning back leave a stone and a thing | – | yes | heap of hundreds of stones, slips -> a gap, cloth out | search cairn | as all |
| cloudpiercer | peakBones | 8926, 1598, 8 | one climbed the cliffs their own way (Steam wording) | No Stair: townsfolk point; sea seat | yes | body under a ledge, ring above -> ring gone | search remains | as all |
| cloudpiercer | peakUrn | 8462, 3044, 110 | monks’ tea leaves come from somewhere | Cup at the Stair: stair-foot stele | yes | jar on a low stand with cups -> uncovered, leaves | open urn | as all |
| southernWilds | wildsHollow | 9565, -5234, 57 | hunters leave a share with the Elder of All Trees | Elder Is Given: seat; the tree | yes (seen, but far) | root hollow with horn, red knots -> horn gone | reach in | searched 20.5 m off |
| southernWilds | wildsBones | 9307, -6092, 64 | a hunter passed the last red cord | Last Red Cord: townsfolk; the cord | yes | seated body, red cord, pack, broken bow -> pack open | search remains | as all |
| southernWilds | wildsChest | 8378, -6787, 1 | tamer sought eggs, left in a hurry by water | Tamer South: townsfolk point; reed seat after | yes | padded egg box, feather lure -> lid open, empty nests | open chest | as all |

## Measured afterwards: the models that are not by the searcher

prep-6-8 read the built lands and set each model against the spot where one stands. 38 of the 45 measured lie 1.4 to 1.5 m from the feet. Seven do not: marshUrn 28.0 m, wildsHollow 20.5, sandUrn 15.5, fieldSword 9.0, kunlunHollow 5.5, customsChest 5.0, coastUrn 4.5. kunlunHollow and coastUrn can still be seen. The four marked NOT SEEN were looked at a second time: at marshUrn, sandUrn and customsChest there is nothing to open in the picture, and at fieldSword all the swords look alike. So the "45 fit" of PLACES-REST.md is too high by five (these four and wildsHollow). The cause and what should change: ledger/MAIN-NEXT-LAND-BUILDS.md, "Seven finds nobody can see where they are searched". Azure's three were not measured.

## Checks that exist

- `sites.txt.log`, E1 and F1: 48 of 48 "PASS secret". This only says one can stand where written and no other secret is nearer. It does not search or look.
- Story checks (E1, as reported in `PLACES-REST.md` part 6) passed every beat of every story, so the 34 with a story have been searched in the game. For the other 14, I saw an in-game search only for azureCairn (not looked for in every log).

## The old audit (18 December): gaps since mended

- Five shared props, unchanged when searched: each now has its own model and searched form (code; the closed forms are in the pictures, the searched forms not looked at).
- Found inside a great landmark, searched at nothing: the model now stands at the searcher's side for emberChest, soulStones, jungleUrn, jungleHollow, fenHollow, fenUrn (report). **Not** for marshUrn, sandUrn, wildsHollow (and fieldSword, customsChest, coastUrn, kunlunHollow, 4.5 to 9 m off; the last two can be seen).
- Only a townsperson's line to go on: 34 now have story beats (code). No sign of return: now stones (code). No moment at the find: now banner, chime and ring (code, not heard).

## What stands out

**Contradictions**
- marshUrn, sandUrn: the prompt shows 28 m and 15.5 m from the reported spot and no jar is in the picture. customsChest: no trap door in the picture. These clash with "45 fit".
- wildsHollow: "Reach into the hollow" shows while the hollow is about 20 m away (picture).
- fieldSword: the clue says every other sword is rusted; the landmark's own swords look bright (picture). The find's four rusty swords were not made out.
- frostUrn: "on the peak", but 7 m up in green forest. coastBones: "back to shore", but inland, 43 m up.
- fenUrn: the found text puts it on the roof; the model was moved to the floor by the searcher.
- jungleUrn: "Open the urn", yet the unsearched jar has no cover and searching only adds a cloth beside it (code).
- jungleHollow: "barefoot", but nothing asks for it (the story's seat only asks you to have no beast).
- Verbs against models: fieldSword (a sword) "reach into the hollow"; sandChest (a bundle) and customsChest (a trap door) "open the chest".
- willowCairn: the report says "0 places would do" for it, then lists a spot at 30 m, for a clue that says the only high ground.
- After a rebirth in the same sitting, a searched model may stay open and the stones stay until the land is left (read in `SecretFind.cs` and `Returns.cs`, not tried).

**Repeats**
- Kinds: 9 cairn, 12 urn, 9 chest, 11 bones, 7 hollow.
- Six cairns share one stack-of-stones shape with small extras; jungleHollow, fenHollow, wildsHollow share one root hollow; coastChest and isleChest one sea chest.
- Clues alike: azureChest and willowChest (money not in the town's bank); azureCairn (hidden savings) near both. kunlunCairn and peakCairn (stones added on heights). emberCairn and frostCairn (left for the next one). coastBones and wildsBones (a hunter "came back").

**Weak clues** (no story and no landmark named, so only "high", "shore" or "far")
- azureCairn, azureChest, marshBones, frostUrn, soulCairn, fieldChest, redDustBones, redDustUrn, willowCairn, isleChest, peakCairn.
- The other three without a story name a landmark: azureUrn, marshUrn, coastUrn.

**Not known**
- Whether every hint is in fact said on a given day in each land; whether story lines are noticed by a player.
- How any searched form, the stones, the chime or the ring look or sound in play.
