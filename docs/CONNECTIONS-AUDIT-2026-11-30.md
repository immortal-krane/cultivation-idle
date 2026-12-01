# Connections audit, 2026-11-30

Three requests in one session: the connections between items and systems, a Daos page pass, and
edited saves on the Heavenly Ranking. Numbers are from this checkout (save version 147). Nothing is
committed or deployed.

## 1. Before and after

Counted from the game's own index (`engine/systems/codex.ts`); `npm run connections` rewrites
`docs/CONNECTIONS-REPORT.md` and the full table `docs/CONNECTIONS-INVENTORY.csv`.

| | Before | After |
| --- | ---: | ---: |
| Item definitions (with grade and quality variants) | 4,299 | 4,299 |
| Base items in the Codex | 2,003 | 2,003 |
| Base items with no source | 0 | 0 |
| Base items with no indexed use | **618** | **0** |
| Encounter costs listed as rewards | 3 | 0 |
| Sect Scripture Pavilion entries indexed | 0 of 40 | 40 of 40 |

The 618 by kind, before: 137 materials, 136 glyphs, 96 pills, 67 tools, 49 foods, 23 currencies
(seals, tallies, road finds), 22 eggs, 21 formation discs, 20 talismans, 19 puppets, 28 furniture.
Every one of them had a working mechanic: the gap was guidance, not a broken system.

Each use now says its verb and what happens to the item:

| Effect | Meaning | Examples |
| --- | --- | --- |
| uses it up | gone | recipes, pills, eggs (become a beast), epoch offerings, encounter costs |
| kept: comes back when replaced | worn or set up, returned on swap | gear, profession tools, formation discs, puppets |
| set in place | stays until moved, stored or set over | furniture (can be stored), glyphs (a glyph set over one fades) |
| needed, not used up | must be held | secret-realm seals (once a day), the Hourglass of Borrowed Years |

No item is left as a "known endpoint" (sold or kept only). `itemEndpoint()` still tells the two
apart if one appears, and the report counts them separately from gaps.

## 2. Defects found and fixed (wrong outcomes first)

1. **Encounter costs shown as rewards.** `buildSources()` collected every `itemId` in a choice,
   costs included. Minor Healing Pill was listed as coming from The Dying Senior and The Plague
   Village, and Fireball Talisman from Cornered. Sources now read only success and failure items and
   loot tables (a loot-table draw says "Perhaps"); costs became uses ("Give: … The Plague Village
   (give them five minor healing pills)", and the sell choice too).
2. **Edited saves could stand on the public boards.** See section 5.
3. **A shortage detour could carry over to another character.** The way-back bar lived in a module
   variable with no owner: after a slot switch or a rebirth, its Back would restore the previous
   character's craft plan into the new one's queue. It is now tied to slot, cultivator and life
   (`ui/returnTrip.ts`, `tripOwnerKey`); a change of owner puts it away with any pending restore.
4. **A fused Dao's effect was hidden before choosing it.** The fusion card (a whole-life choice)
   showed only its per-level numbers. The Dao of Water and Fire's "Fire Under Water" needs your
   burns on the foe, and nothing said so until after taking it; once the fused Dao was complete the
   line disappeared again. Both cards now show it.
5. **Sect shelves missing or vague.** The 40 Scripture Pavilion entries were not sources at all, and
   treasury lines said "for contribution" with no rank or price. Each line now names the sect, the
   rank it opens at and the price.
6. **"Go" did not mean "you can do it".** The Codex offered Go whenever the page was unlocked. It now
   uses the same judgement as goals and shortages (`usableSources`), with three states: **Go** (do it
   now), **Look** (you can get there but not yet: missing inputs from `skills.canPerform`, or
   contribution short), and no button with the reason (page not open, wrong sect, rank, realm, level,
   lost recipe). Certain sources sort before chance ones.
7. **The batch planner named a different source than the Codex.** It took the first raw source; it now
   takes the same first usable source as the Codex, goals and the queue.
8. **Contemplate gave no reason when it was disabled.** The reason is now beside the button.

## 3. Journeys exercised

Unit tests drive the real engine functions; the browser checks used the project fixture save
(`e2e/.shot-save.json`, realm 5) on the offline dev build.

| Journey | Entry point | What changed in game state | Where |
| --- | --- | --- | --- |
| Herb to pill to encounter | `resolveOpportunity` on The Plague Village with 7 pills | give: pills 7→2, karma up; sell: pills 7→2, stones up, karma down; with 4 pills: refused, nothing spent | `connections.test.ts` |
| Sect library scroll | `usableSources` for Sword Qi Crescent | sectless → "Join a sect first"; other sect → "Only for disciples…"; rank 0 → "Needs the rank of Outer Disciple"; rank 1 with 120 → Look, "Costs 500 contribution; you have 120"; 600 → Go | `connections.test.ts` |
| Burn plus fusion | `struckFor` with attacker, defender and modifiers fixed | 1000 → 1000 (neither), 1000 (fusion), 1000 (burn), 850 (both); after the burn expires, 1000 | `fusionBurn.test.ts` |
| Edited save to boards | import, reload, cloud restore, publish, withdraw | marked save stays marked; ranked flag cleared; publish refused; both boards withdrawn for that slot only; failed withdrawal retried after 60 s | `rankingEligibility.test.ts` |
| Detour then slot switch / rebirth / cancel | `returnTrip` store | trip and pending restore cleared for a new owner; kept for the same one | `returnTrip.test.ts` |
| Find the equipped Sword Dao | browser, desktop and 375 px | see section 4 | manual |
| Item to source and use | browser, Storage Ring, Minor Healing Pill | sources with Go; uses with verbs and "uses it up", including both encounters | manual |

Click counts (desktop, from the Overview):

| Task | Before | After |
| --- | --- | --- |
| Find the equipped Sword Dao | Dao, Specialized tab, scroll about 1,000 px to its card (2 clicks and a scroll, and you must know its category) | Dao, Equipped (2 clicks, first screen); later visits remember the chip (1 click) |
| Resume comprehension | Dao, tab, scroll, Contemplate (3 clicks and a scroll) | Dao, Contemplate in the finder row (2 clicks) |
| Source of a missing material | Ring, item, "Where it comes from", Go (4) | the same 4 clicks; Go now only appears where it works, and Look says why not yet |

## 4. The Daos page

A finder above the category tabs (`ui/pages/DaoFinder.tsx`, rules in `ui/daoFind.ts`):
**Equipped** (its ability is in a slot, `legacy.daoBuild`, or you are contemplating it), **In progress**
(begun, not complete) and **All Daos** (opened by your realm), with counts, a search, and Clear. Each
row shows the level name, level, % toward the next level's name, "In a slot", and Contemplate (or
Break through at a bottleneck, or Complete), with the reason beside a disabled button. The name opens
its category and scrolls to its card. The chip and search are kept while the page is closed.

