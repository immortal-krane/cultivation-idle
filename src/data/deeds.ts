// What the people you know do with their own lives (El's ask, approved 2026-10-29): every few weeks
// each of them does something, by their path and their realm, kept on their page and told to you
// when it is somebody close. The places, beasts and finds are filled in from the world's own data
// (systems/cast.ts, liveADeed). Written past tense and without pronouns, so it reads for anybody.

export type DeedKind = 'hunt' | 'treasure' | 'travel' | 'bout' | 'pupil' | 'gate' | 'insight';

export interface DeedDef {
  kind: DeedKind;
  /** {region}, {monster}, {item} and {sect} are filled in. */
  text: string;
  /** A feat: it makes them a little stronger (systems/companions.ts, FEAT_STRENGTH). */
  feat: boolean;
  /** How often it comes up, against the others. */
  weight: number;
}

export const DEEDS: DeedDef[] = [
  { kind: 'hunt', text: 'Hunted down {monster} in {region}, alone.', feat: true, weight: 4 },
  { kind: 'hunt', text: 'Drove {monster} out of a village in {region} and would not take the reward.', feat: true, weight: 2 },
  { kind: 'treasure', text: 'Came back from {region} with {item}, and will not say how.', feat: true, weight: 3 },
  { kind: 'treasure', text: 'Traded for {item} at a night market and was sure it was a fair price.', feat: false, weight: 2 },
  { kind: 'travel', text: 'Wandered {region} for a season, to see what was there.', feat: false, weight: 3 },
  { kind: 'travel', text: 'Sat out a storm in a shrine in {region} and came out of it calmer.', feat: false, weight: 2 },
  { kind: 'bout', text: 'Beat a disciple of the {sect} in a public bout, in front of a crowd.', feat: true, weight: 3 },
  { kind: 'bout', text: 'Lost a bout to an elder of the {sect}, and asked for another.', feat: false, weight: 2 },
  { kind: 'pupil', text: 'Took on a pupil of their own, somebody nobody else wanted.', feat: false, weight: 1 },
  { kind: 'gate', text: 'Forced open one of the body’s great gates, after a month of trying.', feat: true, weight: 2 },
  { kind: 'insight', text: 'Spent a month at a waterfall in {region} and came away seeing further.', feat: true, weight: 2 },
];

/** In-game days between one deed and the next, for one person (a month, give or take). */
export const DEED_EVERY_DAYS = 25;
/** How many deeds a person's page keeps, newest last. */
export const DEEDS_KEPT = 8;
/** How many feats count toward their strength. */
export const FEATS_COUNTED = 10;
