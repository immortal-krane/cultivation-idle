import { useEffect } from 'react';
import { UNLOCK_BY_KEY, type Unlock } from '../data/unlocks';
import { introSeen, pendingReveals } from '../engine/systems/tutorial';
import { Modal } from './components';
import { Spotlight, type SpotlightStep } from './Spotlight';
import { DETAIL_BY_LEVEL, DETAIL_OPTIONS } from '../data/detail';
import { updateSettings, useSettings } from '../platform/settings';
import { useGame } from './useGame';
import { useOpenGuide } from './pageKey';
import { GUIDE_PAGE_OF } from '../wiki/guideIndex';

/**
 * The game explaining itself.
 *
 * Two pieces, deliberately separate:
 *
 * - `RevealModal` fires the moment something opens. It is interruptive because a reveal is news —
 *   the shape of the game just changed — and because it is the only moment the player is
 *   guaranteed to be looking.
 * - `PageIntro` sits at the top of a page the first time it is opened. It is not interruptive: it
 *   is a paragraph above the thing it describes, dismissed with one button, and gone for good.
 *
 * Both respect `tutorial.off`, which Settings toggles. Nothing about the guidance gates anything;
 * turning it off stops the explaining and changes nothing else.
 */

/** At most this many reveals in one card. See the note where it is used. */
const LIST_CAP = 6;

/**
 * A page has opened. Shown once, for as many pages as opened at the same moment.
 *
 * `onGo` takes the player to the page when exactly one opened, because a button that says "go and
 * look" and then does not go is worse than no button.
 */
export function RevealModal({ onGo }: { onGo: (key: string) => void }) {
  const game = useGame();
  const s = game.state;
  const fresh = pendingReveals(s);

  // Guidance turned off: the pages still open, they simply open quietly. Acknowledging them here
  // rather than skipping the component is what stops them queueing up to ambush a player who turns
  // guidance back on a week later.
  //
  // Keyed on the actual list rather than left without a dependency array. Without the key this ran
  // on every render of the app — sixty times a second while a bar is filling — and each run wrote
  // a save. It terminated, because the second pass found nothing pending, but "it terminates" is
  // not a reason to write to storage on every frame.
  const pending = fresh.map((u) => u.key).join(',');
  const off = s.tutorial.off;
  useEffect(() => {
    if (off && pending) game.acknowledgeReveals(pending.split(','));
  }, [off, pending, game]);

  // A brand-new cultivator has the always-open pages pending, and those belong to the opening
  // sequence rather than to a "this has opened to you" card.
  if (!s.tutorial.opened || s.tutorial.off || fresh.length === 0) return null;

  const keys = fresh.map((u) => u.key);
  const only = fresh.length === 1 ? fresh[0] : null;
  // A card is worth reading or it is worth nothing. Ordinary play opens one to four things at a
  // time, but a long spell offline can land several breakthroughs at once and hand this
  // twenty-one, which is the wall of information the whole feature exists to prevent. The rest
  // are in the sidebar either way, and each still introduces itself when you first stand on it.
  const shown = fresh.slice(0, LIST_CAP);
  const rest = fresh.length - shown.length;
  return (
    <Modal title={only ? 'A door opens' : `${fresh.length} doors open`} onClose={() => game.acknowledgeReveals(keys)}>
      <p className="muted">
        {only ? 'Something new is within your reach.' : 'Several things have come within reach at once.'}
      </p>
      <ul className="reveal-list">
        {shown.map((u) => (
          <li key={u.key}>
            <strong>{u.name}</strong>
            <span className="muted">{u.blurb}</span>
            {u.first && <span className="jade text-sm">First: {u.first}</span>}
          </li>
        ))}
      </ul>
      {rest > 0 && (
        <p className="faint text-sm">
          And {rest} more, all of them in the sidebar now. Each one says what it is the first time you stand on it.
        </p>
      )}
      <button
        className="primary"
        onClick={() => {
          game.acknowledgeReveals(keys);
          if (only) onGo(only.key);
        }}
      >
        {only ? `Go to ${only.name}` : 'Understood'}
      </button>
    </Modal>
  );
}

/**
 * The first time you stand on a page, one paragraph saying what it is for.
 *
 * Above the content rather than over it: a modal on arrival is a thing to dismiss before you can
 * see what you came for, and by the third one nobody reads them.
 */
export function PageIntro({ pageKey, onGuide }: { pageKey: string; onGuide?: (key: string) => void }) {
  const game = useGame();
  const fromContext = useOpenGuide();
  const openGuide = onGuide ?? fromContext;
  const u: Unlock | undefined = UNLOCK_BY_KEY[pageKey];
  // Cultivation says its one instruction beside the button it names ("Press Enter meditation…",
  // CultivationPage), so a card above it saying the same thing, with a Got it to press, is one
  // step too many for a player's first minute.
  if (!u || pageKey === 'cultivation' || introSeen(game.state, pageKey)) return null;
  return (
    <aside className="intro-card" aria-label={`About ${u.name}`}>
      <p>{u.blurb}</p>
      {u.first && (
        <p className="intro-first">
          <span className="intro-first-label">Start here</span>
          {u.first}
        </p>
      )}
      {/* One line offering the Guide's own entry for this page (roadmap stage 55); nothing opens unless pressed. */}
      <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
        <button className="small" onClick={() => game.dismissIntro(pageKey)}>
          Got it
        </button>
        {openGuide && GUIDE_PAGE_OF[pageKey] && (
          <button type="button" className="small" onClick={() => openGuide(pageKey)}>
            More on {u.name} in the Guide
          </button>
        )}
      </div>
    </aside>
  );
}

