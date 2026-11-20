import { Fragment, useState } from 'react';
import { TECHNIQUES } from '../../data/combat';
import { ITEMS } from '../../data/items';
import { realmTitle, SOUL_STRENGTHS } from '../../data/realms';
import { SOUL_FOCUS, SOUL_METHOD_BY, SOUL_RANK_BY, SOUL_RANKS, SOUL_REALM, SOUL_STAGES, SOUL_TRIAL_TO, stageForce } from '../../data/soul';
import {
  knownSoulMethods,
  mendBlocker,
  mendingCost,
  nurtureBlocker,
  soulModifiers,
  soulOpen,
  soulRankName,
  soulRate,
  soulStageName,
  soulTalent,
  soulTrialBlocker,
  trialCheckLine,
} from '../../engine/systems/soul';
import { opportunityBonusPct, senseTier, soulDefenceFromSense } from '../../data/sense';
import { awareness, senseBreakdown, senseTreasureSlots, spiritualSense, temperBlocker, temperCap, temperCost } from '../../engine/systems/sense';
import { PageGlyph } from '../art/Art';
import { Bar, ModifierList, PageHeader } from '../components';
import { duration, fmt, fmtBar, fmtInt } from '../format';
import { useGame } from '../useGame';
import { SoulFigure } from '../CultivatorFigure';

// Soul cultivation (data/soul.ts, systems/soul.ts): the third cultivation, from Nascent Soul.

// One page, as the Cultivation page shows its realms beside your qi: the ranks had a tab of their
// own and left both halves looking empty (Max4).

