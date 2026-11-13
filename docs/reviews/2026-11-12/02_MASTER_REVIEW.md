# Ascendant Dao — Complete Consolidated Review

Scope: Monsters through Cultivator Overview, including the final optional-page recommendations. This is a consolidated brief, not a verbatim transcript. Findings are review-snapshot observations; revalidate current code before editing. No game changes are implemented by this reference.

See [Start Here](00_START_HERE.md), [Claude Handoff](01_CLAUDE_HANDOFF.md), and [Priorities](03_PRIORITIES_AND_FINDINGS.csv).


---

# 01 — Monsters

## Existing foundation
The review counted 441 monsters: 372 ordinary enemies and 69 bosses, across all 42 cultivation realms. Existing drops generally connect to crafting. Those counts are a snapshot, not a target that must be preserved.

## Prior review findings — revalidate
- Later realms lack meaningful Middle/Late-stage coverage; stage labels and stat growth should agree.
- Boss coverage was missing at Void Walker, Unbound Existence, and The Unwritten.
- World Bosses stop at Dao Ancestor despite cultivation continuing much further.
- Enemy identity relies too heavily on numerical differences.

## Organization and additions
Organize an encounter by cultivation realm and stage, threat class, damage type, element, defenses, attack rhythm, abilities, and reward purpose. Explicitly distinguish ordinary enemies, elites, regional bosses, and World Bosses.

Use reusable enemy abilities rather than bespoke code for every creature: telegraphed heavy attacks, defensive phases, poison, shields, summons, or recovery. Show the relevant counterplay. Vary physical, qi, and soul defenses so builds face meaningful matchups. Stage-scaled statistics and drops should follow the actual realm/stage progression.

Fill coverage gaps before adding hundreds of near-identical enemies. Later bosses need distinct encounter identities and rewards that remain useful to their cultivation band.

## UI and animation
Show an enemy portrait, cultivation stage, threat, relevant damage/element information, known rewards, and a clear challenge action. Display locked requirements and route to the appropriate hunting ground. Keep unknown drops concealed consistently with Codex discovery.

Use idle presence, anticipation, impact, and recovery; distinct heavy-attack tells; readable status symbols; and a death/loot transition that survives the enemy being removed. Boss spectacle should remain contained within the arena.

## Acceptance
Every intended realm/stage has suitable encounters, missing boss bands are explicitly addressed, rewards are usable at their tier, and an enemy's visible wind-up matches the actual attack event.

---

# 02 — Combat and combat animations

## Prior review findings — revalidate
Damage was presented as landing when an attack started rather than at its visual impact. Additional reported issues involved killing-blow effects disappearing, floating-number remounts, simultaneous hits replacing one another, support casts lacking feedback, and boss glow remaining when effects were disabled.

## Proposed page structure
Use primary sections Hunting, Dungeons, World Events, and Preparation. Regions belong under Hunting, not in the same navigation row as every activity type. World Events is developed in topic 29. Preparation groups equipment sets, talismans, and healing settings.

Keep the active encounter easy to resume across navigation. Avoid stacking several competing full battle panels. Preserve the queue, regional search, and warnings about weapon/path mismatch.

## Truthful combat controls
Technique cards must distinguish cooldown remaining, resource shortage, path/weapon mismatch, disabled automation, queued use, and ready-to-cast. A bright icon must not imply an action can be performed when the engine will refuse it.

Show understandable damage, accuracy, defenses, healing supply use, and important status effects. Combat Power is a broad estimate, not a guarantee against every matchup. Separate ordinary live combat from instant simulations used by some other encounter modes.

## Presentation
Render anticipation → impact → recovery from authoritative events. Keep damage numbers in a separate overlay with stable unique IDs. Display simultaneous hits independently. Preserve the last hit and death feedback when an enemy changes or dies.

Give paths distinct motifs: sword slashes/intent, saber weight/momentum, spear thrusts, staff arcs/counters, whip curves, fan gusts/projectiles, unarmed force, soul attacks, elemental spells, poison, and formations. Support actions need readable shield/heal/buff feedback as well as attacks.

Add boss wind-ups and readable danger areas only when tied to actual mechanics. Provide Watch/Fast/Instant where a simulated encounter has suitable event records. Never invent an inaccurate hit-by-hit replay from final totals alone.

## Reports and validation
Provide a session report for kills, gains, defeats, healing consumed, and activity stops. Build comparison should explain assumptions. Skipping animations cannot change rewards, timing, resource use, or outcome. Verify multiple simultaneous hits, terminal hits, reduced motion, effects off, and changing tabs during combat.

---

# 03 — Professions

## Existing scope
The prior review counted 13 professions, 730 actions, and 25 crops. The current professions include Herb Gathering, Mining, Spirit Woodcutting, Alchemy, Artifact Forging, Talismans, Formations, Spirit Cuisine, Spirit Farming, Divination, Beast Taming, Puppetry, and Enchanting. Gu remains its own cultivation system.

## Prior review findings — revalidate
- Beast feeding could award disproportionate experience by using a food's healing-based value.
- Farming experience did not consistently respect progression caps.
- Grade-target semantics and capped-quality previews did not always describe the actual output.
- Experience/time estimates required alignment with the real modifiers and caps.
- Later cultivation bands need appropriate recipes and resource uses.

## Progression organization
Keep profession level, cultivation-realm gate, recipe comprehension/mastery, output quality, and specialization distinct. They answer different questions and should not share a vague rank label.

For each selected action, show requirements, actual interval, inputs per batch, reserve rules, expected output/grade range, chance of ruin, experience, and the reason an action cannot run. Show the next useful unlock rather than a long unfiltered future catalog.

## Mechanics and quality of life
Use cross-profession projects to connect gathering, forging tools, alchemy, talismans, arrays, cuisine, beasts, and puppets. Make gathering resources and crafting products useful at the matching cultivation tier. Show tool contributions and shared flame/pace settings clearly.

Support explicit grade selection, material protection/reserves, queue planning, quantity controls, and an understandable batch result. A quality preview must use the same caps and modifiers as production.

## Animation
Use quiet workstation motifs: herb movement, ore chips, furnace pulses, hammer impacts, brush strokes, array nodes, crop growth, egg hatching, puppet assembly, and divination stars. Show completion and exceptional quality clearly without a full celebration for every routine batch.

## Acceptance
No feeding or farming route bypasses intended caps; grade targets mean what their labels say; previews match actual production; later recipes have valid inputs and uses; and offline/queued production obeys the same rules.

---

# 04 — Cultivation page

## Proposed hierarchy
1. Current realm/stage and activity.
2. Phase-aware cultivation state: gathering, stabilizing, bottleneck, breakthrough preparation.
3. Cultivation route/pace and Guide Qi controls.
4. Four-part breakthrough preparation.
5. Upcoming progression roadmap and deeper explanations.

The summary should state what the player is doing, what is progressing, why progress may be blocked, and the next useful action.

## Prior review findings — revalidate
Advancement estimates needed to use the actual phase and modifiers. Guide Qi's displayed timing and its input window needed synchronization.

## Meters and comparisons
Qi accumulation and stability are different states; labels, meters, and actions must switch with the phase. Compare route and pace using actual qi gain, stability/deviation risk, resource commitment, and time. Do not show a single misleading ETA across incompatible phases.

Breakthrough preparation should organize the relevant foundation/state, materials, odds and modifiers, and tribulation preparation. Show current versus expected benefit for pills in the current phase; distinguish gathering gains, stabilization, purity, and breakthrough support.

A nearby roadmap should show the next realm/stage and what it opens. Keep major details discoverable without forcing every player to read all formulas.

## Animation
Use a restrained dantian pulse, a travelling qi packet along the selected route, acupoint resonance, lap completion, stable stage advancement, and a more significant breakthrough transition. The Guide Qi marker and actual input window must be driven by one clock. Distinguish routine laps from true realm milestones.

## Acceptance
Phase labels, progress, button availability, pill previews, and ETAs all agree with the engine. Live modifier changes and interrupted/restarted cultivation do not leave stale previews.

---

# 05 — Dao Comprehension

## Page organization
Use a current-goal summary and clear views for Study, Abilities, Own Dao, Mastery, and the later Dao Throne. Keep category filters and queue controls focused on the selected task. Topic 24 describes the full 3,000-Dao collection; topic 31 covers Specialized.

## Progression and statuses
Separate always-on comprehension passives, equipped abilities, Unity evolutions, fused-parent effects, and Throne activation. Show whether each effect is locked, unlocked, equipped, active through another system, or inactive because its condition is unmet.

Preserve the existing structure in which Dao Seed unlocks the ability, Intent/Domain strengthen it, and Unity supplies a named mechanic. The earlier review advised against treating all 3,000 Daos as equally elaborate ability trees.

## Prior review findings — revalidate
- 'Ready' must mean a breakthrough can actually be attempted, including required catalysts, rather than merely a full comprehension bar.
- Insight and ETA displays should include effective modifiers.
- Fusion should preview the parents, retained effects, new effects, cost/commitment, and restrictions.

Show banked comprehension, confusion recovery, realm requirements, selected catalysts, guaranteed epiphany status, actual chance, and the next meaningful unlock. Preserve the existing early-level automation and clearly mark manual barriers.

