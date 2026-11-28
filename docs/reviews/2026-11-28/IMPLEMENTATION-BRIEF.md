# Implementation brief, 2026-11-28

Review of Ascendant Dao 0.2.1 at commit `1a7a272` (main, no game files modified). Review only:
nothing in `src/`, `e2e/` or `scripts/` was changed.

## Done the same day: items 1 to 4

Built and checked on the same throwaway save. Not committed. No save-shape change.

| # | What changed for the player | Before | After |
| --- | --- | --- | --- |
| 1 | Seclusion says what a term will really pay, and where it goes. With nowhere for insight to go it says so and offers "Cultivate qi instead". The Dao picker lists only Daos that can take insight. The early-exit warning reads the same rule the engine uses. | "Insight on completion 3.3Qa", paid 0 | "None of 3.3Qa: no Dao can take it", plus the notice and the button |
| 2 | Remaking an epoch asks first: what you give up, what you gain, the cost, and that it is the day's one remake for both universes. The top panel says in words whether today's remake is free, spent, or short of shards. | One press spent 3 shards | Cancel changes nothing; confirm spends 3; all 30 buttons then locked with the reason shown |
| 3 | Codex and profession folds make their cards when opened, 60 (Codex) or 40 (recipes) at a time. Links still open the right fold and light the exact card. | Codex 39,514 elements, 2,201 to 2,460 ms. Forging 21,936 elements, 1,165 to 1,282 ms | Codex 134 elements, 30 to 45 ms. Forging 2,638 elements, 128 to 166 ms |
| 4 | Picking a world from the list goes to its card. The steward panel names the right page, explains sect disciples against your own, and has "Recruit a personal disciple", which lands on At your door and offers "Back to" the world. Outgrown masters are one fold with the reason said once. | Card at y = 953, offering at 1,554. Master & Disciples 6,362 px, At your door at 5,933 | Card at y = 210, offering at 811. Page 1,768 px, At your door on screen at y = 321 on arrival |

Timings are dev-build, same machine, same save, three runs each.

Checked in the browser as well:

- Codex: quick search → "In the codex" for Shard of Chaos Law opened Materials (567 items) to its second page and lit the card.
- Forging: Codex "Go" links opened Levels 1–20 and Levels 41–60 and lit the recipe. A link to the last recipe of the 255-recipe band opened the band at the page that holds it (15 cards, with "Show 40 earlier" above) and lit the card.
- Folds are opened by the player or on the element, never with an `open` attribute, so `src/ui/folds.test.ts` (every fold starts closed) still holds.
- Galaxy: a pick from the region card did not move the page. After taking Huang Yan, "Back to Dao of Fire" returned to the card with him in the steward picker.
- Seclusion on the dev-max save: the warning said 8 Dao Heart and 8 was lost (100 to 92). On that save the Dao of Stone is not seated, so 8 is right. The Stone-at-Unity case (0 lost, more kept) is covered by unit tests, not run in the browser.

Checks, on the final code: lint, typecheck, 3,469 unit tests, contrast and the production build all
pass. The browser suite ran 469 passed and 6 failed: three tests, on desktop and phone, that counted
folded cards "in the document" (`e2e/professions.spec.ts`, `e2e/reference.spec.ts`,
`e2e/highGear.spec.ts`). That is the behaviour this change removes, so those three were rewritten to
prove the same claim the way a player would: a closed fold holds no cards, opening it shows them,
and "Show more" reaches all of them. Rerun with the galaxy and lineage specs: 42 passed, none failed.

Left as it was, on purpose:

