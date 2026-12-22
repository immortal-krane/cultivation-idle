import { an } from '../engine/numText';
import { chancePct } from './oddsText';
import { useEffect, useMemo, useState } from 'react';
import {
  BEING_FORMS,
  BEING_NAME_MAX,
  BEING_PART_QTY,
  BEING_PARTS_MAX,
  CREATION_REALM,
  ETERNITY_REALM,
  LADDER_BONUS_MAX,
  PACT_BY_ID,
  PACT_REALM,
  PACTS,
  UNBIND_REALM,
  UNBINDINGS,
  UNWRITE_REALM,
  VOID_LOSS_KEEP,
  VOID_MATERIAL_EVERY,
  VOID_REALM,
} from '../data/beyondPath';
import {
  beingPower,
  buildingParts,
  inkFor,
  ladderBlocker,
  ladderBonus,
  ladderOdds,
  makeBlocker,
  pactBlocker,
  partBlocker,
  unbindBlocker,
  unwritable,
  unwriteBlocker,
  voidBlocker,
  voidGapStones,
  voidOdds,
} from '../engine/systems/beyondPath';
import { ALL_DAO_ORDER, DAOS, type DaoId } from '../data/daos';
import { friendUniverse, myFriends, type Friend } from '../platform/friends';
import { session } from '../platform/session';
import { useSession } from './auth/useSession';
import { CHAOS_SPECIES } from '../data/beasts';
import { MONSTERS } from '../data/combat';
import { PRINCIPLE_SLOTS, PRINCIPLES } from '../data/principles';
import { ITEMS } from '../data/items';
import { raceOf } from '../data/races';
import { raceChoices } from '../engine/systems/races';
import { realmTitle } from '../data/realms';
import { PHYSIQUES, ROOT_GRADES } from '../data/roots';
import type { EquipSlot } from '../data/types';
import { CHAOS_BEAST_REALM } from '../data/worldBelow';
import {
  AGELESS_REALM,
  CHAOS_TEMPER,
  CHAOS_TEMPER_MAX,
  CONDENSE_SEC,
  ECHO_REALM,
  NAME_LEVELS,
  NAME_MAX,
  NAME_REALM,
  nameBlocker,
  pastLifeEchoes,
  FORGE_LEVELS,
  FORGE_PER_LEVEL,
  forgeBlocker,
  forgeCost,
  OWN_REALM_BEASTS,
  OWN_REALM_COST,
  OWN_REALM_FLOORS,
  OWN_REALM_NAME_MAX,
  ownRealmCandidates,
  PRIMORDIAL,
  PRIMORDIAL_REALM,
  REALM_MAKER_REALM,
  shapeBlocker,
  DEFY_ANGER,
  DEFY_CUT,
  DEFY_REALM,
  FATE_COST,
  FATE_REALM,
  fateBlocker,
  quickenBlocker,
  QUICKENINGS,
  ROOT_REWRITTEN,
  rootRewriteBlocker,
  type Quickening,
  WELL_FILL_SEC,
  WELL_REALM,
  WELL_STORE,
} from '../engine/systems/beyond';
import {
  ACROSS_REALM,
  acrossBlocker,
  CHAOS_STORM_REALM,
  knownShapes,
  principleBlocker,
  PRINCIPLE_REALM,
  stormBlocker,
  stormOdds,
  TRIBUTE_REALM,
  tributeBlocker,
  tributeOf,
  TRIBUTES,
  WELL_ACTIONS,
  wellDraw,
  wellReady,
  type Tribute,
} from '../engine/systems/beyondOrigin';
import { itemCount } from '../engine/systems/inventory';
import { ModifierList } from './components';
import { sleepsOnRewrite } from '../engine/systems/namedRoots';
import { duration, fmt, pct } from './format';
import { useGame } from './useGame';
// The Foundations audit, 8 Dec 2026: what defying, rewriting, stepping outside time and tempering change.
import { BirthRewriteStakes, DefyStakes, ForgeStakes, QuickenStakes, RootRewriteStakes } from './BeyondStakes';
import { PathDecisionLead } from './PathDecision'; // the Foundations audit, 8 Dec 2026
import { ActionLead, ActionNote, ThresholdLink, thresholdTarget } from './FoundationsBeyond'; // the Foundations audit, 8 Dec 2026: what each Beyond button does