## Navigation and mastery
Deep-link between a Dao, its practical insight source, an equipped ability, its fusion, and its corresponding world. Preserve selection and scroll. Category mastery should state exactly which Daos are required and when rewards become active.

## Animation
Use a quiet progress fill, catalyst contribution, brief breakthrough glyph, Seed/Intent/Domain/Unity distinctions, and a fusion joining the actual parent motifs. World awakening is a first-attainment event, not a repeated effect on every visit.

## Acceptance
All previews come from authoritative calculations; ability activation states are explicit; queue and bank behavior are explained; fusion and rebirth preserve documented progress.

---

# 06 — Storage Ring

## Purpose
Make the Storage Ring a clear inventory and equipment workspace. Keep detailed management here while Character summarizes the build and Combat exposes preparation shortcuts.

## Prior review findings — revalidate
Equipment comparison should use authoritative final calculations, including natal growth, tempering, attack speed, and relevant layered bonuses. Comparing only printed item modifiers can recommend a worse effective build.

## Proposed organization
Use searchable categories, stable sorting, quantity controls, an equipment overview, and a focused item detail panel. On mobile, use a readable detail sheet rather than small hover-only information.

Explicitly distinguish base item and grade variant. When consuming, equipping, selling, crafting, or reserving graded items, show which grade and quantity will be used.

Separate sale protection/favorites from crafting reserves. Protecting an item against sale must not misleadingly imply that every other system will refuse to consume it. State each protection's scope.

## Consumables
Show effective outcome after toxicity, pill resistance, purity, current phase, caps, and existing buffs. Clarify replacement versus stacking. Show missing requirements and waste at caps before committing.

## Quality of life and animation
Keep sources/uses and goal tracking one action away. Provide meaningful empty states and bulk actions with visible scope. Keep equipped changes and stack updates readable; use brief item movement, equip highlights, sale totals, and consumption feedback. Do not continuously reorder cards while the player interacts.

## Acceptance
The preview and actual equip/consume action agree; protected/reserved quantities are respected; grade targeting is explicit; mobile supports all information available on desktop.

---

# 07 — World map and travel

## Prior review findings — revalidate
- The review found 38 map regions versus 68 combat regions, leaving 30 later hunting areas without mapped representation.
- 'Hunt here' could lose the selected destination.
- Teleport controls hid unvisited destinations rather than explaining their requirements.
- Ghost Gate access rules differed between entry points.
- Journey progress could change when travel speed changed.
- An ascent hint named Fallen Battlefield rather than Cloudpiercer Peaks.

## Proposed organization
Extend world representation to later content while preserving the Mortal World, Upper Lands, and World Below identity. Use readable destination markers and focused destination sheets with location, access, travel options, enemies, resources, settlement functions, and player goals.

Use one set of access rules for the map, teleport, combat entry, and guidance. Display inaccessible destinations with a reason instead of a misleading action.

A route preview should show origin, destination, requirements, expected duration, relevant modifiers, and what the player can do on arrival. Store departure-time progress consistently; define how speed changes affect remaining travel without rewriting completed progress.

## Connections
Map hunting links must open the selected region. World Events should link to Combat's shared event section. The map remains the geographical context, not a duplicate event manager.

## Animation
Use subtle regional atmosphere, route drawing, an actual progress marker, destination arrival, teleport transitions, and distinct ascent/descent treatment. Preserve map zoom/selection and respect reduced motion.

## Acceptance
Every intended later region has an access path, all entry points agree on requirements, travel progress is stable, and destination links reach their advertised location.

---

# 08 — Meridians

## Layout
Use a body map beside a focused acupoint/gate list and detail panel. Each node needs a distinct sealed, available, opening, open, refining, or blocked state.

Show prerequisites, route relationships, current work, qi diversion, costs, and the actual benefit. Label sealed rewards 'On opening' so they are not confused with active bonuses.

## Prior review findings — revalidate
- Preparation/pressure and the final gate breach need separate controls and explanations.
- Changing a target can lose pressure; disclose the consequence before the switch.
- The subtitle claimed only geniuses could breach gates even though available mechanics provide other paths.

## Mechanics and quality of life
Give the player a useful next target, current route summary, and total active benefits. Keep the body diagram and list synchronized. Use explicit links to missing resources and requirements.

## Animation
A qi thread follows actual prerequisites. Pressure accumulates at the selected node. Opening uses a short release; a Heavenly Gate receives a stronger but skippable effect. Avoid making sealed nodes look already active.

## Acceptance
Selection, pressure, cost, eligibility, and active bonuses agree. Target changes have clearly stated effects. The map remains usable with keyboard, touch, large text, and reduced motion.

---

# 09 — Gu Cultivation

## Prior review findings — revalidate
A shared upkeep forecast disagreed with card timing: an example showed a 72-minute bill versus a 40-minute card because Dao-based consumption reduction was omitted. 'Rank 11' also conflated species rank, refinement progress, and aperture weight. Dormant Gu could appear to provide active effects.

## Proposed layout
Show an aperture/sustainability summary first: capacity used, active Gu, food reserves, effective consumption, time until shortages, and starvation/dormancy consequences. Then show active slots and the collection.

Each Gu card should separate identity/rank, refinement, aperture burden, active/dormant state, benefit, food, and advancement cost.

## Mechanics and quality of life
Use one effective upkeep calculation for cards, total forecasts, offline consumption, and feeding. Show exact refinement inputs, risk, cost, and resulting effects. Explain the distinction between improving a Gu and equipping it.

If Unity of Gu prevents starvation death, display that real exception. Do not show a dormant effect as active. Add practical links to the profession or combat source of its food.

## Animation
Use subtle movement inside the aperture, feeding pulses, a refinement cocoon, a restrained emergence, and unmistakable dormancy. Keep the food forecast readable rather than constantly flashing.

## Acceptance
Card and total time-to-shortage agree under Dao modifiers, starvation rules match the tooltip, and rank/refinement/capacity have separate labels.

---

# 10 — Soul cultivation and spiritual sense

## Main problem
The prior review found the next useful goal hard to identify and several related progression concepts insufficiently separated.

## Proposed hierarchy
Show current soul state, selected method, effective nurturing rate, the next rank/stage goal, requirements, and the practical unlock. Separate soul strength, rank, stage, method, and spiritual sense.

Compare methods with current-versus-next pace, ceiling, costs, and trade-offs. A more advanced method should not be described only through an abstract rank. State what it changes for this character.

## Trials and sense
Preview trial requirements, risk, expected rewards, and recovery. Show spiritual sense thresholds as practical benefits: which actions, slots, or capabilities become available. Give a direct link to each affected system.

## Quality of life
Keep training controls near the active progress. Show temporary modifiers, blocked reasons, and consequences of switching. Preserve relevant presets or selection if available rather than making the player rebuild the same setup each visit.

## Animation
Use a quiet soul figure, expanding perception rings, method-specific motifs, and clear rank/trial feedback. Keep large growth effects for genuine milestones.

## Acceptance
The player can identify the next goal and its benefit without reading the entire guide. Method previews, training rate, requirements, and actual outcomes agree.

---

# 11 — Physique

## Prior review findings — revalidate
- An awakened Nine Yang Physique reached Heaven rank while innate gate-breach talent remained false.
- A fused body could inherit the lower grade and become unable to temper afterward.
- Catch-up behavior could make a later upgrade certain/free where the comparable normal path required materials and had 80% odds.

These reports need reproduction in the current build. Do not preserve accidental exploits as the intended balance.

## Organization
Separate the main/innate body, forged bodies, and fused body. Show which body is active, what contributes passively, current rank/grade, advancement requirements, and what changes on replacement or fusion.

Compare gains and losses before committing. Preview materials, success chance, injury/recovery, and whether a result is guaranteed. Explain the difference between awakening, tempering, climbing a rank, and fusion.

## Progression
Gate eligibility and talent checks should read the authoritative body identity/rank/history according to the intended design. Offline or catch-up execution should follow the same cost and risk rules as live play.

## Animation
Use body-layer tempering, focused energy entering the relevant area, an awakening silhouette, and fusion motifs drawn from both parent bodies. Reserve major transformations for actual state changes.

## Acceptance
Normal and catch-up paths obey matching rules; innate status is intentional after awakening; fusion cannot silently strand progression; the before/after comparison reflects the resulting active body.

---

# 12 — Opportunities

## Prior review findings — revalidate
'No risk' could conceal karma, Dao Heart, or relationship consequences. 'Will not come again' was not universally accurate.

## Proposed encounter presentation
Separate requirements, up-front costs, probability, dangers, possible rewards, and consequences. A lack of physical danger does not mean no cost. Show resource spending clearly while preserving narrative uncertainty where intentional.

Explain the discovery activity and the current opportunity state: available, accepted, waiting, resolved, expired, or part of a follow-up chain. Show the consequence of postponing an encounter.

## Journal and follow-ups
Keep a journal of resolved encounters, selected choices, and meaningful continuing threads. Let the player resume an unresolved opportunity through a direct link. Avoid implying a one-time encounter when its rules allow recurrence.

## Animation
Use short scene/card reveals, deliberate choice feedback, and reward presentation. Risk and cost information must be available before an animation commits the choice.

