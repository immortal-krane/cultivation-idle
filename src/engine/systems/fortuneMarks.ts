// The Hunter's List and Child of Heaven's Heaven's Favour (Imprint Tree, the rework of 2026-12-06,
// docs from Ascendant_Dao_Imprint_Perk_Rework.md): a drop marked on a beast already defeated, made sure
// after enough dry kills; and once a realm, one boss drop rolled a second time, or the next encounter
// chosen from three. Both are for this life only: carry.life ends with it.

import { HUNT_DRY } from '../../data/carry';
import { MONSTERS } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { lineCoreSpecies } from '../../data/lineCores';
import { OPPORTUNITIES, OPPORTUNITY_INBOX_MAX, type OpportunityDef } from '../../data/opportunities';
import type { LootEntry, MonsterDef } from '../../data/types';
import { wallClock } from '../clock';
import { chance, randInt } from '../rng';
import type { GameContext, GameState } from '../state';
import { carryOf } from './carryRecords';
import { addItem, itemCount } from './inventory';

export const HUNT_PERK = 'huntersList';
export const HEAVEN_PERK = 'childOfHeaven';
/** How many encounters Heaven's Favour lays out to choose from. */
export const HEAVEN_CHOICES = 3;

const owns = (state: GameState, perk: string) => (state.legacy.perks[perk] ?? 0) > 0;
const life = (state: GameState) => state.legacy.carry?.life;

/** Whether this beast has fallen to you in this life. */
export const defeated = (state: GameState, monsterId: string) => (state.stats[`kill_${monsterId}`] ?? 0) > 0;

/**
 * A drop either perk can name: one the beast's table can give but does not always give, and an
 * ordinary good. Spirit stones, keys, eggs and the line cores (rolled by a hash of their own) are not.
 */
export function markable(m: MonsterDef, entry: LootEntry): boolean {
  const item = ITEMS[entry.itemId];
  if (!item || entry.chance >= 1 || entry.chance <= 0) return false;
  if (item.category === 'currency' || item.category === 'egg') return false;
  return lineCoreSpecies(entry.itemId) === null && !/_key$|^key_/.test(entry.itemId) && m.loot.includes(entry);
}

// ── The Hunter's List ──────────────────────────────────────────────────────────────────────────

export function huntMark(state: GameState) {
  const h = life(state)?.hunt;
  return h && owns(state, HUNT_PERK) && MONSTERS[h.monsterId] && ITEMS[h.itemId] ? h : null;
}

/** Why this drop cannot be marked now, or null. */
export function huntBlocker(state: GameState, monsterId: string, itemId: string): string | null {
  if (!owns(state, HUNT_PERK)) return 'Engrave The Hunter’s List on the Imprint Tree.';
  const m = MONSTERS[monsterId];
  const entry = m?.loot.find((l) => l.itemId === itemId);
  if (!m || !entry || !markable(m, entry)) return 'Only an ordinary drop that does not always fall can be marked.';
  if (!defeated(state, monsterId)) return `Defeat the ${m.name} first.`;
  return null;
}

/** Mark a drop, or clear the mark (null). A new mark starts its count again. */
export function setHunt(g: GameContext, mark: { monsterId: string; itemId: string } | null): boolean {
  const s = g.state;
  if (!s.created) return false;
  if (mark === null) {
    if (!life(s)?.hunt) return false;
    delete carryOf(s).life.hunt;
  } else {
    if (huntBlocker(s, mark.monsterId, mark.itemId)) return false;
    const was = life(s)?.hunt;
    if (was && was.monsterId === mark.monsterId && was.itemId === mark.itemId) return false;
    carryOf(s).life.hunt = { monsterId: mark.monsterId, itemId: mark.itemId, dry: 0, pinned: true };
  }
  g.invalidate();
  return true;
}

/** Kills of the marked beast still to go before its drop is sure (0: the next one gives it). */
export function huntLeft(state: GameState): number | null {
  const h = huntMark(state);
  return h ? Math.max(0, HUNT_DRY - h.dry) : null;
}

// ── Heaven's Favour (Child of Heaven) ───────────────────────────────────────────────────────────

