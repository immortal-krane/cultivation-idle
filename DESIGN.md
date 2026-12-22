# DESIGN.md

House design rules for Ascendant Dao. Read this before touching the interface. It exists because "make it look
modern" produces the same template every time, and this game should not look like a template.

## 1. What this product is

A dense, text-heavy xianxia idle game. Players read numbers, compare bonuses and watch slow progress. The interface is
a reference manual that happens to be alive. It should feel like an old woodblock manual: dark ink, jade, gold, quiet.

Priorities, in order: **legibility, density, calm, then character.** Nothing decorative may cost legibility.

## 2. Banned patterns

These are the tells of generic AI design. None of them belong here.

| Banned | Do instead |
|---|---|
| Purple-to-blue gradients | Flat surfaces from the palette |
| Gradient text on headings | One solid colour, usually gold or jade |
| Emoji in headings or nav | SVG glyphs from `src/ui/art/Art.tsx`. Emoji only for game content: items, beasts, monsters |
| Inter, Space Grotesk, Instrument Serif | The system stacks in `--font-body` and `--font-title` |
| Glassmorphism, blur panels | Solid panels with a 1px border |
| Low-contrast dark mode | Every pair passes `npm run contrast` |
| Decorative coloured left borders | Colour only when it encodes state |
| Three icon boxes in a row, badge above a headline | This is a game, not a landing page |
| Lucide, untouched shadcn | Hand-drawn SVG, hand-written CSS |
| Fade-in on scroll, cursor-following beams, grain over gradients | Motion only as feedback for something that happened |
| Buttons that fade on hover | Hover changes border and background, never opacity |
| Serif italic accents | Italics are not decoration |
| Em dashes in copy | A comma, a colon, or a full stop |
| Buzzword copy ("seamless", "powerful", "elevate") | Say the concrete thing |

## 3. Tokens

Everything comes from `src/index.css`. No magic numbers in components.

- **Type:** `--text-xs` 12, `--text-sm` 13, `--text-base` 14, `--text-md` 16, `--text-lg` 18, `--text-xl` 20,
  `--text-2xl` 26, `--text-display` 32. Use the `.text-*` utilities, not inline `fontSize`.
- **Spacing:** `--space-1` 4 through `--space-6` 32, in multiples of four. Use `.stack-*`, `.mt-*`, `.mb-*`.
- **Colour:** surfaces `--bg`, `--bg-2`, `--panel`, `--panel-2`. Text `--text`, `--text-dim`, `--text-faint`.
  Meaning: `--jade` good, `--gold` valuable, `--crimson` danger, `--warning` caution, `--violet` heavens, `--azure` cold.
- **Borders:** `--border` for decorative edges, `--border-strong` for anything interactive and for focus rings.

## 4. Motion

Motion reports an event. It never announces itself.

- Feedback only: a breakthrough, a bolt of lightning, a level-up, a rare drop.
- Fast in, slow out. Nothing longer than 4s, and only the breakthrough gets that.
- Never animate on scroll, never animate idle decoration, never move something the player is reading.
- Everything must survive `prefers-reduced-motion: reduce` and the in-game toggle, which replace movement with a fade.

- **Frequency decides movement.** What a player does dozens of times an hour (changing page, choosing
  an item, pressing Guide Qi) answers at once, with no entrance. Rare moments (a stage reached, a
  breakthrough, a storm) may move more. Sheets and drawers slide in about 0.2s with `--ease-out`.

## 4a. Composing a screen (the interface redesign, 2026-11-24)

The shell, Cultivation, Overview and the Storage Ring were rebuilt on these rules. New screens follow them.

- **The road (direction B, chosen 2026-11-24).** An activity screen has four parts: where you stand
  (a road of stages or a target), Now (what you are doing and its one decision), Just now (what the
  last action did, kept long enough to read) and Next. Cultivation is built this way; Combat, the
  professions and the Storage Ring follow it. Gold is for the earned moment only (the open breakthrough).
- **One strong title a screen.** The display face at full size once (a page banner or the
  Cultivation seat). Section headings under it are smaller and quieter.
- **The thing comes first, then its verb.** A line names what it is and ends in the press that acts
  on it ("The queue is paused: 2 jobs … Resume the queue"). Presses line up down the right edge.
- **A verb where the information is.** If a line tells you something is ready, stopped or better,
  the button that settles it sits on that line. Don't make the player go and find the page.
- **Art gets room.** A page's painting runs across the top and carries the title. The Cultivation
  seat puts the seated figure in the painting's light and the words on its darkened side.
- **The phone is its own layout.** Reorder for the thumb: on a phone the ring comes before what you
  wear, the chosen item is a sheet with its actions at the top, and the Chronicle seal sits in the top bar.
- **Fewer frames.** A panel holds a group. Don't nest a card inside a panel inside a panel. A row inside a panel is a line.
- **Nothing moves while the game ticks.** Lines that come and go (a countdown, a ready message)
  keep a fixed height, and numbers are tabular. `playwright.redesign.config.ts` measures it.
