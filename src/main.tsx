import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { audio } from './audio/engine';
import { session } from './platform/session';
import { Root } from './Root';
import './index.css';
// Imported for its side effect: captures the browser's install prompt as early as possible.
import './ui/pwa/InstallButton';
import { registerUpdates } from './ui/pwa/updates';

registerUpdates();
// Browsers only allow audio after a user gesture; the engine creates its context on the first tap or key press.
audio.installUnlock();
void session.init();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
