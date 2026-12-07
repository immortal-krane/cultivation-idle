# Fair-play audit: repeated rewards, failure pay and claims that outlive their record

Read-only audit, 2026-12-07. Afterwards F2, F1, F3 and F4 were fixed in this worktree (see the "fixed" sections below); nothing else in the game was changed. The probe used to confirm F2 was a temporary test file, deleted afterwards.

## What was audited

| | |
| --- | --- |
| Branch | `claude/ascendant-dao-loophole-audit-80806a` (worktree) |
| Commit | `68fcc7cb72ccc80c4169dcc573b846a6ed3612d6`, the same revision the earlier reviews used and the one live on the web (Home.md: "LIVE 2026-12-07 `68fcc7c`") |
| Web build | Source at this commit. Live config (Stripe products, applied migrations, function versions) was **not** inspected: no authorized read-only config evidence was available in this session |
| itch build | Same engine, no accounts (`base: './'`). Online receipts, Supporter Pack and rankings do not apply |
| Steam build | `steam/` holds the Unity prototype (cave abode only). No reward code is shared, so it is **not audited** |
| Server | `supabase/functions/{supporter-webhook,ranked-ascent,send-reminders}`, migrations 001-040 as files. Which migrations are live was not checked (Home.md says 037 is still unapplied) |

Evidence labels: **confirmed** (read in current code, or reproduced), **reproduced** (a probe ran it), **player-reported**, **conditional** (needs a stated precondition), **intended**, **already fixed**, **unverified**.

## Findings

Priority: P1 = repeatable and unbounded, or reaches a verified board. P2 = large, bounded, or money and entitlements. P3 = small, narrow or rare.

