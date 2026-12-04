/**
 * The Arena (stage 66: the page between Core Formation and Dao Ancestor). On the Martial Stage, not a
 * page of its own: the stage 62 walk is to give it a floor you can stand on later (systems/arena.ts
 * says where). Two trials with a purpose of their own, each tried once a day:
 *
 * - **The Gauntlet**: five fighters one after another, your vitality carried from bout to bout. Not a
 *   spar: you fall, or they do. A longer win is a better one, and your best run is kept.
 * - **The Ward**: an arena junior stands in the ring beside you, and every foe goes for whoever is
 *   weaker. Keep her standing through three bouts. Hitting harder will not do it alone.
 *
 * The purse is modest: a sure few minutes' worth, never an hour's.
 */
export const ARENA_REALM = 3;
export const GAUNTLET_ROUNDS = 5;
export const WARD_ROUNDS = 3;
/** Each round's fighter, against your own progress in realms: a little under you, then above. */
export const GAUNTLET_STEP = [-0.6, -0.45, -0.3, -0.15, 0];
export const WARD_STEP = [-0.6, -0.4, -0.2];
/** The junior's vitality, as a share of yours; and the share of the foe's blows that go for her. */
export const WARD_HP_SHARE = 0.45;
export const WARD_TARGETED = 0.45;
/**
 * Before the Ward you choose how to stand: pressing the attack, as above, or guarding her, when you
 * step into most of the blows meant for her and strike at three quarters.
 */
export const WARD_GUARD_TARGETED = 0.15;
export const WARD_GUARD_FORM = 0.75;
/** Between bouts you catch your breath: this share of your vitality back. */
export const GAUNTLET_BREATH = 0.1;
/** Spirit stones for each round won, before the realm's price (MERCHANT_REALM_PRICE a realm). */
export const ARENA_PURSE_PER_ROUND = 300;
export const ARENA_REALM_PRICE = 1.35;
