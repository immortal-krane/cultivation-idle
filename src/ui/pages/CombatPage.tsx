import { an, theName } from '../../engine/numText';
import { combatAllies } from '../../engine/systems/allies';
import { ProjectionCard } from '../BreakthroughCircle';
import { BELOW_OPENS } from '../../data/worldBelow';
import { WearForThis } from '../WearForThis';
import { COMBAT_JOB_MAX, queueRoom } from '../../engine/systems/activityQueue';
import { ActivityQueue } from '../ActivityQueue';
import { FightQueueControl } from '../CardQueue';
import { DraftNumber } from '../DraftNumber';
import { ProvingGrounds } from '../ProvingGrounds';
import type { Blow, GameState } from '../../engine/state';
import { belowBlocker } from '../../engine/systems/worldBelow';
import { useState, type CSSProperties } from 'react';
import { practiceFight, type PracticeResult } from '../../engine/practice';
import { practiceSeasonNote } from '../auth/rankedEntry'; // the Foundations audit, 8 Dec 2026
import { GearSets } from '../GearSets';
import { wornTitle } from '../../data/titles';
import { TitleTag } from '../TitleTag';
import { MONSTERS, PATHS, REGIONS, regionFloor, TECHNIQUES } from '../../data/combat';
import { DropMarks } from '../DropMarks';
import { MARKS } from '../../data/moments';
import { marksOn, surgeOf } from '../../engine/systems/moments';
import { gradeMult, gradeNameOf, ITEM_LIST, ITEMS } from '../../data/items';
import { monsterMatches } from '../listSearch';
import { compareItems, itemName } from '../../data/itemNames';
import { alreadyKnows, itemCount } from '../../engine/systems/inventory';
import { MANUALS } from '../../data/manuals';
import { SENSE_DANGER_HOLD_SEC } from '../../data/aroundFights';
import { dangerous, pressureSec, sensesDanger } from '../../engine/systems/aroundFights';
import { learns, remembered } from '../../engine/systems/foesThatLearn';
import { CHAOS_AFTER, CHAOS_HEAL_SHARE, CHAOS_RARE_CHANCE } from '../../data/deeperFights';
import { REALMS, realmTitle, statGrowth } from '../../data/realms';
import { pathLevel } from '../../engine/modifiers';
import { playerStats } from '../../engine/stats';
import { DUNGEON_BY_ID, DUNGEON_SHOWN_AHEAD, DUNGEONS, VAULT_DUNGEONS } from '../../data/dungeons';
import { AUTO_HEAL_DESPERATE, secondBeltArts, beastLore, chaosOpen, chaosPrize, elementMultiplier, fightHabit, enemyStrikeChance, natureReadout, realmSuppression, resourceValue, resumeBlocker, yourStrikeChance } from '../../engine/systems/combat';
import { MISMATCH_POTENCY } from '../../data/weapons';
import { weaponMismatch, type WeaponMismatch } from '../../engine/systems/weaponStyle';
import { elementBase } from '../../engine/systems/character';
import { levelProgress } from '../../engine/xp';
import { Bar, ConfirmButton, ElementTag, PageHeader, PageTabs, SteadySelect } from '../components';
import { WorldEventsPanel } from './WorldEventsPage';
import { eventsWaiting } from './eventsWaiting';
import { currentRealm } from '../../engine/systems/secretRealm';
import { describeModifier, duration, fmt, fmtInt, pct, pctDown, fmtBar } from '../format';
import { useGame } from '../useGame';
import { useGo } from '../go';
import { weaponBehind } from '../../engine/systems/natal';
import { PATH_LOOK, STAMPS } from '../pathLooks';
import { PathGlyph } from '../art/Art';
import { MonsterPortrait } from '../art/MonsterPortrait';
import { Portrait } from '../art/Portrait';
import { ELEMENT_PITCH, playSfx } from '../../audio/engine';
import { ELEMENT_COLOR } from '../../data/palette';
import { alignmentOf } from '../../data/sects';
import type { BaseElement, BlowNature, CombatElement, MonsterDef, PathId } from '../../data/types';
import { NATURES } from '../../data/blowNatures';
import { turnsLit } from '../../engine/systems/karmaRings';
import { useSettings } from '../../platform/settings';
import { useBlows, type ShownBlow } from '../useBlows';
import { battlegroundArt, monsterArt } from '../art/gameArt';
import './cultivation.css';
import { duelPower, powerAgainst } from '../../engine/systems/power';
import { monsterDuelStats } from '../../engine/systems/quickFight';
import { playerDuelStats } from '../../engine/systems/rivals';
import { PowerCompare, PowerTag } from '../Power';
import { InvasionPanel } from '../InvasionPanel';
import { BloodSwitch } from './KarmaTab';
import { duelSide } from '../powerTone';
import { domainFor, domainState } from '../../engine/systems/domain';
import { beltedSupreme, stageName } from '../../engine/systems/supreme';
import { HABITS, habitOf, LAST_STAND_BELOW } from '../../data/bossHabits';
import { soulWeak } from '../../data/soul';
import { DAO_TRIAL_REALM, DAO_TRIALS } from '../../data/daoTrials';
import { daoTrialBlocker, daoTrialPassed, trialFoeName } from '../../engine/systems/daoTrials';
import { DropChance } from '../DropChance';
import { ammoHeld, bestAmmo } from '../../engine/systems/ammo';
import { lastHuntStop } from '../huntStops';
import { AMMO, ammoMight } from '../../data/ammo';

/** The four parts of the Combat page (roadmap stage 38): where you hunt, the dungeons and trials, world events, and getting ready. */
type CombatSection = 'hunting' | 'dungeons' | 'events' | 'preparation';

/**
 * The section and hunting ground to open on. `opening` is what a Go button names (ui/go.ts): a
 * hunting ground, 'dungeons', 'talismans', or 'events' and an event ('events-boss').
 */
function openingSection(s: ReturnType<typeof useGame>['state'], opening: string | undefined): { section: CombatSection; region: string } {
  const fighting = s.action?.type === 'combat' ? s.action.regionId : REGIONS[0].id;
  if (opening && REGIONS.some((r) => r.id === opening)) return { section: 'hunting', region: opening };
  if (opening === 'dungeons') return { section: 'dungeons', region: fighting };
  if (opening === 'talismans' || opening === 'preparation') return { section: 'preparation', region: fighting };
  if (opening?.startsWith('events')) return { section: 'events', region: fighting };
  // Otherwise where you are already: inside a secret realm or at a town's gate is a world event.
  if (s.secretRealms.run || s.action?.type === 'invasion') return { section: 'events', region: fighting };
  if (s.action?.type === 'dungeon') return { section: 'dungeons', region: fighting };
  return { section: 'hunting', region: fighting };
}

/** `region`: where to open, as a Go button names it (see openingSection). */
export function CombatPage({ region: opening }: { region?: string }) {
  const game = useGame();
  const s = game.state;
  const start = openingSection(s, opening);
  const [section, setSection] = useState<CombatSection>(start.section);
  const [regionId, setRegionId] = useState(start.region);
  const region = REGIONS.find((r) => r.id === regionId);
  // Twenty-two places, and most of them would annihilate you. The lowest rank anything in a region
  // holds is what says whether it is somewhere you could stand; a region more than one rank above
  // you is folded away rather than hidden, so the road ahead is visible without being in the way.
  const reachable = REGIONS.filter((r) => !r.below && regionFloor(r) <= s.player.realm + 1);
  const beyond = REGIONS.filter((r) => !r.below && regionFloor(r) > s.player.realm + 1);
  // Quieter panels (roadmap stage 34): by Spirit Severing eighteen places were one wall of buttons.
  // The places near your realm stay in the row; the ones well below you fold, as the ones far above
  // already did. The place you have open always stays in the row.
  const near = reachable.filter((r) => regionFloor(r) >= s.player.realm - 1 || r.id === regionId);
  const easier = reachable.filter((r) => !near.includes(r));
  // The world below (data/worldBelow.ts) has a row of its own once the Ghost Gate would open to you.
  const below = s.player.realm >= BELOW_OPENS ? REGIONS.filter((r) => r.below && regionFloor(r) <= s.player.realm + 1) : [];
  const belowLocked = region ? belowBlocker(s, region) : null;
  const path = PATHS[s.player.activePath];
  const lvl = pathLevel(s, path.id);
  const cap = REALMS[s.player.realm].skillCap;
  const mismatch = weaponMismatch(s);
  // How many kills the + on a beast's card asks for.
  const [perJob, setPerJob] = useState(50);
  // Stop each queued fight at your last this-many healing items (0: no limit).
  const [keepHeal, setKeepHeal] = useState(0);

  return (
    <div>
      <PageHeader icon={<PathGlyph id={path.id} size={32} />} title="Combat" subtitle={`${path.name}. Level ${lvl} / ${cap}`}>
        <div style={{ width: 220 }}>
          <Bar kind="gold" value={levelProgress(s.paths[path.id].xp, cap)} max={1} label={lvl >= cap ? 'Level cap reached' : `${pctDown(levelProgress(s.paths[path.id].xp, cap))} to level ${lvl + 1}`} />
        </div>
      </PageHeader>

      {/* Above the fight, not inside it. A player who opens this page to pick a region needs to know
          their arts are switched off before they walk into something. */}
      {mismatch && <WeaponWarning mismatch={mismatch} />}
      <WeaponBehind />
      <PathSupply />

      {/* What is under way stays above the sections, whichever is open: the fight, a town at war,
          a secret realm you are inside, and the last defeat. */}
      <InvasionPanel />
      <BloodSwitch />
      <InsideRealmNote onOpen={() => setSection('events')} hidden={section === 'events'} />
      <DefeatPanel />
      {s.combat && (s.action?.type === 'combat' || s.action?.type === 'dungeon' || s.action?.type === 'invasion') && <BattlePanel />}

      {/* Folded on arrival, as on every other page (Agralian): its summary says what is queued. */}
      {s.activityQueue.length > 0 && <ActivityQueue />}

      <PageTabs
        label="Combat"
        tabs={[
          ['hunting', 'Hunting'],
          ['dungeons', 'Dungeons'],
          ['events', <>World Events{eventsWaiting(game) && <span className="nav-dot" aria-label="something is waiting" />}</>],
          ['preparation', 'Preparation'],
        ]}
        value={section}
        onChange={setSection}
      />

      {section === 'dungeons' && (
        <>
          <DaoTrials />
          <ProvingGrounds />
          <DungeonList />
        </>
      )}
      {section === 'events' && <WorldEventsPanel opening={opening} />}
      {section === 'preparation' && (
        <>
          {/* The settings a fight reads first (quieter panels, roadmap stage 34), then the catalogue. */}
          <div className="col stack-3">
            <AutoHealSettings />
            <ProjectionCard />
            <TalismanBelt />
            <GearSets />
            <TalismanTab />
          </div>
        </>
      )}

      {section === 'hunting' && (
        <>
      <FoeSearch regions={[...reachable, ...below]} perJob={perJob} setPerJob={setPerJob} keepHeal={keepHeal} setKeepHeal={setKeepHeal} />

      <div className="tabs">
        {near.map((r) => (
          <button key={r.id} className={r.id === regionId ? 'active' : ''} onClick={() => setRegionId(r.id)}>
            {r.name}
          </button>
        ))}
      </div>

      {/* The other places fold side by side, so the beasts are not three rows further down. */}
      <div className="place-folds mb-3">
      {easier.length > 0 && (
        <details className="section-fold">
          <summary className="faint text-sm">Below you ({easier.length})</summary>
          <div className="tabs" style={{ marginTop: 8 }}>
            {easier.map((r) => (
              <button key={r.id} className={r.id === regionId ? 'active' : ''} onClick={() => setRegionId(r.id)}>
                {r.name} <span className="faint text-xs detail-2">{realmTitle(regionFloor(r))}</span>
              </button>
            ))}
          </div>
        </details>
      )}

      {below.length > 0 && (
        <details className="section-fold">
          <summary className="faint text-sm">World below ({below.length}){region?.below ? ` · ${region.name}` : ''}</summary>
          <div className="tabs" style={{ marginTop: 8 }}>
            {below.map((r) => (
              <button key={r.id} className={r.id === regionId ? 'active' : ''} onClick={() => setRegionId(r.id)}>
                {r.name}
              </button>
            ))}
          </div>
        </details>
      )}

      {beyond.length > 0 && (
        <details className="section-fold">
          <summary className="faint text-sm">Far above ({beyond.length})</summary>
          <div className="tabs" style={{ marginTop: 8 }}>
            {beyond.map((r) => (
              <button key={r.id} className={r.id === regionId ? 'active' : ''} onClick={() => setRegionId(r.id)}>
                {r.name} <span className="faint text-xs detail-2">{realmTitle(regionFloor(r))}</span>
              </button>
            ))}
          </div>
        </details>
      )}
      </div>
      {region ? (
        <>
          {belowLocked && <div className="panel mb-3 warning-text text-sm">{belowLocked}</div>}
          <div className="grid">
            {region.monsters.map((id) => (
              <MonsterCard key={id} regionId={region.id} monsterId={id} perJob={perJob} keepHeal={keepHeal} />
            ))}
          </div>
          {/* The place's own words come after its beasts, which are what you came for. */}
          <div className="muted mt-3">
            {region.description} <span className="faint">({region.realmBand})</span>
          </div>
          <HuntSupplies />
        </>
      ) : null}
        </>
      )}
    </div>
  );
}

