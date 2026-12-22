import { SAMSARA_LEVEL, SIX_PATH_PER_TURN } from '../data/sixPaths';
import { Fragment, type ReactNode } from 'react';
import { DAO_UNITY } from '../data/daoUnity';
import { ThreeCountersExample } from '../ui/FoundationsDaoCounters'; // the Foundations audit, 8 Dec 2026
import { DEED_WORTH, NAME_RANKS } from '../data/lifeMarks';
import { ART_REMEMBERED, LINES_PER_LIFE } from '../data/lifeEchoes';
import { REGARDS } from '../data/recognition';
import { HIDDEN_PLACES } from '../data/hiddenPlaces';
import { LOST_RECIPES, VAULTS } from '../data/roads';
import { LORD_GIFT_PIECES, LORD_WORD_DAYS, WORD_BOND_LEVEL, WORD_CLOSENESS } from '../engine/systems/lordNod';
import { LOWER_REALMS_OPEN, SCRIPTURE_EVERY } from '../engine/systems/lowerRealms';
import { LOWER_REALMS_TOTAL } from '../data/lowerRealms';
import { CLAN_LINE_MAX } from '../engine/systems/clan';
import { ABILITY_LEVEL, ABILITY_SLOT_REALMS, DAO_ABILITIES } from '../data/daoAbilities';
import { DAO_AUTO_MAX_LEVEL, DAO_BARRIER_LEVELS, UNIQUE_DAOS } from '../data/daos';
import { REFINE_INJURY_CULTIVATION_PCT } from '../data/dantianRefining';
import { PERIL_FAIL_SHARE, PERIL_HOURS, PERIL_REWARD_MULT, RANK_TRIAL_SHARE } from '../engine/systems/sect';
import { BLOOD_RESTRAINT, FURY, FURY_SEC, MEND_SEC, PEARL_MEASURES, PEARLS_MAX, RING_TURNS } from '../data/karmaRings';
import { LEAVE_SECT_KARMA, UPPER_ENTRANCE_RANK, UPPER_SECTS } from '../data/sects';
import { PEDLAR_SHARE } from '../engine/systems/settlement';
import { DOMAIN_COOLDOWN_SEC } from '../engine/systems/domain';
import { PROMOTE_LOYALTY } from '../engine/systems/lineage';
import { NEWCOMER_DAYS } from '../engine/systems/ownSect';
import { PROJECT_WORK_PCT } from '../engine/systems/universe';
import { MAX_ALLIES, WINS_FOR_PEACE } from '../data/diplomacy';
import { GRUDGE_MAX, GRUDGE_STEP, SURGE_DAYS } from '../data/rivals';
import { SENSE_WORKER_MARKS } from '../data/puppets';
import { CURSE_CHANCE_PER_MONTH, CURSE_CORES, CURSE_HUNT, CURSE_REALM, CURSES } from '../data/curses';
import { PAST_99_ITEMS } from '../data/pastNinetyNine';
import { GEAR_SETS_MAX, GOALS_MAX } from '../engine/systems/presets';
import { ABODE_LOCATIONS, MAX_EXPANSIONS, ROOMS } from '../data/abode';
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENTS } from '../data/achievements';
import { REGIONS, TECHNIQUE_SLOTS } from '../data/combat';
import { ASSAULT_DIVERT, PACES } from '../data/cycles';
import { DAILY_TASK_COUNT } from '../data/daily';
import { ALL_DAO_ORDER, DAO_CATEGORIES, DAO_LEVEL_NAMES, DAOS, daosIn, GREAT_DAO_REALM, masteryBonusPct, MAX_DAO_LEVEL, ownDaoRequirement, unityInPlaceOfOwn, type DaoId } from '../data/daos';
import { DUNGEONS } from '../data/dungeons';
import { GU_LIST } from '../data/gu';
import { PERKS, TREE_BRANCHES } from '../data/legacy';
import { MAX_DISCIPLES, TAKE_DISCIPLE_REALM } from '../data/lineage';
import { REGION_MAP } from '../data/map';
import { UPPER_MAP, UPPER_OPENS } from '../data/upperMap';
import { BREAKTHROUGH_INJURY_SEC, BREAKTHROUGH_PER_TRY, BREAKTHROUGH_TRY_CAP } from '../engine/systems/cultivation';
import { FALLEN_H, INVASION_LASTS_H, INVASION_WAVES } from '../data/invasions';
import { MERCHANT_STAY_DAYS, MERCHANTS } from '../data/merchants';
import { OPPORTUNITY_EXPIRE_MS, OPPORTUNITY_INBOX_MAX } from '../data/opportunities';
import { UPPER_CHALLENGES_PER_DAY, UPPER_DEFEND_DAYS, UPPER_NAMES, UPPER_REACH, UPPER_TIERS } from '../data/upperSlab';
import { OUTING_DAYS } from '../data/companionAsks';
import { DAO_QUEUE_MAX } from '../data/daos';
import { QUEUE_MAX } from '../engine/systems/activityQueue';
import { CRAFT_GRADES, EQUIP_GRADES, LEVEL_QUALITY, LEVEL_SPEED_PCT, LEVEL_YIELD_PCT, MASTERED_COMPREHENSION, PILL_GRADES, QUALITY_THRESHOLDS } from '../data/crafting';
import { GUIDANCE_INTERVAL_DAYS, MASTER_ACK_FOR_TRIAL, MASTER_FAVOUR_FOR_TRIAL } from '../data/lineage';
import { BANQUET_EVERY_DAYS, BANQUET_LOYALTY, DISBAND_WAIT_DAYS, discipleCap, DISCIPLE_LAG, DISCIPLE_MAX_REALM, DISCIPLES_PER_GROUND, DUTIES, HALLS, hallCap, MAX_GROUNDS, MAX_HALL_LEVEL, REPUTATION_TIERS } from '../data/ownSect';
import { BODY_SLOTS_MAX, FUSE_GRADE, PHYSIQUE_STAGE_NAMES, PHYSIQUE_TOP } from '../data/physiques';
import { PHYSIQUE_RANKS, physiquesOfRank } from '../data/physiqueRanks';
import { CORE_GRADES, DAO_ANCESTOR, FOUNDATION_GRADES, REALMS, realmTitle, SOUL_STRENGTHS } from '../data/realms';
import { EARLY_EXIT_DAO_HEART, EARLY_EXIT_KEEP, HEART_SETTLE_PER_DAY, SECLUSION_TERMS, WALL_KARMA_PER_DAY } from '../data/seclusion';
import { SECRET_REALMS } from '../data/secretRealms';
import { FESTIVALS } from '../data/festivals';
import { RACES } from '../data/races';
import { BOARDS, RANKING_TIERS } from '../data/heavenlyRanking';
import { GIFTS_OPENED_PER_DAY } from '../data/gifts';
import { EXPEDITION_HOURS_MAX, EXPEDITION_HOURS_MIN, RULE_INFO, RULE_WORLDS, SANCTUARY_LEVELS, SANCTUARY_SLOTS, STEP_REALM, STEP_SEC, STEWARD_BASE, STEWARD_MAX, WORLD_KIND_NAMES, WORLD_STAGES } from '../data/worldGrowth';
import { WORLD_LIT_LEVEL } from '../data/worlds';
import { EPOCHS, MYRIAD_BONUS_EVERY, MYRIAD_BONUS_PCT, MYRIAD_DAOS_TOTAL, UNIVERSE_REALM } from '../data/universe';
import { LAW_LEVELS, LECTURE_MIN_LEVEL } from '../engine/systems/immortal';
import { CHAOS_TEMPER_MAX, CONDENSE_SEC, FATE_COST, FORGE_LEVELS, FORGE_PER_LEVEL, THRONE_SEATS, WELL_FILL_SEC } from '../engine/systems/beyond';
import { BELOW_OPENS } from '../data/worldBelow';
import { CHILD_BOND_LEVEL, CHILD_MONTHS, CULTIVATE_AGE, GROWN_AGE, MAX_CHILDREN } from '../data/clan';
import { MISSION_REROLL_COST, MISSION_SLOTS, SECT_INHERITANCE_CONTRIBUTION, SECT_INHERITANCE_RANK, SECT_RANKS, SECTS } from '../data/sects';
import { PROFESSION_PAST_99_REALM, professionCap, SKILL_ORDER, SKILLS } from '../data/skills';
import { CHALLENGE_INTERVAL_DAYS, STAKES, STELE_TIERS } from '../data/stele';
import { TITLES, titleTier } from '../data/titles';
import { GRADE_INFO, GRADE_ORDER, gradeInfo } from '../data/grades';
import { CATALOGUE_MANUALS, catalogueTechniques } from '../data/catalogueArts';
import { SUPREME_ARTS } from '../data/supremeArts';
import { SECT_GEAR_BANDS } from '../data/sectGear';
import { CLARITY_FOR_TRIAL, PERSONAL_CLARITY, SOUL_RANKS, SOUL_REALM, SOUL_STAGES } from '../data/soul';
import { IMMORTAL_REGEN_PCT, PIERCE_BY_REALM, SAINT_TURNS } from '../data/bodyRoad';
import { rankNeeds } from '../engine/systems/soul';
import { DEVOURS_PER_RANK, IMMORTAL_RANKED, LEAD_KILLS, MAX_LEADS, RANKED_TREASURES, treasureSlots } from '../data/treasures';
import { WANTED_PRICE_MULT } from '../engine/systems/treasureLeads';
import { TEMPER_CORES, TEMPER_POINTS } from '../engine/systems/treasures';
import { EQUIP_SETS } from '../data/equipSets';
import { BURN_FLOOR_YEARS, LIFE_BURNS } from '../data/lifespan';
import { UNLOCK_BY_KEY, type PageKey } from '../data/unlocks';
import { WORLD_BOSSES } from '../data/worldBosses';
import { describeModifier, duration, pct } from '../ui/format';
import { Scroll } from './parts';
import { guideAnchor } from './guideIndex';

/**
 * The guide, page by page (Roadmap stage 4): one wiki page for each group of the game's sidebar,
 * and on it a section for each page in the group, in the sidebar's order. Each section opens with
 * what the game itself says of the page (data/unlocks.ts: what it is for, what opens it, what to do
 * first), so those three lines are never out of date; then how it works, and tips. The in-game
 * Guide shows the same pages, and every page of the game has a Guide button that opens its section
 * (`guideAnchor`).
 */

const ALIGNMENT = { righteous: 'Righteous', neutral: 'Neutral', demonic: 'Demonic' } as const;
const SKILL_KIND = { gathering: 'Gathering', artisan: 'Crafting', passive: 'Practice' } as const;

/** One page of the game: its own three lines, then what is written for it. */
function PageSection({ page, title, children }: { page: PageKey; title?: string; children: ReactNode }) {
  const u = UNLOCK_BY_KEY[page];
  return (
    <section aria-labelledby={guideAnchor(page)}>
      <h2 id={guideAnchor(page)}>{title ?? u.name}</h2>
      <dl className="wiki-facts">
        <div>
          <dt>What it is</dt>
          <dd>{u.blurb}</dd>
        </div>
        <div>
          <dt>Opens</dt>
          <dd>{u.requirement || 'From the start.'}</dd>
        </div>
        {u.first && (
          <div>
            <dt>First</dt>
            <dd>{u.first}</dd>
          </div>
        )}
      </dl>
      {children}
    </section>
  );
}

