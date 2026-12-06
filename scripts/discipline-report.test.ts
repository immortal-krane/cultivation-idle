// Discipline report (docs/CHALLENGE-RUNS-PLAN.md): `npx vitest run scripts/discipline-report.test.ts --mode disciplines`
// writes docs/DISCIPLINE_REPORT.md. It measures what each discipline costs a life, to set its goal; it
// changes nothing in the game. Skipped during the normal test run.
import { writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MARTIAL_PATHS, type MartialPathId } from '../src/data/types';
import { MONSTERS, REGIONS, TECHNIQUE_LIST, TECHNIQUE_SLOTS, TECHNIQUES } from '../src/data/combat';
import { REALMS, realmTitle } from '../src/data/realms';
import { gearUp, newSimGame, SIM_ROOT, simulateProgression, type SimRule } from '../src/engine/balance/sim';
import { playerStats } from '../src/engine/stats';

const RUN = import.meta.env.MODE === 'disciplines';
const env = (k: string, d: number) => Number(process.env[k] ?? d);
const fmtH = (h: number | null | undefined) => (h == null ? '—' : `${h.toFixed(1)} h`);
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const quantile = (xs: number[], q: number) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
};

/** One fight in the real combat engine, as combatTable does it: won, and the seconds to the first kill. */
function fight(path: MartialPathId, realm: number, stage: number, regionId: string, monsterId: string, rule?: SimRule, sec = 900) {
  const game = newSimGame(7, SIM_ROOT, 'azureWoodScripture', path);
  const s = game.state;
  s.player.realm = realm;
  s.player.stage = Math.min(stage, REALMS[realm].stageNames.length - 1);
  game.invalidate();
  gearUp(game, realm, path, rule);
  // A player's belt, not gearUp's last four in list order: the four hardest-striking arts usable at this realm.
  const strike = (id: string) => {
    const t = TECHNIQUES[id];
    return ((t.damageMult ?? 0) * (t.hits ?? 1)) / Math.max(1, t.cooldownSec);
  };
  const usable = s.player.learnedTechniques.filter((id) => TECHNIQUES[id]?.path === path && (TECHNIQUES[id].realm ?? 0) <= realm);
  const belt = usable.sort((a, b) => strike(b) - strike(a)).slice(0, TECHNIQUE_SLOTS);
  s.player.loadout = Array.from({ length: TECHNIQUE_SLOTS }, (_, i) => belt[i] ?? null);
  game.invalidate();
  s.player.hp = playerStats(s, game.mods()).maxHp;
  game.startCombat(regionId, monsterId);
  const started = s.action?.type === 'combat';
  let t = 0;
  let firstKill: number | null = null;
  while (t < sec && s.action?.type === 'combat') {
    game.simulate(10, 0.1);
    t += 10;
    if (firstKill === null && (s.stats.kills ?? 0) > 0) firstKill = t;
  }
  return { started, kills: s.stats.kills ?? 0, perMin: (s.stats.kills ?? 0) / (Math.max(10, t) / 60), firstKill, died: (s.stats.defeats ?? 0) > 0 };
}

