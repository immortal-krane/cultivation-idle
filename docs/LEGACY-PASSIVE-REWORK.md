# Legacy rework: passive Imprint perks

**Status, checked 2026-12-22:** built and live (2026-12-07). "No code is changed here" below was true only of the planning pass.

A planning pass, read against revision 68fcc7c (`SAVE_VERSION` 164). No code is changed here. The goal
the owner set: **buy a perk, feel it, and only open a menu again to change the build.** Rebirth
should not open a checklist.

---

## 1. What the code does today

**Where the choices live.** Every manual choice of the 2026-12-06 rework is made on one panel,
`src/ui/pages/ImprintPanel.tsx` (armSpare, armFurnace, setDawn, chooseNotebook, askQuestion,
chooseTruth, bindDaos, chooseSignature, setOrder, bindWorkshop, chooseShape, markSparPartner,
setApprentice, chooseCustomer, sealHeirloom, chooseMeridians, salvage, strikeBargain). Carry picks are
on `CarryPanel.tsx` (`carryChoose`), and drop marks on `DropMarks.tsx`. Almost all of these are kept
in `legacy.carry.life.imp`, which **rebirth throws away** (`nextCarry` builds a fresh `life: {}`), so
they have to be chosen again every life. Several are "once a realm" and have to be armed again at
each of 18 realms.

**Tagged passive but still armed by hand** (`kind: 'passive'` in `data/legacy.ts`): The Spare Pill
(`armSpare`), Heart of the Furnace (`armFurnace`), Borrowed Dawn (`setDawn`), Craftsman's Soul
(`chooseNotebook`), Dao Memory (`askQuestion`), Qi and Truth (`chooseTruth`, every realm), Enlightened
Soul (`bindDaos`), Grandmaster's Legacy (`chooseSignature`), Gatherer's Eye (`setOrder`), Seasoned
Meridians (`chooseMeridians`), Forged Body (`bindRobe`), Dao in the Workshop (`bindWorkshop`), The
Body Remembers (`chooseShape`), A Rival Worth Keeping (`markSparPartner` + `spar` each realm),
Salvage the Prototype (`salvage` each realm), Master and Apprentice (`setApprentice` every five
batches), Returning Customer (`chooseCustomer` + `holdListing` each visit), Child of Heaven
(`setFavourBoss` / encounter pick each realm).

**Text that does not match the code** (fix with the rework):

| Perk | Tooltip says | Code does |
|---|---|---|
| Ashes of the Storm | once a realm, half the talismans back | `tribulation.ts:774` does that, but `carry.ts:477` and `:601` tell the Legacy page "once this life, one talisman" |
| Scars into Scripture | once a life | `aroundFights.ts:99` halves **every** new wound, always. A wound already running is refreshed to the **full** time (`had.remainingSec = max(had, sec)` before the halving), so a refresh undoes the perk |

