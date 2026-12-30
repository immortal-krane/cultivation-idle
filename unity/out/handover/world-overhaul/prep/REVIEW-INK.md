# Review: the ink off bare ground (`faults/ink-off-bare-ground`, `2b2314a0`)
By `cleanup-1-4`, 2026-12-23. By reading, beside Unity's own drawing code of the version in use. Nothing was compiled or run by this session.

**Verdict: cleared by reading, for a pack of its own.** It touches the look of every land and has never run, so nothing else that changes the picture should be in the same pack.

## 1. The ground drawn last of the solid things
- **It stays among the solid things.** They go up to 2500, the ground is at 2499. Marks (2505) and grass (2510) come after, as today, and after the ink.
- **Nothing needs the ground first.** No solid shader of ours that comes before 2499 blends, leaves its depth unwritten or has an offset, apart from the sky, which lies behind all. No material has a number of its own between 2451 and 2499. The lands' `Ground.mat` files take their number from the shader, so a pack is enough.
- **Level things:** only what lies at exactly the same depth changes hands: the ground now wins such a tie. The strips under the borders are drawn 2.5 m further off, so they are safe. What flickers today flickers on.
- **Nobody else uses that mark.** The fading between near and far models uses a pattern, not the stencil. All menus lie over the finished picture and have no part in it.
- Beyond 300 or 1,200 m the ground is drawn by Unity's own far shader, without the mark. That is past the 150 m, where all counts as ground anyway.

## 2. The new step
- **Samples:** taken from the picture itself, which shares them with the depth. Both levels hold: four at High, one at Lighter.
- **Reading only is right:** the shader's passes write no depth, and the stencil is only compared. The depth format has a stencil by default.
- **The copy of the depth** the ink reads is ordered at the same moment as before, by the same request.
- **If the picture is the window itself**, the mask is left out and the ink is as today. Good.
- *Small, no need to wait for it:* Unity's own step asks whether the picture must be turned upside down; this one takes "no" for granted. That is right wherever the game draws to a picture of its own first, as it does at both levels. If a line ever shows upside down, look here (`GetTextureUVOrigin`).

## 3. The two settings files
Right as edited: the script's number is the one in `InkLines.cs.meta` and is used nowhere else, the assembly and class are named as they are, the material is the same, and the list of features and its map keep their numbers. Unity will fill out the short `.meta` when it first opens; that change belongs in the commit.

## What the pictures must show
In the order of what would go wrong first:
1. **Any outline at all**, on houses and people, at High and at Lighter. If all are gone, or the console names "Ink", take the patch out.
2. Floors, paving, ice, lava and borders: no new flicker. Compare with the pack before, not with `-groundink`: that switch brings back the ink, **not the old drawing order**.
3. Then the lines on open ground, by `views/ink.txt`.
4. The frame's time, against the pack before as well.

**For the owner's eye:** green hills lose their line against the sky too. That is a matter of taste. Show both sets of pictures; `_GroundInk` at 0.3 is the way between.