## Acceptance
Choice previews and actual effects agree. Resource and relationship consequences are not hidden under a misleading safety label. Repeated and one-time opportunities are distinguished.

---

# 13 — Heaven and Earth Treasures

## Prior review findings — revalidate
Tempering a Nine Serene Wind Flame changed its identity into Heaven Severing Gold in a reported example. Some ranks described as 'devouring only' could actually be reached through tempering.

## Core design
Preserve a treasure's identity, element, and ownership through advancement unless a clearly named transformation deliberately changes them. Separate species/identity, rank, refinement, attunement, and equipped effects.

Show before/after effects, effective costs, consumed materials or treasures, chance of failure, and failure consequences. If tempering and devouring offer different advancement routes, describe the real distinction instead of an inaccurate rank restriction.

## UI
Use a collection with a focused detail panel, active attunement slots, current versus available bonuses, source leads, and clear upgrade actions. Protect valuable fodder choices with explicit selection. Link treasure leads to their destinations and resource requirements.

## Animation
Differentiate discovery, attunement, tempering, devouring, and transformation. Use the existing treasure's motif throughout an ordinary upgrade rather than replacing its artwork with an unrelated treasure.

## Acceptance
An upgrade preserves identity when intended; previews match the resulting effects and rank; all advancement routes obey their stated gates; failure consumes only disclosed resources.

---

# 14 — Cave Abode

## Prior review findings — revalidate
Qi density omitted the Cave Heaven contribution: an example displayed ×2.4 while the effective result was ×3.696. Room-cap wording also promised more than the actual upgrade rules supported.

## Layout and information
Show location, effective cultivation environment, installed arrays, upkeep, defense, and meaningful available upgrades. Use room cards with current level, real cap, current benefit, next-level delta, materials, cost, and practical unlock.

Break down the effective environment using the same layers used by cultivation. Distinguish available furniture/keepsake effects from effects actually installed or active.

## Defense and automation
Show raid risk, guardian/defense status, and the consequence of leaving the abode unprepared. Make room prerequisites and cross-profession materials easy to locate. Explain what persists through rebirth and any perk-dependent preservation through the Legacy ledger.

## Animation
Keep ambient qi and lantern movement quiet. Use restrained room construction, array activation, guardian pulses, upgrade feedback, and raid warnings. A completed room should visibly change without moving the entire management layout.

## Acceptance
Density and environmental bonuses match cultivation; advertised caps match real caps; upgrade previews include exact deltas and costs; defense and upkeep states remain understandable offline.

---

# 15 — Sects and sect membership

## Prior review findings — revalidate
Perilous mission deadlines should start from acceptance according to their intended rules. A footer incorrectly said missions never expire.

## Proposed structure
Separate finding/joining a sect from managing current membership. Show alignment restrictions, entry requirements, specialty, location, rank, contribution, promotion progress, missions, treasury, and tournaments in coherent groups.

Mission cards need requirements, accepted time, remaining deadline where applicable, progress, reward, failure/expiry consequence, and a direct destination. Distinguish currently offered missions from already accepted work.

## Progression and quality of life
Preview promotion requirements and exact benefits. Link missing mission items to sources. Show what the treasury purchase unlocks or replaces, and avoid generic buttons that leave the player searching again.

## Animation
Use a sect seal on joining, a restrained promotion reveal, mission progress/completion, and tournament transitions. Avoid a full celebration for every contribution payment.

## Acceptance
Mission text, timers, and expiry rules agree. Delaying acceptance does not accidentally spend the mission's active deadline. Promotion and purchase previews match actual results.

---

# 16 — My Sect

## Prior review finding — revalidate
Ordinary disciple progression capped at realm index 10 while the player's progression continued much further. Investigate intentional institutional limits and provide an advancement path rather than quietly leaving the sect behind.

## Proposed management overview
Show the institution's tier, population, disciples, halls, treasury, income/upkeep, defenses, relationships, current threats, and next institutional milestone.

Group hall construction, recruitment, training, resource management, diplomacy, and defense rather than making every action a separate long panel. Explain the difference between sect-wide benefits, stationed members, and the player's personal bonuses.

## Institutional progression
Tie higher disciple ceilings and stronger infrastructure to clearly described sect advancement. Preview tier requirements, costs, new capabilities, and management consequences. Do not simply inflate every disciple whenever the player breaks through.

Show bottlenecks, shortages, assignments, and threat preparation. Summarize events without requiring the player to inspect every disciple individually.

## Animation
Hall upgrades, sect banners, guardian pulses, raid/defense changes, and diplomacy should have restrained state-linked feedback.

## Acceptance
The sect can progress meaningfully with later cultivation; institutional caps are visible; management totals agree with component systems; raids and resource shortages identify a next action.

---

# 17 — Martial Stage

## Prior review findings — revalidate
Martial Stage uses simplified duels rather than the full ordinary combat rotation, including differences in technique use and qi. Explain those rules rather than promising an exact copy of normal combat.

## Page design
Show the opponent, realm, known build, effective matchup, stakes, participation rules, reward, and current standing. Separate sparring, tournament/ranking events, and any other challenge types. Explain the reasons behind an unfavorable matchup where possible.

Matchup estimates should account for their actual combat model. Do not present generic Combat Power as a guaranteed result. Make concessions, defeat, and recovery understandable.

## Playback
Offer Watch, Fast, and Instant only when the fight provides a real event sequence. Anticipation, impacts, status effects, concession, and result should correspond to that sequence. Replaying or skipping cannot reroll the fight or issue rewards twice.

## Acceptance
Opponent previews and odds use the same duel rules as resolution; stakes are explicit; results are reproducible for a recorded simulation; final-hit effects and reward screens survive navigation.

---

# 18 — Fellow Daoists and online interaction

## Prior review finding — revalidate
Published-build wording did not match a model that used an opponent's published snapshot against the challenger's current statistics. Decide and document whether both fighters use publications or only the opponent does.

## Proposed presentation
Separate player discovery, friends, published builds, challenges, gifts, and universe visits. Show snapshot publication/update time, relevant realm/build information, availability, loading, refresh state, failures, and next actions.

Clearly distinguish real account-backed functionality from simulated NPC activity. Do not label a local background mechanic a live multiplayer event.

## Online behavior
Preserve explicit intent for gifts/challenges; show costs, limits, and results. Handle offline/unavailable targets and stale snapshots without ambiguous outcomes. Link universe visits to the correct identity and preserve the local-versus-remote distinction.

## Animation
Use subtle loading and refresh feedback, small gift journeys, challenge-result transitions, and universe arrival. Never animate an online operation as successful before its outcome is known.

## Acceptance
UI wording matches which build version is used. Repeated clicks or reconnects do not duplicate an operation. Offline, pending, success, and failure states are distinct.

---

# 19 — Dao Companion

## Prior review finding — revalidate
Available companion benefits and currently active benefits needed clearer separation.

## Proposed layout
Show the relationship, affinity/bond, active companion state, current benefit, next milestone, relevant actions, and shared activities. Distinguish an available partner, a selected partner, and a bonus that is actually contributing.

Gift previews should state the item/quantity spent and expected or known affinity effect without pretending random effects are guaranteed. Make outings, shared cultivation, and bond milestones easy to understand.

Show compatibility/restrictions and consequences of changing a relationship where they exist. Preserve relationship history in a meaningful journal rather than relying only on a number.

## Animation
Small gift feedback, affinity changes, bond milestones, shared-cultivation qi threads, and outing scenes. Keep routine interactions short and major bond milestones distinctive.

## Acceptance
The displayed active bonus agrees with the engine; spending is explicit; relationship milestones and retained-through-rebirth behavior match the stated rules.

---

# 20 — Master and Disciples

## Prior review findings — revalidate
Teacher sparring used universally physical/earth combat behavior rather than expressing each teacher's intended identity. Teaching previews needed to disclose their actual costs.

## Structure
Separate finding/serving a master, receiving instruction, teacher sparring, recruiting disciples, training, assignments, breakthroughs, and graduation. Show eligibility, affinity/relationship, teaching resources, remaining opportunities, and the practical next milestone.

Give teachers distinct methods or combat identities where the system supports them. State whether a lesson changes experience, insight, comprehension, attributes, or another resource. Use the actual accepted result when a character cannot receive more progress.

For disciples, expose potential, current cultivation, training method, assigned activity, resource needs, bottleneck, injury, and next breakthrough. Show the effect of a teaching choice before spending.

## Animation
Teaching qi threads, lesson feedback, disciple breakthroughs, and graduation seals. A lesson that cannot grant progress must not display a fabricated gain.

## Acceptance
Sparring previews reflect the teacher's real combat model; teaching costs and accepted progress agree with the outcome; disciple limits and graduation criteria are explicit.

---

# 21 — Clan

## Prior review finding — revalidate
A pending birth used the current Dao companion rather than the parent identity stored for that birth. Resolve births using the recorded parent, not whichever relationship happens to be active later.

## Page design
Show lineage, family members, clan seat/tier, resources, assignments, caravans, settlements, and notable family events. Use an understandable family tree with a detail panel rather than an unreadable mass of nodes.

Separate inherited traits, relationship identity, current cultivation, location, assignment, and clan-wide contribution. Show birth timing, relevant parents, inheritance expectations where known, and outcomes honestly.

