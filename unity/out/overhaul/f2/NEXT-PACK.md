**Build Venom Jungle and the Southern Wilds again with the new kit before any pack.** Commit 73db63b0 (giant trees with bark) laid the sheet steamKit_wildwood.png out anew; the two built lands still use the old layout, so a pack made before that shows wrong colours on the Mother Tree, the Elder, the hollow tree, the stockade, the perch houses and the venom pools. F2 was built before it and is not touched. Nobody opens main's Unity until the coordinator arranges that turn (27 Dec).

# For the pack after F2 (packed when the coordinator arranges it)

From prep-code (27 Dec), prep/faults/, end of F-ORDER.md. Checks only, nothing the player sees:
- **tried-nothing**: a check that tried nothing now fails and says what it did not find. Cleared by cleanup-1-4 on 27 Dec, its points mended. Goes on alone. It also changes two scripts outside Unity: stories/story-check.py and hunts/lairs-check.py.
  Check: `rooms -only shopPoorB,noSuchHouse` must say "FAIL noSuchHouse: no door of that name came in" and "… doors tried" in its first line; `lastlands -only bush,noSuchPart`, `sites -land azureFoothills -only noSuchPlace` and `stories -stories -only noSuchTale` must each have one FAIL that names it. `under` says "… places tried" in its first line.
  Then again with -from in the right land: diversHouse and campTentPlain, which passed on nothing before.
- 27 Dec, lands-13-16: the two kinds of room are queued on F2 with the right start (`f1/f2-far.sh`; a PASS line for each name is what counts).
- For prep-code, from F1's lairs (27 Dec): `HuntsTour.Perched` breaks when the lair's ground goes to sleep during it (Leviathan Coast, NullReferenceException where `h.Herd` is used after a wait): the check's run ends and the game stands open for half an hour. It should stop with a LOOK, or a FAIL, and close. Checks only, not drafted.
- For prep-code, small and old: a white loop of foam in the middle of a pond (Southern Wilds, 7942 E -6432 N; `f1/look/pond.jpg`), with the old water and the new alike. The bed has a shelf there, and it gets a shore's foam under deep water. Not drafted.

From prep-code (27 Dec), after tried-nothing, in this order: **ground-stays**, **lair-check-ends**, **tail-room** (prep/faults/; table at the end of F-ORDER.md). Cleared by cleanup-1-4.
  Checks: `lairs-check.py --lairs venomJungle,fallenBattlefield,leviathanCoast --only perch`, and leviathanCoast's den; read "[Hunts] nothing near to stay awake for" and "is let go" in its log. `lastlands -only buttons -shots`, and look at the -large pictures.
  This answers the HuntsTour.Perched note above, and the touching small print.

From prep-6-8 (27 Dec), after tail-room, in this order: **swimmers-in-water** (game), **travel-cases** (check only). prep/faults/, table at the end of F-ORDER.md. Reviewed by cleanup-1-4 on 27 Dec and mended: travel-cases is clear, swimmers-in-water is cleared for the game after a second look. Read the "[Hunts] water for a" lines first: "none that one can come to" means that beast still lies on dry land, and its place must be moved in the next land build. New check: `lastlands -only swimmers`, and once with `-dryfish`, which must FAIL.
  Checks: `sites` pictures of coralShallows, willowWeirKing and drowningReachKing with "[Hunts] water for a" in the log; `python unity/out/handover/journey/journey-check.py -cases`.

From prep-code (27 Dec), after tail-room: **hits-no-renew** (game, changes fights; needs lair-check-ends), **marsh-no-surf** (shader), **words-dark-enough**. prep/faults/, last table of F-ORDER.md with every check and old-way flag. Cleared by cleanup-1-4.
  First the build log for "Shader error in 'AscendantDao/Water'". Then the "(hits)" lines of `lairs-check.py --only perch`, `lastlands -only pond -shots`, and `contrast.mjs` on new map and moves pictures plus one foot line on snow.
  This answers the foam loop in the Southern Wilds pond above: it was surf, not a shelf's foam.

