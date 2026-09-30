import { useState } from 'react';
import { GameIcon } from '../art/GameIcon';
import { daoArt } from '../art/gameArt';
import { DAO_BARRIER_LEVELS, DAO_LEVEL_NAMES, DAO_ORDER, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import {
  contemplationRate,
  daoBreakthroughPreview,
  daoCatalysts,
  daoPower,
  daoRealmBlocker,
  highestDaoLevel,
  isDaoAtBottleneck,
} from '../../engine/systems/dao';
import { Bar, PageHeader } from '../components';
import { describeModifier, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { UniqueDaoSection } from './UniqueDao';

export function DaoPage() {
  const game = useGame();
  const s = game.state;
  const next = REALMS.find((r) => r.index > s.player.realm && r.daoRequirement);
  const highest = highestDaoLevel(s);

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
        {d.confusionSec > 0 && <span className="tag danger-text">Confused {Math.ceil(d.confusionSec)}s</span>}
      </div>
      <Bar
        kind="violet"
        value={maxed ? 1 : d.percent}
        max={maxed ? 1 : 100}
        label={maxed ? 'Complete' : `${d.percent.toFixed(1)}% comprehended`}
        ariaLabel={`${dao.name} comprehension`}
      />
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

      <button className={active ? 'danger' : ''} disabled={maxed || bottleneck || d.confusionSec > 0} onClick={() => (active ? game.stopAction() : game.contemplate(id))}>
        {active ? 'Stop contemplating' : bottleneck ? 'At bottleneck' : 'Contemplate'}
      </button>
    </div>
  );
}
