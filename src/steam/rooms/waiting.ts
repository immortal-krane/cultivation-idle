// DRAFTS: what has been written for the ordinary houses since the owner said yes to them (docs/world-plan/finish/WORDS.md). The kinds
// themselves are in the game, so a new button in uses.ts would go out with them unread. It stands here instead, and is laid over its
// house once its name is in APPROVED_ADDED. NOTHING OF THE GAME MAY IMPORT THIS FILE.
import type { GroundDef, LenderDef, LibraryDef, WritingDef } from '../../data/steamWorks';
import type { Ask } from '../spots/types';
import { DEF_LISTS, type Defs } from '../works/types';
import type { RoomAct, RoomKind, RoomKindId } from './types';

/** What the owner has read and said yes to, by its name in ADDED. */
export const APPROVED_ADDED: string[] = [];

/** `at`: the kind of house, the thing in it, and the button that comes last on its page. */
export interface Added { id: string; at: [kind: RoomKindId, thing: string, act: RoomAct][]; defs?: Partial<Defs> }

const STRANGER = 3, TEA = 6;
const lesson = (name: string, minutes: number, hint: string, says: string, when?: Ask[]): GroundDef<Ask>['depths'][number] => ({ name, minutes, hint, says, ...(when ? { when } : {}) });

const papers: WritingDef[] = [
  { id: 'house.wellCase', place: '', kind: 'records', title: 'The Case of the Moved Well', by: 'three clerks, one after another', study: { hours: 3, says: 'You shut the file, and find that you are on the side of the well.' }, pages: [
    'The widow Pei complains that her neighbour has moved the well. The clerk writes that a well cannot be moved. The widow answers that this is what she had thought too. The clerk goes to look. The well stands on the neighbour’s side of the wall. Nobody can say that it ever stood anywhere else, except for everybody.',
    'The second clerk has the wall measured. The wall is where it was. He has the well measured, and the well is as deep as it was. Then he asks for the road to be measured. It is four paces narrower than it says in the book. He goes home early that day, and in the morning asks to be moved to another town.',
    'The third clerk talks to the neighbour’s old mother, whom nobody had asked. “We did not move the well,” she says. “We moved the wall, and then the road, a hand’s breadth every spring. My husband was a patient man.” Judgement: the wall goes back. It may take as long over it as it did coming.',
  ] },
  { id: 'house.nightList', place: '', kind: 'records', title: 'Seen by the Night Watch', by: 'whoever had the lamp', study: { hours: 3, says: 'You have read it to the end. You will look up at windows from now on.' }, pages: [
    'Second watch. A light in the granary. It was the granary man, who counts better at night. Third watch. A light in the granary. It was not the granary man. Fourth watch. No light in the granary, and no cheese either.',
    'A cultivator on the roof of the pawnshop, sitting, with his eyes shut. Asked him to come down. He said: in a moment. Written down at the first watch. Still there at the fifth. Written down in spring. Still there in autumn, with a bird. We go round quietly there now.',
    'Somebody knocked at the gate from outside and wished to be let in. The guard asked for the name. It was the name of the guard. He did not open. He asked what the other had had for supper, and it was right. He did not open. In the morning there were footmarks up to the gate, and none going away.',
  ] },
];
const shelf: LibraryDef<Ask> = {
  id: 'house.closedShelf', place: '', name: 'The closed shelf',
  says: 'It is behind the clerk, and has a curtain in front of it. The curtain is thinner than he thinks.', floors: [
    { name: 'Before the curtain', books: [], shelves: ['travel'] },
    { name: 'Behind the curtain', books: papers.map((x) => x.id), when: [{ lent: 'house.shelfPermit' }], shut: 'It says “With a permit” on a card. Permits are given out at this same table, two steps to the left.' },
  ],
};
const permits: LenderDef = {
  id: 'house.permits', place: '', name: 'Permits', says: 'The clerk has a drawer for permits, a drawer for refusals, and a drawer for his lunch. He opens the first one, looks into it, and shuts it again. That is part of it.',
  late: '“It has run out,” says the clerk. He holds it up to the window, so that you can see that it has run out.', things: [
    { id: 'house.shelfPermit', name: 'A permit for the closed shelf', says: 'A slip of paper with your name on it, spelled almost right, and three stamps. The third stamp says that the first two are real.', days: 5, back: 'He puts a stamp on it which says that it has been stamped, and lays it into a box with a great many others.' },
  ],
};
const grounds: GroundDef<Ask>[] = [
  { id: 'house.arrayLesson', place: '', name: 'The hour with the flag woman', dao: 'balance', kind: 'formation', says: 'She used to lay out arrays for a sect, and now does it for the market, so that the rain runs off. She says that it is the same work, and that the market says thank you.', depths: [
    lesson('Nine stones on a table', 5, 'She pushes nine small stones over to you, and waits.', 'You lay them out as you have seen it done. She takes one away, and nothing changes. She takes another one away, and nothing changes. “So what were those two doing?” she asks. You had put them there because there were nine.'),
    lesson('The one that is not there', 10, '“You have to be able to feel qi stand still,” she says. “Come back when you have refined some of your own.”', 'This time there are eight, and she asks where the ninth would go. You look for a long time at the gap. Then you look at everything else, and it is all leaning toward one place at the edge of the table, where there is a cup. “Yes,” she says, and drinks from it.', [{ realm: 1 }]),
  ] },
  { id: 'house.brushLesson', place: '', name: 'The hour with the letter writer', dao: 'truth', kind: 'dao', says: 'He writes other people’s letters in the mornings and talismans in the afternoons. In the evenings he teaches. By then, he says, his hand is too tired to show off.', depths: [
    lesson('One stroke', 5, 'He lays a brush down in front of you, and no paper.', 'You are to draw one stroke in the air, from left to right. You draw it. “And where did it begin?” he asks. You show him. “No,” he says. “It began when you breathed in. Everybody can see that but you.” You draw it again until it begins where you say it does.'),
    lesson('One stroke, with ink', 10, '“Ink costs money,” he says. “First refine your qi. Then the paper will hold still for you.”', 'It is a good stroke. He looks at it for as long as it takes to dry. Then he turns the paper round, and from that side one can see where you were afraid that it would run. “That is where it would burn through,” he says. He keeps the sheet. He writes a shopping list on the back.', [{ realm: 1 }]),
  ] },
];

