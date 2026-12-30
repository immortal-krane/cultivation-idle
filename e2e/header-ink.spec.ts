import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import sharp from 'sharp';
import { UNLOCKS } from '../src/data/unlocks';

// The words at the top of a page sit on ink, whatever the painting behind them does.
//
// A page's header (components.tsx, PageHeader) is a band of its painting with the title and its line
// laid over it. On a desktop the painting is darkened from the left and the words keep to that side.
// On a phone the same words run nearly the full width, out onto the painting's own light: an outside
// audit (AD-0082, 2026-11-26) measured the line at 2.4:1 over a third of its area on The Martial
// Stage, and four more pages under 4.5:1.
//
// So this photographs the band of every page that has a painting, with the words taken away, and
// compares each pixel under where they stood with the colour they are written in. The words' own
// shadow is taken away with them: the ink has to carry the words by itself, which is the stricter
// reading (a shadow only ever darkens).

const KEY = 'ascendant-dao:local:0';
const SETTINGS = 'ascendant-dao:settings:v1';
/** WCAG 2.1 AA: 4.5 to 1 for the line, 3 to 1 for the large title. */
const LINE_MIN = 4.5;
const TITLE_MIN = 3;
/** "No more than a sliver": the share of the area under the line that may fall short. */
const SLIVER = 0.005;

function save(): string {
  const s = JSON.parse(readFileSync('e2e/.shot-save.json', 'utf8'));
  s.action = null;
  s.lastUpdate = Date.now();
  const keys = UNLOCKS.map((u) => u.key);
  s.tutorial = { announced: keys, seen: keys, opened: true, seeded: true, off: true };
  return JSON.stringify(s);
}

async function enter(page: Page, settings: Record<string, unknown> = {}) {
  await page.addInitScript(
    ([k, v, sk, sv]) => {
      localStorage.setItem(k, v);
      localStorage.setItem(sk, sv);
    },
    [KEY, save(), SETTINGS, JSON.stringify({ detail: 3, detailChosen: true, muted: true, visualEffects: false, ...settings })] as const,
  );
  await page.goto('/');
  const local = page.getByRole('button', { name: /^(Continue|Begin your journey)$/ });
  if (await local.isVisible().catch(() => false)) await local.click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible({ timeout: 30_000 });
  for (let i = 0; i < 5; i++) {
    await page.waitForTimeout(300);
    const dialog = page.getByRole('dialog');
    if (!(await dialog.isVisible().catch(() => false))) break;
    await dialog.getByRole('button', { name: /Close|Continue/ }).first().click();
  }
}

async function openMenu(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  if ((await page.locator('.app.nav-open').count()) === 0 && (await menu.isVisible())) await menu.click();
}

async function sections(page: Page): Promise<string[]> {
  await openMenu(page);
  const labels = await page.getByRole('navigation', { name: 'Sections' }).locator('.nav-item').allInnerTexts();
  return labels.map((t) => t.split(/\r?\n/)[0].trim()).filter(Boolean);
}

/** Open a page from the sidebar, and wait for its own header (if it has one) to replace the last. */
async function open(page: Page, label: string, lastTitle: string): Promise<string> {
  await openMenu(page);
  await page.getByRole('navigation', { name: 'Sections' }).getByRole('button', { name: label, exact: false }).first().click();
  const title = page.locator('#main .page-banner-title h1');
  // Until the page is drawn there is no header, or still the last page's. (A page with no header of
  // this kind, the Cultivation seat for one, waits the second out.)
  await expect
    .poll(async () => ((await title.count()) ? await title.first().innerText() : ''), { timeout: 1_000, intervals: [50, 100, 200] })
    .not.toBe(lastTitle)
    .catch(() => {});
  return (await title.count()) ? title.first().innerText() : '';
}

type Box = { x: number; y: number; w: number; h: number };

/** Where the header's words are drawn, line by line, and the colours they are written in. */
async function words(page: Page) {
  return page.evaluate(() => {
    const band = document.querySelector('#main .page-banner.has-art');
    if (!band) return null;
    const b = band.getBoundingClientRect();
    const boxes = (el: Element | null) => {
      if (!el) return [];
      const range = document.createRange();
      range.selectNodeContents(el);
      return [...range.getClientRects()]
        .filter((r) => r.width > 1 && r.height > 1)
        .map((r) => ({ x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }));
    };
    const h1 = band.querySelector('.page-banner-title h1');
    const sub = band.querySelector('.page-banner-sub');
    return {
      width: b.width,
      title: boxes(h1),
      line: boxes(sub),
      titleColour: h1 ? getComputedStyle(h1).color : '',
      lineColour: sub ? getComputedStyle(sub).color : '',
    };
  });
}

const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const luminance = (r: number, g: number, b: number) => 0.2126 * channel(r / 255) + 0.7152 * channel(g / 255) + 0.0722 * channel(b / 255);
const rgb = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number) as [number, number, number];

/**
 * The contrast of a text colour against every pixel under some boxes of a picture: the share of
 * them under `min`, and the contrast at the worst tenth.
 */
