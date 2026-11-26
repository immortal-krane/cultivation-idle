// Auction report: `npm run auction` writes docs/AUCTION_REPORT.md. Skipped during the normal test run.
//
// What does a lot cost by the time the room has gone quiet? An audit (AD-0068) found every lot
// selling for about a rival's whole purse, whatever it was worth, because a rival's limit rose with
// each bid the player made. This plays many boards a realm through the real `placeBid`, as a
// bidder with endless stones who always bids the least allowed, and writes what they paid: against
// the opening bid, against what a market or a travelling merchant asks for the same goods, and
// what it does to renown and to the chance of being followed home.
//
// AUCTION_REACH="2.2,1.5" plays each of those reaches in turn (data/auction.ts, RIVAL_REACH), so a
// change to the number can be read before it is made. AUCTION_BOARDS sets the boards per realm.
import { writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const RUN = import.meta.env.MODE === 'auction';
const BOARDS = Number(process.env.AUCTION_BOARDS ?? 60);
const REALMS_PLAYED = [1, 2, 3, 4, 5, 6, 8, 12, 17];
const REACHES = (process.env.AUCTION_REACH ?? '').split(',').map((v) => Number(v.trim())).filter((v) => v > 0);
const OUT = process.env.AUCTION_OUT ?? 'docs/AUCTION_REPORT.md';

interface RivalRecord {
  purse: number;
  /** They let a raise go by that their purse could have covered. */
  stoppedBy: 'interest' | 'purse' | 'never bid against';
}

interface LotRecord {
  realm: number;
  kind: 'item' | 'treasure';
  defId: string;
  qty: number;
  opening: number;
  price: number;
  bids: number;
  rivals: RivalRecord[];
  renown: number;
}

interface RealmRow {
  realm: number;
  name: string;
  lots: number;
  opening: number;
  price: number;
  ratio: [number, number, number];
  ratioRange: [number, number];
  overPurse: number;
  byInterest: number;
  rivals: number;
  bids: number;
  bidsP90: number;
  unopposed: number;
  renownMedian: number;
  renownMean: number;
  followed: number;
}

function quantile(values: number[], q: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const at = (sorted.length - 1) * q;
  const lo = Math.floor(at);
  const hi = Math.ceil(at);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo);
}

const median = (values: number[]) => quantile(values, 0.5);
const num = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? n.toFixed(1) : n.toFixed(2));
const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;