/**
 * What the realms that defy heaven have of their own (systems/beyond.ts), on the Cultivation page:
 * striking back at the tribulation from Heavenly Transcendent, rewriting fate from Fate Severing,
 * and stepping outside time from Eternal Sovereign; then primordial qi and its tempering from
 * Primordial Monarch, a realm of your own from Primordial Emperor, and the beasts of chaos from
 * Chaos Sovereign; and your universe's peoples from Chaos Emperor, the Chaos Tribulation from Chaos
 * Supreme, the Origin Well from Origin Lord, and rewritten principles from Origin Sovereign
 * (systems/beyondOrigin.ts), crossing into friends' universes from Boundless Transcendent, the
 * echoes of past lives from Eternal Origin, and a name in the Dao for the Nameless One. Each shows
 * from its own realm. The second universe and the remaking of epochs are on the Universe page.
 */
export function BeyondHeaven() {
  const game = useGame();
  const realm = game.state.player.realm;
  if (realm < DEFY_REALM) return null;
  return (
    <>
      <Defy />
      {realm >= FATE_REALM && <RewriteFate />}
      {realm >= AGELESS_REALM && <OutsideTime />}
      {realm >= PRIMORDIAL_REALM && <PrimordialForge />}
      {realm >= REALM_MAKER_REALM && <OwnRealm />}
      {realm >= CHAOS_BEAST_REALM && <ChaosBeasts />}
      {realm >= TRIBUTE_REALM && <Peoples />}
      {realm >= CHAOS_STORM_REALM && <ChaosStorm />}
      {realm >= WELL_REALM && <OriginWell />}
      {realm >= PRINCIPLE_REALM && <Principles />}
      {realm >= ACROSS_REALM && <AcrossUniverses />}
      {realm >= ECHO_REALM && <Echoes />}
      {realm >= NAME_REALM && <NameInDao />}
      {realm >= VOID_REALM && <VoidWalk />}
      {realm >= PACT_REALM && <Pacts />}
      {realm >= UNBIND_REALM && <Unbinding />}
      {realm >= CREATION_REALM && <MadeBeing />}
      {realm >= UNWRITE_REALM && <Unwriting />}
      {realm >= ETERNITY_REALM && <EndlessLadder />}
    </>
  );
}

function Defy() {
  const game = useGame();
  const on = game.state.beyond.defy;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Defying heaven</h2>
      <span className="text-sm">
        A {realmTitle(DEFY_REALM)} can strike back at the tribulation instead of only enduring it. Heaven takes offence and opens{' '}
        {pct(DEFY_ANGER - 1)} harder, but every bolt you stand through is answered, and each one after it comes {pct(DEFY_CUT)} weaker. Stand
        to the end, and heaven leaves a {ITEMS.heaven_defying_fruit.name} behind.
      </span>
      <label className="row text-sm" style={{ gap: 8, alignItems: 'center' }}>
        <input type="checkbox" checked={on} onChange={(e) => game.setDefyHeaven(e.target.checked)} />
        Strike back at my next tribulation
      </label>
      {/* The Foundations audit, 8 Dec 2026: the changed storm, quoted before the commitment. */}
      <DefyStakes />
      <span className="muted text-xs">The chances on the breakthrough panel count it either way.</span>
    </section>
  );
}

function RewriteFate() {
  const game = useGame();
  const s = game.state;
  const blocked = fateBlocker(s);
  const done = s.beyond.fateRewritten;
  const root = s.player.root;
  const rootTo = ROOT_REWRITTEN[root.grade];
  const rootBlocked = blocked ?? rootRewriteBlocker(s);
  // A rewrite that lets go an element your named root needs puts it to sleep: said before the press.
  const sleeps = sleepsOnRewrite(s);
  const thread = ITEMS.severed_thread.name;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Rewriting fate</h2>
      <span className="text-sm">
        Your thread is cut, and once in a life you can tie one thing you were born with differently: your race, your root (a grade better,
        letting its weakest element go), or your physique. It costs {FATE_COST} {thread}s; you have {itemCount(s, 'severed_thread')}.
      </span>
      {done ? (
        <span className="jade text-sm">This life&rsquo;s {done} has been rewritten.</span>
      ) : (
        <>
          <details>
            <summary className="text-sm">Race: {raceOf(s).name}</summary>
            {/* The Foundations audit, 8 Dec 2026 */}
            <BirthRewriteStakes kind="race" />
            <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {raceChoices(s).filter((r) => r.id !== raceOf(s).id).map((r) => (
                <button key={r.id} className="small" disabled={!!blocked} title={blocked ?? r.strength} onClick={() => game.rewriteFateRace(r.id)}>
                  {r.icon} {r.name}
                </button>
              ))}
            </div>
          </details>
          <details>
            <summary className="text-sm">Root: {ROOT_GRADES[root.grade].name}</summary>
            <div style={{ marginTop: 6 }}>
              {/* The Foundations audit, 8 Dec 2026 */}
              <RootRewriteStakes />
              {sleeps && (
                <div className="warning-text text-sm">
                  The element let go is one your {sleeps.name} needs ({sleeps.needs}): it will sleep for the rest of this life.
                </div>
              )}
              <button className="small" disabled={!!rootBlocked} title={rootBlocked ?? undefined} onClick={() => game.rewriteFateRoot()}>
                {rootTo ? `Rewrite it as ${an(ROOT_GRADES[rootTo].name)}` : 'No higher root'}
              </button>
            </div>
          </details>
          <details>
            <summary className="text-sm">Physique: {PHYSIQUES.find((p) => p.id === s.player.physique)?.name ?? 'none'}</summary>
            {/* The Foundations audit, 8 Dec 2026 */}
            <BirthRewriteStakes kind="physique" />
            <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {PHYSIQUES.filter((p) => p.id !== s.player.physique).map((p) => (
                <button key={p.id} className="small" disabled={!!blocked} title={blocked ?? p.description} onClick={() => game.rewriteFatePhysique(p.id)}>
                  {p.name}
                </button>
              ))}
            </div>
          </details>
          {blocked && <span className="muted text-sm">{blocked}</span>}
        </>
      )}
    </section>
  );
}

