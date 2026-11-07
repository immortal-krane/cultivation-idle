import { LIGHTNING_REFINEMENT_HP_PCT } from '../engine/modifiers';
import { CRIT_MULT } from '../engine/stats';

/**
 * Every number a cultivator has, in plain words: what it does, and how much of it counts (XjoeCZ: new
 * disciples kept asking). Written from the sums in engine/systems/combat.ts and engine/stats.ts.
 */
const GROUPS: { title: string; rows: [string, string][] }[] = [
  {
    title: 'In a fight',
    rows: [
      ['Max vitality', 'Your health. At 0 you are beaten and fall back to recover.'],
      ['Attack', 'How hard you hit. Each technique strikes for a share of it.'],
      ['Accuracy', 'Whether your blows land, against the foe\'s evasion. Equal numbers land 50% of the time. More accuracy brings it closer to always, less brings it closer to never.'],
      ['Evasion', 'The same sum from the other side: how often the foe\'s blows miss you.'],
      ['Physique', 'Your defence against physical blows.'],
      ['Qi shield', 'Your defence against qi blows.'],
      ['Soul defense', 'Your defence against blows to the soul.'],
      ['Attack interval', 'The seconds between your plain strikes. Lower is faster. Attack speed shortens it.'],
      ['Crit chance', `The chance a blow is a crit, which does ${CRIT_MULT}× damage. It stops at 100%, and anything past that adds to crit damage instead.`],
      ['Lifesteal', 'The share of the damage you deal that comes back as vitality.'],
      ['Sword intent, blood qi and the like', 'Each martial path\'s own resource, spent by its strongest techniques.'],
    ],
  },
  {
    title: 'How a blow is worked out',
    rows: [
      ['Defence', 'A share of the blow is taken off, up to 75%. More defence always helps, by less and less. The higher the defender\'s realm, the more defence it takes to reach the same share.'],
      ['Realm', 'Each realm you stand above a foe is +25% to your blows, and each realm below is the reverse, counted up to three realms.'],
      ['Elements', 'An element that overcomes the foe\'s does 30% more, and one that feeds it does 20% less.'],
    ],
  },
  {
    title: 'Cultivating',
    rows: [
      ['Qi and max qi', 'Techniques cost qi, and it comes back by the second.'],
      ['Cultivation speed', 'How fast you gather toward your next stage.'],
      ['Purity', 'How clean your qi is. Pills muddy it, and foundation flaws lower its limit.'],
      ['Stability', 'How settled your base is after a breakthrough. It has to fill before qi gathers again.'],
      ['Turbulence', 'How unsettled your circulation is. High turbulence risks a qi deviation.'],
      ['Dao Heart', 'Your resolve. Each point past 50 adds to your breakthrough chance, and each point below takes away.'],
      ['Toxicity', 'What pills leave behind. Past your tolerance, pills work less well and breakthroughs get harder. It falls on its own over time.'],
      ['Breakthrough chance', 'Your odds of breaking into the next realm. The Cultivation page lists everything that adds to it.'],
      ['Dao insight', 'How fast you learn the Daos.'],
      ['Lightning Refinement', `Earned for each bolt you survive in a tribulation: +${LIGHTNING_REFINEMENT_HP_PCT}% max vitality a stack, and a few more Dao Imprints when the life ends. It starts again each life.`],
    ],
  },
  {
    title: 'Fortune and the rest',
    rows: [
      ['Luck', 'Tilts luck checks, and rare finds and drops. 50 is plain luck. A day\'s fortune moves it up or down.'],
      ['Karma', 'Good and bad deeds. At +100 your tribulations are 20% weaker, and at -100 they are 20% stronger and the heart demon is stronger too.'],
      ['Loot chance', 'How often a kill drops what it can.'],
      ['Skill speed and skill XP', 'How fast the professions work, and how fast they level.'],
      ['Double gather chance', 'The chance that gathering gives double.'],
      ['Preserve materials', 'The chance that a craft uses nothing.'],
    ],
  },
];

export function Stats() {
  return (
    <>
      <p className="wiki-lede">What every number on your cultivator does. To see where any of yours comes from, open the Character page&rsquo;s Bonuses tab.</p>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <dl>
            {g.rows.map(([name, says]) => (
              <div key={name}>
                <dt>
                  <strong>{name}</strong>
                </dt>
                <dd>{says}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </>
  );
}
