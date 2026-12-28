import { an } from '../../engine/numText';
import { chancePct } from '../oddsText';
import { usableSources } from '../../engine/systems/codex';
import { SoulTrialStakesNote } from '../FoundationsBodySoulBeast'; // the Foundations audit, 8 Dec 2026
import { useGo } from '../go';
import { methodSource } from '../MethodSource';
import { KeepUpSeat } from '../KeepUp';
import { wholeOrZero } from '../numberField';
import { Fragment, useState } from 'react';
import { RoadLine } from '../RoadLine';
import { RoadSwitch } from '../RoadSwitch';
import { soulOutlook } from '../../engine/systems/roadOutlook';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { realmTitle, SOUL_STRENGTHS } from '../../data/realms';
import {
  AWAKENED_RANK,
  CLARITY_FOR_TRIAL,
  CLARITY_MAX,
  IMPRINTS_PER_SOUL_RANK,
  SOUL_ANCHORS,
  INCENSE_ID,
  SOUL_FOCUS,
  SOUL_METHOD_BY,
  SOUL_METHODS,
  MARGIN_SEE_BLOW,
  MARGIN_SEE_DOOR,
  palaceArtMult,
  SOUL_LAMP_RANK,
  SOUL_PILL,
  SOUL_RANK_BY,
  SOUL_RANKS,
  SOUL_REALM,
  SOUL_STAGES,
  SOUL_TRIAL_TO,
  soulDamageBonusPct,
  soulSense,
  stageForce,
  STILL_PACE,
  SOUL_KEEPS_CAP,
  SOUL_KEEPS_PCT,
  soulKeepsPct,
  PERSONAL_CLARITY,
  PILL_CLARITY,
} from '../../data/soul';
import {
  atPeak,
  deepBlocker,
  deepHoursFunded,
  knownSoulMethods,
  methodName,
  mendBlocker,
  mendingCost,
  needsAnchor,
  nurtureBlocker,
  rankNeeds,
  sittingCompare,
  sittingDeep,
  sittingRate,
  soulFuel,
  spendableEssence,
  soulGuardHeld,
  scoutBlocker,
  worldBlocker,
  trialChoices,
  soulModifiers,
  soulClosedReason,
  soulOpen,
  soulSealedByBody,
  soulRankName,
  soulStageName,
  soulTalent,
  soulTrialBlocker,
  trialChance,
  trialCheckLine,
} from '../../engine/systems/soul';
import { haveForCost } from '../../engine/systems/inventory';
import { ALL_DAO_ORDER, DAOS } from '../../data/daos';
import { ambushAwareness, opportunityBonusPct, SENSE_PER_TREASURE_SLOT, SENSE_TIERS, senseTier, soulDefenceFromSense } from '../../data/sense';
import { awareness, senseBreakdown, senseMargin, senseTreasureSlots, spiritualSense } from '../../engine/systems/sense';
import { PageGlyph } from '../art/Art';
import { SEA_PAINTINGS, seaArt, seaFocus } from '../art/gameArt';
import './world.css';
import { Bar, ModifierList, PageHeader } from '../components';
import { duration, fmt, fmtBar, fmtInt } from '../format';
import { useGame } from '../useGame';
import { SoulFigure } from '../CultivatorFigure';
import { RoadSeat } from '../RoadSeat';

// The Soul Road (data/soul.ts, systems/soul.ts, docs/SOUL-ROAD-PLAN.md): the third cultivation,
// from Core Formation. One page, as the Cultivation page shows its realms beside your qi.

export function SoulPage() {
  const game = useGame();
  const s = game.state;
  const open = soulOpen(s);
  return (
    <div>
      {/* Qi, Body and Soul, one press from each other, first on all three pages (ui/RoadSwitch.tsx). */}
      <RoadSwitch here="soul" />
      {open ? (
        <SoulSeat />
      ) : (
        <PageHeader
          icon={<PageGlyph name="soul" size={32} />}
          title="Soul Cultivation"
          fallbackArt={seaArt(s.soul.rank)}
          fallbackFocus={seaFocus(s.soul.rank)}
          subtitle={`The third cultivation, beside qi and the body: ${SOUL_RANKS.length} soul realms. Sit Still for free, or Deep with Soul Essence. From Awakened Soul on, each realm ends in a trial of the self.`}
        />
      )}
      <RoadLine outlook={soulOutlook(game)} />
      {!open ? (
        <section className="panel col">
          <h2 className="h3">Not yet</h2>
          <span className="muted">{soulSealedByBody(s) ? soulClosedReason(s) : `The soul is yours to sit with from ${realmTitle(SOUL_REALM)}.`}</span>
        </section>
      ) : (
        <div className="col stack-4">
          {/* Mending matters once the soul stands at the ceiling its strength allows: then it is the way on. */}
          {mendDue(s) && <MendPanel />}
          <SeaPanel />
          <AnchorPanel />
          <TrialPanel />
          <MemoryPanel />
          <PowersPanel />
          <div className="beside">
            <MethodPanel />
            {!mendDue(s) && <MendPanel />}
          </div>
          <div className="beside">
            <RanksPanel />
            <SensePanel />
          </div>
        </div>
      )}
    </div>
  );
}