Explain clan progression, costs, benefits, settlement restrictions, caravan travel/risk, and what a later life inherits. Keep historical parents and lineage stable across relationship changes and rebirth.

## Animation
Birth announcements, family breakthroughs, caravan movement, settlement banners, and restrained lineage expansion. Do not let a decorative animation replace the persistent historical record.

## Acceptance
Pending events use their stored identities; clan progression and inheritance agree with the Legacy ledger; family history survives the events that are intended to preserve it.

---

# 22 — Shared animation direction

The full page-by-page specification is in animations/01_ALL_PAGE_ANIMATIONS.md.

## Shared timing targets
- Controls: approximately 100–150 ms.
- Panels and tabs: approximately 150–220 ms.
- Routine reward feedback: approximately 300–600 ms.
- Important milestones: approximately 1–2 seconds, skippable when appropriate.

These are presentation guidelines, not changes to simulation time. Quick repetition and large offline result batches should aggregate feedback.

## Rules
Animate actual state transitions. Make actions respond immediately, preserve focus/scroll, and do not reorder live cards under the pointer. Keep combat effects, floating numbers, and target identity separate. A killing blow must remain visible after target cleanup.

Use primarily opacity and transforms for movement. Respect reduced motion, effects-off settings, visibility/background behavior, keyboard/touch controls, and player readability. Keep rank/element/status distinctions meaningful across themes.

## Priority
Fix truthful states, impact timing, effect lifetime, and interaction responsiveness first. Add distinct page identities second. Use expensive ambient particles only where measured performance allows.

## Acceptance
Skips never change gameplay, all settings apply consistently, simultaneous effects remain readable, terminal effects survive, and weak devices can use the game smoothly.

---

# 23 — Universe with exactly 3,000 worlds

## User direction
Create a universe containing exactly 3,000 worlds. When the player attains another Dao, its corresponding world lights up.

## Proposed model
Use one stable Dao ID for one stable world ID. World identity and map position must not depend on array ordering, current filters, daily rolls, or whichever Dao was attained most recently.

Represent Dormant → Awakened → Developing → Mastered as clearly defined visual/progression states. The exact later development rules are a proposal; the central requirement is the first-attainment awakening.

Keep permanent discovery/world history distinct from current-life Dao attainment. Reincarnation may change current-life comprehension according to existing rules without erasing a permanently awakened world.

## Universe presentation
Use a readable cosmic view with clusters and progressive detail rather than 3,000 equally complex DOM cards or active 3D worlds. Support search, filters, zoom, selection, focus on newly awakened worlds, and an accessible list/detail alternative.

A world detail should identify its Dao, awakening state, current-life progress, milestones, and any implemented development benefit. Link to Study this Dao and return from Dao Comprehension through View its world.

## Awakening animation
Light one actual world, briefly trace the connection from the Dao, and show a short discovery message. Batch large migrations/offline awakenings. Never replay the first-awakening reward on every render, reload, or life.

## Acceptance
Exactly 3,000 unique IDs exist; no duplicate worlds; stable positions; reordering/filtering preserves identity; old earned progress maps correctly; first attainment triggers once; the universe remains usable on mobile/reduced motion.

---

# 24 — The 3,000 Daos and comprehension collection

## Current mechanics at review
The game has 82 principal Daos and 2,918 small Daos. Principal Daos have deep progression; small Daos are formula-awarded and named but do not each have a study bar, breakthrough sequence, ability, or contemplation action.

The retained review describes small-Dao count as capped at 2,918 and derived after the first epoch from:
- 100 per completed epoch across the two universes;
- 30 per highest cultivation realm above Dao Ancestor;
- a Unity-principal contribution up to 698.
The count is a formula, not evidence that each small Dao was individually studied.

Collective Three Thousand Dao rewards were +0.5% attack, vitality, and cultivation per 100 total Daos, capped at +15% at 3,000. Revalidate the current formula and thresholds before changes.

## Proposed collection
Put all 3,000 stable entries into Dao Comprehension. Provide search, categories/themes, discovered/studying/comprehended/mastered/world-awakened filters, and one detail record per Dao.

Keep 82 deep principal progression paths. Give the remaining entries lighter discovery/comprehension milestones rather than writing 2,918 equally complex combat abilities.

Distinguish discovery from attainment and awakening. A rumor or unread entry should not automatically light a world unless the design explicitly defines discovery as attainment.

## Migration
Preserve earned formula-based entries by mapping them to deterministic, stable records and awakened worlds. Do not revoke previously earned bonuses or randomly replace names. Keep a permanent earned ledger instead of recomputing all ownership from current-life state.

When adding missing disciplines such as Whip/Fan, allocate them inside the fixed 3,000 catalog. Do not silently create a 3,001st world.

## Acceptance
Catalog and worlds match one-to-one, existing progress survives, collection pages stay fast, and all total/comprehension/awakening counters describe the same states.

---

# 25 — Legacy planner

## Prior review findings — revalidate
- Vow of Few Years offered −40% lifespan but negative lifespan percentages were clamped away. A 320-year example remained 320 while the +40% imprint benefit applied.
- A summary added +50% past-life and +4% wheel bonuses as +54%; their actual multiplicative result is ×1.50 ×1.04 = ×1.56, or +56%.
- Calculations based only on the visible last 50 lives can lose permanent best-climb/wheel history.

## Proposed planner
Show this life's progress, exact expected reincarnation imprints, the next meaningful milestone, next-life benefits, and a gain/keep/lose ledger.

Separate benefits active immediately, at next birth, at reincarnation, or after a later awakening. A purchased node's timing must be explicit. Preserve a permanent lifetime register for best achievements and wheel progression; keep the 50-life list as presentation history rather than the source of truth.

## Decisions
Explain Echo, Vow, and other choices with their real benefits, costs, unlock timing, and duration. Do not use a blanket additive total for layered multipliers. Show current effect and effective result.

## Animation
Imprint streams, a life-register archive, restrained milestone seals, and later-life choice feedback. Avoid implying a benefit is active before its defined timing.

## Acceptance
Negative modifiers apply as designed with safe bounds, displayed totals match actual layering, and lifetime progression remains correct after more than 50 lives.

---

# 26 — Reincarnation and retained progression

## Design
Reincarnation should be a concrete, reviewable transfer. Before committing, show:
- Imprints earned now and why.
- What is kept, lost, remembered, and restored later.
- New-life choices and birth bonuses.
- Preserved story/world consequences.
- The next-life route the player has planned.

Use the actual retention logic for the ledger. Separate remembered skill/Dao targets from immediately restored current levels. The prior review noted catch-up mechanics such as Muscle Memory are not the same as preserving all levels outright.

## Earlier review details — revalidate
The remembered-Dao awakening schedule and realm thresholds must be explained. Echo was discussed as opening on the third life and Vow on the fifth. Do not rely on those counts without checking current requirements.

Retain permanent best-climb, wheel, discovery, and universe/world-awakening records outside truncated presentation history. Preserve historical story choices in a per-life archive rather than deleting the player's journal.

## Presentation
Use one clear confirmation with a before/after ledger. A wheel transition can archive the old life and introduce the new one, but it must be skippable and must never apply the transfer twice.

## Acceptance
Reload during the transition cannot duplicate imprints or erase a valid life. Every retained/lost item agrees with the ledger; already awakened worlds stay awakened; new-life current progress remains distinct from permanent history.

---

# 27 — Imprint Tree

## Review snapshot
The tree was described as 43 nodes, 158 ranks, six branches, six keystones, and six confluences. The retained full-cost figure was 5,953 imprints. Recalculate against current data before implementation.

## Proposed interaction
Show prerequisites and distinguish 'either route' from 'both/all routes'. A selected node should expose current rank, next-rank benefit, cost, required parents, activation timing, and total cost to reach it.

Add 'Plan this route', a highlighted prerequisite path, and a cheapest valid route calculation that respects real prerequisite logic. A plan is not an automatic purchase. Show total/max cost without encouraging a misleading single universal route.

## Correctness
Use effective layered bonus totals, not sums of unlike multipliers. Show whether a node affects current life, next birth, retention, or catch-up. Preserve already purchased nodes through migration.

## Animation
Prerequisite tracing, deliberate engraving, a short unlocked-edge illumination, and a restrained keystone milestone. No constant pulsing across the entire tree. Provide a keyboard/touch-accessible list equivalent and reduced-motion presentation.

## Acceptance
Planner costs match actual purchases; 'any' versus 'all' requirements are honored; node timing is explicit; tree navigation is usable at large text sizes and on narrow screens.

---

# 28 — Seclusion

## Prior review findings — revalidate
- With the Time ability, a countdown displayed 76 minutes versus an actual 68.
- Whole world-day boundaries shortened a seven-day term: a nominal 28-minute retreat could finish around 24 minutes and one second.
- The world calendar uses 360 days/year while term labels used 365.
- A completion reported 319 insight when full principal Daos accepted zero.
- Repeated retreats could overwrite reports; dismissing a completion could leave a new term running.
- After the avatar threshold, configuring shadow activity needed a usable location rather than disappearing from this page.