| # | P | Reward | Intended scope | Observed | Evidence | Where | Player impact | Smallest safe fix | Acceptance check |
|---|---|---|---|---|---|---|---|---|---|
| F1 | P1 | Lightning Refinement, Lightning insight, Tribulation Dao, root awakening roll from a **failed** storm | Credit each bolt once per life and target realm. The harder-storm premium only on victory | Every storm credits every bolt it survived, win or lose. A courted storm (up to ×2 bolts) pays its premium on failure too. Each retry pays again in full | confirmed; size player-reported | `engine/systems/tribulation.ts:494-505`, `modifiers.ts:126`, `legacy.ts:195`, `data/physiques.ts:374` | One failed "Court death" storm into a 53-bolt realm that dies on bolt 101 gives 100 stacks: +50 pp max vitality, +20 life-end Imprints, and with luck 50 a 95% awakening chance. Heaven Unity doubles the stacks (+100 pp, +40 Imprints). Each retry costs at most 8 h + 0.5 h × realm of meditation, the talismans and pills, and a 2 h injury | Per-life record `stormCredit[targetRealm]` of bolts already credited. A failure credits only bolts past that record, up to the realm's normal storm length. Victory credits the rest, including the courted premium. Roll the awakening once, on the credit that first reaches the milestone | Fail an 11-bolt storm at 8, 8, then 11 survived: stacks rise 8, 0, 3. Win afterwards: no more for the same bolts. Courted 22-bolt storm lost at 15: 11 at most. Won: 22 |
| F2 | P1 | Any item and spirit stones (duplication) | One item sells once | `sell(item, 0.5)` leaves half an item in the ring. Equipping only checks `count > 0` and ignores the failed `removeItem(…, 1)`, so the half becomes a whole worn item. Unequipping puts back 1. 1 sword becomes 1.5 in the ring | **reproduced** (probe: one iron sword sold for 50 stones, honest price 25; repeatable for any item) | `engine/systems/inventory.ts:156-174` (`sellItem`, no integer check), `:176-192` (`equipItem`), `systems/auction.ts:403-426` (`consign`, same gap), `game.ts:4997` | Unbounded stones and items. The pages no longer call `sell`, but it is a public `Game` method, and **Ranked Ascent replays it**: `commandBlocker` (`engine/rankedAscent.ts:99-107`) checks the method name and the argument length, not the argument types | Refuse non-integer or under-1 quantities in `removeItem`, `sellItem` and `consign`. `equipItem` requires `itemCount >= 1` and returns when `removeItem` fails. Ranked: check arguments per command (integers where a count is taken). Existing saves: a load repair floors fractional bank counts. A fractional count is also the forensic sign of this exploit | `sell(x, 0.5)` and `consignItem(x, 0.5)` change nothing. Equipping with 0 or 0.5 held fails. A ranked segment with `sell` and qty 0.5 is refused. A save with `bank.x = 1.5` loads as 1 |
| F3 | P2 | Online receipts (gifts, sect goal, war, orders, expeditions, Calamity) | Each receipt paid into a save exactly once, and none lost | `open_receipts` returns **all** unsettled receipts. `settle_receipts` settles `ids[1:100]`. The save remembers the last 200 paid IDs | confirmed | `supabase/migrations/019_reward_receipts.sql:124-133, 146`; `engine/systems/receipts.ts:39, 93-94`; `platform/receipts.ts:78-89` | Paid twice: more than 300 unsettled on one slot, or an older copy of the save (cloud restore, second device, slot switch) opening while receipts are still unsettled. Lost: the reward is written to the local save, the receipt is settled, and that local save never reaches the cloud copy that is played next | `open_receipts … limit 100`. The client loops until empty, settling each batch after its save. Settle only after the cloud copy holding the payment is written (`saveNow` is local). Keep paid IDs per slot as a high-water mark (ids are monotonic) plus the list | 250 unsettled: three rounds pay each once. Restoring a save from before a paid-but-unsettled receipt pays it once. A failed cloud write leaves the receipt unsettled |
| F4 | P2 | Supporter Pack entitlement | One grant per paid order of the pack | The webhook grants on any `checkout.session.completed` with a UUID `client_reference_id` and `payment_status = paid`. It never checks the product, price or amount. `checkout.session.async_payment_succeeded` is ignored. Disputes and chargebacks are not handled | confirmed in code; exposure **unverified** (Stripe config not inspected) | `supabase/functions/supporter-webhook/index.ts:71-82` | If the Stripe account has any other cheaper link, product or pay-what-you-want checkout, it opens the pack. A delayed-method buyer pays and never gets it. A charged-back buyer keeps it | Check the session's price or product id against a configured `SUPPORTER_PRICE_ID` (and the amount). Handle `async_payment_succeeded` like completed. Treat `charge.dispute.closed` (lost) like a refund | A signed fixture for another price records nothing. The async event records the order. A lost dispute closes the pack |
| F5 | P2 | Tribulation failure plus The Unwritten | Once a life the setback is undone; durable gains should still be counted once | `noteFailure` snapshots **after** the credit (F1). `unwrite` restores cultivation, Dao Heart, stability, phase and the injury, and keeps the stacks, insight and awakening. The talismans and pills are not returned | confirmed; from realm 40 only (`data/beyondPath.ts:12`) | `systems/beyondPath.ts:331-383`, `tribulation.ts:793-809` | Once a life, a 166-bolt (83 × 2, courted) failed storm costs nothing but consumables. With F1 fixed this is acceptable: the record stops a second credit | No separate change once F1 lands. Leave the `stormCredit` record alone when unwriting | After F1: fail, unwrite, fail again at the same bolt: no new stacks |
| F6 | P3 | Dungeon run paused and resumed: Unbroken Frame, Indestructible Body, Immortal Soul anchor (plus Indomitable Frame and the whole-Dao answer) | Once per foe or fight | `resumeDungeon` rebuilds `newCombatState`, so every once-a-fight flag is fresh. The enemy is also back to full health. The player's vitality is not raised (`min(current, paused)`) | confirmed | `engine/systems/combat.ts:1557-1592`; flags at `:2218-2221, 2261-2276` | Narrow: on 1 vitality with the anchors spent, leaving and coming back buys two or three more lethal blows against a fresh foe. It helps only against a foe that dies within those blows, such as a glass-cannon boss | Store the spent flags (`anchorHeld`, `unbroken`, `frame`, the Indomitable flag) in `rec.paused` and put them back when the floor index matches. A new floor resets them as now | Spend the Frame, pause, resume on the same floor: the next lethal blow kills. On the next floor the Frame holds again |
| F7 | P3 | Buried caches, road glints, wandering travellers, Tally Exchange shelf | Region and day, region and day, region and day, week. All across lives (world time continues) | `rebirthState` builds from `createInitialState` and keeps `daily` but not `caches`, `exchange`, `roads.glints` or `roads.wanderers`. All four can be taken again in the same day or week after rebirth | confirmed | `engine/systems/legacy.ts:462-514`; `caches.ts:38-80`; `roads.ts:61-71, 213-223` | Small. A day is 240 s of real time and an Exchange week 28 min (`data/time.ts:5`, `data/caches.ts:12`). Everything in the ring is lost at rebirth, and the reward is at realm 0. Lasting effect: `glintsFound`, `wanderersMet` and similar counters | Carry `caches`, `exchange`, `roads.glints` and `roads.wanderers` in `rebirthState` the way `daily` is. A new period still clears them | Dig, rebirth, same day: nothing to dig. Next day: a new set. Old saves: nothing to migrate (absent means nothing claimed) |
| F8 | P3 | Sect goal, war, order, expedition and Calamity payouts | Owner's choice: the realm when earned or when collected. Gifts are intentionally valued at the recipient's realm | All are valued at `s.player.realm` **at payment** | confirmed; gaming is conditional on how long a share stays claimable (not checked) | `engine/systems/receipts.ts:56-91` | Delaying a claim while climbing raises it. Claiming after rebirth lowers it, a loss to the player | Owner's call. If it should be the earning realm, the claim RPC stores the realm the hall recorded at contribution, and `payReceipt` reads it. Keep gifts as they are | A receipt carrying realm 10, paid at realm 15, pays the realm-10 amount |
| F9 | P3 | Ranked Ascent request handling | Reject oversized or malformed requests cheaply, before any replay | Reads the whole body, then checks `text.length` (UTF-16 units, not bytes) against 1,000,000. Sign-in is checked first, so only signed-in callers reach it. The segment is checked for ids, times and count. Command arguments are not type-checked (see F2) | confirmed | `supabase/functions/ranked-ascent/index.ts:63-64`; `engine/rankedAscent.ts:99-107, 183-196` | Memory and CPU per request from an account; F2 through replay | Refuse on the `Content-Length` header and read with a byte cap. Validate the segment shape (id string, integer base, finite times, command objects) before loading the stored state. Give each allowed op an argument schema | A 2 MB body is refused before parsing. A command with `args: [{}]` for a count is refused |
| F10 | P3 | Supporter "room" on the device | Server-granted | `restoreSupporter` trusts a `localStorage` key equal to the user id until the server answers, or for good if the query errors | confirmed | `platform/supporter.ts:30-36, 45-59` | Room only (slots, presets, queue length, theme). It sells no power, and the table allows ten slots for anyone | Acceptable, or limit the optimistic state to the session and drop it when the server says no row | Setting the key by hand opens nothing after the server answers "no row" |
| F11 | P3 | Hidden walk places (`claimSecret`) | Once per account? Or per life? Not stated | `walk.secrets` is reset at rebirth. Each life can claim every secret's stones and items again, and `secretsFound` counts again | confirmed; intent **unverified** | `engine/systems/explore.ts:113-124` | Small per life. Matters only if an achievement counts `secretsFound` across lives | Owner decides the scope. If per account, keep `walk.secrets` through rebirth | |
| F12 | Info | Body Road king materials, Soul Road remnants | One permanent benefit per realm per life; a lost item can be won again | The drop is refused while held or once absorbed or bound. The material is spent and `absorbed` or `remnant` is set at the first attempt and kept through failures. `sellPrice` 0. Rebirth starts the road again by design | intended (no second benefit found) | `bodyRoad.ts:705-714, 1030-1033, 1150`; `soul.ts:398-405, 474-476` | None. Recovery works: drop it before absorbing and the king leaves another | None | |
| F13 | Info | Equip, presets, titles, techniques and stat sources | Bonus while the source is active | Bonuses are derived each recompute from state (`modifiers.ts` sources), not written into permanent fields. Equipping moves one item; no permanent field changes | intended | `engine/modifiers.ts:200-240`, `inventory.ts:176-201` | None found, apart from F2 | | |
| F14 | Info | Heavenly Treasures 24 | Held once, any life | `recordHeavenlyTreasure` adds each place once to a set | intended | `systems/treasures.ts:180-197` | None | | |
| F15 | Info | Ashes of the Storm | Once per realm per life | `impNow(s).ashes` keyed by realm. The test name says "once a life" (`carry.test.ts:359`); the code does once per realm. Words only | confirmed | `tribulation.ts:774-791` | None | Rename the test or the perk text | |
| F16 | Info | Daily tasks, dungeon first clears, route life and legacy rewards | Day, life, life plus legacy | `daily` kept through rebirth. `dungeonRecords` restart each life, so first clears pay once a life as intended | intended | `legacy.ts:470` | None | | |