/** The road at the top of the page, laid out as the Cultivation page is (ui/RoadSeat.tsx). */
function SoulSeat() {
  const s = useGame().state;
  const soul = s.soul;
  const talent = soulTalent(s);
  const need = stageForce(Math.max(1, soul.rank));
  const complete = soul.rank >= SOUL_RANKS.length && atPeak(s) && soul.clarity >= CLARITY_MAX && s.action?.type !== 'nurtureSoul';
  const strength = SOUL_STRENGTHS.find((x) => x.id === talent.strength)?.name ?? 'Stable Nascent Soul';
  const strikeBonus = soulDamageBonusPct(soul.rank, soul.stage);
  const next = SOUL_RANKS[soul.rank];
  const trialDue = soul.rank >= AWAKENED_RANK && atPeak(s) && !!SOUL_TRIAL_TO[soul.rank + 1];
  const toTrial = () => document.getElementById('soul-trial')?.scrollIntoView({ block: 'start' });
  return (
    <RoadSeat
      art={seaArt(soul.rank)}
      idle={s.action?.type !== 'nurtureSoul'}
      artFocus={seaFocus(soul.rank) ? `60% ${seaFocus(soul.rank)}` : undefined}
      title={soul.rank > 0 ? soulRankName(soul.rank) : 'Soul Cultivation'}
      stage={soul.rank > 0 ? `${SOUL_STAGES[soul.stage]} Stage` : soulRankName(0)}
      roadLabel="The stages of this soul realm"
      steps={SOUL_STAGES.map((name, i) => ({ name, state: soul.rank < 1 ? 'ahead' : i < soul.stage ? 'done' : i === soul.stage ? 'here' : 'ahead' }))}
      gate={{ name: next ? soulRankName(soul.rank + 1) : 'The last soul realm', open: trialDue }}
      meter={
        soul.rank > 0 && (
          <div className={`cult-meter ${trialDue ? 'ready' : ''}`}>
            <Bar tall kind="violet" value={soul.force} max={need} label={`${fmtBar(soul.force)} / ${fmtBar(need)} soul force`} />
            {trialDue && (
              <button className="gold-action" onClick={toTrial}>
                Go to the trial
              </button>
            )}
          </div>
        )
      }
      now={
        <>
          {/* The press, then what it gives, then how you sit: the practice and its result stay together. */}
          {complete ? (
            <span className="jade text-sm">{nurtureBlocker(s)}</span>
          ) : (
            <>
              <NurtureButton />
              <span className="faint text-xs">
                {fmt(sittingRate(s), 2)} soul force a second as you sit now
                <span className="detail-2"> · pace ×{talent.pace} from your soul&rsquo;s strength, which takes it as high as {soulRankName(talent.ceiling)}</span>
              </span>
              <SittingChoice />
              {soul.rank > 0 && <SoulIncense />}
            </>
          )}
          <SoulReserve />
        </>
      }
      figure={<SoulFigure />}
      baseTitle="Your Soul"
      base={
        <>
          <div className="spread wrap">
            <span className="text-sm">{soulStageName(s)}</span>
            <span className="faint text-sm">{strength}</span>
          </div>
          {soul.rank > 0 && <span className="muted text-sm">{SOUL_RANK_BY[soul.rank].trait}</span>}
          <Bar value={soul.clarity} max={CLARITY_MAX} label={`Clarity ${Math.floor(soul.clarity)} / ${CLARITY_MAX}`} />
          {/* Offered below the highest Clarity anything asks for, at any rank: a trial, a route or a lamp. */}
          {soul.rank > 0 && soul.clarity < PERSONAL_CLARITY && <SteadySoul />}
          <span className="faint text-xs detail-2">Each stage widens your spiritual sense, below; each realm from Awakened Soul on adds {IMPRINTS_PER_SOUL_RANK} Dao Imprints to what this life pays when it ends.</span>
          {strikeBonus > 0 && (
            <span className="text-sm">
              Soul blows strike <span className="violet">+{strikeBonus}%</span> harder, by your soul&rsquo;s realm.
              {soulGuardHeld(s) ? ' Soul Guard catches the first soul blow of every fight.' : ''}
            </span>
          )}
          <ModifierList modifiers={soulModifiers(s)} />
          <span className="muted text-sm">
            {soulKeepsPct(s.soul.rank, s.soul.stage) > 0
              ? `A steady soul: a failed breakthrough or a lost storm takes ${soulKeepsPct(s.soul.rank, s.soul.stage)}% less of your cultivation (${SOUL_KEEPS_PCT}% a soul realm, to ${SOUL_KEEPS_CAP}%).`
              : `From Awakened Soul, a steady soul keeps hold of more: a failed breakthrough or a lost storm takes ${SOUL_KEEPS_PCT}% less of your cultivation for each soul realm, to ${SOUL_KEEPS_CAP}%.`}
          </span>
        </>
      }
    />
  );
}

