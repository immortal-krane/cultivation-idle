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
