# Player reports, 2026-11-29 to 2026-12-03

Discord reports and ideas. Bugs are fixed and the small asks are built (uncommitted, worktree
`itch-version-behind-63c49f`, save 155 → 156). The rest wait on the owner.

## Fixed

| Report | Who | What changed for the player |
| --- | --- | --- |
| Guarding a companion's breakthrough always fails | LauCaRo, Dothal | The watch needed 30 minutes of meditation inside 3 in-game days, which is 12 real minutes: it could never be kept. The window is now 12 days (48 minutes), and the card says so. Meditation while away counts. |
| Standing guard while in seclusion | WhirlyKing | Refused behind a sealed door, and seclusion no longer counts toward the watch. |
| "The Empty Seat" after leaving a master by Facing Trial | Chaim | Only a master you walked away from summons it. A trial won is an honourable parting. (A successful seclusion never gave the broken-seclusion demon: nothing summons that one at all.) |
| Steady the core resets on "Form it when ready" | Agralian | What you have sat is kept, as the text promised, and picked up again if you steady once more. |
| A peak deed asks 3 roads where the map has 2 | Agralian | The far-land deed asks only as many roads as the places open to your realm reach from where it was given (1 to 3), and says the number. |
| Wheel-Worn Soul stays at 0 | Agralian | It counted a combat stat (a rebirth art turning a fatal blow), not your lives. It now counts reincarnations. |
| Cannot drive a beast out of the abode while in seclusion | 9thsliceofpie, Chaim | Driving raiders out of your own abode is allowed in seclusion; the term keeps running. |
| "46 of 45 parts of the game have opened" | JOLicorice | The count only counts pages that still exist, so it can never pass the total. |

## Already fixed, or not a bug

| Report | Who | Answer |
| --- | --- | --- |
| Max-level beasts cannot take beast cores, purity stuck at 35 | Legion, JOLicorice | Fixed 11-30: a core still raises purity at the taming limit, up to 75 (the Feed menu has "To purity limit"). A test now covers it. Past 75 is a design question, below. |
| Dao of Wood regrowth skips fertiliser | TvStatic | Fixed 12-01 (19065ab). |
| Still Soul Pill is a cultivation pill | Summer Leon | It is a soul pill: +40% soul nurturing speed and it cures a Soul Scar. Keep-up waits for soul nurturing because it does nothing while meditating. |
| Combat pills lower the odds | Summer Leon | Every pill adds toxicity; past your limit toxicity lowers breakthrough chance. Working as designed. |
| Soul trial unavailable | NorrynNovis | Solved by the player: the trial's boss had to be fought again this realm. |
| Heaven-Made talisman "out of stock" beside an active grade | (screenshot) | Each grade is its own item; keep-up reports the grade you ticked. |
| Heavenly calamity always "looking to the sky" | hentaiko | That line only shows while the server answers. Needs a signed-in cloud save and migration 021 live; the itch build has no accounts. Not reproduced. |
| Gear set dropdown in the top bar | Zero-Cold | Already there ("Set: … Wear it"). |
| itch build two versions behind | Laughterer | Rebuilt and tested; waits for the owner's upload. |

## Built from the asks

