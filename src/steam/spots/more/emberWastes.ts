// DRAFTS: the second layer of the Scorched Ember Wastes (docs/world-plan/improve/HOW.md): its thirteen places, the Hundred Pills Valley and
// its five settlements. Nothing of the game may import this file.
import type { DepthDef, GroundDef, LotDef, MadeDef, Goods, Rung, SparWay } from '../../../data/steamWorks';
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';
import type { Ask } from '../types';

const L = 'emberWastes';
const PILLS = `${L}:pillTerraces`, VENTS = `${L}:emberVents`, TOMB = `${L}:salamandersEmberTomb`, GROTTO = `${L}:grottoDoor`;
const PAINTER = `${L}:ashPaintersHouse`, THROAT = `${L}:throat`, SNOW = `${L}:warmSnowHermitage`, CRANES = `${L}:ashCraneRookery`;
const MILE = `${L}:barefootMile`, FIRE = `${L}:ashenWanderersFire`, BATHS = `${L}:twinBasinBaths`, LEE = `${L}:leeward`, LIGHT = `${L}:falseLightShore`;
const PILL = `${L}:pill`;
const CINDER = `${L}:townCinderforge`, SLAG = `${L}:townSlagfoot`, COOL = `${L}:townCoolingFord`, HOOK = `${L}:townEmberhook`, SALT = `${L}:townSaltash`;

const at = (id: string, says: string, after?: number): Mark => ({ id, says, ...(after ? { after } : {}) });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const made = (what: string, n: number, hours: number, uses: Goods, bond?: number): MadeDef => ({ what, n, hours, uses, ...(bond ? { bond } : {}) });
const lot = (id: string, right: string, says: string, why: string): LotDef => ({ id, right, says, why });
const depth = (name: string, minutes: number, says: string, hint: string, when?: Ask[], topic?: string): DepthDef<Ask> => ({ name, minutes, says, hint, ...(when ? { when } : {}), ...(topic ? { topic } : {}) });
const rung = (name: string, who: string, edge: number, right: SparWay, tell: string, wins: string, loses: string, gives?: Rung['gives']): Rung => ({ name, who, edge, tell, right, wins, loses, ...(gives ? { gives } : {}) });
const ground = (id: string, name: string, dao: GroundDef<Ask>['dao'], kind: GroundDef<Ask>['kind'], says: string, ...depths: DepthDef<Ask>[]): GroundDef<Ask> => ({ id, place: id.slice(0, id.lastIndexOf('.')), name, dao, kind, says, depths });

