# Stage 52, Release 3: shorter routines in every system

Roadmap stage 52 "Small things that save time" (public roadmap v68). Releases 1 (`3cf41f6`) and 2
(`d712834`) are live. This is Release 3: the repeated work inside each system, page by page.
Release 4 (waiting that is worth it) gets its own plan later.

Same rules as before: nothing changes what anything costs, gives or takes to make; choices that cost
something or shape a build stay deliberate (natal binding, merging, breakthroughs, scarce pills,
relationships, territory and story); every shortcut shows what it will do before it does it.

Release 3 is the widest of the four, so it ships in two halves (3a, 3b), each its own release with
its own verify, devlog and roadmap tick. 3a is the pages players named most in the poll
(cultivation and professions); 3b is the rest.

## What each item already has

Checked in the code on 2026-11-22. "Have" is not rebuilt; "Gap" is the work.

| # | Item | Have | Gap |
| --- | --- | --- | --- |
| 1 | Qi, Body and Soul say what you train, when the next result comes, what stops you first | Qi: time to next stage on the Cultivation strip. Body: time left in the stage and "supplies for N of M sessions". Soul: hours of Deep the Essence pays for; Deep already falls back to Still when Essence runs out | The same three answers in one line on each road, in the same words; Soul says what Still would recover |
| 2 | Breakthrough and trial preparation remembered | The breakthrough panel picks pills each time (page state, lost on leaving); Release 1's Go/Back exists | Remember the chosen pills and options; a missing pill's Go comes back to the panel as it was; earliest readiness time when a timer is the only blocker |
| 3 | Pills say what they will do before you take them | The Storage Ring lists a pill's bonus and duration; "Use ×N" stops before your toxicity limit | Before you press: what it gives in your numbers (qi, % of the stage, insight), toxicity now → after, and what one more would do |
| 4 | Crafting compares recipes, filters, remembers | Search, kind tabs (remembered per profession), "only what I can make now" | Compare the recipes that make one item; filters "one ingredient short" and "for a goal"; remember the last recipe and amount per profession; from a material's "used in", the recipe and back |
| 5 | Fields, beasts, eggs, Gu | Auto-harvest and replant; beasts fed to next level/limit (Release 2); egg reminder on Overview; starving Gu warned on its card and Overview | Plant several empty plots at once; say why replanting stopped (no seeds, no Pill Dregs, other); an egg's card names the free incubator or when one frees; Gu: time to the first loss on the Gu page header |
| 6 | Rematches and dungeon runs with stop conditions | Dungeons run a set number of times or until you stop; the queue repeats fights; healing reserve on queued fights | Dungeons also stop at a drop held, at a healing reserve, or after a defeat; routine loot grouped into one line per run, rare drops and first clears kept apart |
| 7 | Storage: junk, learned scrolls, protected | Junk marked one item at a time; locks; bulk junk sale; "already comprehended" on the slot | Tick several to mark as junk at once; a "learned" filter; junk sale and marking skip what a goal, a restock rule or a queued craft needs, and say so |
| 8 | Merchant from a shortage, meal again, recent places | Release 1's Go reaches the town; restaurants show the current meal and its time | A shortage's Go for a bought item opens that market with the item found and the amount filled; "Order again" for your last meal, saying what it replaces; recent and favourite places at the top of the map's travel list |
| 9 | Disciples, hand-ins, expeditions | One disciple's errand repeats; Release 2 remembers your expedition place and role | Tick several free disciples and send them on the same errand, with who is away and what it interrupts; "Hand in all ready" for finished commissions with fixed rewards |
| 10 | Arts and Daos | Techniques page filters by path, role, owned; search | Filters "equipped", "usable now", "close to next mastery"; compare a card with what its slot holds without losing the search; a requirement's Go to its teacher, scroll or foe, and Back |
| 11 | Worlds, sanctuary, building | The Three Thousand's "Worked on" list and direct resume | One "next to move forward" line per page (world, sanctuary, cave abode building) naming the single project you can advance now and why the others wait |
| 12 | Active marked with a label as well as colour | Active cards use a coloured border (`active`) | An "Active" / "Equipped" / "Worn" word on every such card, readable by a screen reader and by keyboard focus, checked page by page |
| 13 | Quick Search recents and actions; place kept; phone reach | Ctrl+K search to the exact card; pages remember scroll | Recent places at the top of an empty search; a direct action on common results (Queue, Fight, Read); focus returns where it was when a drawer closes; the main action of a selected item stays on screen on a phone |
| 14 | Compact view, and a line beside weighty choices | Detail levels (Simple, Standard, Full) and compact page headers | Owner question C |

