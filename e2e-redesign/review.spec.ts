import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Browser, type Page } from '@playwright/test';
import { readStory } from '../e2e/story';

// The read-only review before the second redesign pass (playwright.redesign.config.ts): the first
// five minutes of a new cultivator, the come-back report in four queue states, Combat and Alchemy as
// they stand, the Alchemy round trip, and the Hard reset double-tap. Nothing here changes the game.
//
//   REDESIGN_URL=http://localhost:5175 npx playwright test --config playwright.redesign.config.ts review

const KEY = 'ascendant-dao:local:0';
const OUT = 'screenshots/review';
mkdirSync(OUT, { recursive: true });
const SIZES = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } } as const;
type Device = keyof typeof SIZES;

const FINDINGS = `${OUT}/findings.json`;
function note(name: string, value: unknown) {
  const all = existsSync(FINDINGS) ? JSON.parse(readFileSync(FINDINGS, 'utf8')) : {};
  all[name] = value;
  writeFileSync(FINDINGS, JSON.stringify(all, null, 2));
}

function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function shotSave(): Record<string, any> {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.lastUpdate = Date.now();
  s.action = { type: 'meditate' };
  s.activityQueue = [];
  s.daily = { date: today(), fortune: 3, tasks: s.daily.tasks.map((t: any) => ({ ...t, base: -1e9, claimed: false })), drawn: true, streak: 4 };
  s.story = { ...s.story, queue: [] };
  return s;
}

async function open(browser: Browser, device: Device, save: Record<string, any>, settle = true): Promise<Page> {
  const ctx = await browser.newContext({ viewport: SIZES[device], hasTouch: device === 'phone' });
  const page = await ctx.newPage();
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('seeded', '1');
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  if (settle) await clear(page);
  return page;
}

/** Close whatever came up over the save: the story, an away report, a reveal. */
async function clear(page: Page) {
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(700);
    if (await page.locator('.story-stage').isVisible().catch(() => false)) {
      await readStory(page);
      continue;
    }
    const d = page.getByRole('dialog').filter({ hasNot: page.locator('.queue-drawer') }).first();
    if (!(await d.isVisible().catch(() => false))) break;
    const b = d.getByRole('button', { name: /^(Understood|Continue|Continue cultivating|Go on|Got it|Close|Not now|Skip the tour|Step outside)$/ }).first();
    if (await b.isVisible().catch(() => false)) await b.click();
    else await page.keyboard.press('Escape');
  }
}

async function nav(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) {
    const b = (await menu.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(300);
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: new RegExp(`^${name}(\\s|$)`) }).first().dispatchEvent('click');
  } else await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: new RegExp(`^${name}(\\s|$)`) }).first().click();
  await page.waitForTimeout(700);
  await clear(page);
}

const shoot = (page: Page, name: string) => page.screenshot({ path: `${OUT}/${name}.png`, animations: 'disabled' });
const game = <T,>(page: Page, src: string) => page.evaluate((code) => new Function('g', `return (${code})`)((window as any).__game), src) as Promise<T>;

