import { chancePct } from '../oddsText';
import { useGo } from '../go';
import { DAO_IDEAS, IDEA_LEVELS, IDEA_REALMS, WHOLE_DAO } from '../../data/daoIdeas';
import { activeIdeas, isWhole, nextIdeaBlocker, understoodIdeas } from '../../engine/systems/daoIdeas';
import { Fragment, useState } from 'react';
import { peekFocus, useFocusRequest } from '../focus';
import { Term } from '../Term';
import { GameIcon } from '../art/GameIcon';
import { daoArt } from '../art/gameArt';
import {
  DAO_BARRIER_LEVELS,
  DAO_CATEGORIES,
  DAO_LEVEL_NAMES,
  daoOpen,
  DAOS,
  daosIn,
  GREAT_DAO_REALM,
  MASTERY_STEP_PCT,
  masteryBonusPct,
  MAX_DAO_LEVEL,
  ownDaoRequirement,
  unityInPlaceOfOwn,
  type DaoCategory,
  type DaoId,
  DAO_QUEUE_MAX,
  DAO_AUTO_MAX_LEVEL,
  DAO_AUTO_THRESHOLDS,
} from '../../data/daos';
import { MANUALS } from '../../data/manuals';
import { ITEMS } from '../../data/items';
import { REALMS, realmTitle } from '../../data/realms';
import { contemplateBlocker, contemplationGainPerSec, daoBreakthroughPreview, daoCatalysts, daoForElement, daoPower, daoRealmBlocker, highestDaoLevel, isDaoAtBottleneck, isDaoReady, masteredCategories, masteredDaos, timeToBottleneck } from '../../engine/systems/dao';
import { ownDaoGateMet, unityDaoCount } from '../../engine/systems/dao';
import { Bar, PageHeader } from '../components';
import { describeModifier, duration, fmt, pct } from '../format';
import { useGame } from '../useGame';
import { PageGlyph } from '../art/Art';
import { DaoAbilitySlots, DaoCardAbility } from './DaoAbilities';
import { FavStar } from '../FavStar';
import { CreatedArtsSection } from './CreatedArts';
import { UniqueDaoSection } from './UniqueDao';
import { DaoLawsSection } from './DaoLaws';
import { BeyondDaos } from '../BeyondDaos';
import { DaoRiddlePanel } from './DaoRiddle';
import { DaoFinder } from './DaoFinder';
import { JumpLinks } from '../JumpLinks';

