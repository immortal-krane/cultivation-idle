import { useEffect, useSyncExternalStore } from 'react';
import { session } from '../../platform/session';
import { styleMend } from './styleMend';
import { quietToUpdate, typingNow } from './autoUpdate';
import { updateStore } from './updates';

/** Long enough to read two short sentences; "Ready to play offline." is three words and gets five seconds. */
const MENDED_MS = 9000;

export function UpdateToast() {
  useSyncExternalStore(updateStore.subscribe, updateStore.getVersion);
  const snap = useSyncExternalStore(session.subscribe, session.getSnapshot);
  // Out of the game, a waiting new version takes over by itself (autoUpdate.ts): nothing is lost there.
  const quiet = updateStore.needRefresh && quietToUpdate(snap.status, !!snap.game, typingNow());
  useEffect(() => {
    if (quiet) void updateStore.applyQuietly();
  }, [quiet]);
  // The game found its stylesheet had not applied and fetched it again (ui/pwa/styleMend.ts).
  const mended = useSyncExternalStore(styleMend.subscribe, styleMend.getState) === 'mended';

  useEffect(() => {
    if (!updateStore.offlineReady) return;
    const id = setTimeout(() => updateStore.dismiss(), 5000);
    return () => clearTimeout(id);
  });

  useEffect(() => {
    if (!mended) return;
    const id = setTimeout(() => styleMend.dismiss(), MENDED_MS);
    return () => clearTimeout(id);
  }, [mended]);

  if (!updateStore.needRefresh && !updateStore.offlineReady && !mended) return null;

  return (
    <div className="update-toast panel" role="status">
      {updateStore.needRefresh ? (
        <>
          <span>A new version of Ascendant Dao is ready.</span>
          <button
            className="small primary"
            onClick={async () => {
              session.getSnapshot().game?.save();
              await updateStore.apply();
            }}
          >
            Reload
          </button>
          <button className="small" onClick={() => updateStore.dismiss()}>
            Later
          </button>
        </>
      ) : mended ? (
        <span>The game’s styling did not load, so it was fetched again. Your save is untouched.</span>
      ) : (
        <span>Ready to play offline.</span>
      )}
    </div>
  );
}