function OutsideTime() {
  const game = useGame();
  const blocked = quickenBlocker(game.state, Date.now());
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Outside time</h2>
      <span className="text-sm">
        An {realmTitle(AGELESS_REALM)} no longer ages. Once a day you can step outside time, and one part of your life runs at twice the pace for
        two hours while the rest waits.
      </span>
      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
        {(Object.keys(QUICKENINGS) as Quickening[]).map((k) => (
          <button key={k} className="small" disabled={!!blocked} title={blocked ?? QUICKENINGS[k].says} onClick={() => game.stepOutsideTime(k)}>
            {QUICKENINGS[k].name}
          </button>
        ))}
      </div>
      {/* The Foundations audit, 8 Dec 2026 */}
      {!blocked && <QuickenStakes />}
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

const SLOTS: { slot: EquipSlot; name: string }[] = [
  { slot: 'weapon', name: 'Weapon' },
  { slot: 'robe', name: 'Robe' },
  { slot: 'treasure', name: 'Treasure' },
];

function PrimordialForge() {
  const game = useGame();
  const s = game.state;
  const wisp = ITEMS[PRIMORDIAL].name;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Primordial qi</h2>
      <span className="text-sm">
        Around a {realmTitle(PRIMORDIAL_REALM)} who meditates, the qi from before heaven condenses: a {wisp} every {CONDENSE_SEC / 60} minutes. You
        have {itemCount(s, PRIMORDIAL)}. Temper what you wear in it, {pct(FORGE_PER_LEVEL)} more of all a piece gives each time, {FORGE_LEVELS} times
        for each place. The tempering stays with the place, so a better piece takes it over.
      </span>
      {SLOTS.map(({ slot, name }) => {
        const level = s.beyond.forged[slot] ?? 0;
        const worn = s.equipment[slot];
        const blocked = forgeBlocker(s, slot);
        return (
          <div key={slot} className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="text-sm" style={{ minWidth: '12em' }}>
              {name}: {worn ? ITEMS[worn].name : 'nothing'} · {level} of {FORGE_LEVELS}
            </span>
            {level < FORGE_LEVELS ? (
              <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.temperInPrimordialQi(slot)}>
                Temper ({forgeCost(level)} wisps)
              </button>
            ) : (
              <span className="jade text-sm">Tempered as far as it goes</span>
            )}
            {/* The Foundations audit, 8 Dec 2026 */}
            <ForgeStakes slot={slot} />
          </div>
        );
      })}
    </section>
  );
}

