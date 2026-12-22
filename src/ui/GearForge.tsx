import { chancePct } from './oddsText';
import { useState } from 'react';
import { BAND_NAMES, BAND_SHARE, forgeBandRange, GEAR_TRAITS, MERGE_MAX } from '../data/gearAffixes';
import { ITEMS } from '../data/items';
import { compareItems, itemName } from '../data/itemNames';
import { realmTitle } from '../data/realms';
import { itemSources } from '../engine/systems/codex';
import { forgeBlocker, forgedParts, forgeOptions, forgeStones, mergeAllPlan, mergePreview, wornTraits } from '../engine/systems/gearForge';
import { deedsGoWith } from '../engine/systems/lifeMarks';
import { skillLevel } from '../engine/systems/skills';
import { ConfirmButton, ModifierList } from './components';
import { describeModifier, fmt } from './format';
import { useGame } from './useGame';
import { ImprovementHomes } from './FoundationsNotes'; // the Foundations audit, 8 Dec 2026

// The forge's gear work (players, 2026-11-21; engine/systems/gearForge.ts): choose a stat by the
// material you bring, see the range your Forging level reaches before you spend anything, forge
// traits from bosses' and secret realms' materials into sets, and merge weapons at long odds.

export function GearForge() {
  const game = useGame();
  const s = game.state;
  const gear = Object.keys(s.bank)
    .filter((id) => (s.bank[id] ?? 0) > 0 && ITEMS[id]?.equip)
    .sort((a, b) => (ITEMS[b].equip!.realmReq - ITEMS[a].equip!.realmReq) || compareItems(a, b));
  const [pick, setPick] = useState('');
  const chosen = gear.includes(pick) ? pick : (gear[0] ?? '');
  const [said, setSaid] = useState<string | null>(null);
  const level = skillLevel(s, 'forging');
  const [lo, hi] = forgeBandRange(level);
  return (
    <section className="panel col stack-2" aria-labelledby="gear-forge-h">
      <h2 className="h3" id="gear-forge-h">Gear work</h2>
      {/* How the bands work is for Standard and up; Simple keeps the pickers and what they will do. */}
      <span className="faint text-xs detail-2">
        Bring a material and a piece from your ring: the material chooses the stat, your Forging level how well it takes. At level {level} you land
        bands {BAND_NAMES[lo]} to {BAND_NAMES[hi]} ({Math.round(BAND_SHARE[lo] * 100)}% to {Math.round(BAND_SHARE[hi] * 100)}% of the material&rsquo;s best),
        rolled evenly. One stat or trait to a piece: forging again replaces it. Runes (+15) stay with the slot as always.
      </span>
      {/* What you wear now, slot by slot: the piece's or the slot's (the Foundations audit, 8 Dec 2026). */}
      <ImprovementHomes />
      {gear.length === 0 ? (
        <span className="muted text-sm">No gear in your Storage Ring. What you wear is not worked here; take it off first.</span>
      ) : (
        <>
          <select aria-label="Piece to work" value={chosen} onChange={(e) => { setPick(e.target.value); setSaid(null); }}>
            {gear.map((id) => (
              <option key={id} value={id}>
                {itemName(id)} ×{s.bank[id]} ({realmTitle(ITEMS[id].equip!.realmReq)})
              </option>
            ))}
          </select>
          {chosen && <PieceWork itemId={chosen} onSaid={setSaid} />}
          <MergeAll onSaid={setSaid} />
          {said && (
            <span className="text-sm jade" role="status">
              {said}
            </span>
          )}
        </>
      )}
      <SetsNote />
    </section>
  );
}