// ── Brief 1: the first five minutes ──────────────────────────────────────────────────────────────

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`first five minutes, ${device}`, async ({ browser }) => {
    const fresh = JSON.parse(readFileSync('screenshots/redesign/fresh-save.json', 'utf8'));
    fresh.lastUpdate = Date.now();
    const page = await open(browser, device, fresh);
    const log: Record<string, unknown> = {};
    const read = async () =>
      game<Record<string, unknown>>(page, `({ action: g.state.action?.type ?? null, realm: g.state.player.realm, stage: g.state.player.stage, phase: g.state.circulation.phase, blocked: g.state.circulation.opened.length, qi: Math.round(g.state.player.cultivation * 10) / 10 })`);
    log.atStart = await read();
    log.startButtons = await page.locator('main').getByRole('button').allInnerTexts();
    await shoot(page, `first-${device}-0-start`);
    await page.getByRole('button', { name: 'Enter meditation' }).first().click();
    await page.waitForTimeout(3000);
    log.afterMeditate = await read();
    await shoot(page, `first-${device}-1-meditating`);
    // Run the clock forward, a minute at a time, until the route opens and Guide Qi is offered.
    for (let i = 0; i < 30 && !(await page.locator('.guide-button').isVisible().catch(() => false)); i++) {
      await game(page, 'g.simulate(60, 0.5), g.commit?.(), 0');
      await page.waitForTimeout(150);
    }
    log.guideOfferedAfterMin = await read();
    const guide = page.locator('.guide-button');
    if (await guide.isVisible()) {
      // The game listens for the press itself (pointer-down), as a finger lands; the figure never holds still for a click.
      await guide.dispatchEvent('pointerdown', { pointerType: 'mouse' });
      await page.waitForTimeout(250);
      log.afterFirstGuide = { feedback: await page.locator('.guide-feedback').innerText().catch(() => ''), state: await read() };
      await shoot(page, `first-${device}-2-first-press`);
    }
    // On to the first realm breakthrough being open.
    let minutes = 0;
    for (; minutes < 720; minutes += 30) {
      if (await page.getByText(/breakthrough to .+ is open/).first().isVisible().catch(() => false)) break;
      await game(page, 'g.simulate(1800, 2), g.commit?.(), 0');
      await page.waitForTimeout(100);
    }
    await clear(page);
    log.breakthroughOpenAfterSimulatedMin = minutes;
    log.atBreakthrough = await read();
    await page.evaluate(() => {
      (document.querySelector('main.main') as HTMLElement)?.scrollTo(0, 0);
      (document.querySelector('.app') as HTMLElement)?.scrollTo(0, 0);
    });
    await shoot(page, `first-${device}-3-breakthrough-open`);
    note(`first-five-${device}`, log);
    await page.context().close();
  });
}

// ── Brief 4: coming back ─────────────────────────────────────────────────────────────────────────

const AWAY: Record<string, (s: Record<string, any>) => void> = {
  finished(s) {
    s.activityQueue = [{ kind: 'craft', actionId: 'mine_copper', qty: 30, made: 0 }];
    s.action = { type: 'skill', actionId: 'mine_copper', progressSec: 0, queued: true };
  },
  short(s) {
    // 20 Minor Healing Pills is ten brews; herbs for eight.
    s.activityQueue = [{ kind: 'craft', actionId: 'brew_minor_healing', qty: 10, made: 0 }];
    s.action = { type: 'skill', actionId: 'brew_minor_healing', progressSec: 0, queued: true };
    // Herbs for about two brews of the ten (a master alchemist sometimes saves one).
    s.bank.spirit_grass = 4;
    s.bank.dew_lotus = 2;
    s.bank.minor_healing_pill = 0;
  },
  running(s) {
    s.activityQueue = [{ kind: 'craft', actionId: 'mine_copper', qty: 9000, made: 0 }];
    s.action = { type: 'skill', actionId: 'mine_copper', progressSec: 0, queued: true };
  },
  quiet(s) {
    s.activityQueue = [];
    s.action = { type: 'meditate' };
  },
  paused(s) {
    s.activityQueue = [{ kind: 'craft', actionId: 'mine_copper', qty: 50, made: 0 }];
    s.action = { type: 'meditate' };
  },
};

for (const device of ['desktop', 'phone'] as Device[]) {
  for (const [state, setUp] of Object.entries(AWAY)) {
    test(`coming back: ${state}, ${device}`, async ({ browser }) => {
      const s = shotSave();
      setUp(s);
      s.lastUpdate = Date.now() - 3 * 3600 * 1000;
      const page = await open(browser, device, s, false);
      // A quiet absence is a line over the page; anything else opens the report.
      const away = state === 'quiet' ? page.locator('.away-note') : page.getByRole('dialog').filter({ hasText: /While you were away/ });
      await expect(away).toBeVisible({ timeout: 30_000 });
      await page.waitForTimeout(400);
      await shoot(page, `away-${device}-${state}`);
      note(`away-${state}-${device}`, {
        text: (await away.innerText()).slice(0, 1200),
        buttons: await away.getByRole('button').allInnerTexts(),
        after: await game(page, `({ action: g.state.action?.type, actionId: g.state.action?.actionId ?? null, queue: g.state.activityQueue.map((j) => j.actionId + ' ' + (j.made ?? '') + '/' + j.qty + (j.waiting ? ' waiting: ' + j.waiting : '')), pills: g.state.bank.minor_healing_pill ?? 0 })`),
      });
      await page.context().close();
    });
  }
}

