import { DraftNumber } from './DraftNumber';
import { useMemo, useState } from 'react';
import { ARENA_ROUNDS, MASTER_WAIT_DAYS, SEAL_MAX_SHARE } from '../data/finds';
import { ITEMS } from '../data/items';
import { realmTitle } from '../data/realms';
import { boardDaysLeft } from '../engine/systems/wilds';
import {
  arenaBlocker,
  cutBlocker,
  findOdds,
  daysWaited,
  ghostBlocker,
  ghostLots,
  graveBlocker,
  gravesHere,
  inBelow,
  lookInside,
  lookSenseNeeded,
  masterBlocker,
  masterHere,
  masterTaught,
  roughStones,
  sealBlocker,
  sealStillHeld,
  sealWaiting,
} from '../engine/systems/finds';
import { spiritualSense } from '../engine/systems/sense';
import { Bar, ConfirmButton } from './components';
import { fmtInt } from './format';
// The Foundations audit, 8 Dec 2026: which past life lies in a grave or sealed an inheritance.
import { PastLifeDeed } from './PastLifeDeed';
import { useGame } from './useGame';

/** Your odds in the finds' fights, worked out again only when your realm, stage or vitality moves much. */
function useOdds(enabled: boolean) {
  const game = useGame();
  const s = game.state;
  const bucket = Math.round(Math.log10(Math.max(1, s.player.hp)) * 10);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => (enabled ? findOdds(game) : { master: 0, arenaFirst: 0, arenaLast: 0, rival: 0 }), [enabled, game, s.player.realm, s.player.stage, bucket]);
}

const pct = (p: number) => `${Math.round(p * 100)}%`;

/**
 * Things to find (roadmap stage 57, Release 3; systems/finds.ts): the rough stones on a market's
 * table, a land's hidden master and its graves, the Ghost Market and the Arena below, and the clan's
 * seal for the next of its blood.
 */

