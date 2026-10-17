import { useState } from 'react';
import { GameIcon } from '../art/GameIcon';
import { elementArt } from '../art/gameArt';
import { ELEMENT_INFO } from '../../data/roots';
import {
  DEVOURS_PER_RANK,
  MAX_DEVOUR_RANK_GAP,
  NASCENT_RECIPES,
  IMMORTAL_RANKED,
  RANKED_TREASURES,
  TREASURE_BY_ID,
  rankingOf,
  TREASURE_DOMAIN,
  lowestEdibleRank,
  type TreasureDef,
} from '../../data/treasures';
import { ITEMS } from '../../data/items';
import {
  affinityLabel,
  attunedTreasures,
  canDevour,
  devourValue,
  effectivePotency,
  refineBlocker,
  slotCount,
  subdueOdds,
  treasureDef,
  treasureModifiers,
} from '../../engine/systems/treasures';
import type { TreasureInstance } from '../../engine/state';
import { PageGlyph } from '../art/Art';
import { Bar, ConfirmButton, ModifierList, PageHeader } from '../components';
import { useGame } from '../useGame';
import { fmt } from '../format';
import { REGIONS } from '../../data/combat';
import { realmTitle } from '../../data/realms';
import { leadBlocker, leadPrice, MAX_LEADS } from '../../engine/systems/treasureLeads';

type Tab = 'vault' | 'leads' | 'ranking' | 'refine';

export function TreasuresPage() {
  const game = useGame();
  const s = game.state;
  const [tab, setTab] = useState<Tab>('vault');
  const [message, setMessage] = useState<string | null>(null);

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
        <h3>Attunement</h3>
        <span className="muted">
          A Foundation Establishment cultivator can hold one treasure. Below that, the qi of a treasure
          would simply burn through you.
        </span>
      </section>
    );
  }

  // Nothing subdued, nothing to choose: one line instead of a screen of empty pickers.
  if (subdued.length === 0) {
    return (
      <section className="panel col">
        <h3>Attunement</h3>
        <span className="muted text-sm">
          {slots} {slots === 1 ? 'slot' : 'slots'} at your realm, and nothing subdued to put in them yet. Only an attuned treasure lends its strength.
        </span>
      </section>
    );
  }

  return (
    <section className="panel col">
      <h3>Attunement</h3>
      <span className="muted text-sm">
        {slots} {slots === 1 ? 'slot' : 'slots'} at your realm. Only an attuned treasure lends its strength.
      </span>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(220px, 100%), 1fr))' }}>
      {Array.from({ length: slots }, (_, i) => {
        const uid = s.treasures.attuned[i];
        const inst = uid === null ? null : s.treasures.owned.find((t) => t.uid === uid);
        return (
          <label key={i} className="col stack-1">
            <span className="muted text-sm">Slot {i + 1}</span>
            <select
              value={inst ? String(inst.uid) : ''}
              onChange={(e) => game.attuneTreasure(i, e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Empty</option>
              {subdued.map((t) => (
                <option key={t.uid} value={t.uid}>
                  {treasureDef(t).icon} {treasureDef(t).name}
                </option>
              ))}
            </select>
          </label>
        );
      })}
      </div>
    </section>
  );
}

