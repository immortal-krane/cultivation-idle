import { an } from '../../engine/numText';
import { chancePct } from '../oddsText';
import { useMemo, useState } from 'react';
import { RemindMe } from '../RemindMe';
import { PuppetPostNote } from '../FoundationsNotes'; // the Foundations audit, 8 Dec 2026
import { RealmExitNote } from '../RealmExit'; // the Foundations audit, 8 Dec 2026
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { GUARDIAN_SCALE, MONSTER_SCALE_PER_FLOOR, realmBeast, SAFE_POINT_EVERY, sealItemId, SUPPLY_USES, TRAPS, type FloorType, type SecretRealmDef } from '../../data/secretRealms';
import { duelPower, powerAgainst } from '../../engine/systems/power';
import { monsterDuelStats } from '../../engine/systems/quickFight';
import { playerDuelStats } from '../../engine/systems/rivals';
import { PowerTag } from '../Power';
import { HABITS, LAST_STAND_BELOW, LAST_STAND_SPEED, SHELL_EVERY_SEC, SHELL_SEC, SHELL_TAKES, TIDE_DRAIN_PCT, TIDE_EVERY_SEC, TIDE_MAX_STACKS } from '../../data/bossHabits';
import { WORLD_BOSS_ASSAULT_SEC, WORLD_BOSS_ATTEMPTS_PER_DAY, WORLD_BOSS_RESPAWN_HOURS, WORLD_BOSS_TIERS, WORLD_DAMAGE_PCT_PER_HOUR, type WorldBossDef } from '../../data/worldBosses';
import { playerStats } from '../../engine/stats';
import { currentRealm, entryRequirements, fightOddsNote, floorChoices, realmSchedule, sealBlocker, visibleRealms } from '../../engine/systems/secretRealm';
import { itemCount } from '../../engine/systems/inventory';
import { festivalNow } from '../../engine/systems/festivals';
import { FestivalsPanel } from '../FestivalsPanel';
import { CalamityPanel } from '../CalamityPanel';
import { attemptsLeft, currentWorldBoss, playerShare, rewardTier } from '../../engine/systems/worldBoss';
import { Bar, PageTabs, ReadyButton, RealClock } from '../components';
import { beforeLeavingRealm } from '../../engine/systems/beforeYouGo';
import { InvasionPanel } from '../InvasionPanel';
import { InvasionLabels, WorldBossLabels } from '../FoundationsWorld'; // the Foundations audit, 8 Dec 2026
import { townWarden, WARDEN_PURSE } from '../../engine/systems/invasion';
import { answerPuppets, puppetDuelStats } from '../../engine/systems/abode';
import { PUPPET_BY_ITEM } from '../../data/puppets';
import { MONSTERS } from '../../data/combat';
import { INVASION_EVERY_H, INVASION_KINDS } from '../../data/invasions';
import { SETTLEMENT_BY_ID } from '../../data/settlements';
import './overview.css';
import { duration, fmt, fmtInt, pct, pctDown, fmtBar } from '../format';
import { useGame } from '../useGame';

type EventTab = 'overview' | 'realms' | 'boss' | 'calamity' | 'invasions' | 'festivals';
const EVENT_TABS: EventTab[] = ['overview', 'realms', 'boss', 'calamity', 'invasions', 'festivals'];

/**
 * World events, a section of the Combat page (roadmap stage 38): secret realms, the world boss,
 * invasions and festivals beside hunting and dungeons, as the review asked, with an overview of what
 * is under way, ready, open and coming first. The map's World Events button and every link come here.
 * `opening` is the Combat page's Go target: 'events', or 'events-boss' and the like for one tab.
 */
