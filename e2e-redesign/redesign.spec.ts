import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { fillCreation } from '../e2e/creation';
import { readStory } from '../e2e/story';

// The redesign's before-and-after (playwright.redesign.config.ts): three cultivators, the four
// screens of the slice on a desktop and a phone, and five journeys counted press by press.

const KEY = 'ascendant-dao:local:0';
const PHASE = process.env.REDESIGN_PHASE ?? 'before';
const OUT = `screenshots/redesign/${PHASE}`;
const FRESH = 'screenshots/redesign/fresh-save.json';
mkdirSync(OUT, { recursive: true });

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
type Device = 'desktop' | 'phone';
const SIZE: Record<Device, { width: number; height: number }> = { desktop: DESKTOP, phone: PHONE };

/** Today as the game keys it (engine/systems/time.ts localDateKey), so the dailies are not rolled over. */
function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * A cultivator some way in (the shared fixture), set up so every journey has something to do: two
 * jobs queued and paused, three dailies done and unclaimed, a pill tracked as a goal whose recipe is
 * short one herb, and a better weapon in the ring.
 */
function establishedSave(): Record<string, any> {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.lastUpdate = Date.now();
  s.action = { type: 'meditate' };
  s.activityQueue = [
    { kind: 'craft', actionId: 'brew_qi_gathering', qty: 30, made: 4 },
    { kind: 'craft', actionId: 'mine_copper', qty: 50, made: 0 },
  ];
  s.daily = { date: today(), fortune: 3, tasks: s.daily.tasks.map((t: any) => ({ ...t, base: -1e9, claimed: false })), drawn: true, streak: 4 };
  s.goals = [{ itemId: 'calm_qi_pill', qty: 20 }];
  s.bank.calm_qi_pill = 0;
  s.bank.dew_lotus = 0;
  s.bank.spirit_grass = 400;
  s.bank.iron_sword = 1;
  s.bank.star_iron_sword_fine = 1;
  s.story = { ...s.story, queue: [] };
  return s;
}

/** Far along, with a long name and the large numbers the late game brings. */
function lateSave(): Record<string, any> {
  const raw = readFileSync('dev-save-maxed.txt', 'utf8').trim();
  const s = JSON.parse(Buffer.from(raw, 'base64').toString());
  s.player.name = 'Shangguan Wanrou of the Nine-Fold Cloud-Piercing Sword Pavilion';
  s.lastUpdate = Date.now();
  s.action = { type: 'meditate' };
  s.spiritStones = 4.73e15;
  return s;
}

async function settle(page: Page) {
  // Every window that comes up over a save just opened: the absence, the story, a reveal.
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(700);
    const story = page.locator('.story-stage');
    if (await story.isVisible().catch(() => false)) {
      await readStory(page);
      continue;
    }
    const d = page.getByRole('dialog').filter({ hasNot: page.locator('.queue-drawer') });
    if (!(await d.first().isVisible().catch(() => false))) break;
    const btn = d.first().getByRole('button', { name: /^(Understood|Continue|Continue cultivating|Go on|Got it|Close|Not now|Skip the tour|Step outside)$/ });
    if (await btn.first().isVisible().catch(() => false)) await btn.first().click();
    else await page.keyboard.press('Escape');
  }
}

async function enter(page: Page, save: Record<string, any>, device: Device) {
  await page.setViewportSize(SIZE[device]);
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('redesign-seeded')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('redesign-seeded', '1');
    }
  }, [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeAttached({ timeout: 30_000 });
  await settle(page);
}

/** Make a brand-new cultivator through the real screens once, and keep the save it leaves. */
async function freshSave(page: Page): Promise<Record<string, any>> {
  if (existsSync(FRESH)) return JSON.parse(readFileSync(FRESH, 'utf8'));
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await readStory(page);
  const picker = page.getByRole('button', { name: /^Continue with/ });
  if (await picker.isVisible().catch(() => false)) await picker.click();
  await fillCreation(page, 'Mei Lin');
  await readStory(page);
  const tour = page.getByRole('button', { name: 'Skip the tour' });
  if (await tour.isVisible().catch(() => false)) await tour.click();
  await settle(page);
  // A minute of meditation, as a new player's first minute.
  await page.waitForTimeout(4000);
  const save = await page.evaluate((k) => localStorage.getItem(k), KEY);
  writeFileSync(FRESH, save!);
  await page.context().clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  return JSON.parse(save!);
}

