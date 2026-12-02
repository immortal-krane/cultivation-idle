// Films the swordplay in the real game (docs/3D-WORLD-PLAN.md, the sword forms), for judging the
// motion by eye: the models are the shipped ones the page loads.
//
//   node scripts/sword-film.mjs <male|female> <outdir> <scene,scene,...> [baseUrl]
//
// Scenes:
//   compare   the draw and a first Strike from the sheath, from the side and from the walk's camera
//   grip      the draw and the sheathe close up on the hand, at full speed and at a third
//   combo     Four Currents from the front three-quarter, at full speed and at a third
//   lunge     Cloud-Piercing Thrust from the side, both feet in view, full speed and a third
//   moves     the four moves at the walk's own camera distance, effects off
//   sequence  idle, draw, the four cuts, guard, parry and riposte, sheathe, idle: effects off, then on
//
// Needs the dev server (the `game-offline` launch entry, port 5174). Plays the test save
// (e2e/.shot-save.json) on the sword path, never a real one. Writes <outdir>/sword-<gender>-<scenes>.mp4.
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [gender = 'male', outdir = 'sword-film', sceneList = 'moves', base = 'http://localhost:5174'] = process.argv.slice(2);
const scenes = sceneList.split(',');
const out = resolve(outdir);
const tag = `${gender}-${scenes.join('-')}`;
const raw = join(out, `raw-${tag}`);
rmSync(raw, { recursive: true, force: true });
mkdirSync(raw, { recursive: true });

const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
save.player.gender = gender;
save.player.activePath = 'jian';
save.map = { ...save.map, regionId: 'azureFoothills', travellingTo: null };
save.action = null;
save.time.worldSec = Math.floor(save.time.worldSec / 240) * 240 + 240 * (10 / 24);

const browser = await chromium.launch({ headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: raw, size: { width: 1280, height: 720 } } });
const page = await context.newPage();
const t0 = Date.now();
const marks = [];
const mark = (label) => marks.push({ label, at: (Date.now() - t0) / 1000 });
const end = () => mark('end');
const wait = (ms) => page.waitForTimeout(ms);

await page.addInitScript(([k, v]) => {
  const s = JSON.parse(v);
  s.lastUpdate = Date.now();
  localStorage.setItem(k, JSON.stringify(s));
}, ['ascendant-dao:local:0', JSON.stringify(save)]);
await page.goto(base);
await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click({ timeout: 60_000 });
await page.getByRole('navigation', { name: 'Sections' }).waitFor({ timeout: 60_000 });
for (let i = 0; i < 5; i++) {
  await wait(400);
  const dialog = page.getByRole('dialog');
  if (!(await dialog.isVisible().catch(() => false))) break;
  await dialog.getByRole('button', { name: 'Close' }).first().click();
}
await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: 'The World' }).first().click();
await page.getByRole('button', { name: /Walk/ }).first().click();
// The figure, its sockets and the separate jian have arrived, near the player.
await page.waitForFunction(() => {
  const T = window.__three;
  const w = window.__walker;
  if (!T || !w) return false;
  let ok = false;
  let gear = false;
  T.scene.traverse((o) => {
    if (o.name === 'SwordHand') {
      const p = o.getWorldPosition(o.position.clone());
      if (Math.hypot(p.x - w.mover.x, p.z - w.mover.z) < 3) ok = true;
    }
    if (o.name === 'Jian') gear = true;
  });
  return ok && gear;
}, null, { timeout: 240_000, polling: 1000 });
await wait(3000);