/**
 * Inside a secret realm, said above the sections whichever is open (roadmap stage 38): a run is a
 * fight of its own, and no other starts until you leave it.
 */
function InsideRealmNote({ onOpen, hidden }: { onOpen: () => void; hidden: boolean }) {
  const s = useGame().state;
  const def = currentRealm(s);
  const run = s.secretRealms.run;
  if (hidden || !def || !run) return null;
  return (
    <section className="panel mb-4 spread wrap">
      <span>
        {def.icon} You are inside the {def.name}, floor {run.floor} of {def.floors}. No other fight starts until you leave it.
      </span>
      <button className="small primary" onClick={onOpen}>
        Go to it
      </button>
    </section>
  );
}

const FOE_HITS_PAGE = 24;

/** Find a beast by name in every place open to you, and set how many kills the + on a card asks for. */
function FoeSearch({ regions, perJob, setPerJob, keepHeal, setKeepHeal }: { regions: typeof REGIONS; perJob: number; setPerJob: (n: number) => void; keepHeal: number; setKeepHeal: (n: number) => void }) {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(FOE_HITS_PAGE);
  const q = query.trim().toLowerCase();
  const hits = q ? regions.flatMap((r) => r.monsters.filter((id) => monsterMatches(MONSTERS[id], q)).map((id) => ({ regionId: r.id, regionName: r.name, id }))) : [];
  return (
    <div className="col mb-3" style={{ gap: 8 }}>
      <div className="row wrap" style={{ gap: 12, alignItems: 'center' }}>
        <label className="row text-sm" style={{ gap: 6 }}>
          <span className="muted">Find a beast</span>
          <input type="search" placeholder="by name or drop" value={query} onChange={(e) => { setQuery(e.target.value); setShown(FOE_HITS_PAGE); }} />
        </label>
        {/* What the + on each card queues: set once, so it folds (quieter panels, roadmap stage 34). */}
        <details className="queue-options">
          <summary className="muted text-sm">Queue: {perJob} kills{keepHeal > 0 ? `, keep ${keepHeal} heals` : ''}</summary>
          <div className="row wrap mt-2" style={{ gap: 12 }}>
        <label className="row text-sm" style={{ gap: 6 }}>
          <span className="muted">Kills for each + on a card</span>
          <DraftNumber min={1} max={COMBAT_JOB_MAX} live style={{ width: 90 }} value={perJob} onCommit={setPerJob} />
        </label>
        <label className="row wrap text-sm" style={{ gap: 6 }}>
          <span className="muted">Stop at my last</span>
          <DraftNumber min={0} max={9999} live style={{ width: 70 }} value={keepHeal} onCommit={setKeepHeal} />
          <span className="muted">healing items</span>
        </label>
          </div>
        </details>
        <HoldBackSwitch />
      </div>
      {q && (
        hits.length ? (
          <>
            <div className="grid">
              {hits.slice(0, shown).map((h) => (
                <MonsterCard key={`${h.regionId}:${h.id}`} regionId={h.regionId} monsterId={h.id} perJob={perJob} keepHeal={keepHeal} place={h.regionName} />
              ))}
            </div>
            {hits.length > shown && (
              <div className="row wrap" style={{ gap: 12, alignItems: 'center' }}>
                <span className="muted text-sm">Showing {shown} of {hits.length}</span>
                <button type="button" className="small" onClick={() => setShown((n) => n + FOE_HITS_PAGE)}>
                  Show more
                </button>
              </div>
            )}
          </>
        ) : (
          <span className="muted text-sm">No beast by that name in the places open to you.</span>
        )
      )}
    </div>
  );
}