describe.skipIf(!RUN)('discipline report', () => {
  it('writes docs/DISCIPLINE_REPORT.md', () => {
    const started = Date.now();
    const SEEDS = env('DISC_SEEDS', 40);
    const HOURS = env('DISC_HOURS', 80);
    const UNTIL = env('DISC_UNTIL', 4); // 4: Nascent Soul
    const only = process.env.DISC_ONLY?.split(',');
    const want = (part: string) => !only || only.includes(part);
    const md: string[] = ['# Discipline report', '', `Written by scripts/discipline-report.test.ts for docs/CHALLENGE-RUNS-PLAN.md. Human root (3 elements, purity 60), sword path, a prepared player (realm gear, breakthrough pills, tribulation supplies).`, ''];

    if (want('climb')) {
      // ── 1. The climb to Nascent Soul, with each rule ─────────────────
      const variants: [string, SimRule | undefined][] = [
        ['None (luck 50)', undefined],
        ['No Star (luck 0, misfortune +20%)', 'noStar'],
        ['No Star without the misfortune bonus', 'noStarFlat'],
        ['Bare Hands (no gear)', 'bareHands'],
      ];
      md.push(`## 1. Hours to ${realmTitle(UNTIL)}, ${SEEDS} seeds each`, '', `Cap ${HOURS} h. Median, the slowest quarter (75th percentile) and the worst seed; "x None" is the median against no discipline.`, '');
      md.push('| Discipline | Reached | Median | 75th | Worst | x None | Tribulations lost (all seeds) | Breakthroughs failed |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
      let base: number | null = null;
      const pick = process.env.DISC_VARIANTS?.split(',');
      for (const [label, rule] of variants.filter(([, r]) => !pick || pick.includes(r ?? 'none'))) {
        const hours: number[] = [];
        let tribLost = 0;
        let failed = 0;
        for (let seed = 1; seed <= SEEDS; seed++) {
          const r = simulateProgression({ seed, hours: HOURS, stepSec: 2, decideEverySec: 20, untilRealm: UNTIL, policy: 'prepared', rule });
          const h = r.realmHours[UNTIL];
          if (h != null) hours.push(h);
          tribLost += r.tribulationsFailed;
          failed += r.breakthroughFailures;
        }
        const med = median(hours);
        if (rule === undefined) base = med;
        const ratio = med != null && base ? (med / base).toFixed(2) : '—';
        md.push(`| ${label} | ${hours.length}/${SEEDS} | ${fmtH(med)} | ${fmtH(quantile(hours, 0.75))} | ${fmtH(hours.length ? Math.max(...hours) : null)} | ${ratio} | ${tribLost} | ${failed} |`);
        console.log(`climb ${label}: ${hours.length}/${SEEDS}, median ${fmtH(med)} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
      }
      md.push('');
    }

    if (want('general')) {
      // ── 2. The Fallen Divine General, bare and geared ─────────────────
      const region = REGIONS.find((r) => r.monsters.includes('fallenGeneral'))!;
      md.push('## 2. The Fallen Divine General, by path', '', `A 15-minute fight in the real combat engine at each stage of ${realmTitle(4)}, with realm gear and with none (Bare Hands). "won 3:20" is the first kill; "lost" is a defeat; "—" is neither in 15 minutes.`, '');
      const stages = REALMS[4].stageNames.length;
      md.push(`| Path | ${Array.from({ length: stages }, (_, i) => `Stage ${i + 1} geared | Stage ${i + 1} bare`).join(' | ')} |`, `| --- | ${Array.from({ length: stages * 2 }, () => '---').join(' | ')} |`);
      const cell = (f: ReturnType<typeof fight>) => (!f.started ? 'refused' : f.kills > 0 ? `won ${Math.floor((f.firstKill ?? 0) / 60)}:${String((f.firstKill ?? 0) % 60).padStart(2, '0')}` : f.died ? 'lost' : '—');
      for (const path of MARTIAL_PATHS) {
        const cells: string[] = [];
        for (let st = 0; st < stages; st++) {
          cells.push(cell(fight(path, 4, st, region.id, 'fallenGeneral')), cell(fight(path, 4, st, region.id, 'fallenGeneral', 'bareHands')));
        }
        md.push(`| ${path} | ${cells.join(' | ')} |`);
        const later = [5, 6].map((r) => `${realmTitle(r)}: ${cell(fight(path, r, 0, region.id, 'fallenGeneral', 'bareHands'))}`).join(', ');
        md.push(`|  | bare, later: ${later} |`);
        console.log(`general ${path} done (${((Date.now() - started) / 1000).toFixed(0)} s)`);
      }
      md.push('');
    }

    if (want('arts')) {
      // ── 3. Self-Taught: the arts a path has without scrolls, and the kill rate at Foundation ──
      const realm = env('DISC_ARTS_REALM', 2);
      const mons = REGIONS.flatMap((r) => r.monsters.map((m) => ({ region: r.id, m: MONSTERS[m] }))).filter((x) => x.m && x.m.realm === realm);
      md.push(`## 3. Self-Taught: arts to level 50, and path XP across the ${mons.length} beasts of ${realmTitle(realm)}`, '', 'Arts: how many of the path\'s arts usable at Foundation open by level 50, and how many of those are innate (learned by walking the path). Path XP a minute, summed over a 10-minute fight with each Foundation beast at its own stage, with every art and with innate arts only; "lost" counts the beasts that beat the bot.', '');
      md.push('| Path | Arts to 50 | Innate | XP/min, all arts | XP/min, innate only | Innate x all |', '| --- | --- | --- | --- | --- | --- |');
      for (const path of MARTIAL_PATHS) {
        const to50 = TECHNIQUE_LIST.filter((t) => t.path === path && t.pathLevel <= 50 && (t.realm ?? 0) <= realm);
        const innate = to50.filter((t) => t.innate);
        const sweep = (rule?: SimRule) => {
          let xp = 0;
          let lost = 0;
          for (const { region, m } of mons) {
            const f = fight(path, realm, m.stage, region, m.id, rule, 600);
            xp += f.perMin * (m.pathXp ?? 0);
            if (f.died) lost++;
          }
          return { xp, lost };
        };
        const all = sweep();
        const self = sweep('selfTaught');
        md.push(`| ${path} | ${to50.length} | ${innate.length} | ${Math.round(all.xp)} (lost ${all.lost}) | ${Math.round(self.xp)} (lost ${self.lost}) | ${all.xp > 0 ? (self.xp / all.xp).toFixed(2) : '—'} |`);
      }
      md.push('');
    }

    md.push(`Took ${((Date.now() - started) / 60000).toFixed(1)} min.`, '');
    writeFileSync(process.env.DISC_OUT ?? 'docs/DISCIPLINE_REPORT.md', md.join('\n'));
    expect(md.length).toBeGreaterThan(5);
  }, 6 * 3600 * 1000);
});
