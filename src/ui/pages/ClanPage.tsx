import { bloodlineDef } from '../../engine/systems/bodyRoad';
import { useState, type ReactNode } from 'react';
import { CARAVAN_PRESTIGE_CAP, CARAVAN_SIZES, CARAVANS_MAX, CHILD_BOND_LEVEL, CLAN_TIERS, CULTIVATE_AGE, GROWN_AGE, MAX_CHILDREN, PRESTIGE_PER_CARAVAN, PRESTIGE_PER_CHILD_REALM, PRESTIGE_PER_TOWN, type CaravanSize } from '../../data/clan';
import { realmTitle } from '../../data/realms';
import { ROOT_GRADES, VARIANT_BASE } from '../../data/roots';
import { SECT_BY_ID } from '../../data/sects';
import { REGION_MAP_BY_ID } from '../../data/map';
import { SETTLEMENTS } from '../../data/settlements';
import { DAY_REAL_SEC } from '../../data/time';
import type { ChildState } from '../../engine/state';
import {
  ageOf,
  ageText,
  caravanBlocker,
  caravanSlots,
  caravanStake,
  caravanTerms,
  overseerOf,
  childBlocker,
  childCeiling,
  clanPrestige,
  clanTier,
  contestableTowns,
  contestBlocker,
  familyDuelStats,
  familyName,
  foundBlocker,
  foundCost,
  garrison,
  grownChildren,
  holdChance,
  isGrown,
  lessonBlocker,
  moveCost,
  townHolder,
  comesToRetake,
  townOf,
  townTribute,
  clanLineModifiers,
  childGiftBlocker,
  townBuyPrice,
  townDealBlocker,
  townRentPrice,
} from '../../engine/systems/clan';
import { GiftPicker } from '../GiftPicker';
import { PageGlyph } from '../art/Art';
import { Bar, ModifierList, PageHeader } from '../components';
import { duration, pct, fmt, fmtInt } from '../format';
import { DuelMatchup } from '../Power';
import { useGame } from '../useGame';
// Whose each asset is (the Foundations audit, 8 Dec 2026).
import { HoldingTagLine } from '../FoundationsClanSect';
import { useGo } from '../go';
import { BloodlineSeal } from '../Finds';

/**
 * Your family and clan (systems/clan.ts): the children you raise with your Dao companion, the clan
 * they grow into, its trading house's caravans, and the towns it takes from the sects at war.
 */
export function ClanPage() {
  const game = useGame();
  const s = game.state;
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="clan" size={32} />}
        title={s.clan.founded ? s.clan.name : 'Family and Clan'}
        subtitle="A sect is what you build. A clan is who comes after you: the children you raise, and what they make of the name."
      />
      <Family />
      <Clan />
      {s.clan.founded && (
        <>
          <TradingHouse />
          <Towns />
          {/* An inheritance sealed for the next of your blood (roadmap stage 57, Release 3). */}
          <BloodlineSeal />
        </>
      )}
    </div>
  );
}

// ── The family ───────────────────────────────────────────