| Ask | Who | What changed for the player |
| --- | --- | --- |
| Open all gifts | Summer Leon, mrityunjay | "Open all" (or "Open N" when today's limit is lower) beside Gifts waiting for you. |
| Gift all friends at once | Summer Leon, mrityunjay | "Send each a red envelope (N)" beside Your friends, for everyone not yet sent one today. |
| See who can be debated without going Dao by Dao | Guildhart | The riddle's Dao list says "· 2 to debate" beside each Dao with someone still free today. |
| Gear row on Beast Taming and Spirit Farming | Guildhart | Both pages have "Gear for …" like every other craft. |
| A fishing rod | hentaiko, Adorian | Forged at the anvil in every grade like the other tools: quicker casts and a chance of a double catch, glyph sockets too. Save 156. |
| Puppets that fish | Summer Leon, JOLicorice | The Wooden Gatherer Puppet casts with your bait and lands real fish (they go in the fish book too). It cannot make bait. |
| Union Hall shows what you hold | hentaiko | Each union market row says "you hold N". |

## Built from the open questions (the owner: build what Claude recommends, drop the rest)

| Question | Who | What changed for the player |
| --- | --- | --- |
| Guard window | LauCaRo, Dothal | Kept at 12 in-game days (48 minutes) for 30 minutes of watch. |
| Kindness made sworn enemies | JOLicorice | A friend who minds what you did lowers rivalry by 3 at most and never below 0. Enmity from a real fight is left where it is. |
| Auto-accept quietly lowered affinity | Max4, TvStatic | The Chronicle line now reads "Answered Wen Li's challenge (automatic): Qiao Wanqing minds it", so the drift is seen. |
| Broken-seclusion demon never came | (found in the check) | Breaking a seclusion early by your own hand now summons The Opened Door at the next heart demon trial, as the other demons are summoned from what you have done. A completed term never counts. |
| Fated's luck cancels Hardened by misfortune | hentaiko | From the second life, character creation offers "Leave Fated's gift behind this life: fortune N instead of M", saying what each costs. Not shown in a first life, so a new player cannot pick it blind. |
| Professions into a new life | El (the owner said yes) | Legacy page and rebirth screen: "Hands that remember". Choose up to 2 crafts; each begins the next life at half the best level it reached. Half the level is a small share of the XP, so it spares the first stretch only; the realm still caps it and Muscle Memory speeds the rest. Save 156. |

## Answered

- **hentaiko, "does the breakthrough grade remember the extra stats?"** A grade raises your base stats for the whole realm it brought you into (Fine +1%, Perfect +3%, Heavenly +5%). The next breakthrough's grade replaces it: grades do not stack, and the bonus is not a one-off for the next breakthrough either.

## Dropped

- Raising beast purity past 75 by feeding, and the abode's 95% hold ceiling: no change. Feeding to 75 is the intended road, and with raiders now answerable in seclusion a strong cultivator can always drive them out.
- Conc's slow loading: nothing to act on without their device, browser and a save. Ask them for those.

## Ideas built (the owner: "build them")

| Idea | Who | What changed for the player |
| --- | --- | --- |
| Companion requests wait in seclusion | LauCaRo | A request from your Dao companion, a close friend or a friend asking you to stand guard stops counting down while you are sealed in, and none arrive then. A friend in mourning waits for your comfort too. |
| Someone answers abode raids while you are away | Xie Yang | Abode, Defence: choose nobody, "I answer it myself", or a combat puppet not in use. When raiders make to leave unanswered, the one chosen fights their leader with the in-person odds (a puppet with only its own share of your attack). Answered for you it leaves 2 beast cores; going home yourself still leaves 4. |
| Weapons left in the world | Legion | Legacy page, "Left in the world": a card per weapon (life, kills, the piece it would come back as and its stats) with "Let it rest", which removes it for good, no reward. The encounter that offers one now shows its stats first. |
| Combine weapons in bulk | allhailgingging | Forging, Gear work: "Merge every pair", one confirmation listing what it makes, the single merge's costs and odds; locked, worn and named weapons left out. |
| Incense in keep-up | Juria | Soul-Calming Incense can be ticked; it is lit again as each stage of the soul begins. |
| Merchants at high realms | mrityunjay | Past Dao Ancestor merchants and the Tally Exchange keep their top shelf at rising prices, so "Known on the Road" can be earned in any life. |
| Clan money by realm | Aaru, Legion | The bloodline's seal pays a tenth at birth and the rest as each realm is reached again, sized by the play each realm is worth and never shrinking, up to the realm it was sealed in. Paid by itself with a Chronicle line; the Clan page shows what is held and when it comes. |
| Opportunities come round, and say what they did | mrityunjay | An encounter that has gone unmet past its usual gap grows more likely, up to 5× (Grade 1 exploring: all met by about 66 finds, was 123; rare still rarer). The record shows what each choice gave or cost last time. |
| Saved puppet layouts | Ava, Legion | Puppet Workshop, "Worker layouts": up to 5 named layouts to save and lay out, and "fill every empty slot with this puppet" from any slot. |
| Beasts in your own order | Guildhart | ↑ and ↓ on each beast card; starred beasts stay first. |
| Throne mark on the map | Adorian, hentaiko | 👑 on the capital whose Throne you hold, gone when you lose it. |
| Sect shelf and treasury filters | Jesus Kistus Amogus | The market's kind tabs and "Order by", plus "All but gear". Both now start cheapest first. |
| Where to find new things | Legion | Dev logs stay text only; each new thing now says where it is found. |

Dropped: time and trades with every Dao companion at once (that is the interaction itself), free travel at high realms (teleport cost is one of the few late spending sinks), luck past 100 for opportunity odds, "more complex Dao companions" and "inheritance arts keep progress" (too vague to act on without asking).

## Tests run

- `npm test -- src/engine/stage58r4.test.ts -t "fishing rod and puppets" --maxWorkers=2`: 2 passed.
- All 20 test files this batch touched, run together: 276 passed.
- `npm test -- src/engine/carriesOn.test.ts --maxWorkers=2`: 2 passed (hands that remember, and the carry-on tags).
- `npm test -- src/engine/natures.test.ts -t "minding a deed never|automatic answer" --maxWorkers=2`: 2 passed.
- `npm test -- src/engine/m11.test.ts -t "Opened Door" --maxWorkers=2`: 1 passed.
- `npm test -- src/engine/peak.test.ts src/engine/m13.test.ts -t "watch can be kept|Empty Seat|standing guard for a friend|what you did summons" --maxWorkers=2`: 4 passed.
- `npm test -- src/engine/peak.test.ts src/engine/stage54r2.test.ts -t "far land|changing your mind|Wheel-Worn|core steadied" --maxWorkers=2`: 5 passed.
- `npm test -- src/engine/beastEvolution.test.ts -t "taming limit"` and `npm test -- src/engine/abodePage.test.ts -t "driven out"`: passed.
- The UI changes (gifts, riddle, gear row, union count, Fated choice, Hands that remember) were syntax-checked only. Typecheck and browser tests run at `/ship-game`.