/** Still or Deep, and what the way you sit costs and gives. */
function SittingChoice() {
  const game = useGame();
  const s = game.state;
  const soul = s.soul;
  return (
    <>
      <div className="row wrap" aria-label="How you sit">
        <button className={`small ${!soul.deep ? 'primary' : ''}`} aria-pressed={!soul.deep} onClick={() => game.setSoulDeep(false)}>
          Still Contemplation
        </button>
        <button className={`small ${soul.deep ? 'primary' : ''}`} aria-pressed={soul.deep} disabled={!soul.deep && !!deepBlocker(s)} onClick={() => game.setSoulDeep(true)}>
          Deep Contemplation
        </button>
      </div>
      <span className="faint text-xs">{(!soul.deep && deepBlocker(s)) || sittingLine(s)}</span>
      <SittingCompare />
      <EssenceSource />
      {/* Still is how every soul begins, and whole realms were sat at 40% with Essence in the ring
          (docs/SOUL_LEGACY_REPORT.md). Offered, never switched for the player: Deep clouds Clarity. */}
      {!soul.deep && soul.rank > 0 && spendableEssence(s) >= 1 && !deepBlocker(s) && (
        <div className="row wrap">
          <span className="jade text-xs">You hold {spendableEssence(s)} {ITEMS[soulFuel(s)]?.name ?? 'Soul Essence'} a Deep sitting could spend.</span>
          <button className="small" onClick={() => game.setSoulDeep(true)}>Sit Deep with it</button>
        </div>
      )}
    </>
  );
}

/**
 * Still and Deep side by side for the stage under way (the Foundations audit, 8 Dec 2026): how long
 * each takes, what Deep burns, and how long the Essence you hold keeps it going. It was one sentence,
 * shown only while sitting Still.
 */
function SittingCompare() {
  const s = useGame().state;
  const cmp = sittingCompare(s);
  if (!cmp) return null;
  const fuel = ITEMS[soulFuel(s)]?.name ?? 'Soul Essence';
  const held =
    cmp.fundedSec <= 0
      ? 'you hold none above your reserve'
      : cmp.fundedSec >= cmp.deepSec
        ? `what you hold covers it (${duration(cmp.fundedSec)} of Deep)`
        : `what you hold pays for ${duration(cmp.fundedSec)}, then it sits Still`;
  return (
    <div className="kv text-xs" aria-label="This stage, Still or Deep">
      <span className="muted">Still, free</span>
      <span>this stage in {duration(cmp.stillSec)}, for as long as you sit</span>
      <span className="muted">Deep, with {fuel}</span>
      <span>
        this stage in {duration(cmp.deepSec)} for about {fmtInt(cmp.deepEssence)}; {held}
      </span>
    </div>
  );
}

/**
 * Where to get the Essence a Deep sitting burns, while there is none to spend (the idle audit, phase 2):
 * the first source you can actually reach now, not the richest. Without it a player sits Still, 2.5
 * times as long (docs/SOUL_ROAD_REPORT.md), and nothing said a few minutes' hunting changes that.
 */
function EssenceSource() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  if (s.soul.rank < 1 || spendableEssence(s) >= 1) return null;
  const fuel = soulFuel(s);
  const src = usableSources(s, fuel).find((x) => x.ok && x.page);
  if (!src) return null;
  return (
    <span className="faint text-xs">
      Nearest {ITEMS[fuel]?.name ?? 'Soul Essence'} you can reach: {src.text}
      {src.chance ? ' (not certain)' : ''}.{' '}
      <button className="small" aria-label={`Go for ${ITEMS[fuel]?.name ?? 'Soul Essence'}: ${src.hint}`} onClick={() => go(src.to ?? src.page!, src.focus)}>
        Go
      </button>
    </span>
  );
}

