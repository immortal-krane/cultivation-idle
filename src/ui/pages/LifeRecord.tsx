import { Fragment, useState } from 'react';
import { MONSTERS, TECHNIQUES } from '../../data/combat';
import { ECHO_OPPORTUNITIES } from '../../data/lifeEchoes';
import { realmTitle } from '../../data/realms';
import { heirloomOffer, lifeOrdinal } from '../../engine/systems/lifeEchoes';
import { ITEMS } from '../../data/items';
import { NAME_RANKS, WEAPON_NAME_MAX } from '../../data/lifeMarks';
import { MASTER_BY_ID } from '../../data/lineage';
import { RIVAL_BY_ID } from '../../data/rivals';
import type { LifeEcho, LifeMarks, LifeRecord } from '../../engine/state';
import { lifeRecord, nameBonusPct, nameDeed, nameRank, nextRank } from '../../engine/systems/lifeMarks';
import { Bar, ConfirmButton, ModifierList } from '../components';
import { itemName } from '../../data/itemNames';
import { fmt, fmtInt } from '../format';
import { amount, an } from '../../engine/numText';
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
    lines.push(['Weapon', w.name ? `${w.name}, ${an(item)}${w.felled ? `, which ended ${foeName(w.felled)}` : ''}` : item]);
  }
  const pieces = (record.masterpieces ?? []).filter((id) => ITEMS[id]);
  if (pieces.length) lines.push([pieces.length === 1 ? 'Masterpiece' : 'Masterpieces', pieces.map((id) => ITEMS[id].name).join(', ')]);
  if (!lines.length) return <span className="faint text-sm">Nothing yet that the years will remember.</span>;
  return (
    <div className="kv text-sm">
      {lines.map(([k, v]) => (
        <Fragment key={k}>
          <span>{k}</span>
          <span>{v}</span>
        </Fragment>
      ))}
    </div>
  );
}

/** This life so far, as it would be kept if it ended now. */
export function ThisLifeRecord() {
  const game = useGame();
  return (
    <section className="panel col mb-4">
      <h2 className="h3">What this life will be remembered by</h2>
      <RecordLines record={lifeRecord(game.state)} />
      <span className="faint text-xs">Kept with the life when it ends, under Past Lives.</span>
    </section>
  );
}

/**
 * What past lives left in the world and is still waiting to be met (roadmap stage 46, release 2).
 * Weapons are listed with what they would come back as and a way to let them rest for good (Legion,
 * 2026-12-03: many-kill weapons kept coming back as trash); families and arts by kind and life only.
 */
export function LeftInTheWorld() {
  const game = useGame();
  const waiting = game.state.legacy.echoes.filter((e) => !e.met);
  if (!waiting.length) return null;
  const weapons = waiting.filter((e) => e.kind === 'heirloom' && heirloomOffer(game.state, e));
  const others = waiting.filter((e) => e.kind !== 'heirloom');
  const what = (e: (typeof waiting)[number]) =>
    e.kind === 'line'
      ? `the family of ${e.disciple?.name ?? 'a disciple'}, taught in ${lifeOrdinal(e.life)}`
      : `${TECHNIQUES[e.art?.techniqueId ?? '']?.name ?? 'an art'}, as ${lifeOrdinal(e.life)} taught it`;
  return (
    <section className="panel col mb-4">
      <h2 className="h3">Left in the world</h2>
      {weapons.length > 0 && (
        <div className="col stack-2">
          <span className="text-sm muted">
            {weapons.length === 1 ? 'A weapon' : `${weapons.length} weapons`} your past lives carried
          </span>
          {weapons.map((e) => (
            <div key={e.uid} className="card col stack-1">
              <HeirloomStats echo={e} />
              <div style={{ alignSelf: 'flex-end' }}>
                <ConfirmButton
                  className="small"
                  question={`Let ${e.weapon?.deeds.name ?? 'it'} rest? It is gone from the world for good, and no later encounter will offer it again.`}
                  confirm="Let it rest"
                  onConfirm={() => game.letEchoRest(e.uid)}
                >
                  Let it rest
                </ConfirmButton>
              </div>
            </div>
          ))}
        </div>
      )}
      {others.length > 0 && (
        <ul className="text-sm">
          {others.map((e) => (
            <li key={e.uid}>{what(e)}</li>
          ))}
        </ul>
      )}
      <span className="faint text-xs">Each turns up once, as an opportunity: a weapon from {ECHO_FROM_REALM_TEXT.heirloom}, a family from {ECHO_FROM_REALM_TEXT.line}, an art from {ECHO_FROM_REALM_TEXT.art}.</span>
    </section>
  );
}

/**
 * A past life's weapon as it would come to your hand now: its name and life, its deeds, and the
 * piece's own numbers (Legion, 2026-12-03: "stats before taking"). Here and on its encounter.
 */
export function HeirloomStats({ echo }: { echo: LifeEcho }) {
  const game = useGame();
  const offer = heirloomOffer(game.state, echo);
  if (!offer) return null;
  const d = offer.deeds;
  const rank = nameRank(d);
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-sm">
        <strong>{d.name ?? ITEMS[offer.itemId].name}</strong>, carried by {echo.lifeName} in {lifeOrdinal(echo.life)}
      </span>
      <span className="faint text-xs">
        {fmt(d.kills)} kills, {fmt(d.bosses)} bosses, {fmt(d.storms)} tribulations
        {rank >= 0 ? ` · ${NAME_RANKS[rank].word}, +${NAME_RANKS[rank].pct}% of its own stats` : ''}
      </span>
      <span className="text-xs">Comes back as {itemName(offer.itemId)} ({realmTitle(ITEMS[offer.itemId].equip?.realmReq ?? 0)}):</span>
      <ModifierList modifiers={ITEMS[offer.itemId].equip?.modifiers ?? []} />
    </div>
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
      {rank < 0 && <span className="faint text-xs">A kill counts 1, a boss 25 and a tribulation stood 100. A name adds {NAME_RANKS[0].pct}% to its own stats, and more as its deeds grow.</span>}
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
      <h2 className="h3" id="deeds-record-h">The record of your deeds</h2>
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