export function WorldEventsPanel({ opening }: { opening?: string } = {}) {
  const game = useGame();
  const named = opening?.startsWith('events-') ? (opening.slice(7) as EventTab) : null;
  const [tab, setTab] = useState<EventTab>(named && EVENT_TABS.includes(named) ? named : game.state.secretRealms.run ? 'realms' : 'overview');
  const on = festivalNow(Date.now());
  return (
    <div>
      <PageTabs
        label="World events"
        tabs={[
          ['overview', 'Overview'],
          ['realms', 'Secret Realms'],
          ['boss', 'World Boss'],
          ['calamity', 'Heaven’s Calamity'],
          ['invasions', 'Invasions'],
          ['festivals', on ? on.def.name : 'Festivals'],
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'overview' && <EventsOverview onOpen={setTab} />}
      {tab === 'realms' && <SecretRealms />}
      {tab === 'boss' && <WorldBoss />}
      {tab === 'calamity' && <CalamityPanel habit={(h) => <BossHabit habit={h} />} />}
      {tab === 'invasions' && <Invasions />}
      {tab === 'festivals' && <FestivalsPanel />}
    </div>
  );
}

interface EventLine {
  key: string;
  text: string;
  tab: EventTab;
  action: string;
  /** What the press acts on, for a screen reader: several lines share "Enter" or "Look". */
  what: string;
  /** When it closes, if it does: the open ones are listed soonest first (the UI review, 2026-12-09). */
  ends?: number;
}

/**
 * What is going on, in the order it matters: what you are in the middle of, what is ready to claim,
 * what is open to you now, and what opens next. Each line opens its tab.
 */
function EventsOverview({ onOpen }: { onOpen: (t: EventTab) => void }) {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const under: EventLine[] = [];
  const ready: EventLine[] = [];
  const open: EventLine[] = [];
  const run = s.secretRealms.run;
  const inside = currentRealm(s);
  if (run && inside) under.push({ key: 'run', text: `Inside the ${inside.name}: floor ${run.floor} of ${inside.floors}`, tab: 'realms', action: 'Carry on', what: inside.name });
  const inv = s.invasion.active;
  if (inv && s.action?.type === 'invasion') under.push({ key: 'gate', text: `Holding the gate of ${SETTLEMENT_BY_ID[inv.townId]?.name ?? 'the town'}`, tab: 'invasions', action: 'Look', what: 'the siege' });
  const boss = currentWorldBoss(s);
  if (boss && s.worldBoss.slainAt !== null && !s.worldBoss.claimed) ready.push({ key: 'spoils', text: `The ${boss.name} has fallen: claim your share`, tab: 'boss', action: 'Claim', what: `the ${boss.name}'s spoils` });
  if (inv && s.action?.type !== 'invasion') {
    open.push({ key: 'invasion', text: `${INVASION_KINDS[inv.kind].name} at ${SETTLEMENT_BY_ID[inv.townId]?.name ?? 'a town'}, ${duration(Math.max(0, (inv.endsAt - now) / 1000))} before it falls`, tab: 'invasions', action: 'Look', what: 'the siege', ends: inv.endsAt });
  }
  const realms = visibleRealms(s, now);
  for (const def of realms) {
    if (!entryRequirements(game, def, now).every((r) => r.met)) continue;
    const sched = realmSchedule(def, now);
    open.push({ key: `realm-${def.id}`, text: `${def.icon} ${def.name} is open${def.own ? '' : `, ${duration((sched.closesAt - now) / 1000)} left`}`, tab: 'realms', action: 'Enter', what: def.name, ends: def.own ? undefined : sched.closesAt });
  }
  if (boss && s.worldBoss.slainAt === null && attemptsLeft(s, now) > 0) {
    open.push({ key: 'boss', text: `${boss.icon} The ${boss.name}: ${attemptsLeft(s, now)} of ${WORLD_BOSS_ATTEMPTS_PER_DAY} assaults left today`, tab: 'boss', action: 'Fight', what: `the ${boss.name}` });
  }
  const fest = festivalNow(now);
  if (fest) open.push({ key: 'festival', text: `${fest.def.icon} ${fest.def.name} is on`, tab: 'festivals', action: 'Look', what: fest.def.name });
  open.sort((a, b) => (a.ends ?? Infinity) - (b.ends ?? Infinity));
  // Realms that fit your realm and open later, soonest first: the next three.
  const coming = realms
    .filter((def) => !def.own && !def.festival && s.player.realm >= def.minRealm && s.player.realm <= def.maxRealm && !realmSchedule(def, now).open)
    .map((def) => ({ def, at: realmSchedule(def, now).opensAt }))
    .sort((x, y) => x.at - y.at)
    .slice(0, 3);

  const list = (title: string, lines: EventLine[]) =>
    lines.length > 0 && (
      <section className="panel col">
        <h2 className="h3">{title}</h2>
        <ul className="overview-list">
          {lines.map((l) => (
            <li key={l.key} className="spread wrap">
              <span className="text-sm">{l.text}</span>
              <button className="small" onClick={() => onOpen(l.tab)}>
                {l.action}
                <span className="sr-only">: {l.what}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <div className="col stack-3">
      {list('Under way', under)}
      {list('Ready to claim', ready)}
      {list('Open to you now', open)}
      {under.length + ready.length + open.length === 0 && <div className="panel faint text-sm">Nothing is open to you right now.</div>}
      {coming.length > 0 && (
        <section className="panel col">
          <h2 className="h3">Opening next</h2>
          <ul className="overview-list">
            {coming.map(({ def, at }) => (
              <li key={def.id} className="spread wrap">
                <span className="text-sm">
                  {def.icon} {def.name}
                </span>
                <span className="faint text-sm">in {duration((at - now) / 1000)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Invasions: the town at war, or when the next is likely. */
function Invasions() {
  const s = useGame().state;
  return (
    <>
      {s.invasion.active ? (
        <>
          <InvasionPanel />
          {/* Who attacks, your tries, that it is yours alone, and the claim rule (the Foundations audit, 8 Dec 2026). */}
          <section className="panel col mb-4" aria-label="This siege at a glance">
            <InvasionLabels />
          </section>
        </>
      ) : (
        <div className="panel col mb-4">
          <span className="muted text-sm">
            No town is besieged now. Every {INVASION_EVERY_H[0]} to {INVASION_EVERY_H[1]} hours a horde comes out of a region near a town and lays siege to
            it. Hold the gate and the town pays you; leave it, and it falls for a while.
          </span>
        </div>
      )}
      <GateWarden />
    </>
  );
}

/** A combat puppet posted at the town gates (Blackshard): it meets a siege nobody went out to. */
function GateWarden() {
  const game = useGame();
  const s = game.state;
  const who = townWarden(s);
  const puppets = answerPuppets(s).filter((id) => id !== who);
  if (!who && puppets.length === 0) return null;
  const name = (id: string) => PUPPET_BY_ITEM[id]?.name ?? ITEMS[id]?.name ?? id;
  const a = s.invasion.active;
  const leader = a ? MONSTERS[a.force[a.force.length - 1]] : null;
  const stats = who ? puppetDuelStats(game, who) : null;
  return (
    <section className="panel col stack-1" aria-label="Gate warden">
      <h2 className="h3">Gate warden</h2>
      <label className="col stack-1">
        <span className="faint text-xs">If a siege runs out and nobody went out to meet it, who stands at the gate</span>
        <select value={who ?? ''} onChange={(e) => game.setTownWarden(e.target.value === '' ? null : e.target.value)}>
          <option value="">Nobody: the town falls</option>
          {who && <option value={who}>{name(who)}</option>}
          {puppets.map((id) => (
            <option key={id} value={id}>
              {name(id)}
            </option>
          ))}
        </select>
      </label>
      {/* Who stands here, what changing it costs, and where your other combat puppets are (the Foundations audit, 8 Dec 2026). */}
      <PuppetPostNote post={{ kind: 'gate' }} />
      {who && (
        <span className="faint text-xs">
          The {name(who)} leaves your ring and fights the invaders&rsquo; leader with its own strength when the time runs out. Held this way, the town pays {Math.round(WARDEN_PURSE * 100)}% of
          its purse and no spoils.
          {leader && stats && (
            <>
              {' '}
              Against {leader.name}: <PowerTag power={powerAgainst(stats, monsterDuelStats(leader), true).theirs} mine={duelPower(stats).power} />
            </>
          )}
        </span>
      )}
    </section>
  );
}

// ── Secret realms ────────────────────────────────────────

function SecretRealms() {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  if (s.secretRealms.run) return <RunPanel />;
  return (
    <>
      <details className="mb-3">
        <summary className="muted text-sm">How secret realms work</summary>
        <div className="muted text-sm mt-2">
          Each realm admits you once per opening (the Ancient Immortal’s Cave once a day, at either of its openings). Loot in your bag is only safe at every third floor or when you leave. Die, and the realm keeps what you
          hadn’t secured. A realm&rsquo;s seal, found now and then in a dungeon&rsquo;s chest, opens it once a day whenever you choose, even after you
          have outgrown it.
        </div>
      </details>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(290px, 100%), 1fr))' }}>
        {visibleRealms(s, now).map((def) => {
          const sched = realmSchedule(def, now);
          const reqs = entryRequirements(game, def, now);
          const ok = reqs.every((r) => r.met);
          return (
            <div key={def.id} className={`card ${sched.open ? 'active' : ''}`}>
              <div className="spread">
                <strong>
                  {def.icon} {def.name}
                </strong>
                <span className={`${sched.open ? 'jade' : 'faint'} text-xs`}>
                  {def.own
                    ? 'Open all day'
                    : sched.open
                      ? `Open · closes in ${duration((sched.closesAt - now) / 1000)}`
                      : `Opens in ${duration((sched.opensAt - now) / 1000)}`}{' '}
                  <RealClock />
                  {!def.own && !sched.open && <RemindMe id={`realm:${def.id}:${sched.opensAt}`} title={`${def.name} is open`} at={sched.opensAt} />}
                </span>
              </div>
              <div className="muted text-sm">{def.description}</div>
              <div className="kv detail-2">
                <span>Cultivation cap</span>
                <span>
                  {def.minRealm === def.maxRealm ? realmTitle(def.minRealm) : `${realmTitle(def.minRealm)} – ${realmTitle(def.maxRealm)}`}
                </span>
                <span>Floors</span>
                <span>{def.floors}</span>
                <span>Guardian</span>
                <span>{realmBeast(def.guardian).name}</span>
                <span>Schedule</span>
                <span>
                  {def.festival
                    ? 'Once a day while the festival lasts'
                    : def.own
                      ? `Once a day, ${duration(def.openMinutes * 60)} inside`
                      : `${def.openMinutes} min every ${def.periodHours} h${def.oncePerDay ? ', one entry a day' : ''}`}
                </span>
                <span>Deepest floor · clears</span>
                <span>
                  {s.secretRealms.bestFloor[def.id] ?? 0} · {s.secretRealms.clears[def.id] ?? 0}
                </span>
              </div>
              <ul className="req-list">
                {reqs.map((r) => (
                  <li key={r.label} className={r.met ? 'met' : ''}>
                    {r.label}
                  </li>
                ))}
              </ul>
              <RealmPreview def={def} closesIn={sched.open && !def.own ? (sched.closesAt - now) / 1000 : null} />
              <button className="primary" disabled={!ok} onClick={() => game.enterSecretRealm(def.id)}>
                Enter the realm
              </button>
              <SealEntry def={def} now={now} />
            </div>
          );
        })}
      </div>
    </>
  );
}

/** The names of what a list can give, each once, the first few. */
function finds(list: { itemId: string }[], most = 5): string {
  const names = [...new Set(list.map((x) => ITEMS[x.itemId]?.name).filter(Boolean))] as string[];
  return names.length > most ? `${names.slice(0, most).join(', ')} and ${names.length - most} more` : names.join(', ');
}

/**
 * A look before you enter (roadmap stage 38, the review's "before entry show enemies, guardian, your
 * supplies, rewards and time"): what lives there and how strong it is against you now, what you
 * carry in, what it can give, and how long a run has.
 */
function RealmPreview({ def, closesIn }: { def: SecretRealmDef; closesIn: number | null }) {
  const game = useGame();
  const s = game.state;
  const me = playerDuelStats(game);
  const mine = duelPower(me).power;
  const max = playerStats(s, game.mods()).maxHp;
  const beasts = def.monsters.map((id) => realmBeast(id));
  // The strongest beast on the first floor, and on the deepest (they grow a little every floor).
  const strongest = beasts.reduce((a, b) => (duelPower(monsterDuelStats(b)).power > duelPower(monsterDuelStats(a)).power ? b : a), beasts[0]);
  const deepScale = 1 + MONSTER_SCALE_PER_FLOOR * (def.floors - 2);
  const guardian = realmBeast(def.guardian);
  const power = (m: typeof guardian, scale: number) => powerAgainst(me, monsterDuelStats(m, scale), true).theirs;
  return (
    <details className="realm-preview">
      <summary className="muted text-sm" style={{ cursor: 'pointer' }}>
        Before you enter
      </summary>
      <div className="kv text-sm">
        <span>Beasts</span>
        <span>{[...new Set(beasts.map((b) => b.name))].join(', ')}</span>
        {strongest && (
          <>
            <span>Strongest, first floor</span>
            <span>
              {strongest.name} <PowerTag power={power(strongest, 1)} mine={mine} />
            </span>
            <span>Strongest, floor {def.floors - 1}</span>
            <span>
              <PowerTag power={power(strongest, deepScale)} mine={mine} />
            </span>
          </>
        )}
        <span>Guardian, floor {def.floors}</span>
        <span>
          {guardian.name} <PowerTag power={power(guardian, GUARDIAN_SCALE)} mine={mine} />
        </span>
        <span>You, now</span>
        <span>
          <PowerTag power={mine} mine={mine} you /> · {fmtBar(s.player.hp)} / {fmtBar(max)} vitality
        </span>
        <span>Supplies</span>
        <span>Up to {SUPPLY_USES} of your healing pills, taken when you fall below half your vitality</span>
        {def.herbs.length > 0 && (
          <>
            <span>Herbs</span>
            <span>{finds(def.herbs)}</span>
          </>
        )}
        {def.treasures.length > 0 && (
          <>
            <span>Treasure chambers</span>
            <span>{finds(def.treasures)}</span>
          </>
        )}
        <span>The guardian's hoard</span>
        <span>{finds(def.guardianLoot)}</span>
        {def.inheritance.length > 0 && (
          <>
            <span>Inheritance stele</span>
            <span>{finds(def.inheritance)}</span>
          </>
        )}
        <span>Time</span>
        <span>
          {closesIn !== null
            ? `A run lasts while this opening does: ${duration(closesIn)} from now. When it closes, you come out with your bag.`
            : `A run lasts ${duration(def.openMinutes * 60)}. When it ends, you come out with your bag.`}
        </span>
      </div>
      <span className="faint text-xs">
        Your bag is safe on every {SAFE_POINT_EVERY}rd floor and when you leave. Fall, and the realm keeps what you had not secured.
      </span>
    </details>
  );
}

const FLOOR_INFO: Record<FloorType, { icon: string; title: string; text: string }> = {
  beast: { icon: '🐾', title: 'Beast Lair', text: 'Something prowls this chamber, guarding bones and treasure.' },
  herbs: { icon: '🌿', title: 'Herb Garden', text: 'Spirit herbs grow thick between the stones, among the thorns.' },
  treasure: { icon: '💰', title: 'Treasure Chamber', text: 'An ancient vault. The dust has not been disturbed in centuries. Nor have the traps.' },
  spring: { icon: '⛲', title: 'Spirit Spring', text: 'A pool of pure qi, untouched by the realm’s dangers.' },
  stele: { icon: '🪨', title: 'Inheritance Stele', text: 'A stele pulses with the will of whoever sealed this realm. It will test you.' },
  rival: { icon: '⚔️', title: 'A Rival Within', text: 'Another cultivator has come this far, with a heavy bag.' },
  trap: { icon: '🗡️', title: 'A Trapped Passage', text: 'Something in this passage is waiting to kill whoever walks it.' },
  fork: { icon: '🔀', title: 'A Fork', text: 'The way splits in two. Each passage leads to a floor of its own, and you cannot see down either.' },
  guardian: { icon: '👑', title: 'The Guardian', text: 'The realm’s final guardian rises before its treasure.' },
};

function ItemList({ items, stones }: { items: Record<string, number>; stones: number }) {
  const entries = Object.entries(items);
  if (!entries.length && !stones) return <span className="faint">Empty</span>;
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      {stones > 0 && <span className="item-qty gold">💠 {fmt(stones)}</span>}
      {entries.map(([id, qty]) => (
        <span key={id} className="item-qty" title={ITEMS[id].description}>
          {ITEMS[id].icon} {qty}× {ITEMS[id].name}
        </span>
      ))}
    </div>
  );
}

function RunPanel() {
  const game = useGame();
  const s = game.state;
  const run = s.secretRealms.run!;
  const def = currentRealm(s)!;
  const ev = run.event;
  const info = ev.type === 'trap' && ev.trap ? TRAPS[ev.trap] : FLOOR_INFO[ev.type];
  const maxHp = playerStats(s, game.mods()).maxHp;
  const hpKey = Math.round(run.hp);
  // Fight odds run simulations, only recompute when the floor situation changes.
  const seenKey = ev.seen?.join() ?? '';
  const clarityKey = Math.floor(s.soul.clarity);
  const choices = useMemo(() => floorChoices(game), [game, run.floor, ev.type, ev.resolved, hpKey, seenKey, clarityKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="two-col">
      <div className="col stack-4">
        <section className="panel col" style={{ borderColor: 'var(--violet)' }}>
          <div className="spread wrap">
            <h2 className="h3">
              {def.icon} {def.name}
            </h2>
            <span className="faint text-xs">Closes in {duration((run.closesAt - Date.now()) / 1000)} <RealClock /></span>
          </div>
          <Bar kind="violet" value={run.floor} max={def.floors} label={`Floor ${run.floor} / ${def.floors}`} />
          <Bar kind="hp" tall value={run.hp} max={maxHp} label={`${fmtBar(run.hp)} / ${fmtBar(maxHp)}`} />
          <div className="faint text-xs">
            Supplies: {run.supplies} / {SUPPLY_USES} uses of {s.autoHeal.itemId ? ITEMS[s.autoHeal.itemId].name : 'your auto-heal item (none set)'}
          </div>
          {/* Last safe exit, time left, what leaving gives up (the Foundations audit, 8 Dec 2026). */}
          <RealmExitNote />
        </section>

        <section className="panel col">
          <div className="spread">
            <h2 className="h3">
              {info.icon} {ev.type === 'rival' && ev.rivalId ? `${RIVAL_BY_ID[ev.rivalId].name} Within` : info.title}
            </h2>
            {run.floor % 3 === 0 && <span className="tag jade">Safe point</span>}
          </div>
          <div className="muted">
            {ev.monsterId ? `${info.text} It is ${an(realmBeast(ev.monsterId).name)}.` : info.text}
          </div>
          {ev.result && <div className={ev.success === false ? 'warning-text' : 'jade'}>{ev.result}</div>}
          <div className="col" style={{ gap: 6 }}>
            {choices.map((c, i) => {
              const label = (
                <>
                  {c.label}
                  {c.guaranteed ? <span>, Guaranteed</span> : c.odds !== null && <span className={c.odds >= 0.5 ? '' : 'danger-text'}>, {chancePct(c.odds)}</span>}
                  {c.detail && <span className="faint text-xs"> · {c.detail}</span>}
                </>
              );
              // Stepping out cannot be undone this opening (roadmap stage 59): what is left behind, said first.
              return c.id === 'leave' ? (
                <ReadyButton key={c.id} lines={() => beforeLeavingRealm(game, Date.now())} go="Leave anyway" onGo={() => game.chooseFloor(c.id)} style={{ textAlign: 'left' }}>
                  {label}
                </ReadyButton>
              ) : (
                <button key={c.id} className={i === 0 ? 'primary' : ''} onClick={() => game.chooseFloor(c.id)} style={{ textAlign: 'left' }}>
                  {label}
                </button>
              );
            })}
          </div>
          {!ev.resolved && fightOddsNote(ev.type) && <div className="faint text-xs">{fightOddsNote(ev.type)}</div>}
        </section>
      </div>

      <div className="col stack-4">
        <section className="panel col">
          <h2 className="h3">Bag (unsecured)</h2>
          <ItemList items={run.bag} stones={run.bagStones} />
          <div className="faint text-xs">Lost if you are struck down before a safe point or leaving.</div>
        </section>
        <section className="panel col">
          <h2 className="h3">Secured</h2>
          <ItemList items={run.secured} stones={run.securedStones} />
        </section>
      </div>
    </div>
  );
}

// ── World boss ───────────────────────────────────────────

function WorldBoss() {
  const game = useGame();
  const s = game.state;
  const wb = s.worldBoss;
  const def = currentWorldBoss(s);
  const now = Date.now();
  const last = game.lastWorldBossAssault;

  if (s.player.realm < 1 || !def) {
    return <section className="panel muted">World bosses only reveal themselves to cultivators of Qi Refining or higher.</section>;
  }
  const share = playerShare(wb);
  const tier = rewardTier(share);
  const left = attemptsLeft(s, now);
  const maxHp = playerStats(s, game.mods()).maxHp;
  const slain = wb.slainAt !== null;
  // The tier above the one reached, lowest first: what the next assaults are working toward.
  const nextTier = WORLD_BOSS_TIERS.findLast((t) => share < t.share) ?? null;

  return (
    <div className="two-col">
      <section className="panel col" style={{ borderColor: slain ? 'var(--gold)' : 'var(--crimson)' }}>
        <div className="spread">
          <h2 className="h3">
            {def.icon} {def.name}
          </h2>
          <span className="tag">{realmTitle(def.realm)}</span>
        </div>
        <div className="muted">{def.description}</div>
        <Bar kind="hp" tall value={wb.hp} max={wb.maxHp} label={slain ? 'Slain' : `${fmt(wb.hp)} / ${fmt(wb.maxHp)}`} />
        {/* Who is fought, your assaults, everyone's progress and the claim rule (the Foundations audit, 8 Dec 2026). */}
        <WorldBossLabels />
        <div className="faint text-xs detail-2">
          Other cultivators wear it down by {WORLD_DAMAGE_PCT_PER_HOUR}% of its vitality every hour. Each assault lasts up to {WORLD_BOSS_ASSAULT_SEC} seconds, or
          until it smashes you aside.
        </div>
        {def.habit && <BossHabit habit={def.habit} />}
        {!slain && (
          <div className="spread text-sm">
            <span className="faint">Its power against you</span>
            <PowerTag power={powerAgainst(playerDuelStats(game), monsterDuelStats(def), true).theirs} mine={duelPower(playerDuelStats(game)).power} />
          </div>
        )}

        {!slain ? (
          <>
            <button className="primary" disabled={left <= 0 || s.player.hp < maxHp * 0.5} onClick={() => game.assaultWorldBoss()}>
              Assault ({left} / {WORLD_BOSS_ATTEMPTS_PER_DAY} left today)
            </button>
            {s.player.hp < maxHp * 0.5 && <span className="warning-text text-sm">Recover to half vitality first.</span>}
            {last && (
              <div className={`${last.died ? 'warning-text' : 'muted'} text-sm`}>
                Last assault: {fmtInt(last.damage)} damage in {last.seconds.toFixed(0)}s{last.died ? ' before it smashed you aside' : ''}.
              </div>
            )}
          </>
        ) : !wb.claimed ? (
          <button className="primary" onClick={() => game.claimWorldBoss()}>
            Claim your share {tier ? `(${tier.name})` : '(none)'}
          </button>
        ) : (
          <span className="faint">
            Claimed. A new world boss appears in {duration(Math.max(0, (wb.slainAt! + WORLD_BOSS_RESPAWN_HOURS * 3_600_000 - now) / 1000))} <RealClock />.{' '}
            <RemindMe id={`boss:${wb.slainAt}`} title="A new world boss has appeared" at={wb.slainAt! + WORLD_BOSS_RESPAWN_HOURS * 3_600_000} />
          </span>
        )}
      </section>

      <section className="panel col">
        <h2 className="h3">Your Contribution</h2>
        <div className="kv detail-3">
          <span>Damage dealt</span>
          <span>{fmt(wb.playerDamage)}</span>
          <span>Share of its vitality</span>
          <span className={tier ? 'gold' : ''}>{pctDown(share, 2)}</span>
          <span>Reward tier</span>
          <span className={tier ? 'gold' : 'faint'}>{tier ? tier.name : 'None yet'}</span>
          <span>World bosses claimed</span>
          <span>{wb.kills}</span>
        </div>
        {/* How far to the next tier, in damage and in assaults like your last (roadmap stage 38). */}
        {!slain && nextTier && (
          <span className="text-sm">
            {fmt(Math.max(0, nextTier.share * wb.maxHp - wb.playerDamage))} more damage for {nextTier.name}
            {last && last.damage > 0 && `, about ${Math.ceil(Math.max(0, nextTier.share * wb.maxHp - wb.playerDamage) / last.damage)} assaults like your last`}.
          </span>
        )}
        {WORLD_BOSS_TIERS.map((t) => (
          <div key={t.id} className={`col text-sm${share >= t.share ? '' : ' muted'}`} style={{ gap: 2 }}>
            <span className="spread">
              <span>
                {t.name}, {pct(t.share)} of its vitality
              </span>
              <span className="faint">💠 {fmt(def.stones * t.stoneMult)}</span>
            </span>
            {t.id !== 'bronze' && (
              <span className="faint text-xs">
                {t.id === 'gold' ? 'The silver draw, and one more from: ' : 'One draw from: '}
                {spoilNames(t.id === 'gold' ? def.gold : def.silver)}
              </span>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}

/**
 * A world boss's habit, as it plays out in a quick assault (systems/quickFight.ts): the full fight's
 * answers (a stun, an art, a pill on auto-heal) have no place in a minute's assault, so its own are said.
 */
const ASSAULT_HABIT: Record<NonNullable<WorldBossDef['habit']>, { what: string; answer: string }> = {
  venomTide: {
    what: `Every ${TIDE_EVERY_SEC} seconds its venom rises in you, up to ${TIDE_MAX_STACKS} times, each draining ${TIDE_DRAIN_PCT}% of your vitality a second.`,
    answer: 'A deep well of vitality, and a fast first minute: the tide only grows.',
  },
  stoneShell: {
    what: `For the last ${SHELL_SEC} of every ${SHELL_EVERY_SEC} seconds it hardens: physical blows do ${Math.round(SHELL_TAKES.physical * 100)}% of their damage, qi blows ${Math.round(SHELL_TAKES.qi * 100)}%, soul blows ${Math.round(SHELL_TAKES.soul * 100)}%.`,
    answer: 'Qi or soul blows, which it stops less.',
  },
  lastStand: {
    what: `Below ${Math.round(LAST_STAND_BELOW * 100)}% of its vitality it strikes ${LAST_STAND_SPEED} times as fast.`,
    answer: 'A sturdy guard and vitality to spare for its last third.',
  },
};

function BossHabit({ habit }: { habit: NonNullable<WorldBossDef['habit']> }) {
  const h = ASSAULT_HABIT[habit];
  return (
    <div className="col text-sm" style={{ gap: 2 }}>
      <span>
        <span className="warning-text">Habit: {HABITS[habit].name}.</span> {h.what}
      </span>
      <span className="faint">What answers it: {h.answer}</span>
    </div>
  );
}

/** A world boss's spoil table in words: each item once, with how many a draw gives. */
function spoilNames(table: { itemId: string; min: number; max: number }[]): string {
  const seen = new Map<string, { min: number; max: number }>();
  for (const x of table) if (!seen.has(x.itemId)) seen.set(x.itemId, x);
  return [...seen].map(([id, x]) => `${ITEMS[id]?.name ?? id}${x.max > 1 ? ` (${x.min === x.max ? x.min : `${x.min}–${x.max}`})` : ''}`).join(', ');
}

/** A realm opened with its seal (systems/secretRealm.ts): shown only once you hold the seal. */
function SealEntry({ def, now }: { def: SecretRealmDef; now: number }) {
  const game = useGame();
  if (def.festival || def.own || itemCount(game.state, sealItemId(def.id)) <= 0) return null;
  const blocked = sealBlocker(game, def, now);
  return (
    <div className="col" style={{ gap: 2 }}>
      <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.enterWithSeal(def.id)}>
        🔏 Open it with its seal
      </button>
      <span className="faint text-xs">{blocked ?? 'Once a day, whenever you choose.'}</span>
    </div>
  );
}
