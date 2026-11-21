import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { test } from '@playwright/test';
import { holdUntil, openWorld, standOn, walk, where } from '../e2e/walking';

/**
 * The frame-time test (docs/3D-WORLD-PLAN.md, "The workflow"). Walks a fixed route through a region
 * and times every frame, once in the fuller drawing and once in the lighter one, and adds a line to
 * docs/FRAME_TIME_REPORT.md. Run before and after each art batch:
 *
 *   npx playwright test --config playwright.frametime.config.ts
 *   FRAMETIME_LABEL="after pines" FRAMETIME_REGION=blackwindMarsh npx playwright ...
 *
 * The target (owner, 2026-11-20): 60 frames a second in the fuller drawing on the owner's machine,
 * which is a frame every 16.7 ms; 30 on a phone in the lighter one. The browser's frame cap is off
 * (the config), so a frame's time is what it cost to draw, not the wait for the screen.
 */

const REGION = process.env.FRAMETIME_REGION ?? 'azureFoothills';
const LABEL = process.env.FRAMETIME_LABEL ?? 'unlabelled';
const REPORT = 'docs/FRAME_TIME_REPORT.md';
/** Each leg of the route: where to stand, then which way to walk and for how long. */
const ROUTE: { x: number; z: number; keys: string[]; sec: number }[] = [
  { x: 0, z: 0, keys: ['KeyW'], sec: 4 },
  { x: 30, z: 20, keys: ['KeyW', 'KeyD'], sec: 4 },
  { x: -60, z: 40, keys: ['KeyS'], sec: 4 },
  { x: 80, z: -70, keys: ['KeyA'], sec: 4 },
  { x: -40, z: -100, keys: ['KeyW', 'KeyA'], sec: 4 },
];

const SETTINGS_KEY = 'ascendant-dao:settings:v1';

function summary(ms: number[]) {
  const s = [...ms].sort((a, b) => a - b);
  const at = (q: number) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  const over = (limit: number) => (100 * s.filter((v) => v > limit).length) / s.length;
  return {
    frames: s.length,
    median: at(0.5),
    p95: at(0.95),
    p99: at(0.99),
    fps: 1000 / (s.reduce((a, b) => a + b, 0) / s.length),
    over16: over(1000 / 60),
    over33: over(1000 / 30),
  };
}

/**
 * FRAMETIME_PARTS=1: the fuller drawing again with each part switched off in turn, to see what each
 * costs: the ink outlines, the water's mirror, the sun's shadows, the grass and undergrowth, the
 * people and beasts, the weather and the small life.
 */
const PARTS = process.env.FRAMETIME_PARTS ? (process.env.FRAMETIME_PARTS === '1' ? ['ink', 'mirror', 'shadows', 'small', 'people', 'weather', 'forest'] : process.env.FRAMETIME_PARTS.split(',')) : [];
const RUNS: { light: boolean; skip: string | null }[] = [{ light: false, skip: null }, { light: true, skip: null }, ...PARTS.map((p) => ({ light: false, skip: p }))];

