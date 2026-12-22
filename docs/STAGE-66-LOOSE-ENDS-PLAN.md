# Stage 66: loose ends

**Status, checked 2026-12-22:** built and live.

This stage covers the unticked lines of stages 52, 56 and 61, the November ideas, and a page between
Core Formation and Dao Ancestor (roadmap version 89). Planned and built on 2026-12-04 in the worktree
suggestions-and-fixes-306646. Nothing is committed yet.

The 11-28 phone items that were also listed for this stage were built in the 12-04 batch (see
PLAYER-REPORTS-2026-12-04.md, "The 11-28 leftovers, built").

## Built

### Beasts cross between two kinds (stage 56)

From Beast Taming 50, two Mature beasts of **different kinds** can share the pen.

- **The young.** It is of the first beast's kind, with the second kind's blood in it. Its purity is 10
  lower than a pure young's would be. It gives **30% of the second kind's per-level bonuses** on top of
  its own. Its card says "Crossblood" and shows those bonuses at the beast's level.
- **The named gift is a separate roll.** A young takes one of its parents' named gifts or, failing
  that, may find a new one, whether or not it is a cross. The cross does not change those odds.
- **A cross can fail.** Each year its egg quickens about 35% of the time, rising toward 70% as both
  parents' purity nears 100. A year that fails is said in the Chronicle, lays nothing and still
  teaches half the taming.
- **Before you pair them.** The pen shows, for the pair chosen and the pair already in the pen:
  - the young's kind, and the other kind's blood in it;
  - its purity: the middle, and the lowest and highest a hatch can land on, with the 10 the cross costs;
  - the chance an egg quickens each year;
  - the other kind's bonuses at 30%, per level;
  - the named gift: which parents' gifts it can take, at what chance, and the chance of a new one.

  The lines wrap on a phone. Mates of the same kind are listed first.
- **Swap parents.** A button turns the pair round, since the young takes the first one's kind. It
  starts nothing new and keeps every year already spent toward the next egg.
- **Checked against the hatch.** A test breeds a cross, checks that the young's kind, cross and purity
  fall inside what the preview said, and that its lineage survives a save and load.
- **What does not pass on.** A crossblood breeds as its own kind: the cross is not handed down.

The numbers are in `data/beasts.ts` (`CROSS_*`). The save gains `cross` on a beast and on a bred egg's
blood. It goes into the unreleased save 158, with no migration: an old beast simply has no cross.

### The sect herds a chosen core tier (November, Inirlan)

The Beast Garden card on My Sect has a "Its herders bring" choice. It can be the band's own core, or
any tier below it at **twice as many for each tier down**, so the herd is worth about the same. It
never goes above the band's tier. Saved as `ownSect.herdCore` (optional, save 158).

### The main action stays within reach on a phone (stage 52)

On a phone, the Storage Ring's item sheet now keeps the item's name and its actions (Equip, Comprehend,
Take…) pinned at the top while the details scroll under them. Before, Equip scrolled out of reach once
you read the set bonuses.

## Already done (found while checking)

- **Keep your place (stage 52).** Checked in the browser:
  - Equipping keeps the list where it was and shows the piece you took off.
  - Reading a scroll moves the panel to the next scroll.
  - A market buy keeps its filters, because they live in the panel, which stays open.
  - The Techniques page has no compare that could reset anything.
- **More puppet slots.** Built in stage 41: a puppeteer fields four combat puppets, there are six
  worker slots, and the Puppetry Dao adds more.
- **A second path's arts on the belt.** Built in stage 61.

## Moved to stage 64

**A body or a method for each path, found in the world** (Adorian). Fourteen paths have no method of
their own; only the fist has body methods. Each needs a name and a fantasy, which is writing. So it goes
into stage 64's list of new manuals, which the owner approves before anything is built.

## Built after the owner's answers (2026-12-04)

### A standing order for an immortal material (O_foR)

No new page: a card at the end of the merchants' rounds on The World, from Earth Immortal.

- **What can be ordered.** Any herb, ore or wood whose gathering opens at Earth Immortal or later, up
  to your own realm.