function sittingLine(s: ReturnType<typeof useGame>['state']): string {
  if (atPeak(s) && s.soul.clarity < CLARITY_MAX) return 'Your soul force is full: nurturing it now is a free Still sitting that restores Clarity. No Essence is spent.';
  if (sittingDeep(s)) return `Deep: the full pace, paid with Soul Essence, and it clouds Clarity. Your Essence above the reserve pays for about ${duration(deepHoursFunded(s) * 3600)}.`;
  if (s.soul.deep) return `No Soul Essence above your reserve: sitting Still, at ${Math.round(STILL_PACE * 100)}% of the pace, until there is.`;
  // What the choice is worth for the stage under way (players sat Still for whole realms, 2.5 times
  // as long, without knowing a few minutes' hunting pays for Deep: docs/SOUL_LEGACY_REPORT.md) is
  // now shown for both, side by side, by SittingCompare (the Foundations audit, 8 Dec 2026).
  return `Still: free, at ${Math.round(STILL_PACE * 100)}% of the full pace, and it restores Clarity. It works offline and behind a sealed door.`;
}

/** The Soul Essence never spent. */
function SoulReserve() {
  const game = useGame();
  const s = game.state;
  const fuel = soulFuel(s);
  return (
    <label className="row wrap text-xs faint">
      Keep in reserve
      <input
        type="number"
        min={0}
        style={{ width: 80 }}
        aria-label="Soul Essence kept in reserve"
        value={s.soul.reserve}
        onChange={(e) => game.setSoulReserve(wholeOrZero(e.target.value))}
      />
      of {fmtInt(haveForCost(s, fuel))} {ITEMS[fuel]?.name ?? 'Soul Essence'}: sittings, seclusion and the Astral Dao never spend below it.
    </label>
  );
}

/** Incense for this stage: burning, or the button to light it. */
function SoulIncense() {
  const game = useGame();
  const s = game.state;
  const incense = haveForCost(s, INCENSE_ID);
  return (
    <div className="row wrap">
      {s.soul.incense ? (
        <span className="text-xs jade">🪔 Incense burns through this stage: Deep sitting no longer clouds the Sea, and the soul goes a fifth faster.</span>
      ) : (
        <button className="small" disabled={incense < 1} title={incense < 1 ? `No ${ITEMS[INCENSE_ID]?.name}: brew it at alchemy` : undefined} onClick={() => game.lightIncense()}>
          Light {ITEMS[INCENSE_ID]?.name} ({fmtInt(incense)} held)
        </button>
      )}
    </div>
  );
}

/** Sit with the soul, or stop, and why it cannot be sat with now. */
function NurtureButton() {
  const game = useGame();
  const s = game.state;
  const blocked = nurtureBlocker(s);
  const nurturing = s.action?.type === 'nurtureSoul';
  return (
    <>
      <div className="cult-decision">
        {nurturing ? (
          <button className="danger cult-primary" onClick={() => game.meditate()}>
            Stop, and meditate
          </button>
        ) : (
          <button className="primary cult-primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.nurtureSoul()}>
            {s.soul.rank === 0 ? 'Sit with the soul' : 'Nurture the soul'}
          </button>
        )}
        {/* At every detail level: a cost, deadline or result is never hidden (the Foundations audit, 8 Dec 2026). */}
        <span className="faint text-xs">It takes the slot meditation would: time on the soul is time off qi. A sealed door can nurture it too.</span>
      </div>
      {blocked && !nurturing && <span className="faint text-xs">{blocked}</span>}
      <KeepUpSeat when="nurtureSoul" />
    </>
  );
}

/** Sea Opening: the memory placed in the Sea, once. A soul awake before the Soul Road places it here too. */
/**
 * The Sea of Consciousness as the soul has made it (art/soul-road): one painting from Awakened
 * Soul, another at Soul Lamp, the last at Yang Spirit. Read from the soul's rank, so a save made
 * before the paintings shipped shows the one its soul has reached.
 */
function SeaPanel() {
  const rank = useGame().state.soul.rank;
  const art = seaArt(rank);
  const at = SEA_PAINTINGS.find((p) => rank >= p.fromRank);
  if (!art || !at) return null;
  const shown = SOUL_RANK_BY[at.fromRank];
  return (
    <section className="panel soul-sea" aria-labelledby="soul-sea">
      <img src={art} alt="" aria-hidden="true" width={1536} height={1024} decoding="async" />
      <div className="soul-sea-words col stack-2">
        <span className="text-xs gold">The Sea of Consciousness</span>
        <h2 className="h3" id="soul-sea">
          {shown.name}{' '}
          <span className="han" aria-hidden="true">
            {shown.han}
          </span>
        </h2>
        <p className="muted">{shown.trait}</p>
      </div>
    </section>
  );
}

