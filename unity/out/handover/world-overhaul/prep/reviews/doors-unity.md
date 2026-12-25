# "Doors first", the Unity side: a third reading (lands-6-8, 2026-12-24)

Read: the merge `f2b8c1a6` against its first parent, everything under `unity/`, with the files it leans on (Hud, Hud.Map, Controls,
SaveKeeper, Account, Hunts, Rig) and the engine's side of the pages (`src/steam`: doors, doorTown, folk, engine, mapWords, and parts of the others).
Reading only: nothing was run, built or seen in the game. "Sure" below means sure of what the code does.
Files are in `unity/AscendantDaoSteam/Assets/Scripts/Game` unless a path is given.

**In short: nothing that harms a save by itself, and no page that cannot be closed. One fault is worth mending before players get it (1), three are small (2 to 4), one is a risk (5).**

## Faults

### 1. A quick second press of A or Enter answers the next page unread, and that can lose something for good
- **Where:** `Folk.cs:393`, `Open`. Every answer builds the page anew and `Hud.Button` gives the focus to its first button. Nothing puts it elsewhere, and nothing waits.
- **Steps (young cultivator, controller or keyboard):** take a request from a guard's board. Open the board again, go down to "Give up a request", press A twice quickly.
- **What goes wrong:** the first press opens "Give up a request", whose first button is "Give up: ..." for the first request held (`doorTown.ts:295`). The second press gives it up, and it does not come back to the board.
- **The same way, with more to lose:** "Choose it" on a bloodline, then "Choose the ..." for the whole life (`doorBody.ts:916`, `924`); "Blend in the ..." (`972`); "Abandon it" on a body (`580`); letting a dungeon run go (`doorDelve.ts:353`); selling all junk (`doorTown.ts:208`). Leaving or disbanding a sect is safe: "Stay" and "Keep the sect" come first there.
- **Also:** with a controller, "Buy 100" puts the focus back on "Buy 1" after every purchase.
- **Tried to disprove:** `busy` stops a second press only until the engine has answered, which should be sooner than a double tap. The breakthrough page guards against exactly this (`Cultivation.cs:261`, "two quick presses must not stake their qi", and `Focus`); these pages do not.
- **How sure:** sure of the focus and of the order of the buttons. How often a hand does it: not known. A mouse is much safer, since the button has to lie under the pointer.
- **Mend:** in `Open`, note the focused button's name before the old page closes, and select the button of that name if the new page has it. And let `Answer` ignore a press in the first 0.35 s of a page. The second alone closes the hole.

### 2. The map's filter buttons run off the screen, or under the card, with large text
- **Where:** `MapScreen.cs`, `Buttons()`: the row is always 1300 wide, starting 40 from the left.
- **Steps:** Settings, Text size to 160%. Open the map.
- **What goes wrong (16:9):** the sheet is 1920 / text size wide. At 160% that is 1200, and the fifth button, "Unfinished", runs from 1088 to 1340: its words are off the screen. It is cut from about 143% up. From about 102% up the row also reaches under the card at the right, and a tall card covers its last button or two.
- **Tried to disprove:** `Fit`, which shrinks tall menus, does not run on the map (`Hud.cs:137`). The keys 1 to 5 and the D-pad still work the filters.
- **How sure:** sure of the cut edge, by arithmetic. The card over the row depends on how tall the card is.
- **Mend:** make the row `Mathf.Min(1300, hud.Size.x - 80)` wide, and narrower still while a card is up, or stand it on the left in a column.

### 3. A page closed just after a press opens again by itself
- **Where:** `Folk.cs:377`, `Show`: it opens what the engine sends without asking whether the page is still open.
- **Steps:** at a stall press "Buy 1", then Esc at once, before the answer is there.
- **What goes wrong:** the page closes, the answer comes, and the page is back: the keys are taken from the world again and Esc has to be pressed a second time. If the map was opened in between, the page lies over the map.
- **Tried to disprove:** Hud closes at once, `page` becomes null, and `Show` goes on to `Open` in that case too. It never sticks: Esc closes the page, and the map under it is whole. The purchase is right either way.
- **How sure:** sure of the path. The gap is normally a few frames; it is longest while the engine is writing a save, and every press on a page asks for one.
- **Older than this merge:** gifts and wanderers' pages always had it. There are now far more presses to meet it with.
- **Mend:** in `Answer`, if the page was closed while waiting, show only the toast. In `Own` and `Use`, drop the page if another menu has opened since.