/** Play BOARDS boards at each realm with the reach given (or the game's own, when null). */
async function play(reach: number | null): Promise<{ lots: LotRecord[]; reach: number | null }> {
  vi.resetModules();
  if (reach !== null) {
    // The rule itself is replaced along with the number, since the real one reads its own constant.
    vi.doMock('../src/data/auction', async (original) => ({
      ...(await original<typeof import('../src/data/auction')>()),
      RIVAL_REACH: reach,
      rivalLimit: (openingBid: number, interest: number, purse: number) => Math.min(purse, Math.round(openingBid * interest * reach)),
    }));
  } else {
    vi.doUnmock('../src/data/auction');
  }
  const { AUCTION_OPEN_DAYS, minimumRaise, renownForWin } = await import('../src/data/auction');
  const data = (await import('../src/data/auction')) as unknown as { RIVAL_REACH?: number };
  const { SETTLEMENTS } = await import('../src/data/settlements');
  const { DAY_REAL_SEC } = await import('../src/data/time');
  const { Game } = await import('../src/engine/game');
  const { createInitialState } = await import('../src/engine/state');
  const { auctionBlocker, placeBid, tickAuction } = await import('../src/engine/systems/auction');

  const halls = SETTLEMENTS.filter((t) => t.venues.includes('auction'));
  const lots: LotRecord[] = [];

  for (const realm of REALMS_PLAYED) {
    const game = new Game(createInitialState(6800 + realm, 0), 'auction-report');
    game.createCharacter({
      name: 'Patient Bidder',
      root: { grade: 'human', elements: [{ element: 'wood', purity: 50 }] },
      physique: null,
      luck: 50,
      manual: 'azureWoodScripture',
      path: 'jian',
    });
    game.save = () => {};
    const s = game.state;
    s.action = null;
    s.player.realm = realm;

    for (let board = 0; board < BOARDS; board++) {
      // Every hall in turn, since each leans to its own goods (HOUSE_TASTES).
      s.map.regionId = halls[board % halls.length].regionId;
      s.time.worldSec += (AUCTION_OPEN_DAYS + 1) * DAY_REAL_SEC;
      s.auction.openedDay = -1;
      s.auction.nextDay = 0;
      tickAuction(game);
      expect(auctionBlocker(s), `board ${board} at realm ${realm}`).toBeNull();

      for (const lot of s.auction.lots) {
        // Endless stones, and renown so far under water that nobody ever follows: the price is what
        // is being measured, and the dice then fall the same whatever is paid, so two rules can be
        // read against each other on the same boards.
        s.spiritStones = 1e18;
        s.auction.renown = -1e12;
        const spentBefore = s.auction.totalSpent;
        const opening = lot.bid;
        const rivals: RivalRecord[] = lot.rivals.map((r) => ({ purse: r.purse, stoppedBy: 'never bid against' }));
        let bids = 0;
        while (!lot.settled && bids < 500) {
          const amount = lot.leader === null ? lot.bid : minimumRaise(lot.bid);
          const wasOut = lot.rivals.map((r) => r.out);
          placeBid(game, lot.uid, amount);
          bids++;
          lot.rivals.forEach((r, i) => {
            if (r.out && !wasOut[i]) rivals[i].stoppedBy = minimumRaise(amount) > r.purse ? 'purse' : 'interest';
          });
        }
        expect(lot.settled, `${lot.defId} at realm ${realm} never settled`).toBe(true);
        const price = s.auction.totalSpent - spentBefore;
        lots.push({ realm, kind: lot.kind, defId: lot.defId, qty: lot.qty, opening, price, bids, rivals, renown: renownForWin(price, realm) });
      }
    }
  }
  return { lots, reach: reach ?? data.RIVAL_REACH ?? null };
}

async function realmRows(lots: LotRecord[]): Promise<RealmRow[]> {
  const { REALMS } = await import('../src/data/realms');
  return REALMS_PLAYED.map((realm) => {
    const mine = lots.filter((l) => l.realm === realm);
    const faced = mine.flatMap((l) => l.rivals).filter((r) => r.stoppedBy !== 'never bid against');
    const renownMean = mine.reduce((sum, l) => sum + l.renown, 0) / mine.length;
    return {
      realm,
      name: REALMS[realm].name,
      lots: mine.length,
      opening: median(mine.map((l) => l.opening)),
      price: median(mine.map((l) => l.price)),
      ratio: [0.25, 0.5, 0.75].map((q) => quantile(mine.map((l) => l.price / l.opening), q)) as [number, number, number],
      ratioRange: [Math.min(...mine.map((l) => l.price / l.opening)), Math.max(...mine.map((l) => l.price / l.opening))],
      overPurse: median(mine.map((l) => l.price / Math.max(...l.rivals.map((r) => r.purse)))),
      byInterest: faced.filter((r) => r.stoppedBy === 'interest').length / Math.max(1, faced.length),
      rivals: faced.length,
      bids: median(mine.map((l) => l.bids)),
      bidsP90: quantile(mine.map((l) => l.bids), 0.9),
      unopposed: mine.filter((l) => l.bids === 1).length / mine.length,
      renownMedian: median(mine.map((l) => l.renown)),
      renownMean,
      // Each win adds renown and each ambush takes 20 back: where a regular bidder's chance settles.
      followed: Math.min(0.35, renownMean / 20),
    };
  });
}

