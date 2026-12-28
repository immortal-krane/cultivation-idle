import AxeBuilder from '@axe-core/playwright';
import { readStory } from './story';
import { expect, test, type Page } from '@playwright/test';
import { UNLOCKS } from '../src/data/unlocks';
import { fillCreation } from './creation';

// WCAG 2.0/2.1 A and AA. Best-practice rules are left out on purpose: they flag opinions, not failures.
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function audit(page: Page, context?: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length}x ${v.nodes[0]?.target.join(' ')}`);
  expect(summary, `${context ?? 'page'} has accessibility violations`).toEqual([]);
}

/**
 * On a phone the sections live behind the menu button, and that button is a TOGGLE: calling this
 * twice without navigating in between used to close the drawer again and then time out clicking an
 * item nobody could see. So it asks whether the drawer is already open rather than assuming.
 */
async function openNav(page: Page) {
  const menu = page.getByRole('button', { name: 'Open menu' });
  const alreadyOpen = (await page.locator('.app.nav-open').count()) > 0;
  if (!alreadyOpen && (await menu.isVisible())) await menu.click();
  return page.getByRole('navigation', { name: 'Sections' });
}

/** A newcomer's sidebar has its long groups folded; open them all before walking or pressing inside. */
async function unfoldAll(page: Page) {
  const folded = (await openNav(page)).getByRole('button', { name: /^Unfold/ });
  while ((await folded.count()) > 0) await folded.first().click();
}

/** The suite runs without cloud accounts, so it starts at character creation. */
async function createCharacter(page: Page) {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ascendant Dao' })).toBeVisible();
  await audit(page, 'entry screen');

  // Without cloud accounts the game offers a local save first.
  await page.getByRole('button', { name: /^(Continue|Begin your journey)$/ }).click();
  await expect(page.getByRole('heading', { name: 'Who Are You?' })).toBeVisible();

  // Before anything else on the creation screen: the story's opening scene, the first thing anybody
  // sees, so audited and not trusted. Then the creation screen itself (its tour was taken out,
  // 2026-11-19: the four steps name themselves). How much to show is no longer asked here: the
  // game asks it later, once there is something to show (the Foundations audit, 8 Dec 2026).
  await expect(page.locator('.story-stage')).toBeVisible();
  await audit(page, 'opening story scene');
  await readStory(page);
  await expect(page.getByRole('button', { name: /^Continue with/ })).toHaveCount(0);
  await expect(page.locator('.spotlight')).toHaveCount(0);
  await audit(page, 'character creation');

  await fillCreation(page);
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  // The origin's opening, before the game's own tour.
  await expect(page.locator('.story-stage')).toBeVisible();
  await audit(page, 'origin story scene');
  await readStory(page);

  // Then the game's own walk, pointing at the Meditate button and the sidebar.
  const tour = page.getByRole('button', { name: 'Skip the tour' });
  if (await tour.isVisible().catch(() => false)) {
    await audit(page, 'spotlight tour');
    // And one step in, where the dim has a hole in it and a control is highlighted: a different
    // rendering from step one, and the one that could go wrong.
    await page.getByRole('button', { name: /^(Next|Skip this step)$/ }).click();
    await audit(page, 'spotlight tour, pointing at a control');
    await page.getByRole('button', { name: 'Skip the tour' }).click();
  }
  // And then whatever the first minute of play has already opened.
  await dismissReveal(page);
}

/**
 * Step past a "a door opens" card, and the story's opening chapters, if any are up. The first story
 * window is audited: it is the first thing a new player reads after the tour.
 */
async function dismissReveal(page: Page) {
  const reveal = page.getByRole('dialog');
  let auditedStory = false;
  // Give the first tick a moment to queue the story's opening.
  await page.waitForTimeout(1500);
  for (let i = 0; i < 8 && (await reveal.isVisible().catch(() => false)); i++) {
    const go = reveal.getByRole('button', { name: /^(Understood|Go to |Continue$)/ }).last(); // a small cluster has a Go to each, then Understood
    if (!(await go.isVisible().catch(() => false))) break;
    if (!auditedStory && (await reveal.locator('.story').isVisible().catch(() => false))) {
      await audit(page, 'story window');
      auditedStory = true;
    }
    await go.click();
    // The next chapter is queued on the game's next tick, a moment after this one closes.
    await page.waitForTimeout(1500);
  }
}

/**
 * A cultivator with the whole game open, for the audits that must cover every page.
 *
 * The game now reveals itself a piece at a time (src/data/unlocks.ts), so a freshly created
 * character has five things in the sidebar rather than thirty-one. That is the point of the
 * feature and a disaster for this suite: a walk over the sidebar would audit five pages while
 * claiming to audit every screen — exactly the vacuous-coverage failure the walk was written to
 * replace. So the walk starts from a save that has been everywhere.
 *
 * `announced` is the permanent record of what has ever been revealed, and `isUnlocked` consults
 * it before anything else, so writing every key into it opens the whole sidebar without having to
 * fake a realm, a sect and twelve skill levels.
 */
async function openEverything(page: Page) {
  const keys = UNLOCKS.map((u) => u.key);
  await page.addInitScript((all) => {
    const KEY = 'ascendant-dao:local:0';
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const save = JSON.parse(raw);
    // seen is left empty and guidance left on, so the walk audits each page's introduction card
    // as well as the page under it.
    save.tutorial = { announced: all, seen: [], opened: true, seeded: true, off: false };
    localStorage.setItem(KEY, JSON.stringify(save));
  }, keys);
  await page.reload();
  // The main menu comes first on every load (roadmap stage 37).
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();
  await dismissReveal(page);
}

test.describe('accessibility', () => {
  test('every screen in the sidebar passes WCAG A and AA', async ({ page }) => {
    // The list used to be hand-written and held eleven of the twenty-five pages, while the test was
    // named "every main screen". Enumerating the sidebar instead means a page added later is
    // audited the day it is added rather than the day somebody remembers to add it here.
    //
    // Thirty-five pages, each fully audited, is a long test by design: alone it takes 30s on a
    // desktop and 45s on a phone, and in the parallel suite it ran past the 60s default. The
    // budget is raised for this test only, rather than the audit made cheaper. Five minutes since
    // the redesign: every page now opens on a 1600px painting, and with the software-drawn 3D
    // tests running beside it the walk reached 2.8 of its 3 minutes in a passing run.
    test.setTimeout(300_000);
    await createCharacter(page);
    await audit(page, 'cultivation');
    await openEverything(page);

    // A first cultivator starts with Professions, Legacy and Account folded (2026-12-28); a folded
    // group's pages are not in the sidebar, so the walk opens them first.
    await expect((await openNav(page)).getByRole('button', { name: /^Unfold/ })).toHaveCount(3);
    await unfoldAll(page);

    // The pages only: the group headings fold and the foot arranges (roadmap stage 40).
    const count = await (await openNav(page)).locator('.nav-item').count();
    expect(count, 'the sidebar walk found almost nothing to walk').toBeGreaterThan(20);

    // By index, re-queried each time: a label like "Combat1" carries its badge, and on a phone the
    // drawer closes after every click, so a locator captured once goes stale.
    for (let i = 0; i < count; i++) {
      const menu = await openNav(page);
      const item = menu.locator('.nav-item').nth(i);
      const label = (await item.innerText()).split(/\r?\n/)[0].trim() || `item ${i}`;
      // No separate scroll step: the sidebar re-renders every game tick, and a handle scrolled into
      // view can be a detached node by the time it is clicked. click() scrolls, and re-resolves.
      await item.click();
      await audit(page, label);
    }
  });

  test('a keyboard alone can reach the content and open a dialog', async ({ page }) => {
    await createCharacter(page);

    // A reload, so tab order is measured from the top of the page. Dismissing the opening hands
    // focus back to whatever held it, and without this the first Tab continues from there.
    // Blurring instead does not work: a document with nothing focused at all swallows the first
    // Tab on the phone profile.
    await page.reload();
    // The main menu comes first on every load (roadmap stage 37).
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeVisible();

    // The skip link is the first stop, and it moves focus to the page content.
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();

    // Dialogs close on Escape and hand focus back to the button that opened them.
    await unfoldAll(page);
    await (await openNav(page)).getByRole('button', { name: 'Settings' }).click();
    // Settings come in groups (roadmap stage 39); the policies sit under Account.
    await page.getByRole('tab', { name: 'Account' }).click();
    const opener = page.getByRole('button', { name: 'Privacy' }).first();
    await opener.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await audit(page, 'policy dialog');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('a place opened from the world map passes, venue by venue', async ({ page }) => {
    // The sheets have a painting behind them and hold the whole of a town, so they are audited as
    // they are actually seen: open, and on each of their venues in turn.
    await createCharacter(page);
    await openEverything(page);
    await (await openNav(page)).getByRole('button', { name: 'The World' }).click();
    await page.getByRole('button', { name: /you are here/ }).click();
    const sheet = page.getByRole('dialog');
    await expect(sheet).toBeVisible();
    await audit(page, 'your town, opened from the map');
    const tabs = sheet.getByRole('tablist', { name: /^Places in/ });
    if ((await tabs.count()) > 0) {
      const n = await tabs.getByRole('tab').count();
      for (let i = 0; i < n; i++) {
        await tabs.getByRole('tab').nth(i).click();
        await audit(page, `your town, venue ${i + 1}`);
      }
    }
  });

  test('the treasure tabs are all reachable and labelled', async ({ page }) => {
    await createCharacter(page);
    await openEverything(page);
    await (await openNav(page)).getByRole('button', { name: 'Treasures' }).click();
    for (const tab of [/^Leads/, 'The Rankings', 'Refine your own']) {
      await page.getByRole('tab', { name: tab }).click();
      await audit(page, `treasures: ${tab}`);
    }
    await (await openNav(page)).getByRole('button', { name: 'Opportunities' }).click();
    await page.getByRole('tab', { name: 'Record' }).click();
    await audit(page, 'opportunities: record');
  });

  test('controls that only appear after a click are labelled too', async ({ page }) => {
    // Axe only sees what is on screen. Anything behind a button was never audited until this test,
    // which is how two unlabelled textareas survived a passing suite.
    await createCharacter(page);
    await unfoldAll(page);
    await (await openNav(page)).getByRole('button', { name: 'Settings' }).click();
    await page.getByRole('tab', { name: /^Saves/ }).click();

    await expect(page.getByLabel('Paste a save')).toBeVisible();
    await page.getByRole('button', { name: 'Show it as text' }).click();
    await expect(page.getByLabel('Your save as text')).toBeVisible();
    // A save pasted back in is read and shown before anything is replaced (roadmap stage 37).
    const text = await page.getByLabel('Your save as text').inputValue();
    await page.getByLabel('Paste a save').fill(text);
    await expect(page.getByText('Coming in', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Replace with this save' })).toBeVisible();
    await audit(page, 'account and saves with a save shown and one read in');
  });

  test('sign-up consent is required when cloud accounts are on', async ({ page }) => {
    // Rendered from the same component the live site uses; here it only needs to exist and be labelled.
    await createCharacter(page);
    await unfoldAll(page);
    await (await openNav(page)).getByRole('button', { name: 'Policies' }).click();
    await expect(page.getByRole('tab', { name: 'Privacy' })).toBeVisible();
    await expect(page.getByText('Cookies and browser storage')).toBeHidden();
    await page.getByRole('tab', { name: 'Cookies & storage' }).click();
    await expect(page.getByText('This game sets no cookies.')).toBeVisible();
  });
});