await page.addStyleTag({ content: '.walk-hud, aside, .walk-target, .toast, [role=status], .walk-prompt, .walk-minimap, .walk-map-button { visibility: hidden !important; }' });
await page.evaluate(() => {
  const w = window.__walker;
  w.__orig = w.tick.bind(w);
  w.__scale = 1;
  // A camera of the film's own when one is set, else the walk's.
  w.tick = (dt) => {
    const c = w.__orig(dt * w.__scale);
    return w.__cam ? w.__cam() : c;
  };
  // Face down the open slope west of the gate, away from the town's clutter.
  w.mover = { ...w.mover, facing: Math.PI / 2 };
  const realFx = { addFx: w.addFx.bind(w), addFxLater: w.addFxLater.bind(w) };
  w.__fx = (on) => {
    w.addFx = on ? realFx.addFx : () => undefined;
    w.addFxLater = on ? realFx.addFxLater : () => undefined;
    if (!on) w.fx = [];
  };
  const hipOf = () => {
    let hip = null;
    let best = Infinity;
    window.__three.scene.traverse((o) => {
      if (o.name !== 'SwordHip') return;
      const p = o.getWorldPosition(o.position.clone());
      const d = Math.hypot(p.x - w.mover.x, p.z - w.mover.z);
      if (d < best) [best, hip] = [d, p];
    });
    return hip;
  };
  // A fixed camera around the figure: `side` radians round from straight ahead (positive to its
  // left), `dist` away, looking at `height` above its feet, or at the hilt for the close-up.
  w.__view = (side, dist, height, atHilt = false) => {
    const f = w.mover.facing + side;
    const look = atHilt ? (() => {
      const h = hipOf();
      return { x: h.x, y: h.y + 0.25, z: h.z };
    })() : { x: w.mover.x, y: w.mover.y + height, z: w.mover.z };
    const cx = look.x + Math.sin(f) * dist;
    const cz = look.z + Math.cos(f) * dist;
    w.__cam = () => ({ x: cx, y: look.y + (atHilt ? -0.05 : 0.15 + dist * 0.08), z: cz, look: atHilt ? look : { x: w.mover.x, y: w.mover.y + height, z: w.mover.z } });
  };
  w.__walkCam = (yaw, pitch, distance) => {
    w.__cam = null;
    w.orbit = { yaw: w.mover.facing + yaw, pitch, distance };
  };
});
const ev = (fn, arg) => page.evaluate(fn, arg);
const key = async (code, hold = 60) => {
  await page.keyboard.down(code);
  await wait(hold);
  await page.keyboard.up(code);
};
const slow = (s) => ev((s) => (window.__walker.__scale = s), s);
const fx = (on) => ev((on) => window.__walker.__fx(on), on);
const sheathed = async () => {
  if ((await ev(() => window.__walker.sword.state)) !== 'sheathed') {
    await ev(() => window.__walker.toggleSword());
    await wait(1600);
  }
};
const drawnNow = async () => {
  if ((await ev(() => window.__walker.sword.state)) === 'sheathed') {
    await page.keyboard.press('KeyX');
    await wait(1500);
  }
};
const fourCuts = async (gapMs) => {
  for (let i = 0; i < 4; i++) {
    await key('KeyJ');
    await wait(gapMs);
  }
};
const LEFT = Math.PI / 2;

