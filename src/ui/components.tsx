import { useId, useRef, useState, type ReactNode } from 'react';
import { ITEMS } from '../data/items';
import { GRADE_INFO } from '../data/manuals';
import { ELEMENT_INFO } from '../data/roots';
import type { Element, TechniqueGrade } from '../data/types';
import { CloudDivider } from './art/Art';
import { describeModifier, fmt } from './format';
import { useDialogFocus } from './useDialogFocus';

/**
 * `trail`: a paler copy of the fill that follows it down a moment later, so a hit shows how much it
 * took before the bar settles — for the bars where each hit matters (a fight, a tribulation).
 */
export function Bar(props: { value: number; max: number; kind?: 'hp' | 'qi' | 'gold' | 'violet'; label?: ReactNode; tall?: boolean; ariaLabel?: string; trail?: boolean }) {
  const ratio = props.max > 0 ? Math.max(0, Math.min(1, props.value / props.max)) : 0;
  // A progressbar must have a name. When the visible label is plain text it serves as one; a bar with no name at all
  // is decoration beside text that already says the same thing, so it stays out of the accessibility tree.
  const name = props.ariaLabel ?? (typeof props.label === 'string' ? props.label : undefined);
  return (
    <div
      className={`bar ${props.kind ?? ''} ${props.tall ? 'tall' : ''}`}
      role={name ? 'progressbar' : undefined}
      aria-valuemin={name ? 0 : undefined}
      aria-valuemax={name ? 100 : undefined}
      aria-valuenow={name ? Math.round(ratio * 100) : undefined}
      aria-label={name}
    >
      {props.trail && <div className="trail" style={{ width: `${ratio * 100}%` }} />}
      <div className="fill" style={{ width: `${ratio * 100}%` }} />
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
export function Modal(props: { title: string; onClose?: () => void; children: ReactNode; wide?: boolean; art?: string }) {
  const dialog = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useDialogFocus(dialog, props.onClose);

  const body = (
    <div
      className={`modal panel ${props.wide && !props.art ? 'modal-wide' : ''} ${props.art ? 'has-art' : ''}`}
      ref={dialog}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="spread">
        <h2 id={titleId}>{props.title}</h2>
        {props.onClose && (
          <button className="small" onClick={props.onClose} aria-label="Close">
            ✕
          </button>
        )}
      </div>
      {props.children}
    </div>
  );

  return (
    <div
      className="modal-backdrop"
      /* a11y: convenience only. Escape closes this dialog, focus is trapped inside it and restored
         on the way out, and there is a labelled Close button — so clicking the backdrop is never
         the only way out. */
      onClick={props.onClose}
    >
      {props.art ? (
        // The painting is scenery, not part of the dialog: clicking it neither closes nor focuses.
        <div className="modal-stage" onClick={(e) => e.stopPropagation()}>
          <img className="modal-art" src={props.art} alt="" aria-hidden="true" />
          {body}
        </div>
      ) : (
        body
      )}
    </div>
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
  const { question, confirm, onConfirm, children, ...rest } = props;
  return (
    <>
      <button {...rest} onClick={() => setAsking(true)}>
        {children}
      </button>
      {asking && (
        <Modal title="Are you sure?" onClose={() => setAsking(false)}>
          <div>{question}</div>
          <div className="row wrap">
            <button onClick={() => setAsking(false)}>Cancel</button>
            <button
              className="primary"
              onClick={() => {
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

export function ItemQty(props: { itemId: string; qty: number; have?: number }) {
  const def = ITEMS[props.itemId];
  const short = props.have !== undefined && props.have < props.qty;
  return (
    <span className={`item-qty ${short ? 'short' : ''}`} title={def?.description}>
      <span aria-hidden="true">{def?.icon ?? '❔'}</span>
      <span>
        {props.qty}× {def?.name ?? props.itemId}
      </span>
      {props.have !== undefined && <span className="faint">({fmt(props.have)})</span>}
    </span>
  );
}

export function GradeTag({ grade }: { grade: TechniqueGrade }) {
  const info = GRADE_INFO[grade];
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
export function ModifierList({ modifiers }: { modifiers: { key: string; value: number }[] }) {
  if (!modifiers.length) return null;
  return (
    <ul className="mod-list detail-2">
      {modifiers.map((m, i) => (
        <li key={i} className={m.value < 0 ? 'danger-text' : 'jade'}>
          {describeModifier(m.key, m.value)}
        </li>
      ))}
    </ul>
  );
}

export function PageHeader(props: { icon: ReactNode; title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <>
      <div className="page-header">
        <div className="row">
          <span className="page-icon">{props.icon}</span>
          <div>
            <h1>{props.title}</h1>
            {props.subtitle && <div className="muted">{props.subtitle}</div>}
          </div>
        </div>
        {props.children}
      </div>
      <CloudDivider />
    </>
  );
}