export function DaoPage() {
  const game = useGame();
  const s = game.state;
  const next = REALMS.find((r) => r.index > s.player.realm && r.daoRequirement);
  const highest = highestDaoLevel(s);
  const insightRate = contemplationGainPerSec(game);
  // The next realm that asks for your own Dao, and how far along it.
  const ownNeed = REALMS[s.player.realm + 1] ? ownDaoRequirement(s.player.realm + 1) : 0;
  const u = s.uniqueDao;
  // A tab for each category: the one holding the Dao you contemplate, else the first.
  const contemplating = s.action?.type === 'contemplate' ? s.action.daoId : null;
  const [tab, setTab] = useState<DaoCategory>(() => {
    // A focus target `dao:<id>` (Three Thousand, search) opens the category that Dao is in.
    const m = /^dao:(.+)$/.exec(peekFocus() ?? '');
    const d = m ? DAOS[m[1] as DaoId] : undefined;
    return d ? d.category : contemplating ? DAOS[contemplating].category : 'elemental';
  });
  // And while already open: a Dao asked for later opens its category too.
  useFocusRequest((key) => {
    const d = key.startsWith('dao:') ? DAOS[key.slice(4) as DaoId] : undefined;
    if (d) setTab(d.category);
  });
  const begun = (id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;

  return (
    <div>
      <PageHeader icon={<PageGlyph name="dao" size={32} />} title="Dao Comprehension" subtitle="Comprehend the laws of heaven and earth. Each level is a wall: some give way, others must be broken." />

      {/* Past Dao Ancestor: the throne, suppression and the Supreme Dao (systems/beyond.ts). */}
      <BeyondDaos />

      <JumpLinks
        links={[
          { id: 'dao-settings', label: 'Contemplation' },
          { id: 'dao-list', label: 'The Daos' },
          { id: 'dao-own', label: 'Your own Dao' },
          { id: 'dao-arts', label: 'Created arts' },
          { id: 'dao-mastery', label: 'Mastery' },
        ]}
      />

      {/* Find a Dao without knowing its kind: Equipped, In progress, All, and a search (DaoFinder.tsx). */}
      <DaoFinder />

      <section className="panel col mb-4 jump-target" tabIndex={-1} id="dao-settings">
        {/* Quieter panels (roadmap stage 34): what the next realm asks of your Daos leads; the rate and
            the settings follow, and how the levels work folds. */}
        <div className="spread wrap">
          {next && (
            <span className={highest >= next.daoRequirement! ? 'jade' : 'warning-text'}>
              {realmTitle(next.index)} requires a Dao at level {next.daoRequirement} (highest: {highest})
            </span>
          )}
          <span className="text-sm">
            Contemplation: {insightRate < 1000 ? insightRate.toFixed(2) : fmt(insightRate, 2)} insight/s
            <span className="faint detail-2"> (scales with realm, luck and insight bonuses)</span>
          </span>
        </div>
        {ownNeed > 0 && (
          <div className={ownDaoGateMet(s, ownNeed) ? 'jade text-sm' : 'warning-text text-sm'}>
            {realmTitle(s.player.realm + 1)} also asks for your own Dao at level {ownNeed}
            {u.id ? ` (yours is at ${u.level}),` : ' (make it below from two Daos at Unity),'} or {unityInPlaceOfOwn(ownNeed)} Daos at Unity (you have {unityDaoCount(s)}).
          </div>
        )}
        <div className="col stack-1 text-sm">
          <span className="muted">
            When the Dao you contemplate fills or clouds, turn to the first of these that can still take insight, or else return to meditation:
          </span>
          <div className="row wrap">
            {Array.from({ length: DAO_QUEUE_MAX }, (_, i) => {
              const queue = s.daoQueue ?? [];
              // Only one empty place is shown past the last filled one, so the row stays short.
              if (i > queue.length) return null;
              return (
                <select
                  key={i}
                  aria-label={`Dao to contemplate ${i + 1}${i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'} in turn`}
                  value={queue[i] ?? ''}
                  onChange={(e) => {
                    const nextQueue: (DaoId | null)[] = [...queue];
                    nextQueue[i] = (e.target.value || null) as DaoId | null;
                    game.setDaoQueue(nextQueue);
                  }}
                >
                  <option value="">{i === 0 ? 'Return to meditation' : 'Nothing more'}</option>
                  {DAO_CATEGORIES.filter((c) => s.player.realm >= c.opensAt).map((c) => (
                    <optgroup key={c.id} label={c.name}>
                      {daosIn(c.id).map((id) => (
                        <option key={id} value={id}>
                          {i + 1}. {DAOS[id].name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              );
            })}
          </div>
        </div>
        <label className="row wrap text-sm" style={{ gap: 8 }}>
          <span className="muted">Break the early levels through by themselves:</span>
          <select aria-label="Break the early Dao levels through by themselves" value={s.daoAuto} onChange={(e) => game.setDaoAuto(Number(e.target.value))}>
            <option value={0}>Off</option>
            {DAO_AUTO_THRESHOLDS.map((t) => (
              <option key={t} value={t}>
                At {Math.round(t * 100)}% or better
              </option>
            ))}
          </select>
          <span className="faint detail-2">
            Up to {DAO_LEVEL_NAMES[DAO_AUTO_MAX_LEVEL]}, with no catalyst. Dao Barriers and the later levels are always yours to break.
          </span>
        </label>
        <details>
          <summary className="muted text-sm">How Dao levels work</summary>
        <div className="faint text-sm mt-2">
          When the insight bar fills, the Dao reaches a bottleneck: what it goes on learning is kept for the next level, up to a whole level, until you break through. Levels {DAO_BARRIER_LEVELS.join(', ')} are
          Dao Barriers that need a push: Dao Enlightenment Tea, Ancient Stele Rubbings, Dao Seeds, or Dao Fruit, which work on any Dao and come from secret realms, world bosses and the auction. An epiphany guarantees the next breakthrough.
        </div>
        </details>
      </section>

      <ReadyIdeas />

      <DaoRiddlePanel />

      <DaoAbilitySlots />

      <div id="dao-list" tabIndex={-1} className="jump-target">
      <div className="tabs" role="tablist" aria-label="Kinds of Dao">
        {DAO_CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={tab === c.id} className={tab === c.id ? 'active' : ''} onClick={() => setTab(c.id)}>
            {c.name}{' '}
            <span className="faint text-xs">
              {s.player.realm >= c.opensAt ? `${daosIn(c.id).filter(begun).length}/${daosIn(c.id).length}` : 'sealed'}
              {daosIn(c.id).some((id) => isDaoReady(s, id)) && <span> · {daosIn(c.id).filter((id) => isDaoReady(s, id)).length} ready</span>}
            </span>
          </button>
        ))}
      </div>
      <DaoCategoryPanel category={tab} />
      </div>

      <div id="dao-own" tabIndex={-1} className="jump-target">
        <UniqueDaoSection />
        <DaoLawsSection />
      </div>
      <div id="dao-arts" tabIndex={-1} className="jump-target">
        <CreatedArtsSection />
      </div>
      <div id="dao-mastery" tabIndex={-1} className="jump-target">
        <MasteryPanel />
      </div>
    </div>
  );
}

function DaoCard({ id }: { id: DaoId }) {
  const s = useGame().state;
  const dao = DAOS[id];
  const active = s.action?.type === 'contemplate' && s.action.daoId === id;
  const realmBlock = daoRealmBlocker(s, id);
  return (
    <div className={`card ${active ? 'active' : ''}`} data-focus={`dao:${id}`}>
      <div className="spread">
        <strong>
          {/* A starred Dao's ability leads the ability slots' lists (DaoAbilities.tsx). */}
          <FavStar fav={`dao:${id}`} name={dao.name} />
          <GameIcon src={daoArt(dao.id)} fallback={dao.icon} size={22} /> {dao.name}
        </strong>
        {active && <span className="tag state-tag">Contemplating</span>}
        <span className="tag">
          {s.daos[id].level} / {MAX_DAO_LEVEL}
        </span>
      </div>
      <DaoTags id={id} />
      <DaoComprehension id={id} active={active} />
      <div className="muted text-sm detail-2">{dao.description}</div>
      {realmBlock && <div className="warning-text text-sm">{realmBlock}</div>}
      <DaoPerLevel id={id} />
      <DaoCardAbility id={id} />
      <DaoIdeasFold id={id} />
      <div className="faint text-xs detail-2">Passive insight: {dao.passiveSource}</div>
      {isDaoAtBottleneck(s, id) && <DaoBreakthrough id={id} />}
      <ContemplateButton id={id} active={active} />
    </div>
  );
}

/** The Dao's level name and its states: epiphany, bottleneck, realm-locked, confused, fed as you meditate. */
function DaoTags({ id }: { id: DaoId }) {
  const s = useGame().state;
  const d = s.daos[id];
  const fed = daoForElement(MANUALS[s.player.manual]?.element) === id;
  return (
    <div className="row wrap" style={{ gap: 6 }}>
      <span className={`${d.level > 0 ? '' : 'faint'} text-sm`}>{DAO_LEVEL_NAMES[d.level]}</span>
      {d.epiphany && <span className="tag gold">✨ Epiphany</span>}
      {isDaoAtBottleneck(s, id) && (
        <span className="tag violet">
          <Term k="bottleneck" />
        </span>
      )}
      {daoRealmBlocker(s, id) && <span className="tag warning-text">Realm-locked</span>}
      {d.confusionSec > 0 && <span className="tag danger-text">Confused, {duration(d.confusionSec)}</span>}
      {fed && (
        <span className="tag" title="Every lap you meditate feeds the Dao of your manual's element">
          Fed as you meditate
        </span>
      )}
    </div>
  );
}

/** How far into the level, when the bottleneck comes, and what is learned and waiting at it. */
function DaoComprehension({ id, active }: { id: DaoId; active: boolean }) {
  const game = useGame();
  const s = game.state;
  const d = s.daos[id];
  const maxed = d.level >= MAX_DAO_LEVEL;
  const eta = active ? timeToBottleneck(game, id) : null;
  const banked = isDaoAtBottleneck(s, id) ? (d.banked ?? 0) : 0;
  return (
    <>
      <Bar
        kind="violet"
        value={maxed ? 1 : d.percent}
        max={maxed ? 1 : 100}
        label={maxed ? 'Complete' : `${d.percent.toFixed(1)}% comprehended`}
        ariaLabel={`${DAOS[id].name} comprehension`}
      />
      {eta !== null && eta > 1 && <div className="muted text-sm">Bottleneck in about {duration(eta)}, contemplating.</div>}
      {banked > 0 && (
        <div className="muted text-sm">
          {banked >= 100 ? 'The whole next level' : `${banked.toFixed(1)}% of the next level`} is learned and waiting: it is paid in when you break through.
        </div>
      )}
    </>
  );
}

/** What a level of the Dao gives, and what yours gives now. */
function DaoPerLevel({ id }: { id: DaoId }) {
  const s = useGame().state;
  const dao = DAOS[id];
  const power = daoPower(s, id);
  return (
    <div className="text-sm detail-2">
      <span className="faint">Per level: </span>
      {dao.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}
      {power > 0 && (
        <span>
          {' '}
          (now {dao.perLevel.map((m) => describeModifier(m.key, Math.round(m.value * power * 100) / 100)).join(', ')})
        </span>
      )}
      <div className="faint text-xs">Each 10% comprehended pays a tenth of a level straight away.</div>
    </div>
  );
}

/** At the bottleneck: the chance into the next level, the catalysts to add, and the attempt. */
function DaoBreakthrough({ id }: { id: DaoId }) {
  const game = useGame();
  const s = game.state;
  const [catalysts, setCatalysts] = useState<string[]>([]);
  const available = daoCatalysts(s, id);
  const held = new Set(available);
  const chosen = catalysts.filter((c) => held.has(c));
  const picked = new Set(chosen);
  const preview = daoBreakthroughPreview(game, id, chosen);
  return (
    <div className="col" style={{ gap: 6, borderTop: '1px solid var(--border)', paddingTop: 8 }}>
      <div className="spread">
        <strong className="text-sm">
          Break into level {preview.targetLevel}
          {preview.barrier && '. Dao Barrier'}
        </strong>
        <strong>{chancePct(preview.chance)}</strong>
      </div>
      {!preview.guaranteed && <ChanceParts parts={preview.parts} />}
      {available.length > 0 ? (
        available.map((c) => (
          <label key={c} className="row text-sm" style={{ cursor: 'pointer' }}>
            <input type="checkbox" checked={picked.has(c)} onChange={() => setCatalysts(picked.has(c) ? chosen.filter((x) => x !== c) : [...chosen, c])} />
            {ITEMS[c].icon} {ITEMS[c].name} (+{pct(ITEMS[c].daoCatalyst?.bonus ?? 0)}) <span className="faint">×{s.bank[c]}</span>
          </label>
        ))
      ) : (
        <div className="faint text-xs detail-2">No catalysts in your storage ring.</div>
      )}
      {preview.reason && <div className="warning-text text-sm">{preview.reason}</div>}
      <button
        className="primary"
        disabled={!preview.ready}
        onClick={() => {
          game.attemptDaoBreakthrough(id, chosen);
          setCatalysts([]);
        }}
      >
        {preview.guaranteed ? 'Break through (assured)' : 'Attempt breakthrough'}
      </button>
      <div className="faint text-xs detail-2">Failure loses a quarter of this level’s insight and brings 10 minutes of Dao Confusion.</div>
    </div>
  );
}

/** Where a Dao breakthrough's chance comes from, part by part. */
function ChanceParts({ parts }: { parts: { label: string; value: number }[] }) {
  return (
    <div className="kv detail-3">
      {parts.map((p) => (
        <Fragment key={p.label}>
          <span className="text-xs">{p.label}</span>
          <span className={`${p.value < 0 ? 'danger-text' : ''} text-xs`}>
            {p.value >= 0 ? '+' : ''}
            {pct(p.value, 1)}
          </span>
        </Fragment>
      ))}
    </div>
  );
}

/** Contemplate this Dao, or stop. */
function ContemplateButton({ id, active }: { id: DaoId; active: boolean }) {
  const game = useGame();
  const s = game.state;
  const closed = contemplateBlocker(s, id);
  return (
    <span className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
      <button className={active ? 'danger' : ''} disabled={!active && !!closed} onClick={() => (active ? game.stopAction() : game.contemplate(id))}>
        {active ? 'Stop contemplating' : isDaoAtBottleneck(s, id) ? 'At bottleneck' : 'Contemplate'}
      </button>
      {/* Why not, beside the button rather than behind it. */}
      {!active && closed && !isDaoAtBottleneck(s, id) && <span className="faint text-xs">{closed}</span>}
    </span>
  );
}

/**
 * The five ideas of a Dao (roadmap stage 54): folded, its summary saying how many are understood and
 * whether one can be understood now. Each idea names its bonus; when there is room, choose which to
 * understand next. Shown once the Dao reaches its first idea's level, or one is already understood.
 */
function DaoIdeasFold({ id }: { id: DaoId }) {
  const game = useGame();
  const s = game.state;
  const ideas = DAO_IDEAS[id];
  const have = understoodIdeas(s, id);
  const counted = activeIdeas(s, id);
  const haveSet = new Set(have);
  const countedSet = new Set(counted);
  if (!have.length && (s.daos[id]?.level ?? 0) < IDEA_LEVELS[0]) return null;
  const blocked = nextIdeaBlocker(s, id);
  const ready = !blocked;
  const whole = isWhole(s, id);
  return (
    <details className="dao-ideas">
      <summary className="text-sm" style={{ cursor: 'pointer' }}>
        Five ideas: {have.length} of {ideas.length} understood
        {ready && <span className="gold"> · one can be understood now</span>}
        {whole && <span className="jade"> · whole</span>}
      </summary>
      <ul className="plain-list col stack-1" style={{ marginTop: 6 }}>
        {ideas.map((idea, i) => {
          const got = haveSet.has(i);
          const counts = countedSet.has(i);
          return (
            <li key={idea.name} className="spread wrap text-sm">
              <span>
                <span className={got ? 'jade' : ''}>
                  {got ? '✓ ' : ''}
                  {idea.name}
                </span>{' '}
                <span className="muted text-xs">{describeModifier(idea.modifier.key, idea.modifier.value)}</span>
                {got && !counts && <span className="faint text-xs"> · waits for a higher level or realm this life</span>}
              </span>
              {!got && ready && (
                <button className="small" onClick={() => game.graspIdea(id, i)}>
                  Understand
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {blocked && !whole && <div className="faint text-xs">{blocked}.</div>}
      <div className="faint text-xs detail-2">
        Each idea opens with a Dao level and a realm together:{' '}
        {IDEA_LEVELS.map((l, i) => `${DAO_LEVEL_NAMES[l]} in ${realmTitle(IDEA_REALMS[i])}`).join(', ')}. Each is understood once and kept in every life. With all five, the Dao is whole: once a fight, when a blow leaves you below a third of your vitality, your
        blows land {WHOLE_DAO.perDaoPct}% harder for every whole Dao (at most {WHOLE_DAO.maxPct}%) for {WHOLE_DAO.sec} seconds, for a third of your qi.
      </div>
    </details>
  );
}

/**
 * The Daos with an idea to understand now, in one short list before the library (the UI review,
 * 2026-12-09): late in the game the "one can be understood now" lay in a fold on one card of many.
 * Each row names the Dao it advances, and its press opens that Dao's card in its kind.
 */
function ReadyIdeas() {
  const s = useGame().state;
  const go = useGo();
  const ready = (Object.keys(DAOS) as DaoId[]).filter((id) => understoodIdeas(s, id).length < DAO_IDEAS[id].length && (understoodIdeas(s, id).length > 0 || (s.daos[id]?.level ?? 0) >= IDEA_LEVELS[0]) && !nextIdeaBlocker(s, id));
  if (!ready.length) return null;
  return (
    <section className="panel col mb-4" aria-labelledby="ideas-ready">
      <h2 className="h3" id="ideas-ready">Ready to understand</h2>
      <ul className="plain-list col stack-1">
        {ready.map((id) => (
          <li key={id} className="spread wrap text-sm">
            <span>
              An idea of the <strong>{DAOS[id].name}</strong>{' '}
              <span className="muted text-xs">
                {understoodIdeas(s, id).length} of {DAO_IDEAS[id].length} understood
              </span>
            </span>
            <button type="button" className="small" onClick={() => go('dao', `dao:${id}`)}>
              Choose it in the {DAOS[id].name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * One kind of Dao (data/daos.ts): what it is, and its Daos, the ones you have begun first. A kind
 * not yet open to your realm says when it opens, and names what waits there.
 */
function DaoCategoryPanel({ category }: { category: DaoCategory }) {
  const s = useGame().state;
  const c = DAO_CATEGORIES.find((x) => x.id === category)!;
  const ids = daosIn(category);
  const open = daoOpen(s.player.realm, ids[0]);
  const begun = (id: DaoId) => s.daos[id].level > 0 || s.daos[id].percent > 0;
  // Those at a bottleneck first, ready to break through (a player: "so you know they are ready"),
  // then the rest begun, then those not yet begun.
  const ready = (id: DaoId) => isDaoReady(s, id);
  const ordered = [...ids.filter(ready), ...ids.filter((id) => begun(id) && !ready(id)), ...ids.filter((id) => !begun(id))];
  return (
    <section className="col stack-3" role="tabpanel" aria-label={`${c.name} Daos`} style={{ marginTop: 12 }}>
      <div className="faint text-sm">
        {c.description}{' '}
        {c.opensAt > 0 && `They open at ${realmTitle(c.opensAt)}, and their higher levels need higher realms. `}
        {c.id === 'conceptual' && 'Slower to comprehend than the Elemental and Specialized: the first level about three hours of contemplation.'}
        {c.id === 'cosmological' && 'The slowest of all: the first level about half a day of contemplation, each after it half as long again.'}
      </div>
      {open ? (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))' }}>
          {ordered.map((id) => (
            <DaoCard key={id} id={id} />
          ))}
        </div>
      ) : (
        <div className="panel col">
          <span className="muted text-sm">
            Sealed until {realmTitle(c.opensAt)}. Waiting there: {ids.map((id) => DAOS[id].name.replace(/^(Dao of (the )?)/, '')).join(', ')}.
          </span>
        </div>
      )}
    </section>
  );
}

/** Dao Mastery: in the immortal realms, every Dao taken to Unity makes you stronger, each more than the last. */
function MasteryPanel() {
  const s = useGame().state;
  const n = masteredDaos(s);
  // To a tenth: the steps are fractions, and the difference of two printed 5.099999999999994.
  const now = Math.round(masteryBonusPct(n) * 10) / 10;
  const next = Math.round((masteryBonusPct(n + 1) - masteryBonusPct(n)) * 10) / 10;
  const open = s.player.realm >= GREAT_DAO_REALM;
  const whole = masteredCategories(s);
  return (
    <section className="panel col" style={{ marginTop: 16 }}>
      <div className="spread wrap">
        <h2 className="h3">Dao Mastery</h2>
        <span className={n ? '' : 'faint'}>
          {n} {n === 1 ? 'Dao' : 'Daos'} at Unity
        </span>
      </div>
      <div className="muted text-sm">
        {open
          ? n
            ? `+${now}% attack, vitality and cultivation. The next Dao you master adds ${next}% more.`
            : `Every Dao you take to Unity, your own among them, adds to attack, vitality and cultivation: the first ${MASTERY_STEP_PCT}%, each after it more than the last.`
          : `From ${realmTitle(GREAT_DAO_REALM)}, every Dao at Unity, your own among them, adds to attack, vitality and cultivation, each more than the last.${n ? ` You have ${n} already: +${now}% when you arrive.` : ''}`}
      </div>
      <div className="col stack-1">
        {DAO_CATEGORIES.map((c) => {
          const done = daosIn(c.id).filter((id) => s.daos[id].level >= MAX_DAO_LEVEL).length;
          const won = whole.some((w) => w.id === c.id);
          return (
            <div key={c.id} className="spread wrap text-sm">
              <span className={won ? 'gold' : 'muted'}>
                {c.set.name}: every {c.name} Dao at Unity
              </span>
              <span className={won ? 'gold text-xs' : 'faint text-xs'}>
                {done}/{daosIn(c.id).length} · {c.set.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