function under(pixels: Buffer, width: number, height: number, channels: number, boxes: Box[], colour: string, min: number) {
  const text = luminance(...rgb(colour));
  const seen = new Uint8Array(width * height);
  const ratios: number[] = [];
  for (const box of boxes) {
    for (let y = Math.max(0, Math.floor(box.y)); y < Math.min(height, Math.ceil(box.y + box.h)); y++) {
      for (let x = Math.max(0, Math.floor(box.x)); x < Math.min(width, Math.ceil(box.x + box.w)); x++) {
        if (seen[y * width + x]) continue;
        seen[y * width + x] = 1;
        const i = (y * width + x) * channels;
        const ground = luminance(pixels[i], pixels[i + 1], pixels[i + 2]);
        ratios.push((Math.max(text, ground) + 0.05) / (Math.min(text, ground) + 0.05));
      }
    }
  }
  if (!ratios.length) return { short: 0, worstTenth: Infinity };
  ratios.sort((a, b) => a - b);
  return { short: ratios.filter((r) => r < min).length / ratios.length, worstTenth: ratios[Math.floor(ratios.length / 10)] };
}

/** Walk the pages (all of them, or the ones named); return how many had a painted header, and what was wrong with any of them. */
async function walk(page: Page, only?: readonly string[]): Promise<{ painted: number; faults: string[] }> {
  const faults: string[] = [];
  let painted = 0;
  let last = '';
  // The words leave, and their boxes stay where they were.
  await page.addStyleTag({ content: '.page-banner-title h1, .page-banner-sub { visibility: hidden !important; }' });
  for (const label of await sections(page)) {
    if (only && !only.includes(label)) continue;
    last = await open(page, label, last);
    const band = page.locator('#main .page-banner.has-art');
    if (!(await band.count())) continue;
    // The painting itself, not the lacquer it loads over.
    await band.locator('.page-banner-art').evaluate(async (img: HTMLImageElement) => {
      await img.decode().catch(() => {});
      if (!img.naturalWidth) throw new Error('the painting did not load');
    });
    const at = await words(page);
    if (!at) continue;
    painted++;
    const shot = await band.screenshot({ animations: 'disabled', scale: 'css' });
    const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
    // The picture is one pixel to a CSS pixel, give or take the band's own rounding.
    const k = info.width / at.width;
    const scaled = (boxes: Box[]) => boxes.map((b) => ({ x: b.x * k, y: b.y * k, w: b.w * k, h: b.h * k }));
    const title = under(data, info.width, info.height, info.channels, scaled(at.title), at.titleColour, TITLE_MIN);
    if (title.short > 0) faults.push(`${label}: the title is under ${TITLE_MIN}:1 over ${(title.short * 100).toFixed(1)}% of its area (worst tenth ${title.worstTenth.toFixed(1)}:1)`);
    if (at.line.length) {
      const line = under(data, info.width, info.height, info.channels, scaled(at.line), at.lineColour, LINE_MIN);
      if (line.short > SLIVER) faults.push(`${label}: the line is under ${LINE_MIN}:1 over ${(line.short * 100).toFixed(1)}% of its area (worst tenth ${line.worstTenth.toFixed(1)}:1)`);
    }
  }
  return { painted, faults };
}

test.describe("a phone's page headers", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) > 500, 'a phone-width check');
  test.setTimeout(240_000);

  test('the title and its line sit on ink over every painting', async ({ page }, info) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await enter(page);
    const { painted, faults } = await walk(page);
    info.annotations.push({ type: 'painted headers', description: String(painted) });
    // The paintings are the owner's and are not in git: a new checkout copies src/assets/art from main.
    expect(painted, 'pages with a painted header (none means src/assets/art is missing from this checkout)').toBeGreaterThan(0);
    expect(faults, 'headers whose words run onto the bright part of their painting').toEqual([]);
  });

  test('and over the compact band (Settings, Compact page headers)', async ({ page }) => {
    // The same ink behind the same words in a shorter band: the brightest the audit found. (Body · Physique
    // was one of them until it took the Qi page's seat in place of a painted header.)
    const worst = ['Martial Stage', 'The World', 'Codex', 'Policies'];
    await page.setViewportSize({ width: 390, height: 844 });
    await enter(page, { compactHeader: true });
    await expect(page.locator(':root[data-header="compact"]')).toHaveCount(1);
    const { painted, faults } = await walk(page, worst);
    expect(painted, 'each of these pages with its painting').toBe(worst.length);
    expect(faults, 'compact headers whose words run onto the bright part of their painting').toEqual([]);
  });
});

test.describe("a desktop's page headers", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) <= 500, 'a desktop-width check');

  test('keep the wash from the left, and nothing of the phone’s', async ({ page }) => {
    // What the phone gets (a band of ink behind the words, in place of the wash from the left) stops
    // at 760px: a desktop's header is as it was, the painting's light showing to the right of the words.
    await page.setViewportSize({ width: 1366, height: 768 });
    await enter(page);
    await open(page, 'The World', '');
    const band = page.locator('#main .page-banner.has-art');
    await expect(band).toBeVisible();
    const style = await band.evaluate((el) => {
      const wash = getComputedStyle(el, '::before');
      const title = el.querySelector('.page-banner-title')!;
      return {
        wash: wash.backgroundImage,
        ground: getComputedStyle(title, '::before').content,
        minHeight: getComputedStyle(el).minHeight,
        padding: getComputedStyle(el).padding,
      };
    });
    expect(style.wash).toContain('linear-gradient(90deg, rgba(10, 13, 14, 0.94) 0%, rgba(10, 13, 14, 0.82) 30%, rgba(10, 13, 14, 0.25) 62%, rgba(10, 13, 14, 0) 80%)');
    expect(style.ground).toBe('none');
    expect(style.minHeight).toBe('184px');
    expect(style.padding).toBe('36px 28px 16px');
    // And the same look does find the phone's ink, once the window is a phone's width.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => band.locator('.page-banner-title').evaluate((el) => getComputedStyle(el, '::before').content)).not.toBe('none');
  });
});