export function SoulPage() {
  const game = useGame();
  const s = game.state;
  return (
    <div>
      <PageHeader
        icon={<PageGlyph name="soul" size={32} />}
        title="Soul Cultivation"
        subtitle="The third cultivation, beside qi and the body. The soul is nurtured as qi is, and climbs nine ranks, each ending in a trial of the self."
      />
      {!soulOpen(s) ? (
        <section className="panel col">
          <h3>Not yet</h3>
          <span className="muted">The soul is yours to cultivate once the Nascent Soul forms, at {realmTitle(SOUL_REALM)}.</span>
        </section>
      ) : (
        <div className="col stack-4">
          {/* The cultivator, as the Cultivation page shows them, with the soul drawn out of the body. */}
          <div className="figure-beside">
            <section className="panel" aria-label="Your soul">
              <SoulFigure />
            </section>
            <SoulPanel />
          </div>
          <TrialPanel />
          <div className="beside">
            <MethodPanel />
            <MendPanel />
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

function SoulPanel() {
  const game = useGame();
  const s = game.state;
  const soul = s.soul;
  const talent = soulTalent(s);
  const blocked = nurtureBlocker(s);
  const nurturing = s.action?.type === 'nurtureSoul';
  const need = stageForce(Math.max(1, soul.rank));
  const shaken = Date.now() < soul.shakenUntil;
  const strength = SOUL_STRENGTHS.find((x) => x.id === talent.strength)?.name ?? 'Stable Nascent Soul';
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <div className="spread wrap">
        <h3>{soulStageName(s)}</h3>
        <span className="faint text-sm">{strength}</span>
      </div>
      {soul.rank > 0 && <span className="muted text-sm">{SOUL_RANK_BY[soul.rank].trait}</span>}
      {soul.rank > 0 && <Bar tall kind="violet" value={soul.force} max={need} label={`${fmtBar(soul.force)} / ${fmtBar(need)} soul force`} />}
      <span className="faint text-xs">
        {fmt(soulRate(s), 2)} soul force a second while nurturing
        {shaken && <span className="warning-text"> · shaken for {duration((soul.shakenUntil - Date.now()) / 1000)}, at half pace</span>}
        <span className="detail-2"> · pace ×{talent.pace} from your soul&rsquo;s strength, which takes it as high as {soulRankName(talent.ceiling)}</span>
      </span>
      <div className="row wrap">
        {nurturing ? (
          <button className="small" onClick={() => game.meditate()}>
            Stop, and meditate
          </button>
        ) : (
          <button className={blocked ? 'small' : 'small primary'} disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.nurtureSoul()}>
            {soul.rank === 0 ? 'Wake the soul' : 'Nurture the soul'}
          </button>
        )}
        <span className="faint text-xs detail-2">It takes the slot meditation would: time on the soul is time off qi. A sealed door can nurture it too.</span>
      </div>
      {blocked && !nurturing && <span className="faint text-xs">{blocked}</span>}
      <span className="faint text-xs detail-2">Each rank widens your spiritual sense, below, and is carried into your next life as Dao Imprints.</span>
      <ModifierList modifiers={soulModifiers(s)} />
    </section>
  );
}

function TrialPanel() {
  const game = useGame();
  const s = game.state;
  // The last answer is kept with the rank it was for, so a pass does not show it under the next trial.
  const [result, setResult] = useState<{ ok: boolean; text: string; toRank: number } | null>(null);
  const atPeak = s.soul.rank > 0 && s.soul.stage === SOUL_STAGES.length - 1 && s.soul.force >= stageForce(s.soul.rank);
  const shown = result && (!atPeak || result.toRank === s.soul.rank + 1) ? result : null;
  const trial = SOUL_TRIAL_TO[shown ? shown.toRank : s.soul.rank + 1];
  const blocked = soulTrialBlocker(s);
  if (!trial || (!atPeak && !shown)) return null;
  return (
    <section className="panel col" style={{ gap: 8 }}>
      <h3>
        The trial of {soulRankName(trial.toRank)}: {trial.title}
      </h3>
      <p className="muted">{trial.text}</p>
      {shown && <span className={shown.ok ? 'jade' : 'warning-text'}>{shown.text}</span>}
      {atPeak && !shown?.ok && (
        <>
          {blocked && <span className="faint text-sm">{blocked}</span>}
          <div className="col stack-2">
            {trial.choices.map((c, i) => {
              const line = trialCheckLine(game, c);
              return (
                <div key={c.label} className="spread wrap">
                  <button className="small" disabled={!!blocked} onClick={() => setResult({ ...game.attemptSoulTrial(i), toRank: trial.toRank })}>
                    {c.label}
                  </button>
                  <span className={`text-xs ${line.met === false ? 'danger-text' : line.met ? 'jade' : 'muted'}`}>
                    {line.text}
                    {line.met === false ? ', not met' : line.met ? ', met' : ', a chance'}
                  </span>
                </div>
              );
            })}
          </div>
          <span className="faint text-xs detail-2">Fail it, and the soul is shaken for an hour: half its pace, and the trial waits.</span>
        </>
      )}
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
      <h3>Soul method</h3>
      {known.length === 0 ? (
        <span className="muted text-sm">None learned. The Soul Arts are found as scrolls on the bosses of their realm; each teaches an art for the soul path and the method to hold.</span>
      ) : (
        <>
          <select aria-label="Soul method" value={s.soul.method ?? ''} onChange={(e) => game.setSoulMethod(e.target.value || null)}>
            <option value="">· None ·</option>
            {known.map((id) => (
              <option key={id} value={id}>
                {TECHNIQUES[id]?.name} ({SOUL_FOCUS[SOUL_METHOD_BY[id].focus].name}, pace ×{SOUL_METHOD_BY[id].pace})
              </option>
            ))}
          </select>
          {method && <span className="muted text-sm">{SOUL_FOCUS[method.focus].line}</span>}
        </>
      )}
    </section>
  );
}

function MendPanel() {
  const game = useGame();
  const s = game.state;
  const cost = mendingCost(s);
  const blocked = mendBlocker(s);
  const talent = soulTalent(s);
  return (
    <section className="panel col" style={{ gap: 6 }}>
      <h3>Mending the soul</h3>
      {!cost ? (
        <span className="muted text-sm">A Divine Nascent Soul has nothing to mend. It can reach the Eternal Soul.</span>
      ) : (
        <>
          <span className="muted text-sm">
            Yours is {talent.strength}: it goes no higher than {soulRankName(talent.ceiling)}. Mended, it becomes {cost.to}: a faster pace and a higher rank.
          </span>
          <span className="faint text-xs">
            Asks for {realmTitle(cost.realmReq)}, 💠 {fmt(cost.stones)}, and {cost.items.map((i) => `${i.qty} ${ITEMS[i.itemId]?.name ?? i.itemId}`).join(', ')}.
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
    <section className="panel col" style={{ gap: 6 }}>
      <h3>The nine ranks</h3>
      {SOUL_RANKS.map((r) => (
        <div key={r.rank} className="spread wrap">
          <span className={s.soul.rank >= r.rank ? 'jade' : r.rank > ceiling ? 'faint' : ''}>
            {r.rank}. {r.name} <span className="faint text-xs">{r.han}</span>
          </span>
          <span className="faint text-xs">
            {realmTitle(r.realmReq)}
            {r.rank > ceiling ? ' · needs a mended soul' : ''}
          </span>
        </div>
      ))}
    </section>
  );
}

/** Spiritual Sense is the soul reaching out, so it lives with the soul (it was on the Character page). */
function SensePanel() {
  const game = useGame();
  const s = game.state;
  const sense = spiritualSense(s);
  const blocked = temperBlocker(s);
  const cost = temperCost(s.sense.tempered);

  return (
    <section className="panel col">
      <h3>Spiritual Sense</h3>
      <div className="spread">
        <strong className="violet">{fmtInt(sense)}</strong>
        <span className="muted">{senseTier(sense).name}</span>
      </div>
      <span className="muted text-sm">{senseTier(sense).description}</span>

      <div className="kv detail-3">
        {senseBreakdown(s).map((b) => (
          <Fragment key={b.label}>
            <span>{b.label}</span>
            <span>+{fmtInt(b.value)}</span>
          </Fragment>
        ))}
      </div>

      <div className="section-title">What it buys</div>
      <div className="kv detail-2">
        <span>Extra treasure slots</span>
        <span>{senseTreasureSlots(s)}</span>
        <span>Opportunities</span>
        <span>+{opportunityBonusPct(sense)}%</span>
        <span>Soul defence</span>
        <span>+{fmtInt(soulDefenceFromSense(sense))}</span>
        <span>Notice an ambush</span>
        <span>{Math.round(awareness(s) * 100)}%</span>
      </div>

      <div className="section-title">Tempering</div>
      <span className="muted text-sm detail-2">
        Sitting with the sense alone widens it a little, permanently. The cost climbs each time, so it
        adds to cultivation rather than replacing it. Tempered {s.sense.tempered} of {temperCap(s.player.realm)}.
      </span>
      {blocked ? (
        <span className="muted text-sm">{blocked}</span>
      ) : (
        <div className="row">
          <button className="small" onClick={() => game.temperSense()}>
            Temper the sense ({fmtInt(cost)} stones)
          </button>
        </div>
      )}
    </section>
  );
}
