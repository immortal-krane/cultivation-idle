# "Doors first" against the website's own pages

2026-12-24. Merge `f2b8c1a6` on local main, code read and compared by hand. Nothing in the code was changed.
**Seen** = I ran it. **Read** = from the code only. Nothing was looked at in the game or a browser.

## The short answer
- **Nothing found that breaks a save, pays twice, opens early or changes a price.** Nothing found that should hold back the push.
- **One real gap (1):** the inheritance arts, the sect founders' among them, cannot be won or held on Steam, and one page promises a founder's trial.
- **One small fault (2):** leaving a sect does not tell all it costs.
- The rest (3) is small things left out without a word.

## 1. The inheritance arts have no page, and one page promises them. Sure (seen and read)
- **Where:** `src/steam/doorOwnSect.ts:907` and `:946` promise "their founder's trial, library and gear". No file in `src/steam` calls `attemptSupremeTrial` or `beltSupreme` (`src/engine/game.ts:4085`, `:4091`).
- **On the website:** `src/ui/pages/SectPage.tsx`, `FounderPanel`, and `src/ui/pages/TechniquesPage.tsx:1010`: the Nine Sages, the Supreme arts and the sects' founding arts.
- **Steps, own sect:** beat an old sect, name "Their submission" as your term. The page says their founder's trial is open to you. No page has it.
- **Steps, a member:** be a Supreme Elder of the Azure Cloud Sword Sect at realm 9, and open every page the elder has. I walked 297 page openings: none names the founder's art. "Your manual and your arts" does not name it on its first page either.
- **What goes wrong:** the player is promised something they cannot find. The earliest of these arts opens at realm 5 (the Battle Sage Art), the six old sects' at realm 9. An art already held in a save can be neither seen nor changed.
- **Tried to disprove:** searched all of `src/steam` for the arts, the trial and the two calls. Nothing but unrelated names.
- **Smallest mend:** take "founder's trial" out of the two lines, and say on the arts page that inheritances are not here yet. The full mend is a page for them.

## 2. Leaving a sect tells less than the website. Sure (seen); small
- **Where:** `src/steam/doorSect.ts:127`, `leavePage`. The website shows `LeavingPrice` (`src/ui/FoundationsClanSect.tsx:32`) and who will think worse of you (`deedOutlookLine`).
- **Steps:** as a member, ask the elder, "Speak of leaving".
- **Said:** contribution lost, never to return, and the karma when it is a betrayal.
- **Not said:** your rank and stipend, the sect's bonuses, its shops and tournaments; from Inner Disciple up, that the sect forgets you in a later life; and, when it is a betrayal, whose regard falls.
- **Why it matters:** it cannot be undone. The engine has the words ready: `leavingCosts(state)` in `src/engine/systems/foundationsClanSect.ts:114`.

## 3. Left out without a word. Sure (read); each is small
| What the website has | On Steam | Where |
| --- | --- | --- |
| Dungeon: stop at any number of a drop, or when healing is down to a reserve; set these together with a number of runs; queue runs | "One more" of a drop, or a number of runs, not both. No reserve, no queue | `src/steam/doorDelve.ts:155`, `:303` |
| Auction: any bid | Five steps, 1 to 3 times the lowest | `src/steam/doorAuction.ts:28` |
| Auction: "Let it go" while you lead | Hidden while you lead | `src/steam/doorAuction.ts:137` |
| Buy any number: market, treasury, own sect's shelves | Fixed amounts (treasury and own shelves 1, 5, 10) | `src/steam/doorSect.ts:25`, `src/steam/doorOwnSect.ts` (`TAKES`) |
| Claim all finished missions at once | One at a time | `src/steam/doorSect.ts` (`boardPage`) |
| What the next rank opens in the treasury | Not said; the stipend and bonuses are | `src/steam/doorSect.ts:206` |
| Own shelves: everything, with the hall level it waits for | Only what is one level away | `src/steam/doorOwnSect.ts:428` |
| Heaven's Calamity (online, all players) | No page, said only in a code comment | `src/steam/doorBoss.ts:5` |

**A save in an Upper Lands sect** has no elder to speak to on Steam: a sect's door needs a land that holds it (`src/steam/doors.ts:75`), and those three have none. Its missions, shop and leaving are out of reach, unsaid. Only a save brought from the website can be in one. Read, not run.

## Checked, and no fault found
- **The live website:** the 13 files in `src/ui` move words and small sums into shared files. I read the whole diff and saw no change in what they do. Not tried in a browser.
- **Saves:** version 170, and the merge touches nothing in `src/engine`, `src/data` or `src/platform`.
- **Unlocks (seen):** a new cultivator asking for each of the 19 own pages by name got the requirement and no buttons where the page is shut.
- **Taken twice:** no reward found that a second press or a door in and out pays again. Claims are held by the engine, and most costly presses name what they were offered for. Read, plus three tests below.
- **Prices, limits, cooldowns:** shops, auction, boards, unions, sects, dungeons, secret realms, world boss, Gu, clans and own sect use the engine's own numbers and refusals.
- **Without an account:** no page I read shows online-only things.
- **Typing:** the clan pages say you cannot write a name yet. A sect of your own says it takes its specialty's name, and keeps it.
- **Towns:** renting, buying and storming are at the town's guard, and the clan page says so.
- **Books:** free, shut until the matching page opens, and riddles never give the answer.
- **Cut-off text:** a menu too tall for the screen is drawn smaller, not cut (`Hud.cs`, `Fit`).
- **Keyboard and controller:** up and down go line by line and skip what cannot be pressed; the reason stands under the button.

## Dropped after a second look
- "Sect missions cannot be queued": they can, under "What you have begun".
- "The teahouse hides teas after six": there are only three.

## Not proved
- How small a tall menu gets, how it reads on a real screen, and contrast: needs the game.
- Focus order on a real controller.
- Pages outside the list I was given (soul, body, home, companions, martial stage) were not compared.

## An older fault on the website, not from this merge
The restaurant shows a meal lasting longer when your cooking Dao is high (`src/ui/pages/SettlementPanel.tsx:503`), but eating there gives the plain time (`dine`, `src/engine/systems/settlement.ts:331`). Steam shows the true time. Read, not run.

## What I ran
- `npx vitest run src/steam/doors.test.ts -t "takes a request from the board|claims a finished mission once|shuts the gate behind them" --maxWorkers=1`: 3 passed, 14 skipped by the filter.
- A throwaway check in my scratch folder for the unlocks, the leaving page and the sect pages.
