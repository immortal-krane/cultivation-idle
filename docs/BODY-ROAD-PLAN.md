# The Body Road: body refining as a second cultivation (plan, 2026-11-18)

Built 2026-11-19, all four releases (docs/SPEC.md, "Stage 49"). Roadmap stage 49. This is the second draft. It takes in a review
of the first draft (owner, 2026-11-18): each rare material earned once, one clear purpose for each
cost, the trial won by playing it, Body Might counted once, rewards in the first release, and a
rule for rebirth.

## In short

- **The road.** A second road to strength beside the qi realms. Twelve body realms, Skin Tempering
  to Dao Body, each of three stages and ended by a trial of endurance.
- **Extremely hard and costly, but never a grind of the same thing.**
  - Sessions eat ordinary supplies in bulk.
  - Each stage needs a medicinal bath.
  - Each realm needs one rare material, won once.
  - Trials are played, fail often and leave an injury.
- **Worth it.**
  - Body Might adds to Attack once (the fist path doubly).
  - Three stances suit different foes.
  - Every early realm gives something you notice.
  - At the end, the strongest sustained physical fighter at equal qi progression.
- **Fair.**
  - The body realm is tied to the qi realm, and everyone can walk it.
  - Nothing is lost for good.
  - What you learned stays in Legacy, so a new life retrains faster.

## What the owner chose

- **A second road.** It has its own realms, beside the qi realms.
- **The feel, from the genre** (inspired by novels like *Apotheosis*, with nothing taken from them):
  - painful tempering, one part of the body at a time;
  - the body as the weapon;
  - bloodlines and inheritances;
  - slow early, stronger late.
- **Extremely difficult, and hungry for resources.**
- **Fordal's ideas** (Discord):
  - body strength feeds Attack;
  - three stances, like boxing weight classes.
- **The four answers.**
  - The body realm is tied to the qi realm.
  - There is no main-road choice.
  - Existing players start with one body realm for every two body ranks, capped at Bone Forging.
  - It is stage 49.

## What the game has today, and what happens to it

| Today | In the Body Road |
| --- | --- |
| Body ranks, Mortal to Transcendent (`data/physiqueRanks.ts`) | Stay. They are *what kind* of body you have. The road is *how deeply* it is tempered |
| Forged bodies, fusion (`data/physiques.ts`) | Stay, carried beside it |
| Body method (`data/bodyMethods.ts`) | Stays. Its bonus also grows with the body realm, and it helps in trials |
| Tempering sessions, 20 s each (`TEMPER_SESSION_SEC`): materials, vitality drain, rest | Reused for the road |
| Quan path level speeds tempering | Kept |
| Clans and children (`data/clan.ts`) | Children inherit a bloodline's trait |
| Rebirth (`engine/systems/legacy.ts`), a fresh body with chosen things carried | Gets the rule below |

## The road

1. **Skin Tempering** (皮): the first physical hit of each fight is softened.
2. **Flesh Tempering** (肉): more Max vitality, and the medicinal baths begin.
3. **Sinew Tempering** (筋): the three stances open.
4. **Bone Forging** (骨): Body Might begins and shows on the character sheet.
5. **Blood Refining** (血): choose the bloodline you will awaken. It is recorded now and awakened in release 3.
6. **Organ Tempering** (脏): faster recovery from injuries and between sessions.
7. **Marrow Washing** (髓): tempering itself goes faster.
8. **Golden Body** (金身): tagged physical blows pierce part of an enemy's armour.
9. **Indestructible Body** (不灭).
10. **Immortal Body** (仙躯).
11. **Saint Body** (圣躯).
12. **Dao Body** (道体).

The realm names are working names for the owner to change. Each realm needs a qi realm, about one
body realm for every one to two qi realms, so the Dao Body lands near Dao Ancestor.

## What each cost is for

