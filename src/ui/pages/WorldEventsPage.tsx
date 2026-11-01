import { useMemo, useState } from 'react';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { RIVAL_BY_ID } from '../../data/rivals';
import { realmBeast, sealItemId, SUPPLY_USES, type FloorType, type SecretRealmDef } from '../../data/secretRealms';
import { WORLD_BOSS_ATTEMPTS_PER_DAY, WORLD_BOSS_RESPAWN_HOURS, WORLD_BOSS_TIERS } from '../../data/worldBosses';
import { playerStats } from '../../engine/stats';
import { currentRealm, entryRequirements, floorChoices, realmSchedule, sealBlocker, visibleRealms } from '../../engine/systems/secretRealm';
import { itemCount } from '../../engine/systems/inventory';
import { festivalNow } from '../../engine/systems/festivals';
import { FestivalsPanel } from '../FestivalsPanel';
import { attemptsLeft, currentWorldBoss, playerShare, rewardTier } from '../../engine/systems/worldBoss';
import { Bar, RealClock } from '../components';
import { duration, fmt, fmtInt, pct, fmtBar } from '../format';
import { useGame } from '../useGame';

export function WorldEventsPanel() {
  const [tab, setTab] = useState<'realms' | 'boss' | 'festivals'>(() => (festivalNow(Date.now()) ? 'festivals' : 'realms'));
  const on = festivalNow(Date.now());
  return (
    <div>
      <div className="tabs">
        <button className={tab === 'festivals' ? 'active' : ''} onClick={() => setTab('festivals')}>
          {on ? `${on.def.icon} ${on.def.name}` : '🏮 Festivals'}
        </button>
        <button className={tab === 'realms' ? 'active' : ''} onClick={() => setTab('realms')}>
          🌀 Secret Realms
        </button>
        <button className={tab === 'boss' ? 'active' : ''} onClick={() => setTab('boss')}>
          🐉 World Boss
        </button>
      </div>
      {tab === 'realms' ? <SecretRealms /> : tab === 'boss' ? <WorldBoss /> : <FestivalsPanel />}
    </div>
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
      <div className="muted text-sm" style={{ marginBottom: 12 }}>
        Each realm admits you once per opening. Loot in your bag is only safe at every third floor or when you leave. Die, and the realm keeps what you
        hadn’t secured. A realm&rsquo;s seal, found now and then in a dungeon&rsquo;s chest, opens it once a day whenever you choose, even after you
        have outgrown it.
      </div>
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
                </span>
              </div>
              <div className="muted text-sm">{def.description}</div>
              <div className="kv detail-2">
                <span>Cultivation cap</span>
                <span>
                  {realmTitle(def.minRealm)} – {realmTitle(def.maxRealm)}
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
                      : `${def.openMinutes} min every ${def.periodHours} h`}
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

const FLOOR_INFO: Record<FloorType, { icon: string; title: string; text: string }> = {
  beast: { icon: '🐾', title: 'Beast Lair', text: 'Something prowls this chamber, guarding bones and treasure.' },
  herbs: { icon: '🌿', title: 'Herb Garden', text: 'Spirit herbs grow thick between the stones, among the thorns.' },
  treasure: { icon: '💰', title: 'Treasure Chamber', text: 'An ancient vault. The dust has not been disturbed in centuries. Nor have the traps.' },
  spring: { icon: '⛲', title: 'Spirit Spring', text: 'A pool of pure qi, untouched by the realm’s dangers.' },
  stele: { icon: '🪨', title: 'Inheritance Stele', text: 'A stele pulses with the will of whoever sealed this realm. It will test you.' },
  rival: { icon: '⚔️', title: 'A Rival Within', text: 'Another cultivator has come this far, with a heavy bag.' },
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
  const info = FLOOR_INFO[ev.type];
  const maxHp = playerStats(s, game.mods()).maxHp;
  const hpKey = Math.round(run.hp);
  // Fight odds run simulations, only recompute when the floor situation changes.
  const choices = useMemo(() => floorChoices(game), [game, run.floor, ev.type, ev.resolved, hpKey]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="two-col">
      <div className="col stack-4">
        <section className="panel col" style={{ borderColor: 'var(--violet)' }}>
          <div className="spread wrap">
            <h3>
              {def.icon} {def.name}
            </h3>
            <span className="faint text-xs">Closes in {duration((run.closesAt - Date.now()) / 1000)} <RealClock /></span>
          </div>
          <Bar kind="violet" value={run.floor} max={def.floors} label={`Floor ${run.floor} / ${def.floors}`} />
          <Bar kind="hp" tall value={run.hp} max={maxHp} label={`${fmtBar(run.hp)} / ${fmtBar(maxHp)}`} />
          <div className="faint text-xs">
            Supplies: {run.supplies} / {SUPPLY_USES} uses of {s.autoHeal.itemId ? ITEMS[s.autoHeal.itemId].name : 'your auto-heal item (none set)'}
          </div>
        </section>

        <section className="panel col">
          <div className="spread">
            <h3>
              {info.icon} {ev.type === 'rival' && ev.rivalId ? `${RIVAL_BY_ID[ev.rivalId].name} Within` : info.title}
            </h3>
            {run.floor % 3 === 0 && <span className="tag jade">Safe point</span>}
          </div>
          <div className="muted">
            {ev.monsterId ? `${info.text} It is a ${realmBeast(ev.monsterId).name}.` : info.text}
          </div>
          {ev.result && <div className={ev.success === false ? 'warning-text' : 'jade'}>{ev.result}</div>}
          <div className="col" style={{ gap: 6 }}>
            {choices.map((c) => (
              <button key={c.id} className={c.id === 'leave' ? '' : 'primary'} onClick={() => game.chooseFloor(c.id)} style={{ textAlign: 'left' }}>
                {c.label}
                {c.odds !== null && <span className={c.odds >= 0.5 ? '' : 'danger-text'}>, {pct(c.odds)}</span>}
                {c.detail && <span className="faint text-xs"> · {c.detail}</span>}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="col stack-4">
        <section className="panel col">
          <h3>Bag (unsecured)</h3>
          <ItemList items={run.bag} stones={run.bagStones} />
          <div className="faint text-xs">Lost if you are struck down before a safe point or leaving.</div>
        </section>
        <section className="panel col">
          <h3 className="jade">Secured</h3>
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

  return (
    <div className="two-col">
      <section className="panel col" style={{ borderColor: slain ? 'var(--gold)' : 'var(--crimson)' }}>
        <div className="spread">
          <h3>
            {def.icon} {def.name}
          </h3>
          <span className="tag">{realmTitle(def.realm)}</span>
        </div>
        <div className="muted">{def.description}</div>
        <Bar kind="hp" tall value={wb.hp} max={wb.maxHp} label={slain ? 'Slain' : `${fmt(wb.hp)} / ${fmt(wb.maxHp)}`} />
        <div className="faint text-xs">Cultivators across the world wear it down by 3% of its vitality every hour.</div>

        {!slain ? (
          <>
            <button className="primary" disabled={left <= 0 || s.player.hp < maxHp * 0.5} onClick={() => game.assaultWorldBoss()}>
              Assault ({left} / {WORLD_BOSS_ATTEMPTS_PER_DAY} left today)
            </button>
            {s.player.hp < maxHp * 0.5 && <span className="warning-text text-sm">Recover to half vitality first.</span>}
            {last && (
              <div className={`${last.died ? 'warning-text' : 'jade'} text-sm`}>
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
            Claimed. A new world boss appears in {duration(Math.max(0, (wb.slainAt! + WORLD_BOSS_RESPAWN_HOURS * 3_600_000 - now) / 1000))} <RealClock />.
          </span>
        )}
      </section>

      <section className="panel col">
        <h3>Your Contribution</h3>
        <div className="kv detail-3">
          <span>Damage dealt</span>
          <span>{fmt(wb.playerDamage)}</span>
          <span>Share of its vitality</span>
          <span className={tier ? 'gold' : ''}>{pct(share, 1)}</span>
          <span>Reward tier</span>
          <span className={tier ? 'gold' : 'faint'}>{tier ? tier.name : 'None yet'}</span>
          <span>World bosses claimed</span>
          <span>{wb.kills}</span>
        </div>
        {WORLD_BOSS_TIERS.map((t) => (
          <div key={t.id} className={`spread text-sm${share >= t.share ? '' : ' muted'}`}>
            <span>
              {t.name}, {pct(t.share)} share
            </span>
            <span className="faint">
              💠 {fmt(def.stones * t.stoneMult)}
              {t.id === 'gold' ? ' + gold & silver treasures' : t.id === 'silver' ? ' + silver treasure' : ''}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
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
