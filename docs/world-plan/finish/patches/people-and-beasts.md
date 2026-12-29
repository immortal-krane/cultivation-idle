# People and beasts with something to do (living-world, 28 December 2026)

Six patches against the tip of `steam-lore`, best first. Each stands alone and they also go on together, before or after the fourteen `over-*`; no other patch here touches the same files.
**Proven:** `git apply` on `3d36bd38`, the first five and then all fourteen; and on `905d2ef5`, all six and then `over-10`, `over-18` and `over-25`, which touch the same files or the fireflies. **Not yet:** compiled, run, or seen by anybody; written while the owner plays.
No change to saves, pay, prices or fights; no new words, people, models, pictures or sound files. All of it is pack only: no land build.

| Patch | Rows | Files | Switch off | Check | Look at |
| --- | --- | --- | --- | --- | --- |
| `people-1-by-the-way` | L1522, L1528, L1529, L1799, L1826 (its people), L2200, L4292 | Bystanders.cs, Bystanders.More.cs (new), HandArms.cs, HandSound.cs, TownWalkers.cs, LastLandsTour.ByTheWay.cs (new) | `-nomorebystanders` (the first four stay) | `-only bytheway`, and `-only bystanders` again | Do the hands lie on the broom, the pot and the flute? Does the pot come to the table, and not through a stool? Is the flute too loud, or the tune tiresome? Do the four men by the salt tower stand clear of the tower's own things? |
| `people-2-grazing-mount` | L3597 | Mount.cs, BeastMotion.cs, LastLandsTour.Grazing.cs (new) | `-nograzing` | `-only grazing`, and the mount's own check again | Does the head tear or fold at the neck when the nose goes down? The points of the head are moved, there are no bones. If it does, make 0.85 in BeastMotion.Follow smaller |
| `people-3-lead-bird` | L3376 | LeadBird.cs, LastLandsTour.LeadBird.cs (both new) | `-noleadbird` | `-only leadbird` | Does one understand that it wants to be followed? Is the odd thing in the nest seen? |
| `people-4-wolf-prints` | L1554 | WolfPrints.cs, LastLandsTour.WolfPrints.cs (both new) | `-nowolfprints` | `-only wolfprints`, on High | Do the prints lie beside the path, on the ground, and point to the den? |
| `people-5-idol-eyes` | L2841 (without its line) | IdolEyes.cs, LastLandsTour.IdolEyes.cs (both new) | `-noidoleyes` | `-only idoleyes` | Do the lights sit in the eyes? Their place is worked out from the model's numbers and has not been measured |
| `people-6-pond-life` | L2385, L2386, L3377 | PondLife.cs, PondLife.shader, LastLandsTour.PondLife.cs (new); Wilds.cs (one new function, `Perches`; nothing there is changed) | `-nopondlife`; one kind: `-nodragonflies`, `-nomoths`, `-nofrogs` | `-only pondlife`, on High (it sets that itself) | Venom Jungle first (its rows), then Marsh and Fens, at a fishing place: by day the dragonflies over the water, at dusk the frogs on the bank. Is a frog known for a frog from two metres, and does it leap into the water and not along the bank? In a town at nine at night: do the moths keep out of the wall and the paper? In the Foothills in rain: the old frog on its stone. Its stone is one of the land's own rocks: does it sit on the top, neither sunk in nor floating? If the check says there is no such stone, no small rock lies near enough to the water there |

## What each does

1. **More by the way.** A sweeper on a shop's step from six to eight. By day, where guests sit at a tea table, the tea house brings the pot out and pours. A flute before a tea house from five to nine. At eleven at night two talk by the Debtors' Well and part when one comes near. Four men of the bandit lord round a fire by his tower while he lives; they run from a fight. Three at work under the leviathan's ribs. On a road of the Red Dust, a merchant held up by two with staves; when one comes near they fall silent and the two walk off. Of all these and the first four only one is about at a time, the nearest, and the crowd draws as many fewer.
2. **The mount** left standing on grass puts its nose down, looks about, and lets itself down after 70 seconds instead of 20. When a beast that hunts comes within 16 m its head goes up, its wings lift and it watches.
3. **A bird goes ahead** on some days, on foot, out of town: six short flights to a nest on the ground with a button, a bead or a blue scrap in it. It never leads to one of the land's secrets or to a hunting ground.
4. **A wolf's prints** beside the last 70 m of the path to Greymane's den, while Greymane lives.
5. **The idol's eyes** take light for whoever comes with a beast.
6. **By still water and by a lamp** (the owner's yes of 28 December: these three, no other creature). At most six dragonflies by day, which stand in the air and dart; at most nine moths round lit lanterns; at most six frogs on the bank, more at dusk and in rain, which leap in with a ring and a plop when one comes within 2.7 m. In the Azure Foothills one old frog sits on the same stone in every rain: of the small rocks that stand by the first fishing place already, the nearest with water a leap away. No land is built for it. Dragonflies and frogs: the Venom Jungle, the Marsh, the Fens, Willowmere, the Foothills, the Southern Wilds. Moths: every land that has butterflies. None on the lighter setting. The frog's call is a clip the game already has (`bc-frog`, CC0, in SOUNDS.md).

## Left out, and why

- **Pirates by the hulk** (L2454, L2452): pirates are hunted there, so harmless ones beside them would be wrong. The camp itself needs a land build: after Thursday.
- **The bandits' tents and palisade** (the rest of L1826): a land build, after Thursday.
- **The idol's line of words** (L2841): goes through the gate for new words.
