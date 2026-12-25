// The world boss: what has come, what is left of it, their share and what it pays. The website's World Boss tab
// (ui/pages/WorldEventsPage.tsx, WorldBoss), as pages. When it comes, who wears it down, what an assault does and what a share
// is worth are the engine's (engine/systems/worldBoss.ts), and every press is that tab's button.
//
// Heaven's Calamity stands beside it on the website. Every player strikes it together through the server, so it has no page here, and the page on how a boss fights says so.
import { HABITS } from '../data/bossHabits';
import { realmTitle } from '../data/realms';
import { UNLOCK_BY_KEY } from '../data/unlocks';
import { WORLD_BOSS_ASSAULT_SEC, WORLD_BOSS_ATTEMPTS_PER_DAY, WORLD_BOSS_RESPAWN_HOURS, WORLD_BOSS_TIERS, WORLD_DAMAGE_PCT_PER_HOUR, type WorldBossDef } from '../data/worldBosses';
import { wallClock } from '../engine/clock';
import type { Game } from '../engine/game';
import type { GameState } from '../engine/state';
import { playerStats } from '../engine/stats';
import { worldBossLabels } from '../engine/systems/foundationsWorld';
import { duelPower, powerAgainst } from '../engine/systems/power';
import { monsterDuelStats } from '../engine/systems/quickFight';
import { playerDuelStats } from '../engine/systems/rivals';
import { isUnlocked } from '../engine/systems/tutorial';
import { attemptsLeft, currentWorldBoss, playerShare, rewardTier } from '../engine/systems/worldBoss';
import { duration, fmt, fmtInt, pct, pctDown } from '../ui/format';
import { powerTone } from '../ui/powerTone';
import { ASSAULT_HABIT, spoilNames } from '../ui/worldBossWords';
import { stones } from './doorAuction';
import { button, came, chronicled, plain, type Button, type Came, type Page } from './page';

const TITLE = 'The world boss';
const back = button('home', 'Back');

/** The boss that stands or has fallen, or why there is none for them. One who begins again keeps the last life's boss in the save, and the website shows it only from Qi Refining. */
function met(s: GameState): WorldBossDef | string {
  if (!isUnlocked(s, 'combat')) return `${UNLOCK_BY_KEY.combat.requirement}.`;
  return (s.player.realm >= 1 && currentWorldBoss(s)) || 'World bosses appear once you reach Qi Refining.';
}
/** Why they cannot go at it now, or empty. The page's own guard: a refused assault would also forget the last one's count. */
function held(g: Game): string {
  const s = g.state;
  if (attemptsLeft(s, wallClock()) <= 0) return 'You have made every assault you can today.';
  return s.player.hp < playerStats(s, g.mods()).maxHp * 0.5 ? 'Recover to half vitality first.' : '';
}

export function bossHome(g: Game): Page {
  const s = g.state;
  const def = met(s);
  if (typeof def === 'string') return { title: TITLE, sub: '', text: [], notes: [def], buttons: [] };
  const wb = s.worldBoss;
  const slain = wb.slainAt !== null;
  const share = playerShare(wb);
  const tier = rewardTier(share);
  return {
    title: def.name, sub: `${realmTitle(def.realm)}. ${slain ? 'Slain' : `${fmt(wb.hp)} of ${fmt(wb.maxHp)} vitality left`}`, text: [plain(def.description)],
    notes: [
      ...(slain ? [] : [`It is ${powerTone(powerAgainst(playerDuelStats(g), monsterDuelStats(def), true).theirs, duelPower(playerDuelStats(g)).power).word}.`]),
      `You have dealt ${pctDown(share, 2)} of its vitality: ${tier ? `a ${tier.name} share` : 'no share yet'}.`,
      ...(slain ? [] : ahead(g, share)),
      ...(slain && wb.claimed ? [`Claimed. A new world boss appears in ${duration(Math.max(0, (wb.slainAt! + WORLD_BOSS_RESPAWN_HOURS * 3_600_000 - wallClock()) / 1000))} of real time.`] : []),
    ],
    buttons: [
      ...(slain ? (wb.claimed ? [] : [button('claim', 'Claim your share', tier ? tier.name : 'None')]) : [assault(g)]),
      button('how', 'How it fights', def.habit ? `Its habit: ${HABITS[def.habit].name}` : ''),
      button('pays', 'What a share pays'),
    ],
  };
}

