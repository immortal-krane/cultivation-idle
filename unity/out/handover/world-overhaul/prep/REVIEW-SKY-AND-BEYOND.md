# Review: clouds, a soft border and the land beyond (`78479c73`)

By `cleanup-1-4`, 2026-12-23. By reading only: nothing compiled, run or seen. All three go on, on copies of the working files, after `insides-great`, home and sound, and `living-world` 1 to 3. The fights were not in that trial.

| Patch | Verdict |
| --- | --- |
| `2-soft-edge` | **Cleared by reading**; mend 1 is worth making first. It should go in early: it closes a hole players can fall through |
| `1-sky-clouds` | **Cleared by reading**, to be measured and looked at before it is kept |
| `3-land-beyond` | **Mend 2 first**: trees on steep ground would float or sink |

## The soft border
- **Nobody is trapped or shut out, as far as the files tell.** Back and along are always free. I measured all 652 places in the 16 lands' files and the roads as built against the 2,340 tiles: no place lies within 12 m of a missing tile, and no road within 3 m. Finds, benches and piers are not in those lists: check 3 of the plan stays.
- A dodge goes through the same steering, so it is held too.
- Across an inner corner, where only the slanting neighbour is missing, one is stopped at once instead of gently. Harmless.

**1. Whoever is past the border and flies is no longer held at all.** `Way` answers 1 to anyone outside and the last check asks `Has(p)` first, so somebody who falls and presses the fly key may go on outward without end, and `Outskirts` leaves flyers alone. *Way out:* set back flyers who are outside too.

## The land beyond
- **`PastEdge` leaves the first 860 m as they were**, and changes only wet ground from 0.05 up; `RingTrees` plants none there. Right.
- The squares cover the north, the west and the corner once each, with no gap and no overlap.

**2. The ground's steps are too coarse for its trees.** Trees stand at the exact height. The ground is drawn from points 16 m apart, and 32 m apart from 512 m out, though trees go on to 848 m. On steep ground the height has folds 47 m wide and finer, several metres high, so trees there would float or sink by metres. The far land inside the map uses 8 m steps for its first kilometre. *Way out:* 8 m where a piece is steep and 16 m elsewhere, both out to 896 m. Say what it costs in triangles.

**3. Where two lands meet along the border, look for floating trees.** Each land planted its trees knowing only its own tiles; the join knows all of them. Within 220 m of the other land's tiles, steep ground comes out at another height. Add a view at Soul Valley and Frostpeak, Frostpeak and Cloudpiercer, and Soul Valley and Willowmere.

## The clouds
- The buffer, the drawing call and the shader read right. Depth is used just as `CloudSea.shader` does. The clouds' place in the drawing order is right: water, sea of cloud, clouds, then rings, steam, sword and rain.
- There is room for all puffs: some 1,100 at the worst, of 1,388.
- Inside one, sight closes at about 250 m, and 420 m with the calm camera, as the plan says.

**To look at, not to mend first**
4. **On foot it is more than "a little":** on a high road inside a cloud, sight closes at about 500 m instead of 4,600. It also whitens the air inside a house up there. Perhaps 0.2 instead of 0.45, and none under a roof.
5. **Frame time among the puffs**, on the laptop above all: up to 20 wide soft squares lie over one another.
6. The first compile is the real test of the shader. lands-9-12 has a way to compile the C# outside Unity; the shader needs Unity.

## Mended (`a1cdcf2d`), 2026-12-23
**All three are cleared by reading.** Only what changed was read. On copies of the working files they still go on after the other waiting drafts, and fights 3 after them. Not compiled, run or seen.
- **1:** flyers past the border are set back at once.
- **2:** the ground under the outer trees has a point every 8 m wherever 16 m would miss it by more than half a metre. The price is up to some 1,000,000 triangles and an estimated 40 MB. The join's report gives the true count; measure the frame time at the northern edge before it is kept.
- **3:** not mended, only given three `meet-` views. If trees float there, that is still to be put right.
- **4:** clouds on foot are fainter (sight closes at about 1 km), and there are none under a roof.