From prep-6-8 (27 Dec), after everything above: **checks-mended** (checks only). prep/faults/; the last table of F-ORDER.md has every command, what it tries and which ledger rows it answers. Compiled with the nine others. Reviewed by cleanup-1-4 on 27 Dec, mended, clear.
  New: `lastlands -only dusk` then `-only dusk-again`, `-only below` then `-only below-again` (each pair on one save, two starts), `-only dial`; `lairs-check.py --lairs <land> --kings`. The rest are the old commands, with `-shots`.
  A FAIL of the teahouse stove ("goes on after they walk away") on F2 is the check's own: it had no way out from between the range and the tables.

**Coming off (lands-13-16, 27 Dec): camera-turn and camera-high** (FollowCamera.cs). No gain at 46 doors of the two small shops: 34 fails with both, 34 without the height, 27 without the turn, F1 33; over all kinds of room 17 against F1's 10. Table in JUDGED.md. **camera-plain** takes them out (below).
Bush check: the low bush's limit of 96% fails at 95% though it is whole by eye; prep-code knows.

**The map with a gamepad is still not seen** (lands-13-16, 27 Dec). No gamepad is plugged into this PC, and no check of the packed game can pretend one. With keys the five filter buttons stand on one line each (`f2/map-pics`, seen by me). By the code the buttons take their width from the longest label, so a gamepad's longer names should fit; read, not seen. For prep-code, checks only: `map` with `-pad`, an InputSystem.AddDevice<Gamepad> with one press before the map opens (as CharacterCheck.Gameplay does), and one picture at the usual and the largest letters.

From prep-code (27 Dec), after words-dark-enough and before checks-mended, in this order: **camera-plain** (takes camera-turn and camera-high out), **camera-ahead** (another way to see the cultivator in small rooms; `-lateview` is the old way), **map-pad** (check only: the map with a pretended gamepad). prep/faults/, section "the camera in small rooms" of F-ORDER.md. Cleared by cleanup-1-4. Compiled with all the others; nothing run in the game.
  camera-ahead stays or goes by the rule in F-ORDER.md. Runs: `rooms -only shopPoorB,countryStore` with, `-lateview`, `-lateview`, with; `rooms -each` once each way; `rooms -past -only shopPoorB` once each way.
  `map -pad -shots`: 5 PASS, hands off the mouse; pictures map-pad-usual and map-pad-largest.

From prep-code (27 Dec), after map-pad and before checks-mended, in this order: **trees-bend** (whole trees sway; `-stilltrees` is the old way), **sand-prints** (prints on Mirage's dunes), **desks-every** (check only). prep/faults/, section "wind, prints and craft halls" of F-ORDER.md. Cleared by cleanup-1-4. Compiled with the 13 others, 0 errors; nothing run in the game.
  If the land builds have changed Assets/World/Materials/Plants and the .mat parts no longer fit: `git apply --exclude='*.mat'`, then `node trees-bend-mats.cjs` beside the patch.
  trees-bend stays only if its cost is known: frame times at a forest's edge with and without `-stilltrees` (over 0.1 ms goes to the coordinator). Then `views -views prep/views/g-look.txt` (73 views, 400 pictures): `-only film-` first. On film-snow the snow must stay on its bough while the tree moves.
  `acts-check.py -shots -to <new folder>` from now on, so that an older pack's pictures are not taken for new ones. The six craft places "not photographed on F2" were such leftovers.

From lands-6-8 (27 Dec), for the pack after F3: ground, rock and water paint, ten patches, in this order: **paint-switches**, **stone-shape**, **road-ruts**, **wet-banks**, **mud-belt**, **shade-moss**, **thin-foam**, **coral-colours**, **lawn-patches**, **snow-drifts**. prep/faults/, last table of F-ORDER.md. Read by cleanup-1-4 on 27 Dec: nine clear, wet-banks and mud-belt mended and waiting for a second look. Never run in the game.
  First the build log for "Shader error". Then prep/views/h-paint.txt with `-paint test:<name> -only <name>-`, once plain, once with `-nopaint all`; `-paintcost lawns` at the forest edge before anything else.