function PieceWork({ itemId, onSaid }: { itemId: string; onSaid: (m: string) => void }) {
  const game = useGame();
  const s = game.state;
  const def = ITEMS[itemId];
  const blocked = forgeBlocker(s, itemId);
  const options = forgeOptions(s, itemId);
  const parts = forgedParts(itemId);
  const merge = mergePreview(s, itemId);
  // A weapon that has earned a name keeps it through the forge when this is the last one you hold;
  // while you keep another of it, the name stays with that one (engine/systems/lifeMarks.ts).
  const name = s.weaponDeeds[itemId]?.name ?? null;
  const forgedWithName = !!name && deedsGoWith(s, itemId, 1);
  const mergedWithName = !!name && deedsGoWith(s, itemId, 2);
  /** What to add to the result when the piece made carries a name. */
  const still = (out: string, went: boolean) => {
    const now = went ? game.state.weaponDeeds[out]?.name : null;
    return now ? ` It is still ${now}.` : '';
  };
  return (
    <div className="col stack-2">
      <div className="col" style={{ gap: 2 }}>
        <span className="text-sm">Now: {itemName(def.id)}</span>
        {name && !blocked && (
          <span className="jade text-sm">
            {forgedWithName ? `${name} keeps its name and its deeds through the forge.` : `The name ${name} stays with the one you keep. This one is a spare.`}
          </span>
        )}
        <ModifierList modifiers={def.equip!.modifiers} />
      </div>
      {blocked && <span className="warning-text text-sm">{blocked}</span>}
      <span className="faint text-xs">Each costs {fmt(forgeStones(itemId))} spirit stones beside its material.</span>
      <div className="col" style={{ gap: 6 }}>
        {options.map((o) => (
          <div key={`${o.kind}:${o.id}:${o.material}`} className="spread wrap" style={{ gap: 6 }}>
            <span className="col text-sm" style={{ gap: 0, flex: '1 1 240px' }}>
              <span>
                {o.kind === 'trait' ? '✦ ' : ''}
                <strong>{o.name}</strong>
                {o.kind === 'family'
                  ? `: +${o.values[0]} to +${o.values[1]}${o.what} (bands ${BAND_NAMES[o.bands[0]]}-${BAND_NAMES[o.bands[1]]})`
                  : `: ${(GEAR_TRAITS.find((t) => t.id === o.id)?.piece[def.equip!.slot] ?? []).map((m) => describeModifier(m.key, m.value)).join(', ')} and its set`}
              </span>
              <span className="faint text-xs">
                {o.qty} {ITEMS[o.material]?.name} (you hold {o.held.toLocaleString()})
                {o.held < o.qty && ` · found: ${o.source ?? itemSources(o.material)[0]?.hint ?? 'unknown yet'}`}
                {parts.family || parts.trait ? ' · replaces what it has now' : ''}
              </span>
            </span>
            <button
              className="small"
              disabled={!!o.blocked}
              title={o.blocked ?? undefined}
              onClick={() => {
                const out = game.forgeAffix(itemId, o.kind, o.id, o.material);
                if (out) onSaid(`Forged: ${itemName(out)}.${still(out, forgedWithName)}`);
              }}
            >
              Forge
            </button>
          </div>
        ))}
      </div>
      {merge && def.equip!.slot === 'weapon' && (
        <div className="panel col stack-1" style={{ padding: 8 }}>
          <strong className="text-sm">Merge two of this weapon (tier {merge.tier} of {MERGE_MAX})</strong>
          <span className="text-sm">
            {chancePct(merge.chance)} to hold. Costs two of this exact piece, {fmt(merge.stones)} spirit stones and {merge.catalystQty}{' '}
            {ITEMS[merge.catalyst]?.name}. <span className="warning-text">On failure both weapons, the stones and the cores are lost.</span>
          </span>
          {merge.after.length > 0 && (
            <span className="col text-xs" style={{ gap: 0 }}>
              <span className="faint">If it holds, {itemName(merge.output)}:</span>
              <ModifierList modifiers={merge.after} />
              <span className="faint">
                Its own numbers ×{merge.tier === 1 ? '1.35' : '1.7 (from the unmerged piece)'}, not doubled; the forged stat or trait carries over as it is.
                Two holds at most.
              </span>
            </span>
          )}
          {merge.blocked ? (
            <span className="faint text-xs">{merge.blocked}</span>
          ) : (
            <ConfirmButton
              className="small danger"
              question={`Merge two ${itemName(def.id)}?${mergedWithName ? ` One is ${name}.` : ''} At ${chancePct(merge.chance)}, both are lost if it fails.`}
              confirm="Merge them"
              onConfirm={() => {
                const r = game.mergeWeapons(itemId);
                if (r !== null) onSaid(r ? `The merge holds: ${itemName(merge.output)}.${still(merge.output, mergedWithName)}` : `The merge fails: both ${itemName(def.id)} are lost.`);
              }}
            >
              Merge
            </ConfirmButton>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Every pair at once (allhailgingging, 2026-12-03: "having to press combine and then confirm hundreds
 * of times is incredibly inconvenient"). The same merge as one at a time, its odds and costs, asked once.
 */
function MergeAll({ onSaid }: { onSaid: (m: string) => void }) {
  const game = useGame();
  const plan = mergeAllPlan(game.state);
  if (!plan.merges && !plan.named.length) return null;
  const cores = Object.entries(plan.catalysts).map(([id, n]) => `${fmt(n)} ${ITEMS[id]?.name}`).join(', ');
  const expected = plan.lines.reduce((sum, l) => sum + l.times * l.chance, 0);
  return (
    <div className="panel col stack-1" style={{ padding: 8 }}>
      <strong className="text-sm">Merge every pair</strong>
      {plan.merges > 0 ? (
        <>
          <span className="text-sm">
            {fmt(plan.merges)} {plan.merges === 1 ? 'merge' : 'merges'} across {plan.lines.length} {plan.lines.length === 1 ? 'weapon' : 'weapons'}, each at its own odds: about{' '}
            {fmt(Math.round(expected))} should hold. Costs {fmt(plan.stones)} spirit stones and {cores}.
          </span>
          <ConfirmButton
            className="small danger"
            question={
              <div className="col stack-1">
                <span>
                  Merge {fmt(plan.merges)} {plan.merges === 1 ? 'pair' : 'pairs'} for {fmt(plan.stones)} spirit stones and {cores}? Each is rolled on its own, as one at a time
                  would be. <span className="warning-text">On failure both weapons, the stones and the cores are lost.</span>
                </span>
                <ul className="text-sm">
                  {plan.lines.map((l) => (
                    <li key={l.input}>
                      {l.times}× two {itemName(l.input)} into {itemName(l.output)}, {chancePct(l.chance)} each
                    </li>
                  ))}
                </ul>
              </div>
            }
            confirm="Merge them all"
            onConfirm={() => {
              const r = game.mergeAllWeapons();
              // In a ranked season the server rolls them, and the Chronicle tells it.
              if (!r.tried) return;
              const made = Object.entries(r.made).map(([id, n]) => `${n}× ${itemName(id)}`).join(', ');
              onSaid(`${fmt(r.tried)} merges: ${fmt(r.held)} held${made ? ` (${made})` : ''}, ${fmt(r.tried - r.held)} failed.`);
            }}
          >
            Merge every pair
          </ConfirmButton>
        </>
      ) : (
        <span className="faint text-xs">Only named weapons have a pair to merge now.</span>
      )}
      {plan.named.length > 0 && (
        <span className="faint text-xs">Named weapons are left out ({plan.named.map((id) => game.state.weaponDeeds[id]?.name).join(', ')}): merge those one at a time above.</span>
      )}
    </div>
  );
}

/** Each trait's set, and how many pieces of it you wear now. */
function SetsNote() {
  const worn = wornTraits(useGame().state);
  return (
    <details className="text-sm">
      <summary className="muted">Traits and their sets</summary>
      <div className="col stack-1" style={{ marginTop: 6 }}>
        {GEAR_TRAITS.map((t) => (
          <span key={t.id} className="text-xs">
            <strong>{t.name}</strong> from {ITEMS[t.itemId]?.name} ({t.source}). Worn: {worn[t.id] ?? 0}.{' '}
            {t.sets.map((set) => `${set.pieces} pieces: ${set.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}`).join('; ')}.
          </span>
        ))}
      </div>
    </details>
  );
}