Checked in the browser: first screen on desktop; empty search ("No Dao named like “zzqx”."); filter and
search kept after going to the Overview and back; at 375 px no horizontal overflow and every finder
button at least 32 px tall.

Later in the session (second commit):

- **The Three Thousand list** keeps its search, filters, order and length across visits. The four
  less used filters fold under "Filters and order", whose summary says how many are set, with a
  Clear that says the same. Checked in the browser.
- **Battlefield of Fallen Gods.** The place sheet already has the composition asked for: the painting
  composed on the right, the name, danger and the real travel actions (take the road, teleport) on the
  quieter left, and on a phone the text in its own space below a painted band. The band cropped the
  fallen god out (it showed banners); the sheet now keeps the painting's subject in view per land
  (`REGION_ART_FOCUS`, the god at 82%). Checked at desktop and 375 px.
- **Techniques.** A learned art still out of reach now says "Requires Nascent Soul and path level 30
  (yours: 22)" instead of "(not yet your realm)", and a technique that costs flags or talismans says
  how many you hold.
- **Heavenly Ranking.** The board and realm buttons already sat directly above the standings. The list
  now has a heading that names the current choice ("Realm · Mortal realms").
- **Gathering.** The tool line on a gathering page lists each piece's share when glyphs are set ("Iron
  Axe: … · Glyph of Bountiful I: …"), from the same numbers the game uses (`gatherToolParts`).

Left as they are, on purpose:

- **The Pill Fox.** He is a story character first met at Grade 3 ("The Pill Fox" beat); Alchemy opens
  before that. Putting him on the first alchemy unlock would introduce him ahead of the story, so he is
  not used there.
- **The returning player's summary** already leads with one line on the queue and the one action
  (the interface review, 2026-11-24), with the full report folded. Kept.
- **Rotating banners, new header art, a manual "Train" view.** Manuals have no mastery to train, and a
  technique's mastery grows by casting it in fights, so a Train button would promise an action that
  does not exist.

## 5. Edited saves and the rankings

What the code did before: the checksum marked a save `edited` when its `sum` did not match, and the
mark survived saving; nothing read it except a Settings note that said "nothing is disabled". A save
with the `sum` removed was not marked. Cloud rows (JSONB) carried no checksum at all.

What it does now:
- One rule, `rankingIneligible()` in `engine/systems/heavenlyRanking.ts`, used by the page, joining,
  the refresh after every cloud save, the sects' board and duels.
- Any load of a marked save clears its `ranked` flag. After each successful cloud save an edited
  cultivator is withdrawn from both boards for that account and slot, whether or not the flag still
  says ranked; a failure is tried again a minute later on the next save. Other slots and the account
  are untouched; nobody is added to the block list.
- An export string without its `sum` is marked (every export since save version 21 has one). Local
  storage without a sum is still given the benefit of the doubt (the browser tests write saves that
  way).
- Cloud rows now carry `csum`, a checksum over key-sorted JSON, so JSONB's reordering cannot accuse
  an honest player; a row edited through the API is marked on its next restore. A row without `csum`
  (written by an older page) is not accused.
- The ranking page says, where the join button would be: "This save was marked as edited. You can
  keep playing, but this cultivator is ineligible for public rankings." Settings explains the same.