## The two halves

**3a: cultivation and professions** (items 1, 2, 3, 4, 5, 7, 8)
1. The three answers on Qi, Body and Soul (one shared line component).
2. Breakthrough preparation remembered, Back from a missing pill, earliest readiness.
3. Pill preview in your numbers.
4. Crafting compare, filters, last recipe and amount, "used in" and back.
5. Fields planted together and replant reasons; eggs and Gu lines.
6. Storage: junk in bulk, learned filter, protected stock.
7. Market from a shortage, Order again, recent places.

**3b: combat, people, arts, worlds and getting around** (items 6, 9, 10, 11, 12, 13, 14)
8. Dungeon stop conditions and grouped loot.
9. Disciples together, hand in all ready.
10. Arts and Daos filters, compare, requirement Go and Back.
11. "Next to move forward" for worlds, sanctuary and building.
12. Active labels, page by page.
13. Quick Search recents and actions, focus kept, phone reach.
14. Compact view and the weighty-choice line (as the owner decides).

## Save change

Probably one bump, at 3a: `SAVE_VERSION` 130 → 131 for the remembered breakthrough preparation
and last recipe per profession, if they go in the save (owner question A). Everything else is
worked out from what the save already has, or kept on the device.

## Tests

Unit: the three answers match the existing estimates; a remembered breakthrough choice survives a
reload and drops a pill no longer held; the pill preview's toxicity and gain match `usePill`; junk
marking skips goal, restock and queued-craft stock; plant-several uses one seed per plot and stops
when seeds run out; dungeon stop conditions end the run at the right point; "hand in all ready"
gives what each hand-in would.

Browser (`e2e/save-time.spec.ts`, extended): leave the breakthrough panel for a pill and come back
to the same choices; mark three items as junk at once; plant three plots in one press; send two
disciples together; open the map with a recent place at the top; Quick Search shows recents.

## Journeys: before and after (from the code; measured in the game when built)

| Journey | Before | Target |
| --- | --- | --- |
| Leave the breakthrough panel to make a pill, come back | pills chosen again (2-4 clicks) | 0: kept |
| Plant 6 empty plots | 6 × (choose seed, plant) = 12 | 2 |
| Mark 8 low-grade items as junk | 8 × (select, mark) = 16 | 9 ticks + 1 |
| Buy what a batch is short, from the plan | Go to town, find the stall, find the item, type the amount (4-6) | Go, Buy (2) |
| Send 3 disciples on the same errand | 3 × (open, choose, send) = 9 | 3 ticks + choose + send (5) |
| Same meal again at a restaurant | find it in the menu, order (2-3) | 1 |

## Questions for the owner

A. Remember the breakthrough preparation and the last recipe and amount per profession **in the
   save** (so they follow you between devices, one save bump), and keep filters, searches and recent
   places **on the device**? Proposal: yes.
B. Dungeon stop conditions: stop when you hold a drop, at a healing reserve, and always after a
   defeat, so a lost run never pays the next entry by itself (to be checked against what a defeat
   does today when built). Proposal: yes, all three.
C. Compact view: a Settings switch "Compact" that tightens spacing and puts each card on fewer lines,
   separate from the detail level; and the short line beside unfamiliar or weighty choices shows at
   Simple detail only. Proposal: yes, in 3b, built last so it can be cut without holding the rest.
D. Two halves: ship 3a first, then 3b. Proposal: yes.