function assault(g: Game): Button {
  const why = held(g);
  return button('assault', 'Assault it', [`${attemptsLeft(g.state, wallClock())} of ${WORLD_BOSS_ATTEMPTS_PER_DAY} left today.`, why].filter(Boolean).join(' '), !why);
}

/** What the last assault did, and how far it is to the next share: in damage, and in assaults like that one. */
function ahead(g: Game, share: number): string[] {
  const wb = g.state.worldBoss;
  const last = g.lastWorldBossAssault;
  const next = WORLD_BOSS_TIERS.findLast((t) => share < t.share);
  const need = next ? Math.max(0, next.share * wb.maxHp - wb.playerDamage) : 0;
  const more = last && last.damage > 0 ? Math.ceil(need / last.damage) : 0;
  return [
    ...(next ? [`${fmt(need)} more damage for ${next.name}${more ? `, about ${fmtInt(more)} ${more === 1 ? 'assault' : 'assaults'} like your last` : ''}.`] : []),
    ...(last ? [`Your last assault: ${fmtInt(last.damage)} damage in ${last.seconds.toFixed(0)} seconds${last.died ? ', before it smashed you aside' : ''}.`] : []),
  ];
}

export function bossPress(g: Game, id: string): Came {
  const s = g.state;
  const def = met(s);
  const show = (page: Page, toast = ''): Came => came({ toast, page });
  if (typeof def === 'string') return show(bossHome(g));
  /** The press first, then the page as it leaves it. */
  const pressed = (press: () => void): Came => {
    const toast = chronicled(g, press);
    return show(bossHome(g), toast);
  };
  if (id === 'assault' && s.worldBoss.slainAt === null && !held(g)) return pressed(() => g.assaultWorldBoss());
  if (id === 'claim' && s.worldBoss.slainAt !== null && !s.worldBoss.claimed) return pressed(() => g.claimWorldBoss());
  if (id === 'how') return show(howPage(s, def));
  if (id === 'pays') return show(paysPage(s, def));
  return show(bossHome(g));
}

function howPage(s: GameState, def: WorldBossDef): Page {
  const told = worldBossLabels(s, wallClock(), duration);
  const habit = def.habit && ASSAULT_HABIT[def.habit];
  return {
    title: 'How it fights', sub: def.name,
    text: [
      ...(told ? [told.actor] : []),
      `They wear it down by ${WORLD_DAMAGE_PCT_PER_HOUR}% of its vitality every hour. An assault of yours lasts up to ${WORLD_BOSS_ASSAULT_SEC} seconds, or until it smashes you aside, and what it dealt counts either way.`,
      'Heaven’s Calamity, which every cultivator strikes together, cannot be met here.',
    ],
    notes: habit ? [`${HABITS[def.habit!].name}: ${habit.what}`, `What answers it: ${habit.answer}`] : [],
    buttons: [back],
  };
}

function paysPage(s: GameState, def: WorldBossDef): Page {
  const drawn = (id: string): string => (id === 'gold' ? `, the silver draw, and one more from: ${plain(spoilNames(def.gold))}` : id === 'silver' ? `, and one draw from: ${plain(spoilNames(def.silver))}` : '');
  return {
    title: 'What a share pays', sub: def.name, text: ['You claim it once the boss has fallen. Left unclaimed, it is paid when the next one comes.'],
    notes: [...WORLD_BOSS_TIERS.map((t) => `${t.name}, ${pct(t.share)} of its vitality: ${stones(def.stones * t.stoneMult)}${drawn(t.id)}.`), `World bosses claimed: ${fmtInt(s.worldBoss.kills)}.`],
    buttons: [back],
  };
}
