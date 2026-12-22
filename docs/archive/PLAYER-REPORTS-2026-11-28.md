# Player reports, 2026-11-25 to 2026-11-27

Discord reports and ideas. Bugs are fixed and the small asks are built (uncommitted, save 139 → 140).
The larger ideas are on the roadmap (version 75), inside existing stages.

## Fixed

| Report | Who | What changed for the player |
| --- | --- | --- |
| Rare finds fill the Chronicle | Blackshard, Agralian | A worker puppet's rare find, your own while gathering and a monster's rare drop are now their own kind of line. Several within a minute read as one row ("12 rare finds · …") that opens to show each. A new switch under "Fine crafts", "Rare finds (gathering, puppets, drops)", keeps them out entirely. At the Chronicle's 200-line limit a repeating find now pushes out the oldest find, never a warning or a breakthrough. Chests, gifts and inheritances are untouched. |
| Cornered only takes a plain Fireball Talisman | Agralian | An encounter that asks for an item now takes any grade of it, plainest first. A Masterwork talisman was refused. |
| Seclusion can be started on the road | WhirlyKing | Sealing the door and Facing the Wall are refused while travelling: "You are on the road. Seal the door once you arrive." |
| Acupoint refining loses progress when you click another | Blackshard | What you put into an acupoint stays there when you stop or turn to another, and is taken up again when you come back ("Go on refining to rank 2", with how much is already in). Save 140. |
| Heavenly General Puppet has no icon in its combat slot; Legacy icons missing in Chrome | Adorian, Legion | Newer emoji a device cannot draw were swapped for older ones only in the main lists. Graded puppets, Legacy nodes, Chronicle lines and about thirty other places were missed. The swap now also runs on whatever is drawn, so none is left out. Only devices missing those emoji are affected. |
| "Growth speed +450.21999999999997%" | Xardio | Rounded: "+450.2%". |
| Spirit stones in a monster's Drops list have no short form | Aaru | Written like the dungeon chest's: "1.6Qn". |
| Talismans don't show their final numbers | Laughterer | The Storage Ring shows a talisman's numbers at its grade, as a pill's are: "Strikes for 1200% of your attack, once every 20 s", a buff's list, a shield's at your realm. |

## Already fixed before this batch

| Report | Who | Where |
| --- | --- | --- |
| Travel needs an extra click while meditating | Blackshard | 5aa1f7f, 11-27: you can set out while meditating. |
| Tribulation shows the result before the lightning | Atyi | e7cdae4, 11-25: the verdict comes at the end. The storm now gathers over your seated cultivator, the newer figure. |
| Selling window in towns jumps about | Atyi | e7cdae4, 11-25: selling holds still. |
| Confirmation before changing Supreme Dao | Aaru | In the code: it asks first and says what it costs. |
| Dungeon search, Face all, the queue folded and the Proving Grounds folding away | Agralian | 5350b66, 11-25: all four. |
| Search: focus the text field on open | Xardio | e7cdae4, 11-25: the search takes your first key. |
| Load a save file while signed in | Beleo | Already there: Settings, Saves tab, "Bring a save in" (paste or open a file), signed in or not. Also Cultivators & saves on the main menu. |
| Soul trial cannot be started | melody | Not a bug: the trial's beast had not been killed. Legion answered it. |

## Built from the ideas

| Idea | Who | What changed for the player |
| --- | --- | --- |
| Star a Dao | hentaiko, Legion | Every Dao card has a star. A starred Dao's ability comes first in the combat and utility slot lists, marked ★. Uses the existing favourites, so no save change. |
| Auto-refine the lowest acupoint | Blackshard | Meridians has a switch, "Refine the least refined acupoint first, moving on after each rank". On, each finished rank moves the refining to whichever open acupoint is furthest behind, and a newly opened acupoint or a new realm's ranks are taken up without asking. Off, it stays on the one you pressed, as before. |
| Only the first rare drop is news | Agralian | The first time you ever hold a monster's rare drop it is written as a kept line, "… The first you have held.", which the Rare finds switch does not hide. Every one after is a repeating find. |
| Which weapon path a sect supports | Blackshard | Each sect card says "Weapon style: Beast-Taming Whip, for Bian Cultivation" (its own gear's weapon and the path at home with it). Inheritances are manuals and bodies, which favour no weapon, so there is nothing to show there. |
| Lighter than the lighter walking mode | Adorian, Blackshard | Settings has "Lightest walking mode": everything the lighter mode drops, and no grass, rain, snow or small creatures. Not measured on a slow machine yet. |

## Needs the owner

1. **"Can you add a confirmation before it applies the change"**: the picture did not come through
   with the paste. Which screen was it?

## On the roadmap (version 75, no new stages)

| Stage | Added |
| --- | --- |
| 40 The things you asked for | Cultivation portrait by race and gender, as the art is made (Blackshard). |
| 52 Small things that save time | Consumables listed on the page they help, kept up for the activities you choose, resistance warning wherever a pill is taken (Laughterer, Fordal, Blackshard). |
| 56 Beasts that breed and evolve | A pass over every pet, moth against fox first (Xardio, Legion). Beast food that matters, and a leash (Blackshard, Adorian). Beasts that fight beside you, more beast arts on the whip (MMJ, Blackshard, Adorian). |
| 57 A world that changes | Reasons to travel to the World Below (Blackshard). Kept across lives: craft comprehension, path mastery, old sect inheritances (hentaiko). |
| 58 Crafts that connect | A spirit garden worth tending, with the tree across lives (Adorian). Tools for Divination, Gardening and Enchanting (Adorian). Double gather past its cap (Xardio, Legion, Blackshard). |
| 59 Breakthroughs you play | A sudden enlightenment now and then (Adorian). |
| 60 People with a nature | Favours from a full bond (Blackshard). A sect's own teachings cheaper, its pills in reach earlier (Blackshard). |
| 61 Fights that read the moment | Chaos dungeons (Atyi). A second path at part strength, a body or method per path (Adorian). |

The balance asks (double gather, sect prices, pet numbers, farm yields) went to the roadmap too: each
needs a number from the owner before it is built.