## Terms and balance
Retained nominal durations: 7 days = 28 minutes; 30 days = 2 hours; 90 days = 6 hours; 365 days = 24 hours 20 minutes; 3,650 days = 10 days 3 hours 20 minutes, before modifiers. These values expose the 365/360 naming mismatch rather than prescribe the corrected labels.

Reported base insight/hour: short ~64.3, 30-day 70, 90-day 55, year-length ~37, decade-length ~24.7. Longer terms may have other benefits, but explain and evaluate that trade-off. Qi-focused terms had increasing cultivation multipliers; do not balance on insight alone.

## Proposed flow
Purpose → duration → expected results → commitments → repetition → seal.
Show effective real duration, focus, progress, qi rate, accepted insight or other gains, lifespan implications, active side work, and early-departure consequences. Qi/soul terms must report their own progress rather than an unhelpful zero-insight result.

Early departure was described as retaining a share of served insight and affecting Dao Heart, with exceptions such as Stone Unity. Preview the actual rule and modifiers.

## Repetition and animation
Add stop after current term, repeat count/target, stop when no useful progress is possible, recheck conditions/lifespan, and aggregated reports. Distinguish dismiss report, stop repeating, and break seal.

Use a sealed cave entrance and focus-specific qi, symbols, ripples, soul figures, or wall marks. Use the same timer for countdown, progress, and completion.

## Acceptance
The term runs for the advertised elapsed duration, accepted gains match the report, no-progress repetition stops as configured, and report dismissal cannot silently continue another commitment.

---

# 29 — World Events in Combat

## User direction and navigation
World Events belongs in Combat. Use primary Combat sections Hunting, Dungeons, World Events, Preparation. Inside World Events use Overview, Secret Realms, World Bosses, Invasions, Festivals. Keep the map shortcut, but open this shared destination rather than a duplicate modal.

Overview priority: active encounter, rewards ready, eligible events open now, relevant upcoming openings, collapsed future challenges. Cards show identity, access, difficulty, commitment/cost, reward highlights, and one clear next action. Remember the selected event/tab; an active festival should not hide an ongoing Secret Realm run.

## Observed in review
Secret Realm entry leaves an existing hunting action running. A controlled in-memory check successfully created a realm run while the combat action remained. The run keeps separate HP and writes it back to player HP on exit. World Boss assaults resolve without replacing current activity; invasions replace it. Define a consistent encounter policy before combining their screens.

Recommendation: browsing leaves current work running; starting a dangerous encounter performs an explicit transition; one active dangerous encounter at a time; return to eligible queued work predictably; respect Seclusion's exit rules.

## Secret Realms
Preserve floor choices, secured/unsecured loot, safe points every third floor, inheritance trials, real healing supplies, and reusable daily seals. Seal entry can support outgrown content.

Before entry show enemies, guardian, current loadout, supplies, rewards, restrictions, and time. During the run keep HP/floor/supplies/risk visible around the current encounter. Label Secured, At risk, and protected Inheritance loot. Explain that current expiry logic safely returns the remaining bag.

Distinguish entry window from run duration: scheduled entry shares the opening's remaining time, while a seal starts a fresh duration. After exit show deepest floor, outcome, secured/lost loot, healing used, and discoveries.

## World Bosses
Review counted 12 bosses, highest at realm index 17, versus 42 cultivation realms. Add later-band bosses with distinct decision patterns rather than only more HP.

A reproduced lifecycle issue: after 13 hours a dead unclaimed boss remained; claiming an empty zero-contribution result then allowed a new spawn. Decouple stored rewards from active boss spawning.

Current thresholds: Bronze 1%, Silver 6%, Gold 15%. Show threshold markers, personal contribution, damage remaining to next tier, remaining attempts, and the actual reward pools. 'Gold and silver treasures' means random reward-table selections, not guaranteed specific rare treasures.

The current boss is a local simulation with NPC/background damage of 3% maximum HP per real hour, not a shared online raid. Real cooperative bosses are future server-authoritative functionality.

## Invasions and festivals
Show the entire invasion gauntlet, health carryover, supplies, settlement, deadline, rewards, and recovery. A leader-only power comparison understates preceding damage. Keep a compact alert elsewhere in Combat.

Festival screens should distinguish the combat realm, peaceful activities, food/blessings, and keepsakes. Do not require fighting before peaceful festival participation.

## Animation and universe
Use entry mist/seals, encounter transitions, safe-point pouch feedback, guardian reveals, short skippable assault replays from actual recorded events, contribution fills, and wave markers. Instant simulations are different from live battles; final totals alone cannot support accurate hit playback.

When individual Dao discovery exists, event milestones may reveal specific Daos and awaken their worlds. Repeat farming must not unlock the entire universe indiscriminately.

---

# 30 — Character page

## Layout
Keep five tabs, refined as Overview, Attributes, Bonuses, Records, Almanac. Add a larger identity panel: portrait, name/title, race, realm/stage, path, manual, physique, vitality, qi, lifespan, and useful shortcuts. Move routine identity editing behind Edit character.

## Observed lifespan-burn issue
A controlled state with +100% lifespan and 40 years remaining allowed an advertised 25-year burn. Preview promised 15 remaining; actual remaining lifespan became −10. Burn code subtracts base years before applying lifespan percentage, while blocker/preview subtract advertised years directly.

Decide whether the cost is effective years or base years, then use one calculation for real cost, eligibility, confirmation, and remaining lifespan. Distinguish healthy lifespan, exhausted lifespan with cultivation penalty, remaining time before death, and ageless status.

## Current condition
Group injuries, buffs, toxicity, lifespan warnings, current resources, and weapon/path mismatch. Explain practical effects and duration. This panel answers why the character's strength or cultivation changed.

## Attributes and bonuses
Group Offense, Defense, Recovery. Add vitality regeneration/lifesteal, which exist in calculated stats but are missing from this list. Rename physical defense to avoid confusing it with the Physique system. Show current/max resources and explain lower attack intervals.

Label Combat Power's offence 'Estimated basic-attack DPS'; its broad estimate does not represent actual full damage against every enemy. Explain matchup assumptions.

Keep expandable modifier breakdowns. Link final attributes to actual calculation order: base/stage, flat additions, percentages, separate multipliers, final value. Search/filter by stat/source, distinguish temporary/permanent effects, and color modifiers by meaning rather than numeric sign alone.

## Medicine, titles, and build
Unify toxicity and specific-pill resistance. Where both apply, 80% toxicity efficacy ×70% resistance efficacy =56% benefit. Purge preview should show exact stones, cultivation, purity, toxicity, and resistances cleared.

Provide browsable earned titles with bonuses, rarity, unlocking deed, equipped state, and preset effects. Summarize equipment, techniques, manual, beasts, treasures, and presets, linking to detailed managers.

## Records and biography
'Time cultivating' currently means general simulated elapsed time. Persistent stats and current-life counters should be labeled with their scope. Add meaningful milestones only where actual history is tracked. Biography currently saves on blur; save drafts after a short pause and show save state.

## Animation
Quiet portrait aura, short realm/title highlights, changed-stat highlights for presets, compact recovery feedback, and one-time milestone stamps. Keep live rows stable and numbers readable.

---

# 31 — Specialized Daos

## Scope
'Specialized' refers to the Dao Comprehension category, not a separate profession screen. It contains 24 Daos.

| Group | Existing entries |
|---|---|
| Martial arts | Sword, Saber, Spear, Bow, Staff, Fist, Palm, Shield |
| Crafting arts | Alchemy, Forging, Formations, Talismans, Puppetry, Cooking |
| Body and spirit | Medicine, Poison, Gu, Soul, Blood, Body Refinement |
| Beast cultivation | Beast Taming |
| Scholarly arts | Music, Painting, Calligraphy |

These are proposed filters/tags, not a saved-ID migration. Cross-tag Calligraphy as crafting if useful.

## Activation and progression
Separate always-on comprehension modifiers, Seed abilities, and Unity evolutions. Show locked, unlocked/not equipped, active, or requirement unmet. Seed abilities normally require a slot; fused parents and the later Throne can activate effects through their rules. Unity is not an automatic always-on exception.

## Martial alignment
Existing direct paths feed Sword/Saber/Spear/Staff/Fist. Whip feeds Water and Fan feeds Lightning. Give the already playable Whip/Fan disciplines appropriate identity within the fixed 3,000 catalog. Bow/Palm/Shield can support other paths even without dedicated paths; explain that clearly rather than calling them unusable.

Fist's special attack and Unity speed benefits currently require an empty weapon slot, while Quan starts with Iron Knuckles and supports fist weapons. Either support fist weapons or explicitly define an empty-hand discipline and display the unmet condition.

## Practice sources
Bow, Palm, Shield, Music, and Painting list contemplation alone. Proposed practical sources: precision training/ranged techniques; unarmed/internal-force techniques; defensive actions/trials; instruments/ally support; landscape study/painted encounters. These need not all become full profession pages.

## Passive insight balance
Crafting splits a total budget: Puppetry gets one recipient, Alchemy/Fire two, Talismans/Calligraphy/Lightning three. At equal base time, each Talisman recipient receives one-third of that budget. Consider a consistent primary-Dao amount with smaller secondary insight, balanced for speed, challenge, and costs.

## Cards, rewards, and animation
Show current passive, activation status, practical source, and next milestone; expand for catalysts and full evolution. Review overly generic bonuses for thematic connection without silently revoking earned value. Label abilities Universal, Path-specific, or Requires ally.

