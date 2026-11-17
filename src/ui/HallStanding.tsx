import { HALL_GIFTS_A_DAY, HALL_MAX_LEVEL, HALL_PERKS, hallGiftCost, hallGoalReward, hallLevel, hallWarReward, xpForHallLevel } from '../data/sectHalls';
import { hallGiftBlocker } from '../engine/systems/sectHall';
import { claimHallGoal, claimHallWar, enterHallWar, giveToHall, strikeInHallWar, type HallStanding } from '../platform/sectHalls';
import { claimGoalShare, claimWarShare, collect, ReceiptsMissing } from '../platform/receipts';
import { session } from '../platform/session';
import type { Game } from '../engine/game';
import type { Receipt } from '../engine/systems/receipts';
import { Bar } from './components';
import { fmt } from './format';
import { useGame } from './useGame';

type Act = (what: () => Promise<unknown>, done?: string) => Promise<void>;

/**
 * Claim a share with a receipt, so it cannot be lost between the server and the save
 * (platform/receipts.ts). False when the server has no receipts yet and the old claim should run.
 */
async function claimedWithReceipt(game: Game, claim: (slot: number) => Promise<Receipt | null>): Promise<boolean> {
  const me = session.account;
  if (!me) return false;
  try {
    const r = await claim(me.slot);
    if (r) await collect(game, [r]);
    return true;
  } catch (e) {
    if (e instanceof ReceiptsMissing) return false;
    throw e;
  }
}

/** A sect hall's level and perks, the day's gift, the week's goal and the week's war. */
export function HallStandingView({ standing: t, founder, busy, act }: { standing: HallStanding; founder: boolean; busy: boolean; act: Act }) {
  const game = useGame();
  const s = game.state;
  const realm = s.player.realm;
  const level = hallLevel(t.xp);
  const next = HALL_PERKS.find((p) => p.level > level);
  const giftsLeft = HALL_GIFTS_A_DAY - t.gifts_today;
  const cost = hallGiftCost(realm);
  const short = hallGiftBlocker(s);
  const goalMet = t.week_gifts >= t.goal_target;
  const held = HALL_PERKS.filter((p) => p.level <= level);
  const fighting = t.in_war;
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="col" style={{ gap: 4 }}>
        <strong>Level {level}</strong>
        {level < HALL_MAX_LEVEL && <Bar kind="gold" value={t.xp - xpForHallLevel(level)} max={xpForHallLevel(level + 1) - xpForHallLevel(level)} ariaLabel="Sect hall experience" label={`${fmt(t.xp)} / ${fmt(xpForHallLevel(level + 1))}`} />}
        {held.length > 0 && <span className="jade text-xs">Every member has: {held.map((p) => p.says).join(', ')}</span>}
        {next && (
          <span className="faint text-xs">
            Level {next.level}: {next.says}
          </span>
        )}
      </div>

      <div className="col" style={{ gap: 4 }}>
        <strong className="text-sm">Today's gift</strong>
        <div className="row wrap" style={{ gap: 6 }}>
          <button
            className="small"
            disabled={busy || giftsLeft <= 0 || !!short}
            onClick={() =>
              void act(async () => {
                await giveToHall();
                game.payHallGift();
              }, 'The hall accepts your gift.')
            }
          >
            Give 💠 {fmt(cost)}
          </button>
          <span className="muted text-xs">{giftsLeft > 0 ? `${giftsLeft} of ${HALL_GIFTS_A_DAY} left today` : 'None left today. More tomorrow.'}</span>
        </div>
        {short && giftsLeft > 0 && <span className="faint text-xs">{short}</span>}
      </div>

      <div className="col" style={{ gap: 4 }}>
        <strong className="text-sm">This week's goal</strong>
        <Bar kind="qi" value={Math.min(t.week_gifts, t.goal_target)} max={t.goal_target} ariaLabel="Gifts this week" label={`${t.week_gifts} / ${t.goal_target} gifts`} />
        {goalMet && !t.goal_claimed && (
          <button
            className="small primary"
            disabled={busy}
            onClick={() =>
              void act(async () => {
                if (await claimedWithReceipt(game, (slot) => claimGoalShare(slot))) return;
                await claimHallGoal();
                game.earnHallReward(hallGoalReward(realm));
              }, 'The goal is met, and you have your share.')
            }
          >
            Claim 💠 {fmt(hallGoalReward(realm))}
          </button>
        )}
        {t.goal_claimed && <span className="jade text-xs">Claimed for this week.</span>}
        {!goalMet && <span className="faint text-xs">Meeting it pays every member 💠 {fmt(hallGoalReward(realm))} and raises the hall.</span>}
      </div>

      <div className="col" style={{ gap: 4 }}>
        <strong className="text-sm">Sect war</strong>
        {fighting ? (
          <>
            <span className="text-sm">
              {t.foe_name ? (
                <>
                  Against <strong>{t.foe_name}</strong>: {fmt(t.our_points)} to {fmt(t.foe_points)}
                </>
              ) : (
                `No sect stands against you this week. Strike once and the war is yours: ${fmt(t.our_points)} points.`
              )}
            </span>
            <button
              className="small"
              disabled={busy || t.struck_today}
              onClick={() =>
                void act(async () => {
                  const points = await strikeInHallWar();
                  return points;
                }, 'Your strike lands.')
              }
            >
              {t.struck_today ? 'Struck today. Again tomorrow.' : 'Strike for your sect'}
            </button>
            <span className="faint text-xs">One strike a day each. Turning up counts for far more than your realm does.</span>
          </>
        ) : (
          <span className="muted text-sm">Your sect is not at war this week.</span>
        )}
        {founder && !t.entered_next && (
          <button className="small" disabled={busy} onClick={() => void act(enterHallWar, 'Your sect will fight next week.')}>
            Enter next week's war
          </button>
        )}
        {t.entered_next && <span className="jade text-xs">Your sect fights next week.</span>}
        {!founder && !t.entered_next && <span className="faint text-xs">The founder decides whether the sect fights.</span>}
        {t.war_to_claim && (
          <button
            className="small primary"
            disabled={busy}
            onClick={() =>
              void act(async () => {
                if (await claimedWithReceipt(game, (slot) => claimWarShare(slot))) return;
                const outcome = await claimHallWar();
                if (outcome) game.earnHallReward(hallWarReward(realm, outcome));
              }, 'Last week\'s war is settled.')
            }
          >
            Claim last week's war
          </button>
        )}
      </div>
    </div>
  );
}