function OwnRealm() {
  const game = useGame();
  const s = game.state;
  const made = s.beyond.ownRealm;
  const [name, setName] = useState(made?.name ?? '');
  const [monsters, setMonsters] = useState<string[]>(made?.monsters ?? []);
  const [guardian, setGuardian] = useState(made?.guardian ?? '');
  const [floors, setFloors] = useState(made?.floors ?? OWN_REALM_FLOORS[1]);
  const beasts = ownRealmCandidates(s, false);
  const guardians = ownRealmCandidates(s, true);
  const design = { name, monsters, guardian, floors };
  const blocked = shapeBlocker(s, design);
  const toggle = (id: string) => setMonsters((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>A realm of your own</h2>
      <span className="text-sm">
        A {realmTitle(REALM_MAKER_REALM)} shapes realms like clay. Shape a secret realm of your own: {OWN_REALM_BEASTS.min} to {OWN_REALM_BEASTS.max} kinds of
        beast you have slain from the last few realms, a guardian you have slain, and how deep it goes. It yields what its beasts carry: their parts,
        and the rare drop of their realms. It opens among the secret realms in Combat, World Events, once a day. Each shaping takes {OWN_REALM_COST}{' '}
        {ITEMS[PRIMORDIAL].name}s.
      </span>
      {made && (
        <span className="jade text-sm">
          {made.name}: {made.monsters.length} kinds of beast, {made.floors} floors, {MONSTERS[made.guardian]?.name ?? 'no guardian'} at the bottom.
        </span>
      )}
      <label className="col text-sm" style={{ gap: 4 }}>
        Its name
        <input type="text" value={name} maxLength={OWN_REALM_NAME_MAX} onChange={(e) => setName(e.target.value)} />
      </label>
      <details>
        <summary className="text-sm">
          Its beasts: {monsters.length} chosen of {beasts.length} you have slain
        </summary>
        <div className="row" style={{ gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
          {beasts.map((m) => (
            <label key={m.id} className="row text-sm" style={{ gap: 4, alignItems: 'center' }}>
              <input type="checkbox" checked={monsters.includes(m.id)} onChange={() => toggle(m.id)} />
              {m.icon} {m.name}
            </label>
          ))}
        </div>
      </details>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <label className="col text-sm" style={{ gap: 4 }}>
          Its guardian
          <select value={guardian} onChange={(e) => setGuardian(e.target.value)}>
            <option value="">Choose one</option>
            {guardians.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          How deep
          <select value={floors} onChange={(e) => setFloors(Number(e.target.value))}>
            {OWN_REALM_FLOORS.map((f) => (
              <option key={f} value={f}>
                {f} floors
              </option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.shapeOwnRealm(design)}>
          <ActionLead action="shapeRealm" />
          {made ? 'Shape it again' : 'Shape it'}
        </button>
      </div>
      <ActionNote action="shapeRealm" />
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function ChaosBeasts() {
  const game = useGame();
  const s = game.state;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The beasts of chaos</h2>
      <span className="text-sm">
        The old perils of chaos bond with no one below a {realmTitle(CHAOS_BEAST_REALM)}. Their eggs come out of the Sea of Chaos, and they hatch in the
        Beast Pen like any other.
      </span>
      {CHAOS_SPECIES.map((b) => {
        const from = b.eggSource ? MONSTERS[b.eggSource.monsterId]?.name : null;
        const hatched = (s.codex.beasts[b.id] ?? 0) > 0;
        return (
          <span key={b.id} className="text-sm">
            {b.icon} {b.name}, Beast Taming {b.tamingLevel}
            {from ? `: its egg from the ${from}` : ''}
            {hatched && <span className="jade"> · hatched</span>}
          </span>
        );
      })}
    </section>
  );
}

const listed = (items: { itemId: string; qty: number }[]) => items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ');

function Peoples() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The peoples of your universe</h2>
      <span className="text-sm">
        Your universe has peoples now, and they have raised sects that remember who made their world. Once a day they send what you ask of them, and
        spirit stones besides. The more of the universe you have forged ({s.legacy.universe.epoch} epochs), the more they have to send.
      </span>
      {(Object.keys(TRIBUTES) as Tribute[]).map((k) => {
        const blocked = tributeBlocker(s, k, now);
        const t = tributeOf(s, k);
        return (
          <div key={k} className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button className="small" disabled={!!blocked} title={blocked ?? TRIBUTES[k].says} onClick={() => game.askTribute(k)}>
              <ActionLead action="tribute" />
              {TRIBUTES[k].name}
            </button>
            <span className="muted text-sm">{t.items.length ? listed(t.items) : TRIBUTES[k].says}</span>
          </div>
        );
      })}
      <ActionNote action="tribute" />
      {tributeBlocker(s, 'qi', now) && <span className="muted text-sm">{tributeBlocker(s, 'qi', now)}</span>}
    </section>
  );
}

function ChaosStorm() {
  const game = useGame();
  const s = game.state;
  const blocked = stormBlocker(s, Date.now());
  const tempered = s.beyond.chaosTempered;
  const hpBand = Math.round(Math.log10(Math.max(1, s.player.hp)) * 10);
  // A few dozen fights simulated: worked out again only when the fight itself would change.
  const odds = useMemo(() => (blocked ? null : stormOdds(game)), [game, blocked, tempered, s.player.realm, hpBand]); // eslint-disable-line react-hooks/exhaustive-deps
  const each = CHAOS_TEMPER.map((m) => `+${m.value}${m.key === 'tribulationResistPct' ? '% tribulation resistance' : m.key === 'maxHpPct' ? '% vitality' : '% attack'}`).join(', ');
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The Chaos Tribulation</h2>
      <span className="text-sm">
        Heaven&rsquo;s storms are no match for a {realmTitle(CHAOS_STORM_REALM)}, so chaos sends its own, and it comes as something to fight. Once a
        day you can call it down. Beat it, and it tempers you ({each}), up to {CHAOS_TEMPER_MAX} times a life; each time it comes back stronger.
      </span>
      <span className="text-sm">
        Tempered by chaos: {tempered} of {CHAOS_TEMPER_MAX}
        {odds !== null && <> · your chance now {chancePct(odds)}</>}
      </span>
      <div>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.faceChaosTribulation()}>
          <ActionLead action="storm" />
          Call it down
        </button>
      </div>
      <ActionNote action="storm" />
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function OriginWell() {
  const game = useGame();
  const s = game.state;
  const ready = wellReady(s);
  const full = ready >= WELL_STORE;
  const toNext = WELL_FILL_SEC - (s.beyond.wellSec % WELL_FILL_SEC);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The Origin Well</h2>
      <span className="text-sm">
        A little of the spring everything begins at wells up wherever an {realmTitle(WELL_REALM)} is. It fills a draw every {duration(WELL_FILL_SEC)},
        online and away, and holds {WELL_STORE}. Each draw is a little of every resource: what each of your gathering professions brings in over{' '}
        {WELL_ACTIONS} turns of its best work, with primordial qi and a shard of chaos law besides.
      </span>
      <span className="text-sm">
        {ready} of {WELL_STORE} draws ready{full ? ', and the well is full' : `, the next in ${duration(toNext)}`}
      </span>
      <span className="muted text-sm">A draw now: {listed(wellDraw(s))}.</span>
      <div>
        <button className="small" disabled={ready < 1} title={ready < 1 ? 'The well is still filling.' : undefined} onClick={() => game.drawOriginWell()}>
          <ActionLead action="well" />
          Draw from the well
        </button>
      </div>
      <ActionNote action="well" />
      <span className="muted text-xs">{fmt(s.beyond.wellSec / 3600)} hours of filling stored.</span>
    </section>
  );
}

function Principles() {
  const game = useGame();
  const s = game.state;
  const [chosen, setChosen] = useState<string[]>(s.beyond.principles);
  const blocked = principleBlocker(s, chosen, Date.now());
  const toggle = (id: string) =>
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < PRINCIPLE_SLOTS ? [...c, id] : c));
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The world&rsquo;s principles</h2>
      <span className="text-sm">
        The first principles of the world are an {realmTitle(PRINCIPLE_REALM)}&rsquo;s to rewrite, for themselves. Choose up to {PRINCIPLE_SLOTS}: each bends
        the world your way and takes a little back. They can be rewritten once a day.
      </span>
      <ThresholdLink which="principles" />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
        {PRINCIPLES.map((pr) => {
          const on = chosen.includes(pr.id);
          return (
            <label key={pr.id} className={`card col ${on ? 'active' : ''}`} style={{ gap: 4 }}>
              <span className="row text-sm" style={{ gap: 6, alignItems: 'center' }}>
                <input type="checkbox" checked={on} onChange={() => toggle(pr.id)} />
                <strong>{pr.name}</strong>
                {s.beyond.principles.includes(pr.id) && <span className="jade text-xs">in force</span>}
              </span>
              <span className="muted text-sm">{pr.description}</span>
              <ModifierList modifiers={pr.modifiers} />
            </label>
          );
        })}
      </div>
      <div id={thresholdTarget('principles')}>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.setPrinciples(chosen)}>
          Rewrite the principles
        </button>
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function AcrossUniverses() {
  const game = useGame();
  const s = game.state;
  const snap = useSession();
  const me = session.account;
  const [friends, setFriends] = useState<Friend[] | null>(null);
  const [visiting, setVisiting] = useState<Friend | null>(null);
  const [shapes, setShapes] = useState<ReturnType<typeof knownShapes> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const blocked = acrossBlocker(s, Date.now());

  useEffect(() => {
    if (!snap.cloudConfigured || !me) return;
    myFriends()
      .then((f) => setFriends(f.filter((x) => !x.waiting)))
      .catch((e: Error) => setError(e.message));
  }, [snap.cloudConfigured, me]);

  const visit = async (f: Friend) => {
    setVisiting(f);
    setShapes(null);
    setError(null);
    try {
      const u = await friendUniverse(f.id);
      setShapes(u ? [...knownShapes(u.shapes), ...knownShapes(u.shapes2)] : []);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Across universes</h2>
      <span className="text-sm">
        The walls between universes are rooms a {realmTitle(ACROSS_REALM)} has walked out of. Once a day you can step into a friend&rsquo;s universe and
        bring back one of the shapes it took, its bonus yours for a day.
      </span>
      <ThresholdLink which="shapes" />
      {!snap.cloudConfigured || !me ? (
        <span className="muted text-sm">
          {snap.cloudConfigured
            ? 'Sign in with a cloud save, and make friends on the Fellow Daoists page, to cross into their universes.'
            : 'Crossing into a friend’s universe needs a cloud account, which this version of the game does not have. Play at ascendantdao.com to do it there.'}
        </span>
      ) : friends === null ? (
        <span className="muted text-sm">{error ?? 'Looking for your friends’ universes…'}</span>
      ) : friends.length === 0 ? (
        <span className="muted text-sm">You have no friends to visit yet. Add them on the Fellow Daoists page.</span>
      ) : (
        <>
          <div id={thresholdTarget('shapes')} className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
            {friends.map((f) => (
              <button key={f.id} className={`small ${visiting?.id === f.id ? 'active' : ''}`} onClick={() => void visit(f)}>
                {f.name}
              </button>
            ))}
          </div>
          {visiting && shapes === null && !error && <span className="muted text-sm">Crossing over…</span>}
          {visiting && shapes && shapes.length === 0 && (
            <span className="muted text-sm">{visiting.name} has not shaped a universe yet, or has not shared it since.</span>
          )}
          {visiting && shapes && shapes.length > 0 && (
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {shapes.map((sh, i) => (
                <button key={`${sh.id}-${i}`} className="small" disabled={!!blocked} title={blocked ?? `${sh.epoch}`} onClick={() => game.bringBackShape(visiting.name, sh.id)}>
                  Bring back {sh.name.toLowerCase()}
                </button>
              ))}
            </div>
          )}
          {error && <span className="muted text-sm">{error}</span>}
        </>
      )}
      {blocked && <span className="muted text-sm">{blocked}</span>}
    </section>
  );
}

function Echoes() {
  const game = useGame();
  const echoes = pastLifeEchoes(game.state);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Echoes of past lives</h2>
      <span className="text-sm">
        An {realmTitle(ECHO_REALM)} is where existence comes from, your own earlier lives included. Echoes of the three greatest of them fight
        beside you, each striking for a share of your attack, the higher that life climbed the more.
      </span>
      <ThresholdLink which="echoes" />
      {echoes.length === 0 ? (
        <span className="muted text-sm">You have no past lives yet to call on. They come with rebirth.</span>
      ) : (
        echoes.map((e, i) => (
          <span key={`${e.name}-${i}`} className="text-sm">
            👥 Echo of {e.name}, who reached {realmTitle(e.realm)}: {pct(e.power)} of your attack a strike
          </span>
        ))
      )}
    </section>
  );
}

function NameInDao() {
  const game = useGame();
  const s = game.state;
  const written = s.legacy.nameInDao;
  const [dao, setDao] = useState<DaoId>(written?.dao ?? 'fire');
  const [name, setName] = useState(written?.name ?? s.player.name);
  const blocked = nameBlocker(s, dao, name);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Your name in the Dao</h2>
      <span className="text-sm">
        At the end of the Dao there is a blank page, and the {realmTitle(NAME_REALM)} can write their name on it beside one Dao. In every life after,
        that Dao gives from birth as if it had {NAME_LEVELS} levels more. One writing a life.
      </span>
      <ThresholdLink which="name" />
      {written && DAOS[written.dao] && (
        <span className="jade text-sm">
          {written.name}, written beside the {DAOS[written.dao].name}.
        </span>
      )}
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
        <label className="col text-sm" style={{ gap: 4 }}>
          The name
          <input type="text" value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          Beside
          <select value={dao} onChange={(e) => setDao(e.target.value as DaoId)}>
            {ALL_DAO_ORDER.map((id) => (
              <option key={id} value={id}>
                {DAOS[id].name}
              </option>
            ))}
          </select>
        </label>
        <button id={thresholdTarget('name')} className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.writeNameInDao(dao, name)}>
          Write it
        </button>
      </div>
      {blocked && <span className="muted text-sm">{blocked}</span>}
      <span className="muted text-sm">Past the last page there is a door, and it is shut. Whatever is beyond the Dao waits on the other side of it, for now.</span>
    </section>
  );
}