Current category reward needs all 24 at Unity and activates with immortal mastery. Consider intermediate discipline milestones by redistributing, not blindly stacking more rewards.

Use ink slashes, spear lines, wards, furnaces, array nodes, brush strokes, music ripples, painted-beast emergence, Gu seals, and body pulses on meaningful transitions. First attainment may awaken the corresponding world; later progress enriches it without repeating first discovery.

---

# 32 — Cultivation Codex

## Existing foundation
Review counted 1,572 base items and 441 monsters. Codex also records techniques and spirit beasts across lives. Story is deliberately excluded from collection completion; keep that distinction.

## Observed issues
Item search counts all matches but renders only the first 60 without pagination. A fully discovered catalog has 85 base items with 'pill' in the name, so results can become inaccessible. Add pagination/load more or a clear scoped limit.

Bestiary 'Hunt it' opens generic Combat rather than its exact region/monster. The engine already exposes item-use information, but cards emphasize sources. World-event source links currently point to World and must be updated when events move to Combat.

## Proposed improvements
Search across categories; filters for discovered/undiscovered, realm, source, and type; remembered tab/search/folds; recent discoveries; a focused detail view. Preserve unknown identity and drop concealment consistently.

Show where an item comes from, what uses it, current ownership, quantities obtained, relevant grade handling, and links to actual targets. Keep collection counts based on the same definitions as displayed records. Audit special/unavailable entries rather than creating impossible completion targets.

## Animation
Brief first-discovery stamps, quiet panel transitions, stable list position, and optional completion milestones. Never make every opened card replay its discovery celebration.

## Acceptance
Every counted search match can be reached, all source links land correctly, filters do not alter historical completion, and mutually exclusive stories do not block collection completion.

---

# 33 — Story, choices, and journal

## Existing foundation
The review counted 148 beats and 15 choice scenes, six origins, four acts plus prologue/epilogues, and endings that affect later lives. Preserve the Court/nine-ring mystery and origin-specific threads.

## Observed issues and priorities
- Rebirth creates a fresh current story record. Archive previous-life scenes and choices separately.
- Replay fills name/sect/partner from current state, which can rewrite historical context. Snapshot relevant identities when a scene occurs.
- Plain-text Codex story entries omit the chosen result. Show 'You chose...' and resulting prose.
- Older-save migration can mark mutually exclusive branches as seen. An in-memory character beyond Dao Ancestor recorded both endings and opposite Xue Wuhen outcomes.
- Distinguish genuinely read, inferred for migration, skipped/outgrown, and unexperienced scenes. Never present a default migration assumption as a choice the player made.

Lan's pill choice can succeed with an empty bank. Existing effect handling gives up up to five pills. If partial giving is intended, describe actual quantity; otherwise show/enforce a required amount.

## Narrative development
The main story culminates at Dao Ancestor while gameplay continues to 42 realms. Existing text calls the summit the absolute end. Preserve its significance by framing it as the summit of the sealed world and revealing what lies beyond. Explore consequences of opening heaven versus taking the throne rather than replaying the same conflict with a stronger villain.

Use existing origins: Burned Village, Debt, Lost Master, Prophecy, Dying Sibling, Stolen Root. Keep recurring characters and branch outcomes consistent. Add meaningful choices when they change relationships, clues, or consequences rather than merely adding more buttons.

## Journal and presentation
Organize by life, act, origin thread, known characters, unresolved clues, and selected choices. Show current queued scene and Resume. Hide unread branches. Preserve existing Later/Decide later and replay behavior without reapplying effects.

Full-screen painted scenes can use speaker portraits, quiet fades, optional text reveal/read-all, and accessible keyboard controls. Keep text readable and important art visible across screen ratios; the current band can grow to 58% viewport height, so avoid assuming it always covers only the bottom third.

## Acceptance
A replay is historical and read-only, old-save migration chooses a coherent branch, archived lives remain readable, and a scene's choice spends/grants effects once.

---

# 34 — Achievements

## Existing foundation
The review counted 182 achievements and 4,908 total listed imprint rewards. Unlocks grant Dao Imprints automatically once and persist through rebirth. Preserve automatic rewards rather than adding claim chores.

## Proposed navigation
Use Nearly complete, Recently earned, Locked, Earned, and category filters. Allow a few pinned goals, useful activity links, and an equip-title shortcut when a title is earned.

Label the scope of each condition: this life, across lives, historical best, or simultaneous current state. Keep category counts consistent with the actual requirement.

## Rewards and balance
Prefer meaningful accomplishments, decisions, mastery, and progression milestones over many slightly larger kill counters. Story achievements should not force contradictory choices in one life or punish inaccessible branches.

For 3,000 worlds, use milestone achievements rather than one achievement per world. Keep imprint economics aligned with the tree and reincarnation, without assuming achievement rewards alone should purchase the entire tree.

## Animation
Use a brief seal-stamp reveal and group multiple unlocks from catch-up. Show title/imprint rewards accurately. Avoid a queue of blocking dialogs.

## Acceptance
Unlocks pay once across reload/rebirth, progress scope is clear, bulk offline unlocks remain readable, and title links lead to the right character controls.

---

# 35 — Almanac

## Two different clocks
Separate World Calendar (accelerated cultivation day/night/season) from Daily Fortune & Tasks (real-world reset). The current world day is four real minutes and its year is 360 days/24 real hours. Daily tasks reset at local midnight.

## Existing foundation
The Almanac shows calendar, manual/time effects, seasons, fortune components, and three daily tasks. The fortune-stick draw is a presentation of an already determined fortune, not a reroll. Preserve that behavior and its reduced-motion support.

## Observed progression issues
Insight banked at a full Dao does not increment the counter used by Seek the Dao. A controlled check banked 8.33% of the next level while the task counter stayed zero. Decide whether the task measures accepted insight or immediate comprehension and align the label/counter.

Daily stones scale as 30 × 4^realm, but from realm index 4 onward the item stays one Heart-Calming Pill. Revisit later-band item relevance. Large numbers alone do not prove overpayment: compared with reviewed ordinary drops, one task was roughly 3.7 typical kills at realm 4, 6 at realm 17, and 20.6 at realm 41.

Task targets are set at reset while rewards are calculated at claim using current realm. Make that behavior intentional and clearly explained, or snapshot reward context. 'Diligent Hands' says gathering/alchemy while its counter covers broader skill actions; use truthful wording.

## Proposed planning tools
Show time to day/night and season changes, useful effects for the selected manual/profession, festival links, claim all for completed tasks, and direct activity shortcuts. Keep thresholds and capped gains meaningful.

Fortune text such as 'Avoid breakthroughs today' is too broad. Show the actual effect and link to a real breakthrough preview. Preserve the separate innate luck, today's fortune, modifier, and effective-luck values.

## Animation and acceptance
Use quiet calendar transitions and optional fortune-stick movement. The displayed clock/reset matches the engine, rewards are relevant, task progress counts the intended gains, and fortune cannot be rerolled by repeatedly opening its panel.

---

# 36 — Character creation

## Proposed flow
Replace the long form with four steps:
1. Identity: name, portrait/gender, race.
2. Heaven's Gift: root, physique, fortune, remaining tests.
3. Your Path: compatible manual and martial path.
4. Review: complete summary, permanent choices, Begin.

Allow backward navigation without losing choices. Preserve the painted prologue, optional guidance, and an accelerated route for rebirth.

## Observed details to fix
The stored birth roll preserves fate/seed/tests across refresh, but name, gender, race, manual, and path are temporary component state. Save the whole draft for this character/life.

'Test again' rerolls root, physique, and fortune together, while much surrounding wording refers only to the root. Make the full replacement explicit. Include race in the creation tour: it currently skips that consequential choice.

Martial path is locked for the life; race is selected again at rebirth. Explain each choice's real timing instead of implying only one choice has lasting consequences. Manual is changeable through its actual rules; gender/name have their existing edit routes.

## Decision support
Lead path cards with playstyle and weapon identity, then detailed stats. Mark compatible manuals as recommended with a reason; sorting is already based on compatibility. Show race strengths and costs together. The review screen should make the selected root, luck, physique, race, path, and manual easy to inspect.

An optional training demonstration can help a permanent path choice. It should consume no resources, issue no progression rewards, and not reroll fate.

## Animation
A deliberate root reveal, restrained reroll effect, portrait/manual highlights, and short transitions between steps. Keep controls responsive. A good root should not require repeated long reveals.

## Acceptance
Refresh restores the draft and remaining tests; going back preserves choices; rerolls clearly replace all affected fields; permanent decisions are visible before Begin.

---

# 37 — Guide

## Existing foundation
The in-game Guide reuses wiki content and generated game data. Keep that shared source and offline availability.

## Observed navigation issue
The requested 'open' section sets the selected guide category only during initialization. A later request on a mounted Guide may scroll without switching categories. Select the correct category first, then scroll and focus its heading.

## Proposed information architecture
Offer Getting Started, Help With This Page, and All Systems. Add search, a local table of contents for long pages, concise worked examples, and a return-to-origin link.

Use discovered/optional spoiler controls for later cultivation and story. Keep Guide (rules), Codex (discoveries), and Story Journal (events/choices) distinct.

