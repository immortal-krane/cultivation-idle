/**
 * The game's own words, explained where they appear (the roadmap's help on hover; ui/Term.tsx). A
 * player meets "bottleneck" or "turbulence" long before they read the Guide, so the word itself
 * says what it means. Plain sentences, one or two each: the Guide has the rest.
 */
export const GLOSSARY = {
  qiPurity: {
    term: 'Qi Purity',
    text: 'How clean your qi is. Higher purity makes a better foundation, core and soul when you break through. It is capped by your realm and raised by pills, meridians and some Daos.',
  },
  turbulence: {
    term: 'Turbulence',
    text: 'Unsettled qi from pushing too hard. High turbulence makes breakthroughs riskier and can turn into a qi deviation. It calms over time, faster in seclusion or with a master’s guidance.',
  },
  bottleneck: {
    term: 'Bottleneck',
    text: 'A Dao full at its level. It learns nothing more until you break through on the Dao page, and some levels wait for a higher realm before they open.',
  },
  daoHeart: {
    term: 'Dao Heart',
    text: 'Your resolve. It helps every breakthrough, trial and heart demon, and is shaken by broken vows, leaving a master and breaking a seclusion early.',
  },
  karma: {
    term: 'Karma',
    text: 'The weight of your deeds, from demonic to righteous. It decides which sects will take you and how hard heaven’s tribulation strikes.',
  },
  contribution: {
    term: 'Contribution',
    text: 'What your sect owes you for missions and service. Spend it in the treasury and the pavilion, and earn enough of it to rise in rank.',
  },
  comprehension: {
    term: 'Comprehension',
    text: 'How well you know a recipe, built by doing it. At 50 it is mastered and made two at a time.',
  },
} as const;

export type GlossaryKey = keyof typeof GLOSSARY;
