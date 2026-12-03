// Lifespan-burn report: `npm run lifespan` writes docs/LIFESPAN_BURN_REPORT.md. Skipped in the normal run.
//
// The same cultivator, the same seed, burning in different orders: what each burn takes, what is
// left, and how many a life holds. It only presses the buttons the Character page presses, so the
// same script measures the game before a change and after it. LIFESPAN_LABEL=before keeps the
// numbers as docs/audit/lifespan-before.json, and a later plain run prints them beside its own.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { burnYears, HOURGLASS_ITEM, LIFE_BURNS } from '../src/data/lifespan';
import { REALMS } from '../src/data/realms';
import { Game } from '../src/engine/game';
import { createInitialState } from '../src/engine/state';
import { addItem } from '../src/engine/systems/inventory';
import { burnBlocker, burnPreview, effectiveLifespan, endLife, rebirthState, yearsLeft } from '../src/engine/systems/legacy';

const RUN = import.meta.env.MODE === 'lifespan';
const LABEL = process.env.LIFESPAN_LABEL ?? 'now';

function at(realm: number, age = 20): Game {
  const g = new Game(createInitialState(61, 0), 'report');
  g.createCharacter({ name: 'Report', root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }, { element: 'fire', purity: 50 }] }, physique: null, luck: 50, manual: 'azureWoodScripture', path: 'jian' });
  g.state.action = null;
  g.state.player.realm = realm;
  g.state.player.ageYears = age;
  g.invalidate();
  return g;
}
const left = (g: Game) => yearsLeft(g.state, g.mods());
const span = (g: Game) => effectiveLifespan(g.state, g.mods());
const toRealm = (g: Game, realm: number) => {
  g.state.player.realm = realm;
  g.invalidate();
};
/** Burn once; what it took, as years and as a share of the life it was taken from. */
function burn(g: Game, id: string): { years: number; share: number } | null {
  const before = left(g);
  const whole = span(g);
  if (!g.burnLife(id)) return null;
  return { years: before - left(g), share: (before - left(g)) / whole };
}
const pc = (n: number) => `${(n * 100).toFixed(1)}%`;
const yrs = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : n >= 1e4 ? `${Math.round(n / 1000)}k` : `${Math.round(n)}`);

