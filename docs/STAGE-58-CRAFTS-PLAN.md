# Stage 58: Crafts that connect (plan)

**Status, checked 2026-12-22:** built and live. The text below is the plan as it was written.

Written 2026-11-30 from the fifteen items on the roadmap page's stage 58. Our own names, words and
numbers. The aim: the professions feed each other, and there is more to do at the station for a
player who wants it, while idle crafting stays exactly as good as it is today. Nothing here is ever
needed to progress.

## What the game has today

- **Twelve professions** (`data/skills.ts`): three gathering (herbs, mining, woodcutting), the
  artisan crafts (alchemy, forging, talismans, formations, cuisine, puppetry, enchanting), Spirit
  Farming (passive fields), Beast Taming and Divination. No fishing.
- **Grades** (`data/crafting.ts`, `QUALITY_THRESHOLDS` 40/65/85/150): crafted pills and gear come
  out in grades. Nothing marks a fine batch beyond its grade.
- **Hand-crafting** (`systems/handcraft.ts`, `world3d/handGames.ts`): at a station in the cave abode
  a short game adds up to 15 quality to the batch, or for an ungraded craft up to a 75% chance of a
  double batch. Never needed, never worse than idle.
- **The double-gather cap** (`systems/skills.ts`, `bonusChance`): gathering's chance of a double
  haul and an artisan craft's chance to keep its ingredients both stop at 80%. Every bonus past that
  does nothing, which is what Xardio, Legion and Blackshard reported.
- **Tools** (`data/gatheringTools.ts`, the tool rack): furnace, hammer, flame, brush, compass, wok,
  knife, and the axe, pickaxe, sickle and leash. Divination, Spirit Farming and Enchanting have none.
- **Linked materials, a little**: paper and ink for talismans (cloud paper, cinnabar ink and
  inksticks), pill dregs as the only fertiliser, monster parts into forging. No ingots or extracts:
  forging takes ore straight from the mine.
- **Recipes** are bought or levelled into, plus the lost road recipes from a torn page
  (`data/roads.ts`) and stage 57's lost recipes kept across lives. None are found by trying.
- **The Herb Garden room** (`data/abode.ts`) makes fields faster and fuller and shelters them in
  winter. There is no tree and nothing a field gives your formations or spirit vein.
- **Gu** (`data/gu.ts`) are the only poisons, and they are kept, not put on a blade.

## The stage in four releases

### Release 1: the work of your hands (items 1, 2, 7, 11, 12)

- **Double gathering past its limit**: the share of a double haul above 80% is kept and becomes a
  chance of a third, when you gather yourself (a worker puppet stays at the old cap). The page
  shows the double and the triple. The same for artisan preservation above 80%: a chance the batch
  comes out with one more. Numbers are question 1.
- **Tools for the three crafts without one**: a **divining board** (Divination: readings come
  sooner, a little more often right), a **spirit hoe** (Spirit Farming: fields grow faster, harvests
  bigger), an **engraving stylus** (Enchanting: glyphs set faster, a little more often a grade
  higher). Forged at the anvil, set in the tool rack, take tool glyphs like the axe.
- **Hand-crafting for more crafts**: the abode's hand games reach cuisine, formations, puppetry and
  enchanting, each a short game of its own kind. Still never needed, still never worse than idle.
- **Omens on a fine craft**: a batch that comes out at the top grade, or two grades above what the
  recipe usually gives, shows an omen: clouds over the cauldron for a pill, a ring of light on the
  anvil for a blade, ink that moves for a talisman. A pill of Heaven grade or better can call a
  small tribulation of its own when hand-crafted: stand through it for a little extra, or let it
  pass. Pushing a hand-crafted batch further can burst the furnace (question 2).
- **Masterpieces**: at level 99 in a craft, with that craft's finest manual read and every room of
  the workshop built, a hand-crafted batch has a small chance of a masterpiece: one named item a
  grade above the top, with its maker's name, counted on the Legacy page.

### Release 2: materials that link the crafts (items 3, 4, 5, 9)

- **Refined materials**: ingots smelted from ore at the forge, herb extracts at the cauldron, paper
  pressed from herbs and wood, ink brewed by the alchemist. The old recipes keep working with the
  raw material; the refined one gives a better result or a shorter time, so linking is the better
  road, never the only one.
- **Properties**: each refined material carries one or two (sharpness, hardness, swiftness,
  warmth, clarity, toxicity), shown on its card. A weapon forged with a sharp ingot gains a little
  attack, armour with a hard one a little defence, worn gear with a swift one a little speed.
