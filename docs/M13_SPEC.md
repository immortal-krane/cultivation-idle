# M13 — Tier 2

Save version **15**. Five features from [IDEAS.md](IDEAS.md), each contained enough to build
without disturbing what was already there.

## §1 Pill toxicity and resistance

Repeated use of the same pill raises a per-pill resistance that rides the existing efficacy
multiplier in `consumePill`. Resistance decays per in-game day. A marrow purge clears all of it at a
real cost.

The point: "always take the best pill" becomes a rotation you have to manage.

`src/data/resistance.ts` · `src/engine/systems/resistance.ts`

## §2 The Ranking Stele

The player and the six rivals, sorted by progress, on a list anyone can read.

Challenges **come to you** on a 10-day window, and refusing one costs karma. That is what turns the
rival system from a menu you visit into something that happens to you.

`src/data/stele.ts` · `src/engine/systems/stele.ts` · `src/ui/pages/StelePage.tsx`

## §3 Life-and-death duels

Three stakes: friendly, spirit stones, or a setback inflicted on the loser. The karma cost scales
with how much you demand — and **you can be the one who is broken**.

## §4 Heart demon trials

Run at every realm advance, inside `cultivation.ts`. The trial is summoned **by your own history**:
karma, a master you abandoned, a vow you broke, challenges you refused, rivals you ruined,
deviations you suffered. It is answered with Dao Heart, Dao level and `heartDemonResist`.

It never blocks the breakthrough. It marks you.

`src/data/heartDemon.ts` · `src/engine/systems/heartDemon.ts`

## §5 Spirit vein territory

Six veins, held at the start by the six old sects. Assaulting one weighs your sect's might —
formation strength, guarding disciples, and you — **minus whatever is already tied down garrisoning
what you hold**. Held veins pay daily, and the old sects try to reclaim them every 18 days.

`src/data/veins.ts` · `src/engine/systems/veins.ts`
