// Rebirth report: `npm run rebirth` writes docs/REBIRTH_REPORT.md. Skipped during the normal test run,
// except for the guard at the bottom.
//
// Does a second life feel better than the first? A player at the end of their first life said the
// best perks were the ones that keep what you earned, and that they could not tell how a second life
// would go. Nobody had played one. This plays both: a first life from nothing, and a second life
// after a first that reached late Void Refinement, as that player did, spending its imprints the way
// they suggested (the abode first, then what carries skills over, then the rest). Same bot as the
// pacing report, same hours, and the realm and stage each reaches by when.
import { writeFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PERKS, REALM_IMPRINTS } from '../src/data/legacy';
import { REALMS, realmStageName, realmTitle } from '../src/data/realms';
import { SKILL_ACTIONS } from '../src/data/skills';
import { Game } from '../src/engine/game';
import { createInitialState, type GameState } from '../src/engine/state';
import { isAtBottleneck, nextRealmAvailable } from '../src/engine/systems/cultivation';
import { climbImprints, endLife, perkBuyCheck, perkRank } from '../src/engine/systems/legacy';
import { isUnlocked } from '../src/engine/systems/tutorial';
import { xpForLevel } from '../src/engine/xp';

const RUN = import.meta.env.MODE === 'rebirth';
const HOURS = Number(process.env.REBIRTH_HOURS ?? 6);

/** The order the reviewing player said they would spend imprints in. */
const PRIORITY = ['soulBoundAbode', 'skillRetention', 'rememberedTechniques', 'rememberedManuals', 'cultivationMemory', 'daoMemory', 'craftMemory', 'innateLuck', 'rootPurity', 'longLife', 'heavensFavor', 'inheritedWealth', 'physiqueChance', 'rootRerolls'];

const CHOICE = {
  name: 'Bot',
  gender: 'female' as const,
  root: { grade: 'human' as const, elements: [{ element: 'wood' as const, purity: 60 }, { element: 'water' as const, purity: 60 }, { element: 'fire' as const, purity: 60 }] },
  physique: null,
  luck: 50,
  manual: 'basicBreathing',
  path: 'jian' as const,
};

// Every run starts at the same morning, as the pacing report's do: hours of play begun late in the
// evening crossed midnight, and the daily fortune drawn there changed how the same seed went.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 0, 15, 8, 0, 0));
});
afterEach(() => {
  vi.useRealTimers();
});

/** A first life that got as far as the reviewing player: late Void Refinement, a built abode, skills in the sixties. */
function endedFirstLife(): { game: Game; imprints: number; bought: string[] } {
  const g = new Game(createInitialState(11, 0), 'test');
  g.createCharacter(CHOICE);
  g.finishOpening();
  const s = g.state;
  s.player.realm = 6;
  s.player.stage = REALMS[6].stageNames.length - 1;
  s.player.foundationGrade = 'perfect';
  s.abode = { location: 'dragonVein', rooms: { spiritVein: 8, meditation: 4, scriptureHall: 3, alchemyRoom: 3, beastPen: 3 } };
  for (const k of Object.keys(s.skills) as (keyof GameState['skills'])[]) s.skills[k].xp = xpForLevel(60);
  for (const d of Object.values(s.daos)) d.level = 3;
  const life = endLife(g, 'voluntary');
  // Spent on the end-of-life screen, before the wheel: what carries over has to be owned by then.
  const bought: string[] = [];
  for (let changed = true; changed; ) {
    changed = false;
    for (const id of PRIORITY) {
      if (perkBuyCheck(g.state, id).ok) {
        g.buyPerk(id);
        bought.push(id);
        changed = true;
        break;
      }
    }
  }
  g.reincarnate();
  return { game: g, imprints: life.imprints, bought };
}

interface Run {
  stages: { label: string; minute: number }[];
  realmAt: Record<number, number>;
}

