import { useEffect, useState } from 'react';
import { openSeason, upcomingSeason, type RankedSeason } from '../../platform/rankedAscent';
import { updateSettings, useSettings } from '../../platform/settings';
import { untilWords } from './RankedSeason';

/**
 * Ranked Ascent on the main menu, for everyone, signed in or not: the next season counting down to
 * its start, and the moment it starts the same strip says it is open. The season's start is the row in
 * ranked_seasons; nothing here starts it. The press goes where a season cultivator is made: the
 * account's roster (RankedSeason.tsx), or signing in first.
 */
export function RankedCountdown({ signedIn, onGo }: { signedIn: boolean; onGo: () => void }) {
  const [season, setSeason] = useState<RankedSeason | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // Looked for again when the countdown reaches the start, so the strip turns to "open" by itself.
  const [look, setLook] = useState(0);
  const { rankedHidden } = useSettings();

  useEffect(() => {
    let live = true;
    void (async () => {
      const s = (await openSeason().catch(() => null)) ?? (await upcomingSeason().catch(() => null));
      if (live) setSeason(s);
    })();
    return () => {
      live = false;
    };
  }, [look]);

  useEffect(() => {
    if (!season) return;
    const t = setInterval(() => {
      const t2 = Date.now();
      setNow(t2);
      if (t2 >= season.startsAt && t2 - 1000 < season.startsAt) setLook((n) => n + 1);
      if (t2 >= season.endsAt) setSeason(null);
    }, 1000);
    return () => clearInterval(t);
  }, [season]);

  if (!season || now >= season.endsAt) return null;
  if (rankedHidden)
    return (
      <button type="button" className="small" onClick={() => updateSettings({ rankedHidden: false })}>
        Show Ranked Ascent
      </button>
    );
  const waiting = now < season.startsAt;
  const opens = new Date(season.startsAt).toLocaleString([], { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  const ends = new Date(season.endsAt).toLocaleDateString([], { day: 'numeric', month: 'long' });
  return (
    <section className="title-continue title-ranked" aria-label="Ranked Ascent">
      <div className="title-continue-text">
        <strong>{waiting ? 'Ranked Ascent opens soon' : 'Ranked Ascent is open'}</strong>
        {waiting ? (
          <span className="text-sm" role="timer" aria-live="off">
            {opens}, in <strong>{untilWords(season.startsAt - now)}</strong>
          </span>
        ) : (
          <span className="text-sm">Everyone begins from the same fate. The season runs to {ends}.</span>
        )}
        <span className="text-xs muted">
          {waiting
            ? signedIn
              ? 'Fill in your season cultivator now; Begin opens at the start.'
              : 'A season cultivator needs an account. Sign in now to be ready.'
            : signedIn
              ? 'Your season cultivator is made on Your Cultivators.'
              : 'Sign in to begin your season cultivator.'}
        </span>
        {/* Away from Continue's side of the strip, and undone by the button left in its place. */}
        <button type="button" className="small" style={{ alignSelf: 'flex-start' }} onClick={() => updateSettings({ rankedHidden: true })}>
          Hide<span className="sr-only"> Ranked Ascent</span>
        </button>
      </div>
      <button className={waiting ? 'title-ranked-go' : 'primary title-ranked-go'} onClick={onGo}>
        {signedIn ? (waiting ? 'Get ready' : 'Begin the season') : 'Sign in'}
      </button>
    </section>
  );
}
