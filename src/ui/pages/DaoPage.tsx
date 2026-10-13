import { useState } from 'react';
import { GameIcon } from '../art/GameIcon';
import { daoArt } from '../art/gameArt';
import {
  ALL_DAO_ORDER,
  DAO_BARRIER_LEVELS,
  DAO_LEVEL_NAMES,
  DAO_ORDER,
  DAOS,
  GREAT_DAO_ORDER,
  GREAT_DAO_REALM,
  MASTERY_STEP_PCT,
  masteryBonusPct,
  MAX_DAO_LEVEL,
  ownDaoRequirement,
  type DaoId,
} from '../../data/daos';
import { MANUALS } from '../../data/manuals';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import {
  contemplationRate,
  contemplateBlocker,
  daoBreakthroughPreview,
  daoCatalysts,
  daoForElement,
  daoPower,
  daoRealmBlocker,
  highestDaoLevel,
  isDaoAtBottleneck,
  masteredDaos,
  timeToBottleneck,
} from '../../engine/systems/dao';
import { Bar, PageHeader } from '../components';
import { describeModifier, duration, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { UniqueDaoSection } from './UniqueDao';

export function DaoPage() {
  const game = useGame();
  const s = game.state;
  const next = REALMS.find((r) => r.index > s.player.realm && r.daoRequirement);
  const highest = highestDaoLevel(s);
  // The next realm that asks for your own Dao, and how far along it.
  const ownNeed = REALMS[s.player.realm + 1] ? ownDaoRequirement(s.player.realm + 1) : 0;
  const u = s.uniqueDao;

  return (
    <div>
      <PageHeader icon={<PageGlyph name="dao" size={32} />} title="Dao Comprehension" subtitle="Comprehend the laws of heaven and earth. Every level is a wall, some give way, others must be broken." />

      <section className="panel col mb-4">
        <div className="spread wrap">
          <span>
            Contemplation: <span className="jade">{contemplationRate(game).toFixed(2)} insight/s</span>
            <span className="faint"> (scales with realm and luck)</span>
          </span>
          {next && (
            <span className={highest >= next.daoRequirement! ? 'jade' : 'warning-text'}>
              {realmTitle(next.index)} requires a Dao at level {next.daoRequirement} (highest: {highest})
            </span>
          )}
        </div>
        {ownNeed > 0 && (
          <div className={u.id && u.level >= ownNeed ? 'jade text-sm' : 'warning-text text-sm'}>
            {realmTitle(s.player.realm + 1)} also asks for your own Dao at level {ownNeed}
            {u.id ? ` (yours is at ${u.level}).` : '. Take one below, from two Daos at Unity.'}
          </div>
        )}
        <label className="row wrap text-sm">
          <span className="muted">When the Dao you contemplate fills or clouds:</span>
          <select aria-label="What to do when a Dao fills" value={s.daoNext ?? ''} onChange={(e) => game.setDaoNext((e.target.value || null) as DaoId | null)}>
            <option value="">Return to meditation</option>
            {ALL_DAO_ORDER.filter((id) => !DAOS[id].great || s.player.realm >= GREAT_DAO_REALM).map((id) => (
              <option key={id} value={id}>
                Contemplate the {DAOS[id].name}
              </option>
            ))}
          </select>
        </label>
        <div className="faint text-sm">
          When the insight bar fills, the Dao reaches a bottleneck and gains no more insight until you break through. Levels {DAO_BARRIER_LEVELS.join(', ')} are
          Dao Barriers that need a push: Dao Enlightenment Tea, Ancient Stele Rubbings or Dao Seeds. An epiphany guarantees the next breakthrough.
        </div>
      </section>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))' }}>
        {DAO_ORDER.map((id) => (
          <DaoCard key={id} id={id} />
        ))}
      </div>

      <UniqueDaoSection />
      <GreatDaos />
      <MasteryPanel />
    </div>
  );
}

