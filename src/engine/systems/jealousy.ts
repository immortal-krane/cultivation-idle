import { HUNTED_FROM_REALM, huntedLife } from '../../data/legacy';
import { REALMS } from '../../data/realms';
import { addStat, earnStones, type GameContext, type GameState } from '../state';
import { gainInsight } from './dao';
import { effectiveLuck } from './luck';
import { playerDuelStats, simulateDuel, type DuelResult, type DuelStats } from './rivals';
import { inSeclusion } from './seclusion';

// Heaven's Jealousy (roadmap stage 52, Release 3; docs/STAGE-52-HEAVENS-PLAN.md). From Earth Immortal,
// every breakthrough taken with heaven's disfavour on you, and every storm struck back at, raises it a
// pip, to five. From the second pip heaven sends hunters: immortals in the Heavenly Sovereign's
// service, more often at each pip. Beat a party and heaven resents you more; lose and you are only
// wounded for a while (the owner's choice), nothing taken. Long quiet years lower it, faster behind a
// sealed door, where the hunters cannot find you; never below one once heaven has noticed you.

/** The realm from which heaven grows jealous: Earth Immortal. */
export const JEALOUSY_REALM = 9;
export const MAX_JEALOUSY = 5;
/** From this pip hunters come. */
export const HUNT_PIP = 2;
/** World seconds between parties, by pip (index = pip). */
export const HUNT_EVERY_SEC: Record<number, number> = { 2: 8 * 3600, 3: 6 * 3600, 4: 4 * 3600, 5: 3 * 3600 };
/** How long a party waits for you before it strikes on its own. */
export const HUNT_WAIT_SEC = 2 * 3600;
/** Quiet world time that lowers jealousy a pip (three years of the world; twice as fast in seclusion). */
export const QUIET_SEC = 3 * 86_400;
/** A party's strength against yours at the second pip, and what each pip after adds. */
export const HUNTER_MATCH = 0.85;
export const HUNTER_STEP = 0.07;
/** What losing costs: cultivation, for a while. */
export const HUNT_WOUND_PCT = -30;
export const HUNT_WOUND_SEC = 2 * 3600;
/** Spirit stones a beaten party leaves, at your realm (a sect war win's measure, doubled). */
export const huntStones = (realm: number) => Math.round(30 * Math.pow(4, realm));

function heaven(s: GameState) {
  s.heaven ??= { tides: [], seen: [], read: [], overcome: [], jealousy: 0, huntDueSec: -1, hunt: null, quietSec: 0, fetters: {} };
  s.heaven.jealousy ??= 0;
  s.heaven.huntDueSec ??= -1;
  s.heaven.hunt ??= null;
  s.heaven.quietSec ??= 0;
  s.heaven.fetters ??= {};
  return s.heaven;
}

export function jealousy(state: GameState): number {
  return state.heaven?.jealousy ?? 0;
}

/** Heaven grows more jealous of you, by a pip, for `why`. */
export function raiseJealousy(g: GameContext, why: string): void {
  const h = heaven(g.state);
  h.quietSec = g.state.time.worldSec;
  if (h.jealousy >= MAX_JEALOUSY) return;
  h.jealousy++;
  const hunters = h.jealousy === HUNT_PIP ? ' Heaven will send hunters now.' : h.jealousy > HUNT_PIP ? ' Its hunters will come more often.' : '';
  g.log(`👁️ Heaven's jealousy grows (${h.jealousy} of ${MAX_JEALOUSY}): ${why}.${hunters}`, 'warning');
}

/** A breakthrough won, from Earth Immortal on: with disfavour on you, or by striking back, it is defiance. */
export function defiantBreakthrough(g: GameContext, targetRealm: number, steps: number, defied: boolean): void {
  if (targetRealm < JEALOUSY_REALM || (steps <= 0 && !defied)) return;
  raiseJealousy(g, defied ? 'you struck back at its storm and stood' : 'you rose though it had turned against you');
}

/**
 * The party heaven sends, measured against you as its storms are (systems/tribulation.ts, stormMeasure):
 * a cultivator model stepped by realm and stage swung from hopeless to harmless between neighbouring
 * realms. Heaven sends a match, a little weaker at the second pip and a little stronger by the fifth, so
 * the odds stay about the same at every realm, and luck and form decide the day.
 */
export function hunterStats(g: GameContext, pip: number): DuelStats {
  const me = playerDuelStats(g);
  const k = HUNTER_MATCH + HUNTER_STEP * Math.max(0, pip - HUNT_PIP);
  return { ...me, maxHp: me.maxHp * k, attack: me.attack * k, defense: { physical: me.defense.physical * k, qi: me.defense.qi * k, soul: me.defense.soul * k }, arts: 1 };
}

