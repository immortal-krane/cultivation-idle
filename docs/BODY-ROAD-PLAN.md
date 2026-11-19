# The Body Road: body refining as a second cultivation (plan, 2026-11-18)

Not built. Roadmap stage 49, after the Discord votes. This is the second draft. It takes in a review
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
