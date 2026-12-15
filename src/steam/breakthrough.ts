// The breakthrough as the Steam client shows it: the website's own panel (ui/pages/CultivationPage.tsx,
// BreakthroughPanel) said in text. Every rule, chance and cost is the engine's; nothing is decided here.
import { ITEMS } from '../data/items';
import { realmBrings } from '../data/realmBrings';
import { realmTitle, REALMS } from '../data/realms';
import { soulKeepsPct } from '../data/soul';
import type { Game } from '../engine/game';
import { amount } from '../engine/numText';
import { beforeBreakthrough } from '../engine/systems/beforeYouGo';
import {
  breakSetbackCapHours,
  breakthroughChance,
  breakthroughPills,
  gradeOutlook,
  isAtBottleneck,
  lastBreakthroughChange,
  nextRealmAvailable,
} from '../engine/systems/cultivation';
import { highestDaoLevel } from '../engine/systems/dao';
import { trialDifficulty, trialResolve } from '../engine/systems/heartDemon';
import { effectiveLuck } from '../engine/systems/luck';
import { estimateTribulation, setbackCapHours, stormStakes, tribulationNeeds } from '../engine/systems/tribulation';
import { capLine, chancePct, simulatedOdds } from '../ui/oddsText';

const signed = (x: number): string => `${x < 0 ? '−' : '+'}${Math.round(Math.abs(x) * 1000) / 10}%`;

/** The pills ticked that this attempt would still take. They are kept in the save, as on the website. */
function ticked(g: Game): string[] {
  const offered = new Set(breakthroughPills(g.state));
  return g.state.breakthroughPicks.filter((id) => offered.has(id));
}

/** For the card and the menu's button: whether it can be tried now, and the chance. Cheap enough for every look. */
export function breakthroughShort(g: Game): { to: string; ready: boolean; chance: string } | null {
  if (!isAtBottleneck(g.state) || !nextRealmAvailable(g.state)) return null;
  const p = breakthroughChance(g, ticked(g));
  return { to: REALMS[g.state.player.realm + 1].name, ready: p.requirements.every((r) => r.met), chance: chancePct(p.chance) };
}

/** The whole panel. It plays the storm out some hundreds of times for its odds: asked for only while it is open. */
export function breakthroughPanel(g: Game): object | null {
  const s = g.state;
  if (!nextRealmAvailable(s)) return null;
  const target = REALMS[s.player.realm + 1];
  const active = ticked(g);
  const now = breakthroughChance(g, active);
  const grade = gradeOutlook(s, now.chance, now.steadied, effectiveLuck(s, g.mods()));
  const keeps = soulKeepsPct(s.soul.rank, s.soul.stage);
  const resolve = trialResolve(s, g.mods().heartDemonResist);
  const asked = trialDifficulty(s);

  const wantsDao = highestDaoLevel(s) < (target.daoRequirement ?? 0);

  let storm: object | null = null;
  if (target.tribulation) {
    const odds = estimateTribulation(g, target.index);
    const needs = tribulationNeeds(g, target.index);
    const at = stormStakes(g, target.index, odds);
    const spends = [at.talismans > 0 ? `up to ${at.talismans} warding talismans` : '', at.healId && at.heals > 0 ? `up to ${at.heals} × ${ITEMS[at.healId].name}` : ''].filter(Boolean);
    storm = {
      bolts: `${needs.bolts} bolts of heavenly lightning${target.tribulation.heartDemon ? ', then your heart demon' : ''}`,
      odds: simulatedOdds(odds.overall),
      advice:
        at.danger === 'heart'
          ? 'The heart demon is the danger here, not the lightning. Calm your Dao Heart first.'
          : needs.resistForSure === null
            ? 'Resistance alone cannot carry this storm: it asks for more vitality, talismans and healing.'
            : needs.resistForSure > 0
              ? `About ${needs.resistForSure}% tribulation resistance would make the lightning near certain. You have ${needs.resistNow}%.`
              : '',
      spends: spends.length ? `It spends ${spends.join(' and ')}.` : '',
      costs: `A storm that breaks you takes half your qi, though never more than ${setbackCapHours(target.index)} hours of your own meditation, and leaves you gravely hurt for two hours.`,
    };
  }

  return {
    from: realmTitle(s.player.realm),
    to: target.name,
    about: target.flavor,
    chance: chancePct(now.chance),
    held: capLine(now) ?? '',
    ready: now.requirements.every((r) => r.met),
    needs: now.requirements.map((r) => ({ text: r.label, met: r.met })),
    parts: now.parts.map((p) => ({ text: p.label, value: signed(p.value) })),
    pills: breakthroughPills(s).map((id) => ({ id, name: ITEMS[id].name, bonus: signed(ITEMS[id].pill!.breakthroughBonus!), have: amount(s.bank[id] ?? 0), in: active.includes(id) })),
    grade: grade ? `${grade.what}: likely a ${grade.likely}, at worst a ${grade.worst}, at best a ${grade.best}. It stands on ${grade.standsOn.join(', ')}.` : '',
    mind: `On entering, the mind is tried: your resolve ${Math.round(resolve)} against ${Math.round(asked)}. ${resolve >= asked ? 'You will answer it.' : 'Unanswered, it does not stop you, but it slows cultivation for two hours.'}`,
    // Nothing to lose where nothing can fail.
    fails:
      now.chance >= 1
        ? ''
        : `If it fails: your meridians tear for a while, 20 to 50% of your qi scatters (never more than ${breakSetbackCapHours(target.index)} hours of your own meditation) and your base must be steadied again. Ticked pills are used either way. The next try is steadier for it.${keeps > 0 ? ` Your soul holds ${keeps}% of the loss back.` : ''}`,
    storm,
    warnings: beforeBreakthrough(g, active),
    // Said outright, so nobody looks for what is not here: the base and a Dao's level are what Steam can fill today.
    later: now.requirements.slice(1).some((r) => !r.met && !(wantsDao && r.label.startsWith('Any Dao'))) ? 'The Steam game has no way to meet all of this yet. You can keep cultivating here until it does.' : '',
    wantsDao,
  };
}