/** A sidebar entry by its label, whatever level or mark follows it ("Combat 1"). */
function navButton(page: Page, name: string): Locator {
  // The labels here are plain words, nothing a pattern would read as anything else.
  const label = new RegExp(`^${name}(\\s|$)`);
  return page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label }).first();
}

async function openPage(page: Page, name: string) {
  // Tapped where it is, as a finger would: a locator's click scrolls a sticky top bar's button
  // "into view", which threw the page back to its top and spoiled the scroll being checked.
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) {
    const b = (await menu.boundingBox())!;
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await page.waitForTimeout(300);
    await navButton(page, name).dispatchEvent('click');
  } else await navButton(page, name).click();
  await page.waitForTimeout(600);
  await settle(page);
}

async function shoot(page: Page, name: string, full = false) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full, animations: 'disabled' });
}

// ── Screens ──────────────────────────────────────────────────────────────────────────────────────

const SCREENS: [string, string][] = [
  ['cultivation', 'Qi Cultivation'],
  ['overview', 'Overview'],
  ['bank', 'Storage Ring'],
];

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`screens: fresh, ${device}`, async ({ page }) => {
    const save = await freshSave(page);
    await enter(page, save, device);
    await shoot(page, `fresh-${device}-cultivation`);
    for (const [id, name] of SCREENS.slice(1)) {
      if ((await navButton(page, name).count()) === 0) continue;
      await openPage(page, name);
      await shoot(page, `fresh-${device}-${id}`);
    }
  });

  for (const [label, make] of [
    ['established', establishedSave],
    ['late', lateSave],
  ] as const) {
    test(`screens: ${label}, ${device}`, async ({ page }) => {
      await enter(page, make(), device);
      for (const [id, name] of SCREENS) {
        await openPage(page, name);
        await shoot(page, `${label}-${device}-${id}`);
        if (device === 'desktop') await shoot(page, `${label}-${device}-${id}-full`, true);
      }
      if (device === 'phone') {
        // The phone's Chronicle, opened.
        const log = page.getByRole('button', { name: /^(Chronicle|Open the chronicle)/ }).first();
        if (await log.isVisible().catch(() => false)) {
          await log.click();
          await shoot(page, `${label}-${device}-chronicle`);
        }
      }
    });
  }
}

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`screens: the three roads, ${device}`, async ({ page }) => {
    await enter(page, lateSave(), device);
    for (const [id, name] of [['physique', 'Body · Physique'], ['soul', 'Soul Cultivation']] as const) {
      await openPage(page, name);
      await shoot(page, `late-${device}-${id}`);
    }
    // Body, from the Soul page's switcher: one press.
    await page.getByRole('navigation', { name: 'Cultivation roads' }).getByRole('button', { name: /^Body/ }).click();
    await expect(page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]').first()).toContainText('Physique');
  });
}

test('measure: the top bar', async ({ browser }) => {
  const out: Record<string, unknown> = {};
  for (const [label, make] of [['established', establishedSave], ['late', lateSave]] as const) {
    for (const width of [1280, 1440, 1920]) {
      const page = await browser.newPage();
      await enter(page, make(), 'desktop');
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(500);
      out[`${label}-${width}`] = await page.evaluate(() => {
        const bar = document.querySelector('.topbar') as HTMLElement;
        // The story, the search and the activity sit in a box that is no box on a desktop (.topbar-doing): list what is in it.
        const parts = [...bar.children].flatMap((c) => (getComputedStyle(c).display === 'contents' ? [...c.children] : [c]));
        const kids = parts.map((c) => { const r = (c as HTMLElement).getBoundingClientRect(); return `${(c as HTMLElement).className || c.tagName}: ${Math.round(r.width)}w @y${Math.round(r.top)}`; });
        return { height: Math.round(bar.getBoundingClientRect().height), barWidth: Math.round(bar.clientWidth), kids };
      });
      if (width === 1440) await shoot(page, `${label}-desktop-topbar`);
      await page.close();
    }
  }
  note('topbar', out);
});

