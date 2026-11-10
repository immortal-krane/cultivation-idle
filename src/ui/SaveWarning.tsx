import { useGame } from './useGame';

/**
 * The save could not be written to this device (engine/game.ts, saveFailed): storage full or blocked.
 * It stays until a save works again. Before, the game carried on as if it had saved, and the
 * progress went with the tab (a review, 2026-11-10).
 */
export function SaveWarning({ onExport }: { onExport: () => void }) {
  const game = useGame();
  if (!game.saveFailed) return null;
  return (
    <section className="panel moved-notice raid-warning" role="alert" aria-label="Your progress is not being saved">
      <div className="col stack-1">
        <strong className="danger-text">Your progress is not being saved on this device.</strong>
        <span className="muted text-sm">
          This browser would not let the game write its save, usually because its storage is full or blocked. A copy was kept in
          this browser&rsquo;s backups where it could be. Export your save now and keep the string somewhere safe.
        </span>
      </div>
      <button type="button" className="primary small" onClick={onExport}>
        Export my save
      </button>
    </section>
  );
}
