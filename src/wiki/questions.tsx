import { useContext } from 'react';
import { InGame } from './inGame';
import { LEDGER_HOURS } from '../engine/state';
import { MAX_WORKERS } from '../data/puppets';
import { REALMS } from '../data/realms';
import { UPPER_ENTRANCE_RANK, SECT_RANKS, UPPER_SECTS } from '../data/sects';
import { UNLOCKS } from '../data/unlocks';
import { UPPER_OPENS } from '../data/upperMap';
import { WANTED_PRICE_MULT } from '../engine/systems/treasureLeads';

/**
 * The questions players ask (the Discord, 2026-11): each answered where they play, in a line or
 * two, with the page to go to. The new-player pass found the game's buttons mostly say why they
 * cannot be pressed; what players were missing was where things are and how they fit together.
 */
const QUESTIONS: { q: string; a: () => string }[] = [
  {
    q: 'How do I tame beasts?',
    a: () =>
      `Beast Taming opens as a profession (${UNLOCKS.find((u) => u.key === 'skill:beastTaming')?.requirement ?? 'at a realm'}). Build a Beast Pen in your Cave Abode: it is near the bottom of the rooms. Beasts drop eggs when you hunt them; put an egg in an incubator, and once it hatches set the beast as a companion to fight beside you. A spare can be bound into one of its own kind.`,
  },
  {
    q: 'Why can’t I put a technique I know on my belt?',
    a: () =>
      'A technique asks its own level on its path, and some a realm too. Scrolls, the Scripture Pavilion and a past life’s Remembered Arts can teach one before you reach it. Those wait on your belt tab under “Known, Not Yet Within Reach”, each saying what it needs, and can be belted the moment you get there.',
  },
  {
    q: 'Can I have two meals at once?',
    a: () => 'No: one dish or cup holds at a time, and a second takes the place of the first. The chronicle says when it does.',
  },
  {
    q: 'Does a better quality craft give more experience?',
    a: () => 'No. Experience is set by the recipe, whatever comes out of it; only a spoiled batch gives less. Quality is for what you make.',
  },
  {
    q: 'Is there a downside to levelling many Daos?',
    a: () => 'None. The Daos you have not chosen still learn from everything you do, and every level helps.',
  },
  {
    q: 'Do I lose my Daos when I reincarnate?',
    a: () => 'No. Your Dao levels and your ability slots are kept. What you understood wakes as your realm rises, each level one realm later than it could first be learned.',
  },
  {
    q: 'Does each new life get faster?',
    a: () => 'Yes. A life that reaches Core Formation, and comes within one realm of your furthest, turns the wheel: 4% more cultivation and skill XP in every later life, up to 40%. From your third life you choose an Echo at each birth, and from your fifth you can swear a Vow, a hardship for one life that pays more imprints if that life reaches your furthest realm.',
  },
  {
    q: 'What are realm trials?',
    a: () => 'From Core Formation to Dao Ancestor each realm has a trial of three tasks on the Cultivation page. Each one passed adds 2% cultivation for that life and 6 Dao Imprints when it ends. The trials of Spirit Severing and Earth Immortal each make room for another natal treasure.',
  },
  {
    q: 'How do sect halls grow?',
    a: () => 'Each member can give three gifts of spirit stones a day. Gifts raise the hall, up to level 10, and every level gives every member a small bonus. Meeting the weekly goal pays each member and raises the hall further. The founder can enter the sect in next week\'s war: one strike a day from each member, and the sect with more points at the end of the week wins.',
  },
  {
    q: 'Where did my spirit stones go?',
    a: () => `The Records tab on the Character page keeps a ledger of the last ${LEDGER_HOURS} hours: every stone in and out, by where it came from or went.`,
  },
  {
    q: 'Do my puppets work while I am away, or in seclusion?',
    a: () => `Yes, both. The Puppet Workshop holds up to ${MAX_WORKERS} workers once it is fully built and your spiritual sense has grown.`,
  },
  {
    q: 'How do I find one treasure in particular?',
    a: () => `On the Treasures page, mark the treasures you are looking for. Every lead then points to one of them, at ${WANTED_PRICE_MULT} times a chance lead's price.`,
  },
  {
    q: 'Is there a faster way to travel?',
    a: () => 'Every place’s sheet on the World map has a teleportation array, which takes you there at once for spirit stones. You do not have to have been there, though a place you have never seen costs twice as much.',
  },
  {
    q: 'How do I reach the Upper Lands, and what happens to my sect?',
    a: () =>
      `At ${REALMS[UPPER_OPENS].name}, climb the long stair from the Cloudpiercer Peaks. ${UPPER_SECTS.length} sects stand up there and take in a cultivator who has come up at the rank of ${SECT_RANKS[UPPER_ENTRANCE_RANK].name} or higher. A member of an old sect may leave it with its blessing once there, without losing karma.`,
  },
  {
    q: 'Can I move my clan’s seat?',
    a: () => 'Yes, from the Clan page, for spirit stones, once no caravan is on the road.',
  },
];

export function Questions() {
  const inGame = useContext(InGame);
  return (
    <>
      <p className="wiki-lede">
        What players ask most, answered briefly.{inGame ? '' : ' Each answer names the page in the game where the thing lives.'}
      </p>
      {QUESTIONS.map(({ q, a }) => (
        <section key={q}>
          {/* Each question sits right under the page title, so it is a second-level heading (an h3
              here skipped a level for screen readers); it keeps the smaller look (content.css). */}
          <h2 className="wiki-q">{q}</h2>
          <p>{a()}</p>
        </section>
      ))}
    </>
  );
}
