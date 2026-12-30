// DRAFTS: what has been written for the ordinary houses since the owner said yes to them (docs/world-plan/finish/WORDS.md). The kinds
// themselves are in the game, so a new button in uses.ts would go out with them unread. It stands here instead, and is laid over its
// house once its name is in APPROVED_ADDED. NOTHING OF THE GAME MAY IMPORT THIS FILE.
import type { Goods, GroundDef, LenderDef, LibraryDef, MadeDef, MakerDef, WritingDef } from '../../data/steamWorks';
import type { Ask } from '../spots/types';
import { DEF_LISTS, type Defs } from '../works/types';
import { MORE } from './waitingMore';
import type { RoomAct, RoomKind, RoomKindId } from './types';

/** What the owner has read and said yes to, by its name in ADDED. */
export const APPROVED_ADDED: string[] = ['merchantAtTable', 'supper', 'denBeasts', 'furnaceForHire', 'viewingTheSale', 'sideChambers', 'rareOre', 'bookStall', 'pledges', 'cavesApart', 'craftToCraft', 'seasonDishes', 'elderHour', 'teaQuestion', 'shrineBlessing', 'craftLessons', 'permit', 'plays'];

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

const PLAYS: Extract<RoomAct, { is: 'play' }>['plays'] = {
  spring: { title: 'The Matchmaker’s Umbrella', acts: [
    'First act. A matchmaker has two umbrellas and three couples. It rains from the first word to the last, out of a watering can, and the boy who holds the can has a cold. She lends the first umbrella to a young man, and tells him to give it back to the girl in green. There are two girls in green. The whole house can see it but he cannot, and they tell him so, loudly.',
    'Second act. He has given it to the wrong one. She has an uncle with a drum, and whenever anybody lies the uncle beats it. Nobody has told him to stop at the end of a scene. The matchmaker says that she has never made a mistake in her life. The drum. She says that she has made one. Silence. An old woman in the first row is laughing so hard that somebody has to take her cup away.',
    'Third act. It stops raining, since the can is empty. Now nobody needs an umbrella, and they all have to look at each other. It turns out that the wrong one was the right one, and that the right one had come with the boy with the can. He puts it down and bows. He sneezes. It is the loudest applause of the evening.',
  ] },
  summer: { title: 'The General Who Could Not Sleep', acts: [
    'First act. A general has won every battle, and has not slept since the last one. He has a doctor brought, and a monk, and a singer. The doctor gives him a powder, the monk gives him advice, and the singer falls asleep in the middle of her own song. The general covers her with his coat. He sits beside her until it is light, and guards her. There is no joke in this. It gets quiet in the room.',
    'Second act. An old soldier comes to the gate and wants his boots. He lent them to somebody on the night before the battle, and he has walked barefoot ever since. The general says that all who were there are dead. “Yes,” says the soldier. “But who has my boots?” The actor who plays the general looks at his own feet, for quite long. One hears the kettle.',
    'Third act. He takes them off. They stand in the middle of the stage, with nobody in them, and the lamp is on them. The soldier puts them on and goes, and he makes no sound in them at all. The general lies down on the bare boards. The storyteller waits with the block of wood in his hand, and does not strike it. He puts it down. Everybody goes out on tiptoe.',
  ] },
  autumn: { title: 'Three Judges and One Goose', acts: [
    'First act. A goose is standing before the court. It is played by a very tall man who does not say a word all evening. A farmer says that it is his, because it follows him. A cook says that it is his, because he has paid for it. The first judge asks the goose. The goose looks at the first judge until he withdraws from the case.',
    'Second act. The second judge has the goose let go in the middle, to see to whom it will go. It goes to the judge. It sits down on his papers. He reads out the judgement standing, from memory, and it is a different one each time, because the goose is sitting on it. The farmer has begun to cry. The cook gives him his handkerchief, and it has a recipe on it.',
    'Third act. The third judge is a girl of nine, for all the others are ill. She asks the farmer what it is called. He tells her. She asks the cook what it is called. “Dinner,” says the cook. She says that this will do. The tall man bows, and lays an egg on the table. Nobody has ever found out where he keeps it.',
  ] },
  winter: { title: 'The Lamp at the Pass', acts: [
    'First act. Two brothers keep a lamp on a pass, one by day and one by night, and so they never see each other. They write on the wall. “Oil is low.” “Your soup was too salty.” “It snowed.” The one actor plays both. He turns his coat. By and by one forgets that he is only one.',
    'Second act. One evening it says on the wall: “I am not very well.” The other one writes: “Stay in bed. I will do yours too.” Now he keeps it by day and by night. He goes on writing, and goes on answering, in the other hand. The snow is paper, and comes down from a sieve. Somebody at the back says “Oh no”, not loudly.',
    'Third act. A traveller comes over the pass, half frozen, and says that he had seen two men by the lamp, from a long way below. “Two?” asks the brother. “Two,” says the traveller. The actor looks at the coat. He does not turn it. He hangs it up beside his own, and moves over a little on the bench. The lamp stays on when all the others are put out.',
  ] },
};
const talk: GroundDef<Ask>[] = [
  { id: 'house.teaQuestion', place: '', name: 'The question on the table', dao: 'wisdom', kind: 'dao', says: 'Four of them come here every day, and put a question under the teapot. Whoever lifts the pot has to begin. They have left the chair by the wall free, and are looking at you.', depths: [
    lesson('Whether the river is the same', 5, 'The question is an old one, they say. But you have not answered it yet.', '“It is the same river,” says the first. “It is other water,” says the second. The third says that it is the same argument, at any rate. You say that somebody had to give it a name, and that he had surely not got his feet wet. They write it down. The fourth pays for your tea.'),
    lesson('What the cup is for', 10, '“This one wants somebody who has qi to hold still with,” says the second. “Otherwise one only talks.”', 'Is a cup for holding tea or for giving it up? You argue for an hour. You have been holding yours all that time, and it is cold, and you have not drunk any. The third points at it. Nobody says anything more. You drink it cold, and it is quite a good answer.', [{ realm: 1 }]),
    lesson('Who is asking', 15, 'They look at each other. “After your Foundation,” they say. “It has made people stand up and go home.”', 'There is nothing on the slip. They have been putting an empty one under the pot for years, and each time it was for somebody new. You turn it over. You turn it back. “Well?” asks the first. You find that you had begun to answer a while ago, and that it was not they who had asked.', [{ realm: 2 }]),
  ] },
  { id: 'house.elderHour', place: '', name: 'The hour with the elder', dao: 'order', kind: 'dao', says: 'An elder comes through at some time of the day, walks along the row, and stops behind one of you. One does not look round. One knows by the slippers who it is.', depths: [
    lesson('How you sit', 5, 'The slippers have gone past you. Sit down properly, and wait.', 'Two fingers push you between the shoulders, not hard. You had been leaning for years toward something that is not there. “So,” says the voice over you. “Now you are sitting. Before that you were waiting to get up.” The slippers go on. One of them squeaks.'),
    lesson('How you breathe', 10, '“You breathe like somebody who is running from it,” says the voice. “Refine your qi. Then I will come back.”', 'You are told to breathe in and leave the breath alone. You leave it alone. It is much longer than you had thought, and it goes to places where you had not been for some time. “I was forty before anybody told me that,” says the elder. “I was very angry.”', [{ realm: 1 }]),
    lesson('How you stop', 15, '“That is for people with a Foundation,” says the elder. “Whoever stops without one falls over.”', 'The elder sits down on the mat beside yours. You hear knees. For the whole hour nothing at all is said, and at the end you both get up at the same moment, and nobody had given a sign. “There,” says the elder. The slippers go off down the hall. Now both of them squeak.', [{ realm: 2 }]),
  ] },
];
const SUPPER: Extract<RoomAct, { is: 'meal' }>['says'] = [
  'There is one bowl more on the table than there was a moment ago, and nobody has seen who put it there. You get the fish’s cheek. The grandmother watches you until you have eaten it, and then talks to you for the first time.',
  'There are dumplings, and one of them has a coin in it. Everybody knows which one, because the smallest has made it, and it is the size of a fist. It is put before you. She holds her breath.',
  'They argue about whether the soup needs salt. You are asked, since you have been about in the world. You say that it is good. “There,” says the man. “There,” says the woman. They had not been of the same opinion.',
  'Tonight there is not very much. They say that they have all eaten already, all at once, and a little too fast. You find that you are not very hungry either. In the end everybody has half, and it is the best evening of the month.',
  'The uncle tells the one about the bridge. The children say each sentence with him, without a sound, and roll their eyes. At the end he forgets the last line. It is quite quiet. Then you say it, and he embraces you.',
];
const supper = (label: string): RoomAct => ({ is: 'meal', label, hours: [17, 21], early: 'They eat when it gets dark. Come between five and nine in the evening. They say that they will wait, and they will not.', had: 'You have eaten with a family here today. Nobody can eat two suppers, though it has been tried.', says: SUPPER, wants: { known: TEA, not: 'It smells of supper. They are very friendly, and stand in the door so that you cannot see the table. They would have to know you better, or have cooked more.' } });

