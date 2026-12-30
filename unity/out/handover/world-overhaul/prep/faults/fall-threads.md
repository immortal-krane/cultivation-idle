# Falling water falls in threads again (prep-6-8, 29 December 2026)

`fall-threads.patch`: `Water.shader` only, against steam-lore 030cbf63 (after the rain rings). No land build, nothing saved. Stands alone, beside `fall-spray.patch`.

**What one sees now:** slanted white bands across the lower fall in the Foothills, like cloth and not like water (World-e1: `again/spray-near-*`; the second PC saw the same place wrong in G2's `water-spray-*`).
**Cause:** a true fall is to show its threads only. How steep it stands was read from the smoothed normals, and at the lip and the foot these are half level: 0.35 to 0.74 where 0.8 is asked. So the river's flat streaks were drawn over most of it.
**What it does:** asks the face itself how steep it stands, and takes the steeper of the two.
**Proven:** the patch goes on cleanly. Reckoned outside the game on a made-up fall of the same shape: the bands come with the old line and are gone with the new one. **Not compiled, not seen in the game.**
**Look at:** `spray-near` of `prep/views/again.txt`, and `fall-close` of `again-2.txt`: threads from lip to foot, no bands across, no flicker at the lip. Then any other fall, and a steep stream: it keeps its streaks.
**Does not mend:** the straight lip, the thin dark gaps in the sheet and the green points of the bank before the fall. These are the land's 1 m grid: a land build, small.
