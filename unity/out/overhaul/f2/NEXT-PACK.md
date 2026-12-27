# For the pack after F2 (packed when the coordinator arranges it)

From prep-code (27 Dec), prep/faults/, end of F-ORDER.md. Checks only, nothing the player sees:
- **tried-nothing**: a check that tried nothing now fails and says what it did not find. Cleared by cleanup-1-4 on 27 Dec, its points mended. Goes on alone. It also changes two scripts outside Unity: stories/story-check.py and hunts/lairs-check.py.
  Check: `rooms -only shopPoorB,noSuchHouse` must say "FAIL noSuchHouse: no door of that name came in" and "… doors tried" in its first line; `lastlands -only bush,noSuchPart`, `sites -land azureFoothills -only noSuchPlace` and `stories -stories -only noSuchTale` must each have one FAIL that names it. `under` says "… places tried" in its first line.
  Then again with -from in the right land: diversHouse and campTentPlain, which passed on nothing before.
- 27 Dec, lands-13-16: the two kinds of room are queued on F2 with the right start (`f1/f2-far.sh`; a PASS line for each name is what counts).