### Storm outcomes in detail (F1)

The same `conclude()` handles auto, manual, in-person and unattended storms (`stormUnattended` strikes out the rest through `strikeStorm`). Reloading cannot dodge a storm.

| Outcome | Stacks | Insight, Tribulation Dao | Awakening roll | Setback |
| --- | --- | --- | --- | --- |
| Lightning breaks you on bolt k | k − 1 (×2 at Heaven Unity) | 40 × (k − 1) × target realm | 1 − (1 − p)^(k−1) | min(50% of cultivation, (8 + 0.5 × realm) h), −5 Dao Heart, Grievous Injury 2 h |
| Lightning survived, heart demon wins | every bolt | every bolt | every bolt | 30%, same ceiling, Heart Demon state until a Heart-Calming Pill |
| Whole trial cleared | every bolt | every bolt | every bolt | none, +5 Dao Heart |

p = 0.02 × (0.5 + luck/50), at most 0.15 a bolt. At luck 50 that is 3%: 10 bolts give 26%, 100 bolts 95%. The comment at `tribulation.ts:828-830` says it should be "deliberately unlikely".

Bolt counts: 5 to 83 by realm (`data/realms.ts`). Courting from realm 5 adds +25%, +50% or +100% (`peak.ts:222-227`). Each step of heaven's disfavour adds 10% (at least 1). The court is spent by each storm, so every farmed retry must re-court.

