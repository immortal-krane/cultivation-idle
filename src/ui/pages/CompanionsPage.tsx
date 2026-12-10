import { RANK } from '../../data/palette';
import { Fragment, useRef, useState } from 'react';
import { keepOrder } from '../keepOrder';
import { GameIcon } from '../art/GameIcon';
import { pathArt } from '../art/gameArt';
import { PATHS } from '../../data/combat';
import {
  affinityStage,
  BOND_PERKS,
  OWN_GIFT_LEVEL,
  ownGift,
  COMPANION_BY_ID,
  COMPANIONS,
  MAX_BOND_LEVEL,
  RIVAL_VOW_RELATION,
  TASTES_REVEALED_AT,
  VOW_AFFINITY,
  type CompanionDef,
} from '../../data/companions';
import { ITEMS } from '../../data/items';
import { compareItems, itemName } from '../../data/itemNames';
import { ALIGNMENT_INFO } from '../../data/sects';
import { playerStats } from '../../engine/stats';
import { CLOSE_FRIEND_AFFINITY, FRIEND_AFFINITY, FRIEND_GIFT, FRIEND_GIFT_FULL_AFFINITY, friendGiftScale, MAX_FRIEND_BONUSES, TRADE_EVERY_DAYS } from '../../data/friendship';
import { bonusFriends, friendGift, friendTier, tradeBlocker, tradeOffer } from '../../engine/systems/friendship';
import { LAYERED, layersOf } from '../../engine/modifiers';
import type { ModifierKey } from '../../data/types';
import { favourBlocker, favourOffer, favoursOwed, heartProgress, natureOf, towardNextFavour, type FavourKind } from '../../engine/systems/natures';
import { DEED_WORDS, FAVOURS_MAX } from '../../data/natures';
import { circle, comfortBlocker, isSworn, kinWord, loanLine, pastimeBlocker, swearBlocker } from '../../engine/systems/circle';
import { IdleHour } from '../IdleHour';
import { natalSpares } from '../../engine/systems/natal';
import {
  affinity,
  bondForLevel,
  bondLevel,
  companionRealmLabel,
  courtCheck,
  dualCultivationPct,
  elementHarmony,
  giftableQty,
  giftCheck,
  giftTaste,
  isKnown,
  partnerAllyPower,
  partnerDef,
  timeCheck,
  tribulationAbsorb,
  vowCost,
  vowRequirements,
} from '../../engine/systems/companions';
import { Bar, ConfirmButton, PageHeader, SteadySelect } from '../components';
import { describeLayered, describeModifier, fmt, pct, fmtInt } from '../format';
import { useGame } from '../useGame';
import { Portrait } from '../art/Portrait';
import { GENDER_INFO, pronouns } from '../../data/pronouns';
import { PageGlyph } from '../art/Art';
import { PersonButton } from '../PersonSheet';
import { PersonNext } from '../PersonNext'; // the Foundations audit, 8 Dec 2026
import { DAY_REAL_SEC } from '../../data/time';
import { REGION_MAP_BY_ID } from '../../data/map';
import { OUTING_DAYS } from '../../data/companionAsks';
import { askBlocker, outingBlocker } from '../../engine/systems/companionAsks';
import { regionName } from '../../engine/systems/place';
import { FavStar } from '../FavStar';
import { favouritesFirst } from '../../engine/systems/presets';
import { bondWord } from '../../data/bondWords';

const TASTE_ICON = { loved: '❤️', liked: '👍', neutral: '·', disliked: '👎' } as const;
const TASTE_GROUPS = [
  ['loved', 'Loved'],
  ['liked', 'Liked'],
  ['neutral', 'Neither here nor there'],
  ['disliked', 'Disliked'],
] as const;
const category = (c: string) => c.charAt(0).toUpperCase() + c.slice(1) + 's';