/** Whether this realm's Heaven's Favour is still to spend. */
export function favourReady(state: GameState): boolean {
  return owns(state, HEAVEN_PERK) && !(life(state)?.heaven?.realms ?? []).includes(state.player.realm);
}

/** The boss drop this realm's favour waits on, while still in that realm. */
export function favourMark(state: GameState) {
  const m = life(state)?.heaven?.mark;
  return m && owns(state, HEAVEN_PERK) && m.realm === state.player.realm && MONSTERS[m.monsterId] ? m : null;
}

function spendFavour(state: GameState) {
  const h = (carryOf(state).life.heaven ??= { realms: [] });
  if (!h.realms.includes(state.player.realm)) h.realms.push(state.player.realm);
  return h;
}

/** Why the favour cannot be set on this boss drop now, or null. */
export function favourBossBlocker(state: GameState, monsterId: string, itemId: string): string | null {
  if (!owns(state, HEAVEN_PERK)) return 'Engrave Child of Heaven on the Imprint Tree.';
  if (!favourReady(state)) return 'Heaven’s Favour is spent in this realm. It returns in the next.';
  const m = MONSTERS[monsterId];
  const entry = m?.loot.find((l) => l.itemId === itemId);
  if (!m?.boss) return 'Heaven’s Favour waits on a boss.';
  if (!entry || !markable(m, entry)) return 'Only an ordinary drop that does not always fall can be named.';
  if (!defeated(state, monsterId)) return `Defeat the ${m.name} first.`;
  return null;
}

/** Spend this realm's favour on a boss drop: the next time the boss falls, it is rolled a second time. */
export function setFavourBoss(g: GameContext, monsterId: string, itemId: string): boolean {
  const s = g.state;
  if (!s.created || favourBossBlocker(s, monsterId, itemId)) return false;
  spendFavour(s).mark = { monsterId, itemId, realm: s.player.realm };
  g.log(`☀️ Heaven’s Favour rests on the ${MONSTERS[monsterId].name}: the next time it falls, its ${ITEMS[itemId].name} is rolled twice.`, 'info');
  g.invalidate();
  return true;
}

/**
 * The ordinary encounters heaven could send now: written for your band of realms (as discoverOpportunity
 * favours them), for anyone, none waiting already. The same three all realm long.
 */
export function favourEncounters(state: GameState): OpportunityDef[] {
  const waiting = new Set(state.opportunities.inbox.map((o) => o.id));
  const realm = state.player.realm;
  const pool = OPPORTUNITIES.filter(
    (o) =>
      !o.followUpOnly && !o.carried && !o.rival && !o.companion && !o.echo && !o.wanderer &&
      o.minRealm <= realm && o.minRealm >= realm - 4 && (!o.path || o.path === state.player.activePath) && !waiting.has(o.id),
  );
  // The same three for the whole realm, so looking twice is no reroll: a walk through the pool from a
  // place the realm and the life decide.
  const start = (state.player.realm * 7 + state.legacy.lives * 13) % Math.max(1, pool.length);
  const step = pool.length > 1 ? 1 + ((state.legacy.lives + state.player.realm) % (pool.length - 1)) : 1;
  const out: OpportunityDef[] = [];
  for (let i = 0; out.length < Math.min(HEAVEN_CHOICES, pool.length) && i < pool.length * 2; i++) {
    const o = pool[(start + i * step) % pool.length];
    if (!out.includes(o)) out.push(o);
  }
  return out;
}

/** Why an encounter cannot be called with the favour now, or null. */
export function favourEncounterBlocker(state: GameState, opportunityId: string): string | null {
  if (!owns(state, HEAVEN_PERK)) return 'Engrave Child of Heaven on the Imprint Tree.';
  if (!favourReady(state)) return 'Heaven’s Favour is spent in this realm. It returns in the next.';
  if (state.opportunities.inbox.length >= OPPORTUNITY_INBOX_MAX) return 'Your Opportunities page is full. Answer one first.';
  if (!favourEncounters(state).some((o) => o.id === opportunityId)) return 'Heaven does not offer that one now.';
  return null;
}

