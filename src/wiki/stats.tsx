import { ROOT_TIME } from '../data/roots';
import { MISFORTUNE_PER_POINT } from '../engine/systems/luck';
import { LIGHTNING_REFINEMENT_HP_PCT } from '../engine/modifiers';
import { CRIT_KNEE, CRIT_MULT } from '../engine/stats';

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
      ['Soul defence', 'Your defence against blows to the soul.'],
      ['Attack interval', 'The seconds between your plain strikes. Lower is faster. Attack speed shortens it.'],
      ['Crit chance', `The chance a blow is a crit, which does ${CRIT_MULT}× damage. Points past ${CRIT_KNEE}% count half, and what still passes 100% adds to crit damage instead.`],
      ['Lifesteal', 'The share of the damage you deal that comes back as vitality.'],
      ['Sword intent, blood qi and the like', 'Each martial path\'s own resource, spent by its strongest techniques.'],
    ],
  },
  {
    title: 'How a blow is worked out',
    rows: [
      ['Defence', 'A share of the blow is taken off, up to 75%. More defence always helps, by less and less. The higher the defender\'s realm, the more defence it takes to reach the same share.'],
      ['Realm', 'Each realm you stand above a foe makes your blows 1.25 times as strong, up to three realms (nearly double). Each realm below divides them the same way.'],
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
  // How the two numbers players ask about most are worked out (a player's summary of the Discord,
  // 2026-11-24). Written from cultivationRate in engine/systems/cultivation.ts and powerOf in
  // engine/systems/power.ts; your own figures for each part are in the game, where these say.
  {
    title: 'How cultivation speed is worked out',
    rows: [
      ['The sum', 'Your realm\'s base rate, multiplied by each part below in turn. The Cultivation page\'s "Cultivation speed breakdown" lists your own figure for every part.'],
      ['Spirit root', `Two parts that multiply. A stage takes ${ROOT_TIME.map((t) => `×${t}`).join(', ')} as long with one to ${ROOT_TIME.length} elements, so a single root is fastest. Purity gives ×(0.5 + purity ÷ 100): 50 is even, 100 is half again.`],
      ['Manual and fit', 'Your cultivation manual has its own multiplier, and how well its elements match your root multiplies again. A manual that needs an element your root lacks runs at under half speed.'],
      ['Abode', 'How thick the qi is where you cultivate. A better abode, and later a cave heaven, multiplies it.'],
      ['Bonuses', 'Everything that says "+% cultivation" (titles, pills, Daos, formations, the hour, the season, the era) adds into one pile, then the pile multiplies. The pile cannot fall below -90%.'],
      ['Layers', 'Past lives, killer moves, your vow, the wheel\'s turnings and realm trials do not join the pile: each multiplies the whole of it, so they stay worth their full share late in the game.'],
      ['The rest', 'Closed-door seclusion and Life Fire multiply on their own. Living past your lifespan halves it.'],
    ],
  },
  {
    title: 'How combat power is worked out',
    rows: [
      ['The sum', 'The square root of your damage times your toughness, then adjusted for accuracy and evasion. The Character page\'s Strength tab shows each part for you.'],
      ['Damage', 'Attack, raised by your crit chance times the extra a crit does, divided by your attack interval, so attacking faster counts as much as hitting harder.'],
      ['Toughness', 'Max vitality divided by the share of a body blow that gets through your defence. In the usual armour of your realm (about twice its own defence, twelve times from Dao Ancestor) your vitality counts four times over. More armour than that counts it more, and less counts it fewer.'],
      ['Speed of hand and foot', 'Your accuracy and evasion against what is usual for your realm, averaged. Your power is multiplied by its square root: ×1 at the usual, and never less than ×0.5.'],
      ['What that means', 'Double your attack or your vitality and your power rises by about two fifths; double both and it doubles. It counts basic attacks against a foe of your own realm, so elements, arts and the realm between you can still tip a real fight.'],
    ],
  },
  {
    title: 'Fortune and the rest',
    rows: [
      ['Luck', `Tilts luck checks, and rare finds and drops. 50 is plain luck. A day's fortune moves it up or down. Born under 50, you cultivate ${MISFORTUNE_PER_POINT}% faster for every point short of it.`],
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