function AnchorPanel() {
  const game = useGame();
  if (!needsAnchor(game.state)) return null;
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h2 className="h3">The Sea of Consciousness</h2>
      <p className="muted">Behind your eyes, a sea, dark and very still. Place one memory in it, to stand on. The trials ahead will answer from it.</p>
      <div className="col stack-2">
        {SOUL_ANCHORS.map((a) => (
          <div key={a.id} className="spread wrap">
            <button className="small" onClick={() => game.chooseSoulAnchor(a.id)}>
              {a.name}
            </button>
            <span className="muted text-xs">{a.line}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function TrialPanel() {
  const game = useGame();
  const s = game.state;
  // The last answer is kept with the rank it was for, so a pass does not show it under the next trial.
  const [result, setResult] = useState<{ ok: boolean; text: string; toRank: number } | null>(null);
  const full = s.soul.rank >= AWAKENED_RANK && atPeak(s);
  const shown = result && (!full || result.toRank === s.soul.rank + 1) ? result : null;
  const trial = SOUL_TRIAL_TO[shown ? shown.toRank : s.soul.rank + 1];
  if (!trial || (!full && !shown)) return null;
  return (
    <section id="soul-trial" className="panel col" style={{ gap: 8 }}>
      <h2 className="h3">
        The trial of {soulRankName(trial.toRank)}: {trial.title}
      </h2>
      <p className="muted">{trial.text}</p>
      {shown && <span className={shown.ok ? 'jade' : 'warning-text'}>{shown.text}</span>}
      {full && !shown?.ok && <TrialAnswers toRank={trial.toRank} onAnswer={(r) => setResult({ ...r, toRank: trial.toRank })} />}
    </section>
  );
}

/** The answers to a soul trial, each with its check or chance, and steadying the soul when Clarity is low. */
function TrialAnswers({ toRank, onAnswer }: { toRank: number; onAnswer: (r: { ok: boolean; text: string }) => void }) {
  const game = useGame();
  const s = game.state;
  const blocked = soulTrialBlocker(s);
  return (
    <>
      {/* What stops every answer leads the list, not faint under it: players took the greyed buttons for a bug. */}
      {blocked && <span className="warning-text text-sm">{blocked}</span>}
      {/* The clue and the cost of failing, before any answer (the Foundations audit, 8 Dec 2026). */}
      <SoulTrialStakesNote />
      <div className="col stack-2">
        {trialChoices(s, toRank).map((c, i) => (
          <TrialAnswer key={c.label} toRank={toRank} index={i} label={c.label} pass={c.pass} line={trialCheckLine(game, c)} blocked={!!blocked} onAnswer={onAnswer} />
        ))}
      </div>
      {s.soul.shaken && <span className="faint text-xs">Last time: {s.soul.shaken}</span>}
      <span className="faint text-xs detail-2">
        An answer you do not meet cannot be chosen. A failed chance keeps every stage but spends your Clarity: the trial waits until it is back to {CLARITY_FOR_TRIAL}.
      </span>
    </>
  );
}

/** Low Clarity: how it comes back, and the pill that steadies it at once. */
function SteadySoul() {
  const game = useGame();
  const pills = haveForCost(game.state, SOUL_PILL);
  const pillName = ITEMS[SOUL_PILL]?.name ?? 'Soul Nourishing Pill';
  return (
    <div className="row wrap">
      <span className="faint text-xs">Still Contemplation restores Clarity, about 20 every 10 minutes. A pill restores {PILL_CLARITY} at once.</span>
      <button className="small" disabled={pills < 1} title={pills < 1 ? `No ${pillName}` : undefined} onClick={() => game.steadySoul()}>
        Steady the soul ({pillName}, {fmtInt(pills)} held)
      </button>
    </div>
  );
}

/** One answer: its button, what it asks, and where it leads by the Soul Lamp's light. */
function TrialAnswer({
  toRank,
  index,
  label,
  pass,
  line,
  blocked,
  onAnswer,
}: {
  toRank: number;
  index: number;
  label: string;
  pass: string;
  line: { text: string; met?: boolean | null };
  blocked: boolean;
  onAnswer: (r: { ok: boolean; text: string }) => void;
}) {
  const game = useGame();
  const s = game.state;
  const chance = trialChance(game, toRank, index);
  const remembered = s.legacy.soulMemory?.toRank === toRank && s.legacy.soulMemory?.choice === index;
  const said = remembered ? 'Remembered from another life: it passes' : `${line.text}${line.met === false ? ', not met' : line.met ? ', met' : `: ${an(chancePct(chance))} chance`}`;
  return (
    <div className="spread wrap">
      <button className="small" disabled={blocked || chance <= 0} onClick={() => onAnswer(game.attemptSoulTrial(index))}>
        {label}
      </button>
      <span className={`text-xs ${chance <= 0 ? 'danger-text' : chance >= 1 ? 'jade' : 'muted'}`}>{said}</span>
      {/* The Soul Lamp's light shows where each answer leads. */}
      {s.soul.rank >= SOUL_LAMP_RANK && <span className="faint text-xs detail-2">By the lamp&rsquo;s light: {pass}</span>}
    </div>
  );
}

/** What the realms from Condensed Soul let the soul do, with the choices some of them ask. */
function PowersPanel() {
  const game = useGame();
  const s = game.state;
  const reached = SOUL_RANKS.filter((r) => r.rank >= 5 && r.rank <= s.soul.rank && r.gives);
  if (!reached.length) return null;
  const scout = scoutBlocker(s);
  const daos = ALL_DAO_ORDER.filter((id) => (s.daos[id]?.level ?? 0) > 0 || (s.daos[id]?.percent ?? 0) > 0);
  const arts = s.player.learnedTechniques.filter((id) => TECHNIQUES[id] && !TECHNIQUES[id].innate);
  const soulArts = s.player.learnedTechniques.filter((id) => TECHNIQUES[id]?.path === 'soul');
  const world = worldBlocker(s);
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h2 className="h3">What your soul can do</h2>
      {reached.map((r) => (
        <span key={r.rank} className="text-sm">
          <span className="violet">{r.name}:</span> <span className="muted">{r.gives}</span>
        </span>
      ))}
      {s.soul.rank >= 9 && (
        <div className="row wrap">
          <button className="small" disabled={!!scout} title={scout ?? undefined} onClick={() => game.scoutWithSoul()}>
            Walk out of the body and scout
          </button>
          {scout && <span className="faint text-xs">{scout}</span>}
        </div>
      )}
      {s.soul.rank >= 13 && (
        <label className="row wrap text-sm">
          The art at the palace&rsquo;s centre
          <select aria-label="The soul art at the palace's centre" value={s.soul.palaceArt ?? ''} onChange={(e) => game.setSoulPalaceArt(e.target.value || null)}>
            <option value="">· None ·</option>
            {soulArts.map((id) => (
              <option key={id} value={id}>
                {TECHNIQUES[id].name}
              </option>
            ))}
          </select>
          <span className="faint text-xs">×{fmt(palaceArtMult(s.soul.rank), 2)} its strike</span>
        </label>
      )}
      {s.soul.rank >= 14 && (
        <div className="row wrap">
          <button className="small" disabled={!!world} title={world ?? undefined} onClick={() => game.reachWithSoul()}>
            Reach out into the world
          </button>
          {world && <span className="faint text-xs">{world}</span>}
        </div>
      )}
      {s.soul.rank >= 11 && (
        <label className="row wrap text-sm">
          The Dao on your avatar
          <select aria-label="The Dao imprinted on your avatar" value={s.soul.imprint ?? ''} onChange={(e) => game.setSoulImprint(e.target.value || null)}>
            <option value="">· None ·</option>
            {daos.map((id) => (
              <option key={id} value={id}>
                {DAOS[id]?.name ?? id}
              </option>
            ))}
          </select>
        </label>
      )}
      {s.soul.rank >= 12 && (
        <label className="row wrap text-sm">
          The art carried through rebirth
          <select aria-label="The art your Eternal Soul carries through rebirth" value={s.legacy.soulKept ?? ''} onChange={(e) => game.setSoulKeptArt(e.target.value || null)}>
            <option value="">· None ·</option>
            {arts.map((id) => (
              <option key={id} value={id}>
                {TECHNIQUES[id].name}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  );
}

/** Eternal Memory: the Eternal Soul's last bar, one answer carried into every life after. */
function MemoryPanel() {
  const game = useGame();
  const m = game.state.legacy.soulMemory;
  if (!m?.earned) return null;
  const trials = Object.values(SOUL_TRIAL_TO);
  const chosen = m.toRank != null ? SOUL_TRIAL_TO[m.toRank] : null;
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h2 className="h3">Eternal Memory</h2>
      <span className="muted text-sm">
        {chosen && m.choice != null
          ? `You carry “${chosen.choices[m.choice].label}” from ${chosen.title} into every life: that trial passes on that answer.`
          : 'The Eternal Soul is whole. Choose one answer to carry into every life after: that trial will pass on it.'}
      </span>
      <select
        aria-label="The answer Eternal Memory carries"
        value={m.toRank != null && m.choice != null ? `${m.toRank}:${m.choice}` : ''}
        onChange={(e) => {
          if (!e.target.value) return;
          const [r, c] = e.target.value.split(':').map(Number);
          game.chooseSoulMemory(r, c);
        }}
      >
        <option value="">· Choose an answer ·</option>
        {trials.map((t) =>
          t.choices.map((c, i) => (
            <option key={`${t.toRank}:${i}`} value={`${t.toRank}:${i}`}>
              {soulRankName(t.toRank)}, {t.title}: {c.label}
            </option>
          )),
        )}
      </select>
    </section>
  );
}

function MethodPanel() {
  const game = useGame();
  const s = game.state;
  const known = knownSoulMethods(s);
  const method = s.soul.method ? SOUL_METHOD_BY[s.soul.method] : null;
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3">Soul Manual</h2>
      {known.length === 0 ? (
        <span className="muted text-sm">None yet. Everyone is given Still Pond Meditation at Spirit Gathering; the other Soul Arts are found as scrolls on the bosses of their realm, each teaching an art and the manual to hold.</span>
      ) : (
        <>
          <select aria-label="Soul Manual" value={s.soul.method ?? ''} onChange={(e) => game.setSoulMethod(e.target.value || null)}>
            <option value="">· None ·</option>
            {known.map((id) => (
              <option key={id} value={id}>
                {methodName(id)} ({SOUL_FOCUS[SOUL_METHOD_BY[id].focus].name}, pace ×{SOUL_METHOD_BY[id].pace})
              </option>
            ))}
          </select>
          {method && <span className="muted text-sm">{SOUL_FOCUS[method.focus].line}</span>}
          {method?.own && (
            <span className="text-sm">
              {method.own.gives} <span className="warning-text">{method.own.drawback}</span>
            </span>
          )}
        </>
      )}
      <OwnSoulMethodsFold />
    </section>
  );
}

/**
 * The soul methods of their own (roadmap stage 64): where each is found, what it does and what it
 * costs, and its pace against the one you hold.
 */
function OwnSoulMethodsFold() {
  const s = useGame().state;
  const known = new Set(knownSoulMethods(s));
  const held = s.soul.method ? SOUL_METHOD_BY[s.soul.method] : null;
  const own = SOUL_METHODS.filter((m) => m.own);
  return (
    <details className="art-fold">
      <summary className="text-sm">Methods of their own ({own.filter((m) => known.has(m.techniqueId)).length} of {own.length} found)</summary>
      <div className="col stack-1">
        {own.map((m) => (
          <div key={m.techniqueId} className="col text-sm" style={{ gap: 2 }}>
            <span>
              <strong className={known.has(m.techniqueId) ? '' : 'faint'}>{m.own!.name}</strong>{' '}
              <span className="faint">
                · {SOUL_FOCUS[m.focus].name} · pace ×{m.pace}
              </span>
            </span>
            <span className="muted text-xs">{methodSource(m.techniqueId)}</span>
            <span className="text-xs">
              {m.own!.gives} <span className="warning-text">{m.own!.drawback}</span>
            </span>
            {known.has(m.techniqueId) && held && held.techniqueId !== m.techniqueId && (
              <span className="faint text-xs">
                Against yours: pace ×{m.pace} for ×{held.pace}, {SOUL_FOCUS[m.focus].name} for {SOUL_FOCUS[held.focus].name}.
              </span>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}

/** The soul has climbed as high as its strength lets it, and mending it is still to be had. */
function mendDue(s: ReturnType<typeof useGame>['state']): boolean {
  return !!mendingCost(s) && s.soul.rank >= soulTalent(s).ceiling;
}

function MendPanel() {
  const game = useGame();
  const s = game.state;
  const cost = mendingCost(s);
  const blocked = mendBlocker(s);
  const talent = soulTalent(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h2 className="h3">Mending the soul</h2>
      {!cost ? (
        <span className="muted text-sm">A Divine Nascent Soul has nothing to mend. It can reach {soulRankName(talent.ceiling)}, the highest realm of the soul.</span>
      ) : (
        <>
          <span className="muted text-sm">
            Yours is {talent.strength}: it goes no higher than {soulRankName(talent.ceiling)}. Mended, it becomes {cost.to}: a faster pace and a higher rank.
          </span>
          <span className="faint text-xs">
            Asks for {realmTitle(cost.realmReq)} and {cost.items.map((i) => `${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}.
          </span>
          <button className="small" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.mendSoul()}>
            Mend it
          </button>
          {blocked && <span className="faint text-xs">{blocked}</span>}
        </>
      )}
    </section>
  );
}

function RanksPanel() {
  const game = useGame();
  const s = game.state;
  const ceiling = soulTalent(s).ceiling;
  return (
    <details className="panel venue">
      {/* Folded (the UI review, 2026-12-09): a reference to plan with, the realm you stand in named on it. */}
      <summary>
        <span className="venue-title">The {SOUL_RANKS.length} realms</span>
        <span className="text-xs faint">{s.soul.rank > 0 ? `You stand in ${SOUL_RANK_BY[s.soul.rank].name}, realm ${s.soul.rank}` : 'Not yet sensed'}</span>
      </summary>
      <div className="col" style={{ gap: 6 }}>
        {SOUL_RANKS.map((r) => (
          <div key={r.rank} className="col">
            <div className="spread wrap">
              <span className={s.soul.rank >= r.rank ? 'jade' : r.rank > ceiling ? 'faint' : ''}>
                {r.rank}. {r.name} <span className="faint text-xs">{r.han}</span>
              </span>
              <span className="faint text-xs">
                {rankNeeds(r.rank)}
                {r.rank > ceiling ? ' · needs a mended soul' : ''}
              </span>
            </div>
            {r.gives && <span className="faint text-xs detail-2">{r.gives}</span>}
          </div>
        ))}
      </div>
    </details>
  );
}

/** Spiritual Sense is the soul reaching out, so it lives with the soul. It grows with the road, never bought. */
function SensePanel() {
  const game = useGame();
  const s = game.state;
  const sense = spiritualSense(s);
  const soul = s.soul;
  const last = soul.stage === SOUL_STAGES.length - 1;
  const nextGain =
    soul.rank === 0
      ? soulSense(1, 0)
      : last
        ? soulSense(soul.rank + 1, 0) - soulSense(soul.rank, soul.stage)
        : soulSense(soul.rank, soul.stage + 1) - soulSense(soul.rank, soul.stage);
  const nextTier = SENSE_TIERS.find((t) => t.min > sense);
  return (
    <section className="panel col">
      <h2 className="h3">Spiritual Sense</h2>
      <div className="spread">
        <strong className="violet">{fmtInt(sense)}</strong>
        <span className="muted">{senseTier(sense).name}</span>
      </div>
      <span className="muted text-sm">{senseTier(sense).description}</span>
      <span className="faint text-xs">
        {nextGain > 0 && SOUL_RANK_BY[soul.rank + (last || soul.rank === 0 ? 1 : 0)] ? `The next ${last || soul.rank === 0 ? 'realm' : 'stage'} adds ${nextGain}.` : ''}
        {nextTier ? ` ${nextTier.name} at ${fmtInt(nextTier.min)}.` : ''}
      </span>
      {/* What the next tier brings, before you work toward it (the Foundations audit, 8 Dec 2026). */}
      {nextTier && (
        <span className="faint text-xs">
          {nextTier.name}: {nextTier.description} At {fmtInt(nextTier.min)}, opportunities +{opportunityBonusPct(nextTier.min)}%, notice an ambush{' '}
          {Math.round(ambushAwareness(nextTier.min) * 100)}%, soul defence +{fmtInt(soulDefenceFromSense(nextTier.min))}
          {Math.floor(nextTier.min / SENSE_PER_TREASURE_SLOT) > senseTreasureSlots(s) ? `, ${Math.floor(nextTier.min / SENSE_PER_TREASURE_SLOT)} extra treasure slots` : ''}.
        </span>
      )}

      <div className="kv detail-3">
        {senseBreakdown(s).map((b) => (
          <Fragment key={b.label}>
            <span>{b.label}</span>
            <span>+{fmtInt(b.value)}</span>
          </Fragment>
        ))}
      </div>

      <h2 className="section-title">What it buys</h2>
      <div className="kv detail-2">
        <span>Extra treasure slots</span>
        <span>{senseTreasureSlots(s)}</span>
        <span>Opportunities</span>
        <span>+{opportunityBonusPct(sense)}%</span>
        <span>Soul defence</span>
        <span>+{fmtInt(soulDefenceFromSense(sense))}</span>
        <span>Notice an ambush</span>
        <span>{Math.round(awareness(s) * 100)}%</span>
        <span>Margin over a foe of your realm</span>
        <span>{fmtInt(senseMargin(s, s.player.realm))}</span>
      </div>
      <span className="faint text-xs detail-2">
        Your margin is your Sense less what a cultivator of the foe&rsquo;s realm has from realm alone; only the soul builds it. At {MARGIN_SEE_BLOW} you see a boss&rsquo;s blow coming, and it takes 10% less; at {MARGIN_SEE_DOOR} you see behind both doors of a secret realm&rsquo;s fork.
      </span>
      <span className="faint text-xs detail-2">Sense grows with your realm and with the soul, a stage at a time. Sense you once bought with spirit stones is kept.</span>
    </section>
  );
}