- Migration `027_edited_saves_off_the_boards.sql` (run by the owner on 2026-11-30): a cloud save written with
  `edited: true` removes that slot's rows from both boards, and they cannot be put back while the mark
  stands. It also takes down standings already up for marked cloud saves when it runs. It can go
  before or after the game update.

What remains possible: anyone who reads the game's code can recompute a checksum, strip `csum` or
`edited` from their cloud row, or publish numbers directly within the existing database limits.
`docs/VERIFIED-RANKING-PLAN.md` recommends a seasonal, server-replayed realm board.

## 6. Verified later, and still not verified

Done in the second commit:
- Queue contention (`queueContention.test.ts`): two queued recipes after the last 15 ore make the first
  and leave the second waiting, ore never below zero, the preview agreeing; ore taken away mid-queue
  stops the job at what is held; a kept reserve is never spent. A receipt claimed twice was already
  tested (`receipts.test.ts`, "pays a gift once").
- One piece at a time (`explainedChanges.test.ts`): a Bountiful glyph on an axe raises the haul by its
  own share and is named; setting a speed glyph over it returns the haul and the name goes; the same
  glyph on a pickaxe does nothing for woodcutting (dormant). A held Dao Enlightenment Tea adds its own
  named line to a Dao breakthrough's chance; an unheld one is not counted. A grown world made a
  sanctuary adds its Dao's bonus with a "… sanctuary" line in the stat breakdown; a world not grown
  whole cannot be made one; set aside, both the bonus and the line go.

Still not verified:
- The ranking page's message and the withdrawal against the live project, with a signed-in account (migration 027 is run; its effect on the live tables was not checked from here).
- The fusion card's new text in the browser (the fixture has no Dao at Unity).
- The gathering breakdown in the browser (the fixture's tools carry no glyphs); covered by tests.

## 7. Routes: crafter, fighter, sectless

`npm run routes` writes `docs/ROUTES-REPORT.md`: 30 seeds each way to Void Refinement, and every
breakthrough's items traced through each route with recipe level caps, recipe realm gates, the
realm a land's road asks for, and the realm of the beast that drops it.

**Time.** Medians over 30 seeds, by the existing progression bot:

| Reached | Meditation only | Prepared (pill, talismans, gear) |
| --- | ---: | ---: |
| Grade 3 Foundation Establishment | 1.2 h | 1.2 h |
| Grade 4 Core Formation | 23.5 h | 3.5 h |
| Grade 5 Nascent Soul | never (0 of 30 in 400 h) | 26.1 h |
| Grade 6 Spirit Severing | never | 61.6 h |
| Grade 7 Void Refinement | never | 205.4 h |

The meditation-only bot stops at Core Formation's peak: it fails the tribulation into Nascent Soul
(one seed traced: 15 tribulations failed, 1 survived) because it carries no warding talismans. So a
cultivator who only meditates is not a real route past Core Formation, and a 6.7x slower one before it.
That is a gate the game means (a tribulation asks for preparation), and every route meets it the same
way: the Lightning Warding Talisman and Thunder-Warding Pill are on the market in Cloudrest Town
from the start, for stones. Nothing forces crafting or fighting here; buying does it.

**Reach, item by item** (standing at the realm before):

- No circular prerequisite: every item is reachable by some route before the realm that asks for it.
- **A pure crafter needs a fight or a sect for two pills.** The Soul Condensation Pill (into Nascent
  Soul) and the Spirit Severing Pill (into Spirit Severing) are brewable, but each recipe takes a
  fourth-rank beast core (`beast_core_4`), which only beasts, dungeons and the auction give. A crafter who
  never fights gets them only from a sect's treasury (Elder, 20,000 contribution; Grand Elder,
  15,000). A crafter in no sect has to fight. These pills add 15% to the breakthrough's chance and
  are not required for it.
- **A pure fighter needs a sect or Alchemy for two pills.** The Spirit Severing Pill drops from no
  beast at all; the Void Crossing Pill (into Void Refinement, +12%) has no drop, no
  market and no sect shelf at all: Alchemy level 82 or the auction. A sectless fighter who will not
  brew has no reliable way to it.
- A sectless player who both fights and brews reaches every item.

**Proposals (balance, not built):** let one beast at Nascent Soul and one at Spirit Severing drop
the Spirit Severing and Void Crossing pills rarely, as the Soul Condensation Pill already drops from
four, so a fighter has a slow route of their own; or put the Void Crossing Pill on a late market.
Either keeps crafting the reliable route. A crafter's beast cores are a deliberate crossing (they are
the core of the pill), so I would leave them.

## 8. Proposals, by player impact (not built)

1. **Say what the queue has reserved.** The queue never overspends (tested), but a gift or a sale
   can take the last pill a queued craft was counting on, and the craft then simply waits. Show
   "wanted by the queue" at the gift and sell buttons, from the queue's own projection.
2. **Uses by who can use them now.** Uses are listed whether or not their page is open; a newly
   found egg says "Hatch" before Beast Taming is unlocked. Show the reason, as sources do.
3. **Verified rankings**: `docs/VERIFIED-RANKING-PLAN.md`.
4. **Local saves without a checksum**: mark them too, once the browser tests write their saves with
   one (the fixture already has one; the specs strip it by rewriting).
