import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { audio } from './audio/engine';
import { session } from './platform/session';
import { Root } from './Root';
import './fonts.css';
import './index.css';
import './themes.css';
// Imported for its side effect: captures the browser's install prompt as early as possible.
import './ui/pwa/InstallButton';
import { registerUpdates } from './ui/pwa/updates';
import { mendStylesAtStart } from './ui/pwa/styleMend';
import { applyUiArt } from './ui/art/gameArt';
import { refuseContextMenu } from './ui/noContextMenu';
import { CrashScreen } from './ui/CrashScreen';
import { applyEmojiFallback } from './ui/emojiFallback';
import { reloadForNewVersion } from './ui/staleChunk';

registerUpdates();
// A stylesheet that did not apply (a wrong copy kept somewhere a reload cannot reach) is fetched again.
mendStylesAtStart();
// A tab on the version before a release that asks for a piece the release replaced: reload into the new one.
window.addEventListener('vite:preloadError', (e) => {
  if (reloadForNewVersion()) e.preventDefault();
});
// The interface kit, handed to the stylesheet (src/ui/art/gameArt.ts), before the first paint.
applyUiArt();
// Emoji this device cannot draw (older Windows and phones) swapped for older ones that say the same.
applyEmojiFallback();
refuseContextMenu();
// Browsers only allow audio after a user gesture; the engine creates its context on the first tap or key press.
audio.installUnlock();
void session.init();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CrashScreen>
      <Root />
    </CrashScreen>
  </StrictMode>,
);
