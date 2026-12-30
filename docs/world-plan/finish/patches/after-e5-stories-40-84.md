# The small stories 40 to 84, for the pack after World-e5

`after-e5-stories-40-84.patch` holds one book file, `Stories.SmallB.cs`, and its checks. **It does not compile alone**: the hook (`Stories.cs`,
`Stories.Things.cs`, the tour) is ex-lands-1's patch, `after-e5-small-stories.patch`, which goes on first. The two halves do not need each other. This replaces the
first form of this patch (8b7cd64e), which had a hook of its own.

The owner said yes to every line on 29 December 2026. 42 pieces, 154 lines (57 and 80 have no words; 84 is the way 67 is played).
**Compiled with the first half and the whole World-e5 set on 29 December 2026, without errors (prep-code). Not played.** Nothing is paid, asked for or kept in the save. After that only places, heights and turns of ten things were changed, on 30 December, to suit the models as structures built them; that is not compiled again.

| File | What |
| --- | --- |
| `Stories.SmallB.cs` | the stories, 42 small things and 7 people with their places. A story that crosses lands is several here, each after the one before |
| `unity/tools/stories.mjs` | checks names, places, seats and people without Unity; `--words <file>` holds each line against the owner's answers |
| `story-check.py` | reads the two new files too, and sets up what 69, 71 and 73 need |

- **Open without anything built (19):** 40, 41, 42, 46, 48, 49, 50, 51, 56 (but for its chair), 59, 61, 62, 63, 66, 68, 71, 81, 82, 83.
- **Open by themselves when their models are in the build:** 45, 47, 53, 54, 55, 58, 64, 65, 67, 69, 75, 76, 78, and the chair of 56.
- **With figures of today:** 74 (a singer in Red Dust City), and 70. Pedlar Fan is gone the morning after they have spoken; on
  one and the same day they can be met in two lands. They come to Red Dust after three of the first four, to Willowmere after all five.
- **Shut until something larger or a sound is there:** 43, 44, 52, 60, 72, 73, 77, 79.

What to build is in `docs/world-plan/finish/SMALL-STORIES-PROPS.md`, second half.

Runs: one land at a time with `story-check.py`. 62 and 63 need the land's terror beaten (`slain cloudpiercer`, `slain southernWilds`); 50 needs it
alive, so `soulValley` without `slain`. 63 comes after `watchersBook/last`, read in the same sitting. 67 is played twice, once with `-other`.
Still to be seen: whether people can be met in a land the save has not travelled to (68), and whether 77's line on Core Formation can ask the realm.

68 to 71 and 73 go on in other lands: `story-check.py <name> <first land> -- -only wrongPlace -chain` (`-only` takes several names with commas).