**On the proposed rule.** Adopt it with three details:
1. The cap for a failure is the realm's **plain** storm length. Disfavour bolts count as plain, since the player did not choose them. Only the courted extra is victory-only.
2. A heart-demon loss has survived the lightning. Credit the plain length, not the courted extra.
3. Keep `boltsSurvived` and `daoPowers.stormBolts` as they are. They record history and the last storm, and grant no lasting stat. The 100-bolt achievement still counts honest storms over lives.

**Against escalating injury or death instead.** That punishes an honest first failure that the reward fix leaves alone: the first try still pays its bolts in full. Keep the current setback.

**Retry preview.** The breakthrough panel should say: "Bolts already refined toward [realm] this life: 8 of 11. A failed storm refines only bolts past 8. Victory refines the rest." Also give the awakening chance this storm can still add.

**Existing saves.** Add `stormCredit` as an optional field filled empty, so no save-version bump is needed for an absent field (follow `save.ts` practice if the shape check needs one). Do not remove stacks already held. A high count is not proof of abuse, and the fix stops further gain.

## First-life Imprints and the player report

Measured with a temporary probe over `ACHIEVEMENTS` and `PERKS`:

| Number | Value |
| --- | --- |
| Achievements | 224, worth 5,259 Imprints in all. The legacy category, which needs more lives, is 128 of them |
| Every node of the Imprint Tree at full rank | 7,963 Imprints |
| Life-end climb at the top realm, first life | 7,280 (`REALM_IMPRINTS`), plus foundation, core, soul, gates, Dao levels, acupoints and trials |
| Lightning Refinement at life end | 0.2 per stack. 100 stacks = 20 |
| Refunds or purchases of Imprints | None. Only `buyPerk` spends them (`legacy.ts:645-655`). `totalImprints` is the lifetime count, `imprints` the balance |

