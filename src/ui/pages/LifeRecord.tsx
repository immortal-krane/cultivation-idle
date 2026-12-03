import { Fragment, useState } from 'react';
import { MONSTERS, TECHNIQUES } from '../../data/combat';
import { ECHO_OPPORTUNITIES } from '../../data/lifeEchoes';
import { realmTitle } from '../../data/realms';
import { lifeOrdinal } from '../../engine/systems/lifeEchoes';
import { ITEMS } from '../../data/items';
import { NAME_RANKS, WEAPON_NAME_MAX } from '../../data/lifeMarks';
import { MASTER_BY_ID } from '../../data/lineage';
import { RIVAL_BY_ID } from '../../data/rivals';
import type { LifeMarks, LifeRecord } from '../../engine/state';
import { lifeRecord, nameBonusPct, nameDeed, nameRank, nextRank } from '../../engine/systems/lifeMarks';
import { Bar } from '../components';
import { fmt, fmtInt } from '../format';
import { amount } from '../../engine/numText';
import { useGame } from '../useGame';

/**
 * A life worth remembering (roadmap stage 46, release 1): the lines a life is remembered by, on the
 * Legacy page for this life and every past one, and a weapon's name on the Storage Ring.
 */

const foeName = (id: string | null) => (id ? (MONSTERS[id]?.name ?? null) : null);

function narrowLine(n: NonNullable<LifeMarks['narrowest']>): string {
  const left = `${Math.max(1, Math.round(n.hpPct * 100))}% of your vitality left`;
  if (n.kind === 'talisman') return `an Escape Talisman tore you out from under ${foeName(n.what) ?? 'a killing blow'}, at ${n.age}`;
  if (n.kind === 'storm') return `the tribulation of ${n.what}, stood with ${left}, at ${n.age}`;
  return `${foeName(n.what) ?? 'a foe'} brought down with ${left}, at ${n.age}`;
}

/** The lines a life is remembered by: only the ones it has. */
export function RecordLines({ record }: { record: LifeRecord }) {
  const lines: [string, string][] = [];
  const master = record.firstMaster ? MASTER_BY_ID[record.firstMaster]?.name : null;
  if (master) lines.push(['First master', master]);
  const foe = foeName(record.greatestFoe);
  if (foe) lines.push(['Greatest foe brought down', foe]);
  if (record.rival && RIVAL_BY_ID[record.rival.id]) {
    const r = record.rival;
    lines.push(['Rival', `${RIVAL_BY_ID[r.id].name}, ${r.wins} won and ${r.losses} lost`]);
  }
  if (record.narrowest) lines.push(['Narrowest escape', narrowLine(record.narrowest)]);
  if (record.weapon && ITEMS[record.weapon.itemId]) {
    const w = record.weapon;
    const item = ITEMS[w.itemId].name;
    lines.push(['Weapon', w.name ? `${w.name}, a ${item}${w.felled ? `, which ended ${foeName(w.felled)}` : ''}` : item]);
  }
  const pieces = (record.masterpieces ?? []).filter((id) => ITEMS[id]);
  if (pieces.length) lines.push([pieces.length === 1 ? 'Masterpiece' : 'Masterpieces', pieces.map((id) => ITEMS[id].name).join(', ')]);
  if (!lines.length) return <span className="faint text-sm">Nothing yet that the years will remember.</span>;
  return (
    <div className="kv text-sm">
      {lines.map(([k, v]) => (
        <span key={k} style={{ display: 'contents' }}>
          <span>{k}</span>
          <span>{v}</span>
        </span>
      ))}
    </div>
  );
}

/** This life so far, as it would be kept if it ended now. */
export function ThisLifeRecord() {
  const game = useGame();
  return (
    <section className="panel col mb-4">
      <h3>What this life will be remembered by</h3>
      <RecordLines record={lifeRecord(game.state)} />
      <span className="faint text-xs">Kept with the life when it ends, under Past Lives.</span>
    </section>
  );
}

/**
 * What past lives left in the world and is still waiting to be met (roadmap stage 46, release 2):
 * named only by kind and life, since meeting them is the point.
 */
export function LeftInTheWorld() {
  const game = useGame();
  const waiting = game.state.legacy.echoes.filter((e) => !e.met);
  if (!waiting.length) return null;
  const what = (e: (typeof waiting)[number]) =>
    e.kind === 'heirloom'
      ? `${e.weapon?.deeds.name ?? 'a weapon'}, carried in ${lifeOrdinal(e.life)}`
      : e.kind === 'line'
        ? `the family of ${e.disciple?.name ?? 'a disciple'}, taught in ${lifeOrdinal(e.life)}`
        : `${TECHNIQUES[e.art?.techniqueId ?? '']?.name ?? 'an art'}, as ${lifeOrdinal(e.life)} taught it`;
  return (
    <section className="panel col mb-4">
      <h3>Left in the world</h3>
      <ul className="text-sm">
        {waiting.map((e) => (
          <li key={e.uid}>{what(e)}</li>
        ))}
      </ul>
      <span className="faint text-xs">Each turns up once, as an opportunity: a weapon from {ECHO_FROM_REALM_TEXT.heirloom}, a family from {ECHO_FROM_REALM_TEXT.line}, an art from {ECHO_FROM_REALM_TEXT.art}.</span>
    </section>
  );
}

