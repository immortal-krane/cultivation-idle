import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { audio } from './audio/engine';
import { session } from './platform/session';
import { Root } from './Root';
import './fonts.css';
import './index.css';
import './themes.css';
import './ui/idle.css';
// Imported for its side effect: captures the browser's install prompt as early as possible.
import './ui/pwa/InstallButton';
import { registerUpdates } from './ui/pwa/updates';
import { mendStylesAtStart } from './ui/pwa/styleMend';
import { applyUiArt } from './ui/art/gameArt';
import { keepChosenTabInView } from './ui/chosenTab';
import { refuseContextMenu } from './ui/noContextMenu';
import { CrashScreen } from './ui/CrashScreen';
import { applyEmojiFallback } from './ui/emojiFallback';
import { reloadForNewVersion, reloadsHeld } from './ui/staleChunk';

/**
 * Each thing done before the first paint, on its own: none of them is the game, so none of them may
 * stop it drawing. Before this, one that threw (a browser with shields up refusing the offline
 * worker, a canvas it would not let be read) left the page empty with nothing to report (a review,
 * 2026-11-29; a player on Brave). Now it is written to the console and the game starts without it.
 */
function atStart(what: string, step: () => void): void {
  try {
    step();
  } catch (error) {
    console.error(`Ascendant Dao started without ${what}:`, error);
  }
}

atStart('the update check', registerUpdates);
// A stylesheet that did not apply (a wrong copy kept somewhere a reload cannot reach) is fetched again.
atStart('the stylesheet mend', mendStylesAtStart);
// A tab on the version before a release that asks for a piece the release replaced: reload into the new one.
window.addEventListener('vite:preloadError', (e) => {
  if (!reloadsHeld() && reloadForNewVersion()) e.preventDefault();
});
// The interface kit, handed to the stylesheet (src/ui/art/gameArt.ts), before the first paint.
atStart('the interface art', applyUiArt);
// Emoji this device cannot draw (older Windows and phones) swapped for older ones that say the same.
atStart('the emoji check', applyEmojiFallback);
atStart('the context menu rule', refuseContextMenu);
atStart('the chosen tab', keepChosenTabInView);
// Browsers only allow audio after a user gesture; the engine creates its context on the first tap or key press.
atStart('sound', () => audio.installUnlock());
// Signing in is its own work and reports its own failures: a rejection here must not go unheard.
session.init().catch((error: unknown) => console.error('Ascendant Dao could not start the session:', error));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashScreen>
      <Root />
    </CrashScreen>
  </StrictMode>,
);