export function CompanionsPage() {
  const game = useGame();
  const s = game.state;
  const partner = partnerDef(s);
  // Only the opposite sex is courtable, so only the opposite sex is shown. Listing people the game
  // will never let you take the vow with is an invitation it does not intend to honour, and the
  // affinity a player spends on them is spent for nothing.
  const courtable = COMPANIONS.filter((c) => c.id !== partner?.id && c.gender !== s.player.gender);
  // Whoever you are closest to comes first: the list is long enough now that the person you are
  // actually courting should not be somewhere in the middle of it.
  const knownNow = courtable.filter((c) => isKnown(s, c.id)).sort((a, b) => affinity(s, b.id) - affinity(s, a.id));
  const unmet = courtable.filter((c) => !isKnown(s, c.id));
  // Everyone else you know. They will never take the vow with you, but they can be friends, and a
  // friend is worth something now (data/friendship.ts).
  const friendsNow = COMPANIONS.filter((c) => c.id !== partner?.id && c.gender === s.player.gender && isKnown(s, c.id)).sort(
    (a, b) => affinity(s, b.id) - affinity(s, a.id),
  );
  // The order you arrived with holds while you stay on the page: a gift or a trade that lifts someone a
  // rank must not make the card jump from under your thumb. It is sorted again on the next visit.
  const arrived = useRef<string[] | null>(null);
  if (arrived.current === null) arrived.current = [...knownNow, ...friendsNow].map((c) => c.id);
  const known = keepOrder(knownNow, arrived.current, (c) => c.id);
  const friends = keepOrder(friendsNow, arrived.current, (c) => c.id);

  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="companions" size={32} />}
        title="Dao Companion"
        subtitle="The road to immortality is long. Walk it beside someone and you cultivate faster, face heaven’s lightning together, and fight back to back."
      />

      <AskPanel />

      {partner ? (
        <PartnerPanel partner={partner} />
      ) : (
        <section className="panel col mb-4">
          <h3>No Dao companion</h3>
          <span className="muted text-sm">
            Win someone’s heart with gifts, time together and the choices you make in Opportunities. At {VOW_AFFINITY} affinity you may propose the Dao vow.
            Rivals must first warm to you; wandering cultivators must first be met.
            {/* The next step, by name (the UI review, 2026-12-09): who is nearest the vow, and how near. */}
            {knownNow[0] && (
              <>
                {' '}
                <span>
                  Nearest the vow: <strong>{knownNow[0].name}</strong>, {Math.floor(affinity(s, knownNow[0].id))} of {VOW_AFFINITY} affinity
                  {affinity(s, knownNow[0].id) >= VOW_AFFINITY ? <span className="jade">, ready to be asked</span> : null}.
                </span>
              </>
            )}
          </span>
        </section>
      )}

      <div className="section-title">Kindred Spirits</div>
      <div className="muted text-sm mb-3">
        Cultivators of the opposite sex to your own. A Dao vow is a lifelong pairing, and the game does not offer you
        people it will not let you walk that road with.
      </div>
      {known.length > 0 && (
        <section aria-label="Kindred spirits" className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))' }}>
          {favouritesFirst(s, known, (c) => `companion:${c.id}`).map((c) => (
            <CandidateCard key={c.id} def={c} />
          ))}
        </section>
      )}

      {unmet.length > 0 && <NotYetMet count={unmet.length} hints={unmet.map((c) => c.meetHint ?? '')} />}

      {/* Folded, so the people you might take the vow with stay the page and the rest are one line
          until you want them. */}
      {friends.length > 0 && (
        <details className="section-fold">
          <summary className="section-title">
            Friends <span className="faint text-sm">· {friends.filter((c) => friendTier(s, c.id) !== 'none').length} of {friends.length} close enough to trade</span>
          </summary>
          <div className="muted text-sm mb-3">
            Everyone else you know. Gifts and time together work the same way, and a friend is worth having.
          </div>
          <section aria-label="Friends" className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(300px, 100%), 1fr))' }}>
            {favouritesFirst(s, friends, (c) => `companion:${c.id}`).map((c) => (
              <CandidateCard key={c.id} def={c} courtable={false} />
            ))}
          </section>
        </details>
      )}
    </div>
  );
}

/**
 * The people you have not run into yet.
 *
 * These used to be one full-height card each, all of them saying "A stranger on the road" above a
 * single line of hint. With six wanderers in the game that was tolerable; with sixteen it filled
 * half the page with eight identical boxes and buried the people you actually know. A hint is one
 * line of text, so it is presented as one line of text — and read as a set, the hints are more
 * use than they were apart, because they tell you where to go.
 */
