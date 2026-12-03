// The epoch wait (players, 2026-12): a Dao Ancestor with an epoch 36 hours from whole, the bar full
// and nothing left worth buying. What do 36 hours give the one who idles, the one who stays and
// plays, and the one who reincarnates? Run with `npm run epochwait`; writes docs/EPOCH_WAIT_REPORT.md.
import { writeFileSync } from 'node:fs';
import { describe, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { ITEM_LIST } from '../src/data/items';
import { REALMS, realmStageName, stageRequirement } from '../src/data/realms';
import { EPOCHS, UNIVERSE_REALM } from '../src/data/universe';
import { gearUp, newSimGame, simulateProgression } from '../src/engine/balance/sim';
import { Game } from '../src/engine/game';
import { deserialize, serialize } from '../src/engine/save';
import { addItem } from '../src/engine/systems/inventory';
import { endLife, lifeImprints, rebirthState } from '../src/engine/systems/legacy';
import { beginEpoch, epochProject, epochReady, giveToEpoch, PROJECT_WORKS, shapingSpeed, workStones, workWorth } from '../src/engine/systems/universe';

const RUN = import.meta.env.MODE === 'epochwait';
const HOUR = 3600;
const LEFT = 36;

interface Snap {
  realm: string;
  cultivationPct: number;
  stones: number;
  imprintsIfEnded: number;
  kills: number;
  skillXp: number;
  daoLevels: number;
  epochHours: number;
  epochWhole: boolean;
}

function snap(g: Game): Snap {
  const s = g.state;
  const p = s.player;
  return {
    realm: realmStageName(p.realm, p.stage),
    cultivationPct: Math.round((100 * p.cultivation) / stageRequirement(p.realm, p.stage)),
    stones: s.spiritStones,
    imprintsIfEnded: s.legacy.ending ? 0 : lifeImprints(s, 'voluntary'),
    kills: s.stats.kills ?? 0,
    skillXp: Object.values(s.skills).reduce((n, k) => n + (k?.xp ?? 0), 0),
    daoLevels: Object.values(s.daos).reduce((n, d) => n + (d?.level ?? 0), 0),
    epochHours: s.legacy.universe.hours,
    epochWhole: epochReady(s),
  };
}

/** A Dao Ancestor at the peak with the bar full, in realm gear, the first epoch 36 hours from whole. */
function waiting(seed: number): Game {
  const g = newSimGame(seed);
  const s = g.state;
  s.player.realm = UNIVERSE_REALM;
  s.player.stage = REALMS[UNIVERSE_REALM].stageNames.length - 1;
  s.player.cultivation = stageRequirement(UNIVERSE_REALM, s.player.stage);
  s.legacy.highestRealm = UNIVERSE_REALM;
  gearUp(g, UNIVERSE_REALM);
  const e = EPOCHS[0];
  for (const id of e.daos) s.daos[id] = { ...(s.daos[id] ?? { percent: 0, epiphany: false, confusionSec: 0 }), level: 9 } as never;
  addItem(s, 'dao_fragment', e.fragments);
  beginEpoch(g);
  s.legacy.universe.hours = e.hours - LEFT;
  // The surplus the report describes: stones with nothing to buy, and a craft's output with nobody to use it.
  s.spiritStones = workStones('first') * 3;
  addItem(s, ITEM_LIST.filter((i) => (i.pill || i.talisman || i.food) && i.sellPrice >= workWorth('first')).sort((x, y) => x.sellPrice - y.sellPrice)[0].id, 60);
  s.action = { type: 'meditate' };
  g.invalidate();
  return g;
}

const copy = (g: Game) => new Game(deserialize(serialize(g.state)), 'sim');

/** Hours until the epoch is whole, stepping the real engine a quarter hour at a time. */
function untilWhole(g: Game, cap: number, step: number): number {
  let h = 0;
  while (!epochReady(g.state) && h < cap) {
    g.simulate(HOUR / 4, step, true);
    h += 0.25;
  }
  return h;
}

describe.skipIf(!RUN)('the epoch wait', () => {
  it('compares idle, active and reborn over the same 36 hours', { timeout: 900_000 }, () => {
    const out: string[] = ['# The Epoch Wait', '', '> **Generated file.** Produced by `npm run epochwait`. Do not edit by hand.', ''];
    out.push(
      'A Dao Ancestor at the peak, bar full, in realm gear, the first epoch 36 hours from whole and five billion spirit stones with nothing to spend them on. Three players start from that same save and the real engine is stepped for 36 hours. **Simulated, one seed (11), a first-life build**: the size of each gain differs on a real save, the shape of the comparison does not.',
      '',
    );
    const base = waiting(11);
    const before = snap(base);

    const idle = copy(base);
    const idleWhole = untilWhole(idle, 60, 60);
    idle.simulate((LEFT - idleWhole) * HOUR, 60, true);

    // Stays and plays: hunts the hardest beast of the realm it can, and gives the three works.
    const active = copy(base);
    const foe = REGIONS.flatMap((r) => r.monsters.map((id) => ({ r, m: MONSTERS[id] }))).filter((x) => x.m.realm <= UNIVERSE_REALM).sort((a, b) => b.m.realm - a.m.realm || b.m.stage - a.m.stage)[0];
    active.startCombat(foe.r.id, foe.m.id);
    const foeName = foe.m.name;
    const works: string[] = [];
    const asked = epochProject(active.state, 'first')!.works.map((w) => `${w.name}: ${w.cost}`);
    let activeWhole = 0;
    for (let h = 0; h < LEFT; h++) {
      if (!epochReady(active.state)) {
        for (const w of PROJECT_WORKS) {
          const pr = epochProject(active.state, 'first');
          const row = pr?.works.find((x) => x.id === w.id);
          if (row && !row.given && !row.blocker && giveToEpoch(active, 'first', w.id)) works.push(`${w.name} at hour ${h}`);
        }
        active.simulate(HOUR, 2);
        activeWhole = h + 1;
      } else {
        active.simulate(HOUR, 2);
      }
    }

    const reborn = copy(base);
    const banked = lifeImprints(reborn.state, 'voluntary');
    endLife(reborn, 'voluntary');
    const next = new Game(rebirthState(reborn.state)!, 'sim');
    // The new life is played, not sat through: pills, gear and breakthroughs as the balance simulator plays them.
    simulateProgression({ game: next, hours: LEFT, policy: 'prepared', stepSec: 2 });
    const rebornWhole = epochReady(next.state) ? LEFT : NaN;

    const a = snap(idle);
    const b = snap(active);
    const c = snap(next);
    const n = (x: number) => (Math.abs(x) >= 1e6 ? x.toExponential(2) : Math.round(x).toLocaleString('en-US'));
    out.push(
      '| After 36 hours | Stays idle | Stays and plays | Reincarnates |',
      '|---|---|---|---|',
      `| Epoch whole after | ${idleWhole} h | ${activeWhole} h | ${rebornWhole} h or sooner |`,
      `| Realm | ${a.realm} | ${b.realm} | ${c.realm} |`,
      `| Can begin the next epoch | ${idle.state.player.realm >= UNIVERSE_REALM ? 'yes, at once' : 'no'} | ${active.state.player.realm >= UNIVERSE_REALM ? 'yes, at once' : 'no'} | ${next.state.player.realm >= UNIVERSE_REALM ? 'yes' : `no: not until ${REALMS[UNIVERSE_REALM].name} again`} |`,
      `| Qi bar | ${a.cultivationPct}% (was ${before.cultivationPct}%) | ${b.cultivationPct}% | ${c.cultivationPct}% of its own stage |`,
      `| Imprints banked | 0 (this life would pay ${n(a.imprintsIfEnded)}) | 0 (would pay ${n(b.imprintsIfEnded)}) | ${n(banked)} |`,
      `| Foes slain | ${n(a.kills - before.kills)} | ${n(b.kills - before.kills)} | ${n(c.kills)} |`,
      `| Spirit stones | ${n(a.stones - before.stones)} gained | ${n(b.stones - before.stones)} net | ${n(c.stones)} (all lost, then earned) |`,
      `| Skill XP | ${n(a.skillXp - before.skillXp)} | ${n(b.skillXp - before.skillXp)} | ${n(c.skillXp)} |`,
      `| Dao levels | ${a.daoLevels - before.daoLevels} | ${b.daoLevels - before.daoLevels} | ${c.daoLevels} awake of ${before.daoLevels} |`,
      '',
      `Each work asks: ${asked.join('; ')}. Each shapes ${epochProject(base.state, 'first')!.hoursEach} hours at once.`,
      '',
      `The one who stayed hunted ${foeName} (defeats: ${active.state.stats.defeats ?? 0}; still fighting at the end: ${active.state.action?.type === 'combat'}). The works given: ${works.length ? works.join('; ') : 'none'}. Epoch pace in each life: idle ×${shapingSpeed(idle.state)}, active ×${shapingSpeed(active.state)}, reborn ×${shapingSpeed(next.state)}.`,
      '',
    );
    writeFileSync('docs/EPOCH_WAIT_REPORT.md', out.join('\n'));
  });
});