- **The rate.** A third of what an hour's gathering of it gives, spread over the 15 world days of a
  real hour. Cloudsea lingzhi: 4 a day.
- **The fee.** A world month of it at three times its sell price, paid up front. The card shows the
  fee, the material, the rate, when the next month is charged and a Cancel button.
- **Each day once.** Deliveries and charges are counted by world day. A reload on a billing boundary
  brings nothing twice and charges nothing twice.
- **Away for a while.** Each month is charged as it comes round. A month you cannot pay lapses the
  order, says so in the Chronicle, and nothing more comes. A lapsed order can be resumed, paying a
  new month.
- **Cancelling.** The days already paid for still come; nothing more is charged; then it ends.
- Numbers: `ORDER_*` in `data/merchants.ts`; engine `engine/systems/standingOrder.ts`. Saved as
  `standingOrder` (optional, save 158).

### The shadow clone (O_foR)

The owner chose the Dao of Darkness's reward, not everyone's.

- From Earth Immortal, with the Dao of Darkness at Dao Seed, your shadow stands up as an ally.
- It strikes at 10% of your attack, 1% more for each realm after Earth Immortal, at most 20%.
- It follows the ally rules: never a crit, no on-hit effects, and a single kill payout.
- It is one entry among your allies, worked out each time from your state. Nothing it does calls up
  another shadow, and nothing is saved, so there is nothing to duplicate.
- Its line is on the Darkness card on the Dao page.

### The Arena (between Core Formation and the immortal realms)

Stage 62's walk is not finished, so the Arena is a tab on the Martial Stage for now. **The remaining
integration point:** a door in the walk that calls `runArena` as it stands. Nothing in the rules
changes.

- **Opens** at Core Formation. Each trial is tried once a day, and not while you are in another
  fight.
- **The Gauntlet: survive 5 rounds.** Each foe is a fighter nearer your own strength than the last.
  Vitality carries from bout to bout, with a tenth back between.
- **The Ward: protect an ally for 3 rounds.**
  - An outer-sect junior with 45% of your vitality and no armour fights beside you.
  - Before the trial you choose how to stand. Press the attack, and the foe gives her 45% of its blows.
    Guard her, and she takes 15%, but you strike at three quarters.
  - If she falls, the trial ends.
- **Bouts are fought to the fall.** If the bell rings with both standing, the side with more of its
  vitality left wins it.
- **The purse.** 300 stones for each round won, times 1.35 per realm, and nothing for a loss. It is
  modest beside a hunt.
- **What a fresh fighter manages** (bare character, 20 seeds):
  - The Gauntlet: mostly 1 to 4 of the 5 rounds.
  - The Ward, pressing: mostly 1 to 2 of the 3, the junior falling.
  - The Ward, guarding: mostly 2 of the 3 at Core Formation, ending on the bell or your own fall.
- Numbers: `data/arena.ts`; engine `engine/systems/arena.ts`. Saved as `arena` (optional, save 158).

## Checks

Run on 2026-12-04, each with `npm test -- <file> --maxWorkers=2`:

- `src/engine/beastBreeding.test.ts`: 11 pass. Added: the preview matches the hatch and survives a
  save and load; Swap keeps progress; the cross is not handed down.
- `src/engine/standingOrder.test.ts`: 4 pass. Opening, rate and fee; the reload boundary; the lapse;
  cancelling.
- `src/engine/shadowClone.test.ts`: 2 pass.
- `src/engine/arena.test.ts`: 4 pass. Once a day; the purse; neither trial a wall nor a walk-over;
  guarding keeps the junior up more often.

Earlier checks:

- `src/engine/beastBreeding.test.ts` (10 pass): two kinds cross only from Beast Taming 50; a cross that
  takes hatches the first kind with the second's blood, thinner, with more gifts; over five seeds a
  cross takes about as often as it says.
- `src/engine/beastMeat.test.ts` (3 pass): the herders bring a lower tier, about twice as many for each
  tier down, and never one above the band.
- Seen in the browser on a phone-wide pane (the test save, every item put back): the pinned Equip
  stays put while the sheet scrolls 230 px; equipping and reading keep your place.
