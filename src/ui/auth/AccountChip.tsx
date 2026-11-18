import { useState } from 'react';
import { session, type SyncState } from '../../platform/session';
import { useSession } from './useSession';

const SYNC_LABEL: Record<SyncState, { icon: string; text: string; className: string }> = {
  local: { icon: '📱', text: 'Device save', className: 'muted' },
  synced: { icon: '☁️', text: 'Synced', className: 'jade' },
  // Nearly always, now the cloud is written every five minutes; the device has it already.
  pending: { icon: '☁️', text: 'Syncs soon', className: 'muted' },
  saving: { icon: '⏳', text: 'Saving…', className: 'muted' },
  offline: { icon: '📴', text: 'Offline', className: 'warning-text' },
  error: { icon: '⚠️', text: 'Sync failed', className: 'danger-text' },
};

export function AccountChip() {
  const snap = useSession();
  const [open, setOpen] = useState(false);
  // A guest cultivator says so wherever the save's home is shown (platform/session.ts, playGuest).
  const label = snap.guest ? { icon: '📱', text: 'Guest', className: 'muted' } : SYNC_LABEL[snap.sync.state];

  return (
    <div className="account-chip">
      <button className="small" onClick={() => setOpen(!open)} title={snap.sync.error ?? label.text} aria-expanded={open}>
        <span>{label.icon}</span> <span className={label.className}>{label.text}</span>
      </button>
      {open && (
        <div className="account-menu panel col" onMouseLeave={() => setOpen(false)}>
          <div className="faint text-xs">{snap.guest ? 'A guest cultivator, on this device only, not in' : snap.mode === 'cloud' ? 'Signed in as' : 'Playing without an account'}</div>
          {snap.email && <div style={{ wordBreak: 'break-all' }}>{snap.email}</div>}
          {snap.sync.lastSyncedAt && <div className="faint text-xs">Last synced {new Date(snap.sync.lastSyncedAt).toLocaleTimeString()}</div>}
          {snap.sync.error && <div className="danger-text text-xs">{snap.sync.error}</div>}
          {snap.mode === 'cloud' && (
            <button className="small" onClick={() => void session.syncNow()}>
              Sync now
            </button>
          )}
          <button className="small" onClick={() => void session.returnToMenu()}>
            Main menu
          </button>
          {snap.mode === 'cloud' && (
            <button className="small danger" onClick={() => void session.signOut()}>
              Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );
}
