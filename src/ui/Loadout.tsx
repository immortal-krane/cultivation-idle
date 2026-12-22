import { ITEMS } from '../data/items';
import { REALMS, realmTitle } from '../data/realms';
import { SENSE_PER_TREASURE_SLOT } from '../data/sense';
import { treasureSlots } from '../data/treasures';
import { TRIAL_BOND_REALMS } from '../data/trials';
import type { EquipSlot } from '../data/types';
import { pillEfficacy, toxicityThreshold } from '../engine/stats';
import { itemCount } from '../engine/systems/inventory';
import { bondsSummary, gearModifiers, isNatal } from '../engine/systems/natal';
import { spiritualSense } from '../engine/systems/sense';
import { attunedTreasures, effectivePotency, slotCount, treasureDef, treasureModifiers } from '../engine/systems/treasures';
import { ModifierList, ToxicityTag } from './components';
import { useGame } from './useGame';

// Your loadout on one page (a player, 2026-11-21): what you carry into a fight and what it does,
// with the rule each follows, the natal bonds held and the next way to more, and the treasure slots.

const SLOT_NAME: Record<EquipSlot, string> = { weapon: 'Weapon', robe: 'Robe', treasure: 'Equipped treasure' };
const SLOT_RULE: Record<EquipSlot, string> = {
  weapon: 'Equipped from the Storage Ring. Your arts need a weapon of your path; another weapon switches them off.',
  robe: 'Equipped from the Storage Ring. Worn at any time; a robe for a higher realm waits until you reach it.',
  treasure: 'Equipped from the Storage Ring, the one gear treasure you hold in hand. Apart from the Treasures page.',
};

export function LoadoutPanel() {
  const game = useGame();
  const s = game.state;
  const mods = game.mods();
  const bonds = bondsSummary(s);
  const nextBond = bonds.more[0];
  const slots = slotCount(s);
  const attuned = attunedTreasures(s);
  // The next treasure slot: a realm that opens one, or the spiritual sense for the next.
  const nextRealm = REALMS.findIndex((r) => r.index > s.player.realm && treasureSlots(r.index) > treasureSlots(s.player.realm));
  const sense = spiritualSense(s);
  const senseNext = treasureSlots(s.player.realm) > 0 ? (Math.floor(sense / SENSE_PER_TREASURE_SLOT) + 1) * SENSE_PER_TREASURE_SLOT : null;
  const heal = s.autoHeal.itemId;
  const healDef = heal ? ITEMS[heal] : undefined;
  const limit = toxicityThreshold(mods);
  return (
    <section className="panel col stack-2" aria-labelledby="loadout-h">
      <h2 className="h3" id="loadout-h">Loadout</h2>
      <span className="faint text-xs">Everything you carry into a fight, what it gives you now, and the rule it follows.</span>

      {(['weapon', 'robe', 'treasure'] as EquipSlot[]).map((slot) => {
        const id = s.equipment[slot];
        return (
          <div key={slot} className="col" style={{ gap: 2 }}>
            <span>
              <strong>{SLOT_NAME[slot]}:</strong> {id ? `${ITEMS[id]?.icon ?? ''} ${ITEMS[id]?.name ?? id}` : <span className="muted">empty</span>}
              {id && isNatal(s, id) && <span className="tag jade text-xs" style={{ marginLeft: 6 }}>Natal</span>}
              {s.refinement[slot] > 0 && <span className="faint text-xs"> · runes +{s.refinement[slot]}</span>}
            </span>
            {id && <ModifierList modifiers={gearModifiers(s, slot, id)} />}
            <span className="faint text-xs">{SLOT_RULE[slot]}</span>
          </div>
        );
      })}

      <div className="col" style={{ gap: 2 }}>
        <span>
          <strong>Natal treasures:</strong> {bonds.bound} of {bonds.open} bound
        </span>
        <span className="faint text-xs">
          {nextBond !== undefined
            ? `Next: pass the ${REALMS[nextBond]?.name ?? realmTitle(nextBond)} realm trial to bind one more${bonds.more.length > 1 ? `, then the ${bonds.more.slice(1).map((r) => REALMS[r]?.name).join(' and the ')} trial` : ''}.`
            : `All ${TRIAL_BOND_REALMS.length + 1} bonds are open: your soul holds as many as it ever can.`}{' '}
          Bind a piece of gear in the Storage Ring; it grows as you temper it at each realm.
        </span>
      </div>

      <div className="col" style={{ gap: 2 }}>
        <span>
          <strong>Attuned treasures:</strong> {attuned.length} of {slots} slots
        </span>
        {attuned.map((t) => (
          <span key={t.uid} className="text-sm">
            {treasureDef(t).icon} {treasureDef(t).name} <span className="faint text-xs">· potency {Math.round(effectivePotency(t))}</span>
            <span className="detail-2">
              <ModifierList modifiers={treasureModifiers(t, s)} />
            </span>
          </span>
        ))}
        <span className="faint text-xs">
          A treasure must be subdued before it can be attuned, one to a slot, on the Treasures page. Attuned ones weigh on your soul when you try
          to subdue another, and are never fed to another.{' '}
          {nextRealm >= 0 ? `${realmTitle(nextRealm)} opens another slot.` : ''}
          {senseNext !== null ? ` Spiritual sense ${Math.floor(sense)} / ${senseNext} for the next.` : ''}
        </span>
      </div>

      <div className="col" style={{ gap: 2 }}>
        <strong>Talisman belt</strong>
        {s.talismanBelt.map((id, i) => {
          const t = id ? ITEMS[id] : undefined;
          const c = t?.talisman?.combat;
          return (
            <span key={i} className="text-sm">
              {i + 1}. {t ? `${t.icon} ${t.name} ×${itemCount(s, id!).toLocaleString()}` : <span className="muted">empty</span>}
              {c && (
                <span className="faint text-xs">
                  {' '}
                  ·{' '}
                  {c.kind === 'attack'
                    ? `fires itself every ${c.cooldownSec}s in a fight, ×${c.mult} ${c.damageType} damage, one used each time`
                    : c.kind === 'shield'
                      ? `raises itself below ${c.hpBelowPct}% vitality for ${c.durationSec}s, every ${c.cooldownSec}s at most, one used each time`
                      : c.kind === 'coat'
                        ? `coats your blade for ${c.blows} blows, then the next one goes on`
                        : 'carries you out of a fight you are losing, used up'}
                </span>
              )}
            </span>
          );
        })}
      </div>

      <div className="col" style={{ gap: 2 }}>
        <strong>Healing in a fight</strong>
        {healDef ? (
          <span className="text-sm">
            {healDef.icon} {healDef.name} ×{itemCount(s, heal!).toLocaleString()} · eaten below {s.autoHeal.thresholdPct}% vitality
            {healDef.pill?.toxicity ? (
              <>
                {' '}
                · <ToxicityTag value={healDef.pill.toxicity} /> each
              </>
            ) : (
              ' · food, no toxicity'
            )}
          </span>
        ) : (
          <span className="muted text-sm">Nothing set to heal you. Choose it on the Combat page.</span>
        )}
        <span className="faint text-xs">
          Your toxicity now: <ToxicityTag value={Math.round(s.player.toxicity * 10) / 10} limit={limit} prefix="" />
          {pillEfficacy(s.player.toxicity, mods) < 0.995 ? `, pills at ${Math.round(pillEfficacy(s.player.toxicity, mods) * 100)}%` : ''}. Over the limit,
          healing pills hold off until it falls; food never adds any.
        </span>
      </div>
    </section>
  );
}
