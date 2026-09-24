# M15 — The Region Map and Gu Cultivation

Save version **17**. The last two ideas in [IDEAS.md](IDEAS.md), and the two largest.

## §1 The region map

`src/data/map.ts` layers `neighbours`, `terrain`, `danger`, `realmReq`, `travelDays`, `heldBy`,
`weather`, `natives` and `atmosphere` onto the eight regions that already existed.

- **Travel costs real in-game days and supplies**, and you cannot act while walking — it reuses the
  same `sealedIn()` guard that seclusion uses. The road is a commitment.
- Roads are **one hop only**, so the far regions are a journey rather than a dropdown.
- Each region has **natives**: herbs and ore found nowhere else. That is the reason to make a trip
  instead of staying somewhere safe.
- You can be **ambushed on the road**, and your spiritual sense — `awareness()` — is what lets you
  see it coming. Third system that stat ties together.

Two content tests keep it honest: **every road runs both ways**, and **every region is reachable
from `HOME_REGION`**, so no content is ever stranded.

`src/engine/systems/map.ts` · `src/ui/pages/MapPage.tsx`

## §2 Gu cultivation (蛊)

From *Reverend Insanity*: humans are the spirit of all living things, Gu are the essence of heaven
and earth. Deliberately the ugliest system in the game.

- **Eight Gu across ranks 1–5.** Each grants *exactly one* ability. You do not level a Gu.
- **Every one eats a specific item every single in-game day.** Unfed for `STARVE_DAYS` (3) it
  **dies**, and a starving Gu gives only `STARVING_POTENCY` (35%) of its ability first — so you get
  a warning you can still act on.
- **The aperture holds weight equal to rank**, so a rank 5 takes five times the room of a rank 1.
  Holding everything is never on the table. Capacity comes from realm *and* tempered spiritual
  sense.
- Unlocks at Beast Taming 5.

The daily bill and days-of-food are shown up front, so the cost is visible before it lands rather
than after.

`src/data/gu.ts` · `src/engine/systems/gu.ts` · `src/ui/pages/GuPage.tsx`