/**
 * How much of itself the game should show, asked before anything else.
 *
 * First, deliberately. It changes what every screen after it looks like, and asking afterwards
 * would mean the player's first impression is of an interface they did not choose. There is no
 * wrong answer and no default pre-selected as "correct" — Standard is merely described as the
 * place to start if you have no opinion yet.
 */
export function DetailChoice({ onChosen }: { onChosen: () => void }) {
  const chosen = useSettings().detail;
  return (
    <Modal title="How much do you want to see?">
      <p className="muted">
        This game has a great many numbers in it. You can have all of them, some of them, or almost none — and you can
        change your mind at any time under Settings. Nothing is locked away either way.
      </p>
      <div className="detail-choices">
        {DETAIL_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`card detail-choice ${chosen === o.level ? 'active' : ''}`}
            aria-pressed={chosen === o.level}
            onClick={() => updateSettings({ detail: o.level })}
          >
            <strong>{o.name}</strong>
            <span className="muted text-sm">{o.blurb}</span>
            <span className="muted text-xs">{o.who}</span>
          </button>
        ))}
      </div>
      <button className="primary" onClick={() => { updateSettings({ detailChosen: true }); onChosen(); }}>
        Continue with {DETAIL_BY_LEVEL[chosen].name}
      </button>
    </Modal>
  );
}

/**
 * The opening walk.
 *
 * It points at things rather than describing them. Each step highlights one control, dims the
 * rest, and — where there is something to press — waits for the player to press the real thing.
 *
 * It is six steps, the first of them the Enter meditation button itself. Every other page introduces itself at the moment it arrives, which is the only
 * moment the explanation is any use, so this only has to cover what is on screen at minute zero.
 * Targets are lists because the layout is not the same on a phone: the sidebar is a drawer there,
 * so the menu button stands in for it.
 */
const TOUR: SpotlightStep[] = [
  {
    // The first thing a new cultivator sees is the button itself, not a card to dismiss before it
    // (2026-11-25): the "sitting still" card and "Start here" were two steps, one only a Next.
    target: ['[data-tour="meditate"]'],
    // Below the fold on a short laptop window: brought into view, or the card and its Skip land off screen.
    scroll: true,
    title: 'This is a game about sitting still',
    body: 'Qi gathers whether this tab is open or not, and everything else in this world is bought with it. Press Enter meditation to begin; you do not have to watch it happen.',
    advance: 'click',
  },
  {
    // Right after pressing Meditate, so the first goal it shows is the stage that meditation is
    // now filling, with a real time on it.
    target: ['[data-tour="goal"]'],
    title: 'What to aim for',
    body: 'This line always says the one thing to do next, and about how long it will take. If you are ever unsure what to do, look here, and press it to go there.',
    advance: 'button',
  },
  {
    target: ['[data-tour="vitals"]'],
    title: 'Your body, at a glance',
    body: 'Health and qi. Both refill on their own, and both are spent by everything you do. If either runs out you stop rather than die.',
    advance: 'button',
  },
  {
    // The whole sidebar on a desktop; on a phone it is a drawer parked off screen, so the menu
    // button that opens it stands in for it.
    target: ['.sidebar', '.menu-toggle'],
    title: 'Everywhere you can go',
    body: 'There is not much here yet, and that is on purpose. There are thirty-five places in this game, and each one appears when you have earned it, with a line saying what it is and what to do there first. If you would rather read ahead, the Guide explains it all.',
    advance: 'button',
  },
  {
    // The Chronicle's line under the page, the whole scroll when it is kept beside the page, or the
    // phone's seal: whichever this screen shows (tried in order, App.tsx).
    target: ['.chronicle-line', '.app.log-column .log-panel', '.log-toggle'],
    title: 'Everything that happens is written down',
    body: 'The Chronicle keeps a record. When something changes and you did not see why, the reason is in here.',
    advance: 'button',
  },
  {
    title: 'That is the whole tutorial',
    body: 'The rest of the game will introduce itself as you reach it. If you would rather it did not, all of this can be switched off under Settings.',
    advance: 'button',
  },
];

export function OpeningSequence() {
  const game = useGame();
  const { detailChosen } = useSettings();
  if (!detailChosen) return <DetailChoice onChosen={() => undefined} />;
  return <Spotlight steps={TOUR} onDone={() => game.finishOpening()} />;
}