const made = (what: string, n: number, hours: number, ...uses: Goods): MadeDef => ({ what, n, hours, uses });
const maker = (id: string, name: string, says: string, done: string, ...makes: MadeDef[]): MakerDef => ({ id: `house.${id}`, place: '', name, says, done, makes });
const inSpring = maker('springPot', 'The spring pot', '“When the snow is off the ginseng, it is awake and in a bad temper,” says the cook. “That is when it does you good.”', 'There is a lid on it, and a stone on the lid. “It wants to get out,” she says.', made('jade_ginseng_soup', 1, 3, ['beast_meat', 3], ['jade_ginseng', 1], ['spirit_rice', 2]));
const inSummer = maker('summerBasket', 'The summer basket', '“Fish, in this heat, goes from the water into the steam,” says the cook. “In between I do not even want to know its name.”', 'It is lying on a lotus leaf, and looks surprised.', made('dish_lake', 2, 2, ['willow_perch', 3], ['moon_koi', 1]));
const inAutumn = maker('autumnPan', 'The autumn pan', '“In autumn the eels are fat, and think that nobody has noticed,” says the cook.', 'It is black, and shines, and there are two portions. She says that this is so that you do not have to share.', made('dish_marsh', 2, 3, ['mud_eel', 3], ['venomfin', 1]));
const inWinter = maker('winterPot', 'The winter pot', '“This one I only make when I can see my own breath,” says the cook. “In summer people have cried over it.”', 'You carry it under your coat. Two dogs go with you, and a child.', made('ember_hotpot', 1, 4, ['ember_ginseng', 1], ['beast_meat', 3], ['bloodvine', 2]));
const forSmiths = maker('smithToSmith', 'From one smith to another', 'He looks at your hands and turns them over, and finds the burn that all of them have. “Then I need not explain to you why it takes so long,” he says.', '“You would have done the edge differently,” he says. “I know. So would I, at your age.”',
  made('jade_hammer', 1, 12, ['spirit_jade', 6], ['ironwood', 3]), made('jade_knife', 1, 10, ['spirit_jade', 5], ['ironwood', 2]), made('jade_wok', 1, 14, ['spirit_jade', 8], ['iron_ore', 8]));