Avoid duplicating formulas in prose if current game data can supply them. Audit hardcoded descriptions after moving World Events, changing root/physique rules, or extending later realms.

## Animation and acceptance
Use short panel transitions and preserve reading position. Keyboard focus must reach the requested heading. All help links lead to the advertised section, including repeated requests while the Guide remains open.

---

# 38 — Settings

## Proposed sections
Appearance; Audio; Accessibility & Motion; Gameplay & Guidance; Notifications; Saves; Account.
Put theme/accent/text/headers in Appearance; event sounds in Audio; effects and reduced motion in Accessibility; guidance/detail/walking controls in their relevant group.

Move the permanent Full Chronicle column into a dedicated expandable viewer. Keep the shared title-screen/in-game device controls to prevent divergent behavior. Show whether a setting is device-local or part of a character/account.

## Observed issues
Settings says cloud sync is about once a minute, while the current session interval is five minutes, with additional attempts on some actions. Use real scheduling information.

'Save now' sets a success message after calling a save method that records failure separately. Success feedback must use the actual local-write result. The general save warning is useful and should remain.

## Quality of life
Keep settings searchable or easy to scan, show current values, and offer non-destructive previews. Reset presentation preferences separately from resetting a cultivator. Keep destructive operations away from routine audio/theme controls.

## Animation and acceptance
Changes apply immediately with restrained feedback. Sound testing must obey mute/volume; effect preview must obey reduced motion/effects preferences. Labels, actual behavior, device scope, and save feedback agree.

---

# 39 — Save management and recovery

## Existing protections
The game has 15-second local autosaves, cloud synchronization, version-aware conflict handling, another-tab protection, preserved unreadable saves, exports, and three IndexedDB browser backups per cultivator. These backups are generally hourly, with an attempted copy when saving fails. Preserve and clarify these systems.

## Proposed save manager
Separate Device save, Cloud save, Earlier copies, and Exported file. Show last successful local write, last successful cloud upload, pending/offline/error state, and actionable recovery.

Make this manager available from the main menu and Settings through shared components. Do not equate local 'saved' with uploaded to cloud.

## Import and restore
Parse/validate an import before replacing anything. Preview name, realm/stage, life number, timestamp/version, readability, and which current slot will be replaced. Preserve a recovery copy and offer an export of the current state.

Restoring a browser backup should disclose lost progress and handle failure honestly. Imported/restored data must go through existing validation and migrations rather than bypassing them.

## Conflict resolution
Keep conditional cloud writes and explicit conflict handling. Export both copies before choosing. Compare useful progress and identities; play time alone can be misleading because offline catch-up changes it. Do not silently favor the local copy merely because its button is styled primary.

Cloud-copy deletion currently permits re-upload after future changes. Distinguish this from permanently deleting a character and from deleting an account.

## Acceptance
Failed local writes cannot show success; imports have a preview and recovery route; duplicate actions cannot overwrite the wrong slot; device/cloud conflicts retain a reviewable choice; unreadable/newer saves remain recoverable.

---

# 40 — Account and character-selection screens

## Existing scope
Sign-in, registration, email confirmation, password recovery, character roster, local/cloud claims, conflicts, and another-tab screens already exist. Accounts ordinarily support six cultivator slots, with eight for supporters at review time; check current limits before presenting them.

## Account improvements
Keep forms behind an Account action on the main menu. Add show-password, a clear Back to main menu, and persistent intended Continue destination. Distinguish an expired session from a missing character. Keep errors near the action and preserve the entered non-secret context where useful.

Password recovery links should route directly to recovery rather than being obscured by the title screen. Preserve existing validation, confirmation, and resend guidance.

## Roster improvements
Identify last-played, display character identity/realm/stage and save status, and place a clear New Cultivator action. Empty slots should not dominate the screen. Put deletion in a secondary management action with its existing explicit confirmation.

Distinguish cloud-backed, device-only, and offline-unavailable characters. Returning to the main menu is not the same action as signing out.

## Copy consistency
About currently says 'nothing to buy' while the interface includes a Supporter Pack. Update product wording to match the actual offering. Do not include backend configuration instructions in a normal player-facing unavailable-account message.

## Acceptance
An account failure does not imply lost progress, recovery routes work, selected character context survives auth, and roster actions affect the advertised character only.

---

# 41 — Main menu / opening game page

## User direction
Open the game on a main game page instead of default account screens.

## Current behavior
A title screen already exists, but an entered flag skips it on later visits. In cloud-enabled builds, signed-out routing opens authentication and signed-in users are taken to the roster. The proposed change is a proper default front door, not merely another picture in front of the same account gate.

## Menu
| Action | Destination |
|---|---|
| Continue | Last selected cultivator after normal save checks |
| Begin Your Journey | New-player primary action when no save exists |
| New Cultivator | Creation in an available slot |
| Cultivators & Saves | Roster, imports, backups, recovery |
| Account | Sign in, register, manage current account |
| Guide | Help before entering gameplay |
| Settings | Presentation/accessibility before play |
| Updates | Recent changes |

Show a Continue preview with name, portrait/emblem, realm/stage, last played, and save state. Resolve only what is necessary; do not pretend unauthenticated cloud metadata is available.

## Visual design
Use the existing painted xianxia backdrop, logo, short introduction, one clear menu panel, smaller character preview, and a restrained update notice. Keep legal/community/install links secondary. Avoid a wall of account fields.

Recommend a visible Play on this device route even when cloud is configured. If cloud characters require sign-in, Continue should request it while preserving the intended destination, never create an unrelated local character silently.

## Routing rules
- Default to the main menu; an optional skip-menu preference can exist if desired later.
- Add Return to Main Menu separately from Sign Out.
- Continue remembers identity, not permission to overwrite a conflicting save.
- Missing/deleted slots fall back to selection with an explanation.
- Recovery links retain their special handling.
- Reuse one game/session owner; menu transitions must not create duplicate ticking/catch-up instances.
- Show real loading/catch-up progress, without replaying offline gains.

## Animation and acceptance
Slow mist/light, short menu fades, immediate input, subdued audio that respects pre-game settings. New/returning/signed-out/offline/conflict/recovery paths all reach the correct destination without defaulting to account management unnecessarily.

---

# 42 — System-wide polish and remaining work

## Recommended next pass
Connect the existing systems: return flow, planning, explanations, navigation, mobile usability, and performance.

## Offline return
Existing summary already includes narrative, work stretches, and gains. Make the 24-hour simulation cap and actually counted duration visible. Explain what progressed, what stopped, what needs attention, and the next action. Real-clock events and capped simulation can differ; show that honestly.

## Goal and queue planning
Expand existing item goals and Next recommendation into player-selected progression goals. Show dependencies and direct links. Queue already supports mixed activities, reserves, waiting reasons, and estimates: build on it with named presets, combined material requirements, current job, blocked summaries, deliberate stop conditions, and the post-queue action.

Do not silently consume reserved materials through automatic ingredient production. Show any proposed chain and costs.

## Notification inbox
Add a persistent in-game history for important run endings, queue stops, returns, rewards, save failures, and invasions. Group repeats and link to the next action. Browser alerts remain limited to an open/backgrounded game unless a separate push system is actually built.

## Secondary flows to audit
Markets/merchants: quantities, prices, stock and comparison.
Auctions: bids, affordability, results, collection.
Restaurants: meal replacement, duration, effective benefit.
Refining/enchanting: costs, failure and before/after.
Beasts: food quantities, ceilings, comparisons.
Walking/hunting: controls, recovery, transitions, collection.

## Shared explanations
Use consistent patterns for locked requirements, stopped work, changed stats, resource consumption, and failure. Source them from real rules rather than independent hardcoded estimates.

## Mobile, accessibility, performance
Check touch targets, tap equivalents for hover info, keyboard focus, on-screen keyboard, large text, color-independent status, reduced motion, and restored scroll. Consider normal browser text menus for Guide/story/Codex; current global context-menu suppression exempts only text inputs.

Profile developed saves, large inventories, queues, combat effects, 3,000 worlds, offline catch-up, and weak devices. Measure before selecting pagination/virtualization. Prioritize responsive controls and readable updates.

## Validation
Follow complete journeys from menu through creation/progression, offline return, shortages, encounters, rebirth, device conflicts, import/recovery, and updates. No new major progression system is required to complete this pass.

---

# 43 — Cultivator Overview

## Recommendation
Add one useful in-game home page. It is separate from the opening main menu: the menu welcomes/selects; the Overview helps a loaded cultivator decide what to do.

## Proposed cards
- Identity and current realm/stage.
- Current activity with actual progress and a Resume/Manage link.
- Next breakthrough requirements and missing preparation.
- Queue status, current job, and why work is blocked.
- Important injuries and expiring effects.
- Ready crops, hatches, completed tasks, or rewards.
- Relevant active/upcoming World Events.
- A small set of pinned goals.

Use derived state from existing systems. Do not duplicate ownership or invent another progression counter. Show high-priority actionable states first and keep less useful details collapsed.

## Interaction
Every card should lead to the correct tab/card/action. Show actual costs and lock reasons where an action is offered. Preserve the return path and scroll. A card count should reflect actions the player can meaningfully take, not every hidden future unlock.

