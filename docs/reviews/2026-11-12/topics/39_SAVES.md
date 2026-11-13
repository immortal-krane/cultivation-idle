# 39 — Save management and recovery

## Existing protections
The game has 15-second local autosaves, cloud synchronization, version-aware conflict handling, another-tab protection, preserved unreadable saves, exports, and three IndexedDB browser backups per cultivator. These backups are generally hourly, with an attempted copy when saving fails. Preserve and clarify these systems.

## Proposed save manager
Separate Device save, Cloud save, Earlier copies, and Exported file. Show last successful local write, last successful cloud upload, pending/offline/error state, and actionable recovery.

Make this manager available from the main menu and Settings through shared components. Do not equate local 'saved' with uploaded to cloud.

## Import and restore
Parse/validate an import before replacing anything. Preview name, realm/stage, life number, timestamp/version, readability, and which current slot will be replaced. Preserve a recovery copy and offer an export of the current state.

Restoring a browser backup should disclose lost progress and handle failure honestly. Imported/restored data must go through existing validation and migrations rather than bypassing them.

## Conflict resolution
Keep conditional cloud writes and explicit conflict handling. Export both copies before choosing. Compare useful progress and identities; play time alone can be misleading because offline catch-up changes it. Do not silently favor the local copy merely because its button is styled primary.

Cloud-copy deletion currently permits re-upload after future changes. Distinguish this from permanently deleting a character and from deleting an account.

## Acceptance
Failed local writes cannot show success; imports have a preview and recovery route; duplicate actions cannot overwrite the wrong slot; device/cloud conflicts retain a reviewable choice; unreadable/newer saves remain recoverable.
