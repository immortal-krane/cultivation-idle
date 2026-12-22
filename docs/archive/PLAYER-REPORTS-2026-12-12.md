# Player reports, 2026-12-10 to 2026-12-12

Fixed on main, uncommitted. Focused tests pass (128 across ten files, Twin Root 2/2); typecheck not run.

| Report | Cause and fix |
| --- | --- |
| Queue does not count arrays, talismans, dishes | A Make job counted only the plain grade. Every grade counts now (also "until you hold"). |
| Season: dungeons, Gauntlet undone | The recorder dropped any call with an empty setting. It sends them now. |
| Season: story choice asked again ("wash the scar") | Same cause (assumed a season character). |
| Season: presets, companion gifts undone | Refused by name; allowed now. Needs `ranked-ascent` rebuilt and redeployed. |
| Season: spirit root choice undone | Not part of a season; the press now says so and does nothing. |
| Season: daily fortune, sect tasks, fight loot change | NOT fixed: the server rolls with a seed the page does not have. Owner's design call. |
| Boss loses less than the number shown | Holding back cut the damage, not the number. Both match now; the tag shows the share. |
| Ranking power 922.0Sx for two players | The Boundless Transcendent ceiling. Boundless Transcendent and up now have 100x room (owner, 2026-12-12). Migration 048 applied to the live database 2026-12-12. |
| Twin Root not unlocked | Settling a new realm did not count. It does now. |
| Soul Clarity stuck at full soul | Nurture restores it; the pill button shows under the bar. |
| Self-Taught lets scrolls be read | The wheel sutra skipped the check. Arts carried by legacy still come (owner's call). |
| Debtors' Well | No bug: a hidden place (reporter withdrew). |
| Cast fractions, dungeon on the road | Already fixed in c69efe1 (2026-12-09). |