Keep the summary bounded. This is not a second copy of every management page or a permanent stack of warnings. Allow simple customization/pinning if it improves focus.

## Presentation
Use a calm character scene or compact identity panel, stable cards, quiet progress, and restrained ready-state highlights. Aggregate routine rewards. Respect large text, mobile, reduced motion, and visual effects settings.

## Acceptance
On return the player can identify current work, the next useful goal, and anything that stopped. Every displayed value agrees with its source page, and navigation reaches its advertised target.

---

# 44 — Journey roadmap (optional)

A Journey page is optional, useful if players repeatedly feel lost. Build on existing Next recommendation and goals rather than creating a separate reward economy.

Show completed milestones, a chosen next objective, known requirements, dependency links, and relevant unlocks. Examples include preparing a breakthrough, learning a technique, crafting equipment, defeating a guardian, upgrading an abode room, reaching Dao milestones, or awakening another world.

Use current and historical data with clearly labeled scope. Show undiscovered progression as hints or through spoiler settings. A roadmap should not reveal every story branch.

Prefer a view within existing planning/Overview tools if that satisfies the need. Add a standalone page only when the amount of progression planning justifies it. Avoid manual claim chores for completing a checklist.

---

# 45 — Dedicated Story Journal (optional)

A separate Story Journal becomes worthwhile when scenes and choices are archived across lives. First improve the existing Codex Story tab and underlying history.

A dedicated view would provide life/act/origin navigation, read scenes, chosen outcomes, known characters, unresolved clues, historical identities, and Resume queued story. Preserve spoiler controls and read-only replay. Do not turn mutually exclusive scenes into a mandatory collection percentage.

The underlying history, migration, and replay fixes in topic 33 are prerequisites. A new page alone cannot repair deleted or contradictory story records.

---

# 46 — Expeditions (future option)

This is a future mechanic, not a recommendation to add another major page immediately.

The discussed concept is sending disciples, beasts, or puppets on resource-gathering and exploration missions. It could connect existing characters, regions, and crafting needs.

Before building a dedicated page, establish how it differs from existing sect missions, assignments, caravans, and queues. Define participants, commitment, costs, destination, outcome, and collection using real system rules.

Complete existing correctness, main menu, Overview, and usability work first. No expedition balance table, server implementation, or new reward economy was finalized in the discussion.

---

# 47 — Which new pages are worth adding?

The game's major-page coverage is already strong. Add pages only when they provide a clear player purpose.

| Candidate | Recommendation |
|---|---|
| Main menu / game landing page | User-requested; make it the default front door |
| Cultivator Overview | Add now as the useful in-game home |
| Journey | Optional if players need a roadmap |
| Story Journal | Improve Codex Story/history first; separate later if justified |
| Expeditions | Future mechanic, not immediate core scope |

Prefer panels for the notification inbox, save manager, equipment/loadout comparison, and challenge encounters. Keep challenge encounters in Combat and avoid duplicating every system's manager in Overview.

Recommended order: correct the previously identified mechanics and save/history issues, finish the main menu, add Overview, improve cross-system links, then decide whether another progression system is worthwhile.

---

# Animation reference across the reviewed pages

## Shared contract
Gameplay decides the result once; presentation explains it. Use authoritative state changes or recorded combat events. Never tie resource consumption, RNG, rewards, deadlines, or queue progression to animation completion.

Suggested durations: 100–150 ms controls; 150–220 ms panels; 300–600 ms routine rewards; 1–2 s significant milestones. Aggregate repeated/offline events. These are guidelines, not forced delays.

Use opacity and transforms where practical. Preserve keyboard focus, text selection where appropriate, scroll, and stable list identity. Reduced motion replaces movement with a gentle state change; effects off removes ambient and combat decoration consistently. Pause expensive ambient effects when hidden.

## Page and event mapping
| Page/system | Ambient identity | Meaningful action feedback | Important constraint |
|---|---|---|---|
| Monsters | Quiet breathing/presence | Wind-up, impact, recovery, death | Tell matches actual attack |
| Combat | Contained arena atmosphere | Distinct path attacks, technique casts, shields/heals | Independent hit/effect IDs |
| Dungeons | Encounter environment | Wave changes, guardian entry, chest | Preserve final-hit effects |
| Professions | Quiet workstation | Gathering, hammer, furnace, brush, array, cooking, assembly | No long effect per batch |
| Cultivation | Dantian pulse | Qi route, acupoint resonance, lap, stage, breakthrough | Shared visual/input clock |
| Dao | Restrained glyph/ink | Bottleneck, catalysts, Seed/Intent/Domain/Unity | Show real unlock/equipped state |
| Storage Ring | Mostly still | Equip, consume, sell, stack change | No live resort under pointer |
| World map | Mist and regional atmosphere | Route, progress, arrival, teleport, ascent/descent | Preserve map position |
| Meridians | Body outline | Prerequisite thread, pressure, node/gate opening | Sealed does not look active |
| Gu | Aperture movement | Feeding, cocoon, refinement, dormancy | Match food/state outcome |
| Soul | Soul figure/perception | Training pulse, sense expansion, trial/rank | Milestone distinct from routine |
| Physique | Body-layer motif | Tempering, awakening, fusion | Preserve actual identity |
| Opportunities | Scene/card presence | Choice, consequence, reward | Costs visible before commit |
| Treasures | Treasure-specific aura | Discovery, attunement, temper/devour | Ordinary upgrade keeps motif |
| Cave Abode | Lanterns/quiet qi | Room construction, array/guardian, raid | Low persistent cost |
| Sects | Sect insignia | Joining, promotion, mission completion | No blocking per payment |
| My Sect | Hall/banner presence | Upgrades, guardian, raid, diplomacy | Totals remain readable |
| Martial Stage | Arena | Watch/Fast/Instant duel playback | Actual simulation event stream |
| Fellow Daoists | Minimal online chrome | Loading, refresh, gifts, challenge result | Success only after confirmation |
| Dao Companion | Shared scene | Gift, affinity, bond, outing | Routine interactions stay short |
| Master/Disciples | Teaching space | Qi threads, breakthrough, graduation | Accepted progress only |
| Clan | Family/settlement scene | Birth, family milestone, caravan, banner | Stored identities persist |
| Universe | Subtle cosmic motion | One world's awakening, selected-world focus | No 3,000 expensive loops |
| 3,000-Dao collection | Mostly still | Discovery, attainment, mastery stamp | Batch migration discoveries |
| Legacy | Soul/wheel motif | Imprint stream and life archive | Show real benefit timing |
| Reincarnation | Wheel transition | Archive → new life | Skippable, applies once |
| Imprint Tree | Still nodes | Prerequisite tracing, engraving, keystone | Keyboard/list alternative |
| Seclusion | Sealed cave | Focus-specific symbols, qi, soul, wall marks | Shared actual timer |
| World Events | Event identity | Opening seal, supplies/safe point, contribution, waves | No separate fake timeline |
| Character | Quiet portrait aura | Title, changed stat, recovery, realm | Stable live numbers |
| Specialized | Discipline-specific glyph | Slash, line, ward, furnace, brush, music, painted beast | Use on milestones/details |
| Codex | Collection stillness | First discovery, completion stamp | No repeated first-discovery reward |
| Story | Painted scene | Short fade, speaker emphasis, optional text reveal | Read all/skip and large text |
| Achievements | Mostly still | Seal stamp and grouped unlocks | Automatic rewards once |
| Almanac | Quiet calendar | Existing fortune-stick draw, season change | Drawing is not rerolling |
| Creation | Portrait/root composition | Root/fate reveal, step crossfade | Fast repetition and draft safety |
| Guide | Reading surface | Short panel/fold transitions | Preserve focus and reading position |
| Settings | Live preview | Immediate control feedback | Obey the setting being previewed |
| Saves | Clear status | Pending/saving/success/error | Text truth, not decorative success |
| Account | Stable form | Loading, validation, confirmation | No success before response |
| Main menu | Painted mist/light | Menu fade and real loading | Immediate input, no artificial delay |
| Overview | Calm identity/cards | Ready-state changes and current work | Bounded motion, no alert wall |

## Combat implementation guidance
Record who acted, target, action/technique, time, damage/healing, status changes, and terminal outcome when a replay requires them. Final totals can support a result reveal, not an invented accurate sequence. Keep anticipation/impact/recovery aligned with the actual action model. Accelerating presentation must preserve event ordering.

Floating numbers need unique stable identities and a layer independent of the current enemy component. Allow simultaneous events rather than replacing a single effect slot. Hold death/last-hit presentation after target cleanup; prevent it attaching to the next target.

Support skills require visible healing, shielding, and buff feedback. Readiness visuals must reflect cooldown, resources, automation, and restrictions. Boss tell/area effects must correspond to real mechanics.

## Performance and acceptance
Profile developed saves, full combat builds, frequent queue completions, weak devices, and a 3,000-world scene. Use pooled effects or visible-only rendering when measurement supports it. Avoid permanent high-cost particles behind every panel.

Verify effects off, reduced motion, muted audio, hidden tab, rapid navigation, repeated actions, multiple simultaneous hits, killing blows, bulk offline unlocks, and reload mid-presentation. No duplicated spending/rewards or lost keyboard focus.
