# Review of the drafts for caves and crafts (`b3b5e097`, four patches), 2026-12-22

By `cleanup-1-4`, by reading only: the patches, the code they touch, the kit's drawings and the land plans. **Nothing was compiled, walked or seen, and the engine test was not run.**

**Verdict: sound. Mend 1 before it goes in; 2 and 3 are small.** I found nothing that should fail to compile, and nothing that changes the save, what is earned or how fast.

### Mend first
1. **The check would pass a mine in the wrong land's rock.** `CavernTour` fails only on the bare name `cavernMine`. A mine takes its colours from `Land.At(its mouth)`, the land whose tile it stands on. A mouth near a border could come out in its neighbour's rock and still say PASS. Compare the land in `Came` with `p.region`.

### Small
2. **A dry mine will drip.** `home-and-sound/sound-1-lands.patch` lets water drip in every cave. This draft makes the Mirage mine bone dry, and Ember, Red Dust and the Battlefield nearly so. The table of rocks here knows how damp each land is: agree who asks whom. I have told lands-9-12 too.
3. **New caverns and miners:** a mine gets its people only if its plan has places with the look `miner`. Say so in the rules for the nine, or a new one comes up empty.

### Your questions
1. **`Stations()`:** right by the drawings.
   - `at` is the middle plus the front, so front is truly out front, and "to the side" is the kit's own +x.
   - Slagfoot: 3.6 m from the slag channel, about 5 m from the nearest post of the hammer shed. The copper still is on the other side.
   - Furnace: the dais is 5.9 m out and its stair comes further, so 8 m is before the stair. The pot is then set 2.6 m to one side, as at home.
   - Kennels: 1.7 m before the gateway.
   - Star terraces: the top is 1.4 up and 10.4 m out. 4.4 m from the middle is clear of the sphere (0.9) and of the lantern posts (9.3).
   - A metre of error in height does no harm: the floor is looked for from 1.2 m above to 2.5 m below.
2. **starHall:** right. The disciple stands 1.5 m to one side of a table 2 m wide that lies in the middle, so the other end is free. No cushion, shelf or pot of the drawing is there.
3. **`Underground.cs`:** the fall back works, also when the cavern goes and comes again. Only cave rock is coloured, the Foothills keep theirs, and the lamps keep their colour, since `Shine` sets only their strength.
4. **Limits and clashes:** none with fights or life in the world. The same recipes, times and costs. The engine is asked only which craft.
5. **The nine ideas:** no new mines, all in old mouths. I have not read the main story, so I cannot say that none of them touches it. Number 6, digging towards a fallen star, is the one I would ask the owner about.

### Order with the other drafts
Tried on a throwaway index of HEAD:

| Order | Result |
| --- | --- |
| `insides-great`, home and sound, then these four | all go on |
| `insides-great`, these four, then home and sound | **`home-2-unity` fails** in `Underground.cs` |

So either home goes first, or its patch is made again on top of these.

### Look at in the game
- Whether a sect's person stands within 3.2 m of a station: the use key would then take the work, not the talk.
- Frostpeak's west terrace: an older report says it is jammed against a cliff.
- Whether the Hermit's mat takes the kneeling figure well: the floor under it is the stone, about 0.1 m lower than the straw.