- **Invent a recipe** (grand master, level 99): put any three refined materials together and the
  game names the result from their properties; a working invention joins your recipes for good,
  across lives. One a game week, so it stays an event.
- **Blade poisons**: brewed at the cauldron from venomous herbs and Gu leavings, applied from the
  belt, coating a blade for a few blows (poison, slow, weaken), one at a time.

### Release 3: things to find and wait for (items 6, 8, 14, 15)

- **Learn by studying an item**: study one you own for a day of game time and learn its recipe,
  the item unharmed; or take it apart in an hour, learning it with a chance and getting a material
  back.
- **Hidden recipes for Alchemy and Cuisine**: a blank line in each list for every recipe not yet
  found. Putting an unusual ingredient in at the cauldron or wok can find one; the blank says what
  kind of ingredient it wants once you are close.
- **Leave it and it changes**: ore in a spirit spring, herbs drying in the sun, wine in a cellar, a
  blade under moonlight. A few slots in the abode; where and how long decide what comes out, and the
  slot says what it will be when.
- **Craft unions**: one per craft in the cities, a yearly exam (a set batch at a set grade by a set
  day). Pass and your work carries a hallmark, worth more at every market, and the union's market
  opens to you.

### Release 4: the garden and the water (items 10, 13)

- **A spirit garden worth tending**: bigger harvests from the Herb Garden's top levels, three more
  fertilisers (beast dung from the pen, ash from the forge, spirit-spring silt) each helping a kind
  of crop, and a **spirit tree** planted once that grows across lives through seven stages, with a
  gift at each. A full garden adds a little to your formations and your spirit vein.
- **Fishing**, a new profession and page: the catch depends on the bait, which bait takes which
  fish is learned by trying and kept in a book, spirit fish go to the kitchen, and a pond in the abode
  breeds what you bring home. Every land's water has its own fish.

### Release 2 as built (owner: "Build Release 2 first", 2026-11-30)

The game already lets the material you forge with choose a piece's stat (`data/gearAffixes.ts`,
`systems/gearForge.ts`: copper for Keen, silk for Graceful, and so on). Release 2 builds on that
instead of a second system:

- **Refined materials** (`data/refined.ts`), each made by one craft from another's raw goods, and
  each with one property:
  - Ingots at Forging from ore: Copper and Cold Iron (sharpness), Black Iron (hardness).
  - Woven silk at Forging from spider silk (swiftness), a frost jade plate (clarity).
  - Extracts at Alchemy from herbs: Spirit Grass and Jade Ginseng (potency).
  - Paper pressed at Herb Gathering from grass and spirit wood, ink brewed at Alchemy (fluency).
  - Venom extract at Alchemy from toad venom (toxicity), the base of blade poisons.
- **Work it in**: each graded craft's setup gains a "Work in" choice. While you hold the chosen
  refined material, every batch spends one and gains quality. At the anvil, a weapon or robe whose
  slot takes the property comes out already forged with its stat (sharpness Keen, hardness Bulwark,
  swiftness Swift on a weapon and Graceful on a robe, clarity Deep on a treasure), at a band from
  your Forging level, the same stat the forge's own step gives. Old recipes are untouched.
- **Invent a recipe** (Alchemy 99): put any three refined materials together and the game names an
  elixir from their properties (sharpness attack, hardness vitality, swiftness attack speed, clarity
  qi recovery, potency cultivation, fluency profession speed, toxicity lifesteal). A new invention once
  a game year (a real day); an invention is kept for every life after and brewed again from its three
  materials.
- **Blade poisons**: three coatings brewed at Alchemy from venom extract, set on the talisman belt.
  One coats your blade for eight blows: Serpent (venom), Numbing (each blow holds the foe's next
  strike back), Withering (the foe's attack weakened). One coating at a time.

### Release 3 as built (owner: "Build Release 3 first", 2026-11-30)

- **Study and take apart** (`systems/study.ts`): a study desk in the abode holds one item at a time.
  Studying takes 30 minutes and keeps the item; taking it apart takes 5 minutes, spends it and gives
  one of its recipe's materials back. Either way you gain comprehension of the recipe that makes it,
  as much as 25 batches would give, and a lost or hidden recipe behind it is learned. (Recipes here
  open with level, so "learning" a recipe is its comprehension, which makes batches finer and, at
  mastery, two at a time.)
- **Hidden recipes** (`data/hiddenRecipes.ts`): three at Alchemy and three at Cuisine, each opened by
  one unusual ingredient. The recipe list shows a blank line for each one not found; once your level
  reaches it, the blank says what kind of thing it wants. "Experiment" puts one of anything you hold
  in the cauldron or wok: the right one finds the recipe, kept for every life.
- **Leave it and it changes** (`data/ageing.ts`): three places in the abode to leave things, each
  needing its room: ore in the Spirit Spring, herbs drying in the Herb Garden, rice wine in the
  Scripture Hall's cool cellar, and a blade under the moon (any time, but only the night hours count).
  Each says what it becomes at each length of time; take it out whenever you like.
- **Craft unions** (`systems/unions.ts`): one per graded craft. Join for a fee; each game year (a
  real day) the union sets an exam: a number of one recipe at a set grade or better. Hand it in that
  year to pass and win the union's hallmark: what that craft makes sells for 15% more, and the
  union's market opens (refined materials and the craft's tools at a fair price). A failed or missed
  exam costs nothing but the year.

