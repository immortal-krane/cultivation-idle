import { an } from '../../engine/numText';
import { RACE_NUMBERS, raceOf } from '../../data/races';
import { packMoveOf, packMoveText, packmateBlocker, packStep } from '../../engine/systems/races';
import { BeastStakes } from '../FoundationsBodySoulBeast'; // the Foundations audit, 8 Dec 2026
import { IdleHour } from '../IdleHour';
import { PuppetPostNote } from '../FoundationsNotes'; // the Foundations audit, 8 Dec 2026
import { beastKey } from '../../engine/systems/natures';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CarryTag } from '../CarryTag';
import { itemCount } from '../../engine/systems/inventory';
import { AmountPicker } from '../AmountPicker';
import { LINE_CORE_PURITY, lineCoreSpecies } from '../../data/lineCores';
import { feedEachWith, feedGrowth, foodsToLevel, waitingEggLine } from '../../engine/systems/beasts';
import { waitSpeed } from '../../engine/systems/daoAbilities';
import { CROSS_SHARE, CROSS_TAMING_LEVEL, LIKED_DISH, BEAST_BY_ID, BEAST_GIFT_BY_ID, EVOLUTIONS, EVOLVE_CORES, EVOLVE_LEVEL, EVOLVE_PURITY, evolveCore, beastXpForLevel, BIND_BONUS, BIND_XP_SHARE, CORE_PURITY, FEED_PURITY_CAP, growthStage, MAX_BOUND, MAX_COMPANIONS, MAX_INCUBATORS, PAIR_EGG_SEC, PAIR_MIN_LEVEL, HUNT_KILL_SEC, PURITY_BONUS, PURITY_MAX, SPECIES_BY_EGG } from '../../data/beasts';
import { CONSTELLATIONS, READINGS } from '../../data/divination';
import { ITEMS } from '../../data/items';
import { byBloodPurity } from '../listSearch';
import { compareItems, itemName } from '../../data/itemNames';
import { MAX_WORKERS, PUPPET_BY_ITEM, SENSE_WORKER_MARKS, SENSE_WORKERS_WORKSHOP, type PuppetDef } from '../../data/puppets';
import { senseTier } from '../../data/sense';
import { SKILL_ACTIONS, SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import { roomLevel } from '../../engine/systems/abode';
import {
  beastLevel,
  beastLevelCap,
  beastModifiers,
  companionPower,
  companionSlotCount,
  feedValue,
  incubatorCount,
  bindBlocker,
  bindCandidates,
  bindIntoBlocker,
  bindPlan,
  bindTarget,
  beastPurity,
  inPair,
  pairBlocker,
  beastName,
  beastKindName,
  BEAST_NAME_MAX,
  canEvolve,
  canMoveBeast,
  evolveNeeds,
  feelingOf,
  feelingWhy,
  isEvolved,
} from '../../engine/systems/beasts';
import { attuneCheck, mansionCap, mansionRank, readingBlocker, readingCost, rerollCheck, rerollCost } from '../../engine/systems/divination';
import { combatPuppetIn, combatPuppetSlots, EXTRA_PUPPET_SHARE, hasCombatPuppetSlot, PUPPET_LAYOUTS_MAX, PUPPETEER_SLOT_LEVELS, puppetLayoutInUse, puppetLayoutMissing, puppetLayouts, puppetPowerMult, puppetXpMult, workerActionCheck, workerCanTake, workerSlotCount, workerTasks, workerSpeed } from '../../engine/systems/puppets';
import { spiritualSense } from '../../engine/systems/sense';
import { effectiveInterval, skillLevel } from '../../engine/systems/skills';
import { BEAST_LAYOUTS_MAX, beastLayoutInUse, beastLayoutMissing, beastLayouts, breedPreview, findBeast, eggCheck, eggRequirements, huntBlocker, isCross } from '../../engine/systems/beasts';
import type { BeastLayout } from '../../engine/state';
import { Bar, ConfirmButton, Modal, ModifierList, SteadySelect } from '../components';
import { describeModifier, duration, fmt, fmtInt, pct } from '../format';
import type { BeastInstance, GameState } from '../../engine/state';
import { useGame } from '../useGame';
import { TREATISE_ITEM } from '../../data/dungeons';
import { FavStar } from '../FavStar';
import { favouritesFirst } from '../../engine/systems/presets';

const WORKER_SLOT_LEVELS = [1, 3, 5];

// ── Beast Taming ─────────────────────────────────────────

/** What the last bind did, said where the spare's card was (the spare's own card is gone with it). */
interface BindResult {
  spareUid: number;
  intoUid: number;
  name: string;
  boundBefore: number;
  boundAfter: number;
  xpGain: number;
}

export function BeastPanel() {
  const game = useGame();
  const s = game.state;
  const pen = roomLevel(s, 'beastPen');
  const [lastBind, setLastBind] = useState<BindResult | null>(null);
  const waiting = waitingEggLine(s);
  const [beastQuery, setBeastQuery] = useState('');
  const [beastSort, setBeastSort] = useState<'mine' | 'purity'>('mine');

  if (pen === 0) {
    return (
      <section className="panel col mb-4">
        <h2 className="h3">Beast Pen</h2>
        <span className="faint">Build a Beast Pen in your Cave Abode to incubate eggs and keep companions. Eggs drop rarely from spirit beasts.</span>
        {waiting && <span className="text-sm">🥚 {waiting}</span>}
      </section>
    );
  }

  return (
    <>
      <section className="panel col mb-4 jump-target" tabIndex={-1} id="beast-incubators">
        <div className="spread wrap">
          <h2 className="h3">Incubators</h2>
          <span className="faint">Eggs hatch in real time, even while you are away.</span>
        </div>
        {waiting && <span className="text-sm">🥚 {waiting}</span>}
        <div className="grid">
          {Array.from({ length: MAX_INCUBATORS }, (_, i) => (
            <Incubator key={i} index={i} />
          ))}
        </div>
      </section>

      <BreedingPen />

      <section className="panel col mb-4 jump-target" tabIndex={-1} id="beast-companions">
        <div className="spread wrap">
          <h2 className="h3">Companions</h2>
          <span className="faint">Companions lend their bonuses, strike beside you every 2.5 s and grow from your kills.</span>
        </div>
        <div className="grid">
          {Array.from({ length: Math.min(MAX_COMPANIONS, Math.max(3, companionSlotCount(s))) }, (_, i) => (
            <CompanionSlot key={i} index={i} />
          ))}
        </div>
        {s.beasts.owned.length > 0 && <BeastLayouts />}
      </section>

      <section className="panel col mb-4 jump-target" tabIndex={-1} id="beast-beasts">
        <div className="spread wrap">
          <h2 className="h3">Your Beasts ({s.beasts.owned.length})</h2>
          <span className="faint">Beasts cannot grow past your Beast Taming level ({beastLevelCap(s)}). Star a beast to keep it at the top, and use ↑ ↓ to set your own order.</span>
        </div>
        <div role="status" className="jade text-sm">
          {lastBind &&
            `${lastBind.name} #${lastBind.intoUid}: Bound ${lastBind.boundBefore} → ${lastBind.boundAfter} of ${MAX_BOUND} · +${fmtInt(lastBind.xpGain)} XP. The spare #${lastBind.spareUid} is gone.`}
        </div>
        {s.beasts.owned.length === 0 ? (
          <span className="faint">No beasts yet. Hatch an egg to raise your first companion.</span>
        ) : (
          <>
            <div className="row wrap text-sm" style={{ gap: 12, alignItems: 'center' }}>
              <label className="row" style={{ gap: 6 }}>
                <span className="muted">Find a beast</span>
                <input type="search" placeholder="by name" value={beastQuery} onChange={(e) => setBeastQuery(e.target.value)} />
              </label>
              <label className="row" style={{ gap: 6 }}>
                <span className="muted">Order</span>
                <select value={beastSort} onChange={(e) => setBeastSort(e.target.value as 'mine' | 'purity')}>
                  <option value="mine">Your order</option>
                  <option value="purity">Blood purity, highest first</option>
                </select>
              </label>
            </div>
            <div className="grid">
              {/* Favourite beasts first (roadmap stage 40, Haru). */}
              {(() => {
                const q = beastQuery.trim().toLowerCase();
                const base = favouritesFirst(s, s.beasts.owned, (b) => `beast:${b.uid}`).filter((b) => !q || beastName(b).toLowerCase().includes(q) || beastKindName(b).toLowerCase().includes(q));
                return (beastSort === 'purity' ? byBloodPurity(base, beastPurity) : base).map((b) => (
                  <BeastCard key={b.uid} uid={b.uid} justBound={lastBind?.intoUid === b.uid} onBound={setLastBind} />
                ));
              })()}
            </div>
          </>
        )}
      </section>
    </>
  );
}

/**
 * The breeding pen (roadmap stage 56): two Mature beasts of one kind lay an egg every 8 real hours, which
 * goes into a free incubator and hatches with its parents' blood. Same kind only for now: crosses
 * wait for their portraits (docs/STAGE-56-BEASTS-PLAN.md).
 */
function BreedingPen() {
  const game = useGame();
  const s = game.state;
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const pair = s.beasts.pair;
  const name = (uid: number) => {
    const b = s.beasts.owned.find((x) => x.uid === uid);
    return b ? `${beastName(b)} #${uid}` : `#${uid}`;
  };

  if (pair) {
    const a = s.beasts.owned.find((b) => b.uid === pair.a);
    const b = s.beasts.owned.find((x) => x.uid === pair.b);
    return (
      <section className="panel col mb-4 jump-target" tabIndex={-1} id="beast-breeding" aria-label="Breeding pen">
        <div className="spread wrap">
          <h2 className="h3">Breeding</h2>
          <span className="faint">An egg every 8 hours, hatching four times faster than a wild one.</span>
        </div>
        <span>
          {name(pair.a)} and {name(pair.b)}
        </span>
        <Bar value={pair.progressSec} max={PAIR_EGG_SEC} kind="gold" />
        <span className="faint text-xs">
          {pair.egg
            ? 'An egg is waiting here: every incubator is full. The pair rests until one is free.'
            : `Next egg in ${duration(Math.max(0, PAIR_EGG_SEC - pair.progressSec) / waitSpeed(s))}`}
          {pair.laid > 0 ? ` · ${pair.laid} laid so far` : ''}
        </span>
        {a && b && <BreedPreviewLines a={a} b={b} onSwap={a.species !== b.species ? () => game.swapPair() : undefined} swapNote="Keeps the year's progress; an egg already laid keeps its blood." />}
        <ConfirmButton
          className="small"
          question={pair.egg ? 'Part the pair? The egg waiting for an incubator is lost.' : 'Part the pair? What they have done toward the next egg is lost.'}
          confirm="Part them"
          onConfirm={() => game.partPair()}
        >
          Part the pair
        </ConfirmButton>
      </section>
    );
  }

  const mature = s.beasts.owned.filter((b) => beastLevel(s, b) >= PAIR_MIN_LEVEL);
  const firstBeast = mature.find((b) => String(b.uid) === first);
  // Two of different kinds cross from Beast Taming CROSS_TAMING_LEVEL (roadmap stage 66): its own kind first.
  const crossing = skillLevel(s, 'beastTaming') >= CROSS_TAMING_LEVEL;
  const mates = firstBeast
    ? mature.filter((b) => b.uid !== firstBeast.uid && (crossing || b.species === firstBeast.species)).sort((x, y) => Number(y.species === firstBeast.species) - Number(x.species === firstBeast.species))
    : [];
  const secondBeast = mates.find((b) => String(b.uid) === second);
  const why = first && second ? pairBlocker(s, Number(first), Number(second)) : null;
  const atSide = [first, second].filter((u) => u && s.beasts.companions.includes(Number(u)));
  return (
    <section className="panel col mb-4 jump-target" tabIndex={-1} id="beast-breeding" aria-label="Breeding pen">
      <div className="spread wrap">
        <h2 className="h3">Breeding</h2>
        <span className="faint">
          Two Mature beasts of one kind lay an egg every 8 hours, and a bred egg hatches four times faster than a wild one.{crossing ? ' Two of different kinds cross.' : ` Different kinds cross from Beast Taming ${CROSS_TAMING_LEVEL}.`}
        </span>
      </div>
      {mature.length < 2 ? (
        <span className="faint">Raise two beasts of one kind to level {PAIR_MIN_LEVEL} (Mature) to breed them. Their young take their blood.</span>
      ) : (
        <>
          <div className="row wrap">
            <SteadySelect aria-label="First beast to pair" value={first} onChange={(e) => { setFirst(e.target.value); setSecond(''); }}>
              <option value="">Choose a beast…</option>
              {mature.map((b) => (
                <option key={b.uid} value={b.uid}>
                  {name(b.uid)} · Lv {beastLevel(s, b)} · purity {Math.floor(beastPurity(b))}
                </option>
              ))}
            </SteadySelect>
            <SteadySelect aria-label="Its mate" value={second} disabled={!firstBeast} onChange={(e) => setSecond(e.target.value)}>
              <option value="">{!firstBeast ? 'Then its mate…' : mates.length ? 'Choose its mate…' : crossing ? 'No other Mature beast' : 'No other Mature beast of its kind'}</option>
              {mates.map((b) => (
                <option key={b.uid} value={b.uid}>
                  {name(b.uid)} · Lv {beastLevel(s, b)} · purity {Math.floor(beastPurity(b))}
                  {firstBeast && b.species !== firstBeast.species ? ' · a cross' : ''}
                </option>
              ))}
            </SteadySelect>
            <button className="small primary" disabled={!first || !second || !!why} onClick={() => { if (game.setPair(Number(first), Number(second))) { setFirst(''); setSecond(''); } }}>
              Pair them
            </button>
          </div>
          {why && <span className="warning-text text-xs">{why}</span>}
          {atSide.length > 0 && (
            <span className="faint text-xs">
              {atSide.length === 2 ? 'Both leave your side' : `${name(Number(atSide[0]))} leaves your side`} while they breed.
            </span>
          )}
          {firstBeast && secondBeast && (
            <BreedPreviewLines
              a={firstBeast}
              b={secondBeast}
              onSwap={
                isCross(firstBeast, secondBeast)
                  ? () => {
                      // Only the choice turns round: nothing starts until Pair them.
                      setFirst(String(secondBeast.uid));
                      setSecond(String(firstBeast.uid));
                    }
                  : undefined
              }
            />
          )}
          <span className="faint text-xs">
            The young takes its parents' blood purity, a little more or less; now and then one hatches with a gift of its own, which it can pass on.
            {crossing ? '' : ` Two of different kinds cross from Beast Taming ${CROSS_TAMING_LEVEL}.`}
          </span>
        </>
      )}
    </section>
  );
}

/**
 * What a pair would give (stage 66, systems/beasts.ts breedPreview): the young's kind, the second kind's
 * bonuses a cross carries, its purity and odds, and the named gift's separate roll. Short lines, so a
 * phone reads it whole. A cross can be turned round, since the young takes the first one's kind.
 */
function BreedPreviewLines({ a, b, onSwap, swapNote }: { a: BeastInstance; b: BeastInstance; onSwap?: () => void; swapNote?: string }) {
  const p = breedPreview(a, b);
  const kind = BEAST_BY_ID[p.species];
  const other = p.cross ? BEAST_BY_ID[p.cross] : null;
  const per = (n: number) => `${Math.round(n * 100)}%`;
  const giftNames = p.gift.fromParents.map((id) => BEAST_GIFT_BY_ID[id]?.name ?? id);
  return (
    <div className="col text-xs breed-preview" style={{ gap: 2 }}>
      <span>
        The young: {kind.icon} <strong>{kind.name}</strong>
        {other && (
          <>
            {' '}
            with {other.icon} {other.name} blood
          </>
        )}
        . Purity about {p.purity.mid} ({p.purity.low} to {p.purity.high}){p.crossCost ? `, ${p.crossCost} thinner for the cross` : ''}.
      </span>
      {other && (
        <span>
          From its {other.name} blood, each level: {p.secondaryPerLevel.map((m) => describeModifier(m.key, m.value)).join(', ')} ({per(CROSS_SHARE)} of a {other.name}'s).
        </span>
      )}
      <span>
        {other ? `Each egg quickens ${per(p.take)} of the time.` : 'An egg every 8 hours.'}{' '}
        {giftNames.length
          ? `A named gift is its own roll: ${per(p.gift.inheritChance)} to inherit ${giftNames.join(' or ')}, else ${per(p.gift.newChance / (1 - p.gift.inheritChance))} for a new one.`
          : `A named gift is its own roll: ${per(p.gift.newChance)} for one of its own.`}
      </span>
      {other && <span className="faint">The {other.name} blood is the young's alone: its own young breed as its kind, the {kind.name}.</span>}
      {onSwap && (
        <span className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
          <button className="small" onClick={onSwap} title={`The young takes the first one's kind: ${an(other?.name ?? '')} with ${kind.name} blood instead`}>
            ⇄ Swap parents
          </button>
          {swapNote && <span className="faint">{swapNote}</span>}
        </span>
      )}
    </div>
  );
}

function Incubator({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const unlocked = index < incubatorCount(s);
  const inc = s.beasts.incubators[index];

  if (!unlocked) {
    return (
      <div className="card locked">
        <strong>🔒 Incubator {index + 1}</strong>
        <span className="faint">Beast Pen level {index + 1}</span>
      </div>
    );
  }
  if (inc) {
    const species = SPECIES_BY_EGG[inc.eggItem];
    return (
      <div className="card active">
        <strong>
          🥚 {species.name}
        </strong>
        {inc.blood && (
          <span className="text-xs">
            Bred in your pen · purity {inc.blood.purity}
            {inc.blood.gift && BEAST_GIFT_BY_ID[inc.blood.gift] ? ` · ${BEAST_GIFT_BY_ID[inc.blood.gift].name}` : ''}
            {inc.blood.cross && BEAST_BY_ID[inc.blood.cross] ? ` · crossed with ${BEAST_BY_ID[inc.blood.cross].name}` : ''}
          </span>
        )}
        <Bar value={inc.progressSec} max={species.hatchSec} kind="gold" />
        <span className="faint text-xs">
          Hatches in {duration(Math.max(0, species.hatchSec - inc.progressSec) / waitSpeed(s))}
        </span>
        <button
          className="small danger"
          onClick={() => game.removeEgg(index)}
          title={inc.blood ? 'The egg goes back to storage as a plain egg: its warmth and its bred blood are lost' : "The egg's warmth is lost"}
        >
          Remove egg
        </button>
      </div>
    );
  }
  const eggs = Object.keys(s.bank).filter((id) => SPECIES_BY_EGG[id] && s.bank[id] > 0).sort(compareItems);
  return (
    <div className="card">
      <strong>Incubator {index + 1}</strong>
      <span className="faint">Empty</span>
      <SteadySelect aria-label="Egg to incubate" value={choice} onChange={(e) => setChoice(e.target.value)}>
        <option value="">{eggs.length ? 'Choose an egg…' : 'No eggs in storage'}</option>
        {eggs.map((id) => {
          const sp = SPECIES_BY_EGG[id];
          // Why an egg will not go in, on the egg itself: players missed it in the Chronicle.
          const why = eggCheck(s, id);
          return (
            <option key={id} value={id} disabled={!why.ok}>
              {sp.name} ({s.bank[id]}){why.ok ? '' : `. ${why.reason}`}
            </option>
          );
        })}
      </SteadySelect>
      {eggs.some((id) => !eggCheck(s, id).ok) && <span className="faint text-xs">An egg that will not hatch for you yet says why.</span>}
      {choice && (
        <ul className="col text-xs" style={{ gap: 2, margin: 0, paddingLeft: 16 }} aria-label="What this egg asks">
          {eggRequirements(s, choice).map((r) => (
            <li key={r.label} className={r.status === 'outstanding' ? 'warning-text' : r.status === 'waived' ? 'gold' : 'jade'}>
              {r.status === 'met' ? 'Met: ' : r.status === 'waived' ? 'Set aside: ' : 'Still to meet: '}
              {r.label}
              {r.note ? ` (${r.note})` : ''}
            </li>
          ))}
        </ul>
      )}
      <button className="small primary" disabled={!choice} onClick={() => { game.placeEgg(index, choice); setChoice(''); }}>
        Incubate
      </button>
    </div>
  );
}

function CompanionSlot({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const unlocked = index < companionSlotCount(s);
  const uid = s.beasts.companions[index];
  const beast = uid !== null ? s.beasts.owned.find((b) => b.uid === uid) : undefined;

  if (!unlocked) {
    return (
      <div className="card locked">
        <strong>🔒 Companion Slot {index + 1}</strong>
        <span className="faint">Beast Pen level {index === 1 ? 3 : 5}</span>
      </div>
    );
  }
  const others = s.beasts.owned.filter((b) => !s.beasts.companions.includes(b.uid) && !inPair(s, b.uid));
  return (
    <div className={`card ${beast ? 'active' : ''}`}>
      <strong>
        {beast ? `${BEAST_BY_ID[beast.species].icon} ${beastName(beast)} #${beast.uid}` : `Companion Slot ${index + 1}`}
      </strong>
      {beast && (
        <span className="faint">
          Lv {beastLevel(s, beast)} · Bound {beast.bound ?? 0} of {MAX_BOUND} · strikes for {pct(companionPower(s, beast), 0)} of your attack
        </span>
      )}
      <SteadySelect aria-label={`Beast for companion slot ${index + 1}`} value="" onChange={(e) => e.target.value && game.setCompanion(index, Number(e.target.value))}>
        <option value="">{beast ? 'Swap for…' : others.length ? 'Choose a beast…' : 'No free beasts'}</option>
        {others.map((b) => (
          <option key={b.uid} value={b.uid}>
            {beastName(b)} #{b.uid} Lv {beastLevel(s, b)}
          </option>
        ))}
      </SteadySelect>
      {beast && (
        <button className="small" onClick={() => game.setCompanion(index, null)}>
          Dismiss
        </button>
      )}
    </div>
  );
}

/**
 * How much to feed (roadmap stage 52): to the next level or to your taming limit, worked out from the
 * food's worth, or all you hold, with the food it will use said before you press. Nothing past the
 * limit is eaten (systems/beasts.ts feeds one at a time).
 */
/** The blood purity one of this food gives this beast: a core of its own line most, another line's none (systems/beasts.ts feedBeast). */
/** How many foods lead the chooser, the best for this beast, before the rest. */
const BEST_FOODS = 5;

function purityPerFeed(food: string, species: string): number {
  const line = lineCoreSpecies(food);
  return line ? (line === species ? LINE_CORE_PURITY : 0) : (CORE_PURITY[food] ?? 0);
}

function FeedAmount({ uid, food, level, cap }: { uid: number; food: string; level: number; cap: number }) {
  const game = useGame();
  const s = game.state;
  const have = itemCount(s, food);
  const capped = level >= cap;
  const toNext = foodsToLevel(s, uid, food, level + 1);
  const toCap = foodsToLevel(s, uid, food, cap);
  // At the limit only a beast core still does something (its blood purity), and one meal warms it.
  const beast = s.beasts.owned.find((b) => b.uid === uid);
  const purityEach = beast ? purityPerFeed(food, beast.species) : 0;
  const toPurity = beast && purityEach > 0 ? Math.max(0, Math.ceil((FEED_PURITY_CAP - beastPurity(beast)) / purityEach)) : 0;
  const [n, setN] = useState(Math.max(1, Math.min(have, capped ? Math.max(1, toPurity) : toNext)));
  const qty = Math.max(1, Math.min(n, have));
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      <AmountPicker
        label={`How many ${ITEMS[food]?.name ?? 'food'} to feed`}
        value={qty}
        max={have}
        onChange={setN}
        presets={
          capped
            ? [
                ...(toPurity > 0 ? [{ label: 'To purity limit', n: toPurity, title: `Enough for blood purity ${FEED_PURITY_CAP}, as far as feeding takes it` }] : []),
                { label: 'All', n: have, title: 'All you hold' },
              ]
            : [
                { label: 'Next level', n: toNext, title: `Enough for level ${level + 1}` },
                { label: 'To your limit', n: toCap, title: `Enough for level ${cap}, your taming limit` },
                { label: 'All', n: have, title: 'All you hold' },
              ]
        }
      />
      <button className="small primary" disabled={have < 1} onClick={() => game.feedBeast(uid, food, qty)}>
        Feed {qty.toLocaleString()}
      </button>
      {!capped && toNext > have && <span className="faint text-xs">{toNext.toLocaleString()} would reach the next level; you hold {have.toLocaleString()}.</span>}
      {capped && (
        <span className="faint text-xs">
          At your taming limit it grows no more. {purityEach > 0 ? 'This core still raises its blood purity, up to ' + FEED_PURITY_CAP + '.' : 'A meal only warms it now; a beast core of its own line raises its blood purity.'}
        </span>
      )}
    </div>
  );
}

function PackmateLine({ uid }: { uid: number }) {
  const game = useGame();
  const s = game.state;
  const beast = s.beasts.owned.find((b) => b.uid === uid)!;
  const move = packMoveOf(beast.species);
  if (s.raceLife.packmate === uid) {
    const step = packStep(s);
    return (
      <span className="text-xs">
        🐾 Your packmate. {step > 0 ? `In a fight it ${packMoveText(move, step)}.` : `${s.raceLife.bond} of ${RACE_NUMBERS.packSteps[0]} foes slain together before it learns its move.`}
      </span>
    );
  }
  const blocked = packmateBlocker(s, beast);
  const switching = s.raceLife.packmate !== null && s.raceLife.bond > 0;
  return (
    <span className="row wrap text-xs" style={{ gap: 6, alignItems: 'center' }}>
      <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.setPackmate(uid)}>
        Make it your packmate
      </button>
      <span className="muted">
        Its move: it {packMoveText(move, 1)}.{switching ? ' Your bond with the one before starts again from nothing.' : ''}
      </span>
      {blocked && <span className="faint">{blocked}.</span>}
    </span>
  );
}

/**
 * A beast's food list, filled when it is opened and steady while it is. It used to be sorted and
 * written out ten times a second for every beast at once, closed or not: with a full pen and a full
 * larder that was all the processor had, and the page stopped answering (measured 2026-12-21).
 */
function FoodSelect({ uid, value, onPick }: { uid: number; value: string; onPick: (food: string) => void }) {
  const game = useGame();
  const s = game.state;
  const [foods, setFoods] = useState<ReactNode | null>(null);
  const beast = findBeast(s, uid);
  if (!beast) return null;
  const fill = () => setFoods((had: ReactNode | null) => had ?? foodOptions(s, beast));
  return (
    <select
      aria-label={`Food for ${BEAST_BY_ID[beast.species].name}`}
      value={value}
      onPointerDown={fill}
      onFocus={fill}
      onBlur={() => setFoods(null)}
      onChange={(e) => onPick(e.target.value)}
      style={{ flex: 1 }}
    >
      <option value="">Feed…</option>
      {foods ?? (value && <option value={value}>{ITEMS[value].name}, have {s.bank[value] ?? 0}</option>)}
    </select>
  );
}

/** Its favourite first, then the rest by what each gives it. */
function foodOptions(s: GameState, beast: BeastInstance): ReactNode {
  const capped = beastLevel(s, beast) >= beastLevelCap(s);
  const liked = LIKED_DISH[beast.species];
  const growth = feedGrowth(s);
  const purity = (id: string) => purityPerFeed(id, beast.species);
  const each = (id: string) => feedEachWith(growth, id, beast.species);
  const foods = Object.keys(s.bank)
    .filter((id) => s.bank[id] > 0 && feedValue(id) > 0)
    .sort((a, b) => (capped ? Number(purity(b) > 0) - Number(purity(a) > 0) : 0) || Number(b === liked) - Number(a === liked) || each(b) - each(a));
  const option = (id: string) => (
    <option key={id} value={id}>
      {id === liked ? '★ ' : ''}
      {ITEMS[id].name} ({capped ? (purity(id) > 0 ? `+${purity(id)} purity` : 'warms only') : `+${fmt(each(id))} xp`}, have {s.bank[id]}){id === liked ? ', its favourite' : ''}
    </option>
  );
  // What helps this beast first, in a short group, the rest under its own heading (the UI review,
  // 2026-12-09): late on, dozens of grades of food filled the list and most only warmed it.
  const best = capped ? foods.filter((id) => purity(id) > 0) : foods.slice(0, BEST_FOODS);
  const rest = foods.filter((id) => !best.includes(id));
  if (!best.length || !rest.length) return foods.map(option);
  return (
    <>
      <optgroup label={capped ? 'Raises its purity' : 'Best for it'}>{best.map(option)}</optgroup>
      <optgroup label={capped ? 'Only warms it' : 'Other food'}>{rest.map(option)}</optgroup>
    </>
  );
}

function BeastCard({ uid, justBound, onBound }: { uid: number; justBound: boolean; onBound: (r: BindResult) => void }) {
  const game = useGame();
  const s = game.state;
  const [food, setFood] = useState('');
  const beast = s.beasts.owned.find((b) => b.uid === uid)!;
  const species = BEAST_BY_ID[beast.species];
  const level = beastLevel(s, beast);
  const cap = beastLevelCap(s);
  const capped = level >= cap;
  const cur = beastXpForLevel(level);
  const next = beastXpForLevel(level + 1);
  const isCompanion = s.beasts.companions.includes(uid);
  const breeding = inPair(s, uid);
  const gift = beast.gift ? BEAST_GIFT_BY_ID[beast.gift] : undefined;
  const feeling = feelingOf(beast);
  const evolved = isEvolved(beast);
  const name = beastName(beast);
  const liked = LIKED_DISH[beast.species];
  // The beast that took a spare in is brought into view, so it is found among many (a fresh bind
  // seemed to make a beast vanish when the one that took it in sat off-screen).
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (justBound) cardRef.current?.scrollIntoView({ block: 'nearest' });
  }, [justBound]);

  return (
    <div ref={cardRef} className={`card ${isCompanion ? 'active' : ''}`}>
      <div className="spread wrap">
        <strong>
          <FavStar fav={`beast:${uid}`} name={name} />
          {/* The old portrait stands in, marked, until the evolved form is painted (docs/STAGE-56-BEASTS-PLAN.md). */}
          <span className={evolved ? 'beast-evolved-mark' : undefined}>{species.icon}</span> {name} <span className="faint text-xs">#{uid}</span>
          {beast.nick && <span className="faint text-xs"> · {beastKindName(beast)}</span>}
        </strong>
        {evolved && <span className="tag state-tag">Evolved</span>}
        {isCompanion && <span className="tag state-tag">At your side</span>}
        {breeding && <span className="tag state-tag">In the pen</span>}
        {beast.hunt && <span className="tag state-tag">Hunting</span>}
        {justBound && <span className="tag state-tag">Just bound</span>}
        <span className="tag">{growthStage(level)}</span>
        {/* Your own order (Guildhart): a beast moves past others of its own mark, starred among starred. */}
        <span className="row" style={{ gap: 4 }}>
          <button className="small" disabled={!canMoveBeast(s, uid, -1)} aria-label={`Move ${name} #${uid} earlier`} title="Move earlier on this page" onClick={() => game.moveBeast(uid, -1)}>
            ↑
          </button>
          <button className="small" disabled={!canMoveBeast(s, uid, 1)} aria-label={`Move ${name} #${uid} later`} title="Move later on this page" onClick={() => game.moveBeast(uid, 1)}>
            ↓
          </button>
        </span>
      </div>
      <div className="faint text-xs">{evolved ? EVOLUTIONS[beast.species]?.line : species.description}</div>
      <div className="spread faint text-xs">
        <span>
          Level {level} / {cap} · Bound {beast.bound ?? 0} of {MAX_BOUND}
        </span>
        <span>{capped ? 'At your taming limit' : `${fmtInt(beast.xp - cur)} / ${fmtInt(next - cur)} xp`}</span>
      </div>
      <Bar value={capped ? 1 : (beast.xp - cur) / (next - cur)} max={1} kind="violet" />
      <ModifierList modifiers={beastModifiers(s, beast)} />
      <span className="faint text-xs">
        Combat: {pct(companionPower(s, beast), 0)} of your attack per strike
      </span>
      <span className="text-xs">
        Blood purity {Math.floor(beastPurity(beast))} of {PURITY_MAX}: +{Math.round((PURITY_BONUS * beastPurity(beast) * 100) / PURITY_MAX)}% to what it gives
      </span>
      <span className="text-xs">
        <strong>{feeling.name}</strong>
        {feeling.mult !== 1 ? ` (${feeling.mult > 1 ? '+' : '−'}${Math.round(Math.abs(feeling.mult - 1) * 100)}% to what it gives and strikes)` : ''}: {feelingWhy(s, beast)}
      </span>
      {gift && (
        <span className="jade text-xs">
          A gift of its own: {gift.name}. {gift.description}
        </span>
      )}
      {beast.cross && BEAST_BY_ID[beast.cross] && (
        <span className="jade text-xs">
          Crossblood: {BEAST_BY_ID[beast.cross].icon} {BEAST_BY_ID[beast.cross].name} in its blood, adding{' '}
          {BEAST_BY_ID[beast.cross].perLevel.map((m) => describeModifier(m.key, Math.round(m.value * CROSS_SHARE * beastLevel(s, beast) * 100) / 100)).join(', ')} at its level
          ({Math.round(CROSS_SHARE * 100)}% of a {BEAST_BY_ID[beast.cross].name}'s, before purity). Its own young breed as its kind.
        </span>
      )}
      {(beast.bound ?? 0) > 0 && (
        <span className="jade text-xs">
          {beast.bound} of {MAX_BOUND} of its kind bound into it: +{Math.round(BIND_BONUS * Math.min(MAX_BOUND, beast.bound) * 100)}% to everything
        </span>
      )}
      {liked && ITEMS[liked] && (
        <span className="faint text-xs">
          Likes {ITEMS[liked].name} best: half as much growth again, and it warms to you faster.
        </span>
      )}
      <EvolveLine uid={uid} />
      <div className="text-xs">
        <IdleHour id={beastKey(uid)} />
      </div>
      {capped && (
        <span className="faint text-xs">
          At your taming limit ({cap}) feeding no longer grows it. A beast core raises its blood purity (up to {FEED_PURITY_CAP}); any other food only warms it. Raise Beast Taming to let it grow.
        </span>
      )}
      <div className="row wrap">
        <FoodSelect uid={uid} value={food} onPick={setFood} />
      </div>
      {food && <FeedAmount key={food} uid={uid} food={food} level={level} cap={cap} />}
      {/* A spare: bound into one of its own kind, it makes that one stronger (systems/beasts.ts). */}
      {!isCompanion && !breeding && bindTarget(s, uid) && <BindButton uid={uid} onBound={onBound} />}
      {!isCompanion && bindTarget(s, uid) && <span className="faint text-xs detail-simple-only">Binding gives this beast up for good to make its kin stronger.</span>}
      {!isCompanion && bindTarget(s, uid) && bindBlocker(s, uid) && <span className="faint text-xs">{bindBlocker(s, uid)}</span>}
      {/* Out hunting: it brings home the ordinary materials of its own grade or lower, slowly, even while you are away. */}
      <div className="col" style={{ gap: 2 }}>
        <div className="row wrap">
          {beast.hunt ? (
            <button className="small" onClick={() => game.setBeastHunting(uid, false)}>
              Call it back
            </button>
          ) : (
            <button className="small" disabled={!!huntBlocker(s, uid)} onClick={() => game.setBeastHunting(uid, true)}>
              Send it hunting
            </button>
          )}
        </div>
        {!beast.hunt && huntBlocker(s, uid) && <span className="faint text-xs">{huntBlocker(s, uid)}</span>}
        {beast.hunt && <span className="text-xs">Hunting: a kill's worth of game every {Math.round(HUNT_KILL_SEC / 60)} minute, nothing above its own grade, no bosses.</span>}
        {(beast.brought?.length ?? 0) > 0 && <span className="faint text-xs">Brought home lately: {beast.brought!.join(', ')}.</span>}
      </div>
      {/* A Spirit Beastkin's packmate (roadmap stage 63, systems/races.ts): one at a time. */}
      {raceOf(s).id === 'beastkin' && <PackmateLine uid={uid} />}
      <BeastNaming uid={uid} />
      <ConfirmButton
        className="small danger"
        question={`Release your ${name}? This cannot be undone.`}
        confirm="Release it"
        onConfirm={() => game.releaseBeast(uid)}
      >
        Release {name}
      </ConfirmButton>
    </div>
  );
}

/** A name of your own for a beast (Shinobi, 2026-12-05): folded away, since most go by their kind's. */
function BeastNaming({ uid }: { uid: number }) {
  const game = useGame();
  const beast = findBeast(game.state, uid);
  const [draft, setDraft] = useState(beast?.nick ?? '');
  if (!beast) return null;
  const same = draft.trim() === (beast.nick ?? '');
  return (
    <details>
      <summary className="text-xs">{beast.nick ? 'Rename it' : 'Give it a name'}</summary>
      <form
        className="row wrap"
        onSubmit={(e) => {
          e.preventDefault();
          game.renameBeast(uid, draft);
        }}
      >
        <input aria-label={`A name for your ${beastKindName(beast)} #${uid}`} maxLength={BEAST_NAME_MAX} value={draft} placeholder={beastKindName(beast)} onChange={(e) => setDraft(e.target.value)} style={{ minWidth: 0, flex: 1 }} />
        <button type="submit" className="small" disabled={same}>
          {draft.trim() ? 'Name it' : 'Use its kind’s name'}
        </button>
      </form>
    </details>
  );
}

/**
 * Evolving (roadmap stage 56, Release 2): one line until the beast is near it, then what it asks, and
 * the button once all is met. The change is for good, so it is asked first, and then shown.
 */
function EvolveLine({ uid }: { uid: number }) {
  const game = useGame();
  const s = game.state;
  const beast = s.beasts.owned.find((b) => b.uid === uid);
  const [moment, setMoment] = useState<{ from: string; to: string; line: string; icon: string } | null>(null);
  if (!beast) return null;
  const evo = EVOLUTIONS[beast.species];
  const needs = evolveNeeds(s, beast);
  const shown = moment && <EvolutionMoment {...moment} onClose={() => setMoment(null)} />;
  if (!evo || needs.length === 0) return shown || null;
  const near = beastLevel(s, beast) >= EVOLVE_LEVEL || beastPurity(beast) >= EVOLVE_PURITY;
  if (!near) {
    return <span className="faint text-xs">Evolves into the {evo.name} at level {EVOLVE_LEVEL} and blood purity {EVOLVE_PURITY}. Beast cores fed to it raise its purity.</span>;
  }
  const species = BEAST_BY_ID[beast.species];
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-xs">Evolves into the {evo.name}:</span>
      <ul className="col text-xs" style={{ gap: 2, margin: 0, paddingLeft: 16 }} aria-label="What evolving asks">
        {needs.map((n) => (
          <li key={n.label} className={n.met ? 'jade' : 'warning-text'}>
            {n.met ? 'Met: ' : 'Still to meet: '}
            {n.label}
          </li>
        ))}
      </ul>
      {canEvolve(s, beast) && (
        <ConfirmButton
          className="small primary"
          question={
            <>
              {`Evolve your ${species.name} #${uid} into the ${evo.name}? It takes ${EVOLVE_CORES} ${ITEMS[evolveCore(species.tamingLevel)]?.name ?? 'cores'}, and the change is for good.`}
              {/* Which beast changes, that it is for good, and what it keeps (the Foundations audit, 8 Dec 2026). */}
              <BeastStakes uid={uid} />
            </>
          }
          confirm="Evolve it"
          onConfirm={() => {
            if (game.evolveBeast(uid)) setMoment({ from: species.name, to: evo.name, line: evo.line, icon: species.icon });
          }}
        >
          Evolve
        </ConfirmButton>
      )}
      {shown}
    </div>
  );
}

/** The moment a beast sheds its old form: it plays once, and can be skipped. */
function EvolutionMoment({ from, to, line, icon, onClose }: { from: string; to: string; line: string; icon: string; onClose: () => void }) {
  // With motion off there is nothing to play, so it is over at once.
  const [done, setDone] = useState(
    () => document.documentElement.dataset.motion === 'reduced' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  return (
    <Modal title="It sheds its old form" onClose={onClose}>
      <div className="evolution-moment" onAnimationEnd={(e) => e.animationName === 'evolution-arrive' && setDone(true)}>
        <span className="evolution-from">{from}</span>
        <span className="evolution-icon beast-evolved-mark" aria-hidden="true">{icon}</span>
        <strong className="evolution-to">{to}</strong>
        <span className="evolution-line">{line}</span>
      </div>
      <div className="row">
        <button className={done ? 'primary' : ''} onClick={onClose} autoFocus>
          {done ? 'Continue' : 'Skip'}
        </button>
      </div>
    </Modal>
  );
}

/**
 * Binding a spare, asked in a dialog that names both beasts by number and what changes (Atyi: a bind
 * into "your other" rabbit seemed to raise nothing, since it was not said which one took it in). The
 * dialog holds the ids it showed and the bind acts on exactly those; if that one can no longer take
 * it, nothing happens and the dialog says why. One press binds once.
 */
function BindButton({ uid, onBound }: { uid: number; onBound: (r: BindResult) => void }) {
  const game = useGame();
  const s = game.state;
  const [intoUid, setIntoUid] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fired = useRef(false);
  const blocked = bindBlocker(s, uid);
  const spare = s.beasts.owned.find((b) => b.uid === uid);
  if (!spare) return null;
  const name = BEAST_BY_ID[spare.species].name;
  const open = () => {
    const target = bindTarget(s, uid);
    if (!target) return;
    fired.current = false;
    setError(null);
    setIntoUid(target.uid);
  };
  const close = () => setIntoUid(null);
  const into = intoUid === null ? undefined : s.beasts.owned.find((b) => b.uid === intoUid);
  const plan = intoUid === null ? null : bindPlan(s, uid, intoUid);
  const why = intoUid === null ? null : bindIntoBlocker(s, uid, intoUid);
  const choices = bindCandidates(s, uid);
  const atSide = (b: { uid: number }) => s.beasts.companions.includes(b.uid);
  const confirm = () => {
    if (fired.current || intoUid === null) return;
    fired.current = true;
    const before = bindPlan(s, uid, intoUid);
    if (before && game.bindBeast(uid, intoUid)) {
      onBound({ spareUid: uid, intoUid, name, boundBefore: before.boundBefore, boundAfter: before.boundAfter, xpGain: before.xpGain });
      close();
      return;
    }
    fired.current = false;
    setError(`Nothing was bound, both beasts are as they were: ${bindIntoBlocker(game.state, uid, intoUid) ?? 'it could not be done.'}`);
  };
  return (
    <>
      <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={open}>
        Bind into its kin
      </button>
      {intoUid !== null && (
        <Modal title={`Bind ${name} #${uid}?`} onClose={close}>
          <div className="col stack-2">
            <span>
              Spare, given up for good: {name} #{uid} · Lv {beastLevel(s, spare)} · {fmtInt(spare.xp)} xp
            </span>
            {choices.length > 1 && (
              <label className="col stack-1">
                <span className="text-sm">Bind it into</span>
                <SteadySelect value={intoUid} onChange={(e) => setIntoUid(Number(e.target.value))}>
                  {choices.map((b) => (
                    <option key={b.uid} value={b.uid}>
                      {`${name} #${b.uid} · Lv ${beastLevel(s, b)} · Bound ${b.bound ?? 0} of ${MAX_BOUND}${atSide(b) ? ' · at your side' : ''}`}
                    </option>
                  ))}
                </SteadySelect>
              </label>
            )}
            {into && (
              <span>
                Takes it in: {name} #{into.uid}
                {atSide(into) ? ' (at your side)' : ''} · Lv {beastLevel(s, into)}
              </span>
            )}
            {plan ? (
              <strong className="jade">
                Bound {plan.boundBefore} → {plan.boundAfter} of {MAX_BOUND} · +{fmtInt(plan.xpGain)} XP
                {plan.levelAfter > plan.levelBefore ? ` · Lv ${plan.levelBefore} → ${plan.levelAfter}` : ''}
              </strong>
            ) : (
              <span className="danger-text">{why}</span>
            )}
            {/* What the spare takes with it, and which beast changes (the Foundations audit, 8 Dec 2026). */}
            {plan && <BeastStakes uid={uid} intoUid={intoUid} />}
            <span className="faint text-xs">
              Each one bound in makes it {Math.round(BIND_BONUS * 100)}% stronger for good, and it takes {Math.round(BIND_XP_SHARE * 100)}% of the spare's experience.
            </span>
            {error && (
              <span className="danger-text text-sm" role="alert">
                {error}
              </span>
            )}
          </div>
          <div className="row wrap confirm-row">
            <button data-autofocus onClick={close}>
              Keep both
            </button>
            <button className="primary" disabled={!plan} onClick={confirm}>
              Bind #{uid} into #{intoUid}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

// ── Puppetry ─────────────────────────────────────────────

export function PuppetPanel() {
  const game = useGame();
  const s = game.state;
  const workshop = roomLevel(s, 'puppetWorkshop');

  if (workshop === 0) {
    return (
      <section className="panel col mb-4">
        <h2 className="h3">Puppet Workshop</h2>
        <span className="faint">Build a Puppet Workshop in your Cave Abode to put your puppets to work.</span>
        {/* A puppeteer fights beside puppets from the first day, workshop or none (roadmap stage 41). */}
        {s.player.activePath === 'kuilei' && (
          <div className="grid">
            <CombatPuppetSlots />
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="panel col mb-4">
      <div className="spread wrap">
        <h2 className="h3">Puppet Workshop</h2>
        <span className="faint">
          Workers gather on their own, even offline, for {puppetXpMult(s) >= 0.2 ? 'a fifth' : 'a tenth'} of the xp you earn working it yourself
          {puppetXpMult(s) < 0.2 && ` (a fifth with the workshop at level ${SENSE_WORKERS_WORKSHOP})`}.
        </span>
      </div>
      <div className="grid">
        {Array.from({ length: Math.max(MAX_WORKERS, workerSlotCount(s)) }, (_, i) => (
          <WorkerSlot key={i} index={i} />
        ))}
        <CombatPuppetSlots />
      </div>
      {s.puppets.workers.some((w) => w.puppet) && (
        <div className="row wrap">
          <button className="small" onClick={() => game.recallWorkers()}>
            Remove every worker puppet
          </button>
        </div>
      )}
      <PuppetLayouts />
      <TreatiseShelf />
    </section>
  );
}

/**
 * Worker layouts (Ava, Legion: "saved puppet setups like formations"): the worker slots kept under a
 * name and laid out again with one press, from the puppets you hold, saying what is short.
 */
/**
 * The pack kept as a layout and called again with one press: the beast in each companion slot and the
 * beasts sent out hunting (Genocidio, 2026-12-05). Worker layouts' own card, for beasts.
 */
function BeastLayouts() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const layouts = beastLayouts(s);
  const named = (uid: number) => {
    const b = findBeast(s, uid);
    return b ? `${beastName(b)} #${uid}` : `#${uid}, gone`;
  };
  const describe = (layout: BeastLayout) => {
    const side = layout.companions.flatMap((uid) => (uid === null ? [] : [named(uid)]));
    const parts = [side.length ? `At your side: ${side.join(', ')}` : 'No one at your side'];
    if (layout.hunting.length) parts.push(`Hunting: ${layout.hunting.map(named).join(', ')}`);
    return parts.join(' · ');
  };
  return (
    <div className="card col" style={{ gap: 6 }}>
      <strong>Beast layouts</strong>
      <span className="faint text-xs detail-2">
        Keep your pack as a layout and call it again with one press: which beast is at your side in each slot, and which are out hunting. Up to {BEAST_LAYOUTS_MAX}.
      </span>
      {layouts.map((layout, i) => {
        const inUse = beastLayoutInUse(s, layout);
        const missing = beastLayoutMissing(s, layout);
        return (
          <div key={i} className={`card col ${inUse ? 'active' : ''}`} style={{ gap: 4 }} aria-current={inUse ? 'true' : undefined}>
            <strong>
              {layout.name} {inUse && <span className="tag jade">In use</span>}
            </strong>
            <span className="muted text-xs">{describe(layout)}</span>
            {missing.length > 0 && <span className="warning-text text-xs">Short of: {missing.join(', ')}</span>}
            <div className="row wrap">
              <button className="small" disabled={inUse} onClick={() => game.loadBeastLayout(i)}>
                {inUse ? 'Laid out' : 'Lay out'}
              </button>
              <button className="small" onClick={() => game.saveBeastLayout(i, layout.name)}>
                Save the pack as it is now
              </button>
              <ConfirmButton className="small" question={`Forget the layout "${layout.name}"?`} confirm="Forget it" onConfirm={() => game.deleteBeastLayout(i)}>
                Forget
              </ConfirmButton>
            </div>
          </div>
        );
      })}
      {layouts.length < BEAST_LAYOUTS_MAX && (
        <div className="row wrap">
          <label className="row stack-1 text-sm">
            Name
            <input aria-label="Name for a new beast layout" placeholder={`Layout ${layouts.length + 1}`} maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button
            onClick={() => {
              game.saveBeastLayout(layouts.length, name);
              setName('');
            }}
          >
            Save the pack as a layout
          </button>
        </div>
      )}
    </div>
  );
}

function PuppetLayouts() {
  const game = useGame();
  const s = game.state;
  const [name, setName] = useState('');
  const layouts = puppetLayouts(s);
  const describe = (workers: { puppet: string | null; actionId: string | null }[]) => {
    const parts = workers.flatMap((w) => (w.puppet ? [`${PUPPET_BY_ITEM[w.puppet]?.name ?? w.puppet}${w.actionId ? `: ${SKILL_ACTIONS[w.actionId]?.name ?? w.actionId}` : ', idle'}`] : []));
    return parts.length ? parts.join(' · ') : 'Every slot empty';
  };
  return (
    <div className="card col" style={{ gap: 6 }}>
      <strong>Worker layouts</strong>
      <span className="faint text-xs detail-2">
        Keep your worker slots as a layout and lay them out again with one press: which puppet sits where and what it does. Up to {PUPPET_LAYOUTS_MAX}.
      </span>
      {layouts.map((layout, i) => {
        const inUse = puppetLayoutInUse(s, layout);
        const missing = puppetLayoutMissing(s, layout);
        return (
          <div key={i} className={`card col ${inUse ? 'active' : ''}`} style={{ gap: 4 }} aria-current={inUse ? 'true' : undefined}>
            <strong>
              {layout.name} {inUse && <span className="tag jade">In use</span>}
            </strong>
            <span className="muted text-xs">{describe(layout.workers)}</span>
            {missing.length > 0 && <span className="warning-text text-xs">Short of: {missing.join(', ')}</span>}
            <div className="row wrap">
              <button className="small" disabled={inUse} onClick={() => game.loadPuppetLayout(i)}>
                {inUse ? 'Laid out' : 'Lay out'}
              </button>
              <button className="small" onClick={() => game.savePuppetLayout(i, layout.name)}>
                Save the slots as they are now
              </button>
              <ConfirmButton className="small" question={`Forget the layout "${layout.name}"?`} confirm="Forget it" onConfirm={() => game.deletePuppetLayout(i)}>
                Forget
              </ConfirmButton>
            </div>
          </div>
        );
      })}
      {layouts.length < PUPPET_LAYOUTS_MAX && (
        <div className="row wrap">
          <label className="row stack-1 text-sm">
            Name
            <input aria-label="Name for a new worker layout" placeholder={`Layout ${layouts.length + 1}`} maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <button
            onClick={() => {
              game.savePuppetLayout(layouts.length, name);
              setName('');
            }}
          >
            Save the slots as a layout
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * The Treatise shelf (roadmap stage 40, flawzz: "a slot where you can add things like treatise on
 * the craft to auto use"): turned on, a new Treatise on the Crafts is opened by itself when the last
 * one's half hour runs out, while you or a puppet work a profession (systems/puppets.ts, tickTreatise).
 */
function TreatiseShelf() {
  const game = useGame();
  const s = game.state;
  const held = s.bank[TREATISE_ITEM] ?? 0;
  const open = s.buffs.find((b) => b.id === ITEMS[TREATISE_ITEM]?.pill?.buff?.id && b.remainingSec > 0);
  return (
    <div className="card col" style={{ gap: 4 }}>
      <label className="spread" style={{ gap: 8 }}>
        <span>
          📜 Keep a {ITEMS[TREATISE_ITEM].name} open
          <span className="faint text-xs"> · you hold {held.toLocaleString()}</span>
        </span>
        <input type="checkbox" checked={s.puppets.readTreatise} onChange={(e) => game.setReadTreatise(e.target.checked)} />
      </label>
      <span className="faint text-xs">
        When one runs out, the next is read by itself, but only while you or a puppet work a profession, so none is spent on an idle hour.
        {open ? ` One is open now: ${duration(open.remainingSec)} left.` : ''}
        {s.puppets.readTreatise && held === 0 ? ' You have none left; they turn up in the chests of dungeons at your own level.' : ''}
      </span>
    </div>
  );
}

function WorkerSlot({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const [picked, setPicked] = useState<SkillId | null>(null);
  const unlocked = index < workerSlotCount(s);
  const w = s.puppets.workers[index];
  const puppet = w.puppet ? PUPPET_BY_ITEM[w.puppet] : undefined;
  // What a worker does, said the same way in the slot and chosen for it: the choice showed a name and
  // a count, and its speed and what it tends only after it was installed (a review, 2026-11-29).
  const says = (p: PuppetDef) => (
    <>
      <span className="faint text-xs">
        Works at {pct(workerSpeed(s, p), 0)} speed
      </span>
      {/* What it does from its slot whatever it is set to: the upper workers tend the fields. */}
      {p.modifiers && <ModifierList modifiers={p.modifiers} />}
      {p.crafts && <span className="faint text-xs">Crafts from your storage ring, always at the lowest grade.</span>}
    </>
  );
  const chosen = choice && (s.bank[choice] ?? 0) > 0 ? PUPPET_BY_ITEM[choice] : undefined;

  if (!unlocked) {
    return (
      <div className="card locked">
        <strong>🔒 Worker Slot {index + 1}</strong>
        <span className="faint">
          {index < WORKER_SLOT_LEVELS.length
            ? `Puppet Workshop level ${WORKER_SLOT_LEVELS[index]}`
            : `Spiritual sense ${SENSE_WORKER_MARKS[index - WORKER_SLOT_LEVELS.length]} (${senseTier(SENSE_WORKER_MARKS[index - WORKER_SLOT_LEVELS.length]).name}) and the workshop at level ${SENSE_WORKERS_WORKSHOP}. Yours is ${Math.round(spiritualSense(s))}.`}
        </span>
      </div>
    );
  }
  if (!puppet) {
    const workers = Object.keys(s.bank).filter((id) => PUPPET_BY_ITEM[id]?.kind === 'worker' && s.bank[id] > 0).sort(compareItems);
    return (
      <div className="card">
        <strong>Worker Slot {index + 1}</strong>
        <span className="faint">Empty</span>
        <SteadySelect aria-label={`Worker puppet for slot ${index + 1}`} value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">{workers.length ? 'Choose a worker puppet…' : 'No worker puppets'}</option>
          {workers.map((id) => (
            <option key={id} value={id}>
              {itemName(id)} ({s.bank[id]})
            </option>
          ))}
        </SteadySelect>
        {chosen && says(chosen)}
        {/* None in the ring: where the rest are working (the Foundations audit, 8 Dec 2026). */}
        {workers.length === 0 && <PuppetPostNote post={{ kind: 'worker', slot: index }} />}
        {/* Set in the slot, its professions are a choice of their own; before that they are only named. */}
        {chosen?.skills?.length ? <span className="faint text-xs">Can work at: {chosen.skills.map((k) => SKILLS[k].name).join(', ')}</span> : null}
        {/* The press says what goes where (the UI review, 2026-12-09): every slot's read "Install". */}
        <button className="small primary" disabled={!chosen} onClick={() => { game.installWorker(index, choice); setChoice(''); }}>
          {chosen ? `Set ${itemName(choice)} in slot ${index + 1}` : 'Install'}
        </button>
      </div>
    );
  }

  const def = w.actionId ? SKILL_ACTIONS[w.actionId] : undefined;
  // Profession first, then the task (flawzz: every recipe of every craft was one long list). What it
  // can do now comes first, best first, and what it cannot yet after.
  const skills = puppet.skills ?? [];
  const shown = picked && skills.includes(picked) ? picked : (def?.skill ?? skills[0]);
  const all = workerTasks(puppet, shown);
  const can = all.filter((a) => workerCanTake(s, index, a.id).ok).sort((a, b) => b.level - a.level);
  const cannot = all.filter((a) => !workerCanTake(s, index, a.id).ok).sort((a, b) => a.level - b.level);
  const actions = [...can, ...cannot];
  const check = w.actionId ? workerActionCheck(s, index, w.actionId) : null;
  const interval = def ? effectiveInterval(game, def, true) : 1;
  const empties = s.puppets.workers.slice(0, workerSlotCount(s)).filter((x) => !x.puppet).length;
  const spare = s.bank[w.puppet!] ?? 0;
  return (
    <div className={`card ${def && check?.ok ? 'active' : ''}`}>
      <strong>
        {puppet.icon} {puppet.name}
      </strong>
      {says(puppet)}
      {skills.length > 1 && (
        <SteadySelect aria-label={`Profession for worker slot ${index + 1}`} value={shown} onChange={(e) => setPicked(e.target.value as SkillId)}>
          {skills.map((id) => (
            <option key={id} value={id}>
              {SKILLS[id].name}
            </option>
          ))}
        </SteadySelect>
      )}
      <SteadySelect aria-label={`Task for worker slot ${index + 1}`} value={def?.skill === shown ? (w.actionId ?? '') : ''} onChange={(e) => game.setWorkerAction(index, e.target.value || null)}>
        <option value="">{def && def.skill !== shown ? `Now: ${def.name}` : 'Idle'}</option>
        {actions.map((a) => {
          const ok = workerCanTake(s, index, a.id).ok;
          return (
            <option key={a.id} value={a.id} disabled={!ok}>
              {a.icon} {a.name}
              {!ok ? `. Lv ${a.level}` : ''}
            </option>
          );
        })}
      </SteadySelect>
      {def && <Bar value={w.progressSec} max={interval} />}
      {def && <span className="faint text-xs">{(interval / workerSpeed(s, puppet)).toFixed(1)}s per {def.outputs[0] && ITEMS[def.outputs[0].itemId].name}</span>}
      {check && !check.ok && <span className="danger-text text-xs">{check.reason}</span>}
      {/* Legion: the same puppet in every slot, on the same task, without choosing it slot by slot. */}
      {empties > 0 && spare > 0 && (
        <button className="small" onClick={() => game.fillEmptyWorkers(index)}>
          Put {an(puppet.name)} in {Math.min(empties, spare) > 1 ? `each of ${Math.min(empties, spare)} empty slots` : 'an empty slot'}
          {def ? `, on ${def.name}` : ', idle'}
        </button>
      )}
      <button className="small danger" onClick={() => game.removeWorker(index)}>
        Remove puppet
      </button>
    </div>
  );
}

/**
 * The combat puppets' slots: one for anybody with the slot, and a puppeteer's further ones as its
 * path climbs (roadmap stage 41, systems/puppets.ts), the locked ones saying when they open.
 */
function CombatPuppetSlots() {
  const s = useGame().state;
  const open = combatPuppetSlots(s);
  const puppeteer = s.player.activePath === 'kuilei';
  return (
    <>
      <CombatPuppetSlot index={0} />
      {puppeteer &&
        PUPPETEER_SLOT_LEVELS.map((level, i) =>
          i + 1 < open ? (
            <CombatPuppetSlot key={level} index={i + 1} />
          ) : (
            <div key={level} className="card locked">
              <strong>🔒 Combat Puppet {i + 2}</strong>
              <span className="faint">Kuilei path level {level}</span>
            </div>
          ),
        )}
    </>
  );
}

function CombatPuppetSlot({ index }: { index: number }) {
  const game = useGame();
  const s = game.state;
  const [choice, setChoice] = useState('');
  const id = combatPuppetIn(s, index);
  const active = id && hasCombatPuppetSlot(s) ? (PUPPET_BY_ITEM[id] ?? null) : null;
  const mult = puppetPowerMult(s);
  const name = index === 0 ? 'Combat Puppet' : `Combat Puppet ${index + 1}`;
  // What a puppet does, said the same way in the slot and chosen for it: the choice showed a name and
  // a count, and its bonuses and its blow only after it was installed (a review, 2026-11-29).
  const says = (p: PuppetDef) => (
    <>
      {/* Only the first puppet lends its bonuses; a puppeteer's further ones fight. */}
      {index === 0 ? <ModifierList modifiers={p.modifiers ?? []} /> : <span className="faint text-xs">Fights beside you at {pct(EXTRA_PUPPET_SHARE, 0)} of its strength; only your first puppet lends its bonuses.</span>}
      <span className="faint text-xs">
        Strikes for {pct((p.combatPower ?? 0) * mult * (index === 0 ? 1 : EXTRA_PUPPET_SHARE), 0)} of your attack every 2.5 s
        {mult > 1 ? `, ${pct(mult - 1, 0)} more from your path and Puppetry` : ''}
      </span>
    </>
  );
  const chosen = choice && (s.bank[choice] ?? 0) > 0 ? PUPPET_BY_ITEM[choice] : undefined;

  if (!hasCombatPuppetSlot(s)) {
    return (
      <div className="card locked">
        <strong>🔒 Combat Puppet</strong>
        <span className="faint">Puppet Workshop level 2</span>
      </div>
    );
  }
  if (!active) {
    const puppets = Object.keys(s.bank).filter((pid) => PUPPET_BY_ITEM[pid]?.kind === 'combat' && s.bank[pid] > 0).sort(compareItems);
    return (
      <div className="card">
        <strong>⚔️ {name}</strong>
        <span className="faint">Empty</span>
        <SteadySelect aria-label={name} value={choice} onChange={(e) => setChoice(e.target.value)}>
          <option value="">{puppets.length ? 'Choose a combat puppet…' : 'No combat puppets'}</option>
          {puppets.map((pid) => (
            <option key={pid} value={pid}>
              {itemName(pid)} ({s.bank[pid]})
            </option>
          ))}
        </SteadySelect>
        {chosen && says(chosen)}
        {/* Where your other combat puppets stand (the Foundations audit, 8 Dec 2026). */}
        <PuppetPostNote post={{ kind: 'beside', slot: index }} />
        <button className="small primary" disabled={!chosen} onClick={() => { game.setCombatPuppet(choice, index); setChoice(''); }}>
          {chosen ? `Set ${itemName(choice)} as ${name}` : 'Install'}
        </button>
      </div>
    );
  }
  return (
    <div className="card active">
      <strong>
        {active.icon} {active.name}
      </strong>
      {says(active)}
      {/* What taking it off costs, and where the others stand (the Foundations audit, 8 Dec 2026). */}
      <PuppetPostNote post={{ kind: 'beside', slot: index }} />
      <button className="small danger" onClick={() => game.setCombatPuppet(null, index)}>
        Remove puppet
      </button>
    </div>
  );
}

// ── Divination ───────────────────────────────────────────

export function DivinationPanel() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const reroll = rerollCheck(s, now);
  const level = skillLevel(s, 'divination');
  const threads = s.bank.fate_thread ?? 0;
  const fragments = s.bank.star_fragment ?? 0;

  return (
    <>
      <section className="panel col mb-4 jump-target" tabIndex={-1} id="div-stalks">
        <div className="spread wrap">
          <h2 className="h3">Cast the Stalks</h2>
          <span className="muted">
            🪡 {fmtInt(threads)} Fate Threads · 🌟 {fmtInt(fragments)} Star Fragments
          </span>
        </div>
        <div className="spread wrap">
          <span>
            Today's fortune:{' '}
            <strong className={s.daily.fortune >= 0 ? 'jade' : 'danger-text'}>
              {s.daily.fortune >= 0 ? '+' : ''}
              {s.daily.fortune} luck
            </strong>{' '}
            <CarryTag thing="fortune" />
          </span>
          <button className="small primary" disabled={!reroll.ok} onClick={() => game.rerollFortune()} title={reroll.reason}>
            Reroll fortune (🪡 {rerollCost(s)})
          </button>
        </div>
        <span className="faint text-sm">
          Once per day, cast the yarrow stalks again for a fresh roll. Your luck tilts the result, but it can come out worse.
          {!reroll.ok && reroll.reason && <> {reroll.reason}.</>}
        </span>
      </section>

      <Readings />

      {CONSTELLATIONS.map((c, ci) => (
        // Each family of mansions folded, its summary saying how far it is bound (the UI review,
        // 2026-12-09): four open families pushed everything else down the page.
        <details key={c.id} className="panel venue mb-4 jump-target" tabIndex={-1} id={ci === 0 ? 'div-mansions' : undefined}>
          <summary>
            <span className="venue-title">
              {c.icon} {c.name}
            </span>
            <span className="faint text-xs">
              {c.direction} · {c.mansions.filter((m) => mansionRank(s, m.id) > 0).length} of {c.mansions.length} attuned
            </span>
          </summary>
          <div className="grid">
            {c.mansions.map((m) => {
              const rank = mansionRank(s, m.id);
              const check = attuneCheck(s, m.id);
              const locked = level < m.level;
              return (
                <div key={m.id} className={`card ${locked ? 'locked' : rank > 0 ? 'active' : ''}`}>
                  <div className="spread">
                    <strong>
                      <span className="text-lg">{m.glyph}</span> {m.name}
                    </strong>
                    <span className="row" style={{ gap: 4 }}>
                      <span className="tag">
                        {rank}/{mansionCap(s)}
                      </span>
                      <CarryTag thing="mansions" />
                    </span>
                  </div>
                  {locked ? (
                    <span className="faint">Divination level {m.level}</span>
                  ) : (
                    <>
                      <ModifierList modifiers={m.perRank.map((x) => ({ key: x.key, value: x.value * Math.max(1, rank) }))} />
                      {rank === 0 && <span className="faint text-xs">(at rank 1)</span>}
                      {check.cost && (
                        <span className="faint text-xs">
                          Next rank: 🪡 {fmtInt(check.cost.threads)}
                          {check.cost.fragments > 0 && ` · 🌟 ${check.cost.fragments}`}
                        </span>
                      )}
                      {rank < mansionCap(s) && (
                        <button className="small primary" disabled={!check.ok} onClick={() => game.attuneMansion(m.id)} title={check.reason}>
                          Attune
                          <span className="sr-only">: {m.name}</span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </details>
      ))}
    </>
  );
}

/** Readings of the stars (data/divination.ts): what threads and fragments buy once the mansions are bound. */
function Readings() {
  const game = useGame();
  const s = game.state;
  // What the last reading said, under the reading cast (the UI review, 2026-12-09): it was at the
  // foot of the grid, far from the press on a phone.
  const [said, setSaid] = useState<{ id: string; text: string } | null>(null);
  return (
    <section className="panel col mb-4 jump-target" tabIndex={-1} id="div-readings">
      <h2 className="h3">Read the Stars</h2>
      <span className="faint text-sm">Spend threads and fragments on what the heavens are about to do. Each reading once a day.</span>
      <div className="grid">
        {READINGS.map((r) => {
          const cost = readingCost(s, r.id);
          const blocked = readingBlocker(s, r.id, Date.now(), game.mods());
          return (
            <div key={r.id} className="card">
              <span className="spread">
                <strong>{r.name}</strong>
                <CarryTag thing="readingEffect" />
              </span>
              <span className="muted text-sm">{r.text}</span>
              <span className="faint text-xs">
                🪡 {fmtInt(cost.threads)}
                {cost.fragments > 0 && ` · 🌟 ${cost.fragments}`}
                {cost.years > 0 && <span className="warning-text"> · {fmtInt(cost.years)} years of life</span>}
              </span>
              <button
                className="small primary"
                disabled={!!blocked}
                title={blocked ?? undefined}
                onClick={() => {
                  const text = game.castReading(r.id);
                  setSaid(text ? { id: r.id, text } : null);
                }}
              >
                Cast
                <span className="sr-only">: {r.name}</span>
              </button>
              {/* Always in the card, so a screen reader hears the reading once when it fills. */}
              <span role="status" className="jade text-sm">
                {said?.id === r.id ? said.text : ''}
              </span>
              {said?.id !== r.id && blocked && <span className="faint text-xs">{blocked}</span>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
