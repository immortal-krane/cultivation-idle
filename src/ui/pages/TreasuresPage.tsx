import { an } from '../../engine/numText';
import { chancePct } from '../oddsText';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GameIcon } from '../art/GameIcon';
import { elementArt } from '../art/gameArt';
import { ELEMENT_INFO } from '../../data/roots';
import {
  DEVOURS_PER_RANK,
  HEAVENLY_COLLECTION,
  IMMORTAL_COLLECTION,
  immortalHeldIds,
  MAX_DEVOUR_RANK_GAP,
  NASCENT_RECIPES,
  IMMORTAL_RANKED,
  RANKED_TREASURES,
  TREASURE_BY_ID,
  rankingOf,
  TREASURE_DOMAIN,
  lowestEdibleRank,
  DEVOUR_ONLY_TOP,
  WEAK_DEVOUR_WORTH,
  potencyCap,
  POTENCY_CAP,
  type TreasureDef,
} from '../../data/treasures';
import { ITEMS } from '../../data/items';
import {
  affinityLabel,
  attunedTreasures,
  canDevour,
  treasureLocked,
  devourValue,
  previewFeed,
  effectivePotency,
  mealsToCap,
  uncappedPotency,
  refineBlocker,
  slotCount,
  subdueOdds,
  burden,
  treasureDef,
  treasureModifiers,
  dailyTemperBlocker,
  temperingOver,
  temperBlocker,
  temperClimbs,
  temperCost,
  TEMPER_POINTS,
  heavenlyCollected,
  immortalCollected,
} from '../../engine/systems/treasures';
import { ACHIEVEMENT_BY_ID } from '../../data/achievements';
import { useFocusRequest } from '../focus';
import type { TreasureInstance } from '../../engine/state';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { useGame } from '../useGame';
import { DraftNumber } from '../DraftNumber';
import { describeModifier, fmt, modifierLabel, fmtInt } from '../format';
import { REGIONS } from '../../data/combat';
import { realmTitle } from '../../data/realms';
import { leadBlocker, leadCandidates, leadPrice, lookingFor, MAX_LEADS } from '../../engine/systems/treasureLeads';

type Tab = 'vault' | 'leads' | 'ranking' | 'refine';