function priceTable(rows: RealmRow[]): string[] {
  return [
    '| Realm | Lots | Opening bid (median) | Price paid (median) | Paid over opening (25% / median / 75%) | Least and most over opening | Paid over the richest rival\'s purse (median) | Rivals stopped by interest, not purse | Bids to win (median / 9 in 10 within) | Won at the opening bid |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.realm} ${r.name} | ${r.lots} | ${num(r.opening)} | ${num(r.price)} | ${num(r.ratio[0])} / ${num(r.ratio[1])} / ${num(r.ratio[2])} | ${num(r.ratioRange[0])} to ${num(r.ratioRange[1])} | ${num(r.overPurse)} | ${pct(r.byInterest)} of ${r.rivals.toLocaleString('en-US')} | ${Math.round(r.bids)} / ${Math.round(r.bidsP90)} | ${pct(r.unopposed)} |`),
  ];
}

function renownTable(rows: RealmRow[]): string[] {
  return [
    '| Realm | Renown a win (median) | Renown a win (mean) | Followed home, for someone who wins lot after lot |',
    '|---|---|---|---|',
    ...rows.map((r) => `| ${r.realm} ${r.name} | ${num(r.renownMedian)} | ${num(r.renownMean)} | ${pct(r.followed)} |`),
  ];
}

/** What the same goods cost elsewhere, a unit: the cheapest market that stocks them, and any merchant. */
async function elsewhere(lots: LotRecord[]): Promise<string[]> {
  const { ITEMS } = await import('../src/data/items');
  const { LOT_POOL } = await import('../src/data/auction');
  const { marketStock, SETTLEMENTS } = await import('../src/data/settlements');
  const { MERCHANTS, MERCHANT_REALM_PRICE } = await import('../src/data/merchants');
  const { REALMS } = await import('../src/data/realms');

  const market = new Map<string, number>();
  for (const town of SETTLEMENTS) {
    for (const e of marketStock(town)) market.set(e.itemId, Math.min(market.get(e.itemId) ?? Infinity, e.price));
  }
  const merchantUnit = (itemId: string, realm: number): number | null => {
    let best: number | null = null;
    for (const m of MERCHANTS) {
      for (const g of m.goods) {
        if (g.itemId !== itemId || realm < g.minRealm || realm > g.maxRealm) continue;
        const price = Math.max(50, Math.round(ITEMS[itemId].sellPrice * g.qty * m.markup * Math.pow(MERCHANT_REALM_PRICE, Math.max(0, realm - g.minRealm)))) / g.qty;
        best = best === null ? price : Math.min(best, price);
      }
    }
    return best;
  };

  const out: string[] = [
    '| Realm | Lot | Worth (sells for) | Auction, a unit (median) | Times its worth | Cheapest market | Merchant | Auction against the cheapest other way |',
    '|---|---|---|---|---|---|---|---|',
  ];
  const against: number[] = [];
  const againstMarket: number[] = [];
  const againstMerchant: number[] = [];
  const timesWorth: number[] = [];
  let sold = 0;
  let onlyHere = 0;
  for (const realm of REALMS_PLAYED) {
    for (const def of LOT_POOL) {
      if (def.kind !== 'item') continue;
      const mine = lots.filter((l) => l.realm === realm && l.kind === 'item' && l.defId === def.id);
      if (mine.length < 3) continue;
      const unit = median(mine.map((l) => l.price)) / def.qty;
      const worth = ITEMS[def.id].sellPrice;
      const shop = market.get(def.id) ?? null;
      const trader = merchantUnit(def.id, realm);
      const other = Math.min(shop ?? Infinity, trader ?? Infinity);
      timesWorth.push(unit / worth);
      if (shop !== null) againstMarket.push(unit / shop);
      if (trader !== null) againstMerchant.push(unit / trader);
      if (Number.isFinite(other)) {
        sold++;
        against.push(unit / other);
      } else onlyHere++;
      out.push(`| ${realm} ${REALMS[realm].name} | ${def.qty > 1 ? `${def.qty}× ` : ''}${ITEMS[def.id].name} | ${num(worth)} | ${num(unit)} | ${num(unit / worth)} | ${shop === null ? 'none' : num(shop)} | ${trader === null ? 'none' : num(trader)} | ${Number.isFinite(other) ? `${num(unit / other)}×` : 'only here'} |`);
    }
  }
  const spread = (values: number[]) => `${num(quantile(values, 0.25))} / ${num(median(values))} / ${num(quantile(values, 0.75))}`;
  return [
    `Counting each item lot once for each realm it was played at: ${sold} can also be bought from a market or a merchant at that realm, and ${onlyHere} are sold nowhere else. The auction's price is ${spread(timesWorth)} times an item's worth (25% / median / 75%); a village market asks 2.6 times, a town 2.2, a city 1.9, and the three merchants 3 to 3.5, times 1.35 for each realm into the lot's band, as the auction's opening bid is. Where there is another way to buy, the auction's price is ${spread(against)} times the cheapest of them: ${spread(againstMerchant)} times a merchant's price (${againstMerchant.length} of them), and ${spread(againstMarket)} times a market's (${againstMarket.length}).`,
    '',
    ...out,
  ];
}

