# D1: steam over the hot springs (`spring-steam.patch`)

Drafted 25 December 2026 by lands-6-8. Answers L1967 and F113.7. Pack only, no new words.

- Every model named `hotSpring` in Frostpeak steams from five places on its pool: Warmwater, the hunters' spring, the spring below the pass, and any the expansion adds with the same model there. The steam is white and low, at every hour, and thicker from evening to morning.
- It uses the hearths' own smoke (`Hearths.cs`): the same draw, the same limit of 48, gone beyond 240 m.
- **Switch:** `-nosmoke`, as for all smoke. **Cost:** no new draw where houses already smoke; at the forest edge nothing. Not measured.
- **Check:** a view with `steam=5` says PASS or FAIL with how many places steam. Without the patch the line is missing. Views: `views/d1-lands-6-8.txt`, the `steam-` lines.
- **Checked:** goes on alone and with `ground-paint` and `sand-drift`, in both orders; compiles for editor and pack, 0 errors. The model's name and its LOD group were read in one of the three built tiles. **Not seen in the game.** In a strong wind the steam may trail off to one side of the pool: look at that first.
