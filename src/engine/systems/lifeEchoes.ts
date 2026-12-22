/**
 * Echoes of past lives (roadmap stage 46, release 2).
 *
 * When a life ends it leaves things in the world: each weapon that earned a name, the families of
 * the disciples it was closest to, and the art it was best at. A later life meets them as
 * opportunities (data/lifeEchoes.ts), each once:
 * - the old weapon, in a tomb, made over for one realm below your own, its name and deeds kept;
 * - a disciple's descendant, who waits at your door among the candidates, or the family's thanks;
 * - the art, still taught in your name, and a share of its old mastery in your hands.
 */
import { an } from '../numText';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS, ITEM_LIST } from '../../data/items';
import { ART_MIN_USES, ART_REMEMBERED, ECHOES_KEPT, LINE_MIN_CLOSENESS, LINES_PER_LIFE } from '../../data/lifeEchoes';
import { WEAPON_LABELS } from '../../data/weapons';
import type { GameContext, GameState, LifeEcho, OpportunityInstance, PastLife, WeaponDeeds } from '../state';
import { addItem } from './inventory';
import { welcomeDescendant } from './lineage';

const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];

/** "your third life", or "your 14th life" past the words. */
export function lifeOrdinal(life: number): string {
  return `your ${ORDINALS[life - 1] ?? `${life}th`} life`;
}

/** What a life leaves in the world as it ends: its named weapons, its closest disciples' lines, its best art. */
export function echoesOfLife(old: GameState, ending: Pick<PastLife, 'life' | 'name'>): Omit<LifeEcho, 'uid'>[] {
  const base = { life: ending.life, lifeName: ending.name, met: false };
  const out: Omit<LifeEcho, 'uid'>[] = [];
  for (const [itemId, deeds] of Object.entries(old.weaponDeeds)) {
    if (deeds.name && ITEMS[itemId]?.equip) out.push({ ...base, kind: 'heirloom', weapon: { itemId, deeds: { ...deeds } } });
  }
  const close = [...old.lineage.disciples]
    .filter((d) => d.closeness >= LINE_MIN_CLOSENESS)
    .sort((a, b) => b.closeness - a.closeness)
    .slice(0, LINES_PER_LIFE);
  for (const d of close) out.push({ ...base, kind: 'line', disciple: { name: d.name, grade: d.grade, gender: d.gender } });
  const best = Object.entries(old.techniqueMastery)
    .filter(([id, uses]) => TECHNIQUES[id] && uses >= ART_MIN_USES)
    .sort((a, b) => b[1] - a[1])[0];
  if (best) out.push({ ...base, kind: 'art', art: { techniqueId: best[0], uses: best[1] } });
  return out;
}

/** Add a life's echoes to those waiting, keeping the newest ECHOES_KEPT and dropping the met first. */
export function keepEchoes(legacy: GameState['legacy'], fresh: Omit<LifeEcho, 'uid'>[]): Pick<GameState['legacy'], 'echoes' | 'echoUid'> {
  let uid = legacy.echoUid;
  const all = [...legacy.echoes.filter((e) => !e.met), ...fresh.map((e) => ({ ...e, uid: uid++ }))];
  return { echoes: all.slice(-ECHOES_KEPT), echoUid: uid };
}

/** The oldest echo of this kind still waiting to be met, if any. */
export function echoWaiting(state: GameState, kind: LifeEcho['kind']): LifeEcho | null {
  return state.legacy.echoes.find((e) => e.kind === kind && !e.met && echoMeetable(e)) ?? null;
}

/** Whether an echo can still be met: what it names is still in the game. */
function echoMeetable(e: LifeEcho): boolean {
  if (e.kind === 'heirloom') return !!e.weapon && !!ITEMS[e.weapon.itemId];
  if (e.kind === 'art') return !!e.art && !!TECHNIQUES[e.art.techniqueId];
  return !!e.disciple;
}

/** The words an echo's encounter fills in. */
export function echoFill(e: LifeEcho): Record<string, string> {
  const fill: Record<string, string> = { pastName: e.lifeName, pastLife: lifeOrdinal(e.life) };
  if (e.weapon) {
    const item = ITEMS[e.weapon.itemId];
    const type = item?.equip?.weaponType;
    fill.weapon = e.weapon.deeds.name ?? item?.name ?? 'a weapon';
    fill.weaponKind = type ? WEAPON_LABELS[type].replace(/^an? /, '').replace(/,.*$/, '').replace(/ or .*$/, '') : 'weapon';
  }
  if (e.disciple) {
    fill.disciple = e.disciple.name;
    fill.line = e.disciple.name.split(' ')[0];
  }
  if (e.art) fill.art = TECHNIQUES[e.art.techniqueId]?.name ?? 'an art';
  return fill;
}

