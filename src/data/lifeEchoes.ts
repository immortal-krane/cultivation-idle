import type { OpportunityDef } from './opportunities';

/**
 * Echoes of past lives (roadmap stage 46, release 2): what an earlier life left in the world, met
 * again in a later one. A weapon that earned a name lies where it was buried; a disciple's family
 * still keeps their tablet; a sect still teaches the art you were best at. Each is met once.
 *
 * They arrive as opportunities, only while an echo of their kind waits (systems/lifeEchoes.ts).
 * Words in braces are filled from the echo: {pastName}, {pastLife} ("your third life"), {weapon},
 * {weaponKind}, {disciple}, {line} (the family name) and {art}.
 */

/** An echo's encounter is this much likelier than an ordinary one of the same weight. */
export const ECHO_WEIGHT = 12;

/** The share of an art's old mastery the hands remember when it is met again. */
export const ART_REMEMBERED = 0.25;

/** At most this many echoes are kept waiting; the oldest go first. */
export const ECHOES_KEPT = 30;

/** Disciples whose families are remembered, per life: the closest. */
export const LINES_PER_LIFE = 2;

/** A disciple needs this much closeness for their family to keep your name. */
export const LINE_MIN_CLOSENESS = 40;

/** An art must have been cast this often to still be taught in your name. */
export const ART_MIN_USES = 500;

/** A family's gift, in spirit stones at realm 0 (scaled like any encounter's). */
export const LINE_GIFT_STONES = 80;

export const ECHO_OPPORTUNITIES: OpportunityDef[] = [
  {
    id: 'echoHeirloom', title: 'A Blade You Have Held', icon: '🗡️', sources: ['explore', 'combat'], minRealm: 2, weight: ECHO_WEIGHT, echo: 'heirloom',
    text:
      'A tomb by the road has fallen in, and across the stone bier inside lies a {weaponKind} under the dust of a lifetime. You know its weight before you touch it: {weapon}, which {pastName} carried in {pastLife}.',
    choices: [
      {
        id: 'take', label: 'Take it up again',
        success: { text: 'It comes to your hand as if it had only been set down. Its edge is for this realm now; its name is the old one.', echo: 'heirloom' },
      },
      {
        id: 'leave', label: 'Leave it to the dead who kept it',
        success: { text: 'You bow to the bier and leave it where it lies. Something in you is steadier for having let it rest.', daoHeart: 3, insight: { dao: 'highest', amount: 30 } },
      },
    ],
  },
  {
    id: 'echoLine', title: 'Of the {line} Line', icon: '🏮', sources: ['meditate', 'explore'], minRealm: 3, weight: ECHO_WEIGHT, echo: 'line',
    text:
      'A young cultivator stops you on the road and bows far too low. Their family keeps a tablet to {disciple}, who was taught by {pastName} in {pastLife}, and the teaching is still told at the New Year. They know your face from a painting in the ancestral hall.',
    choices: [
      {
        id: 'teach', label: 'Teach them, as {disciple} was taught',
        success: { text: 'They will be waiting at your door among those who hope to be your disciples. The family sends a little with them.', echo: 'line', stones: LINE_GIFT_STONES / 2 },
      },
      {
        id: 'gift', label: 'Accept the family’s thanks',
        success: { text: 'The family presses a purse on you, and a notebook in {disciple}’s hand that is mostly your own words written down.', stones: LINE_GIFT_STONES, insight: { dao: 'fated', amount: 40 } },
      },
    ],
  },
  {
    id: 'echoArt', title: 'Still Taught', icon: '📜', sources: ['meditate', 'explore', 'combat'], minRealm: 2, weight: ECHO_WEIGHT, echo: 'art',
    text:
      'In a sect courtyard, rows of disciples drill {art}, and their instructor calls each form as {pastName} first taught it in {pastLife}. Their form is close. Not quite right.',
    choices: [
      {
        id: 'watch', label: 'Watch one round',
        success: { text: 'One round is enough. Your hands remember the rest, whether or not you know the art yet in this life.', echo: 'art' },
      },
      {
        id: 'correct', label: 'Step in and correct the wrist',
        success: { text: 'You fix the turn of the wrist without a word. The instructor stares, then bows to you as to an ancestor.', daoHeart: 4, karma: 3, insight: { dao: 'highest', amount: 50 } },
      },
    ],
  },
];
