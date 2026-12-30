import { useState } from 'react';
import { CREATED_ART_COST, CREATED_ART_MAX, CREATED_ART_REALM, DAO_FACETS, DRAWBACKS, EXTRAS, SYNERGIES, type Drawback, type Extra } from '../../data/createdArts';
import { ALL_DAO_ORDER, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import { createdArts, previewArt } from '../../engine/systems/createdArts';
import { TECHNIQUES } from '../../data/combat';
import { describeModifier, fmt } from '../format';
import { useGame } from '../useGame';

// Arts of your own, made from two mastered Daos at Dao Ancestor (players, 2026-11-21).

export function CreatedArtsSection() {
  const game = useGame();
  const s = game.state;
  const mastered = ALL_DAO_ORDER.filter((d) => (s.daos[d]?.level ?? 0) >= MAX_DAO_LEVEL);
  const [a, setA] = useState<DaoId | ''>('');
  const [b, setB] = useState<DaoId | ''>('');
  const [said, setSaid] = useState<string | null>(null);
  const [drawback, setDrawback] = useState<Drawback | ''>('');
  const [extra, setExtra] = useState<Extra>('harder');
  const trade = drawback ? { drawback, extra } : null;
  if (s.player.realm < CREATED_ART_REALM - 2) return null;
  const first = (mastered.includes(a as DaoId) ? a : mastered[0]) as DaoId | undefined;
  const second = (mastered.includes(b as DaoId) && b !== first ? b : mastered.find((d) => d !== first)) as DaoId | undefined;
  const p = first && second ? previewArt(s, first, second, trade) : null;
  const made = createdArts(s);
  const label = (d: DaoId) => `${DAOS[d].name}${DAO_FACETS[d]?.delivery ? ' · lands' : ''}${DAO_FACETS[d]?.rider ? ' · rides' : ''}`;
  return (
    <section className="panel col stack-2" aria-labelledby="created-arts-h">
      <h2 className="h3" id="created-arts-h">Arts of your own</h2>
      <span className="faint text-xs">
        At {realmTitle(CREATED_ART_REALM)}, two Daos at their highest level make an art for your martial path: the first decides how it lands,
        the second what it does besides, and some pairs work on each other ({SYNERGIES.map((x) => x.name).join(', ')}). Its strength is set by
        your path&rsquo;s best art of that realm. {made.length} of {CREATED_ART_MAX} made this life; each takes {CREATED_ART_COST.qty}×{' '}
        {ITEMS[CREATED_ART_COST.itemId]?.name}.
      </span>
      {made.length > 0 && (
        <span className="text-sm">
          Made: {made.map((id) => TECHNIQUES[id]?.name ?? id).join(', ')}. Put them on your belt of arts on the Techniques page.
        </span>
      )}
      {mastered.length < 2 ? (
        <span className="muted text-sm">You have {mastered.length} of the two Daos you need at their highest level.</span>
      ) : (
        <>
          <div className="row wrap" style={{ gap: 6 }}>
            <select aria-label="First Dao: how it lands" value={first} onChange={(e) => setA(e.target.value as DaoId)}>
              {mastered.map((d) => (
                <option key={d} value={d}>
                  {label(d)}
                </option>
              ))}
            </select>
            <span className="muted">with</span>
            <select aria-label="Second Dao: what it does besides" value={second} onChange={(e) => setB(e.target.value as DaoId)}>
              {mastered.filter((d) => d !== first).map((d) => (
                <option key={d} value={d}>
                  {label(d)}
                </option>
              ))}
            </select>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            <select aria-label="A drawback, if you take one" value={drawback} onChange={(e) => setDrawback(e.target.value as Drawback | '')}>
              <option value="">No drawback</option>
              {(Object.keys(DRAWBACKS) as Drawback[]).map((k) => (
                <option key={k} value={k}>
                  {DRAWBACKS[k].name}: {DRAWBACKS[k].says}
                </option>
              ))}
            </select>
            {drawback && (
              <>
                <span className="muted">for</span>
                <select aria-label="What the drawback buys" value={extra} onChange={(e) => setExtra(e.target.value as Extra)}>
                  {(Object.keys(EXTRAS) as Extra[]).map((k) => (
                    <option key={k} value={k}>
                      {EXTRAS[k].name}: {EXTRAS[k].says}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
          <span className="faint text-xs">
            A drawback is optional and buys one extra effect. Only one paid in your own vitality makes the art Forbidden; the others are a plain trade.
          </span>
          {p?.def && (
            <div className="card col" style={{ gap: 4 }}>
              <strong>{p.def.name}</strong>
              <span className="text-sm">
                ×{p.def.damageMult}
                {p.def.hits ? ` × ${p.def.hits} hits` : ''} {p.def.damageType ?? 'physical'} damage · every {p.def.cooldownSec}s · {fmt(p.def.qiCost)} qi
                {p.def.cannotMiss ? ' · cannot miss' : ''}
                {p.def.bossMult ? ` · ×${p.def.bossMult} on bosses` : ''}
                {p.def.stunSec ? ` · stuns ${p.def.stunSec}s` : ''}
                {p.def.shred ? ` · shreds armour ${p.def.shred.pct}% for ${p.def.shred.sec}s` : ''}
                {p.def.suppress ? ` · weakens the foe ${p.def.suppress.pct}% for ${p.def.suppress.sec}s` : ''}
                {p.def.dot ? ` · burns ${Math.round(p.def.dot.mult * 100)}% a second for ${p.def.dot.sec}s` : ''}
                {p.def.venomStacks ? ` · ${p.def.venomStacks} venom` : ''}
                {p.def.healPctMaxHp ? ` · heals ${p.def.healPctMaxHp}%` : ''}
                {p.def.hpCostPct ? ` · costs ${p.def.hpCostPct}% of your vitality` : ''}
              </span>
              {p.def.buff && (
                <span className="text-sm">
                  For {p.def.buff.durationSec}s · {p.def.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}
                </span>
              )}
              <ul className="text-xs muted" style={{ margin: 0, paddingLeft: 16 }}>
                {p.says.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              {p.blocked ? (
                <span className="warning-text text-sm">{p.blocked}</span>
              ) : (
                <div>
                  <button
                    className="primary small"
                    onClick={() => {
                      const id = game.createArt(first!, second!, trade);
                      if (id) setSaid(`Made: ${TECHNIQUES[id]?.name}.`);
                    }}
                  >
                    Make this art
                  </button>
                </div>
              )}
            </div>
          )}
          {said && (
            <span className="jade text-sm" role="status">
              {said}
            </span>
          )}
        </>
      )}
      <OwnDaoName />
    </section>
  );
}

/** Name your own Dao, at Dao Ancestor. */
function OwnDaoName() {
  const game = useGame();
  const s = game.state;
  const [text, setText] = useState(s.uniqueDao.name ?? '');
  if (!s.uniqueDao.id || s.player.realm < CREATED_ART_REALM) return null;
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      <label className="row text-sm" style={{ gap: 6 }}>
        <span className="muted">Name your own Dao</span>
        <input type="text" maxLength={40} value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      <button className="small" disabled={text.trim().length < 2} onClick={() => game.nameOwnDao(text)}>
        Give it this name
      </button>
    </div>
  );
}