// ── Journeys ─────────────────────────────────────────────────────────────────────────────────────

interface Step {
  kind: 'press' | 'type' | 'scroll';
  label: string;
}

/** Counts a journey: every press, every scroll it took to bring a control into view, every key typed. */
class Route {
  steps: Step[] = [];
  scrollPx = 0;
  constructor(private page: Page) {}
  /** Press a control, counting the scroll first if it was out of view. */
  async press(target: Locator, label: string) {
    await target.waitFor({ state: 'attached' });
    const box = await target.boundingBox();
    const vh = this.page.viewportSize()!.height;
    if (!box || box.y < 0 || box.y + box.height > vh) {
      const before = await this.scrollTop();
      await target.scrollIntoViewIfNeeded();
      const moved = Math.abs((await this.scrollTop()) - before);
      if (moved > 0) {
        this.steps.push({ kind: 'scroll', label: `scroll ${Math.round(moved)}px to "${label}"` });
        this.scrollPx += moved;
      }
    }
    await target.click();
    this.steps.push({ kind: 'press', label });
    await this.page.waitForTimeout(500);
  }
  /** A key standing in for a tap (counted as a press). */
  async key(key: string, label: string) {
    await this.page.keyboard.press(key);
    this.steps.push({ kind: 'press', label });
    await this.page.waitForTimeout(400);
  }
  async type(target: Locator, text: string, label: string) {
    await target.fill(text);
    this.steps.push({ kind: 'type', label: `${label}: "${text}"` });
  }
  async scrollTop(): Promise<number> {
    return this.page.evaluate(() => {
      const main = document.querySelector('main.main') as HTMLElement | null;
      const app = document.querySelector('.app') as HTMLElement | null;
      return (main?.scrollTop ?? 0) + (app?.scrollTop ?? 0) + window.scrollY;
    });
  }
  get presses() {
    return this.steps.filter((s) => s.kind === 'press').length;
  }
  get scrolls() {
    return this.steps.filter((s) => s.kind === 'scroll').length;
  }
  get typed() {
    return this.steps.filter((s) => s.kind === 'type').length;
  }
}

const ROUTES_FILE = `${OUT}/routes.json`;
function record(row: Record<string, unknown>) {
  const all = existsSync(ROUTES_FILE) ? (JSON.parse(readFileSync(ROUTES_FILE, 'utf8')) as Record<string, unknown>[]) : [];
  const rest = all.filter((r) => !(r.journey === row.journey && r.device === row.device && r.leg === row.leg));
  writeFileSync(ROUTES_FILE, JSON.stringify([...rest, row], null, 2));
}

/** Press a sidebar entry, opening the phone's menu first when it is shut (counted). */
async function sidebar(page: Page, r: Route, name: string) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await r.press(menu, 'Open menu (☰)');
  await r.press(navButton(page, name), name);
}

/** The game as the dev build exposes it, for reading the result. */
async function gameState<T>(page: Page, read: string): Promise<T> {
  return page.evaluate((src) => new Function('g', `return (${src})`)((window as any).__game), read) as Promise<T>;
}