**Repeat-failure loop (relevant to #1).** `conclude()` in `tribulation.ts:489` pays lightning
refinement, Lightning and Tribulation insight and an awakening roll **for every bolt survived, win or
lose**. A storm can be failed again and again for these. Anything that makes a retry survive more
bolts (Ashes) makes that loop pay more.

**Other facts the design rests on** (checked, with the file):

- Daos already wake by themselves to the level a past life reached, as each realm allows
  (`memory.ts`, `awakenDaos`, `daoAwakeLevel`). Their stats come from `daoModifierSources`
  (`dao.ts:118`): `perLevel × daoPower`. Elemental and Specialized levels 3–5 need realms 1–2;
  Conceptual Daos open at Spirit Severing (5) and reach level 5 at realm 7; Cosmological Daos open
  at Earth Immortal (9) and reach level 5 at realm 13.
- A "Dao passive" is a Dao ability (`data/daoAbilities.ts`): it wakes at Dao Seed (level 6) and works
  only in a slot. Slots: 1 each (combat, utility) from your first Dao Seed, 2 at Earth Immortal, 3
  at Dao Ancestor. `abilityFromBirth` already lets Origin and Samsara act at birth.
- The Dao riddle is once per local day (`daoRiddleDate`). Solved in 1–6 tries it gives 50/40/30/25/
  20/15% of a level's insight; a failure gives 5%.
- Craft time is `effectiveInterval` (`skills.ts:53`). **Craft comprehension** is
  `state.skills[skill].comprehension[recipeId]`, seconds of crafting, read as a level 1–99
  (`comprehensionFromXp`). Each level is −0.2% time, +0.2 points of double-haul or keep-ingredient
  chance and +0.3 quality. It is not profession XP (`skills[skill].xp`), not recipe knowledge
  (`roads.recipes`) and not the quality cap. Rebirth resets it with the skills.
- The second path's arts hit at `masteryEffectMult × 0.3` for damage, mending and buffs
  (`combat.ts:2908`); stuns use a flat 0.3 (`:2934`); qi cost and cooldown are full.
- Fight wounds (`data/aroundFights.ts`): Poisoned, Cold Qi, Cracked Meridians, Soul Scar; 3 h, or
  1.5 h when won at death's door; heal twice as fast at rest.
- Forged bodies: grades 0–6, gift fraction `[0, .3, .6, 1, 1.4, 1.8, 2.2]`; grades 4/5/6 need realms
  4/6/9; body slots = realm, 1 to 5.
- **Torn-page recipes are the five `LOST_RECIPES`** (`data/roads.ts`). They are already kept free for
  every later life: `finds.ts:392` adds `roads.recipes` to the inheritance and `legacy.ts:514` gives
  them back at birth.
- Bred purity = parents' average + a roll of −4..+7 (`youngBlood`), −10 for a cross, capped at 100.
  A pair lays every 8 real hours.
- Fire modes: Gentle +12 quality, ×1.35 time, 0% ruin; Steady; Fierce −12 quality, ×0.7 time, **15%**
  ruin. Fierce is the only mode that ruins.
- Puppet workers run at `puppet.speed` (0.5–1.0) × workshop bonus, at most 3 slots (+ sense slots),
  always make the lowest grade, and do not roll the gathering double haul.
- Away time steps through the same tick functions (`game.ts:870`), so a per-result chance has the
  same expectation online and away.
- Drop odds: `dropOdds` = table chance × fortune (rare drops) × (1 + loot%), capped at 1.
- **Kill mastery is beast lore** (`beastLore`, `combat.ts:2833`; tiers at 10/50/200/1000/5000 kills).
  It reads `stats['kill_<id>']`, which is also the codex, master tasks, bloodline finds and the
  achievement and ranking counts.
- Opportunity odds: only luck checks have a chance (`luckCheckOdds`), always leaving at least 5% to
  fail (`LUCK_NEVER_SURE`). Duels use fight odds.
- 3D exploration: 48 landmarks + 48 secrets (`data/explore.ts`), kept in `state.walk`, **reset at
  rebirth**. **itch walks no outdoor map at all** (`platform/edition.ts`, `OUTDOOR_LAYERS.itch = []`),
  and players with 3D off cannot walk either. The World page records `map.visited` (16 regions).
- Heavenly Treasures are `TreasureInstance`s (`defId`, `subdued`, `devourPoints`, `devoured`,
  `temperedDay`); the 24-place record is `legacy.heavenlyTreasures`. The gear slot called
  "treasure" (`equipment.treasure`) is a different thing.
- Named weapons already come back: a weapon with deeds is left in the world as a Life Echo and met
  again (`lifeEchoes.ts`, `heirloomOffer`). This is the existing weapon-return path.
- Your own sect (`state.ownSect`: halls, grounds, disciples, `conquered` of 3,000 lower realms,
  submitted sects) is lost at rebirth (`rebirthLedger` says so). It is separate from the clan
  (`legacy.clanLine`, kept), public sect membership (`state.sect`, remembered as contribution) and
  the universe (kept). Founding needs Nascent Soul (realm 4).
- Kingdom threats are throne **pretenders** (`arcs.ts`, `tickArcs`); an unanswered one takes the
  throne. The current Guardian at the Gate only turns the realm's first **abode raid**, and only in
  seclusion. Companion beasts: 1/2/3 slots at Beast Pen 1/3/5.

**Imprint income for scale.** `REALM_IMPRINTS`: Nascent Soul 110, Spirit Severing 280, Dao Ancestor
2,480; ground walked before pays a quarter. The whole tree at full rank costs **7,963** today.

---

## 2. Principles used for every decision

1. **No required choice.** Every choice has a default that works if the player never opens a menu.
   A choice worth changing gets **one persistent preference** (`legacy.prefs`, kept through rebirth),
   set on the page of the system it affects. The Legacy page shows the preferences read-only, with a
   link to each.
2. **Once-a-realm charges fire by themselves** when their condition is met, and say so in the
   chronicle line of the event (which pill came back, which Dao was doubled).
3. **Manual stays only for a real strategic trade**: Fork in the Road (which encounter), Returning
   Customer's hold (what to buy), A Collector's Bargain's trade (which trophy to give up), Mind over
   Flesh's on/off.
4. **Scale.** A bonus meant to matter many realms later is its own multiplier (Incense, Workshop,
   Collector's ×1.10). An additive bonus is sized for the pool at the time it pays (One Breath, Off
   Hand). Chances say whether they are a multiplier on a probability or an extra roll.
5. **No retroactive charge.** Owners keep every node they own. A node whose effect changes can be
   refunded at the price paid (owner's call, §8).

---

## 3. Review table: the 23 requests

Cost column: old → new; "+P" is the cheapest prerequisite investment (one rank of each node needed to
open it).

| # | Perk | Current effect, cost | Observed problem | Decision | Final tooltip | Cost | Why worth it then |
|---|---|---|---|---|---|---|---|
| 1 | **Ashes of the Storm** | Once a realm, half the talismans burned come back; advice line. 40 | Two tooltips disagree; talisman refund is felt once and forgotten. Retry survives more bolts → feeds the failure loop | **Adopt**, with the storm high-water rule (§5.1) | "After a failed tribulation, your next storm toward the same realm strikes 25% softer. One waits at a time and is spent when that storm begins. You are still told what broke you." | 40 → **60** (+P 48) | The single most expensive wall in a life is the storm; a retry at ×0.75 often turns a loss into a pass. 60 is a Nascent Soul life's worth |
| 2 | **One Breath, Two Truths** | Fight a Dao trial at a realm gate for +25 comprehension, 3 a life. 160 | Three manual fights a life; no lasting feel | **Adopt** | "Name two Daos you have mastered. Every life begins with their stats as if each were at least level 5. As they wake for real, the higher level counts, never both." | 160 → **180** (+P 104) | Strong exactly where real levels are missing: a Cosmological pair (realms 0–12), a Conceptual pair (0–6). See §6.1 |
| 3 | **Enlightened Soul** | +50% insight; bind two Daos so 25% of one's insight feeds the other. 240 | Bind is chosen every life | **Adjust**: keep +50% insight, replace the bind | "+50% Dao insight. Choose one Dao ability you have earned (a Dao a life before brought to Dao Seed). It works from birth, at the tier you reached, and never needs a slot." | 240 → **240** (+P 56) | A permanent extra ability slot: two stat perks above lend numbers; this lends a mechanic. Value grows with each ability earned |
| 4 | **A Third Answer** | Once a realm, redraw a riddle for another Dao. 50 | A manual reroll | **Adopt** (auto-solve), keep manual play | "The day's Dao riddle can answer itself. Turn it on on the riddle page: at your first moment of the day it is solved for your chosen Dao, for a quarter of a level's insight. Solve it yourself and you can earn up to half." | 50 → **40** (+P 18) | A quarter of a level a day without visiting a page; the riddle-lover still gets more by hand |
| 5 | **Dao in the Workshop** | Bind a Dao to a craft once a life; 10 crafts a realm teach it 1% of a level. 70 | Bind every life; tiny insight | **Adopt** | "Bind an elemental Dao to a craft that suits it. That craft takes 3% less time for each level of the Dao (27% at level 9). The binding stays from life to life." | 70 → **80** (+P 32) | A separate ×(1 − 0.03L) on every batch of your main craft, for good |
| 6 | **Off Hand** | Remembered second path learns 3× until half its old level. 40 | Pick at death; benefit ends early | **Adopt** (damage, mending, buffs 30% → 50%), keep the relearn on the last second path | "Your second path's arts strike, mend and strengthen at 50% instead of 30%. Holds stay at 30%. Your last second path also relearns three times as fast until it is back to half its level." | 40 → **80** (+P 32) | +67% second-path output from Nascent Soul to the end |
| 7 | **Scars into Scripture** | Wounds you healed from before come back for half as long (code: always). 45 | Tooltip says once a life; refresh not halved; covers 3 of 4 fight wounds | **Adjust**: listed debuffs, halved once, at the moment they are inflicted | "Wounds and setbacks your body has healed from before last half as long: fight wounds, Qi Deviation, Meridian Injury and Tempering Backlash." | 45 → **50** (+P 50) | Halves the commonest downtime of a fighting life |
| 8 | **Smith's Own Bones** | Name a Grade-6 body: rebuild 2× faster to Grade 3, or 2 trials forgiven. 160 | Pick at death; only speeds a rebuild | **Adopt** | "One forged body you finished keeps its grade in the next life (your last-tempered, or the one you pin). It waits in your first body slot and its gifts wake grade by grade as your realm allows them." | 160 → **160** (+P 87) | Grade 6 is ×2.2 a body's gifts; owning it from birth is a large early lead |
| 9 | **The Master's Margin** | First 3 batches of one noted lost recipe return their dearest ingredient. 35 | The recipes are already kept free | **Adjust** (same recipes, distinct payoff) | "Lost recipes cost one less of their dearest ordinary ingredient, every batch (never below one). Lost recipes are always remembered, with or without this." | 35 → **30** (+P 31) | 25% saving on the dearest input of five rare recipes, forever |
| 10 | **Grandmaster's Legacy** | +30% skill XP, +3 quality; signature masterwork once a realm. 220 | Signature chosen every life | **Adjust**: keep both stats, replace the signature | "+30% skill XP and +3 craft quality. Every recipe keeps the comprehension it reached in any life: its faster pace, better yield and quality come back at once." | 220 → **220** (+P 37) | Comprehension 99 is −20% time, +20 pts bonus chance, +30 quality on that recipe |
| 11 | **Bloodline Ledger** | Written pairing lays at once next life; cross quickens. 40 | Pick at death | **Adjust** (floor at parents' average + 1, not stronger parent + 1) | "A young bred in your pen is never weaker than its parents' average plus one (before a cross's cost)." | 40 → **30** (+P 23) | Cuts eggs to cap by ~18% and removes bad rolls (§6.4) |
| 12 | **Salvage the Prototype** | Once a realm, take a lowest-grade piece apart. 50 | Manual chore | **Adopt** (10 points) | "Fierce fire ruins a batch 5% of the time instead of 15%." | 50 → **30** (+P 15) | Fierce becomes +36% output per hour instead of +21%, still at −12 quality |
| 13 | **Traveling Almanac** | One written material: every third gathering gives it twice. 60 | Pick + retarget per realm | **Adopt** | "Each herb, ore or wood you gather has a 5% chance to give one more. Your puppets' gatherings have 1%." | 60 → **45** (+P 28) | +5% of every base gathering material, with nothing to choose |
| 14 | **Master and Apprentice** | 5 batches set aside, made at the ordinary pace. 90 | Restocked every five batches | **Adopt** | "An apprentice joins your Puppet Workshop: one more worker at full speed, for any gathering or recipe you could do yourself. What you set them to stays set." | 90 → **120** (+P 31) | An extra Star Iron–class worker (a 20,000-stone puppet) from the first workshop level |
| 15 | **A Collector's Bargain** | Trade 3 duplicates for 1 unseen trophy of a boss. 60 | Fine as a trade, nothing passive | **Adjust**: add the multiplier, keep the trade | "Boss drops fall 10% more often (a 20% drop becomes 22%). You can still trade three of a boss's trophies for one you have never had." | 60 → **70** (+P 28) | Separate ×1.10 on every boss and dungeon-chest drop |
| 16 | **The Hunter's List** | Mark a drop; 6th kill without it gives it. 18 | Mark is manual; no growth | **Adopt**, keep the dry-streak | "Each kill counts twice toward beast lore. The rarest ordinary drop of the beast you hunt most is watched for you: after five kills without it, the sixth gives it (pin another on the beast's card)." | 18 → **30** (+P 7) | Lore tiers (up to +20% guard, +10% evasion) twice as fast |
| 17 | **Roads Taken** (was The Road Not Taken) | Mark a declined encounter; it comes again. 20 | Pick at death | **Adopt** | "An encounter you have resolved in any life passes its luck checks 10 points more often (never above 95%)." | 20 → **40** (+P 4) | Repeat encounters are most of a later life's; e.g. 40% → 50% |
| 18 | **Incense Across Lifetimes** | Return once to a village or caravan. 160 | One visit; nothing lasting | **Adopt** | "Landmarks and secrets you have found stay found. Each one you have ever found adds 0.1% cultivation, as its own multiplier (all 96: ×1.096). They pay their first-find gifts once." | 160 → **160** (+P 108) | A late-game multiplier that grows with exploring |
| 19 | **The Empty Chair** | A letter continues a treasure lead. 35 | Pick + read | **Adopt** | "Keep one Heavenly Treasure for the next life: the one attuned first, or the one you pin. It keeps its place on the Ranking and what it has devoured, and returns subdued once your realm could subdue it." | 35 → **120** (+P 41) | Keeps the single most invested item of a life |
| 20 | **The Heirloom Chest** | Seal one ordinary weapon or tool. 90 | Seal every life | **Adopt** | "Your robe and your treasure-slot gear, as you wear them at the wheel, wait in a chest. Each returns as its base piece once you can wear it. Named weapons come back on their own, as Life Echoes." | 90 → **90** (+P 11) | Two gear slots ready the moment the realm allows |
| 21 | **A Disciple Remembers** | One disciple, one task, collected next life. 90 | Pick + task + collect | **Adopt** | "Your disciples come back to you at Nascent Soul, at Nascent Soul. Each life you have shared with one adds 2 points to their bout odds, up to 10." | 90 → **120** (+P 81) | Restores a whole roster, not one letter |
| 22 | **Guardian at the Gate** | In seclusion, the beast at your side turns the realm's first abode raid. 70 | Needs seclusion timing; one raid | **Adopt**; keep the abode raid without the seclusion rule | "Beasts at your side guard your kingdom: each one turns away a third of pretenders (all three, every one). The first raid on your abode each realm is turned too." | 70 → **60** (+P 11) | Makes a held throne safe to leave |
| 23 | **Name on the Gate** | An Elder's public sect opens its gate once; a privilege. 30 | Cheap, rarely met | **Adopt** at 200 | "Die leading your own sect. At Nascent Soul in your next life, the sect page offers it back: its halls, grounds, conquered lower realms and disciples (brought to your realm)." | 30 → **200** (+P 8) | A sect is hundreds of hours; owners already have it free (§8) |

## 4. Review table: the additional candidates

| Node | Current effect, cost | Observed problem | Decision | Final tooltip | Cost |
|---|---|---|---|---|---|
| **The Spare Pill** | Arm before a breakthrough; if the roll would have held without pills, one comes back; once a realm. 70 | Arming is the whole perk | **Adopt** | "Once a realm, when a breakthrough would have held without your pills, the dearest of them comes back. The chronicle names it." | 70 |
| **Borrowed Dawn** | Choose progress or stability before leaving. 60 | Chosen each life (`impOf`) | **Adopt** | "Your first hour away each day goes as you set it on the Cultivation page: progress (the default) or stability, which sets half that hour's Qi aside for +5% on your next breakthrough. The page shows the Qi it would take." Applies once per breakthrough attempt (spent by the attempt, as now). | 60 |
| **Craftsman's Soul** | Choose a profession; its first 5 recipes learn 3×. 55 total | Chosen every life | **Adopt** | "+4% skill XP a rank. The first profession you craft in each life (or the one you pin on its page) keeps a notebook: its first five recipes learn three times as much. The page shows the stamps left." | 55 |
| **Dao Memory, Qi and Truth** | Name a Dao each realm (3 doubled insights); Qi and Truth names another after each realm's first breakthrough; never both on one gain | 1 + 17 namings a life | **Adopt** | "Your next genuine insights count twice: Dao Memory 3 a realm, Qi and Truth 3 more after a realm's first breakthrough. They go to your Dao priority (the Dao page), first to the highest unmastered awake Dao; the two never double the same gain. With every Dao mastered, they go to your own Dao." | 65 / 155 |
| **Heart of the Furnace** | +40% cultivation, +5 chance; arm to burn a full bank for a second roll, once a realm. 260 | Arming | **Adopt** | "... Once a realm, a failed breakthrough burns a full Overflowing Dantian bank for a second roll, unless you keep the bank (Cultivation page). The breakthrough preview shows the bank it would burn." | 260 |
| **The Seed Vault** | Register a crop; next life, seed for every field once it can grow. 24 | Register every life | **Adopt** | "The last crop you harvested (or the one you pin) waits in the vault: once you can grow it, two seeds for every field you have. With Soul-Bound Abode and replanting, your fields start full." | 24 |
| **A Familiar Opponent** | Remember one boss; its habit fails once next life. 30 | Worth little for one boss once | **Adjust** | "Every boss you defeated in an earlier life forgets its habit the first time it would show against you in this one." | 30 → **45** |
| **The Body Remembers Its Shape** | One gift of a finished body counts a grade early. 80 | Overlaps Smith's Own Bones | **Re-scope** (takes Smith's old two options) | "A body a past life finished is rebuilt twice as fast up to Grade 3, and its first two failed trials are forgiven." | 80 |
| **Twin Reflections** | First of two mastered Daos to wake pulls the other up, once. 60 | Overlaps One Breath | **Re-scope**: real levels sooner | "Daos you have mastered wake one realm sooner, level by level, abilities included." | 60 → **90** |
| **Gatherer's Eye (Gather to Order)** | Name an item and a count; every 3rd gathering gives one more until you hold it. | Set again each life | **Retain**, persist | Same text, plus "Your order stays from life to life." Default none. | 96 total |
| **Seasoned Meridians (familiar pill)** | Choose a pill once a life; first dose each realm no toxicity. | Chosen every life | **Adopt** | "The first pill you take in a life becomes your familiar pill (pin another on its card) ..." | 82 total |
| **Returning Customer** | Choose a merchant; hold one listing a visit. 40 | Merchant chosen every life | **Retain** the hold (a buying decision), auto the merchant | "The merchant you buy from most is your returning customer's ..." | 40 |
| **Child of Heaven** | Once a realm, name a boss drop (rolled twice) or choose an encounter from three; lost if unused. 180 | 18 choices a life; lost when forgotten | **Adopt** | "... Once a realm, Heaven's Favour falls by itself on the first boss you defeat, rolling its rarest drop you do not hold a second time, unless you spend it first on an encounter from three." | 180 |
| **Forged Body (robe bind)** | Bind the robe you wear. 155 | A bind per robe | **Adopt** | "The robe you wear is bound by itself; a new robe starts again." | 155 |
| **A Rival Worth Keeping** | Mark a partner; spar once a realm by hand. 50 | Two manual steps a realm | **Adopt** | "At each realm's first breakthrough, you spar your warmest rival (or the one you pin): a quarter of a level of your path." | 50 |

Fork in the Road (Fated), An Appointment with Fate, Mind over Flesh's switch and One More Bid stay
as they are: each is a real decision at the moment, or already automatic.

---

## 5. Exact rules

### 5.1 Ashes of the Storm, and the storm high-water rule

- **Arms** on a failure *by lightning* (`!sim.survived` in `conclude`). A heart demon loss does **not**
  arm it (the lightning was survived; Know Your Demon and Mirror Answers cover demons).
- **State**: `legacy.carry.life.imp.ashes = { target: number }`, one at a time. Rebirth clears it.
- **Effect**: `StormSetup.ashes = true` multiplies `boltDamage` by 0.75, after every other factor. It
  is set in `stormSetup`, which both the idle storm (`runTribulation`) and the walked storm
  (`beginStorm`) read, so both play the same.
- **Spent** when a storm toward `target` begins (`beginStorm` or `runTribulation`), win or lose. A
  storm toward another realm leaves it waiting.
- **Difficulty changes** (courting a fiercer storm, disfavour steps, defying heaven): the ×0.75 applies
  to whatever storm comes; the harder storm stays harder.
- **Another loss** in the softened storm arms a new one (each retry is soft; the ×0.75 never stacks).
- **Advice line**: kept as now, written at the failure.
- **High-water rule (all storms)**: already built, not yet merged, by the loophole audit (branch
  `claude/ascendant-dao-loophole-audit-80806a`, finding F1, `player.stormCredit`: each bolt refines
  once a life per realm, a lost storm only up to the plain length). Ashes must land **after** it and
  read the same credit, so a softened retry pays only for bolts beyond the best earlier storm toward
  that realm. Check that insight and the awakening roll follow the same credit; if F1 covers only
  refinement, extend it there rather than adding a second counter here.

### 5.2 One Breath, Two Truths

- `legacy.prefs.breath = [DaoId, DaoId]`, any two Daos at `MAX_DAO_LEVEL` in
  `legacy.remembered.daos`. Default: the two highest-category mastered Daos (Cosmological first).
- In `daoModifierSources`: `power = max(daoPower(id), 5)` for the pair, **whether or not the Dao is
  open**. Because it is a max, real awakening replaces it smoothly and nothing is counted twice.
  Abilities, the category set bonus and insight are untouched (stats only).
- Old Dao-trial progress of current owners (`life.truths`) is simply dropped.

### 5.3 Enlightened Soul

- Eligible: any Dao with `remembered.daos[id] ≥ ABILITY_LEVEL` (6). `legacy.prefs.enlightened = DaoId`.
  Default: the highest-tier earned ability last slotted.
- `abilityAwake` returns true for it from birth, tier from the remembered level (as `abilityFromBirth`
  does), **outside the slots**. When the Dao wakes for real it keeps working outside the slots, so it
  never takes one; putting it in a slot is refused with "Enlightened Soul already holds it".
- An ability whose system is not open yet (beast pen, fields, secret realms, storms) shows "waits for
  …" and does nothing until it opens.

### 5.4 A Third Answer

- `legacy.prefs.riddleAuto: boolean` and `prefs.riddleDao`, set on the riddle panel. Default Dao: the
  focused Dao, else the lowest-level awake unmastered Dao.
- At the first tick of a new local day (online, or the first step of time away that crosses it), if
  `daoRiddleDate !== today` and no riddle is under way, it finishes as solved in 4 tries (25%) and sets
  `daoRiddleDate`. Only today's riddle; days missed are not paid. A riddle begun by hand is never
  touched.

### 5.5 Dao in the Workshop

Eligible pairs (`WORKSHOP_DAOS`, unchanged): Fire → Alchemy, Forging, Cuisine; Metal, Magma → Forging;
Earth, Stone → Formations; Crystal → Enchanting, Formations; Lightning → Talismans, Enchanting; Wind
→ Talismans; Water → Cuisine, Alchemy; Ice → Alchemy; Wood → Puppetry; Light → Enchanting.

- `legacy.prefs.workshop = { skill, dao }`, one binding. Default: the craft with most comprehension
  seconds and its highest-level eligible Dao.
- In `effectiveInterval`, for that skill: × `(1 − 0.03 × L)`, L = the Dao's **current** level (0–9),
  so at most ×0.73. A separate factor. The batch never goes below 1 second.

| Recipe | Base | Workshop Fire 9 | + comprehension 99 and +30% skill speed |
|---|---|---|---|
| Qi Gathering Pill | 4 s | 2.92 s | 4 × 0.73 × 0.802 / 1.3 = **1.80 s** |
| Calm Qi Pill | 5 s | 3.65 s | 2.25 s |
| Dao Body Bath | 70 s | 51.1 s | 70 × 0.73 × 0.802 / 1.3 = **31.5 s** |

### 5.6 Off Hand

- `castSecond`: `share = masteryEffectMult(tier) × (owns offHand ? 0.5 : 0.3)` for damage, mending and
  buffs. Holds keep `× 0.3`; qi cost, cooldown and free casts are unchanged (holds don't fall off with
  realm, and stun-locks are the risk).
- Example, Sword Qi Crescent (300% qi damage): second path today 90%, with Off Hand **150%** (before
  mastery). A 2 s hold stays 0.6 s.
- The 3× relearn applies to the last second path of the life before, with no pick (`chosenOffHand`'s
  default).

### 5.7 Scars into Scripture

| Debuff | Source | Rule |
|---|---|---|
| Poisoned, Cold Qi, Soul Scar, **Cracked Meridians** (fight wounds) | `takeWound` | Halved if healed by time in any life (`marks.healed`, now including Cracked Meridians) |
| Qi Deviation, Meridian Injury | failed breakthrough | Halved once healed before |
| Tempering Backlash | failed tempering | Halved once healed before |
| Grievous Injury | failed tribulation | **Not** halved: it is the storm's price; Ashes softens the retry instead |
| Heaven's Wound, Heaven's Hand | Vow of the Hunted Life, heaven | Not halved: a sworn hardship |
| A rival's wound, Expulsion Wounds, Wounded on a mission | story and penalty states | Not halved |
| Heart Demon and other until-cleansed states | | Not halved: no timer |
| Burning Life, the Hourglass | a price you chose | Not a debuff |

The halving happens once, where the debuff is created: a refresh takes `max(remaining, sec / 2)`. A
saved or loaded timer is never halved again, because nothing reads the perk outside the moment of
infliction.

### 5.8 Smith's Own Bones and The Body Remembers

- `legacy.prefs.bones = bodyId`; default the last body tempered to Grade 6, else the highest grade.
  Rebirth stores `{ id, stage }` in `carry.active.bones`.
- At birth the body sits in slot 1 (`physique.bodies`), its method known. Its **effective** grade is
  the highest whose trial realm (`gradeRealm`) is at or below your realm; it rises by itself, as Daos
  wake. Progress beyond is lost. It can be abandoned like any body.
- The Body Remembers takes Smith's old two options, both at once, for every *other* finished body
  you rebuild.

### 5.9 Master's Margin, Grandmaster's Legacy

- Margin: in the batch cost for `def.lost`, the ordinary input with the highest `sellPrice` costs
  `qty − 1` (minimum 1). E.g. Seeking Talisman: 4 paper, 4 ink, 2 cloud pine → the dearest of these
  drops by one. Lost recipes stay inherited for everyone.
- Grandmaster: at rebirth `legacy.remembered.comprehension[recipeId] = max(old, now)` in seconds
  (partial progress kept exactly); at birth it is copied into `skills[*].comprehension`. Carried once:
  it is a max, never a sum. Profession XP still uses Muscle Memory; quality caps are untouched. The
  signature masterwork is retired.

### 5.10 Bloodline Ledger

`youngBlood`: purity = `max(mid + roll, mid + 1)` before the cross cost. Simulated (two wild parents
35–50, always keep the best two, 2,000 runs):

| Rule | Eggs to purity 75 | Eggs to 100 | At 3 eggs a day |
|---|---|---|---|
| Today | 18.3 | 32.6 | ~11 days |
| Average + 1 (chosen) | 15.1 | 26.9 | ~9 days |
| Stronger parent + 1 (asked) | 13.1 | 23.5 | ~8 days |

**Departure:** stronger-parent + 1 makes the weaker parent irrelevant: a 100 beast with a 30 wild one
hatches 100 (90 for a cross), so a rare kind could be crossed in at full purity at once, and pairing
two fine beasts stops mattering. Average + 1 keeps the guaranteed step and the value of good pairs.

### 5.11 Salvage the Prototype

Output per hour against Steady: Gentle 0.74, Steady 1.00, Fierce 1.21 today, 1.24 at ×0.9 relative,
**1.36 at −10 points (chosen)**. A 10% relative cut is not felt. With −10 points, Fierce is still
−12 quality and 5% ruin; Gentle keeps its +12 quality. Each mode keeps its reason.

### 5.12 Traveling Almanac

One roll per gathering completion whose sure output is a herb, ore or wood (`ALMANAC_KINDS` minus
`material`): +1 of that output (the first eligible one if a gathering gives several). Rolled after the
double haul, outside the 80% cap. Puppet workers: 1%. Away time uses the same tick, so the same
expectation.

### 5.13 Master and Apprentice

- A worker slot with no puppet item: `puppets.apprentice = { actionId, progressSec }`, persistent
  (kept through rebirth as `legacy.prefs.apprentice`).
- Speed 1.0, **not** raised by the workshop bonus. Any action `canPerform` allows (gathering or
  recipe), lowest grade like puppets, pays inputs per batch, waits when out of materials.
- Needs Puppet Workshop level 1 (the Puppet page). Exclusivity: the same rules as `workerCanTake`.
- Migration: an apprentice mid-way through the old five batches finishes them at once (their inputs
  were paid).

### 5.14 A Collector's Bargain

`dropOdds(state, mods, base, { boss })` gains `× 1.10` for entries of a monster with `boss: true` and
for dungeon chests. Not for keys, treasures, road items, first-clear rewards (fixed, not rolled) or
entries already at 1. The trade stays where it is (the collection book), on demand.

### 5.15 The Hunter's List

- New `stats['lore_<id>']`, set from `kill_<id>` at migration; `beastLore` reads it. Hunter's List
  adds 2 a kill, everyone else 1. `kill_<id>`, loot, achievements and ranking stay one a kill.
- The dry-streak stays: default target the rarest ordinary drop of the beast with most kills this
  life that you do not hold; a pin on the beast card overrides (`setHunt` remains).

### 5.16 Roads Taken

`legacy.marks.faced: string[]` of opportunity ids **resolved** (a choice made), in any life. In
`passes` and `describeCheck` for `luck` checks only: `min(0.95, odds + 0.10)`. Duels, Dao Heart, Dao
level and path checks, scripted and story beats (`followUpOnly`, `carried`, `echo`, story ids) are
excluded. A 40% check becomes 50%; a 90% check 95%. (A ×1.10 would turn 40% into 44%, not felt.)

### 5.17 Incense Across Lifetimes

- `walk.landmarks` and `walk.secrets` are carried through rebirth for owners. Found again, a
  landmark gives no insight and a secret no stones or items.
- Factor `× (1 + 0.001 × C)` on cultivation, its own multiplier, C = unique completions. Reachable on
  web: 96 → ×1.096.
- **Platform fairness:** itch and 3D-off players can walk none of it. Recommended: C = max(walked
  completions, 3 × regions in `map.visited`, kept across lives), so 16 regions give 48 (×1.048) on any
  edition, and walking can still go further.

### 5.18 Empty Chair and Heirloom Chest

- Empty Chair: `prefs.chair = treasure uid`; default the treasure in attunement slot 1. Rebirth keeps
  `{ defId, devourPoints, devoured }`; `temperedDay` resets, attunement resets. It returns subdued
  when `realm ≥ realmReq`. The 24-place record is untouched (already held). Treasure locks do not
  matter; it is not eaten.
- Heirloom Chest: the item ids in `equipment.robe` and `equipment.treasure` at the wheel. Each returns
  as its base item (`baseId`, grade 0) when `realm ≥ equip.realmReq`; natal upgrades (`natal.realm`)
  are not carried. The two never overlap: one is a `TreasureInstance` uid, the other a gear item id.
- Migration: a weapon or tool already sealed (`carry.active.imp.heirloom`) is delivered as before.

### 5.19 A Disciple Remembers and Name on the Gate

- Rebirth snapshots `ownSect` disciples and `lineage.disciples` as `legacy.roster`: uid, name, gender,
  **root grade** (Heavenly Roots persist), trait or background, bond, and `lives: number[]`.
- **Disciple Remembers**: at Nascent Soul they rejoin, realm set to 4, progress 0, loyalty 60. Abode
  disciples to your lineage; sect disciples to your sect once you lead one (waiting at the gate until
  then). Capacity: `discipleCap`; overflow waits in order. Bout bonus: `+0.02 × min(5, lives.length)`
  on their `boutChance`, kept within 5–95%. A life counts once per disciple.
- **Name on the Gate**: needs dying as founder. Rebirth snapshots halls, grounds, `conquered`,
  `outer`, `submitted`, relations, name and alignment. At Nascent Soul the found-sect panel offers
  "Inherit <name>" with no founding fee. Disciples come back at most at your realm. With both perks,
  one roster (same uid, once).
- Clan (`clanLine`), public sect contribution and the universe are untouched.

### 5.20 Guardian at the Gate

- On a new pretender (`tickArcs`): n = companion beasts not hunting or breeding, 0–3. With chance
  n/3 your beasts turn the pretender away; the chronicle names them. Otherwise the pretender stays and
  the usual answer flow follows.
- The first abode raid each realm is still turned, now without the seclusion rule.
- Tradeoff: the third companion slot needs Beast Pen 5, and a beast hunting or breeding guards
  nothing.

---

## 6. Worked examples

### 6.1 One Breath at four points

| Point | Pair | Borrowed stats | Pool it joins | Felt |
|---|---|---|---|---|
| First rebirth | Fire + Water (elementals are what a first life masters) | +10% keep ingredients, +2.5 qi regen, +15% qi regen | small | Only in Qi Condensation: real levels reach 5 at Foundation |
| Midgame (rebirth after Spirit Severing) | Two Conceptual Daos | 5 levels each, realms 0–6 | +60–120% cultivation | Until realm 7 |
| Dao Ancestor rebirth, Cosmological mastered | Origin + Time | +40% cultivation, +15% stability, +200 lifespan years | wheel +40%, Echoes +50%, Furnace +40%, Wisdom up to +75%: ~+200% | ≈ ×1.13 through realms 0–12 |
| Beyond | same | as above | larger | still realms 0–12 of each life |

### 6.2 Ashes

A storm that broke you at bolt 7 of 9 for 1,200 against 1,000 vitality: the retry's bolt 7 is 900.
Refinement and insight are paid only for bolts 7–9 of the retry (§5.1).

### 6.3 Other values at each point

| Perk | First rebirth | Midgame | Dao Ancestor | Beyond |
|---|---|---|---|---|
| Incense | 0–10 found: ≤ ×1.01 | ×1.03 | ×1.05–1.096 | ×1.096 |
| Collector's | 20% → 22% | 5% → 5.5% | 2% → 2.2% | same ratio |
| Off Hand | not open (second path at Nascent Soul) | Crescent 90% → 150% | with mastery tiers | same |
| Grandmaster | recipes at their old comprehension, e.g. 60: −12% time, +12 pts, +18 quality | | 99 on main recipes | |
| Apprentice | +1 worker at 1.0 (puppets 0.5) | +1 of 4 | +1 of 4–6 | |
| Workshop | Fire 2–3: ×0.91–0.94 | Fire 6: ×0.82 | Fire 9: ×0.73 | ×0.73 |

### 6.4 Choices a life, before and after (upper bound, a life to Dao Ancestor, every charge used)

| Build | Before | After (required) | After (optional, once ever) |
|---|---|---|---|
| Cultivator (Cultivation + Dao keystones) | Dawn 1, Spare Pill 18, Furnace 18, Question 1–3, Truth 17, Enlightened bind 1, Third Answer ≤18, carry picks ~4 → **~78** | **0** | Dao priority, Dawn policy, keep-bank, Enlightened pin, breath pair: 5 |
| Crafter | Notebook 1, Order 1, Signature 1 + 18, Workshop 1, Apprentice ~30, Salvage 18, Almanac 1 + ≤17, familiar pill 1, Margin, Seed, Ledger, Heirloom 4 → **~95** | **0** | workshop binding, apprentice action, notebook, order, seed: 5 |
| Fighter / Fortune | Hunter mark 1+, Child of Heaven 18, spar partner 1 + 18, robe binds, shape 1, Off Hand, Smith, Familiar, Road picks 4 → **~45**, plus Fork 18 | **Fork 18** (kept: a real choice) | hunt pin, bones pin, chair pin: 3 |

---

## 7. Implementation order

1. **Save shape** (`SAVE_VERSION` one above whatever main has when this starts: the story rework
   already claims 165, so this is probably 166; `save.ts` migration): `legacy.prefs`, `legacy.roster`,
   `legacy.sectLine`, `legacy.remembered.comprehension`, `legacy.marks.faced`, `lore_<id>` stats
   copied from `kill_<id>`, `life.imp.ashes` / `stormBest`, `puppets.apprentice`. Old per-life picks
   seed the matching pref (notebook skill, workshop binding, familiar pill, Dao question, hunt mark).
   In-flight `carry.active` entries are honoured to the end of the life they were made for.
2. **Data**: new texts and prices in `data/legacy.ts`; numbers in `data/imprints.ts` / `data/carry.ts`
   (`ASHES_MULT 0.75`, `BREATH_LEVEL 5`, `WORKSHOP_PER_LEVEL 0.03`, `OFF_HAND_SHARE 0.5`,
   `FIERCE_RUIN_WITH_SALVAGE 0.05`, `ALMANAC_CHANCE 0.05 / 0.01`, `COLLECTOR_MULT 1.1`,
   `ROADS_PTS 0.1`, `INCENSE_PER 0.001`, `DISCIPLE_PTS 0.02 / 0.10`). A frozen `PRICES_V164` table
   for refunds.
3. **The storm**: merge the loophole audit's F1 (`stormCredit`) first, then Ashes in `tribulation.ts`.
4. **Engine one system at a time**, each with its focused test: Dao (One Breath, Enlightened, Twin,
   riddle, Workshop, Dao priority), body (Off Hand, Scars, Bones, Body Remembers), crafts (Margin,
   Grandmaster, Salvage, Almanac, Apprentice, notebook, familiar pill), fortune (Collector, Hunter,
   Roads, Child of Heaven), life (Incense, Chair, Heirloom, Disciples, Name on the Gate, Guardian,
   Seed Vault, Spare Pill, Furnace, Dawn).
5. **Rebirth** (`rebirthState`, `nextCarry`, `rebirthLedger`): the new keeps, and the ledger lines
   that say them.
6. **UI**: remove the choice blocks from `ImprintPanel.tsx`; put each preference on its system's
   page; the Legacy page lists them read-only with links. Run ui-consistency finding-patterns before
   the first UI task (DESIGN.md, palette, unlock rules).
7. **Refund window** (if the owner agrees, §8).
8. `graphify update .`, then the owner's `/ship-game`.

## 8. Acceptance checks (focused, one per behaviour)

- Old save at 164 loads; every owned perk is still owned; imprints unchanged; no price is charged.
- First rebirth after migration: the defaults apply with nothing chosen (One Breath pair, Workshop,
  Enlightened, apprentice, chair, bones); a preference set before the wheel survives it.
- Ashes: a lightning loss arms ×0.75; a heart demon loss does not; the next storm toward that realm
  spends it whether won or lost; idle and walked storms deal the same bolts with the same seed.
- High-water: failing the same storm twice pays refinement only for bolts beyond the first.
- One Breath: stats equal `max(real, 5)`; at real level 6 the bonus adds nothing.
- Scars: a refreshed wound lasts `max(left, half)`; reload never halves again; Grievous Injury is
  never halved.
- Grandmaster: comprehension restored once; two rebirths do not double it.
- Hunter: lore +2 a kill, `kill_<id>` +1, one loot roll, achievements unchanged.
- Collector: a 20% boss drop reads 22% on the drop table and the roll uses it; first-clear unchanged.
- Almanac and Apprentice: the same expected yield over 1 hour online and 1 hour away (same seed
  tolerance).
- Disciples and Name on the Gate: one disciple appears once with both perks; capacity respected;
  bonus counted once per life.
- Heirloom: a weapon sealed before migration is delivered; robe returns as its base piece at its realm.
- Incense: a landmark found in a past life pays nothing again; itch save with 16 regions visited reads
  ×1.048.
- Guardian: with 3 eligible beasts every pretender is turned; a hunting beast does not count.

## 9. Owner decisions (all recommended defaults accepted 2026-12-07)

1. **Merge the loophole audit's storm fix (F1) before this rework.** *Default: yes*; without it,
   Ashes makes failing a storm on purpose pay better.
2. **Name on the Gate's current owners** (bought at 30). *Default: they keep it with the new effect,
   free.* Alternative: keep the old effect for them and ask 170 for the new one.
3. **Refunds for perks whose effect changed.** *Default: each can be unlearned once for its V164
   price, until the next rebirth.*
4. **Incense on itch and with 3D off.** *Default: 3 completions per region visited.*
5. **Guardian at three beasts makes pretenders harmless.** *Default: as asked (100%)*; alternative cap
   90%.
6. **Salvage: 10 points (chosen) or 10% relative.** *Default: 10 points.*
7. **One Breath for Elemental pairs**, which only matter in the first realm or two. *Default: allow
   them; the page says when real levels arrive.*
8. **Auto-riddle reward.** *Default: 25% (the four-try value).*
9. **Heirloom drops weapons and tools** (named weapons come back as Life Echoes). *Default: yes.*
10. **Price of Name on the Gate inside 160–240.** *Default: 200.*