/**
 * The weapon an heirloom comes back as: of its own kind, made over for one realm below yours (never
 * above what it was if it was already that good), the best of that kind there.
 */
export function heirloomItem(state: GameState, itemId: string): string {
  const old = ITEMS[itemId];
  const type = old?.equip?.weaponType;
  const cap = Math.max(old?.equip?.realmReq ?? 0, state.player.realm - 1);
  if (!type) return itemId;
  let best = itemId;
  let bestReq = old.equip!.realmReq;
  for (const item of ITEM_LIST) {
    const e = item.equip;
    if (!e || e.slot !== 'weapon' || e.weaponType !== type || item.baseId) continue;
    if (e.realmReq <= cap && e.realmReq > bestReq) {
      best = item.id;
      bestReq = e.realmReq;
    }
  }
  return best;
}

/** However its encounter was answered, an echo is met once: leaving the blade where it lies is meeting it too. */
export function settleEcho(state: GameState, uid: number | null | undefined): void {
  const e = state.legacy.echoes.find((x) => x.uid === uid);
  if (e) e.met = true;
}

/**
 * Let a past life's weapon rest (Legion, 2026-12-03: weapons with many kills kept coming back as
 * trash). It is gone from the world for good: never offered again, and an encounter already waiting
 * with it goes too. Nothing is given for it; the encounter's own "leave it" is where resting pays.
 */
export function letEchoRest(state: GameState, uid: number): boolean {
  const e = state.legacy.echoes.find((x) => x.uid === uid);
  if (!e || e.met || e.kind !== 'heirloom') return false;
  state.legacy.echoes = state.legacy.echoes.filter((x) => x.uid !== uid);
  state.opportunities.inbox = state.opportunities.inbox.filter((o) => o.echo !== uid);
  return true;
}

/** A past life's weapon as it would come back now: the piece, its numbers and the deeds it keeps. */
export function heirloomOffer(state: GameState, e: LifeEcho): { itemId: string; deeds: WeaponDeeds } | null {
  if (e.kind !== 'heirloom' || !e.weapon || !ITEMS[e.weapon.itemId]) return null;
  return { itemId: heirloomItem(state, e.weapon.itemId), deeds: e.weapon.deeds };
}

/** Meet an echo: what it gives, as lines for the result. */
export function meetEcho(g: GameContext, kind: LifeEcho['kind'], inst: OpportunityInstance): string[] {
  const s = g.state;
  const e = s.legacy.echoes.find((x) => x.uid === inst.echo);
  if (!e || e.met || e.kind !== kind) return [];
  e.met = true;
  if (kind === 'heirloom' && e.weapon) {
    const itemId = heirloomItem(s, e.weapon.itemId);
    addItem(s, itemId, 1);
    // Its deeds come with it, and so its name; a weapon of that kind already in use this life keeps the greater.
    const mine = s.weaponDeeds[itemId];
    const old = e.weapon.deeds;
    s.weaponDeeds[itemId] = mine && mine.kills + mine.bosses + mine.storms > old.kills + old.bosses + old.storms ? mine : { ...old, namedAge: Math.floor(s.player.ageYears) };
    g.invalidate();
    return [`${ITEMS[itemId].icon} ${old.name ?? ITEMS[itemId].name}, ${an(ITEMS[itemId].name)}`];
  }
  if (kind === 'line' && e.disciple) {
    const c = welcomeDescendant(g, e.disciple.name, e.disciple.grade);
    return c ? [`🏮 ${c.name} waits at your door to be your disciple`] : ['🏮 They will come to your door once you can take disciples; for now the family sends their thanks'];
  }
  if (kind === 'art' && e.art) {
    const id = e.art.techniqueId;
    const kept = Math.round(e.art.uses * ART_REMEMBERED);
    if ((s.techniqueMastery[id] ?? 0) >= kept) return [`📜 ${TECHNIQUES[id].name}: you already know it better than that`];
    s.techniqueMastery[id] = kept;
    g.invalidate();
    return [`📜 ${TECHNIQUES[id].name}: your hands remember ${kept.toLocaleString('en-US')} casts of it`];
  }
  return [];
}
