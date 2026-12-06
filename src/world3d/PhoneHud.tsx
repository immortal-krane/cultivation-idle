import { useId, useRef, type ReactNode } from 'react';
import { Bar } from '../ui/components';
import { fmtBar } from '../ui/format';
import { useDialogFocus } from '../ui/useDialogFocus';

/**
 * The top of the walk (WalkMode.tsx), on a phone and (with its region and weather always shown) on a computer: where you are and how you stand in one small card
 * at the top left, and the corner map with one menu button beside it at the top right. Everything
 * else waits behind the card's name (the region, the hour and weather, today's caches and
 * travellers) or in the menu (the controls, the drawing, Leave), so the middle of the screen is the
 * world's. A warning (heaven's storm, the weather turned violent, little vitality left) shows on
 * the card whether it is open or not.
 */
export function WalkCard({ titleId, title, region, weather, open, onToggle, hp, maxHp, qi, maxQi, soul, alerts, children }: {
  titleId: string;
  title: string;
  /** Shown under the name whether the card is open or not (a computer's card): the region. */
  region?: ReactNode;
  /** And the weather, on its own short line under the bars. */
  weather?: string;
  open: boolean;
  onToggle: () => void;
  hp: number;
  maxHp: number;
  qi: number;
  maxQi: number;
  /** The soul path's Soul Energy, when it is yours. */
  soul?: { value: number; max: number };
  /** Said even with the card folded. */
  alerts: string[];
  /** What the card unfolds: the region, the hour and weather, today's finds. */
  children: ReactNode;
}) {
  const detailsId = useId();
  return (
    <section className="walk-card" aria-labelledby={titleId}>
      <h2 id={titleId} className="walk-card-title">
        <button type="button" className="walk-card-toggle" aria-expanded={open} aria-controls={detailsId} onClick={onToggle}>
          <span className="walk-card-name">{title}</span>
          <svg className="walk-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </h2>
      {region}
      <div className="walk-card-vitals">
        <span className="walk-card-key" aria-hidden="true">HP</span>
        <Bar kind="hp" value={hp} max={maxHp} label={`${fmtBar(hp)} / ${fmtBar(maxHp)}`} ariaLabel="Health" />
        <span className="walk-card-key" aria-hidden="true">Qi</span>
        <Bar kind="qi" value={qi} max={maxQi} label={fmtBar(qi)} ariaLabel="Qi" />
        {soul && (
          <>
            <span className="walk-card-key" aria-hidden="true">Soul</span>
            <Bar kind="violet" value={soul.value} max={soul.max} label={`${Math.floor(soul.value)}`} ariaLabel="Soul Energy" />
          </>
        )}
      </div>
      {weather && (
        <p className="walk-card-weather">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M2 6.5h9M4 9.5h10M2 12.5h8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          {weather}
        </p>
      )}
      {alerts.length > 0 && (
        <p className="walk-card-alert" role="status">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 1.5 15 14H1Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M8 6v3.6M8 11.4v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {alerts.join(' · ')}
        </p>
      )}
      <div id={detailsId} className="walk-card-details" hidden={!open}>
        {children}
      </div>
    </section>
  );
}

/** The menu button beside the corner map: its three dots, and whether its list is open. */
export function MenuButton({ open, controls, onOpen }: { open: boolean; controls: string; onOpen: () => void }) {
  return (
    <button type="button" className="walk-menu-button" aria-label="Menu" aria-expanded={open} aria-controls={controls} onClick={onOpen}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
        <circle cx="4" cy="10" r="1.8" fill="currentColor" />
        <circle cx="10" cy="10" r="1.8" fill="currentColor" />
        <circle cx="16" cy="10" r="1.8" fill="currentColor" />
      </svg>
    </button>
  );
}

/**
 * The menu's list, over a clear sheet that takes the tap outside it (so that tap closes the menu and
 * neither strikes nor turns the camera). Escape closes it, and focus goes back to the button.
 */
export function WalkMenu({ id, onClose, leave, children }: {
  id: string;
  onClose: () => void;
  /** Leave as it means here: its words, what it does, and the warning after a first press. */
  leave: { label: string; hint: string; note: string | null; onLeave: () => void };
  /** The controls and the drawing's switch. */
  children: ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  useDialogFocus(sheet, onClose, true, { trap: false });
  return (
    <>
      <div className="walk-menu-backdrop" aria-hidden="true" onPointerDown={(e) => {
        e.preventDefault();
        onClose();
      }} />
      <div ref={sheet} id={id} className="walk-menu" role="group" aria-label="Walk menu">
        {children}
        <div className="walk-menu-leave">
          <button type="button" className="walk-leave" onClick={leave.onLeave}>
            {leave.label}
          </button>
          <span className="walk-menu-hint">{leave.note ?? leave.hint}</span>
        </div>
      </div>
    </>
  );
}