const forAlchemists = maker('overTheFurnace', 'What two can watch', '“It has to be watched for half a day,” says the herbalist, “and by somebody who knows what to be afraid of. You do. Then one of us can go and eat.”', 'It is labelled with only one word, since you know the rest.',
  made('flesh_tempering_bath', 1, 10, ['bloodvine', 8], ['earth_marrow_root', 4], ['beast_core_2', 1]), made('soul_nourishing_pill', 1, 12, ['soul_essence', 3], ['frost_orchid', 1]));
const SEASONAL = [['spring', inSpring, 'Order from the spring pot'], ['summer', inSummer, 'Order from the summer basket'], ['autumn', inAutumn, 'Order from the autumn pan'], ['winter', inWinter, 'Order from the winter pot']] as const;
const CAVES: [uses: string[], label: string, says: string][] = [
  [['mine'], 'Sit where the miners ate', 'There is a row of flat stones, and each has been sat smooth by somebody else. The one at the end is a small one. Nobody has put anything on it.'],
  [['hermit'], 'Sit where the hermit sat', 'You sit down, and see at once why it was here. Through the crack there is one star, and it is exactly in the middle.'],
  [['den'], 'Sit down with your back to the wall', 'You sit so that you can see the way in. After a time you notice that the heap in the corner has been laid so that one can see it from there too.'],
  [['tomb'], 'Sit with whoever lies here', 'You sit down on the side where there is room. It is not an unfriendly silence. It is that of somebody who has all the time that there is.'],
  [['ruin'], 'Sit down in what was a room', 'There was a door there, and a window there, and you have sat down where the table was. You move a little, out of the way of people carrying dishes.'],
];

const bookStall: LibraryDef<Ask> = {
  id: 'house.bookStall', place: '', name: 'Books, copied fair', sells: 12,
  says: 'They stand between the good paper and the wrapping paper, and he does not say which they are nearer to. You may read as long as you like. He has seen people stand here through a whole winter.',
  floors: [{ name: 'The plank', books: ['house.wetEvening', 'house.poorHerbs', 'house.untilHerbalist', 'house.oldHands', 'house.stairAndFerry', 'house.lookingAtYou', 'house.sixHouses', 'house.battleTwice'] }],
};