/** What your Dao companion or a close friend has asked of you (systems/companionAsks.ts). */
function AskPanel() {
  const game = useGame();
  const s = game.state;
  const ask = s.companions.ask;
  const [said, setSaid] = useState<string | null>(null);
  if (!ask) return said ? <section className="panel col mb-4"><span role="status">{said}</span></section> : null;
  const def = COMPANION_BY_ID[ask.id];
  const blocked = askBlocker(s);
  const left = Math.max(0, ask.untilDay - Math.floor(s.time.worldSec / DAY_REAL_SEC));
  return (
    <section className="panel col mb-4" aria-label={`${def.name} asks`}>
      <div className="spread wrap">
        <h3>{def.name} asks</h3>
        <span className="faint text-xs">{left > 0 ? `${left} ${left === 1 ? 'day' : 'days'} to answer` : 'Last day to answer'}</span>
      </div>
      <span className="text-sm">{ask.text}</span>
      {blocked && <span className="muted text-sm">{blocked}</span>}
      <div className="row wrap">
        <button className={blocked ? 'small' : 'primary small'} disabled={!!blocked} onClick={() => setSaid(game.answerCompanionAsk())}>
          {ask.kind === 'gift' ? 'Give it' : ask.kind === 'foe' ? 'Tell them it is done' : 'Meet them'}
        </button>
        <button className="small" onClick={() => game.declineCompanionAsk()}>
          Not this time
        </button>
      </div>
      <span className="faint text-xs detail-2">Answering warms them, and your bond if it is your Dao companion. Saying no, or letting it lapse, cools them a little.</span>
    </section>
  );
}

/** Days on the road with your Dao companion, in a region you know (systems/companionAsks.ts). */
function Outing() {
  const game = useGame();
  const s = game.state;
  const out = s.companions.outing;
  const places = s.map.visited.filter((id) => (REGION_MAP_BY_ID[id]?.realmReq ?? 99) <= s.player.realm);
  const [where, setWhere] = useState<string>(places[0] ?? '');
  const today = Math.floor(s.time.worldSec / DAY_REAL_SEC);
  if (out) {
    const left = Math.max(0, out.untilDay - today);
    return (
      <div className="col stack-1">
        <strong className="text-sm">On the road</strong>
        <span className="muted text-sm">
          In {regionName(out.regionId)} together, home in {left} {left === 1 ? 'day' : 'days'}. Dual cultivation waits until you are back.
        </span>
      </div>
    );
  }
  if (!places.length) return null;
  const blocked = outingBlocker(s, where || places[0]);
  return (
    <div className="col stack-1">
      <strong className="text-sm">An outing together</strong>
      <span className="faint text-xs detail-2">
        {OUTING_DAYS} days in a region you know: you come home with its goods, a deeper bond, and sometimes a moment worth remembering. Dual cultivation waits while
        you are away.
      </span>
      <div className="row wrap">
        <SteadySelect aria-label="Where to go together" value={where || places[0]} onChange={(e) => setWhere(e.target.value)}>
          {places.map((id) => (
            <option key={id} value={id}>
              {regionName(id)}
            </option>
          ))}
        </SteadySelect>
        <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.startOuting(where || places[0])}>
          Set out together
        </button>
      </div>
      {blocked && <span className="muted text-xs">{blocked}</span>}
    </div>
  );
}

function NotYetMet({ count, hints }: { count: number; hints: string[] }) {
  return (
    <details className="panel venue mt-3">
      <summary>
        <span className="venue-title">Not yet met</span>
        <span className="faint text-xs">
          {count} {count === 1 ? 'cultivator walks' : 'cultivators walk'} the same road and have not crossed yours
        </span>
      </summary>
      <p className="muted text-sm">
        Wandering cultivators are met by living the life that meets them: where you gather, what you fight, and which
        Opportunities you take. You cannot seek them out directly.
      </p>
      <ul className="meet-hints">
        {hints.map((hint, i) => (
          <li key={i} className="faint text-sm">
            {hint}
          </li>
        ))}
      </ul>
    </details>
  );
}