async function startAt(page: Page, device: Device, name: string) {
  await enter(page, establishedSave(), device);
  await openPage(page, name);
  await page.evaluate(() => {
    (document.querySelector('main.main') as HTMLElement | null)?.scrollTo(0, 0);
    (document.querySelector('.app') as HTMLElement | null)?.scrollTo(0, 0);
  });
}

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`journey 1, resume the paused queue from Combat, ${device}`, async ({ page }) => {
    await startAt(page, device, 'Combat');
    const r = new Route(page);
    // A Resume verb in sight, if the screen has one; else the queue's drawer and its Resume.
    const direct = page.getByRole('button', { name: /^Resume the queue/ }).first();
    if (await direct.isVisible().catch(() => false)) await r.press(direct, 'Resume queue (top bar)');
    else {
      await r.press(page.getByRole('button', { name: /^Queue: / }).first(), 'Queue (📜 2) in the top bar');
      await r.press(page.getByRole('button', { name: 'Resume the queue' }).first(), 'Resume the queue');
    }
    const action = await gameState<string>(page, 'g.state.action?.type + ":" + (g.state.action?.actionId ?? "")');
    record({ journey: 1, device, start: 'Combat', steps: r.steps, presses: r.presses, scrolls: r.scrolls, scrollPx: Math.round(r.scrollPx), typed: r.typed, result: `action ${action}` });
    expect(action).toContain('skill');
  });

  test(`journey 2, claim the ready dailies from Cultivation, ${device}`, async ({ page }) => {
    await startAt(page, device, 'Qi Cultivation');
    const r = new Route(page);
    const direct = page.getByRole('button', { name: /^Claim (it|all \d+)$/ }).first();
    if (!(await direct.isVisible().catch(() => false))) await sidebar(page, r, 'Overview');
    await r.press(page.getByRole('button', { name: /^Claim (it|all \d+)$/ }).first(), 'Claim all 3');
    const claimed = await gameState<number>(page, 'g.state.daily.tasks.filter((t) => t.claimed).length');
    record({ journey: 2, device, start: 'Qi Cultivation', steps: r.steps, presses: r.presses, scrolls: r.scrolls, scrollPx: Math.round(r.scrollPx), typed: r.typed, result: `${claimed} of 3 dailies claimed` });
    expect(claimed).toBe(3);
  });

  test(`journey 3, find the sources of cultivation speed from Overview, ${device}`, async ({ page }) => {
    await startAt(page, device, 'Overview');
    const r = new Route(page);
    const direct = page.getByRole('button', { name: /^Where the speed comes from/ }).first();
    if (await direct.isVisible().catch(() => false)) await r.press(direct, 'Where the speed comes from');
    else await sidebar(page, r, 'Qi Cultivation');
    await page.waitForTimeout(800);
    // The breakdown's fold, pressed only if the way here did not already open it.
    const fold = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Cultivation speed breakdown' }) }).first();
    if (!(await fold.evaluate((d) => (d as HTMLDetailsElement).open))) await r.press(fold.locator('summary').first(), 'Cultivation speed breakdown');
    // The sum's rows, each source by name, folded once more inside the breakdown.
    const rows = page.locator('.statsum-rows').first();
    if (!(await rows.isVisible().catch(() => false))) await r.press(page.locator('details.statsum > summary').first(), (await page.locator('details.statsum > summary').first().textContent())?.trim() ?? 'How it adds up');
    const shown = rows;
    await expect(shown).toBeVisible();
    const box = await shown.boundingBox();
    const inView = !!box && box.y >= 0 && box.y < page.viewportSize()!.height;
    record({ journey: 3, device, start: 'Overview', steps: r.steps, presses: r.presses, scrolls: r.scrolls, scrollPx: Math.round(r.scrollPx), typed: r.typed, result: `speed sources shown${inView ? ', in view' : ', below the fold'}` });
  });

  test(`journey 4, gather the herb a tracked recipe lacks, then return, ${device}`, async ({ page }) => {
    await startAt(page, device, 'Overview');
    const r = new Route(page);
    // The goal's own action: in the sidebar (a drawer on a phone), or on the Overview.
    const onPage = page.locator('main').getByRole('button', { name: /^(Plan the last|Plan \d+)/ }).first();
    if (await onPage.isVisible().catch(() => false)) await r.press(onPage, (await onPage.textContent())!.trim());
    else {
      const menu = page.getByRole('button', { name: 'Open menu' });
      if (await menu.isVisible()) await r.press(menu, 'Open menu (☰)');
      await r.press(page.getByRole('button', { name: /^Plan the last 20 on Calm Qi Pill/ }).first(), 'Plan 20 (sidebar goal)');
      // The drawer left open over the page it went to: it has to be shut by hand.
      if ((await page.locator('.app.nav-open').count()) > 0) await r.key('Escape', 'Shut the menu (Escape, or a tap beside the drawer)');
    }
    const plan = page.locator('details').filter({ hasText: 'Plan this batch' }).first();
    if (!(await plan.evaluate((d) => (d as HTMLDetailsElement).open).catch(() => true))) await r.press(plan.locator('summary'), 'Plan this batch');
    const go = plan.getByRole('button', { name: /^(Go:|Go to Morning Dew Lotus)/ }).first();
    await r.press(go, `${(await go.textContent())!.trim()} (${await go.getAttribute('aria-label')})`);
    const start = page.locator('main').getByRole('button', { name: /Morning Dew Lotus Lv/ }).first();
    await r.press(start, 'Morning Dew Lotus (the recipe card)');
    const action = await gameState<string>(page, 'g.state.action?.actionId ?? g.state.action?.type');
    record({ journey: 4, leg: 'start gathering', device, start: 'Overview', steps: r.steps, presses: r.presses, scrolls: r.scrolls, scrollPx: Math.round(r.scrollPx), typed: r.typed, result: `action ${action}` });
    expect(action).toBe('gather_dew_lotus');

    const back = new Route(page);
    await back.press(page.getByRole('region', { name: 'Back to your plan' }).getByRole('button', { name: /^Back to / }), 'Back');
    const here = await page.getByRole('navigation', { name: 'Sections' }).locator('[aria-current="page"]').first().textContent();
    const restored = await page.locator('details').filter({ hasText: 'Plan this batch' }).first().isVisible().catch(() => false);
    record({ journey: 4, leg: 'return to recipe', device, start: 'Herb Gathering', steps: back.steps, presses: back.presses, scrolls: back.scrolls, scrollPx: Math.round(back.scrollPx), typed: back.typed, result: `on ${here?.trim()}, plan ${restored ? 'open again' : 'not shown'}` });
  });

  test(`journey 5, equip a weapon from the Storage Ring, ${device}`, async ({ page }) => {
    await startAt(page, device, 'Qi Cultivation');
    const r = new Route(page);
    await sidebar(page, r, 'Storage Ring');
    // An Equip beside the sword where the ring offers one; else the sword in the ring, then Equip.
    const direct = page.getByRole('button', { name: 'Equip Fine Star Iron Sword' }).first();
    if (await direct.isVisible().catch(() => false)) await r.press(direct, 'Equip (Better than what you wear: Fine Star Iron Sword)');
    else {
      await r.press(page.locator('[data-focus^="item:star_iron_sword"]').first(), 'Fine Star Iron Sword');
      await r.press(page.getByRole('button', { name: 'Equip', exact: true }).first(), 'Equip');
    }
    const weapon = await gameState<string>(page, 'g.state.equipment.weapon');
    record({ journey: 5, device, start: 'Qi Cultivation', steps: r.steps, presses: r.presses, scrolls: r.scrolls, scrollPx: Math.round(r.scrollPx), typed: r.typed, result: `weapon ${weapon}` });
    expect(weapon).toBe('star_iron_sword_fine');
  });
}