/**
 * A yardstick for what a price means to the bidder: spirit stones from an hour of hunting at each
 * realm, selling everything that falls at its plain worth. The kills a minute are the balance
 * report's (docs/BALANCE_REPORT.md, a geared cultivator against each monster of their own realm);
 * what falls is the monster's own stones and loot. One way of earning among many, and nobody hunts
 * every hour, so it says how long a lot takes to earn, not what anyone has in their ring.
 */
async function huntingIncome(): Promise<Map<number, number>> {
  const { readFileSync } = await import('node:fs');
  const { MONSTERS, REGIONS } = await import('../src/data/combat');
  const { ITEMS } = await import('../src/data/items');
  const kills = new Map<string, number>();
  for (const line of readFileSync('docs/BALANCE_REPORT.md', 'utf8').split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length === 7 && cells[5] === 'held out' && Number(cells[4]) > 0) kills.set(`${cells[1]}|${cells[2]}`, Number(cells[4]));
  }
  const byRealm = new Map<number, number[]>();
  for (const region of REGIONS) {
    for (const id of region.monsters) {
      const m = MONSTERS[id];
      const perMin = kills.get(`${region.name}|${m.name}`);
      if (!perMin || m.boss || m.guardian) continue;
      const loot = m.loot.reduce((sum, l) => sum + l.chance * ((l.min + l.max) / 2) * (ITEMS[l.itemId]?.sellPrice ?? 0), 0);
      const aKill = (m.spiritStones[0] + m.spiritStones[1]) / 2 + loot;
      byRealm.set(m.realm, [...(byRealm.get(m.realm) ?? []), aKill * perMin * 60]);
    }
  }
  return new Map([...byRealm].map(([realm, hours]) => [realm, median(hours)]));
}

async function huntingLines(lots: LotRecord[]): Promise<string[]> {
  const income = await huntingIncome();
  const { REALMS } = await import('../src/data/realms');
  const time = (stones: number, anHour: number) => {
    const minutes = (stones / anHour) * 60;
    if (minutes < 1) return minutes * 60 < 1 ? 'under a second' : `${Math.round(minutes * 60)} s`;
    return minutes < 90 ? `${num(minutes)} min` : `${num(minutes / 60)} h`;
  };
  const out = ['| Realm | An hour of hunting (median monster) | An item lot (median) | A whole board of item lots | A treasure (median) |', '|---|---|---|---|---|'];
  for (const realm of REALMS_PLAYED) {
    const anHour = income.get(realm);
    if (!anHour) continue;
    const items = lots.filter((l) => l.realm === realm && l.kind === 'item').map((l) => l.price);
    const treasures = lots.filter((l) => l.realm === realm && l.kind === 'treasure').map((l) => l.price);
    out.push(`| ${realm} ${REALMS[realm].name} | ${num(anHour)} | ${num(median(items))} (${time(median(items), anHour)}) | ${num(median(items) * 6)} (${time(median(items) * 6, anHour)}) | ${treasures.length ? `${num(median(treasures))} (${time(median(treasures), anHour)})` : 'none'} |`);
  }
  return out;
}