const ECHO_FROM_REALM_TEXT = Object.fromEntries(
  ECHO_OPPORTUNITIES.map((o) => [o.echo!, realmTitle(o.minRealm)]),
) as Record<'heirloom' | 'line' | 'art', string>;

/** A past life's record, folded under its line in Past Lives. */
export function PastRecordFold({ record }: { record: LifeRecord }) {
  return (
    <details className="art-fold">
      <summary>Remembered by</summary>
      <RecordLines record={record} />
    </details>
  );
}

/** The weapon's name under it, once it has one. */
export function WeaponNameLine({ itemId }: { itemId: string }) {
  const game = useGame();
  const d = game.state.weaponDeeds[itemId];
  if (!d?.name) return null;
  return (
    <span className="jade text-sm">
      {d.name}, {nameDeed(d)} · +{nameBonusPct(game.state, itemId)}% of its own stats
    </span>
  );
}

/** Its deeds, how near the next rank of its name, and a name of your own. */
export function WeaponDeedsControl({ itemId }: { itemId: string }) {
  const game = useGame();
  const d = game.state.weaponDeeds[itemId];
  const [draft, setDraft] = useState(d?.name ?? '');
  const next = d ? nextRank(d) : { have: 0, need: NAME_RANKS[0].deeds, word: NAME_RANKS[0].word };
  const rank = d ? nameRank(d) : -1;
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="faint text-xs">
        Deeds in your hand: {fmt(d?.kills ?? 0)} kills, {fmt(d?.bosses ?? 0)} bosses, {fmt(d?.storms ?? 0)} tribulations
        {rank >= 0 ? ` · ${NAME_RANKS[rank].word}` : ''}
      </span>
      {next ? (
        <Bar
          kind="gold"
          value={next.have}
          max={next.need}
          label={`${rank < 0 ? 'Toward a name' : `Toward ${next.word.toLowerCase()}`}: ${fmt(next.have)} / ${fmt(next.need)}`}
        />
      ) : (
        <span className="faint text-xs">Its name can grow no greater.</span>
      )}
      {rank < 0 && <span className="faint text-xs">A kill counts 1, a boss 25 and a tribulation stood 100. A name adds a little to its own stats.</span>}
      {d?.name && (
        <div className="row wrap">
          <label className="row" style={{ gap: 4 }}>
            <span className="muted">Its name</span>
            <input maxLength={WEAPON_NAME_MAX} value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
          <button className="small" disabled={!draft.trim() || draft.trim() === d.name} onClick={() => game.renameWeapon(itemId, draft)}>
            Rename
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * The record of your deeds (roadmap stage 52): what every life has done, counted together. Lives
 * before a count existed add nothing to it, so the line says "since the count began" where that matters.
 */
export function DeedsRecord() {
  const s = useGame().state;
  const st = s.stats;
  const rows: [string, string][] = [
    ['Foes slain', fmtInt(st.kills ?? 0)],
    ['Foes above your realm slain', fmtInt(st.killsAboveRealm ?? 0)],
    ['Terrors of the lands brought down', fmtInt(st.terrorsSlain ?? 0)],
    ['Tribulations survived', fmtInt(st.tribulationsSurvived ?? 0)],
    ['Lands seen this life', fmtInt(s.map.visited.length)],
    ['Universes crossed into', fmtInt(st.universesVisited ?? 0)],
    ['Works crafted (since the count began)', fmtInt(st.worksCrafted ?? 0)],
    ['Dungeons cleared', fmtInt(st.dungeonClears ?? 0)],
    ['The richest you ever were (since the count began)', `${amount(Math.max(st.richestStones ?? 0, s.spiritStones))} spirit stones`],
    ['Lives lived', fmtInt(s.legacy.lives + 1)],
  ];
  return (
    <section className="panel col mb-4" aria-labelledby="deeds-record-h">
      <h3 id="deeds-record-h">The record of your deeds</h3>
      <span className="faint text-xs">Across every life you have lived.</span>
      <div className="kv">
        {rows.map(([k, v]) => (
          <Fragment key={k}>
            <span>{k}</span>
            <span>{v}</span>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