function PartnerPanel({ partner }: { partner: CompanionDef }) {
  const game = useGame();
  const s = game.state;
  const level = bondLevel(s);
  const capped = level >= MAX_BOND_LEVEL;
  const cur = bondForLevel(level);
  const next = bondForLevel(level + 1);
  const harmony = elementHarmony(s);
  const attack = playerStats(s, game.mods()).attack;

  return (
    <section className="panel col partner-panel mb-4">
      <div className="spread wrap">
        <div className="row stack-3">
          <Portrait gender={partner.gender} seed={partner.id} element={partner.element} alignment={partner.alignment} path={partner.path} size={88} title={partner.name} />
          <h3>
            {partner.name} <span className="faint">{GENDER_INFO[partner.gender].icon}</span> <span className="faint text-base">{partner.title}</span>
          </h3>
        </div>
        <span className="tag" style={{ color: RANK[4], borderColor: RANK[4] }}>
          💞 Dao Companion
        </span>
      </div>
      <div className="two-col">
        <div className="col">
          <div className="kv detail-2">
            <span>Cultivation</span>
            <span>{companionRealmLabel(s, partner.id)}</span>
            <span>Path</span>
            <span>
              <GameIcon src={pathArt(partner.path)} fallback={PATHS[partner.path].icon} /> {PATHS[partner.path].name}
            </span>
            <span>Sworn</span>
            <span>{s.companions.vowAt ? new Date(s.companions.vowAt).toLocaleDateString() : '·'}</span>
          </div>
          <div className="spread">
            <strong>
              Bond level {level} / {MAX_BOND_LEVEL}
            </strong>
            <span className="faint text-xs">
              {capped ? 'Eternal' : `${fmt(s.companions.bond - cur)} / ${fmt(next - cur)}`}
            </span>
          </div>
          <Bar kind="violet" value={capped ? 1 : (s.companions.bond - cur) / (next - cur)} max={1} />
          <span className="muted text-sm">{bondWord((level / MAX_BOND_LEVEL) * 100, heartProgress(s, partner.id).won, partner.gender)}</span>
          <Nature def={partner} />
          <label className="setting-row">
            <span>
              Dual cultivation
              <div className="faint text-xs">Meditate together for faster, steadier cultivation. Your partner cultivates half again as fast while you do (a rival already keeps pace with you).</div>
            </span>
            <input type="checkbox" checked={s.companions.dualCultivation} onChange={(e) => game.setDualCultivation(e.target.checked)} />
          </label>
          <div className="kv text-sm">
            <span>While meditating</span>
            <span>
              ×{(1 + (dualCultivationPct(level) + harmony) / 100).toFixed(2)} cultivation, on top of every other bonus; +{5 + level}% stability
            </span>
            <span>Elemental harmony</span>
            <span className={harmony > 0 ? 'jade' : harmony < 0 ? 'danger-text' : 'muted'}>
              {harmony > 0 ? 'Your qi flows together' : harmony < 0 ? 'Your elements clash' : 'Neutral'} ({harmony >= 0 ? '+' : ''}{harmony}%)
            </span>
            <span>In a tribulation</span>
            <span>Takes {pct(tribulationAbsorb(s), 1)} of each bolt</span>
            <span>In combat</span>
            <span>Strikes for {pct(partnerAllyPower(s, attack), 0)} of your attack</span>
          </div>
          <BondsLayer />
        </div>
        <div className="col">
          <strong>Bond perks</strong>
          {BOND_PERKS.map((p) => (
            <div key={p.name} className={`${level >= p.level ? '' : 'faint'} text-sm`}>
              {level >= p.level ? '✓' : `Lv ${p.level}`} <strong>{p.name}</strong>, {p.text}
              {p.level === OWN_GIFT_LEVEL && ` For ${partner.name}: ${sayGift(ownGift(partner).key, ownGift(partner).value)}.`}
            </div>
          ))}
          <GiftAndTime def={partner} />
          <IdleHour id={partner.id} />
          <PersonButton id={partner.id} />
          <Outing />
          <ConfirmButton
            className="small danger"
            question={`Break your Dao vow with ${partner.name}? They will never accept another, and your Dao Heart will suffer.`}
            confirm="Break the vow"
            onConfirm={() => game.dissolveBond()}
          >
            Dissolve the vow
          </ConfirmButton>
        </div>
      </div>
    </section>
  );
}

