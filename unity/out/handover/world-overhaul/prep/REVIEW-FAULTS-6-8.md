# Review: three drafts for Mirage Sands (`75da5f87`)
By `cleanup-1-4`, 2026-12-23. By reading, and by trying the patches on a throwaway index. Nothing was compiled, built or run.

| Draft | Verdict |
| --- | --- |
| `lantern-strings` | **cleared by reading** |
| `caravan-mounds` | **cleared by reading**, as mended in `b9688dd4`. The first draft had a statement swallowed by a comment |
| `mirage-ferns-and-yard` | **cleared by reading**, for Mirage's rebuild |

All three go on today's files together, after `fen-lights` and `sound-2-actions`.

## `caravan-mounds`
**Mended in `b9688dd4`, read again:** the comment stands on its own line and the sizes are back; the lean stops at 20 degrees; no ground is refused that was allowed before. It still goes on after `fen-lights` and `sound-2-actions`.

**What was wrong in the first draft.** In `Wonders.cs` the new comment "// with the slope, so that no edge of its sand stands clear" was put in the middle of the line. All that follows it is now comment too, and that is `t.localScale = …`. It still compiles, so nothing would warn: all twelve staves would be exactly the same size. Put the comment at the end of the line, or on a line of its own.

Right as it is:
- **The triangles face outwards**, all three kinds, the same way round as `Turned`.
- **No dark ring at the edge.** The skirt does bend the shading of the outermost corners, but on level ground those lie under the sand: the heaps come out of it at about 0.82 and 0.76 of their width.
- The stave's foot stays in the sand (0.2 m, under a heap 0.34 m high). The bell's place follows the lean, and will follow the size once that is mended.

**To look at:** ground up to 37 degrees is allowed, and the piece leans 20 at most. The skirt hides the difference up to a slope of about 33 degrees. On steeper ground the lower edge of a heap could stand up to some 12 cm clear.

## `lantern-strings`
- **The geometry is right.** Both crossings were worked out again by hand, with their signs. At the usual camera (6.5 m back, 16 degrees) a string at 3 m goes just after the player has passed under it and comes back once the camera has. With the camera low and looking up, strings overhead stay.
- **The finished tiles have what it looks for.** Two of Mirage's tiles hold 25 strings, under the root "Street props", each one renderer. Nothing in the game's code moves or renames that root.
- **They cast no shadow**: `Join` switches it off. So nothing on the ground changes, as the comment says.
- **Cost: next to nothing.** At most 35 strings in one tile of the four lands counted (Willowmere); a few sums each a frame, no new memory. Nobody else switches these renderers, and Unity's own fast drawing mode, which could have ignored the switch, is off in both settings.
- **To look at:** the whole string goes, also its lanterns at the sides of the street. In a wide street that may show as a blink. Walk the bazaar, then turn the camera on the spot under a string.

## `mirage-ferns-and-yard`
**A first "colours" line does three things:**
1. The one red becomes sandy brown, near by and far off. It lies on one square of `redland`, on none of the shared sheet. Of the six models that wear it near by, only the caravanserai is in Mirage's plan, twice. The other five are Red Dust's red walls and towers.
2. Mirage gets **its own copies** of the shared sheet and of every set it uses, though nothing else on them changes. That is how eleven other lands work. It costs some memory and download, so read both after the pack.
3. The windows' evening light must know the new copies. It does: each land's are gathered when the lands are joined. So **the lands must be joined again after Mirage**, as the round does anyway.

The rooms inside keep the shared colours, as the author says.

**"bare" at 0.27** catches what it should: the ash strip (0.25), Potters' Shade (0.2), Ninewells and Palm Gate (0.12), Saltferry (0.1). The oasis (0.65), the jungle's edge (0.4), the coast and Green Edge (0.35) keep their plants, but for a rim where they run out into sand. The dice are thrown as before, so trees, bushes and all else stay where they are.

**For whoever builds:** new `.mat` files will appear (Mirage's copies, and `stoneFoundation_b08256`). Do not stage them.