describe.skipIf(!RUN)('lifespan-burn report', () => {
  it('writes docs/LIFESPAN_BURN_REPORT.md', () => {
    const R = 4; // Nascent Soul: a 1,280-year life
    const out: Record<string, string> = {};

    // 1. One of each, from a whole life.
    for (const def of LIFE_BURNS) {
      const g = at(R);
      const b = burn(g, def.id)!;
      out[`One ${def.name}`] = `${yrs(b.years)} years (${pc(b.share)} of the life), ${yrs(left(g))} left`;
    }

    // 2. The same burn again and again in one realm.
    {
      const g = at(R);
      const taken: string[] = [];
      for (let i = 0; i < 60; i++) {
        const b = burn(g, 'burnQi');
        if (!b) break;
        taken.push(yrs(b.years));
      }
      out['Burn for qi until it refuses'] = `${taken.length} burns (${taken.slice(0, 8).join(', ')}${taken.length > 8 ? ', …' : ''}), ${yrs(left(g))} years left of ${yrs(REALMS[R].lifespan)}`;
    }
    {
      const g = at(R);
      const taken: string[] = [];
      for (let i = 0; i < 60; i++) {
        const b = burn(g, 'burnTribulation');
        if (!b) break;
        taken.push(yrs(b.years));
      }
      out['Burn against heaven until it refuses'] = `${taken.length} burns (${taken.join(', ')}), ${yrs(left(g))} years left`;
    }

    // 3. Before the breakthrough, or after it.
    {
      const a = at(R);
      burn(a, 'burnBreakthrough');
      toRealm(a, R + 1);
      const b = at(R);
      toRealm(b, R + 1);
      burn(b, 'burnBreakthrough');
      const whole = REALMS[R + 1].lifespan;
      out['Burn for a breakthrough, then break through'] = `${pc(1 - (left(a) + 20) / whole)} of the new life gone`;
      out['Break through, then the same burn'] = `${pc(1 - (left(b) + 20) / whole)} of the new life gone`;
    }

    // 4. A whole climb: burn for qi whenever it will, a realm at a time.
    {
      const g = at(1);
      const by: string[] = [];
      let total = 0;
      for (let r = 1; r <= 12; r++) {
        toRealm(g, r);
        let n = 0;
        for (let i = 0; i < 60 && burn(g, 'burnQi'); i++) n++;
        total += n;
        by.push(String(n));
      }
      out['Burning for qi at every chance, Qi Refining to True Immortal'] = `${total} burns (${by.join(', ')} by realm), ${pc(left(g) / REALMS[12].lifespan)} of the last life left`;
    }
    {
      const g = at(1);
      let total = 0;
      for (let r = 3; r <= 12; r++) {
        toRealm(g, r);
        if (burn(g, 'burnTribulation')) total++;
      }
      out['Burn against heaven before each of ten storms'] = `${total} of 10 made, ${pc(left(g) / REALMS[12].lifespan)} of the last life left`;
    }

    // 5. Different burns together.
    {
      const g = at(R);
      const made = LIFE_BURNS.filter((d) => burn(g, d.id)).length;
      out['All five burns at once'] = `${made} made, ${yrs(REALMS[R].lifespan - 20 - left(g))} years, ${yrs(left(g))} left`;
    }

    // 6. Late in life: the last years are kept.
    {
      const g = at(1, 140);
      const open = LIFE_BURNS.filter((d) => !burnBlocker(g.state, g.mods(), d.id)).map((d) => d.name);
      out['At 140 of 160 years'] = open.length ? `still open: ${open.join(', ')}` : 'every burn refuses';
      const h = at(1, 125);
      let n = 0;
      for (let i = 0; i < 20 && h.burnLife('burnQi'); i++) n++;
      out['At 125 of 160 years, burning for qi'] = `${n} burns, then ${left(h).toFixed(0)} years are left and it refuses (never fewer than 10)`;
    }

    // 7. With a longer life (+50% lifespan), what is charged is what is taken.
    {
      const g = at(R);
      g.state.buffs.push({ id: 'long', name: 'Long life', kind: 'state', modifiers: [{ key: 'lifespanPct', value: 50 }], remainingSec: 1e12 });
      g.invalidate();
      const b = burn(g, 'burnQi')!;
      out['Burn for qi with +50% lifespan'] = `${yrs(b.years)} years taken of ${yrs(REALMS[R].lifespan * 1.5)}`;
    }

    // 8. The Hourglass, turned five times.
    {
      const g = at(R);
      addItem(g.state, HOURGLASS_ITEM, 1);
      const taken: string[] = [];
      for (let i = 0; i < 5; i++) {
        const before = left(g);
        if (!g.turnHourglass()) break;
        taken.push(yrs(before - left(g)));
      }
      out['The Hourglass turned five times'] = `${taken.join(', ')} years, ${yrs(left(g))} left`;
    }

    // 9. When the burn is made. The years themselves never run short (a realm takes days, a life
    // holds hundreds), so what a burn costs is the next burn: the life's budget of them.
    const timing: string[] = [];
    {
      const g = at(R);
      const one = burn(g, 'burnTribulation')!;
      const next = burnPreview(g.state, g.mods(), 'burnTribulation')!;
      timing.push(`- **One well-timed burn against heaven** (30% of a storm's ward for two hours): ${yrs(one.years)} years, ${yrs(left(g))} left, which is ${yrs(left(g))} real days and a realm here takes about three. The clock does not notice. What it cost is a quarter of the four such burns this life will ever hold: the next is ${yrs(next.years)} years.`);
    }
    {
      const g = at(R);
      let n = 0;
      while (burn(g, 'burnQi')) n++;
      timing.push(`- **Repeated**: ${n} burns for qi empty the life's budget for good: ${n} hours at twice the pace, and then no burn of any kind for the rest of this life (${yrs(left(g))} years left, every burn refused or nearly). Breaking through does not give the budget back: the share burned is carried into the longer life.`);
    }
    {
      const a = at(R);
      burn(a, 'burnQi');
      const shareBefore = a.state.player.lifeBurned;
      toRealm(a, R + 1);
      const next = burnPreview(a.state, a.mods(), 'burnQi')!;
      timing.push(`- **Right before a realm-up**: the share burned (${pc(shareBefore)}) is the same after the breakthrough, so the debt doubles in years with the life and the next burn costs ${yrs(next.years)} years, not the ${yrs(burnYears(LIFE_BURNS[0], R + 1, 0))} an unburned ${REALMS[R + 1].name} pays. It used to halve.`);
    }
    {
      const g = at(R);
      let n = 0;
      for (const def of LIFE_BURNS) if (burn(g, def.id)) n++;
      endLife(g, 'voluntary');
      const next = new Game(rebirthState(g.state)!, 'report');
      timing.push(`- **Shortly before reincarnating**: ${n} burns made in the last hour of a life, and the next life starts with ${pc(next.state.player.lifeBurned ?? 0)} burned. A life about to end has nothing to lose, so its last burns are free. That is left as it is: each kind refreshes and does not stack, so it is at most one burst of each in a life that is ending, and the years were about to be given up anyway.`);
    }

    mkdirSync('docs/audit', { recursive: true });
    if (LABEL !== 'now') writeFileSync(`docs/audit/lifespan-${LABEL}.json`, JSON.stringify(out));
    const before: Record<string, string> | null = existsSync('docs/audit/lifespan-before.json') && LABEL !== 'before' ? JSON.parse(readFileSync('docs/audit/lifespan-before.json', 'utf8')) : null;
    const md = [
      '# Lifespan-Burn Report',
      '',
      '> **Generated file.** Produced by `npm run lifespan`. Do not edit by hand.',
      '',
      `A cultivator at Nascent Soul (a ${REALMS[R].lifespan}-year life), aged 20, unless a row says otherwise. A year is a real day.`,
      '',
      before ? '| What was done | Before (2026-12-03) | Now |' : '| What was done | Result |',
      before ? '|---|---|---|' : '|---|---|',
      ...Object.entries(out).map(([k, v]) => (before ? `| ${k} | ${before[k] ?? '—'} | ${v} |` : `| ${k} | ${v} |`)),
      '',
      '## When the burn is made',
      '',
      ...timing,
      '',
    ];
    writeFileSync(LABEL === 'before' ? 'docs/audit/LIFESPAN_BEFORE.md' : 'docs/LIFESPAN_BURN_REPORT.md', md.join('\n'));
    expect(Object.keys(out).length).toBeGreaterThan(8);
  });
});