function Toc({ pages }: { pages: { key: string; name: string }[] }) {
  return (
    <nav aria-label="On this page" className="wiki-toc">
      <ul>
        {pages.map((p) => (
          <li key={p.key}>
            <a href={`#${guideAnchor(p.key)}`}>{p.name}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const toc = (keys: PageKey[]) => keys.map((k) => ({ key: k, name: UNLOCK_BY_KEY[k].name }));

// ── Cultivation ─────────────────────────────────────────────────────

export function CultivationGuide() {
  return (
    <>
      <p className="wiki-lede">The daily loop: drawing qi in, opening the body to it, understanding the Dao, and the self that does all of it.</p>
      <Toc pages={toc(['cultivation', 'meridians', 'dao', 'galaxy', 'physique', 'gu', 'seclusion', 'soul', 'character'])} />

      <PageSection page="cultivation">
        <p>
          Meditating circulates qi around a route through your meridians, and every lap adds qi to the level you are on. A
          full level must be stabilised before you move on, and the last level of a realm ends in a breakthrough attempt. The
          pace sets how hard you drive it:
        </p>
        <ul>
          {Object.values(PACES).map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong>: {p.description}
            </li>
          ))}
        </ul>
        <p>
          Your spirit root, your manual and how well they match decide most of your speed. Acupoints, your abode, the hour and
          the season add to it. A realm also sets how long you live; reaching the next one buys more years.
        </p>
        <p>
          <strong>Breakthroughs.</strong> A failed attempt steadies the next at the same threshold: +
          {Math.round(BREAKTHROUGH_PER_TRY * 100)}% a try, up to +{Math.round(BREAKTHROUGH_TRY_CAP * 100)}%, until you pass it.
          {REALMS.filter((r) => r.retry).map((r) => (
            <Fragment key={r.id}>
              {' '}
              Into {r.name} it is +{Math.round(r.retry!.perTry * 100)}% a try, up to +{Math.round(r.retry!.cap * 100)}%.
            </Fragment>
          ))}{' '}
          Failed tries never improve the grade. Each one leaves a Meridian Injury: cultivation halved for {Math.round(BREAKTHROUGH_INJURY_SEC / 60)} minutes.
        </p>
        <p>
          <strong>Foundation and Core.</strong> The grade of Foundation and Golden Core you earn at those breakthroughs can be
          raised afterwards, one step at a time, up to a Heavenly Dao Foundation and a Flawless Core. Each step takes hours of
          refining in place of meditation, then a trial that costs materials and stones. Your qi purity, the flaws in your
          base, your Dao Heart and your luck set its odds. Fail and the materials and the refining are lost, cultivation is{' '}
          {-REFINE_INJURY_CULTIVATION_PCT}% slower for a day, and you cannot refine again until it ends. The grade never drops.
          Higher steps need later realms, take longer and succeed less often.
        </p>
        <Scroll label="The realms">
          <table>
            <caption>The {REALMS.length} realms, in order</caption>
            <thead>
              <tr>
                <th scope="col">Realm</th>
                <th scope="col">Divided into</th>
                <th scope="col">Lifespan</th>
                <th scope="col">What it is</th>
              </tr>
            </thead>
            <tbody>
              {REALMS.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{realmTitle(r.index)}</th>
                  <td>
                    {r.stageNames.length} {r.stageNames[0].startsWith('Level') ? 'levels' : 'stages'}
                  </td>
                  <td>{r.lifespan.toLocaleString('en')} years</td>
                  <td>{r.flavor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <h3>Breakthrough grades</h3>
        <p>
          Three breakthroughs are graded: into {REALMS[2].name}, into {REALMS[3].name} and into {REALMS[4].name}. The grade is
          set the moment you break through, by your qi purity, the flaws in your base, your breakthrough chance and luck. A good
          grade helps the next one. Moving to the next level before your base is stable leaves a flaw.
        </p>
        <Scroll label="Breakthrough grades">
          <table>
            <caption>The three grades, and what each gives for the rest of the life</caption>
            <thead>
              <tr>
                <th scope="col">Breakthrough</th>
                <th scope="col">Grade</th>
                <th scope="col">Gives</th>
              </tr>
            </thead>
            <tbody>
              {FOUNDATION_GRADES.map((g) => (
                <tr key={`f-${g.id}`}>
                  <td>Foundation</td>
                  <th scope="row">{g.name}</th>
                  <td>{g.cultivationPct === 0 ? 'Nothing either way' : describeModifier('cultivationPct', g.cultivationPct)}</td>
                </tr>
              ))}
              {CORE_GRADES.map((g) => (
                <tr key={`c-${g.id}`}>
                  <td>Golden Core</td>
                  <th scope="row">{g.name}</th>
                  <td>{g.modifiers.length ? g.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ') : 'Nothing either way'}</td>
                </tr>
              ))}
              {SOUL_STRENGTHS.map((g) => (
                <tr key={`s-${g.id}`}>
                  <td>Nascent Soul</td>
                  <th scope="row">{g.name}</th>
                  <td>{g.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <h3>Tips</h3>
        <ul>
          <li>A gentle pace and guiding qi into resonance raise purity, which is what the graded breakthroughs read most.</li>
          <li>The heavenly tribulation at the higher breakthroughs can be faced in three ways: out in the world, dodging each bolt; by hand on the Cultivation page, stepping out from under each mark; or sat out, with no dodging.</li>
        </ul>
      </PageSection>

      <PageSection page="meridians">
        <p>
          Every acupoint you open is permanent and adds to how fast and how cleanly qi moves. They get costlier as you go, so
          the first ones are the best value. Later come the eight Heavenly Gates. You assault one with{' '}
          {Math.round(ASSAULT_DIVERT * 100)}% of each lap&rsquo;s qi until you can try to breach it, and each gives a lasting
          bonus. Past them, eight Immortal Gates go on to Dao Ancestor, opened in order.
        </p>
        <p>
          From Spirit Severing an open acupoint can be refined, up to five ranks as later realms open them. Refining takes the
          same share of each lap&rsquo;s qi and never fails. Each rank adds the point&rsquo;s bonus again, and the next rank
          begins by itself as far as your realm allows.
        </p>
        <p>
          Three more routes open at {realmTitle(6)}, {realmTitle(9)} and {realmTitle(13)}, each a little faster, steadier and
          purer than the Macrocosmic Orbit. While meditating, guide qi with the Guide Qi button, with Space or by tapping the
          figure.
        </p>
      </PageSection>

      <PageSection page="dao">
        <p>
          A Dao is a principle of heaven and earth, and you come to understand it slowly. There are {ALL_DAO_ORDER.length}, in{' '}
          {DAO_CATEGORIES.length} kinds. Each has {MAX_DAO_LEVEL} levels, from {DAO_LEVEL_NAMES[1]} to {DAO_LEVEL_NAMES[MAX_DAO_LEVEL]},
          and every level is a permanent bonus. Insight comes from contemplating a Dao, and from doing what it is about: fighting
          with its weapon, plying its craft or meditating where its element lives. The tables below name each Dao&rsquo;s own source.
        </p>
        <p>
          <strong>Bottlenecks.</strong> Every level ends in one, and you break through it with a chance the page shows. A failure
          takes a quarter of your comprehension and leaves Dao Confusion: for ten minutes that Dao can be neither contemplated nor
          tried again. The
          bottlenecks into {DAO_BARRIER_LEVELS.map((l) => DAO_LEVEL_NAMES[l]).join(', ').replace(/, ([^,]*)$/, ' and $1')} are{' '}
          <strong>Dao Barriers</strong>, which need a catalyst: Dao Enlightenment Tea, Ancient Stele Rubbings, a Dao Seed for its
          own Dao, or Dao Fruit, which works on any Dao and comes from secret realms, world bosses&rsquo; shares and auctions. A
          Dao waiting at a bottleneck goes on learning, up to a whole level, and that is paid into the next level when you break
          through.
        </p>
        <p>
          Levels up to {DAO_LEVEL_NAMES[DAO_AUTO_MAX_LEVEL]} can break through by themselves once the chance reaches a mark you
          set; Dao Barriers and later levels wait for you. You can line up {DAO_QUEUE_MAX} Daos to contemplate: when one fills or
          is confused, the next begins, and with none left you go back to meditating.
        </p>
        <p>
          Your Daos are kept from life to life. What you understood wakes as your realm rises, each level one realm later than it could
          first be learned. A Dao still waking takes no insight.
        </p>
        <p>
          <strong>Dao abilities.</strong> At{' '}
          {DAO_LEVEL_NAMES[ABILITY_LEVEL]}, a Dao gives an ability of its own, stronger at {DAO_LEVEL_NAMES[ABILITY_LEVEL + 1]} and{' '}
          {DAO_LEVEL_NAMES[ABILITY_LEVEL + 2]}. It works only in a slot: combat and utility abilities have slots of their own, one of each at first, two at{' '}
          {realmTitle(ABILITY_SLOT_REALMS[1])} and three at {realmTitle(ABILITY_SLOT_REALMS[2])}. Change them outside a fight. The abilities that change a blow&rsquo;s numbers also work when you
          hunt by hand; the ones that happen at a moment in a fight, such as a burn or a first strike, work in the idle fight. At{' '}
          {DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}, each ability gains one new effect of its own.
        </p>
        <Scroll label="Abilities of the Daos">
          <table>
            <caption>Abilities, at {DAO_LEVEL_NAMES[ABILITY_LEVEL]}</caption>
            <thead>
              <tr>
                <th scope="col">Dao</th>
                <th scope="col">Ability</th>
                <th scope="col">Slot</th>
                <th scope="col">What it does</th>
                <th scope="col">At {DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}</th>
              </tr>
            </thead>
            <tbody>
              {DAO_ABILITIES.map((a) => (
                <tr key={a.dao}>
                  <td>{DAOS[a.dao].name}</td>
                  <td>{a.name}</td>
                  <td>{a.slot === 'combat' ? 'Combat' : 'Utility'}</td>
                  <td>{a.says(a.values[0], a.extra?.[0] ?? 0)}</td>
                  <td>
                    {DAO_UNITY[a.dao].name}: {DAO_UNITY[a.dao].says}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        {DAO_CATEGORIES.map((c) => (
          <div key={c.id}>
            <h3>
              {c.name} Daos{c.opensAt > 0 ? `, from ${realmTitle(c.opensAt)}` : ''}
            </h3>
            <p>
              {c.description}
              {c.id === 'conceptual' && ' Slower to comprehend than the Elemental and Specialized: the first level about three hours of contemplation.'}
              {c.id === 'cosmological' && ' The slowest of all: the first level about half a day of contemplation, each after it half as long again.'}
            </p>
            <Scroll label={`${c.name} Daos`}>
              <table>
                <caption>The {c.name} Daos</caption>
                <thead>
                  <tr>
                    <th scope="col">Dao</th>
                    <th scope="col">Each level</th>
                    <th scope="col">Also grows from</th>
                  </tr>
                </thead>
                <tbody>
                  {daosIn(c.id).map((id) => (
                    <tr key={id}>
                      <th scope="row">{DAOS[id].name}</th>
                      <td>{DAOS[id].perLevel.map((m) => describeModifier(m.key, m.value)).join(', ')}</td>
                      <td>{DAOS[id].passiveSource}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroll>
          </div>
        ))}
        <p>
          {UNIQUE_DAOS.length} pairs of Daos can be fused into <strong>your own Dao</strong> once both stand at Unity. The Dao
          page lists the pairs. You make one a life, and it has nine levels of its own. The immortal realms ask for it: breaking
          into {realmTitle(GREAT_DAO_REALM)} needs your own Dao at level {ownDaoRequirement(GREAT_DAO_REALM)}, and each realm after
          it one level more, to level {ownDaoRequirement(REALMS.length - 1)} for {REALMS[REALMS.length - 1].name}. It also holds the abilities of both
          its Daos with no slot of its own, and adds one effect that only it has. Enough Daos at
          Unity can stand in for it instead: {unityInPlaceOfOwn(ownDaoRequirement(GREAT_DAO_REALM))} for the first level, and one more for each level after, to{' '}
          {unityInPlaceOfOwn(ownDaoRequirement(REALMS.length - 1))}, though that way gives you none of your own Dao&rsquo;s bonuses.
        </p>
        <h3>Dao Mastery</h3>
        <p>
          In the immortal realms, every Dao at Unity, your own among them, adds to attack, vitality and cultivation, each a
          little more than the last: {masteryBonusPct(1)}% for the first, {masteryBonusPct(10)}% for ten,{' '}
          {masteryBonusPct(ALL_DAO_ORDER.length + 1)}% for all {ALL_DAO_ORDER.length + 1}. Mastering every Dao of a kind adds its
          own bonus as well:
        </p>
        <ul>
          {DAO_CATEGORIES.map((c) => (
            <li key={c.id}>
              <strong>{c.set.name}</strong> (every {c.name} Dao): {c.set.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')}
            </li>
          ))}
        </ul>
        <p>
          <strong>A lord&rsquo;s acknowledgement.</strong> Every immortal breakthrough asks for a lord of your realm&rsquo;s
          acknowledgement. Beating one in a fight is the quickest way. A gift works too: {LORD_GIFT_PIECES} pieces of crafted work
          from the best recipes you can make, nothing locked or starred. So does a word on your behalf, answered in{' '}
          {LORD_WORD_DAYS} days, from a Dao companion at bond level {WORD_BOND_LEVEL}, a disciple at closeness {WORD_CLOSENESS} or a
          sect you founded. Both wait under the requirement on the Cultivation page.
        </p>
        <p>
          <strong>The immortal realms&rsquo; own things.</strong> From Void Refinement, two Void Rifts open somewhere in the mortal
          world each day: stand in one and step in, once, to fight its void beasts one after another for Void Iron and your
          realm&rsquo;s rare materials. From Body Integration your avatar gathers one profession at half your pace while you do
          anything else. From Great Ascension you can lecture once a day on a Dao at level {LECTURE_MIN_LEVEL} or more, for insight
          into it, donations, and renown for a sect you lead. From Earth Immortal your abode grows into a cave heaven, a level a
          day, each thickening its qi. A Heaven Immortal sees the karmic threads to their rivals, gold and red, and once a day draws
          one tighter or cuts it. A True Immortal fuses two mastered Daos into a Law, which gives
          each Dao&rsquo;s bonus as if {LAW_LEVELS} levels higher. A Golden Immortal&rsquo;s
          body turns one killing blow a day. An Immortal Lord rules a region of the Upper Lands for its tribute, and defends it when
          other immortals come. An Immortal King raises up to three guards, who fight beside them or go on campaign. An Immortal
          Emperor issues an edict a day. And an Immortal Venerate writes an art of their own from three mastered Daos. All of them
          are on the Cultivation page.
        </p>
        <p>
          <strong>Past Dao Ancestor.</strong> The ladder goes on, {REALMS.length - DAO_ANCESTOR - 1} realms more, from Dao Sovereign to
          True Eternity, and each asks for epochs of the universe you forge: one for the first, nine from the Nameless One on. Each
          realm brings a power of its own.
        </p>
        <p>
          A Dao Sovereign seats up to {THRONE_SEATS} mastered Daos on the Dao Throne, and each gives what it gives
          twice; a Dao Emperor&rsquo;s mastered Daos press on every enemy, and their blows land softer; a Dao Supreme takes one
          mastered Dao on past the last level, for Dao Seals, the rare drop of the realms past Dao Ancestor. A Heavenly Transcendent can strike back at the tribulation, which opens harder but weakens with every
          bolt answered; a Fate Severing cultivator can rewrite their race, root or physique once a life, for {FATE_COST} Severed
          Fate Threads; and an Eternal Sovereign stops ageing, and once a day steps outside time to run one part of their life at
          twice the pace for two hours.
        </p>
        <p>
          Around a Primordial Monarch who meditates, primordial qi condenses, a wisp
          every {CONDENSE_SEC / 60} minutes, and what they wear can be tempered in it, {Math.round(FORGE_PER_LEVEL * 100)}% more
          each time, {FORGE_LEVELS} times for each place; a Primordial Emperor shapes a secret realm of their own, from beasts and
          a guardian they have slain, and enters it once a day; and only a Chaos Sovereign can hatch the four beasts of chaos,
          whose eggs come out of the Sea of Chaos. A Chaos Emperor&rsquo;s universe has peoples, whose sects send primordial
          qi, relics or a disciple with a heavenly root once a day; a Chaos Supreme can call down the Chaos Tribulation once a
          day and fight it, and each win tempers them, up to {CHAOS_TEMPER_MAX} times a life; and an Origin Lord&rsquo;s Origin
          Well fills a draw every {WELL_FILL_SEC / 3600} hours, a little of every gathering profession&rsquo;s best work in each.
         </p>
        <p>
          An Origin Sovereign rewrites two of the world&rsquo;s principles for themselves, each a trade, once a day; an
          Origin Emperor makes a second universe beside the first, of six epochs begun with shards of chaos law, on the Universe
          page; and a Genesis Supreme can unmake an epoch already formed, in either universe, and choose its shape again, once a
          day. A Boundless Transcendent can step into a friend&rsquo;s universe once a day and bring back one of its shapes for
          a day (online, with friends from the Fellow Daoists page); echoes of an Eternal Origin&rsquo;s greatest past lives fight beside
          them; and the Nameless One writes their name beside a Dao on the last page, so that it gives more in every life after.
        </p>
        <p>
          <strong>The Path Beyond the Dao.</strong> Past the Nameless One are six more realms. A Void Walker walks out into the gaps between universes once a
          day: each gap is a harder fight and a richer purse. You choose when to go home; lose in a gap and you keep half. An Abyssal Origin swears one pact at a time,
          giving up part of one bonus for more of another, and can break it whenever they like. An Unbound Existence unties one rule: one more technique on the belt, one more treasure attuned,
          or one more companion at their side. Beyond Creation makes a being, once a life, which fights beside them and grows with five parts taken from great beasts. The Unwritten strikes out one
          thing a life: their last failed breakthrough or tribulation, or a curse. At True Eternity your years no longer run out, and an endless ladder opens, with a little more strength on each
          rung and a board of its own on the Heavenly Ranking.
        </p>
      </PageSection>

      <PageSection page="galaxy" title="The Three Thousand">
        <p>
          Every Dao there is, {MYRIAD_DAOS_TOTAL.toLocaleString()} of them, is a world in one galaxy that opens with the Dao page.
          Your own Daos light their worlds at {DAO_LEVEL_NAMES[WORLD_LIT_LEVEL]}, in any life; the small Daos light theirs as they arrive
          in a universe of your own. Turn and zoom the galaxy, fly to a region or a world, or search the list of every Dao.
        </p>
        {/* The Dao page, the Three Thousand and the Universe's count told apart (the Foundations audit, 8 Dec 2026). */}
        <ThreeCountersExample />
        <p>
          <strong>Growing a world.</strong> A lit world opens into a planet of its own, one of {Object.keys(WORLD_KIND_NAMES).length} kinds
          by its Dao&apos;s name and region, and grows in five steps: {WORLD_STAGES.join(', ')}. Each step asks an offering of its
          region&apos;s goods (herbs, ores or wood) and spirit stones, then tending, an activity like contemplation: about{' '}
          {STEP_SEC.map((x) => duration(x)).join(', ')} for the four steps. Habitable needs {realmTitle(STEP_REALM[1])}, Flourishing{' '}
          {realmTitle(STEP_REALM[2])} and Sanctuary {realmTitle(STEP_REALM[3])}. Each step gives insight into the world&apos;s Dao (a small
          world&apos;s goes to its region&apos;s great Dao); from Habitable on a keepsake of better goods, and at Sanctuary a Dao Fruit.
          Grown worlds stay grown in every life.
        </p>
        <p>
          <strong>Sanctuaries, stewards and ships.</strong> A world grown to Sanctuary can be made active: while it is, a great
          Dao&apos;s sanctuary gives that Dao&apos;s bonus as if {SANCTUARY_LEVELS} levels more, and a small world&apos;s a share of its
          region&apos;s great Dao. {SANCTUARY_SLOTS.map((t) => `${t.slots}${t.realm ? ` at ${realmTitle(t.realm)}` : ' at first'}`).join(', ')}{' '}
          can be active at once, changed whenever you like. A disciple of your own can be sent to tend a world as its steward, at{' '}
          {Math.round(STEWARD_BASE * 100)}% of your pace and more the further they have climbed (up to {Math.round(STEWARD_MAX * 100)}%), while you do
          anything else; you still make the offerings. From a world grown to Habitable you can send a ship to any other lit
          world: {EXPEDITION_HOURS_MIN} to {EXPEDITION_HOURS_MAX} hours there and back by real time, for spirit stones, bringing back that
          region&apos;s goods, insight into its Dao and sometimes a rare find. The galaxy shows the ships crossing, and grown worlds
          shine brighter, sanctuaries gold.
        </p>
        <p>
          <strong>Worlds with a rule of their own.</strong>{' '}
          {Object.entries(RULE_WORLDS).map(([dao, rule], i) => (
            <span key={dao}>
              {i > 0 ? ' ' : ''}The world of the {DAOS[dao as DaoId].name}: {RULE_INFO[rule!].name.toLowerCase()}. {RULE_INFO[rule!].says}
            </span>
          ))}
        </p>
      </PageSection>

      <PageSection page="physique">
        <p>
          <strong>Body method.</strong> A body refinement art you have learned can be held as your body method, on any path:
          it gives more as your body climbs its ranks.
        </p>
        <p>
          Your body has a rank of its own, from Mortal to Transcendent. Most are born Mortal, some Tempered, and now and then
          heaven gives a body of the Heaven rank (the Nine Yang Physique and the rest). To rise a rank, choose one of its
          physiques that fits who you are (your root, your path, your Daos, your beasts, the bodies you have been), temper your
          body toward it, and pass a trial that asks for the rank’s realm and spends its materials. One physique of every rank
          is open to anybody. A rank your realm has already passed is quicker: a quarter of the tempering, no materials, and a
          trial that cannot fail.
        </p>
        <p>
          Beside it you carry bodies you forge: element bodies your root knows, and methods found in the world, up to{' '}
          {BODY_SLOTS_MAX} at once, each graded to {PHYSIQUE_STAGE_NAMES[PHYSIQUE_TOP]}. Two element bodies at{' '}
          {PHYSIQUE_STAGE_NAMES[FUSE_GRADE]} or above can be fused, once a life, into one rare body as strong as the lesser of them
          is graded.
        </p>
        <p>
          Tempering costs only time and vitality. Below 30% vitality it pauses until you have recovered, then carries on by
          itself. You can also choose the body to temper next, and it begins when this one is ready for its trial.
        </p>
        <p>
          <strong>The Body Road.</strong> From Qi Refining, a second road beside the qi realms: twelve body realms, Skin
          Tempering to Dao Body, each tied to a qi realm. Each is tempered in three stages. Every session spends materials
          and, from Flesh Tempering on, every stage needs a medicinal bath brewed with alchemy. Each realm&apos;s trial needs one rare
          material, won from the king that holds it, once a life. The trial is a run of blows you guard against by hand or
          leave to an automatic guard; the percentage shown is how often the automatic guard survives. A failure keeps every
          stage and leaves an injury that heals in real time. Sinew Tempering opens the three stances, and Bone Forging adds
          Body Might to your Attack, doubled on the fist path. A new life walks the road again, faster through the realms a
          past life reached.
        </p>
        <p>
          Stances grow with use, and keep their mastery from life to life. Kings sometimes leave inheritances: body arts you
          can take once your body has reached their realm. You keep them in every life and practise one at a time (two from
          Golden Body, three from Saint Body). At Blood Refining you choose a bloodline: its trait is
          yours at once, and awakening it gives the rest. Your children may carry its trait, and a life born into
          your clan carries it from birth.
        </p>
        <p>
          The last five realms each add one thing. Golden Body: your physical blows pierce {Math.round(PIERCE_BY_REALM[8] * 100)}% of an
          enemy&rsquo;s armour, and more with each realm after. Indestructible Body: once a fight, you survive a killing blow.
          Immortal Body: {IMMORTAL_REGEN_PCT}% of your Max vitality returns every minute. Saint Body: qi and soul blows do{' '}
          {Math.round(SAINT_TURNS * 100)}% less. Dao Body: your stance gives half again as much.
        </p>
        <Scroll label="The ranks of the body">
          <table>
            <caption>The ranks of the body</caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Its trial asks</th>
                <th scope="col">Physiques</th>
              </tr>
            </thead>
            <tbody>
              {PHYSIQUE_RANKS.map((r) => (
                <tr key={r.rank}>
                  <th scope="row">
                    {r.rank} · {r.name}
                  </th>
                  <td>{r.rank === 1 ? 'Born' : realmTitle(r.realmReq)}</td>
                  <td>
                    {physiquesOfRank(r.rank)
                      .filter((d) => !d.innateOnly)
                      .map((d) => d.name)
                      .join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="gu">
        <p>
          There are {GU_LIST.length} kinds of Gu to refine, up to the Immortal Gu of ranks 6 to 9 in the immortal realms. Each
          lives inside you and gives what it is for, but it eats from your storage ring once an in-game day (every four real
          minutes). An unfed Gu goes dormant and gives nothing until it is fed; left unfed a whole real day, it dies. The page
          warns you when any Gu has under an hour of food left. A Gu can be refined upward twice, to one and a half times its
          first strength and then to twice it. Certain Gu held together also make a killer move.
        </p>
      </PageSection>

      <PageSection page="seclusion">
        <p>
          Seal the door for a fixed term and meditate, doing nothing else, while the world moves on. Before you seal it, choose
          what the term is for:
        </p>
        <ul>
          <li>
            <strong>Seeking insight</strong>: faster cultivation, and the term’s insight paid into your Dao when it ends.
          </li>
          <li>
            <strong>Cultivating qi</strong>: faster still, but no insight.
          </li>
          <li>
            <strong>Settling the heart</strong>: no faster cultivation and no insight, but each day closes{' '}
            {Math.round(HEART_SETTLE_PER_DAY * 100)}% of the way from your Dao Heart to 100. The term’s card shows where it
            would leave you.
          </li>
          <li>
            <strong>Nurturing the soul</strong>, from {REALMS[4].name} on: your soul is nurtured at the term&rsquo;s pace, while your
            qi circulates at its ordinary rate.
          </li>
        </ul>
        <p>
          Breaking the seal early keeps {Math.round(EARLY_EXIT_KEEP * 100)}% of what you were owed and costs{' '}
          {EARLY_EXIT_DAO_HEART} Dao Heart. You choose which Dao a term&rsquo;s insight goes to, and what it cannot hold spills on
          to your next Dao. Each term shows about how much qi it brings. You can have the same term sealed again as soon as one
          ends. Now and then something happens behind the door (a vision, a whisper, a knock, a tide of qi) and you choose what
          to do; if you are away, the safe choice is made for you.
        </p>
        <p>
          <strong>Facing the Wall</strong> is a term of its own that returns your karma to nothing, whether good or bad: a day
          for every {WALL_KARMA_PER_DAY} karma.
        </p>
        <Scroll label="Seclusion terms">
          <table>
            <caption>The terms</caption>
            <thead>
              <tr>
                <th scope="col">Term</th>
                <th scope="col">Length</th>
                <th scope="col">Seeking insight</th>
                <th scope="col">Cultivating qi</th>
              </tr>
            </thead>
            <tbody>
              {SECLUSION_TERMS.map((t) => (
                <tr key={t.id}>
                  <th scope="row">{t.name}</th>
                  <td>{t.days.toLocaleString('en')} days</td>
                  <td>Cultivation ×{t.cultivationMult}, and insight when it ends</td>
                  <td>Cultivation ×{t.qiMult}, no insight</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="soul">
        <p>
          The third cultivation, beside qi and the body, opens at {realmTitle(SOUL_REALM)}: the Soul Road, {SOUL_RANKS.length}{' '}
          realms of {SOUL_STAGES.length} stages. There are two ways to sit with the soul, each in place of meditation. Still
          Contemplation is free and slower, works offline and restores Clarity, how clear your soul is. Deep Contemplation runs
          at the full pace, spends Soul Essence and lowers Clarity. Set a reserve of essence and it is never spent. Seclusion can
          nurture the soul too.
        </p>
        <p>
          The first three realms share Core Formation and go on by themselves: Spirit Gathering gives everyone Still Pond
          Meditation, and at Sea Opening you place one memory in the Sea of Consciousness. Awakened Soul forms at the Nascent Soul,
          and from there each realm ends in a trial of the self. Its answers ask for Dao Heart, karma or luck, and show their
          chance; one you do not meet cannot be chosen. A failure keeps every stage but spends all your Clarity, and the trial
          waits until it is back to {CLARITY_FOR_TRIAL}. Filling the Eternal Soul&rsquo;s last bar earns Eternal Memory: one
          answer carried into every life after.
        </p>
        <p>
          Each of those trials also asks for a remnant, won once a life from a king. The memory you placed opens a fourth
          answer, which asks for {PERSONAL_CLARITY} Clarity. Incense, brewed with alchemy, lasts one stage: Deep
          Contemplation costs no Clarity and the stage goes a fifth faster.
          Deeper realms need refined essence in place of plain, and later soul dew. Each realm from the Divine Soul gives a
          power of its own, from reading a soul blow before it lands to carrying one art through rebirth. Six realms past the
          Eternal Soul lead to the True Self.
        </p>
        <p>
          In a secret realm the way sometimes forks. The Soul Lamp, a Sight manual, or Sense far beyond the realm&rsquo;s beasts
          shows what lies down a passage.
        </p>
        <p>
          Your Nascent Soul&rsquo;s strength sets the pace and how high it climbs before it must be mended, with soul supplies and
          Soul Nourishing Pills. A Soul Manual turns it to war, craft, sight or the Dao. Each realm from Awakened Soul is carried
          into your next life as Dao Imprints. From Awakened Soul, a failed breakthrough or a lost tribulation also takes 4% less
          of your cultivation for each soul realm, up to 40%.
        </p>
        <p>
          <strong>Spiritual sense</strong> is the soul reaching out, and it lives on this page: what it is made of (your realm,
          your Nascent Soul, each soul stage, and any Sense trained before the Soul Road), and what it buys: extra treasure slots,
          more opportunities, soul defence and the chance to notice an ambush.
        </p>
        <Scroll label="Soul realms">
          <table>
            <caption>The realms of the soul</caption>
            <thead>
              <tr>
                <th scope="col">Realm</th>
                <th scope="col">From</th>
                <th scope="col">What it is like</th>
              </tr>
            </thead>
            <tbody>
              {SOUL_RANKS.map((r) => (
                <tr key={r.rank}>
                  <th scope="row">{r.name}</th>
                  <td>{rankNeeds(r.rank)}</td>
                  <td>{r.trait}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="character">
        <p>
          Your spirit root, physique, luck, Dao Heart, karma and every bonus you carry, each one traceable to where it comes
          from. Your breakthrough grades are here too. You also choose your <strong>title</strong> here: one of the{' '}
          {TITLES.length} titles earned by achievements, worn under your name, in a fight and on the Martial Stage, and some of
          the people you walk past will know you by it. The one you wear gives a small bonus that fits its deed, bigger the
          rarer it is; its colour shows how rare, from plain through jade and violet to gold, which glows.
        </p>
        <p>
          <strong>Your race.</strong> Each life is born as one of {RACES.length}, chosen when it begins:{' '}
          {RACES.map((r) => r.name.toLowerCase()).join(', ')}. The human learns the professions and the Dao fastest; the
          others pay for that with gifts of their own. A demon has a stronger body and blood and cultivates faster at night,
          but faces harder tribulations and starts low in karma. The divine take less from tribulations and blows to the soul but
          have a fragile body and start high in karma. A fox spirit is lucky, hard to hit and easy to like, with less
          vitality. Those four are open from the first life. Each of the others is found by a deed done in any life, and stays
          open to every life after; the Character page&rsquo;s You tab lists the ones you have, with a hint for each of the
          rest.
        </p>
        <p>
          <strong>The Almanac</strong> is a tab of its own: the calendar and what the hour and season do for your manual,
          today&rsquo;s fortune and your luck, and the fortune sticks&rsquo; daily tasks, claimed here.
        </p>
        <p>
          <strong>Lifespan.</strong> You age a year for every real day, and every realm you reach doubles your lifespan: eighty
          years for a mortal, over a thousand at Nascent Soul, ten million for a Dao Ancestor. Old age is a danger of the first
          realms only. Longevity pills, physiques, Gu and treasures add years.
        </p>
        <p>
          <strong>The two rings.</strong> The Golden Ring of Merit grows from every point of karma you gain, the Crimson Ring of
          Sin from every point you lose. Each has {RING_TURNS} turns and is kept in every life. Walk the Righteous road and the
          golden ring gives its bonuses, the Demonic road and the crimson does; a Neutral cultivator has both at half.
        </p>
        <p>
          <strong>Blood Refining</strong> is for those on the Demonic road: what you kill feeds your cultivation, for some karma and
          turbulence. Restrained, it stops at {BLOOD_RESTRAINT} turbulence. Every {PEARL_MEASURES} full measures of blood also set
          into a <strong>Blood Pearl</strong>, up to {PEARLS_MAX}. Swallow one for {FURY.value}% more attack for {FURY_SEC / 60}{' '}
          minutes, or use one to heal an injury {MEND_SEC / 60} minutes sooner.
        </p>
        <p>
          You can also <strong>burn lifespan</strong>: spend years of this life, for good, on a burst of power. Burning again
          refreshes the burst; it does not stack. You can never burn closer than {BURN_FLOOR_YEARS} years to the end. The years
          below are a Qi Refiner&rsquo;s first burn, and a longer life burns more of them. Each burn makes the next one dearer:
          half as much again once a quarter of the life is burned, double at half. A major breakthrough halves the rise.
        </p>
        <Scroll label="Burning lifespan">
          <table>
            <caption>What burning lifespan buys</caption>
            <thead>
              <tr>
                <th scope="col">Burn</th>
                <th scope="col">Years</th>
                <th scope="col">For</th>
              </tr>
            </thead>
            <tbody>
              {LIFE_BURNS.map((b) => (
                <tr key={b.id}>
                  <th scope="row">{b.name}</th>
                  <td>{b.years}</td>
                  <td>
                    {b.buff.modifiers.map((m) => describeModifier(m.key, m.value)).join(', ')} for {Math.round(b.buff.durationSec / 60)} minutes
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>
    </>
  );
}

// ── Your Domain ─────────────────────────────────────────────────────

export function DomainGuide() {
  return (
    <>
      <p className="wiki-lede">What is yours: the mountain you live on, and everything you carry.</p>
      <Toc pages={toc(['abode', 'bank'])} />

      <PageSection page="abode">
        <p>
          Your cave abode stands somewhere, and a better place holds more rooms and denser qi. Each room improves while you are
          elsewhere; the Beast Pen houses your beasts and the Puppet Workshop your puppets, crafting ones among them that work a
          recipe from your storage ring.
        </p>
        <p>
          The workshop holds one worker puppet at level 1, two at level 3 and three at level 5. Fully built, it holds one more at each
          of {SENSE_WORKER_MARKS.join(', ').replace(/, (\d+)$/, ' and $1')} spiritual sense, six in all, and its puppets earn a fifth
          of the XP your own hands would instead of a tenth. The Puppet Dao&rsquo;s ability, A Borrowed Will, adds more. Puppets
          keep working while you are away and in seclusion.
        </p>
        <p>
          You can widen the grounds {MAX_EXPANSIONS} times for spirit stones, each time ten times dearer than the last. Every room can
          then go a level past what the place allows, up to that room&rsquo;s own limit.
        </p>
        <p>
          <strong>Raids.</strong> From Foundation Establishment, once you have left the first hollow, raiders come now and then, seen
          twenty minutes ahead. The Guardian Array and a personal disciple set on guard hold the door. Any who get in stay an hour,
          and you can go home and face their leader once. If they leave unbeaten they take 3% of your spirit stones and a tenth of two
          stacks of materials.
        </p>
        <Scroll label="Abode places">
          <table>
            <caption>Where an abode can stand</caption>
            <thead>
              <tr>
                <th scope="col">Place</th>
                <th scope="col">Opens at</th>
                <th scope="col">Rooms</th>
                <th scope="col">Qi</th>
              </tr>
            </thead>
            <tbody>
              {ABODE_LOCATIONS.map((l) => (
                <tr key={l.id}>
                  <th scope="row">{l.name}</th>
                  <td>{realmTitle(l.realmReq)}</td>
                  <td>{l.roomCap}</td>
                  <td>×{l.qiDensity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <Scroll label="Abode rooms">
          <table>
            <caption>The rooms</caption>
            <thead>
              <tr>
                <th scope="col">Room</th>
                <th scope="col">Levels</th>
                <th scope="col">Each level</th>
              </tr>
            </thead>
            <tbody>
              {ROOMS.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.name}</th>
                  <td>{r.maxLevel}</td>
                  <td>{r.perLevel.length ? r.perLevel.map((m) => describeModifier(m.key, m.value)).join(', ') : r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="bank">
        <p>
          Everything you own, sorted by kind. Sell what you do not need at any town’s market, or consign the best of it at an auction
          house. Mark what you will never use as junk: a market sells it all with one button, and a pedlar takes it from the ring
          anywhere for {Math.round(PEDLAR_SHARE * 100)}% of the price.
        </p>
        <p>
          An item&rsquo;s grades share one slot; choose the grade inside it. A piece of gear shows what wearing it would change
          against what you wear now. Pills that add up (qi, purity, stability, lifespan) can be taken several at once, stopping
          before toxicity goes over your limit, and food can be eaten until you are full. Each combat path remembers the gear
          you last wore on it and puts it back on when you take the path up again.
        </p>
        <p>
          If you play without an account, export your save from Settings now and then.
        </p>
        <p>
          <strong>By effect.</strong> Choose an effect above the ring to see only what gives it.
        </p>
        <p>
          <strong>Finding your way.</strong> A kind of thing new to the ring is marked until you look at it. Select anything to
          see where it comes from and what uses it, each with a way straight there, and track up to {GOALS_MAX} of them as goals
          in the sidebar: so many of an item, and how far you have got. Point at an item&rsquo;s name almost anywhere (a recipe,
          a market shelf) for the same card, and at a dotted game word for what it means. Ctrl+K searches the whole game for a
          page, an item, a recipe, a beast or a region, and Alt with a number goes straight to a page.
        </p>
        <p>
          <strong>Equipment sets.</strong> Every tier of gear is a set: a weapon of any style, the robe and the charm made for
          the same realm. Two pieces worn together give a bonus, all three give a second one on top, and any grade counts.
        </p>
        <Scroll label="Equipment sets">
          <table>
            <caption>The {EQUIP_SETS.length} equipment sets</caption>
            <thead>
              <tr>
                <th scope="col">Set</th>
                <th scope="col">Realm</th>
                <th scope="col">Two pieces</th>
                <th scope="col">All three, as well</th>
              </tr>
            </thead>
            <tbody>
              {EQUIP_SETS.map((set) => (
                <tr key={set.id}>
                  <th scope="row">{set.name}</th>
                  <td>{realmTitle(set.realm)}</td>
                  <td>{set.two.map((m) => describeModifier(m.key, m.value)).join(', ')}</td>
                  <td>{set.three.map((m) => describeModifier(m.key, m.value)).join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>
    </>
  );
}

// ── Combat ──────────────────────────────────────────────────────────

export function CombatGuide() {
  return (
    <>
      <p className="wiki-lede">Fighting: the idle hunts and dungeons, and the techniques you bring to them.</p>
      <Toc pages={toc(['combat', 'techniques'])} />

      <PageSection page="combat">
        <p>
          Pick a region and a beast, and the fight runs on its own; your health recovers between fights. Beyond the hunting
          grounds there are {DUNGEONS.length} dungeons, {SECRET_REALMS.length} secret realms that open for a while and close
          again, and {WORLD_BOSSES.length} world bosses that everyone strikes at together. Your path (sword, fist and the rest)
          levels by fighting with it. From {realmTitle(BELOW_OPENS)}, once you have found the Ghost Gate under the Blackwind
          Marsh, the {REGIONS.filter((r) => r.below).length} regions of <strong>the world below</strong> open too: demons and
          the dead, Nether Essence that beasts grow fast on, and eggs found nowhere else. Three of its beasts bond only with a
          demonic cultivator, a heavenly root or one born divine. It has a map of its own on The World, and you can travel to its
          regions and gather in them.
        </p>
        <p>
          <strong>Sets.</strong> The Preparation tab keeps up to {GEAR_SETS_MAX} sets under names you choose, and changes you into one
          with a press. A set can hold your gear, arts, beasts, treasures, title, friends&rsquo; bonuses, Dao abilities and formation,
          and you choose which of these it changes.
        </p>
        <p>
          You can also hunt by hand: walk out into a region’s hunting grounds from The World and fight its monsters yourself,
          with a three-cut combo, a heavy blow, a roll to dodge with, and your arts on keys 1 to 4. A monster that sees you roars
          before it comes. A red ring fills under one winding up to strike: step away before it is full.
        </p>
        <p>
          <strong>The Dao Domain.</strong> From Spirit Severing, when a foe appears you unfold a domain of the Dao you understand
          best, or one you choose. It lasts 15 seconds and two more for each level of that Dao: your attack rises, and the
          foe&rsquo;s attack and armour fall, by more at each level. It then takes {DOMAIN_COOLDOWN_SEC} seconds to gather again.
        </p>
        <p>
          <strong>Talismans.</strong> The Preparation tab lists every talisman: what it does at your realm, how many you hold, which
          are on your belt and which are working now. A shield talisman&rsquo;s numbers grow with yours, so an early one stays
          useful.
        </p>
        <h3 id="getting-stronger">Getting stronger</h3>
        <p>
          When the hunts slow and a lord will not fall, look at these in order; the first one behind is usually the answer.
        </p>
        <ol>
          <li>
            <strong>Your weapon and armour for your realm.</strong> Gear is made for a realm and does not grow with yours, so
            replace a piece from two realms back. Forge it, buy it at a market
            or a merchant, or win it from the beasts of your realm.
          </li>
          <li>
            <strong>Your natal treasure.</strong> A piece of gear you bind to yourself in the Storage Ring. Temper it there at each new
            realm and it keeps up with you.
          </li>
          <li>
            <strong>Enchanting and runes.</strong> Sockets take glyphs, and refinement runes strengthen a gear slot. Both stay with
            the slot, whatever you wear there.
          </li>
          <li>
            <strong>Your belt of arts.</strong> Your path teaches two arts at every rank. An art that matches your element and path
            does more, and so does one of a higher grade.
          </li>
          <li>
            <strong>The upgrade mark.</strong> A piece marked &ldquo;&uarr; upgrade&rdquo; in a shop, a market, your sect&rsquo;s
            treasury or a recipe is better than what you wear in every number it changes. The Storage Ring&rsquo;s &ldquo;Better
            than what you wear&rdquo; shows by how much.
          </li>
        </ol>
        <Scroll label="World bosses">
          <table>
            <caption>The world bosses, and the realm each comes for</caption>
            <thead>
              <tr>
                <th scope="col">Boss</th>
                <th scope="col">From</th>
              </tr>
            </thead>
            <tbody>
              {WORLD_BOSSES.map((b) => (
                <tr key={b.id}>
                  <th scope="row">{b.name}</th>
                  <td>{realmTitle(b.realm)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <Scroll label="Regions">
          <table>
            <caption>The regions you can fight in</caption>
            <thead>
              <tr>
                <th scope="col">Region</th>
                <th scope="col">What it is</th>
              </tr>
            </thead>
            <tbody>
              {REGIONS.map((r) => (
                <tr key={r.id}>
                  <th scope="row">{r.name}</th>
                  <td>{r.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="techniques">
        <p>
          A technique is what you do in a fight. {TECHNIQUE_SLOTS} go on your belt at a time; a technique matching your
          element and your path does more. Your path teaches two arts at every rank as you climb; the rest come from scrolls.
        </p>
        <p>
          An art can be learned before it can be used, from a scroll, the Scripture Pavilion or a past life&rsquo;s Remembered Arts.
          Each needs a level on its path, and some a realm, before it goes on your belt. Until then it waits under &ldquo;Known, Not
          Yet Within Reach&rdquo;, which says what it needs.
        </p>
        <p>
          <strong>Grades.</strong> Every technique and method is graded on one ladder, lowest to highest: {GRADE_ORDER.map((g) => GRADE_INFO[g].name).join(', ')}. A grade
          is an art&rsquo;s potential; mastery and your realm decide what you can do with it.
        </p>
        <p>
          <strong>Hand-written arts.</strong> {catalogueTechniques().length} arts across {new Set(catalogueTechniques().map((t) => t.path)).size} paths, from the lowest grade to
          the highest, each a little stronger than the path&rsquo;s own art of its rank, and {CATALOGUE_MANUALS.length} cultivation
          methods. Their scrolls fall from the bosses of their realm; up to Heaven grade, a sect&rsquo;s Scripture Pavilion teaches
          them too.
        </p>
        <p>
          <strong>The Six Paths arts.</strong> Six arts, one for each road of the wheel, that any martial path can belt beside
          its own: Deva, Human and Animal are kept by the Golden Ring of Merit, Asura, Hungry Ghost and Hell by the Crimson Ring
          of Sin. Each asks its ring at a turn and grows {Math.round(SIX_PATH_PER_TURN * 100)}% stronger for every lit turn of
          it. The Dao of Samsara at {DAO_LEVEL_NAMES[SAMSARA_LEVEL]} works them out as the rings turn; a wheel sutra from the
          Temple of the Six Paths, met while exploring or meditating, teaches the next one too.
        </p>
        <p>
          <strong>Supreme Inheritance Arts and the Nine Sages.</strong> {SUPREME_ARTS.length} arts that define a whole path, each
          won through its own trial: a guardian to beat, a question of your Dao Heart or your Dao, and a price. One is held at a
          time in its own slot, on any path. It begins Fragile and opens stage by stage from fighting with it, each stage also
          asking for a realm; how many stages it has is its grade&rsquo;s potential.
        </p>
        <Scroll label="Inheritances">
          <table>
            <caption>The Nine Sages and the Supreme Inheritance Arts</caption>
            <thead>
              <tr>
                <th scope="col">Art</th>
                <th scope="col">Grade</th>
                <th scope="col">Trial opens</th>
                <th scope="col">What it is</th>
              </tr>
            </thead>
            <tbody>
              {SUPREME_ARTS.map((a) => (
                <tr key={a.id}>
                  <th scope="row">{a.name}</th>
                  <td>{a.sage ? 'Sage' : gradeInfo(a.grade).name}</td>
                  <td>{realmTitle(a.realm)}</td>
                  <td>{a.text}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>
    </>
  );
}

// ── Fortune ─────────────────────────────────────────────────────────

export function FortuneGuide() {
  return (
    <>
      <p className="wiki-lede">What comes to you: chance encounters, and the treasures of heaven and earth.</p>
      <Toc pages={toc(['opportunities', 'treasures'])} />

      <PageSection page="opportunities">
        <p>
          Opportunities arrive on their own while you play, up to {OPPORTUNITY_INBOX_MAX} waiting at once, and each goes away
          {` ${Math.round(OPPORTUNITY_EXPIRE_MS / 3_600_000)} hours`} after it arrives. Each is a choice, and some choices cost
          you. Luck makes them come more often. Each day the fortune sticks also set {DAILY_TASK_COUNT} small
          tasks, paid in the Almanac on the Character page.
        </p>
        <p>
          Every realm has encounters of its own, and those of your realm come most often. Some choices are
          remembered, and the people in them come back a day or more later with a second part, shaped by what you did. The
          Record tab keeps every encounter you have met and what you chose.
        </p>
      </PageSection>

      <PageSection page="treasures">
        <p>
          A Heaven and Earth treasure is useless until you subdue it. Once subdued it can be attuned to a slot (you have more as
          your realm rises, up to {treasureSlots(REALMS.length - 1)} at Golden Immortal, and spiritual sense adds more) or
          raised against the sky at your tribulation. Some can be devoured to strengthen another.
        </p>
        <p>
          There are two Rankings. The Heavenly Ranking&rsquo;s {RANKED_TREASURES.length} treasures run to Spirit Severing; the
          Immortal Ranking&rsquo;s {IMMORTAL_RANKED.length} run from Void Refinement to Dao Ancestor. A treasure on one cannot
          devour one on the other. A treasure&rsquo;s flat bonuses (shield, physique, evasion and the like) grow with your realm,
          so an early one keeps its worth.
        </p>
        <p>
          <strong>Leads.</strong> A lead says which region a treasure lies in: hunt there, and after about {LEAD_KILLS} kills you find
          it. Encounters sometimes give one, and the Treasures page sells them as rumours. You can follow {MAX_LEADS} at once. Under
          the leads you can mark the treasures you are <strong>looking for</strong>. Every new lead then points to one of them while
          any is open to you, and a rumour bought that way costs {WANTED_PRICE_MULT} times as much.
        </p>
        <p>
          <strong>Climbing the Ranking.</strong> A subdued treasure climbs a place for every {DEVOURS_PER_RANK} points. Devouring
          another treasure gives them fastest. Tempering gives {TEMPER_POINTS} at a time, once an in-game day (four real minutes), for{' '}
          {TEMPER_CORES} beast cores of the treasure&rsquo;s own band and spirit stones. The top places can only be reached by
          devouring.
        </p>
        <p>
          Under a treasure&rsquo;s Details you can <strong>hold its rank</strong>, so it gains potency without becoming the next
          treasure up. You can also have one treasure <strong>tempered every day</strong> for you, keeping back as many cores as you
          say. That stops before a step that would make it climb, which stays yours to press.
        </p>
      </PageSection>
    </>
  );
}

// ── The World ───────────────────────────────────────────────────────

export function WorldGuide() {
  return (
    <>
      <p className="wiki-lede">Other people: the map and its towns, the old sects and your own, your rivals, your companion and your disciples.</p>
      <Toc pages={toc(['world', 'sect', 'ownSect', 'martial', 'daoists', 'companions', 'lineage', 'clan'])} />

      <PageSection page="world">
        <p>
          The map of the {REGION_MAP.length} regions of the mortal world. Travel between towns takes time; a teleport array is
          quicker for a fee, doubled for somewhere you have never been. Each town has a market, and the larger ones an auction
          house, a teahouse and more.
        </p>
        <p>
          <strong>The Upper Lands.</strong> From {realmTitle(UPPER_OPENS)} a second map opens: the {UPPER_MAP.length} regions
          above Nascent Soul, from the Sundered Monastery to the Unspoken Name, joined to the mortal world by one road up the
          long stair of the Cloudpiercer Peaks. Each yields a herb or ore of its band while you gather there, and a few hold towns of their
          own. They cannot be walked in 3D yet.
        </p>
        <p>
          <strong>Auction halls.</strong> The board opens in the hall nearest you, and each hall mostly sells what its town trades
          in: Cloudrest pills and herbs, Cinderforge ore and gear, Tidewatch treasures and eggs, Red Dust City a little of
          everything, and Pearlhaven treasures and talismans. The halls of the Upper Lands have leanings of their own. To find a
          kind of lot, wait in the hall that sells it.
        </p>
        <p>
          <strong>Invasions.</strong> Every so often a beast tide or a demon incursion comes to a town you could reach. You have{' '}
          {INVASION_LASTS_H} hours to meet it from the Combat page: {INVASION_WAVES} of the region&rsquo;s creatures one after
          another, then their leader. Hold the gate and the town pays you. Leave it and the town falls, and its stalls and hall stay
          shut for {FALLEN_H} hours.
        </p>
        <p>
          <strong>Walking.</strong> From any town of the mortal world you can walk the region in 3D: its town and sect, its landmarks and secrets,
          gathering spots to pick by hand, and hunting grounds whose kings wait in their lairs. Your Dao companion, the disciple
          at your side and your beasts walk with you, and some beasts can be ridden.
        </p>
        <p>
          <strong>What the walk holds for those who look.</strong> On some days something glints in a land&rsquo;s wilds, to be
          picked up by hand, and on some days a traveller is out there to speak with: a tea seller, a lost child, a swordsman who
          asks for three exchanges. A glint is a rare find that opens a road, read or used from your Storage Ring. An{' '}
          <strong>old map fragment</strong> marks a hidden place in one of the {HIDDEN_PLACES.length} lands, found once a life by
          walking to it, which teaches a quarter of a level of its Dao. A <strong>torn recipe page</strong> teaches one of{' '}
          {LOST_RECIPES.length} lost recipes no master sells, which make these roads themselves. A <strong>sealed key</strong>{' '}
          opens one of {VAULTS.length} sealed vaults, once, among the dungeons, each with a guardian of its own. A{' '}
          <strong>hermit&rsquo;s token</strong> calls a wandering master within the hour, who teaches the next art your path is
          keeping for later or gives a Dao lesson. Now and then a boss leaves one of them behind.
        </p>
        <p>
          <strong>Walk by list.</strong> Without 3D, open the sheet of the land you are standing in and choose Walk by list. It holds
          the same herbs, caches, travellers, landmarks and hidden places as the walk, and going to each takes a short while.
        </p>
        <p>
          <strong>Travelling merchants.</strong> {MERCHANTS.length} merchants go round the towns, staying {MERCHANT_STAY_DAYS}{' '}
          days in each with goods no market sells. This page says where each one is.
        </p>
        <p>
          <strong>Festivals.</strong> {FESTIVALS.length} of the old festivals come round on their real dates, by your own
          calendar: {FESTIVALS.map((f) => f.name).join(', ')}. Each runs about a week. While it lasts, a secret realm of its own
          opens once a day to every realm, every restaurant serves its dish, and there is a rite to keep each day (lantern
          riddles at the Lantern Festival, a boat race rowed to the drum at the Dragon Boat). Beat its realm&rsquo;s guardian
          once and its keepsake, a piece for your abode, is yours. Combat, World Events, Festivals, shows the one on and the ones to come.
        </p>
        <p>
          <strong>Curses from above.</strong> From {realmTitle(CURSE_REALM)}, somebody above the clouds can take an interest in you:
          about {Math.round(CURSE_CHANCE_PER_MONTH * 100)}% in any month of the game&rsquo;s calendar while none is on you. A curse
          shows at the top of The World and takes something until it is lifted, and it never lifts by itself. There are{' '}
          {CURSES.length} kinds: {CURSES.map((c) => `${c.name} (${c.effect[0].toLowerCase()}${c.effect.slice(1).replace(/\.$/, '')})`).join('; ')}.
        </p>
        <p>
          Lifting one takes three steps, in order: fell {CURSE_HUNT} beasts anywhere, which carry its signs; burn {CURSE_CORES} of the
          beast cores your own realm&rsquo;s beasts drop, to draw it out; then face whoever laid it, a little past your own strength.
          Win, and it lifts. Lose, and you can face them again the next day.
        </p>
      </PageSection>

      <PageSection page="sect" title="Sects">
        <p>
          Joining one of the old sects gives you missions, a treasury to spend contribution in, a pavilion of manuals and a
          bonus that grows with your rank. Your karma decides which will have you. Leaving one costs {-LEAVE_SECT_KARMA} karma, and
          it will never take you back. Tournaments run by rank: the Outer daily, the Inner weekly, and the Elder monthly, its final
          bout against one of the sect’s elders.
        </p>
        <p>
          <strong>The Mission Board</strong> holds {MISSION_SLOTS} missions at a time. A claimed one is replaced at once. Giving one
          up is free, but its place stays empty for an hour. A new board, for {MISSION_REROLL_COST} contribution, fills every place
          now.
        </p>
        <p>
          <strong>Rising by strength.</strong> With the realm the next rank asks and {Math.round(RANK_TRIAL_SHARE * 100)}% of its
          contribution, you may stand a trial of rank: a duel with one of the sect&rsquo;s elders, or its head for the high ranks.
          Win and the rank is yours; lose and you can try again the next in-game day.
        </p>
        <p>
          <strong>Perilous missions.</strong> Now and then the board posts one: {PERIL_REWARD_MULT} times the reward for beasts or a
          dungeon a realm past you, within {PERIL_HOURS} hours of accepting it. Declining costs nothing. Fail or give up after
          accepting and you lose {Math.round(PERIL_FAIL_SHARE * 100)}% of its contribution and come back hurt.
        </p>
        <p>
          <strong>Past Nascent Soul.</strong> The ladder goes on above Grand Elder: Supreme Elder, Sect Protector and Sect
          Ancestor, each asking for a later realm and more contribution, and each with a larger bonus and stipend.
        </p>
        <p>
          <strong>The sects of the Upper Lands.</strong> Above the long stair stand {UPPER_SECTS.map((x) => `the ${x.name}`).join(', ').replace(/, ([^,]*)$/, ' and $1')},
          each at its seat on the upper map and open from the realm of its land. They are stronger in their specialty than the
          old six, sell what the immortal realms need, and take in a cultivator who has come up at the rank of{' '}
          {SECT_RANKS[UPPER_ENTRANCE_RANK].name} or higher. A member of one of the old sects who has reached {REALMS[UPPER_OPENS].name}{' '}
          may leave it with its blessing and no karma lost. The upper sects fight their wars among themselves, and an elder leads
          the last battle of each day.
        </p>
        <p>
          <strong>The sect&rsquo;s own gear.</strong> From Grand Elder each sect sells its own set, a weapon in its style, a
          robe and a charm, in {SECT_GEAR_BANDS.length} bands from {realmTitle(SECT_GEAR_BANDS[0].realm)} to{' '}
          {realmTitle(SECT_GEAR_BANDS[SECT_GEAR_BANDS.length - 1].realm)}, opened by rank. No market, forge or auction carries
          it. The robe and the charm make a pair on any path; with the weapon the whole set gives more, in the sect&rsquo;s
          specialty.
        </p>
        <p>
          <strong>The founder&rsquo;s inheritance.</strong> Each sect keeps its founder&rsquo;s art and treasure for its own.
          From {SECT_RANKS[SECT_INHERITANCE_RANK].name} you may be tried for them, as for the Supreme Arts: a guardian, a
          question, and a price in stones, cores and {SECT_INHERITANCE_CONTRIBUTION.toLocaleString('en')} contribution. Win and
          the art is yours for the Supreme slot, and the founder&rsquo;s treasure comes with it.
        </p>
        <Scroll label="Sect ranks">
          <table>
            <caption>The ranks</caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Contribution</th>
              </tr>
            </thead>
            <tbody>
              {SECT_RANKS.map((r) => (
                <tr key={r.name}>
                  <th scope="row">{r.name}</th>
                  <td>{r.contribution.toLocaleString('en')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <Scroll label="The great sects">
          <table>
            <caption>The great sects</caption>
            <thead>
              <tr>
                <th scope="col">Sect</th>
                <th scope="col">Alignment</th>
                <th scope="col">Known for</th>
              </tr>
            </thead>
            <tbody>
              {SECTS.map((s) => (
                <tr key={s.id}>
                  <th scope="row">{s.name}</th>
                  <td>{ALIGNMENT[s.alignment]}</td>
                  <td>
                    {s.specialty}. “{s.motto}”
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="ownSect">
        <p>
          <strong>Getting started.</strong> Your sect begins with a Disciple Hall, and disciples come on their own, faster as the
          hall rises and your name spreads. Give each a duty, raise the Treasure Vault for an income, and collect what the sect has
          made from the Tribute panel. The sect&rsquo;s pills, herbs, cores and ore come from its own halls, worked by disciples on
          the matching duty; your own crafting does not add to them. A sect lives by the in-game day, four real minutes long.
        </p>
        <Scroll label="Disciple duties">
          <table>
            <caption>Duties</caption>
            <thead>
              <tr>
                <th scope="col">Duty</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            <tbody>
              {DUTIES.map((d) => (
                <tr key={d.id}>
                  <th scope="row">{d.name}</th>
                  <td>{d.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <p>
          <strong>Halls and grounds.</strong> Each hall rises to level {MAX_HALL_LEVEL}, and a full Disciple Hall houses{' '}
          {discipleCap(MAX_HALL_LEVEL)}. The grounds can be expanded {MAX_GROUNDS} times for spirit stones, priced by your realm. Each
          expansion lets every hall rise a level higher (to {hallCap(MAX_GROUNDS)} at the last), houses{' '}
          {DISCIPLES_PER_GROUND} more disciples and lets them climb a realm further. What the sect makes follows the realm of its
          strongest disciple. The Treasure Vault and Scripture Pavilion also sell, for spirit stones, what the old sects&rsquo;
          treasuries hold and your path&rsquo;s scrolls, more as each rises.
        </p>
        <p>
          <strong>Disciples</strong> cultivate on their own up to {realmTitle(DISCIPLE_MAX_REALM)}, or to {DISCIPLE_LAG} realms below
          yours once that is higher. Your own disciples, sent here, keep the realm you taught them to. Disciples have natures,
          friendships and rivalries, ask things of you, and can be sent on errands. On the Disciples tab, untick &ldquo;Take in
          newcomers&rdquo; to close the gate, or choose the lowest spirit root it lets in. A newcomer sent home in their first{' '}
          {NEWCOMER_DAYS} days costs nobody loyalty.
        </p>
        <p>
          <strong>Loyalty</strong> rises a little each day while your sect&rsquo;s name is known or your karma is good. A banquet, once
          in {BANQUET_EVERY_DAYS} days, adds {BANQUET_LOYALTY} for everyone at home. A gift of a pill, a Dao catalyst or a scroll, once
          a real day, raises one disciple&rsquo;s loyalty and helps them on. At loyalty {PROMOTE_LOYALTY} you can take one as your own
          personal disciple.
        </p>
        <p>
          <strong>Raids.</strong> Raiders are seen a day before they arrive. Walk up your own mountain and meet them yourself, or
          leave it to the gate. Once you have come up to the Upper Lands, some raids come from its sects: harder, and richer when
          turned back.
        </p>
        <p>
          <strong>The old sects</strong> come to regard you well or badly. Send gifts and envoys, ally with {MAX_ALLIES} at most (allies
          help when you are raided), or go to war. Win {WINS_FOR_PEACE} strikes and they sue for peace, and you name the terms: their
          tribute in stones, two of their disciples (with low loyalty at first), a spirit vein they hold, or their submission. A sect
          that submits pays a tribute every month, opens its founder&rsquo;s inheritance trial to you, adds its library and gear to
          your shelves, gives you half its own bonus, and lets you call one of its elite disciples each month.
        </p>
        <p>
          <strong>Outer disciples</strong> also come up the mountain, one a day while the gate is open, and rise through three bands.
          They strengthen the gate. From {REALMS[LOWER_REALMS_OPEN].name}, once an old sect has submitted to you or you hold two spirit
          veins, they march on the {LOWER_REALMS_TOTAL.toLocaleString()} other lower realms: each one taken pays while they work it, and
          every {SCRIPTURE_EVERY} give up a scripture.
        </p>
        <p>
          If you are on the Heavenly Ranking, your sect stands on the sects&rsquo; board on Fellow Daoists and fights a bout a day
          there. A sect can be disbanded from the Halls tab: the halls, grounds and disciples are lost, and{' '}
          {DISBAND_WAIT_DAYS} days must pass before you found another.
        </p>
        <Scroll label="Sect halls">
          <table>
            <caption>The halls</caption>
            <thead>
              <tr>
                <th scope="col">Hall</th>
                <th scope="col">Each level</th>
              </tr>
            </thead>
            <tbody>
              {HALLS.map((h) => (
                <tr key={h.id}>
                  <th scope="row">{h.name}</th>
                  <td>{h.effect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
        <p>
          How far your name has spread: {REPUTATION_TIERS.map((t) => t.name).join(', ')}.
        </p>
      </PageSection>

      <PageSection page="martial">
        <p>
          The stele ranks you and the rivals of your generation, and you can challenge any name on it. Its tiers:{' '}
          {STELE_TIERS.map((t) => t.name).join(', ')}. A place in the top five pays a purse each month. A challenge has one of three
          stakes:
        </p>
        <ul>
          {STAKES.map((k) => (
            <li key={k.id}>
              <strong>{k.name}</strong>: {k.description}
            </li>
          ))}
        </ul>
        <p>
          At {realmTitle(UPPER_OPENS)} the Upper Slab opens: {UPPER_NAMES.length} cultivators of the immortal realms, who
          climb as you do. Your name starts at its foot. Challenge any of the {UPPER_REACH} names just above yours,{' '}
          {UPPER_CHALLENGES_PER_DAY} bouts a day; win and their place is yours. Every {UPPER_DEFEND_DAYS} days the name below
          comes for yours. Its bands: {UPPER_TIERS.map((t) => t.name).join(', ')}, and every place on it pays a purse each month.
        </p>
        <p>
          Every {CHALLENGE_INTERVAL_DAYS} days the stele has a round, and a gifted rival close behind you may come out of seclusion a
          step past you, for {SURGE_DAYS} days, and challenge you. Beat them and they fall back; lose or refuse and they take your
          place. A rival you beat also comes back {pct(GRUDGE_STEP)} stronger for each loss to you, up to {GRUDGE_MAX} losses, until
          they beat you once.
        </p>
      </PageSection>

      <PageSection page="daoists">
        <p>
          <strong>The Heavenly Ranking</strong> ranks real players who chose to join it, by{' '}
          {BOARDS.map((b) => b.name.toLowerCase()).join(', ')}. It shows your cultivator&rsquo;s name and never your email. Joining
          needs a cloud save, so it is not in the itch.io version. You can challenge anyone in your own group of realms, once a day
          each: the duel is fought by the build each of you last published, and nothing is staked. You can leave the ranking at any
          time.
        </p>
        <p>
          The groups: {RANKING_TIERS.map((t) => `${t.name} (${realmTitle(t.min)} to ${realmTitle(t.max)})`).join(', ')}. The page opens
          on yours, and you can look at any other or at a whole board.
        </p>
        <p>
          <strong>Friends.</strong> On the Friends tab is your friend code: give it to another player, or enter theirs, and once
          they accept you are friends. You can send each friend one gift a day: a red envelope, healing pills, a feast, beast feed
          or a letter. What is inside is chosen for whoever opens it, by their own realm, and you can open up to{' '}
          {GIFTS_OPENED_PER_DAY} a day.
        </p>
      </PageSection>

      <PageSection page="companions">
        <p>
          The wandering cultivators can be met on the road, in their encounters, or walking the regions. Gifts they treasure and
          time together raise their affinity; a friend trades with you, and at the end of courting comes the Dao vow. With a Dao
          companion you can dual cultivate, and at your tribulation they take the bolt that would break you.
        </p>
        <p>
          Now and then your Dao companion or a close friend asks something of you: a few of something they love, a beast
          that troubles them put down, or a meeting somewhere you know. Answer within the days given for affinity, and bond
          if it is your companion; say no or let it lapse and they cool a little. With a Dao companion you can set out
          together for {OUTING_DAYS} in-game days to a region you have been to, and come home with its goods, a deeper bond, and
          sometimes a moment between you; dual cultivation waits while you are away.
        </p>
        <p>
          Everyone you meet keeps cultivating as you do, and the Chronicle says when one of them breaks into a new realm. A few are
          geniuses who fight well above their realm. &ldquo;About&rdquo; on anyone&rsquo;s
          card shows their realm, root, path, what they carry, how they would fare against you, and what has passed between you.
        </p>
      </PageSection>

      <PageSection page="lineage">
        <p>
          Bow to a master for guidance every {GUIDANCE_INTERVAL_DAYS} in-game days and one favour, whose effect is written on it. From {realmTitle(TAKE_DISCIPLE_REALM)} you
          can take up to {MAX_DISCIPLES} disciples of your own: teach them, give them something useful once a day, let one fight at your side, and in time send them to
          join your own sect.
        </p>
        <p>
          Spar with your master once an in-game day: lose for insight, win and they acknowledge you. Now and then they set you a
          task: something to fetch, beasts to put down, or a place to visit. Each one done makes their guidance ready again at once. Acknowledged {MASTER_ACK_FOR_TRIAL} times with{' '}
          {MASTER_FAVOUR_FOR_TRIAL} tasks done, you may face their trial. Win it and you leave with no karma lost, keep half of what
          they gave you, and can bow to a higher master.
        </p>
      </PageSection>

      <PageSection page="clan" title="Clan">
        <p>
          With a Dao companion and a bond of level {CHILD_BOND_LEVEL}, the two of you can raise a child: they arrive {CHILD_MONTHS} months
          of the world later (a year of the world is a day of yours), up to {MAX_CHILDREN} of them, with a spirit root drawn from both of
          yours. You name them. They cultivate from {CULTIVATE_AGE}, faster for a lesson from you each day, and never pass one realm below
          your own; at {GROWN_AGE} they are grown and take a duty.
        </p>
        <p>
          With a child of your blood you can found a clan, seated in any town. Its trading house sends caravans from the seat to other
          towns&rsquo; markets: a longer road and a city pay better, a dangerous road draws bandits, and a grown child riding along keeps
          most of them off. While you are at war with a sect, through your own sect or your sect&rsquo;s war of the week, its town can be
          stormed: two guards and a commander, with your grown children fighting beside you. A town held pays tribute every day and adds a
          caravan. Once a month its old sect may try to take it back, and children set to guard it help it hold. Any town can also be
          bought for good, safe from the sects, or rented for a month for its tribute and a caravan. Prestige, from your
          children&rsquo;s realms, your towns and your caravans, gives the clan&rsquo;s head a bonus.
        </p>
        <p>
          A gift of a pill, a Dao catalyst or a scroll, once a day, brings a child closer, helps them on once they cultivate, and gives a
          child not yet grown a year of growing.
        </p>
        <p>
          A clan outlives the life that founded it. Your next life is born into it and keeps its name and seat, but its children, towns
          and caravans stay with the old life. Each tier the clan reached gives the next life a step of luck and of cultivation, up to{' '}
          {CLAN_LINE_MAX}. Its seat is marked on the map.
        </p>
      </PageSection>
    </>
  );
}

// ── Professions ─────────────────────────────────────────────────────

export function ProfessionsGuide() {
  return (
    <>
      <p className="wiki-lede">
        Professions level by doing them, and each opens on its own page as soon as you could do something useful in it.
        Gathering feeds crafting, and crafting feeds everything else.
      </p>
      <p>
        Your realm sets how high a profession can climb, to 99 by {realmTitle(6)}. Past that, each immortal realm from{' '}
        {realmTitle(PROFESSION_PAST_99_REALM)} lifts it two levels more, to {professionCap(REALMS.length - 1)} past Dao Ancestor, and
        every profession has work there of its own: the immortal world&rsquo;s herbs, ores and woods
        ({PAST_99_ITEMS.filter((i) => i.category === 'herb' || i.category === 'ore' || i.category === 'wood').map((i) => i.name).join(', ')}),
        glimpses of the Heavenly Secret from the stars, and the pills, feasts, talismans, arrays, puppets and tools made from them. A
        martial path stops at 99.
      </p>
      <p>
        Divination&rsquo;s threads and fragments also pay for its readings, from a hunter&rsquo;s star to a fated meeting, each cast
        once a day.
      </p>
      <p>
        Every level helps its own work: crafting goes {LEVEL_SPEED_PCT}% faster a level, gathering has{' '}
        {LEVEL_YIELD_PCT}% more chance a level of a double haul, and every craft with grades gains {LEVEL_QUALITY} quality a level.
        A recipe comprehended to {MASTERED_COMPREHENSION} is mastered and made two at a time. Pills come in{' '}
        {PILL_GRADES.map((g) => g.name).join(', ')}, gear in {EQUIP_GRADES.map((g) => g.name).join(', ')}, and talismans,
        arrays, dishes and puppets in {CRAFT_GRADES.map((g) => g.name).join(', ')}, each grade stronger by its share. The last of
        each needs a quality score of {QUALITY_THRESHOLDS[QUALITY_THRESHOLDS.length - 1]}, which only the best tool, a mastered
        recipe and, over a fire, the best flame reach. Talismans take a brush and arrays a compass, both made at their own
        bench; cooking takes a wok and puppets a carving knife, both forged. A brush, a compass or a knife needs no flame: it
        counts for a furnace and a flame together, and you choose the pace of the work in place of the fire&rsquo;s heat. Any craft
        with grades can be held to one grade, so what you make stacks.
      </p>
      <p>
        <strong>The queue</strong>, at the top of every profession&rsquo;s page and on the Combat page, holds up to {QUEUE_MAX}{' '}
        jobs: a recipe and how many times, a beast and how many kills, or an activity such as meditating, tempering your body or
        contemplating a Dao, for so many hours or until it stops by itself. It works through them in turn, even while you are away.
        When a job is done or can go no further the next begins, so queue the herbs before the brew. With none left you go back to
        meditating. Starting anything by hand, or losing a fight, pauses the queue.
      </p>
      <p>
        <strong>Plan this batch</strong>, beside a recipe, lists what the batch still needs and where each thing comes from. With
        worker puppets, one button sends them to gather what is missing.
      </p>
      <Toc pages={SKILL_ORDER.map((id) => ({ key: `skill:${id}`, name: SKILLS[id].name }))} />
      {SKILL_ORDER.map((id) => {
        const key = `skill:${id}` as PageKey;
        return (
          <PageSection key={id} page={key}>
            <p>
              {SKILL_KIND[SKILLS[id].kind]}. {SKILLS[id].description}
            </p>
          </PageSection>
        );
      })}
    </>
  );
}

// ── Legacy ──────────────────────────────────────────────────────────

export function LegacyGuide() {
  return (
    <>
      <p className="wiki-lede">What outlives a life: Dao Imprints and what they buy, the deeds the heavens remember, and everything you have seen.</p>
      <Toc pages={toc(['legacy', 'universe', 'achievements', 'codex'])} />

      <PageSection page="legacy">
        <p>
          When a life ends, by old age or by choice, it pays Dao Imprints for how far it climbed (in full only beyond the
          furthest an earlier life reached) and for its grades, gates and Daos. Imprints buy perks that last into every life
          after.
        </p>
        <p>
          <strong>What a life is remembered by.</strong> Each life keeps a few lines: your first master, the strongest foe you
          brought down, the rival you crossed most, your narrowest escape (a fight won below a quarter of your vitality, a
          tribulation stood the same way, or an Escape Talisman&rsquo;s flare) and the weapon you carried furthest. The Legacy page
          shows this life&rsquo;s so far, and Past Lives keeps every one.
        </p>
        <p>
          <strong>A weapon that earns a name.</strong> The weapon in your hand counts its deeds: a kill counts {DEED_WORTH.kill}, a
          boss {DEED_WORTH.boss} and a tribulation stood {DEED_WORTH.storm}. At {NAME_RANKS[0].deeds.toLocaleString('en-US')} it earns a
          name, chosen by what it has done most, and its name grows at{' '}
          {NAME_RANKS.slice(1).map((r) => r.deeds.toLocaleString('en-US')).join(', ')}. A name adds {NAME_RANKS[0].pct}% to{' '}
          {NAME_RANKS[NAME_RANKS.length - 1].pct}% of that weapon&rsquo;s own stats. Rename it from its slot in the Storage Ring.
        </p>
        <p>
          <strong>Left in the world.</strong> A life that ends leaves things behind, and a later life meets each of them once, as an
          opportunity: every weapon that earned a name, lying in a tomb and made over for one realm below yours with its name and deeds
          kept; the families of up to {LINES_PER_LIFE} disciples you were close to, whose descendant can wait at your door to be taught;
          and the art you cast most, still taught in your name, where your hands remember {Math.round(ART_REMEMBERED * 100)}% of its old
          mastery. The Legacy page lists what is still waiting.
        </p>
        <p>
          <strong>How the world treats you.</strong> The higher your realm, the more the world defers to you, from &ldquo;young friend&rdquo;
          to &ldquo;ancestor&rdquo; (the Character page says what you are called). In a region {REGARDS[0].gap} or more realms below
          yours nothing ambushes you on the road, and its market takes {REGARDS[0].discountPct}% off its goods, or{' '}
          {REGARDS[REGARDS.length - 1].discountPct}% from {REGARDS[REGARDS.length - 1].gap} realms below. Gear keeps its full price.
        </p>
        <p>
          <strong>The Imprint Tree.</strong> The perks grow on {TREE_BRANCHES.length} branches round your soul:{' '}
          {TREE_BRANCHES.map((b) => b.name).join(', ')}. Start beside the soul and grow outward: a perk opens once one beside it,
          nearer the soul, has a rank. Each branch ends in a keystone, the largest node, which needs the whole branch beneath
          it; where two branches meet, a confluence opens from either. Round nodes are soul perks, at work now and in every
          life after; square ones are birth perks, which shape your next birth. Pick a node to see the way to it and on from it, or
          the soul for the total of your perks. Zoom and drag the board like the world map.
        </p>
        <Scroll label="Perks">
          <table>
            <caption>The perks</caption>
            <thead>
              <tr>
                <th scope="col">Perk</th>
                <th scope="col">Ranks</th>
                <th scope="col">What it does</th>
              </tr>
            </thead>
            <tbody>
              {PERKS.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}</th>
                  <td>{p.maxRank}</td>
                  <td>{p.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="universe" title="Your Universe">
        <p>
          At {realmTitle(UNIVERSE_REALM)} you can begin a universe of your own, and shape it as you go on climbing, in{' '}
          {EPOCHS.length} epochs of genesis, from {EPOCHS[0].name} to {EPOCHS[EPOCHS.length - 1].name}. Each asks for levels in its
          own Daos and for Dao Fragments to begin, then takes shape on its own, whatever you are doing: {EPOCHS[0].hours} real hours
          for the first, {EPOCHS[EPOCHS.length - 1].hours} for the last. Three works, paid for in spirit stones, spoils and crafted
          supplies, each shape {PROJECT_WORK_PCT}% of an epoch at once. When it is whole you choose one of three shapes, each a
          different bonus.
        </p>
        <p>
          As your universe fills, the {MYRIAD_DAOS_TOTAL.toLocaleString()} Daos of a whole world take their places in it: your own Daos at Unity, and
          the small ones, from the Eternal Ember Dao to the Taboo Unfathomed Deep Dao. Every epoch formed, every realm climbed past{' '}
          {realmTitle(UNIVERSE_REALM)} and every Dao at Unity brings more, and every {MYRIAD_BONUS_EVERY} of them add {MYRIAD_BONUS_PCT}% to attack, vitality
          and cultivation.
        </p>
        <p>
          The universe outlives you. Its epochs and their bonuses apply from birth in every life after. An epoch already begun goes on
          taking shape in the next life, and can be given its shape at any realm; to begin another, that life must reach{' '}
          {realmTitle(UNIVERSE_REALM)} again.
        </p>
      </PageSection>

      <PageSection page="achievements" title="Achievements and titles">
        <p>
          {ACHIEVEMENTS.length} achievements in {ACHIEVEMENT_CATEGORIES.length} groups (
          {ACHIEVEMENT_CATEGORIES.map((c) => c.name).join(', ')}). Each pays Dao Imprints once and is kept through every
          rebirth. {TITLES.length} of them also earn a title, worn from the Character page.
        </p>
        <Scroll label="Titles">
          <table>
            <caption>The titles, and the deeds that earn them</caption>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Rarity</th>
                <th scope="col">Earned by</th>
              </tr>
            </thead>
            <tbody>
              {TITLES.map((t) => (
                <tr key={t.id}>
                  <th scope="row">the {t.names[0] === t.names[1] ? t.names[0] : `${t.names[0]} or ${t.names[1]}`}</th>
                  <td>{{ plain: 'Common', jade: 'Uncommon', violet: 'Rare', gold: 'Legendary' }[titleTier(t.id)]}</td>
                  <td>
                    {t.achievement.name}: {t.achievement.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </PageSection>

      <PageSection page="codex">
        <p>Every item, beast and technique you have come across, filled in as you meet them, with where each comes from.</p>
        <p>Choose an effect, such as healing or tribulation resistance, to see only the items that give it.</p>
      </PageSection>
    </>
  );
}