// ── Brief 2: the other activities as they stand ──────────────────────────────────────────────────

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`activities as they stand, ${device}`, async ({ browser }) => {
    const page = await open(browser, device, shotSave());
    for (const [id, name] of [
      ['combat', 'Combat'],
      ['alchemy', 'Alchemy'],
      ['overview', 'Overview'],
      ['bank', 'Storage Ring'],
    ] as const) {
      await nav(page, name);
      await shoot(page, `now-${device}-${id}`);
    }
    await page.context().close();
  });
}

// ── Brief 3: the Alchemy round trip, and two shorter routes ──────────────────────────────────────

interface Step {
  kind: 'press' | 'scroll' | 'type';
  label: string;
}
function counter(page: Page) {
  const steps: Step[] = [];
  const top = () =>
    page.evaluate(() => {
      const m = document.querySelector('main.main') as HTMLElement;
      const sc = getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement) : m;
      return sc.scrollTop;
    });
  return {
    steps,
    top,
    async press(target: ReturnType<Page['locator']>, label: string) {
      const box = await target.boundingBox();
      const vh = page.viewportSize()!.height;
      if (!box || box.y < 0 || box.y + box.height > vh) {
        const before = await top();
        await target.scrollIntoViewIfNeeded();
        const moved = Math.abs((await top()) - before);
        if (moved > 0) steps.push({ kind: 'scroll', label: `scroll ${Math.round(moved)}px to "${label}"` });
      }
      await target.click();
      steps.push({ kind: 'press', label });
      await page.waitForTimeout(500);
    },
  };
}
const summary = (steps: Step[]) => ({ presses: steps.filter((s) => s.kind === 'press').length, scrolls: steps.filter((s) => s.kind === 'scroll').length, typed: steps.filter((s) => s.kind === 'type').length, route: steps.map((s) => s.label) });

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`journey: the Alchemy round trip for 20 Healing Pills, ${device}`, async ({ browser }) => {
    const s = shotSave();
    s.bank.minor_healing_pill = 0;
    s.bank.dew_lotus = 0;
    s.bank.spirit_grass = 400;
    // The batch being planned: Minor Healing Pills until 20 are held, keeping 5 of each herb.
    s.lastRecipe = { ...(s.lastRecipe ?? {}), alchemy: { actionId: 'brew_minor_healing', mode: 'until', qty: 20, keep: 5 } };
    const page = await open(browser, device, s);
    await nav(page, 'Alchemy');
    const c = counter(page);
    const queue = page.locator('details.work-queue').first();
    if (!(await queue.evaluate((d) => (d as HTMLDetailsElement).open))) await c.press(queue.locator('summary').first(), 'Queue (the fold)');
    const plan = page.locator('summary', { hasText: /^Plan this batch/ }).first().locator('xpath=..');
    if (!(await plan.evaluate((d) => (d as HTMLDetailsElement).open))) await c.press(plan.locator('summary').first(), 'Plan this batch');
    const before = {
      recipe: await page.getByLabel('Recipe to queue').inputValue(),
      mode: await page.getByLabel('How long').inputValue(),
      qty: await page.getByLabel(/^How many/).inputValue(),
      keep: await page.locator('[data-focus="queue-adder"] input[type="number"]').nth(1).inputValue(),
    };
    await c.press(page.getByRole('button', { name: /^Go to Morning Dew Lotus/ }).first(), 'Go to Morning Dew Lotus in Herb Gathering');
    const landed = await page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]').first().innerText();
    const target = page.locator('[data-focus="recipe:gather_dew_lotus"]').first();
    const cardInView = await target.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight;
    }).catch(() => false);
    await c.press(page.locator('main').getByRole('button', { name: /Morning Dew Lotus Lv/ }).first(), 'Morning Dew Lotus (the recipe card)');
    const action = await game<string>(page, 'g.state.action?.actionId ?? g.state.action?.type');
    const out = summary(c.steps);
    // Gather a little, so the count on return has something to be current about.
    await page.waitForTimeout(9000);
    const bar = page.getByRole('region', { name: 'Back to your plan' });
    const barText = await bar.innerText().catch(() => '');
    const back = counter(page);
    await back.press(bar.getByRole('button', { name: /^Back to / }), `Back (bar reads "${barText.replace(/\s+/g, ' ').trim()}")`);
    await page.waitForTimeout(800);
    const after = {
      page: await page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]').first().innerText(),
      recipe: await page.getByLabel('Recipe to queue').inputValue().catch(() => null),
      mode: await page.getByLabel('How long').inputValue().catch(() => null),
      qty: await page.getByLabel(/^How many/).inputValue().catch(() => null),
      keep: await page.locator('[data-focus="queue-adder"] input[type="number"]').nth(1).inputValue().catch(() => null),
      planOpen: await plan.evaluate((d) => (d as HTMLDetailsElement).open).catch(() => false),
      lotusLine: await page.getByText(/^Morning Dew Lotus: /).first().innerText().catch(() => null),
      lotusHeld: await game<number>(page, 'g.state.bank.dew_lotus ?? 0'),
      adderInView: await page.locator('[data-focus="queue-adder"]').first().evaluate((el) => {
        const r = el.getBoundingClientRect();
        return Math.round(r.top) + 'px from the top, ' + (r.top >= 0 && r.top < window.innerHeight ? 'in view' : 'out of view');
      }),
    };
    await shoot(page, `trip-${device}-back`);
    note(`alchemy-trip-${device}`, { out: { ...out, landedOn: landed.trim(), recipeCardInView: cardInView, action }, back: summary(back.steps), before, after });
    await page.context().close();
  });

  test(`journey: compare and equip a weapon in the ring, ${device}`, async ({ browser }) => {
    const s = shotSave();
    s.bank.star_iron_sword_fine = 1;
    const page = await open(browser, device, s);
    await nav(page, 'Storage Ring');
    const c = counter(page);
    await c.press(page.locator('[data-focus^="item:star_iron_sword"]').first(), 'Fine Star Iron Sword');
    const comparison = await page.getByText(/^Worn instead of your/).first().isVisible().catch(() => false);
    await c.press(page.getByRole('button', { name: 'Equip', exact: true }).first(), 'Equip');
    note(`ring-compare-equip-${device}`, { ...summary(c.steps), comparisonShown: comparison, weapon: await game(page, 'g.state.equipment.weapon') });
    await page.context().close();
  });

  test(`journey: speed sources from Cultivation, ${device}`, async ({ browser }) => {
    const page = await open(browser, device, shotSave());
    const c = counter(page);
    await c.press(page.getByRole('button', { name: /Where it comes from/ }).first(), 'Where it comes from');
    await page.waitForTimeout(900);
    const rows = page.locator('.statsum-rows').first();
    const box = await rows.boundingBox();
    note(`speed-${device}`, { ...summary(c.steps), rowsInView: !!box && box.y >= 0 && box.y < page.viewportSize()!.height });
    await page.context().close();
  });
}