| When | What it costs | Notes |
| --- | --- | --- |
| Every tempering session | Ordinary materials and vitality | The panel shows how many sessions your supplies cover, and a reserve you set (cores, food) is never spent |
| Once per stage, from Flesh | One medicinal bath, brewed at alchemy | It stays active through pauses, rest, logging out and failed trials until the stage ends |
| Once per realm | One rare material | For example a region king's heart. It is absorbed into the body and unlocks that realm's trial for the rest of this life. Won, never bought: the auction may sell a *map to the king's lair*, but the king still holds the heart |
| Every trial attempt | Spirit stones, and any pills you choose to use | Failure keeps the stage progress and leaves an injury |

**Scaling.** Quantities do not triple. 12 of an ingredient tripled every realm would be 2,125,764
per 20-second session at Dao Body. Instead:
- each realm moves to higher-tier ingredients, so the materials change rather than balloon;
- what is tuned is **the time it takes to gather a stage's supplies**, measured against real
  farming rates;
- "weeks of play" counts everything: gathering, brewing, resting and failed trials, measured with
  `npm run pacing` over 30 to 40 seeds.

## The endurance trial

- **Playing it decides it.** Surviving the scene wins the realm. The scene is a run of impacts that
  rise in force, met with your stance, guard timing, pills and body method.
- **The percentage is a forecast,** not a dice roll: your estimated chance of surviving with the
  chosen loadout and an automatic stance strategy. Players who do not want to play it can let the
  automatic strategy run it, so the idle way is still there. A player who survives the final blow
  by hand has earned the realm.
- **Base chances.** About 10% is the *unprepared* chance for the late realms. Preparation must move
  it visibly: the right stance, a bath, pills, inheritances and the bloodline.
- **Failure says exactly what happened and what to try.** For example: "You survived the first four
  impacts. The fifth dealt 1,240 damage with 980 vitality remaining. Mountain guard would have
  absorbed 310."
- **Injury** lowers vitality and slows tempering until it heals. It is shown in **real time**, not
  in-game days, since one in-game day is only 4 real minutes (`data/time.ts`). A healing pill or
  rest shortens it, and a new attempt waits until it heals.

## Body Might, counted once

Attack already feeds poison ticks, ally strikes and some formation damage (`engine/systems/combat.ts`,
`engine/stats.ts`). So Body Might is added **to Attack, once**, and never again per art or per hit.
That way nothing gets it twice, and fast multi-hit arts gain no more than slow strikes.

- Body Might is made from Physique and Max vitality, and begins at Bone Forging. Its share grows
  each realm.
- Quan doubles that contribution, which covers the approved "Quan hits harder with Physique" idea.
- From Golden Body on, the physical blows that pierce armour are tagged one by one in the data.
- **Target:** the strongest sustained physical fighter at equal qi realm and gear. Soul arts,
  control and the other specialties stay worth choosing. The balance pass compares Quan, a fast
  multi-hit build, and a poison or puppet build.

## Three stances (Fordal's weight classes)

They open at Sinew Tempering. You switch outside a fight, and each grows with use.

- **Mountain (heavy):** big hits, slower, blows stagger. In trials it absorbs impacts with a guard.
- **River (middle):** balanced. In trials, a well-timed guard restores vitality, which is its own
  reason to master it.
- **Swallow (light):** fast, evasive, lighter hits. In trials, it dodges some impacts outright.

## Bloodlines and inheritances

- **Inheritances** are found in the world: secret realms, walk secrets, region kings, hidden places.
  Each teaches one body art with one skill of its own.
- **Bloodlines.** You choose one at Blood Refining and awaken it in release 3. It shapes the later
  realms' bonuses and helps in trials. A child can inherit the bloodline's distinct trait.

## Rebirth

- The body realm resets with the body, as the qi realm does.
- **Legacy keeps:**
  - every learned inheritance;
  - the highest body realm you reached;
  - your awakened bloodline.
- **Retraining is faster.** Realms you mastered before retrain faster as each one's qi requirement
  opens. The rare material is still needed again, since the body is new, but once won in a past
  life its trial forecast starts higher.
