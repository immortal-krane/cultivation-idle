import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// The Cultivation page after the design review of 2026-11-13: the parts that sit behind a click
// (the storm, the chance breakdown, route and pace), which axe cannot see until they are open, and
// the controls that changed how they answer (Force advance asks twice, turbulence offers a slower pace).

const KEY = 'ascendant-dao:local:0';
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

type Save = {
  lastUpdate: number;
  action: unknown;
  player: { stage: number; cultivation: number };
  circulation: { phase: string; stability: number; turbulence: number; pace: string };
};

/** The page-walker's cultivator (peak of Spirit Severing, settled), changed by `edit` before the game loads it. */
async function open(page: Page, edit: (s: Save) => void = () => {}) {
  const save = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8')) as Save;
  save.lastUpdate = Date.now();
  edit(save);
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(save)] as const);
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 3; i++) {
    const d = page.getByRole('dialog');
    if (!(await d.isVisible().catch(() => false))) break;
    await d.getByRole('button').last().click();
  }
  await expect(page.getByRole('region', { name: 'Cultivation progress' })).toBeVisible();
}

async function audit(page: Page, context: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}x ${v.nodes[0]?.target.join(' ')}`), `${context} has accessibility violations`).toEqual([]);
}

test.describe('the Cultivation page', () => {
  test.describe.configure({ timeout: 120_000 });

  test('leads to the breakthrough from the top, and passes WCAG with every fold open', async ({ page }) => {
    // Every Dao at the level Void Refinement asks for, so nothing but the full base stands between.
    await open(page, (s) => {
      for (const d of Object.values((s as unknown as { daos: Record<string, { level: number }> }).daos)) d.level = Math.max(d.level, 7);
    });
    // The strip says the breakthrough is open, and its button hands focus to the panel's heading.
    const strip = page.getByRole('region', { name: 'Cultivation progress' });
    await expect(strip).toContainText(/breakthrough to .+ is open/);
    await strip.getByRole('button', { name: 'Prepare the breakthrough' }).click();
    await expect(page.locator('#breakthrough-heading')).toBeFocused();
    await expect(page.getByRole('button', { name: 'Attempt breakthrough' })).toBeVisible();

    // Every fold on the page opened, the way a player would: by its summary.
    const summaries = page.locator('.cultivation-page details:not([open]) > summary');
    for (let n = await summaries.count(); n > 0; n = await summaries.count()) {
      const first = summaries.first();
      if (!(await first.isVisible())) {
        // A fold hidden at this level of detail: opened in place so it is audited all the same.
        await first.evaluate((el) => (el.parentElement as HTMLDetailsElement).setAttribute('open', ''));
        continue;
      }
      await first.click();
    }
    await expect(page.locator('.tribulation-fold')).toHaveAttribute('open', '');
    // What the storm's bolts would refine, said before it (fair-play audit F1).
    await expect(page.locator('.tribulation-fold')).toContainText(/Lightning Refinement\s*a stack for every bolt you stand through, up to \d+/);
    await expect(page.getByRole('group', { name: 'Pace' })).toBeVisible();
    await audit(page, 'Cultivation page, every fold open');
  });

  test('a full base with a Dao still short does not call the breakthrough open', async ({ page }) => {
    // The page-walker's highest Dao is below the level 7 Void Refinement asks for (2026-11-25: the
    // strip said "is open" while the top bar named the Dao still to reach).
    await open(page);
    const strip = page.getByRole('region', { name: 'Cultivation progress' });
    await expect(strip).not.toContainText(/is open/);
    await expect(strip).toContainText(/The base is full\. Before .+: Any Dao at insight level 7/);
    // The preparation is still a press away, and says the same where the attempt is made.
    await strip.getByRole('button', { name: 'Prepare the breakthrough' }).click();
    await expect(page.locator('#breakthrough-heading')).toBeFocused();
    await expect(page.locator('.cultivation-column')).toContainText('Any Dao at insight level 7');
  });

  test('asks twice before forcing a stage on an unsteady base', async ({ page }) => {
    await open(page, (s) => {
      // Not meditating, so the base holds still: at 100 it would advance on its own and the button go.
      s.action = null;
      s.player.stage = 1;
      s.circulation.phase = 'stabilize';
      s.circulation.stability = 60;
      s.circulation.turbulence = 0;
    });
    const flaws = page.getByText(/^Foundation Flaws: \d+$/);
    await expect(flaws).toHaveText('Foundation Flaws: 0');

    await page.getByRole('button', { name: 'Force advance (+1 flaw)' }).click();
    const confirm = page.getByRole('button', { name: 'Confirm: +1 permanent flaw' });
    await expect(confirm).toBeVisible();
    // The same button asks and confirms, so a keyboard's focus stays where the press was.
    await expect(confirm).toBeFocused();
    await expect(flaws).toHaveText('Foundation Flaws: 0');

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Force advance (+1 flaw)' })).toBeVisible();
    await expect(flaws).toHaveText('Foundation Flaws: 0');

    await page.getByRole('button', { name: 'Force advance (+1 flaw)' }).click();
    await page.getByRole('button', { name: 'Confirm: +1 permanent flaw' }).click();
    await expect(flaws).toHaveText('Foundation Flaws: 1');
  });

  // The box scrolls sideways, which clips what rises past it: the diamond's point and the ring were cut flat.
  test('shows the whole of the gate diamond and the ring round the stage', async ({ page }) => {
    await open(page);
    const gap = await page.locator('.cult-steps').evaluate((box) => Math.min(...[...box.querySelectorAll('.cult-dot')].map((d) => d.getBoundingClientRect().top)) - box.getBoundingClientRect().top);
    // The ring is a 4px shadow outside the dot's own box.
    expect(gap).toBeGreaterThanOrEqual(1);
    const here = await page.locator('.cult-steps').evaluate((box) => box.querySelector('.here .cult-dot')!.getBoundingClientRect().top - box.getBoundingClientRect().top);
    expect(here).toBeGreaterThanOrEqual(4);
  });

  // Each part's name and share sat inside a wrapper the grid could not see through, so every second row read backwards.
  test('a gate under assault lists each part of its chance, names on the left and shares on the right', async ({ page }) => {
    // The parts are for the fullest level of detail.
    await page.addInitScript(() => localStorage.setItem('ascendant-dao:settings:v1', JSON.stringify({ detail: 3, detailChosen: true })));
    await open(page, (s) => {
      (s as unknown as { gates: { assault: unknown } }).gates.assault = { target: 'weilu', pressure: 10 };
    });
    await page.evaluate(() => (document.querySelector('.app.nav-open') ? null : (document.querySelector('[aria-label="Open menu"]') as HTMLElement | null)?.click()));
    await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: /^Meridians/ }).click();
    const list = page.locator('#main .kv').filter({ hasText: 'Luck (' }).first();
    await expect(list).toBeVisible();
    const aligns = await list.evaluate((el) => [...el.children].map((c) => getComputedStyle(c).textAlign));
    expect(aligns.length).toBeGreaterThanOrEqual(4);
    aligns.forEach((a, i) => expect(a, `cell ${i}`).toBe(i % 2 ? 'right' : 'start'));
  });

  test('rings the acupoint a resonant press lands on', async ({ page }) => {
    await open(page);
    const point = await page.locator('.bodymap .acupoint.open[data-point]').first().getAttribute('data-point');
    expect(point).toBeTruthy();
    // A resonance handed to the page the way game.guide() records one, since no test can time a press
    // to the pulse. Stamped a little ahead, so a slow machine's render still falls inside the moment.
    await page.evaluate((p) => {
      const g = (window as unknown as { game: { lastGuide: unknown; emit(): void } }).game;
      g.lastGuide = { result: 'resonance', at: Date.now() + 2000, point: p };
      g.emit();
    }, point);
    await expect(page.locator(`.bodymap .acupoint[data-point="${point}"] .resonance-flash`)).toHaveCount(1);
    await expect(page.locator('.bodymap .resonance-flash')).toHaveCount(1);
  });

  test('keeps the body art still while you are not meditating', async ({ page }) => {
    await open(page, (s) => {
      s.action = null;
    });
    const moving = page.locator('.bodymap .dt-spin, .bodymap .dt-breathe, .bodymap .dt-float').first();
    await expect(moving).toHaveCount(1);
    expect(await moving.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
    await page.getByRole('button', { name: 'Enter meditation' }).click();
    await expect.poll(() => moving.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('running');
  });

  test('offers a gentler pace from the turbulence warning, with the pace in view (roadmap stage 40)', async ({ page }) => {
    await open(page, (s) => {
      s.player.stage = 1;
      s.player.cultivation = 0;
      s.circulation.phase = 'accumulate';
      s.circulation.stability = 0;
      s.circulation.turbulence = 75;
      s.circulation.pace = 'forceful';
    });
    const pace = page.getByRole('group', { name: 'Pace' });
    await expect(pace.getByRole('button', { name: 'Forceful' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Slow to Steady' }).click();
    await expect(pace.getByRole('button', { name: 'Steady' })).toHaveAttribute('aria-pressed', 'true');
  });

  // The owner's phone, 2026-12-07: a "Meditating" word floated over the figure's caption, and the
  // stage strip cut its stage names off at the screen's edge with nothing to say it scrolls.
  test('while meditating no corner word covers the page, and a stage strip wider than the screen fades where it hides more', async ({ page }) => {
    await open(page, (s) => {
      s.action = { type: 'meditate' };
    });
    // The edge is still drawn; the top bar names what you are doing, so the edge needs no word.
    await expect(page.locator('.screen-edge-calm')).toHaveCount(1);
    await expect(page.locator('.screen-edge-word')).toHaveCount(0);
    const steps = page.getByRole('list', { name: /^The road through / });
    const wider = await steps.evaluate((el) => el.scrollWidth > el.clientWidth + 4);
    if (wider) await expect(steps).toHaveAttribute('data-more', /^(start|end|both)$/);
    else await expect(steps).toHaveAttribute('data-more', 'none');
  });
});