export function CandidateCard({ def, courtable = true }: { def: CompanionDef; courtable?: boolean }) {
  const game = useGame();
  const s = game.state;
  const aff = affinity(s, def.id);
  const stage = affinityStage(aff);
  const align = ALIGNMENT_INFO[def.alignment];
  const court = courtCheck(s, def.id);
  const reqs = vowRequirements(s, def.id);
  const canVow = reqs.every((r) => r.met);

  return (
    <div className="card">
      <div className="row" style={{ gap: 10 }}>
        <Portrait gender={def.gender} seed={def.id} element={def.element} alignment={def.alignment} path={def.path} size={72} title={def.name} />
        <div className="col" style={{ gap: 2, flex: 1 }}>
          <div className="spread wrap">
            <strong>
              {def.name} <span className="faint">{GENDER_INFO[def.gender].icon}</span> <FavStar fav={`companion:${def.id}`} name={def.name} />
            </strong>
            <span className="tag" style={{ color: align.color, borderColor: align.color }}>
              {align.name}
            </span>
          </div>
          {/* Beside the portrait, where there was room, rather than a line of its own. */}
          <span>
            <PersonButton id={def.id} />
          </span>
        </div>
      </div>
      <div className="muted text-sm">
        {def.title} · {def.kind === 'rival' ? 'Rival' : 'Wanderer'}
      </div>
      {/* What waits on you, else what opens next (the Foundations audit, 8 Dec 2026). */}
      <PersonNext id={def.id} compact />
      <div className="kv text-sm detail-2">
        <span>Cultivation</span>
        <span>{companionRealmLabel(s, def.id)}</span>
        <span>Path</span>
        <span>
          <GameIcon src={pathArt(def.path)} fallback={PATHS[def.path].icon} /> {PATHS[def.path].name}
        </span>
      </div>
      <div className="muted text-sm detail-2">{def.personality}</div>
      <Nature def={def} />
      {/* A stranger's card says "Stranger" already: the line for how close you are waits for any warmth. */}
      {aff > 0 && <span className="muted text-sm detail-2">{bondWord(aff, heartProgress(s, def.id).won, def.gender)}</span>}
      <div className="spread">
        <span style={{ color: stage.color }}>{stage.name}</span>
        {/* A rival has a second measure, the rivalry, which the vow also asks for: named on the same
            line, so the two numbers are not read as one (a player at 97 affinity read 48 as a bug). */}
        <span className="faint detail-2" title={def.kind === 'rival' ? `Affinity is how warm ${def.name} is to you. The rivalry is a second measure; the vow asks ${RIVAL_VOW_RELATION}.` : undefined}>
          affinity {aff} / 100
          {def.kind === 'rival' && s.rivals[def.id] ? ` · rivalry ${s.rivals[def.id].relation} / ${RIVAL_VOW_RELATION}` : ''}
        </span>
      </div>
      <div className="bar">
        <div className="fill" style={{ width: `${aff}%`, background: stage.color }} />
      </div>
      <div className="text-xs">
        {aff >= TASTES_REVEALED_AT ? (
          <>
            <div>
              ❤️ Loves: {def.loves.map((id) => ITEMS[id]?.name ?? id).join(', ')}
            </div>
            <div>👍 Likes: {def.likes.map(category).join(', ')}</div>
            <div>👎 Dislikes: {def.dislikes.map(category).join(', ')}</div>
          </>
        ) : (
          <span className="faint detail-2">Their tastes are a mystery until you are Acquainted.</span>
        )}
      </div>
      {court.ok ? <GiftAndTime def={def} /> : <span className="warning-text text-xs">{court.reason}</span>}
      <Friendship def={def} />
      <Favours def={def} />
      <Circle def={def} />
      {courtable && court.ok && aff >= 60 && (
        <div className="col text-xs" style={{ gap: 3 }}>
          <strong>The Dao vow</strong>
          {reqs.map((r) => (
            <Fragment key={r.label}>
              <span className={r.met ? 'jade' : 'danger-text'}>
                {r.met ? '✓' : '✗'} {r.label}
              </span>
            </Fragment>
          ))}
          <ConfirmButton
            className={canVow ? 'primary' : ''}
            disabled={!canVow}
            question={`Swear the Dao vow with ${def.name} for ${fmtInt(vowCost(s))} spirit stones? You may have only one Dao companion.`}
            confirm="Swear the vow"
            onConfirm={() => game.proposeVow(def.id)}
          >
            💞 Propose the Dao vow
          </ConfirmButton>
        </div>
      )}
    </div>
  );
}

/**
 * Their nature (roadmap stage 60): two traits, what pleases and what offends them, the last things
 * that moved them, and how near their heart is to being won wholly.
 */
