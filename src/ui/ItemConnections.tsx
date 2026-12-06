import type { ReactNode } from 'react';
import { USE_EFFECT_WORDS, usableSources, type ItemUse, type UsableSource } from '../engine/systems/codex';
import { itemCount } from '../engine/systems/inventory';
import { isUnlocked } from '../engine/systems/tutorial';
import { setReturnTrip } from './returnTrip';
import { useGo } from './go';
import { useGame } from './useGame';

/**
 * Where an item comes from and what it is for, one line each, with a way there (the connections
 * audit, 2026-11-30). The Codex and the Storage Ring both show these, so they agree.
 *
 * A source says which of three things it is. Go: you can do it now. Look: you can get there, but not
 * do it yet (a recipe you lack the inputs for, a shelf you cannot pay for yet), and why. No button:
 * something stands in the way (a page not opened, a rank, a sect you are not in), and what it is.
 * A use names its verb and what happens to the item; following it never spends anything.
 */

/** How many lines a list shows before folding the rest away. */
const SHOWN = 3;

/** Where Go from a source line comes back to: the page and card it was pressed on. */
export interface SourceBack {
  label: string;
  page: string;
}

export function SourceLines({ id, shown = SHOWN, titled = true, back }: { id: string; shown?: number; titled?: boolean; back?: SourceBack }) {
  const s = useGame().state;
  const lines = usableSources(s, id);
  return <Folded title={titled ? 'Comes from' : null} noun={['place', 'places']} shown={shown} items={lines.map((src) => <SourceRow key={src.text} src={src} id={id} back={back} />)} />;
}

export function UseLines({ uses, here, shown = SHOWN, titled = true }: { uses: ItemUse[]; here?: string; shown?: number; titled?: boolean }) {
  return <Folded title={titled ? 'Used for' : null} noun={['use', 'uses']} shown={shown} items={uses.map((u) => <UseRow key={u.text} use={u} here={here} />)} />;
}

function Folded({ title, noun, items, shown }: { title: string | null; noun: [string, string]; items: ReactNode[]; shown: number }) {
  if (items.length === 0) return null;
  const rest = items.length - shown;
  return (
    <div className="col" style={{ gap: 2 }}>
      {title && <span className="faint text-xs">{title}</span>}
      {items.slice(0, shown)}
      {rest > 0 && (
        <details>
          <summary className="faint text-xs" style={{ cursor: 'pointer' }}>
            {rest} more {rest === 1 ? noun[0] : noun[1]}
          </summary>
          <div className="col" style={{ gap: 2 }}>
            {items.slice(shown)}
          </div>
        </details>
      )}
    </div>
  );
}

function SourceRow({ src, id, back }: { src: UsableSource; id: string; back?: SourceBack }) {
  const go = useGo();
  const s = useGame().state;
  // Go sets the way back, as the breakthrough panel and the queue do (idle audit, Phase 3 row 7):
  // a bar to return to this card once one more is held.
  const follow = (to: string) => {
    if (back) setReturnTrip({ label: back.label, page: back.page, focus: `item:${id}`, itemId: id, need: itemCount(s, id) + 1 });
    go(to, src.focus);
  };
  const to = src.to ?? src.page;
  const note = src.ok ? (src.now === false ? src.wait : undefined) : src.why;
  return (
    <span className="spread text-xs" style={{ gap: 6, alignItems: 'flex-start' }}>
      <span className="col" style={{ gap: 0 }}>
        <span className="muted">
          {src.text}
          {src.chance && <span className="faint"> (a chance)</span>}
        </span>
        {note && <span className="faint">{note}</span>}
      </span>
      {src.ok && to && (
        <button className="small" onClick={() => follow(to)} title={src.now === false ? `Look: ${src.wait ?? 'not yet'}` : 'Go there'}>
          {src.now === false ? 'Look' : 'Go'}
        </button>
      )}
    </span>
  );
}

function UseRow({ use, here }: { use: ItemUse; here?: string }) {
  const s = useGame().state;
  const go = useGo();
  const page = use.page;
  const unlocked = !!page && isUnlocked(s, page.startsWith('skill:') ? page : page.split(':')[0]);
  const open = unlocked && page !== here;
  // Uses are listed before their page opens, so say why there is no Go (as a source does).
  const shut = !!page && !unlocked;
  return (
    <span className="spread text-xs" style={{ gap: 6, alignItems: 'flex-start' }}>
      <span className="col" style={{ gap: 0 }}>
        <span className="muted">
          {use.verb && <strong>{use.verb}: </strong>}
          {use.text}
          <span className="faint"> · {USE_EFFECT_WORDS[use.spends ?? 'spent']}</span>
        </span>
        {shut && <span className="faint">A page you have not opened yet</span>}
      </span>
      {open && (
        <button className="small" onClick={() => go(use.to ?? page!, use.focus)} title="Opens the page; nothing is used until you choose there">
          Go
        </button>
      )}
    </span>
  );
}