export const MORE: More[] = [
  // ---- 362 and 388. The Pill Terraces: five terraces, a library of failures, and the brewing contest
  {
    id: PILLS,
    people: {
      gao: {
        lines: [{ says: 'First! With both eyebrows! I went round to the back of your furnace afterwards, to see what you had done wrong. I could not find it. I was up half the night.', when: [{ won: `${PILLS}.brewing` }] }],
        asks: [
          { id: 'five', ask: 'Why are there five terraces?', says: 'Heat goes up. So the herbs are at the bottom, where it is mild, then the furnaces, then the tasting hall, then the books. The infirmary is at the top. People ask why it is not nearer to the furnaces. It is. It is only a matter of how one arrives.' },
          { id: 'fourth', ask: 'Tell him why nobody uses the fourth', says: '“Who told you?” says Elder Gao Bai. “The BOOK told you? Somebody has read that book?” He sits down on Not This One, which is lit, and gets up again. “Then there are two of us,” he says. “Come on the evening watch. We can be careful together.”', when: [{ knows: `${PILLS}.terraceFire` }] },
        ],
        offers: [`${PILLS}.lids`], works: [{ is: 'contest', contest: `${PILLS}.brewing` }],
      },
      pei: {
        asks: [{ id: 'favourite', ask: 'Which of them is your favourite?', says: 'She looks along the beds, and lowers her voice. “One must not,” she says. Then she leads you to the far corner, to something small and brown that has never flowered. “Twenty-six years,” says Elder Pei. “It was the only rose that was left. I have not told Gao Bai. He would apologise to it, and it needs its rest.”', when: [{ bond: 'pei', of: 2 }] }],
        works: [{ is: 'gift', likes: ['spring_silt', 'dew_lotus', 'flame_lily'], says: '“For them?” says Elder Pei. She crumbles it, smells it, and shows it to the second bed before she puts it away. “They say thank you. The fourth says that it is about time.”' }],
      },
      huo: { lines: [{ says: 'You banked all thirty before the bell. I timed it, and then I timed it on the wall, so that the others can see it. I am the one with the chalk now. It is the first thing I have ever been in charge of.', when: [{ course: `${PILLS}.thirty`, tier: 3 }] }] },
    },
    things: {
      furnaces: { offers: [`${PILLS}.thirty`], works: [{ is: 'bench', craft: 'alchemy', label: 'Light one of the small furnaces' }, { is: 'records', courses: [`${PILLS}.thirty`], label: 'Read the chalk on the wall' }] },
      failed: { works: [{ is: 'library', library: `${PILLS}.failed`, label: 'Go in among the shelves' }] },
    },
    newPeople: [
      {
        id: 'buwen', by: 'failed', name: 'Ke Buwen', who: 'He keeps the failures. Fourteen of them are his own.', look: 'scholar', hours: [7, 22],
        lines: [
          { says: 'Everybody wants the book with the one that worked. We have not got it. We had it, and somebody took it out, and he was so pleased with himself that he never brought it back.' },
          { says: 'You are back! People do not come back. They read one, and laugh, and then they go home and do exactly that.', when: [{ met: 'buwen', days: 2 }] },
          { says: 'You sat down with the fourth, and read it to the end. I have put a ribbon in, where you stopped to breathe. It is on page two. It is the same with everybody.', when: [{ studied: `${PILLS}.fourthBook` }] },
        ],
      },
      {
        id: 'shi', by: 'furnaces', name: 'Old Hand Shi', who: 'He brews what other people order. He has never wanted to be an elder.', look: 'townsman', hours: [6, 20], works: [{ is: 'order', maker: `${PILLS}.shiOrders` }],
        lines: [
          { says: 'I make six pills. I make them on the ninth, and I make them on the tenth, and they are the same six. The clever ones up there make a new one every month, and then they come down to me for something against it.' },
          { says: 'Yours are the ones in the blue paper. I do not wrap everybody’s.', when: [{ met: 'shi', days: 3 }] },
        ],
      },
    ],
    libraries: [{
      id: `${PILLS}.failed`, place: PILLS, name: 'The library of failed recipes', keeper: 'buwen', lends: true,
      says: 'Four hundred years of people telling you what not to do. Most of the bindings are scorched along one edge, and one is a lid. A stair goes up at the back to a smaller room, and in the smaller room is a case with a grating.',
      floors: [
        { name: 'The shelves by the door', books: [`${PILLS}.lidsBook`, `${PILLS}.bangs`] },
        { name: 'The room at the back', books: [`${PILLS}.fourthBook`], when: [{ read: 'failed' }], shut: '“Have you read the one by the door?” says Ke Buwen. “One page will do. I do not let anybody in here who has not at least been warned.”' },
        { name: 'The case with the grating', books: [`${PILLS}.once`], when: [{ sect: 'hundredPills' }, { sectRank: 2 }], shut: 'A card hangs on the grating. “Recipes that worked once. Inner disciples of the valley, and with a bucket.”' },
      ],
    }],
    writings: [
      {
        id: `${PILLS}.lidsBook`, place: PILLS, title: 'On Lids', by: 'A furnace hand of the second terrace', kind: 'craft',
        pages: [
          'A lid has three things to say, and it says them all day long, and nobody listens because it is a lid. When it ticks, the pot is warming. That is good. When it hums, the pot is warm. That is good too, and now you may go and eat something, but not far.',
          'When it stops, people think that it has finished. It has not finished. It is holding its breath. I have known a man lean over at that moment to see what was the matter. He is well. He writes with the other hand now.',
          'So this is the whole of my art, and I have it from my uncle, who had it from a wall that he was thrown against. Do not go by the clock. Do not go by the colour. If the lid has been talking to you and leaves off in the middle of a word, get down.',
        ],
        study: { hours: 1, gives: { skill: 'alchemy' }, says: 'You find that you are listening to the lamp. It ticks. That is good.' },
      },
      {
        id: `${PILLS}.bangs`, place: PILLS, title: 'A Register of Bangs', by: 'Kept by many hands', kind: 'records',
        pages: [
          '“Spring. Second row. FLAT. Sounded like a dropped plank. One sleeve.” “Spring. Third row. Double. The second one was the lid coming down.” “Summer. No bangs for nine days. Everybody very nervous.” “Summer. Tenth day. Everybody much relieved.”',
          '“Autumn. ROUND. The first that anybody here has heard. No edges on it. The elder of the day took off his hat. Apprentice Gao Bai, in his second year. The rose garden is not to be mentioned.”',
          'Somebody has worked it all out at the back, by terraces and by the hour of the day. Most of them happen just before lunch. “They get hungry and open the fire,” it says. “It has nothing to do with alchemy at all.”',
        ],
        damaged: { pages: [1], mend: [['pressed_paper', 1], ['spirit_ink', 1]], says: 'Page two has been folded very small by somebody, more than once, and has come apart. There is a whole rose petal in it, quite brown.' },
      },
      {
        id: `${PILLS}.fourthBook`, place: PILLS, title: 'Why Nobody Uses the Fourth', by: 'Unsigned, and in Gao Bai’s hand', kind: 'craft',
        pages: [
          'There are five heats on this hill, one to a terrace. On the first a leaf dries. On the second a root gives up. On the third a pill comes together, and on the fifth it is hard. Every child here can say that. Ask them about the fourth and they say: we go through it quickly.',
          'On the fourth heat it looks finished. It is round, it shines, and it smells as it should. It is only holding itself together because you are looking at it. Take it out, and it will be dust in a week. Go on, and in a very little while it goes off. So one goes through it quickly.',
          'I stayed. I wished to see what it was doing. I gave it neither more nor less, and kept the fire as one keeps a bird in the hand, for two hours. It is not a heat for making anything. It is where the pill makes up its mind. If you can bear to wait there, you will never again have to guess at the fifth.',
          'It went off in the end. But that was because I sneezed.',
        ],
        study: { hours: 4, topic: `${PILLS}.terraceFire`, says: 'A fire can be fed, and it can be starved. You had not known that it could also be kept, like a promise. You read the last line again, and find that you have been holding your breath.' },
      },
      {
        id: `${PILLS}.once`, place: PILLS, title: 'Recipes That Worked Once', by: 'The elders, reluctantly', kind: 'craft', chained: true,
        pages: [
          '“For sleep. It worked. The patient woke after a year, very rested, and asked who all these people were.” “For courage. It worked. We should like it noted that courage is not the same thing as sense.” “For a cough. It worked. It also worked on the dog, the neighbour, and the neighbour’s door.”',
          'Each has its list of herbs, and after each list there is a line in red: what they did the second time, exactly as they had the first, and what came of it. “A smell.” “Nothing whatever.” “The roof.” They have looked for the difference for two hundred years. It was raining, one of them suggests.',
          'The last page is about the difference. “There was none,” it says. “We were surprised the first time, and so we watched it. The second time we knew what it would do.”',
        ],
        study: { hours: 6, gives: { skill: 'alchemy' }, says: 'You copy out nothing. It is not that kind of book. But you will look at the next one as though it had never been done before.' },
      },
    ],
    topics: [{ id: `${PILLS}.terraceFire`, place: PILLS, name: 'A fire kept for a pill', says: 'Five terraces, five heats, and nobody uses the fourth. It is where the pill makes up its mind.' }],
    makers: [{
      id: `${PILLS}.shiOrders`, place: PILLS, who: 'shi', name: 'What Old Hand Shi brews', says: 'He has a slate with six pills on it, and has never had to wipe it. “You bring what goes in,” says Old Hand Shi. “I bring the patience. If you want it sooner, go up the steps, they will do it sooner. The infirmary is up there as well.”',
      done: 'It is wrapped in a square of paper, folded so that it shuts by itself. On the outside he has written what it is, when to take it, and “not with tea”.',
      makes: [
        made('qi_gathering_pill', 1, 1, [['spirit_grass', 3]]), made('calm_qi_pill', 1, 3, [['spirit_grass', 2], ['dew_lotus', 2]]), made('vitality_pill', 2, 4, [['bloodvine', 2], ['dew_lotus', 2]]),
        made('burning_blood_pill', 1, 8, [['flame_lily', 2], ['blood_essence', 1]]), made('spirit_condensing_pill', 1, 6, [['jade_ginseng', 2], ['beast_core_1', 1]]), made('base_consolidation_pill', 1, 8, [['jade_ginseng', 1], ['spirit_jade', 1], ['dew_lotus', 2]]),
      ],
    }],
    contests: [{
      id: `${PILLS}.brewing`, place: PILLS, name: 'The brewing contest, for the certificate', on: { event: 'contestDay' }, by: { skill: 'alchemy' }, gives: { skill: 'alchemy' },
      says: 'The spoon is for the best explosion. But there is a first place as well, and a certificate, and thirty people who can brew. It is always the same pill. The elders judge what is on the plate, and Granny Ku judges the elders. What you know of alchemy counts for most of it, and what you decide on the day for the rest.',
      turns: [
        { says: 'The lilies lie on three trays, and one tray is yours if you are quick. The left one is the brightest red. In the middle they are dull, and the stalks snap. On the right they are very large, and there is ash in the cups.', options: [
          { id: 'left', label: 'The bright ones', by: -4, says: 'It comes off on your fingers. Somebody has wetted them, to have them look like that.' },
          { id: 'middle', label: 'The dull ones that snap', by: 12, says: 'A stalk that snaps was cut this morning. Elder Pei, going by, says “good morning” to your tray.' },
          { id: 'right', label: 'The large ones', by: 2, says: 'They are good lilies, once you have washed them. By then the others have lit their fires.' },
        ] },
        { says: 'Your furnace is number eleven. She heats slowly, and there is a queue of sparks at the door. Next to you somebody has the fire wide open already.', options: [
          { id: 'open', label: 'Open the fire as well', by: -6, says: 'It says so on page one. It cracks. You turn the cracked side down.' },
          { id: 'low', label: 'Bank it, and let her come', by: 12, says: 'For a while you are last. Then the fire next door goes off, and you are last but one.' },
          { id: 'middling', label: 'Something in between', by: 3, says: 'It is neither one thing nor the other, and that is how it tastes.' },
        ] },
        { says: 'The lid has been ticking. It has been humming. Now, in the middle of the hum, it stops.', options: [
          { id: 'look', label: 'Lift it and look', by: -8, says: 'You are not hurt. The pill is. You blow it out.' },
          { id: 'feed', label: 'Give it more fire', by: 0, says: 'It gets over it, with a bang that nobody could call round.' },
          { id: 'keep', label: 'Hold the fire just where it is', by: 16, says: 'You neither feed it nor starve it. You count your own breath. On the sixtieth the lid begins to hum again, a little lower, and Elder Gao Bai has stopped behind you.' },
        ] },
      ],
      rivals: [
        { name: 'Furnace nineteen', strength: 26, says: 'He has a clean shirt on, and his collar is inside out.' },
        { name: 'Tian Huo', strength: 18, says: 'He has been in the queue for this since yesterday, out of habit.' },
        { name: 'The one whose mother is visiting', strength: 42, says: 'He has polished his furnace. He has polished his neighbour’s furnace.' },
        { name: 'The girl from Dormitory Three', strength: 58, says: 'She smells faintly of pepper. She looks happier than anybody.' },
        { name: 'The clever one', strength: 74, says: 'There are eight herbs in the recipe. He has brought ten.' },
      ],
      won: 'They read out your name, and there is a certificate with a seal on it. Then everybody turns round to see who gets the spoon.',
      placed: 'You are among those who are named. It is done quickly, because the pots have to be washed.',
      last: 'Granny Ku bites on yours, chews, and looks at you with sympathy. “You will want to sit down,” she says. “I did.”',
    }],
    tasks: [
      {
        id: `${PILLS}.thirty`, title: 'Bank all thirty before the bell', land: L, sub: 'The evening watch', again: true, when: { hours: [18, 23] },
        asks: ['In the evening the thirty small furnaces are banked, so that they will still be alive in the morning. One shovel of ash each, and the doors to. They cool while you walk, and so one does not walk. Tian Huo has a piece of chalk, and writes the times on the wall. The best of them is his own, and he has put “(wind behind me)”.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'ashShovel', marks: marks('rowOne', 'rowTwo', 'notThisOne', 'rowThree', 'bell') }],
        end: 'You pull the rope. Thirty doors are shut, and behind them something settles down, thirty times, like cattle.',
        course: { by: 'time', tiers: [{ name: 'Before supper', within: 90 }, { name: 'Before the soup is cold', within: 65 }, { name: 'Before the bell has stopped', within: 48, gives: { skill: 'alchemy' } }] },
      },
      {
        id: `${PILLS}.lids`, title: 'One of these five', land: L, sub: 'Elder Gao Bai', again: true, gives: { skill: 'alchemy' }, when: { hours: [8, 18] },
        asks: ['Five furnaces, five lids, and they are all on the fire. “One of them is not going to see the evening,” says Elder Gao Bai, delighted. “I know which. Do not look at me, look at them. You may put your hand on them. Once.”'],
        parts: [{ is: 'guess', says: 'Which one has to come off the fire?', tries: 2, wrong: '“That one will outlive us both,” says Elder Gao Bai. He has moved a little to the left. It may be a hint.', among: [
          { id: 'patience', label: 'Patience', tell: 'One of the lids hums, but in short pieces, and the pieces are getting shorter. Patience, it says on it.' },
          { id: 'uncle', label: 'Little Uncle', tell: 'The smallest has been dry round the rim since you came in. The others are wet there. Little Uncle has nothing left to be wet with.' },
          { id: 'cousin', label: 'The Cousin', tell: 'One lid is dancing, and the smoke comes out under it instead of at the top. The top is blocked. That is the Cousin.' },
          { id: 'blue', label: 'Blue Door', tell: 'Your shadow is sharp beside one of them. There is more light coming out of Blue Door than a banked fire has.' },
          { id: 'nobody', label: 'Nobody’s', tell: 'One of the five is quite silent. The silence starts a hand’s breadth away from it. The name on it is Nobody’s.' },
        ] }],
        end: 'You take it off with the long tongs and set it down on the hill side. Everybody waits. It goes “pock”. “There used to be a rose there,” says Elder Gao Bai.',
        later: { asks: ['Five lids, all on the fire. Elder Gao Bai has his hands behind his back and is looking at the sky, so as not to help.'], ends: ['“Pock,” it goes, on the hill side. He writes that down too.', 'You have it off in time. It thinks better of it, and is a perfectly good pill. He is a little disappointed in both of you.', 'It goes up straight, like a lark. “Oh, very nice,” says Elder Gao Bai.'] },
      },
    ],
  },
  // ---- 363. The Ember Vents
  {
    id: VENTS,
    people: {
      hou: {
        lines: [{ says: 'There is a flag on a pole now. You say which one, I put the flag there, and they all come out with their hats on and in good time. Nobody has run for nine days. Mistress Yan says that she misses it.', when: [{ eye: `${VENTS}.which`, of: 2 }] }],
        asks: [{ id: 'rent', ask: 'What does a booth cost?', says: 'It is by the week, and it is in the sect’s book, not mine. But the fifth stands empty since she went home to have it out with next door. If you put the shutter back afterwards, I have not seen you. I would not see you in any case. It is the steam.' }],
        offers: [`${VENTS}.crust`], works: [{ is: 'judge', eye: `${VENTS}.which`, label: 'Go along the row with him' }],
      },
      wen: { lines: [{ says: 'You sat out there until your boots smoked, and I watched, and I thought: that is how one waits for something. I had been doing the other thing.', when: [{ depth: `${VENTS}.between`, of: 2 }] }] },
    },
    things: { stone: { works: [{ is: 'dwell', ground: `${VENTS}.between`, label: 'Sit, and listen to the fire' }] } },
    newThings: [{ id: 'fifth', by: 'rules', name: 'Booth five', use: 'Push the shutter up', works: [{ is: 'bench', craft: 'alchemy', label: 'Brew on the earth fire' }], text: [{ says: ['It is empty. On the wall somebody has kept a list of everything that next door has done to her, with the dates. The fire comes up through a hole in the floor, and nobody has to feed it.', 'It is a furnace like other furnaces. It is only that this one can leave.'] }] }, {
      id: 'boothFour', by: 'wen', name: 'Booth four, to let', use: 'Look over the half door', hidden: { until: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }] },
      text: [
        { says: ['“TO LET,” it says on the board, in Hou’s hand. “Clean. One owner. Has never been used.”', 'On the bench lie eight little heaps, in order, quite grey. Everybody who has looked at the booth has asked whether those go with it.'] },
        { says: ['The board has been turned round. On the back of it Hou has written: “Not this week.” It has said so for some time. He goes in there in the evening and sits down, and he does not tiptoe.'], when: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }, { met: 'hou', days: 5 }] },
      ],
    }],
    changed: [{ id: 'spitFlag', when: [{ eye: `${VENTS}.which`, of: 2 }], model: 'bannerRed', by: 'rules' }, { id: 'boothFourBoard', when: [{ chose: 'emberWastes:emberVents.booth4', as: 'go' }], model: 'noticeBoard', by: 'wen' }],
    topics: [{ id: `${VENTS}.breath`, place: VENTS, name: 'When a vent will spit', says: 'It draws in first. Whatever is light goes toward the hole, and whatever has legs goes away from it.' }],
    eyes: [{
      id: `${VENTS}.which`, place: VENTS, name: 'What the vent is about to do', ranks: ['Keeps their hat on', 'Is asked before breakfast', 'Has kept both eyebrows'],
      says: 'Hou goes along the row every morning with his hand on the top of his head. He stops at a vent, and looks at it, and looks at you. There are only three things to say. The thing is to say the right one before the vent does.',
      answers: [{ id: 'run', label: 'Get them out now' }, { id: 'today', label: 'Some time today' }, { id: 'quiet', label: 'It is asleep' }],
      lots: [
        lot('straw', 'run', 'There is a bit of straw on the sill. It lies still, and then it slides, by itself, toward the hole, and is gone.', 'It is breathing in. After that there is only one thing left for it to do.'),
        lot('lizard', 'today', 'The lizard has gone from the step. It has not gone far. It is sitting on the wall of the next booth, looking back.', 'It has moved out, and has left its things there. There are some hours yet.'),
        lot('drip', 'quiet', 'Water drips from the lintel into the vent, and each drop hisses, at the same height, with the same small hiss.', 'Same heat, same depth. Nothing is on its way up.'),
        lot('salt', 'today', 'There is a new yellow crust round the lip since yesterday, as thin as eggshell. It has cracked all the way round, and the pieces still lie where they were.', 'It has lifted by a hair. It lifts for a day before it lifts for good.'),
        lot('silent', 'run', 'The knocking down there, which one has stopped hearing, has stopped. Now one hears it.', 'It is holding its breath. Do not go and look.'),
        lot('steam', 'quiet', 'Steam pours out of it, fat and white, and leans over with the wind. Old Bu has hung up a shirt in it.', 'What comes out all day long has no need to come out at once.'),
        lot('ants', 'run', 'Ants are coming out of the wall. They are carrying the eggs. They go straight over your boots.', 'Nobody carries the children out for a small matter.'),
        lot('warm', 'today', 'The door latch is too hot to hold. Yesterday it was only warm, says Hou, who writes down such things now.', 'It rises slowly at first. By the evening it will be somewhere.'),
        lot('ash', 'quiet', 'The ash that fell in the night lies on the lip in one smooth sheet. Something with three toes has walked across it at its leisure.', 'Nothing has so much as coughed since midnight.'),
      ],
      gives: [{ topic: `${VENTS}.breath` }, { skill: 'mining' }],
    }],
    grounds: [ground(`${VENTS}.between`, 'The stone between two vents', 'fire', 'element', 'Hot from the left and hot from the right, and in between a place as wide as one person. A great many people have found that place. It is polished. What each of them found out there they have taken away with them, and so one has to begin from the beginning.',
      depth('The left side and the right', 6, 'They do not breathe together. You had taken it for one heat. It is two, and they are having a conversation, and you are sitting in the middle of it like a child at supper.', 'There is a place between the two vents where nobody has put anything.'),
      depth('The gap', 8, 'There is a moment when both have breathed out. It is quite cool then. Fire is not hot all the time, it seems. It is only hot when it is going somewhere.', 'The heat is too close to hear anything through it. Come back when your own fire is steadier.', [{ realm: 2 }]),
      depth('What it is drawn by', 12, 'You feel the draught go past your ankles, toward the hole. It is the air that goes to the fire, and not the fire that comes for the air. One could sit quite still, and be what things go to.', 'You keep getting ready to jump. Learn from Hou when there is no need to.', [{ knows: `${VENTS}.breath` }]),
      depth('The lid', 20, 'Something knocks, a long way under the stone. You have heard it elsewhere, more slowly, from behind a chain. It is the same one. These are not six fires, or two. They are where one very large one has its fingers on the edge.', 'There is something slow under all this. You have not heard it by itself yet. In the north of the land there is a path where one can hear nothing else.', [{ realm: 4 }, { did: `${THROAT}.four` }])),
    ],
    tasks: [{
      id: `${VENTS}.crust`, title: 'The crust on the lips', land: L, sub: 'Hou, who collects the rent', again: true, pay: { itemId: 'refining_stone' }, when: { hours: [5, 20], done: [`${VENTS}.spit`] },
      asks: ['A yellow crust grows round the lips of the vents, and the smiths in Slagfoot want it, for their stones. One goes up with the long tongs, wrapped in a wet cloth, when the vent has just breathed out, and comes away before it breathes in. “It is the same as with my wife’s mother,” says Hou. “It is all in the timing.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'longTongs', marks: [{ id: 'cloth', says: 'You are wrung out over a bucket, and put on wet.' }, at('lipOne', 'It comes off in one piece, like the skin off a pudding.', 5), at('lipThree', 'You wait. It breathes out. You go in under it.', 8), at('lipSix', 'Old Bu holds the door for you without waking up.', 8), { id: 'basket' }], spoilt: { burnt: 'You stayed for one piece more. The cloth is dry, and there is a smell of ironing. Go and be made wet again.' } }],
      end: 'Hou weighs it in his hand, and gives you one of the smiths’ stones for it. The crust has a print of your thumb in it. They will wonder about that, in Slagfoot.',
      later: { asks: ['It has grown back. It does it in a night. Hou has the cloth in the bucket already.'], ends: ['It is a good yellow today. Hou says that you can tell by it what they are having down there.', 'One piece has a fly in it, perfectly kept, looking surprised.'] },
    }],
  },
  // ---- 364. Salamander's Ember Tomb
  {
    id: TOMB,
    people: {
      tang: {
        lines: [{ says: 'They taught you. All that way down, under all that, and it was still there to be taught. I have written it on my grandfather’s stone. It says, “It was cool, then. Somebody has been to see.”', when: [{ did: `${TOMB}.ember` }] }],
        asks: [{ id: 'cook', ask: 'Tell him what the cook wrote', says: '“It was not a pot of SOUP?” says Tang Shou. You tell him what it was a pot of. He looks down the hill, the way they went. “She carried their fire,” he says. “They were carrying her, and she had the whole school in her lap, under a lid. And she let them laugh at her for it for the rest of her life.”', when: [{ knows: `${TOMB}.embers` }] }],
      },
    },
    things: { gate: { offers: [`${TOMB}.stair`], works: [{ is: 'records', courses: [`${TOMB}.stair`], label: 'See how far down you have been' }] }, flow: { offers: [`${TOMB}.guest`] } },
    newThings: [
      { id: 'slips', by: 'flow', name: 'A stone chest in the flow', use: 'Lift the lid', hidden: { until: [{ did: `${TOMB}.name` }], hint: 'A square corner of white stone shows in the black. It might be another stair.' }, works: [{ is: 'library', library: `${TOMB}.chest`, label: 'Take out the slips' }], text: [{ says: ['The flow went over it and shut it better than any lock. The sign for “spring” is on the lid. Tang Shou found the crack in it with his walking stick, on the day when he knew what he was looking for.', 'Inside there are bamboo slips, on strings. They are quite cool.'] }] },
      { id: 'landing', by: 'gate', name: 'The white landing', use: 'Sit down on it', hidden: { until: [{ course: `${TOMB}.stair`, tier: 2 }], hint: 'A good way down the stair something white shows through the red. You have not been that far.' }, seat: 'All round you the rock ticks and glows. The stone that you are sitting on is cool, as a cellar is cool, for no reason that anybody has left behind.', works: [{ is: 'dwell', ground: `${TOMB}.teaching`, label: 'Sit as they used to' }], text: [{ says: ['It is one slab of white stone with nine hollows in it, in three rows. They sat here. The ninth hollow is a small one, and has a chip out of the front, as if somebody had kicked it out of boredom.'] }] },
      { id: 'ninth', by: 'landing', name: 'The bowl behind the ninth seat', use: 'Look into the bowl', hidden: { until: [{ depth: `${TOMB}.teaching`, of: 3 }], hint: 'Behind the ninth hollow there is a bowl of ash. It is only ash.' }, offers: [`${TOMB}.ember`], text: [{ says: ['It is grey, and quite cold on top. You hold your hand over it as the slips say, and wait. A long way in, something looks back.'] }] },
    ],
    topics: [{ id: `${TOMB}.embers`, place: TOMB, name: 'How an ember is carried', says: 'In ash, in clay, and never in a hurry. It needs very little, but it needs that little all the time.' }],
    libraries: [{
      id: `${TOMB}.chest`, place: TOMB, name: 'The chest of the Ever Cool Spring', says: 'It is not much, for a whole school: three bundles. They had packed them to be fetched the next day.',
      floors: [{ name: 'Three bundles of slips', books: [`${TOMB}.cookBook`, `${TOMB}.poolBook`, `${TOMB}.coolBook`] }],
    }],
    writings: [
      {
        id: `${TOMB}.cookBook`, place: TOMB, title: 'The Cook’s Slips', by: 'The cook', kind: 'records', chained: true,
        pages: [
          '“Forty for breakfast. The Master says that fire is a guest here and is to be treated as one. That is all very well for him. I have it to supper every day.” “Thirty-eight. Two have caught cold at their lessons. It is the only school in the Wastes where they do.”',
          '“They keep the First Fire in my kitchen, since it is the warmest place, and since nobody would look there. It is one ember. It is older than the gate. I bank it at night in ash, and the ash in clay, and I put the lid on, and I tell them that it is stock.”',
          '“It wants very little. It only wants it always. I have had to do with children who were the same. If ever we have to leave, I shall not run. They may carry me, if they are in such a hurry. One does not run with it.”',
        ],
        study: { hours: 3, topic: `${TOMB}.embers`, says: 'You had thought of fire as something one makes. She thought of it as something one looks after.' },
      },
      {
        id: `${TOMB}.poolBook`, place: TOMB, title: 'Of the Guest in the Pool', by: 'A pupil, for a punishment', kind: 'beasts', chained: true,
        pages: [
          '“I am to write a hundred times that I shall not throw buns at it. I shall write about it instead, as it is more interesting, and Master will not count. It came up the drain in the spring. It is as long as my arm. It is black, and there are cracks in it, and in the cracks it is red.”',
          '“It does not burn the water. It lies in it with its chin on the edge, and the water is warm on that side. It eats charcoal. It does not eat buns. When the bell goes it blinks. Senior Sister says that they lay their eggs where it is cool, and go down into the fire to live, and always come back to where they were hatched.”',
          '“There are nine eggs behind the third step. I have not told anybody. That was ninety-eight, ninety-nine, a hundred.”',
        ],
      },
      {
        id: `${TOMB}.coolBook`, place: TOMB, title: 'On Being Cool', by: 'The Master of the hall', kind: 'dao', chained: true,
        pages: [
          'People come here to learn how to be cold. I have to disappoint them. A stone is cold. What we do here is another matter. When there is a fire in the room you may do three things: you may run from it, you may fight it, or you may offer it a seat.',
          'He who has offered it a seat is cool. He is not cool because there is no fire. There is a great deal of fire. But it is sitting down.',
          'Therefore put the ember in the bowl, and the bowl in your lap, and see how long the two of you can be polite to each other.',
        ],
        damaged: { pages: [1, 2], mend: [['twisted_rope', 1], ['pressed_paper', 1]], says: 'The string has gone, and the slips lie in the chest like spilt matches. They want a new cord, and a strip of paper down the back.' },
        study: { hours: 4, says: 'You sit with it until the lamp is low. Then you notice that you had moved over a little, to make room.' },
      },
    ],
    grounds: [ground(`${TOMB}.teaching`, 'Nine hollows in white stone', 'water', 'element', 'The school is gone, and the hill has come down on it. But they sat here every morning for some hundreds of years, and cool is a thing that a stone can learn. There is nobody to correct your back. You find that you straighten it.',
      depth('A place in the third row', 6, 'It is the beginners’ row. From here one would have seen eight backs. You sit as they must have sat, trying not to scratch, and the red light goes up and down the wall like something breathing in its sleep.', 'The third row was for beginners. It is free.'),
      depth('A seat for the guest', 10, 'You stop holding the heat away from you. It comes in, and looks about, and sits down. There is a great deal of it. But it is sitting.', 'You are still fighting it. The Master of the hall wrote something about that, and it lies in the chest up there.', [{ studied: `${TOMB}.coolBook` }]),
      depth('The ninth hollow', 15, 'It is the smallest, and the one nearest to the wall. Behind it the stone is cooler still. They did not put the least of them there. They put there whoever was to keep the bowl.', 'It is not enough to bear it. You would have to know what they were keeping here. The cook knew.', [{ knows: `${TOMB}.embers` }, { realm: 3 }]),
      depth('The spring', 20, 'Now you hear it. It is a very long way under the fire, and it has not stopped. Nobody told it that the school was closed.', 'There is another sound below the fire. You are not quiet enough for it yet.', [{ realm: 5 }])),
    ],
    tasks: [
      {
        id: `${TOMB}.stair`, title: 'As far as you like, and back', land: L, sub: 'The stair behind the gate', again: true, when: { realm: 2, done: [`${TOMB}.name`] },
        asks: ['This is not the way into the ruin, with all that lives there. It is only the first stair, which goes down beside it, and it is hotter with every step. Some of the steps are still white. One rests on those. When you have had enough, turn round. The stair does not mind. It is the same stair tomorrow.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'step1' }, at('step2', 'Your boots begin to smell.', 4), at('white1', 'White stone. You stand on it with both feet.', 3), at('step3', 'You breathe through your sleeve.', 5), at('step4', 'The buttons on your coat are hot.', 5), at('white2', 'A whole landing of it. Somebody has sat here.', 3), at('step5', 'The light has no direction any more.', 7), at('step6', 'There is a hum. It is the stair.', 7), at('white3', 'The last white one. Below it the steps go on under something red that moves. You bow to it. It seems the thing to do.', 4)], spoilt: { back: 'You turn round. By the top you have stopped steaming, and the air of the Wastes feels like spring.' } }],
        end: 'You go up again slowly, from white to white. One does not run on this stair. They must have been told that every day.',
        course: { by: 'marks', tiers: [{ name: 'The first white step', marks: 3 }, { name: 'The landing', marks: 6, gives: { body: true } }, { name: 'The last white step', marks: 9 }] },
      },
      {
        id: `${TOMB}.guest`, title: 'Something with wet feet', land: L, sub: 'The edge of the old flow', keep: 'an eggshell, black outside and red within', use: { is: 'shelf', line: 'Half an eggshell, black outside and red within. In the evening the cat sits down on that side of the room.' }, when: { realm: 2, done: [`${TOMB}.name`] },
        asks: ['There are tracks on the black rock, and they are wet. Nothing here has any business to be wet. Four toes, and a tail between them, dragging. They come up out of the red stair and go along the edge of the flow, and by the time you have bent down the first of them has dried.'],
        parts: [
          { is: 'marks', says: 'Go after them before they dry.', inOrder: true, within: 150, marks: [at('track1', 'Here it stopped, and turned its head from side to side.'), at('track2', 'Here it lay down in the shade of the gate. The rock is cracked with heat in the shape of a belly.'), at('hollowTree', 'It went into the hole where the tree was. It has come out again on the other side.'), at('thirdStep', 'The tracks end at the third step. Behind it there is a gap as wide as a hand. Something in there blinks, slowly, one eye after the other.')] },
          { is: 'choose', says: 'She is as long as a boat, black, and red in the cracks. There are nine eggs behind her, in the only cool place on this hill. Eight are whole. She looks at you, and does not get up.', options: [
            { id: 'charcoal', label: 'Set some charcoal down, and go', says: 'You put it on the step with two hands, as one does. You are at the gate before you hear the crunching. The people in masks have come out to see. You tell them that somebody does sleep underneath, after all.' },
            { id: 'water', label: 'Wet the stone in front of the gap', says: 'The water runs in under her, and she shuts her eyes. Steam comes out of the gap, and with it a sound such as a very large kettle would make if it were fond of you.' },
            { id: 'still', label: 'Sit down where you are', says: 'You sit. She looks. It is quite a long time. Then she puts her chin on the edge of the step, as somebody once wrote that they do, and goes to sleep in front of you.' },
          ] },
        ],
        end: 'In the ash below the step lies half a shell, quite cold. Somebody has gone down into the fire to live.',
      },
      {
        id: `${TOMB}.ember`, title: 'Offer it a seat', land: L, sub: 'The bowl behind the ninth seat', gives: { art: 'cat_spell_emberSeedSpell' }, when: { realm: 3, done: [`${TOMB}.stair`, `${TOMB}.guest`] },
        asks: ['The cook took the First Fire with her under a lid. But she was a careful woman, and nobody who is careful keeps the only one. She left half. It has had nothing for four hundred years but ash, and the breath of whatever sleeps on the stair. It is an ember as large as a grain of rice.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'emberBowl', marks: [at('ash', 'You move the ash aside with one finger. It looks at you.'), at('lap', 'The bowl in your lap. You had expected it to be heavy.', 10), at('breath', 'You breathe out over it, not at it. It gets no larger. It gets nearer.', 20), at('polite', 'For a time you are polite to each other.', 30), at('banked', 'You bank it again, in ash, as you found it.', 10)], spoilt: { ran: 'You got up too fast, and it drew in its light like a snail. Sit down. It is used to waiting.' } }],
        end: 'It is all there in the bowl, where it was. But something went across. You hold out your hand, and there is a seed of light in the palm, and it is sitting down.',
      },
    ],
  },
  // ---- 365. The Grotto Door
  {
    id: GROTTO,
    people: {
      shao: { asks: [{ id: 'traces', ask: 'What do people leave here?', says: 'Oranges. And they write on the rock, although there is a sign. The sign is written on the rock. I used to scrub it. Then I read it, and now I only scrub what is rude.' }], offers: [`${GROTTO}.traces`] },
      drum: { offers: [`${GROTTO}.thin`] },
    },
    things: { cave: { works: [{ is: 'dwell', ground: `${GROTTO}.seal`, label: 'Watch the light on the floor' }] } },
    newThings: [
      { id: 'top', by: 'ledge', name: 'The ledge', use: 'Sit where she sat', hidden: { until: [{ did: `${GROTTO}.nest` }], hint: 'The ledge is a long way up, at the end of the crack.' }, seat: 'The burnt fan is behind you, twelve feathers to a side. The wind comes from the west, and goes round you.', text: [
        { says: ['From up here one sees the light come out of the cave mouth and lie down on the path. It reaches a different stone every time you look. The hopefuls below are standing in it without knowing.'] },
        { says: ['There is something new by the drop: a twig, laid across another twig. It may be the wind that did it. You put them straight.'], when: [{ season: 'spring' }] },
      ] },
      { id: 'wallNames', by: 'stones', name: 'The rock beside the door', use: 'Read what people have written', text: [
        { says: ['“Going in.” “Going in, and Mother does not know.” “IT IS NOT AS HOT AS THEY SAY.” Under that, in the same hand and much less steady: “It is.”'] },
        { says: ['Low down, where nobody looks, is the oldest of them. The four words are clean now. “The left wall. Slowly.” Every hopeful who goes in puts a hand on it first, because the one before did.'], when: [{ did: `${GROTTO}.traces` }] },
      ] },
    ],
    grounds: [ground(`${GROTTO}.seal`, 'The light that comes and goes', 'formation', 'formation', 'The door is shut by nothing that one can see. The light goes over the floor from wall to wall, and at a certain stone it turns round. Every eight hours it does not turn round. Everybody waits for the door. Nobody watches the light.',
      depth('From wall to wall', 5, 'It is not one light. There are seven, going at different speeds, and they only look like one because they turn at the same stone. So something is holding that stone.', 'Look at the light on the stone, until you know where it goes.'),
      depth('The stone where it turns', 10, 'There is nothing carved on it. It is the way it lies. Whoever set this seal used no flags, no jade and no ink. They moved one stone by the breadth of a hand, and let the fire do the rest.', 'You see it turn, but not why. It would help to know where the rock is thick and where it is thin. Somebody here has a drum.', [{ did: `${GROTTO}.thin` }]),
      depth('Who it is kept from', 15, 'It does not shut out the weak. It pushes at whatever pushes. A child might walk in at any hour, if a child could be got to want nothing in there. You think of the ledge, and of small marks that get larger toward the drop. It is not a lock. It is a nursery gate.', 'It turns the strong away and lets in the others. Whoever built it was thinking of somebody. Have you looked up?', [{ did: `${GROTTO}.nest` }, { realm: 3 }])),
    ],
    tasks: [
      {
        id: `${GROTTO}.thin`, title: 'Where the rock is thin', land: L, sub: 'The boy with the drum', when: { hours: [6, 22] },
        asks: ['“You could carry it,” says the boy with the drum. “I will listen. Or I carry it, and you listen, only you do not know yet what for.” There is an hour until the door. The others are eating. Nobody has ever asked what he does with it, and now that somebody has, his ears are red.'],
        parts: [
          { is: 'marks', says: 'Beat it once at each place, and wait until it has quite gone.', inOrder: true, holding: 'drum', marks: [at('left', '“Boom.” It stops as if somebody had put a hand on it. The dust on the drum does not move.'), at('middle', '“Boom,” and after it something like the end of the word. The dust jumps, once.', 4), at('right', '“Boooom,” says the hill. The dust on the drum has drawn itself up into rings.', 4)] },
          { is: 'solve', says: 'You could hear it, and you could see it in the dust. Where is it thinnest? Begin there, and end where it is thickest.', right: ['right', 'middle', 'left'], wrong: '“Listen again,” he says. “Or look. My mother could not hear on one side. She always went by the dust.”', turns: [{ id: 'left', label: 'The left of the door' }, { id: 'middle', label: 'Under the crack' }, { id: 'right', label: 'The right of the door' }] },
        ],
        end: '“So the cave goes on to the right,” says the boy. “And everybody looks in to the left, because that is where the light is.” He writes it on the inside of the drum. There is quite a lot written in there.',
      },
      {
        id: `${GROTTO}.traces`, title: 'People who were here before', land: L, sub: 'Shao Wei, who keeps the list', keep: 'four words copied off a rock', use: { is: 'shelf', line: 'Four words on a slip: “The left wall. Slowly.” It turns out to be good advice for the stairs at night.' }, when: { hours: [6, 22], done: [`${GROTTO}.line`] },
        asks: ['The list only goes back to the year when they began to keep a list. “But they were coming before that,” says Shao Wei. “I find things. I am supposed to throw them away.” She would like to know who they were. She would never say so. She says that she would like it to be tidy.'],
        parts: [
          { is: 'marks', says: 'Look round the ring, and by the rock.', marks: [
            at('pegs', 'Tent pegs, worn down to the ground, in a very small square. Somebody slept here for a long time, alone. The door side of it was left open.'),
            at('peel', 'Orange peel, gone hard as horn, in a neat heap. Beside it an equal heap. Two people, and they counted.'),
            at('hand', 'A hand in soot on the rock at the height of your chest. The next is lower. The last is by the ground. Somebody came out of there holding on to the wall.'),
            at('words', 'Low down, behind the last hand, are four words scratched with a tent peg. “The left wall. Slowly.” They are written for somebody coming the other way.'),
          ] },
          { is: 'choose', says: 'Whoever came out last sat down here, with burnt hands, and wrote it for the next. The writing is filled up with soot. Nobody has read it in a hundred years. What do you do?', options: [
            { id: 'clean', label: 'Clean it out with a wet thumb', says: 'It takes the whole of the hour. When the door opens the first hopeful stops, bends down, and reads it. You see her put out her left hand.' },
            { id: 'list', label: 'Have it put at the top of the list', says: 'Shao Wei takes off her boot and gets out the list. She writes above the first name: “1. Somebody.” She looks at that for a time. “They were first, after all,” she says. Then she goes and cleans out the letters.' },
            { id: 'tell', label: 'Tell the hopefuls about it', says: 'They all go to look, on their knees, in a row. Big Liang says it over and over. “Slowly,” says Big Liang. He is the last to go in, and he is the last to come out, and he has seen something. He will not say what. He is so happy. Somebody has rubbed the letters clean by the evening.' },
          ] },
        ],
        end: 'Shao Wei puts the tent pegs in a box. She writes “one person, patient” on the lid.',
      },
    ],
  },
  // ---- 366. The Ash Painter's House
  {
    id: PAINTER,
    people: {
      hui: {
        lines: [{ says: 'There were two of them on it. All those years I washed it with cold water, and never once looked while it was wet. I have begun this year’s in the middle. I am going round them.', when: [{ did: `${PAINTER}.under` }] }, { says: 'Yours is up beside the door. The fishermen ask who did it. I say that it was somebody who did not stop. They look at it with their heads on one side, and one of them has found his own boat in it. There is no boat in it. I have not told him.', when: [{ course: `${PAINTER}.ridge`, tier: 3 }] }],
        offers: [`${PAINTER}.pigment`, `${PAINTER}.ridge`, `${PAINTER}.face`, `${PAINTER}.under`],
        asks: [{ id: 'before', ask: 'What was it before it was ash?', says: 'One finger will tell you. What scratches is the mountain, which breaks its glass very small. What feels like soap was a tree. Bone grinds like chalk. Cloth keeps its threads until one breathes on it. And paper weighs nothing at all, and the ink on it burns last. I never use the paper. Somebody did not want to keep that.' }],
        works: [{ is: 'order', maker: `${PAINTER}.sticks`, label: 'Have ink pressed' }],
      },
    },
    changed: [{ id: 'ridgeSheet', when: [{ course: `${PAINTER}.ridge`, tier: 3 }], model: 'framedLetter', by: 'wall' }],
    things: { wall: { works: [{ is: 'records', courses: [`${PAINTER}.ridge`], label: 'Look at your own sheets' }], text: [{ says: ['The wall is white. In the middle, where he has left it bare, stand two boys in charcoal, no higher than your knee. One is drawing the other. The other is drawing him.', 'Round them the sea has begun.'], when: [{ did: `${PAINTER}.under` }] }] } },
    makers: [{
      id: `${PAINTER}.sticks`, place: PAINTER, who: 'hui', name: 'Ink out of the air', says: 'He presses what he cannot use into sticks, with a little glue, and dries them on the window sill. “It is only soot,” says Old Hui. “But it is soot that somebody has looked at.”', done: 'It is stamped at one end with a boat, very small. He has done each of the boats differently. He says that otherwise he would be a factory.',
      makes: [made('spirit_ink', 2, 1, [['dew_lotus', 1], ['copper_ore', 1]]), made('pine_soot_inkstick', 3, 1, [['forge_ash', 1], ['spirit_wood', 1]]), made('spirit_inkstick', 2, 3, [['forge_ash', 2], ['spirit_ink', 1]]), made('cinnabar_ink', 2, 4, [['cinnabar', 1], ['spirit_ink', 2]])],
    }],
    tasks: [
      {
        id: `${PAINTER}.pigment`, title: 'A bowl of something else', land: L, sub: 'Old Hui', again: true, pay: { itemId: 'pine_soot_inkstick' }, when: { hours: [6, 19], done: [`${PAINTER}.greys`] },
        asks: ['He has run out of one of his greys. He does not know how to say which. He looks at the wall, and at the sea, and moves his fingers. “There is one,” he says, “that is not so much a colour as an apology.” It will be somewhere along the shore, he says. It generally is.'],
        parts: [{ is: 'guess', says: 'Where on the shore do you fill the bowl?', tries: 2, wrong: 'He puts a finger in it, draws a line on his own wrist, and shakes his head. “That one is quite sure of itself,” he says.', among: [
          { id: 'hearth', label: 'At the fishermen’s old hearth', tell: 'He has left a boat half done, with only the under side missing: the wet, warm dark, where people sit.' },
          { id: 'glass', label: 'At the glass-blowers’ ruin', tell: 'He has got as far as the water at noon, and there is a hole in it, just where it ought to hurt the eyes.' },
          { id: 'tideline', label: 'Along the tide line', tell: 'He has done the sea, and he has done the sand. Between them is a strip of bare wall a finger wide.' },
          { id: 'rock', label: 'In the lee of the black rock', tell: 'Everything is there but the shadow of the wall itself, and without it the whole house looks as if it might blow away.' },
        ] }],
        end: 'He tries it on his wrist, and nods, and is gone. You are left with the bowl. After a while you see that he has given you a stick of the last one, which he does not need any more.',
        later: { asks: ['He is standing in front of the wall with his fingers moving. “There is one missing again,” says Old Hui.'], ends: ['He has it on the wall before you have shaken out the bowl. You look for the place, and cannot find it. That is how you know that it was right.', '“Yes,” says Old Hui. “That is exactly how sorry it is.”'] },
      },
      {
        id: `${PAINTER}.ridge`, title: 'The hill in one line', land: L, sub: 'Old Hui', again: true, when: { hours: [8, 18], done: [`${PAINTER}.greys`] },
        asks: ['“You may spoil a sheet,” says Old Hui. First one grinds the grey, mountain for the edges and driftwood for the rest. Then there is the hill over the Throat, and it is done in one line, from the left, and the brush does not stop until it has got to the sea. He holds your sleeve out of the ink.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'ashBrush', marks: [
          at('foot', 'It goes up by itself. This is the part after which everybody thinks that they can paint.'), at('shoulder', 'The shoulder. It is less steep than one remembers.'), at('saddle', 'Here it goes down, and one would like to help it. One does not.'), at('lip', 'The lip of the crater. The brush is nearly dry, and that is right. Up there it is mostly steam.'), at('drop', 'Down the far side, all in one go, as the hill did it.'), at('foothills', 'Three small ones, that nobody has given a name to.'), at('sea', 'You lift the brush. Under the end of the line there is room for a sea, and you did not put it there.'),
        ], spoilt: { stopped: 'You stopped, to see how it was getting on. It got on as a blot. “A tree,” says Old Hui kindly. There is no tree there.' } }],
        end: 'He looks at it for a long time, upside down, which is how he looks at everything. “Yes,” he says. “That was this morning.”',
        later: { asks: ['He has moved over, and has put out a second sheet. The hill has a different hat on today.'], ends: ['It is thinner than the last one. The hill was thinner, too. There is a haze.', 'He covers half of it with his hand, and then the other half. “This half,” he says, and gives you both.'] },
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'A hill', marks: 3 }, { name: 'That hill', marks: 5, gives: { skill: 'talismans' } }, { name: 'That hill, this morning', marks: 7 }] },
      },
      {
        id: `${PAINTER}.face`, title: 'Somebody who cannot come', land: L, sub: 'Old Hui', order: {}, when: { hours: [8, 18], done: [`${PAINTER}.sit`] },
        asks: ['A smelter in Slagfoot has written. His mother is eighty and lives above Cooling Ford, and she cannot climb down any more, nor he get away. He would like her to have his face to look at. He has put in what he knows of it, and that is not much. “People do not,” says Old Hui. “You have seen him. You tell me, and I shall do it. Begin with what one sees first.”', 'The letter says: “I have a scar, but that is under the beard. The beard is what they call me by. My eyes are as they were.”'],
        parts: [
          { is: 'solve', says: 'One sees the beard first. What she will look for comes last, and before it comes what she does not know about yet.', right: ['beard', 'scar', 'eyes'], wrong: 'He stops, with the brush in the air. “That is somebody,” he says. “It is not him.”', turns: [{ id: 'eyes', label: 'The eyes' }, { id: 'beard', label: 'The beard' }, { id: 'scar', label: 'The scar' }] },
          { is: 'marks', says: 'It must not be rolled and it must not be breathed on. Carry it up to her flat, on a board.', inOrder: true, holding: 'portraitBoard', marks: [{ id: 'gate' }, { id: 'motherDoor' }], spoilt: { smudged: 'A gust got under the cloth. He is laughing now, on the paper. He does not look like a man who laughs. You go back, and Old Hui does it again without a word.' } },
        ],
        end: 'She holds it as far away as her arms will go. She does not say anything about the beard. She puts her thumb over it, and looks at the eyes. “There he is,” she says. Then she sees the scar, and you have to sit down and tell her what you know of it, which is nothing, for an hour.',
      },
      {
        id: `${PAINTER}.under`, title: 'What the wet wall shows', land: L, sub: 'Old Hui', when: { hours: [6, 18], done: [`${PAINTER}.wall`] },
        asks: ['It is all washed off. But you had a warm day for it, and warm water, and before it dried there was something in the middle of the wall that was neither a gull nor a boat. He has his back to it. You could say nothing. It is his wall.'],
        parts: [
          { is: 'marks', says: 'Wet it again, a little at a time, and look before it dries.', inOrder: true, holding: 'bucket', marks: [at('low', 'Something dark comes up through the white, low down, no higher than a child could reach.'), at('lines', 'It is charcoal, under all the coats of lime. A round for a head. Another round beside it.', 5), at('names', 'Under each there is a word, in two different hands, both very bad. “HUI.” “HAO.” Each has written the other’s.', 5)] },
          { is: 'choose', says: 'He was six. His brother was eight. The wall was their father’s, and there was trouble about it, and their father had it limed over that same night. He is still standing with his back to you.', options: [
            { id: 'call', label: 'Tell him to turn round', says: 'He turns round. It is drying already. He gets down on his knees with the sponge, and keeps it wet with his own hands until it is too dark to see. “He has given me such ears,” says Old Hui.' },
            { id: 'fix', label: 'Go over the lines before they fade', says: 'He hears the charcoal and turns round, to be angry. Then he sees whose lines you are following. He takes it out of your hand, and does the last bit himself. It is the ears. “They are too large,” he says. “They always were. He would not be told.”' },
            { id: 'write', label: 'Ask what the brother is called', says: '“Hao,” he says, and turns round to see why you want to know. That is all that it takes. He looks at it until it has gone, and then he wets it again. The next day he writes a letter to Frostpeak. It has no words in it. It has two rounds, with ears.' },
          ] },
        ],
        end: 'He leaves that piece of the wall bare. It is the first time that he has kept anything. He looks frightened, and pleased, like somebody who has bought a horse.',
      },
    ],
  },
  // ---- 367. The Throat
  {
    id: THROAT,
    people: { ni: { lines: [
      { says: 'Six. Water is there. Drink.', when: [{ course: `${THROAT}.posts`, tier: 2 }] },
      { says: 'Nine. Again. And up again. That is the part they forget, you know. Everybody can go down.', when: [{ course: `${THROAT}.posts`, tier: 4 }] },
    ], asks: [{ id: 'turn', ask: 'What if I have to turn back?', says: 'Then turn back. I write down how far. I do not write down that you turned. Everybody turns. It is a path with one end.', when: [{ did: `${THROAT}.four` }] }] } },
    things: {
      posts: { offers: [`${THROAT}.posts`], works: [{ is: 'records', courses: [`${THROAT}.posts`], label: 'Read the warden’s board' }] },
      book: { works: [{ is: 'dwell', ground: `${THROAT}.breath`, label: 'Sit, and breathe when it breathes' }] },
    },
    changed: [{ id: 'boardMark', when: [{ course: `${THROAT}.posts`, tier: 1 }], model: 'noticeBoard', by: 'posts' }],
    grounds: [ground(`${THROAT}.breath`, 'The chair behind the fourth post', 'earth', 'pressure', 'Seven people have worn this chair, one after another. It leans a little toward the red. It is not the heat that is hard here. It is that something very large is paying no attention to you, and you can feel it do so.',
      depth('In, and out', 8, 'In: the grit creeps down. Out: it creeps back. After a while you notice that you have been leaning with it, like a passenger. You stop. That is the first thing.', 'The mountain breathes. Stand still, and count.'),
      depth('Your own', 12, 'You have a breath too. You had forgotten it. It is small, and it goes on beside the other one without being trodden on. So that is how the seven of them sat here.', 'It carries you off with it. You would have to have stood further down, once, where it is louder.', [{ course: `${THROAT}.posts`, tier: 2 }]),
      depth('The weight of it', 18, 'The whole mountain is sitting on this breath, with a city on top, and everybody in it is asleep. It does not hold them up on purpose. It has only never yet turned over.', 'There is a weight behind the breath, and you flinch from it. Go lower first. Nobody has to do it today.', [{ course: `${THROAT}.posts`, tier: 3 }, { realm: 3 }]),
      depth('The gap', 25, 'Between out and in there is a rest. In the first pages of the book one could have boiled an egg in it. You sit in it now, as long as it lasts. It is the quietest place that you have ever been in, and it is getting smaller. You make your stroke.', 'You have not sat at the end of the path yet. What there is to hear in the gap, one hears after that.', [{ did: `${THROAT}.nine` }, { realm: 4 }])),
    ],
    tasks: [{
      id: `${THROAT}.posts`, title: 'As far as you can bear today', land: L, sub: 'The nine posts', again: true, when: { realm: 2, done: [`${THROAT}.four`] },
      asks: ['Warden Ni has hung up a board. It has nine nails in it, and a tag with your name on. You go down as far as you can bear, stand, and come up again, and she hangs the tag on the nail of the last post that you stood at. There is a rope along the wall now. “Hand on the rope,” says Ni. “When you want to come up, come up. I would sooner have you tomorrow than today.”'],
      parts: [{ is: 'marks', inOrder: true, marks: [
        { id: 'post1' }, { id: 'post2', after: 3 }, at('post3', 'The rope is warm. You had not noticed that you were holding it.', 5), at('post4', 'The grit creeps downhill, and back.', 6), at('post5', 'The writing on this one has melted. You read it with your thumb.', 8),
        at('post6', 'You stand. That is all you do. It is a good deal.', 10), at('post7', 'It breathes, and you let it, and you breathe.', 12), at('post8', 'Far up a dog barks, in a street with washing in it.', 15), at('post9', 'The seat. You sit down in the hollow, and count nine, and get up while you still want to.', 18),
      ], spoilt: { back: 'You turn round, with a hand on the rope, and walk. You do not run. Ni has the water ready, and hangs up your tag.', ran: 'You ran. The rope has taken the skin off your palm. Ni puts something on it. She hangs up your tag at the post where you still stood, all the same.' } }],
      end: 'You come up all nine, one after another. Every post is a little cooler than the one before, and at the first the wind is only the wind. Ni holds out the water with both hands.',
      course: { by: 'marks', tiers: [{ name: 'The fourth nail', marks: 4 }, { name: 'The sixth nail', marks: 6, gives: { body: true } }, { name: 'The eighth nail', marks: 8 }, { name: 'The ninth nail', marks: 9, gives: { topic: `${THROAT}.standing` } }] },
    }],
    topics: [{ id: `${THROAT}.standing`, place: THROAT, name: 'How to stand beside something large', says: 'One keeps one’s own breath, and does not hold it.' }],
  },
  // ---- 368. Warm Snow Hermitage
  {
    id: SNOW,
    people: {
      jiran: {
        asks: [{ id: 'sides', ask: 'Which side is the better one?', says: 'She looks at the white, and at the grey. “I began on the left,” says Mother Jiran. “I was young. I thought that it was cleaner. Go and sit in both. Then you can tell me, and I shall be no wiser.”' }],
      },
      shaoyan: { works: [{ is: 'rooms', inn: `${SNOW}.cells`, label: 'Ask for a cell' }] },
      zeng: {
        lines: [{ says: 'I am making a stove. A small one, for the guest cells. I dreamt about it. In the dream it was on fire, as it should be.', when: [{ bond: 'zeng', of: 3 }] }],
        works: [{ is: 'gift', likes: ['spirit_wood', 'pine_resin', 'ironwood'], says: '“It is dry,” says Zeng Lu. He knocks on it. He turns it over, and looks at the grain, and carries it past the stove and puts it down. Then he moves it a little nearer to the stove, and stands there with his hands at his sides.' }],
        asks: [{ id: 'street', ask: 'Would you go and look at the street?', says: 'I have got as far as the gate. Twice. It is not that they would say anything. They have put up a drain. I think that I am afraid they will thank me for the drain.', when: [{ bond: 'zeng', of: 2 }] }],
      },
    },
    newThings: [
      { id: 'white', by: 'floor', name: 'The bench on the white side', use: 'Sit down in the snow', seat: 'It snows on your left knee, and on your right knee, and does not hurry. Everything a long way off has been put away.', works: [{ is: 'dwell', ground: `${SNOW}.whiteSide`, label: 'Sit with the snow' }], text: [{ says: ['It has been swept down to the wood. By the time you have read this, it wants sweeping.'] }] },
      { id: 'grey', by: 'bell', name: 'The bench on the grey side', use: 'Sit down in the ash', seat: 'The ash comes down as quietly as the snow does. It was all something, once, and it is in no hurry to be anything else.', works: [{ is: 'dwell', ground: `${SNOW}.greySide`, label: 'Sit with the ash' }], text: [{ says: ['This bench is warm. There are two hollows in it, near together. Old Sister Guan says that they are both hers, from different years.'] }] },
    ],
    inns: [{
      id: `${SNOW}.cells`, place: SNOW, name: 'Four cells with doors',
      rooms: [
        { id: 'cell', name: 'A cell', price: 1, says: 'There is a mat, a hook, and a window as large as a book. Snow has come in at one corner, and ash at the other.' },
        { id: 'silent', name: 'The cell with the tag on the door', price: 3, quiet: true, says: 'Whoever hangs the tag outside is spoken to by nobody. The soup is put down on the step, and there is one knock, which means soup. It is the best room in the land for sitting in.', when: [{ did: `${SNOW}.quiet` }] },
      ],
      book: [
        'The first page is blank. So is the second. On the third somebody has written “Very quiet,” and crossed it out, and gone over it with chalk.',
        '“I came for a week, to think about my marriage. I thought about soup.” It is signed, and under it, in another hand, “So did I.” They have the same surname.',
        '“The man in the kitchen has shown me how to lay a fire. He would not light it. I said that it was beautifully laid. He said, thank you, it is the laying that he likes.”',
        'Somebody has pressed a snowflake between two pages. There is a round wrinkle in the paper, and the date.',
        '“I snored,” it says. “I was told by means of gestures.”',
      ],
    }],
    grounds: [
      ground(`${SNOW}.whiteSide`, 'The white side', 'snow', 'element', 'Snow on this side, for thirty years and longer. It covers the bench, and it is swept off, and it covers the bench. One could take that for work that comes to nothing. The nuns seem to take it for company.',
        depth('It comes down', 6, 'You try to follow one flake to the ground. You try it with the next. After some hundreds you give up following them, and then you see it snow.', 'On this side it is snow. Sit where you can see it fall.'),
        depth('It covers', 10, 'It does not choose. The step, the broom, the good and the bad side of the bench: each is given exactly as much. By the time you look down you have been given yours.', 'You keep brushing it off. Go and spend a day here without saying anything, and then come and sit.', [{ did: `${SNOW}.quiet` }]),
        depth('It has been there before', 15, 'This fell on Kunlun, and ran down as the falls, and went up out of somebody’s soup, and here it is again. It is not white because it is new. It is white because it does not mind.', 'You have only sat on the one side. The other has something to say to this.', [{ depth: `${SNOW}.greySide`, of: 2 }])),
      ground(`${SNOW}.greySide`, 'The grey side', 'fire', 'element', 'Ash on this side. It is as light as the snow, and as patient, and it is the end of something where the other is the beginning. On the edge of the path, where the two meet, there is a line that no one has ever got quite straight.',
        depth('It was hot', 6, 'You hold out your hand, and one settles there. It weighs nothing, and it is warm for as long as it takes to notice. After that it is only the memory of a fire, and quite good company.', 'On this side it is ash. Sit down, and hold out a hand.'),
        depth('What it is that burns', 10, 'You think of a man in a kitchen door with a taper in his hand. It is such a small thing in there. It is the size of a street, and it is the size of a pea, and it has never once meant anything by it.', 'You look at the ash and think of fires. Somebody in the kitchen here could tell you more about that, if you helped him.', [{ did: `${SNOW}.stove` }]),
        depth('The line between', 15, 'Where the snow falls into the ash it is not mud. That comes only of treading on it. Left alone they lie side by side, each flake as it fell, and from far enough away the whole path has a colour that Old Hui would have a bowl for.', 'You have only sat on the one side. The other has something to say to this.', [{ depth: `${SNOW}.whiteSide`, of: 2 }])),
    ],
  },
  // ---- 369 and 389. Ash Crane Rookery, and the leaving
  {
    id: CRANES,
    people: {
      que: {
        lines: [
          { says: 'Look at them. They have all got their backs to one another. That is how you know that it is spring. In a week they will not be able to remember what it was about.', when: [{ season: 'spring' }] },
          { says: 'It eats out of your hand. OUT OF YOUR HAND. I have been lying in this hide for four summers, and I have never had more than a look. I am not cross. I have put “not cross” in the book.', when: [{ bond: `${CRANES}.sideways`, of: 2 }] },
        ],
        asks: [
          { id: 'wind', ask: 'Tell her how a mountain wind turns', says: '“Round the SECOND corner?” says Lin Que. She takes the pencil from behind her ear. “So when they go up, they do not go where the wind is. They go to where it is coming back from.” She draws it: a hill, two corners, forty small umbrellas. “I have been looking at the wrong piece of sky,” she says. “For four YEARS.”', when: [{ knows: 'cloudpiercer:nineGaps.wind' }] },
          { id: 'hollow', ask: 'Tell her what cranes walk round', says: '“They do that here!” says Lin Que. “There is a place by nest thirty. They all go round it, even in a quarrel. I thought that it was manners.” She crawls out backwards, with a stick, and knocks on it. It sounds like a drum. She puts three stones round the place, and writes it down, and underlines the cranes.', when: [{ knows: 'ghostlightFens:craneFlats.cranes' }] },
        ],
        offers: [`${CRANES}.odd`, `${CRANES}.right`],
      },
    },
    newThings: [{ id: 'young', by: 'hide', name: 'A crane, walking the wrong way', use: 'Hold still', hidden: { until: [{ did: `${CRANES}.egg` }], hint: 'Forty nests. They all have their backs to you.' }, works: [{ is: 'care', beast: `${CRANES}.sideways`, label: 'Hold out your hand' }], text: [
      { says: ['It has long grey legs and has not yet found out how they fold. All the others are looking for something to eat. This one is looking at you, sideways, out of one round orange eye.'] },
      { says: ['It is standing quite alone among thirty-nine empty nests. When the others went, says Lin Que, it went too, very fast, in the other direction. It was back by lunch.'], when: [{ season: 'winter' }] },
    ] }],
    changed: [{ id: 'nestsEmpty', when: [{ season: 'winter' }], model: 'craneNestLedge', by: 'hide' }, { id: 'chicks', when: [{ season: 'summer' }], model: 'craneChicks', by: 'hide' }, { id: 'cranesRising', when: [{ event: 'leavingMorning' }], model: 'cranesFlying', by: 'hide' }],
    beasts: [{
      id: `${CRANES}.sideways`, place: CRANES, name: 'Sideways', kind: 'Ash crane', eats: ['stream_minnow', 'willow_perch', 'mud_eel'], likes: 'mud_eel',
      says: [
        { of: 0, says: 'It takes three steps toward you and two back. It has done that since you came. It must be nearer than it was, if one works it out.' },
        { of: 1, says: 'It stands beside the hide when you come, looking at something else. If you go to the other end of the ledge, it happens to be there too.' },
        { of: 2, says: 'It eats out of your hand, and then goes through your sleeve in case there is any more. Its beak is as dry and careful as a clerk’s fingers.' },
        { of: 3, says: 'It has brought you a stick. You do not know what to do with it. It takes it back, and gives it to you again, more slowly.' },
        { of: 5, says: 'It sleeps on one leg at your side, with its neck folded away. Now and then the eye opens, finds you, and shuts again. Lin Que has drawn that. It is the first of her drawings that does not look like an umbrella.' },
      ],
      does: { feed: 'It looks at the fish, and at you, and at the fish. Then the fish is not there, and nobody has seen anything.', groom: 'You blow the ash out of the feathers between its shoulders, where it cannot reach. It goes quite flat with pleasure, like something being put away.', sit: 'You sit. It stands. An ant goes by, and both of you watch it, all the way.' },
      gives: [{ of: 2, gain: { skill: 'beastTaming' } }, { of: 4, gain: { insight: 'wind' } }],
    }],
    tasks: [
      {
        id: `${CRANES}.odd`, title: 'One of them is doing it wrong', land: L, sub: 'Lin Que, who counts', again: true, gives: { skill: 'beastTaming' }, when: { hours: [5, 18], done: [`${CRANES}.count`] },
        asks: ['“There is something the matter over there,” says Lin Que. “I have looked for so long that I cannot see it any more. It is like saying a word too often.” She rolls over and gives you the good hole. “Do not tell me which bird. Tell me what it wants.”'],
        parts: [{ is: 'guess', says: 'What is the matter?', tries: 2, wrong: '“No,” says Lin Que. “I had thought of that. I had thought of it since four in the morning.”', among: [
          { id: 'heat', label: 'The ground has grown too hot', tell: 'One of them is standing on her own nest, and changes from one leg to the other, and to the other, and to the other.' },
          { id: 'line', label: 'Something is wound round a leg', tell: 'One of them walks as if every second step were a surprise. When it stops, it looks at its own foot with dislike.' },
          { id: 'snake', label: 'There is a snake about', tell: 'Six of them, all from different nests, are standing in a ring, and nobody is quarrelling. They are all looking at the same stone.' },
          { id: 'lost', label: 'It has come home to the wrong nest', tell: 'Two of them are sitting on one nest, side by side, very straight, each waiting for the other to notice.' },
          { id: 'old', label: 'It is old, and that is all', tell: 'One stands apart, out of the wind. Now and then another walks by, and drops a fish as if by accident, and walks on.' },
        ] }],
        end: 'She looks where you are looking, and then she sees it. She does what there is to be done, on her stomach, without a sound. Or she does nothing, where nothing is to be done. She knows the difference. She is thirteen.',
        later: { asks: ['“Good. You take this hole,” says Lin Que. “I have been looking at him since it got light, and there is something, and I cannot see it.”'], ends: ['“OH,” says Lin Que, in a whisper, and hits herself on the hat.', 'She writes it down. In the column where it says what she did, she puts, “Asked.”'] },
      },
      {
        id: `${CRANES}.right`, title: 'The other half of the sky', land: L, sub: 'Lin Que, who counts', when: { every: { days: 24, on: 16 }, hours: [4, 8], done: [`${CRANES}.leaving`] },
        asks: ['It is the day again. This time there are people on the ledge, with blankets, being quiet. A smith is there with a child on his shoulders. “They will all look up,” says Lin Que. “Then they all shout, and nobody counts. You take the right half. Stand by the edge, where they come over low. And hold on to your hat.”'],
        parts: [
          { is: 'marks', inOrder: true, marks: [{ id: 'edge' }, at('hush', 'Forty nests fall silent. So do nineteen people. The child has both hands over her own mouth.', 15), at('over', 'They go over your head so low that you see the feet, folded, in pairs. It is like standing under a bridge while an army goes across.', 8)], spoilt: { left: 'You went back for the blanket. When you turn round it is only sky. “Next time,” says Lin Que. She is not cross. Her eyes are wet.' } },
          { is: 'solve', says: '“Quick,” says Lin Que, “before anybody says anything.” Three went over by themselves. In what order did they come?', right: ['stick', 'late', 'back'], wrong: '“That is not how it was,” says Lin Que, with her eyes shut. “Say it again. What came first?” The one with the luggage came before the one who was late, and the one that turned round was the last of all.', turns: [{ id: 'late', label: 'One who was late' }, { id: 'back', label: 'One that turned back over the hide' }, { id: 'stick', label: 'One with a stick in his beak' }] },
        ],
        end: '“Thirty-eight, and one with a stick, and one who was late,” says Lin Que. “That is forty. That is ALL of them.” She has never had a whole number before. Behind you nineteen people have begun to breathe. The child wants to know whether they are allowed to shout now.',
      },
    ],
  },
  // ---- 370. The Barefoot Mile
  {
    id: MILE,
    people: {
      jiao: {
        lines: [{ says: 'You sat on it! And you walked back! I have had this mile for forty years, and I have carried nineteen people home from that bench. Show me those feet. Oh, they are horrible. Oh, I am so pleased.', when: [{ course: `${MILE}.walk`, tier: 5 }] }],
        asks: [
          { id: 'turning', ask: 'What if I turn round too soon?', says: 'Too soon! There is no too soon! There is one flag, and there is the next flag, and you turn when you can still turn. The one that I had to scrape off the fifth, now, he had been told by his feet at the second, at the third and at the fourth. He said that he had thought they were joking.' },
          { id: 'steep', ask: 'Tell him that the steep side is tomorrow', says: '“Who says that?” says Old Jiao. You tell him: somebody in the sands, about dunes. He looks along his mile for a while. Then he goes out, hop, hop, to the fourth flag, and moves it by three steps. “It creeps,” he says when he is back. “The hot part. I thought that it was me.”', when: [{ knows: 'mirageSands:sandReadersTower.dunes' }] },
        ],
        offers: [`${MILE}.soles`],
      },
      hong: { lines: [{ says: 'Third flag. THIRD. I turned round before I had to. Old Jiao shouted so loudly that I thought I had done something wrong. He was cheering.', when: [{ course: `${MILE}.walk`, tier: 3 }] }] },
    },
    things: { flags: { offers: [`${MILE}.walk`], works: [{ is: 'records', courses: [`${MILE}.walk`], label: 'Look for your own mark' }] } },
    newThings: [{ id: 'bath', by: 'hut', name: 'Two tubs by the hut', use: 'Put your feet in', works: [{ is: 'pool', pool: `${MILE}.tubs`, label: 'Choose a tub' }], text: [{ says: ['One is for before and one is for after. They have changed places so often that nobody is sure. Old Jiao’s is the third, with a lid on. There is a fish in it. The fish has been there for years, and he says that it is a colleague.'] }] }],
    pools: [{ id: `${MILE}.tubs`, place: MILE, name: 'Tubs for feet', says: 'It is not much of a bath. It comes up to the ankle. But every pupil he has ever had can tell you to the hour when they first sat down here afterwards.', pools: [
      { id: 'before', name: 'The one for before', heat: 1, says: 'It is cool, with something bitter in it, and tightens the skin like a drum. “Now they are awake,” says Old Jiao. “Say good morning to them.”' },
      { id: 'after', name: 'The one for after', heat: 2, says: 'You put one foot in, and then the other, and some time later you notice that you have been making a noise.', when: [{ did: `${MILE}.two` }], shut: '“After WHAT?” says Old Jiao. “You go to the second flag and back. Then you may ask me that again.”', herbs: [['spirit_grass', 5], ['bloodvine', 1]] },
    ] }],
    tasks: [
      {
        id: `${MILE}.walk`, title: 'Out, for as long as it is wise', land: L, sub: 'The line of flags', again: true, when: { hours: [6, 19], done: [`${MILE}.two`] },
        asks: ['Nobody goes with you, and nobody calls out. You take off your shoes, and go as far as your feet and you agree upon, and turn round. The last flag that you stood at is your flag for today. “It is not how far you get,” Old Jiao has painted over the hut door. Under it he has painted: “It is a LITTLE how far you get.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          { id: 'bath' }, at('flag1', 'Warm, like a loaf.', 2), at('flag2', 'You are walking rather fast. You slow down. That was the whole lesson, once.', 4), at('flag3', 'You breathe out as the foot comes down.', 6), at('flag4', 'You do not look at them. They know.', 8),
          at('flag5', 'You stand, and say your own name, all of it.', 10), at('flag6', 'Your name is on it, if you have earned it. If you have not, there is room.', 12), at('bench', 'You sit down. It is only a bench. The heat comes up from a long way below, and your feet are on it, and the rest of you is in the shade.', 14),
        ], spoilt: { turned: 'You turn round while you still can. Back at the hut Old Jiao looks at your soles, and says “Hm,” and it is a good “hm”.', ran: 'You ran, and one bucket is waiting for each foot. The flag still counts. Old Jiao is strict about that. “They got there,” he says of your feet. “It was you who panicked.”' } }],
        end: 'You sit for as long as you like, and then you walk back. That is as hot as it was on the way out, and nobody ever mentions it.',
        course: { by: 'marks', tiers: [{ name: 'Walks to the second flag', marks: 3 }, { name: 'Walks to the third', marks: 4 }, { name: 'Walks to the fourth', marks: 5, gives: { body: true } }, { name: 'Walks to the sixth', marks: 7 }, { name: 'Sits on the bench', marks: 8, gives: { insight: 'fire' } }] },
      },
      {
        id: `${MILE}.soles`, title: 'Whose turn it is to stop', land: L, sub: 'Old Jiao, who has terrible feet', again: true, pay: { stones: 5 }, when: { hours: [7, 18], done: [`${MILE}.two`] },
        asks: ['The pupils sit in a row on the wall, with their feet up. “One of these has had enough for today,” says Old Jiao, “and it is going to tell me that it has not. Do not look at the faces. The faces are all lying. Read the feet.”'],
        parts: [{ is: 'guess', says: 'Who is not to go out again today?', tries: 2, wrong: 'The pupil you have pointed at is hurt, and gets up, and goes to the third flag and back, to show you. “Those were sound,” says Old Jiao. “Look again.”', among: [
          { id: 'hong', label: 'Hong', tell: 'One pair is as pink as a pig, and that is well enough. But the toes are curled in, and he cannot get them to lie flat. They belong to the smallest.' },
          { id: 'xing', label: 'Mo Xing', tell: 'One pair is dry and white round the heel, like paper that has been folded. She has been carrying his water, as well as her own weight.' },
          { id: 'duan', label: 'Duan Xiaoshi', tell: 'One pair is perfect. There is not a mark on it. She has put it up very quickly, and has a hand over the left arch.' },
          { id: 'brother', label: 'Mo Xing’s brother', tell: 'One pair is wet. The others have been dry for an hour. He has been standing in the tub again, and hoped that nobody would ask.' },
        ] }],
        end: '“I am quite all right,” says the pupil. “That is what your mouth says,” says Old Jiao. “Go and hold the towels.” Everybody else looks at their own feet, with new respect.',
        later: { asks: ['They are sitting on the wall with their feet up. “One of them,” says Old Jiao.'], ends: ['“And yours?” says Old Jiao afterwards. You put them up on the wall. He looks for some time. “Tomorrow,” he says kindly.', 'The pupil goes to hold the towels, and by the evening the others are asking what it is like there.'] },
      },
    ],
  },
  // ---- 371. Ashen Wanderers' Fire: a camp that moves
  {
    id: FIRE,
    people: {
      cinder: {
        lines: [{ says: 'You have learned to stop a blow without giving one. It took me nine years to teach that to twelve of them. Before that it had taken me a morning to teach them sums. I sometimes think that I had it the wrong way round.', when: [{ rung: `${FIRE}.log`, of: 4 }] }],
        asks: [
          { id: 'move', ask: 'Why do you move the camp?', says: 'Grass, partly. And there are people who look for us. Mostly it is this. When we stood in one place for a winter, some of them began to say “we” again. So we take down the tents. We carry the fire in a pot. Nobody says anything until it is burning.' },
          { id: 'calls', ask: 'Tell him the four calls', says: 'Water, weather, stranger, supper. He has you beat them on a pot lid. The children come running at the fourth from the far side of the river. “Four words,” says Uncle Cinder. “We had one, for all of it, and it was a whistle, and it meant ‘run’.” By the evening Doudou has beaten “stranger, supper” at you seven times. It means that you are to stay.', when: [{ knows: 'southernWilds:drumHoles.drums' }] },
        ],
        works: [{ is: 'spar', ladder: `${FIRE}.log`, label: 'Practise with them, by the log' }],
      },
      gan: {
        lines: [{ says: 'That is a CRUST. Do you hear it? Break it again. No, wait, I want to be sitting down.', when: [{ bond: 'gan', of: 2 }] }],
        works: [{ is: 'bench', craft: 'cuisine', label: 'Cook at the fire with him' }, { is: 'gift', likes: ['wine_yeast', 'spirit_rice', 'honeyed_rice'], says: 'He opens it, and puts his whole face in. When he comes up there is white on his nose. He does not wipe it off. “I shall be up at three in any case,” says Gan.' }],
      },
      yuan: { offers: [`${FIRE}.eight`], asks: [{ id: 'hunt', ask: 'What is about in the hills?', says: 'Salamanders lie up in the day, on the side where the rock is reddest, and go to the river at dusk. If one looks at you and does not move, there are two. The scorpions I leave to the people in Emberhook. And if you see a mask, and nobody comes out from behind it when you say good evening, then do not say it again. I would know.' }] },
      doudou: { lines: [{ says: 'When we move, I carry the lid. It is the most important, because otherwise it rains on it. Uncle Cinder said that I have never dropped it. I did drop it. But he said it.', when: [{ met: 'doudou', days: 3 }] }] },
    },
    newPeople: [
      { id: 'hunter', by: 'fire', name: 'Old Pan of the vents', who: 'A hunter. She comes when the camp is on the ridge, for the view, she says.', look: 'oldWoman', seen: [{ stop: `${FIRE}.camp`, at: 'ridge' }], offers: [`${FIRE}.signs`], lines: [
        { says: 'I shot at one of these people once, from up here. I missed. He sends me soup now. You will find that life is mostly bad aim.' },
        { says: 'Sit on this side. From here you see three of the vents and the salamanders’ way to the river. And the soup, coming up.', when: [{ met: 'hunter', days: 2 }] },
      ] },
      { id: 'bread', by: 'fire', name: 'The bread man from Twin Ropes', who: 'He only finds them when they are at the ford.', look: 'porter', seen: [{ stop: `${FIRE}.camp`, at: 'ford' }], serves: ['trade'], goods: ['steamed_spirit_rice', 'lotus_seed_cake', 'beast_meat', 'spirit_grass_extract'], lines: [
        { says: 'East bank loaves on the left, west bank loaves on the right. The one with the flour on his sleeves takes both, and says nothing, and I can see him not saying it.' },
        { says: 'He told me what is wrong with them. He whispered it. I took it back to both banks. They are not speaking to me either now, but the bread is better.', when: [{ bond: 'gan', of: 2 }] },
      ] },
    ],
    roams: [{ id: `${FIRE}.camp`, place: FIRE, name: 'The Ashen Wanderers’ camp', days: 5, stops: [
      { id: 'river', near: 'by the Dust River, where the alder has come down', says: 'Nine tents in the green corner by the river. Gan’s sleeves are hanging on a branch.' },
      { id: 'ridge', near: 'up on the ridge, over the red rocks', says: 'The tents are on the ridge, pegged down with stones, and all of them lean the same way. One can be seen from a long way off here. They thought about that for a year before they did it.' },
      { id: 'ford', near: 'at the ford, on the road to Red Dust', says: 'The tents stand by the ford, right beside the road. Carters go past, and nod. The first time that somebody nodded, says Mei, she looked round to see who was behind her.' },
    ] }],
    ladders: [{
      id: `${FIRE}.log`, place: FIRE, name: 'Stopping, by the log', says: 'They all know how to hurt somebody. What they practise in the evenings is the other half: how to stop a person, and set them down, and have them get up again. They take it very seriously, and are rather bad at it. A guest is welcome, because a guest does not know what they are about to do.',
      rungs: [
        rung('Gan, who was a baker', 'He has rolled up his sleeves.', 0.7, 'patience', 'He goes at it as at dough. He pushes, folds and pushes, at a steady pace, with his whole weight, and it is three hours to dawn.', 'You wait until he stops to see whether you have risen. “Oh,” says Gan. He helps you brush off the flour.', 'You are kneaded.'),
        rung('Yuan, who was ninth', 'He looks both ways first.', 0.85, 'force', 'He covers eight sides, very well, one after another. There is nobody there. It leaves the front quite open.', 'You walk up the middle and put a hand on his chest. He stands there. “They would have had that side,” he says.', 'He is guarding eight people, and you are not going to get past all of them.'),
        rung('Mei, who sews', 'She has taken the thimble off.', 1, 'guard', 'She does nothing for a long while. Then it is one stitch, very fast, from below, always to the same place, and she is sorry before it lands.', 'You have your arm there when it comes. She looks at the arm. “Good,” she says, and lets out her breath as if she had been holding it for some years.', 'You feel a tap, under the ribs. In the old days, it would have been the last thing that you felt. She goes to fetch you some water.'),
        rung('Uncle Cinder', 'He has put on his spectacles.', 1.2, 'speed', 'He explains each hold as he puts it on. The explanation is excellent, and has three parts.', 'You are out of it during the second part. The children cheer. He says that he had better shorten that.', 'By the third part you cannot move, and have understood why.', { insight: 'balance' }),
      ],
      top: '“Again,” says Uncle Cinder. He has written it down on a slate for himself, in two parts.',
    }],
    tasks: [
      {
        id: `${FIRE}.eight`, title: 'The other eight', land: L, sub: 'Yuan, who was ninth', keep: 'eight names, learned by heart', use: { is: 'show', to: `${FIRE}.doudou`, says: 'You say them to Doudou, all eight, in their order. She says them after you. She wants to know who they are. “They would have been your uncles,” says Mei, without looking up from the needle. Doudou says them again, faster, to skip to.' }, when: { hours: [17, 23], done: [`${FIRE}.masks`] },
        asks: ['“I am the only one now who knows all of them,” says Yuan. “I have been thinking. If a cart hits me, that is nine at once.” He is not asking for anything. He moves the pot a little. “It is not long,” he says. “It is eight names. You need not have liked them.”', '“Little Fu always went in front. Behind him went the two Shens, the older one first. Then came Bao, who sang.”'],
        parts: [
          { is: 'solve', says: 'Say the first four back to him, in the order they walked in.', right: ['fu', 'shenOld', 'shenYoung', 'bao'], wrong: '“No,” he says gently. “He would not have liked to walk there.”', turns: [{ id: 'bao', label: 'Bao' }, { id: 'shenYoung', label: 'The younger Shen' }, { id: 'fu', label: 'Little Fu' }, { id: 'shenOld', label: 'The older Shen' }] },
          { is: 'solve', nextDay: true, says: '“Then Mu, who was afraid of dogs, so that we put him in the middle. Then Tall Ren, and Ren who was not tall. Then Gu. Then me.” Say those.', right: ['mu', 'renTall', 'ren', 'gu'], wrong: '“There was a dog on that side,” says Yuan.', turns: [{ id: 'gu', label: 'Gu' }, { id: 'ren', label: 'Ren, who was not tall' }, { id: 'mu', label: 'Mu' }, { id: 'renTall', label: 'Tall Ren' }] },
        ],
        end: 'You say all eight. He listens with his head on one side, as one does to hear whether a door has shut. “Now there are two of us,” he says. The next morning he crosses the road by the ford without looking, and a carter shouts at him, and he waves.',
      },
      {
        id: `${FIRE}.signs`, title: 'A stone, when her arm is up', land: L, sub: 'Old Pan of the vents', again: true, gives: { skill: 'beastTaming' }, when: { hours: [5, 20] },
        asks: ['From the ridge one can see the whole way down to the water, and the one who is asleep across it. “He lies there until dusk,” says Old Pan, “and the soup wants water now.” She will stand up here with her arm. “Arm down, you walk. Arm up, you are a stone. You will not see why. I shall.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'waterSkin', marks: [
          at('panArm', 'Her arm is up already. You have one foot in the air. You learn a good deal about that foot.', 6),
          at('panGlaze', 'A line runs through the sand as if somebody had drawn a hot poker along it, and the edges are like glaze. It is still warm. You step over it.'),
          at('panStone', 'Up. You are a stone. A real one beside you opens an eye, as large as a plate and quite gold, and looks at the two of you, and shuts it.', 8),
          at('panWater', 'The river. You let the skin fill from below, so that it does not gurgle. Farther up something else is drinking. Neither of you mentions it.', 5),
          at('panBack', 'And back up, with twice the weight. Her arm has been up the whole time for the last ten steps. It was only a cramp, she says.', 4),
        ], spoilt: { moved: 'You moved. So did the sand, all the way across. You are up on the ridge again before you know that you have run, and Old Pan is still pointing at where you were. “A stone,” she says, “does not have elbows.”' } }],
        end: 'She pours it into the pot. “He knew,” says Old Pan. “He always knows. He only wants to see one take the trouble.”',
        later: { asks: ['“Soup,” says Old Pan, and holds out the skin. “He is lying the other way round today. So the head is where you went last time.”'], ends: ['“Good,” she says. “You blinked once. I have not told him.”', 'She has you do it once more in front of the tents, dry, for the children. They are much better stones than you.'] },
      },
    ],
    newThings: [{
      id: 'burntMask', by: 'fire', name: 'Something black, at the edge of the fire', use: 'Look, and let it lie', hidden: { until: [{ chose: 'emberWastes:ashenWanderersFire.hunter', as: 'gone' }] },
      text: [
        { says: ['It lies with its face to the ground. The crack goes the whole way through now. Somebody has put a bowl upside down over it, so that the wind should not turn it round.'] },
      ],
    }],
    changed: [{ id: 'maskBowl', when: [{ chose: 'emberWastes:ashenWanderersFire.hunter', as: 'gone' }], model: 'potClay', by: 'fire' }],
  },
  // ---- 372. Twin Basin Baths
  {
    id: BATHS,
    people: {
      nuan: { works: [{ is: 'rooms', inn: `${BATHS}.restHall`, label: 'Ask for a bed in the rest hall' }], offers: [`${BATHS}.mount`], asks: [{ id: 'when', ask: 'When is the hot one hottest?', says: 'Just before the evening, when they bank the furnaces in the valley and it has nowhere else to go. In the morning you can put a child in it. My husband could have told you why. He is there, asking.' }] },
      tian: { lines: [{ says: 'You go into the one with the lid off. I saw it. I have been coming here for sixteen years, and I have never gone past the salve. I am going to tell them about it down there. It will make a change from the Spring.', when: [{ depth: `${BATHS}.wallSeat`, of: 2 }] }] },
    },
    things: { wall: { works: [{ is: 'pool', pool: `${BATHS}.basins`, label: 'Choose a basin' }, { is: 'dwell', ground: `${BATHS}.wallSeat`, label: 'Sit until both are one' }] } },
    pools: [{ id: `${BATHS}.basins`, place: BATHS, name: 'The two basins, and what hangs off them', says: 'Two pools, a wall, and a row of tubs along the wall that a husband once built, each a little hotter than the one before. On each there is a wooden tag, and on each tag a word in his writing. He was not a man for figures.', pools: [
      { id: 'cold', name: 'The cold one: “OH”', heat: 1, says: 'It comes straight off Kunlun. For a moment you know precisely where you stop.' },
      { id: 'warm', name: 'The warm tub: “AH”', heat: 2, says: 'It is as warm as you are. You lose sight of your knees, and do not go after them.' },
      { id: 'salve', name: 'The herb tub: “IT STINGS”', heat: 2, herbs: [['bloodvine', 2], ['spirit_grass', 5]], says: 'Whatever is bruised says so, one bruise after another, like people at a meeting. Then they agree upon something, and are quiet.' },
      { id: 'hot', name: 'The hot one: “CAREFUL”', heat: 3, says: 'The miners make room without opening their eyes. You go down into it by the length of a finger at a time.', when: [{ did: `${BATHS}.bathe` }], shut: '“You have not done it the proper way round yet,” says Auntie Nuan. “Hot, cold, hot, and no noise. Then you may please yourself.”' },
      { id: 'source', name: 'The end tub: “I HAVE GONE TO LOOK”', heat: 5, herbs: [['flame_lily', 1], ['bloodvine', 3]], says: 'This is where it comes out of the rock. It hums. It is not a bath, it is an argument, and you win it by not saying anything.', when: [{ did: `${BATHS}.pipe` }], shut: 'There is a board over the end tub, and Auntie Nuan has put a stone on the board. “That one goes through the wall,” she says. “When the pipe is right, we shall see.”' },
    ] }],
    inns: [{ id: `${BATHS}.restHall`, place: BATHS, name: 'The rest hall', rooms: [
      { id: 'mat', name: 'A mat among the miners', price: 1, says: 'There are twelve mats in a row, on warm boards. Everybody lies on his back. Somebody says “good night”, and it goes along the row like a bucket.' },
      { id: 'screen', name: 'The mat behind the screen', price: 3, quiet: true, says: 'It is the turnip gentleman’s, when he is here. The screen has turnips on it. She had that done for him, and he has never known what to say about it.' },
    ], book: [
      '“My back,” somebody has written. That is all. There is a tick beside it, from another day, in the same hand.',
      '“Came with nine toes, left with nine toes. No complaints.”',
      '“A FINE PLACE,” writes a dealer in turnips. “I SPEAK AS A DEALER IN TURNIPS.”',
      '“To whoever took my socks: I have taken yours.” Below it: “They are better. Thank you.”',
      '“It has been thirty days. It is hot here,” says a letter that somebody has pinned to the page. “I believe that it is around the next corner. Keep my towel.” She has kept it. It is on the nail that they all go round.',
    ] }],
    grounds: [ground(`${BATHS}.wallSeat`, 'The wall between the pools', 'balance', 'element', 'It is a hand wide. On one side is what comes out of the fire, and on the other is what comes off the snow. Nobody tells you to sit there. One day you are just sitting there.',
      depth('One leg in each', 6, 'Your left leg tells you one thing and your right leg another, and both are quite sure. You had always thought that you were one person.', 'One basin is hot and the other cold, and there is a wall between them to sit on.'),
      depth('The small rain', 10, 'It falls only over the wall. Neither pool could make it by itself. You look up, and get a drop in the eye that is exactly as warm as you are.', 'You keep leaning to the one side. When the water was in the wrong pools, somebody had to put it right. Do that, and then come and sit.', [{ did: `${BATHS}.pipe` }]),
      depth('Neither', 16, 'For the length of a breath there is no left leg and no right leg, no hot and no cold. There is a wall, and somebody sitting on it. Then Qiang says something about supper.', 'It wants a steadier seat than you have. You have been told of it already, on a white bench and on a grey one.', [{ realm: 3 }, { depth: `${SNOW}.whiteSide`, of: 1 }, { depth: `${SNOW}.greySide`, of: 1 }])),
    ],
    tasks: [{
      id: `${BATHS}.mount`, title: 'A tired mule', land: L, sub: 'Auntie Nuan', again: true, pay: { stones: 6 }, when: { hours: [8, 20] },
      asks: ['The miners’ mule has pulled ore for six days, and it has a day off as well. Behind the cook house there is a trough that runs warm at one end and cool at the other. “He knows what he wants,” says Auntie Nuan. “You need only find out. And not the good towels.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'brushAndPail', marks: [at('legs', 'You begin at the feet, with the cool. He looks round to see who it is.'), at('shoulders', 'Warm, for where the collar sits. He leans on you, a little more, and a little more.', 8), at('ears', 'You go behind the ears with a corner of the cloth. His lower lip begins to hang.', 8), { id: 'stall', says: 'He goes into the stall by himself, and turns round, and sighs.' }], spoilt: { cold: 'You put the cold on his back. He has put you in the trough. It is all very quickly done, and neither of you mentions it.' } }],
      end: 'He is standing with his eyes shut, steaming gently. Auntie Nuan looks him over. She puts a towel on him, and it is one of the good ones.',
      later: { asks: ['He has been standing behind the cook house since it got light, with his collar off, waiting for you.'], ends: ['When you have done, he puts his chin on your shoulder and leaves it there. He is not light.', 'He has learned to turn the tap. She has had to take the handle off.'] },
    }],
  },
  // ---- 373 and 390. Leeward, and the first leaf
  {
    id: LEE,
    people: {
      jing: {
        lines: [{ says: 'You put the cloths on in time. There was not a grain on the leaf. They all came out to look, and nobody said a word. I hope that you were not hurt by it. It was applause.', when: [{ did: `${LEE}.cloths` }] }, { says: 'My aunt had forty years at the pans, and you have had this. Smell it. No, close your eyes. There is the ridge, and there is the morning. I have nothing left to tell you but where I keep the good basket.', when: [{ craft: 'tea', rank: 3 }] }],
        asks: [{ id: 'ash', ask: 'Does the ash do no harm here?', says: 'On the leaf it does. It makes it taste like an old hearth. But at the root it is the best thing there is. We take it off the top of the bush with one hand and put it down at the bottom with the other. My aunt used to say that the mountain sends us our manure by air, and has never learned to aim.' }],
        offers: [`${LEE}.cloths`], works: [{ is: 'craft', craft: 'tea', teaches: true, when: [{ did: `${LEE}.batch` }] }, { is: 'supply', house: `${LEE}.ship`, label: 'See what the tea has to travel in' }],
      },
      biyun: { offers: [`${LEE}.pour`], works: [{ is: 'order', maker: `${LEE}.blend`, label: 'Have something put up for you' }] },
      zhen: { asks: [{ id: 'bodhi', ask: 'What is that tree by the shrine?', says: 'It is a bodhi. It gives us one leaf in a good year. We have a meeting about it. The meeting is held without talking, and so it takes until the evening, and then somebody boils it, and we all have a sip and look at the wall.', when: [{ met: 'zhen', days: 2 }] }] },
    },
    things: { bushes: { works: [{ is: 'raw', raw: 'teaLeaf' }] }, loft: { works: [{ is: 'craft', craft: 'tea', label: 'Work at the pans' }] } },
    newThings: [{ id: 'firstBushes', by: 'bushes', name: 'The first leaf, on the bush', use: 'Roll up your sleeves', hidden: { until: [{ event: 'firstLeaf' }], hint: 'The oldest bushes. Somebody has tied a thread round one twig, to wait for spring.' }, offers: [`${LEE}.firstPick`], works: [{ is: 'order', maker: `${LEE}.firstTin`, label: 'Ask for a tin of today’s' }], text: [{ says: ['It is hardly a leaf at all. It is a green point with silver down on it, folded as small as a letter. The entire village is standing between the bushes in its socks.'] }] }],
    makers: [
      { id: `${LEE}.blend`, place: LEE, who: 'biyun', name: 'Put up at the tea house', says: 'Bi Yun does not sell what she would not drink. You bring what is to go in with the leaf, and she writes down how long, and folds the paper so that it makes no sound.', done: 'It is a small tin, wrapped in felt. On the label there is no name. There is a drawing of somebody listening.', makes: [made('dao_enlightenment_tea', 1, 8, [['jade_ginseng', 2], ['dew_lotus', 3], ['frost_orchid', 1]]), made('lotus_seed_cake', 1, 2, [['dew_lotus', 2], ['spirit_rice', 2]]), made('honeyed_rice', 1, 1, [['spirit_rice', 2], ['pale_honey', 1]])] },
      { id: `${LEE}.firstTin`, place: LEE, who: 'jing', name: 'A tin of the first leaf', says: 'There are four tins in a year. One goes to the hill, one goes to Grandmother Mo, and one goes over the sea. Qu Jing turns the fourth one round in her hands. “If you bring what we steep it with,” she says, “it would be quicker than by the ship.”', done: 'She puts it into your hands and keeps hold of it for a moment. “Not with a spoon,” she says.', makes: [made('dao_enlightenment_tea', 1, 4, [['jade_ginseng', 2], ['dew_lotus', 3], ['frost_orchid', 1]])] },
    ],
    supplies: [{ id: `${LEE}.ship`, place: LEE, name: 'What the tea travels in', says: 'The tea goes over the ridge and over the sea, and it takes up the smell of whatever it sits beside. Once it was fish. They have never got over it. So everything that it travels in must smell of nothing, and be mended, and be here before the ship is.', wants: [
      { goods: [['thin_cane', 12], ['lake_reed', 8]], says: 'Cane and reed, for baskets. “Not the ones that creak,” says Qu Jing, and then, “One may creak.”' },
      { goods: [['pressed_paper', 6]], says: 'Paper to line the chests. It must not rustle. Most paper rustles.' },
      { goods: [['beeswax', 10], ['twisted_rope', 5]], says: 'Wax for the seams, and rope that has been washed.' },
      { goods: [['forge_ash', 20]], says: 'Fine ash for the roots of the young bushes. It must be sieved. She holds up a sieve, in case you do not know the word, or are deaf.' },
    ], ranks: ['Walks on the grass', 'Shuts the gate without a click', 'Is left the key of the loft'], thanks: ['Somebody nods. Then you see that there are five of them, and all of them are nodding.', 'There is a pair of felt slippers by the gate, in your size.', 'The key of the withering loft hangs behind the door on a woollen thread. They have shown you where. Nobody has shown the sailor.'] }],
    tasks: [
      {
        id: `${LEE}.cloths`, title: 'Forty cloths before the ash', land: L, sub: 'Qu Jing, grower', again: true, pay: { itemId: 'pressed_paper' }, when: { hours: [6, 18] },
        asks: ['Even here a little ash comes over the ridge, when the mountain clears its throat. One hears nothing. One sees Qu Jing stand up straight. Then everybody has a corner of cloth in their hands, and nobody has said a word. The oldest bushes come first, because they cannot be got again.'],
        parts: [{ is: 'marks', says: 'There is time enough for it, if nobody drags a corner.', inOrder: true, holding: 'teaCloth', marks: [at('oldest', 'You have one corner, and somebody has the other. You both let go at the same moment.'), at('terraceTop', 'It comes down like a hand on a shoulder.', 6), at('terraceLow', 'Luoluo has a stone for each corner, and puts them down as if they were eggs.', 6), at('nursery', 'The youngest bushes are no higher than your knee. The cloth only just touches them.', 6)], spoilt: { rustled: 'It rustled. Forty people have stopped where they stand. Nobody looks at you. You fold it up, and shake out nothing, and begin again at the oldest.' } }],
        end: 'You let go of the last corner, and it comes down on the cloth, tick, tick. For once you can hear it all over the village. They stand and listen, with their faces turned up.',
        later: { asks: ['Qu Jing has stood up straight. The cloths are lying ready at the ends of the rows.'], ends: ['They shake out the cloths at the roots, all together, and it sounds like one person sighing.', 'Luoluo had the other corner. He hummed all the way along the row, and you were in step.'] },
      },
      {
        id: `${LEE}.pour`, title: 'The second cup', land: L, sub: 'Bi Yun, at the tea house', again: true, gives: { skill: 'cuisine' }, when: { hours: [8, 20], done: [`${LEE}.batch`] },
        asks: ['“Everybody can pick it,” says Bi Yun. “Then they go home and drown it.” She sets out the pot, the leaf, two cups and the small kettle. The pot is cold. A cold pot steals. The first water is not for you, it is only to wake the leaf. And there is one thing more, which nobody can do, and that is nothing.'],
        parts: [{ is: 'solve', says: 'Pour it. She will know by the sound.', right: ['warm', 'leaf', 'rinse', 'water', 'wait', 'pour'], wrong: 'She looks into the cup with great sympathy, and gives it to the plant. The plant has seen a good deal.', turns: [{ id: 'pour', label: 'Pour it out' }, { id: 'leaf', label: 'Put in the leaf' }, { id: 'wait', label: 'Do nothing' }, { id: 'warm', label: 'Warm the pot' }, { id: 'rinse', label: 'Wake the leaf, and pour that off' }, { id: 'water', label: 'Put on the water' }] }],
        end: 'She drinks. She puts the cup down on the felt. “I can taste the wall,” says Bi Yun. It takes you a moment to understand that this is where the bushes stood, and that you have not been in the way.',
        later: { asks: ['The pot is cold again, and so are the cups. Bi Yun has folded her hands. “From the beginning,” she says.'], ends: ['Two growers at the next table have been listening to you pour. One of them holds up his thumb, under the table, where only you can see it.', '“You waited one breath longer than last time,” says Bi Yun. “So did I, before I said so.”'] },
      },
      {
        id: `${LEE}.firstPick`, title: 'One leaf each', land: L, sub: 'The oldest bushes', when: { hours: [4, 12] },
        asks: ['On the first day everybody in Leeward picks one leaf, from the oldest first to the youngest, and a guest comes last. There are forty-five people. No one speaks. The leaf is gone from its twig before you have seen it done. When it is your turn Grandmother Mo has you by the wrist.'],
        parts: [
          { is: 'marks', inOrder: true, holding: 'oneLeaf', marks: [at('line', 'You stand behind Luoluo. He is holding his mouth shut with two fingers.'), at('bush', '“BEND IT,” says Grandmother Mo into the silence. You bend it. Tick.', 10), at('tray', 'You lay it on the tray beside the other forty-five. It is the smallest. Somebody moves it nearer to the middle.')], spoilt: { nail: 'You used the nail. Forty-five people have seen it. Grandmother Mo pats your hand, and turns you round to the bush again.' } },
          { is: 'choose', says: 'All the first leaves of a year make one pot. The guest says who has the first cup.', options: [
            { id: 'mo', label: 'Grandmother Mo', says: 'She drinks it standing up. “LAST YEAR’S WAS BETTER!” she shouts. She has said so for sixty years. All round you people are wiping their eyes.' },
            { id: 'boy', label: 'Luoluo', says: 'He takes it in both hands. He drinks, and thinks, and then, without knowing it, he hums. Nobody stops him. Old Zhen has turned to look at the spring.' },
            { id: 'hill', label: 'The hill', says: 'Bi Yun pours it out on the ground, slowly. You all look at the place. It has gone in at once, as if somebody had been thirsty.' },
          ] },
        ],
        end: 'Then the talking begins. You had not known that they could. It goes on until dark, all of it in whispers, and it is the loudest day of their year.',
      },
    ],
  },
  // ---- 374. False Light Shore
  {
    id: LIGHT,
    people: {
      zhong: { lines: [{ says: 'We are a harbour. I have always said so. Now there are people who come in, and say thank you, and go out again. It is no way to make a living. I have had to buy a second kettle.', when: [{ did: `${LIGHT}.swimmer` }] }], offers: [`${LIGHT}.channel`] },
      bo: { lines: [{ says: 'It is my turn. There is a list, and I can read it now, the boy taught me my name before he left. It is on every other line.', when: [{ did: `${LIGHT}.channel` }] }], asks: [{ id: 'lies', ask: 'How does one know a light that lies?', says: 'It walks. A harbour does not walk. In an hour ours had gone two fingers to the left, and the stars had not, and anybody could have seen it who had held up two fingers. And look underneath. If there is white under it that comes and goes, it is standing behind a rock. I did not look underneath.' }], offers: [`${LIGHT}.swimmer`, `${LIGHT}.shutter`] },
    },
    things: { beacon: { text: [{ says: ['It has no wheels. They took them off, and it stands on a square of stone where the channel is, with its back to the rocks. A string runs down from the shutter, and at the end of the string sits whoever’s turn it is.'], when: [{ did: `${LIGHT}.channel` }] }] } },
    changed: [{ id: 'trueLight', when: [{ did: `${LIGHT}.channel` }], model: 'reefLight', by: 'beacon' }, { id: 'dryShirts', when: [{ did: `${LIGHT}.swimmer` }], model: 'dyeRack', by: 'heads' }, { id: 'storeShelves', when: [{ did: 'emberWastes:falseLightShore.two' }], model: 'woodPile', by: 'heads' }],
    newPeople: [{ id: 'skipper', by: 'heads', name: 'A skipper with wet cuffs', who: 'He came in by the light. He sells what the ship has too much of.', look: 'fisherman', seen: [{ course: `${LIGHT}.shutter`, tier: 2 }], comes: { oneIn: 3 }, serves: ['trade'], goods: ['spirit_rice', 'hemp_robe', 'willow_perch'], lines: [
      { says: 'Nine, and three. I had my finger on the chart the whole time. There is no light there, on the chart. There are three crosses, and a note in my father’s hand: “Never.” I have sharpened a pencil.' },
      { says: 'I bring it in here now, instead of round the cape. They stand on the beach and wait for me, all of them, and it makes the hair rise on my neck. Then they carry the sacks.', when: [{ met: 'skipper', days: 2 }] },
      { says: 'You sat it out until it was light. I know, because I was out there and could not sleep, and counted along. On the chart it says “Nine and three” now. I have crossed out “Never”. My father’s pencil was harder than mine.', when: [{ course: `${LIGHT}.shutter`, tier: 3 }] },
    ] }],
    tasks: [
      {
        id: `${LIGHT}.channel`, title: 'Where the light should stand', land: L, sub: 'Crab Zhong, who says that it is his beach', when: { realm: 3, hours: [18, 5], done: [`${LIGHT}.lamp`] },
        asks: ['“It went out,” says Crab Zhong, “and now they do not come in at all, and we are eating limpets.” He scratches himself. “They pay people for that, in Keelrest. For a light. Did you know that? They pay you for it to be in the right place.” He has turned it over in his mind for a week. He has never put a lamp where there was water before. He does not know where to begin.'],
        parts: [
          { is: 'marks', says: 'Go along the beach and find the way in.', marks: [at('west', 'White water from here to the point. That is where the ruts lead to.'), at('smooth', 'Here there is a gap in the white, as broad as a street, and the water in it is dark and goes about its business.'), at('hill', 'From up here you see both. The gap runs straight at a flat rock behind the huts. Shirts are drying on it.')] },
          { is: 'solve', says: 'Now for the lamp. It is heavy, and he has only got people who can lift things. Tell them in what order.', right: ['shut', 'push', 'wheels', 'wick', 'open'], wrong: 'Out at sea something turns its head toward the rocks. “SHUT IT, SHUT IT,” shouts Crab Zhong, who has never shouted that before. Begin again, and begin with the shutter.', turns: [{ id: 'open', label: 'Open the shutter' }, { id: 'wheels', label: 'Take off the wheels' }, { id: 'push', label: 'Push it to the flat rock' }, { id: 'shut', label: 'Close the shutter' }, { id: 'wick', label: 'Trim and light the wick' }] },
        ],
        end: 'The light lies on the dark street in the water, all the way out. Nobody says anything. They stand round it as people stand round a calf. Then, very far off, a ship’s bell strikes twice, and Crab Zhong looks behind him to see whom they mean.',
      },
      {
        id: `${LIGHT}.shutter`, title: 'Nine, and three', land: L, sub: 'The man on watch', again: true, when: { realm: 3, hours: [18, 5], done: [`${LIGHT}.channel`] },
        asks: ['There is a string now, and a board that drops in front of the lamp. It is open while one counts nine, and shut while one counts three. A light that only shines might be anybody’s. “If it counts, there is somebody there,” says the man on watch. He gives you the string and half of the blanket. Out there they are counting too.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'shutterString', marks: [
          at('turn1', 'Nine. Three. It is quite easy.'), at('turn2', 'Nine. Three. It is easy as long as one does not think about it.'), at('turn3', 'The kettle boils. You do not look round.'), at('turn4', 'Two lights, one above the other, have come up over the edge of the sea. They go up and down.'), at('turn5', 'Something blue sits on the top of a mast, and hisses, and is on another. You count.'), at('turn6', 'The tide has turned. The two lights stand one behind the other. They have found the line.'),
          at('turn7', 'A red one comes up out of the water, very large. It is the moon. He says that he ran for the bell, the first time.'), at('turn8', 'Your arm does it now, and you are only there to keep it company.'), at('turn9', 'Nine. You can see your own hand, and the string, and that the sea is grey.'),
        ], spoilt: { lost: 'You were looking at the stars, and counted ten. Out there somebody has put down a pencil. The man beside you takes the string and gets it back into step.' } }],
        end: 'Nobody needs you any more. You go up the beach, and your lips are still moving.',
        later: { asks: ['He moves over, and the blanket is warm on that side. He is at six. You wait until he has got to three, and take the string.'], ends: ['Somebody out there has raised a lamp and lowered it, once. He says that it is not in the rules. He is very pleased.', 'You find that you have walked to the huts in step, nine and three, and that he has done so as well.'] },
        course: { by: 'marks', hand: 'tap', tiers: [{ name: 'Until the kettle boiled', marks: 3 }, { name: 'Until the tide turned', marks: 6, gives: { insight: 'light' } }, { name: 'Until it was light', marks: 9 }] },
      },
      {
        id: `${LIGHT}.swimmer`, title: 'Something in the surf', land: L, sub: 'The one on watch', again: true, pay: { stones: 8 }, when: { hours: [19, 6], done: [`${LIGHT}.lamp`] },
        asks: ['“There,” says the man on watch, and is on his feet. “No. There.” One sees it only on top of the wave: something round, and an arm. He has the rope over his shoulder already. He used to be out there himself. “You go in,” he says. “I hold. I am good at holding.”'],
        parts: [{ is: 'marks', inOrder: true, within: 140, holding: 'lifeRope', marks: [{ id: 'surf' }, { id: 'arm', says: 'It is a hand, and it has hold of you. That is the first thing. The rest of him comes with it.' }, { id: 'sand' }, at('shirt', 'Somebody has brought a dry shirt. Nobody has told him to.')], spoilt: { rocks: 'The wave has other ideas, and puts you both down on the wrong side of the rock. You feel the rope go tight. He is good at holding. Go in again.' } }],
        end: 'He is a ship’s cook, and has lost one shoe. He sits between the figureheads with a cup in both hands. “I saw the light,” he keeps saying. They all look at their feet. Then somebody gives him a shoe.',
        later: { asks: ['“There,” says the man on watch. The rope is lying ready, coiled, as a sailor coils it.'], ends: ['It is a dog. It shakes itself over all of them, one after another, and stays.', 'It is a barrel, and not a man at all. You have got it by the ear, and swim in with it, and nobody laughs until you do.', 'She has swum further than any of them could. She drinks the tea, thanks everybody, and asks how far it is to the next beach.'] },
      },
    ],
    newThings: [{
      id: 'openStore', by: 'heads', name: 'The wreckers’ store', use: 'Look in at the door', hidden: { until: [{ did: 'emberWastes:falseLightShore.two' }] },
      text: [
        { says: ['The door stands open. There are sixty clean places on the floor, in rows, each as large as a bale, and sand has begun to blow into the first of them.'] },
        { says: ['The door stands open, with a stone against it. There are sixty clean places on the floor. On the wall hangs a letter, from a bride. Nobody on this beach has said who put it up, and nobody has taken it down.'], when: [{ chose: 'emberWastes:falseLightShore.two', as: 'return' }] },
        { says: ['There are fifty-nine clean places on the floor, and one that somebody has slept in. The boots beside it have been turned towards the road.'], when: [{ chose: 'emberWastes:falseLightShore.two', as: 'leave' }] },
      ],
    }],
  },
  // ---- 375. The Buyers' Yard
  {
    id: `${PILL}Gate`,
    people: { ruan: {
      lines: [{ says: 'They have put you on the short list. It is a list of people who need not queue. It is quite short. Uncle Wei was offered it. He was horrified.', when: [{ supplied: `${PILL}Gate.store`, of: 2 }] }],
      works: [{ is: 'judge', eye: `${PILL}Gate.scales`, label: 'Stand beside her at the scales' }, { is: 'supply', house: `${PILL}Gate.store`, label: 'See what the valley will buy' }],
      asks: [{ id: 'cheat', ask: 'What do people try with the scales?', says: 'Wet moss at the bottom of the basket. A stone in the root. One man had taught his dog to put a paw on it. I bought the dog. He sits there now, and takes his paw off for nobody.' }],
    } },
    newPeople: [{ id: 'side', by: 'names', name: 'The man at the side hatch', who: 'He opens it for whoever is on the short list.', look: 'townsman', hours: [8, 18], seen: [{ supplied: `${PILL}Gate.store`, of: 2 }], serves: ['trade'], goods: ['flame_lily', 'calm_qi_pill', 'vitality_pill', 'spirit_grass_extract', 'refining_stone'], lines: [
      { says: 'Psst. No, you need not whisper. It is only that everybody does, at a hatch.' },
      { says: 'This morning’s lilies, before the queue has seen them. It is not cheaper. It is only fresher, and one does not have to hear about the goose.', when: [{ met: 'side', days: 2 }] },
    ] }],
    eyes: [{
      id: `${PILL}Gate.scales`, place: `${PILL}Gate`, name: 'What is in the basket', skill: 'herbGathering', ranks: ['May hold the basket', 'May shake the basket', 'Is asked by the thumb'],
      says: 'Mistress Ruan lifts the cloth off a basket and does not say anything. The seller does not say anything either. Everybody in the queue leans forward. “Well?” says Mistress Ruan. “Do I take it, do I take it for less, or do I give it back?”',
      answers: [{ id: 'good', label: 'Take it' }, { id: 'less', label: 'Take it, for less' }, { id: 'back', label: 'Give it back' }],
      lots: [
        lot('lily', 'good', 'Flame lilies. The petals are dull, and shut tight. When you hold one to your cheek it is warmer than your cheek.', 'They shut when they are cut, and keep the fire in. An open one has let it out already.'),
        lot('ginseng', 'back', 'Jade ginseng, as thick as a wrist, with fine legs. It is very heavy. Where the legs join there is a line, and the line is straight.', 'It has been cut, and there is a stone in it, and it has been glued. It is good glue. We might buy the glue.'),
        lot('vine', 'less', 'Bloodvine, in a roll. The outside is dark and wet. Further in the leaves have gone brown along the edge, like toast.', 'It was cut four days ago, and has been watered this morning. The stalk is still of use.'),
        lot('grass', 'good', 'Spirit grass, a whole bundle, full of earth. There is a beetle in it, alive, and annoyed.', 'The earth weighs something. But nothing with a beetle in it was picked last week.'),
        lot('lotus', 'less', 'Dew lotus, open, very white and wide. The seller says how beautiful it is. The dew has gone.', 'It was picked at noon. It is a flower now, and not a medicine, but it will do for soup.'),
        lot('marrow', 'back', 'Earth marrow root, washed, white, and all of one length. It smells of nothing. The seller has hurried a little in telling you where he dug it.', 'It is radish. Marrow root stinks, and nobody who has dug one is in a hurry afterwards.'),
        lot('orchid', 'good', 'Frost orchid, in a jar of snow. The snow has a crust. Your breath falls down in front of the jar.', 'It is keeping the snow, and not the snow the orchid. He need not have bothered with the jar.'),
        lot('ember', 'less', 'Ember ginseng, two roots, hot enough to have singed the basket. One has been nibbled at by something with small teeth.', 'It is a good root and a good mouse. We pay for the root.'),
      ],
      gives: [{ skill: 'herbGathering' }],
    }],
    supplies: [{ id: `${PILL}Gate.store`, place: `${PILL}Gate`, name: 'What the valley buys', says: 'It is a slate, as long as a door. The valley eats more herbs than it grows, and every morning somebody goes down the line with chalk. What is underlined is wanted today. What is underlined twice was wanted yesterday.', wants: [
      { goods: [['spirit_grass', 30]], says: '“Grass,” says Mistress Ruan. “Four hundred apprentices, and each of them begins with grass.”' },
      { goods: [['flame_lily', 2]], says: 'Two flame lilies. The Elder’s own are not to be cut this week. One of them has been unwell.' },
      { goods: [['bloodvine', 7]], says: 'Bloodvine for the salve. It is the old salve. There was a letter about it, with a turnip on.' },
      { goods: [['spirit_wood', 20], ['medicine_jar', 3]], says: 'Wood, and jars. The wood is for the furnaces, and the jars are because of the furnaces.' },
    ], ranks: ['Has a line on the slate', 'On the short list', 'Weighs it themselves'], thanks: ['She writes your name on the slate, spells it back to you, and gets it right.', 'She nods toward the wall. There is a hatch in it that you had taken for a shutter.', '“Weigh it yourself,” says Mistress Ruan, and turns her back. The whole queue falls silent. She has never turned her back upon the scales before.'] }],
  },
  // ---- 376. The Sick House
  {
    id: `${PILL}Sick`,
    people: {
      xi: {
        lines: [
          { says: 'You looked along the bench and took the one who had stopped complaining, and nobody had told you to. You had better have an apron. It is the one with the burn in the pocket.', when: [{ chose: `${PILL}Sick.bed`, as: 'stoker' }] },
          { says: 'The arm has skin on it again. You were right about the arm. You were not right about the stoker, and neither would I have been, at your age. I was not. I still know his name.', when: [{ chose: `${PILL}Sick.bed`, as: 'burnt' }] },
          { says: 'That mother has sent a cheese. It is for you. She has written that you looked at her. I would like you to eat it, and also to remember who was carried in at midnight.', when: [{ chose: `${PILL}Sick.bed`, as: 'child' }] },
          { says: 'I did not hear you last night. I lay there and listened for you, and I did not hear you. Do you know how long it is since I lay there and heard nothing? The spare key is on the nail.', when: [{ course: `${PILL}Sick.lamp`, tier: 3 }] },
        ],
        works: [{ is: 'order', maker: `${PILL}Sick.shelf`, label: 'Have medicine made up' }], offers: [`${PILL}Sick.bed`, `${PILL}Sick.walk`, `${PILL}Sick.lamp`],
      },
      two: { asks: [{ id: 'back', ask: 'How is the back?', says: 'It bends. It bends one way. I am to try the other on market day. There is a young fellow in bed five who blew himself up over an examination, and he reads to me. It is all about furnaces. I have not understood a word of it, and I sleep like a stone.' }] },
    },
    newPeople: [{ id: 'five', by: 'two', name: 'The disciple in bed five', who: 'Outer disciple. He is wrapped up to the nose, and wishes to talk.', look: 'discipleMale', lines: [
      { says: 'It was going so well. That is what I should like people to know. Up to then it was going very well.' },
      { says: 'Eleven steps! With a stick, but eleven! I could see the chimneys from the window. I have only got to get back down there, and do it again, but this time without the last part.', when: [{ did: `${PILL}Sick.walk` }] },
    ] }, { id: 'stoker', by: 'two', name: 'A stoker who does not groan', who: 'He was on the bench, on the day when there was one bed.', look: 'porter', seen: [{ did: `${PILL}Sick.bed` }], lines: [
      { says: 'I groaned for two hours, and they brought me tea. Then I had no breath to groan with, and somebody looked round. I tell the boys that now. When it is quiet, look round.' },
      { says: 'I went off the bench at midnight, and took a flowerpot with me. It is all right. You had never seen it before. You will have seen it now.', when: [{ chose: `${PILL}Sick.bed`, as: 'burnt' }] },
      { says: 'They had the child in, and quite right. I have three. Then I lay down on the floor for a moment, and there were eight people round me. I never got so much tea in my life.', when: [{ chose: `${PILL}Sick.bed`, as: 'child' }] },
      { says: 'Back at the furnace since the ninth, on half days. I have come for the bandage, and to sit on the bench. I sit next to whoever says that it is nothing. It is surprising how many of them go in first now.', when: [{ met: 'stoker', days: 3 }] },
    ] }],
    topics: [{ id: `${PILL}Sick.bench`, place: `${PILL}Sick`, name: 'Who is worst off', says: 'Whoever makes a noise has breath to make it with. One looks for the quiet one.' }],
    makers: [{ id: `${PILL}Sick.shelf`, place: `${PILL}Sick`, who: 'xi', name: 'The shelf behind the door', says: 'Nobody pays to be looked at here. But if somebody well wants something to take on the road, that is another matter, and they bring the herbs, and what they pay goes on the plate. Healer Xi makes it up at night, when it is quiet.', done: 'The label says what it is for. Under that she has written, “If you do not need it, there is a jar by the door.”', makes: [
      made('minor_healing_pill', 2, 1, [['spirit_grass', 2], ['dew_lotus', 1]]), made('vitality_pill', 2, 4, [['bloodvine', 2], ['dew_lotus', 2]]), made('plain_antidote', 1, 2, [['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]]), made('meridian_mending_pill', 1, 10, [['bloodvine', 2], ['frost_orchid', 1]]),
    ] }],
    tasks: [{
      id: `${PILL}Sick.bed`, title: 'One bed, and three on the bench', land: L, sub: 'Healer Xi Rong', gives: { topic: `${PILL}Sick.bench` }, when: { hours: [8, 20] },
      asks: ['Healer Xi has stopped beside you with her arms full of sheets. One bed is free. There are three on the bench who ought to have it, and she has somebody’s head to hold for the next hour. “You look,” she says. “I shall do whatever you say. There is nobody else here to ask.”'],
      parts: [
        { is: 'marks', says: 'Look at all three before you say anything.', marks: [
          at('stoker', 'A stoker. He has been groaning since he came, and everybody has been sorry for him. Now he has stopped. He is a good deal paler, and says that it is much better.'),
          at('burnt', 'An apprentice has burnt his arm from the wrist to the elbow. It is white and dry, and does not hurt at all, he says. He is very pleased, and shows it round.'),
          at('child', 'A child, hot, and crying, and kicking the bench. The mother has not slept. She does not ask for anything. She only looks at the door of the ward, and then at you.'),
        ] },
        { is: 'choose', says: 'Whoever makes a noise has the breath to make it with. But there is more than one way of being quiet. Who has the bed?', options: [
          { id: 'stoker', label: 'The stoker', says: 'He says that there are others who are worse off, and falls over. It takes three of you. The apprentice has stopped smiling, and holds his arm nearer to himself. The mother is given the healer’s own chair.' },
          { id: 'burnt', label: 'The apprentice', says: 'He says that it is really not necessary. Behind the curtain you can hear him asking why it does not hurt, and nobody answering at once. The stoker nods to you, very white, and says that he can wait.' },
          { id: 'child', label: 'The child', says: 'It is asleep before the sheet is over it, and so is the mother, on the floor, holding one foot of it. The apprentice looks at his arm. The stoker says that he would have done the same.' },
        ] },
        { is: 'marks', nextDay: true, says: 'Come back tomorrow, and look at what came of it.', inOrder: true, marks: [at('bedSix', 'The bed has been slept in, and somebody has made it again, with the corners tucked under.'), at('porch', 'The other two were on the floor of Healer Xi’s own room. She had the bench. There is a print of it on her cheek.', 5)] },
      ],
      end: '“There were three, and there was one bed,” says Healer Xi. “One gets better at the looking. One does not get better at the bed.”',
    }, {
      id: `${PILL}Sick.lamp`, title: 'Down the ward and back', land: L, sub: 'Healer Xi Rong', again: true, when: { hours: [20, 5], done: [`${PILL}Sick.bed`] },
      asks: ['Somebody goes through at night with a lamp, to see that they are all breathing. There are eight beds. The boards creak, and the ones who sleep worst lie nearest to the door. “In at the first board and out at the last,” says Healer Xi. She means your breath. She has done it every night for twenty years, and has never been able to hear whether she is any good.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'shadedLamp', marks: [
        at('bed1', 'An old woman. She has one eye open. She shuts it, out of politeness.'), at('bed2', 'He bends one way in his sleep as well.'), at('bed3', 'Nobody. The blanket is folded. You had known him to say good day to.'), at('bed4', 'She sleeps with her fists shut. You wait for the blanket to move. It moves.'),
        at('bed5', 'He is wrapped up to the nose, and tells you in his sleep how much of everything goes in.'), at('bed6', 'Two feet, a hand, and the ear of a cloth horse.'), at('bed7', 'He is awake. He has been crying. You go by exactly as slowly as you did by the others.'), at('window', 'The window. You breathe out, and it goes white, and then one can see the chimneys through it.'),
      ], spoilt: { creak: 'The board by the stove. Eight people turn over, one after another, like a page. You stand there with the lamp and wait until it is quiet, and go back to the door.' } }],
      end: 'Eight, and all of them breathing. You write down an eight in the book, below all the other eights.',
      later: { asks: ['The lamp is standing ready with a cloth round it. Tonight there are two new ones.'], ends: ['Seven and a cat. You write that down.', 'The one who was awake last time is asleep. You had not known that you were going to be so glad about it.'] },
      course: { by: 'marks', hand: 'breath', tiers: [{ name: 'As far as the empty bed', marks: 3 }, { name: 'As far as the horse', marks: 6 }, { name: 'As far as the window', marks: 8 }] },
    }, {
      id: `${PILL}Sick.walk`, title: 'Eleven steps', land: L, sub: 'Healer Xi Rong', gives: { karma: 1 }, when: { hours: [8, 18] },
      asks: ['The disciple in bed five has been lying down for three weeks. He can get up. He has been told so. “He has worked out exactly how much it will hurt,” says Healer Xi, “and he is good at sums.” It is eleven steps to the window. From the window one sees the chimneys.'],
      parts: [
        { is: 'marks', says: 'Go beside him, on the side where he does not ask you to.', inOrder: true, marks: [at('edge', 'He sits on the edge of the bed. The floor is a long way down. He tells you about ratios.'), at('three', 'Three. He has not noticed that he has stopped talking.', 6), at('seven', 'Seven. His hand is on your arm. It weighs about as much as a furnace door.', 8), at('sill', 'Eleven. He has hold of the sill.', 8)], spoilt: { hurried: 'You went at your own pace, and not at his. He is back on the bed, grey, and says politely that it is not your fault. Begin again from the edge.' } },
        { is: 'choose', says: 'Yellow smoke, white smoke, and from one chimney it is black. He looks at that one. “Somebody has lost it,” he says. “They will be so frightened.” What do you say?', options: [
          { id: 'first', label: '“You will be able to tell them.”', says: 'He thinks about it, all the way back to the bed. That is twenty-two steps. By the evening somebody has been brought in, with no eyebrows, and is given bed six. You can hear the two of them from the porch.' },
          { id: 'again', label: '“Will you go back?”', says: '“Oh, yes,” says he, quite surprised. He had not known it until then either. He asks you for a pencil. He would like to look over the last part again.' },
          { id: 'nothing', label: 'Say nothing, and stand there', says: 'You both look at the smoke until it has turned white. “There,” he says. He lets go of your arm. He does not seem to notice that he has done so.' },
        ] },
      ],
      end: 'Healer Xi goes past with a bucket. She looks at the empty bed, and at the window, and puts the bucket down, and picks it up again.',
    }],
  },
  // ---- 377. The Outer Court
  {
    id: `${PILL}Outer`,
    people: {
      dabao: { offers: [`${PILL}Outer.shares`], works: [{ is: 'rooms', inn: `${PILL}Outer.three`, label: 'Ask whether there is a bunk free' }] },
      ning: { works: [{ is: 'bench', craft: 'cuisine', label: 'Borrow a corner of his kitchen' }, { is: 'gift', likes: ['wine_plum_season', 'boar_tusk', 'mud_eel', 'rice_vinegar'], says: 'He shuts the kitchen door first. He looks at it, and holds it to the light. He puts it away behind the marrow, where no elder has ever looked. “It is for my nose,” says Chef Ning. “My nose has done nothing wrong.”' }], asks: [{ id: 'duck', ask: 'How was the duck done?', says: 'He looks at the marrow. Then he tells you. It takes most of an hour, and he uses his hands. At the part with the skin he has to stop. Nobody has come in, but outside, under the window, there are eleven outer disciples sitting on the ground in a row, with their eyes shut.', when: [{ bond: 'ning', of: 2 }] }] },
    },
    things: { notice: { text: [{ says: ['“Deliveries. The jar arrives, or you do not.” Next to it is a new sheet. “EXAMINATION. Every tenth day. Three questions and a furnace. Those who have passed may stop asking what the questions are.”', 'Underneath somebody has written the questions. Underneath that somebody has written, “Not any more.”'], when: [{ read: 'dorm' }] }], works: [{ is: 'contest', contest: `${PILL}Outer.exam`, label: 'Put your name down for the examination' }] } },
    newPeople: [{ id: 'shu', by: 'notice', name: 'Senior Sister Shu', who: 'She teaches the first year. She has taught it for eight.', look: 'discipleFemale', hours: [6, 18], offers: [`${PILL}Outer.first`], works: [{ is: 'bench', craft: 'alchemy', label: 'Use a beginner’s furnace' }], lines: [
      { says: 'This end is hot. That is the first lesson. You laugh. I have had to give it twice this morning.' },
      { says: 'They go up the hill after a year, and some of them get to be somebody. Then they come back, and tell me that they have forgotten which end is hot. I think that they do it to please me.', when: [{ met: 'shu', days: 2 }] },
      { says: 'Passed! They have let you off the washing up for a week. I would do it all the same, if I were you. One hears everything there.', when: [{ won: `${PILL}Outer.exam` }] },
    ] }],
    inns: [{ id: `${PILL}Outer.three`, place: `${PILL}Outer`, name: 'Dormitory Three', rooms: [
      { id: 'bunk', name: 'The bunk under the leak', price: 1, says: 'There are twenty bunks and nineteen disciples. It is not a bad leak. It has a cup under it, and the cup has a name.' },
      { id: 'duckBunk', name: 'The bunk by the door with the duck', price: 1, says: 'One can lie here and look at the duck. There is a rota for it. They have let you go in front.', when: [{ did: `${PILL}Outer.pepper` }] },
    ], book: ['“Slept well. Dreamt of soup with something in it.”', '“Somebody recites the hundred herbs in his sleep. He leaves out the forty-first. We have told him. He failed on the forty-first.”', '“There is a pepper in the roof. I was not told. I only sneezed.”', '“To the guest: if a bell rings, get up. If two bells ring, get up faster. If there is no bell and it is warm, go out by the window.”'] }],
    contests: [{
      id: `${PILL}Outer.exam`, place: `${PILL}Outer`, name: 'The outer examination', on: { every: 10, day: 7 }, by: { skill: 'alchemy' }, gives: { skill: 'alchemy' },
      says: 'It is held in the yard, on benches, with a furnace for each. Guests may sit it. They are even asked to, since it makes the others try harder. Your alchemy is what is examined. What you do with the three questions is the rest.',
      turns: [
        { says: '“First question,” says the examiner. “You are given herbs for ten pills, and there are eleven sick.”', options: [
          { id: 'ten', label: 'Make ten, and draw lots', by: 2, says: '“And the eleventh?” he says, writing. It is not a good sort of writing.' },
          { id: 'eleven', label: 'Make eleven, each a little smaller', by: 12, says: '“And tell them so?” he says. “And tell them so,” you say. He dips his brush again.' },
          { id: 'more', label: 'Send for more herbs', by: 5, says: '“They will be so glad,” he says, “next week.”' },
        ] },
        { says: '“Second question.” He sets down two pills. They are both round, and both smell as they should. One of them is on the fourth heat. “Which would you take?”', options: [
          { id: 'left', label: 'The shiny one', by: -4, says: 'He touches it with the end of the brush. It is dust.' },
          { id: 'right', label: 'The dull one', by: 8, says: 'He nods. He eats it himself. He has had a headache since the first bench.' },
          { id: 'neither', label: '“Neither. I am not ill.”', by: 14, says: 'He looks up for the first time today. Two benches away Senior Sister Shu is having some trouble with her face.' },
        ] },
        { says: '“Third. Your neighbour’s furnace is about to go. Yours is just coming to the point.”', options: [
          { id: 'mine', label: 'Finish your own', by: -6, says: 'It goes. You are both of you under the bench. “It was a good pill,” you say. It was.' },
          { id: 'shout', label: 'Shout, and stay', by: 4, says: 'He gets clear. Yours has caught a little, on the one side, while you were shouting.' },
          { id: 'both', label: 'Bank yours, and pull him out', by: 14, says: 'You put down the ash, and take him by the belt. When you come back yours has been waiting for you. That is what banking is for.' },
        ] },
      ],
      rivals: [
        { name: 'Zhou Dabao', strength: 22, says: 'He is hoping that there will be no smells in it.' }, { name: 'The one who recites in his sleep', strength: 34, says: 'His lips are moving. He has just gone past forty.' }, { name: 'A pair of twins from Slagfoot', strength: 46, says: 'They have been told to sit apart. They are looking at each other over eleven people.' }, { name: 'Somebody’s grandmother', strength: 60, says: 'She has always wanted to. She has brought her own spoon.' },
      ],
      won: '“Passed,” says the examiner, “and first.” He gives you back your paper. He has written on it, very small, “I should have liked to have had you as a neighbour.”', placed: '“Passed,” says the examiner. It is a small word, and people have been carried round the yard for it.', last: '“In ten days,” says the examiner. He says it kindly. He sat it four times.',
    }],
    tasks: [
      {
        id: `${PILL}Outer.shares`, title: 'Four dormitories, one cart', land: L, sub: 'Zhou Dabao', again: true, pay: { stones: 6 }, when: { hours: [6, 12] },
        asks: ['The cart has come with the week’s herbs for the outer court, and whoever shares them out is hated until the next cart. Today it is Zhou Dabao. He would like it to be you. “Give it to whoever is furthest behind,” he says. “Everybody says that they are furthest behind. It is in how they say it.”'],
        parts: [{ is: 'guess', says: 'Who has the first basket?', tries: 1, wrong: 'They take it, thank you, and share it with those who should have had it. It is all done behind the wash house, with great dignity. Come back with the next cart.', among: [
          { id: 'one', label: 'Dormitory One', tell: 'Dormitory One has sent nobody. There is a note. “We manage.” It is written on the back of a herb wrapper, and the wrapper has been licked clean.' },
          { id: 'two', label: 'Dormitory Two', tell: 'Dormitory Two has sent the smallest, with an empty basket. He is holding it so that one can see that it is empty, and it is he who is ashamed.' },
          { id: 'three', label: 'Dormitory Three', tell: 'Dormitory Three says that it needs nothing, it is only looking. Seven of them are only looking. They have been boiling the same root since washing day.' },
          { id: 'four', label: 'Dormitory Four', tell: 'Dormitory Four does not complain at all. They only ask, in passing, how long one can keep a fire going on chair legs.' },
        ] }],
        end: 'It is all shared out, and nobody is quite content, and nobody is behind the wash house. “That is as good as it gets,” says Zhou Dabao, with respect.',
        later: { asks: ['The cart is here, and Zhou Dabao is behind it. “You did it so well,” says a voice.'], ends: ['Three of the four nod to you. It is a record.', 'Somebody has left half a boiled marrow on your bag. It is meant as thanks. It is all they have.'] },
      },
      {
        id: `${PILL}Outer.first`, title: 'Which end is hot', land: L, sub: 'Senior Sister Shu', again: true, gives: { skill: 'alchemy' }, when: { hours: [7, 17] },
        asks: ['“We make the plainest pill there is,” says Senior Sister Shu. “Grass, three handfuls. Everybody can make it. That is why you can see so well what they are doing wrong.” She has an apprentice in front of each furnace. One learns it, she says, by telling somebody.'],
        parts: [{ is: 'solve', says: 'The apprentice looks at you with the lid in one hand and the grass in the other. Tell her what comes first.', right: ['wash', 'fire', 'pot', 'grass', 'lid'], wrong: '“Like this?” says the apprentice, and does it. Senior Sister Shu is there with the wet blanket before you have drawn breath. “Everybody does that once,” she says to both of you.', turns: [{ id: 'grass', label: 'Put in the grass' }, { id: 'lid', label: 'Put on the lid' }, { id: 'wash', label: 'Wash the grass' }, { id: 'pot', label: 'Warm the pot' }, { id: 'fire', label: 'Light the fire' }] }],
        end: 'It is small, green and rather flat on one side. She holds it out to you on her palm and cannot speak. It is her first. You remember that there is a first.',
        later: { asks: ['There is a new apprentice in front of the furnace, and she has the lid on her head, to have her hands free. “Tell her,” says Senior Sister Shu.'], ends: ['This one has come out square. Nobody knows how. Senior Sister Shu keeps it.', '“This end is hot,” the apprentice tells you afterwards, very seriously, in case you had not known.'] },
      },
    ],
  },
  // ---- 378. The Thousand Furnaces
  {
    id: `${PILL}Furnaces`,
    people: {
      tao: { asks: [{ id: 'floors', ask: 'Which floor is for me?', says: 'The first, if you are asking. The second, if somebody is waiting for the pill. For the third, one has to be sent for. The furnaces are no better up there, you understand. They are only less forgiving, and people take that for quality.' }], works: [{ is: 'borrow', lender: `${PILL}Furnaces.keys`, label: 'Ask about the keys' }] },
      hong: { works: [{ is: 'judge', eye: `${PILL}Furnaces.ash`, label: 'Read the ash with her' }], lines: [{ says: 'You said “grey, a pill, and she was crying” before I had got the shovel under it. Thirty years, and I thought that I was the only one who could see that.', when: [{ eye: `${PILL}Furnaces.ash`, of: 2 }] }] },
    },
    things: { tower: { works: [
      { is: 'bench', craft: 'alchemy', label: 'Brew on the first floor' },
      { is: 'bench', craft: 'alchemy', label: 'Brew at your own furnace, with the key', when: [{ lent: `${PILL}Furnaces.keyTwo` }] },
      { is: 'dwell', ground: `${PILL}Furnaces.fires`, label: 'Watch the fires' },
    ] } },
    newPeople: [{ id: 'dou', by: 'tower', name: 'Alchemist Dou', who: 'She works on the second floor, to order, and has not looked up since the spring.', look: 'townswoman', hours: [8, 22], works: [{ is: 'order', maker: `${PILL}Furnaces.orders`, label: 'Order something difficult' }], lines: [
      { says: 'Put it there. Not there. There. Who are you? Never mind. Did you bring the ginseng?' },
      { says: 'You again. I have looked at you today. You have a face. I shall try to remember it, but I am in the middle of something.', when: [{ met: 'dou', days: 3 }] },
    ] }],
    lenders: [{ id: `${PILL}Furnaces.keys`, place: `${PILL}Furnaces`, who: 'tao', name: 'Keys on a board', says: 'Every furnace of the second floor has a key, and every key has a lump of slag tied to it, so that nobody shall walk off with it in a pocket. People have. They walk with a list.', things: [
      { id: `${PILL}Furnaces.keyTwo`, name: 'The key of the ninth furnace', says: 'She is called Aunt. She burns evenly, and hates to be hurried. For a week she is yours, and nobody else may put a pot on her. She makes no better a pill than another would. It is only that she will know you.', days: 7, back: 'Big Tao weighs the slag in his hand, and hangs it up. “How is she?” he says. You tell him. He asks after each of them like that.' },
      { id: `${PILL}Furnaces.apron`, name: 'A stoker’s apron', says: 'It is leather, and older than you are. It has been burnt in the shape of everybody who ever wore it.', days: 5, back: 'He looks it over for a new burn, and finds it, and is satisfied. “So you did work,” he says.' },
    ], late: '“There is a line at the ninth,” says Big Tao. “They are all looking at the hook. I said that you had only gone to dinner. That was last market.”' }],
    makers: [{ id: `${PILL}Furnaces.orders`, place: `${PILL}Furnaces`, who: 'dou', name: 'Second floor, to order', says: '“I can do these,” says Alchemist Dou, and pushes a list along the bench with her elbow. “I can do others too, but not for people. For people I do these.” The difficult ones are at the bottom, and she wants to have seen you a few times first.', done: 'It lies in a twist of silk on the corner of the bench. She has forgotten that it is yours. You have to tell her. “Is it?” she says. “It is very good.”', makes: [
      made('burning_blood_pill', 1, 8, [['flame_lily', 2], ['blood_essence', 1]]), made('iron_marrow_pill', 1, 12, [['bloodvine', 3], ['boar_tusk', 2]]), made('clear_mind_pill', 1, 8, [['frost_orchid', 2], ['spirit_jade', 2]]), made('purity_refining_pill', 1, 18, [['frost_orchid', 2], ['thunderwood_bark', 1]], 1),
    ] }],
    grounds: [ground(`${PILL}Furnaces.fires`, 'Three floors of fire', 'alchemy', 'element', 'From the stair one sees into all three floors at once. Each fire has its own colour and its own voice. A disciple is sitting there with a wet blanket, looking relaxed. He moves over.',
      depth('Red', 6, 'The first floor burns red, and noisily. It is a fire that says everything it thinks. One can learn a great deal from somebody like that, and be glad to go home.', 'The door on the first floor stands open, and there is a stool.'),
      depth('Yellow', 10, 'On the second floor it is yellow, and steady, and talks in a low voice about work. You find that you have been breathing with it. The disciple with the blanket nods. He does that too.', 'They all look the same to you still. It is the ash that tells them apart, and somebody carries it past you every morning.', [{ eye: `${PILL}Furnaces.ash`, of: 1 }]),
      depth('The one that is hardly there', 15, 'On the third floor there is almost nothing to see. It is a shaking in the air, over a bed of white. It has stopped showing off. It is the hottest thing in the valley, and somebody up there is talking to it as one does to a horse.', 'You see an empty grate, and wonder what they are all looking at. There is a heat that nobody uses. Read about that one first.', [{ knows: `${PILLS}.terraceFire` }]),
      depth('House Six', 20, 'And from here one can see House Six, which went out in the year of the long drought. The door is a little red round the edges. That is a fire as well. It is kept by nobody, and by everybody, for dumplings, and it has never once gone wrong.', 'There is a fourth fire, and it is not in the tower. You have walked past it. Everybody does, rather quickly.', [{ did: `${PILL}Furnaces.warm` }, { realm: 3 }])),
    ],
    eyes: [{
      id: `${PILL}Furnaces.ash`, place: `${PILL}Furnaces`, name: 'What they left in the grate', skill: 'alchemy', ranks: ['Holds the bucket', 'Holds the shovel', 'Is asked how it went'],
      says: 'Auntie Hong of the Ash goes round at dawn, when nobody is there, and knows by noon how everybody is. She tips the shovel toward the light. “How did it go?” she says. She means the pill. She means the other thing too.',
      answers: [{ id: 'good', label: 'It was a good pill' }, { id: 'plain', label: 'It was a pill' }, { id: 'lost', label: 'They lost it' }, { id: 'never', label: 'They never began' }],
      lots: [
        lot('white', 'good', 'It is white as flour, right down to the bars, and it lies quite level. There is a clean ring where the pot stood.', 'Everything burnt that was meant to, and nobody poked at it.'),
        lot('grey', 'plain', 'It is grey and lumpy, and there are three black sticks in it that were put on toward the end.', 'They ran short, and hurried, and it came out all the same. That is most pills.'),
        lot('teeth', 'lost', 'There is something round and black in it, with the marks of teeth.', 'He bit on it, to be sure. Then he was sure.'),
        lot('wood', 'never', 'The wood is laid, very neatly, in a cross. It has not been touched. There is a cushion in front of the door, with a dent in it.', 'He sat there all night. It is often so in the first year. I leave him a bun.'),
        lot('wall', 'lost', 'There is hardly any ash in the grate. There is a good deal of it on the wall opposite.', 'Well, that one began, at any rate.'),
        lot('ring', 'good', 'It is pale, and there is a blue line through it, as thin as a hair, all the way round.', 'It went over the fourth heat, and somebody held it there. I know of three who can.'),
        lot('wet', 'lost', 'It is one grey cake, and hard. It has been under water.', 'They put it out. It takes courage to do that in time. She will have had none left over for being proud of it.'),
        lot('many', 'plain', 'There are four layers, grey, black, grey, black, like a cake.', 'He opened the fire, and shut it, and opened it. He does not trust her. She did it in spite of him.'),
      ],
      gives: [{ insight: 'fire' }],
    }],
  },
  // ---- 379. The Herb Terraces
  {
    id: `${PILL}Terrace`,
    people: {
      heban: {
        lines: [{ says: 'Yours has come up. I read to it, when I am at that end. I hope that you do not mind. It has heard the beginning of the divorce now, so it will have to have the rest.', when: [{ met: 'heban', days: 3 }, { did: `${PILL}Terrace.water` }] }],
        asks: [
          { id: 'newBook', ask: 'Tell him about a cook in Azure Cloud', says: '“Two thousand?” says Su Heban. “All at once?” You have to tell him the whole of it, on a small stool, with your back to the beds, and quite loudly. At the place where it burns, and one is to say nothing and not to stir, the lilies go very still. “They have had that,” he says. “All of them have had that.”', when: [{ studied: 'azureFoothills:azureShelves.bowls' }] },
          { id: 'sequel', ask: 'Tell him about a card that says “Kind”', says: '“Forty numbers,” says Su Heban. He sits down. He would like to know what they had done. You say that it does not say. “Then I shall read them the numbers,” he says, “and they can think about it over the winter. It is a long winter, for a lily.”', when: [{ studied: 'soulValley:hallOfSmallNames.kind' }] },
        ],
        offers: [`${PILL}Terrace.water`],
      },
      ye: { lines: [{ says: 'He reads them “Two Thousand Bowls” now, and somebody has begun to salt the third bed. It is he. He says that they had asked for it. They are doing very well, and I shall never forgive either of you.', when: [{ studied: 'azureFoothills:azureShelves.bowls' }, { did: `${PILL}Terrace.read` }] }], asks: [{ id: 'glass', ask: 'What do you do against the ash?', says: 'Mats for the low beds, glass for the good ones, and I shout. The glass cracks if it comes down hot. Then one takes off one’s coat. I have had nine coats. The lilies have never been touched.' }], offers: [`${PILL}Terrace.mats`] },
    },
    newThings: [
      { id: 'plot', by: 'beds', name: 'A bed with your name on a stick', use: 'Kneel down at it', hidden: { until: [{ did: `${PILL}Terrace.water` }], hint: 'The last bed on the third step is empty. A small stool stands in front of it, waiting for somebody.' }, works: [{ is: 'grow', as: 'plot', label: 'See to your bed', crops: ['spiritGrass', 'bloodvine', 'flameLily', 'emberGinseng'] }], text: [{ says: ['It is two steps long and one wide, and the earth is as red as a brick, and warm. Su Heban has put up a stick with your name on it. The lilies next door have turned round to see.'] }] },
      { id: 'hotBed', by: 'plot', name: 'The bed over the warm pipe', use: 'Feel the earth', hidden: { until: [{ did: `${PILL}Terrace.mats` }], hint: 'A bed steams a little, on the fifth step. It is one of the good ones, and not for guests.' }, works: [{ is: 'grow', as: 'hotBed', label: 'See to the warm bed', crops: ['flameLily', 'emberGinseng'] }], text: [{ says: ['A pipe from the furnaces goes under it. What grows here thinks that it is always the end of summer. Ye Caiwei gave you the bed that she dries her coats on.'] }] },
    ],
    changed: [{ id: 'plotStick', when: [{ did: `${PILL}Terrace.water` }], model: 'plantingBed', by: 'beds' }],
    tasks: [
      {
        id: `${PILL}Terrace.water`, title: 'Seven steps of water', land: L, sub: 'Su Heban, grower', when: { hours: [4, 10] },
        asks: ['Water comes in at the top and has to have been everywhere by the time it is at the bottom. Between every two steps there is a little gate. “If they are all open, it runs straight through and nobody has had any,” says Su Heban in his flat loud voice. “If they are all shut, the top drowns. My father could do it asleep. He was often asleep.” He will be at the far end, reading. He gives you the hook for the gates.'],
        parts: [{ is: 'solve', says: 'Let it in. When a step is full, let it down to the next, and only then stop the one above.', right: ['inlet', 'gate1', 'stop', 'gate2', 'shut1', 'drain'], wrong: 'A brown wave goes over the third step, with a stool on it. The stool goes past Su Heban, who reads on. Shut everything, and begin at the inlet.', turns: [{ id: 'gate2', label: 'Open the lower gate' }, { id: 'inlet', label: 'Open the inlet' }, { id: 'drain', label: 'Open the drain' }, { id: 'stop', label: 'Stop the inlet' }, { id: 'gate1', label: 'Open the upper gate' }, { id: 'shut1', label: 'Shut the upper gate' }] }],
        end: 'It goes down all seven, one after another, and each of them shines for a moment and drinks it up. At the bottom it is a trickle, and a frog. “Asleep, nearly,” says Su Heban. He shows you an empty bed on the third step. He has been wondering whom to give it to.',
      },
      {
        id: `${PILL}Terrace.mats`, title: 'Whoever is nearest', land: L, sub: 'Ye Caiwei, who shouts', again: true, pay: { itemId: 'flame_lily' }, when: { hours: [6, 20], done: [`${PILL}Terrace.racks`] },
        asks: ['She has one eye on the sky, as ever. “It is going to,” says Ye Caiwei. She means that the mountain is going to. There are six mats at the ends of the beds, rolled up. They have to lie flat before the first of it is down, and they have to be weighted, or it simply gets in underneath. “ASH!” shouts Ye Caiwei. You are nearest.'],
        parts: [{ is: 'marks', inOrder: true, within: 95, holding: 'reedMat', marks: marks('mat1', 'mat2', 'mat3', 'weights', 'glass') }],
        end: 'You stand under the eaves with her and listen to it come down on the mats. You have lost a button. She looks at you as at a dearest friend. It lasts until the ash stops.',
        later: { asks: ['“ASH!” shouts Ye Caiwei. She has not even looked to see who it is.'], ends: ['She has taken off her coat for the last bed. That makes ten.', 'When it is over you shake out the mats together. Your corners meet, and her nose is black, and so is yours.'] },
      },
    ],
  },
  // ---- 380. The Testing Court
  {
    id: `${PILL}Testing`,
    people: {
      jian: {
        lines: [{ says: 'I have put you on the brass. No, no, not with the others. On the other wall, where the living are. There are two of us.', when: [{ eye: `${PILL}Testing.grey`, of: 3 }] }],
        works: [{ is: 'judge', eye: `${PILL}Testing.grey`, label: 'Say what it is, without tasting' }],
        asks: [{ id: 'risk', ask: 'What happens if one is wrong?', says: 'Here, on the bench? Nothing. You say it, and I tell you. Nobody swallows anything until three people have looked at it, and I have slept on it. That is the difference between a tester and a brass plate.' }],
      },
      bolian: { offers: [`${PILL}Testing.drop`] },
    },
    eyes: [{
      id: `${PILL}Testing.grey`, place: `${PILL}Testing`, name: 'Pills without a label', skill: 'alchemy', ranks: ['May look', 'May smell', 'May be asked before lunch'],
      says: 'Tester Ji An puts a pill down on a white saucer, and moves back her chair. “You may look, and you may smell, and you may roll it,” she says. “If I see your tongue I shall send you home. What is it for?”',
      answers: [{ id: 'heal', label: 'It heals' }, { id: 'calm', label: 'It calms' }, { id: 'heat', label: 'It heats the blood' }, { id: 'spoilt', label: 'It has gone off' }, { id: 'poison', label: 'It is poison' }],
      lots: [
        lot('sweat', 'heat', 'It is dark red. It has made a wet ring on the saucer, and the ring is steaming.', 'It is sweating already. So would you. Flame lily, and blood in it.'),
        lot('grass', 'heal', 'It is green, plain and a bit crumbly. It smells of a meadow, and of lotus, and of somebody’s thumb.', 'That is grass and lotus. It is the one that they learn on, and it has saved more people than all the others.'),
        lot('almond', 'poison', 'It is white, and most beautifully made. It smells of almonds. There is no almond in any recipe of this valley.', 'When it smells of something nice, and you do not know why, move your chair back.'),
        lot('bloom', 'spoilt', 'It was brown once. Now there is a grey fur over it, as soft as a mouse, and when it is rolled one can hear something inside.', 'It is last year’s, and somebody has moved in.'),
        lot('slow', 'calm', 'It is pale blue. You roll it along the saucer, and it rolls, and slows, and stops. You notice that you have breathed out.', 'Lotus, and very little else. It works on some people before they have swallowed it.'),
        lot('fly', 'poison', 'It is grey, like every other. A fly has walked across the saucer. It went round the pill, at some distance, all the way.', 'She does not know anything about pills. She only knows about dying. Watch the fly.'),
        lot('crack', 'spoilt', 'It shines like a mirror. There is a line across it as fine as a hair. When you tap the saucer the line gets longer.', 'It was taken off on the fourth heat. By tomorrow it is dust. Dust does no harm, and no good either.'),
        lot('vine', 'heal', 'It is dull red, and heavy, and sticks to the saucer. It smells of iron and of earth. It is quite cold.', 'It is red as well, yes. But it is cold: bloodvine, not lily. It puts back what the other one burns.'),
      ],
      gives: [{ skill: 'alchemy' }, { topic: `${PILL}Testing.fly` }],
    }],
    topics: [{ id: `${PILL}Testing.fly`, place: `${PILL}Testing`, name: 'How a poison is told by looking', says: 'It smells of something nice, and you do not know why. And the fly goes round it.' }],
    tasks: [{
      id: `${PILL}Testing.drop`, title: 'One drop, and a chair', land: L, sub: 'Tester Mu Lian', again: true, pay: { stones: 12 }, when: { hours: [9, 17], done: [`${PILL}Testing.hour`] },
      asks: ['“They have a new one,” says Tester Mu Lian. “It is safe. It has been past Ji An, and past the fly. But nobody can say yet what it does, only that it does it for an hour.” He reads you what is on the slate. “You may see things. You may say things. You will not be able to run. If you do not like that, then say no, and I shall think the better of you.” You get one drop, a chair, and somebody to write it down.'],
      parts: [
        { is: 'marks', says: 'Sit down. He holds the slate where you can see it, so that you know what is written.', inOrder: true, marks: [{ id: 'chair' }, at('drop', 'It is on the tip of your tongue. It is not on anything else. That is the whole art.', 5), { id: 'wait', after: 15 }], spoilt: { left: 'You got up. He writes, “Subject went home.” He writes it quite kindly. It is a result too.' } },
        { is: 'guess', says: 'It has begun. What does it do? Say it while you still can.', tries: 2, wrong: '“That may just be you,” says Tester Mu Lian. He leaves the line open.', among: [
          { id: 'ears', label: 'One hears better', tell: 'The brass plates are humming. The dust comes down on the table, grain after grain, tick.' },
          { id: 'slow', label: 'Everything is slower', tell: 'A sparrow goes past the window. You have time to see it think of something.' },
          { id: 'truth', label: 'One says what one thinks', tell: 'He asks you whether the chair is comfortable. You hear yourself tell him about the chair, and then about his hat.' },
          { id: 'light', label: 'One weighs less', tell: 'Your feet have stopped touching. It is very little, one could slide a page under them. He slides a page under them.' },
        ] },
      ],
      end: 'He writes it down, and after it the hour, and after that your name. It wears off, beginning at the feet. “You were very clear,” says Tester Mu Lian. It is the highest praise there is here.',
      later: { asks: ['“Number two hundred and six,” says Tester Mu Lian. “It is safe, it has been past the fly. One hour, one drop, one chair. You may still say no.”'], ends: ['It wears off in the middle of a word. You will never know what the word was. He has written down the first half.', 'He has had the same drop, to keep you company. You both sit there for an hour, and get on very well.'] },
    }],
  },
  // ---- 381. The Elders' Court
  {
    id: `${PILL}Elders`,
    people: { kong: {
      lines: [{ says: 'I have written it under the name. “The recipe was right. The scales were wrong.” It has taken sixty years, and a stranger with ink on their nose. There is a scales maker in Cinderforge who has put up a small bottle in his window. Nobody asked him to.', when: [{ did: `${PILL}Elders.label` }] }],
      offers: [`${PILL}Elders.label`],
      works: [{ is: 'dwell', ground: `${PILL}Elders.bottlesSeat`, label: 'Sit in front of the bottles' }, { is: 'gift', likes: ['dew_lotus', 'medicine_jar', 'furn_waxCandle'], says: '“For them, or for me?” says Mother Kong. You say that you had not decided. “That is honest,” she says, and stands it on the shelf, at the end, where there is room.' }],
      asks: [{ id: 'empty', ask: 'Whom is the empty bottle for?', says: 'For the next one. There is always a next one. You think that is a cruel thing to have on a shelf. Every elder walks past it on the way to his furnace. I put it there. In the forty years since, we have needed eleven. In the forty before it was sixty.', when: [{ bond: 'kong', of: 2 }] }],
    } },
    newPeople: [{ id: 'lu', by: 'door', name: 'Elder Lu Zhi', who: 'She gives second opinions. She is feared for it.', look: 'oldWoman', hours: [9, 20], offers: [`${PILL}Elders.second`], works: [{ is: 'order', maker: `${PILL}Elders.rare`, label: 'Ask for one of the elders’ own' }], lines: [
      { says: 'You are quite right. Now tell me why, and we shall see that you are wrong.' },
      { says: 'I asked the disciples what they had learned from me. One said, “To look again.” I told him to look again. He was right.', when: [{ met: 'lu', days: 2 }] },
    ] }],
    makers: [{ id: `${PILL}Elders.rare`, place: `${PILL}Elders`, who: 'lu', name: 'The elders’ own list', says: 'It is a short list, and does not go down the hill. These are made by the elders with their own hands, and not for everybody. Elder Lu asks what it is for. She asks it twice, and listens to whether it is the same.', done: 'It lies in a box, on cotton, with a slip. The slip has two signatures. The second one says, “I should have done it differently.”', makes: [
      made('greater_vitality_pill', 1, 12, [['jade_ginseng', 3], ['bloodvine', 3]]), made('meridian_mending_pill', 1, 8, [['bloodvine', 2], ['frost_orchid', 1]]), made('purity_refining_pill', 1, 18, [['frost_orchid', 2], ['thunderwood_bark', 1]], 1),
    ] }],
    grounds: [ground(`${PILL}Elders.bottlesSeat`, 'Two hundred and twelve bottles', 'medicine', 'dao', 'There is a low stool in front of the wall, for whoever has to look for a long time. Every elder has sat on it once, on the evening before they were made an elder. They are not told what to think about.',
      depth('The names', 8, 'You read them, all of them, one after the other. It takes a good while. A cook. A magistrate. Somebody’s twins. After the first hundred you find that you are reading them aloud.', 'There are a great many names on the wall. Begin at the top.'),
      depth('The pills', 12, 'They were good pills. That is what is so hard to look at. Nearly every one of them would have cured the next person along. It was only this one that it met.', 'You have read the labels. You have not washed the bottles. There is an evening for that, and somebody who knows how.', [{ did: `${PILL}Elders.bottles` }]),
      depth('The empty one', 18, 'It has been washed. It stands there with the light in it. You think of the next thing that you are going to make, for whoever it may be, and of looking at it once more. That is all medicine is, it turns out. It is the once more.', 'There is a question on the shelf that nobody has asked. One of the labels does not agree with its pill. Find that first.', [{ did: `${PILL}Elders.label` }])),
    ],
    tasks: [
      {
        id: `${PILL}Elders.label`, title: 'The bottle that does not agree', land: L, sub: 'Mother Kong', when: { hours: [15, 22], done: [`${PILL}Elders.bottles`] },
        asks: ['While you were washing, one of them rattled wrongly. Mother Kong has set it aside. “I have been washing that one for forty years,” she says, “and I thought that it was my ears.” The label says: “An Rui, carter. Calming pill, three parts lotus. Too strong.” A calming pill is pale, and it floats.'],
        parts: [
          { is: 'marks', says: 'Look into it.', marks: [
            at('float', 'You put water into the bottle. The pill goes to the bottom, and lies there. It is far too heavy for lotus.'),
            at('ledger', 'The ledger of that year is in the elders’ hall. The recipe is there, and it is right. The herbs were weighed at the gate, on the new scales. That was the first week that they had them.'),
            at('weights', 'The old weights are still in the treasury porch, in a box. The one for three parts is as heavy as five.'),
          ] },
          { is: 'choose', says: 'So it was not the alchemist, who gave up his furnace for it and went away. It was a weight, and somebody at the gate who had trusted it. What is to be written on the label?', options: [
            { id: 'all', label: 'All of it', says: 'She writes very small, and it goes round the bottle twice. The next morning Mistress Ruan Cheng at the gate has every weight she owns out on the table, and is weighing them against each other. It had been her grandmother’s first week.' },
            { id: 'clear', label: 'Only that the alchemist was not to blame', says: '“Yes,” says Mother Kong. “The other can go in my book. The one who was at the scales has grandchildren, and they are good with their thumbs.” She writes his name on the label, beside the carter’s. She has the two of them stand together.' },
            { id: 'ask', label: 'Ask what the carter would have wanted', says: '“A carter?” says Mother Kong. She thinks. “He would have wanted somebody to look at the scales.” So she writes that. “LOOK AT THE SCALES.” She stands the bottle where everybody has to go past it.' },
          ] },
        ],
        end: 'She puts it back in its place, and it no longer rattles. It never did, perhaps. But she stands there with her head on one side, and hears nothing, and nods.',
      },
      {
        id: `${PILL}Elders.second`, title: 'A second opinion', land: L, sub: 'Elder Lu Zhi', again: true, gives: { skill: 'alchemy' }, when: { hours: [9, 20] },
        asks: ['“Here is a patient,” says Elder Lu, “and here is what three clever people have given him, and here he is still. They have all of them read his tongue. Nobody has read his shoes.” She has it on a sheet of paper. She turns the sheet round to you, and waits to disagree.'],
        parts: [{ is: 'guess', says: 'What is the matter with him?', tries: 2, wrong: '“That is what the second one said,” says Elder Lu. “He was very clever.”', among: [
          { id: 'pills', label: 'He is not taking them', tell: 'He thanks each of them so warmly. His pockets rattle. He has a dog, the paper says, and the dog has never been so well.' },
          { id: 'work', label: 'It is where he works', tell: 'He is always better on the fifth day, when he has the day off. By the evening of the first he has his cough again. There is yellow dust in the seams of his shoes.' },
          { id: 'sleep', label: 'He does not sleep', tell: 'He is grey, and drops things. He lives over the stoker’s yard, he says, but one gets used to it. He says it twice, having forgotten the first time.' },
          { id: 'grief', label: 'There is somebody missing', tell: 'It began in the autumn, on the ninth. He knows the day exactly. He has laid two spoons on the table, and only then does he see it, and he puts one back.' },
          { id: 'cure', label: 'It is the medicine', tell: 'He was a little tired. They gave him something for it, and he shook. They gave him something for that, and he could not eat. He now has something for the eating.' },
        ] }],
        end: '“Hm,” says Elder Lu. She looks for the hole in it. She turns over the paper, and looks on the back. “I should have put it differently,” she says at last. You are told afterwards that this has only been heard twice.',
        later: { asks: ['“Another one,” says Elder Lu. “Three opinions, and one patient. I hope that you are going to be interesting.”'], ends: ['“And why was it not the first thing that I thought of?” says Elder Lu. You say why. She is delighted. It is hard to tell, but she is.', 'She crosses out all three names at the bottom of the sheet, and hers with them, and writes, “Send him home.”'] },
      },
    ],
  },
  // ---- 382. The Flame Vault
  {
    id: `${PILL}Vault`,
    people: { fu: {
      lines: [{ says: 'You stood at the seventh line, and it bowed. My brother has seen that once. He thought that he had dozed off. I shall wake him. No. I shall write it down, and he will find it, and he will wake ME.', when: [{ course: `${PILL}Vault.near`, tier: 3 }] }],
      asks: [{ id: 'who', ask: 'Who may go in?', says: 'As far as the gate, anybody. As far as the first line, whoever is cold. Past that, those of the valley, from the inner disciples up, and only while one of us is awake. It is not that it would hurt you. It has never hurt anybody. We should only like to keep it so.' }],
    } },
    newThings: [{ id: 'lines', by: 'grate', name: 'Seven lines on the floor', use: 'Step up to the first', hidden: { until: [{ sect: 'hundredPills' }, { sectRank: 2 }], hint: 'There are lines on the floor in there, one behind the other. They are for the inner disciples of the valley.' }, offers: [`${PILL}Vault.near`], text: [{ says: ['The first is worn nearly through. The seventh is as good as new. Keeper Fu has opened the gate, by exactly as much as you are wide.'] }] }],
    things: { grate: { works: [
      { is: 'dwell', ground: `${PILL}Vault.old`, label: 'Look at it through the gate' },
      { is: 'bench', craft: 'alchemy', label: 'Brew on a taper of the old flame', when: [{ sect: 'hundredPills' }, { sectRank: 4 }, { course: `${PILL}Vault.near`, tier: 2 }] },
      { is: 'records', courses: [`${PILL}Vault.near`], label: 'See which line you have stood at' },
    ] } },
    grounds: [ground(`${PILL}Vault.old`, 'The flame that has not gone out', 'fire', 'element', 'It is not large. People are disappointed, for a moment. It is about as high as a hand and stands on a plain stone, and there is no wood under it. Then one notices that all the shadows in the room are leaning toward it.',
      depth('From the gate', 6, 'It moves when you breathe, and you are twenty steps away. After a while you move when it does. The keeper’s socks steam. It is a very friendly silence.', 'You may look at the old flame from the gate. Anybody may.'),
      depth('How it is kept', 12, 'Nobody feeds it. You see that now. They sit with it. Every night, for ninety years, one of the two of them has been awake, so that it should not have to burn for nobody.', 'There is something that the keepers do not tell a guest. They might tell somebody of the valley, or it might be learned elsewhere: how one looks after an ember.', [{ knows: `${TOMB}.embers` }]),
      depth('What it is waiting for', 20, 'It has been alight for longer than there has been a valley. It burnt before there were pills. It does not know that it is a treasure. It thinks that somebody went out of the room for a moment, and it has left itself on.', 'You are a guest here still, or a new disciple. Come back when you have stood nearer to it.', [{ course: `${PILL}Vault.near`, tier: 2 }, { realm: 3 }])),
    ],
    tasks: [{
      id: `${PILL}Vault.near`, title: 'One line nearer', land: L, sub: 'Keeper Fu, at the flame vault', again: true, when: { realm: 2 },
      asks: ['There are seven lines on the floor, painted by the first keeper, and at each of them it is a different fire. You walk up to one, you stand there for as long as it takes to be sure, and you go to the next, or you come back. “It is never the heat,” says Keeper Fu. “It is that it looks at you.” One of the disciples always waits at the gate with the wet blanket. He has never had to use it.'],
      parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'line1' }, at('line2', 'It is as warm as a stable.', 5), at('line3', 'Your sleeves have begun to lean.', 7), at('line4', 'It has seen you.', 9), at('line5', 'You find that you are standing up straight. You had not meant to.', 11), at('line6', 'Everything that you had ready to say to it has gone out of your head.', 13), at('line7', 'You bow. It bows. It may have been a draught.', 15)], spoilt: { back: 'You go back, facing it, as one does. The line where you stood is written down in the book, after “nothing to report”.' } }],
      end: 'You come back over all seven, backwards. Keeper Fu has got his boots on, out of respect.',
      course: { by: 'marks', tiers: [{ name: 'The third line', marks: 3 }, { name: 'The fifth line', marks: 5, gives: { body: true } }, { name: 'The seventh line', marks: 7, gives: { skill: 'alchemy' } }] },
    }],
  },
  // ---- 383. Cinderforge City
  {
    id: CINDER,
    people: {
      tie: {
        lines: [{ says: 'They followed YOU. Nine hammers. I put mine down, and stood there with my hands hanging, and I had never in my life heard it from outside. It is quite loud, is it not?', when: [{ won: `${CINDER}.nine` }] }],
        works: [{ is: 'bench', craft: 'forging', label: 'Take a place at the anvil' }, { is: 'contest', contest: `${CINDER}.nine`, label: 'Ask about the day of the hammers' }],
      },
      ru: { offers: [`${CINDER}.street`], works: [{ is: 'records', courses: [`${CINDER}.street`], label: 'See the marks on her bucket' }] },
    },
    newPeople: [
      { id: 'mu', by: 'anvil', name: 'Founder Mu Ying', who: 'She pours. She has the only quiet voice in the foundry street.', look: 'stallholder', hours: [6, 20], works: [{ is: 'order', maker: `${CINDER}.foundry`, label: 'Have something cast' }], offers: [`${CINDER}.pour`], lines: [
        { says: 'You need not shout. I read it off your mouth. We all do, in this street. It means that one cannot mutter.' },
        { says: 'That one is yours, there, under the sand. Do not touch it. I know that you want to. Everybody has a burnt finger, in this street, and it is always the same finger.', when: [{ met: 'mu', days: 2 }] },
      ] },
      { id: 'lin', by: 'ru', name: 'Landlady Lin of the stilts', who: 'Forty families live on her stairs, over the glow. She has the last house with a tree.', look: 'oldWoman', hours: [6, 22], works: [{ is: 'rooms', inn: `${CINDER}.stilts`, label: 'Ask for a room' }, { is: 'supply', house: `${CINDER}.stairs`, label: 'Ask what the stairs are short of' }], offers: [`${CINDER}.shift`], lines: [
        { says: 'Mind the ninth step. It is loose. It is loose so that we know when somebody is coming.' },
        { says: 'You trod over the ninth step. I did not hear you come. So now you live here, or you are a thief. You may peel these.', when: [{ met: 'lin', days: 3 }] },
      ] },
      { id: 'bo', by: 'anvil', name: 'Carter Bo Da', who: 'Ore down, slag up, and people on top.', look: 'porter', hours: [5, 21], works: [{ is: 'ride', line: `${CINDER}.oreCart`, label: 'Ask where the cart is going' }], lines: [
        { says: 'Sit on the sacks. Not that one. That one is still warm.' },
        { says: 'Up you get. She has asked after you. The mule.', when: [{ met: 'bo', days: 2 }] },
      ] },
      { id: 'jin', by: 'anvil', name: 'Caller Jin Sheng', who: 'He calls for the auction house, and practises in the street.', look: 'merchant', hours: [10, 22], serves: ['auction'], lines: [
        { says: 'Going! No, nothing, I am only warming up. Going! It has to come from the stomach.' },
        { says: 'We had a furnace door in last week, that somebody had been carried on. Six people wanted it. I do not ask. I say “going”.', when: [{ did: `${PILLS}.contest` }] },
      ] },
    ],
    inns: [{ id: `${CINDER}.stilts`, place: CINDER, name: 'The stilt house', rooms: [
      { id: 'landing', name: 'A mat on the third landing', price: 1, says: 'The warm air comes up through the boards, and with it everybody’s supper. By the time that you fall asleep you know who is having what.' },
      { id: 'tree', name: 'The room with the tree', price: 3, quiet: true, says: 'A persimmon grows through it, in at the floor and out by the roof. They built the house round it. It is the only thing in the street that does not hum.' },
    ], book: ['“Slept. Hummed. It is the house that hums. I did not notice until I was home, and it had stopped.”', '“There is a baby on the second landing with a voice like a caller. It has a future.”', '“Asked for a room without a glow. She gave me a hat.”', '“I came to sell bellows for a week, and married the fourth landing. Lin has let us have the cupboard.”'] }],
    makers: [{ id: `${CINDER}.foundry`, place: CINDER, who: 'mu', name: 'Mu Ying’s sand', says: 'The floor is black sand, and in the sand are holes in the shape of things that are not there yet. “You bring the metal,” says Founder Mu. “I have the holes.” What wants a hammer afterwards she takes over the way, to Master Tie, and you pay for that as well.', done: 'She breaks the sand off it with a small mallet. There is always a moment when one sees it for the first time, and she turns away for that.', makes: [
      made('copper_ingot', 1, 1, [['copper_ore', 4]]), made('iron_ingot', 1, 2, [['iron_ore', 4]]), made('iron_wok', 1, 5, [['iron_ore', 5], ['spirit_wood', 1]]), made('iron_hammer', 1, 4, [['iron_ore', 3], ['spirit_wood', 2]]), made('iron_pickaxe', 1, 5, [['iron_ore', 5], ['spirit_wood', 2]]), made('bronze_furnace', 1, 10, [['copper_ore', 10], ['iron_ore', 4]]), made('azure_steel_sword', 1, 24, [['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]], 1),
    ] }],
    supplies: [{ id: `${CINDER}.stairs`, place: CINDER, name: 'Forty families on one stair', says: 'What the furnaces need comes by the cart load. What the people need who feed the furnaces comes up the stairs, by hand, if somebody carries it. Landlady Lin has a string along the banister, and everybody ties a knot in it for what they have run out of.', wants: [
      { goods: [['spirit_rice', 25]], says: 'Rice. That is eleven knots, one above the other.' },
      { goods: [['willow_perch', 5], ['spirit_grass', 10]], says: 'Fish, for the sixth landing. They have got their grandmother with them, and she comes from a river.' },
      { goods: [['minor_healing_pill', 4], ['dew_lotus', 5]], says: 'Something for burns. It is always the same finger.' },
      { goods: [['rabbit_fur', 10], ['beeswax', 6]], says: 'Fur and wax, to stop their ears with. The night shift has to sleep in the day, and the day is made of hammers.' },
    ], ranks: ['Knows the ninth step', 'Has a hook on the landing', 'Has a knot of their own'], thanks: ['A door opens on every landing as you go down, and a hand waves from each.', 'There is a hook for your coat on the third landing. It has a number, as if it had always been there.', 'She ties a knot in the string, right at the top. “That is you,” says Landlady Lin. “So that somebody will notice when you run out.”'] }],
    rides: [{ id: `${CINDER}.oreCart`, place: CINDER, name: 'Bo Da’s ore cart', by: 'cart', fare: 2, hours: [5, 21], says: 'It goes round by all the villages, and up to the valley, with whatever is heavy. He takes people, since they are lighter than ore and complain less. The mule sets the pace. She has never been told that there is another.', stops: [
      { place: SLAG, name: 'Slagfoot' }, { place: COOL, name: 'Cooling Ford' }, { place: SALT, name: 'Saltash' }, { place: `${PILL}Gate`, name: 'The gate of the Hundred Pills' },
      { place: BATHS, name: 'Twin Basin Baths', when: [{ did: `${BATHS}.bathe` }], shut: '“Only for people who know how to behave there,” says Bo Da. “I have a towel to lose.”' },
    ], talk: [
      '“People ask what is under the city,” says Bo Da. “I say, the city. It is only hotter.”', '“She was a miner’s mule before. She stops at every hole, to be polite.”', '“If it rains ash, put the sack over your head. If it rains the other thing, put the sack over the mule.”',
      '“I took a man out to the Colossus once. He wanted to ask it something. He sat there for an hour. Then he said that it had been very helpful.”', '“You see that chimney? White smoke. Somebody is having a good day.”', '“My father drove this road, and his father. The road was over there then. It moved.”',
    ] }],
    contests: [{
      id: `${CINDER}.nine`, place: CINDER, name: 'The day of the ninth hammer', on: { every: 9, day: 4 }, by: { skill: 'forging' }, gives: { item: 'copper_ingot' },
      says: 'Eight of the hammers are always the same. The ninth place is open on this day to whoever asks. One leads the others through a blade, from the first heat to the water. The street stops to listen, which is to say that it puts down its own hammers. What you know of the forge counts for most. The rest is what you do when it is your turn.',
      turns: [
        { says: 'The bar comes out of the fire. It is orange at the end and red toward the tongs. Eight people look at you.', options: [
          { id: 'now', label: 'Strike now', by: 2, says: 'It moves, but at the red end it does so unwillingly. One of the eight clicks his tongue.' }, { id: 'back', label: 'Send it back to the fire', by: 12, says: 'Nobody has ever sent the first one back. The oldest of the eight smiles at the wall.' }, { id: 'water', label: 'Cool the bright end', by: -6, says: 'It sings. It should not sing yet.' },
        ] },
        { says: 'Now you lead. Tink, and they come in behind you. The third hammer is young, and rushes. In a moment all of them will be rushing.', options: [
          { id: 'louder', label: 'Hit harder, so that they hear you', by: 0, says: 'Now everybody hits harder. The blade is getting thin at one place.' }, { id: 'slower', label: 'Leave out one beat', by: 14, says: 'There is a hole. The third falls into it, and climbs out in step.' }, { id: 'shout', label: 'Shout at the third', by: -4, says: 'He reads it off your mouth. It was not a nice thing to say.' },
        ] },
        { says: 'It is the colour of a cherry, and you are standing at the trough. Now it can be spoilt only once.', options: [
          { id: 'straight', label: 'Straight in, point first', by: 14, says: 'It goes in like somebody who knows the house. There is one long breath of steam, and no sound at all.' }, { id: 'side', label: 'Lay it in flat', by: -6, says: 'It comes out in the shape of a smile. They hang it up with the others.' }, { id: 'wait', label: 'Wait for it to be darker', by: 3, says: 'It is safe, and a little soft. It will cut bread.' },
        ] },
      ],
      rivals: [
        { name: 'The third hammer’s cousin', strength: 24, says: 'He has come from Slagfoot, and has brought his own sandwiches.' }, { name: 'A bellows maker’s widow', strength: 40, says: 'She has listened to it through a wall for thirty years.' }, { name: 'Left-hand Shen', strength: 56, says: 'She stands on the other side of the anvil, where nobody else ever stands.' }, { name: 'A smith from Coldforge', strength: 72, says: 'He has taken off his furs one after another, and is down to his shirt. He looks very happy.' },
      ],
      won: 'They let you knock on the anvil in the square, once. Every shutter in the street goes up. There is a new hollow in it now, a very small one, and it is where you stood.', placed: 'One of the eight hands you a cup of water. It is the good water, from Ru’s own bucket.', last: 'Your blade is hung up in the row of smiles. It is a long row, says Master Tie, and his own first one is at the beginning of it.',
    }],
    tasks: [
      {
        id: `${CINDER}.street`, title: 'The whole street, and nothing spilt', land: L, sub: 'Water Carrier Ru', again: true, when: { hours: [6, 21], done: [`${CINDER}.water`] },
        asks: ['“You can carry it,” says Water Carrier Ru. “Now carry it when they are thirsty.” It is the change of the shift. From the square to the last furnace, a stop at every door, one ladle each, and back to the pump before the bell. She has scratched her own times into the side of the bucket. There is a mark at the very bottom. “That was the day of the fire,” she says.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'fullBucket', marks: marks('square', 'foundry', 'bellows', 'nailers', 'lastDoor', 'pump'), spoilt: { spilt: 'It is on the ground, and then it is in the air. Forty people watch it go, with their mouths open. Fill up again at the square.' } }],
        end: 'The bucket is empty, and your arms are so long that you could tie your shoes with them. All down the street there is a sound as of forty people putting down forty cups.',
        course: { by: 'time', tiers: [{ name: 'Before they go home', within: 150 }, { name: 'Before they sit down', within: 110 }, { name: 'Before they ask', within: 80, gives: { body: true } }] },
      },
      {
        id: `${CINDER}.pour`, title: 'Two on the ladle', land: L, sub: 'Founder Mu Ying', again: true, gives: { skill: 'forging' }, when: { hours: [6, 20] },
        asks: ['The ladle takes two people, and one of them is off with a burnt finger. It is full of something that looks like the sun, seen through a keyhole. You walk in step, you pour where she nods, and you never stop halfway. “If you have to sneeze,” says Founder Mu quietly, “have done it already.”'],
        parts: [{ is: 'marks', inOrder: true, within: 90, holding: 'ladlePole', marks: [{ id: 'lift' }, at('mouldBell', 'It goes in without a sound. The sand sighs.'), at('mouldPot', 'She nods. You tip. It is like pouring out a sunset.'), at('mouldNails', 'A hundred small holes. She does not breathe, and nor do you.'), { id: 'rest' }], spoilt: { stopped: 'You stopped in the middle, and it has set there, with a step in it. A bell with a step in it says “donk”. She throws it back into the furnace.' } }],
        end: 'The ladle is empty, and black, and is only a ladle. You both look at your hands. It is a habit here.',
        later: { asks: ['The ladle is full, and there is nobody on the other end. Founder Mu looks at you, and says something without any sound. It is “please”.'], ends: ['There was a drop over, and she lets it fall on the floor. It runs about like a mouse, and stops, and is a small round mirror. She gives it to a child.', 'One of the nails has your thumbprint on its head. It will be in somebody’s roof for a hundred years.'] },
      },
      {
        id: `${CINDER}.shift`, title: 'The day of somebody on nights', land: L, sub: 'Landlady Lin, on the stairs', when: { hours: [8, 16] },
        asks: ['The stoker on the fifth landing works at night. In the day the street beats iron, the baby cries, and the fish man calls. He has not slept since the new moon. Last night he put his coat into the furnace, and stood there holding the shovel. “I cannot stop the street,” says Landlady Lin. “I have thought about it. Where does one begin?”'],
        parts: [
          { is: 'marks', says: 'Go down and see what is making the noise.', marks: [
            at('fishMan', 'The fish man calls under every window. He calls under that one twice, for luck. It has never once bought anything.'),
            at('baby', 'The baby only cries when nobody is looking at it. There are nine old people on the stairs, with nothing to look at.'),
            at('nailer', 'The nailer’s bench stands against his wall. It could as well stand against the other. Nobody has ever thought of it, since nobody has ever said.'),
          ] },
          { is: 'choose', says: 'It is not the street. It is three people, and none of them has the least idea. What do you do?', options: [
            { id: 'tell', label: 'Tell the three of them', says: 'By the next day the bench has been moved, and the nine old people have a rota for the baby. The fish man goes past that window on tiptoe, with his basket held up like a hat, and whispers “Perch.”' },
            { id: 'meet', label: 'Bring them up to his door', says: 'They stand on the landing and look at him. He is asleep, sitting up, with his eyes open. Nobody says a word. The nailer takes off his boots before he goes down.' },
            { id: 'swap', label: 'Have him sleep in the room with the tree', says: '“It does not hum in there,” you say. Landlady Lin has kept that room for paying guests for thirty years. She goes and gets the key. In the evening he comes down, pink, and asks what day it is. He has bought a perch.' },
          ] },
        ],
        end: 'She unties a knot from the string. It had been there for so long that it has left a bend.',
      },
    ],
  },
  // ---- 384. Slagfoot
  {
    id: SLAG,
    people: { kuai: {
      lines: [{ says: 'You called the last one before I did. I was going to say it. I had my mouth open. My wife says that I sulked all through supper, and then I laughed so much that I had to go out.', when: [{ did: `${SLAG}.heat` }, { met: 'kuai', days: 3 }] }],
      asks: [{ id: 'colours', ask: 'What does the slag say?', says: 'Porridge with red specks: more fire. Bottle green: it is on its way, and has not made up its mind. White, and as thin as milk: she is eating the furnace, take the wood away. Then it comes off the rod like honey, in one long thread, and is black when it is cold. That is what one waits for. My wife says that I have never looked at her like that.' }, { id: 'bog', ask: 'Tell him about iron out of a bog', says: '“It GROWS?” says Smelter Kuai. You tell him that it does, in thirty years, if one leaves some. He looks at his mountain, which does not. He sends to Blackwind for a sack of it. It melts at the colour of weak tea, he tells you later, and smells of frogs, and makes the best hinges that he has ever seen.', when: [{ knows: 'blackwindMarsh:bogIronDiggings.bogIron' }] }],
      offers: [`${SLAG}.heat`], works: [{ is: 'bench', craft: 'forging', label: 'Use the small hearth' }, { is: 'order', maker: `${SLAG}.bars`, label: 'Have ore smelted' }],
    } },
    things: { heap: { text: [{ says: ['The heap has grown, and they have built it round the hollow. The leek has company: a second leek, and a very small wall against the wind, made of the good blue slag, the kind that you called.'], when: [{ did: `${SLAG}.heat` }] }], offers: [`${SLAG}.heap`] } },
    makers: [{ id: `${SLAG}.bars`, place: SLAG, who: 'kuai', name: 'Your ore, in his furnace', says: '“I do not make things,” says Smelter Kuai. “I make what things are made of.” He weighs your ore, and shows you the weight, and later he will show you what is left of it, which is less. He is always a little sorry about that.', done: 'It is still too warm to carry. It has the print of the sand on one side, and on the other a chalk mark, a leek.', makes: [made('copper_ingot', 1, 1, [['copper_ore', 4]]), made('iron_ingot', 1, 1, [['iron_ore', 4]]), made('refining_stone', 1, 2, [['copper_ore', 4]]), made('forge_ash', 3, 1, [['spirit_wood', 2]])] }],
    tasks: [{
      id: `${SLAG}.heat`, title: 'A heat of your own', land: L, sub: 'Smelter Kuai', again: true, gives: { skill: 'forging' }, when: { hours: [6, 20] },
      asks: ['The small furnace is cold, and it is yours until the evening. “I shall sit here,” says Smelter Kuai. “I shall not say a word.” He sits on his hands. Charcoal, ore, and crushed shell to make it run. Then one closes her with clay, and gives her air, and looks at what comes off the rod.'],
      parts: [
        { is: 'solve', says: 'Fill her from the top. What burns goes under what melts, and there is something burning over it as well.', right: ['coal', 'ore', 'shell', 'coal', 'clay'], wrong: 'A sort of whimper comes from the bench. “My cousin did it like that,” says Smelter Kuai. “It is still in there.” You take it all out again.', turns: [{ id: 'ore', label: 'Ore' }, { id: 'clay', label: 'Clay, all round the lid' }, { id: 'shell', label: 'Crushed shell' }, { id: 'coal', label: 'Charcoal' }] },
        { is: 'marks', says: 'Give her air, and look at the rod.', inOrder: true, holding: 'smeltRod', marks: [at('bellows', 'She breathes in with you.'), at('porridge', 'It comes off the rod in lumps, with red specks. That is your iron, and it is not coming out for that. More air.', 8), at('green', 'A drop hangs there, bottle green, and will not fall. Smelter Kuai has begun to hum.', 8), at('thread', 'It runs off in one long thread, like honey, and the thread does not break. The bench has fallen over behind you.', 10)], spoilt: { milk: 'You were enjoying yourself, and it has gone as thin as milk. The end of the rod is missing. He is holding his mouth shut with both hands. Take the wood away, and begin at the bellows.' } },
        { is: 'marks', says: 'Now, and quickly: the plug, the channel, the sand.', inOrder: true, within: 40, marks: marks('plug', 'channel', 'sand') },
      ],
      end: 'It lies in the sand and goes from white to red, and from red to nothing. “I did not say a word,” says Smelter Kuai. He is quite hoarse.',
      later: { asks: ['She has been swept out, and there is a stool beside her with a cushion on it. The cushion is for him.'], ends: ['It rings when you knock on it. He asks whether he might knock on it as well.', 'There is a bubble in one corner. He says that he has one in every heat, and that they are for the mountain.', 'His wife has brought out three bowls. She says that one could hear from the kitchen that it had gone well.'] },
    }, {
      id: `${SLAG}.heap`, title: 'What was thrown away', land: L, sub: 'The slag heap', again: true, pay: { itemId: 'copper_ore' }, when: { hours: [6, 19] },
      asks: ['Their grandfathers had smaller fires, and threw away what they could not melt. So there is metal in the old heap yet, for whoever goes along it with a hammer and knocks. Bad slag clinks. Good slag goes “tock”, and is too heavy for its size. It wants boots, says a boy, going by in none.'],
      parts: [{ is: 'marks', holding: 'pickHammer', need: 3, marks: [at('top', 'Clink. Clink. Tock.'), at('gully', 'The rain has done half the work here. It lies there as if somebody had set it out.'), at('oldFoot', 'It is the oldest part, brown and soft. There is a sandal in it.'), at('lee', 'You go carefully here, because of the leek.')] }],
      end: 'It is a hatful, rusty and ugly. Smelter Kuai looks into the hat. “That was my grandfather’s,” he says. “He would be furious.” He gives you clean ore for it.',
      later: { asks: ['It has slid a little in the night, as heaps do, and there is a new face to it.'], ends: ['One of them has a fern in it, in black, every leaf. You keep that one back, and he pretends not to have seen it.', 'The boy without boots has beaten you to the gully. He sells you his half for a look at your hammer.'] },
    }],
  },
  // ---- 385. Cooling Ford
  {
    id: COOL,
    people: { shui: {
      asks: [{ id: 'heat', ask: 'What do you do for heat sickness?', says: 'Wrists first. Then the neck. Then the feet, and slowly, slowly. People come in off the Wastes as red as crabs, and want to jump in. I had one who jumped. He stood up again on the other side of the pool, and said that he had seen his grandmother. She was well.' }],
      works: [{ is: 'borrow', lender: `${COOL}.line`, label: 'Ask for something off the line' }], offers: [`${COOL}.red`, `${COOL}.jars`],
    } },
    things: { falls: { works: [{ is: 'pool', pool: `${COOL}.falls`, label: 'Choose a place in the water' }, { is: 'dwell', ground: `${COOL}.rock`, label: 'Sit down on the rock beside her', when: [{ did: `${COOL}.stones` }] }, { is: 'water' }] } },
    grounds: [{
      id: `${COOL}.rock`, place: COOL, name: 'The second place on the rock', dao: 'water', kind: 'dao',
      says: 'She does not turn her head. She only moves her stick to the other side. The stone beside her has a hollow in it, and it is not quite your size.',
      depths: [
        { name: 'It is loud', hint: 'There is a second place on the rock.', minutes: 5, says: 'It roars. You want to say something, and see that it is no use, and shut your mouth again. She nods. It is what the place is for.' },
        { name: 'It is not loud', when: [{ realm: 3 }], hint: 'You are still listening to all of it at once. With a realm or two more behind you, you could listen to one drop.', minutes: 10, says: 'After a time you hear one drop. It comes from the very top, and takes as long as a sentence, and goes in just by your foot. Then you hear that all the rest is made of those.' },
        { name: 'What he heard', when: [{ depth: 'emberWastes:warmSnowHermitage.whiteSide', of: 2 }], hint: '“My husband sat in the snow first,” says the headman’s mother. “Up at the hermitage. On the white side. He said that one ought to know what it was before it fell down.”', minutes: 15, says: 'It has been snow. You know how that sat, up there, and said nothing, for a whole winter. Now it has been let go, and is telling it all at once. “There,” says the headman’s mother. “That took him nine years. He was not very quick. He was very nice.”' },
      ],
    }],
    pools: [{ id: `${COOL}.falls`, place: COOL, name: 'Below the falls', says: 'It has been snow, not very long ago, and it has not forgotten it. There are three places to sit, and the village has a name for each of them.', pools: [
      { id: 'edge', name: 'The Edge', heat: 1, says: 'It is for feet, children and the headman. You sit with your trousers rolled up, and something small nibbles at your heel.' },
      { id: 'pot', name: 'The Pot', heat: 1, says: 'The fall has worn a hole here as deep as your chin. It turns you round, slowly, as if it were looking you over.', herbs: [['dew_lotus', 3], ['spirit_grass', 4]] },
      { id: 'under', name: 'Under It', heat: 2, says: 'It comes down on your shoulders like a sack of coins. You cannot think. You had been thinking for days, and had not noticed how loud it was.', when: [{ did: `${COOL}.stones` }], shut: '“Not until you know how to sit,” says Aunt Shui. She looks at the rock. She does not look at the rock.' },
    ] }],
    lenders: [{ id: `${COOL}.line`, place: COOL, who: 'shui', name: 'Aunt Shui’s washing line', says: 'It goes from the falls to the headman’s chimney, and there is something on it for everybody. “You bring them back,” says Aunt Shui. She does not say what happens otherwise. There is a gap in the line, with one peg on it, and everybody in the village knows whose that is.', things: [
      { id: `${COOL}.towel`, name: 'A towel with a blue edge', says: 'It is rough, and dries by itself. Wetted, and laid round the neck, it is good for half a day’s walk through the Wastes.', days: 6, back: 'She smells it. “The vents,” she says. “And you sat on it.” Then she washes it, and hangs it up, and there is no gap.' },
      { id: `${COOL}.hat`, name: 'A straw hat with a wet lining', says: 'One fills the brim. It drips down the back of your neck all day long. People will laugh, for as long as it takes them to get hot.', days: 6, back: 'There is an ash crane’s feather in the band, which was not there before. She leaves it in.' },
    ], late: '“There are two pegs now with nothing on them,” says Aunt Shui. The headman’s mother has turned round, on the rock, to have a look at you.' }],
    tasks: [
      {
        id: `${COOL}.red`, title: 'As red as a crab', land: L, sub: 'Aunt Shui of the falls', again: true, pay: { stones: 6 }, when: { hours: [8, 20] },
        asks: ['A traveller has been brought in, across a mule. He has walked over the ash since the morning, and drunk his water by noon. He says that he is not hot any more. “That is the bad kind,” says Aunt Shui. “You do it. I have the soap. You remember the order?”'],
        parts: [{ is: 'solve', says: 'Cool him down, and slowly. If you begin in the wrong place, his heart will hear of it.', right: ['shade', 'wrists', 'neck', 'feet', 'sip'], wrong: 'He goes stiff, and his eyes roll up. Aunt Shui is there. “WRISTS,” she says. She puts him back in the shade, and you begin again.', turns: [{ id: 'feet', label: 'Put his feet in the water' }, { id: 'wrists', label: 'Wet his wrists' }, { id: 'sip', label: 'Let him drink, a sip at a time' }, { id: 'neck', label: 'Lay a cloth on his neck' }, { id: 'shade', label: 'Get him into the shade' }] }],
        end: 'He opens his eyes. He looks at the water, and at you, and at the rock. He looks away from the rock at once. “He will do,” says Aunt Shui.',
        later: { asks: ['There is another. It is a pedlar this time, with eleven pans on. “In the order,” says Aunt Shui, over the washing.'], ends: ['She sits up, and asks who has been singing. Nobody has. It is the falls.', 'He wants to pay. Aunt Shui points at the line with her chin, and he pegs out sheets until it is dark, and is very happy.'] },
      },
      {
        id: `${COOL}.jars`, title: 'Worth calling cold', land: L, sub: 'Aunt Shui of the falls', again: true, order: {}, when: { hours: [4, 11] },
        asks: ['In Cinderforge they pay for cold. The smiths want it for their troughs, and the people on the stairs want it to look at. It has to be drawn from under the fall, before the sun is on it, and packed in wet reed. “Every bump is a degree,” says Aunt Shui. “Walk as if it were asleep.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'coldJar', marks: [at('underFall', 'You hold it under until your hand does not belong to you.'), at('reed', 'Wet reed, twice round, and tied.'), { id: 'roadShade', says: 'You keep to the side of the road that has shade.' }, { id: 'stairs', says: 'On the third landing somebody lays a cheek against the jar, as you go by, and shuts her eyes.' }], spoilt: { shaken: 'You ran down the last hill. It is water now, like any other water. Go back.' } }],
        end: 'Landlady Lin takes off the lid. It breathes out, white. Eleven children put their faces into it, one after another, by age.',
        later: { asks: ['The jars stand in the wet reed. The sun is not yet over the hill.'], ends: ['The baby on the second landing has been held over the jar. It has stopped, in the middle of a scream, and is thinking.', 'There was a leaf in it, with frost on. It has gone from hand to hand up the whole stair.'] },
      },
    ],
  },
  // ---- 386. Emberhook
  {
    id: HOOK,
    people: { xie: {
      lines: [{ says: 'She has thirty children, and she has let you hold the slate. She has never let me hold the slate. I sat at the window and watched, and I have not been so moved since my wedding.', when: [{ bond: `${HOOK}.mother`, of: 3 }] }],
      asks: [{ id: 'worth', ask: 'What are scorpions good for?', says: 'For keeping people out of here. And for the venom. One drop is no good to anybody, and a tenth of a drop is good for the joints. The valley buys it. I milk them on soup days. They do not like it, but they come. I think it is the company.' }],
      works: [{ is: 'borrow', lender: `${HOOK}.shelf`, label: 'Ask her for the lamp' }, { is: 'order', maker: `${HOOK}.venoms`, label: 'Have something made against stings' }],
      offers: [`${HOOK}.milk`],
    } },
    things: { lamp: { text: [{ says: ['You hold the green lamp up to the wall. It is like holding it over a well full of coins. Two large ones have each other by the claws, and go to the left, and go to the right, quite slowly. That lasts all night. One walks round it.', 'Low down is a pale patch without any edges. That is moss. Granny Hook once hit it with a shoe for a whole winter.'], when: [{ lent: `${HOOK}.greenLamp` }] }] } },
    newThings: [{ id: 'pot', by: 'xie', name: 'A flowerpot with a slate on it', use: 'Lift the slate', hidden: { until: [{ did: `${HOOK}.milk` }], hint: 'A flowerpot, upside down, with a slate on top, and a stone on the slate. Granny Hook says: “Not yet. She does not know you.”' }, works: [{ is: 'care', beast: `${HOOK}.mother`, label: 'See to the lodger' }], text: [{ says: ['Whoever has children on her back is not trodden on in Emberhook, and is not milked either. She is brought here in a jar, and stays until the last of them has got down. The rent is one look a day.'] }] }],
    beasts: [{
      id: `${HOOK}.mother`, place: HOOK, name: 'The lodger', kind: 'scorpion', eats: ['bait_worms', 'beast_meat'], likes: 'bait_worms',
      says: [
        { of: 0, says: 'Nobody is at home, one would say. Then something brown moves over to let you see that it is brown. It is lumpy, and the lumps have legs.' },
        { of: 1, says: 'She has come as far as the rim. Her claws are like a crab’s and her tail is thin. She could pinch you, and has thought about it.' },
        { of: 2, says: 'One of the children has fallen off. It is as large as a grain of rice, and the colour of straw. You hold out a straw, and it climbs up, and she counts it. You could swear that she counts it.' },
        { of: 3, says: 'They have begun to get down by themselves. They run round and round in the pot, and each time that your shadow comes over it, all thirty of them are back on top of her. Then they see who it is.' },
        { of: 4, says: 'There is a skin lying by the door, whole, down to the claws. She has grown out of it. She sits beside it a size larger, and very pale and soft, and she has not hidden herself from you.' },
        { of: 5, says: 'The pot is empty. They have all gone home. But when you sit down on the step in the evening something wide and brown comes out of the wall, stops a hand’s breadth from your boot, and stays there until you get up.' },
      ],
      does: { feed: 'You put it down at the rim with the long tongs. She waits until you have looked away. Then it is not there.', groom: 'You go round the edge of the pot with a feather, for the dust. She lifts her feet out of the way, one pair after another.', sit: 'You sit by the pot with your boots on. Nothing happens at all, and she is a part of it.' },
      gives: [{ of: 1, gain: { skill: 'beastTaming' } }, { of: 2, gain: { topic: `${HOOK}.claws` } }],
    }],
    lenders: [{ id: `${HOOK}.shelf`, place: HOOK, who: 'xie', name: 'Granny Hook’s shelf', says: 'What one needs here hangs by her door. She lends it to anybody, because, she says, it is less trouble than the other thing.', things: [
      { id: `${HOOK}.greenLamp`, name: 'A lamp with green glass', says: 'In this light a scorpion shines like a coin at the bottom of a well. So do some kinds of moss, and Granny Hook’s teeth.', days: 4, back: 'She wipes the glass with her sleeve and holds it up to your boots, first the left, and then the right. “Good,” she says.' },
      { id: `${HOOK}.gaiters`, name: 'Gaiters of boar hide', says: 'They come up to the knee, and are stuffed with ash. A sting goes in and does not know where to go from there.', days: 6, back: 'She finds three stings in the left one, and draws them out with her fingers. “You see?” she says. You had not noticed any of them.' },
    ], late: '“The lamp,” says Granny Hook. “I have been sitting on the table since the ninth.”' }],
    makers: [{ id: `${HOOK}.venoms`, place: HOOK, who: 'xie', name: 'For it, and against it', says: 'It is all the same jar, says Granny Hook. It only depends on how much, and on which side of the skin. She grinds with her eyes shut, and counts aloud.', done: 'There is a hook drawn on the lid. If the hook points down it is medicine. If it points up you are to put it back.', makes: [made('plain_antidote', 1, 2, [['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]]), made('venom_extract', 1, 4, [['toad_venom', 2]]), made('serpent_coating', 3, 6, [['venom_extract', 1], ['bloodvine', 1]]), made('numbing_coating', 3, 6, [['venom_extract', 1], ['dew_lotus', 2]])] }],
    topics: [{ id: `${HOOK}.claws`, place: HOOK, name: 'Which sting to fear', says: 'Large claws, small sting. Whoever has no need of claws is the one to walk away from, backwards.' }],
    tasks: [{
      id: `${HOOK}.milk`, title: 'It is soup day for somebody', land: L, sub: 'Granny Hook', again: true, pay: { itemId: 'toad_venom' }, when: { hours: [17, 23], done: [`${HOOK}.shoes`] },
      asks: ['The valley wants venom, and Granny Hook has the hands for it, but her hands have begun to shake. So today she has the voice, and you have the hands. There is a basket, a pair of padded tongs, and a small cup with a skin tied over it. “By the tail,” she says, “just under the sting. Not hard. You are not angry with it.”'],
      parts: [{ is: 'marks', inOrder: true, holding: 'paddedTongs', marks: [at('basket', 'There are nine in it. They all look up.'), at('first', 'Tick, it goes, against the skin of the cup. One drop, as clear as water, and it is not water.', 6), at('second', 'This one has done it before. It holds out its tail.', 6), at('third', 'This one is offended. You wait, with the tongs open. It thinks better of it.', 8), { id: 'letGo', says: 'You tip up the basket by the wall. They go home, in no hurry, in single file.' }], spoilt: { stung: 'You have been stung. It is like a bee, she says. It is like a bee as large as a dog. She ties up your arm, and tells you about number seventeen.' } }],
      end: 'She holds the cup up to the lamp. Three drops, or four. She lets you have one of her old jars, and it is not empty. “It is toad,” says Granny Hook. “They give more, and have no conversation.”',
      later: { asks: ['The basket is on the table, and it rustles. “They are waiting,” says Granny Hook.'], ends: ['One of them did not want to leave the basket. She lets it stay. She says that it is company.', '“You hold them like cups,” says Granny Hook. “That is good. I held them like snakes, for the first ten years.”'] },
    }],
  },
  // ---- 387. Saltash
  {
    id: SALT,
    people: { yan: {
      lines: [{ says: 'It was HIM? All those nights? I sat up with a rake, and there was he, on the other side of the third pan, sitting up with a lantern because of ME? We have had a drink on it. We are neither of us going to stop.', when: [{ did: `${SALT}.tracks` }] }],
      asks: [{ id: 'kinds', ask: 'What do you do with grey salt?', says: 'Boil it, and skim it, and boil it. Then it is white. Or you sell it to the tanners as it is. My wife says that there is a moral in that, and I say, yes: sell it to the tanners.' }],
      offers: [`${SALT}.back`, `${SALT}.grade`, `${SALT}.tracks`],
    } },
    things: { pans: { works: [{ is: 'records', courses: [`${SALT}.back`], label: 'Look for your own footprints' }, { is: 'supply', house: `${SALT}.sheds`, label: 'See what the salt sheds want' }] } },
    newPeople: [{ id: 'buyer', by: 'pans', name: 'The buyer from the coast', who: 'He has come for the salt, he says. It was ready yesterday.', look: 'merchant', hours: [6, 22], comes: { oneIn: 3 }, seen: [{ did: `${SALT}.tracks` }], serves: ['trade'], goods: ['willow_perch', 'xuan_sheet', 'spirit_rice'], lines: [
      { says: 'I buy the white, and I look at the grey, and in the evening I have a little trouble with the mule. She is a very healthy mule. Nobody here has ever said anything about it.' },
      { says: 'That was you, on the shore? With the shutter? I was aboard. The mate said, “That is a new hand.” I said that I knew the hand. I had seen it walk backwards. We came round the point as if on a string.', when: [{ course: `${LIGHT}.shutter`, tier: 2 }] },
    ] }],
    changed: [{ id: 'twoLanterns', when: [{ did: `${SALT}.tracks` }], model: 'postLanternCream', by: 'pans' }],
    supplies: [{ id: `${SALT}.sheds`, place: SALT, name: 'What the sheds are short of', says: 'Salt eats everything that it is kept in. The sheds are mended with whatever there is, and there is a list on the door, written with a wet finger in the crust.', wants: [
      { goods: [['spirit_wood', 25]], says: 'Boards. The last ones have gone soft, like cheese.' }, { goods: [['lake_reed', 15], ['thin_cane', 15]], says: 'Reed and cane, for the baskets that it drips through.' }, { goods: [['wine_jar', 6], ['jar_seal', 6]], says: 'Jars with a seal, for the white. If it gets the damp it sulks.' }, { goods: [['wolf_pelt', 8]], says: 'Hides, for boots. They last a season. The boots of Raker Yan last two, since he only wears out the heels.' },
    ], ranks: ['Walks round the pans', 'Is given a rake', 'Is told which pan is best'], thanks: ['He gives you a pinch of the white, on the back of your hand, and watches your face.', 'There is a second rake against the shed. The handle is new. It has been cut to your height.', '“It is the third,” he says behind his hand. “It has always been the third. I tell everybody that it is the fifth.”'] }],
    tasks: [
      {
        id: `${SALT}.back`, title: 'Backwards over the third pan', land: L, sub: 'Raker Yan', again: true, when: { hours: [6, 18], done: [`${SALT}.rake`] },
        asks: ['The skin of the salt is as thin as a wafer, and it breaks if you look at it. One goes backwards, on the balls of the feet, and draws the rake after one, so that there is nothing left to show that anybody was ever there. Raker Yan has done the whole pan. He does not know how. He was thinking about something else.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'saltRake', marks: [{ id: 'rim' }, at('first', 'It creaks. You stop. It stops.', 3), at('second', 'You are going by the sky, which is lying all round you.', 4), at('middle', 'This is the middle. Here there is nothing to put your eyes on but yourself, upside down.', 5), at('fourth', 'You had been thinking about something else.', 5), at('far', 'Your heel touches stone. You look back over the whole of it, and there is nobody there.', 4)], spoilt: { cracked: 'Crack. A white star runs out from under your heel, as wide as a table. “I would have said that at the same place,” says Raker Yan. He rakes it over.' } }],
        end: 'You stand on the far rim. The pan lies there with the clouds in it, whole. They will wonder in the kitchen.',
        course: { by: 'marks', tiers: [{ name: 'To the second line', marks: 3 }, { name: 'To the middle', marks: 4 }, { name: 'The whole pan', marks: 6, gives: { body: true } }] },
      },
      {
        id: `${SALT}.grade`, title: 'White, grey, or neither', land: L, sub: 'Raker Yan', again: true, pay: { stones: 5 }, when: { hours: [6, 18] },
        asks: ['The cart for the coast cannot be loaded, because the shop is open. The shop is a box, and Little Yan is behind it. He has all four tags, white, grey, yellow and neither, and he does not give them back. He sells them. “It is quicker if one buys something,” says Raker Yan. He has tried the other way.'],
        parts: [{ is: 'marks', says: 'You are a customer. Be one.', inOrder: true, holding: 'fourPebbles', marks: [at('counter', '“Next,” says Little Yan. There is nobody else. You are to wait until you are next.'), at('white', '“White. It melts, and is not bitter afterwards.” You taste it. It is so. One pebble.', 6), at('grey', '“Grey. It squeaks. That is for tanners.” You are asked whether you are a tanner. One pebble, and it is a discount.', 6), at('yellow', '“Yellow has mud in it.” It does. You put some into water, and it goes cloudy, and the shop is proud of that.', 6), at('neither', '“Neither” is a stone. It is the best thing in the shop, and it is not for sale. You offer two pebbles. It is thought over.', 8)], spoilt: { grown: 'You tried to take a tag without paying. The shop is shut. It opens again when you have gone round the shed and come back as somebody else.' } }],
        end: 'You tie the tags on, high up, with a double knot. Behind you the shop is being moved closer to the heaps, and a second box has been found to stand on.',
        later: { asks: ['The tags are in a neat pile, all four, on Little Yan’s knee. “Shop,” says Little Yan.'], ends: ['“Correct,” says Little Yan, and charges you a stone for it. It is one of yours.', 'The buyer licks his finger, and dips it in, and looks at you, and does not argue. In his trade that is a speech.'] },
      },
      {
        id: `${SALT}.tracks`, title: 'Somebody on the third pan', land: L, sub: 'Raker Yan', when: { hours: [18, 23], done: [`${SALT}.rake`] },
        asks: ['In the morning there are tracks across the third pan. They come from the ash, go to the middle, and stop. There is a round place, and then nothing. Nobody has gone away again. “I walk backwards,” says Raker Yan in a low voice. “I know what a track looks like when somebody walks backwards. These ones are the right way round.”'],
        parts: [
          { is: 'marks', says: 'Go over it with a lantern, along the rim.', marks: [
            at('heel', 'The heel is deep, and the toe is hardly there. Somebody was carrying a weight behind them. Or was leaning back, to look up.'),
            at('round', 'The round place in the middle is quite smooth. It is a lantern that stood there. Beside it are two small dents, a hand’s breadth apart: elbows.'),
            at('second', 'And there is a second line after all. It lies exactly in the first. Somebody has gone home by putting each foot back into its own print, so as to break nothing.'),
          ] },
          { is: 'marks', nextDay: true, says: 'Sit by the shed, and put your light out.', inOrder: true, marks: [{ id: 'shed' }, at('lantern', 'A light comes over the ash, low down. It is the buyer from the coast, in his socks.', 20)], spoilt: { light: 'You lit the lantern. Out there another one goes out at once. Sit down again, and wait.' } },
          { is: 'choose', says: 'He lies down on his back in the middle of the pan, with every star above him, and under him too. In twenty years of buying salt here he has never once slept at the inn. What do you do?', options: [
            { id: 'leave', label: 'Go away quietly', says: 'You go backwards. You hardly leave a mark. But in the morning there is a paper on the shed door, held down with a stone: “Thank you. You could have coughed.” You show Raker Yan, and he goes red.' },
            { id: 'join', label: 'Take off your boots and go out', says: 'You put your feet into his prints. He moves over. Neither of you says anything until the first grey. Then he says, “That one is mine,” and shows you which. Raker Yan is sitting on the rim, in the dark, with a rake across his knees. He has been there for some time.' },
            { id: 'yan', label: 'Fetch Raker Yan', says: 'He comes with the rake. He stands there. He has crossed that pan every day of his life, backwards, looking at his feet. “Oh,” says Raker Yan. He puts down the rake very carefully, and looks up.' },
          ] },
        ],
        end: 'There are two lanterns at the pan on clear nights now, one on each side. They nod to each other. The third pan is raked in the morning by whoever is up first, and in the kitchen they have given up asking.',
      },
    ],
  },
];