function modifierWords(m: { key: string; value: number }): string {
  const name: Record<string, string> = {
    maxHpPct: 'vitality',
    attackPct: 'attack',
    insightPct: 'Dao insight',
    cultivationPct: 'cultivation speed',
    luckFlat: 'luck',
    skillSpeedPct: 'skill speed',
    attackSpeedPct: 'attack speed',
  };
  const sign = m.value > 0 ? '+' : '';
  return `${sign}${m.value}${m.key.endsWith('Pct') ? '%' : ''} ${name[m.key] ?? m.key}`;
}

function VoidWalk() {
  const game = useGame();
  const s = game.state;
  const walk = s.beyond.voidWalk;
  const blocked = voidBlocker(s);
  const [said, setSaid] = useState<string | null>(null);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The gaps between universes</h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={VOID_REALM} />
      <span className="text-sm">
        Once a day a {realmTitle(VOID_REALM)} can walk out into the gaps. Each one has something in it to fight, harder than the last, and each one
        you get through fills your purse faster, with a piece of what lies out there every {VOID_MATERIAL_EVERY}. Go home whenever you like with all of it. Lose a
        fight and you come home with {pct(VOID_LOSS_KEEP)} of it.
      </span>
      {s.beyond.voidBest > 0 && <span className="faint text-xs">The furthest you have walked: {s.beyond.voidBest} gaps.</span>}
      {said && <span role="status" className="text-sm">{said}</span>}
      {walk ? (
        <div className="col" style={{ gap: 6 }}>
          <span className="text-sm">
            {walk.depth} {walk.depth === 1 ? 'gap' : 'gaps'} out, carrying <span className="gold">{fmt(walk.stones)}</span> spirit stones{walk.items ? ` and ${walk.items} of what lies out here` : ''}.
          </span>
          <span className="muted text-xs">
            The next gap: about {chancePct(voidOdds(game))} to get through, worth {fmt(voidGapStones(s, walk.depth))} more.
          </span>
          <div className="row wrap" style={{ gap: 8 }}>
            <button
              className="primary"
              onClick={() => {
                const r = game.walkOnIntoTheGaps();
                if (r) setSaid(r.text);
              }}
            >
              Walk on
            </button>
            <button
              onClick={() => {
                game.walkHomeFromTheGaps();
                setSaid(null);
              }}
            >
              Go home with it
            </button>
          </div>
        </div>
      ) : (
        <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
          <button
            className="primary"
            disabled={!!blocked}
            onClick={() => {
              setSaid(null);
              game.setOutIntoTheGaps();
            }}
          >
            Step out
          </button>
          {blocked && <span className="faint text-xs">{blocked}</span>}
        </div>
      )}
    </section>
  );
}