/** On the market's page: today's rough stones, and what your sense sees inside them. */
export function RoughStoneTable() {
  const game = useGame();
  const s = game.state;
  const stones = roughStones(s);
  if (!stones.length) return null;
  const sees = spiritualSense(s) >= lookSenseNeeded(s);
  return (
    <div className="col stack-2">
      <div className="spread wrap">
        <strong>🪨 Rough stones</strong>
        <span className="muted text-xs">
          {sees ? 'Your spiritual sense reaches inside them.' : `A spiritual sense of ${fmtInt(lookSenseNeeded(s))} would see inside (yours: ${fmtInt(spiritualSense(s))}).`}
        </span>
      </div>
      <span className="muted text-xs">Bought and cut on the spot. Most are rock. A few are not.</span>
      {stones.map((st) => {
        const seen = lookInside(s, st);
        const blocker = cutBlocker(s, st);
        return (
          <div key={st.id} className="spread wrap stone-row">
            <span className="col" style={{ gap: 2 }}>
              <span className="text-sm">{st.name}</span>
              <span className="muted text-xs">{seen ? `Inside: ${seen}` : 'You cannot tell what is inside.'}</span>
            </span>
            <span className="row">
              <span>💠 {fmtInt(st.price)}</span>
              <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.buyAndCut(st.id)}>
                Buy and cut
              </button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** On a land's place sheet: its hidden master, if it has one. */
export function MasterPanel({ regionId }: { regionId: string }) {
  const game = useGame();
  const s = game.state;
  const m = masterHere(s, regionId);
  const odds = useOdds(!!m && !masterTaught(s, regionId));
  if (!m) return null;
  const taught = masterTaught(s, regionId);
  const waiting = s.finds.waiting?.regionId === regionId ? daysWaited(s) : null;
  const blocker = masterBlocker(s, regionId);
  return (
    <section className="panel col stack-2">
      <div className="spread wrap">
        <strong>🧘 {m.name}</strong>
        <span className="muted text-sm">A hidden master</span>
      </div>
      <span className="muted text-sm">
        Sits {m.sits}. {taught ? 'They have taught you what they will this life.' : 'Wait on them a year without leaving this land, or challenge them for it now.'}
      </span>
      {!taught && <span className="muted text-xs">Your odds in a challenge now: about {pct(odds.master)}.</span>}
      {waiting !== null && <Bar value={waiting} max={MASTER_WAIT_DAYS} label={`Waited ${waiting} of ${MASTER_WAIT_DAYS} days`} />}
      {!taught && (
        <div className="row wrap">
          {waiting === null && (
            <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.waitOnMaster(regionId)}>
              Wait on them
            </button>
          )}
          <ConfirmButton
            className="small"
            disabled={!!blocker}
            title={blocker ?? undefined}
            question={`Challenge ${m.name}? They are well past you. Win, and they teach you now; lose, and they will not see you for a season${waiting !== null ? ', and your waiting is lost' : ''}.`}
            confirm="Challenge"
            onConfirm={() => game.challengeMaster(regionId)}
          >
            Challenge them
          </ConfirmButton>
          {blocker && <span className="muted text-sm">{blocker}</span>}
        </div>
      )}
    </section>
  );
}

/** On a land's place sheet: the graves your earlier lives left there. */
export function GravesPanel({ regionId }: { regionId: string }) {
  const game = useGame();
  const s = game.state;
  const graves = gravesHere(s, regionId);
  if (!graves.length) return null;
  return (
    <section className="panel col stack-2">
      <strong>🪦 Graves of your earlier lives</strong>
      {graves.map((g) => {
        const blocker = graveBlocker(s, g);
        const what = [g.stones ? `${fmtInt(g.stones)} spirit stones` : '', ...g.items.map((x) => `${x.qty} ${ITEMS[x.itemId]?.name ?? x.itemId}`)].filter(Boolean).join(', ');
        return (
          <div key={g.life} className="spread wrap">
            <span className="col" style={{ gap: 2 }}>
              <span className="text-sm">
                {g.name}, life {g.life}, who reached {realmTitle(g.realm)}
              </span>
              <span className="muted text-xs">Keeps {what || 'a letter'}. {blocker ?? 'Its seal knows you.'}</span>
              {/* The Foundations audit, 8 Dec 2026 */}
              <PastLifeDeed grave={g} />
            </span>
            <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.openGrave(g.life)}>
              Sweep and open
            </button>
          </div>
        );
      })}
    </section>
  );
}

/** On a land of the World Below you stand in: the Ghost Market and the Arena of the Drowned. */
export function BelowPanel() {
  const game = useGame();
  const s = game.state;
  const odds = useOdds(inBelow(s));
  if (!inBelow(s)) return null;
  const lots = ghostLots(s);
  const arena = arenaBlocker(s);
  return (
    <section className="panel col stack-3">
      <div className="col stack-2">
        <div className="spread wrap">
          <strong>👻 The Ghost Market</strong>
          <span className="muted text-sm">New lots each day</span>
        </div>
        <span className="muted text-xs">It sets up wherever the dead gather. The last lot is cheap because somebody else wanted it: they will be waiting outside (your odds against them: about {pct(odds.rival)}).</span>
        {lots.length === 0 && <span className="muted text-sm">You have bought everything on the tables today.</span>}
        {lots.map((lot) => {
          const blocker = ghostBlocker(s, lot);
          return (
            <div key={lot.id} className="spread wrap stall-row">
              <span className="text-sm">
                {ITEMS[lot.itemId]?.icon} {lot.qty} {ITEMS[lot.itemId]?.name ?? lot.itemId}
                {lot.contested && <span className="warning-text"> · contested</span>}
              </span>
              <span className="row">
                <span>💠 {fmtInt(lot.price)}</span>
                {lot.contested ? (
                  <ConfirmButton
                    className="small"
                    disabled={!!blocker}
                    title={blocker ?? undefined}
                    question="The ghost who bid against you will be waiting at the market's edge. Beat them and it is yours; lose, and they take it, and what you paid is gone."
                    confirm="Buy it anyway"
                    onConfirm={() => game.buyGhostLot(lot.id)}
                  >
                    Buy
                  </ConfirmButton>
                ) : (
                  <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.buyGhostLot(lot.id)}>
                    Buy
                  </button>
                )}
              </span>
            </div>
          );
        })}
      </div>
      <div className="col stack-2">
        <div className="spread wrap">
          <strong>🏟️ The Arena of the Drowned</strong>
          <span className="muted text-sm">Once a week · next in {boardDaysLeft(s) === 1 ? 'a day' : `${boardDaysLeft(s)} days`}</span>
        </div>
        <span className="muted text-xs">
          {ARENA_ROUNDS} rounds against rising foes, one after another, with no rest between. Each round won pays more than the last; the first lost ends it. Your odds now: about {pct(odds.arenaFirst)} in the first round, {pct(odds.arenaLast)} in the last.
        </span>
        <div className="row wrap">
          <ConfirmButton className="small primary" disabled={!!arena} title={arena ?? undefined} question={`Step onto the sand for ${ARENA_ROUNDS} rounds? You fight from the vitality you have now.`} confirm="Fight" onConfirm={() => game.fightArena()}>
            Step onto the sand
          </ConfirmButton>
          {arena && <span className="muted text-sm">{arena}</span>}
        </div>
      </div>
    </section>
  );
}

/** What an earlier life's seal still holds, and the realm each part to come opens at. */
function SealStillHeld({ life, realm, held, next, hall }: { life: number; realm: number; held: number; next: { realm: number; stones: number }[]; hall: boolean }) {
  const soon = next.slice(0, 3);
  const later = next.slice(3);
  const laterStones = later.reduce((a, p) => a + p.stones, 0);
  return (
    <div className="col" style={{ gap: 4 }}>
      <span className="text-sm">
        {fmtInt(held)} spirit stones still sealed by life {life}. A part opens to you as you reach each realm again, each worth about the same time at that realm, and the last at {realmTitle(realm)}.
      </span>
      {!hall && <span className="muted text-sm">It waits in the clan’s hall: found the clan again to take it.</span>}
      {soon.length > 0 && (
        <ul className="col text-sm" style={{ gap: 2, margin: 0, paddingLeft: 18 }}>
          {soon.map((p) => (
            <li key={p.realm}>
              <span className="num">{fmtInt(p.stones)}</span> at {realmTitle(p.realm)}
            </li>
          ))}
          {later.length > 0 && (
            <li>
              <span className="num">{fmtInt(laterStones)}</span> more over the {later.length} realms after, up to {realmTitle(later[later.length - 1].realm)}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/** On the Clan page: seal stones for the next of your blood, or open what an earlier life sealed. */
export function BloodlineSeal() {
  const game = useGame();
  const s = game.state;
  const most = Math.floor(s.spiritStones * SEAL_MAX_SHARE);
  const [amount, setAmount] = useState(0);
  const waiting = sealWaiting(s);
  const held = sealStillHeld(s);
  const blocker = sealBlocker(s, amount);
  return (
    <>
      <div className="section-title">Sealed for your blood</div>
      <section className="panel col mb-4" style={{ gap: 8 }}>
        {waiting && <SealStillHeld life={waiting.life} realm={waiting.realm} held={held.held} next={held.next} hall={s.clan.founded} />}
        {/* The Foundations audit, 8 Dec 2026 */}
        {waiting && <PastLifeDeed sealLife={waiting.life} />}
        <span className="muted text-sm">
          Seal up to half of what you hold in the clan’s hall, once a life. The next of your blood takes a part of it at birth and more at each realm they reach, the last at the realm you are in now, {realmTitle(s.player.realm)}.
        </span>
        <div className="row wrap">
          <label className="row">
            <span className="text-sm">Stones</span>
            <DraftNumber live min={0} max={most} value={amount} onCommit={setAmount} aria-label="Spirit stones to seal" />
          </label>
          <ConfirmButton
            className="small"
            disabled={!!blocker}
            title={blocker ?? undefined}
            question={`Seal ${fmtInt(amount)} spirit stones for the next of your blood? They are gone from this life.`}
            confirm="Seal them"
            onConfirm={() => game.sealInheritance(amount) && setAmount(0)}
          >
            Seal
          </ConfirmButton>
          {blocker && amount > 0 && <span className="muted text-sm">{blocker}</span>}
        </div>
      </section>
    </>
  );
}
