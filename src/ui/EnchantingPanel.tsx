import { useState } from 'react';
import { THIRD_SOCKET_LEVEL } from '../data/enchanting';
import { GATHER_TOOLS, isGatherTool, toolBonusNames, toolBonusWords, type GatherToolKind } from '../data/gatheringTools';
import { ITEMS } from '../data/items';
import { compareItems } from '../data/itemNames';
import type { SkillId, ToolKind } from '../data/types';
import type { GlyphHolder } from '../engine/state';
import { gatherToolBonus, GLYPH_HOLDERS, inscribeBlocker, slotGlyphs, socketCount } from '../engine/systems/enchanting';
import { itemCount } from '../engine/systems/inventory';
import { ConfirmButton, ModifierList } from './components';
import { ToolRow } from './pages/ArtisanPanels';
import { ImprovementHomes } from './FoundationsNotes'; // the Foundations audit, 8 Dec 2026
import { useGame } from './useGame';

const HOLDER_LABEL: Record<GlyphHolder, string> = { weapon: 'Weapon', robe: 'Robe', treasure: 'Treasure', axe: 'Axe', pickaxe: 'Pickaxe', sickle: 'Sickle', leash: 'Leash', board: 'Divining board', hoe: 'Spirit hoe', stylus: 'Stylus', rod: 'Fishing rod' };
const isTool = (h: GlyphHolder): h is GatherToolKind => isGatherTool(h as ToolKind);
const TOOL_WORK: Partial<Record<GlyphHolder, string>> = { axe: 'woodcutting', pickaxe: 'mining', sickle: 'herb gathering', leash: 'beast taming', board: 'divination', hoe: 'spirit farming', stylus: 'enchanting', rod: 'fishing' };

