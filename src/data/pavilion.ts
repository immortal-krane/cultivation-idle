import { TECHNIQUE_LIST } from './combat';
import { oldGradeForRealm } from './grades';
import { MANUAL_LIST } from './manuals';

/**
 * The Scripture Pavilion: nine floors, and the higher you are allowed to climb the rarer what is
 * shelved there.
 *
 * It sells nothing but scriptures — cultivation methods and the techniques a path does not teach
 * you itself. Pills, flags and swords stay in the treasury where they belong. A pavilion is a
 * library, and the point of a library with nine floors is that the ninth is not a shop you can
 * simply afford your way into: you have to have earned the right to be on it.
 *
 * It TEACHES rather than selling scrolls. Forty-five entries would otherwise mean forty-five new
 * item definitions that exist only to be consumed the instant they are bought, and a scroll you
 * cannot drop, trade or store is an item pretending to be a transaction.
 */

export const PAVILION_FLOORS = 9;

/**
 * The highest realm whose scriptures a sect lends: Spirit Severing, where the old Heaven grade ended.
 * The shelves follow realm rather than grade since the grades became bands (2026-11-11), so the same
 * scriptures stay on the same floors; above this, arts are found, not lent.
 */
const LENT_UP_TO_REALM = 5;

/** The lowest floor a scripture is shelved on, by the old grade of its realm. */
const GRADE_FLOOR: Record<string, number> = {
  mortal: 1,
  spiritual: 3,
  earth: 5,
  heaven: 7,
};

/** Roughly what a grade is worth in contribution, before the floor multiplies it. */
const GRADE_COST: Record<string, number> = {
  mortal: 300,
  spiritual: 1_200,
  earth: 6_000,
  heaven: 30_000,
};

export interface ScriptureEntry {
  /** Stable id for the entry, not for the thing it teaches. */
  key: string;
  kind: 'technique' | 'manual';
  /** The technique or manual id this entry teaches. */
  id: string;
  name: string;
  grade: string;
  floor: number;
  cost: number;
  description: string;
}

/**
 * Rebuilding the pavilion's shelves from the game's own content, rather than a hand-kept list that
 * silently rots every time a technique is added.
 *
 * Within a grade, entries are spread across the floors that grade occupies, so reaching a new floor
 * reveals something rather than nothing. Order is deterministic — the same scripture is always on
 * the same floor, for every player, on every load.
 */
export function pavilionStock(): ScriptureEntry[] {
  const out: ScriptureEntry[] = [];

  const shelve = (kind: 'technique' | 'manual', items: { id: string; name: string; grade: string; description: string }[]) => {
    const byGrade = new Map<string, typeof items>();
    for (const it of items) {
      const list = byGrade.get(it.grade) ?? [];
      list.push(it);
      byGrade.set(it.grade, list);
    }
    for (const [grade, list] of byGrade) {
      const base = GRADE_FLOOR[grade] ?? 1;
      // How many floors this grade is allowed to occupy before the next grade begins.
      const nextBase = Math.min(
        PAVILION_FLOORS + 1,
        ...Object.values(GRADE_FLOOR).filter((f) => f > base),
      );
      const span = Math.max(1, nextBase - base);
      list.forEach((it, i) => {
        const floor = base + (i % span);
        out.push({
          key: `${kind}:${it.id}`,
          kind,
          id: it.id,
          name: it.name,
          grade,
          floor,
          cost: Math.round((GRADE_COST[grade] ?? 300) * (1 + (floor - 1) * 0.35)),
          description: it.description,
        });
      });
    }
  };

  // A path teaches its own ladder, so the pavilion does not sell it back to you. What it stocks is
  // the rest: the techniques somebody had to be taught.
  shelve(
    'technique',
    // A sect lends what belongs to Spirit Severing and below; what is above that is found, not lent.
    // The Six Paths arts are the wheel's, not a sect's to lend (data/sixPaths.ts).
    TECHNIQUE_LIST.filter((t) => !t.innate && !t.sixPath && (t.realm ?? 0) <= LENT_UP_TO_REALM).map((t) => ({
      id: t.id,
      name: t.name,
      grade: t.shelf ?? oldGradeForRealm(t.realm ?? 0),
      description: t.description,
    })),
  );

  shelve(
    'manual',
    MANUAL_LIST.filter((m) => m.realm <= LENT_UP_TO_REALM).map((m) => ({ id: m.id, name: m.name, grade: oldGradeForRealm(m.realm), description: m.description })),
  );

  return out.sort((a, b) => a.floor - b.floor || a.cost - b.cost || a.name.localeCompare(b.name));
}

/** Each floor costs this many times the one before it. */
export const PAVILION_FLOOR_GROWTH = 2.1;

/**
 * Contribution to open the next floor: 500, 1,050, 2,205, 4,631, 9,724, 20,421, 42,883, 90,054.
 *
 * It climbs steeply on purpose. The pavilion is the one place a sect membership buys something
 * that lasts, so the top of it should be a thing a cultivator works toward across realms rather
 * than clears in an afternoon of missions.
 *
 * But not past what it lends. At 2.6 times a floor the last three cost 615,000 together, some 950
 * missions at the pay of Spirit Severing, where the shelves end: whoever could pay for the top
 * floor was realms past every art on it. At 2.1 the top floor is about 140 of those missions, what
 * a late sect rank asks (docs/FAIRNESS_REPORT.md, section 8), and the whole pavilion 171,000 where
 * it was 652,000 (the owner, 2026-11-29, docs/PHASE3-PLAN-2026-11-29.md). Floors already opened
 * stay open; nothing is paid back.
 */
export function pavilionUpgradeCost(currentFloor: number): number {
  return Math.round(500 * Math.pow(PAVILION_FLOOR_GROWTH, currentFloor - 1));
}

/** The sect rank you must hold before the pavilion will unseal a floor. */
export function pavilionRankRequired(floor: number): number {
  return Math.min(4, Math.floor((floor - 1) / 2));
}
