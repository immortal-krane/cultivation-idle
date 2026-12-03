# What waits for the next stage

Written 2026-12-03. One list of everything not built, with a recommended answer where one is asked.
3D and art are held on the owner's word until the next stage. Nothing here is started.

**On the player roadmap (version 89, 2026-12-03):** 62 the walk (with the first-walk stutter and smoother
edges), 63 Twelve new races ([RACES-PLAN.md](RACES-PLAN.md)), 64 Routes and new manuals, 65 Ice, karma and
death, 66 Loose ends (section 4 below, the unticked lines of earlier stages, the November ideas, a page
between Core Formation and Dao Ancestor), 67 Fair starts and fair play (Phase 3 rolls, the connections
proposals, verified rankings), 68 Steam and phones. Art stays "as the art is made" inside each stage.
The ancient seal stays unticked in stage 57 until the story is ready.

## 1. 3D (held)

| What | Where it is written up | Recommended |
| --- | --- | --- |
| The first seconds of the walk: about five seconds of stutter after the world appears | [PERF_AUDIT.md](PERF_AUDIT.md), "The first walk, in pieces" | Warm each model's shaders off screen before it is shown, and spread the repainting over several frames. The outline shaders are already shared (128 down to 82). |
| Smoother 3D edges | [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) section 4 | A cheap pass after drawing. One attempt washed the colours out and was removed; try again with the colour space handled first. |
| Willowmere, and the rest of the Upper and Below walk | [UPPER-AND-BELOW-WALK-PLAN.md](UPPER-AND-BELOW-WALK-PLAN.md) | Next after the Foothills, as planned. |
| A whole world to walk (roadmap stage 62) and the map sheets | [3D-WORLD-PLAN.md](3D-WORLD-PLAN.md), [MORTAL-LANDS-FROM-THE-MAP-PLAN.md](MORTAL-LANDS-FROM-THE-MAP-PLAN.md), `map-sheets/` | As planned. Beyond the Dao is a later update. |
| The lion (a Meshy remake) | [MESHY-BUILDINGS-REMAKE.md](MESHY-BUILDINGS-REMAKE.md) | Say the cost in credits first, as always. |
| New buildings, props and people | [NEW-BUILDINGS-PLACEMENT.md](NEW-BUILDINGS-PLACEMENT.md), [PROPS-PLACEMENT.md](PROPS-PLACEMENT.md), `art/NEW-MODEL-PROMPTS.txt` (51 reference pictures) | Pictures first (the owner's), then models. |
| Your children in the walk | `art/CHILDREN-PROMPTS.txt` (4 pictures) | Same. |
| Allies fighting beside you in the walk (players, 11-17) | none yet | Build with the arena in stage 62, not before: today they are scenery and their strength counts in idle fights. |

## 2. Art (held; the owner paints)

| What | Count | Where |
| --- | --- | --- |
| Monster and boss portraits | 190 left of 441 | `art/MONSTER-PROMPTS.txt` |
| Technique icons | 1,643, none made | `art/TECHNIQUE-PROMPTS.txt` |
| Painted scenes (story moments, battlegrounds, encounters, towns, loading) | 30 | `art/OTHER-ART-PROMPTS.txt`, Part A |
| Seven paintings at a larger size, for screens scaled to 150% | 7 (the Cultivation backdrop at about 2,430 wide; six page banners at about 2,050) | [PERF_AUDIT.md](PERF_AUDIT.md), "2D pictures on a screen scaled to 150%" |
| Three Sea paintings for the Soul Road | 3 | [SOUL-ROAD-PLAN.md](SOUL-ROAD-PLAN.md) |
| The Beyond the Dao chart | 1 | waits for the owner's painting (stage 47) |
| Achievement pictures and the other gaps | see the list | [ART-NEEDS-2026-11-25.md](ART-NEEDS-2026-11-25.md) |

Run `npm run prompts` in the main checkout before starting, so the lists are current. `art/README.md`
has the table of the five text files.

## 3. Design-sized work (a stage of its own each)

| What | From | Recommended |
| --- | --- | --- |
| Routes, and about 25 new manuals | [PLAYER-FEEDBACK-2026-11-21.md](PLAYER-FEEDBACK-2026-11-21.md), items 13 and 14 | Build together as one stage: the manuals should feed the routes. They need names and a fantasy each, which is writing, so the owner approves the list first. |
| Ice, Karmic and Death damage | same, item 17 | Ice as a true element first (it has foes and arts waiting for it); Karmic and Death as one later release tied to karma, since each needs its own resistances on every foe. |
| What opens between Core Formation and Dao Ancestor | [AUDIT_2026-12-03.md](AUDIT_2026-12-03.md) section 3 | Each realm now announces the power it brings. A new page in that stretch is still wanted: recommend the Arena from stage 61/62. |
| Qi Refining opening 13 pages in 30 minutes | same | Leave it. Moving pages players expect costs more than the crowding does, and reveals are permanent. |
| Phase 3 leftovers (early rolls: roots and bodies) | [PHASE3-PLAN-2026-11-29.md](PHASE3-PLAN-2026-11-29.md) | Rerun `npm run fairness` over 30 to 40 seeds first: its numbers are from before Bodies and Daos. |
| Verified rankings (the server replays your play) | [VERIFIED-RANKING-PLAN.md](VERIFIED-RANKING-PLAN.md) | Not yet. The block list and ceilings hold; this is weeks of server work for one board. |
| Proposals from the connections audit | [CONNECTIONS-AUDIT-2026-11-30.md](CONNECTIONS-AUDIT-2026-11-30.md) | Pick three at a time; each is small but all touch balance. |
| The ancient seal wearing thin | [STAGE-57-WORLD-PLAN.md](STAGE-57-WORLD-PLAN.md) | Waits for the story. Nothing of the story goes in until the owner says it is ready. |
| November ideas: a sect that gathers a chosen core tier, an immortal materials market, a shadow clone from Earth Immortal, a second path's arts on the belt, more puppet slots | player reports, 11-10 | Check the roadmap first: several went into stages 52 to 60. More puppet slots and the sect's chosen core tier are the two small ones. |
| Steam, Release 1: an offline desktop build | [STEAM-PLAN.md](STEAM-PLAN.md) | A task of its own (a new dependency, a new build, saves as files). Recommended answers to its five questions: free; Steam saves of their own at first; no ranking in release 1; Electron, yes; Windows only, yes. |

## 4. Smaller things left from the 11-28 review

Built 2026-12-03: the Soul realm count, "Ageless" on Legacy, one spelling of "defence", "Queue kills…"
and "Queue a batch…", "Face the one waiting", and paths named by what you hold. Already done before
that: the Legacy dot.

Still open, each an hour or two and each wanting a look on a phone:

- Dao Companion gift pickers (4,291 options each): loved gifts first, a search, built only when opened.
- Beast Taming: no food picker for a beast at its cap.
- Jump links under the title on the long phone pages: Dao Comprehension, Divination, Beast Taming, Enchanting, Gu.
- Meridians on a phone: fold finished minor acupoints.
- A cue that the My Sect and Physique tab strips scroll sideways.
- Search on the Codex's Bestiary and Techniques tabs.
- "Physique points" against "Physique %" in the Treasures filter.
- Clan: the first blocker linking to Dao Companion.

## 5. Performance, measured and left

- **Alchemy's first open on the maxed save, about 200 ms.** The time is the browser laying the page out for the first time. Only the maxed save misses the target, once per session. Left.
- **The launch script.** 4 MB as written, 1.24 MB as sent (gzip; Cloudflare's own compression is a little smaller), and the service worker keeps it after the first visit. Splitting it by page touches every page's loading and belongs with a release, not an audit. Left.

## 6. Needs a device or a person

- A real phone, a 4K or 150%-scaled screen, a slower PC, the live site over a real network.
- CannonVulcan's crash (needs their save), Conc's slow load (their device and browser), the 11-28 picture that was missing, a screenshot for the unlock pacing complaint.
- Past Great Ascension by play: the playing bot reaches its peak in 44 to 75 days and stops there ([PLAYED_PACING.md](PLAYED_PACING.md)), because ascending to the immortal realms is a choice the player makes and the bot does not know how. The immortal realms are measured by sums only ([REALM_PACING.md](REALM_PACING.md)).