export const ADDED: Added[] = [
  ...MORE,
  { id: 'bookStall', defs: { libraries: [bookStall] }, at: [['paperShop', 'ropes', { is: 'use', label: 'Look at the books he sells', work: { is: 'library', library: bookStall.id } }]] },
  { id: 'pledges', at: [['antiques', 'counter', { is: 'use', label: 'Leave something as a pledge', work: { is: 'pledge' } }]] },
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
  { id: 'seasonDishes', defs: { makers: [inSpring, inSummer, inAutumn, inWinter] }, at: SEASONAL.map(([season, m, label]) => ['stall', 'counter', { is: 'use', label, uses: ['stallSteamers'], season, work: { is: 'order', maker: m.id } }]) },
  { id: 'craftToCraft', defs: { makers: [forSmiths, forAlchemists] }, at: [
    ['smithy', 'counter', { is: 'use', label: 'Talk to the smith as a smith', work: { is: 'order', maker: forSmiths.id }, wants: { skill: { id: 'forging', level: 30 }, not: 'The smith looks at your hands. “Come back when they have been in it for longer,” he says. He means forging, level 30.' } }],
    ['herbs', 'counter', { is: 'use', label: 'Offer to watch the pot in turns', work: { is: 'order', maker: forAlchemists.id }, wants: { skill: { id: 'alchemy', level: 36 }, not: 'It is something that must not be left alone with a beginner. She would want alchemy of level 36, and says so quite kindly.' } }],
  ] },
  { id: 'cavesApart', at: CAVES.map(([uses, label, says]) => ['cavern', 'mat', { is: 'sit', label, uses, says }]) },
  { id: 'supper', at: [['home', 'door', supper('Stay to supper')], ['farm', 'table', supper('Stay to supper')]] },
  { id: 'plays', at: [['teahouse', 'stage', { is: 'play', label: 'Watch the piece that is being given', plays: PLAYS }]] },
  { id: 'teaQuestion', defs: { grounds: [talk[0]] }, at: [['teahouse', 'tea', { is: 'use', label: 'Take the chair by the wall', work: { is: 'dwell', ground: 'house.teaQuestion' } }]] },
  { id: 'shrineBlessing', at: [
    ['shrine', 'figure', { is: 'bless', lands: ['willowmere', 'blackwindMarsh', 'thousandIsles', 'leviathanCoast', 'ghostlightFens'], label: 'Ask for a blessing', name: 'Dry Feet', says: 'You ask the one who minds the water. The attendant dips a finger in the bowl. “It does not keep the rain off,” the attendant says. “It only means that you will not mind it so much.”', end: 'A drop on your forehead. It runs down as far as your nose, and there you leave it, out of politeness.' }],
    ['shrine', 'figure', { is: 'bless', lands: ['azureFoothills', 'frostpeak', 'cloudpiercer', 'kunlun'], label: 'Ask for a blessing', name: 'A Following Wind', says: 'You ask the one who minds the wind. The attendant opens the small window behind the figure. “It is always open a crack,” the attendant says. “For you we open it properly.”', end: 'It smells of snow and of somebody’s washing. You breathe in, and for once it goes all the way down.' }],
    ['shrine', 'figure', { is: 'bless', lands: ['emberWastes', 'redDust', 'mirageSands'], label: 'Ask for a blessing', name: 'A Warm Stone', says: 'You ask the one who minds the hearth. The attendant takes a stone out of the ashes, tosses it from hand to hand, and holds it out to you.', end: 'You keep it in your sleeve. It is still warm when you have forgotten that you have it.' }],
    ['shrine', 'figure', { is: 'bless', lands: ['soulValley', 'fallenBattlefield'], label: 'Ask for a blessing', name: 'Good Company', says: 'You ask the one who minds the dead. The attendant asks whether you would like somebody to walk with you for a little. “You do not have to talk,” the attendant says. “They are glad to be out.”', end: 'On the way to the door you hold it open a moment longer than you need to. Something says thank you, or it is the hinge.' }],
    ['shrine', 'figure', { is: 'bless', lands: ['venomJungle', 'southernWilds'], label: 'Ask for a blessing', name: 'Something Green', says: 'You ask the one who minds the wood. The attendant looks you over, picks a leaf out of the pot beside the figure, and thinks about where to put it.', end: 'It goes behind your ear. An ant goes with it. The attendant says that the ant is not part of the blessing.' }],
  ] },
  { id: 'elderHour', defs: { grounds: [talk[1]] }, at: [['sect', 'mat', { is: 'use', label: 'Wait for the elder', work: { is: 'dwell', ground: 'house.elderHour' }, wants: { member: 0, not: 'The elder walks past you. The slippers do not even slow down. They stop only for people of the house.' } }]] },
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
