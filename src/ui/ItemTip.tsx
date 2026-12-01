import type { ReactNode } from 'react';
import { ITEMS } from '../data/items';
import { itemName } from '../data/itemNames';
import { itemSources, itemUses } from '../engine/systems/codex';
import { goalHave } from '../engine/systems/presets';
import { fmt } from './format';
import { HoverCard } from './HoverCard';
import { itemStatLines } from './itemStats';
import { useGame } from './useGame';
import { useSettings } from '../platform/settings';

/**
 * A green tick on an item already in the codex, when the player has asked for it (settings,
 * codexTick): where things are bought or bid for, so the ones not yet had stand out.
 */
export function CodexTick({ id }: { id: string }) {
  const s = useGame().state;
  const on = useSettings().codexTick;
  const base = ITEMS[id]?.baseId ?? id;
  if (!on || !s.codex.items[base]) return null;
  return (
    <span className="jade codex-tick" title="In your codex">
      {' '}✓<span className="sr-only"> in your codex</span>
    </span>
  );
}

/**
 * An item's name with its card on hover (the roadmap's item cards on hover and what-uses-this):
 * what it is, how many you hold, where it comes from and what it is used for, without leaving the
 * page you are on. `focusable` off where the name sits inside a control of its own.
 */
export function ItemName({ id, children, focusable = true }: { id: string; children?: ReactNode; focusable?: boolean }) {
  const def = ITEMS[id];
  if (!def) return <>{children ?? id}</>;
  return (
    <HoverCard focusable={focusable} card={() => <ItemCardBody id={id} />}>
      {children ?? itemName(id)}
    </HoverCard>
  );
}

const SHOWN = 3;

function ItemCardBody({ id }: { id: string }) {
  const s = useGame().state;
  const def = ITEMS[id];
  const base = def.baseId ?? id;
  const from = itemSources(base);
  const uses = itemUses(base);
  return (
    <>
      <span className="hc-title">
        {def.icon} {itemName(id)}
      </span>
      <span className="muted text-xs">
        You hold {fmt(goalHave(s, base))}
        {def.sellPrice ? ` · sells for 💠 ${fmt(def.sellPrice)}` : ''}
      </span>
      <span className="text-xs">{def.description}</span>
      {itemStatLines(id).map((line) => (
        <span key={line} className="text-xs jade">
          {line}
        </span>
      ))}
      {from.length > 0 && (
        <span className="text-xs">
          <span className="faint">From: </span>
          {from.slice(0, SHOWN).map((x) => x.text).join('; ')}
          {from.length > SHOWN ? `; and ${from.length - SHOWN} more` : ''}
        </span>
      )}
      {uses.length > 0 && (
        <span className="text-xs">
          <span className="faint">Used for: </span>
          {uses.slice(0, SHOWN).map((x) => (x.verb ? `${x.verb}: ${x.text}` : x.text)).join('; ')}
          {uses.length > SHOWN ? `; and ${uses.length - SHOWN} more` : ''}
        </span>
      )}
    </>
  );
}