- **The top bar holds who you are, and never scrolls away.** Name and realm (the name opens the
  Character page), vitality, qi, spirit stones and power, what you are doing, where you are headed and
  the date, all outside the sidebar and the page, which scroll on their own. A desktop lays it out in
  two rows (stats and the activity, then the goal and the date) and in one row from 2200px wide. It
  takes its own room above the page and never covers it. When room runs short, the goal's "then"
  line, the brushed hour and the long name give way before any number shrinks. With the sidebar
  beside the page and no more than 1200px of window (a tablet held upright, a window dragged narrow)
  it is three rows: who you are with the bars and the purse, then what you are doing, then the goal
  and the date (four rows in 900px or less, so the goal keeps a row to itself). The bar shares the page's column, so a bar that will not go narrower makes every page
  slide sideways: nothing in it may need more than a 761px window can give. A phone stacks it, folds
  the goal to one line with an arrow for the rest, and folds the bar to the name and the two bars while
  scrolling down (useCompactTopbar.ts), keeping a lifespan warning in view. Add nothing to the bar
  without taking something out.
- **Qi, Body and Soul are three roads of one path.** Each open road has its own entry in the
  sidebar's Cultivation group (Qi Cultivation, Body · Physique, Soul), drawn as compact siblings, and
  only the page you are on is lit. The road switcher (ui/RoadSwitch.tsx) is the first thing on all
  three pages, in the same band, so moving between them never means going back to the sidebar.
- **The Chronicle is a line by default.** The latest entry under the page, unread warnings counted on
  it, the whole scroll a press away. Players can keep the column beside the page (settings, `chronicleView`).

## 5. Accessibility floor

Non-negotiable, checked by `npm run contrast` and by review:

- Text meets 4.5:1, interactive edges and focus rings meet 3:1.
- Every control is reachable and operable by keyboard, with a visible focus ring.
- Dialogs trap focus, close on Escape, and return focus.
- Every input and select has a real label. Icon-only buttons carry `aria-label`.
- Meaningful icons get a text alternative. Decorative ones get `aria-hidden`.
- Colour never carries meaning alone: pair it with a word, a number or a shape.

## 5a. Feel

Rules that came out of running the design skills over this codebase.

- **Pressing gives way.** Every button takes `transform: scale(0.97)` on `:active`. The player
  circulates qi by hand thousands of times a run; a control that does not answer the press feels dead.
  Reduced motion drops the movement and keeps the colour change.
- **Hover is for real pointers.** Every `:hover` rule sits inside
  `@media (hover: hover) and (pointer: fine)`. A touch screen fires hover on tap and then keeps it,
  which leaves buttons and cards looking stuck on a phone.
- **A placeholder is not a label.** It disappears the moment the player types. Every input and
  textarea gets a real visible label. Note that axe accepts a placeholder as an accessible name, so
  it will not catch this for you.
- **A heading's level is its place, its class is its size.** A panel under the page's title is an `h2`;
  `.h3` and `.h4` keep the smaller faces. Never skip a level (`e2e/ui-audit.spec.ts`).
- **Fields are 16px or more on a touch screen** (`src/index.css`): an iPhone zooms the page in on
  anything smaller and leaves it zoomed.
- **Never dim text with opacity.** Dim with colour. Opacity drags text below AA, and axe will catch it.
- **Tone travels on the title, not a bar down the edge.** A coloured left border is the most
  recognisable tell of generic AI UI. Colour the text that carries the meaning.
- **A confirmation never appears under the finger that asked.** Destructive actions ask in a dialog
  (`ConfirmButton`, or a `Modal` like Hard reset): Cancel first and focused (`data-autofocus`), the
  action after it, named for what it destroys.
- **A wait says it is waiting, and a failure is not an empty answer.** Reading shows "Reading…",
  nothing there says so plainly, and a read that failed says it failed with Retry in its place.
- **Test what is behind a click.** Axe only audits what is on screen, so any control revealed by a
  button needs a test that reveals it first.

## 6. Copy

- Concrete over grand: "+12% cultivation while meditating", not "unlock your potential".
- Xianxia voice is welcome in flavour text, plain English everywhere a number is explained.
- No em dashes. No exclamation marks outside game events. No buzzwords.
- Second person for the player, names for NPCs, `{c:they}` placeholders for pronouns.

## 6a. Why some lint rules are off

`react/purity` and `react/refs` are switched off in `.oxlintrc.json`, on purpose, and that decision
should not be quietly reversed.

The game re-renders on every engine tick. A countdown that reads `Date.now()` during render is therefore
correct, not a bug: it is how the timer stays live. The same goes for `BodyMap` reading a ref during
render to extrapolate qi position between engine updates, which is the pattern React itself recommends
for smooth animation. Both rules are written for a different architecture, one where render happens
rarely and unpredictably. Left on, they produced two dozen warnings about correct code, which is worse
than useless: it trains you to ignore the linter.

`react/rules-of-hooks` stays an **error**, but only for `src/ui/**`. The engine has functions called
`useItem`, `useTalismans` and `useSupplies`, which mean "use an item", not "React hook". They live in
plain TypeScript with no React anywhere near them.

`react/jsx-key` also stays on. It catches real bugs. The one place it is silenced is the offline summary
in `App.tsx`, where the elements are values in label/value pairs and the key lives on the wrapping
`<Fragment>`; that silence is a two-line block with the reason written next to it.

The rule behind all of this: silence a linter narrowly and in writing, or fix the code. Never blanket a
rule off to make a number go down.

## 7. Before you ship a UI change

1. `npm run lint`
2. `npm run contrast`
3. `npm run test`
4. `npm run a11y` (Playwright and axe, desktop and phone)
5. `npm run build`, which must end with **check-dist: dist is deployable**
6. Look at it at 375px wide, not just on a desktop.
7. Tab through it with the mouse untouched.