- **No children needed.** A player who never has children can still regain their own bloodline.
- **Migration** gives one body realm for every two existing body ranks, capped at Bone Forging. Any
  credited realm also grants its unlocks (Skin's softened hit, Sinew's stances, Bone's Body Might).

## Releases

1. **The road to Marrow Washing, and its first rewards.**
   - The realms, sessions, baths, rare materials and injury.
   - The playable endurance trial, with its forecast and failure report.
   - Each early realm's effect, Body Might (counted once), and a working version of the three
     stances.
   - The rebirth rule and the migration.
   - Bumps the save version.
2. **Mastery and inheritances.** The stances grow with use, River's restoring guard is tuned, and
   inheritances are found in the world.
3. **Bloodlines.** Awakening the bloodline chosen at Blood Refining, its help in trials, children
   inheriting its trait, and regaining it after rebirth.
4. **The late road and balance.**
   - Golden Body to Dao Body, and tagged piercing.
   - The full balance pass against the target above.
   - Pacing measured with gathering, brewing, rest and failures.
   - The art prompts (trial scenes, a page header) via `npm run prompts`.

## Still for the owner to decide while building

- The exact rare material for each realm, and which region king or realm holds it.
- How long a stage's supplies should take to gather in each band of realms (the pacing targets).

## Bloodlines: the owner's list (2026-11-19)

**Status, 2026-12-03:** all 24 built. The first six came with release 3; the other eighteen are found in the world (a beast hatched, a grave opened, a tower climbed, lives lived and so on), shown on the Physique bloodlines tab as "Not yet found" with their hint until then. Abilities that needed a mechanic the game lacks were reworked onto what exists: see [AUDIT_2026-12-03_PART3.md](archive/AUDIT_2026-12-03_PART3.md).

Twenty-four bloodlines in four families, each with a named trait a child can inherit and an ability the
cultivator awakens. They get a tab of their own on the Physique page, built like the body ranks: cards
by family, how each is found, the trait and the ability; ones not yet found show only their family and a
hint. A child's card names the trait it inherited ("Lan inherited Steady Pulse from her mother").

**The first six** (in the game from release 1 as the Blood Refining choice, awakened in release 3):
Iron-Shell Tortoise, Thunder Roc, Willowmere Reed, Red Dust Physician, Frost Soul Serpent, Blood Jiao.
One for each stance, a family for recovery, a link from body to soul, and an aggressive fist choice.
Willowmere Reed is reworked: nothing staggers the player, so its trait and counter answer a heavy hit
(a quarter of your vitality or more) instead.

| Family | Bloodline | Inherited trait | Awakened ability |
| --- | --- | --- | --- |
| Sacred beast | Iron-Shell Tortoise | Steady Pulse: a crushing blow takes less vitality against a raised guard | Mountain: guarding a heavy blow stores its force; the next fist art releases it as a stagger |
| Sacred beast | Thunder Roc | Stormstep: the first dodge hastens the next strike | Swallow: slipping a heavy attack charges the next physical art with thunder |
| Sacred beast | Azure Dragon | Dragonbreath: a steady breathing rhythm improves vitality recovery | River: a full breathing cycle grows a jade scale that breaks to absorb part of the next heavy hit |
| Sacred beast | Vermilion Phoenix | Warm Ash: the first healing pill at low vitality restores a little extra | Once a battle, below a critical threshold, an ember kindles; survive until it burns down and recover part of the missing vitality |
| Sacred beast | Jade Qilin | Auspicious Step: sense danger a moment earlier entering an ambush | Foreseeing an ambush gives you and your spirit beast a guarded opening |
| Sacred beast | Kun-Peng | Deep Breath: hold a breath longer in endurance trials | Gather force braced in Mountain; change to Swallow to release it in one diving strike |
| Mortal family | Yellow Springs Ferryman | Far-Bank Sight: sense which crossing in the World Below holds restless dead | In a soul trial, a false passage's reflection moves against the current |
| Mortal family | Willowmere Reed | Yielding Sinew (reworked): a heavy hit takes a little less | River: a heavy hit opens a brief counter, stronger the heavier the blow |
| Mortal family | Red Dust Physician | Pulse Reader: see which treatment shortens an injury most | Once for each failed body trial, diagnose the injury and use a matching herb to shorten it |
| Mortal family | Southern Wilds Beastcaller | Shared Breath: a newly hatched beast bonds faster | Guarding a heavy hit gives your beast an opening; its strike restores some of your guard |
| Mortal family | Frostpeak Bellkeeper | Clear Note: a warning when an illusion imitates a familiar voice | The first time a foe suppresses your attack, an inner bell shortens it and exposes the foe to one soul strike |
| Mortal family | Nine-Kiln Family | Furnace Hands: tell when a bath is at its best temperature | Brew a bath hotter for faster tempering or gentler for less vitality drain |
| Soul and underworld | Frost Soul Serpent | Cold Mind: hostile soul pressure takes longer to disturb meditation | A soul attack your ward absorbs leaves frost; your next soul art spends it to weaken their next blow |
| Soul and underworld | Nine-Tailed Cloud Fox | Second Reflection: Spiritual Sense tells the living from an illusion at close range | The first dodge of a marked attack leaves an afterimage that draws the follow-up |
| Soul and underworld | Ghost Lantern | Wick-Sight: see which fallen spirits still carry a memory | After a spirit elite falls, light its memory to reveal one property of a nearby soul trial |
| Soul and underworld | Mirror Lake | Still Reflection: still water shows whether an influence is your own | A well-timed Soul Ward reflects part of one soul art; the mirror clouds after |
| Soul and underworld | Dream Butterfly | Lucid Dreamer: remember one reliable clue after a failed dream trial | Once a dream trial, return to the last decision with the clue |
| Soul and underworld | Ancestral Soul Bell | Kin-Echo: a child knows an ancestor's spiritual signature | After rebirth, ring the bell in meditation to practise a soul art mastered last life |
| Ancient and forbidden | Taotie | Essence Hunger: sense usable essence in a shattered beast core | In a body trial, devour a core to replenish vitality; its impurities make the next phase harder |
| Ancient and forbidden | Hundun | Formless Pulse: an enemy reads your opening stance more slowly | Once a fight, shifting stance carries the old stance's defence through the next hit |
| Ancient and forbidden | Qiongqi | Defiant Heart: the first counter against a higher-realm foe builds extra stagger | Mark a stronger foe; interrupting its signature art opens a window to pierce its armour |
| Ancient and forbidden | Blood Jiao | Crimson Tide: the pulse quickens as vitality falls, recovering faster between physical attacks | A fist finisher spends a share of current vitality to crack armour |
| Ancient and forbidden | Star-Swallowing Whale | Deep Reservoir: carry a little more Soul Energy into a finisher | Store Soul Energy that would overflow; the next Heavenly Soul Execution draws on it |
| Ancient and forbidden | Unwritten Ancestor | Missing Name: a fate-reading enemy struggles to place your clan | In a fate trial, erase one predicted response and choose another (late fate storyline) |

The ancient and forbidden ones are found through specific encounters. Before building, each needs:
- **Numbers**, set against the trial calibration, which leaves room for the bloodline.
- **A fight version** where it speaks of guarding, since only the endurance trial has a guard.
- **Mechanics that do not exist yet** (checked 2026-11-19), reworked or waited for: the player being
  staggered, dream trials, a breathing rhythm, foreseeing an ambush, soul trials and Spiritual Sense
  as a power (with the Soul Road), and fate trials. Soul Ward, Soul Energy and Heavenly Soul
  Execution already exist on the soul path.


### Notes for the eighteen still to come (a review, 2026-11-19)

- **Kun-Peng and Hundun** both need a stance changed in the middle of a fight, which the game forbids.
  Give each one automatic change a fight instead: Kun-Peng starts in Mountain, braces against the
  first heavy hit, then turns to Swallow and spends the stored force on its next strike; Hundun carries
  the old stance's defence through that one change. Both then work in idle fights too.
- **Dream Butterfly** should mean something different on each road. The bloodline carries a clue
  through the family (a child knows an illusion a parent once met); the Soul Road's type gives the
  living cultivator one lucid return to an earlier choice. Someone with both would know the danger
  and get the chance to act on it.