- **Possible through ordinary play.** A first life can buy at most about 5,131 Imprints of perks while alive (about 64% of the tree, if every non-legacy achievement is earned). A whole tree is reachable on the end-of-life screen of a first life that reached the top realms, because the life's Imprints are credited at `endLife` (`legacy.ts:399-414`). Lightning farming adds little to Imprints. Its weight is the +0.5 pp vitality per stack.
- **Not explained by any code path found, except F2.** "Enormous stone balances, items, maxed professions" fits F2 (unbounded stones and items) or an edited save. A save with fractional bank counts points to F2. Without the save this stays unexplained. Keep it apart from confirmed issues, and do not take anything back on the strength of a high total alone.

## F2 fixed (2026-12-07)

- `removeItem` refuses part or negative amounts. A negative amount used to add to the ring, which `handInToOrder` would allow.
- `sellItem` and `consignBlocker` take whole numbers of 1 or more only.
- `equipItem` and the per-path gear swap (`inventory.ts`, the `gearByPath` loop) wear a piece only when one whole copy has actually come out of the ring.
- No save change. A part-item left in an old save stays as it is, can no longer be worn, and gives nothing more.
- Ranked replay is covered by the same engine checks. A per-command argument schema (F9) is still open.
- Tests: `src/engine/wholeQuantities.test.ts` (4 cases; 2 failed before the fix), plus natalKept, settlement, stonesAndTreasures, keepProgress, storageRing and itemDoses: 102/102 pass.

## F1 fixed (2026-12-07)

