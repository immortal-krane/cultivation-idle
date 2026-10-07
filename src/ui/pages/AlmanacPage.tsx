import { DAILY_TASKS, dailyReward } from '../../data/daily';
import { ITEMS } from '../../data/items';
import { REALMS } from '../../data/realms';
import { almanacFor, SEASONS } from '../../data/time';
import { effectiveLuck, luckLabel } from '../../engine/systems/luck';
import { calendar, dailyTaskProgress, dayNightCultivation, seasonCultivation } from '../../engine/systems/time';
import { Bar, RealClock } from '../components';
import { duration } from '../format';
import { useGame } from '../useGame';

const SESSION_START = Date.now();

function untilLocalMidnight(now: number): number {
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  return (next.getTime() - now) / 1000;
}

export function AlmanacPanel() {
  const game = useGame();
  const s = game.state;
  const mods = game.mods();
  const cal = calendar(s);
  const almanac = almanacFor(s.daily.fortune);
  const luck = effectiveLuck(s, mods);
  const reward = dailyReward(s.player.realm);
  const hour = dayNightCultivation(s);
  const season = seasonCultivation(s);
  const now = Date.now();

  return (
    <div>
      <div className="two-col">
        <div className="col stack-4">
          <section className="panel col">
            <div className="spread">
              <h3>
                {cal.isDay ? '☀️' : '🌙'} Year {cal.year}, {cal.monthName}, Day {cal.day}
              </h3>
              <span className="gold text-xl" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {String(cal.hour).padStart(2, '0')}:{String(cal.minute).padStart(2, '0')}
              </span>
            </div>
            <div className="muted">Hour of {cal.shichen} · {cal.isDay ? 'Day, yang qi rises' : 'Night, yin qi deepens'}</div>
            <Bar value={cal.dayProgress} max={1} kind="gold" />
            <div className="kv detail-2">
              <span>Season</span>
              <span>
                {SEASONS[cal.season].icon} {SEASONS[cal.season].name}
              </span>
              <span>Your manual & the hour</span>
              <span className={hour.pct > 0 ? 'jade' : hour.pct < 0 ? 'danger-text' : ''}>
                {hour.pct > 0 ? '+' : ''}
                {hour.pct}% ({hour.label})
              </span>
              <span>Your manual & the season</span>
              <span className={season.pct > 0 ? 'jade' : ''}>{season.pct ? `+${season.pct}%` : '·'}</span>
            </div>
            <div className="faint text-sm">{SEASONS[cal.season].description}</div>
            <div className="faint text-xs">One day passes every 4 minutes; a year every 24 hours. Time flows while you are away.</div>
          </section>

          <section className="panel col">
            <div className="spread">
              <h3>Daily Cultivation Tasks</h3>
              <span className="faint text-xs">Resets in {duration(untilLocalMidnight(now))} <RealClock /></span>
            </div>
            <div className="faint text-sm">
              Reward each: 💠 {reward.spiritStones} spirit stones + {reward.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}
            </div>
            {s.daily.tasks.map((task, i) => {
              const def = DAILY_TASKS.find((t) => t.id === task.id);
              if (!def) return null;
              const prog = dailyTaskProgress(s, i);
              return (
                <div key={task.id} className="card">
                  <div className="spread">
                    <strong>{def.name}</strong>
                    {task.claimed ? (
                      <span className="jade">Claimed</span>
                    ) : (
                      <button className="small primary" disabled={!prog.done} onClick={() => game.claimDaily(i)}>
                        Claim
                      </button>
                    )}
                  </div>
                  <div className="muted text-sm">{def.description(task.target)}</div>
                  <Bar value={prog.value} max={prog.target} label={`${Math.floor(prog.value).toLocaleString()} / ${prog.target.toLocaleString()}`} />
                </div>
              );
            })}
          </section>
        </div>

        <div className="col stack-4">
          <section className="panel col" style={{ borderColor: almanac.color }}>
            <h3 style={{ color: almanac.color }}>Today: {almanac.name}</h3>
            <div className="muted">{almanac.verdict}</div>
            <div className="kv detail-2">
              <span>Innate fortune</span>
              <span>{s.player.luck}</span>
              <span>Today’s fortune</span>
              <span style={{ color: almanac.color }}>
                {s.daily.fortune >= 0 ? '+' : ''}
                {s.daily.fortune}
              </span>
              <span>Treasures & effects</span>
              <span>{mods.luckFlat >= 0 ? '+' : ''}{mods.luckFlat}</span>
              <span>Effective luck</span>
              <span className="gold">
                {Math.round(luck)}, {luckLabel(luck)}
              </span>
            </div>
          </section>

          <section className="panel col">
            <h3>Time Records</h3>
            <div className="kv detail-3">
              <span>This session</span>
              <span>{duration((now - SESSION_START) / 1000)}</span>
              <span>Time played (online)</span>
              <span>{duration(s.time.onlineSec)}</span>
              <span>Time in seclusion (offline)</span>
              <span>{duration(s.time.offlineSec)}</span>
              <span>Cultivator age</span>
              <span>{s.player.ageYears.toFixed(1)} years</span>
              {REALMS.filter((r) => s.time.realmSec[r.index] !== undefined).map((r) => (
                <span key={r.id} style={{ display: 'contents' }}>
                  <span>In {r.name}</span>
                  <span>{duration(s.time.realmSec[r.index])}</span>
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
