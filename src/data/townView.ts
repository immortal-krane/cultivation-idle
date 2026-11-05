import type { SettlementTier, VenueKind } from './settlements';

/**
 * The painted town view (the roadmap's "towns as paintings"): a town opens as a painting of its kind,
 * a village, a town or a city (art/towns/<tier>.png, the owner's), with each venue named on its
 * building and stepped into from there. The 3D walk stays as it is. Until a kind's painting exists
 * its towns keep their row of venue tabs (ui/pages/PlaceSheet.tsx).
 *
 * Where each venue's building stands on the painting, as a share of its width and height: the
 * prompts (scripts/art-prompts.test.ts, TOWN_PROMPTS) ask for them there, and once a painting is in
 * these are moved onto the buildings it actually drew.
 */
export const TOWN_VIEW_SPOTS: Record<SettlementTier, Partial<Record<VenueKind, { x: number; y: number }>>> = {
  village: { market: { x: 0.3, y: 0.58 }, restaurant: { x: 0.68, y: 0.62 }, teahouse: { x: 0.5, y: 0.78 } },
  town: { market: { x: 0.26, y: 0.55 }, auction: { x: 0.72, y: 0.42 }, restaurant: { x: 0.32, y: 0.78 }, teahouse: { x: 0.7, y: 0.76 } },
  city: { market: { x: 0.24, y: 0.56 }, auction: { x: 0.5, y: 0.36 }, restaurant: { x: 0.3, y: 0.8 }, teahouse: { x: 0.74, y: 0.74 } },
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