function MonsterCard({ regionId, monsterId, perJob = 50, keepHeal = 0, place }: { regionId: string; monsterId: string; perJob?: number; keepHeal?: number; place?: string }) {
  const game = useGame();
  const s = game.state;
  const m = MONSTERS[monsterId];
  const fighting = s.action?.type === 'combat' && s.action.monsterId === monsterId;
  const myElement = MANUALS[s.player.manual].element;
  const natures = carriedNatures(s);
  const suppression = realmSuppression(s.player.realm, m.realm);
  const kills = s.stats[`kill_${m.id}`] ?? 0;
  const gap = m.realm - s.player.realm;
  const bossArt = m.boss ? monsterArt(m.id) : undefined;
  const me = playerDuelStats(game);
  const myPower = duelPower(me).power;

  return (
    <div className={`card foe-card ${fighting ? 'active' : ''} ${bossArt ? 'boss-card' : ''}`} data-focus={`beast:${monsterId}`}>
      {/* A boss with its painting gets the painting across the top of its card: at 52px a painted
          boss is a smudge, and these are the fights a player remembers. Ordinary foes keep a
          smaller portrait beside their name, so the bosses still stand out on a page of them. */}
      {bossArt && <img className="boss-banner" src={bossArt} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
      <div className="foe-card-head">
        {!bossArt && <MonsterPortrait id={m.id} size={76} />}
        <div className="col stack-1">
          <strong className="foe-name">{m.name}</strong>
          <span>
            <ElementTag element={m.element} />
          </span>
        </div>
      </div>
      <div className={`${gap > 0 ? 'danger-text' : gap < 0 ? 'jade' : 'muted'} text-sm`}>
        {realmTitle(m.realm)}, {REALMS[m.realm].stageNames[m.stage]}
      </div>
      {/* The matchup both ways, in numbers, before the fight (players, 2026-11-21). */}
      <MatchupLine mine={myElement ?? null} foe={m.element ?? null} damageType={m.damageType} />
      {/* Which of your belted arts its element yields to, and which it shrugs off (ElOP: counters). */}
      {m.element && <ElementEdge foe={m.element} loadout={s.player.loadout} />}
      {/* Karma and death against it, when you carry either (roadmap stage 65). */}
      <NatureEdge m={m} natures={natures} />
      {/* Its strength against yours, in one number, and the stats behind it on request. */}
      <div className="spread text-sm">
        <span className="faint">Its power against you</span>
        <PowerTag power={powerAgainst(me, monsterDuelStats(m), true).theirs} mine={myPower} />
      </div>
      <HabitLine monsterId={m.id} />
      <BeforeTheFight monsterId={m.id} />
      {soulWeak(m.name) && <div className="text-xs violet">Spiritually weak: its armour turns less of a soul blow.</div>}
      <LoreLine monsterId={m.id} />
      {/* Quieter panels (roadmap stage 34): the card leads with what decides the fight (its realm,
          its power against yours, a boss's habit) and its Fight button; the figures and the
          description sit one click away, with the comparison and the drops. Nothing is removed. */}
      {/* One reward cue beside the one risk cue above (the UI review, 2026-12-09); the figures,
          the comparison and the drop list share one fold instead of three. */}
      <div className="spread text-sm">
        <span className="faint">Its reward</span>
        <span className="gold">
          💠 {fmt(m.spiritStones[0])}–{fmt(m.spiritStones[1])}
          {m.loot.length > 0 && <span className="muted"> · {m.loot.length} {m.loot.length === 1 ? 'drop' : 'drops'}</span>}
        </span>
      </div>
      <details className="foe-more">
        <summary className="muted text-xs">Details: figures, comparison, drops</summary>
        <div className="col stack-1 mt-2">
          <div className="kv">
            <span>Vitality</span>
            <span>{fmtInt(m.hp)}</span>
            <span>Attack</span>
            <span>
              {fmt(m.attack)} <span className="faint">({m.damageType})</span>
            </span>
            <span>Your hit chance</span>
            <span>{pct(yourStrikeChance(game, m))}</span>
          </div>
          <div className="kv detail-3">
            <span>Damage modifier</span>
            <span className={suppression * elementMultiplier(myElement, m.element) < 1 ? 'danger-text' : ''}>
              ×{(suppression * elementMultiplier(myElement, m.element)).toFixed(2)}
            </span>
            <span>Slain</span>
            <span>{fmtInt(kills)}</span>
          </div>
          <div className="faint text-xs">{m.description}</div>
          <PowerCompare
            mine={duelSide(me)}
            theirs={{ maxHp: m.hp, attack: m.attack, defense: m.defense, attackIntervalSec: m.attackIntervalSec, critChance: 5, accuracy: m.accuracy, evasion: m.evasion }}
            name={m.name}
          />
        <div className="col text-xs" style={{ gap: 2, marginTop: 4 }}>
          <strong className="muted">Drops</strong>
          <span className="faint">The first figure is your chance. Brackets show how it was raised: the beast&rsquo;s own chance, times fortune (on drops of 10% or less), times your loot chance.</span>
          <span className="gold">💠 {fmt(m.spiritStones[0])}–{fmt(m.spiritStones[1])} spirit stones</span>
          {m.loot.map((l) => (
            <span key={l.itemId}>
              {kills > 0 || l.chance > 0.1 ? `${ITEMS[l.itemId].icon} ${ITEMS[l.itemId].name}` : '❔ ???'}{' '}
              <DropChance base={l.chance} />
              {(kills > 0 || l.chance > 0.1) && <span className="muted"> ({held(s.bank[l.itemId] ?? 0)})</span>}
              {(kills > 0 || l.chance > 0.1) && <LearnedMark itemId={l.itemId} />}
              <DropMarks m={m} itemId={l.itemId} />
            </span>
          ))}
        </div>
        </div>
      </details>
      {place && <span className="faint text-xs">In {place}</span>}
      <div className="row" style={{ gap: 6 }}>
        <button style={{ flex: 1 }} className={fighting ? 'danger' : 'primary'} onClick={() => (fighting ? game.stopAction() : game.startCombat(regionId, monsterId))}>
          {fighting ? 'Retreat' : 'Fight'}
        </button>
      </div>
      <FightQueueControl regionId={regionId} monsterId={monsterId} name={m.name} perJob={perJob} keepHeal={keepHeal} />
    </div>
  );
}

/** How each path's blows sound: steel, weight, or qi let loose. */
const PATH_SOUND: Record<PathId, 'slash' | 'impact' | 'spell'> = {
  jian: 'slash',
  dao: 'slash',
  qiang: 'slash',
  shan: 'slash',
  bian: 'slash',
  quan: 'impact',
  gong: 'slash',
  kuilei: 'impact',
  hua: 'spell',
  shu: 'spell',
  gun: 'impact',
  soul: 'spell',
  spell: 'spell',
  poison: 'spell',
  formation: 'spell',
};

/** Each element's note, as a ratio of the spell bell's pitch: five notes of one pentatonic scale. */

const colourOf = (e: CombatElement | null | undefined) => (e ? ELEMENT_COLOR[e] : 'var(--text)');

/** The newest blow matching `test`, if it is still on screen. */
/**
 * A blow's number as it rises: whole up to a million, then short (9.3Sx), the way the game writes
 * every large number. Written out whole, a late realm's blows ran twenty digits off the fight.
 */
/** More than this many ordinary blows of yours on screen at once, and they are shown as one total. */
const MERGE_FLOATS_AT = 3;

const blowAmount = (n: number) => (n < 1e6 ? fmtInt(n) : fmt(n));

/** How long a blow's mark stays on the foe, and how many show at once (roadmap stage 43). */
const MARK_SHOWN_MS = 550;
const MARKS_MAX = 4;

function newest(blows: ShownBlow[], test: (b: ShownBlow) => boolean): ShownBlow | undefined {
  for (let i = blows.length - 1; i >= 0; i--) if (test(blows[i])) return blows[i];
  return undefined;
}

/**
 * The numbers rising off one side of the fight. Decorative: every blow is also in the bars and the
 * totals, so a screen reader is not read a stream of digits.
 */
/** `tight` for a small portrait (yours), where the monster's wide spread would throw a number out of the panel. */
function Floats({ blows: all, tight = false }: { blows: ShownBlow[]; tight?: boolean }) {
  // At speed, your ordinary blows run together into one rising total ("1,234 ×5") rather than a
  // cloud of digits over the foe (a review, 2026-11-10). Crits, arts, misses and blows taken stay
  // their own, so what matters still stands out.
  const plain = all.filter((b) => b.kind === 'strike' && b.by === 'you' && !b.crit && !b.technique);
  let blows: (ShownBlow & { count?: number })[] = all;
  if (plain.length > MERGE_FLOATS_AT) {
    const last = plain[plain.length - 1];
    const sum = plain.reduce((n, b) => n + (b.kind === 'strike' ? b.amount : 0), 0);
    const merged = { ...last, id: plain[0].id, amount: sum, count: plain.length } as ShownBlow & { count: number };
    blows = [...all.filter((b) => !plain.includes(b)), merged].sort((a, b) => a.id - b.id);
  }
  return (
    <div className="floats" aria-hidden="true">
      {blows.map((b) => {
        // Blows landing together go to opposite sides, and each pair a row higher than the last, so
        // two numbers (and their technique names) never sit on top of each other.
        // Your portrait sits against the panel's left edge, so on your side they only go right.
        const dx = tight ? (b.id % 2 ? 4 : 20) : (b.id % 2 ? -1 : 1) * (40 + ((b.id * 13) % 24));
        const dy = -(Math.floor(b.id / 2) % (tight ? 2 : 3)) * (tight ? 14 : 18);
        let text = '';
        let cls = '';
        let tint: string | undefined;
        if (b.kind === 'strike') {
          text = `${blowAmount(b.amount)}${b.crit ? '!' : ''}${'count' in b && b.count ? ` ×${b.count}` : ''}`;
          cls = b.by === 'ally' ? 'ally' : b.crit ? 'crit' : 'count' in b && b.count ? 'dealt merged' : 'dealt';
          tint = colourOf(b.element);
        } else if (b.kind === 'struck') {
          text = `−${blowAmount(b.amount)}${b.crit ? '!' : ''}`;
          cls = b.crit ? 'taken crit' : 'taken';
        } else if (b.kind === 'miss') {
          text = b.by === 'you' ? 'Miss' : 'Dodged';
          cls = 'miss';
        } else {
          return null;
        }
        // An art that lands has its name brushed across the fight (BattlePanel, .art-name); one that misses says it here.
        // A companion's or a puppet's strike carries its name, as an art does (roadmap stage 56).
        const technique = b.kind === 'miss' ? b.technique : b.kind === 'strike' && b.by === 'ally' ? b.who : undefined;
        return (
          <span key={b.id} className={`float ${cls}`} style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--tint': tint } as CSSProperties}>
            {technique && <small>{technique}</small>}
            {text}
          </span>
        );
      })}
    </div>
  );
}

function BattlePanel() {
  const game = useGame();
  const s = game.state;
  const c = s.combat!;
  const m = MONSTERS[c.monsterId];
  const stats = playerStats(s, game.mods());
  const path = PATHS[s.player.activePath];
  const mismatch = weaponMismatch(s);
  const settings = useSettings();
  const p = s.player;

  // Every blow, as it lands: a sound for each (spaced by the sound engine), and the numbers.
  const blows = useBlows((b) => {
    if (b.kind === 'strike' && b.by === 'you') {
      if (b.crit) playSfx('crit');
      else {
        const sound = b.technique && b.element ? 'spell' : PATH_SOUND[p.activePath];
        playSfx(sound, sound === 'spell' && b.element ? ELEMENT_PITCH[elementBase(b.element)] : 1);
      }
    } else if (b.kind === 'miss') playSfx('whoosh');
    else if (b.kind === 'struck') playSfx('hurt');
    else if (b.kind === 'kill') playSfx('kill');
  });
  const effects = settings.visualEffects;
  const onFoe = effects ? blows.filter((b) => (b.kind === 'strike' || (b.kind === 'miss' && b.by === 'you'))) : [];
  const onYou = effects ? blows.filter((b) => b.kind === 'struck' || (b.kind === 'miss' && b.by === 'foe')) : [];
  // The foe winds up before it attacks, then lunges as the blow lands (roadmap stage 43: the tell
  // comes before the damage, not after it); it flinches in the colour of what struck it; you shake
  // when hit. A wind-up shows only until the blow it promised has come.
  const lunge = newest(blows, (b) => b.kind === 'struck' || (b.kind === 'miss' && b.by === 'foe'));
  const foeTell = newest(blows, (b) => b.kind === 'windup' && b.by === 'foe');
  const tell = foeTell && foeTell.id > (lunge?.id ?? 0) ? foeTell : undefined;
  const hit = newest(blows, (b) => b.kind === 'strike');
  // Every blow that lands has its own mark, so hits that land together are each seen (stage 43).
  const now = Date.now();
  const marks = blows.filter((b) => b.kind === 'strike' && now - b.at < MARK_SHOWN_MS).slice(-MARKS_MAX);
  const struck = newest(blows, (b) => b.kind === 'struck');
  // Your own side of the fight (ElOP: battle animations): you step in for every blow you strike, a
  // path leaves its own mark on the foe, and an art you cast has its name brushed across the fight.
  const mine = newest(blows, (b) => b.kind === 'strike' && b.by === 'you');
  const myTellBlow = newest(blows, (b) => b.kind === 'windup' && b.by === 'you');
  const myLast = newest(blows, (b) => (b.kind === 'strike' && b.by === 'you') || (b.kind === 'miss' && b.by === 'you'));
  const myTell = myTellBlow && myTellBlow.id > (myLast?.id ?? 0) ? myTellBlow : undefined;
  const art = newest(blows, (b) => b.kind === 'strike' && b.by === 'you' && !!b.technique);
  const look = PATH_LOOK[p.activePath];
  const gone = c.respawnSec > 0;
  const ground = s.action?.type === 'combat' ? battlegroundArt(s.action.regionId) : undefined;

  return (
    <section className="panel" style={{ marginBottom: 18, borderColor: 'var(--jade-dim)' }}>
      {ground && <img className="scene-band" src={ground} alt="" aria-hidden="true" decoding="async" />}
      <div className="two-col">
        <div className="col">
          <div className="battle-self">
            <div key={effects && struck ? `s${struck.id}` : 'still'} className={`self-stage ${effects && struck ? 'hurt' : ''}`}>
              <div key={effects && myTell ? `w${myTell.id}` : 'rest'} className={effects && myTell ? 'self-windup' : ''}>
                <div key={effects && mine ? `m${mine.id}` : 'still'} className={effects && mine ? `self-strike ${look.motion}` : ''}>
                  <Portrait player gender={p.gender} seed={p.name} element={MANUALS[p.manual]?.element ?? null} alignment={alignmentOf(p.karma)} path={p.activePath} size={76} />
                </div>
              </div>
              <Floats blows={onYou} tight />
            </div>
            <strong>{s.player.name}</strong>
            {wornTitle(s) && <span className="text-xs"><TitleTag state={s} /></span>}
          </div>
          <BesideYou attack={stats.attack} blows={blows} />
          <Bar kind="hp" tall trail value={s.player.hp} max={stats.maxHp} label={`${fmtBar(s.player.hp)} / ${fmtBar(stats.maxHp)}`} />
          <Bar kind="qi" value={s.player.qi} max={stats.maxQi} label={`Qi ${fmtBar(s.player.qi)}`} />
          <Bar kind="gold" value={resourceValue(s)} max={path.resourceMax} label={`${path.resourceName} ${Math.floor(resourceValue(s))} / ${path.resourceMax}`} />
          <SurgeLine />
          {AMMO[path.id] && <Quiver />}
          {path.id === 'hua' && <Canvas />}
          {path.id === 'shu' && <Page />}
          <Bar value={1 - Math.max(0, c.playerAttackTimer) / stats.attackIntervalSec} max={1} />
          <div className="row wrap">
            {s.player.loadout.map((id, i) => {
              const t = id ? TECHNIQUES[id] : null;
              const cd = id ? c.cooldowns[id] ?? 0 : 0;
              // An art that cannot come out must not claim it is about to. "Ready" on a technique
              // the engine will silently skip is the game lying to the player.
              const blocked = !!t?.innate && !!mismatch;
              // An art short of its arrows or parts waits, and says so rather than "Ready" (roadmap stage 41).
              const noArrows = !!t?.ammo && ammoHeld(s, t.path) < t.ammo;
              return (
                <div key={i} className="card" style={{ padding: 6, minWidth: 110, flex: 1 }} title={blocked ? `${t!.name} needs ${mismatch!.wants}.` : t?.description}>
                  <span className="text-xs">{t ? t.name : <span className="faint">Empty slot</span>}</span>
                  {t &&
                    (blocked ? (
                      <Bar kind="violet" value={0} max={t.cooldownSec} label="Wrong weapon" />
                    ) : (
                      <Bar kind="violet" value={t.cooldownSec - cd} max={t.cooldownSec} label={cd > 0 ? `${cd.toFixed(1)}s` : noArrows ? `No ${AMMO[t.path]?.many ?? 'arrows'}` : 'Ready'} />
                    ))}
                </div>
              );
            })}
          </div>
          {/* The second path's arts (up to three) cast too: their timing, smaller, under the main four. */}
          {secondBeltArts(s).length > 0 && (
            <div className="row wrap second-belt">
              {secondBeltArts(s).map((t) => {
                const cd = c.cooldowns[`second:${t.id}`] ?? 0;
                return (
                  <div key={t.id} className="second-art" title={t.description}>
                    <span className="text-xs muted">{t.name}</span>
                    <Bar kind="violet" value={t.cooldownSec - cd} max={t.cooldownSec} label={cd > 0 ? `${cd.toFixed(1)}s` : 'Ready'} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="col">
          <div className="battle-foe">
            {/* Each wrapper is keyed on the blow that animates it, so the animation plays again
                from the start for every blow rather than only for the first. */}
            <div
              key={c.monsterId}
              className={`foe-stage ${effects ? (gone ? 'defeated' : 'arrive') : ''}`}
              style={{ '--hit': hit?.kind === 'strike' ? colourOf(hit.element) : undefined } as CSSProperties}
            >
              {/* The body breathes, arrives and dissolves once per foe; only the layers inside it
                  restart with each blow (restarting this one replayed the arrival on every lunge). */}
              <div className="foe-body">
                <div key={effects && tell ? `t${tell.id}` : 'rest'} className={effects && tell ? 'foe-windup' : ''}>
                  <div key={effects && lunge ? `l${lunge.id}` : 'still'} className={effects && lunge ? 'foe-lunge' : ''}>
                    <div key={effects && hit ? `h${hit.id}` : 'still'} className={effects && hit ? 'foe-hit' : ''}>
                      <MonsterPortrait id={m.id} size={m.boss ? 190 : 150} />
                    </div>
                  </div>
                </div>
              </div>
              {/* The mark of each blow across the foe, in the colour of what struck it: the flinch
                  alone was a few pixels on a small picture, easy to miss in a fast fight. */}
              {/* Every blow's mark, the killing one too: they stay while the foe dissolves. */}
              {effects &&
                marks.map((x, i) => (
                  <span
                    key={`x${x.id}`}
                    // Your blows leave your path's mark; a companion's or a beast's, a plain stroke.
                    className={`foe-mark look-${x.kind === 'strike' && x.by === 'you' ? look.mark : 'slash'} ${x.kind === 'strike' && x.crit ? 'crit' : ''}`}
                    data-han={look.mark === 'stamp' ? STAMPS[x.id % STAMPS.length] : undefined}
                    style={{ '--angle': `${x.id % 2 ? -28 : 24}deg`, '--hit': x.kind === 'strike' ? colourOf(x.element) : undefined, '--nudge': `${(i - (marks.length - 1) / 2) * 14}px` } as CSSProperties}
                    aria-hidden="true"
                  />
                ))}
              {effects && art && art.kind === 'strike' && (
                <span key={`a${art.id}`} className="art-name" style={{ '--hit': colourOf(art.element) } as CSSProperties} aria-hidden="true">
                  {art.technique}
                </span>
              )}
              <Floats blows={onFoe} />
            </div>
            <div className="col stack-1">
              <strong>{m.name}</strong>
              {c.enemyStunSec > 0 && <span className="tag warning-text">Stunned</span>}
            </div>
          </div>
          <div className="row wrap stack-1">
            {m.boss && <span className="tag danger-text">Boss</span>}
            <HabitTag />
            {c.effects.venom > 0 && <span className="tag">🦂 Venom ×{Math.floor(c.effects.venom)}</span>}
            {c.effects.suppressSec > 0 && <span className="tag">👁️ Suppressed {Math.round(c.effects.suppressPct)}%</span>}
            {c.effects.shredSec > 0 && <span className="tag">🧪 Corroded {Math.round(c.effects.shredPct)}%</span>}
            {c.effects.dots.length > 0 && <span className="tag">🔯 Arrays ×{c.effects.dots.length}</span>}
            {c.chain > 1 && <span className="tag">🔮 Chain ×{c.chain}</span>}
            {marksOn(c).map((x) => (
              <span key={x.el} className="tag" title="An element lingering on the foe. Another element can react with it.">
                {MARKS[x.el].icon} {MARKS[x.el].name} {Math.ceil(x.sec)}s
              </span>
            ))}
            {(c.read?.opened ?? 0) > 0 && <span className="tag">🪟 Guard open</span>}
            {(c.read?.pressed ?? 0) > 0 && (
              <span className="tag danger-text" title="A greater realm presses on you: your strikes and arts come slower for a few seconds.">
                ⛰️ Pressed {Math.ceil(c.read!.pressed!)}s
              </span>
            )}
            {c.read?.learned && TECHNIQUES[c.read.learned] && (
              <span className="tag warning-text" title="It has learned this art: it lands for less against this foe, and holds it for less.">
                🧠 Guards your {TECHNIQUES[c.read.learned].name}
              </span>
            )}
            {c.read?.heldBack !== undefined && (
              <span className="tag" title="Your blows land for less, and you get twice the insight and rare drops twice as often. Spirit stones stay the same.">
                🤲 Holding back: blows at {c.read.heldBack < 0.01 ? 'under 1' : Math.round(c.read.heldBack * 100)}%
              </span>
            )}
            {c.read?.shown && (
              <span className="tag jade" role="status">
                {c.read.shown.text}
              </span>
            )}
            <DomainTag />
            <SupremeTag />
          </div>
          {s.action?.type === 'dungeon' && (
            <div className="muted text-sm">
              {DUNGEON_BY_ID[s.action.dungeonId].icon} {DUNGEON_BY_ID[s.action.dungeonId].name}, enemy {s.action.index + 1} / {DUNGEON_BY_ID[s.action.dungeonId].monsters.length} · {duration(c.dungeonElapsed)}
            </div>
          )}
          {c.respawnSec > 0 ? (
            <div className="muted">Searching for the next foe… {c.respawnSec.toFixed(1)}s</div>
          ) : (
            <>
              <Bar kind="hp" tall trail value={c.enemyHp} max={m.hp} label={`${fmtBar(c.enemyHp)} / ${fmtBar(m.hp)}`} />
              <Bar value={1 - Math.max(0, c.enemyAttackTimer) / m.attackIntervalSec} max={1} kind="hp" />
            </>
          )}
          <div className="kv detail-2" style={{ marginTop: 6 }}>
            <span>Enemy hits you</span>
            <span>{pct(enemyStrikeChance(game, m, c.effects))}</span>
          </div>
          <div className="kv detail-3">
            <span>Damage dealt (every life)</span>
            <span>{fmt(s.stats.damageDealt ?? 0)}</span>
          </div>
        </div>
      </div>
      <BattleTale foe={m.name} />
    </section>
  );
}

/** How many exchanges the tale under a fight keeps. */
const TALE_LINES = 3;

/** "the Wordless Beast", "the Nameless": a foe named in a sentence. */
const theFoe = (name: string) => (/^the /i.test(name) ? `the ${name.slice(4)}` : `the ${name}`);
const opening = (s: string) => s[0].toUpperCase() + s.slice(1);

/** One exchange of a fight, in words. */
function taleLine(b: Blow, foe: string): string {
  const them = theFoe(foe);
  switch (b.kind) {
    case 'strike': {
      const amount = blowAmount(b.amount);
      if (b.by === 'ally') return b.who ? `${b.who.replace(/^\S+\s/, 'Your ')} strikes ${them}: ${amount}.` : `Your companion strikes ${them}: ${amount}.`;
      const telling = b.crit ? ', a telling blow' : '';
      return b.technique ? `You loose ${b.technique} on ${them}: ${amount}${telling}.` : `You strike ${them}: ${amount}${telling}.`;
    }
    case 'miss':
      return b.by === 'you' ? opening(`${them} slips your ${b.technique ?? 'blow'}.`) : `You step aside from ${them}.`;
    case 'struck':
      return opening(`${them} strikes you: ${blowAmount(b.amount)}${b.crit ? ', and it tells' : ''}.`);
    case 'kill':
      return opening(`${theFoe(MONSTERS[b.monsterId]?.name ?? foe)} falls.`);
    case 'windup':
      return '';
  }
}

/**
 * The fight told as it goes (ElOP: the picture where the moves bring the fighters to life): the
 * last few exchanges written out under it, newest first. Words, not motion, so it stays with effects
 * off and reduced motion too, and a screen reader hears the fight.
 */
function BattleTale({ foe }: { foe: string }) {
  const game = useGame();
  // A wind-up is only a tell on screen; the words tell what landed.
  const lines = game.blows.filter((b) => b.kind !== 'windup').slice(-TALE_LINES).reverse();
  if (!lines.length) return null;
  return (
    <ol className="battle-tale" aria-label="The fight so far">
      {lines.map((b) => (
        <li key={b.id}>{taleLine(b, foe)}</li>
      ))}
    </ol>
  );
}

/** How many of a drop you hold, after its chance: (25), (850), (232K) (XjoeCZ, 2026-11-10). */
const held = (n: number) => (n < 10_000 ? fmtInt(n) : fmt(n, 0));

function DungeonList() {
  const game = useGame();
  const s = game.state;
  // The first six are always on the list; the deeper ones appear as you come within reach of them.
  const reach = Math.max(4, s.player.realm + DUNGEON_SHOWN_AHEAD);
  // A sealed vault (roadmap stage 46) shows only once you hold its key or have been inside, and
  // only of your realm or below; it is not counted among the ones still to come.
  const vaultShown = (d: (typeof DUNGEONS)[number]) =>
    MONSTERS[d.monsters[d.monsters.length - 1]].realm <= s.player.realm && (itemCount(s, d.key!) > 0 || !!s.dungeonRecords[d.id] || (s.action?.type === 'dungeon' && s.action.dungeonId === d.id));
  const shown = [...DUNGEONS.filter((d) => MONSTERS[d.monsters[d.monsters.length - 1]].realm <= reach), ...VAULT_DUNGEONS.filter(vaultShown)];
  const hidden = DUNGEONS.length - shown.filter((d) => !d.key).length;
  // Quieter panels (roadmap stage 34): the gauntlets well below you fold, so the ones worth running
  // lead the tab. One under way or with a kept place always stays in view.
  const keep = (d: (typeof DUNGEONS)[number]) =>
    MONSTERS[d.monsters[d.monsters.length - 1]].realm >= s.player.realm - 1 ||
    (s.action?.type === 'dungeon' && s.action.dungeonId === d.id) ||
    !!s.dungeonRecords[d.id]?.paused;
  // A word finds a dungeon by its name, its boss or any beast on its road, below you as well as near
  // (Agralian: a sect task asking for a low dungeon meant opening "Dungeons below you" every time).
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const matches = (d: (typeof DUNGEONS)[number]) =>
    [d.name, d.realmBand, ...d.monsters.map((id) => MONSTERS[id].name)].some((t) => t.toLowerCase().includes(words));
  const found = words ? shown.filter(matches) : null;
  const near = shown.filter(keep);
  const easier = shown.filter((d) => !keep(d));
  const card = (d: (typeof DUNGEONS)[number]) => {
    const rec = s.dungeonRecords[d.id];
    const running = s.action?.type === 'dungeon' && s.action.dungeonId === d.id;
    const boss = MONSTERS[d.monsters[d.monsters.length - 1]];
    return (
      <div key={d.id} className={`card ${running ? 'active' : ''}`} data-focus={`dungeon:${d.id}`}>
        <div className="spread wrap">
          <strong>
            {d.icon} {d.name}
          </strong>
          <span className="tag" style={{ whiteSpace: 'normal' }}>{d.realmBand}</span>
        </div>
        <div className="faint text-sm">{d.description}</div>
        <div className="text-sm">
          {d.monsters.map((id, i) => (
            <span key={i} title={MONSTERS[id].name}>
              {MONSTERS[id].icon}
              {i < d.monsters.length - 1 ? ' → ' : ''}
            </span>
          ))}
        </div>
        <div className="kv detail-2">
          <span>Boss</span>
          <span className={boss.realm > s.player.realm ? 'danger-text' : ''}>
            {boss.name} ({realmTitle(boss.realm)})
          </span>
          <span>Entry</span>
          {d.key ? (
            <span className={itemCount(s, d.key) <= 0 ? 'danger-text' : ''}>
              {ITEMS[d.key].icon} one {ITEMS[d.key].name}, one run (you hold {itemCount(s, d.key).toLocaleString()})
            </span>
          ) : (
            <span className={s.spiritStones < d.entryStones ? 'danger-text' : ''}>💠 {fmt(d.entryStones)}</span>
          )}
          {/* Which reward comes every clear and which only once, said in the labels (the Foundations audit, 8 Dec 2026). */}
          <span>Chest, every clear</span>
          <span>
            💠 {fmt(d.chest.stones[0])}–{fmt(d.chest.stones[1])}
          </span>
          <span>Clears</span>
          <span>
            {rec?.clears ?? 0}
            {rec?.fastestSec != null && ` · best ${duration(rec.fastestSec)}`}
          </span>
          <span>First clear only</span>
          <span className={rec?.firstClearClaimed ? 'faint' : ''}>
            {d.firstClear.map((i) => ITEMS[i.itemId].name).join(', ')}
            {rec?.firstClearClaimed && ' ✓ claimed'}
          </span>
        </div>
        <details className="detail-2">
          <summary className="muted text-xs" style={{ cursor: 'pointer' }}>Chest loot, a chance every clear</summary>
          <div className="col text-xs" style={{ gap: 2, marginTop: 4 }}>
            {d.chest.loot.map((l) => (
              <span key={l.itemId}>
                {ITEMS[l.itemId].icon} {ITEMS[l.itemId].name} <DropChance base={l.chance} />
                <span className="muted"> ({held(s.bank[l.itemId] ?? 0)})</span>
                <LearnedMark itemId={l.itemId} />
              </span>
            ))}
            <span className="faint">…plus the boss’s own drops.</span>
          </div>
        </details>
        <DungeonControls dungeonId={d.id} running={running} />
      </div>
    );
  };
  return (
    <>
      <details className="mb-3">
        <summary className="muted text-sm">How dungeons work</summary>
        <div className="muted text-sm mt-2">
          Each dungeon is a fixed line of fights ending in a boss. Vitality carries over between fights, and loot comes only at the end: the chest and the boss&rsquo;s own drops. Choose how many runs, or keep going while you can pay the entry. Leave part-way and your place is kept, with the vitality you left with.
        </div>
      </details>
      <WearForThis what="dungeons" />
      <label className="row stack-1 text-sm mb-3 dungeon-find">
        <span className="nowrap">Find a dungeon</span>
        <input type="search" aria-label="Find a dungeon" placeholder="by name, boss or beast" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      {found ? (
        found.length ? (
          <div className="grid">{found.map(card)}</div>
        ) : (
          <p className="muted text-sm">No dungeon you can reach matches “{query.trim()}”.</p>
        )
      ) : (
        <div className="grid">{near.map(card)}</div>
      )}
      {!found && easier.length > 0 && (
        <details className="section-fold mt-3">
          <summary className="faint text-sm">Dungeons below you ({easier.length})</summary>
          <div className="grid" style={{ marginTop: 8 }}>
            {easier.map(card)}
          </div>
        </details>
      )}
      {!found && hidden > 0 && (
        <div className="faint text-sm mt-3">
          {hidden === 1 ? 'One more dungeon lies' : `${hidden} more dungeons lie`} deeper in the world, for when you are strong enough to find them.
        </div>
      )}
    </>
  );
}

function TalismanBelt() {
  const game = useGame();
  const s = game.state;
  const talismans = Object.keys(s.bank).filter((id) => ITEMS[id]?.talisman?.combat).sort(compareItems);
  return (
    <section className="panel col">
      <strong>Talisman Belt</strong>
      <div className="faint text-xs detail-2">
        Attack talismans fire whenever off cooldown, shields trigger at low vitality, a blade poison coats your blade for a few blows at a time, and an Escape Talisman saves you from a lethal blow.
      </div>
      <div className="row wrap">
        {s.talismanBelt.map((current, i) => (
          <SteadySelect key={i} aria-label={`Talisman slot ${i + 1}`} value={current ?? ''} onChange={(e) => game.setTalismanSlot(i, e.target.value || null)} style={{ flex: 1, minWidth: 180 }}>
            <option value="">· Empty ·</option>
            {current && !talismans.includes(current) && <option value={current}>{itemName(current)} (0)</option>}
            {talismans.map((id) => (
              <option key={id} value={id}>
                {ITEMS[id].icon} {itemName(id)} ({s.bank[id]})
              </option>
            ))}
          </SteadySelect>
        ))}
      </div>
    </section>
  );
}

/**
 * Why the last fight was lost (engine/systems/combat.ts, defeatReport), until it is put away: how
 * long it lasted, how much of the foe was left, the hardest blow, the healing eaten, and what would help.
 */
/** A boss's habit and what answers it (data/bossHabits.ts), on its card. */
function HabitLine({ monsterId }: { monsterId: string }) {
  const id = habitOf(MONSTERS[monsterId]);
  if (!id) return null;
  const h = HABITS[id];
  return (
    <div className="text-xs">
      <span className="warning-text">Habit: {h.name}.</span> <span className="muted">{h.line}</span> <span>Answered by: {h.answer}</span>
    </div>
  );
}

/** The habit in the fight now: the tide's stacks, the shell up, the last stand. */
function HabitTag() {
  const game = useGame();
  const c = game.state.combat;
  if (!c) return null;
  const m = MONSTERS[c.monsterId];
  // Every foe of a chaos run has a habit (roadmap stage 61, Release 3).
  const id = fightHabit(m, game.state);
  if (!id) return null;
  if (id === 'venomTide') return c.habit?.stacks ? <span className="tag danger-text">🌊 Venom tide ×{c.habit.stacks}</span> : null;
  if (id === 'stoneShell') return (c.effects.shellSec ?? 0) > 0 ? <span className="tag warning-text">🪨 Stone shell</span> : null;
  if (id === 'lastStand') return c.enemyHp < m.hp * LAST_STAND_BELOW ? <span className="tag danger-text">🔥 Last stand</span> : null;
  return <span className="tag violet">👻 Soul backlash</span>;
}

/** The Dao trials (data/daoTrials.ts): a lord of your realm, under a rule, for a title and a lasting bonus. */
function DaoTrials() {
  const game = useGame();
  const s = game.state;
  if (s.player.realm < DAO_TRIAL_REALM) return null;
  const foe = trialFoeName(s);
  const running = s.combat?.trial;
  const passed = DAO_TRIALS.filter((t) => daoTrialPassed(s, t.id)).length;
  return (
    <details className="section-fold mb-3">
      <summary className="section-title">
        Dao Trials <span className="faint text-xs">· {passed} of {DAO_TRIALS.length} passed</span>
      </summary>
      <div className="muted text-sm mb-3">
        A lord of your realm{foe ? `, ${foe},` : ''} fought under a rule. Each trial passed earns its title and a small bonus kept through every life.
      </div>
      <div className="grid">
        {DAO_TRIALS.map((t) => {
          const done = daoTrialPassed(s, t.id);
          const blocker = daoTrialBlocker(game, t.id);
          return (
            <div key={t.id} className={`card ${done ? 'active' : ''}`}>
              <div className="spread">
                <strong>{t.name}</strong>
                <span className="tag">{t.kind}</span>
              </div>
              <div className="text-sm">{t.rule}</div>
              <div className="faint text-xs">Helps: {t.hint}</div>
              <div className="text-xs">
                Title: {t.title} · <span className="muted">{describeModifier(t.bonus.key, t.bonus.value)}, for good</span>
              </div>
              {running?.id === t.id ? (
                <span className="warning-text text-xs">Under way.</span>
              ) : done ? (
                <span className="jade text-xs">Passed</span>
              ) : (
                <button className="small" disabled={!!blocker} title={blocker ?? undefined} onClick={() => game.startDaoTrial(t.id)}>
                  {blocker ?? 'Begin the trial'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </details>
  );
}

function DefeatPanel() {
  const game = useGame();
  const r = game.state.lastDefeat;
  if (!r) return null;
  const m = MONSTERS[r.monsterId];
  return (
    <section className="panel col mb-3 defeat-report" aria-label="Why you lost">
      <div className="spread wrap">
        <h2 className="h3" style={{ margin: 0 }}>Why you lost to {m?.name ?? 'your foe'}</h2>
        <button className="small" onClick={() => game.dismissDefeat()}>
          Put it away
        </button>
      </div>
      <span className="faint text-xs">
        {duration(r.seconds)} of fighting · it had {Math.round(r.foeLeft * 100)}% of its vitality left · its hardest blow took{' '}
        {Math.round(r.biggestHit * 100)}% of yours · {r.heals} {r.heals === 1 ? 'heal' : 'heals'} eaten
      </span>
      <ul className="col stack-1" style={{ margin: 0, paddingLeft: '1.2em' }}>
        {r.tips.map((tip, i) => (
          <li key={i} className="text-sm">
            {tip}
          </li>
        ))}
      </ul>
      {m && <PracticePanel monsterId={r.monsterId} />}
    </section>
  );
}

/**
 * Practice against it (engine/practice.ts): the fight fought again on a copy of you, as you are or
 * in a saved set, two side by side against the same opening blows. Free, and nothing changes.
 */
function PracticePanel({ monsterId }: { monsterId: string }) {
  const game = useGame();
  const s = game.state;
  const sets = s.gearSets.map((set, i) => ({ i, name: set.name })).filter((x) => x.name);
  // -1 is "as you are"; the second side starts on the first saved set, if there is one.
  const [a, setA] = useState(-1);
  const [b, setB] = useState(sets[0]?.i ?? -1);
  const [results, setResults] = useState<PracticeResult[] | null>(null);
  const run = () => {
    const sides = a === b ? [a] : [a, b];
    setResults(sides.map((i) => practiceFight(s, monsterId, i < 0 ? null : i)).filter((x): x is PracticeResult => !!x));
  };
  const pick = (value: number, set: (n: number) => void, label: string) => (
    <SteadySelect aria-label={label} value={String(value)} onChange={(e) => { set(Number(e.target.value)); setResults(null); }}>
      <option value="-1">As you are</option>
      {sets.map((x) => (
        <option key={x.i} value={String(x.i)}>
          {x.name}
        </option>
      ))}
    </SteadySelect>
  );
  return (
    <div className="col stack-2 practice">
      <strong className="text-sm">Practise against {MONSTERS[monsterId].name}</strong>
      <span className="faint text-xs">The same fight on a copy of you, with the same luck for both ways to fight. Nothing is spent, gained or changed.</span>
      {/* The Foundations audit, 8 Dec 2026: practice is kept apart from what the season counts. */}
      {practiceSeasonNote(!!s.legacy.seasonal) && <span className="faint text-xs">{practiceSeasonNote(!!s.legacy.seasonal)}</span>}
      <div className="row wrap">
        {pick(a, setA, 'First way to fight')}
        <span className="faint text-sm">against</span>
        {pick(b, setB, 'Second way to fight')}
        <button className="small primary" onClick={run}>
          Practise
        </button>
      </div>
      {sets.length === 0 && <span className="faint text-xs">Save a set under Saved sets to try another way of fighting it.</span>}
      {results && (
        <div className="grid practice-results">
          {results.map((p) => (
            <div key={p.label} className="card col" style={{ gap: 3 }}>
              <strong>{p.label}</strong>
              <span className={p.outcome === 'won' ? 'jade text-sm' : p.outcome === 'lost' ? 'warning-text text-sm' : 'text-sm'}>
                {p.outcome === 'won' ? `Won in ${duration(p.seconds)}` : p.outcome === 'lost' ? `Fell after ${duration(p.seconds)}` : `Still standing after ${duration(p.seconds)}`}
              </span>
              <span className="text-xs">
                It had {Math.round(p.foeLeft * 100)}% of its vitality left · you had {Math.round(p.hpLeft * 100)}%
              </span>
              {p.damage.slice(0, 3).map((d) => (
                <span key={d.source} className="faint text-xs">
                  {d.source}: {fmt(d.amount)} ({Math.round((d.amount / Math.max(1, p.total)) * 100)}%)
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AutoHealSettings() {
  const game = useGame();
  const s = game.state;
  const healing = Object.keys(s.bank).filter((id) => ITEMS[id]?.pill?.heal || ITEMS[id]?.food).sort(compareItems);
  return (
    <section className="panel row wrap">
      <strong>Auto-use healing item</strong>
      <SteadySelect aria-label="Healing item to use automatically" value={s.autoHeal.itemId ?? ''} onChange={(e) => game.setAutoHeal(e.target.value || null, s.autoHeal.thresholdPct)}>
        <option value="">None</option>
        {s.autoHeal.itemId && !healing.includes(s.autoHeal.itemId) && (
          <option value={s.autoHeal.itemId}>{itemName(s.autoHeal.itemId)} (0)</option>
        )}
        {healing.map((id) => (
          <option key={id} value={id}>
            {itemName(id)} ({s.bank[id]})
          </option>
        ))}
      </SteadySelect>
      {/* One group, so the number never wraps away from its words on a phone. */}
      <span className="row nowrap" style={{ gap: 6 }}>
        <span className="muted">below</span>
        {/* Typed freely, kept once you leave the box or press Enter (ui/DraftNumber.tsx). */}
        <DraftNumber
          aria-label="Heal below this share of vitality"
          min={5}
          max={95}
          value={s.autoHeal.thresholdPct}
          onCommit={(n) => game.setAutoHeal(s.autoHeal.itemId, n)}
          style={{ width: 70 }}
        />
        <span className="muted">% vitality</span>
      </span>
      {ITEMS[s.autoHeal.itemId ?? '']?.pill?.toxicity ? (
        <span className="faint text-xs" style={{ flexBasis: '100%' }}>
          Each pill adds {ITEMS[s.autoHeal.itemId!].pill!.toxicity} toxicity. Once yours is over its limit, auto-heal holds off until it falls,
          unless you are below {Math.round(AUTO_HEAL_DESPERATE * 100)}% vitality. Food adds none.
        </span>
      ) : null}
    </section>
  );
}


/**
 * The banner that should always have been here.
 *
 * A martial path holding a weapon it cannot use loses its arts entirely and keeps only a third of
 * everything the path grants. That was true and completely unsignposted: the only hint anywhere in
 * the game was a modifier source reading "(wrong weapon)" on a page most players never open.
 */
/**
 * A weapon two realms or more behind yours, said in one line with where to fix it (Kit, 2026-12-06:
 * "I feel like I should have a better weapon by now"): a natal treasure tempered up in the Storage
 * Ring, any other weapon replaced by one of your realm. The Guide's "Getting stronger" says the rest.
 */
function WeaponBehind() {
  const game = useGame();
  const go = useGo();
  const s = game.state;
  const behind = weaponBehind(s);
  if (!behind) return null;
  return (
    <div className="card row wrap text-sm mb-3 combat-weapon" role="status">
      <span>
        Your {itemName(behind.itemId)} {behind.natal ? 'is tempered to' : 'was made for'} {realmTitle(behind.realm)}, and hits like a weapon of that realm.{' '}
        <span className="combat-weapon-how">{behind.natal ? 'Temper your natal treasure to your realm.' : 'A weapon of your realm, forged or bought, hits far harder.'}</span>
      </span>
      <span className="row" style={{ gap: 4 }}>
        <button className="small" onClick={() => go(behind.natal ? 'bank' : 'skill:forging')}>
          {behind.natal ? 'To the Storage Ring' : 'To Forging'}
        </button>
        <button className="small" onClick={() => go('guide:getting-stronger')}>
          How to get stronger
        </button>
      </span>
    </div>
  );
}

export function WeaponWarning({ mismatch }: { mismatch: WeaponMismatch }) {
  return (
    <div className="card weapon-warning" role="status">
      <strong className="warning-text">⚔ Wrong weapon for your path</strong>
      <div className="text-sm">
        You are holding <strong>{mismatch.held}</strong>. {mismatch.pathName} is fought with{' '}
        <strong>{mismatch.wants}</strong>.
      </div>
      <div className="muted text-xs detail-2">
        Until you change weapon, your weapon arts do not fire and the path&rsquo;s bonuses fall to {Math.round(MISMATCH_POTENCY * 100)}% of their
        strength. Your other techniques still work.
      </div>
    </div>
  );
}

/**
 * Every talisman in one place (a player's ask, That Frozen Fire): what each does at your realm, how
 * many you hold, which are on your belt, and the ones working for you right now.
 */
function TalismanTab() {
  const game = useGame();
  const s = game.state;
  const all = ITEM_LIST.filter((i) => i.talisman && !i.baseId);
  // A talisman's grades (Stage 15) are one card: what is held of each, the belt by any of them.
  const grades = (id: string) => ITEM_LIST.filter((i) => (i.id === id || i.baseId === id) && (s.bank[i.id] ?? 0) > 0).sort((a, b) => gradeMult(b.id) - gradeMult(a.id));
  const belt = new Set(s.talismanBelt.filter(Boolean).map((id) => ITEMS[id!]?.baseId ?? id));
  const buffIds = new Map<string, string>();
  for (const t of all) {
    if (t.talisman?.buff) buffIds.set(t.talisman.buff.id, t.id);
    if (t.talisman?.combat?.kind === 'shield') buffIds.set(`talisman:${t.id}`, t.id);
  }
  const active = s.buffs.filter((b) => buffIds.has(b.id));
  const effectLine = (id: string): string => {
    const t = ITEMS[id].talisman!;
    const c = t.combat;
    if (c?.kind === 'attack') return `${Math.round(c.mult * 100)}% of your attack as ${c.damageType} damage, every ${c.cooldownSec}s while on the belt.`;
    if (c?.kind === 'shield') {
      const mods = c.modifiers.map((m) => describeModifier(m.key, Math.round(m.value * statGrowth(m.key, c.realm ?? 0, s.player.realm)))).join(', ');
      return `Below ${c.hpBelowPct}% vitality: ${mods} for ${c.durationSec}s (${c.cooldownSec}s cooldown). Grows with your realm.`;
    }
    if (c?.kind === 'escape') return 'Saves you from a blow that would kill you, and carries you out of the fight.';
    if (t.buff) return `${t.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')} for ${duration(t.buff.durationSec)}. Used from here or the ring.`;
    return '';
  };
  return (
    <div className="col stack-3">
      <section className="panel col" style={{ gap: 4 }}>
        <strong>Working for you now</strong>
        {active.length === 0 ? (
          <span className="faint text-sm">No talisman is active.</span>
        ) : (
          active.map((b) => (
            <span key={b.id} className="text-sm">
              {ITEMS[buffIds.get(b.id)!].icon} {b.name} <span className="faint">· {duration(b.remainingSec)} left</span>
            </span>
          ))
        )}
      </section>
      <div className="grid">
        {all.map((t) => {
          const kinds = grades(t.id);
          const held = kinds.reduce((n, i) => n + (s.bank[i.id] ?? 0), 0);
          return (
            <div key={t.id} className="card col" style={{ gap: 4 }}>
              <span>
                {t.icon} <strong>{t.name}</strong>
                {belt.has(t.id) && <span className="muted text-xs"> · on your belt</span>}
              </span>
              <span className="muted text-sm">{effectLine(t.id)}</span>
              <span className={held > 0 ? 'text-xs' : 'faint text-xs'}>
                {held > 0
                  ? kinds.length > 1 || kinds[0]?.baseId
                    ? `${fmt(held, 0)} held: ${kinds.map((i) => `${fmt(s.bank[i.id], 0)} ${gradeNameOf(i.id)}`).join(', ')}`
                    : `${fmt(held, 0)} held`
                  : 'None held. Made with Talisman Crafting.'}
              </span>
              {t.talisman?.buff && held > 0 && (
                <button className="small" onClick={() => game.usePill(kinds[0].id)}>
                  Use {kinds[0].baseId ? `${an(gradeNameOf(kinds[0].id))} one` : 'one'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The Dao Domain in a fight: open, with its time left, or gathering (systems/domain.ts). */
function DomainTag() {
  const game = useGame();
  const d = domainFor(game.state);
  if (!d) return null;
  const { open, ready } = domainState(game.state);
  return open > 0 ? (
    <span className="tag" title={`${d.name}: you stronger, the foe ${d.suppressPct}% weaker and ${d.shredPct}% easier to wound.`}>
      ☯️ {d.name} · {Math.ceil(open)}s
    </span>
  ) : (
    <span className="tag faint" title={`${d.name} gathers again in ${Math.ceil(ready)}s.`}>
      ☯️ Domain gathering · {Math.ceil(ready)}s
    </span>
  );
}

/** The Supreme Inheritance Art held, in a fight. */
function SupremeTag() {
  const game = useGame();
  const b = beltedSupreme(game.state);
  if (!b) return null;
  const form = game.state.buffs.find((x) => x.id === 'supremeDharma');
  return (
    <span className="tag" title={b.def.text}>
      ✴️ {b.def.name.split(':')[0]} · {stageName(b.stage)}
      {form ? ` · form ${Math.ceil(form.remainingSec)}s` : ''}
    </span>
  );
}

/**
 * What you know of a kind of beast (data/beastLore.ts), the way a gatherer knows their herbs: the
 * more of them you bring down, the more of their guard and evasion you see through.
 */
function LoreLine({ monsterId }: { monsterId: string }) {
  const game = useGame();
  const lore = beastLore(game.state, monsterId);
  if (!lore.tier && lore.kills === 0) return <span className="faint text-xs detail-2">Beast lore: none yet. Slay ten to start wearing down its guard and evasion.</span>;
  return (
    <span className="text-xs">
      <span className="muted">Beast lore: {lore.tier ? lore.tier.name : 'a few seen'}</span>
      {lore.tier && <span className="faint"> · its guard −{lore.tier.guardPct}%, evasion −{lore.tier.evasionPct}%</span>}
      {lore.next && (
        <span className="faint detail-2">
          {' '}
          · {fmt(lore.kills, 0)} of {fmt(lore.next.kills, 0)} to {lore.next.name}
        </span>
      )}
    </span>
  );
}

/** The arts on your belt whose element overcomes this foe's, and those its element overcomes. */
/**
 * Your strikes and its, element against element, in numbers. A plain strike carries your manual's
 * element; an art carries its own when it has one, otherwise the manual's (the rule in combat.ts,
 * roll). Its blows meet your manual's element the same way.
 */
function MatchupLine({ mine, foe, damageType }: { mine: BaseElement | null; foe: CombatElement | null; damageType: string }) {
  if (!mine && !foe) return null;
  const out = elementMultiplier(mine, foe);
  const inn = elementMultiplier(foe, mine);
  const word = (x: number) => (x > 1 ? 'overcomes' : x < 1 ? 'feeds' : 'even');
  const name = (e: CombatElement | null) => (e ? e[0].toUpperCase() + e.slice(1) : 'none');
  // An even matchup both ways says nothing a Simple card needs; one that tips either way always shows.
  return (
    <div className={`text-xs${out === 1 && inn === 1 ? ' detail-2' : ''}`}>
      <span className={out > 1 ? 'jade' : out < 1 ? 'warning-text' : 'muted'}>
        Your strikes ({name(mine)}): ×{out.toFixed(2)} ({word(out)})
      </span>
      <span className="faint"> · </span>
      <span className={inn > 1 ? 'warning-text' : inn < 1 ? 'jade' : 'muted'}>
        its {damageType} blows ({name(foe)}) on you: ×{inn.toFixed(2)}
      </span>
    </div>
  );
}

function ElementEdge({ foe, loadout }: { foe: CombatElement; loadout: (string | null)[] }) {
  const arts = loadout.map((id) => (id ? TECHNIQUES[id] : null)).filter((t): t is NonNullable<typeof t> => !!t?.element);
  const strong = arts.filter((t) => elementMultiplier(t.element!, foe) > 1);
  const weak = arts.filter((t) => elementMultiplier(t.element!, foe) < 1);
  if (!strong.length && !weak.length) return null;
  const names = (list: typeof arts) => list.map((t) => t.name).join(', ');
  return (
    <div className="text-xs detail-2">
      {strong.length > 0 && <span className="jade">{names(strong)} overcomes it (+{Math.round((elementMultiplier(strong[0].element!, foe) - 1) * 100)}%). </span>}
      {weak.length > 0 && <span className="warning-text">{names(weak)} {weak.length === 1 ? 'feeds' : 'feed'} it (−{Math.round((1 - elementMultiplier(weak[0].element!, foe)) * 100)}%).</span>}
    </div>
  );
}

/**
 * What karma and death come to against this foe, for what you carry (stage 65): each belted art of a
 * nature, judged in full, and each lit ring, whose share lands as its nature only where that bites and
 * as ordinary damage where it does not. The fight's own numbers (combat.ts, natureReadout). Nothing for
 * anyone who carries neither.
 */
function NatureEdge({ m, natures }: { m: MonsterDef; natures: BlowNature[] }) {
  const game = useGame();
  if (!natures.length) return null;
  const lines = natureReadout(game, m);
  if (!lines.length) return null;
  const tone = (x: number) => (x > 1 ? 'jade' : x < 1 ? 'warning-text' : 'muted');
  const RING = { karmic: 'Ring of Merit', death: 'Sin Ring' } as const;
  return (
    <div className="text-xs detail-2">
      {lines.map((l, i) => (
        <span key={`${l.from}${l.nature}${l.name ?? ''}`} title={NATURES[l.nature].line}>
          {i > 0 && <span className="faint"> · </span>}
          {l.from === 'art' ? (
            <span className={tone(l.mult)}>
              {NATURES[l.nature].icon} {NATURES[l.nature].name} art ×{l.mult.toFixed(2)}
              <span className="faint"> ({l.name})</span>
            </span>
          ) : l.mult > 1 ? (
            <span className="jade">
              {NATURES[l.nature].icon} Your {RING[l.nature]}: {Math.round(l.share! * 100)}% of each blow as {NATURES[l.nature].name.toLowerCase()} ×{l.mult.toFixed(2)}, blows ×
              {l.factor!.toFixed(2)}
            </span>
          ) : (
            <span className="muted">
              {NATURES[l.nature].icon} Your {RING[l.nature]} uses ordinary damage here
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

/** The natures you carry: a lit ring of karma's, and your belted arts'. */
function carriedNatures(s: GameState): BlowNature[] {
  const out = new Set<BlowNature>();
  if (turnsLit(s, 'merit') > 0) out.add('karmic');
  if (turnsLit(s, 'sin') > 0) out.add('death');
  for (const id of s.player.loadout) {
    const n = id ? TECHNIQUES[id]?.nature : undefined;
    if (n) out.add(n);
  }
  return [...out];
}

/** How many runs a dungeon is entered for: keep going while you can pay, or a set number. */
const RUN_CHOICES = [0, 1, 2, 3, 5, 10, 25] as const;

/**
 * A dungeon's buttons (roadmap stage 40, Haru: "an option to stop the dungeon when the boss is dead
 * or to select how many dungeon runs you want"): enter for a number of runs, finish the run under way
 * and stop, leave and keep your place, or take a kept place up again.
 */
function DungeonControls({ dungeonId, running }: { dungeonId: string; running: boolean }) {
  const game = useGame();
  const s = game.state;
  const d = DUNGEON_BY_ID[dungeonId];
  const [runs, setRuns] = useState<number>(0);
  const [queued, setQueued] = useState<string | null>(null);
  // Stops besides the count (roadmap stage 52): a drop held, or the healing down to a reserve.
  const [untilItem, setUntilItem] = useState('');
  const [untilQty, setUntilQty] = useState(10);
  const [keepHeal, setKeepHeal] = useState(0);
  const paused = s.dungeonRecords[dungeonId]?.paused;
  const action = s.action?.type === 'dungeon' ? s.action : null;
  if (running && action) {
    const left = action.runs;
    return (
      <div className="col" style={{ gap: 4 }}>
        <span className="faint text-xs">
          Floor {action.index + 1} of {d.monsters.length}
          {left === undefined ? ' · runs again while you can pay' : left === 0 ? ' · stops when this run ends' : ` · ${left} more ${left === 1 ? 'run' : 'runs'} after this`}
          {action.until ? ` · or once you hold ${action.until.qty.toLocaleString()} ${ITEMS[action.until.itemId]?.name ?? ''}` : ''}
          {action.keepHeal !== undefined ? ` · or at your last ${action.keepHeal.toLocaleString()} healing` : ''}
        </span>
        <div className="row wrap" style={{ gap: 6 }}>
          {left !== 0 && (
            <button className="small" onClick={() => game.stopAfterThisRun()}>
              Stop after this run
            </button>
          )}
          <button className="small danger" onClick={() => game.stopAction()}>
            Leave, keep my place
          </button>
        </div>
      </div>
    );
  }
  if (paused) {
    const blocked = resumeBlocker(s, dungeonId);
    return (
      <div className="col" style={{ gap: 4 }}>
        <span className="text-xs">
          Your place is kept at floor {paused.index + 1} of {d.monsters.length}, with {fmt(paused.hp)} vitality. Going back finishes this run; its entry is paid.
        </span>
        <div className="row wrap" style={{ gap: 6 }}>
          <button className="primary" disabled={!!blocked} title={blocked ?? undefined} onClick={() => game.resumeDungeon(dungeonId)}>
            Go back in at floor {paused.index + 1}
          </button>
          <ConfirmButton className="small" question={`Let go of the run in ${theName(d.name)}? Its entry is not given back.`} confirm="Let it go" onConfirm={() => game.forgetDungeonRun(dungeonId)}>
            Let it go
          </ConfirmButton>
        </div>
      </div>
    );
  }
  return (
    <div className="row wrap" style={{ gap: 6, alignItems: 'center' }}>
      <select aria-label={`How many runs of ${theName(d.name)}`} value={runs} onChange={(e) => setRuns(Number(e.target.value))}>
        {RUN_CHOICES.map((n) => (
          <option key={n} value={n}>
            {n === 0 ? 'Keep going' : `${n} ${n === 1 ? 'run' : 'runs'}`}
          </option>
        ))}
      </select>
      <button
        className="primary"
        style={{ flex: 1 }}
        disabled={s.spiritStones < d.entryStones}
        onClick={() =>
          game.startDungeon(dungeonId, runs || undefined, {
            ...(untilItem ? { until: { itemId: untilItem, qty: untilQty } } : {}),
            ...(keepHeal > 0 ? { keepHeal } : {}),
          })
        }
      >
        Enter dungeon
      </button>
      <button
        className="small"
        disabled={runs === 0 || queueRoom(s) <= 0}
        title={runs === 0 ? 'Choose a number of runs to queue them' : queueRoom(s) <= 0 ? 'The queue is full' : `Add ${runs} ${runs === 1 ? 'run' : 'runs'} to the queue, after what is already in it`}
        onClick={() =>
          setQueued(
            game.queueDungeon(dungeonId, runs, {
              ...(untilItem ? { until: { itemId: untilItem, qty: untilQty } } : {}),
              ...(keepHeal > 0 ? { keepHeal } : {}),
            })
              ? `Queued ${runs} ${runs === 1 ? 'run' : 'runs'}.`
              : 'That did not fit in the queue.',
          )
        }
      >
        Queue
      </button>
      <span role="status" className="faint text-xs">{queued}</span>
      <ChaosButton dungeonId={dungeonId} runs={runs} />
      {/* minWidth: the drop list's longest name held the fold wider than its card, over the next one. */}
      <details className="text-sm" style={{ flexBasis: '100%', minWidth: 0 }}>
        <summary className="muted">Stop early when…</summary>
        <div className="col stack-1" style={{ marginTop: 4 }}>
          <label className="row wrap" style={{ gap: 4 }}>
            <span className="muted">I hold</span>
            <DraftNumber min={1} live aria-label="How many of the drop to hold" value={untilQty} disabled={!untilItem} onCommit={setUntilQty} style={{ width: '5em' }} />
            <select aria-label="Drop to stop at" style={{ maxWidth: '100%' }} value={untilItem} onChange={(e) => setUntilItem(e.target.value)}>
              <option value="">(no drop)</option>
              {[...new Set([...d.chest.loot.map((l) => l.itemId), ...(MONSTERS[d.monsters[d.monsters.length - 1]]?.loot ?? []).map((l) => l.itemId)])].map((id) => (
                <option key={id} value={id}>
                  {ITEMS[id]?.name ?? id}
                  {ITEMS[id]?.teaches && alreadyKnows(s, id) ? ' ✓ learned' : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="row wrap" style={{ gap: 4 }}>
            <span className="muted">my healing is down to</span>
            <DraftNumber min={0} live aria-label="Stop at this many healing items" value={keepHeal} onCommit={setKeepHeal} style={{ width: '5em' }} />
            <span className="faint text-xs">{s.autoHeal.itemId ? ITEMS[s.autoHeal.itemId]?.name : 'no healing item chosen'} (0: never)</span>
          </label>
          <span className="faint text-xs">Checked as each run ends. A defeat always ends the runs.</span>
        </div>
      </details>
    </div>
  );
}

/**
 * What the path's arts spend (roadmap stage 41, data/ammo.ts): the bow's quiver, the puppeteer's
 * spare parts. How many, which is spent next and what it adds; its arts wait when it runs out.
 */
/** The painter's creatures off the page (roadmap stage 41), and how long before each one's ink runs. */
function Canvas() {
  const painted = useGame().state.combat?.painted ?? [];
  return (
    <span className="text-xs faint">
      {painted.length
        ? `Off the page: ${painted.map((p) => `${p.icon} ${p.name} ${Math.ceil(p.sec)}s`).join(' · ')}`
        : 'Nothing off the page yet: each art paints something that fights beside you.'}
    </span>
  );
}

/** The calligrapher's words on the foe (roadmap stage 41), and how long each has left. */
function Page() {
  const words = useGame().state.combat?.effects.words ?? [];
  return (
    <span className="text-xs faint">
      {words.length
        ? `Written on it: ${words.map((w) => `${w.char} ${w.meaning} ${Math.ceil(w.sec)}s`).join(' · ')}. Each wears at it; a great art reads them all out.`
        : 'Nothing written on it yet: each art writes a word; the great arts read them out.'}
    </span>
  );
}

/**
 * The supply the equipped path spends and where it is made, beside the path (the Foundations audit,
 * 8 Dec 2026). Only for a path that spends one: a sword never sees it.
 */
function PathSupply() {
  const s = useGame().state;
  const path = s.player.activePath;
  const def = AMMO[path];
  if (!def) return null;
  const held = ammoHeld(s, path);
  const next = bestAmmo(s, path);
  return (
    <div className={`text-sm mb-3 ${held === 0 ? 'warning-text' : 'muted'}`}>
      {def.icon} {PATHS[path].name} spends {def.many} on its arts: {held === 0 ? 'none left' : `${fmtInt(held)} held${next ? `, ${next.name} next` : ''}`}. Made at{' '}
      {def.skillName}.
    </div>
  );
}

/**
 * What a hunt draws on and why the last one stopped (the Foundations audit, 8 Dec 2026): the
 * healing it eats and what it keeps back, the path's ammunition, and the chronicle's line for the stop.
 */
function HuntSupplies() {
  const s = useGame().state;
  const heal = s.autoHeal.itemId;
  const heals = heal ? (s.bank[heal] ?? 0) : 0;
  const stop = s.combat ? null : lastHuntStop(s.log);
  return (
    <div className="col text-sm mb-3" style={{ gap: 2 }}>
      <span className={!heal || heals === 0 ? 'warning-text' : 'muted'}>
        {heal
          ? `Healing in a fight: ${itemName(heal)}, ${fmtInt(heals)} held, eaten below ${s.autoHeal.thresholdPct}% vitality.`
          : 'No healing item set for fights. Choose one under Preparation.'}
      </span>
      {stop && <span className="faint">Last stop: {stop.text.replace(/^Queue: /, '')}</span>}
    </div>
  );
}

function Quiver() {
  const s = useGame().state;
  const path = s.player.activePath;
  const def = AMMO[path];
  if (!def) return null;
  const held = ammoHeld(s, path);
  const next = bestAmmo(s, path);
  const bonus = next ? Math.round((ammoMight(next.realm, s.player.realm) - 1) * 100) : 0;
  return (
    <span className={`text-xs ${held === 0 ? 'warning-text' : 'faint'}`}>
      {def.icon}{' '}
      {held === 0
        ? `No ${def.many} left: the path's arts wait. Make them at ${def.skillName}.`
        : `${fmtInt(held)} ${held === 1 ? def.one : def.many} · next ${next!.name}${bonus > 0 ? `, +${bonus}% to an art` : ''}`}
    </span>
  );
}

/** Who fights beside you, by name (roadmap stage 56): beasts, puppets and the rest, each striking as you watch. */
function BesideYou({ attack, blows }: { attack: number; blows: ShownBlow[] }) {
  const s = useGame().state;
  const allies = combatAllies(s, attack).filter((a) => a.name);
  if (!allies.length) return null;
  // Each one drawn in a frame of its own beside you, lifting as it strikes (roadmap stage 56). The
  // frame holds its emblem until its portrait is painted.
  const striking = new Set(blows.flatMap((b) => (b.kind === 'strike' && b.by === 'ally' && b.who ? [b.who] : [])));
  return (
    <div className="beside-you" aria-label="Beside you">
      <span className="text-xs muted">Beside you</span>
      <ul className="ally-row">
        {allies.map((a, i) => (
          <li key={`${a.name}-${i}`} className={`ally-figure${striking.has(`${a.icon} ${a.name}`) ? ' striking' : ''}`}>
            <span className="ally-frame" aria-hidden="true">
              {a.icon}
            </span>
            <span className="text-xs">{a.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * A scroll whose art or manual you already know, marked in a drop list (Chaim, 2026-11-28: telling at a
 * glance whether a boss's manuals were all had). In words, never colour alone.
 */
function LearnedMark({ itemId }: { itemId: string }) {
  const s = useGame().state;
  if (!ITEMS[itemId]?.teaches || !alreadyKnows(s, itemId)) return null;
  return <span className="jade"> ✓ learned</span>;
}

/** Under the resource bar, once it is full: what the next damaging art's surge does (roadmap stage 61). */
function SurgeLine() {
  const s = useGame().state;
  const c = s.combat;
  const path = PATHS[s.player.activePath];
  const surge = surgeOf(path.id);
  if (!c || !surge || resourceValue(s) < path.resourceMax) return null;
  const wait = c.cooldowns.surge ?? 0;
  return <span className="text-xs jade">{wait > 0 ? `Full. It surges again in ${Math.ceil(wait)}s.` : `Full: the next damaging art surges, ${surge.line}.`}</span>;
}

/**
 * Holding back (roadmap stage 61, Release 2): a switch beside the queue, for foes below your realm.
 * Said in full beside it, since it changes every lesser fight.
 */
function HoldBackSwitch() {
  const game = useGame();
  const on = !!game.state.holdBack;
  return (
    <label className="row text-sm" style={{ gap: 6 }} title="Your blows land for less on foes below your realm: a longer, closer fight, for twice the insight and rare drops twice as often. Spirit stones stay the same.">
      <input type="checkbox" checked={on} onChange={(e) => game.setHoldBack(e.target.checked)} />
      <span className="muted">Hold back against lesser foes</span>
    </label>
  );
}

/** What waits before this fight (roadmap stage 61, Release 2): a greater realm's pressure, a danger sensed, holding back. */
function BeforeTheFight({ monsterId }: { monsterId: string }) {
  const s = useGame().state;
  const m = MONSTERS[monsterId];
  const press = pressureSec(s, m);
  const danger = dangerous(m);
  const sensed = danger && sensesDanger(s, m);
  const held = !!s.holdBack && m.realm < s.player.realm;
  const learner = learns(m);
  const memory = remembered(s, m);
  const shield = s.talismanBelt.find((id) => !!id && ITEMS[id]?.talisman?.combat?.kind === 'shield' && itemCount(s, id) > 0);
  if (!press && !danger && !held && !learner) return null;
  return (
    <div className="col text-xs">
      {press > 0 && <span className="danger-text">Its realm presses on you: your strikes and arts come slower for {press} s as the fight begins. A steadier Dao Heart shortens it.</span>}
      {sensed && (
        <span className="jade">
          Your Sense will feel it coming: its first blow waits {SENSE_DANGER_HOLD_SEC} s{shield ? `, and your ${ITEMS[shield].name} goes up` : '. A shield talisman on your belt would go up too'}.
        </span>
      )}
      {danger && !sensed && <span className="muted">A dangerous foe. Your Spiritual Sense is too low to feel its first blow coming.</span>}
      {held && <span className="muted">🤲 Held back: your blows land for less, for twice the insight and rare drops twice as often.</span>}
      {memory && <span className="warning-text">🧠 It remembers your {TECHNIQUES[memory].name} from your last life: it opens ready for it.</span>}
      {learner && !memory && <span className="muted">It learns: cast the same art at it too often and it guards against it.</span>}
    </div>
  );
}

/**
 * A dungeon's chaos version (roadmap stage 61, Release 3): after ten clears, every foe with a habit and
 * less healing between floors, for a chaos cache. Before then, how many clears are left.
 */
function ChaosButton({ dungeonId, runs }: { dungeonId: string; runs: number }) {
  const game = useGame();
  const s = game.state;
  const d = DUNGEON_BY_ID[dungeonId];
  if (!d || d.key) return null;
  const rec = s.dungeonRecords[dungeonId];
  const clears = rec?.clears ?? 0;
  const prize = chaosPrize(d);
  if (!chaosOpen(s, dungeonId)) {
    return <span className="faint text-xs" style={{ flexBasis: '100%' }}>🌀 Its chaos opens after {CHAOS_AFTER} clears ({clears} so far).</span>;
  }
  return (
    <div className="col" style={{ flexBasis: '100%', gap: 4 }}>
      <button disabled={s.spiritStones < d.entryStones} onClick={() => game.startDungeon(dungeonId, runs || undefined, { chaos: true })}>
        🌀 Enter its chaos{rec?.chaosClears ? ` (${rec.chaosClears} cleared)` : ''}
      </button>
      <span className="faint text-xs">
        Every foe has a habit, and vitality returns at {Math.round(CHAOS_HEAL_SHARE * 100)}% between floors. Its cache: half again the chest's spirit stones, and {Math.round(CHAOS_RARE_CHANCE * 100)}% at {prize ? (ITEMS[prize.itemId]?.name ?? prize.itemId) : 'its rarest drop'}.
      </span>
    </div>
  );
}