export function TreasuresPage() {
  const game = useGame();
  const s = game.state;
  const [tab, setTab] = useState<Tab>('vault');
  const [message, setMessage] = useState<string | null>(null);
  // From the Achievements page: Treasures Under Heaven points at the Heavenly Ranking.
  useFocusRequest((key) => {
    if (key.startsWith('treasures:')) setTab('ranking');
  });

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="opportunities" size={32} />}
        title="Heaven and Earth Treasures"
        subtitle="Objects the world made by accident and will not give up gladly. Find one, break it to your will, and it lends you its nature."
      />

      <div className="tabs" role="tablist" aria-label="Treasure sections">
        {(
          [
            ['vault', `Vault (${s.treasures.owned.length})`],
            ['leads', `Leads (${s.treasures.leads.length})`],
            ['ranking', 'The Rankings'],
            ['refine', 'Refine your own'],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {message && (
        <section className="panel col mb-4">
          <span>{message}</span>
        </section>
      )}

      {tab === 'vault' && <VaultTally onRankings={() => setTab('ranking')} />}
      {tab === 'vault' && <Vault onMessage={setMessage} />}
      {tab === 'leads' && <Leads />}
      {tab === 'ranking' && <Ranking />}
      {tab === 'refine' && <Refine onMessage={setMessage} />}
    </div>
  );
}

function AttunementSlots() {
  const game = useGame();
  const s = game.state;
  const slots = slotCount(s);
  const subdued = s.treasures.owned.filter((t) => t.subdued);

  if (slots === 0) {
    return (
      <section className="panel col">
        <h2 className="h3">Attunement</h2>
        <span className="muted">
          You can hold your first treasure at Foundation Establishment. Below that, its qi would burn
          through you.
        </span>
      </section>
    );
  }

  // Nothing subdued, nothing to choose: one line instead of a screen of empty pickers.
  if (subdued.length === 0) {
    return (
      <section className="panel col">
        <h2 className="h3">Attunement</h2>
        <span className="muted text-sm">
          {slots} {slots === 1 ? 'slot' : 'slots'} at your realm, and nothing subdued to put in them yet. Only an attuned treasure lends its strength.
        </span>
      </section>
    );
  }

  // The slots as a list: what each holds, and a release. A treasure goes in from its own row in the
  // vault ("Attune"); a picker per slot listing every treasure held ran to dozens of names.
  const used = s.treasures.attuned.slice(0, slots).filter((u) => u !== null).length;
  return (
    <section className="panel col">
      <div className="spread">
        <h2 className="h3">Attunement</h2>
        <span className="faint text-xs">
          {used} of {slots}
        </span>
      </div>
      <span className="muted text-sm">Only an attuned treasure lends its strength. Attune one from its row in the vault.</span>
      <ol className="col stack-1" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {Array.from({ length: slots }, (_, i) => {
          const uid = s.treasures.attuned[i];
          const inst = uid === null || uid === undefined ? null : s.treasures.owned.find((t) => t.uid === uid);
          const def = inst ? treasureDef(inst) : null;
          return (
            <li key={i} className="spread" style={{ gap: 'var(--space-2)' }}>
              <span className={def ? '' : 'faint'} style={{ minWidth: 0 }}>
                {i + 1}. {def ? `${def.icon} ${def.name}` : 'Empty'}
              </span>
              {inst && (
                <button className="small" onClick={() => game.attuneTreasure(i, null)}>
                  Release
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/**
 * The collection in one line, above the vault (the UI review, 2026-12-09): what you hold, what is
 * attuned, and how many places of the Ranking you have never held, with the way to them.
 */
function VaultTally({ onRankings }: { onRankings: () => void }) {
  const s = useGame().state;
  const owned = s.treasures.owned.length;
  const attuned = attunedTreasures(s).length;
  const collected = heavenlyCollected(s);
  const unfound = HEAVENLY_COLLECTION.length - collected;
  return (
    <section className="panel spread wrap mb-4" aria-label="Your collection" style={{ gap: 'var(--space-2)' }}>
      <span className="text-sm">
        {owned} owned · {attuned} attuned · {collected} of {HEAVENLY_COLLECTION.length} Heavenly places held
        {unfound > 0 && <span className="muted">, {unfound} never found</span>}
      </span>
      {unfound > 0 && (
        <button type="button" className="small" onClick={onRankings}>
          See the {unfound} not found
        </button>
      )}
    </section>
  );
}

function Vault({ onMessage }: { onMessage: (m: string | null) => void }) {
  const game = useGame();
  const s = game.state;
  const [devourFor, setDevourFor] = useState<number | null>(null);
  const [find, setFind] = useState<TreasureQuery>({ text: '', stat: '' });
  // New here (☯ Fĕ̈r ☯), as the ring marks its new items: a treasure not yet seen on this page is
  // marked until you leave it. Remembered per save on this device; the first visit marks nothing.
  const seenKey = `ascendant-dao:seen-treasures:${game.storageKey}`;
  const [seen] = useState<Set<number>>(() => {
    try {
      const raw = localStorage.getItem(seenKey);
      if (raw) return new Set(JSON.parse(raw) as number[]);
    } catch {
      // Unreadable or refused: nothing is new.
    }
    return new Set(s.treasures.owned.map((t) => t.uid));
  });
  const leave = useRef<() => void>(() => {});
  leave.current = () => {
    try {
      localStorage.setItem(seenKey, JSON.stringify(game.state.treasures.owned.map((t) => t.uid)));
    } catch {
      // Private windows refuse storage; the marks just come back next time.
    }
  };
  useEffect(() => () => leave.current(), []);

  if (!s.treasures.owned.length) {
    return (
      <div className="two-col">
        <section className="panel col">
          <h2 className="h3">Nothing yet</h2>
          <p className="muted">
            Treasures are stumbled into: a vent of earth fire, the heart of a frozen
            lake, the floor of a secret realm nobody has reached. Explore, and one will find you.
            No market sells them, though an auction house now and then does.
          </p>
          <p className="muted text-sm">
            If you would rather not wait on fortune, a Nascent Treasure can be refined by hand. It is
            weaker, and it holds no place on the Ranking, but it is yours today.
          </p>
        </section>
        <AttunementSlots />
      </div>
    );
  }

  const attunedUids = new Set(attunedTreasures(s).map((t) => t.uid));
  const waiting = s.treasures.owned.filter((t) => !t.subdued);
  const attunedList = s.treasures.owned.filter((t) => attunedUids.has(t.uid));
  const rest = s.treasures.owned.filter((t) => t.subdued && !attunedUids.has(t.uid));
  // The rest by where they stand, strongest first: a vault of dozens read as one long column of cards.
  const groups: [string, TreasureInstance[]][] = (
    [
      ['The Immortal Ranking', rest.filter((t) => treasureDef(t).tier === 'immortal')],
      ['The Heavenly Ranking', rest.filter((t) => !treasureDef(t).tier && treasureDef(t).rank > 0)],
      ['Founders’ treasures', rest.filter((t) => !!treasureDef(t).founderOf)],
      ['Refined by hand', rest.filter((t) => !!treasureDef(t).artificial)],
    ] as [string, TreasureInstance[]][]
  ).map(([name, list]) => [name, [...list].sort((a, b) => (treasureDef(a).rank || 999) - (treasureDef(b).rank || 999))] as [string, TreasureInstance[]]);
  const card = (inst: TreasureInstance) => (
    <TreasureCard key={inst.uid} inst={inst} isNew={!seen.has(inst.uid)} attuned={attunedUids.has(inst.uid)} devourFor={devourFor} setDevourFor={setDevourFor} onMessage={onMessage} />
  );

  return (
    <div className="two-col">
      <div className="col stack-4">
        {waiting.length > 0 && (
          <>
            <h2 className="section-title">Waiting to be subdued</h2>
            {waiting.map(card)}
          </>
        )}
        {attunedList.length > 0 && (
          <>
            <h2 className="section-title">Attuned</h2>
            <section className="panel col stack-3">
              {attunedList.map((inst) => (
                <VaultRow key={inst.uid} inst={inst} card={card(inst)} attuned />
              ))}
            </section>
          </>
        )}
        {/* Find a treasure by what it gives (roadmap stage 40, Haru: "search treasure by stats"). */}
        {attunedList.length + rest.length > 3 && <TreasureFinder list={[...attunedList, ...rest]} attuned={attunedUids} card={card} query={find} onQuery={setFind} />}
        {!find.stat && !find.text.trim() && rest.length > 0 && <h2 className="section-title">In the vault</h2>}
        {!find.stat && !find.text.trim() && groups
          .filter(([, list]) => list.length > 0)
          .map(([name, list]) => (
            <details key={name} className="section-fold">
              <summary className="muted">
                {name} <span className="faint text-xs">· {list.length}</span>
              </summary>
              <div className="col stack-2">
                {list.map((inst) => (
                  <VaultRow key={inst.uid} inst={inst} card={card(inst)} />
                ))}
              </div>
            </details>
          ))}
      </div>
      <div className="col stack-4">
        <AttunementSlots />
        <section className="panel col">
          <h2 className="h3">Devouring</h2>
          {/* Quieter panels (roadmap stage 34): the rules fold; the count stays in view. */}
          <details>
            <summary className="muted text-sm">How devouring works</summary>
          <p className="muted text-sm">
            A subdued treasure can eat another. {DEVOURS_PER_RANK} of its own calibre and it climbs one
            place on the Heavenly Ranking, taking a new name. A treasure of its own element is worth
            double.
          </p>
          <p className="muted text-sm">
            Food up to {MAX_DEVOUR_RANK_GAP} places below its own rank is worth most; anything further
            beneath is worth only {WEAK_DEVOUR_WORTH}, and an attuned treasure is never food. So every
            place it climbs, the next place demands better food than the last. From rank {DEVOUR_ONLY_TOP.mortal + 1} up (rank{' '}
            {DEVOUR_ONLY_TOP.immortal + 1} on the Immortal Ranking) it will not touch weak food at all.
          </p>
          <p className="muted text-sm">
            Each meal also grows its potency, up to a ceiling: {POTENCY_CAP.heaven} on the Heavenly Ranking (what its first place
            is), {POTENCY_CAP.immortal} on the Immortal Ranking. Past that, a meal still moves it up the Ranking but adds no
            potency; what was eaten is kept on the treasure.
          </p>
          </details>
          <p className="muted text-sm">
            Failed subdues so far: <strong>{s.treasures.failures}</strong>
          </p>
        </section>
      </div>
    </div>
  );
}

interface TreasureQuery {
  text: string;
  stat: string;
}

/**
 * Find treasures by name or by a bonus they give, strongest first in that bonus (roadmap stage 40,
 * Haru). The bonus list holds only what your treasures give; the values are as they are now, after
 * devouring and your realm.
 */
function TreasureFinder({ list, attuned, card, query, onQuery }: { list: TreasureInstance[]; attuned: Set<number>; card: (t: TreasureInstance) => ReactNode; query: TreasureQuery; onQuery: (q: TreasureQuery) => void }) {
  const s = useGame().state;
  const valueOf = (t: TreasureInstance, key: string) => treasureModifiers(t, s).find((m) => m.key === key)?.value ?? 0;
  const keys = [...new Set(list.flatMap((t) => treasureModifiers(t, s).map((m) => m.key)))].sort((a, b) => modifierLabel(a).localeCompare(modifierLabel(b)));
  // A flat bonus and a percentage one share a name ("Physique"): say which is which in the list.
  const statLabel = (k: string) => {
    const label = modifierLabel(k);
    if (keys.filter((o) => modifierLabel(o) === label).length < 2) return label;
    return `${label} (${/Pct$/.test(k) ? '%' : 'flat'})`;
  };
  const text = query.text.trim().toLowerCase();
  const searching = !!text || !!query.stat;
  const found = list
    .filter((t) => !text || treasureDef(t).name.toLowerCase().includes(text))
    .filter((t) => !query.stat || valueOf(t, query.stat) !== 0)
    .sort((a, b) => (query.stat ? valueOf(b, query.stat) - valueOf(a, query.stat) : 0));
  return (
    <section className="panel col stack-2" aria-label="Find a treasure">
      <div className="row wrap" style={{ gap: 6 }}>
        <input type="search" placeholder="Find a treasure by name…" aria-label="Find a treasure by name" value={query.text} onChange={(e) => onQuery({ ...query, text: e.target.value })} style={{ flex: '1 1 180px' }} />
        <select aria-label="Find treasures by a bonus they give" value={query.stat} onChange={(e) => onQuery({ ...query, stat: e.target.value })}>
          <option value="">Any bonus</option>
          {keys.map((k) => (
            <option key={k} value={k}>
              {statLabel(k)}
            </option>
          ))}
        </select>
        {searching && (
          <button type="button" className="small" onClick={() => onQuery({ text: '', stat: '' })}>
            Clear
          </button>
        )}
      </div>
      {searching && (
        <>
          <span className="faint text-xs">
            {found.length === 0 ? 'None of your treasures match.' : `${found.length} found${query.stat ? `, most ${statLabel(query.stat)} first` : ''}`}
          </span>
          {found.map((t) => (
            <div key={t.uid} className="col" style={{ gap: 2 }}>
              {query.stat && (
                <span className="text-xs">
                  {describeModifier(query.stat, valueOf(t, query.stat))}
                  {attuned.has(t.uid) ? ' · attuned' : ''}
                </span>
              )}
              <VaultRow inst={t} card={card(t)} attuned={attuned.has(t.uid)} />
            </div>
          ))}
        </>
      )}
    </section>
  );
}

/**
 * A treasure on one line: attune it (or release it, when attuned, with what it gives beneath), or
 * open its full card.
 */
function VaultRow({ inst, card, attuned = false }: { inst: TreasureInstance; card: ReactNode; attuned?: boolean }) {
  const game = useGame();
  const s = game.state;
  const [open, setOpen] = useState(false);
  const def = treasureDef(inst);
  const el = ELEMENT_INFO[def.element];
  const slots = slotCount(s);
  const free = Array.from({ length: slots }, (_, i) => i).find((i) => s.treasures.attuned[i] === null || s.treasures.attuned[i] === undefined);
  return (
    <div className="col stack-1">
      <div className="spread" style={{ gap: 'var(--space-2)', alignItems: 'flex-start' }}>
        <span style={{ minWidth: 0 }}>
          {def.icon} {def.name}{' '}
          <span className="faint text-xs">
            · <span className="nowrap">{def.rank ? `rank ${def.rank}` : 'unranked'}</span> · <span style={{ color: el.color }}>{el.name}</span>
          </span>
        </span>
        <span className="row" style={{ flexShrink: 0 }}>
          {attuned ? (
            <button className="small" onClick={() => game.attuneTreasure(s.treasures.attuned.indexOf(inst.uid), null)}>
              Release
            </button>
          ) : (
            <button
              className="small"
              disabled={free === undefined}
              title={free === undefined ? 'Every slot is full. Release one first.' : undefined}
              onClick={() => free !== undefined && game.attuneTreasure(free, inst.uid)}
            >
              Attune
            </button>
          )}
          <button className="small" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Close' : 'Details'}
          </button>
        </span>
      </div>
      {attuned && !open && <ModifierList modifiers={treasureModifiers(inst, s)} />}
      {open && card}
    </div>
  );
}

/**
 * What a treasure becomes at its next place up the Ranking (ElOP: tempering did not seem to raise
 * its numbers). Devouring and tempering fill the bar; the numbers rise all at once, when it climbs.
 */
function NextPlace({ inst }: { inst: TreasureInstance }) {
  const s = useGame().state;
  const def = treasureDef(inst);
  if (def.artificial || def.rank <= 1) return null;
  const next = rankingOf(def).find((t) => t.rank === def.rank - 1);
  if (!next) return null;
  return (
    <details className="text-sm">
      <summary className="muted">
        At its next place it becomes {next.icon} {next.name}, rank {next.rank}
        {next.element !== def.element && ` (${next.element}, not ${def.element})`}
      </summary>
      <span className="faint text-xs">
        Devouring and tempering fill its bar ({Math.round(inst.devourPoints * 10) / 10} of {DEVOURS_PER_RANK}); its numbers rise when it climbs, to these:
      </span>
      <ModifierList modifiers={treasureModifiers({ ...inst, defId: next.id }, s)} />
    </details>
  );
}

function TreasureCard({
  inst,
  isNew = false,
  attuned,
  devourFor,
  setDevourFor,
  onMessage,
}: {
  inst: TreasureInstance;
  /** Not yet seen on this page (Vault, seenKey). */
  isNew?: boolean;
  attuned: boolean;
  devourFor: number | null;
  setDevourFor: (u: number | null) => void;
  onMessage: (m: string | null) => void;
}) {
  const game = useGame();
  const s = game.state;
  const def = treasureDef(inst);
  const odds = subdueOdds(s, game, inst);
  const weight = inst.subdued ? 0 : Math.round(burden(s));
  const el = ELEMENT_INFO[def.element];

  const choosingFood = devourFor === inst.uid;

  return (
    <section className={`card${attuned ? ' active' : ''}`}>
      <div className="spread">
        <strong>
          {def.icon} {def.name}
          {isNew && <span className="tag jade text-xs" style={{ marginLeft: 6 }}>New</span>}
        </strong>
        <span className="muted text-sm" style={{ color: el.color }}>
          <GameIcon src={elementArt(def.element)} fallback={el.icon} size={16} /> {el.name}
        </span>
      </div>
      <span className="muted text-sm">{def.description}</span>

      <div className="kv detail-2">
        <span>Rank</span>
        <span>{def.rank ? `${def.rank} of ${rankingOf(def).length}${def.tier === 'immortal' ? ', Immortal Ranking' : ''}` : 'Unranked'}</span>
        <span>Potency</span>
        <span>
          {fmt(effectivePotency(inst))} <span className="faint text-xs">of {fmt(potencyCap(def))} at most</span>
        </span>
        {inst.devoured > 0 && (
          <>
            <span>Grown by feeding</span>
            <span>
              {/* A treasure born at the cap (the top ranks) can gain nothing from feeding, and "+0%" read
                  as feeding being broken against "+108%" on a rank 13 (Laughterer, 2026-11-24). */}
              {def.potency >= potencyCap(def) ? 'Nothing: born at the cap' : `+${Math.round((effectivePotency(inst) / def.potency - 1) * 100)}% potency, from ${fmt(def.potency)}`}
              {uncappedPotency(inst) > potencyCap(def) + 0.5 && (
                <span className="faint text-xs">
                  {' '}
                  · at its cap; {fmt(uncappedPotency(inst) - potencyCap(def))} more was eaten and is kept, adding nothing unless the cap rises
                </span>
              )}
            </span>
          </>
        )}
        {inst.subdued && !def.artificial && def.rank > 1 && (
          <>
            <span>Next place</span>
            <span>
              {Math.round(inst.devourPoints * 10) / 10} / {DEVOURS_PER_RANK} · eats rank {lowestEdibleRank(def.rank)} or better
            </span>
          </>
        )}
        <span>Affinity</span>
        <span>{affinityLabel(s, def.element)}</span>
      </div>

      {inst.subdued ? (
        <>
          <ModifierList modifiers={treasureModifiers(inst, game.state)} />
          {attuned && <span className="muted text-sm">Attuned.</span>}
          <NextPlace inst={inst} />
          {choosingFood ? (
            <FeedList inst={inst} onMessage={onMessage} onClose={() => setDevourFor(null)} />
          ) : (
            !def.artificial &&
            def.rank !== 1 && (
              <div className="row wrap" style={{ gap: 6 }}>
                <button className="small" onClick={() => setDevourFor(inst.uid)}>
                  Devour another treasure
                </button>
                <TemperButton inst={inst} onMessage={onMessage} />
                <HoldRank inst={inst} />
              </div>
            )
          )}
          {!choosingFood && !temperingOver(inst) && <DailyTemper inst={inst} />}
          {!choosingFood && <LockTreasure uid={inst.uid} />}
        </>
      ) : (
        <>
          <span className="warning-text text-sm">Unsubdued. It gives you nothing until it yields.</span>
          {/* The chance at every level of detail: a player spent many tries not knowing it had fallen. */}
          <span className="text-sm">
            Chance to subdue: <span className={odds.chance < 0.35 ? 'danger-text' : ''}>{chancePct(odds.chance)}</span>
          </span>
          {weight > 0 && !odds.blocked && (
            <span className="faint text-xs">
              Your attuned treasures weigh on your soul and take {fmt(weight)} off your power. Release them from their slots first
              and the odds rise.
            </span>
          )}
          <div className="kv detail-3">
            <span>Your power</span>
            <span>{fmt(odds.power)}</span>
            <span>Its resistance</span>
            <span>{fmt(odds.difficulty)}</span>
          </div>
          {odds.blocked ? (
            <span className="muted text-sm">{odds.blocked}</span>
          ) : (
            <button
              className="primary"
              onClick={() => onMessage(game.subdueTreasure(inst.uid)?.text ?? null)}
            >
              Attempt to subdue
            </button>
          )}
        </>
      )}
    </section>
  );
}

/**
 * Choosing what a treasure eats (a player, 2026-11-21). It stays open after each meal, with its filter,
 * its ticks and its place on the page; several can be ticked and fed at once, with what the meal will
 * do shown first (previewFeed) and one confirmation, since what is eaten is gone.
 */
function FeedList({ inst, onMessage, onClose }: { inst: TreasureInstance; onMessage: (m: string | null) => void; onClose: () => void }) {
  const game = useGame();
  const s = game.state;
  const def = treasureDef(inst);
  const [text, setText] = useState('');
  const [edibleOnly, setEdibleOnly] = useState(true);
  const [ticked, setTicked] = useState<number[]>([]);
  const [confirming, setConfirming] = useState(false);
  const attunedNow = new Set(s.treasures.attuned.filter((u): u is number => u !== null && u !== undefined));
  const all = s.treasures.owned
    .filter((t) => t.uid !== inst.uid)
    .map((t) => ({ t, blocked: attunedNow.has(t.uid) ? 'Attuned: protected. Release it from its slot to feed it.' : canDevour(s, inst.uid, t.uid), worth: devourValue(s, inst.uid, t.uid) }))
    .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked) || b.worth - a.worth || treasureDef(a.t).rank - treasureDef(b.t).rank);
  const needle = text.trim().toLowerCase();
  const shown = all.filter((f) => (!edibleOnly || !f.blocked) && (!needle || treasureDef(f.t).name.toLowerCase().includes(needle)));
  const edible = all.filter((f) => !f.blocked);
  // Ticks for treasures since eaten or gone fall away by themselves.
  const live = ticked.filter((u) => all.some((f) => f.t.uid === u && !f.blocked));
  const preview = live.length ? previewFeed(s, inst.uid, live) : null;
  // The best meals that still fit before the cap, in one press (the roadmap's stage 52): the most worth
  // first, stopping before the first that would be refused or spill past the cap. Protected ones never.
  const bestFit = (): number[] => {
    const picked: number[] = [];
    for (const f of edible) {
      const p = previewFeed(s, inst.uid, [...picked, f.t.uid]);
      if (!p || p.pastCap > 0.5 || p.wasted.length > 0 || p.cheapened.length > 0) break;
      picked.push(f.t.uid);
    }
    return picked;
  };
  const canFit = mealsToCap(inst) > 0 && edible.length > 0;
  const toggle = (uid: number) => {
    setConfirming(false);
    setTicked((t) => (t.includes(uid) ? t.filter((u) => u !== uid) : [...t, uid]));
  };
  const name = (uid: number) => {
    const t = s.treasures.owned.find((o) => o.uid === uid);
    return t ? treasureDef(t).name : 'a treasure';
  };
  return (
    <div className="col stack-1">
      <span className="muted text-sm">
        Progress {Math.round(inst.devourPoints * 10) / 10} of {DEVOURS_PER_RANK}. It takes nothing worse than rank {lowestEdibleRank(def.rank)}.
        Potency {fmt(effectivePotency(inst))} of {fmt(potencyCap(def))} at most
        {mealsToCap(inst) > 0 ? `, about ${Math.ceil(mealsToCap(inst))} full meals from its cap (one of its own element counts as two)` : ': at its cap, so meals now only move it up the Ranking'}.
      </span>
      <div className="row wrap" style={{ gap: 6 }}>
        <input type="search" aria-label="Find a treasure to feed" placeholder="Find by name" value={text} onChange={(e) => setText(e.target.value)} />
        <label className="row text-sm" style={{ gap: 4 }}>
          <input type="checkbox" checked={edibleOnly} onChange={(e) => setEdibleOnly(e.target.checked)} />
          <span className="muted">Only what it will eat</span>
        </label>
        {canFit && (
          <button
            className="small"
            onClick={() => {
              const best = bestFit();
              setTicked(best);
              setConfirming(false);
              onMessage(best.length ? null : 'Even the best meal would spill past the cap. Tick one by hand if you want it anyway.');
            }}
          >
            Tick the best that fit
          </button>
        )}
      </div>
      {all.length === 0 && <span className="muted text-sm">You hold nothing else. Subdue another first.</span>}
      {all.length > 0 && edible.length === 0 && (
        <span className="warning-text text-sm">
          Everything you hold is beneath it or protected. It needs rank {lowestEdibleRank(def.rank)} or better before it will climb again.
        </span>
      )}
      <div className="col" style={{ gap: 4 }}>
        {shown.map(({ t: f, blocked, worth }) => (
          <div key={f.uid} className="row wrap" style={{ gap: 6 }}>
            <label className="row text-sm" style={{ gap: 4, flex: '1 1 200px' }}>
              <input type="checkbox" disabled={!!blocked} checked={live.includes(f.uid)} onChange={() => toggle(f.uid)} aria-label={`Tick ${treasureDef(f).name}`} />
              <span>
                {treasureDef(f).icon} {treasureDef(f).name}
                {treasureDef(f).rank ? ` · rank ${treasureDef(f).rank}` : ''}
                {blocked ? <span className="faint"> · {blocked}</span> : <span className="faint"> · worth {worth}</span>}
              </span>
            </label>
            {/* One meal is as final as several: it asks first, naming what is eaten and what grows. */}
            {!blocked && (
              <ConfirmButton
                className="small"
                question={`Feed your ${treasureDef(f).name} to your ${def.name}? The ${treasureDef(f).name} is gone for good; the ${def.name} gains ${worth} of the ${DEVOURS_PER_RANK} it needs toward its next place.`}
                confirm={`Feed the ${treasureDef(f).name}`}
                onConfirm={() => {
                  const r = game.devourTreasure(inst.uid, f.uid);
                  onMessage(r?.text ?? null);
                  setTicked((t) => t.filter((u) => u !== f.uid));
                  setConfirming(false);
                }}
              >
                Feed now
              </ConfirmButton>
            )}
          </div>
        ))}
      </div>
      {preview && (
        <div className="col stack-1 panel" style={{ padding: 8 }}>
          <span className="text-sm">
            Feeding {preview.eaten.length} of {live.length} ticked:{' '}
            {preview.rankTo !== preview.rankFrom ? `rank ${preview.rankFrom} → ${preview.rankTo}` : `stays rank ${preview.rankFrom}`}, {Math.round(preview.pointsTo * 10) / 10} of {DEVOURS_PER_RANK} toward the next place,
            potency {fmt(preview.potencyFrom)} → {fmt(preview.potencyTo)} (cap {fmt(preview.cap)}).
          </span>
          {preview.pastCap > 0.5 && (
            <span className="warning-text text-xs">
              {fmt(preview.pastCap)} potency of this meal falls past the cap and adds nothing now (it is kept on the treasure). The climb up the Ranking still counts.
            </span>
          )}
          {/* A treasure refused stays yours; one listed twice is eaten once, so its repeat is neither (finding 41). */}
          {preview.wasted.some((w) => !w.duplicate) && (
            <span className="warning-text text-xs">
              Would be refused and kept: {preview.wasted.filter((w) => !w.duplicate).map((w) => `${name(w.uid)} (${w.reason.replace(/\.$/, '')})`).join('; ')}.
            </span>
          )}
          {preview.wasted.some((w) => w.duplicate) && (
            <span className="faint text-xs">Listed twice, eaten once: {preview.wasted.filter((w) => w.duplicate).map((w) => name(w.uid)).join('; ')}.</span>
          )}
          {preview.cheapened.length > 0 && (
            <span className="warning-text text-xs">
              Worth less by their turn, once it has climbed: {preview.cheapened.map((c) => `${name(c.uid)} (${c.now} now, ${c.then} then)`).join('; ')}. Feed
              them first, or keep them for another.
            </span>
          )}
          {!confirming ? (
            <div>
              <span className="faint text-xs detail-simple-only">Feeding is for good: the treasures eaten are gone, and only this one grows. </span>
              <button className="small primary" disabled={preview.eaten.length === 0} onClick={() => setConfirming(true)}>
                Feed {preview.eaten.length} ticked
              </button>
            </div>
          ) : (
            <div className="row wrap" style={{ gap: 6 }}>
              <span className="warning-text text-sm">
                Gone for good: {preview.eaten.map((e) => name(e.uid)).join(', ')}. Your {def.name} is kept and grows.
              </span>
              <button
                className="small danger"
                onClick={() => {
                  const r = game.devourTreasures(inst.uid, live);
                  onMessage(r.text);
                  setTicked([]);
                  setConfirming(false);
                }}
              >
                Confirm: feed {preview.eaten.length}
              </button>
              <button className="small" onClick={() => setConfirming(false)}>
                Back
              </button>
            </div>
          )}
        </div>
      )}
      <div>
        <button className="small" onClick={onClose}>
          Done feeding
        </button>
      </div>
    </div>
  );
}

/** Held now: subdued if any copy is, wild if every copy still fights you. */
type Holding = 'subdued' | 'wild';

function Ranking() {
  const game = useGame();
  const s = game.state;
  const held = new Map<string, Holding>();
  for (const t of s.treasures.owned) if (held.get(t.defId) !== 'subdued') held.set(t.defId, t.subdued ? 'subdued' : 'wild');
  const before = new Set(s.legacy.heavenlyTreasures);
  const collected = heavenlyCollected(s);
  const deed = ACHIEVEMENT_BY_ID.treasuresUnderHeaven;
  const earned = !!s.legacy.achievements[deed.id];
  // Treasures Under Immortal, the same for the second Ranking.
  const immortalBefore = new Set(immortalHeldIds(s.legacy.immortalTreasures, s.treasures.owned));
  const immortalCount = immortalCollected(s);
  const immortalDeed = ACHIEVEMENT_BY_ID.treasuresUnderImmortal;
  const immortalEarned = !!s.legacy.achievements[immortalDeed.id];

  return (
    <>
      <section className="panel col mb-4" data-focus="treasures:heavenly" aria-labelledby="heavenly-ranking">
        <h2 className="h3" id="heavenly-ranking">The Heavenly Treasure Ranking</h2>
        <p className="muted">
          Every treasure worth a name holds a number. The first four have never been found, only made, by a
          treasure that ate enough of its rivals to climb there.
        </p>
        <div className="col" style={{ gap: 4 }}>
          <div className="spread wrap">
            <strong>
              {deed.icon} {deed.name}
            </strong>
            <span className={earned ? 'jade text-sm' : 'muted text-sm'}>
              {collected} / {HEAVENLY_COLLECTION.length} held{earned ? ' · earned' : ''}
            </span>
          </div>
          <Bar kind="gold" value={collected} max={HEAVENLY_COLLECTION.length} label={`${collected} of ${HEAVENLY_COLLECTION.length} places held`} />
          <span className="muted text-sm">
            Hold each place at least once, in this life or any before it. Ranks 5 to 24 are found: in encounters on the road, by
            following a lead, at the auction house, or pushed up by your sect&rsquo;s spirit vein. Ranks 1 to 4 are only made, by
            devouring: tempering takes a treasure no higher than rank 5. A place counts as soon as a treasure of yours
            stands on it, wild or subdued, and stays counted when that treasure is eaten or left behind.
          </span>
        </div>
        <RankingTable list={RANKED_TREASURES} label="Heavenly Treasure Ranking" held={held} before={before} realm={s.player.realm} devourOnly={DEVOUR_ONLY_TOP.mortal} />
      </section>
      <section className="panel col" data-focus="treasures:immortal" aria-labelledby="immortal-ranking">
        <h2 className="h3" id="immortal-ranking">The Immortal Ranking</h2>
        <p className="muted">
          Past Spirit Severing the first Ranking runs out, and a second begins. The two stand apart: a treasure on one cannot
          devour a treasure on the other. Its top two are made by devouring, as the first&rsquo;s top four are.
        </p>
        <div className="col" style={{ gap: 4 }}>
          <div className="spread wrap">
            <strong>
              {immortalDeed.icon} {immortalDeed.name}
            </strong>
            <span className={immortalEarned ? 'jade text-sm' : 'muted text-sm'}>
              {immortalCount} / {IMMORTAL_COLLECTION.length} held{immortalEarned ? ' · earned' : ''}
            </span>
          </div>
          <Bar kind="gold" value={immortalCount} max={IMMORTAL_COLLECTION.length} label={`${immortalCount} of ${IMMORTAL_COLLECTION.length} places held`} />
          <span className="muted text-sm">
            Hold each place at least once, in this life or any before it. Ranks 3 to {IMMORTAL_COLLECTION.length} are found, as the
            first Ranking&rsquo;s are; ranks 1 and 2 are only made, by devouring. A place counts as soon as a treasure of yours stands
            on it, wild or subdued, and stays counted when that treasure is eaten or left behind.
          </span>
        </div>
        <RankingTable list={IMMORTAL_RANKED} label="Immortal Ranking" held={held} before={immortalBefore} realm={s.player.realm} devourOnly={DEVOUR_ONLY_TOP.immortal} />
      </section>
    </>
  );
}

/** `before`: the places held in any life (Treasures Under Heaven, or Under Immortal), or null for a Ranking that does not count. */
function RankingTable({ list, label, held, before, realm, devourOnly }: { list: TreasureDef[]; label: string; held: Map<string, Holding>; before: Set<string> | null; realm: number; devourOnly: number }) {
  return (
    <div className="legal-table" role="table" aria-label={label}>
      <div role="row" className="legal-row legal-head">
        <span role="columnheader">Rank</span>
        <span role="columnheader">Treasure</span>
        <span role="columnheader">Element</span>
        <span role="columnheader">Needs</span>
      </div>
      {list.map((t) => (
        <RankingRow key={t.id} def={t} held={held.get(t.id) ?? null} heldBefore={!!before?.has(t.id)} realm={realm} devourOnly={t.rank <= devourOnly} />
      ))}
    </div>
  );
}

/** Leads on treasures: where each points, how close it is, and buying another (systems/treasureLeads.ts). */
function Leads() {
  const game = useGame();
  const s = game.state;
  const blocked = leadBlocker(s);
  const price = leadPrice(s);
  return (
    <section className="panel col">
      <h2 className="h3">Leads</h2>
      <p className="muted">
        A rumour that a treasure lies somewhere in a region: hunt there to find it.
        <span className="detail-2">
          {' '}Every beast you bring down there brings it closer; the treasure is as wild as any other and must be subdued.
          Encounters sometimes hand you one, and rumours can be bought. You can follow {MAX_LEADS} at once.
        </span>
      </p>
      {s.treasures.leads.length === 0 && <span className="faint">No leads yet.</span>}
      {s.treasures.leads.map((lead, i) => {
        const def = TREASURE_BY_ID[lead.defId];
        const region = REGIONS.find((r) => r.id === lead.regionId);
        return (
          <div key={`${lead.defId}-${i}`} className="card col" style={{ gap: 4 }}>
            <span>
              {def?.icon} <strong>{def?.name}</strong> <span className="faint text-sm">· somewhere in {region?.name ?? 'a place you no longer know'}</span>
            </span>
            <Bar tall value={lead.progress} max={lead.need} label={`${lead.progress} / ${lead.need} kills there`} />
            <div>
              <ConfirmButton className="small" question={`Give up the lead on ${def?.name}? The trail goes cold.`} confirm="Give it up" onConfirm={() => game.dropTreasureLead(i)}>
                Give it up
              </ConfirmButton>
            </div>
          </div>
        );
      })}
      <LookingFor />
      <div className="spread wrap" style={{ marginTop: 8 }}>
        <span className="muted text-sm">
          A rumour from the teahouses: 💠 {fmt(price)}
          {lookingFor(s).length > 0 && <span className="faint"> · on one you are looking for</span>}
        </span>
        <button className="small" disabled={!!blocked || s.spiritStones < price} title={blocked ?? (s.spiritStones < price ? 'Not enough spirit stones.' : undefined)} onClick={() => game.buyTreasureLead()}>
          Buy a rumour
        </button>
      </div>
      {blocked && <span className="faint text-xs">{blocked}</span>}
    </section>
  );
}

function RankingRow({ def, held, heldBefore, realm, devourOnly }: { def: TreasureDef; held: Holding | null; heldBefore: boolean; realm: number; devourOnly: boolean }) {
  const el = ELEMENT_INFO[def.element];
  const known = !!held || heldBefore || realm >= def.realmReq;
  // Held now says how; otherwise once held, in this life or a past one.
  const status = held === 'subdued' ? 'held, subdued' : held === 'wild' ? 'held, not yet subdued' : heldBefore ? 'held before' : null;
  return (
    <div role="row" className="legal-row">
      <span role="cell">
        <strong>{def.rank}</strong>
      </span>
      <span role="cell">
        {known ? (
          <>
            {def.icon} {def.name} {status && <span className={held ? 'muted text-sm' : 'faint text-sm'}>{status}</span>}
          </>
        ) : (
          <span className="muted">A name you have not earned</span>
        )}
      </span>
      <span role="cell" className="muted" style={{ color: known ? el.color : undefined }}>
        {known ? `${el.icon} ${el.name}` : '—'}
      </span>
      <span role="cell" className="muted">
        {devourOnly ? 'Devouring only' : realmTitle(def.realmReq)}
      </span>
    </div>
  );
}

function Refine({ onMessage }: { onMessage: (m: string | null) => void }) {
  const game = useGame();
  const s = game.state;

  return (
    <div>
      <section className="panel col mb-4">
        <h2 className="h3">Refining a Nascent Treasure</h2>
        <p className="muted detail-2">
          What the world makes over ten thousand years, you are attempting in a furnace. The result has
          roughly half the strength of a middling true treasure, and no place on the Ranking. Once you find
          something better, it feeds a treasure low on the Ranking well, and one near the top hardly at all.
        </p>
      </section>
      <div className="grid">
        {NASCENT_RECIPES.map((r) => {
          const def = TREASURE_BY_ID[`nascent_${r.element}`];
          const blocked = refineBlocker(s, r.element);
          const el = ELEMENT_INFO[r.element];
          return (
            <section key={r.element} className={`card${blocked ? ' locked' : ''}`}>
              <div className="spread">
                <strong>
                  {def.icon} {def.name}
                </strong>
                <span className="text-sm" style={{ color: el.color }}>
                  {el.icon} {el.name}
                </span>
              </div>
              <span className="muted text-sm">{TREASURE_DOMAIN[r.element]}</span>
              <ModifierList modifiers={def.modifiers} />
              <div className="kv detail-2">
                <span>Spirit stones</span>
                <span>{fmtInt(r.stones)}</span>
                <span>Skill</span>
                <span>Alchemy and Forging {r.skillLevel}</span>
              </div>
              <div className="row wrap">
                {r.inputs.map((i) => (
                  <span key={i.itemId} className="item-qty">
                    {ITEMS[i.itemId]?.icon} {i.qty} {ITEMS[i.itemId]?.name ?? i.itemId}
                  </span>
                ))}
              </div>
              {blocked ? (
                <span className="muted text-sm">{blocked}</span>
              ) : (
                <button
                  className="primary"
                  onClick={() => {
                    if (game.refineNascentTreasure(r.element)) {
                      onMessage(`${def.name} takes shape in the furnace. It is already yours; nothing made by hand needs breaking.`);
                    }
                  }}
                >
                  Refine
                </button>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

/**
 * The treasures you are looking for (flawzz: buying leads and dropping them until the right one came
 * was the whole of the work). Mark them, and every lead, bought or found, points to one of them while
 * any is open to you; a rumour on one you chose costs twice what a chance one does.
 */
function LookingFor() {
  const game = useGame();
  const s = game.state;
  const open = leadCandidates(s);
  const wanted = new Set(s.treasures.wanted ?? []);
  const chosen = lookingFor(s).length;
  if (!open.length) return null;
  const list = open.map((id) => TREASURE_BY_ID[id]).sort((a, b) => (a.tier === b.tier ? a.rank - b.rank : a.tier === 'immortal' ? -1 : 1));
  return (
    <details className="text-sm" style={{ marginTop: 6 }}>
      <summary>
        Looking for{' '}
        <span className="faint">
          {chosen ? `${chosen} chosen: leads point only to these` : `nothing chosen: leads point where they will`}
        </span>
      </summary>
      <div className="col" style={{ gap: 2, maxHeight: 260, overflowY: 'auto', marginTop: 4 }}>
        {list.map((def) => (
          <label key={def.id} className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={wanted.has(def.id)} onChange={(e) => game.setTreasureWanted(def.id, e.target.checked)} />
            <span>
              {def.icon} {def.name}
              <span className="faint text-xs">
                {' '}
                · {def.rank ? `rank ${def.rank}${def.tier === 'immortal' ? ', Immortal Ranking' : ''}` : 'unranked'}
              </span>
            </span>
          </label>
        ))}
      </div>
    </details>
  );
}

/** Temper a treasure with materials, once a day (systems/treasures.ts): half a devouring's worth of progress. */
function TemperButton({ inst, onMessage }: { inst: TreasureInstance; onMessage: (m: string | null) => void }) {
  const game = useGame();
  const s = game.state;
  const cost = temperCost(s, inst);
  const blocked = temperBlocker(s, inst.uid);
  const label = `Temper (${cost.cores} ${ITEMS[cost.core].name}s)`;
  const title = blocked ?? `${cost.cores} ${ITEMS[cost.core].name}s and ${fmt(cost.stones)} spirit stones: ${TEMPER_POINTS} toward its next place, once a day.`;
  // A temper that fills the bar turns this treasure into the next one up: asked first, by name (review F19).
  const def = treasureDef(inst);
  const next = rankingOf(def).find((t) => t.rank === def.rank - 1);
  if (!blocked && next && temperClimbs(s, inst.uid)) {
    const element = next.element !== def.element ? `, ${an(next.element)} treasure in place of ${def.element}` : '';
    return (
      <ConfirmButton
        className="small"
        title={title}
        question={`This tempering fills the bar: your ${def.name} climbs and becomes the ${next.name} (rank ${next.rank}${element}). Temper it?`}
        confirm="Temper and climb"
        onConfirm={() => onMessage(game.temperTreasure(inst.uid)?.text ?? null)}
      >
        {label}
      </ConfirmButton>
    );
  }
  return (
    <button className="small" disabled={!!blocked} title={title} onClick={() => onMessage(game.temperTreasure(inst.uid)?.text ?? null)}>
      {label}
    </button>
  );
}

/** Keep a treasure at its rank while it eats and grows (systems/treasures.ts, toggleTreasureHold). */
function HoldRank({ inst }: { inst: TreasureInstance }) {
  const game = useGame();
  const held = !!inst.hold;
  return (
    <button
      className="small ring-switch"
      aria-pressed={held}
      onClick={() => game.toggleTreasureHold(inst.uid)}
      title="It still eats and grows in potency, but stays this treasure. Progress past a full bar is not kept."
    >
      {held ? `Held at rank ${treasureDef(inst).rank}` : 'Hold its rank'}
    </button>
  );
}

/** The day's tempering done for you, for one treasure, with cores always kept back (systems/treasures.ts, tickDailyTemper). */
function DailyTemper({ inst }: { inst: TreasureInstance }) {
  const game = useGame();
  const s = game.state;
  const daily = s.treasures.daily;
  const on = daily?.uid === inst.uid;
  const cost = temperCost(s, inst);
  const core = ITEMS[cost.core].name;
  const other = daily && !on ? s.treasures.owned.find((t) => t.uid === daily.uid) : undefined;
  const why = on ? dailyTemperBlocker(s) : null;
  return (
    <div className="col" style={{ gap: 4 }}>
      <label className="row text-sm" style={{ gap: 6 }}>
        <input type="checkbox" checked={on} onChange={(e) => game.setDailyTemper(e.target.checked ? inst.uid : null, daily?.keep ?? 0)} />
        <span>
          Temper it every day ({cost.cores} {core}s and {fmt(cost.stones)} spirit stones)
        </span>
      </label>
      {other && <span className="faint text-xs">Only one treasure at a time: this takes over from your {treasureDef(other).name}.</span>}
      {on && (
        <>
          <span className="row wrap text-sm" style={{ gap: 6 }}>
            <span className="muted">Always keep</span>
            <DraftNumber value={daily.keep} min={0} onCommit={(n) => game.setDailyTemper(inst.uid, n)} aria-label={`${core}s to always keep`} style={{ width: '6rem' }} />
            <span className="muted">{core}s</span>
          </span>
          {why && <span className="muted text-xs">Waiting: {why}</span>}
        </>
      )}
    </div>
  );
}

/** Lock a treasure so no other can eat it (systems/treasures.ts, treasureLocked). */
function LockTreasure({ uid }: { uid: number }) {
  const game = useGame();
  const locked = treasureLocked(game.state, uid);
  return (
    <button className="small ring-switch" aria-pressed={locked} onClick={() => game.toggleTreasureLock(uid)} title="A locked treasure cannot be devoured by another">
      <span aria-hidden="true">🔒</span> {locked ? 'Locked' : 'Lock'}
    </button>
  );
}