for (const scene of scenes) {
  if (scene === 'compare') {
    await fx(false);
    await sheathed();
    await ev((v) => window.__walker.__view(v, 3.6, 1.1), LEFT + 0.15);
    await wait(900);
    mark('Side: the draw (X)');
    await page.keyboard.press('KeyX');
    await wait(2000);
    end();
    await sheathed();
    mark('Side: one Strike from the sheath');
    await key('KeyJ');
    await wait(1900);
    end();
    await sheathed();
    await ev(() => window.__walker.__walkCam(-0.9, 0.16, 8.5));
    await wait(900);
    mark('Walk camera: the draw (X)');
    await page.keyboard.press('KeyX');
    await wait(2000);
    end();
    await sheathed();
    mark('Walk camera: one Strike from the sheath');
    await key('KeyJ');
    await wait(1900);
    end();
  }
  if (scene === 'grip') {
    await fx(false);
    await sheathed();
    // From the front of its left side and a little low: the left sleeve, steadying the scabbard,
    // would hide the right hand from further round.
    await ev((v) => window.__walker.__view(v, 1.35, 1.2, true), LEFT - 0.75);
    await wait(900);
    for (const s of [1, 0.25]) {
      await slow(s);
      mark(`Close: the draw${s < 1 ? ' (quarter speed)' : ''}`);
      await page.keyboard.press('KeyX');
      await wait(2000 / s);
      end();
      mark(`Close: the sheathe${s < 1 ? ' (quarter speed)' : ''}`);
      await page.keyboard.press('KeyX');
      await wait(1700 / s);
      end();
    }
    await slow(1);
  }
  if (scene === 'combo') {
    await fx(false);
    await drawnNow();
    await ev((v) => window.__walker.__view(v, 4.2, 1.1), -0.75);
    await wait(900);
    for (const s of [1, 0.3]) {
      await slow(s);
      mark(`Front three-quarter: Four Currents${s < 1 ? ' (third speed)' : ''}`);
      await fourCuts(640 / s);
      await wait(1300 / s);
      end();
    }
    await slow(1);
  }
  if (scene === 'lunge') {
    await fx(false);
    await drawnNow();
    for (const s of [1, 0.3]) {
      await ev((v) => window.__walker.__view(v, 5.2, 0.9), -LEFT - 0.1);
      await slow(s);
      await wait(500);
      mark(`Side: Cloud-Piercing Thrust${s < 1 ? ' (third speed)' : ''}`);
      await ev(() => window.__walker.cast(null, 'thrust'));
      await wait(1500 / s);
      end();
      // Back to where it began, for the next take.
      await ev(() => {
        const w = window.__walker;
        const f = w.mover.facing;
        w.mover = { ...w.mover, x: w.mover.x - Math.sin(f) * 1.6, z: w.mover.z - Math.cos(f) * 1.6 };
      });
    }
    await slow(1);
  }
  if (scene === 'moves') {
    await fx(false);
    await sheathed();
    await ev(() => window.__walker.__walkCam(-0.9, 0.16, 8.5));
    await wait(1200);
    mark('Drawing Moon, from the sheath');
    await ev(() => window.__walker.cast(null, 'crescent'));
    await wait(1900);
    end();
    await wait(600);
    mark('Drawing Moon, sword already drawn');
    await ev(() => window.__walker.cast(null, 'crescent'));
    await wait(1600);
    end();
    mark('Cloud-Piercing Thrust');
    await ev(() => window.__walker.cast(null, 'thrust'));
    await wait(1600);
    end();
    mark('Four Currents Sword: chop, cut, rise, thrust');
    await fourCuts(640);
    await wait(1300);
    end();
    mark('Returning Mirror: guard, parry, riposte');
    await page.keyboard.down('KeyI');
    await wait(700);
    await page.keyboard.up('KeyI');
    await wait(800);
    await page.keyboard.down('KeyI');
    await wait(120);
    await ev(() => window.__walker.meetBlow());
    await wait(250);
    await key('KeyJ');
    await page.keyboard.up('KeyI');
    await wait(1500);
    end();
  }
  if (scene === 'sequence') {
    for (const on of [false, true]) {
      await fx(on);
      await sheathed();
      await ev(() => window.__walker.__walkCam(-0.9, 0.16, 8.5));
      await wait(1200);
      mark(`Idle, draw, Four Currents, guard, parry, riposte, sheathe, idle (effects ${on ? 'on' : 'off'})`);
      await wait(700);
      await page.keyboard.press('KeyX');
      await wait(1500);
      await fourCuts(640);
      await wait(1300);
      await page.keyboard.down('KeyI');
      await wait(900);
      await page.keyboard.up('KeyI');
      await wait(800);
      await page.keyboard.down('KeyI');
      await wait(120);
      await ev(() => {
        const w = window.__walker;
        // A blow arriving as the guard rises, shown as the game shows one (WalkMode.tsx, onSwing).
        if (w.meetBlow() === 'parried') {
          const f = w.mover.facing;
          w.addFx('spark', w.mover.x + Math.sin(f) * 0.7, w.mover.z + Math.cos(f) * 0.7, 1.6, f, '#f4f6ff');
        }
      });
      await wait(250);
      await key('KeyJ');
      await page.keyboard.up('KeyI');
      await wait(1600);
      await page.keyboard.press('KeyX');
      await wait(2200);
      end();
    }
    await fx(false);
  }
}
await wait(400);

await context.close();
await browser.close();
const video = readdirSync(raw).find((f) => f.endsWith('.webm'));
renameSync(join(raw, video), join(raw, 'all.webm'));
writeFileSync(join(raw, 'marks.json'), JSON.stringify(marks, null, 2));

// Cut each scene out, label it, and join them.
const font = 'C\\:/Windows/Fonts/georgia.ttf';
const parts = [];
for (let i = 0; i < marks.length; i++) {
  const m = marks[i];
  if (m.label === 'end') continue;
  const stop = marks.slice(i + 1).find((x) => x.label === 'end')?.at ?? m.at + 2;
  const file = join(raw, `part-${parts.length}.mp4`);
  const label = `${gender === 'male' ? 'Male' : 'Female'} · ${m.label}`.replace(/:/g, '\\:').replace(/'/g, '');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.max(0, m.at - 0.15)), '-t', String(stop - m.at + 0.3), '-i', join(raw, 'all.webm'),
    '-vf', `drawtext=fontfile='${font}':text='${label}':x=32:y=h-56:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.55:boxborderw=12`,
    '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-an', file]);
  parts.push(file);
}
writeFileSync(join(raw, 'list.txt'), parts.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'));
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(raw, 'list.txt'), '-c', 'copy', join(out, `sword-${tag}.mp4`)]);
console.log('wrote', join(out, `sword-${tag}.mp4`));