for (const { light, skip } of RUNS) {
  test(`${REGION}, ${light ? 'lighter' : 'fuller'} drawing${skip ? `, without ${skip}` : ''}`, async ({ page }) => {
    await page.addInitScript(([k, l]) => {
      const s = JSON.parse(localStorage.getItem(k) ?? '{}');
      localStorage.setItem(k, JSON.stringify({ ...s, lightWalk: l, walking: true, reducedMotion: false, visualEffects: true }));
    }, [SETTINGS_KEY, light] as const);
    // FRAMETIME_NOTICK=1: the game's own tick held while the frames are timed, to see what it costs.
    if (process.env.FRAMETIME_NOTICK) {
      await page.addInitScript(() => {
        const real = window.setInterval.bind(window);
        (window as unknown as { setInterval: unknown }).setInterval = (fn: () => void, delay?: number, ...rest: unknown[]) =>
          real(() => {
            if (delay === 100 && (window as unknown as { __holdTick?: boolean }).__holdTick) return;
            fn(...(rest as []));
          }, delay);
      });
    }
    // FRAMETIME_TIMERS=1: how long each repeating timer's work takes, the heaviest first.
    if (process.env.FRAMETIME_TIMERS) {
      await page.addInitScript(() => {
        const w = window as unknown as { __timers: Record<string, { n: number; ms: number; worst: number }> };
        w.__timers = {};
        const real = window.setInterval.bind(window);
        (window as unknown as { setInterval: unknown }).setInterval = (fn: () => void, delay?: number, ...rest: unknown[]) => {
          const key = `${delay}ms ${String(fn).replace(/\s+/g, ' ').slice(0, 70)}`;
          return real(() => {
            const t = performance.now();
            fn(...(rest as []));
            const d = performance.now() - t;
            const e = (w.__timers[key] ??= { n: 0, ms: 0, worst: 0 });
            e.n++;
            e.ms += d;
            e.worst = Math.max(e.worst, d);
          }, delay);
        };
      });
    }
    await openWorld(page, REGION);
    await walk(page, /./);
    // Let the models, trees and undergrowth arrive before the clock starts.
    await page.waitForTimeout(8000);
    if (skip) {
      await page.evaluate((what) => {
        const w = window as unknown as { __walkSkip: Set<string>; __three: { gl: { shadowMap: { enabled: boolean; needsUpdate: boolean } }; scene: { getObjectByName: (n: string) => { visible: boolean } | undefined } } };
        w.__walkSkip = new Set([what]);
        if (what === 'shadows') {
          w.__three.gl.shadowMap.enabled = false;
          w.__three.gl.shadowMap.needsUpdate = true;
        }
        const part = w.__three.scene.getObjectByName(what);
        if (part) part.visible = false;
      }, skip);
    }
    // FRAMETIME_PROFILE=1: the processor's time by function over the route, the heaviest first.
    const cdp = process.env.FRAMETIME_PROFILE ? await page.context().newCDPSession(page) : null;
    if (cdp) {
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
      await cdp.send('Profiler.start');
    }
    if (process.env.FRAMETIME_NOTICK) await page.evaluate(() => Object.assign(window, { __holdTick: true }));
    await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __frameLoop?: number };
      w.__frames = [];
      let last = performance.now();
      const tick = (now: number) => {
        w.__frames.push(now - last);
        last = now;
        w.__frameLoop = requestAnimationFrame(tick);
      };
      w.__frameLoop = requestAnimationFrame(tick);
    });
    // FRAMETIME_STILL=1: stand still at each point instead of walking, to tell what moving costs.
    for (const leg of process.env.FRAMETIME_STILL ? ROUTE.map((l) => ({ ...l, keys: [] as string[] })) : ROUTE) {
      if (!leg.keys.length) {
        await standOn(page, leg.x, leg.z);
        await page.waitForTimeout(leg.sec * 1000);
        continue;
      }
      await standOn(page, leg.x, leg.z);
      const from = (await where(page))!;
      await holdUntil(page, leg.keys, (m) => Math.hypot(m.x - from.x, m.z - from.z) > leg.sec * 2, `walked the leg from ${leg.x}, ${leg.z}`, leg.sec * 2).catch(() => {});
      for (const k of leg.keys) await page.keyboard.up(k);
    }
    const frames = await page.evaluate(() => {
      const w = window as unknown as { __frames: number[]; __frameLoop?: number };
      cancelAnimationFrame(w.__frameLoop!);
      // The first frames after each jump draw a new view: kept, they are part of walking too.
      return w.__frames.slice(1);
    });
    if (cdp) {
      const { profile } = await cdp.send('Profiler.stop');
      const self = new Map<string, number>();
      const dt = profile.timeDeltas ?? [];
      const byId = new Map(profile.nodes.map((n) => [n.id, n]));
      (profile.samples ?? []).forEach((id, i) => {
        const n = byId.get(id)!;
        const key = `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber}`;
        self.set(key, (self.get(key) ?? 0) + (dt[i] ?? 0) / 1000);
      });
      const total = [...self.values()].reduce((a, b) => a + b, 0);
      console.log(`profile, ${light ? 'lighter' : 'fuller'}: ${total.toFixed(0)} ms sampled`);
      for (const [k, v] of [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`  ${v.toFixed(0).padStart(6)} ms  ${k}`);
    }
    if (process.env.FRAMETIME_TIMERS) {
      const timers = await page.evaluate(() => (window as unknown as { __timers: Record<string, { n: number; ms: number; worst: number }> }).__timers);
      for (const [k, v] of Object.entries(timers).sort((a, b) => b[1].ms - a[1].ms).slice(0, 12)) console.log(`  timer ${v.n} runs, ${(v.ms / v.n).toFixed(1)} ms each, worst ${v.worst.toFixed(1)}: ${k}`);
    }
    const eased = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '{}').lightWalk, SETTINGS_KEY);
    const s = summary(frames);
    const gpu = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const info = gl?.getExtension('WEBGL_debug_renderer_info');
      return info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'unknown';
    });
    if (!existsSync(REPORT)) {
      writeFileSync(REPORT, `# Frame times in the walk\n\nWritten by the frame-time test (\`npx playwright test --config playwright.frametime.config.ts\`).\nTarget: 60 a second in the fuller drawing on the owner's machine (16.7 ms a frame), 30 on a phone in the lighter.\n"Over 16.7" and "over 33" are the share of frames slower than that.\n\n| Date | Label | Region | Drawing | Card | Frames | Median ms | 95% ms | 99% ms | Average fps | Over 16.7 | Over 33 |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`);
    }
    const drawing = (light ? 'lighter' : eased ? 'fuller, eased to lighter' : 'fuller') + (skip ? `, without ${skip}` : '');
    appendFileSync(REPORT, `| ${new Date().toISOString().slice(0, 10)} | ${LABEL} | ${REGION} | ${drawing} | ${gpu.replace(/\|/g, '/')} | ${s.frames} | ${s.median.toFixed(1)} | ${s.p95.toFixed(1)} | ${s.p99.toFixed(1)} | ${s.fps.toFixed(0)} | ${s.over16.toFixed(1)}% | ${s.over33.toFixed(1)}% |\n`);
    console.log(REGION, drawing, gpu, JSON.stringify(s));
    // How the frames spread, in 2 ms steps: a frame waiting on the screen shows as a second hump at
    // twice the first; real work shows as a smear.
    const hist = new Map<number, number>();
    for (const f of frames) hist.set(Math.min(60, Math.floor(f / 2) * 2), (hist.get(Math.min(60, Math.floor(f / 2) * 2)) ?? 0) + 1);
    console.log('  spread: ' + [...hist.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}ms:${v}`).join(' '));
  });
}

/**
 * FRAMETIME_AB="new ink,shadow turns": a paired comparison, robust to the machine's load drifting.
 * One page, standing at the route's points, flipping between the walk as it is (A) and with the
 * named changes switched back to the old way (B) every three seconds, eight times each.
 */
if (process.env.FRAMETIME_AB) {
  const undo = process.env.FRAMETIME_AB.split(',');
  test(`${REGION}, fuller drawing, paired: new against old ${undo.join(' + ')}`, async ({ page }) => {
    await page.addInitScript((k) => {
      const s = JSON.parse(localStorage.getItem(k) ?? '{}');
      localStorage.setItem(k, JSON.stringify({ ...s, lightWalk: false, walking: true, reducedMotion: false, visualEffects: true }));
    }, SETTINGS_KEY);
    await openWorld(page, REGION);
    await walk(page, /./);
    await page.waitForTimeout(8000);
    const take = (skip: string[]) =>
      page.evaluate(async (what) => {
        const w = window as unknown as { __walkSkip: Set<string> };
        w.__walkSkip = new Set(what);
        await new Promise((r) => setTimeout(r, 400));
        const out: number[] = [];
        let last = performance.now();
        await new Promise<void>((done) => {
          const tick = (now: number) => {
            out.push(now - last);
            last = now;
            if (out.length < 400 && out.reduce((a, b) => a + b, 0) < 3000) requestAnimationFrame(tick);
            else done();
          };
          requestAnimationFrame(tick);
        });
        return out.slice(1);
      }, skip);
    const a: number[] = [];
    const b: number[] = [];
    for (let round = 0; round < 8; round++) {
      const leg = ROUTE[round % ROUTE.length];
      await standOn(page, leg.x, leg.z);
      await page.waitForTimeout(500);
      // Which goes first changes each round, so neither always follows the jump.
      if (round % 2) {
        b.push(...(await take(undo)));
        a.push(...(await take([])));
      } else {
        a.push(...(await take([])));
        b.push(...(await take(undo)));
      }
    }
    const sa = summary(a);
    const sb = summary(b);
    const line = (n: string, s: ReturnType<typeof summary>) => `${n}: ${s.fps.toFixed(1)} fps, median ${s.median.toFixed(1)} ms, 95% ${s.p95.toFixed(1)}, over 16.7 ${s.over16.toFixed(0)}%, over 33 ${s.over33.toFixed(1)}%`;
    console.log(line('new', sa));
    console.log(line(`old ${undo.join(' + ')}`, sb));
    appendFileSync(REPORT, `| ${new Date().toISOString().slice(0, 10)} | paired: ${LABEL} | ${REGION} | new / old ${undo.join(' + ')} | | ${sa.frames} / ${sb.frames} | ${sa.median.toFixed(1)} / ${sb.median.toFixed(1)} | ${sa.p95.toFixed(1)} / ${sb.p95.toFixed(1)} | ${sa.p99.toFixed(1)} / ${sb.p99.toFixed(1)} | ${sa.fps.toFixed(0)} / ${sb.fps.toFixed(0)} | ${sa.over16.toFixed(1)}% / ${sb.over16.toFixed(1)}% | ${sa.over33.toFixed(1)}% / ${sb.over33.toFixed(1)}% |
`);
  });
}