### 4. Tab opens "What is yours" but does not close it
- **Where:** `Cultivation.cs:92`: Tab (Menu on a controller) closes only the Cultivation menu and its own pages.
- **Steps:** Tab, "What is yours", Tab.
- **What goes wrong:** nothing happens. Esc, B and "Close" all work. Every other page reached from Tab closes with Tab, and the map closes with M.
- **How sure:** sure. Small.
- **Mend:** let that line also close when `Folk.Here.PageOf` starts with `self|`.

## A risk, not a fault found

### 5. One error in any page stops cultivation for the rest of the visit
- **Where:** `EngineHost.cs:202` runs what was asked inside the one `try` around the whole engine; `src/steam/engine.ts`, `speak`, `answer` and `mapWords`, catch nothing.
- **What would happen:** if any of the new pages throws, the engine's thread ends. The player reads "Cultivation stopped working", every page closes, and what was won since the last save is gone. The save itself stays whole.
- **How sure:** sure of the path. I know of no page that throws. It was so before this merge too, but there was much less page code behind it.
- **Mend:** catch in `speak` and `answer`, write the error to the log, and send back a toast such as "That could not be done just now." Not a silent catch: the log line has to stay, or the fault behind it is never found. An error half way through a press can leave that press half done, so such a line in a log is a fault to mend, not to live with.

## To look at in the game
- **The mouse pointer may jump to the middle at every press on a page.** Each answer closes the old page and opens the new one in the same frame, and that locks and frees the pointer (`Hud.cs:161`, `174`). Try "Buy 1" three times without moving the mouse. The breakthrough pages work the same way, so it may be known already. About even odds.
- **The filters' words on a controller** ("D-pad down   Resources") in a button 252 wide: they may take two lines.

## Looked for, and no fault found
- **A page over another, or one that cannot be closed:** apart from 3, none. The map, the settings, the seats' pages and the end of a road all wait until no menu is open. If the engine stops, every page closes.
- **Mouse and keys after closing:** given back by `Hud.Close` once the last menu goes, whichever way it is closed.
- **A fight while a page is open:** the animals are held (`Hunts.cs:70`). Nobody can be spoken to while threatened or with the sword drawn near a herd.
- **The world behind a page:** day, weather and people go on, as behind every menu. A shop that shuts for the night with its page open still sells until the page is closed.
- **Stories:** a talk answered by a page still counts, and its line waits until the page is closed. One's own bag beside an elder does not count.
- **Doors for the wrong person or land:** the engine asks again at every press. In a land walked into over a border the door says to make the journey first. In shops and teahouses only whoever is at the counter trades. Somebody of the crowd within 2.2 m comes first, even through a wall: a step to the side mends it.
- **A page asked for before the engine is ready:** `Own` and `Use` do nothing until it is. The map without the engine's words has no filters, and no error.
- **Saves:** one writer at a time, and presses close together share a write. Nothing in the Unity part changes the save's shape. Old saves need nothing.
- **Controller:** D-pad up is also the settings key, but not while the map is open. A door that cannot be pressed is passed over.
- **Map filters:** all five, on their own and together: none shows a place that was hidden before; stepping with Q and E works with none left; they are cleared when the map closes; taking a mark off the compass while "Unfinished" is on lets it go cleanly.
- **A change of land with a page open:** cannot be begun from the map. A road that ends meanwhile waits, and a town's page then closes with the reason at the next press. One's own pages do not hang on the land.
- **The checks** (DoorTour, FolkTour, StoryTour): `doors-check.py` makes its own throwaway save. DoorTour presses real buttons, so never start `-savecheck doors` by hand without `-account`: it would use the player's own cultivator.

## Not covered
The rules and prices in the 25 or so door files, beyond what the points above needed. How anything looks. Whether it compiles after later merges.
