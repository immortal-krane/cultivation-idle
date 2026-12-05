import { useContext, useState } from 'react';
import { bugReport } from '../engine/systems/bugReport';
import { Modal } from './components';
import { PageKeyContext } from './pageKey';
import { useGame } from './useGame';

/**
 * Report a bug (the roadmap's "Between the stages"). It writes a short note of the build, the page,
 * your realm and what you were doing, and the few numbers that explain most problems; never your
 * account, chats or save. You add what happened and what you expected, read it over, and copy it
 * for the Discord. Nothing is sent from here.
 */
export function BugReportButton({ className = 'small', page }: { className?: string; page?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        Report a bug
      </button>
      {open && <BugReportDialog page={page} onClose={() => setOpen(false)} />}
    </>
  );
}

function BugReportDialog({ page: given, onClose }: { page?: string; onClose: () => void }) {
  const game = useGame();
  // The sidebar sits outside the page and says which page is open; inside a page, the page says.
  const shown = useContext(PageKeyContext);
  const page = given ?? (shown || 'the main menu');
  const [happened, setHappened] = useState('');
  const [expected, setExpected] = useState('');
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle');
  const report = bugReport(
    game.state,
    {
      page,
      version: __APP_VERSION__,
      built: __BUILD_DATE__.slice(0, 10),
      edition: import.meta.env.MODE === 'itch' ? 'itch' : 'web',
      width: window.innerWidth,
      height: window.innerHeight,
    },
    expected,
    happened,
  );
  const doCopy = () => {
    const clip = navigator.clipboard;
    if (!clip) return setCopy('failed');
    clip.writeText(report).then(
      () => setCopy('copied'),
      () => setCopy('failed'),
    );
  };
  return (
    <Modal title="Report a bug" onClose={onClose}>
      <div className="col" style={{ gap: 8 }}>
        <span className="muted text-sm">
          Say what happened and what you expected. The note below is what you copy: nothing is sent from here, and it holds no account, chat or save.
        </span>
        <label className="col text-sm" style={{ gap: 4 }}>
          What happened
          <textarea rows={3} value={happened} onChange={(e) => (setHappened(e.target.value), setCopy('idle'))} />
        </label>
        <label className="col text-sm" style={{ gap: 4 }}>
          What you expected
          <textarea rows={2} value={expected} onChange={(e) => (setExpected(e.target.value), setCopy('idle'))} />
        </label>
        <span className="faint text-xs">Read it over:</span>
        <code className="text-xs" aria-label="The report" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', userSelect: 'all' }}>
          {report}
        </code>
        <div className="row wrap" style={{ gap: 8, alignItems: 'center' }}>
          <button type="button" className="primary" onClick={doCopy}>
            Copy the report
          </button>
          {copy === 'copied' && (
            <span className="jade text-sm" role="status">
              Copied. Paste it in the Discord's bug channel.
            </span>
          )}
          {copy === 'failed' && (
            <span className="warning-text text-sm" role="status">
              This browser would not copy it. Select the report above and copy it by hand.
            </span>
          )}
        </div>
      </div>
    </Modal>
  );
}