export const ADDED: Added[] = [
  { id: 'furnaceForHire', at: [['herbs', 'furnace', { is: 'hire', craft: 'alchemy', beds: 3, until: TEA, label: 'Hire the furnace for a day' }]] },
  { id: 'viewingTheSale', at: [['auction', 'boxes', { is: 'viewing', eye: 'house.lots', label: 'Go round the lots of this sale' }]] },
  { id: 'permit', defs: { writings: papers, libraries: [shelf], lenders: [permits] }, at: [
    ['office', 'records', { is: 'use', label: 'Ask for a permit', work: { is: 'borrow', lender: 'house.permits' }, wants: { known: STRANGER, not: 'For a permit one needs two people who know one. The clerk counts as one. He does not know you.' } }],
    ['office', 'records', { is: 'use', label: 'Go to the closed shelf', work: { is: 'library', library: 'house.closedShelf' } }],
  ] },
  { id: 'craftLessons', defs: { grounds }, at: [
    ['hall', 'exam', { is: 'use', label: 'Sit down with the flag woman', work: { is: 'dwell', ground: 'house.arrayLesson' } }],
    ['hall', 'exam', { is: 'use', label: 'Sit down with the letter writer', work: { is: 'dwell', ground: 'house.brushLesson' } }],
  ] },
];

/** The houses with what has been added to them, as far as there is a yes to it. */
export function withAdded(kinds: RoomKind[], yes: string[] = APPROVED_ADDED): RoomKind[] {
  const more = ADDED.filter((a) => yes.includes(a.id)).flatMap((a) => a.at);
  return more.length ? kinds.map((k) => ({ ...k, things: k.things.map((x) => { const own = more.filter(([kind, thing]) => kind === k.id && thing === x.id); return own.length ? { ...x, does: [...(x.does ?? []), ...own.map(([, , act]) => act)] } : x; }) })) : kinds;
}
/** What those lead to. */
export function addedDefs(yes: string[] = APPROVED_ADDED): Partial<Defs> {
  const out: Partial<Record<string, unknown[]>> = {};
  for (const a of ADDED.filter((x) => yes.includes(x.id))) for (const k of DEF_LISTS) if (a.defs?.[k]) (out[k] ??= []).push(...a.defs[k]);
  return out as Partial<Defs>;
}
