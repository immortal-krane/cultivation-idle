import { seasonDaysLeft, weatherNow } from '../../engine/systems/weather';
import { HeavenLine } from '../HeavensWill';
import { OnTheRoads } from '../Wilds';
import { AgeLine } from '../Arcs';
import { ClaimAllDaily } from '../ClaimAllDaily';
import { DAILY_TASKS, dailyReward } from '../../data/daily';
import { ITEMS } from '../../data/items';
import { almanacFor, SEASONS } from '../../data/time';
import { SEASON_COST_WORDS } from '../../data/weather';
import { effectiveLuck, luckLabel } from '../../engine/systems/luck';
import { calendar, dailyTaskProgress, dayNightCultivation, seasonCultivation } from '../../engine/systems/time';
import { Bar, RealClock } from '../components';
import { duration, fmt, fmtBar, signed } from '../format';
import { useGame } from '../useGame';
import { ERA_YEARS } from '../../data/eras';
import { SKILLS } from '../../data/skills';
import type { SkillId } from '../../data/types';
import { currentEra } from '../../engine/systems/time';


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
  const claimable = s.daily.tasks.some((t, i) => !t.claimed && dailyTaskProgress(s, i).done);

  const worldTime = (
    <>
          <section className="panel col">
            {/* Which clock is which (the UI review, 2026-12-09): the world's runs fast and moves the
                seasons; the dailies run on yours and reset at your midnight. */}
            <span className="faint text-xs">World time · a day passes every 4 minutes</span>
            <div className="spread">
              <h3>
                Year {cal.year}, {cal.monthName}, Day {cal.day}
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
              <span>Season left</span>
              <span>{seasonDaysLeft(s.time.worldSec) === 1 ? 'Its last day' : `${seasonDaysLeft(s.time.worldSec)} days`}</span>
            </div>
            {/* The weather where you stand, and what it does (roadmap stage 57). */}
            <div className="text-sm">
              {weatherNow(s).effect.icon} <strong>{weatherNow(s).label}</strong>. {weatherNow(s).effect.words}
            </div>
            {/* What this season costs while it lasts (roadmap stage 57). */}
            <div className="text-sm">{SEASON_COST_WORDS[cal.season]}</div>
            <div className="faint text-sm">{SEASONS[cal.season].description}</div>
            <EraLine />
            <AgeLine />
            <HeavenLine />
            <div className="faint text-xs">One day passes every 4 minutes; a year every 24 hours. Time flows while you are away.</div>
          </section>
          {/* What is heading your way, and the rumours and requests you carry (roadmap stage 57). */}
          <OnTheRoads />

    </>
  );
  const dailies = (
          <section className="panel col">
            <div className="spread">
              <h3>Daily Cultivation Tasks</h3>
              <span className="faint text-xs">Real time · resets at your midnight, in {duration(untilLocalMidnight(now))} <RealClock /></span>
            </div>
            <div className="faint text-sm">
              Reward each: 💠 {fmt(reward.spiritStones)} spirit stones + {reward.items.map((i) => `${i.qty}× ${ITEMS[i.itemId].name}`).join(', ')}
            </div>
            <ClaimAllDaily min={2} />
            {s.daily.tasks.map((task, i) => {
              const def = DAILY_TASKS.find((t) => t.id === task.id);
              if (!def) return null;
              const prog = dailyTaskProgress(s, i);
              return (
                <div key={task.id} className="card" data-focus={`daily:${task.id}`}>
                  <div className="spread">
                    <strong>{def.name}</strong>
                    {task.claimed ? (
                      <span className="jade">Claimed</span>
                    ) : (
                      <button className={prog.done ? 'small primary' : 'small'} disabled={!prog.done} onClick={() => game.claimDaily(i)}>
                        Claim
                      </button>
                    )}
                  </div>
                  <div className="muted text-sm">{def.description(prog.target)}</div>
                  <Bar value={prog.value} max={prog.target} label={`${fmtBar(prog.value)} / ${fmtBar(prog.target)}`} />
                </div>
              );
            })}
          </section>
  );

  return (
    <div>
      <div className="two-col">
        <div className="col stack-4">
          {/* A task ready to claim comes before the calendar and the roads; otherwise it waits below them. */}
          {claimable ? (
            <>
              {dailies}
              {worldTime}
            </>
          ) : (
            <>
              {worldTime}
              {dailies}
            </>
          )}
        </div>

        <div className="col stack-4">
          <section className="panel col" style={{ borderColor: almanac.color }}>
            <h3 style={{ color: almanac.color }}>Today: {almanac.name}</h3>
            <div className="muted">{almanac.verdict}</div>
            <div className="kv detail-2">
              <span>Innate fortune</span>
              <span>{Math.round(s.player.luck)}</span>
              <span>Today’s fortune</span>
              <span style={{ color: almanac.color }}>
                {signed(s.daily.fortune)}
              </span>
              <span>Treasures & effects</span>
              <span>{signed(mods.luckFlat)}</span>
              <span>Effective luck</span>
              <span className="gold">
                {Math.round(luck)}, {luckLabel(luck)}
              </span>
            </div>
          </section>

          {/* Time records moved to the Character page, with the rest of the cultivator's sheet. */}
        </div>
      </div>
    </div>
  );
}

/** The era the world is in (data/eras.ts): what it gives now, and how long until the next. */
function EraLine() {
  const s = useGame().state;
  const { era, leftSec, next } = currentEra(s);
  const gather = Object.entries(era.gather).map(([k, v]) => `${v! > 0 ? '+' : ''}${v}% double haul at ${SKILLS[k as SkillId]?.name ?? k}`);
  return (
    <div className="col" style={{ gap: 2 }}>
      <span className="text-sm">
        {era.icon} <strong>{era.name}</strong>: {era.cultivationPct ? `${era.cultivationPct > 0 ? '+' : ''}${era.cultivationPct}% cultivation` : 'cultivation as usual'}
        {gather.length ? `, ${gather.join(', ')}` : ''}.
      </span>
      <span className="faint text-xs">
        {era.says} Each era lasts {ERA_YEARS} years of the world ({ERA_YEARS} real days); the {next.name} comes in {duration(leftSec)}, away or not.
      </span>
    </div>
  );
}
