import { useState } from 'react';
import { duration } from './ui/format';
import App from './App';
import { AccountChip } from './ui/auth/AccountChip';
import { AuthScreen, ClaimScreen, ConflictScreen, ElsewhereScreen } from './ui/auth/AuthScreen';
import { SessionSplash } from './ui/auth/Splash';
import { CharacterSelect } from './ui/auth/CharacterSelect';
import { TitleBackdrop } from './ui/auth/TitleBackdrop';
import { TitleScreen } from './ui/auth/TitleScreen';
import { hasEnteredBefore, rememberEntered } from './platform/session';
import { useSession } from './ui/auth/useSession';
import { UpdateToast } from './ui/pwa/UpdateToast';
import { GameContext } from './ui/useGame';
import { useDetailAttribute } from './ui/useDetail';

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
          <App key={gameKey(snap.game!)} accountSlot={<AccountChip />} />
        </GameContext.Provider>
      );
  }
}

export function Root() {
  const snap = useSession();
  // Before anything renders that could be hidden by it. See src/data/detail.ts.
  useDetailAttribute();
  // The title is a door, not a step in the session machine: the session goes on resolving behind
  // it, so whatever is on the other side is usually ready by the time it is opened.
  // Shown once, then remembered. See hasEnteredBefore in platform/session.ts for why.
  const [entered, setEntered] = useState(hasEnteredBefore);

  // Leaving shuts the door again, which is what a main menu is for. Adjusted during render rather
  // than in an effect: an effect would paint the roster once before replacing it with the title,
  // and the player would see a flash of the thing they just left.
  //
  // It re-reads the flag rather than assuming, because "signed out" arrives in two very different
  // situations. Leaving the game clears the flag on the way out, so the title is correct. But a
  // returning player who simply is not signed in yet ALSO lands on "signedOut" a moment after load,
  // and putting them back on the title would undo the whole point of remembering.
  const [seenStatus, setSeenStatus] = useState(snap.status);
  if (snap.status !== seenStatus) {
    setSeenStatus(snap.status);
    if (snap.status === 'signedOut') setEntered(hasEnteredBefore());
  }

  const showTitle = !entered && snap.status !== 'recovery';
  const inGame = snap.status === 'ready';

  const enter = () => {
    rememberEntered();
    setEntered(true);
  };

  return (
    <>
      {!inGame && <TitleBackdrop />}
      {showTitle ? <TitleScreen onEnter={enter} /> : <Screen />}
      <UpdateToast />
    </>
  );
}
