import { useScrollCue } from './useScrollCue';
import { useId, useRef, useState, type CSSProperties, type ReactNode, type SelectHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import { ITEMS } from '../data/items';
import { gradeInfo } from '../data/grades';
import { ELEMENT_INFO } from '../data/roots';
import type { Element, SupremeGrade, TechniqueGrade } from '../data/types';
import { headerArt, headerFocus } from './art/gameArt';
import { PAGE_SEAL } from './han';
import { useOpenGuide, usePageKey } from './pageKey';
import { GUIDE_PAGE_OF } from '../wiki/guideIndex';
import { describeLayered, describeModifier, fmt } from './format';
import { LAYERED } from '../engine/modifiers';
import { useDialogFocus } from './useDialogFocus';
import { DraftNumber } from './DraftNumber';
import { costIds } from '../engine/systems/inventory';
import { ItemName } from './ItemTip';
import { CloseMark } from './CloseMark';
import { PageGlyph } from './art/Art';
import { useSettings } from '../platform/settings';
import type { NotReady } from '../engine/systems/beforeYouGo';

/**
 * `trail`: a paler copy of the fill that follows it down a moment later, so a hit shows how much it
 * took before the bar settles — for the bars where each hit matters (a fight, a tribulation).
 */
export function Bar(props: { value: number; max: number; kind?: 'hp' | 'qi' | 'gold' | 'violet'; label?: ReactNode; tall?: boolean; ariaLabel?: string; trail?: boolean }) {
  const ratio = props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0;
  // Smooth between the game's updates (layout.css, .bar > .fill), with two exceptions (a review,
  // 2026-11-10). A progress bar that has just come round, full to empty, jumps there instead of
  // sweeping backwards across the bar; and vitality or qi falling drops at once, the pale trail
  // following, while rising they fill more slowly.
  const prev = useRef(ratio);
  const vital = props.kind === 'hp' || props.kind === 'qi';
  const motion = ratio < prev.current - 0.5 && !vital && !props.trail ? 'snap' : vital && ratio < prev.current ? 'falling' : '';
  prev.current = ratio;
  // A progressbar must have a name. When the visible label is plain text it serves as one; a bar with no name at all
  // is decoration beside text that already says the same thing, so it stays out of the accessibility tree.
  const name = props.ariaLabel ?? (typeof props.label === 'string' ? props.label : undefined);
  return (
    <div
      className={`bar ${props.kind ?? ''} ${props.tall ? 'tall' : ''} ${motion}`}
      role={name ? 'progressbar' : undefined}
      aria-valuemin={name ? 0 : undefined}
      aria-valuemax={name ? 100 : undefined}
      aria-valuenow={name ? Math.floor(ratio * 100 + 1e-7) : undefined}
      aria-label={name}
    >
      {/* Scaled, not resized: the same look, moved by the compositor instead of a layout each frame. */}
      {props.trail && <div className="trail" style={{ transform: `scaleX(${ratio})` }} />}
      <div className="fill" style={{ transform: `scaleX(${ratio})` }} />
      {props.label !== undefined && <div className="label">{props.label}</div>}
    </div>
  );
}


/**
 * `wide` is for a dialog that holds a whole place rather than a question — a town's market, the
 * almanac. `art` makes it a scene: the painting (the town's region) fills a wide frame at full
 * strength, and the dialog is a narrower column down one side of it, so a town opened from the map
 * looks like somewhere rather than a form. It was once a faint wash behind a full-width dialog,
 * which hid most of the painting behind the panels and scrolled the rest away.
 */
/** How long a dialog takes to step back when closed (layout.css, modal-out). */
const MODAL_CLOSE_MS = 140;

export function Modal(props: {
  title: string;
  onClose?: () => void;
  children: ReactNode;
  wide?: boolean;
  art?: string;
  /** Where the painting's subject is (CSS object-position), so a phone's narrow band keeps it in view. */
  artFocus?: string;
  /** Two brushed characters stamped beside the title (src/ui/han.ts). Decoration: the title says it. */
  seal?: string;
  /** Lettered across the painting's corner, as a scroll is titled: the place's name, brushed and in English. */
  lettering?: { han: string; name: string };
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();
  // Closed from its own ✕, the backdrop or Escape, a dialog steps back before it goes, as it rose to
  // come (layout.css, .closing). A dialog its page closes for it still goes at once.
  const [closing, setClosing] = useState(false);
  const onClose = props.onClose;
  const close = onClose
    ? () => {
        if (closing) return;
        const still = document.documentElement.dataset.motion === 'reduced' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (still) return onClose();
        setClosing(true);
        // Back to itself afterwards, for a dialog whose close does not take it away (a step back).
        setTimeout(() => {
          onClose();
          setClosing(false);
        }, MODAL_CLOSE_MS);
      }
    : undefined;
  useDialogFocus(dialog, close);

  const body = (
    <div
      className={`modal panel ${props.wide && !props.art ? 'modal-wide' : ''} ${props.art ? 'has-art' : ''} ${closing ? 'closing' : ''}`}
      ref={dialog}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="spread">
        <div className="modal-title">
          {props.seal && (
            <span className="modal-seal" aria-hidden="true">
              <span className="han">{props.seal}</span>
            </span>
          )}
          <h2 id={titleId}>{props.title}</h2>
        </div>
        {close && (
          <button className="small" onClick={close} aria-label="Close">
            <CloseMark />
          </button>
        )}
      </div>
      {/* The list scrolls inside the frame, not the frame itself: the frame's theme wash (themes.css)
          is laid over the frame, and when the frame scrolled it covered only the first screen of a
          long list, and Moonlit Indigo stopped halfway down the away report (9thsliceofpie). */}
      <div className="modal-body">{props.children}</div>
    </div>
  );

  // Drawn at the top of the page, not where it was asked for: a dialog opened inside a panel that
  // makes a layer of its own (an animation, a wash, a sticky header) was trapped in that layer, and
  // the Martial Stage's challenge sheet came up under the panel below it (Fĕ̈r, on Edge).
  return createPortal(
    <div
      className={`modal-backdrop ${closing ? 'closing' : ''}`}
      /* a11y: convenience only. Escape closes this dialog, focus is trapped inside it and restored
         on the way out, and there is a labelled Close button — so clicking the backdrop is never
         the only way out. */
      onClick={close}
    >
      {props.art ? (
        // The painting is scenery, not part of the dialog: clicking it neither closes nor focuses.
        <div className="modal-stage" onClick={(e) => e.stopPropagation()}>
          <img className="modal-art" src={props.art} alt="" aria-hidden="true" style={props.artFocus ? { objectPosition: props.artFocus } : undefined} />
          {props.lettering && (
            <span className="modal-lettering" aria-hidden="true">
              <span className="han">{props.lettering.han}</span>
              <span className="modal-lettering-name">{props.lettering.name}</span>
            </span>
          )}
          {body}
        </div>
      ) : (
        body
      )}
    </div>,
    document.body,
  );
}

/**
 * A button that asks before doing something irreversible.
 *
 * This exists instead of window.confirm because a browser may suppress native dialogs, and a
 * suppressed confirm() silently returns false: the button then appears to do nothing at all, with
 * no way for the player to tell that anything was refused. It also reuses the game's own Modal,
 * which traps focus, closes on Escape and hands focus back.
 */
export function ConfirmButton(props: {
  question: ReactNode;
  confirm: string;
  onConfirm: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  title?: string;
}) {
  const [asking, setAsking] = useState(false);
  // One press acts once: a double tap, or a press landing as the dialog closes, never runs it twice.
  const fired = useRef(false);
  const { question, confirm, onConfirm, children, ...rest } = props;
  return (
    <>
      <button
        {...rest}
        onClick={() => {
          fired.current = false;
          setAsking(true);
        }}
      >
        {children}
      </button>
      {asking && (
        <Modal title={confirm} onClose={() => setAsking(false)}>
          {/* Titled with what it does ("Give it up"), never a bare yes-or-no question: the title alone
              says which action is waiting (UI audit 2026-12-01). The question below names what it touches. */}
          <div>{question}</div>
          {/* Cancel first and focused, the action after it: a second press of the button that asked
              never lands on the action, and the order holds when the two wrap (finding 1). */}
          <div className="row wrap confirm-row">
            <button data-autofocus onClick={() => setAsking(false)}>Cancel</button>
            <button
              className="primary"
              // What asked has since become unavailable (busy, or no longer allowed): it cannot be confirmed.
              disabled={props.disabled}
              onClick={() => {
                if (fired.current || props.disabled) return;
                fired.current = true;
                setAsking(false);
                onConfirm();
              }}
            >
              {confirm}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** What is not ready, each with what going anyway costs (systems/beforeYouGo.ts). Nothing when all is ready. */
export function NotReadyList({ lines }: { lines: NotReady[] }) {
  if (!lines.length) return null;
  return (
    <ul className="ready-list">
      {lines.map((l) => (
        <li key={l.text}>
          {l.text} <span className="faint">Going now: {l.cost}.</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * A step you cannot take back (roadmap stage 59, systems/beforeYouGo.ts): pressed with everything
 * ready, it goes at once; otherwise one short list of what is not ready and what going anyway costs,
 * with Cancel first. The list is read at the press, so it is never stale, and a setting turns it off.
 */
export function ReadyButton(props: {
  lines: () => NotReady[];
  go: string;
  onGo: () => void;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  title?: string;
  style?: CSSProperties;
}) {
  const [asking, setAsking] = useState<NotReady[] | null>(null);
  const fired = useRef(false);
  const { readyList } = useSettings();
  const { lines, go, onGo, children, ...rest } = props;
  return (
    <>
      <button
        {...rest}
        onClick={() => {
          fired.current = false;
          const list = readyList ? lines() : [];
          if (list.length) setAsking(list);
          else onGo();
        }}
      >
        {children}
      </button>
      {asking && (
        <Modal title="Not ready yet" onClose={() => setAsking(null)}>
          <NotReadyList lines={asking} />
          <div className="faint text-xs">This list can be switched off in Settings, under Guidance.</div>
          <div className="row wrap confirm-row">
            <button data-autofocus onClick={() => setAsking(null)}>Wait</button>
            <button
              className="primary"
              disabled={props.disabled}
              onClick={() => {
                if (fired.current || props.disabled) return;
                fired.current = true;
                setAsking(null);
                onGo();
              }}
            >
              {go}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/**
 * Picking how many: a slider from 1 to all you hold, and a number box beside it for an exact count.
 * The two stay in step; a count typed past either end is held to it. Used wherever goods are sold
 * (the market's Sell side, the auction house's consignment).
 */
/**
 * A drop-down list whose labels hold still while it is open. Lists that show how many you hold
 * ("Spirit Rabbit Stew (12)") change their labels every second as you eat, gather or craft, and a
 * phone rebuilds its open picker each time, so it jumped under your thumb (Aprix, Android). While
 * the list has focus it shows what it showed when you opened it; it catches up when you leave it.
 */
export function SteadySelect(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const [held, setHeld] = useState<ReactNode | null>(null);
  return (
    <select
      {...props}
      onFocus={(e) => {
        setHeld(props.children);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setHeld(null);
        props.onBlur?.(e);
      }}
    >
      {held ?? props.children}
    </select>
  );
}

export function AmountSlider(props: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  const id = useId();
  const max = Math.max(1, Math.floor(props.max));
  const clamp = (n: number) => Math.max(1, Math.min(max, Math.floor(Number.isFinite(n) ? n : 1)));
  const value = clamp(props.value);
  return (
    <div className="amount-slider">
      <label htmlFor={id} className="sr-only">
        {props.label}
      </label>
      <input
        id={id}
        type="range"
        min={1}
        max={max}
        step={1}
        value={value}
        onChange={(e) => props.onChange(clamp(Number(e.target.value)))}
      />
      {/* Typed freely and read when you leave it (ui/DraftNumber.tsx): emptying it no longer puts 1 back under the caret. */}
      <DraftNumber className="amount-slider-count" aria-label={`${props.label}, exact`} min={1} max={max} live value={value} onCommit={props.onChange} />
      <span className="faint text-xs">of {max.toLocaleString()}</span>
    </div>
  );
}

export function ItemQty(props: { itemId: string; qty: number; have?: number }) {
  const def = ITEMS[props.itemId];
  const short = props.have !== undefined && props.have < props.qty;
  return (
    <span className={`item-qty ${short ? 'short' : ''}`}>
      <span aria-hidden="true">{def?.icon ?? '❔'}</span>
      {/* Its card on hover: where it comes from and what else wants it. Not a tab stop of its own,
          since most of these sit inside a recipe card that is already a button. */}
      <span>
        {props.qty}× <ItemName id={props.itemId} focusable={false} />
      </span>
      {/* A cost in pills takes any grade the furnace turned out (engine/systems/inventory.ts, payCost),
          and the count beside it counts them all. */}
      {props.have !== undefined && costIds(props.itemId).length > 1 && <span className="faint text-xs">any grade</span>}
      {props.have !== undefined && <span className="faint">({fmt(props.have)})</span>}
    </span>
  );
}

export function GradeTag({ grade }: { grade: TechniqueGrade | SupremeGrade }) {
  const info = gradeInfo(grade);
  return (
    <span className="tag" style={{ color: info.color, borderColor: info.color }}>
      {info.name}
    </span>
  );
}

export function ElementTag({ element }: { element: Element | null }) {
  if (!element) return <span className="tag">Neutral</span>;
  const info = ELEMENT_INFO[element];
  return (
    <span className="tag" style={{ color: info.color, borderColor: info.color }}>
      {info.icon} {info.name}
    </span>
  );
}

/**
 * Content that only appears from a given detail level up.
 *
 * `level` is the lowest level that shows it: 2 for "Standard and Full", 3 for "Full only". This
 * renders a wrapper with the class on it rather than dropping the children, so the decision stays
 * in CSS and one stylesheet rule governs the whole interface — including the fifty-odd places that
 * carry the class directly instead of using this component.
 *
 * Use the class on an element you already have wherever you can; use this when you would otherwise
 * have to invent a wrapper's layout as well.
 */
export function Detail(props: { level: 2 | 3; children: ReactNode; as?: 'div' | 'span'; className?: string }) {
  const Tag = props.as ?? 'div';
  return <Tag className={`detail-${props.level} ${props.className ?? ''}`}>{props.children}</Tag>;
}

/**
 * A list of modifiers, as sentences.
 *
 * Gated here rather than at each of its fifty-two call sites. This is the deepest numeric content
 * in the game — "+4.5% qi from the Azure Cloud Sect's third hall" — and it is exactly what the
 * Simple interface is for getting rid of. Hiding it here means a new page written next year is
 * covered without its author having to know this setting exists.
 */
/**
 * A list of bonuses. `layered` for a source in a layer of its own (engine/modifiers.ts): its rates
 * multiply every other bonus and read as ×1.20; its flat numbers and chances still add.
 */
export function ModifierList({ modifiers, layered = false }: { modifiers: { key: string; value: number }[]; layered?: boolean }) {
  if (!modifiers.length) return null;
  return (
    <ul className="mod-list detail-2">
      {modifiers.map((m, i) => (
        <li key={i} className={m.value < 0 ? 'danger-text' : 'jade'}>
          {layered && LAYERED.has(m.key as never) ? describeLayered(m.key, m.value) : describeModifier(m.key, m.value)}
        </li>
      ))}
    </ul>
  );
}

/**
 * The top of a page: its painting (art/headers, one per page and profession), its seal, its title.
 *
 * The painting is a wide band with the title laid over its quiet left third, darkened there so the
 * words always sit on ink; the seal is the page's name in two brushed characters (src/ui/han.ts).
 * Without a painting the band is plain lacquer, and without a seal the page's own icon stands in.
 *
 * `emblem` keeps the page's icon beside the seal, for the pages whose icon says something the seal
 * cannot: the realm you are in, the sect you belong to.
 */
export function PageHeader(props: { icon: ReactNode; title: string; subtitle?: ReactNode; children?: ReactNode; emblem?: boolean; fallbackArt?: string; fallbackFocus?: string }) {
  const key = usePageKey();
  const openGuide = useOpenGuide();
  // A page with a section in the Guide (src/wiki/byPage.tsx) offers a way to it.
  const guide = key && openGuide && GUIDE_PAGE_OF[key] ? () => openGuide(key) : null;
  const own = key ? headerArt(key) : undefined;
  const art = key ? own ?? props.fallbackArt : undefined;
  // A stand-in painting has its subject at its own height, not at the page's.
  const focus = !own && props.fallbackFocus ? `60% ${props.fallbackFocus}` : headerFocus(key ?? '');
  const seal = key ? PAGE_SEAL[key] : undefined;
  return (
    // data-bleed: runs out through the page's padding to its edges, on purpose (e2e/overflow.spec.ts).
    <header className={`page-banner ${art ? 'has-art' : ''}`} data-bleed>
      {art && <img className="page-banner-art" src={art} alt="" aria-hidden="true" style={{ objectPosition: focus }} />}
      <div className="page-banner-body">
        {seal && (
          <span className="page-seal" aria-hidden="true">
            <span className="han">{seal}</span>
          </span>
        )}
        {(!seal || props.emblem) && <span className="page-icon">{props.icon}</span>}
        <div className="page-banner-title">
          <h1>{props.title}</h1>
          {props.subtitle && <div className="page-banner-sub">{props.subtitle}</div>}
        </div>
        {(props.children || guide) && (
          <div className="page-banner-tools">
            {props.children}
            {guide && (
              <button className="small" onClick={guide} aria-label="Guide to this page">
                Guide
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

/**
 * A small clock after a countdown that runs on real time: the clock on the wall, whether you are
 * playing or not, rather than the world's own days. Only a few things do (secret realms, the world
 * boss, opportunities fading, the daily reset), and a player found it hard to tell which.
 */
export function RealClock() {
  return (
    <span className="real-clock" role="img" aria-label="real time" title="Real time: the clock on your wall, whether you are playing or not, not the world's own days.">
      <PageGlyph name="clock" size={13} />
    </span>
  );
}

/** A page's tabs, as the Treasures page has them (the hook that remembers the open one is in usePageTab.ts). */
export function PageTabs<T extends string>({ label, tabs, value, onChange }: { label: string; tabs: readonly (readonly [T, ReactNode])[]; value: T; onChange: (t: T) => void }) {
  const cue = useScrollCue<HTMLDivElement>();
  return (
    <div className="tabs" role="tablist" aria-label={label} ref={cue}>
      {tabs.map(([id, text]) => (
        <button key={id} role="tab" aria-selected={value === id} className={value === id ? 'active' : ''} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

/**
 * Pill toxicity, read at a glance (a player, 2026-11-21): a green accent with the word and the number,
 * never the colour alone. `limit` adds "of" your limit; over it, the warning colour says so too.
 */
export function ToxicityTag({ value, limit, prefix = '+' }: { value: number; limit?: number; prefix?: string }) {
  const over = limit !== undefined && value > limit;
  const shown = Number.isInteger(value) ? value.toLocaleString() : value.toFixed(1);
  return (
    <span className={`tox-tag${over ? ' over' : ''}`}>
      <span aria-hidden>☣</span> Toxicity {prefix}
      {shown}
      {limit !== undefined ? ` / ${limit.toLocaleString()}` : ''}
      {over ? ' (over the limit)' : ''}
    </span>
  );
}
