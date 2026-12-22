import { useState } from 'react';
import { playSfx } from '../audio/engine';
import { DAILY_TASKS, dailyReward } from '../data/daily';
import { ITEMS } from '../data/items';
import { almanacFor } from '../data/time';
import { dailyTaskTarget } from '../engine/systems/time';
import { useSettings } from '../platform/settings';
import { fmt } from './format';
import { isTurnOf, noticesUp } from './noticeTurn';
import { useGame } from './useGame';
import { CarryTag } from './CarryTag';

/**
 * The day's fortune, drawn from a cylinder of bamboo sticks (求签, as in a temple).
 *
 * The almanac has always rolled a fortune and three tasks at the start of each day; the only sign
 * of it was a line in the Chronicle that scrolled away. This makes the first visit of the day a small
 * moment instead: a card at the top of the page inviting you to shake the sticks, and, when you do,
 * the stick that falls out, with the day's verse, its luck, and the three tasks.
 *
 * A card, not a dialog: it never stands between the player and the game, and "not today" puts it
 * away. The fortune itself was decided at dawn (systems/time.ts); drawing reads it, it does not
 * roll it, so nothing here can be drawn twice for a better answer.
 */

/** 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st... */
function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
}

/** The stick's number, 1 to 100, fixed for the day. */
function stickNumber(date: string): number {
  let h = 7;
  for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) % 100_003;
  return (h % 100) + 1;
}

function Cylinder({ drawn, shaking }: { drawn: boolean; shaking: boolean }) {
  return (
    <svg className={`fortune-cylinder ${shaking ? 'shaking' : ''}`} viewBox="0 0 60 90" width="60" height="90" aria-hidden="true">
      {/* The sticks standing in the cylinder, and the one that has come out. */}
      {[14, 20, 26, 32, 38, 44].map((x, i) => (
        <rect key={x} x={x} y={10 + (i % 3) * 3} width="3" height="40" rx="1" className="fortune-stick" />
      ))}
      <g className={`fortune-drawn ${drawn ? 'out' : ''}`}>
        <rect x="28.5" y="4" width="4" height="46" rx="1.2" className="fortune-stick chosen" />
      </g>
      <path d="M10 34 H50 V82 Q50 88 44 88 H16 Q10 88 10 82 Z" className="fortune-body" />
      <rect x="10" y="44" width="40" height="3" className="fortune-band" />
      <rect x="10" y="72" width="40" height="3" className="fortune-band" />
      <text x="30" y="64" textAnchor="middle" className="fortune-glyph">签</text>
    </svg>
  );
}

/**
 * `inline` draws it as part of a panel it sits in (the Overview's "Waiting for you") rather than a
 * card of its own: the same invitation, presses and reading, without a second border.
 */
export function DailyFortune({ inline = false }: { inline?: boolean }) {
  const game = useGame();
  const box = inline ? 'daily-fortune inline' : 'panel daily-fortune';
  const s = game.state;
  const settings = useSettings();
  const [stage, setStage] = useState<'invite' | 'shaking' | 'read'>('invite');
  if (s.daily.drawn || !s.tutorial.opened || !isTurnOf('fortune', noticesUp(game))) return null;

  const almanac = almanacFor(s.daily.fortune);
  const reward = dailyReward(s.player.realm);
  const moves = settings.visualEffects && !settings.reducedMotion;

  const shake = () => {
    playSfx('chime');
    if (!moves) {
      setStage('read');
      return;
    }
    setStage('shaking');
    window.setTimeout(() => setStage('read'), 900);
  };

  if (stage !== 'read') {
    return (
      <section className={`${box} invite`} aria-label="Today’s fortune">
        <Cylinder drawn={false} shaking={stage === 'shaking'} />
        <div className="col stack-1 daily-invite-text">
          <strong>A new day. The fortune sticks are waiting.</strong>
          <span className="muted text-sm">
            Shake the cylinder and read what heaven has in mind for today.
            {s.daily.streak > 1 && <> This is the {ordinal(s.daily.streak)} day in a row you have come back.</>}
          </span>
        </div>
        <div className="row wrap daily-actions">
          <button className="primary" onClick={shake} disabled={stage === 'shaking'}>
            Shake the sticks
          </button>
          <button className="small" onClick={() => game.drawFortune()}>
            Not today
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={`${box} read`} aria-label="Today’s fortune">
      <div className="daily-reading">
        <Cylinder drawn shaking={false} />
        <div className="col stack-1" style={{ minWidth: 0 }}>
          <span className="faint text-xs">Stick {stickNumber(s.daily.date)} of 100</span>
          <strong className="fortune-name" style={{ color: almanac.color }}>
            {almanac.name}
          </strong>
          <span className="fortune-verse">{almanac.verse}</span>
          <span className="muted text-sm">
            {almanac.verdict} Luck {s.daily.fortune >= 0 ? '+' : ''}
            {s.daily.fortune} today. <CarryTag thing="fortune" />
          </span>
        </div>
      </div>
      <h2 className="section-title">Today’s tasks</h2>
      <ul className="daily-tasks">
        {s.daily.tasks.map((t) => {
          const def = DAILY_TASKS.find((d) => d.id === t.id);
          if (!def) return null;
          return (
            <li key={t.id}>
              <strong>{def.name}</strong> <span className="muted">{def.description(dailyTaskTarget(s, t))}</span>
            </li>
          );
        })}
      </ul>
      <div className="faint text-xs detail-2">
        Each pays {fmt(reward.spiritStones)} spirit stones and {reward.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}, claimed in the Almanac on the Character page.
      </div>
      <div className="row">
        <button className="primary" onClick={() => game.drawFortune()}>
          Begin the day
        </button>
      </div>
    </section>
  );
}
