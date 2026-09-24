# M11 — Closed-Door Seclusion, Spiritual Sense, Master & Disciple

Save version **14**. The first three ideas from [IDEAS.md](IDEAS.md), chosen because each one makes
waiting or existing systems *matter* rather than adding a new system beside them.

## §1 Closed-Door Seclusion (闭关)

Commit to 7, 30, 365 or 3650 in-game days behind a sealed door.

- Cultivation runs at ×1.6 to ×3.4 depending on the term, and turbulence drains while you sit.
- **You genuinely cannot act.** A private `sealedIn()` guard blocks meditate, contemplate, skill
  actions, combat, forging and tempering. This is the whole point: the cost is the opportunity,
  not a resource.
- It refuses a term longer than 60% of your remaining lifespan.
- Breaking out early keeps 25% of the insight and costs 8 Dao Heart.
- What you missed is recorded by `noteMissed()` from the auction and sect raids, and shown in an
  emerge summary when the door opens.

`src/data/seclusion.ts` · `src/engine/systems/seclusion.ts` · `src/ui/pages/SeclusionPage.tsx`

## §2 Spiritual Sense (神识)

A stat the genre leans on constantly, built from realm + soul strength + points you temper.

It grants soul defence, opportunity discovery, ambush awareness, and — the important one —
**treasure slots beyond what your realm gives**. `MAX_TREASURE_SLOTS` was raised to
`treasureSlots(5) + 2` so those extra slots are not silently wasted.

Tempering costs rise 14% each time and cap at `(realm + 1) * 12`, so it is a sink you can always
pour into but never finish. It lives on the Character page.

`src/data/sense.ts` · `src/engine/systems/sense.ts`

## §3 Master and Disciple (师徒)

- **Three masters**, takeable while your realm is at or below their `maxRealm`. A master gives a
  technique or manual (as an ordinary item id, so `readManual` handles it), guidance every 14 days
  for insight and calm, and **one favour, ever**.
- Leaving a master costs karma and bars you from returning.
- **Personal disciples** at Nascent Soul, maximum 3, distinct from the sect staff you employ.
  Teaching spends your own comprehension; a disciple's breakthrough repays more than a lesson cost.
- The lineage grants `insightPct` and `cultivationPct`.

`src/data/lineage.ts` · `src/engine/systems/lineage.ts` · `src/ui/pages/LineagePage.tsx`