/** The treasures, which nothing else sells: what one costs against a rival's purse. */
function treasureLines(lots: LotRecord[]): string[] {
  const out = ['| Realm | Treasure lots | Opening bid (median) | Price paid (median) | Paid over opening (median) | Stopped by the purse |', '|---|---|---|---|---|---|'];
  for (const realm of REALMS_PLAYED) {
    const mine = lots.filter((l) => l.realm === realm && l.kind === 'treasure');
    if (!mine.length) continue;
    const faced = mine.flatMap((l) => l.rivals).filter((r) => r.stoppedBy !== 'never bid against');
    out.push(`| ${realm} | ${mine.length} | ${num(median(mine.map((l) => l.opening)))} | ${num(median(mine.map((l) => l.price)))} | ${num(median(mine.map((l) => l.price / l.opening)))} | ${pct(faced.filter((r) => r.stoppedBy === 'purse').length / Math.max(1, faced.length))} of ${faced.length} |`);
  }
  return out;
}

/**
 * The same boards before the fix, kept for the comparison: commit df206aa, where a rival's limit was
 * 2.2 times their interest times the bid the player had just made. Played by this script, with the
 * old rule put back, at the default 60 boards a realm; the dice fall the same under either rule, so
 * these are the very lots the tables below are about.
 */
const BEFORE: RealmRow[] = [
  { realm: 1, name: 'Qi Refining', lots: 360, opening: 392, price: 18443, ratio: [25.6727, 37.8567, 81.1667], ratioRange: [6.7451, 473.35], overPurse: 1.0054, byInterest: 0, rivals: 1068, bids: 20, bidsP90: 27.1, unopposed: 0, renownMedian: 7, renownMean: 6.9056, followed: 0.3453 },
  { realm: 2, name: 'Foundation Establishment', lots: 360, opening: 1123, price: 63494, ratio: [21.1514, 54.9861, 97.7333], ratioRange: [1, 1210.642], overPurse: 0.9907, byInterest: 0, rivals: 1106, bids: 22, bidsP90: 29, unopposed: 0.0028, renownMedian: 7, renownMean: 7.0556, followed: 0.35 },
  { realm: 3, name: 'Core Formation', lots: 360, opening: 2232, price: 210914.5, ratio: [37.4258, 97.1848, 172.521], ratioRange: [1, 3105.9541], overPurse: 0.9955, byInterest: 0.0019, rivals: 1064, bids: 25, bidsP90: 32, unopposed: 0.0028, renownMedian: 7, renownMean: 6.8389, followed: 0.3419 },
  { realm: 4, name: 'Nascent Soul', lots: 360, opening: 3543, price: 741996, ratio: [35.7869, 172.1888, 369.0908], ratioRange: [1.7716, 1702.8847], overPurse: 1.0061, byInterest: 0.0047, rivals: 1062, bids: 28, bidsP90: 34, unopposed: 0, renownMedian: 7, renownMean: 7.0389, followed: 0.35 },
  { realm: 5, name: 'Spirit Severing', lots: 360, opening: 9842, price: 2498588, ratio: [97.0307, 251.7531, 653.2429], ratioRange: [1.4641, 2053.9581], overPurse: 0.9965, byInterest: 0.0009, rivals: 1087, bids: 30, bidsP90: 37, unopposed: 0, renownMedian: 7, renownMean: 6.9306, followed: 0.3465 },
  { realm: 6, name: 'Void Refinement', lots: 360, opening: 30375, price: 8494930.5, ratio: [171.8911, 336.5112, 831.7442], ratioRange: [3.1384, 2050.2218], overPurse: 1.0044, byInterest: 0.0019, rivals: 1073, bids: 31.5, bidsP90: 40, unopposed: 0, renownMedian: 7, renownMean: 6.8917, followed: 0.3446 },
  { realm: 8, name: 'Great Ascension', lots: 360, opening: 55358, price: 94705418, ratio: [955.6464, 2048.573, 3629.2187], ratioRange: [11.9182, 13786.5709], overPurse: 0.9998, byInterest: 0.0019, rivals: 1081, bids: 41, bidsP90: 46, unopposed: 0, renownMedian: 7, renownMean: 6.725, followed: 0.3362 },
  { realm: 12, name: 'Golden Immortal', lots: 360, opening: 219144, price: 13130586957, ratio: [35743.6119, 52332.8792, 118072.7107], ratioRange: [539.4079, 515521.6885], overPurse: 1.0046, byInterest: 0.0018, rivals: 1087, bids: 58, bidsP90: 66, unopposed: 0, renownMedian: 7, renownMean: 6.9806, followed: 0.349 },
  { realm: 17, name: 'Dao Ancestor', lots: 360, opening: 3321506, price: 5916526883537, ratio: [402421.6782, 1957440.8257, 8994427.0711], ratioRange: [11388.9359, 50009590.8378], overPurse: 0.9989, byInterest: 0, rivals: 1074, bids: 77, bidsP90: 90, unopposed: 0, renownMedian: 7, renownMean: 6.9167, followed: 0.3458 },
];