function Nature({ def }: { def: CompanionDef }) {
  const s = useGame().state;
  const traits = natureOf(s, def.id);
  if (!traits.length) return null;
  const notes = (s.natures?.notes[def.id] ?? []).slice(-2).reverse();
  const heart = heartProgress(s, def.id);
  const glad = [...new Set(traits.flatMap((t) => t.likes))].map((d) => DEED_WORDS[d]);
  const mind = [...new Set(traits.flatMap((t) => t.dislikes))].map((d) => DEED_WORDS[d]);
  const gift = traits[0].wholly.text;
  const p = pronouns(def.gender);
  return (
    <div className="col text-xs" style={{ gap: 3 }}>
      {/* Folded, as the card's other long lines are: a phone page of ten friends stays a screen (roadmap stage 60). */}
      <details>
        <summary>
          <strong>Nature:</strong> {traits.map((t) => t.name).join(' and ')}
        </summary>
        <div className="col" style={{ gap: 3, marginTop: 3 }}>
          <span className="faint">
            Glad of {glad.join(', ')}. Minds {mind.join(', ')}.
          </span>
          {notes.map((n, i) => (
            <span key={i} className={n.pleased ? 'jade' : 'warning-text'}>
              {n.text}
            </span>
          ))}
        </div>
      </details>
      {heart.won ? (
        <span className="jade">
          Heart won wholly: {p.they} {gift}.
        </span>
      ) : affinity(s, def.id) >= 100 ? (
        <span className="faint">
          Heart {heart.have} / {heart.need}: each deed {def.name} is glad of brings it nearer. Won wholly, {p.they} {gift}.
        </span>
      ) : null}
    </div>
  );
}