function play(g: Game, hours: number): Run {
  if (!g.state.created) {
    g.createCharacter({ ...CHOICE, luck: Math.min(100, CHOICE.luck + perkRank(g.state, 'innateLuck') * 3) });
  }
  g.finishOpening();
  g.meditate();
  const s = g.state;
  const herb = Object.values(SKILL_ACTIONS).find((a) => a.skill === 'herbGathering');
  const stages: Run['stages'] = [];
  const realmAt: Record<number, number> = {};
  let lastStage = '';
  let now = s.lastUpdate;
  for (let sec = 0; sec <= hours * 3600; sec++) {
    now += 1000;
    g.update(now);
    const minute = sec / 60;
    if (g.tribulationReport) g.dismissTribulation();
    if (s.heartDemon.lastReport && !s.heartDemon.seen) g.dismissHeartDemon();
    if (isAtBottleneck(s) && nextRealmAvailable(s)) {
      g.attemptBreakthrough([]);
      if (g.tribulationReport) g.dismissTribulation();
      if (s.action === null) g.meditate();
    }
    const inDetour = minute % 10 >= 8;
    const phase = Math.floor(minute / 10) % 2;
    if (inDetour && s.action?.type === 'meditate') {
      if (phase === 0 && isUnlocked(s, 'combat')) g.startCombat('azureFoothills', 'spiritRabbit');
      else if (phase === 1 && herb && isUnlocked(s, 'skill:herbGathering')) g.startSkill(herb.id);
    } else if (!inDetour && s.action?.type !== 'meditate') {
      g.meditate();
    }
    if (sec % 10 === 0) {
      const label = realmStageName(s.player.realm, s.player.stage);
      if (label !== lastStage) {
        stages.push({ label, minute });
        lastStage = label;
      }
      realmAt[s.player.realm] ??= minute;
    }
  }
  return { stages, realmAt };
}

const fmtMin = (m: number | undefined) => (m === undefined ? 'not in time' : m < 60 ? `${Math.round(m)} min` : `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`);

describe.skipIf(!RUN)('rebirth report', () => {
  it('writes docs/REBIRTH_REPORT.md', () => {
    const started = Date.now();
    const first = play(new Game(createInitialState(11, 0), 'test'), HOURS);
    const ended = endedFirstLife();
    const second = play(ended.game, HOURS);
    const kept = ended.game.state;

    const md: string[] = [
      '# Rebirth Report',
      '',
      '> **Generated file.** Produced by `npm run rebirth`. Do not edit by hand.',
      '',
      `Generated ${new Date().toISOString()} (${Math.round((Date.now() - started) / 1000)} s simulating ${HOURS} hours twice).`,
      '',
      'The same bot as the pacing report plays a first life, then a second life after a first that',
      'reached late Void Refinement with a built abode and skills around level 60, spending its imprints',
      'the way a reviewing player said they would: the abode first, then what carries skills over.',
      '',
      `## What the first life left`,
      '',
      `- **${ended.imprints} imprints** for ending at ${realmStageName(6, REALMS[6].stageNames.length - 1)}.`,
      `- **Bought:** ${ended.bought.length ? [...new Set(ended.bought)].map((id) => `${PERKS.find((p) => p.id === id)!.name} ${perkRank(kept, id)}`).join(', ') : 'nothing'}.`,
      `- **Left unspent:** ${kept.legacy.imprints}.`,
      `- **Abode kept:** ${perkRank(kept, 'soulBoundAbode') ? `${kept.abode.location}, ${Object.keys(kept.abode.rooms).length} rooms` : 'no'}.`,
      `- **Skill experience kept:** ${perkRank(kept, 'skillRetention') * 5}%.`,
      '',
      '## Realm by realm',
      '',
      '| Realm | First life | Second life |',
      '|---|---|---|',
    ];
    const top = Math.max(...Object.keys(first.realmAt).map(Number), ...Object.keys(second.realmAt).map(Number));
    for (let r = 1; r <= top; r++) md.push(`| ${realmTitle(r)} | ${fmtMin(first.realmAt[r])} | ${fmtMin(second.realmAt[r])} |`);
    md.push('', `## After ${HOURS} hours`, '', `- First life: ${first.stages.at(-1)?.label}.`, `- Second life: ${second.stages.at(-1)?.label}.`);
    md.push('', '## Imprints for ending a life at each realm', '', '| Ending at the start of | Imprints |', '|---|---|');
    for (let r = 1; r < REALMS.length; r++) md.push(`| ${realmTitle(r)} | ${Math.round(climbImprints(r, 0))} |`);
    md.push('', `Every perk at full rank costs ${PERKS.reduce((sum, p) => sum + Array.from({ length: p.maxRank }, (_, k) => Math.round(p.baseCost * Math.pow(p.growth, k))).reduce((a, b) => a + b, 0), 0)} imprints. The ladder has ${REALM_IMPRINTS.length} rungs.`);
    writeFileSync('docs/REBIRTH_REPORT.md', md.join('\n') + '\n');
    expect(second.stages.length).toBeGreaterThan(1);
  }, 1_800_000);
});
