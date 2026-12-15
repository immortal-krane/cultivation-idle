// Dao contemplation as the Steam client shows it: the website's Dao page (ui/pages/DaoPage.tsx) said in
// text, for what Steam can do today: choose a Dao, contemplate it, break it through. Every rule, rate and
// chance is the engine's. Its abilities, ideas, riddle, laws and your own Dao are the website's alone for now.
import { DAO_BARRIER_LEVELS, DAO_CATEGORIES, DAO_LEVEL_NAMES, daoOpen, DAOS, daosIn, MAX_DAO_LEVEL, type DaoCategory, type DaoId } from '../data/daos';
import { ITEMS } from '../data/items';
import { MANUALS } from '../data/manuals';
import { REALMS, realmTitle } from '../data/realms';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import {
  contemplateBlocker,
  contemplationGainPerSec,
  daoBreakthroughPreview,
  daoCatalysts,
  daoForElement,
  daoPower,
  daoRealmBlocker,
  highestDaoLevel,
  isDaoAtBottleneck,
  isDaoReady,
  timeToBottleneck,
} from '../engine/systems/dao';
import { isUnlocked } from '../engine/systems/tutorial';
import { describeModifier, duration } from '../ui/format';
import { chancePct } from '../ui/oddsText';

const signed = (x: number): string => `${x < 0 ? '−' : '+'}${Math.round(Math.abs(x) * 1000) / 10}%`;
const short = (id: DaoId): string => DAOS[id].name.replace(/^Dao of (the )?/, '');

/** What a level gives, in a few words: a stat given both flat and as a share is named once, by the share. */
function gift(id: DaoId): string {
  const told = DAOS[id].perLevel.map((m) => describeModifier(m.key, m.value));
  const name = (t: string) => t.slice(t.indexOf(' ') + 1);
  const once = told.filter((t, i) => !told.some((o, j) => j !== i && name(o) === name(t) && o.includes('%') && !t.includes('%')));
  // Two long ones do not fit under a name: the first is told here, and both on the Dao's own page.
  return once.join(', ').length > 40 ? once[0] : once.join(', ');
}

/** The catalysts ticked for one Dao's attempt: kept only while the game runs, as the website's page keeps them. */
let picked: { dao: DaoId; ids: string[] } | null = null;
const catalysts = (g: Game, id: DaoId): string[] => (picked?.dao === id ? picked.ids.filter((c) => daoCatalysts(g.state, id).includes(c)) : []);

/** For the card and the menu: what is being contemplated, and which Daos can be broken through. */
export function daoShort(g: Game): object {
  const s = g.state;
  const id = s.action?.type === 'contemplate' ? s.action.daoId : null;
  const eta = id ? timeToBottleneck(g, id) : null;
  const open = isUnlocked(s, 'dao');
  return {
    open,
    needs: open ? '' : UNLOCK_BY_KEY.dao.requirement,
    id: id ?? '',
    name: id ? DAOS[id].name : '',
    next: eta !== null ? `Full in about ${duration(Math.max(1, eta))}` : '',
    ready: open ? DAO_CATEGORIES.flatMap((c) => daosIn(c.id)).filter((x) => isDaoReady(s, x)).map((x) => DAOS[x].name) : [],
  };
}

/** The list: one kind of Dao at a time. `live` is what moves by the second, apart from what the page is built from. */
export function daoList(g: Game, kind: string): object | null {
  const s = g.state;
  if (!isUnlocked(s, 'dao')) return null;
  const cat = DAO_CATEGORIES.find((c) => c.id === (kind as DaoCategory)) ?? DAO_CATEGORIES.find((c) => s.action?.type === 'contemplate' && c.id === DAOS[s.action.daoId].category) ?? DAO_CATEGORIES[0];
  const ids = daosIn(cat.id);
  const open = s.player.realm >= cat.opensAt;
  const asks = REALMS.find((r) => r.index > s.player.realm && r.daoRequirement);
  const best = highestDaoLevel(s);
  const label = (id: DaoId): string => {
    const d = s.daos[id];
    const state = d.level >= MAX_DAO_LEVEL ? ', whole' : isDaoReady(s, id) ? ', ready' : d.confusionSec > 0 ? ', clouded' : d.percent > 0 ? `, ${Math.floor(d.percent)}%` : '';
    return d.level > 0 || d.percent > 0 ? `${short(id)}   ${d.level}${state}` : short(id);
  };
  return {
    kinds: DAO_CATEGORIES.map((c) => ({ id: c.id, name: c.name, on: c.id === cat.id, open: s.player.realm >= c.opensAt })),
    about: cat.description,
    asks: asks ? `${realmTitle(asks.index)} asks for a Dao at level ${asks.daoRequirement}. ${best >= asks.daoRequirement! ? 'You have one.' : best > 0 ? `Your best is at ${best}.` : 'You have none yet.'}` : '',
    // In the list's own order, so a button never moves from under the hand as a Dao fills.
    daos: open ? ids.map((id) => ({ id, gift: gift(id), on: s.action?.type === 'contemplate' && s.action.daoId === id })) : [],
    sealed: open ? '' : `Sealed until ${realmTitle(cat.opensAt)}. Waiting there: ${ids.map(short).join(', ')}.`,
    live: {
      rate: `You contemplate at ${contemplationGainPerSec(g).toFixed(2)} insight a second. It takes the place of cultivating while it lasts.`,
      ...(open ? Object.fromEntries(ids.map((id) => [id, label(id)])) : {}),
    },
  };
}

