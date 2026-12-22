import { useState } from 'react';
import { MONSTERS } from '../data/combat';
import { ITEMS } from '../data/items';
import { MASK_NAME_MAX, MASK_REALM, NEMESIS_WOUND_PCT } from '../data/renown';
import { realmTitle } from '../data/realms';
import { currentRegionId, regionName } from '../engine/systems/place';
import {
  answerWords,
  blackBlocker,
  blackLots,
  heroBlocker,
  heroOffer,
  maskBlocker,
  maskOn,
  nemesisLeftSec,
  nemesisOdds,
  renown,
  renownWords,
} from '../engine/systems/renown';
import { DuelReplay, type DuelShow } from './DuelReplay';
import { duration, fmtInt } from './format';
import { chancePct } from './oddsText';
import { useGame } from './useGame';
import { maskShut } from '../engine/systems/maskFace';
import type { ReactNode } from 'react';
import { WhoKnowsYouNote } from './WhoKnowsYou'; // the Foundations audit, 8 Dec 2026

/** What a mask is, said where it is put on (docs/MASK-IDENTITY-PLAN.md). */
const MASK_TERMS =
  'The cast knows each face apart: the mask makes its own friends and enemies, starting from nobody, and only your Dao companion sees through it. Masked, you leave behind your abode (its rooms and its qi), your sect, the sect you founded, those travelling with you and the Martial Stage, your partner does not fight beside you, and a mask cannot swear a Dao vow. Seen through, everyone holds you to the worse of your two faces.';

/** A page a mask cannot use: why, and the way back. */
export function MaskShut({ what, children }: { what: Parameters<typeof maskShut>[1]; children: ReactNode }) {
  const game = useGame();
  const why = maskShut(game.state, what);
  if (!why) return <>{children}</>;
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h2 className="h3">In a mask</h2>
      <span className="text-sm">{why}</span>
      <button className="small primary" style={{ alignSelf: 'flex-start' }} onClick={() => game.wearMask(false)}>
        Take the mask off
      </button>
    </section>
  );
}

// Your name in the world (roadmap stage 60, Release 3; systems/renown.ts).

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Famed and Feared", or "Unknown". */
function wordsFor(words: { fame: string | null; infamy: string | null }): string {
  return [words.fame, words.infamy].filter(Boolean).join(' and ') || 'Unknown';
}