### Release 4 as built (owner: "Build Release 4 first", 2026-11-30)

- **A garden worth tending** (`systems/garden.ts`):
  - The Herb Garden's levels 8 to 10 each add another 10% to every harvest.
  - Three more fertilisers beside Pill Dregs, each best for a kind of crop: Forge Ash (made at
    Forging from spirit wood: the field grows half again as fast), Spirit Beast Manure (the Beast Pen
    gives one every two hours: roots bear twice as much) and Spirit Spring Silt (the Spirit Spring gives
    one every two hours: flowers bear twice as much and their rare find comes twice as often). Pill
    Dregs keep their +50% on anything.
  - A full garden, every open field growing, feeds the abode: +3% cultivation (the spirit vein) and a
    fifth off your arrays' upkeep.
  - **The spirit tree**: planted once in the Herb Garden and kept for every life. Every harvest feeds
    it; it grows through seven stages, each with a gift that lasts for good (more harvest, faster
    fields, qi recovery, luck, lifespan, cultivation, Dao insight).
- **Fishing**, a new profession (`data/fishing.ts`, `systems/fishing.ts`), opened at Qi Condensation:
  - Five waters from a stream to an abyss and five baits made at Fishing. Each water and bait is a
    recipe; each water holds a common fish and a spirit fish, and each fish likes one bait. Which bait
    takes which fish is learned by trying: a recipe card says what it has caught so far (the fish book).
  - Five dishes at Cuisine, each from a water's fish and its spirit fish.
  - A pond in the Spirit Spring room: put in two spirit fish of a kind and it breeds one more every
    six hours, up to eight; take them out whenever you like.
  - Emoji until the owner paints the fish.

## Save shape

Release 1 adds the three tools (new item and tool kinds, a save step only if the tool rack keeps a
fixed list) and masterpiece counts. Release 2 adds properties on items and inventions. Release 3 adds
studied recipes, found hidden recipes, abode waiting slots and union standing. Release 4 adds the
tree, fertilisers, the fishing skill, the fish book and the pond. Each release bumps
`SAVE_VERSION` from 147 with a migration where the shape changes.

## What stays as it is

- Idle crafting gives what it gives today. Every new thing adds a road beside the old one.
- No recipe the player has now needs a refined material.
- The worker puppets keep the old 80% cap.

## Decided (2026-11-30, the owner: "Yes, build R1", taking the suggestions)

1. **Past the cap**: every point above 80% is half a point of chance for a third item (120% gives
   an 80% double and a 20% triple). Your own hands only; worker puppets stay at 80%.
2. **The furnace burst**: only when you choose to push a hand-crafted batch, and it loses that
   batch and nothing else.
3. **Fishing**: starts with emoji, the owner's paintings replace them.
4. **Order**: Release 1 first.

## Built so far