function Pacts() {
  const game = useGame();
  const s = game.state;
  const sworn = s.beyond.pact ? PACT_BY_ID[s.beyond.pact] : null;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Pacts in the abyss</h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={PACT_REALM} />
      <span className="text-sm">
        The deep will give an {realmTitle(PACT_REALM)} a great deal of one thing for some of another. One pact at a time, a new one once a day. You can break a pact whenever you like,
        and you get back what you gave.
      </span>
      {sworn && (
        <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
          <span className="jade text-sm">Sworn: {sworn.name.toLowerCase()}.</span>
          <button className="small" onClick={() => game.swearPact(null)}>
            Break it
          </button>
        </div>
      )}
      <div className="col stack-1">
        {PACTS.map((pact) => {
          const blocked = pactBlocker(s, pact.id);
          return (
            <div key={pact.id} className="spread wrap" style={{ gap: 8 }}>
              <span className="text-sm">
                <strong>{pact.name}</strong>: {modifierWords(pact.take)}, {modifierWords(pact.give)}.{' '}
                <span className="muted">{pact.says}</span>
              </span>
              {s.beyond.pact !== pact.id && (
                <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.swearPact(pact.id)}>
                  Swear to it
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Unbinding() {
  const game = useGame();
  const s = game.state;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>A rule untied</h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={UNBIND_REALM} />
      <span className="text-sm">
        One of the rules has let go of an {realmTitle(UNBIND_REALM)}, and you choose which. Only one at a time, and it takes a day to change. Whatever the old rule was
        giving room to goes back: a technique to your list, a beast to its pen, a treasure to your store.
      </span>
      <div className="col stack-1">
        {UNBINDINGS.map((u) => {
          const blocked = unbindBlocker(s, u.id);
          const on = s.beyond.unbound === u.id;
          return (
            <div key={u.id} className="spread wrap" style={{ gap: 8 }}>
              <span className="text-sm">
                <strong>{u.name}</strong>: <span className="muted">{u.says}</span>
              </span>
              {on ? (
                <span className="jade text-sm">Untied</span>
              ) : (
                <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.untieRule(u.id)}>
                  Untie it
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function MadeBeing() {
  const game = useGame();
  const s = game.state;
  const being = s.beyond.being;
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(BEING_FORMS[0].icon);
  const blocked = makeBlocker(s, name);
  if (!being) {
    return (
      <section className="panel col" style={{ gap: 6 }}>
        <h2 className="h3" style={{ margin: 0 }}>Something of your own making</h2>
        {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
        <PathDecisionLead realm={CREATION_REALM} />
        <span className="text-sm">
          The tools are lying about, and {realmTitle(CREATION_REALM)} knows how to use them. Make one being, once a life. It fights beside you, and it grows with the parts you work into it.
        </span>
        <div className="row wrap" style={{ gap: 8, alignItems: 'end' }}>
          <label className="col text-sm" style={{ gap: 4 }}>
            Its name
            <input value={name} maxLength={BEING_NAME_MAX} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="col text-sm" style={{ gap: 4 }}>
            Its shape
            <select value={icon} onChange={(e) => setIcon(e.target.value)}>
              {BEING_FORMS.map((f) => (
                <option key={f.icon} value={f.icon}>
                  {f.icon} {f.name}
                </option>
              ))}
            </select>
          </label>
          <button className="primary" disabled={!!blocked} onClick={() => game.makeBeing(name, icon)}>
            Make it
          </button>
        </div>
        {blocked && name.trim() && <span className="faint text-xs">{blocked}</span>}
      </section>
    );
  }
  const whole = being.parts.length >= BEING_PARTS_MAX;
  const can = buildingParts().filter((id) => !being.parts.includes(id));
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>
        {being.icon} {being.name}
      </h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={CREATION_REALM} />
      <span className="text-sm">
        It strikes beside you for {pct(beingPower(s))} of your attack. It has {being.parts.length} of {BEING_PARTS_MAX} parts
        {being.parts.length > 0 && <>: {being.parts.map((id) => ITEMS[id].name).join(', ')}</>}.
      </span>
      {!whole && (
        <>
          <span className="muted text-sm">
            A part takes {BEING_PART_QTY} of what a great beast left behind, from {realmTitle(33)} up, and {inkFor(s)} {ITEMS.unwritten_ink.name}. No two the same.
          </span>
          <div className="col stack-1">
            {can.map((id) => {
              const no = partBlocker(s, id);
              return (
                <div key={id} className="spread wrap" style={{ gap: 8 }}>
                  <span className="text-sm">
                    {ITEMS[id].icon} {ITEMS[id].name} <span className="faint">({fmt(itemCount(s, id))} held)</span>
                  </span>
                  <button className="small" disabled={!!no} title={no ?? undefined} onClick={() => game.giveBeingPart(id)}>
                    Work it in
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}

function Unwriting() {
  const game = useGame();
  const s = game.state;
  const can = unwritable(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>Unwriting</h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={UNWRITE_REALM} />
      <span className="text-sm">
        Once a life, {realmTitle(UNWRITE_REALM)} can strike one thing out: your last failed breakthrough or tribulation, with everything it took, or a curse someone has laid on you. It does not
        give you what you were trying for. It only makes the failure never have happened.
      </span>
      {s.beyond.unwritten ? (
        <span className="muted text-sm">You have struck out what this life allows.</span>
      ) : (
        <div className="row wrap" style={{ gap: 8 }}>
          <button disabled={!!unwriteBlocker(s, 'failure')} title={unwriteBlocker(s, 'failure') ?? undefined} onClick={() => game.unwrite('failure')}>
            {can.failure ? `Strike out ${can.failure}` : 'Nothing has failed'}
          </button>
          <button disabled={!!unwriteBlocker(s, 'curse')} title={unwriteBlocker(s, 'curse') ?? undefined} onClick={() => game.unwrite('curse')}>
            {can.curse ? `Strike out ${can.curse}` : 'No curse on you'}
          </button>
        </div>
      )}
    </section>
  );
}

function EndlessLadder() {
  const game = useGame();
  const s = game.state;
  const rung = s.beyond.ladder.rung;
  const blocked = ladderBlocker(s);
  const [said, setSaid] = useState<string | null>(null);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3" style={{ margin: 0 }}>The endless ladder</h2>
      {/* the Foundations audit, 8 Dec 2026: this realm's one decision */}
      <PathDecisionLead realm={ETERNITY_REALM} />
      <span className="text-sm">
        There is nothing above {realmTitle(ETERNITY_REALM)}, and there is a ladder anyway. Every rung is a fight harder than the last, and every rung you hold adds to your attack and vitality, up to
        +{LADDER_BONUS_MAX}%. Climb as far as you can. When a rung beats you, the ladder is shut until tomorrow. It has no top, and the Heavenly Ranking keeps a board for it.
      </span>
      <span className="text-sm">
        You stand on rung <span className="gold">{fmt(rung, 0)}</span>
        {rung > 0 && <>, worth +{ladderBonus(rung)}% attack and vitality</>}.
      </span>
      {said && <span role="status" className="text-sm">{said}</span>}
      <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
        <button
          className="primary"
          disabled={!!blocked}
          onClick={() => {
            const r = game.climbLadder();
            if (r) setSaid(r.text);
          }}
        >
          Climb
        </button>
        {blocked ? <span className="faint text-xs">{blocked}</span> : <span className="faint text-xs">About {chancePct(ladderOdds(game))} to hold the next rung</span>}
      </div>
    </section>
  );
}