// ── Finding 1: Hard reset under a double-tap, on a disposable cultivator ─────────────────────────

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`finding 1: Hard reset double-tap, ${device}`, async ({ browser }) => {
    const s = shotSave();
    s.player.name = 'Disposable Test Cultivator';
    const page = await open(browser, device, s);
    await nav(page, 'Settings');
    await page.getByRole('tab', { name: 'Saves' }).click();
    const reset = page.getByRole('button', { name: 'Reset game…' });
    await reset.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(400);
    const first = (await reset.boundingBox())!;
    const x = first.x + first.width / 2;
    const y = first.y + first.height / 2;
    if (device === 'phone') {
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(120);
      // What is under the finger now.
      const under = await page.evaluate(([px, py]) => (document.elementFromPoint(px, py) as HTMLElement | null)?.innerText ?? null, [x, y]);
      note('hard-reset-under-finger-phone', under);
      await page.touchscreen.tap(x, y);
    } else {
      await page.mouse.click(x, y);
      await page.waitForTimeout(120);
      note('hard-reset-under-pointer-desktop', await page.evaluate(([px, py]) => (document.elementFromPoint(px, py) as HTMLElement | null)?.innerText ?? null, [x, y]));
      await page.mouse.click(x, y);
    }
    await page.waitForTimeout(1500);
    const erased = await page.evaluate((k) => {
      const raw = localStorage.getItem(k);
      return !raw || !raw.includes('Disposable Test Cultivator');
    }, KEY);
    const onCreation = await page.getByRole('heading', { name: /Who Are You\?/ }).isVisible().catch(() => false);
    note(`hard-reset-double-${device}`, { erased, onCreation, focusAfterFirst: 'see source: the Reset button unmounts' });
    await shoot(page, `finding1-${device}-after-double`);
    await page.context().close();
  });
}