/** On the Character page: what the lands say of you, a rumour against you, a nemesis, and your mask. */
export function YourNamePanel() {
  const game = useGame();
  const s = game.state;
  const r = renown(s);
  const [show, setShow] = useState<DuelShow | null>(null);
  const [maskName, setMaskName] = useState('');
  const lands = Object.entries(r.lands)
    .filter(([, l]) => l.fame >= 1 || l.infamy >= 1)
    .sort((a, b) => b[1].fame + b[1].infamy - (a[1].fame + a[1].infamy))
    .slice(0, 5);
  const left = nemesisLeftSec(s);
  const n = r.nemesis;
  const mask = r.mask;
  const blocked = maskBlocker(s, maskName);
  return (
    <section className="panel col stack-2" data-focus="your-name">
      <h2 className="h3">Your name in the world</h2>
      <span className="muted text-sm detail-2">
        Fame and infamy come from deeds, not your realm, land by land, and word spreads slowly to the lands a road away. Fame softens prices and brings a
        hero&rsquo;s requests; infamy bars some doors and opens the black stalls and the Ghost Market wider.
      </span>
      {lands.length === 0 ? (
        <span className="faint text-sm">Nobody anywhere knows your name yet.</span>
      ) : (
        <div className="col text-sm" style={{ gap: 3 }}>
          {lands.map(([id, l]) => (
            <span key={id} className="spread">
              <span>
                {regionName(id)}
                {id === currentRegionId(s) && <span className="faint"> · here</span>}
              </span>
              <span>
                <strong>{wordsFor(renownWords(s, id))}</strong>
                <span className="faint">
                  {' '}
                  · fame {Math.floor(l.fame)}, infamy {Math.floor(l.infamy)}
                </span>
              </span>
            </span>
          ))}
        </div>
      )}
      {r.rumour && (
        <span className="warning-text text-sm">
          {r.rumour.text} {capitalise(answerWords(r.rumour.answers))} would answer it.
        </span>
      )}
      {n && left === null && <span className="faint text-sm">{n.name}, {n.why}, is away training to surpass you.</span>}
      {n && left !== null && (
        <div className="card col stack-1">
          <strong className="warning-text">{n.name} is back for you</strong>
          <span className="text-sm">
            {n.name}, {n.why}, has trained a realm stronger, and is matched to you as you are now. Your odds: <strong>{chancePct(nemesisOdds(game))}</strong>.
            Win, and your name goes up; lose, and you are wounded ({NEMESIS_WOUND_PCT}% cultivation for a while), nothing taken.
          </span>
          <span className="faint text-xs">They strike on their own in {duration(left)}.</span>
          <button
            className="primary small"
            onClick={() => {
              const res = game.faceNemesis();
              if (res?.result.blows)
                setShow({
                  them: n.name,
                  title: n.name,
                  blows: res.result.blows,
                  won: res.result.won,
                  text: res.text,
                  rules: 'Fought as a duel is: plain blows, elements, critical blows and realm. The first driven below half their vitality gives way. Losing wounds you; nothing is taken.',
                });
            }}
          >
            Meet them
          </button>
        </div>
      )}
      <div className="col text-sm" style={{ gap: 4 }}>
        <strong>A mask</strong>
        {/* Under which name this land knows what you do: the Foundations audit, 8 Dec 2026. */}
        <WhoKnowsYouNote />
        {mask && !mask.exposed ? (
          <>
            <span className={maskOn(s) ? 'jade' : 'faint'}>
              {maskOn(s) ? `Wearing it: what you do now is the work of ${mask.name}.` : `${mask.name} is put away: what you do now is yours.`}
            </span>
            <span className="faint text-xs">{MASK_TERMS}</span>
            <button className="small" onClick={() => game.wearMask(!mask.on)}>
              {mask.on ? 'Take the mask off' : `Put on ${mask.name}`}
            </button>
          </>
        ) : (
          <>
            <span className="faint detail-2">
              {mask?.exposed ? `${mask.name} was seen through. A new name starts unknown everywhere.` : 'Deeds done in a mask go to its own name, until someone sees through it.'} {MASK_TERMS}
              {s.player.realm < MASK_REALM ? ` From ${realmTitle(MASK_REALM)}.` : ''}
            </span>
            {s.player.realm >= MASK_REALM && (
              <div className="row wrap" style={{ gap: 6 }}>
                <input aria-label="The mask's name" value={maskName} maxLength={MASK_NAME_MAX} placeholder="A false name" onChange={(e) => setMaskName(e.target.value)} />
                <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.makeMask(maskName) && setMaskName('')}>
                  Put on a mask
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {show && <DuelReplay show={show} onDone={() => setShow(null)} />}
    </section>
  );
}

/** In a town: what it says of you, the hero's request it keeps, and a black stall for the notorious. */
export function TownAnswers() {
  const game = useGame();
  const s = game.state;
  const words = renownWords(s, currentRegionId(s));
  const offer = heroOffer(s);
  const hero = renown(s).hero;
  const lots = blackLots(s);
  if (!words.fame && !words.infamy && !hero) return null;
  const heroWhy = heroBlocker(s);
  return (
    <section className="panel col stack-2" data-focus="town-answers">
      <strong>Here you are {wordsFor(words)}</strong>
      {/* Your own name or a mask's, said in town: the Foundations audit, 8 Dec 2026. */}
      <WhoKnowsYouNote />
      {offer && (
        <div className="spread wrap text-sm">
          <span>
            A hero&rsquo;s request: put down {offer.qty} {MONSTERS[offer.monsterId]?.name ?? offer.monsterId}, for 💠 {fmtInt(offer.stones)} and your name.
          </span>
          <button className="small" onClick={() => game.takeHeroRequest()}>
            Take it
          </button>
        </div>
      )}
      {hero && (
        <div className="spread wrap text-sm">
          <span>
            {regionName(hero.regionId)} asked you to put down {hero.qty} {MONSTERS[hero.monsterId]?.name ?? hero.monsterId}.{heroWhy ? ` ${heroWhy}` : ''}
          </span>
          <span className="row">
            <button className="small" disabled={!!heroWhy} title={heroWhy ?? undefined} onClick={() => game.finishHeroRequest()}>
              Hand it in
            </button>
            <button className="small" onClick={() => game.dropHeroRequest()}>
              Give it up
            </button>
          </span>
        </div>
      )}
      {lots.length > 0 && (
        <div className="col stack-1">
          <span className="muted text-xs">A black stall, for someone with your name: what this land&rsquo;s beasts drop, no questions asked. New lots each day.</span>
          {lots.map((lot) => {
            const blocked = blackBlocker(s, lot);
            return (
              <div key={lot.id} className="spread wrap stall-row">
                <span className="text-sm">
                  {ITEMS[lot.itemId]?.icon} {lot.qty} {ITEMS[lot.itemId]?.name ?? lot.itemId}
                </span>
                <span className="row">
                  <span>💠 {fmtInt(lot.price)}</span>
                  <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.buyBlackLot(lot.id)}>
                    Buy
                  </button>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
