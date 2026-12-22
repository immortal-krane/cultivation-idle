import { useEffect, useRef, useState } from 'react';
import { ITEMS } from '../data/items';
import { autoBuffOf, keptUp } from '../engine/systems/autoBuffs';
import { useGo } from './go';
import { KeepUp } from './KeepUp';
import { TemperFood } from './pages/TemperFood';
import { isTurnOf, noticesUp } from './noticeTurn';
import { useGame } from './useGame';

// The shortcuts already in the game, offered where they would have saved the clicks (the roadmap's
// stage 52): keep a pill up when its bonus runs out, eat while tempering when a session rests for
// health, and keep your gear as a set after changing it by hand a few times. Each is offered once,
// remembered in the save (tutorial.announced), and never more than one at a time.

type Hint = { key: 'hint:keepUp'; itemId: string } | { key: 'hint:eatTemper' } | { key: 'hint:gearSet' };

const GEAR_CHANGES = 3;
const GEAR_WINDOW_MS = 10 * 60_000;

export function ShortcutHints() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const [hint, setHint] = useState<Hint | null>(null);
  const seen = (key: string) => s.tutorial.announced.includes(key);
  const buffsBefore = useRef<Set<string>>(new Set(s.buffs.map((b) => b.id)));
  const gearBefore = useRef(JSON.stringify(s.equipment));
  const gearChanges = useRef<number[]>([]);

  // Watched after each draw: a pill's bonus gone, a Body session resting, the gear changed.
  const buffKey = s.buffs.map((b) => b.id).join(',');
  const action = s.action;
  const resting = action?.type === 'temper' && !!action.resting;
  const gearKey = JSON.stringify(s.equipment);
  useEffect(() => {
    if (hint) return;
    const now = new Set(s.buffs.map((b) => b.id));
    const ended = [...buffsBefore.current].filter((id) => !now.has(id));
    buffsBefore.current = now;
    if (ended.length && !seen('hint:keepUp')) {
      const itemId = Object.keys(s.bank).find((id) => s.bank[id] > 0 && ended.includes(autoBuffOf(id)?.id ?? '') && !keptUp(s, id));
      if (itemId) {
        setHint({ key: 'hint:keepUp', itemId });
        return;
      }
    }
    if (resting && !(s.physique.autoEat?.itemId) && !seen('hint:eatTemper') && Object.keys(s.bank).some((id) => ITEMS[id]?.food && s.bank[id] > 0)) {
      setHint({ key: 'hint:eatTemper' });
      return;
    }
    if (gearKey !== gearBefore.current) {
      gearBefore.current = gearKey;
      const t = Date.now();
      gearChanges.current = [...gearChanges.current.filter((x) => t - x < GEAR_WINDOW_MS), t];
      if (gearChanges.current.length >= GEAR_CHANGES && s.gearSets.length === 0 && !seen('hint:gearSet')) setHint({ key: 'hint:gearSet' });
    }
    // Read from the save each draw; the keys above say when to look again.
  }, [buffKey, resting, gearKey, hint]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kept until the report of an absence is closed (ui/noticeTurn.ts); most pages draw no fortune to wait for.
  if (!hint || !isTurnOf('shortcut', noticesUp(game), ['away'])) return null;
  const done = () => {
    game.acknowledgeReveals([hint.key]);
    setHint(null);
  };
  return (
    <div className="return-bar panel col" role="region" aria-label="A shortcut you may want" style={{ gap: 6 }}>
      {hint.key === 'hint:keepUp' && (
        <>
          <span className="text-sm">
            {ITEMS[hint.itemId]?.name}’s bonus has run out. You can keep it up while you meditate, never past your toxicity limit:
          </span>
          <KeepUp itemId={hint.itemId} />
        </>
      )}
      {hint.key === 'hint:eatTemper' && (
        <>
          <span className="text-sm">Your Body session is resting for health. Eating while you temper keeps it going:</span>
          <TemperFood />
        </>
      )}
      {hint.key === 'hint:gearSet' && (
        <span className="row wrap text-sm" style={{ gap: 6 }}>
          You have changed gear a few times. Keep what you have on as a set, and change into it in one press next time.
          <button
            className="small"
            onClick={() => {
              done();
              go('character');
            }}
          >
            Keep it as a set
          </button>
        </span>
      )}
      <span>
        <button className="small" onClick={done}>
          Got it
        </button>
      </span>
    </div>
  );
}