function Family() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const blocked = childBlocker(s);
  const due = s.clan.expecting;
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  return (
    <>
      <h2 className="section-title">Your family</h2>
      <section className="panel col mb-4" style={{ gap: 10 }}>
        {/* Whose: your own, not the clan's (the Foundations audit, 8 Dec 2026). */}
        {s.clan.children.length > 0 && <HoldingTagLine asset={{ kind: 'child' }} />}
        {due ? (
          <span>
            A child is on the way: in {Math.max(0, due.dueDay - today)} days of the world ({duration(Math.max(0, due.dueDay - today) * DAY_REAL_SEC)}).
          </span>
        ) : (
          <div className="col" style={{ gap: 6 }}>
            <span className="muted text-sm">
              With your Dao companion, once your bond reaches level {CHILD_BOND_LEVEL}, you can raise a child together: up to {MAX_CHILDREN}, a
              couple of years apart. A year of the world is a day of yours; a child cultivates from {CULTIVATE_AGE} and is grown at {GROWN_AGE}.
            </span>
            <div>
              <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.decideOnChild()}>
                Raise a child together
              </button>
            </div>
            {blocked && <span className="muted text-sm">{blocked}</span>}
            {blocked && (!s.companions.partner || blocked.startsWith('Your bond')) && (
              <div>
                <button type="button" className="small" onClick={() => go('companions')}>
                  {s.companions.partner ? 'Go to your Dao companion' : 'Find a Dao companion'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>
      {s.clan.children.length > 0 && (
        <div className="grid mb-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))' }}>
          {s.clan.children.map((c) => (
            <ChildCard key={c.uid} c={c} />
          ))}
        </div>
      )}
    </>
  );
}

function ChildCard({ c }: { c: ChildState }) {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const [name, setName] = useState('');
  const grown = isGrown(s, c);
  const cultivating = ageOf(s, c) >= CULTIVATE_AGE;
  const lesson = lessonBlocker(s, c.uid, now);
  const timeTaken = c.timeDate === localKey(now);
  return (
    <section className="card col" style={{ gap: 6 }} aria-label={c.name}>
      <div className="spread">
        <strong>
          {c.gender === 'male' ? '👦' : '👧'} {c.name}
        </strong>
        <span className="muted text-sm">{ageText(s, c)}</span>
      </div>
      {c.trait && bloodlineDef(game.state, c.trait) && (
        <div className="text-sm">
          Inherited <span className="gold">{bloodlineDef(game.state, c.trait)!.trait.name}</span>
          <span className="faint"> from the {bloodlineDef(game.state, c.trait)!.name}</span>
        </div>
      )}
      {!c.named && (
        <form
          className="row"
          style={{ gap: 6 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (game.nameChild(c.uid, name.trim() ? `${familyName(s)} ${name.trim()}` : c.name)) setName('');
          }}
        >
          <label className="sr-only" htmlFor={`child-name-${c.uid}`}>
            Their given name
          </label>
          <span className="text-sm">{familyName(s)}</span>
          <input id={`child-name-${c.uid}`} value={name} onChange={(e) => setName(e.target.value)} placeholder={c.name.split(' ').slice(1).join(' ')} maxLength={16} />
          <button className="small" type="submit">
            Name them
          </button>
        </form>
      )}
      <span className="text-sm">
        {ROOT_GRADES[c.grade].name} · {c.elements.map((e) => elementName(c.grade, e)).join(', ')}
      </span>
      {cultivating ? (
        <Bar
          value={c.progress}
          max={1}
          label={`${realmTitle(c.realm)} · ${Math.floor(c.progress * 100)}%`}
          ariaLabel={`${c.name}'s cultivation`}
        />
      ) : (
        <span className="muted text-sm">Too young to cultivate. From {CULTIVATE_AGE}.</span>
      )}
      {cultivating && c.realm >= childCeiling(s) && c.progress >= 0.999 && (
        <span className="muted text-xs">A child stops one realm below yours, and goes on when you break through.</span>
      )}
      <Bar value={c.closeness} max={100} label={`Closeness ${Math.round(c.closeness)}`} ariaLabel={`Closeness with ${c.name}`} />
      {grown && <Duty c={c} />}
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="small" disabled={!!lesson} title={lesson ?? 'Once a day: moves their cultivation on and brings them closer to you'} onClick={() => game.teachChild(c.uid)}>
          Teach
        </button>
        <button className="small" disabled={timeTaken} title={timeTaken ? 'Tomorrow' : 'Closeness, once a day'} onClick={() => game.spendTimeWithChild(c.uid)}>
          Spend the afternoon
        </button>
      </div>
      <GiftPicker who={c.name} blocker={(id) => childGiftBlocker(s, c.uid, id, Date.now())} onGive={(id) => game.giveToChild(c.uid, id)} />
    </section>
  );
}

/** An element as a child's root has it: a variant root's is the mutated one (data/roots.ts, VARIANT_BASE). */
function elementName(grade: ChildState['grade'], e: string): string {
  const variant = grade === 'variant' ? Object.entries(VARIANT_BASE).find(([, base]) => base === e)?.[0] : undefined;
  const name = variant ?? e;
  return name[0].toUpperCase() + name.slice(1);
}

/** The real date key the engine writes (systems/time.ts, localDateKey). */
function localKey(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Duty({ c }: { c: ChildState }) {
  const game = useGame();
  const s = game.state;
  if (c.duty === 'escort') return <span className="text-sm">Riding with a caravan.</span>;
  const value = c.duty === 'guard' ? `guard:${c.guardTown}` : c.duty;
  const overseer = overseerOf(s);
  return (
    <label className="row text-sm" style={{ gap: 6 }}>
      Duty
      <select
        value={value}
        onChange={(e) => {
          const v = e.target.value;
          if (v === 'cultivate' || v === 'overseer') game.setChildDuty(c.uid, v);
          else game.setChildDuty(c.uid, 'guard', v.slice('guard:'.length));
        }}
      >
        <option value="cultivate">Cultivating (half again as fast)</option>
        {s.clan.founded && (!overseer || overseer.uid === c.uid) && <option value="overseer">Running the trading house</option>}
        {s.clan.towns.map((t) => (
          <option key={t.id} value={`guard:${t.id}`}>
            Guarding {townOf(t.id).name}
          </option>
        ))}
      </select>
    </label>
  );
}

// ── The clan ─────────────────────────────────────────────

function Clan() {
  const game = useGame();
  const s = game.state;
  const [town, setTown] = useState(SETTLEMENTS[0].id);
  const [name, setName] = useState('');
  if (!s.clan.founded) {
    const blocked = foundBlocker(s, town);
    return (
      <>
        <h2 className="section-title">Your clan</h2>
        <section className="panel col mb-4" style={{ gap: 8 }}>
          <span className="muted text-sm">
            A clan needs a child of your blood and a seat in a town. Its trading house sends caravans from there, and in a war it can take the
            towns a sect holds.
          </span>
          <label className="row text-sm" style={{ gap: 6, flexWrap: 'wrap' }}>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`${familyName(s)} Clan`} maxLength={28} />
          </label>
          <TownSelect label="Seat" value={town} onChange={setTown} />
          <div>
            <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.foundClan(town, name)}>
              Found the clan ({fmtInt(foundCost(s))} spirit stones)
            </button>
          </div>
          <FoundingNeeds />
        </section>
      </>
    );
  }
  const tier = clanTier(s);
  const next = CLAN_TIERS.find((t) => t.prestige > clanPrestige(s));
  return (
    <>
      <h2 className="section-title">Your clan</h2>
      <section className="panel col mb-4" style={{ gap: 8 }}>
        <div className="spread">
          <span>
            Seated in <strong>{townOf(s.clan.seat!).name}</strong>
          </span>
          <span>
            {tier.name} · prestige {clanPrestige(s)}
          </span>
        </div>
        <ModifierList modifiers={tier.modifiers} layered />
        <span className="muted text-sm">
          Prestige comes from your children’s realms, the towns the clan holds and the caravans that get home unrobbed.
          {next ? ` ${next.name} at ${next.prestige}.` : ''}
        </span>
        {/* What it is made of, and that caravans stop counting at their cap: a player at 85 saw it stop
            and could not tell why (Haru). */}
        <span className="faint text-xs detail-2">
          Children’s realms {s.clan.children.reduce((n, c) => n + c.realm, 0) * PRESTIGE_PER_CHILD_REALM} · towns held{' '}
          {s.clan.towns.length * PRESTIGE_PER_TOWN} · caravans {Math.min(CARAVAN_PRESTIGE_CAP, s.clan.caravansHome * PRESTIGE_PER_CARAVAN)} of{' '}
          {CARAVAN_PRESTIGE_CAP}
          {s.clan.caravansHome * PRESTIGE_PER_CARAVAN >= CARAVAN_PRESTIGE_CAP ? ' (full)' : ''}
        </span>
        {clanLineModifiers(s).length > 0 && (
          <div className="col stack-1">
            <span className="muted text-sm">
              You were born into the {s.clan.name}, which a past life of yours raised to {CLAN_TIERS[s.legacy.clanLine!.tier].name.toLowerCase()}. Its blood
              runs in you:
            </span>
            <ModifierList modifiers={clanLineModifiers(s)} />
          </div>
        )}
        <span className="faint text-xs">
          When this life ends, the next is born into the {s.clan.name}: its name and seat stand, and the higher you raise it, the stronger the blood
          it leaves you. The children, towns and caravans stay with this life.
        </span>
        <MoveSeat />
      </section>
    </>
  );
}

function MoveSeat() {
  const game = useGame();
  const s = game.state;
  const [town, setTown] = useState(s.clan.seat!);
  const busy = s.clan.caravans.length > 0;
  return (
    <details>
      <summary className="text-sm">Move the seat</summary>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
        <TownSelect label="To" value={town} onChange={setTown} />
        <button
          className="small"
          disabled={busy || town === s.clan.seat || s.spiritStones < moveCost(s)}
          title={busy ? 'Not while caravans are on the road.' : undefined}
          onClick={() => game.moveClanSeat(town)}
        >
          Move ({fmtInt(moveCost(s))} spirit stones)
        </button>
      </div>
    </details>
  );
}

/**
 * What founding asks, each need on its own line with whether you have it, and the way to the one
 * you lack beside it (the UI review, 2026-12-09): one reason at a time under a dim button hid the rest.
 */
function FoundingNeeds() {
  const game = useGame();
  const s = game.state;
  const go = useGo();
  const cost = foundCost(s);
  const child = s.clan.children.length > 0;
  const stones = s.spiritStones >= cost;
  const line = (met: boolean, text: string, extra?: ReactNode) => (
    <li className="row wrap text-sm" style={{ gap: 'var(--space-2)' }}>
      <span className={met ? 'jade' : 'warning-text'}>{met ? '✓ Have' : '✗ Need'}</span>
      <span>{text}</span>
      {!met && extra}
    </li>
  );
  return (
    <ul className="col" aria-label="What founding a clan needs" style={{ gap: 'var(--space-1)', margin: 0, padding: 0, listStyle: 'none' }}>
      {line(
        child,
        s.clan.expecting ? 'A child of your blood: one is on the way' : 'A child of your blood',
        s.clan.expecting ? null : s.companions.partner ? (
          <span className="faint text-xs">Raised with your Dao companion, under Your family above.</span>
        ) : (
          <button type="button" className="small" onClick={() => go('companions')}>
            Find a Dao companion
          </button>
        ),
      )}
      {line(true, 'A town for its seat, chosen above')}
      {line(stones, `${fmtInt(cost)} spirit stones (you hold ${fmtInt(s.spiritStones)})`)}
    </ul>
  );
}

function TownSelect({ label, value, onChange, exclude }: { label: string; value: string; onChange: (id: string) => void; exclude?: string | null }) {
  return (
    <label className="row text-sm" style={{ gap: 6 }}>
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {SETTLEMENTS.filter((t) => t.id !== exclude).map((t) => (
          <option key={t.id} value={t.id}>
            {t.name.toLowerCase().includes(t.tier) ? t.name : `${t.name} (${t.tier})`}
          </option>
        ))}
      </select>
    </label>
  );
}

// ── The trading house ────────────────────────────────────

function TradingHouse() {
  const game = useGame();
  const s = game.state;
  const others = SETTLEMENTS.filter((t) => t.id !== s.clan.seat);
  const [to, setTo] = useState(others[0].id);
  const [size, setSize] = useState<CaravanSize>('train');
  const [escort, setEscort] = useState<number | null>(null);
  const free = grownChildren(s).filter((c) => c.duty !== 'escort' && c.duty !== 'overseer');
  const overseer = overseerOf(s);
  const [again, setAgain] = useState(false);
  const rider = escort !== null && free.some((c) => c.uid === escort) ? escort : null;
  const terms = caravanTerms(s, to, rider !== null);
  const blocked = caravanBlocker(s, to, size, rider);
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  return (
    <>
      <h2 className="section-title">The trading house</h2>
      <section className="panel col mb-4" style={{ gap: 8 }}>
        <span className="muted text-sm">
          Caravans carry goods from {townOf(s.clan.seat!).name} to another town’s market and come home with the takings: more for a longer road
          and for a city, less if bandits find them. A grown child riding along keeps most bandits off. A caravan earns 10%
          more if the clan holds the seat or the town it goes to. The house runs {caravanSlots(s)} at once: one, and one more for each town you hold or rent, up to {CARAVANS_MAX}. A grown child whose duty is running the trading house can send a caravan out again each time it comes home.
        </span>
        {s.clan.caravans.length > 0 && (
          <ul className="col" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
            {s.clan.caravans.map((cv) => {
              const left = Math.max(0, cv.back - today);
              const rode = s.clan.children.find((c) => c.uid === cv.escort);
              return (
                <li key={cv.id} className="spread wrap text-sm">
                  <span>
                    🐫 To {townOf(cv.to).name}, {fmtInt(cv.stake)} stones of goods{rode ? `, with ${rode.name}` : ''}
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    {overseer && (
                      <label className="row" style={{ gap: 4 }}>
                        <input type="checkbox" checked={!!cv.again} aria-label={`Send the caravan to ${townOf(cv.to).name} again when it is home`} onChange={(e) => game.setCaravanAgain(cv.id, e.target.checked)} />
                        Again
                      </label>
                    )}
                    <span className="muted">back in {duration(left * DAY_REAL_SEC)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {/* Whose: the clan's goods (the Foundations audit, 8 Dec 2026). */}
        {s.clan.caravans.length > 0 && <HoldingTagLine asset={{ kind: 'caravan' }} />}
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <TownSelect label="To" value={to} onChange={setTo} exclude={s.clan.seat} />
          <label className="row text-sm" style={{ gap: 6 }}>
            Goods
            <select value={size} onChange={(e) => setSize(e.target.value as CaravanSize)}>
              {CARAVAN_SIZES.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name} ({fmtInt(caravanStake(s, x.id))})
                </option>
              ))}
            </select>
          </label>
          <label className="row text-sm" style={{ gap: 6 }}>
            Escort
            <select value={rider ?? ''} onChange={(e) => setEscort(e.target.value ? Number(e.target.value) : null)}>
              <option value="">None</option>
              {free.map((c) => (
                <option key={c.uid} value={c.uid}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <span className="text-sm">
          Away {duration(terms.days * DAY_REAL_SEC)}, a profit of {pct(terms.profit)}, a {pct(terms.bandits)} chance of bandits.
        </span>
        {overseer && (
          <label className="row text-sm" style={{ gap: 6 }}>
            <input type="checkbox" checked={again} onChange={(e) => setAgain(e.target.checked)} />
            Send it again each time it comes home ({overseer.name} sees to it)
          </label>
        )}
        <div>
          <button className={blocked ? '' : 'primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.sendCaravan(to, size, rider, again && !!overseer)}>
            Send the caravan
          </button>
        </div>
        {blocked && <span className="muted text-sm">{blocked}</span>}
      </section>
    </>
  );
}

// ── Towns ────────────────────────────────────────────────

function Towns() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const open = contestableTowns(s, now);
  const [said, setSaid] = useState<string | null>(null);
  const sectTowns = SETTLEMENTS.filter((t) => townHolder(t.id));
  return (
    <>
      <h2 className="section-title">Towns of the sects</h2>
      <section className="panel col mb-4" style={{ gap: 10 }}>
        <span className="muted text-sm">
          {sectTowns.length} towns stand on ground a sect holds. While you are at war with one, through your own sect or your sect’s war of the
          week, its town can be stormed: two guards and its commander, one after another, with your grown children at your side. A town held
          pays a tribute every day, and once a month its old sect may come for it; children set to guard it make it hold.
        </span>
        {s.clan.towns.length > 0 && (
          <ul className="col" style={{ gap: 4, margin: 0, padding: 0, listStyle: 'none' }}>
            {s.clan.towns.map((t) => (
              <li key={t.id} className="spread text-sm">
                <span>
                  🏯 {townOf(t.id).name}, {t.bought ? 'bought outright' : `taken from the ${SECT_BY_ID[townHolder(t.id)!].name}`}
                  {/* Whose: clan property (the Foundations audit, 8 Dec 2026). */}
                  <HoldingTagLine asset={{ kind: 'town', bought: t.bought }} />
                </span>
                <span className="muted">
                  {townTribute(s, t.id).toLocaleString()} a day{t.bought ? '' : comesToRetake(s, townHolder(t.id)!) ? ` · holds ${pct(holdChance(s, t.id))}` : ` · the ${SECT_BY_ID[townHolder(t.id)!].name} answers to your sect and will not come for it`}
                </span>
              </li>
            ))}
          </ul>
        )}
        {open.length ? (
          open.map((t) => {
            const g = garrison(s, t.id);
            const blocked = contestBlocker(s, t.id, now);
            return (
              <div key={t.id} className="card col" style={{ gap: 6 }}>
                <strong>
                  {t.name}, held by the {SECT_BY_ID[townHolder(t.id)!].name}
                </strong>
                {/* Whose: the sect's, until stormed (the Foundations audit, 8 Dec 2026). */}
                <HoldingTagLine asset={{ kind: 'sectTown', townId: t.id }} />
                <span className="text-sm muted">Its commander, against you and your family:</span>
                <DuelMatchup me={familyDuelStats(game)} them={g[2].stats} />
                <div>
                  <button
                    className={blocked ? '' : 'primary'}
                    disabled={!!blocked}
                    title={blocked ?? undefined}
                    onClick={() => {
                      const r = game.contestTown(t.id);
                      if (r) setSaid(r.won ? `${t.name} is the clan’s.` : `Thrown back by ${r.bouts[r.bouts.length - 1].title.replace(/^A /, 'a ')}.`);
                    }}
                  >
                    Storm the gate
                  </button>
                </div>
                {blocked && <span className="muted text-sm">{blocked}</span>}
              </div>
            );
          })
        ) : (
          <span className="text-sm">
            No sect you are at war with holds a town now. Held by the sects: {sectTowns.map((t) => `${t.name} (${SECT_BY_ID[townHolder(t.id)!].name})`).join(', ')}.
          </span>
        )}
        {said && <span aria-live="polite">{said}</span>}
        <TownDeals />
      </section>
    </>
  );
}

/** A town by purse, not only by war (O_foR_LiL_olD): bought for good, or rented for a month. */
function TownDeals() {
  const game = useGame();
  const s = game.state;
  const day = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  const towns = SETTLEMENTS.filter((t) => s.player.realm >= (REGION_MAP_BY_ID[t.regionId]?.realmReq ?? 0) && !s.clan.towns.some((x) => x.id === t.id));
  return (
    <details className="col stack-1">
      <summary className="muted text-sm">Buy or rent a town</summary>
      <span className="faint text-xs">
        Bought, a town is the clan’s for the rest of this life, and no sect comes for it. Rented, it pays its tribute and runs a caravan for a month of the world (2 hours), but adds no prestige.
      </span>
      {towns.map((t) => {
        const lease = (s.clan.leases ?? []).find((l) => l.id === t.id);
        const noBuy = townDealBlocker(s, t.id, 'buy');
        const noRent = townDealBlocker(s, t.id, 'rent');
        return (
          <div key={t.id} className="spread wrap item-row text-sm">
            <span>
              {t.name}
              {lease && <span className="jade text-xs"> · rented, {lease.untilDay - day} days left</span>}
              <span className="faint text-xs"> · {townTribute(s, t.id).toLocaleString()} a day</span>
            </span>
            <span className="row" style={{ gap: 6 }}>
              <button className="small" disabled={!!noRent} title={noRent ?? undefined} onClick={() => game.rentTown(t.id)}>
                Rent 💠 {fmt(townRentPrice(s, t.id))}
              </button>
              <button className="small" disabled={!!noBuy} title={noBuy ?? undefined} onClick={() => game.buyTown(t.id)}>
                Buy 💠 {fmt(townBuyPrice(s, t.id))}
              </button>
            </span>
          </div>
        );
      })}
    </details>
  );
}