/** One Dao: how far, what it gives, and either contemplating it or breaking it through. */
export function daoOne(g: Game, id: DaoId): object | null {
  const s = g.state;
  const dao = DAOS[id];
  if (!dao || !isUnlocked(s, 'dao')) return null;
  const d = s.daos[id];
  const full = isDaoAtBottleneck(s, id);
  const on = s.action?.type === 'contemplate' && s.action.daoId === id;
  const power = daoPower(s, id);
  const eta = timeToBottleneck(g, id);
  const closed = contemplateBlocker(s, id);
  const p = daoBreakthroughPreview(g, id, catalysts(g, id));
  const barrier = d.level < MAX_DAO_LEVEL && DAO_BARRIER_LEVELS.includes(d.level + 1) && !d.epiphany;
  const atMost = d.level >= MAX_DAO_LEVEL;
  return {
    id,
    kind: dao.category,
    name: dao.name,
    about: dao.description,
    level: `Level ${d.level} of ${MAX_DAO_LEVEL}: ${DAO_LEVEL_NAMES[d.level]}${d.epiphany ? '. An epiphany assures the next breakthrough' : ''}.`,
    gives: `Each level gives ${dao.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}. Every tenth of a level counts as soon as you reach it.`,
    fed: `${daoForElement(MANUALS[s.player.manual]?.element) === id ? 'Your manual feeds it as you cultivate. ' : ''}Also fed by: ${dao.passiveSource}.`,
    locked: daoRealmBlocker(s, id) ?? '',
    barrier: !barrier
      ? ''
      : `Level ${d.level + 1} is a Dao Barrier: it takes a catalyst, or an epiphany. An epiphany comes by chance while you contemplate a Dao that is not yet full.${daoCatalysts(s, id).length ? '' : ' Steam has no way to find a catalyst yet.'}${full && !p.ready && !daoCatalysts(s, id).length ? ' This Dao is full, so try another.' : ''}`,
    contemplating: on,
    can: !closed && !on,
    through: full
      ? {
          to: `Break into level ${p.targetLevel}`,
          chance: chancePct(p.chance),
          ready: p.ready,
          parts: p.guaranteed ? [] : p.parts.map((x) => ({ text: x.label, value: signed(x.value) })),
          pills: daoCatalysts(s, id).map((c) => ({ id: c, name: ITEMS[c].name, bonus: signed(ITEMS[c].daoCatalyst!.bonus), have: amount(s.bank[c] ?? 0), in: catalysts(g, id).includes(c) })),
          fails: p.guaranteed ? '' : 'If it fails: a quarter of this level is lost, and the Dao is clouded for ten minutes.',
        }
      : null,
    live: {
      now: atMost ? 'Fully comprehended.' : `${d.percent.toFixed(0)}% comprehended.${d.confusionSec > 0 ? ` Clouded for ${duration(d.confusionSec)}.` : eta !== null && !closed ? ` ${on ? 'Full' : 'Contemplated, full'} in about ${duration(Math.max(1, eta))}.` : ''}${full && (d.banked ?? 0) >= 1 ? ` ${Math.floor(d.banked!)}% of the next level is learned and waiting.` : ''}`,
      has: power > 0 ? `Yours gives ${dao.perLevel.map((m) => describeModifier(m.key, Math.round(m.value * power * 100) / 100)).join(', ')} now.` : '',
      why: full && !p.ready && !barrier && !daoRealmBlocker(s, id) ? `${p.reason}.` : '',
    },
    part: atMost ? 1 : d.percent / 100,
  };
}

export function contemplate(g: Game, id: string): boolean {
  if (!isUnlocked(g.state, 'dao') || !DAOS[id as DaoId] || !daoOpen(g.state.player.realm, id as DaoId)) return false;
  g.contemplate(id as DaoId);
  return g.state.action?.type === 'contemplate' && g.state.action.daoId === id;
}

/** Tick a catalyst for this Dao's attempt, or set it down. */
export function pickCatalyst(g: Game, id: string, item: string): void {
  const dao = id as DaoId;
  if (!DAOS[dao] || !daoCatalysts(g.state, dao).includes(item)) return;
  const now = catalysts(g, dao);
  picked = { dao, ids: now.includes(item) ? now.filter((c) => c !== item) : [...now, item] };
}

/** Try the Dao's breakthrough, told the way a realm's is (breakthrough.ts, attempt). Null when it could not be tried. */
export function attemptDao(g: Game, id: string): object | null {
  const dao = DAOS[id as DaoId];
  if (!dao || !isUnlocked(g.state, 'dao')) return null;
  const s = g.state;
  const use = catalysts(g, dao.id);
  const p = daoBreakthroughPreview(g, dao.id, use);
  const gives = () => dao.perLevel.map((m) => ({ text: describeModifier(m.key, 0).replace(/^\+0%? /, ''), at: describeModifier(m.key, Math.round(m.value * daoPower(s, dao.id) * 100) / 100).split(' ')[0] }));
  const before = gives();
  const last = s.log.at(-1)?.id ?? -1;
  const won = g.attemptDaoBreakthrough(dao.id, use);
  if (won === null) return null;
  picked = null;
  const after = gives();
  return {
    success: won,
    dao: dao.id,
    name: dao.name,
    title: won ? `The ${dao.name} reaches ${DAO_LEVEL_NAMES[s.daos[dao.id].level]}` : 'The Dao slips away',
    chance: chancePct(p.chance),
    story: s.log.filter((e) => e.id > last).map((e) => e.text),
    storm: '',
    lesson: won ? '' : 'A quarter of the level is lost. It is clouded for ten minutes; cultivate, or turn to another Dao, until it clears.',
    changes: before.map((b, i) => ({ text: b.text, from: b.at, to: after[i].at })).filter((c) => c.from !== c.to),
  };
}