- **Release 1** (save 148, not committed):
  - **Past the cap** (`systems/skills.ts`, `rawBonusChance`, `overflowChance`): half of every point
    above 80% is a chance of a third: a triple haul when gathering, one more batch when a craft keeps
    its ingredients. Rolled only in `completeAction`, so worker puppets keep the old cap. The recipe
    card shows `×2 80% · ×3 n%` (or `Preserve 80% · one more n%`).
  - **Three tools** (`data/gatheringTools.ts`): the Divining Board (divination speed and double
    haul, like the axe), the Spirit Hoe (fields grow faster and bear more, `systems/farming.ts`), the
    Engraving Stylus (enchanting speed and a chance of two glyphs). Eight grades each, forged at the
    anvil, set up on their own page, and they take tool glyphs.
  - **Hand-crafting**: cuisine, formations and puppetry already had games, so the new one is
    enchanting: a **glyph stone** in the Forge room, where a light runs round six nodes and you seal
    each as it passes (`world3d/handGames.ts`, `HandWork.tsx`). Rooms already arranged get the stone
    at the end of their list.
  - **Omens** (`systems/fineCraft.ts`): a batch at Peak or above, or two grades over what the recipe
    usually gives, writes a sign over the work in the Chronicle, one line per craft.
  - **Pushing**: at the station, after working a graded batch by hand, "Push it further" adds 12
    quality and a 30% chance the batch bursts. A burst loses that batch only (no dregs, half xp).
  - **A pill's own tribulation**: a Heaven-Grade pill batch worked by hand calls clouds, shown on the
    Alchemy page: stand through it (60% plus Alchemy level / 330, at most 90%) for half as many again
    (at least one), or lose one pill; letting it pass costs nothing.
  - **Masterpieces**: a grade above the top, Masterpiece (pills 2.1x, gear and crafts 2x, never from a
    roll), kept off the five-rung grade ladders (`MASTERPIECE_GRADES`, `allGradesOf`) so every ladder
    keeps its colours; a masterpiece shows in the top colour, told apart by its name.
    At level 99, with the finest tool of the craft in the rack and the craft's room built to the top
    (alchemy, forging, formations, puppetry; talismans and cuisine have no room), a hand-worked batch at
    the top grade has a 3% chance (times luck) of one piece a grade above. Kept on the life's record
    on the Legacy page. The roadmap's "finest manual" became the finest tool: the crafts have no
    manuals.
- **Release 2** (same save, 148, not committed), as designed above:
  - Ten refined materials (`data/refined.ts`): five at Forging, four at Alchemy (two extracts, the
    lotus ink, venom extract), the pressed paper at Herb Gathering. Each has one property.
  - "Work in" in the setup of Forging, Alchemy and Talisman Crafting (`systems/refined.ts`): +8 to +12
    quality while held, one spent a batch, shown among the quality parts. At the anvil the property
    forges the stat into a matching piece (`forgeInto`, the forge's own `@edge3r2` ids). Never spent
    on making a refined material.
  - Three blade poisons (Serpent, Numbing, Withering), three a brew, on the talisman belt: eight blows
    each (more at better grades), one coating at a time, kept from foe to foe in a fight.
  - Inventions on the Alchemy page: three refined materials, a named elixir (30 minutes, toxicity 6),
    a new one a game year at level 99, known ones kept in `legacy.inventions` and brewed at any level.
- **Release 3** (same save, 148, not committed), as designed above:
  - Study desk on the Storage Ring's item panel (`systems/study.ts`): crafted things only (a herb or
    ore teaches nothing); comprehension worth 25 batches; a lost or hidden recipe behind it learned.
  - Six hidden recipes (`data/hiddenRecipes.ts`) with blank lines and Experiment on the Alchemy and
    Cuisine pages; found ones in `legacy.hiddenFound`. Earth Marrow Rice is priced at 110 to stay under
    the market-economy guard.
  - Four ageings in a "Left to change" panel on the Cave Abode page (`data/ageing.ts`,
    `systems/ageing.ts`), three slots; the natal weapon's one copy is never offered for the moon.
  - A union card on every graded craft's page (`systems/unions.ts`): join fee 500 x (realm + 1), an
    exam of 5 at Fine / Exquisite / Masterwork-or-the-craft's-equivalent by level, the hallmark (+15%
    sell price for what the craft makes, through `sellValue`, used by selling and the Storage Ring),
    and a union market of the craft's refined materials at twice their sell price.
- **Release 4** (same save, 148, not committed), as designed above:
  - Garden (`data/garden.ts`, `systems/garden.ts`): fertiliser buttons on each field, the one that
    suits the crop first, and auto-replant picks the best held; a "The spirit garden" panel on the
    Spirit Farming page with the tree (planted once, `legacy.spiritTree`, fed a tenth of each crop's
    minutes, seven stages with gifts through `gardenSources` in `engine/modifiers.ts`). A full garden
    is +3% cultivation and a fifth off array upkeep (`formations.ts`, `upkeepPerHour`).
  - Fishing: the thirteenth profession (`SkillId` 'fishing', after Divination), opened at Qi
    Condensation after Herb Gathering; 5 bait recipes and 4 immortal baits past 99 (levels 101 to 119,
    cast only into the Drowned Abyss, landing 2 to 5 fish a bite), 29 casts (water x bait, `def.fishing`), 10 fish,
    5 Cuisine dishes; the card shows only what has bitten there (`state.fishing.book`). Pond panel on the
    Cave Abode page (Spirit Spring room). The browser-test fixture save was rebuilt in this worktree for
    the new page; main's needs the same after merging.
  - Also fixed: a craft's grade could pass the top when Creation's ability added a grade to a
    Heaven-Grade roll, which would have asked for a grade that did not exist. It is now held at the top.
