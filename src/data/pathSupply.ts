import type { GameState } from '../engine/state';
import { AMMO, AMMO_PER_CRAFT } from './ammo';
import { ITEMS } from './items';
import { SKILLS, SKILL_ACTIONS } from './skills';
import type { SkillActionDef, SkillId } from './types';
import { UNLOCK_BY_KEY } from './unlocks';
import { isUnlocked } from '../engine/systems/tutorial';

/**
 * A page's first step for a path that fights with what it makes (bow, puppet, painting,
 * calligraphy), written from that path's own first recipe (data/ammo.ts) and the actions that make
 * its inputs, so the advice cannot drift from the numbers.
 *
 * The Foundations audit (8 Dec 2026) found an archer born with Spirit Woodcutting open being told
 * "Two later professions eat it", and a locked forge that never said Mining was the reason. Null
 * when this page has nothing to do with the path's supply, so the page's ordinary advice stands.
 */
export function pathSupplyFirst(s: GameState, skill: SkillId): string | null {
  const def = AMMO[s.player.activePath];
  if (!def) return null;
  const tier = def.tiers[0];
  const name = (id: string) => ITEMS[id]?.name ?? id;
  const inputs = tier.inputs.map(([id, qty]) => ({ id, qty, from: makerOf(id) }));

  // The page that makes the path's supply: the recipe, and where each input comes from.
  if (skill === def.skill) {
    const list = inputs
      .map(({ id, qty, from }) => {
        if (!from) return `${qty} ${name(id)}`;
        const where =
          from.skill === skill
            ? `made here from ${from.inputs.map((i) => name(i.itemId)).join(' and ')}`
            : `${SKILLS[from.skill].name}${from.level > 1 ? ` level ${from.level}` : ''}`;
        return `${qty} ${name(id)} (${where})`;
      })
      .join(' and ');
    return `Make ${tier.name} at level ${tier.level} from ${list}. One craft makes ${AMMO_PER_CRAFT} ${def.many}, and your arts spend them as they spend qi.`;
  }

  // A gathering page that feeds it, directly or through something made from it there.
  const feeds = inputs.flatMap(({ id, from }) => {
    if (!from) return [];
    if (from.skill === skill) return [{ action: from, via: null as string | null }];
    // One step back: Talisman Paper is folded from Spirit Wood, and painting sheets from the paper.
    const raw = from.inputs.map((i) => makerOf(i.itemId)).find((a) => a?.skill === skill);
    return raw ? [{ action: raw, via: name(id) }] : [];
  });
  const f = feeds[0];
  if (!f) return null;
  const verb = GATHER_VERB[skill] ?? 'Gather';
  const level = f.action.level > 1 ? ` once ${SKILLS[skill].name} reaches level ${f.action.level}` : '';
  const via = f.via ? `, by way of ${f.via},` : '';
  // An archer is born with wood but not the forge: say what the forge is waiting for.
  const waiting = blocked(s, def.skill);
  return `${verb} ${f.action.name}${level}: your ${def.many} are made from it${via} at ${def.skillName}${waiting ? `, which opens with ${waiting}` : ''}.`;
}

/** How each gathering page's verb reads. */
const GATHER_VERB: Partial<Record<SkillId, string>> = { mining: 'Mine', woodcutting: 'Fell', herbGathering: 'Gather' };

/** If the page that makes the supply is not open yet, the page it waits on and how that opens. */
function blocked(s: GameState, skill: SkillId): string | null {
  const maker = UNLOCK_BY_KEY[`skill:${skill}`];
  if (!maker || isUnlocked(s, maker.key)) return null;
  const waits = (maker.needs ?? []).map((k) => UNLOCK_BY_KEY[k]).find((u) => u && !isUnlocked(s, u.key));
  if (!waits) return null;
  return `${waits.name} (${waits.requirement.charAt(0).toLowerCase()}${waits.requirement.slice(1)})`;
}

/** The lowest-level action that makes this item, if any profession makes it. */
function makerOf(itemId: string): SkillActionDef | null {
  let best: SkillActionDef | null = null;
  for (const a of Object.values(SKILL_ACTIONS)) {
    if (!a.outputs.some((o) => o.itemId === itemId)) continue;
    if (!best || a.level < best.level) best = a;
  }
  return best;
}