/** Favours owed at a full bond (roadmap stage 60): gifts and time together go on as favours, called in here. */
function Favours({ def }: { def: CompanionDef }) {
  const game = useGame();
  const s = game.state;
  if (affinity(s, def.id) < 100 && favoursOwed(s, def.id) < 1) return null;
  const owed = favoursOwed(s, def.id);
  const next = towardNextFavour(s, def.id);
  const kinds: { kind: FavourKind; label: string }[] = [
    { kind: 'gift', label: 'A gift' },
    { kind: 'insight', label: 'Insight' },
    { kind: 'help', label: 'Help' },
  ];
  return (
    <div className="col text-xs" style={{ gap: 4 }}>
      <strong>
        Favours owed: {owed} / {FAVOURS_MAX}
      </strong>
      <span className="faint">
        {next === null ? 'No more can be owed until you call one in.' : `${next} more ${next === 1 ? 'gift or time together' : 'gifts or times together'} at a full bond for the next.`}
      </span>
      {owed > 0 && (
        <div className="row wrap" style={{ gap: 6 }}>
          {kinds.map(({ kind, label }) => {
            const blocked = favourBlocker(s, def.id, kind);
            return (
              <button key={kind} className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.callFavourOf(def.id, kind)}>
                {label}: {favourOffer(s, def.id, kind)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Your circle has a life (roadmap stage 60, Release 2): sworn kin, a loan, a loss to answer, their
 * news and an idle hour together. Folded where it can be, so a phone page of ten friends stays short.
 */
function Circle({ def }: { def: CompanionDef }) {
  const game = useGame();
  const s = game.state;
  const sworn = isSworn(s, def.id);
  const swear = swearBlocker(s, def.id);
  const loan = loanLine(s, def.id);
  const mourning = !comfortBlocker(s, def.id);
  const news = circle(s).news[def.id] ?? [];
  const idle = !pastimeBlocker(s, def.id);
  if (!sworn && swear && !loan && !mourning && !news.length && !idle) return null;
  const first = circle(s).sworn.find((id) => friendTier(s, id) === 'close') === def.id;
  return (
    <div className="col text-xs" style={{ gap: 4 }}>
      {sworn && (
        <span>
          <strong>Sworn {kinWord(s, def.id)}</strong>
          {first && <span className="jade"> · fights beside you</span>}
        </span>
      )}
      {!swear && (
        <button className="small" onClick={() => game.swearKin(def.id)}>
          🍶 Swear to be sworn {kinWord(s, def.id)}
        </button>
      )}
      {loan && <span className="faint">{loan}</span>}
      {mourning && (
        <button className="small" onClick={() => game.sendComfort(def.id)}>
          🕯️ Send {def.name} words of comfort
        </button>
      )}
      {news.length > 0 && (
        <details>
          <summary>
            <strong>News:</strong> {news.at(-1)!.text}
          </summary>
          <div className="col faint" style={{ gap: 3, marginTop: 3 }}>
            {news.slice(0, -1).reverse().map((n, i) => (
              <span key={i}>{n.text}</span>
            ))}
          </div>
        </details>
      )}
      {idle && <IdleHour id={def.id} />}
    </div>
  );
}

/**
 * What getting on well with someone is worth, short of the vow: a weekly trade from their path,
 * and a lasting bonus once you are close. A player found that once they had a partner, everyone
 * else's affinity did nothing at all.
 */
function Friendship({ def }: { def: CompanionDef }) {
  const game = useGame();
  const s = game.state;
  const tier = friendTier(s, def.id);
  // As it stands now: a close friend's gift grows with the friendship, to twice its size at 100.
  const gift = (tier === 'close' ? friendGift(s, def) : FRIEND_GIFT[def.path]).map((m) => sayGift(m.key, m.value)).join(', ');
  const full = FRIEND_GIFT[def.path].map((m) => sayGift(m.key, m.value * friendGiftScale(FRIEND_GIFT_FULL_AFFINITY))).join(', ');
  const grows = tier === 'close' && affinity(s, def.id) < FRIEND_GIFT_FULL_AFFINITY ? ` At ${FRIEND_GIFT_FULL_AFFINITY} affinity: ${full}.` : '';
  if (tier === 'none') {
    if (s.companions.partner === def.id) return null;
    return (
      <span className="faint text-xs detail-2">
        At {FRIEND_AFFINITY} affinity {def.name} becomes a friend and will trade with you. At {CLOSE_FRIEND_AFFINITY}, a close friend lends you {gift}.
      </span>
    );
  }
  const offer = tradeOffer(s, def.id);
  const blocked = tradeBlocker(s, def.id);
  const lending = bonusFriends(s).some((d) => d.id === def.id);
  // A choice only matters with more close friends than bonuses that count (Aprix).
  const closeCount = COMPANIONS.filter((d) => friendTier(s, d.id) === 'close').length;
  const picked = (s.companions.bonusPick ?? []).includes(def.id);
  return (
    <div className="col text-xs" style={{ gap: 4 }}>
      <strong>{tier === 'close' ? 'Close friend' : 'Friend'}</strong>
      {tier === 'close' ? (
        <span className={lending ? 'jade' : 'faint'}>
          {lending ? `Lends you ${gift}.${grows}` : `Would lend you ${gift}, but only ${MAX_FRIEND_BONUSES} friends' bonuses count: the ones you choose, then the closest.`}
        </span>
      ) : (
        <span className="faint">At {CLOSE_FRIEND_AFFINITY} affinity, lends you {gift}.</span>
      )}
      {tier === 'close' && closeCount > MAX_FRIEND_BONUSES && (
        <label className="row">
          <input type="checkbox" checked={picked} onChange={(e) => game.pickBonusFriend(def.id, e.target.checked)} />
          <span>Count {def.name}&rsquo;s bonus first</span>
        </label>
      )}
      {offer && (
        <>
          <span>
            Will trade {offer.gives.qty > 1 ? `${offer.gives.qty}× ` : ''}
            {ITEMS[offer.gives.itemId].icon} {ITEMS[offer.gives.itemId].name} for one {ITEMS[offer.wants].icon} {ITEMS[offer.wants].name}, once every {TRADE_EVERY_DAYS} days.
          </span>
          <button className="small" disabled={!!blocked} onClick={() => game.tradeWithFriend(def.id)}>
            {blocked ? `🤝 ${blocked}` : `🤝 Trade with ${def.name}`}
          </button>
        </>
      )}
    </div>
  );
}

/** A friend's or partner's bonus: a rate multiplies (Bonds of the heart), anything else adds. */
function sayGift(key: string, value: number): string {
  const v = Math.round(value * 10) / 10;
  return LAYERED.has(key as ModifierKey) ? describeLayered(key, v) : describeModifier(key, v);
}

/**
 * What the bond and your close friends come to together, as it stands: one layer that multiplies
 * every other bonus (the progression rework). So keeping them up shows on the page.
 */
function BondsLayer() {
  const game = useGame();
  const mods = game.mods();
  const keys: [ModifierKey, string][] = [['cultivationPct', 'cultivation'], ['attackPct', 'attack'], ['maxHpPct', 'vitality'], ['insightPct', 'Dao insight'], ['skillXpPct', 'skill XP']];
  const rows = keys
    .map(([k, label]) => ({ label, pct: layersOf(mods, k).layers.find((l) => l.layer === 'bonds')?.pct ?? 0 }))
    .filter((r) => r.pct !== 0);
  if (!rows.length) return null;
  return (
    <div className="text-xs">
      <span className="gold">Bonds of the heart</span>{' '}
      <span className="muted">(partner and close friends, on top of every other bonus): </span>
      {rows.map((r) => `×${(1 + r.pct / 100).toFixed(2)} ${r.label}`).join(', ')}
    </div>
  );
}

function GiftAndTime({ def }: { def: CompanionDef }) {
  const game = useGame();
  const s = game.state;
  const now = Date.now();
  const [itemId, setItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const gift = giftCheck(s, def.id, now);
  const time = timeCheck(s, def.id, now);
  const revealed = affinity(s, def.id) >= TASTES_REVEALED_AT || s.companions.partner === def.id;
  // Built only while the picker is open: the ring can hold thousands of items, and listing them all
  // on every card made the page slow, most of all on a phone. What they love comes first, then the
  // rest in name order. A spare of a natal treasure is counted without the copy that stays.
  const options = open
    ? Object.keys(s.bank)
        .filter((id) => ITEMS[id] && giftableQty(s, id) > 0 && itemName(id).toLowerCase().includes(search.trim().toLowerCase()))
        .map((id) => ({ id, taste: giftTaste(def, id) }))
        .sort((a, b) => (revealed ? TASTE_GROUPS.findIndex((g) => g[0] === a.taste) - TASTE_GROUPS.findIndex((g) => g[0] === b.taste) : 0) || compareItems(a.id, b.id))
    : [];
  const SHOWN = 40;
  const choose = (id: string) => {
    setItemId(id);
    setQty(1);
    setOpen(false);
    setSearch('');
  };

  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="row wrap">
        <button
          className="small"
          aria-expanded={open}
          aria-label={`Gift for ${def.name}`}
          disabled={!gift.ok}
          title={gift.reason}
          onClick={() => setOpen(!open)}
          style={{ flex: 1, minWidth: 140, textAlign: 'left' }}
        >
          {gift.ok ? (itemId ? `${itemName(itemId)} (${natalSpares(s, itemId)})` : 'Choose a gift…') : gift.reason}
        </button>
        <label className="row" style={{ gap: 4 }}>
          <span className="muted">how many</span>
          <input
            type="number"
            min={1}
            max={itemId ? Math.max(1, giftableQty(s, itemId)) : 1}
            value={qty}
            disabled={!itemId}
            onChange={(e) => setQty(Number(e.target.value))}
            style={{ width: 72 }}
          />
        </label>
        <button
          className={gift.ok && itemId ? 'small primary' : 'small'}
          disabled={!gift.ok || !itemId || !Number.isInteger(qty) || qty < 1}
          title={gift.reason}
          onClick={() => {
            game.giveCompanionGift(def.id, itemId, qty);
            setItemId('');
            setQty(1);
          }}
        >
          {/* Each person's presses say whom they are for (the UI review, 2026-12-09): the cards repeat down the page. */}
          🎁 Give {def.name}{qty > 1 ? ` ×${qty}` : ''}
        </button>
      </div>
      {open && (
        <div className="col" style={{ gap: 4 }}>
          <input type="search" aria-label={`Search gifts for ${def.name}`} placeholder="Search your gifts" value={search} onChange={(e) => setSearch(e.target.value)} autoFocus />
          <div className="col" style={{ gap: 2, maxHeight: 220, overflowY: 'auto' }} role="listbox" aria-label={`Gifts for ${def.name}`}>
            {options.length === 0 && <span className="muted text-xs">Nothing matches.</span>}
            {options.slice(0, SHOWN).map((o) => (
              <button key={o.id} className="small" role="option" aria-selected={o.id === itemId} style={{ textAlign: 'left' }} onClick={() => choose(o.id)}>
                {revealed ? `${TASTE_ICON[o.taste]} ` : ''}
                {itemName(o.id)} ({natalSpares(s, o.id)})
              </button>
            ))}
            {options.length > SHOWN && <span className="faint text-xs">{options.length - SHOWN} more: type to narrow the list.</span>}
          </div>
        </div>
      )}
      {itemId && (
        <span className="faint text-xs">
          Up to {Math.max(1, giftableQty(s, itemId))} at once. Giving more counts for more, but
          not in proportion: generosity is noticed, quantity is not.
        </span>
      )}
      <button className="small" disabled={!time.ok} title={time.reason} onClick={() => game.spendTimeWith(def.id)}>
        {time.ok ? `🍃 Spend time with ${def.name}` : `🍃 ${time.reason}`}
      </button>
    </div>
  );
}