function DaoCard({ id }: { id: DaoId }) {
  const game = useGame();
  const s = game.state;
  const dao = DAOS[id];
  const d = s.daos[id];
  const [catalysts, setCatalysts] = useState<string[]>([]);
  const maxed = d.level >= MAX_DAO_LEVEL;
  const bottleneck = isDaoAtBottleneck(s, id);
  const power = daoPower(s, id);
  const realmBlock = daoRealmBlocker(s, id);
  const active = s.action?.type === 'contemplate' && s.action.daoId === id;
  const available = daoCatalysts(s, id);
  const chosen = catalysts.filter((c) => available.includes(c));
  const preview = daoBreakthroughPreview(game, id, chosen);
  const fed = daoForElement(MANUALS[s.player.manual]?.element);
  const eta = active ? timeToBottleneck(game, id) : null;
  const closed = contemplateBlocker(s, id);

  return (
    <div className={`card ${active ? 'active' : ''}`}>
      <div className="spread">
        <strong>
          <GameIcon src={daoArt(dao.id)} fallback={dao.icon} size={22} /> {dao.name}
        </strong>
        <span className="tag">
          {d.level} / {MAX_DAO_LEVEL}
        </span>
      </div>
      <div className="row wrap" style={{ gap: 6 }}>
        <span className={`${d.level > 0 ? 'gold' : 'faint'} text-sm`}>{DAO_LEVEL_NAMES[d.level]}</span>
        {d.epiphany && <span className="tag gold">✨ Epiphany</span>}
        {bottleneck && <span className="tag violet">Bottleneck</span>}
        {realmBlock && <span className="tag warning-text">Realm-locked</span>}
        {d.confusionSec > 0 && <span className="tag danger-text">Confused, {duration(d.confusionSec)}</span>}
        {fed === id && (
          <span className="tag jade" title="Every lap you meditate feeds the Dao of your manual's element">
            Fed as you meditate
          </span>
        )}
      </div>
      <Bar
        kind="violet"
        value={maxed ? 1 : d.percent}
        max={maxed ? 1 : 100}
        label={maxed ? 'Complete' : `${d.percent.toFixed(1)}% comprehended`}
        ariaLabel={`${dao.name} comprehension`}
      />
      {eta !== null && eta > 1 && <div className="jade text-sm">Bottleneck in about {duration(eta)}, contemplating.</div>}
      <div className="muted text-sm">{dao.description}</div>
      {realmBlock && <div className="warning-text text-sm">{realmBlock}</div>}
      <div className="text-sm detail-2">
        <span className="faint">Per level: </span>
        {dao.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}
        {power > 0 && (
          <span className="jade">
            {' '}
            (now {dao.perLevel.map((m) => describeModifier(m.key, Math.round(m.value * power * 100) / 100)).join(', ')})
          </span>
        )}
        <div className="faint text-xs">
          Every 10% comprehended pays a tenth of a level straight away, so the climb is never a flat wait.
        </div>
      </div>
      <div className="faint text-xs detail-2">Passive insight: {dao.passiveSource}</div>

      {bottleneck && (
        <div className="col" style={{ gap: 6, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
          <div className="spread">
            <strong className="violet text-sm">
              Break into level {preview.targetLevel}
              {preview.barrier && '. Dao Barrier'}
            </strong>
            <span className="gold">{pct(preview.chance)}</span>
          </div>
          {!preview.guaranteed && (
            <div className="kv detail-3">
              {preview.parts.map((p) => (
                <span key={p.label} style={{ display: 'contents' }}>
                  <span className="text-xs">{p.label}</span>
                  <span className={`${p.value < 0 ? 'danger-text' : ''} text-xs`}>
                    {p.value >= 0 ? '+' : ''}
                    {pct(p.value, 1)}
                  </span>
                </span>
              ))}
            </div>
          )}
          {available.length > 0 ? (
            available.map((c) => (
              <label key={c} className="row text-sm" style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={chosen.includes(c)} onChange={() => setCatalysts(chosen.includes(c) ? chosen.filter((x) => x !== c) : [...chosen, c])} />
                {ITEMS[c].icon} {ITEMS[c].name} (+{pct(ITEMS[c].daoCatalyst!.bonus)}) <span className="faint">×{s.bank[c]}</span>
              </label>
            ))
          ) : (
            <div className="faint text-xs detail-2">No catalysts in your storage ring.</div>
          )}
          {preview.reason && <div className="warning-text text-sm">{preview.reason}</div>}
          <button
            className="primary"
            disabled={!preview.ready}
            onClick={() => {
              game.attemptDaoBreakthrough(id, chosen);
              setCatalysts([]);
            }}
          >
            {preview.guaranteed ? 'Break through (assured)' : 'Attempt comprehension'}
          </button>
          <div className="faint text-xs detail-2">Failure loses a quarter of this level’s insight and brings 10 minutes of Dao Confusion.</div>
        </div>
      )}

      <button className={active ? 'danger' : ''} disabled={!active && !!closed} onClick={() => (active ? game.stopAction() : game.contemplate(id))}>
        {active ? 'Stop contemplating' : bottleneck ? 'At bottleneck' : 'Contemplate'}
      </button>
    </div>
  );
}

/**
 * The Great Daos of the immortal realms (the owner's design: "the three thousand Daos"): from Earth
 * Immortal, more Daos to comprehend, by contemplation alone and three times as slowly. Before then,
 * what waits, named.
 */
function GreatDaos() {
  const s = useGame().state;
  const open = s.player.realm >= GREAT_DAO_REALM;
  return (
    <section className="col stack-3" style={{ marginTop: 24 }}>
      <div className="section-title">The Great Daos</div>
      {open ? (
        <>
          <div className="faint text-sm">
            Beyond the eight, the Daos an immortal can see. Each grows by contemplation alone, and slowly: its first level takes about half a day,
            each after it half as long again, and its levels open one realm at a time.
          </div>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))' }}>
            {GREAT_DAO_ORDER.map((id) => (
              <DaoCard key={id} id={id} />
            ))}
          </div>
        </>
      ) : (
        <div className="panel col">
          <span className="muted text-sm">
            At {realmTitle(GREAT_DAO_REALM)} the eight are seen for what they are: a few of the three thousand. {GREAT_DAO_ORDER.length} Great Daos open to
            you there: {GREAT_DAO_ORDER.map((id) => DAOS[id].name.replace('Dao of ', '')).join(', ')}.
          </span>
        </div>
      )}
    </section>
  );
}

/** Dao Mastery: in the immortal realms, every Dao taken to Unity makes you stronger, each more than the last. */
function MasteryPanel() {
  const s = useGame().state;
  const n = masteredDaos(s);
  const now = masteryBonusPct(n);
  const next = masteryBonusPct(n + 1) - now;
  const open = s.player.realm >= GREAT_DAO_REALM;
  return (
    <section className="panel col" style={{ marginTop: 16 }}>
      <div className="spread wrap">
        <h3>Dao Mastery</h3>
        <span className={n ? 'gold' : 'faint'}>
          {n} {n === 1 ? 'Dao' : 'Daos'} at Unity
        </span>
      </div>
      <div className="muted text-sm">
        {open
          ? n
            ? `+${now}% attack, vitality and cultivation. The next Dao you master adds ${next}% more.`
            : `Every Dao you take to Unity, your own among them, adds to attack, vitality and cultivation: the first ${MASTERY_STEP_PCT}%, each after it more than the last.`
          : `From ${realmTitle(GREAT_DAO_REALM)}, every Dao at Unity, your own among them, adds to attack, vitality and cultivation, each more than the last.${n ? ` You have ${n} already: +${now}% when you arrive.` : ''}`}
      </div>
    </section>
  );
}