/** Tick a pill, or set it down: one grade of each, as the website's list does. */
export function pickPill(g: Game, id: string): void {
  if (!breakthroughPills(g.state).includes(id)) return;
  const on = ticked(g);
  const base = (x: string) => ITEMS[x].baseId ?? x;
  g.setBreakthroughPicks(on.includes(id) ? on.filter((x) => x !== id) : [...on.filter((x) => base(x) !== base(id)), id]);
}

/** Try it, and tell what came of it. Null when it could not be tried. */
export function attempt(g: Game): object | null {
  const s = g.state;
  const last = s.log.at(-1)?.id ?? -1;
  const outcome = g.attemptBreakthrough(ticked(g));
  if (!outcome) return null;
  g.setBreakthroughPicks([]);
  const change = outcome.success ? lastBreakthroughChange(s) : null;
  const t = outcome.tribulation;
  const brings = outcome.success ? realmBrings(s.player.realm) : null;
  return {
    success: outcome.success,
    title: outcome.success ? `You reach ${realmTitle(s.player.realm)}` : t ? 'Heaven strikes you down' : 'The breakthrough fails',
    chance: chancePct(outcome.chance),
    // The Chronicle's own words for it, oldest first, but for the pages a realm opens: Steam has few of them yet.
    story: s.log.filter((e) => e.id > last && !(brings && e.text.includes(brings))).map((e) => e.text),
    storm: t
      ? `${t.survivedLightning ? `All ${t.totalBolts} bolts stood through` : `Struck down by bolt ${t.bolts.length} of ${t.totalBolts}`}${t.heartDemon ? `; heart demon ${t.heartDemon.passed ? 'answered' : 'not answered'} (${Math.round(t.heartDemon.resolve)} against ${Math.round(t.heartDemon.demon)})` : ''}.`
      : '',
    lesson: t?.lesson ? `${t.lesson.cause} ${t.lesson.change}` : '',
    changes: change
      ? [
          ['Attack', change.before.attack, change.after.attack],
          ['Vitality', change.before.maxHp, change.after.maxHp],
          ['Qi a second', change.before.qiPerSec, change.after.qiPerSec],
        ].map(([text, from, to]) => ({ text, from: amount(from as number), to: amount(to as number) }))
      : [],
  };
}
