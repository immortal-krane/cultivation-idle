# Good morning: the world expansion, 24 December 2026

Everything that needs no Unity is made and saved on the branch `steam-lore`. **Nothing of it is in the game yet**: no new place has been seen in Unity, no activity has been played there, nothing was packed, shipped or deployed. No Meshy credits were spent.

## What there is now

| | Made | State |
| --- | --- | --- |
| New places | 392: 257 in the wild and in the sixteen lands, 58 sect districts, 77 towns that already stand | words and rules written, tested by playing each one in code |
| Things to do | 1,064; about 255 of them can be done again on other days, with other words | the same |
| Keepsakes | every one opens something, is shown to somebody, marks a place or stands on a shelf | the same |
| Ordinary houses | counters, stoves, benches, beds and shelves answer in 17 kinds of building | the same |
| The living world | 47 market days and festivals, a true rumour about 218 places, a map that knows what is only heard of | the same |
| New rules | honey, wine, clay, cane, a small house, a boat, deliveries, spiritual sense | in the engine, save 172 |
| Models | 641 new model files: sect halls, wild places, boats, props, 28 places under hills, tombs and water | seen in Blender only |
| Layouts | all 392 places: 308 clean, 84 marked for something only Unity can settle | on paper, checked by the tool |
| Unity code | tasks, held things, lifts, ropes, bells, sleeping, the flute, sect grounds, houses, insides, the map | it compiles; it has never run |

A second helper, who had not written it, went over the code and the words. Everything is behind a gate: only what you have read and said yes to can reach a player.

## What only you can do

**1. Read.** All of it together is about 460,000 words, far more than anybody should read at once. It can go in piece by piece, a place at a time. The owner read [six scenes on one page](SIX-SCENES.md) on 24 December and said that **the voice is right**: the words stay as they are. **Approved so far:** [the Tipsy Heron](../TIPSY-HERON-TO-READ.md) and [the Goose Drover at Night](../GOOSE-DROVER-TO-READ.md). Still good to begin with:

1. [Willowmere](../read/willowmere.md): the Tipsy Heron, then Low Water ("Raise one roof", "He counted them on the bank")
2. [Azure Foothills](../read/azureFoothills.md): the goose drover, from "One goose short" to "At the last gate"
3. [The towns](../read/towns.md): Hunter village, "Walk on my left"; Reed Landing, "A lamp for whom?"
4. [The houses](../read/rooms.md): the private home and the inn

**To go through all 392:** `node scripts/places-reader.mjs` writes `unity/out/world-plan/reader.html`, one page with every place by land, the market days, festivals and rumours and the kinds of house, a yes and a box for changes at each, and a button that copies the answers.

Answer in the page (yes, or what to change) or just tell me. The tone of these four holds for the rest, so what you say here I can carry through all of it.

**2. Say yes to `/ship-game` for the website when it suits you.** The saves with the new rules (171 and 172) must be live there before the Steam game has them.

**3. Look at the short list of decisions** in [FOR-THE-OWNER.md](FOR-THE-OWNER.md). Each says what I recommend. The most important: Willowmere has 136 things to do; I would open it in three or four pieces.

## What comes after, when Unity is free

1. Join this branch with the overhaul's work.
2. Build the whole kit once, so that the new models and all sect rooms are listed.
3. The first sitting in Unity: ten steps, in [UNITY.md](UNITY.md). Willow Staff Hall first, then the Tipsy Heron.
4. One land at a time: switch its places on, build, walk, mend, pack, check. Expect faults: this is a great deal of code that has never run.

## Known gaps

- 15 places have a way in that a slope or water cuts off, 54 stand on steep ground, 131 can only be reached by boat, by flight or with a new path ([LAYOUT.md](LAYOUT.md)).
- The rooms of the new sect halls are drawn, but no list of them exists until the whole kit is built again.
- Unity cannot show 12 of the things that change after a task yet, the floating barrow does not drift, and the Green Eye (Venom Jungle) and the diggers’ camp want a pond and a pit that the ground builder cannot make by itself.
- The Sand Readers' Tower has no deck and no room inside yet, so its stars are looked at from the ground.
- Two reviewers warned that the narrator keeps one wry tone over many towns. The speakers differ; the narrator does not much. (Settled on 24 December: the owner likes the voice as it is.)
- New people and creatures use the figures we have. A few would like their own; that costs Meshy credits, so I made none.
- Your pictures (signs, paintings on walls, portraits) are blank panels.
- Left out because the plan says to ask first: the Lamp Well.