- "Seal the same term again" still reseals a term that pays no insight. It still gives its cultivation; stopping it would cost the player. The page now says the term pays none before it is sealed.
- Whether retreat insight should bank at a bottleneck (owner's call, below).
- The Dao Companion and Beast Taming pickers (35,220 and 7,513 elements): same kind of problem, not part of these four.

Files: `src/engine/systems/dao.ts`, `seclusion.ts`, `universe.ts`; `src/ui/pages/SeclusionPage.tsx`,
`UniversePage.tsx`, `CodexPage.tsx`, `SkillPage.tsx`, `GalaxyPage.tsx`, `WorldGrowthPanel.tsx`,
`LineagePage.tsx`; new `src/ui/cameFrom.ts`; tests in `src/engine/seclusionPage.test.ts`.

## How it was checked

- Local dev server in offline mode (`game-offline`, port 5174), headless Chromium, a fresh profile
  each run. No account, no cloud, no real save.
- `dev-save/ascendant-dao-dev-max.txt` imported through Cultivators & saves → Bring a save in. The
  preview said "The Developer" and "Nothing is there now." before it was confirmed. All 44 sidebar
  pages were listed afterwards.
- Sizes: 1280 × 800 and 390 × 844. Detail level as the save had it.
- Timings are from the dev build (slower than the shipped build). Element counts are the same in both.
- The repo has no `AGENTS.md`; `CLAUDE.md` was followed.

Status words used below:

- **Reproduced**: seen in the browser on the current build.
- **In code**: the cause was read in the source, not run.
- **Not re-checked**: carried over from the earlier review, not looked at this session.

---

## 1. Seclusion promises insight it cannot pay — Reproduced (preview) + In code (payout)

**Reproduce.** Dev-max save → Seclusion → Seek insight.

**Evidence.**

- "A short retreat" shows `Insight on completion 3.3Qa`, 28 minutes. The Dao picker holds one
  option only: "Your best Dao that can still learn". No Dao can.
- The preview is `termInsight()`: the term's number × 2.2^realm, nothing else
  (`engine/systems/seclusion.ts:399`, shown at `SeclusionPage.tsx:164` and `:240`).
- The payout is `giveInsight()` (`engine/systems/dao.ts:318`). It only pays Daos that pass
  `canLearn()` (`dao.ts:271`): open, below Unity, below 100%, not still waking. Then your own Dao,
  if it is below Unity. With everything at Unity it returns 0.
- A Dao sitting full at a bottleneck also takes nothing from a retreat, though ordinary insight
  banks toward its next level (`bankInsight`, `dao.ts:232`). `gainInsightSpilling` never offers more
  than the room up to 100%. **Owner's call:** should retreat insight bank too?
- The page's own picker (`daoChoices`, `SeclusionPage.tsx:25`) only checks "below Unity", so it
  lists Daos that are full at a bottleneck and will take nothing.
- "Seal the same term again" will loop a capped character through retreats that pay nothing.
- The "A vision → Follow it" moment promises "Insight into your chosen Dao" and pays through the
  same path (`seclusion.ts:327`).

**Early exit.**

- The warning always says "lose 8 Dao Heart" (`SeclusionPage.tsx:103`, `:267`, `:269`, `:270`).
  The engine skips the loss when Stone is at Unity and awake (`seclusion.ts:192`).
- It always says "keep 25%". The engine keeps `25% × (1 + Stone's value / 100)` of the share served
  (`seclusion.ts:181`; Stone's values are 25, 40, 60 in `data/daoAbilities.ts:119`).
- The emerge text says "and so is some of your certainty" even when nothing was lost (`seclusion.ts:219`).

**Change.**

1. One engine function, used by the page and by `emerge`, that answers: of this term's insight, how
   much can land, and where (chosen Dao, spill, own Dao). Build it from `canLearn` and the same room
   sum `gainInsightSpilling` uses, so the two can never disagree.
2. Term cards show "Insight: X of Y can land" and name where it goes. When X is 0: say so in plain
   words, keep the other lines (cultivation ×, qi, turbulence), and offer a "Cultivate qi instead"
   button that switches the focus.
3. The picker lists only Daos that can take insight, each with its room.
4. An `earlyExit(state)` helper returning `{ keepShare, heartLoss }` from the active ability rules.
   All four warning texts and the emerge text read from it.
5. Auto-repeat stops, with a Chronicle line, when a Seek insight term would pay nothing.

**Files.** `src/engine/systems/seclusion.ts`, `src/engine/systems/dao.ts`, `src/ui/pages/SeclusionPage.tsx`,
`src/data/seclusion.ts`. Tests: `src/engine/seclusionPage.test.ts`, `src/engine/seclusionFocus.test.ts`.

**Acceptance.**

- Unit test, all Daos and own Dao at Unity: preview 0, payout 0, report says none landed.
- Unit test, one Dao with room for less than the term: preview equals payout equals that room.
- Unit test, chosen Dao full, another open: preview names the Dao it spills to; payout matches.
- Unit test, Stone at Unity: predicted heart loss 0 and actual 0; predicted keep share equals actual.
- Unit test, no Stone: predicted loss 8, actual 8.
- Browser, dev-max: the card no longer shows 3.3Qa; "Cultivate qi instead" is offered.

No save-shape change is needed.

---

## 2. Universe remake spends on one press — Reproduced

**Reproduce.** Dev-max → Universe → First Light → "Remake as a slow dawn".

**Evidence.** One click, no dialog. The epoch went from "A white dawn, +4% Cultivation speed" to
"A slow dawn, +5% Dao insight". All 30 remake buttons in both universes were then disabled with
"You have unmade an epoch today. Tomorrow." The button is a plain `<button>` calling
`game.remakeEpoch` (`UniversePage.tsx:146`). The only preview is a hover title with the flavour
line, which a phone never shows. The daily limit is one shared `beyond.remakeDay`
(`engine/systems/universe.ts:150`).

**Change.** Wrap it in the existing `ConfirmButton` (`ui/components.tsx:161`). The question shows:
the current shape and its modifiers (`ModifierList`), the new shape and its modifiers, the cost
(3 Shards of Chaos Law, and how many are held), and "this is today's one remake, for both
universes". Show each alternative's modifiers under its button too, so the choice is readable
before pressing.

**Files.** `src/ui/pages/UniversePage.tsx`. Engine unchanged. Tests: `src/engine/universe.test.ts`, a new e2e.

**Acceptance.**

- Press, then Cancel: shape, shards and `remakeDay` unchanged.
- Press, confirm once: shape changes, 3 shards gone, one Chronicle line.
- A second remake the same day, in either universe: refused with the reason shown as text, not only a tooltip.
- Phone: old and new modifiers both readable in the dialog.

---

## 3. Codex and Artifact Forging build every card while folded — Reproduced

**Baseline, dev build, 1280 × 800, every fold closed, three runs each (click to second frame).**

| Page | Elements in the page | Cards | Time |
| --- | --- | --- | --- |
| Codex → Items | 39,514 | 1,994 item cards | 2,460 / 2,266 / 2,201 ms |
| Artifact Forging | 21,936 | 432 recipe cards | 1,282 / 1,165 / 1,216 ms |
| Seclusion (for comparison) | small | | 30 / 27 ms |

Forging by band: 1–20 → 20 cards; 21–40 → 27; 41–60 → 22; 61–80 → 89; **81–100 → 255 cards,
11,553 elements**; 101–120 → 19.

**Cause.** A closed `<details>` still has its children in the page: `CodexSection`
(`CodexPage.tsx:121`) and `Bands` (`SkillPage.tsx:405`) render every card inside.

**Two more of the same kind, found on the way.**

- Dao Companion: 35,220 elements. Eight gift pickers of 4,291 options each.
- Beast Taming: 22 food pickers of 272 options each (7,513 elements).

**Change.**

1. A shared lazy fold: summary and count always, children only once it has been opened. Use it in
   `CodexSection` and `Bands`.
2. Inside an open fold, show cards a page at a time (the Codex search already does this with
   `CODEX_PAGE = 60`), so the 255-recipe band opens quickly.
3. Focus must still land. `ui/focus.ts` finds a card by `data-focus` and then opens its folds; a
   card that is not in the page yet cannot be found. Each page already hears the target through
   `useFocusRequest`: extend that so the Codex opens the item's category, and the skill page opens
   the recipe's band and the page of it that holds the card, before `useFocusTarget` looks.
4. Favourites, filters, queue actions and discovery rules stay as they are: only where cards mount changes.

**Files.** `src/ui/pages/CodexPage.tsx`, `src/ui/pages/SkillPage.tsx`, `src/ui/focus.ts`,
`src/ui/components.tsx`. Tests: `src/engine/codexSources.test.ts`, `e2e/professions.spec.ts`, a new e2e for counts.

**Acceptance.**

- Same save, same measurement: Codex Items under 2,000 elements folded; Forging under 3,000. Record both timings beside the numbers above.
- Opening Forging 81–100 mounts at most one page of cards.
- From Quick search, "In the codex" on an item in a closed category: the category opens and that card is lit.
- From a tracked goal or an ingredient link to a recipe in a closed band: the band opens and that card is lit.
- A starred recipe still shows under Favourites; "Only what I can make now" still filters.
- Unknown codex entries still show "???" with hints only.

---

## 4. Galaxy → steward → personal disciple — Reproduced

**Reproduce.** Dev-max, 390 × 844 → The Three Thousand → search "Dao of Fire" → press the row.

**Evidence.**

- The breadcrumb became "The galaxy › Flame & Combustion › Dao of Fire". The page stayed at scroll
  0. The selected card was at y = 953 and the two "Make the offering" buttons at y = 1,554 and
  2,531, on an 844-high screen.
- Cause: the row calls `showWorld`, which scrolls the panel into view, and then immediately
  `window.scrollTo({ top: 0 })`, which wins (`GalaxyPage.tsx:338`, `:100`). Even without that, the
  panel's top is the 574-pixel map, not the card.
- Steward text: "Take one on the Lineage page." (`WorldGrowthPanel.tsx:141`). The sidebar says
  "Master & Disciples"; the page title says "Master and Disciple".
- Master & Disciples on phone is 6,362 px tall. 18 locked master cards carry the same line, "They
  will not take a student who has already come this far. A master is for the road up." "Your
  disciples" starts at y = 5,801 and "At your door" at 5,933. The save has 46 sect disciples and no
  personal one.

**Change.**

1. A list or ledger pick scrolls the chosen world's card to the top of the screen. Remove the
   `window.scrollTo`. A pick on the map itself does not scroll, so looking around still works.
2. Steward panel: one sentence on the difference ("Sect disciples serve the sect. A steward is a
   disciple you have taken yourself."), and a button "Recruit a personal disciple" that goes to
   Master & Disciples focused on At your door (`go('lineage', 'lineage:door')` with a `data-focus`
   on that panel).
3. Use one name for the page in all three places.
4. When no master will take you: say the reason once, fold the masters under "18 masters, none
   will take you now", and put Your disciples above it.
5. After recruiting from that route, offer "Back to <world>" so the steward slot is one press away.

**Files.** `src/ui/pages/GalaxyPage.tsx`, `src/ui/pages/WorldGrowthPanel.tsx`,
`src/ui/pages/LineagePage.tsx`, `src/App.tsx` (label). Tests: `e2e/galaxy.spec.ts`, `e2e/lineage.spec.ts`.

**Acceptance.**

- 390 × 844: after picking Dao of Fire from the list, the card's top is within the first 200 px of the screen.
- Dragging and picking on the map does not move the page.
- From the steward panel, one press reaches At your door, on screen; after taking a disciple, one press returns to the same world with that disciple selectable.
- Master & Disciples on the dev-max save: "At your door" is within two screens of the top on phone.

---

## Everything else, in priority order

P1 = wrong or misleading. P2 = extra clicks or scrolling. P3 = polish.

| P | Page | Condition | Evidence | Proposed change | Files | Acceptance | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Soul Cultivation | Dev-max, True Self | Subtitle says "twelve soul realms"; the list heading says "The 18 realms"; at True Self it says "The Eternal Soul is complete" (`soul.ts:243` names rank 12 for rank 18) | Read the count and the final rank's name from `SOUL_RANKS`; same in the unlock blurb | `ui/pages/SoulPage.tsx:85`, `data/unlocks.ts:375`, `engine/systems/soul.ts:243` | No number or realm name in these three strings is typed by hand; test asserts the text names the last rank | Reproduced |
| 1 | Legacy | Dev-max, True Eternity | Lifespan card: "16 / 219.9T years… at 241.9T years this life ends… brew longevity pills" | At True Eternity show "Ageless", drop the death and pill lines, keep Reincarnate Now as it is | `ui/pages/LegacyPage.tsx:102` | Dev-max shows Ageless; a mid-game save still shows years and the pill hint | Reproduced |
| 1 | Sidebar → Legacy | 100K imprints, tree fully mastered | Dot is `s.legacy.imprints > 0` (`App.tsx:513`); it was lit on the dev-max save | Light it only when some imprint rank can be bought now | `App.tsx:513`, `engine/systems/legacy.ts` | Dev-max: no dot. A save with an affordable rank: dot | Reproduced (dot) + In code |
| 1 | Dao Companion | Dev-max, stocked ring | Each gift picker holds 4,291 options, eight pickers on the page | Loved gifts first, a name search, qualities grouped under their item, chosen quality shown before gifting. Build the list only for the picker that is open | `ui/pages/CompanionsPage.tsx` | Page under 3,000 elements; a loved gift is reachable in two presses; the quality given is the one shown | Reproduced (counts) |
| 1 | Beast Taming | Capped Jade Moon Rabbit | 272 foods offered per beast; whether Feed appears at the cap was not run | At the cap show status and the next real requirement, no food picker; keep feeding for beasts that can gain | `ui/pages/M6Panels.tsx:312` | Capped beast: no picker, a status line. Uncapped: Feed works | Not re-checked (Feed) |
| 1 | Character, Soul, gear compare | Any | "Soul defence" in `stats.ts:110`, `CharacterPage.tsx:469`, `SoulPage.tsx:627`; "Soul defense" in `format.ts:85`, `:119` and `gearCompare.ts:22` | One spelling everywhere. **Owner's call** which; Physical and Qi use "defense" today | those files | A grep for the other spelling in `src/` finds nothing player-facing | In code |
| 1 | Treasures, bonuses | Any | Flat and percent Physique are both labelled "Physique" (`format.ts:83`, `:117`) | "Physique points" and "Physique %" in the filter and headings | `ui/format.ts`, `ui/pages/TreasuresPage.tsx` | The two filters are distinguishable by name alone | In code |
| 2 | Dao Comprehension (phone) | Dev-max | Page is 11,917 px. Throne at 524, "Dao abilities" at 3,075, Study tabs at 3,863, Your Own Dao at 10,781 | Jump links under the title: Abilities, Study a Dao, Throne, Your own Dao. Throne shows a summary of seated Daos and opens candidates only when editing | `ui/pages/DaoPage.tsx`, `DaoAbilities.tsx` | Each of the four is one press from the title on phone | Reproduced |
| 2 | Divination (phone) | Dev-max | 7,638 px. Read the Stars at 737; star groups to 6,800; first recipe band at 6,863 | Jump links: Read the stars, Recipes. Folding a star group keeps the current reading | `ui/pages/ArtisanPanels.tsx`, `SkillPage.tsx` | Recipes one press from the title; fold a group mid-reading and the reading is still there | Reproduced (positions); fold behaviour not re-checked |
| 2 | Beast Taming (phone) | Dev-max, 22 beasts | 9,590 px. Incubators 497, Companions 1,572, Your Beasts 2,272, recipes at 8,913 | Jump links with counts: Incubators (n of 5), Companions (n of 3), Beasts (22), Recipes | `ui/pages/M6Panels.tsx` | Each is one press from the title | Reproduced |
| 2 | Enchanting (phone) | Dev-max | 4,352 px. Sockets at 470, first band at 3,552 | Two destinations: Manage sockets, Inscribe glyphs. A missing glyph's name is carried into the recipe search | `ui/pages/ArtisanPanels.tsx`, `SkillPage.tsx` | From an empty socket, one press lands on that glyph's recipe | Reproduced (positions) |
| 2 | Meridians (phone) | Dev-max | 5,881 px. Minor Acupoints fill 1,093 to 3,160; Heavenly Gates start at 3,358 | Fold finished minor acupoints behind their count; put gates that can be acted on first | `ui/pages/MeridiansPage.tsx` | With all minors done, the first gate is on the first two screens | Reproduced |
| 2 | Gu Cultivation (phone) | Dev-max | 6,422 px. Aperture 518, Today's bill 679, Killer moves at 5,011 | A "Killer moves (n active)" link beside the aperture; the bill stays where it is | `ui/pages/GuPage.tsx` | Killer moves one press from the aperture | Reproduced |
| 2 | My Sect, Body · Physique (phone) | Dev-max | Tab strips scroll sideways with no cue: My Sect 629 px of tabs in 366; Physique 419 in 366. "Lower Realms", "Chronicle" and "Forged bodies" start off screen | A fade or arrow at the cut edge; scroll the chosen tab into view on return | shared `.tabs` CSS, `OwnSectPage.tsx`, `PhysiquePage.tsx` | The last tab is discoverable without guessing; returning to the page shows the chosen tab whole | Reproduced |
| 2 | Codex → Bestiary, Techniques | Dev-max | 447 creatures and 1,643 techniques, no search (only Items has one) | The Items search pattern on both tabs; only recorded names are searchable | `ui/pages/CodexPage.tsx` | Typing a recorded name finds it; an unrecorded one finds nothing | In code |
| 2 | Clan | No partner | Founding blocker text and link not run (my test script failed to open the page; not a game fault as far as I know) | First blocker links to Dao Companion; once partnered, show bond progress toward level 3 | `ui/pages/ClanPage.tsx`, `engine/systems/clan.ts:368` | With no partner, one press reaches Dao Companion | Not re-checked |
| 3 | Combat | Any | Button text is literally "Queue…" (`CardQueue.tsx:58`, `:158`) | "Queue kills" on beasts, "Queue batch" on recipes | `ui/CardQueue.tsx` | Label says what will be queued | In code |
| 3 | Proving Grounds | One encounter ready | Shows "Face all 1" (`ProvingGrounds.tsx:41`) | "Face all" only at two or more; a link from Combat when one is ready | `ui/ProvingGrounds.tsx`, `CombatPage.tsx` | One ready: a single Face button. Three ready: "Face all 3" | In code |
| 3 | Techniques → Paths | Unawakened puppeteer, painter, calligrapher | Text is built as "Take up a " + the path's name (`techniqueSources.ts:82`), giving "Take up a puppeteer" | Name the tool or practice per path | `data/techniqueSources.ts`, path data | Each line names something you can hold or do | In code |

### Carried over, not re-checked this session

These need a fresh character or a mid-game save, or a look by eye. None was run here, so each
still needs reproducing before it is changed.

- **Landing and About.** One clear start action for a newcomer, a one-line pitch, compact
  secondary links, desktop scroll and the backdrop edge, Terms and Privacy links, version opens Updates.
- **Account, creation, tour.** Turnstile's late load moving the Main menu about 56 px; whether the
  two gender cards share a portrait; origin cards 2 × 2; save-file chooser styling; first tour
  spotlight; START HERE cards on Combat, Character, Storage Ring and Techniques.
- **Header, Chronicle, sidebar.** Long name, realm and NEXT text; Gentle / Steady / Forceful against
  the Qi card border; last controls reachable above the Chronicle on Qi, Combat, Herb Gathering,
  Storage Ring and Techniques; pouch icon against the lock; YOUR DOMAIN beside the reorder arrows.
- **Modal close controls.** Only one was exercised here: Cultivators & saves closed with Escape,
  and so did the return-from-away banner. The × by pointer, icon contrast, pointer interception and
  focus return were not measured. Record browser, build,
  theme and zoom before touching a shared close handler.
- **Combat and Dungeons layout.** Portrait alignment, the tall Moonshadow Wolf King portrait, blank
  beast icons, Find a beast placeholder, Rogue Cultivator queue eligibility, long dungeon titles
  against realm badges, Keep going and Enter dungeon alignment.
- **Herb Gathering and professions on a new character.** Spirit Grass visible on arrival, level and
  XP near the task, start against queue against favourite, requirements on locked cards, remembered folds.
- **Character and Storage Ring.** Empty columns on You and Almanac, bonus rows as buttons, daily
  cue on Almanac and Character, Achievements requirement before unlock, item sheet above the Chronicle.
- **Techniques.** Belt arrows against slot direction, "chapter 2 of 54" wrapping, tutorial scope,
  Methods and Paths ordering, filter styling, Guide returning to the sub-tab.
- **Completion walk.** The four world-map layers, sect member and founder states, Martial Stage,
  the 3D Cave Abode and sect grounds (enter and Leave), Market and Teahouse switching, Overview
  waiting-list shortcuts.

---

## Suggested build order

1. Seclusion (1) and Universe (2): small, engine-safe, no save change, fix a broken promise each.
2. The lazy fold (3), with the Dao Companion and Beast Taming pickers in the same pass.
3. Galaxy to disciple (4), with the page-name change.
4. The P1 rows of the table (wording and wrong numbers), one commit.
5. Phone jump links (P2 rows), built once as a shared "on this page" strip and reused.
6. P3 rows, then reproduce the carried-over list on a fresh character.

Nothing here changes balance or the save shape. Item 1 has one balance question (should retreat
insight bank at a bottleneck) and the spelling row has one wording question; both are the owner's.

## Still unverified

- A seclusion term actually run to its end on the test clock (the zero payout is from reading the
  code path, which matches the earlier report).
- Simple and Everything detail levels, intermediate widths, zoom, keyboard-only use.
- Shipped-build timings (these are dev-build numbers).
- Signed-in play, a real phone, sustained 3D frame rate.
- Everything under "Carried over".