describe.runIf(RUN)('auction report', () => {
  it('plays the boards and writes what a patient bidder paid', async () => {
    // The game's own reach in full, then two others in brief, unless AUCTION_REACH names them.
    const runs: (number | null)[] = REACHES.length ? REACHES : [null, 3, 1.5];
    const lines: string[] = [
      '# Auction report',
      '',
      `Written by \`npm run auction\`. ${BOARDS} boards a realm (${BOARDS * 6} lots), every hall in turn, played through the real \`placeBid\` by a bidder with endless stones who always bids the least allowed, so each price is the least a lot can be had for.`,
      '',
      'A rival chases a lot to so many times their interest, times its opening bid, or to their whole purse if that is less (`rivalLimit` and `RIVAL_REACH` in src/data/auction.ts). Interest runs from about a half to two and a half. "Stopped by interest" is a rival who let a raise go by that their purse could have covered. "Won at the opening bid" is a lot nobody answered at all.',
      '',
    ];
    const income = await huntingIncome();
    if (BOARDS === 60) {
      lines.push(
        '## Before: the limit followed the bid (audit AD-0068)',
        '',
        "The same lots at commit df206aa, where a rival's limit was worked out from the bid the player had just made, so it rose with every raise and only the purse ever stopped anyone.",
        '',
        ...priceTable(BEFORE),
        '',
        ...renownTable(BEFORE),
        '',
        `In hunting (the yardstick further down), a lot at its median price then took: ${BEFORE.filter((r) => income.has(r.realm)).map((r) => `${r.name} ${num(r.price / income.get(r.realm)!)} hours`).join(', ')}.`,
        '',
      );
    }
    const json: Record<string, RealmRow[]> = {};
    for (const [i, reach] of runs.entries()) {
      const result = await play(reach);
      const rows = await realmRows(result.lots);
      const full = i === 0;
      const label = reach === null ? `Now: a rival goes to ${result.reach} times their interest, times the opening bid` : `If the reach were ${reach}`;
      json[String(result.reach)] = rows;
      lines.push(`## ${label}`, '', ...priceTable(rows), '', '### Renown and being followed home', '', 'Renown for a win is ten for a price of 8,000 times 3.4 a realm, and never less than one. Each point is a quarter of a percent of being followed home after a win, to 35% at most, and being followed takes 20 back: the last column is where that settles for someone who wins lot after lot.', '', ...renownTable(rows), '');
      lines.push('### Heaven and Earth Treasures', '', ...treasureLines(result.lots), '');
      lines.push('### What a lot costs in hunting', '', 'Spirit stones from an hour of hunting a monster of your own realm, everything sold at its plain worth (kills a minute from docs/BALANCE_REPORT.md). One way of earning among many: it says how long a lot takes to earn, not what anyone has saved.', '', ...(await huntingLines(result.lots)), '');
      const other = await elsewhere(result.lots);
      lines.push('### The same goods elsewhere', '', ...(full ? other : other.slice(0, 1)), '');
    }
    writeFileSync(OUT, lines.join('\n') + '\n');
    if (process.env.AUCTION_JSON) writeFileSync(process.env.AUCTION_JSON, JSON.stringify(json, null, 1));
    expect(Object.keys(json).length).toBe(runs.length);
  }, 600_000);
});

describe.skipIf(RUN)('auction report', () => {
  it('is skipped unless run with `npm run auction`', () => {
    expect(RUN).toBe(false);
  });
});
