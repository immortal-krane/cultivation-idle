import type { SettlementTier, VenueKind } from './settlements';

/**
 * The painted town view (the roadmap's "towns as paintings"): a town opens as a painting of its kind,
 * a village, a town or a city (art/towns/<tier>.png, the owner's), with each venue named on its
 * building and stepped into from there. The 3D walk stays as it is. Until a kind's painting exists
 * its towns keep their row of venue tabs (ui/pages/PlaceSheet.tsx).
 *
 * Where each venue's building stands on the painting, as a share of its width and height: the
 * prompts (scripts/art-prompts.test.ts, TOWN_PROMPTS) asked for them there; these are measured on
 * the buildings the owner's paintings actually drew (2026-11-18). A plaque near the edge is kept
 * inside the painting by the page (PlaceSheet), so these stay on the building itself.
 */
export const TOWN_VIEW_SPOTS: Record<SettlementTier, Partial<Record<VenueKind, { x: number; y: number }>>> = {
  village: { market: { x: 0.17, y: 0.48 }, restaurant: { x: 0.84, y: 0.47 }, teahouse: { x: 0.53, y: 0.73 } },
  town: { market: { x: 0.17, y: 0.37 }, auction: { x: 0.83, y: 0.28 }, restaurant: { x: 0.21, y: 0.7 }, teahouse: { x: 0.81, y: 0.65 } },
  city: { market: { x: 0.22, y: 0.39 }, auction: { x: 0.51, y: 0.18 }, restaurant: { x: 0.2, y: 0.65 }, teahouse: { x: 0.82, y: 0.63 } },
};

/** What each kind of town looks like, for its painting's prompt. */
export const TOWN_LOOKS: Record<SettlementTier, string> = {
  village:
    'A small mountain village seen from a little above: a dozen tiled and thatched houses along one lane, terraced spirit-herb fields, a waterwheel. The MARKET is an open-sided stall shed on the LEFT, a RESTAURANT with a lantern-hung porch on the RIGHT, and a TEAHOUSE pavilion by the stream at the BOTTOM CENTRE.',
  town:
    'A walled market town seen from a little above: grey-tiled roofs, a central street, a pagoda. The MARKET is a busy covered market hall on the LEFT, the AUCTION HOUSE a tall two-storey hall with banners at the UPPER RIGHT, a RESTAURANT with steaming kitchens at the LOWER LEFT, and a TEAHOUSE with a garden at the LOWER RIGHT.',
  city:
    'A great walled cultivation city seen from above at an angle: palaces, bridges over canals, floating lanterns. The MARKET is a wide square of stalls on the LEFT, the AUCTION HOUSE a grand gilded hall at the TOP CENTRE, a RESTAURANT of many storeys at the LOWER LEFT, and a TEAHOUSE on a lake pavilion at the LOWER RIGHT.',
};