/** Odds against the party waiting, from the same bout fought many times (a private RNG). */
export function huntOdds(g: GameContext, runs = 120): number {
  const hunt = g.state.heaven?.hunt;
  if (!hunt) return 0;
  const me = playerDuelStats(g);
  const them = hunterStats(g, hunt.pip);
  const luck = effectiveLuck(g.state, g.mods());
  const rng = { seed: 0x4e47 };
  let wins = 0;
  for (let i = 0; i < runs; i++) if (simulateDuel(rng, me, them, luck).won) wins++;
  return wins / runs;
}

/** Meet heaven's hunters: the bout, and what it came to. Null if none wait. */
export function faceHunters(g: GameContext): { result: DuelResult; text: string } | null {
  const s = g.state;
  const h = heaven(s);
  if (!h.hunt) return null;
  const pip = h.hunt.pip;
  const result = simulateDuel(s.rng, playerDuelStats(g), hunterStats(g, pip), effectiveLuck(s, g.mods()), true);
  h.hunt = null;
  let text: string;
  if (result.won) {
    const stones = huntStones(s.player.realm);
    earnStones(s, stones, "Heaven's hunters");
    gainInsight(g, 'heaven', 200 * (1 + s.player.realm) * pip);
    addStat(s, 'heavenHuntersBeaten');
    text = `Heaven's hunters fall back before you, leaving ${stones.toLocaleString()} spirit stones and something of heaven's Dao behind.`;
    g.log(`⚔️ ${text}`, 'success');
    raiseJealousy(g, 'its hunters were beaten');
  } else {
    s.buffs = s.buffs.filter((b) => b.id !== 'heavensWound');
    s.buffs.push({ id: 'heavensWound', name: "Heaven's Wound", kind: 'injury', modifiers: [{ key: 'cultivationPct', value: HUNT_WOUND_PCT }], remainingSec: HUNT_WOUND_SEC });
    addStat(s, 'heavenHuntersLost');
    text = `Heaven's hunters leave you wounded (${HUNT_WOUND_PCT}% cultivation for ${HUNT_WOUND_SEC / 3600} hours), and nothing taken. They will come again.`;
    g.log(`⚔️ ${text}`, 'warning');
  }
  g.invalidate();
  return { result, text };
}

/** The tick: jealousy cooling in quiet years, and the hunters' coming and going. */
export function tickJealousy(g: GameContext, dt: number): void {
  const s = g.state;
  // The Vow of the Hunted Life: heaven watches from Foundation, never below the pip its hunters come at.
  const hunted = huntedLife(s) && s.player.realm >= HUNTED_FROM_REALM;
  if (hunted && heaven(s).jealousy < HUNT_PIP) heaven(s).jealousy = HUNT_PIP;
  if (!s.heaven || !s.heaven.jealousy) return;
  const h = heaven(s);
  const now = s.time.worldSec;
  const hidden = inSeclusion(s);
  // Behind a sealed door the quiet counts twice.
  if (hidden) h.quietSec -= dt;
  if (h.jealousy > 1 && now - h.quietSec >= QUIET_SEC) {
    h.jealousy--;
    h.quietSec = now;
    g.log(`👁️ Quiet years pass, and heaven's jealousy cools (${h.jealousy} of ${MAX_JEALOUSY}).`, 'info');
  }
  if (h.jealousy < HUNT_PIP || hidden || (s.player.realm < JEALOUSY_REALM && !hunted)) {
    h.huntDueSec = -1;
    return;
  }
  if (h.hunt) {
    if (now >= h.hunt.arrivedSec + HUNT_WAIT_SEC) {
      g.log("⚔️ Heaven's hunters will wait no longer, and fall on you.", 'warning');
      faceHunters(g);
    }
    return;
  }
  if (h.huntDueSec < 0) h.huntDueSec = now + (HUNT_EVERY_SEC[h.jealousy] ?? HUNT_EVERY_SEC[MAX_JEALOUSY]);
  if (now >= h.huntDueSec) {
    h.hunt = { arrivedSec: now, pip: h.jealousy };
    h.huntDueSec = -1;
    g.log(`⚔️ Heaven's hunters have found you: immortals of the Heavenly Sovereign, come for one who would not stay in their place. Meet them within ${HUNT_WAIT_SEC / 3600} hours, or they will strike when they choose.`, 'warning');
  }
}

/** World seconds until the waiting party strikes, or null. */
export function huntLeftSec(state: GameState): number | null {
  const hunt = state.heaven?.hunt;
  return hunt ? Math.max(0, hunt.arrivedSec + HUNT_WAIT_SEC - state.time.worldSec) : null;
}

/** Whether the realm's name for the record: used by the page. */
export function jealousyRealmName(): string {
  return REALMS[JEALOUSY_REALM].name;
}
