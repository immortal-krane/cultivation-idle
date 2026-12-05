import { REALMS } from '../data/realms';
import type { GameState } from '../engine/state';

/**
 * One cultivator, read the same way by both editions (docs/CROSSPLAY-DESIGN.md).
 *
 * The website and the Steam client (unity/) must agree on who a cultivator is when it crosses over:
 * realm, equipped arts, look, companions and what it is doing. This is that reading, in one place, so
 * the account screen, the hand-off check and the C# port (unity/.../Crossplay/Handoff.cs) all read the
 * same fields. Shared test vectors (shared/vectors/handoff.json) hold both to it.
 *
 * The game has no mount today. The beasts walking beside you (`beasts.companions`) are what the walk
 * shows, so they stand in for "equipped companion" until a mount exists.
 */
export interface Handoff {
  /** Stable across lives: the moment the cultivator was first made (kept by rebirthState). */
  identity: number;
  name: string;
  realm: number;
  stage: number;
  realmName: string;
  /** Lives lived before this one: changes on reincarnation. */
  lives: number;
  /** The arts in the loadout, in slot order (null for an empty slot). */
  arts: (string | null)[];
  appearance: { gender: string | null; race: string | null; physique: string | null };
  /** The beasts at your side, by species, in companion-slot order. */
  companions: (string | null)[];
  /** What the cultivator is doing: the action's type and what it works on, if anything. */
  activity: { type: string; detail: string | null } | null;
  /** The default activity when nothing is scheduled. */
  idleActivity: string | null;
  regionId: string;
  /** Wall-clock ms of the last simulated moment. */
  lastUpdate: number;
  playSec: number;
  spiritStones: number;
}

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {});
const str = (v: unknown): string | null => (typeof v === 'string' ? v : null);
const num = (v: unknown, d = 0): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);

/** What an action works on: its recipe, monster, dungeon or skill action, whichever it names. */
function actionDetail(a: Raw): string | null {
  for (const k of ['actionId', 'monsterId', 'dungeonId', 'recipeId', 'skill', 'daoId', 'regionId']) {
    const v = str(a[k]);
    if (v) return v;
  }
  return null;
}

/** Read a save (as stored, or a live GameState) the way both editions must. Never throws on a partial save. */
export function handoffOf(save: GameState | Raw): Handoff {
  const s = save as Raw;
  const p = obj(s.player);
  const beasts = obj(s.beasts);
  const owned = Array.isArray(beasts.owned) ? (beasts.owned as Raw[]) : [];
  const species = new Map(owned.map((b) => [num(b.uid, -1), str(b.species)]));
  const companions = (Array.isArray(beasts.companions) ? (beasts.companions as unknown[]) : []).map((uid) =>
    typeof uid === 'number' ? (species.get(uid) ?? null) : null,
  );
  const action = s.action && typeof s.action === 'object' ? (s.action as Raw) : null;
  const realm = num(p.realm);
  return {
    identity: num(s.createdAt),
    name: str(p.name) ?? '',
    realm,
    stage: num(p.stage),
    realmName: REALMS[realm]?.name ?? `Realm ${realm}`,
    lives: num(obj(s.legacy).lives),
    arts: (Array.isArray(p.loadout) ? (p.loadout as unknown[]) : []).map((a) => str(a)),
    appearance: { gender: str(p.gender), race: str(p.race), physique: str(p.physique) },
    companions,
    activity: action ? { type: str(action.type) ?? 'unknown', detail: actionDetail(action) } : null,
    idleActivity: str(s.idleActivity),
    regionId: str(obj(s.map).regionId) ?? 'azureFoothills',
    lastUpdate: num(s.lastUpdate),
    playSec: num(s.playSec),
    spiritStones: num(s.spiritStones),
  };
}

/** The fields the two editions must agree on after a hand-off (acceptance case 1). */
export function handoffKey(h: Handoff): string {
  return JSON.stringify([h.identity, h.realm, h.stage, h.lives, h.arts, h.appearance, h.companions, h.activity, h.regionId]);
}