/** Spend this realm's favour on an encounter of the three: it comes at once, to the Opportunities page. */
export function callFavourEncounter(g: GameContext, opportunityId: string): boolean {
  const s = g.state;
  if (!s.created || favourEncounterBlocker(s, opportunityId)) return false;
  const def = favourEncounters(s).find((o) => o.id === opportunityId)!;
  spendFavour(s);
  s.opportunities.inbox.push({ uid: s.opportunities.nextUid++, id: def.id, foundAt: wallClock(), realm: s.player.realm, rivalId: null, companionId: null });
  (s.opportunities.record[def.id] ??= { met: 0, chose: {} }).met++;
  g.log(`☀️ Heaven’s Favour: ${def.title}. It waits on the Opportunities page.`, 'loot');
  g.invalidate();
  return true;
}

// ── At a kill ───────────────────────────────────────────────────────────────────────────────────

/** Before a beast's loot is rolled: how many of the marked drop are held, so the kill can tell whether it fell. */
export function beforeSpoils(state: GameState, m: MonsterDef): number | null {
  const h = huntMark(state);
  return h && h.monsterId === m.id ? itemCount(state, h.itemId) : null;
}

/**
 * After a beast's loot is rolled: the Hunter's List counts the kill, or gives the drop on the sixth;
 * Heaven's Favour rolls its named drop a second time. `held` is beforeSpoils' answer.
 */
/** The rarest ordinary drop of this beast you do not hold, that either perk could watch. */
export function rarestUnheld(state: GameState, m: MonsterDef): LootEntry | null {
  const open = m.loot.filter((l) => markable(m, l) && itemCount(state, l.itemId) === 0);
  return open.length ? open.reduce((a, b) => (b.chance < a.chance ? b : a)) : null;
}

export function afterSpoils(g: GameContext, m: MonsterDef, held: number | null): void {
  const s = g.state;
  // The Hunter's List watches by itself: unpinned, the rarest drop you lack of the beast you hunt now.
  if (owns(s, HUNT_PERK)) {
    const was = life(s)?.hunt;
    if (!was || (!was.pinned && itemCount(s, was.itemId) > 0)) {
      const entry = rarestUnheld(s, m);
      if (entry) carryOf(s).life.hunt = { monsterId: m.id, itemId: entry.itemId, dry: 0 };
    }
  }
  // Heaven's Favour falls by itself on the realm's first boss: its rarest drop you lack, rolled again.
  if (m.boss && favourReady(s) && !favourMark(s)) {
    const entry = rarestUnheld(s, m);
    if (entry) spendFavour(s).mark = { monsterId: m.id, itemId: entry.itemId, realm: s.player.realm };
  }
  const h = huntMark(s);
  if (h && h.monsterId === m.id && held !== null) {
    const fell = itemCount(s, h.itemId) > held;
    if (fell) h.dry = 0;
    else if (h.dry >= HUNT_DRY) {
      const entry = m.loot.find((l) => l.itemId === h.itemId)!;
      addItem(s, h.itemId, entry.min);
      h.dry = 0;
      g.log(`🎯 The Hunter’s List: the ${m.name} gives up its ${ITEMS[h.itemId].name}, as you knew it would.`, 'loot');
    } else h.dry++;
  }
  const f = favourMark(s);
  if (f && f.monsterId === m.id) {
    const entry = m.loot.find((l) => l.itemId === f.itemId);
    delete carryOf(s).life.heaven!.mark;
    if (entry && chance(s.rng, Math.min(1, entry.chance * (1 + g.mods().lootChancePct / 100)))) {
      const qty = randInt(s.rng, entry.min, entry.max);
      addItem(s, entry.itemId, qty);
      g.log(`☀️ Heaven’s Favour: the ${m.name} gives ${qty > 1 ? `${qty}× ` : ''}${ITEMS[entry.itemId].name} a second time.`, 'loot');
    } else g.log(`☀️ Heaven’s Favour rolled the ${m.name}’s ${ITEMS[f.itemId].name} again, and heaven was not generous this time.`, 'info');
  }
}
