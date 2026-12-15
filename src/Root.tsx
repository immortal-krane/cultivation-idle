import './ui/styles'; // first: the order of the stylesheets
import { Suspense, useEffect } from 'react';
import { duration } from './ui/format';
import { fetchAhead, lazyPart } from './ui/lazyPart';
import { AccountChip } from './ui/auth/AccountChip';
import { AuthScreen, ClaimScreen, ConflictScreen, ElsewhereScreen } from './ui/auth/AuthScreen';
import { SessionSplash } from './ui/auth/Splash';
import { CharacterSelect } from './ui/auth/CharacterSelect';
import { TitleBackdrop } from './ui/auth/TitleBackdrop';
import { TitleScreen } from './ui/auth/TitleScreen';
import { useSession } from './ui/auth/useSession';
import { UpdateToast } from './ui/pwa/UpdateToast';
import { GameContext } from './ui/useGame';
import { useDetailAttribute } from './ui/useDetail';

/** The game itself: the menu is drawn without it, and it is fetched while the menu is read. */
const App = lazyPart(() => import('./App').then((m) => m.default));

/**
 * One key per Game object, not per save: when another device's progress is loaded in place
 * (platform/session.ts), the same character arrives as a new Game, and everything drawn from the
 * old one, walk mode included, starts again from the new.
 */
const gameKeys = new WeakMap<object, string>();
let gameCount = 0;
function gameKey(game: { storageKey: string }): string {
  let k = gameKeys.get(game);
  if (!k) gameKeys.set(game, (k = `${game.storageKey}#${++gameCount}`));
  return k;
}

function Screen() {
  const snap = useSession();
  switch (snap.status) {
    case 'loading':
      return <SessionSplash text="Sensing the flow of qi…" />;
    case 'resolving':
      return snap.catchUp ? (
        <SessionSplash text={`Catching up on ${duration(snap.catchUp.seconds)} away…`} progress={snap.catchUp.fraction} />
      ) : (
        <SessionSplash text="Seeking your cultivator…" />
      );
    case 'signedOut':
    case 'recovery':
      return <AuthScreen />;
    case 'roster':
      return <CharacterSelect />;
    case 'claim':
      return <ClaimScreen />;
    case 'conflict':
      return <ConflictScreen />;
    case 'elsewhere':
      return <ElsewhereScreen />;
    case 'ready':
      return (
        <GameContext.Provider value={snap.game!}>
          <Suspense fallback={<SessionSplash text="Sensing the flow of qi…" />}>
            <App key={gameKey(snap.game!)} accountSlot={<AccountChip />} />
          </Suspense>
        </GameContext.Provider>
      );
  }
}

export function Root() {
  const snap = useSession();
  // Before anything renders that could be hidden by it. See src/data/detail.ts.
  useDetailAttribute();
  // The game behind the menu, then its pages behind the game. A failure is met when it is opened.
  useEffect(() => {
    App.fetch().then(fetchAhead, () => {});
  }, []);
  // The main menu (roadmap stage 37) is a door, not a step in the session machine: the session goes
  // on resolving behind it, so whatever is on the other side is usually ready when it is opened. It
  // shows every time the game opens, and again after Return to main menu or signing out. A password
  // recovery link goes straight to its form.
  const showMenu = snap.menu && snap.status !== 'recovery' && snap.status !== 'ready';
  const inGame = snap.status === 'ready';

  return (
    <>
      {!inGame && <TitleBackdrop />}
      {showMenu ? <TitleScreen /> : <Screen />}
      <UpdateToast />
    </>
  );
}