- `player.stormCredit` (optional, target realm -> bolts) is the per-life record. It goes with the life, as `player` does. Absent means nothing refined yet, so there is no save bump and old saves start empty. No stacks are taken back.
- `refineStorm` (`tribulation.ts`) settles each of the three endings in `conclude()`. A loss to the lightning or the heart demon refines up to the plain storm (`plainStormBolts`: the realm's bolts less the Dao of Heaven, plus disfavour). A win refines every bolt, the courted extra included. Only bolts past the record count. Stacks (×2 at Heaven Unity), lightning insight, Tribulation Dao and the awakening roll all use the new bolts only.
- `boltsSurvived` and `daoPowers.stormBolts` still count every bolt.
- The Cultivation page's storm fold says "Lightning Refinement: up to N if you fall, M if you win · K of these bolts refined you already this life". The court picker warns that its extra bolts refine only on a win. The Character page line now says "one for each storm bolt that has refined you this life".
- Tests: `src/engine/stormCredit.test.ts` (5 cases; 8/8/11 gave 8, 16, 27 before the fix, and a lost courted storm 40 not 33), the 8 other storm test files (160/160 in all), and `e2e/cultivation-page.spec.ts` "leads to the breakthrough from the top" on desktop (passes WCAG with the new line).

## F3 fixed (2026-12-07; migration 042 applied)

- `platform/receipts.ts`: rewards are paid and settled 100 at a time (`RECEIPT_BATCH`). The next hundred is asked for only after the last is settled, and the loop stops if a save or settle fails. It works against today's server too, because it takes the first hundred of a longer answer.
- A cloud cultivator's rewards are settled only after a write to the account lands that set out after the payment (`followCloud`, `receiptsRidingWrite`). They are wired into `session.ts` at open, at `stopGame`, and in both `pushIfDirty` and `pushOnceMore`. A failed write keeps them for the next one. A write that fails after the player switched cultivators hands nothing to the new one. Closing the game before a write leaves them unsettled; the server hands them back, and the save that paid them only settles them.
- Not in cloud mode: settled right after the local save, as before. The claim buttons no longer wait for settling.
- `supabase/migrations/042_receipts_a_hundred_at_a_time.sql`: `open_receipts` hands back the oldest 100. **Not applied.** The owner runs it; the game does not depend on it.
- Tests: `src/platform/receipts.test.ts` (5 cases; 350 waiting paid 600 times' worth before the fix), with engine receipts, sync, syncRaces, syncRules, sectWork and heavenBoss: 47/47. The SQL was not run against a database.
- Left as is: two devices playing one cultivator at once is the cloud conflict screen's job. The copy kept holds each reward once.

## F4 fixed (2026-12-07; deployed, secret set, Stripe events added)

- `supabase/functions/supporter-webhook/decide.ts` (pure, tested) decides each event. `index.ts` checks the signature and calls the same two database functions as before.
- A paid checkout opens the pack only when its `payment_link` is the pack's (`SUPPORTER_PAYMENT_LINK`). `checkout.session.async_payment_succeeded` opens it when a delayed payment clears. `charge.dispute.closed` with status `lost` closes it, as a whole refund does.
- Without `SUPPORTER_PAYMENT_LINK` the webhook answers 500 "Not set up.", so Stripe keeps the event and retries rather than losing a purchase.
- **Owner steps, in order:**
  1. `supabase secrets set SUPPORTER_PAYMENT_LINK=plink_...` (the pack's link id from the Stripe dashboard).
  2. In Stripe, add `checkout.session.async_payment_succeeded` and `charge.dispute.closed` to the webhook's events.
  3. `supabase functions deploy supporter-webhook --no-verify-jwt`.
- Tests: `src/platform/supporterWebhook.test.ts` 7/7 and `auditFixes.test.ts` 13/13. Not run under Deno (none installed here) and not sent a real signed Stripe event. The dispute fields (`status`, `payment_intent`) follow Stripe's Dispute object; they were not confirmed through the docs tool, since its lookups ran out.

## F5 to F11 and F15 (2026-12-07)

- **F5 (The Unwritten):** no change needed. With F1, the storm record survives an unwrite. Test: `stormCredit.test.ts` "struck out by The Unwritten" (fail at realm 40, unwrite, fail again at the same bolt: no new stacks).
- **F6 (dungeon pause):** a paused run keeps the foe's vitality and the once-a-fight saves already spent on that floor (`anchor`, `unbroken`, `frame`, `whole`, `impFrame`, `mind` in `rec.paused.spent`). They are put back when it resumes on the same floor. `combat.ts` `pauseDungeon`/`resumeDungeon`. Test: `dungeonPauseSaves.test.ts`.
- **F7 (same-day re-claims after rebirth):** `rebirthState` carries `caches`, `exchange`, `roads.glints` and `roads.wanderers`. A new day or week still clears them. Test: `rebirthSameDay.test.ts` (fails without the fix).
- **F8 (shares valued when paid):** shares are now valued at the realm held in the week they were earned, never above the current realm. `systems/weekRealm.ts` keeps the highest realm per sect week (ISO week, UTC, as `sect_week_of`), noted at each breakthrough, with the realm before the first note. It is kept for 12 weeks and through rebirth. `payReceipt` reads the receipt's `week`, or the week of `at` when it has none. Gifts are unchanged. Old saves pay at the current realm until their first breakthrough. This needs no save version bump: the field is optional. Test: `weekRealm.test.ts`.
- **F9 (ranked request):**
  - A `Content-Length` over 1,000,000 bytes is refused before the sign-in check. The body is read with a byte cap (`ranked-ascent/body.ts`), and a body that is not a JSON object is refused.
  - `segmentShapeBlocker` checks the id, a whole revision, a finite end, an optional hash, and every command's op, time and args. It runs before anything stored is read.
  - `commandBlocker` accepts only plain arguments: short strings, finite numbers, booleans, null, and plain lists and objects four levels deep at most.
  - There is no per-op schema. The engine's own whole-number checks (F2) cover the counts.
  - Tests: `rankedAscent.test.ts` "refused before replay", `rankedBody.test.ts`.
  - **Owner step:** `node scripts/build-ranked-engine.mjs`, then deploy `ranked-ascent`.
- **F10 (supporter on the device):** the device keeps `<account>|<time>` and trusts it for 30 days after the server last said yes. A bare id, a stale or future time, or another account opens nothing until the server answers. A supporter on an older build sees the room close for the moment before the server's first answer. Test: `supporterKept.test.ts`.
- **F11 (walk secrets):** no change. `claimSecret` says "once in a lifetime", like dungeon first clears, and no achievement counts `secretsFound`.
- **F15:** the Ashes of the Storm test now says "once a realm", as the perk does.

Focused run: 16 files, 222 passed.

## The three fixes to make first

1. **F2: integer quantities and the equip check.** It is a one-function fix in each of `removeItem`, `sellItem`, `consign` and `equipItem`, plus argument checks in ranked replay. It closes unbounded duplication, including on the verified board. Preserves: every honest sale, consignment and equip (the pages always pass whole numbers).
2. **F1: the storm credit record.** Preserves: an honest first failure pays every bolt, a win pays everything, and Heaven Unity still doubles. Stops: repeat pay for the same bolts and the courted premium without victory. Add the retry preview at the same time.
3. **F3: receipts in batches of 100, settled after the cloud save.** Preserves: every earned reward is paid; a dropped connection still hands it back. Stops double pay from >300 waiting or an older save copy, and loss through a local-only save.

F4 (Supporter product check) comes next, and moves up if the Stripe account sells anything else.

## Tests run

The existing focused cases that cover the traced paths, in this worktree (node_modules linked from main):

```
npx vitest run src/engine/carry.test.ts src/engine/dungeonHealReserve.test.ts src/engine/receipts.test.ts src/engine/caches.test.ts src/engine/roads.test.ts src/engine/rankedAscent.test.ts src/engine/pathBeyond.test.ts -t "gives back one ward|pauses the run at it|pays a gift once|remembers paid receipts|pays the sect goal and the war|each is dug once a day|takes tallies, one of each|are picked once, by hand|met once a day in their land|commands that bring in a save|time is the server|puts back what a failure took" --maxWorkers=4
```

Result: 7 files, **12 passed**, 78 skipped by the filter. All 12 selected cases ran.

These pass because they test what the code does now. None of them covers a finding above. The F2 probe (sell half, equip, unequip, sell) ran and confirmed it: 50 stones from one 25-stone sword.

## Coverage gaps (each needs its own test when fixed)

- F1: no test fails a storm twice, or checks the courted premium on a loss or the awakening chance after many bolts.
- F2: no test uses non-integer quantities in `sell`, `consign` or `equip`, or a ranked segment with them.
- F3: no test has more than 100 unsettled receipts, a second device, or a cloud restore.
- F4: no webhook tests for another price, async payment or disputes. Live Stripe config was not checked.
- F6, F7: covered since (see above).
- Not traced this session (**unverified**): offline catch-up and clock changes, cloud conflict merges, account-slot ownership of ranking rows and season-end eligibility, crafting, salvage and auction price chains beyond the quantity gap, restored queues, world-boss attempt limits, Dao Trials, story choices and keepsakes, companion and spouse bonuses, Cave Abode facilities, spirit farming. The pattern to look for in each is the one found here: a claim recorded somewhere the next life or the next view does not read, and a count taken without checking that it is a whole number.