function Vault({ onMessage }: { onMessage: (m: string | null) => void }) {
  const game = useGame();
  const s = game.state;
  const [devourFor, setDevourFor] = useState<number | null>(null);

  if (!s.treasures.owned.length) {
    return (
      <div className="two-col">
        <section className="panel col">
          <h3>Nothing yet</h3>
          <p className="muted">
            Treasures are not bought. They are stumbled into: a vent of earth fire, the heart of a frozen
            lake, the floor of a secret realm nobody has reached. Explore, and one will find you.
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

  return (
    <div className="two-col">
      <div className="col stack-4">
        {s.treasures.owned.map((inst) => (
          <TreasureCard
            key={inst.uid}
            inst={inst}
            attuned={attunedUids.has(inst.uid)}
            devourFor={devourFor}
            setDevourFor={setDevourFor}
            onMessage={onMessage}
          />
        ))}
      </div>
      <div className="col stack-4">
        <AttunementSlots />
        <section className="panel col">
          <h3>Devouring</h3>
          <p className="muted text-sm">
            A subdued treasure can eat another. {DEVOURS_PER_RANK} of its own calibre and it climbs one
            place on the Heavenly Ranking, taking a new name. A treasure of its own element is worth
            double.
          </p>
          <p className="muted text-sm">
            It will not eat far beneath itself. A treasure takes nothing worse than{' '}
            {MAX_DEVOUR_RANK_GAP} places below its own rank, and what little it does stoop to is worth
            a fraction. So every place it climbs, the next place demands better food than the last, and
            the peak of the Ranking is reached only by feeding it something you raised yourself.
          </p>
          <p className="muted text-sm">
            Failed subdues so far: <strong>{s.treasures.failures}</strong>
          </p>
        </section>
      </div>
    </div>
  );
}

function TreasureCard({
  inst,
  attuned,
  devourFor,
  setDevourFor,
  onMessage,
}: {
  inst: TreasureInstance;
  attuned: boolean;
  devourFor: number | null;
  setDevourFor: (u: number | null) => void;
  onMessage: (m: string | null) => void;
}) {
  const game = useGame();
  const s = game.state;
  const def = treasureDef(inst);
  const odds = subdueOdds(s, game, inst);
  const el = ELEMENT_INFO[def.element];

  const choosingFood = devourFor === inst.uid;
  // Everything else you hold, refused ones included, so the rank wall is visible rather than silent.
  const food = s.treasures.owned
    .filter((t) => t.uid !== inst.uid)
    .map((t) => ({ t, blocked: canDevour(s, inst.uid, t.uid), worth: devourValue(s, inst.uid, t.uid) }))
    .sort((a, b) => b.worth - a.worth || treasureDef(a.t).rank - treasureDef(b.t).rank);
  const edible = food.filter((f) => !f.blocked);

  return (
    <section className={`card${attuned ? ' active' : ''}`}>
      <div className="spread">
        <strong>
          {def.icon} {def.name}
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
        <span>{fmt(effectivePotency(inst))}</span>
        {inst.devoured > 0 && (
          <>
            <span>Devoured</span>
            <span>{inst.devoured}</span>
          </>
        )}
        {inst.subdued && !def.artificial && def.rank > 1 && (
          <>
            <span>Next place</span>
            <span>
              {inst.devourPoints} / {DEVOURS_PER_RANK} · eats rank {lowestEdibleRank(def.rank)} or better
            </span>
          </>
        )}
        <span>Affinity</span>
        <span>{affinityLabel(s, def.element)}</span>
      </div>

      {inst.subdued ? (
        <>
          <ModifierList modifiers={treasureModifiers(inst, game.state)} />
          {attuned && <span className="jade text-sm">Attuned.</span>}
          {choosingFood ? (
            <div className="col stack-1">
              <span className="muted text-sm">
                Progress {inst.devourPoints} of {DEVOURS_PER_RANK}. It takes nothing worse than rank{' '}
                {lowestEdibleRank(def.rank)}.
              </span>
              {food.length ? (
                food.map(({ t: f, blocked, worth }) => (
                  <button
                    key={f.uid}
                    className="small"
                    disabled={!!blocked}
                    title={blocked ?? undefined}
                    onClick={() => {
                      const r = game.devourTreasure(inst.uid, f.uid);
                      onMessage(r?.text ?? null);
                      setDevourFor(null);
                    }}
                  >
                    {blocked
                      ? `${treasureDef(f).name}: ${blocked}`
                      : `Feed it ${treasureDef(f).name} (worth ${worth})`}
                  </button>
                ))
              ) : (
                <span className="muted text-sm">You hold nothing else. Subdue another first.</span>
              )}
              {food.length > 0 && edible.length === 0 && (
                <span className="warning-text text-sm">
                  Everything you hold is beneath it. It needs rank {lowestEdibleRank(def.rank)} or
                  better before it will climb again.
                </span>
              )}
              <button className="small" onClick={() => setDevourFor(null)}>
                Cancel
              </button>
            </div>
          ) : (
            !def.artificial &&
            def.rank !== 1 && (
              <button className="small" onClick={() => setDevourFor(inst.uid)}>
                Devour another treasure
              </button>
            )
          )}
        </>
      ) : (
        <>
          <span className="warning-text text-sm">Unsubdued. It gives you nothing until it yields.</span>
          <div className="kv detail-3">
            <span>Your power</span>
            <span>{fmt(odds.power)}</span>
            <span>Its resistance</span>
            <span>{fmt(odds.difficulty)}</span>
            <span>Chance</span>
            <span className={odds.chance < 0.35 ? 'danger-text' : 'jade'}>{Math.round(odds.chance * 100)}%</span>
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

function Ranking() {
  const game = useGame();
  const s = game.state;
  const held = new Set(s.treasures.owned.map((t) => t.defId));

  return (
    <>
      <section className="panel col mb-4">
        <h3>The Heavenly Treasure Ranking</h3>
        <p className="muted">
          Every treasure worth a name holds a number. The first four have never been found, only made, by a
          treasure that ate enough of its rivals to climb there.
        </p>
        <RankingTable list={RANKED_TREASURES} label="Heavenly Treasure Ranking" held={held} realm={s.player.realm} devourOnly={4} />
      </section>
      <section className="panel col">
        <h3>The Immortal Ranking</h3>
        <p className="muted">
          Past Spirit Severing the first Ranking runs out, and a second begins. The two stand apart: a treasure on one cannot
          devour a treasure on the other. Its top two are made by devouring, as the first&rsquo;s top four are.
        </p>
        <RankingTable list={IMMORTAL_RANKED} label="Immortal Ranking" held={held} realm={s.player.realm} devourOnly={2} />
      </section>
    </>
  );
}

function RankingTable({ list, label, held, realm, devourOnly }: { list: TreasureDef[]; label: string; held: Set<string>; realm: number; devourOnly: number }) {
  return (
    <div className="legal-table" role="table" aria-label={label}>
      <div role="row" className="legal-row legal-head">
        <span role="columnheader">Rank</span>
        <span role="columnheader">Treasure</span>
        <span role="columnheader">Element</span>
        <span role="columnheader">Needs</span>
      </div>
      {list.map((t) => (
        <RankingRow key={t.id} def={t} held={held.has(t.id)} realm={realm} devourOnly={t.rank <= devourOnly} />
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
      <h3>Leads</h3>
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
      <div className="spread wrap" style={{ marginTop: 8 }}>
        <span className="muted text-sm">A rumour from the teahouses: 💠 {fmt(price)}</span>
        <button className="small" disabled={!!blocked || s.spiritStones < price} title={blocked ?? (s.spiritStones < price ? 'Not enough spirit stones.' : undefined)} onClick={() => game.buyTreasureLead()}>
          Buy a rumour
        </button>
      </div>
      {blocked && <span className="faint text-xs">{blocked}</span>}
    </section>
  );
}

function RankingRow({ def, held, realm, devourOnly }: { def: TreasureDef; held: boolean; realm: number; devourOnly: boolean }) {
  const el = ELEMENT_INFO[def.element];
  const known = held || realm >= def.realmReq;
  return (
    <div role="row" className="legal-row">
      <span role="cell">
        <strong>{def.rank}</strong>
      </span>
      <span role="cell">
        {known ? (
          <>
            {def.icon} {def.name} {held && <span className="jade text-sm">held</span>}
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
        <h3>Refining a Nascent Treasure</h3>
        <p className="muted">
          What the world makes over ten thousand years, you are attempting in a furnace. The result is real,
          and it is weaker: roughly half the strength of a middling true treasure, and no place on the
          Ranking at all. It will serve until fortune finds you, and afterwards it makes excellent food for
          something that can devour.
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
                <span>{r.stones.toLocaleString()}</span>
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
