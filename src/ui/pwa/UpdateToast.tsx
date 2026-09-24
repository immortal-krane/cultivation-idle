import { useEffect, useSyncExternalStore } from 'react';
import { session } from '../../platform/session';
import { updateStore } from './updates';

export function UpdateToast() {
  useSyncExternalStore(updateStore.subscribe, updateStore.getVersion);

  useEffect(() => {
    if (!updateStore.offlineReady) return;
    const id = setTimeout(() => updateStore.dismiss(), 5000);
    return () => clearTimeout(id);
  });

  if (!updateStore.needRefresh && !updateStore.offlineReady) return null;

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
      ) : (
        <span>Ready to play offline.</span>
      )}
    </div>
  );
}