/** The sockets of each gear slot and gathering tool, and the glyphs you hold that fit them (data/enchanting.ts). */
export function EnchantingPanel() {
  const game = useGame();
  const sockets = socketCount(game.state);
  return (
    <section className="panel col mb-4 jump-target" tabIndex={-1} id="ench-sockets">
      <h2 className="h3">Sockets</h2>
      <p className="muted text-sm">
        Each gear slot and gathering tool has {sockets} sockets{sockets < 3 ? `, and a third at Enchanting ${THIRD_SOCKET_LEVEL}` : ''}. A glyph
        stays where you set it, whatever you wear or hold there, and one of each kind goes in each. Setting a glyph over another loses the old one.
      </p>
      {/* The piece's or the slot's, slot by slot (the Foundations audit, 8 Dec 2026). */}
      <ImprovementHomes />
      {[
        { label: 'Gear', holders: GLYPH_HOLDERS.filter((h) => !isTool(h)) },
        { label: 'Gathering tools', holders: GLYPH_HOLDERS.filter(isTool) },
      ].map((group) => (
        <div key={group.label} className="col" style={{ gap: 6 }}>
          <span className="faint text-xs">{group.label}</span>
          <div className="row wrap" style={{ alignItems: 'stretch' }}>
            {group.holders.map((holder) => (
              <HolderSockets key={holder} holder={holder} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function HolderSockets({ holder }: { holder: GlyphHolder }) {
  const game = useGame();
  const s = game.state;
  const set = slotGlyphs(s, holder);
  const held = Object.keys(s.bank)
    .filter((id) => {
      const slot = ITEMS[id]?.glyph?.slot;
      return (slot === holder || (slot === 'tool' && isTool(holder))) && itemCount(s, id) > 0;
    })
    .sort((a, b) => ITEMS[b].glyph!.grade - ITEMS[a].glyph!.grade || compareItems(a, b));
  return (
    <div className="card col" style={{ flex: 1, minWidth: 200, gap: 8 }}>
      <strong>{HOLDER_LABEL[holder]}</strong>
      {set.map((id, i) => (
        <Socket key={i} holder={holder} index={i} current={id} held={held} />
      ))}
    </div>
  );
}

function Socket({ holder, index, current, held }: { holder: GlyphHolder; index: number; current: string | null; held: string[] }) {
  const game = useGame();
  const s = game.state;
  const fits = held.filter((id) => !inscribeBlocker(s, holder, index, id));
  const [pick, setPick] = useState('');
  const chosen = fits.includes(pick) ? pick : (fits[0] ?? '');
  const set = () => {
    game.inscribeGlyph(holder, index, chosen);
    setPick('');
  };
  return (
    <div className="col" style={{ gap: 4, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
      <span className="faint text-xs">Socket {index + 1}</span>
      {current ? (
        <>
          <span>
            {ITEMS[current].icon} {ITEMS[current].name}
          </span>
          {ITEMS[current].glyph!.slot === 'tool' ? (
            // Not a bonus to every craft, as the plain list would read: this tool's work alone.
            <span className="jade text-xs">
              +{ITEMS[current].glyph!.modifiers[0].value}% {isTool(holder) ? toolBonusNames(holder)[ITEMS[current].glyph!.modifiers[0].key === 'skillSpeedPct' ? 0 : 1] : ''} at {TOOL_WORK[holder]}
            </span>
          ) : (
            <ModifierList modifiers={ITEMS[current].glyph!.modifiers} />
          )}
        </>
      ) : (
        <span className="faint">Empty</span>
      )}
      {fits.length > 0 ? (
        <>
        <div className="row wrap" style={{ gap: 4 }}>
          <select aria-label={`Glyph for ${holder} socket ${index + 1}`} value={chosen} onChange={(e) => setPick(e.target.value)}>
            {fits.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id].name} ({itemCount(s, id)})
              </option>
            ))}
          </select>
          {current ? (
            <ConfirmButton className="small" question={`On your ${HOLDER_LABEL[holder].toLowerCase()}, socket ${index + 1}: set the ${ITEMS[chosen]?.name} over the ${ITEMS[current].name}? The old glyph is lost.`} confirm="Set it" onConfirm={set}>
              Set over
            </ConfirmButton>
          ) : (
            <button className="small" onClick={set}>
              Set glyph
            </button>
          )}
        </div>
        {/* What the chosen glyph adds, before it is set (as the formation and puppet pages show theirs). */}
        {chosen && ITEMS[chosen]?.glyph && (
          <div className="col" style={{ gap: 2 }} aria-label={`What ${ITEMS[chosen].name} would add`}>
            <span className="faint text-xs">{current ? 'Set here, it would add instead' : 'Set here, it would add'}</span>
            {ITEMS[chosen].glyph!.slot === 'tool' ? (
              <span className="jade text-xs">
                +{ITEMS[chosen].glyph!.modifiers[0].value}% {isTool(holder) ? toolBonusNames(holder)[ITEMS[chosen].glyph!.modifiers[0].key === 'skillSpeedPct' ? 0 : 1] : ''} at {TOOL_WORK[holder]}
              </span>
            ) : (
              <ModifierList modifiers={ITEMS[chosen].glyph!.modifiers} />
            )}
          </div>
        )}
        </>
      ) : (
        <span className="faint text-xs">{held.length ? 'No glyph you hold fits here.' : `Inscribe a ${isTool(holder) ? 'tool' : holder} glyph to fill it.`}</span>
      )}
    </div>
  );
}

/** A gathering page's tool rack: the axe, pickaxe or sickle in hand, and what it and its glyphs add here. */
export function GatherToolPanel({ skill }: { skill: SkillId }) {
  const game = useGame();
  const kind = GATHER_TOOLS[skill]!;
  const b = gatherToolBonus(game.state, skill);
  return (
    <section className="panel col mb-4">
      <h2 className="h3">Tool</h2>
      <ToolRow kind={kind} />
      {b.speedPct > 0 || b.yieldPct > 0 ? (
        <span className="faint text-xs">
          {slotGlyphs(game.state, kind).some(Boolean) ? 'With its glyphs, here' : 'Here'}: <span className="jade">{toolBonusWords(kind, b.speedPct, b.yieldPct)}</span>.
        </span>
      ) : (
        <span className="faint text-xs">A {kind} is forged at the anvil (Artifact Forging). Glyphs set into it on the Enchanting page help this work alone.</span>
      )}
    </section>
  );
}