// ── Checks (after only: they test what the redesign promises) ───────────────────────────────────

const CHECKS_FILE = `${OUT}/checks.json`;
function note(name: string, result: unknown) {
  const all = existsSync(CHECKS_FILE) ? (JSON.parse(readFileSync(CHECKS_FILE, 'utf8')) as Record<string, unknown>) : {};
  all[name] = result;
  writeFileSync(CHECKS_FILE, JSON.stringify(all, null, 2));
}

/** Where each element sits now, by selector. */
async function boxes(page: Page, sels: string[]) {
  const out: Record<string, number[] | null> = {};
  for (const sel of sels) {
    const b = await page.locator(sel).first().boundingBox();
    out[sel] = b ? [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] : null;
  }
  return out;
}

for (const device of ['desktop', 'phone'] as Device[]) {
  test(`check: nothing moves as the game ticks, ${device}`, async ({ page }) => {
    test.skip(PHASE !== 'after');
    await enter(page, lateSave(), device);
    await page.evaluate(() => {
      (window as any).__shift = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) (window as any).__shift += e.value;
      }).observe({ type: 'layout-shift', buffered: false });
    });
    const result: Record<string, unknown> = {};
    for (const [id, name, sels] of [
      ['cultivation', 'Qi Cultivation', ['#cult-title', '.cult-road', '.cult-figure', '.cult-decision', '.cult-base']],
      ['overview', 'Overview', ['#ov-now', '#ov-waiting', '#ov-next']],
      ['bank', 'Storage Ring', ['.ring-tools', '.bank-grid', '.ring-filters']],
    ] as [string, string, string[]][]) {
      await openPage(page, name);
      await page.waitForTimeout(1500);
      await page.evaluate(() => ((window as any).__shift = 0));
      const a = await boxes(page, sels);
      await page.waitForTimeout(6000);
      const b = await boxes(page, sels);
      const shift = await page.evaluate(() => (window as any).__shift as number);
      const moved = sels.filter((x) => JSON.stringify(a[x]) !== JSON.stringify(b[x]));
      result[id] = { layoutShift: Math.round(shift * 10000) / 10000, moved };
    }
    note(`ticks-${device}`, result);
  });

  test(`check: the ring keeps its place across a trip away, ${device}`, async ({ page }) => {
    test.skip(PHASE !== 'after');
    await enter(page, lateSave(), device);
    await openPage(page, 'Storage Ring');
    await page.getByRole('group', { name: 'Kinds of item' }).getByRole('button', { name: 'Herbs' }).click();
    await page.getByRole('searchbox', { name: 'Search' }).fill('grass');
    await page.locator('.bank-slot').first().click();
    const chosen = await page.locator('.ring-detail h2').first().textContent();
    if (device === 'phone') await page.getByRole('button', { name: 'Close the item' }).click();
    // Scroll the page down a little, as a hunt through the ring would.
    await page.evaluate(() => {
      const m = document.querySelector('main.main') as HTMLElement;
      const scroller = getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement) : m;
      scroller.scrollTop = 300;
    });
    await page.waitForTimeout(300);
    const scrolledTo = await page.evaluate(() => {
      const m = document.querySelector('main.main') as HTMLElement;
      const scroller = getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement) : m;
      return scroller.scrollTop;
    });
    await openPage(page, 'Overview');
    await openPage(page, 'Storage Ring');
    await page.waitForTimeout(400);
    const after = {
      filter: await page.getByRole('group', { name: 'Kinds of item' }).locator('[aria-pressed="true"]').textContent(),
      search: await page.getByRole('searchbox', { name: 'Search' }).inputValue(),
      chosen: await page.locator('.ring-detail h2').first().textContent().catch(() => null),
      scroll: await page.evaluate(() => {
        const m = document.querySelector('main.main') as HTMLElement;
        const scroller = getComputedStyle(m).overflowY === 'visible' ? (m.closest('.app') as HTMLElement) : m;
        return scroller.scrollTop;
      }),
    };
    note(`ring-return-${device}`, { before: { filter: 'Herbs', search: 'grass', chosen, scroll: scrolledTo }, after });
    expect(after.filter).toBe('Herbs');
    expect(after.search).toBe('grass');
    expect(after.chosen).toBe(chosen);
    expect(Math.abs(after.scroll - scrolledTo)).toBeLessThan(4);
  });

  test(`check: keyboard and the Chronicle, ${device}`, async ({ page }) => {
    test.skip(PHASE !== 'after');
    await enter(page, establishedSave(), device);
    const result: Record<string, unknown> = {};
    if (device === 'desktop') {
      // The line opens the drawer, the drawer takes focus, Escape shuts it and focus goes back.
      const line = page.getByRole('button', { name: /Open the Chronicle/ });
      await line.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      result.drawerFocused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      result.focusBack = await page.evaluate(() => document.activeElement?.className);
      result.drawerShut = await page.locator('.app.log-open').count() === 0;
      // Keep it beside the page, then back to one line: the player's choice, kept in settings.
      await line.click();
      await page.getByRole('button', { name: 'Keep beside the page' }).click();
      result.column = await page.evaluate(() => JSON.parse(localStorage.getItem('ascendant-dao:settings:v1') ?? '{}').chronicleView);
      await page.getByRole('button', { name: 'One line' }).click();
      result.backToLine = await page.evaluate(() => JSON.parse(localStorage.getItem('ascendant-dao:settings:v1') ?? '{}').chronicleView);
    }
    // The Cultivation seat in tab order: what the Tab key reaches first in the page.
    await openPage(page, 'Qi Cultivation');
    await page.locator('main.main').focus();
    const order: string[] = [];
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      order.push(await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        const ring = el ? getComputedStyle(el).outlineStyle !== 'none' || getComputedStyle(el).boxShadow !== 'none' : false;
        return `${el?.tagName.toLowerCase()}:${(el?.getAttribute('aria-label') ?? el?.textContent ?? '').trim().slice(0, 40)}${ring ? '' : ' (NO VISIBLE RING)'}`;
      }));
    }
    result.cultivationTabOrder = order;
    // The ring's chosen item by keyboard: Enter on a slot, then on a phone Escape shuts the sheet.
    await openPage(page, 'Storage Ring');
    await page.locator('.bank-slot').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    result.ringChosen = await page.locator('.ring-detail h2').first().textContent();
    result.ringFocus = await page.evaluate(() => document.activeElement?.tagName);
    if (device === 'phone') {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      result.sheetShut = (await page.locator('.ring-detail.sheet-open').count()) === 0;
      result.focusBackToSlot = await page.evaluate(() => document.activeElement?.classList.contains('bank-slot'));
    }
    note(`keyboard-${device}`, result);
  });

  test(`check: the Chronicle choice in Settings, ${device}`, async ({ page }) => {
    test.skip(PHASE !== 'after' || device !== 'desktop');
    await enter(page, establishedSave(), device);
    await openPage(page, 'Settings');
    await page.getByRole('tab', { name: 'Appearance' }).click();
    const box = page.getByRole('checkbox', { name: /Keep the Chronicle beside the page/ });
    await box.scrollIntoViewIfNeeded();
    const result: Record<string, unknown> = { startsTicked: await box.isChecked() };
    await shoot(page, 'settings-chronicle-off');
    await box.check();
    result.column = await page.locator('.app.log-column').count();
    result.columnShowing = await page.locator('.log-panel').isVisible();
    await shoot(page, 'settings-chronicle-on');
    await box.uncheck();
    result.line = await page.locator('.app.log-line').count();
    result.lineShowing = await page.locator('.chronicle-line').isVisible();
    note('settings-chronicle', result);
    expect(result).toMatchObject({ startsTicked: false, column: 1, columnShowing: true, line: 1, lineShowing: true });
  });

  test(`check: reduced motion, ${device}`, async ({ page }) => {
    test.skip(PHASE !== 'after');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await enter(page, establishedSave(), device);
    await openPage(page, 'Storage Ring');
    await page.locator('.bank-slot').first().click();
    const ring = await page.locator('.ring-detail').evaluate((el) => getComputedStyle(el).transitionDuration);
    const log = await page.locator('.log-panel').evaluate((el) => getComputedStyle(el).transitionDuration);
    const pageEnter = await page.locator('.page-enter').evaluate((el) => getComputedStyle(el).animationName);
    await shoot(page, `reduced-motion-${device}-bank`);
    note(`reduced-motion-${device}`, { ringDetailTransition: ring, chronicleTransition: log, pageEntrance: pageEnter });
  });
}
