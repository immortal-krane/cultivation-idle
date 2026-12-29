// DRAFTS: the second layer of the Ghostlight Fens and their four settlements (docs/world-plan/improve/HOW.md). Nothing of the game
// may import this file. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask } from '../types';
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const L = 'ghostlightFens';
const HALL = `${L}:hallOfLevelWater`, MARKET = `${L}:marketOfTheSnuffedLamp`, PAN = `${L}:whitepan`, EEL = `${L}:eelward`, CONVENT = `${L}:conventOfWrittenNames`, WARM = `${L}:warmPan`, BARROW = `${L}:barrowThatFloats`;
const DRY = `${L}:dryFoot`, DARK = `${L}:unlitQuarter`, CRANE = `${L}:craneFlats`, CELLAR = `${L}:candleCellar`, REED = `${L}:reedWalkersLine`, PEAT = `${L}:grandfatherPeatsFarm`, STUDY = `${L}:studyOnElevenPosts`, PAPER = `${L}:paperProcession`;
const WICK = `${L}:townLampwick`, PALE = `${L}:townPaleford`, TALLOW = `${L}:townTallowEnd`, LAST = `${L}:townLastLight`;
const did = (task: string): Ask => ({ did: task });
const chose = (task: string, as: string): Ask => ({ chose: task, as });
const days = (met: string, n: number): Ask => ({ met, days: n });
const knows = (topic: string): Ask => ({ knows: topic });
const tier = (course: string, n: number): Ask => ({ course, tier: n });
const bond = (who: string, of: number): Ask => ({ bond: who, of });
const stop = (at: string): Ask => ({ stop: `${BARROW}.drift`, at });
const WEDDING: Ask = { event: 'weddingTable' }, SOLSTICE: Ask = { event: 'longestNight' };
const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });

export const MORE: More[] = [
  // ---- 272. The Hall of Level Water: a house that can be gone into, a breath at a time
  {
    id: HALL,
    people: {
      heng: {
        offers: [`${HALL}.breath`],
        lines: [
          { says: 'You were down there so long that I had begun to sweep round you.', when: [tier(`${HALL}.breath`, 2)] },
          { says: 'So it was the garden that went first. I had it down as the kitchen. I have been cross with the cook for two hundred years.', when: [did(`${HALL}.order`)] },
        ],
        asks: [{ id: 'pools', when: [knows(`${WARM}.breathing`)], ask: 'Tell her how the warm pools breathe', says: '“From the top down?” says Sister Heng. “Then it goes out under us, and comes back.” She looks at the broom. “I have been sweeping at the wrong time of day,” she says.' }],
      },
    },
    things: {
      seat: { works: [{ is: 'dwell', ground: `${HALL}.level` }] },
      marks: { text: [{ says: ['Somebody has cut a line in the pillar for every year, and a name beside it. You know the last four of them now by what they left on their hooks.', 'The topmost has no name. It says: “All out. Left the lamp for Heng.” The hand is the bell sister’s. It leans, as if it had been listening for something.'], when: [did(`${HALL}.order`)] }] },
    },
    newThings: [
      { id: 'mats', by: 'seat', name: 'Twelve mats with one knot', use: 'Look at the knots', hidden: { until: [did(`${HALL}.sluices`)], hint: 'Under the floor is another floor. It is still full of water.' }, offers: [`${HALL}.order`], text: [
        { says: ['They are rolled, and stand along the wall of the cells by height. Every one is tied with the same knot, so one person tied them all, after the others had gone.', 'Eleven are dusty. The twelfth is Sister Heng’s, and is only a little wet.'] },
        { says: ['Twelve mats, by height. You have put them in the order in which they were left, and it is a different row altogether: the smallest first.'], when: [did(`${HALL}.order`)] },
      ] },
    ],
    changed: [{ id: 'onionByTheStep', when: [{ used: `${DARK}.flower` }, chose(`${DARK}.flower`, 'spark')], model: 'vegBed', by: 'marks' }, { id: 'openBoards', when: [did(`${HALL}.sluices`)], model: 'paperStrip', by: 'marks' }],
    topics: [{ id: `${HALL}.going`, place: HALL, name: 'How a house is left', says: 'The garden first, then the kitchen, then the books, and the bell last of all, because somebody has to ring for the others.' }],
    tasks: [
      {
        id: `${HALL}.breath`, title: 'As far as one breath', land: L, sub: 'Sister Heng', again: true, when: { done: [`${HALL}.sluices`] },
        asks: ['“They used to do it on feast days,” says Sister Heng. “In at the stair, through as many rooms as you could, and up again before you thought about it. I held the towel.” She still has the towel.'],
        parts: [{ is: 'marks', says: 'Down at the stair, and on for as long as the breath lasts.', inOrder: true, marks: [
          { id: 'stair' }, { id: 'cells', says: 'The cells. A sleeve of weed waves you by.' }, { id: 'refectory' }, { id: 'hatch', says: 'The hatch where the soup came through. You come through.' }, { id: 'drillCourt' }, { id: 'lowDoor', says: 'The door to the garden stair. It is green on this side.' }, { id: 'blueFloor', says: 'The blue floor. You put your hand flat on it, and go up.' },
        ], spoilt: { air: 'You are up, and holding on to a roof, and very fond of air.' } }],
        course: { by: 'marks', hand: 'breath', tiers: [{ name: 'As far as the soup', marks: 3 }, { name: 'As far as the drill court', marks: 5 }, { name: 'The blue floor', marks: 7, gives: { body: true } }] },
        later: { asks: ['She has the towel over her arm already, or it has her. “In at the stair,” says Sister Heng.'] },
      },
      {
        id: `${HALL}.order`, title: 'Who went first', land: L, gives: { topic: `${HALL}.going` }, when: { done: [`${HALL}.sluices`] },
        asks: ['One went every few years, when the water came to her door. Sister Heng no longer knows in what order. “I waved to all of them,” she says. “After a time one only remembers the waving.” Each of the last four left a word on her hook.'],
        parts: [
          { is: 'marks', says: 'Look at the four hooks.', marks: [
            at('kitchenHook', 'An apron: “I shall cook until the garden is empty, and not one day longer.”'), at('gardenHook', 'A hoe: “It has the last of my beans now. I hope that it likes beans.”'),
            at('towerHook', 'A key: “I am waiting for the pots to be out of the boat, so that the books can have it.”'), at('bellHook', 'A bit of rope: “I rang for every one of them. I shall just go quietly.”'),
          ] },
          { is: 'solve', says: 'Set the four mats down as they were left, the first one first.', right: ['garden', 'kitchen', 'tower', 'bell'], wrong: 'That cannot be. Somebody would have cooked beans that had drowned, or put books on top of pots. Begin again.', turns: [
            { id: 'bell', label: 'The bell sister' }, { id: 'tower', label: 'The sister with the books' }, { id: 'garden', label: 'The gardener' }, { id: 'kitchen', label: 'The cook' },
          ] },
        ],
        end: 'She goes along the row and says their names, in that order. It takes her a while. At the end of it she says her own, to see how it sounds there, and shakes her head.',
      },
    ],
    grounds: [{
      id: `${HALL}.level`, place: HALL, name: 'The mat under the bell', dao: 'water', kind: 'dao',
      says: 'One floor of this house is dry, and the water stands under it, and it is all one water. The mat lies exactly over the middle.',
      depths: [
        { name: 'The fen goes by', hint: 'It is only a mat. Sit down on it.', minutes: 5, says: 'It does not push. It has been going by for two hundred years, and has had the house as one has a stone in a shoe.' },
        { name: 'The house leans', when: [did(`${HALL}.bowl`)], hint: 'Something here is not straight, and you do not know yet whether it is you. A bowl of water would know.', minutes: 10, says: 'You had been sitting against the slope, all this time, with every muscle that you have. You stop. You do not slide. You are only where the house is.' },
        { name: 'One hand’s width a year', when: [{ realm: 4 }], hint: 'It goes too slowly for you. Come back when you have a little more time in you.', minutes: 15, says: 'You feel it. It is about as much as a nail grows. Nobody could be frightened of it, and it took the whole house.' },
        { name: 'The bell does not ring', when: [{ sense: 135 }, knows(`${HALL}.going`)], hint: 'There is something about the bell. Whoever left it last would know, and one would need a finer ear.', minutes: 20, says: 'It hangs straight, in a house that does not. Every wave moves the house, and not the bell. It is not the bell that nearly rings, then. It is the house that nearly touches it.' },
      ],
    }],
  },

  // ---- 273. The Market of the Snuffed Lamp: what things cost in the dark, and what a lamp costs
  {
    id: MARKET,
    people: {
      shao: {
        lines: [
          { says: 'You owe me a light. No, not now. I only like to say it. Nobody out here ever owes me anything.', when: [chose(`${MARKET}.flame`, 'shao')] },
          { says: 'That was you, with the flint. Eleven of us are still seeing spots. One of us had not seen anything for forty years, and has asked whether you do it often.', when: [chose(`${MARKET}.flame`, 'flint')] },
          { says: 'You are carrying one of his. Walk softly with it. It has been out for eighty years, and it is not used to being taken anywhere.', when: [chose(`${MARKET}.flame`, 'lei')] },
        ],
        asks: [{ id: 'green', when: [knows('blackwindMarsh:eelLanternMarket.channels')], ask: 'Ask about the green lamp behind the punts', says: '“You know what green means?” says Shao Banye. “Then you may go round. Tell the boy that I have not seen you. He worries.”' }],
        works: [{ is: 'borrow', lender: `${MARKET}.cushion`, label: 'Ask about the lamps on the cushion', when: [did(`${MARKET}.dark`)] }],
      },
      lei: { lines: [{ says: 'It is still alight? Well, well. I had it with me when I leaned over. I always thought that it had been the first of us to go.', when: [chose(`${MARKET}.flame`, 'lei')] }] },
      pei: { works: [{ is: 'judge', eye: `${MARKET}.touch`, label: 'Tell the goods by hand' }] },
    },
    things: {
      hook: { offers: [`${MARKET}.flame`], text: [{ says: ['The post is worn on one side, where people have waited with a hand on it. Your lamp is on the hook, out, and it has never looked so much like a tin with a handle.', 'Going in without it is easy. Going home, one does want a light, and one has to have it from somebody.'], when: [did(`${MARKET}.dark`)] }, { says: ['The post is worn on one side. The hook is empty. When you come near it your lamp goes a little lower, as somebody does who passes a house where they once had to apologise.'], when: [did(`${MARKET}.flame`)] }] },
    },
    newPeople: [
      { id: 'zhen', by: 'pei', name: 'Mother Zhen', who: 'She sells nothing. She exchanges.', look: 'oldWoman', hours: [21, 5], lines: [
        { says: 'No stones, dear. Well, a few. But what I really want to know is what you have got that you do not want.' },
        { says: 'You again. Turn out your sleeves. I like to see what has collected.', when: [days('zhen', 2)] },
        { says: 'Sit on the good side of the punt. I have told the others that you are a relation. It is dark, nobody can check.', when: [bond('zhen', 2)] },
      ], asks: [{ id: 'terms', ask: 'Ask her for her terms', says: '“Three,” says Mother Zhen. “I do not say what I do with it. You do not say what you did to get it. And it takes as long as it takes, because the person who makes it can only use one hand at a time. The other holds the lamp down.”' }],
        works: [{ is: 'order', maker: `${MARKET}.swap`, label: 'See what she would take' }, { is: 'gift', likes: ['furn_waxCandle', 'honey_cake', 'furn_clayCups'], says: 'She smells it, and puts it up her own sleeve. “For nothing?” says Mother Zhen. “You will ruin the market.”' }] },
      { id: 'mian', by: 'letters', name: 'The boy with the green lamp', who: 'His is the punt behind the last punt.', look: 'youthMale', hours: [21, 5], seen: [did(`${MARKET}.dark`), knows('blackwindMarsh:eelLanternMarket.channels')], serves: ['trade'], goods: ['moonshadow_grass', 'fate_thread', 'lotus_ink', 'escape_talisman'], lines: [
        { says: 'You came by the green. Most people come by the yellow, and then it is not me that they meet.' },
        { says: 'My mother says that I may sell to you. She says it from under the punt. Do not lean over, she is shy.', when: [days('mian', 2)] },
      ] },
    ],
    topics: [{ id: `${MARKET}.missed`, place: MARKET, name: 'How to feel whether a thing is missed', says: 'What is missed is worn on the side where it was held, and is a little warmer there than it ought to be.' }],
    tasks: [{
      id: `${MARKET}.flame`, title: 'A light to go home by', land: L, sub: 'The post with the hook', when: { hours: [22, 5], done: [`${MARKET}.dark`] },
      asks: ['Your lamp is out, and it was you who blew it out. That is how one gets in. How one gets home is another matter: a lamp that was put out here has to be lit from something, and it will remember from what.'],
      parts: [{ is: 'choose', says: 'Three lights could be had. Whose do you take?', options: [
        { id: 'shao', label: 'Ask the toll keeper for hers', says: 'She tips her wick to yours. For a moment there are two, and then there are two. “Nobody asks,” says Shao Banye. “They all think that it will make mine smaller.” She looks at it. “It does, a bit,” she says.' },
        { id: 'lei', label: 'Take it from the one with no shadow', says: 'He has a lamp under the thwart that you had not noticed. It is not warm. It takes at once, and burns quite straight, and in its light you have every one of your fingers and no shadow at all.' },
        { id: 'flint', label: 'Strike your own flint', says: 'It makes a very small noise and a very large light. You see thirty punts, all of them looking at you, and then you do not see anything. “GOOD night,” says somebody.' },
      ] }],
    }],
    eyes: [{
      id: `${MARKET}.touch`, place: MARKET, name: 'By hand, in the dark',
      says: '“Nobody sees anything here, so nobody can be fooled by looks,” says Pei Sanliang. He puts something in your palm, and closes your fingers over it for you. “There are three kinds. Which is it? If somebody still misses it, I do not sell it. I send it back, and say that it was the postman.”',
      answers: [{ id: 'missed', label: 'Somebody still misses it' }, { id: 'done', label: 'Old, and done with' }, { id: 'made', label: 'Made last week to look old' }],
      lots: [
        { id: 'spoon', says: 'A spoon. The bowl of it is worn away on the left, down to an edge like paper. The handle is warm.', right: 'missed', why: 'Somebody was fed with it, always from the same side.' },
        { id: 'coin', says: 'A coin with a hole. It is rough all over, front and back and edge, and just as rough inside the hole.', right: 'made', why: 'Sand did that in an afternoon. A string would have smoothed the hole.' },
        { id: 'comb', says: 'A comb with four teeth gone. It is cold, and smooth where the teeth were.', right: 'done', why: 'It was used long after it broke, and then not. Nobody is looking for it.' },
        { id: 'key', says: 'A key, heavy, with one bright worn place just as wide as a thumb. It takes the cold out of your hand at once.', right: 'missed', why: 'The thumb is still waiting outside a door somewhere.' },
        { id: 'bell', says: 'A small bell. The dirt in the pattern comes away under your nail, and smells of tea.', right: 'made', why: 'Old dirt does not smell of anything. That was a teapot, last market.' },
        { id: 'button', says: 'A button off a good coat. The thread is still in it, and has been bitten through, not cut.', right: 'missed', why: 'Whoever bit it meant to sew it on again in a moment.' },
        { id: 'cup', says: 'Half a cup. The broken edge has gone quite round, like a pebble.', right: 'done', why: 'The water had it for a hundred years. It has forgotten that it was a cup.' },
        { id: 'ring', says: 'A ring. It has been knocked on every side, at even distances, by a small hammer.', right: 'made', why: 'Life does not knock on things at even distances.' },
        { id: 'pipe', says: 'A pipe with no stem. The bowl is burnt right through on one side. It has no smell left.', right: 'done', why: 'It was smoked to its end, and thrown away by a contented man.' },
      ],
      ranks: ['Not a beginner', 'A careful hand', 'Nobody’s fool in the dark'], gives: [undefined, { topic: `${MARKET}.missed` }, { insight: 'illusion' }],
    }],
    makers: [{
      id: `${MARKET}.swap`, place: MARKET, who: 'zhen', name: 'Mother Zhen’s exchange', says: 'She has a list, and holds it out to you, and it is too dark to read. She says it by heart. It is mostly things that people bring in by the armful, against things that somebody on another punt can do with one hand.',
      makes: [
        { what: 'soul_essence', n: 1, uses: [['spirit_grass', 6], ['furn_waxCandle', 2]], hours: 8 },
        { what: 'lotus_ink', n: 1, uses: [['dew_lotus', 6], ['pine_soot_inkstick', 2]], hours: 12 },
        { what: 'peachwood_ward_talisman', n: 2, uses: [['peach_wood', 4], ['spirit_ink', 2]], hours: 16 },
        { what: 'escape_talisman', n: 1, uses: [['talisman_paper', 6], ['goose_feather', 1], ['spirit_thread', 1]], hours: 24, bond: 2 },
      ],
      done: '“It turned up,” says Mother Zhen. It always turns up. She has never once said that anybody made it.',
    }],
    lenders: [{
      id: `${MARKET}.cushion`, place: MARKET, who: 'shao', name: 'The lamps on the cushion', says: '“People leave them,” says Shao Banye. “They run, and then they do not like to come back and ask.” There are nine on the first punt, on a cushion, in a row, dusted.',
      things: [{ id: `${MARKET}.coldLamp`, name: 'a lamp that gives no light', says: 'It looks as if it were out. Hold it up, and you know where the edges of things are, as one knows in one’s own kitchen at night. What eats light takes no notice of it.', days: 3, back: 'She puts it back on its cushion and turns the handle to the front. “Did you see anything?” she asks. “No,” you say. “That is right,” says Shao Banye.' }],
      late: '“It is not on its cushion,” says Shao Banye. She does not say more than that. The other eight look at you.',
    }],
  },

  // ---- 274. Whitepan: four pits, one of them yours, a bench, a kiln chamber and a barge
  {
    id: PAN,
    people: {
      wen: { offers: [`${PAN}.seam`], lines: [{ says: 'I had you down as a visitor. Now I have you down as a digger. It is the same list, but it is further up.', when: [did(`${PAN}.seam`)] }] },
      kong: {
        works: [
          { is: 'craft', craft: 'clay', teaches: true, label: 'Sit down at the wheel', when: [did(`${PAN}.wheel`)], says: 'The nine look round, and move up. “One wheel,” says Kong Shuyi, “and ten pupils. Whoever makes the most noise goes last.”' },
          { is: 'order', maker: `${PAN}.bowls`, label: 'Have something thrown' },
        ],
        asks: [{ id: 'kiln', when: [knows('azureFoothills:blueBowlKiln.fire')], ask: 'Tell her how they read a kiln in the west', says: '“Straw, cherry, white,” says Kong Shuyi slowly, and all nine of them write it down. “We go by the cat. She gets up when it is cherry.” She thinks about it. “I shall teach them both. One is not always allowed a cat.”' }],
      },
      hou: { works: [{ is: 'ride', line: `${PAN}.barge`, label: 'Ask for a place among the bowls' }], lines: [{ says: 'You sat still the whole way. I have had bowls that were worse passengers.', when: [did(`${PEAT}.load`)] }] },
      doudou: { offers: [`${PAN}.rims`], lines: [{ says: 'You found ALL of them. Next time I am going to hide as well, and then nobody will know who is looking. That is the best way. I made it up just now.', when: [did(`${PAN}.rims`)] }] },
    },
    things: { kiln: { works: [{ is: 'leave', kind: 'kiln', as: 'seventh', label: 'Go to your own chamber', when: [{ craft: 'clay', rank: 1 }] }] } },
    newThings: [{ id: 'ownPit', by: 'board', name: 'The fourth pit', use: 'Look into it', hidden: { until: [did(`${PAN}.pits`)] }, works: [{ is: 'raw', raw: 'blueClay', label: 'Dig in your own pit' }, { is: 'raw', raw: 'spiritClay', label: 'Go down to the white seam', when: [did(`${PAN}.seam`)] }], text: [
      { says: ['It has your name on it, and at the bottom, quite clear in the wall, is the print of all of you. The clay has kept the surprise on your face.'] },
      { says: ['Somebody has cut steps down to the white seam. Beside your print there is a smaller one now, of a frog. It looks surprised too.'], when: [did(`${PAN}.seam`)] },
    ] }],
    changed: [{ id: 'ownPitSteps', when: [did(`${PAN}.seam`)], model: 'turnedEarth', by: 'ownPit' }],
    tasks: [
      {
        id: `${PAN}.seam`, title: 'What the spade says', land: L, sub: 'Wen Laosan', again: true, gives: { skill: 'mining' }, when: { hours: [6, 18], done: [`${PAN}.pits`] },
        asks: ['“Clay is clay for about an arm’s length,” says Wen Laosan. “Then it is something else, and it is as well to know what before one is standing in it.” He pushes in the long spade, turns it, and holds out what comes up.'],
        parts: [{ is: 'guess', says: 'What is down there today?', tries: 2, wrong: '“You would throw a bowl out of that?” says Wen Laosan. “You would be drinking from the table.”', among: [
          { id: 'kaolin', label: 'The white seam itself', tell: 'It is so smooth that it does not stick to the spade. It slides off it, slowly, like somebody leaving a party.' },
          { id: 'sand', label: 'Sand, and a pit that will slip', tell: 'It looks right, and it holds its shape for a moment. Beside your ear it whispers.' },
          { id: 'iron', label: 'Bog iron. It will fire brown', tell: 'There is a taste in the air as if somebody had licked a key. Along the cut runs one thin orange line.' },
          { id: 'peat', label: 'Peat. It belongs to the old man', tell: 'It is lighter than it ought to be. You could swear that there is a leaf in it, and that the leaf is green.' },
          { id: 'water', label: 'Water, a hand’s breadth away', tell: 'The hole that the spade has left is quite clean. After a while it says one word, and the word is “blup”.' },
        ] }],
        end: 'He marks it on a stick with his thumbnail. He has a shed full of such sticks. “My father’s,” he says, of the longest. “He was right about everything but the edge.”',
        later: { asks: ['“Morning. Hold this,” says Wen Laosan. It is the spade, and there is something on it.'], ends: ['He cuts a notch in today’s stick. It goes in the shed with the others.', '“That is what I would have said,” says Wen Laosan, “if I had been asked.”', 'He nods, and moves the rope six paces to the left.'] },
      },
      {
        id: `${PAN}.rims`, title: 'Nobody is in the pits', land: L, sub: 'Wen Doudou', again: true, pay: { itemId: 'lotus_seed_cake' }, when: { hours: [7, 19] },
        asks: ['“Six people have hidden, and you have to find them,” says Wen Doudou. “They are not in the pits, because that is not allowed. You are not allowed to call out that soup is ready. The Magistrate did that.” The Magistrate is a pit. She sees that you are thinking about it. “It ECHOED,” she says.'],
        parts: [{ is: 'marks', says: 'Six of them, and it does not matter who is first.', marks: [
          at('hideKiln', 'The third chamber of the kiln has feet. The feet say that they are bricks.'), at('hideStraw', 'He is in the bowl straw. He has kept so still that a hen has settled on him, and now he is not allowed to move until she has finished.'), at('hideShrine', 'Two are behind the clay shrine, one behind the other. Each of them says that the other gave them away.'), at('hideBarge', 'She is lying in Hou Dachuan’s barge, between the big bowls, with a small bowl on her head.'), at('hidePit', 'One is in the pit after all. He fell in, and thought that it would do.'),
        ], spoilt: { soup: 'You have called out that soup is ready. Six children come out from six places, and look at you as one looks at a grown-up. “That is what the Magistrate did,” says Wen Doudou. Begin again.' } }],
        end: '“That is only everybody,” says Wen Doudou, counting. She is not at all pleased. Then somebody really does call out that soup is ready, and not one of them comes.',
        later: { asks: ['“They have got better,” says Wen Doudou. “You have to shut your eyes, and count to a hundred. I shall count with you. I know it as far as thirty.”'], ends: ['One was missing for a good while. He had gone home, and was having his tea.', 'The hen has laid an egg. It has been agreed that she was playing.'] },
      },
    ],
    makers: [{
      id: `${PAN}.bowls`, place: PAN, who: 'kong', name: 'The potters’ school', says: '“You bring the clay, and they bring the mistakes,” says Kong Shuyi. “You get the one that has none. The others we use ourselves. Nobody in this village has ever drunk out of a round cup.”',
      makes: [
        { what: 'furn_clayCups', n: 1, uses: [['blue_clay', 4], ['pine_resin', 1]], hours: 12 }, { what: 'furn_clayLamp', n: 1, uses: [['blue_clay', 5], ['forge_ash', 1]], hours: 18 },
        { what: 'medicine_jar', n: 2, uses: [['blue_clay', 6]], hours: 12 }, { what: 'spirit_clay_jar', n: 1, uses: [['spirit_clay', 2], ['forge_ash', 2]], hours: 36, bond: 2 },
      ],
      done: 'Nine pupils are standing in a row, looking at it and not at you. One of them made it. The other eight are trying to look as if it had been them.',
    }],
    rides: [{
      id: `${PAN}.barge`, place: PAN, name: 'The bowl barge', by: 'boat', says: '“There is room behind the straw,” says Hou Dachuan. “You sit where three hundred bowls would sit, and you do as they do. You keep still, and you do not ring.”', fare: 1, hours: [6, 19],
      stops: [{ place: WICK, name: 'Lampwick, with the bowls' }, { place: PEAT, name: 'Grandfather Peat’s, for the fuel' }, { place: TALLOW, name: 'Tallow End, by the south water' }],
      talk: ['He sings all the way. There are eleven verses, and all of them are about a barge that got there.', 'Halfway along something goes “tink”. He stops singing. You both look at the straw. After a time he begins again, one verse further back.', '“Everybody asks after the bowls,” says Hou Dachuan. “Nobody has ever asked after me.” You ask. He is very well. He is so pleased that he misses the turning.', 'A duck gets on, rides as far as the willows, and gets off. “Every day,” he says. “She has a sister there.”'],
    }],
  },

  // ---- 275 and 291. Eelward, and the day on which nobody fishes there
  {
    id: EEL,
    people: {
      man: { offers: [`${EEL}.nets`], lines: [{ says: 'I do not set anything today. Look at them. They are quite dry. It makes the whole village look as if it had taken its teeth out.', when: [WEDDING] }] },
      sang: { serves: ['trade'], goods: ['willow_perch', 'mud_eel', 'stream_minnow'], works: [{ is: 'order', maker: `${EEL}.smoke`, label: 'Have fish smoked' }] },
      nian: {
        lines: [{ says: 'Forty paces nearer. So they told you to walk behind the chair? That was manners. He would have walked behind it too. He never knew where to put himself.', when: [did(`${PAPER}.arrive`)] }],
        works: [{ is: 'gift', likes: ['honey_cake', 'smoked_perch', 'dew_lotus'], says: '“Is that for him or for me?” says Grandmother Nian. You say that it is for her. She eats it at once, before he can come in.' }],
        asks: [{ id: 'coat', when: [bond('nian', 2)], ask: 'Ask her what he was like', says: '“Eighteen,” says Grandmother Nian. “I have a great-grandson who is older than that. When I was small I was afraid of him. Then I was his age, and I was a bit in love with him, the way one is. Now I want to tell him to put something on his head.”' }],
      },
      lian: { asks: [{ id: 'knots', when: [knows(`${STUDY}.knots`)], ask: 'Show him the knot from Last Light', says: 'He does it three times without looking. Then he looks. “With the bad hand?” says Lian Changgeng. “But then it holds BECAUSE of the thumb.” He undoes the whole corner of a net that had been finished, and is very happy.' }] },
    },
    newThings: [
      { id: 'longTable', by: 'platform', name: 'The long table', use: 'See what is to be done', hidden: { until: [WEDDING] }, offers: [`${EEL}.seats`], text: [{ says: ['Thirty-seven bowls. The cloth has been mended so often that it is mostly mending. On this day nobody in Eelward works, and it takes all of them from noon on to do it.'] }] },
      { id: 'clearPool', by: 'lock4', name: 'The net pool, with nobody in it', use: 'Look down', hidden: { until: [WEDDING] }, offers: [`${EEL}.bottom`], text: [{ says: ['On other days it is brown, from all the feet and the poles. Today nobody has stirred it since morning, and by the afternoon one can see right down.'] }] },
    ],
    changed: [
      { id: 'netsHungUp', when: [WEDDING], model: 'netRack', by: 'platform' }, { id: 'locksAllOpen', when: [WEDDING], model: 'eelLockOpen', by: 'lock4' }, { id: 'wickerBoots', when: [did(`${EEL}.bottom`)], model: 'bootPair', by: 'lock4' },
    ],
    tasks: [
      {
        id: `${EEL}.nets`, title: 'Where they will run tonight', land: L, sub: 'Man Sanjie', again: true, gives: { skill: 'fishing' }, when: { hours: [14, 20] },
        asks: ['“Setting it is nothing,” says Man Sanjie. “My son can set it. Setting it where they will be, that is the trade.” She stops the punt in the middle, ships the pole, and says nothing more. You are to look.'],
        parts: [{ is: 'guess', says: 'Where does the net go?', tries: 2, wrong: '“You would have a lovely clean net in the morning,” says Man Sanjie.', among: [
          { id: 'root', label: 'Under the willow root', tell: 'Everywhere the duckweed lies still. By the willow it is parted, in a line as thin as a finger, and does not close.' },
          { id: 'mouth', label: 'In the mouth of the side channel', tell: 'It rained in the night. At one place the brown water comes in under the clear, and small things are waiting along the edge of it like people at a kitchen door.' },
          { id: 'deep', label: 'Down in the deep hole', tell: 'It is so cold that your breath shows. On top nothing moves. From far down one bubble comes up, and takes its time.' },
          { id: 'planks', label: 'Under the plank walk', tell: 'Somebody has been cleaning fish on the planks. A heron stands below, with the face of someone who has an appointment.' },
          { id: 'reeds', label: 'On the far side of the reeds', tell: 'There is a wind from the village, with the smokehouse in it. If you were an eel, you would not like to smell that either.' },
        ] }],
        end: 'She lets it down without a splash, and ties it off, and looks at the place for a moment as one looks at a child who has been put to bed.',
        later: { asks: ['She has stopped the punt. “Well?” says Man Sanjie.'], ends: ['“You are getting to think like one,” she says. In Eelward that is praise.', 'Down it goes. On the way home she lets you have the pole.', '“There,” says Man Sanjie. “I should have said the root as well. But do not tell him that I had to think.”'] },
      },
      {
        id: `${EEL}.seats`, title: 'Thirty-six people and one chair', land: L, sub: 'The long table', again: true, when: { every: { days: 7, on: 3 }, hours: [12, 22] },
        asks: ['They sit as they would have sat. It has not been easy: some of it is a hundred years out of date, and four of them are not speaking. Nobody wants to be the one who puts the benches down, so they are glad that you have come.'],
        parts: [
          { is: 'marks', says: 'Ask who sits where.', marks: [
            at('elder', '“His people on the water side,” says Grandmother Nian. “So that he can get in without climbing over anybody.”'), at('smoker', '“Not beside the lamp,” says Sang Yan. “The little ones go beside the lamp. They like to see what they are eating.”'), at('lockWoman', '“Her people have the good side, facing the causeway,” says Man Sanjie. “Nobody has ever come. One lays it all the same.”'),
          ] },
          { is: 'solve', says: 'Set the four benches down: his side first, then hers, then the lamp, and the children where they are wanted.', right: ['water', 'causeway', 'lamp', 'children'], wrong: 'Two people have stood up again, very politely. One cannot sit there. One’s grandfather did not sit there. Begin again.', turns: [
            { id: 'children', label: 'The children beside the lamp' }, { id: 'lamp', label: 'The lamp at the end' }, { id: 'causeway', label: 'The good bench facing the causeway' }, { id: 'water', label: 'His bench on the water side' },
          ] },
        ],
        end: 'They sit down, all of them, with a noise like a boat being pulled up. A bowl comes to you from the left. Nobody explains it to you, and by the second bowl you notice that somebody has.',
        later: { asks: ['The benches are standing against the wall, and so are the people. “You do it,” says Man Sanjie. “From you they will take it.”'], ends: ['Somebody has moved up a little on the water side, without being asked, and left a gap about as wide as a coat.', 'Halfway through, Ya’er falls asleep against you. It is agreed over your head that you cannot get up now.', 'They tell the one about the boots again. You find that you know which bit comes next, and that you have laughed before it does.'] },
      },
      {
        id: `${EEL}.bottom`, title: 'What lies at the bottom', land: L, sub: 'The net pool', when: { every: { days: 7, on: 3 }, hours: [13, 18] }, keep: 'a brass hook for a boot', use: { is: 'shelf', line: 'A brass hook, for pulling on a boot. It has been in the water for a hundred years, and only wants somebody who is in a hurry.' },
        asks: ['Nobody fishes, so nobody has stirred the water. You can see to the bottom of the net pool, and there is more on it than one would think. The children are lying on the planks on their stomachs, and have been told to look and not to fetch.'],
        parts: [{ is: 'marks', says: 'Lie down with them, and look for as long as they do.', inOrder: true, marks: [
          at('planks', 'Eleven net weights, a teapot, and a very old eel, who thinks that he is alone.'), at('shadow', 'When the sun comes round, something shines beside the fourth lock. It is quite small.', 15), at('lock', '“That is where his boots stood,” says Ya’er. She looks at your arm, which is longer than hers.', 10),
        ] }],
        end: 'A brass hook, for pulling on a boot. Grandmother Nian holds it for a long time. “So he was in no hurry,” she says. By evening new boots stand beside the lock.',
      },
    ],
    makers: [{ id: `${EEL}.smoke`, place: EEL, who: 'sang', name: 'The smokehouse', says: '“I can put yours in with mine,” says Sang Yan. “Eight hours. I get up twice to look at them. I should be up in any case.”', makes: [{ what: 'smoked_perch', n: 2, uses: [['willow_perch', 2], ['pine_resin', 1]], hours: 8 }], done: 'They are the colour of an old fiddle. He has wrapped them twice, and asks you to go home by daylight.' }],
  },

  // ---- 276. The Convent of Written Names: the land's own library, a bed in the garden, and one name of your own
  {
    id: CONVENT,
    people: {
      mo: {
        offers: [`${CONVENT}.strokes`, `${CONVENT}.own`],
        works: [{ is: 'library', library: `${CONVENT}.shelves`, label: 'Go along the shelves' }],
        asks: [
          { id: 'left', when: [knows(`${HALL}.going`)], ask: 'Tell her in what order they left the hall', says: 'Sister Mo takes down a page that has four names on it with no numbers beside them. She writes them in: one, two, three, four. It has been waiting for a hundred and sixty years. “The gardener,” she says. “Of course. She was always first at everything. She was first in to supper.”' },
          { id: 'hand', when: [knows(`${CONVENT}.script`)], ask: 'Ask whether your hand is round enough', says: 'She turns your page upside down. It is what they do. “A corner,” says Sister Mo, “there. You were thinking of something else.” You had been. “It was not a bad thing, by the look of it,” she says. “But it is not his.”' },
        ],
      },
      abbess: {
        works: [{ is: 'gift', likes: ['beast_manure', 'spring_silt', 'spirit_grass'], says: 'The Abbess looks into the bag, and then at you, and there are tears in her eyes. “People bring me INCENSE,” she says.' }],
        lines: [{ says: 'I put your bean pole a little nearer to mine. They lean, you know, if they have nobody to lean to.', when: [bond('abbess', 2)] }],
      },
      one: { asks: [{ id: 'given', when: [knows('soulValley:hallOfSmallNames.names')], ask: 'Tell her how small names are given', says: '“One ASKS?” says One. She thinks about it with her hands on the bell rope. “Nobody asked us. But then nobody told us either. They left it open.” She looks along the wall, at nine thousand names that somebody was told. “I think that ours is nearly the same thing,” she says. “Only slower.”' }] },
    },
    newThings: [
      { id: 'bed', by: 'bell', name: 'A bed between the bean poles', use: 'Look at the earth', works: [{ is: 'grow', as: 'garden', crops: ['spiritGrass', 'dewLotus', 'soulOrchid', 'moonshadowGrass'], label: 'See to your bed in the garden', when: [did(`${CONVENT}.page`)] }], text: [{ says: ['It is black, and dug over, and has nothing in it. There is a stick at the end of it, for a name, and nobody has written one there. In this house that is a kind of joke.'] }, { says: ['Your name is on the stick. The Abbess wrote it herself, in her beautiful hand, and stuck it in at a slant, so that you should not think anything of it.'], when: [did(`${CONVENT}.page`)] }] },
    ],
    changed: [{ id: 'ownStrip', when: [did(`${CONVENT}.own`)], model: 'paperStrip', by: 'wall' }],
    topics: [{ id: `${CONVENT}.script`, place: CONVENT, name: 'The convent’s round hand', says: 'A script with no corners, so that no name is ever crossed. Whoever can read it can read what was meant to be read slowly.' }],
    tasks: [
      {
        id: `${CONVENT}.strokes`, title: 'Read over by somebody else', land: L, sub: 'Sister Mo', again: true, pay: { itemId: 'xuan_sheet' }, when: { hours: [8, 18], done: [`${CONVENT}.page`] },
        asks: ['Whatever one sister has written another reads over. “One never finds it in one’s own,” says Sister Mo. “One reads what one meant.” There are twelve names on the page, and somebody was tired.'],
        parts: [{ is: 'guess', says: 'What is wrong with it?', tries: 2, wrong: 'She follows it with the dry end of the brush. “No,” says Sister Mo. “He really was called that.”', among: [
          { id: 'missing', label: 'A stroke has been left out', tell: 'You read the seventh name aloud, and it comes out as “Mister Little”. Beside it is written: “A very big man.”' },
          { id: 'twice', label: 'A name stands there twice', tell: 'You get to the end, and count, and have thirteen. Then you count again, and somebody has drowned two times.' },
          { id: 'corner', label: 'There is a corner in it', tell: 'Your eye goes along the line as over a smooth floor. At the fourth name you stub it.' },
          { id: 'words', label: 'The words belong to somebody else', tell: '“Old Fan, bell founder. Eleven months. Liked to be carried.”' },
          { id: 'blot', label: 'A blot has made it another name', tell: 'The ninth is called Wang. When you hold it up to the window, it is called Chen, and has had a fly on it.' },
        ] }],
        end: 'She does not scrape it out. She writes the right one beside it, and draws a small bridge from one to the other. “He got there,” says Sister Mo.',
        later: { asks: ['Today’s page lies on your side of the desk already, with a stone on it, for the wind.'], ends: ['She draws her small bridge. That makes six on this sheet, and it looks like a town on a river.', '“Mine,” says Sister Mo, and goes pink. “I had been thinking about soup.”', 'The girls come in to see which one it was. It has become a thing that one comes in for.'] },
      },
      {
        id: `${CONVENT}.own`, title: 'One that nobody has sent for', land: L, sub: 'Sister Mo', when: { done: [`${CONVENT}.asked`] }, keep: 'a strip of paper with one name on it', use: { is: 'shelf', line: 'One narrow strip, in a round hand. Visitors ask who that was. It takes you a different length of time each day.' },
        asks: ['“You have written a good many of ours,” says Sister Mo. “Everybody who writes here writes one of their own, some day. It does not have to be somebody who drowned. It goes on the end of the wall, low down, where there is no draught.” She gives you a narrow strip, and goes out, and shuts the door.'],
        parts: [{ is: 'choose', says: 'Whose name do you write?', options: [
          { id: 'taught', label: 'Somebody who taught you something', says: 'You write it, and then the few words. You had thought of something large. What you write is: “Always cut the bread too thick.” Sister Mo reads it, much later. “I should have liked them,” she says.' },
          { id: 'unknown', label: 'Somebody whose name you never had', says: 'You draw the line where a name goes, and leave it open, and write beside it what you know. It is one evening, and a hat. There are more such lines on the wall than you had noticed.' },
          { id: 'nobody', label: 'Nobody. You fold it up again', says: '“Good,” says Sister Mo. She means it. She puts the empty strip in a drawer, and there are others in it, and writes on the outside of yours, very small, the date.' },
        ] }],
        end: 'She has cut a second strip off the same sheet, for you to take with you. “So that you know how long it was,” she says.',
      },
    ],
    libraries: [{
      id: `${CONVENT}.shelves`, place: CONVENT, keeper: 'mo', name: 'The copying hall', lends: true,
      says: 'Four long desks stand under four windows, and behind them the shelves go up into the dark. It smells of ink and goat. Whoever comes in takes off their shoes and is given a pair of felt ones, and all of them are the same size, so that everybody here walks alike.',
      floors: [
        { name: 'The copying hall', books: [`${CONVENT}.roundHand`, `${CONVENT}.whatToSay`, `${CONVENT}.wallGarden`, `${CONVENT}.letters`], shelves: ['customs'] },
        { name: 'The oil room', when: [{ standing: 2 }], shut: '“That is only the oil room,” says Sister Mo. “When we know you better I shall tell you why it has a lock.”', books: [`${CONVENT}.summer`, `${CONVENT}.account`] },
        { name: 'The Abbess’s own shelf', when: [{ standing: 3 }, knows(`${CONVENT}.script`)], shut: 'It is one board, over the seed drawers. “You may,” says the Abbess, “when you can read it.” It is all in the round hand, and she has not made it easy.', books: [`${CONVENT}.quiet`] },
      ],
    }],
    writings: [
      { id: `${CONVENT}.roundHand`, place: CONVENT, title: 'The Round Hand, for Beginners', by: 'the first Sister Mo', kind: 'craft', pages: [
        'A name is not a knot. You will want to pull it tight at the corners. Leave the corners out.\nOthers write so that it can be read quickly. We write so that it has to be read at about the speed at which one would say it to somebody who is standing there.',
        'Begin each stroke before the paper and end it after the paper. The middle of it is all that we keep.\nIf you have to sneeze, lift the brush. If you have to weep, lift the brush. If you have to laugh, you may go on. It does the line no harm, and there were some very funny people among them.',
        'No stroke crosses another. Where the name wants a cross, go round. It is longer. They have time.\nThis is the reason that people from outside cannot read our wall at once, and stand in front of it with their mouths open. They are saying it aloud. That is what it is for.',
        'You will make a mistake in your first week which will stay on the wall for as long as there is a wall. I made mine in the third row. I go and look at it when I am pleased with myself.',
      ], study: { hours: 6, topic: `${CONVENT}.script`, says: 'By the last page you have stopped looking for the corners. You go out into the garden, and for the rest of the day you walk round things.' } },
      { id: `${CONVENT}.whatToSay`, place: CONVENT, title: 'What to Say, and What Not', kind: 'soul', pages: [
        'Do not say that it was quick. You were not there.\nDo not say that they are at peace. If it is so, they have no need to be told, and if it is not, they will be annoyed.\nAsk what they liked to eat.',
        'For one who was found: say the name, once, in the direction in which they were going.\nFor one who was not found: say it over water, not too loud. Then wait for as long as it would take to answer. Nobody answers. It is polite to wait.',
        'Do not light more than one lamp. People mean it kindly, and light twenty, and then nobody can find their way by any of them.\nLeave no food for a ghost that you would not eat yourself. They can tell.',
        'If the ghost is there, and speaks first, you may drop all of this and talk as one does. It is mostly the weather.',
      ] },
      { id: `${CONVENT}.wallGarden`, place: CONVENT, title: 'What Grows Along a Name Wall', by: 'several Abbesses', kind: 'herbs', pages: [
        'North side: moss. Leave it. It holds the damp off the paper, and the names in the bottom row like it. At least, nobody has complained.\nSouth side: beans.',
        'Moonshadow grass comes up by itself, wherever somebody has stood for a long time. We used to weed it. Then we noticed that we were weeding where the widows stand, and stopped.',
        'The soul-calming orchid wants bad earth, old water and to be left alone. Put it with the visitors’ cloaks. In the autumn bring it in, and talk to it about nothing.\nThe next Abbess has added: “Mine liked to hear about the drains.”\nThe one after that: “So does mine!”',
        'Against goats there is nothing. I have been Abbess for thirty years, and I have the ear of heaven, and there is nothing.',
      ] },
      { id: `${CONVENT}.letters`, place: CONVENT, title: 'Letters That Came for the Drowned', kind: 'letters', pages: [
        'They come here when the post does not know where else to go. We do not open them, unless they come open. We answer every one, and say where the name hangs, and that the light is good there.',
        '“To my brother Ma Liu. The baby is called after you. It sings as well. We are all very tired.”\nIn the margin: “Read to him on the fourth, by the window. Three verses of the song were also read. Nobody knew the tune, and we did what we could.”',
        '“To the person who borrowed my ladder.” There is nothing else.\nIn the margin: “We have looked through all nine thousand. Sister Bo has gone to see whether we have a ladder that we could send.”',
        '“To Shi the Tall. I have bought a longer blanket. I do not know why I did that.”\nIn the margin, in three different hands: “Yes.” “Yes.” “Yes.”',
      ] },
      { id: `${CONVENT}.summer`, place: CONVENT, title: 'The North End of the Wall', by: 'Sister Lan', kind: 'records', chained: true, pages: [
        'I was asked to write down how the north end came about, since I wrote it. It is all one summer. There were forty-one, and eleven of them had one family name.\nPeople see that the hand gets worse, and think that I was tired. I had known them. I had been to school with the fourth.',
        'It was not a storm. People like to be told that it was a storm. It was a fine evening, and there was a wedding on the far shore, and the big ferry was old, and everybody wanted to go in the first crossing.',
        'The ferryman had said forty, and they were sixty. He had said it aloud. Nineteen of them have come here since, at one time or another, to tell us that he had said it aloud. We have it written beside his name: “Said forty.”',
        'I have been asked whether I would like to write it out again, now that my hand is better. I have thought about it. No. That is how it was.',
      ], study: { hours: 8, gives: { insight: 'yin' }, says: 'You go and stand at the north end. You had seen that the hand gets worse. Now you see that it does not once stop.' } },
      { id: `${CONVENT}.account`, place: CONVENT, title: 'The Kitchen Accounts of a House in the North', kind: 'history', damaged: { pages: [2, 3], mend: [['pressed_paper', 2], ['spirit_thread', 1]], says: 'These leaves have grown together, and somebody tried once to part them with a kitchen knife. They want to be steamed, and lifted, and laid on new paper.' }, pages: [
        'Salt, eleven jars. Salt, eleven jars. Onions, one string, to pay a debt. Salt.\nIf you want to know what became of us, look at the salt. In the first year we bought two jars.',
        'One salts what one cannot keep dry. In the ninetieth year we are salting the beans, the paper and the abbot’s hat.\nNobody has said yet that we might go. It was mentioned today that somebody might mention it.',
        'Twelve bowls. Eleven bowls. I cooked for twelve again today, and we looked at it, and Sister Heng said that she was hungry. She was not. She ate it.',
        'The last page is not accounts. “Pots in the first boat. Books in the second. Whoever comes after: the stove smokes when the wind is in the west, and there is still somebody in. Please knock.”',
      ], study: { hours: 5, says: 'You add it up, since it is an account. It comes to a hundred and forty years, and one person over.' } },
      { id: `${CONVENT}.quiet`, place: CONVENT, title: 'On Listening to a Flat Bell', by: 'the Abbess', kind: 'dao', pages: [
        'A sweet bell tells you that something is over. Ours only tells you that it is evening.\nI was sent here at nineteen, because I could not sit still. I sat down under that bell, and it went “donk”, and I waited for the rest.',
        'I waited for about eleven years. One may cultivate that way, it is not forbidden, but one gets a stiff neck.\nThen one evening it went “donk”, and I heard that this was all of it, and that it was complete.',
        'I am asked for teachings, and I tell people to weed. They think that I am being deep. I have a great many weeds.\nHowever: when one pulls up a weed, one hears a very small “donk”. I leave you with that.',
      ], study: { hours: 8, gives: { insight: 'music' }, says: 'Outside, One rings for the evening. You wait for the rest of it for a moment, out of habit, and then you go in to supper.' } },
    ],
  },

  // ---- 277 and 292. The Warm Pan: seven pools, a stove, and the longest night of the year
  {
    id: WARM,
    people: {
      tang: { lines: [{ says: 'She has told everybody that you folded them. I have told everybody that I taught you. We are both eating as fast as we can.', when: [SOLSTICE, did(`${WARM}.fold`)] }] },
      guihua: {
        offers: [`${WARM}.breathing`],
        lines: [{ says: 'So they do breathe. I have said so for forty years, and he said that it was me.', when: [did(`${WARM}.breathing`)] }],
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'steamed_spirit_rice', 'beeswax'], says: 'She breaks it in two, and looks from one half to the other, and gives him the larger. “I did not see that,” says Shi Guihua to you. “And neither did you.”' }],
      },
      potter: { lines: [{ says: 'My mother put a clean button in one. Whoever got it had luck. I swallowed it. I was four. I have been waiting ever since.', when: [SOLSTICE] }] },
    },
    things: { sign: { works: [{ is: 'pool', pool: `${WARM}.seven`, label: 'Choose a pool' }], text: [{ says: ['The upper one says: NOT TOO LONG. The lower one: NOT TOO SHORT.', 'On the third nail hangs a slip of bark now, in your hand, with the hours at which the pools go down. Beneath it stands, twice, in two hands: “I ALWAYS SAID SO.”'], when: [did(`${WARM}.breathing`)] }] } },
    newThings: [
      { id: 'stove', by: 'bench', name: 'The tea stove', use: 'Look into the pots', works: [{ is: 'bench', craft: 'cuisine', label: 'Cook something of your own' }], text: [{ says: ['It stands over a crack in the rock, and has never been lit, because it has never been out. There are two kettles. His is on the left. Hers is on the left as well.'] }] },
      { id: 'dough', by: 'stove', name: 'A board white with flour', use: 'Roll up your sleeves', hidden: { until: [SOLSTICE] }, offers: [`${WARM}.fold`, `${WARM}.round`], text: [{ says: ['Everybody who comes out of a pool tonight stops here on the way to the next one. There is cabbage, there is dried shrimp, there is the last of the autumn chives. The flour has stuck to people who had nothing on but a towel, and they look like statues.'] }] },
    ],
    changed: [{ id: 'winterSteam', when: [SOLSTICE], model: 'steamHigh', by: 'sign' }],
    topics: [{ id: `${WARM}.breathing`, place: WARM, name: 'That warm water breathes', says: 'It sinks by a finger before dawn, from the top pool down, and comes back from the bottom up. Whatever is under it takes one breath a day.' }],
    tasks: [
      {
        id: `${WARM}.breathing`, title: 'Whether they go down', land: L, sub: 'Shi Guihua', gives: { topic: `${WARM}.breathing` }, when: { hours: [3, 7], done: [`${WARM}.pools`] },
        asks: ['“Before it gets light they go down,” says Shi Guihua. “By a finger. All of them, but not together. He says that I dream it, because he is asleep then.” She gives you seven turnip slices. They float. You are to see which of them moves.'],
        parts: [
          { is: 'marks', says: 'Lay one in each, and sit down in the dark.', inOrder: true, marks: [{ id: 'slices' }, at('bench', 'It is quite still. Somebody a long way down seems to be thinking about something.'), at('seventh', 'The seventh. It has gone down by a finger, and there is a wet line on the stone.', 20), at('fourth', 'Now the fourth. The steam has stopped going up. It stands.', 15), at('first', 'Last of all the pond. The frog has noticed too. He is holding on.', 15)] },
          { is: 'solve', says: 'Tell it to both of them, so that neither can say that you told the other first. Which goes down first, and which comes back first?', right: ['topDown', 'hold', 'bottomUp'], wrong: 'They look at each other. “That is not what the frog says,” says Old Tang.', turns: [{ id: 'bottomUp', label: 'It comes back from the bottom up' }, { id: 'hold', label: 'It holds its breath' }, { id: 'topDown', label: 'It sinks from the top down' }] },
        ],
        end: '“Ha!” says Shi Guihua. “A dragon would do that,” says Old Tang. There is a silence. Neither of them had thought that the other’s idea might fit.',
      },
      {
        id: `${WARM}.fold`, title: 'Nineteen folds', land: L, sub: 'The board with the flour', again: true, gives: { skill: 'cuisine' }, when: { hours: [13, 23] },
        asks: ['“You have hands,” says somebody in a towel, and moves up. There is one right way to fold a dumpling, and there are nine people at the board, and they know nine.'],
        parts: [{ is: 'solve', says: '“Not much in it. Less. Wet the edge. Now shut the middle, only the middle, as you would button a coat with one button. Then the folds, all to one side, like people in a wind. And then you sit it down, hard, so that it has a bottom.”', right: ['fill', 'wet', 'middle', 'folds', 'sit'], wrong: 'It has opened its mouth. Nobody says anything. It goes in the pot for the children, who like the ugly ones.', turns: [
          { id: 'sit', label: 'Sit it down on the board' }, { id: 'folds', label: 'Lay the folds to one side' }, { id: 'middle', label: 'Pinch the middle shut' }, { id: 'fill', label: 'Put in a little filling' }, { id: 'wet', label: 'Wet the edge' },
        ] }],
        end: 'It sits there and looks at you. It has a belly, and a hem. You set it in the row, and it is the only one that leans, and by the end of the evening you could still pick it out.',
        later: { asks: ['The board is white again, and they have kept your place. “Small ones this year,” says the towel. “He counts them.”'], ends: ['Yours sit in one row now, all leaning the same way. “Like people in a wind,” says somebody, and is pleased.', 'You make forty. You eat eleven. Nobody is keeping count, except for both of them.'] },
      },
      {
        id: `${WARM}.round`, title: 'Seven bowls through the steam', land: L, sub: 'The board with the flour', again: true, when: { hours: [15, 23] },
        asks: ['They are done. Those who are out of the water are hungry, and those who are in it will not come out. So it has to be carried, from pool to pool, and one cannot see one’s own feet for the steam.'],
        parts: [{ is: 'marks', says: 'Take the tray round, and do not spill it.', holding: 'dumplingTray', marks: [
          at('punter', '“My wife is in the fourth,” says the man with blue ears. “Tell her that I said thank you. She will know what for. I do not.”'), at('wife', '“He said thank you?” says the woman in the fourth. “Then he has found the hole in the boat.”'),
          at('potters', 'Three potters take one each, and hold them up to the lantern, and discuss the walls.'), at('widow', 'She has a pool to herself, and two bowls. “One is to get cold,” she says. “He liked them cold.”'), at('tangs', 'They have been in the hot one since supper, back to back. Each of them asks you, quietly, whether the other is all right.'),
        ], spoilt: { spilt: 'There is one in the third pool now. It has begun to swim. The potters are betting that it will not sink. Fetch another tray.' } }],
        end: 'You sit down on the warm bench with the last bowl. It is the longest night of the year. You had meant to go home at some point in the course of it.',
        later: { asks: ['The tray is full again. “You know who is where,” says Shi Guihua. “They have not moved since last year.”'], ends: ['Two of them have changed pools. It takes you the whole evening to find out why, and it is a very good reason.', 'The widow has three bowls tonight. The third is for you. You eat it cold.'] },
      },
    ],
    pools: [{
      id: `${WARM}.seven`, place: WARM, name: 'The seven pools', says: 'They lie one above the other like the steps of a stair that somebody has run a bath in. Beside each there is a nail for one’s clothes, and the higher one goes, the further out of reach it is.',
      pools: [
        { id: 'pond', name: 'The pond', heat: 1, says: 'There is a frog in it. He was here first, and he has rules.' }, { id: 'second', name: 'The one for aunts', heat: 1, says: 'It is just warm enough to talk in. Something has been said in it every afternoon for forty years, and it has all stayed in the water.' },
        { id: 'potters', name: 'The white one', heat: 2, says: 'The potters come here after work. It is very good for the skin. It is, by now, mostly clay.' }, { id: 'hers', name: 'The one that she found', heat: 2, says: 'There is a hollow in the edge of it, exactly as wide as Shi Guihua. She was sitting in it when he discovered the place.' },
        { id: 'soup', name: 'The one where they become soup', heat: 3, says: 'She throws herbs in, and one is not asked. It turns the colour of tea, and everything that one ever fell on begins to tell one about it.', herbs: [['spirit_grass', 5], ['bloodvine', 2]] },
        { id: 'his', name: 'The one that is just right', heat: 4, says: 'So says Old Tang. He gets into it with a face like a man signing something.' },
        { id: 'last', name: 'The seventh', heat: 5, when: [did(`${WARM}.pools`)], shut: '“From the bottom,” say both of them. “First from the bottom. Then we shall see.”', says: 'It does not steam. It is past that. On the edge lies an egg spoon.' },
      ],
    }],
  },

  // ---- 278. The Barrow That Floats: where it is today, and what can be done with twelve oarsmen
  {
    id: BARROW,
    things: {
      post: { text: [
        { says: ['The rope is wet, and runs out into the shallows by the crane water. Out there a hump of grass is going very slowly past a heron. The heron has decided not to have seen it.'], when: [stop('cranes')] }, { says: ['The rope runs north. On still mornings the hump lies off the sunk roofs there, close in, as if it were looking for the bell.'], when: [stop('roofs')] },
        { says: ['The rope runs south, and is stiff with cold tallow on that side. The hump lies off the candle makers’ shore. It never stays there long. There is no washing.'], when: [stop('tallow')] }, { says: ['The rope hangs slack, and there is a little moss on it. What it was made for has arrived. Whoever wants to go across now goes on board, and somebody rows.'], when: [did(`${BARROW}.steer`)] },
      ] },
      crew: { offers: [`${BARROW}.channel`], works: [{ is: 'ride', line: `${BARROW}.row`, label: 'Ask the crew to put you across', when: [did(`${BARROW}.steer`)] }], text: [{ says: ['Their hands are in their laps. When you come in, twelve heads turn, all at once, with a sound like cups being put away. It does not frighten you any more. You wish them a good evening, and one of them moves his cushion.'], when: [tier(`${BARROW}.channel`, 1), did(`${BARROW}.steer`)] }] },
    },
    changed: [{ id: 'landingPlank', when: [did(`${BARROW}.steer`)], model: 'marshPlank', by: 'post' }],
    roams: [{ id: `${BARROW}.drift`, place: BARROW, name: 'The Barrow That Floats', days: 3, rests: `${BARROW}.steer`, stops: [
      { id: 'shallows', near: 'in the shallows south of the Dry Foot, by the old post', says: 'It is where one finds it most often. It goes round the post like a goat, and has eaten nothing.' }, { id: 'cranes', near: 'off Crane Flats, on the side away from the sea', says: 'The cranes stand on it in the evening. They have not noticed that they are going anywhere.' },
      { id: 'roofs', near: 'north, close to the roofs of the sunk hall', says: 'Somebody sweeps there in the evening. It stops, and listens.' }, { id: 'tallow', near: 'off the shore of Tallow End', says: 'It keeps its distance, because of the smell. Then the current takes it back.' },
    ] }],
    tasks: [{
      id: `${BARROW}.channel`, title: 'Twelve oars and one rudder', land: L, sub: 'The clay crew', again: true, when: { done: [`${BARROW}.oars`] },
      asks: ['They row whatever you steer. They would row up a stair. The channel is marked with willow poles, and the island is sixty paces wide, and the channel is perhaps sixty-four. See how far you get before it touches.'],
      parts: [{ is: 'marks', says: 'From pole to pole, and do not oversteer.', inOrder: true, marks: [{ id: 'pole1' }, { id: 'pole2', says: 'It goes on turning for a while after you have stopped. You had better think of that before the next one.' }, { id: 'pole3' }, { id: 'pole4', says: 'A moorhen comes on board, and builds something.' }, { id: 'pole5' }, { id: 'pole6', says: 'You are not steering it any more. You lean, and it has been thinking the same.' }], spoilt: { aground: 'It has stopped. It did not hurt. Twelve oarsmen rest on their oars, and look straight ahead, and have not seen anything.' } }],
      course: { by: 'marks', hand: 'steady', tiers: [{ name: 'Afloat', marks: 2 }, { name: 'Between the poles', marks: 4 }, { name: 'Rao Duzi’s mate', marks: 6 }] },
      later: { asks: ['They have their hands on the oars before you have sat down.'] },
    }],
    rides: [{
      id: `${BARROW}.row`, place: BARROW, name: 'The last ferry of Rao Duzi', by: 'barrow', fare: 0, says: 'He took everybody over. The crew have not been told that this has changed. You say where, and somebody reaches, and somebody else is already pulling. When you get off again it goes home by itself.',
      stops: [{ place: LAST, name: 'Last Light, by the washing steps' }, { place: EEL, name: 'Eelward, by the net pool' }, { place: CONVENT, name: 'The convent shore' }, { place: DRY, name: 'The Dry Foot' }],
      talk: ['It goes so quietly that a frog who was sitting on the edge is still sitting on the edge when you arrive.', 'Somebody on the bank sees an island go by with you on it, and lifts his hat. You lift yours. What else is one to do.', 'Halfway over you hear washing. All twelve of them slow down a little.', 'There is a cushion for you in the bows. It is new. You would like to know who sews.'],
    }],
  },

  // ---- 279. The Dry Foot: rooms, dry boots to borrow, punts, and a teacher of lights
  {
    id: DRY,
    people: {
      luo: { works: [{ is: 'rooms', inn: `${DRY}.rooms`, label: 'Ask what else there is to sleep in' }, { is: 'borrow', lender: `${DRY}.stove`, label: 'Borrow from the stove' }], lines: [{ says: 'You put them back on the stove yourself, toes in. I have known people for twenty years who put them toes out.', when: [bond('luo', 2)] }] },
      zhuDa: { works: [{ is: 'ride', line: `${DRY}.punts`, label: 'Hire the punt, with him in it' }] },
      zhuEr: { offers: [`${DRY}.bend`], lines: [{ says: 'That is my time. I set that when I was nineteen and somebody was chasing me. Was somebody chasing you?', when: [tier(`${DRY}.bend`, 3)] }] },
      fei: {
        works: [{ is: 'judge', eye: `${DRY}.lamps`, label: 'Learn the lights from her' }],
        lines: [{ says: 'What is that you have got in your lamp? It leans the wrong way. No, I do not mind. Only sit with your back to the board, or it will all come true.', when: [chose(`${MARKET}.flame`, 'lei')] }],
        asks: [{ id: 'fog', when: [knows(`${STUDY}.fog`)], ask: 'Tell her what the weather book says', says: '“An hour after the frogs stop?” says Fei Zhen. “I go by my knee. My knee says two hours.” She asks the knee. “It is prepared to talk about it,” she says, and writes the frogs on the board.' }],
      },
    },
    topics: [{ id: `${DRY}.lights`, place: DRY, name: 'How a false light goes', says: 'A lamp that somebody carries goes up and down with their knees. A false one goes level, and is never in the way of a reed.' }],
    tasks: [{
      id: `${DRY}.bend`, title: 'Once round, and still in it', land: L, sub: 'Zhu the younger', again: true, when: { done: [`${DRY}.punt`], hours: [5, 20] },
      asks: ['“To the lamp hook and home,” says the younger Zhu. “I count. My brother counts as well, and gets something else, so we take the middle.” He pushes your punt off with one foot before you have quite got in.'],
      parts: [{ is: 'marks', says: 'Round the bend, about the hook, and home.', inOrder: true, holding: 'pole', marks: [{ id: 'platform' }, { id: 'reeds' }, { id: 'lampHook' }, { id: 'turn' }, { id: 'home' }], spoilt: { stuck: 'There goes the punt. Here stands the pole. You look like something that somebody has planted.' } }],
      course: { by: 'time', tiers: [{ name: 'Home before supper', within: 90 }, { name: 'A paying passenger would stay in', within: 60 }, { name: 'As if chased', within: 42 }] },
      later: { asks: ['“He says that you were lucky,” says the younger Zhu. “I say so too, but I say it more nicely.”'] },
    }],
    inns: [{
      id: `${DRY}.rooms`, place: DRY, name: 'The Dry Foot', rooms: [
        { id: 'bench', name: 'The bench by the stove', price: 1, says: 'Your boots stand on one side, and you lie on the other. In the night the stove ticks, and twenty pairs of boots dry out loud.' }, { id: 'over', name: 'The room over the stove', price: 3, says: 'It is the warmest room in the fens, and smells of all of them. The blanket is made of odd socks. No two are alike, and he can tell you whose.' },
        { id: 'lamp', name: 'The room under the watch lamp', price: 8, quiet: true, when: [days('luo', 2)], says: 'It has one window, and the whole marsh is in it, with every light that there is and several that there are not. Nobody comes up. The stair is counted, and the seventh step tells on people.' },
      ],
      book: ['“Came with two boots. Left with two boots. Will recommend.”', '“The soup is good. The advice is better. We did not take it, and are writing this in a blanket.”', '“Whoever has my left one: I have your left one.”', '“Slept well. Something knocked, about three, and asked whether it was still soup day. I said yes. I hope that was right.”', '“To the brothers Zhu: it WAS deep.” Beneath it, in two hands: “It was not.” “It was a bit.”', '“Stayed nine days for the fog. On the seventh I began to see what he sees in boots.”'],
    }],
    lenders: [{
      id: `${DRY}.stove`, place: DRY, who: 'luo', name: 'The lending end of the stove', says: 'At one end of the ring stand things that nobody has fetched. “I do not sell them,” says Luo Ganxie. “They belong to people. But it does a boot no good to stand about.”',
      things: [
        { id: `${DRY}.waxed`, name: 'a pair of waxed boots', says: 'They come up to the thigh, and squeak. Whoever has them on may stand in the ford at Paleford for as long as they like, and will be told that they look like a heron.', days: 5, back: 'He turns them upside down. A small fish comes out. He puts it in his apron pocket, without remark, and sets the boots on the stove.' },
        { id: `${DRY}.hat`, name: 'a hat with a lamp hook on it', says: 'It was made by somebody who had needed both hands, once. One looks like a door at night. But one can see what one is doing.', days: 5, back: '“Did anybody laugh?” asks Luo Ganxie. You say that somebody did. “They were dry, I suppose,” he says bitterly. He hangs it up.' },
      ],
      late: '“There is a gap on the stove,” says Luo Ganxie, and shows you the gap. The boots on either side have turned a little towards it.',
    }],
    rides: [{
      id: `${DRY}.punts`, place: DRY, name: 'The brothers’ punt', by: 'raft', fare: 2, hours: [5, 21], says: 'The elder steers, and the younger says where. Or the younger pushes, and the elder says that he would have gone left. They have never lost a passenger. They have mislaid some.',
      stops: [{ place: HALL, name: 'The sunk hall' }, { place: EEL, name: 'Eelward' }, { place: CONVENT, name: 'The convent on the west shore' }, { place: CRANE, name: 'Crane Flats, as far as the post' }, { place: DARK, name: 'The last lamp hook', when: [did(`${DRY}.punt`)], shut: '“Not to there,” say both of them. It is the first time that you have heard them agree. “Not until you can stand in a punt.”' }],
      talk: ['“That is a new island,” says the elder. “That is a cow,” says the younger. It is some time before you are near enough to be sure.', 'They show you the place where they fell in as boys. They show you another one. By the end of it you have seen most of the fens.', 'The younger hums. The elder looks at you, and raises one eyebrow, and says nothing. He has waited years for a witness.', 'A light keeps level with you for a while on the left. “Good evening,” says the elder to it. “One has to,” he tells you. “It goes away quicker.”', 'It rains. They both put up the one umbrella, and hold it over the pole.'],
    }],
    eyes: [{
      id: `${DRY}.lamps`, place: DRY, name: 'The lights on the fen', says: '“Drink that,” says Fei Zhen, “and then come here and put your chin on the rail. We do one at a time. I shall not tell you whether it is dangerous. I shall only tell you whether it is somebody.”',
      answers: [{ id: 'walker', label: 'Somebody on foot' }, { id: 'boat', label: 'A boat' }, { id: 'house', label: 'A window' }, { id: 'nobody', label: 'Nobody' }],
      lots: [
        { id: 'knees', says: 'It goes along at an even pace, and with every step it dips a little, twice short and once long.', right: 'walker', why: 'He has a bad knee. That is Hou’s cousin, going home.' }, { id: 'level', says: 'It goes along the reeds, quite smoothly, and quite straight. There is a gate in its way, and it does not seem to have noticed.', right: 'nobody', why: 'Everybody opens a gate.' },
        { id: 'double', says: 'There are two, one above the other. The lower one shakes. The upper one does not.', right: 'boat', why: 'The lower one is only the water. It carries its own twin about with it.' }, { id: 'yellow', says: 'It has not moved since you sat down. It is yellow. Now and again it goes out for a moment, and comes back.', right: 'house', why: 'Somebody is walking up and down in front of it. The child has a cough.' },
        { id: 'pace', says: 'You turn your head, and it has moved to the left. You turn it back. It has moved to the right.', right: 'nobody', why: 'It was looking at you. A person has something else to do.' }, { id: 'stops', says: 'It goes, and stops. It goes a bit further back, and stops. It goes down quite low, and stays there, and you hear a word.', right: 'walker', why: 'He has lost a shoe.' },
        { id: 'jerks', says: 'It slides forward, and hangs, and slides forward again, always for the same length of time.', right: 'boat', why: 'Reach, in, pull. You can count it.' }, { id: 'mother', says: 'It is just the colour that you like. It is in a window, with a plant. You feel that you have been away for too long.', right: 'nobody', why: 'I see a plant as well. I have never owned a plant.' },
        { id: 'row', says: 'There are four of them, in a line, one a little higher than the rest. They go out one after the other, from left to right.', right: 'house', why: 'That is Lampwick, going to bed. The high one is the schoolmaster. He reads.' }, { id: 'behind', says: 'It is far out, where there is only water, and it goes behind a clump of reeds, and comes out on the other side.', right: 'boat', why: 'What is really there goes behind things. The others go in front.' },
      ],
      ranks: ['Knows a lamp from a light', 'May hold the chalk', 'Has the second chair at the rail'], gives: [{ topic: `${DRY}.lights` }],
    }],
  },

  // ---- 280. The Unlit Quarter: further in, and what can be seen without seeing
  {
    id: DARK,
    things: {
      hook: { offers: [`${DARK}.far`] },
      garden: { works: [{ is: 'dwell', ground: `${DARK}.dark` }, { is: 'grow', as: 'night', crops: ['moonshadowGrass', 'soulOrchid'], label: 'Feel for your own bed', when: [did(`${DARK}.flower`)] }] },
    },
    newThings: [
      { id: 'knots', by: 'hook', name: 'A cord with knots in it', use: 'Read it with your thumb', offers: [`${DARK}.cord`], text: [
        { says: ['It hangs beside the lamp hook, at the height of a hand. A board says, in letters cut so deep that one need not see them: FOR WHOEVER COUNTS BETTER THAN THEY HEAR.', 'It runs all the way along the wall, inside the dark, and there are knots in it.'] },
        { says: ['One knot, step up. Two knots, water. Three knots, turn to the hand that has the cord. No knot for a long time: nothing is wrong. That is what the wall is like.'], when: [did(`${DARK}.cord`)] },
      ] },
      { id: 'coldBed', by: 'garden', name: 'A bed that has no smell', use: 'Hold up the lamp that gives no light', hidden: { until: [did(`${DARK}.wall`), { lent: `${MARKET}.coldLamp` }], hint: 'There is another bed behind this one. Your hand goes over it, and tells you nothing. Somebody has a lamp for such things, on a cushion.' }, offers: [`${DARK}.edges`], text: [{ says: ['You hold it up, and know where the edges are. The bed is full. There must be two hundred of them, shut, in rows, and every one has its back to you.'] }, { says: ['Two hundred of them, in rows. They have turned round. You could not say how you know that.'], when: [did(`${DARK}.edges`)] }] },
    ],
    tasks: [
      {
        id: `${DARK}.cord`, title: 'With your thumb', land: L, sub: 'The knotted cord', when: { done: [`${DRY}.punt`] },
        asks: ['Not everybody hears how wide a gate is. The Zhu brothers’ mother did not hear at all, and crossed here twice a week. She left a cord. “It is much better than ears,” says the board. “Ears get frightened.”'],
        parts: [
          { is: 'marks', says: 'Let it run through your hand as far as the first bend.', inOrder: true, marks: [at('one', 'One knot. You put your foot forward, and there is a step up.'), at('two', 'Two knots, close together. You stop. The water goes by just in front of your shoes.'), at('three', 'Three knots. The wall ends here. It goes on towards the hand that you hold the cord in.')] },
          { is: 'solve', says: 'Now the next stretch, before you go: one knot, two knots, one knot, three knots. What will your feet do?', right: ['up', 'over', 'up', 'turn'], wrong: 'The cord is quite patient. It says the same thing again.', turns: [{ id: 'turn', label: 'Turn to the side of the cord' }, { id: 'over', label: 'Step over water' }, { id: 'up', label: 'Step up' }] },
        ],
        end: 'You go in as far as the vine and out again without a light, and without listening to anything. At the last knot but one there is a small thing tied into the cord. It is a button. It means nothing. She must have liked it.',
      },
      {
        id: `${DARK}.far`, title: 'As far in as you like', land: L, sub: 'The last lamp hook', again: true, when: { done: [`${DARK}.wall`] },
        asks: ['The wall goes on past the garden. Nobody has ever said how far. You take the cord in one hand and count tiles with the other foot, and turn round when you have had enough, or when it has.'],
        parts: [{ is: 'marks', says: 'Along the wall, with no light.', inOrder: true, marks: [
          { id: 'moss' }, { id: 'gate' }, { id: 'steps' }, { id: 'pool', says: 'Something round lies in the water, and lets your hand go over it. It is a bowl. It is full of rain.' }, { id: 'arch' }, { id: 'pears', says: 'There is a tree here. It is trained against the wall, with its arms out, and something hangs on it. You do not eat it.' }, { id: 'corner' }, { id: 'end', says: 'The wall stops. You put out your hand, and there is a face. It is a stone lion. You both breathe out.' },
        ], spoilt: { lit: 'You made a light. It lived for about as long as a word. You are being led back by the sleeve, very kindly.', strayed: 'That was not the wall. When you have got the water out of your ears you can hear somebody being sorry for you.' } }],
        course: { by: 'marks', tiers: [{ name: 'As far as the garden', marks: 3 }, { name: 'As far as the pears', marks: 6 }, { name: 'As far as the lion', marks: 8 }] },
        later: { asks: ['The cord is a little warm. Somebody has only just let go of it.'] },
      },
      {
        id: `${DARK}.edges`, title: 'Two hundred backs', land: L, sub: 'The bed that has no smell', when: { hours: [21, 5], done: [`${DARK}.wall`] },
        asks: ['They have not opened for anybody. The one with the breath is standing behind you. You have the feeling that this is its own bed, and that it has been trying for a very long time, and has perhaps not asked in the right way.'],
        parts: [
          { is: 'marks', says: 'Try what a gardener would try.', marks: [at('water', 'You water them. They are polite about it.'), at('earth', 'You loosen the earth. It is as loose as cake. Somebody does it every day.'), at('wait', 'You sit down, and do nothing. Along the row something creaks, and stops.', 20)] },
          { is: 'choose', says: 'What have they not been offered?', options: [
            { id: 'back', label: 'Turn your own back on them', says: 'You turn round, and look at nothing. After you, very slowly, somebody large turns round as well. It is quiet. Then behind the two of you there is a sound like two hundred people unfolding a letter.' },
            { id: 'dark', label: 'Give the lamp to the one behind you', says: 'You hold it out. It is not eaten. Something takes it, with great care, and holds it up over the rows, and a hundred years of gardening by touch come to an end. It makes a sound that you had not known it could make.' },
          ] },
        ],
        end: 'You never see what colour they are. But when you go, your sleeve smells of something that you would know again.',
      },
    ],
    grounds: [{
      id: `${DARK}.dark`, place: DARK, name: 'The night garden', dao: 'darkness', kind: 'dao', says: 'There is nothing here to look at, and so one stops looking. What is left after that is what one has come for.',
      depths: [
        { name: 'It is only dark', hint: 'Sit down. There is a rake somewhere.', minutes: 5, says: 'The first thing that goes is the rake. The second is where your hands are. You had not known how much of the day you spend knowing where your hands are.' },
        { name: 'It is not empty', when: [did(`${DARK}.flower`)], hint: 'There is something here that would like to know you first. It is fond of flowers.', minutes: 10, says: 'Dark is not where the light has been taken away. It was here before, and it moved over. It has been a very good neighbour about it.' },
        { name: 'It has a grain', when: [tier(`${DARK}.far`, 2)], hint: 'You have only ever sat at the edge of it. Go further along the wall, and come back.', minutes: 15, says: 'It runs one way, like wood. Whoever goes with it is not heard. Whoever goes against it hears themselves, in every fold of their coat.' },
        { name: 'Somebody sits down', when: [{ realm: 5 }, { sense: 135 }], hint: 'You are still too loud, inside. It will want you stronger than this, and quieter.', minutes: 20, says: 'It sits down beside you, all of it, right up to the lamp hook. You sit there as one sits with a friend. Neither of you is the smaller. It asks you, without a word, what light is like. You do your best.' },
      ],
    }],
  },

  // ---- 281. Crane Flats: standing still, going nearer, and one with a crooked toe
  {
    id: CRANE,
    people: {
      qu: {
        offers: [`${CRANE}.hollow`, `${CRANE}.near`], works: [{ is: 'gift', likes: ['stream_minnow', 'spirit_rice', 'furn_caneMat'], says: '“For them or for me?” says Grandmother Qu, and then sees what it is, and laughs. “It makes no difference,” she says. “They will come and look at it in any case.”' }],
        lines: [{ says: 'She was here before you today. She has walked up and down in front of the hide like somebody whose guest is late. I said nothing. I know what one looks like.', when: [bond(`${CRANE}.toe`, 2)] }],
      },
    },
    newThings: [
      { id: 'toe', by: 'hide', name: 'A crane with a crooked toe', use: 'Hold out your hand, low', hidden: { until: [did(`${CRANE}.dance`)], hint: 'Twelve cranes, a long way off. One of them has turned her head.' }, works: [{ is: 'care', beast: `${CRANE}.toe`, label: 'Stay with her a while' }], text: [{ says: ['She stands apart from the others, on the straight foot. When you move she looks at the hand, and not at the face. Many people have faces.'] }] },
      { id: 'nests', by: 'hide', name: 'The nest mounds', use: 'Look from here, and no nearer', text: [
        { says: ['Heaps of reed, each as wide as a table, with water all round. They are empty. Something has been tidying them.'] }, { says: ['There are two eggs in the nearest, and they are being sat on in turns. When the change comes the one who gets up bows, and the one who sits down bows. It is done each time as if it might go wrong.'], when: [{ season: 'spring' }] },
        { says: ['Three rust-coloured things on very long legs are walking behind their mother. One of them picks something up, and shows it to her. It is a stick. She looks at it for exactly as long as one has to.'], when: [{ season: 'summer' }] }, { says: ['The mounds are white. They have all gone further south but one pair, who are too old for it. They stand close together, on one leg each, and between them they have two.'], when: [{ season: 'winter' }] },
      ] },
    ],
    changed: [{ id: 'toeByTheHide', when: [bond(`${CRANE}.toe`, 3)], model: 'craneStanding', by: 'hide' }],
    topics: [{ id: `${CRANE}.cranes`, place: CRANE, name: 'What the cranes walk round', says: 'They will not cross ground that is hollow. Where a crane makes a bow in her path for no reason, there is one.' }],
    beasts: [{
      id: `${CRANE}.toe`, place: CRANE, name: 'the crane with the crooked toe', kind: 'crane', eats: ['stream_minnow', 'spirit_rice', 'bait_worms', 'willow_perch'], likes: 'stream_minnow',
      says: [
        { of: 0, says: 'She looks at the fish, then at you, then at the fish. There are eleven others who are watching how this goes.' }, { of: 1, says: 'She comes as far as the second reed. That is not where the fish is. It is where she has decided to stand.' }, { of: 2, says: 'She takes it out of your hand, and washes it, twice, and looks at you while she does so.' },
        { of: 3, says: 'She walks beside you to the post and stops there exactly. That is the agreement. You are allowed out. She is not.' }, { of: 5, says: 'She bows, and you bow, and neither of you looks round to see who saw.' },
      ],
      does: { feed: 'She throws it up, and catches it the right way round, and it is gone. You can follow it down for quite some way.', sit: 'You sit in the water, on something that you hope is a stone. She stands beside you, and puts her head under her wing. It is a very great compliment, and it lasts an hour.' }, gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
    }],
    tasks: [
      {
        id: `${CRANE}.hollow`, title: 'Why they go round', land: L, sub: 'Grandmother Qu', gives: { topic: `${CRANE}.cranes` }, when: { hours: [5, 19], done: [`${CRANE}.dance`] },
        asks: ['“Watch her feet,” says Grandmother Qu. “She goes straight, and straight, and there she goes round. There is nothing there! I have looked for sixty years. You have good legs. Go and see what it is that she knows.”'],
        parts: [
          { is: 'marks', says: 'Go where they do not.', marks: [at('bend1', 'You knock with a stick. It says “tock”. Everywhere else it says “tuk”.'), at('bend2', 'The mud is dry here, in a ring, although there is water all round.'), at('bend3', 'You lie down with your ear on it. A long way under you something drips, and waits, and drips.')] },
          { is: 'choose', says: '“Well?” calls Grandmother Qu from the hide.', options: [
            { id: 'hollow', label: 'Tell her that it is hollow', says: '“Hollow!” says Grandmother Qu. She stamps, where she is standing, and listens, and stamps again. “And I have been telling people that they are stuck up,” she says.' },
            { id: 'show', label: 'Go round it yourself, and say nothing', says: 'You go back the way that a crane would. She watches you make the bow. “Ah,” she says, after the second one. She gets up, sixty years late, and goes round it as well.' },
          ] },
        ],
        end: 'Out on the flat they have all stopped to look at her. One of them bows. It is a small bow. It is what one gives to somebody who has understood something simple.',
      },
      {
        id: `${CRANE}.near`, title: 'How near', land: L, sub: 'Grandmother Qu', again: true, when: { hours: [4, 10], done: [`${CRANE}.dance`] },
        asks: ['“You go when their heads are down,” says Grandmother Qu, “and when a head comes up you have always been standing there. My best is nine reeds. I was six, and they thought that I was a post.”'],
        parts: [{ is: 'marks', says: 'From reed to reed, while they are feeding.', inOrder: true, marks: [{ id: 'reed1' }, { id: 'reed2', after: 4 }, { id: 'reed3', after: 4 }, { id: 'reed4', after: 5, says: 'You are standing on one leg. It was not a decision.' }, { id: 'reed5', after: 5 }, { id: 'reed6', after: 6, says: 'You can hear them talking with their mouths full.' }, { id: 'reed7', after: 6 }, { id: 'reed8', after: 7, says: 'One of them steps on your foot, and looks down, and begs your pardon, and goes on eating.' }], spoilt: { seen: 'Twelve heads. You have always been standing here. They discuss it. They do not think so.' } }],
        course: { by: 'marks', tiers: [{ name: 'A bush', marks: 3 }, { name: 'A post', marks: 5 }, { name: 'A bird', marks: 8, gives: { skill: 'beastTaming' } }] },
        later: { asks: ['“They are eating,” whispers Grandmother Qu. She has put on her good shawl to watch.'] },
      },
    ],
  },

  // ---- 282. The Candle Cellar: five rooms, and who has the fifth
  {
    id: CELLAR,
    people: {
      gan: { lines: [{ says: 'He showed me the turn of the wrist. He stood behind me. It was very cold, and I did not sneeze once.', when: [did(`${CELLAR}.lodger`)] }] },
      nail: { lines: [{ says: 'I KNEW that there was somebody. I leave him my crusts. In the morning they are not gone, they are in a row.', when: [did(`${CELLAR}.lodger`)] }] },
    },
    newThings: [
      { id: 'vats', by: 'creek', name: 'The second room, with the vats', use: 'Look into the vats', hidden: { until: [did(`${CELLAR}.drip`)] }, works: [{ is: 'order', maker: `${CELLAR}.dips`, label: 'Have something kept dry' }], text: [{ says: ['Two vats, one lukewarm. The dipping frame is far older than the three of them, and far better kept. “It was here,” says Ma Dezui. “We took that for a good sign.”'] }] },
      { id: 'stores', by: 'vats', name: 'The third and the fourth room', use: 'Look at the crates', hidden: { until: [did(`${CELLAR}.drip`)] }, text: [{ says: ['Tallow in the third, from floor to roof. In the fourth are the other things: salt, lamp oil, eleven left gloves.', 'Every crate is marked with what is not in it. “TURNIPS,” say most of them. Somebody with a sense of order has numbered the turnips.'] }] },
      { id: 'fifth', by: 'vats', name: 'The fifth room', use: 'Put your head in', hidden: { until: [did(`${CELLAR}.drip`)] }, offers: [`${CELLAR}.lodger`], text: [{ says: ['Nothing is kept in it. “It is damp,” says Ma Dezui. It is not. There is a stool, and a shelf, and on the shelf a row of wax beads, each as round as a pea.'] }, { says: ['The stool has been moved to where the light would be. There are nine beads on the shelf, and one candle, lit, that gets no shorter.'], when: [did(`${CELLAR}.lodger`)] }] },
    ],
    newPeople: [{ id: 'chandler', by: 'fifth', name: 'The chandler of the burnt shop', who: 'He has had the fifth room since the fire. He pays in candles.', look: 'oldMan', faint: true, seen: [did(`${CELLAR}.lodger`)], hours: [19, 6], lines: [
      { says: 'Do not get up. I only come in for the warm wax. I had the shop upstairs. One night I thought: I shall just finish this row.' },
      { says: 'The tall one has a wrist. It is a pity about the nose. I had an apprentice with a nose. One gets used to it.', when: [days('chandler', 2)] },
      { says: 'Oil from Palewater? Then we can do the other kind. I had never thought that I should do the other kind again.', when: [knows('soulValley:palewater.lampOil')] },
    ], asks: [{ id: 'fire', ask: 'Ask him about the fire', says: '“I have been over it a good deal,” he says. “I had seventeen lit, to see by. I do think that sixteen would have been enough.”' }],
      works: [{ is: 'order', maker: `${CELLAR}.pale`, label: 'Ask him for the other kind', when: [knows('soulValley:palewater.lampOil')] }] }],
    changed: [{ id: 'fifthRoomCandle', when: [did(`${CELLAR}.lodger`)], model: 'oilLampLit', by: 'fifth' }],
    tasks: [{
      id: `${CELLAR}.lodger`, title: 'One short every morning', land: L, sub: 'The fifth room', when: { hours: [18, 6], done: [`${CELLAR}.drip`] },
      asks: ['“We count them at night, and we count them in the morning, and there is one short,” says Ma Dezui. “I do not like to say what I think. I think that it is one of us. Would you look? You are the only person here who is not a thief.” He hears that. “As far as we know,” he says.'],
      parts: [
        { is: 'marks', says: 'Look at what is there, and leave it where it is.', marks: [at('bead', 'A bead of wax, on the shelf. It has a thumb print in it. The print is all ridges, as if the thumb had been very clean, or very hot.'), at('stool', 'The stool is warm. There is soot on the seat, and none on the floor.'), at('beam', 'On the beam above it stands, burnt in with a hot wire: “Tan, his shop. Twist to the left.”')] },
        { is: 'guess', says: 'Who takes it?', tries: 3, wrong: '“I should be glad if it were,” says Ma Dezui, and looks round at the others, and is ashamed.', among: [{ id: 'gan', label: 'The tall one, for his nose' }, { id: 'nail', label: 'The boy, to read by' }, { id: 'rat', label: 'A rat' }, { id: 'owner', label: 'The man whose cellar it is' }] },
      ],
      end: 'You say it aloud, in the direction of the stool: one is enough, and he is welcome to it. Nothing answers. In the morning there is none short. There is one too many, and it is so straight that all three of them take their hats off.',
    }],
    makers: [
      { id: `${CELLAR}.dips`, place: CELLAR, name: 'The second room', says: 'You put your wax on the table. The three of them look at it, and at each other. Somebody is going to pay them for something legal. It takes them a moment.', makes: [{ what: 'waxed_paper', n: 4, uses: [['talisman_paper', 4], ['beeswax', 2]], hours: 6 }, { what: 'boat_pitch', n: 4, uses: [['pine_resin', 4], ['beeswax', 1]], hours: 10 }], done: '“Nobody knows more about keeping a thing dry in a tunnel,” says Ma Dezui. “And here is a bill.” He has written it himself. He asks whether you would mind very much if he kept it.' },
      { id: `${CELLAR}.pale`, place: CELLAR, who: 'chandler', name: 'The other kind', says: '“For a person one dips from above,” he says. “For the others from below, and one does not wait, one apologises.” He puts out his hand for the wax, and it stays on the table, and is warm.', makes: [{ what: 'furn_lantern', n: 1, uses: [['furn_clayLamp', 1], ['beeswax', 6], ['serpent_gall', 1]], hours: 30 }, { what: 'soul_essence', n: 1, uses: [['furn_waxCandle', 2], ['dew_lotus', 3]], hours: 20 }], done: 'It burns low, and pale, and does not smoke. “That one they will see,” he says. “It is not for finding the way. It is so that somebody knows that you are in.”' },
    ],
  },

  // ---- 283. The Reed Walkers' Line: a run with a wall of times, a day of its own, and post that has to get there
  {
    id: REED,
    people: {
      ge: {
        offers: [`${REED}.run`, `${REED}.post`],
        lines: [
          { says: 'Fog. Good. Now you will stop looking at them. In fog one hears the next one. It is the one that is not saying anything.', sky: ['mist'], when: [did(`${REED}.line`)] },
          { says: 'Under my time. I shall tell you something. I was carrying a cheese.', when: [tier(`${REED}.run`, 4)] },
        ],
        works: [{ is: 'gift', likes: ['honey_cake', 'twisted_rope', 'goose_feather'], says: 'She weighs it in her hand before she looks at it. “Too heavy to run with,” says Ge Feiyan. “I shall have to eat it here.”' }],
      },
      qin: { works: [{ is: 'contest', contest: `${REED}.day`, label: 'Ask about the day of the bag' }] },
    },
    things: { hut: { works: [{ is: 'records', courses: [`${REED}.run`], label: 'Look for your name on the wall' }], text: [{ says: ['Times are scratched into the wall, in breaths, going back past anybody’s grandmother. Yours is there, at the height of your shoulder. Beside it somebody has scratched a small bull, with a question mark.'], when: [tier(`${REED}.run`, 2)] }] } },
    newThings: [{ id: 'bow', by: 'hut', name: 'Ground that looks quite firm', use: 'Look at it from the side', hidden: { until: [did(`${REED}.line`), knows(`${CRANE}.cranes`)], hint: 'Beside the line there is a piece of good, dry, green ground. You wonder why nobody goes that way. The cranes at the Flats might know it.' }, offers: [`${REED}.hollow`], text: [{ says: ['It is as green as a table, and dry, and it would save one two flags. In the mud all round it are the feet of cranes, coming up to it, and making a bow, and going on. There is not one print on it.'] }, { says: ['Four rags hang round it now, each on its stick, and a path goes round, already quite trodden. On one of the rags stands, in Qin Man’s hand: “They KNEW.”'], when: [did(`${REED}.hollow`)] }] }, { id: 'chart', by: 'bag', name: 'A chart behind the bag', use: 'Look at the brown lines', hidden: { until: [did(`${REED}.line`), knows('redDust:mapMendersRoof.grid')], hint: 'Behind the bag hangs a scrap of an old chart. It has been mended, and you cannot tell which lines are drawn and which are guessed.' }, offers: [`${REED}.brown`], text: [{ says: ['Eight flags are drawn in black. Between the second and the sixth runs another line, one shade browner than it should be. So somebody guessed that. They guessed it with a very steady hand.'] }] }],
    changed: [{ id: 'craneRags', when: [did(`${REED}.hollow`)], model: 'racePennantRed', by: 'bow' }],
    tasks: [
      {
        id: `${REED}.hollow`, title: 'Where they make a bow', land: L, sub: 'Beside the start hut', pay: { stones: 10 }, when: { hours: [5, 19], done: [`${REED}.line`, `${CRANE}.hollow`] },
        asks: ['“That is where I always lose them,” says Qin Man, who has the rescue punt. “Three this year. They look at the reeds, and they look at that, and they think that they are the first to have seen it.” You know those prints in the mud. You learned at the Crane Flats what it is that a crane walks round.'],
        parts: [{ is: 'marks', says: 'Go round it as they do, and put in a stick with a rag wherever they have made a bow.', inOrder: true, holding: 'ragSticks', marks: [at('bow1', 'Here three of them have turned aside at the same place. You push in the stick, and a hand’s breadth further on it would have gone on by itself.'), at('bow2', 'You stamp, very gently, with one foot. It answers from a long way down, like a cellar.'), at('bow3', 'A frog is sitting on it. It weighs as much as a frog, and even so it looks as if it would rather not talk.'), at('bow4', 'And here they all go on straight ahead, towards the willows. You go after them. It holds.')], spoilt: { sank: 'You cut the corner. The green opens as politely as a door. “FOUR,” calls Qin Man from the punt. Begin again at the first bow.' } }],
        end: 'Ge Feiyan walks round it once, with two fingers on her wrist. “Eleven breaths longer than through,” she says, “and I have gone through there for forty years.” “I thought that it was the cheese.”',
      },
      {
        id: `${REED}.run`, title: 'For the wall', land: L, sub: 'Ge Feiyan', again: true, when: { done: [`${REED}.line`] },
        asks: ['“Now it is only you and the wall,” says Ge Feiyan. She shuts her eyes, and lays two fingers on her own wrist. That is the clock. It is a very good one. It has only ever stopped once, she says, and that was a proposal.'],
        parts: [{ is: 'marks', says: 'Eight flags, and do not stop.', inOrder: true, marks: ['flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6', 'flag7', 'flag8'].map((id) => ({ id })), spoilt: { sank: 'Here comes the punt. “I was not hoping for anything!” calls Qin Man.' } }],
        course: { by: 'time', tiers: [{ name: 'A letter by evening', within: 110 }, { name: 'A courier', within: 85 }, { name: 'Better than the pupil', within: 70 }, { name: 'Better than the bull', within: 56 }] },
        later: { asks: ['She has her fingers on her wrist. “When you like,” says Ge Feiyan. “I am always running.”'] },
      },
      {
        id: `${REED}.brown`, title: 'One shade browner', land: L, sub: 'The mended chart', when: { done: [`${REED}.line`] },
        asks: ['Somebody who mended this chart believed that one could go from the second flag to the sixth without the three between. They never tried it. They made the line a shade lighter, which is how such people say that they are sorry.'],
        parts: [{ is: 'marks', says: 'Go by the brown line, slowly. It has not been trodden for a hundred years.', inOrder: true, marks: [{ id: 'flag2' }, at('tuft1', 'It holds. It has got fat, with nobody on it.'), at('tuft2', 'There is an egg on this one. You go round the egg.'), at('stone', 'It is not a reed at all. It is the top of a wall. Somebody lived here, and had a view.'), { id: 'flag6' }], spoilt: { sank: 'So here they guessed wrong. The punt takes some time to find you, since you are not on the line. Begin again at the second flag.' } }],
        end: 'Ge Feiyan looks at the chart, and at you, and at your knees, which are dry. “Sixty years,” she says, “and I went round by the willows.” She takes a pen, and goes over the brown line in black. Her hand is as steady as the other one.',
      },
      {
        id: `${REED}.post`, title: 'Something for the south end', land: L, sub: 'Ge Feiyan', again: true, order: {}, when: { done: [`${REED}.line`], hours: [6, 18] },
        asks: ['The bag goes out three times a week at the most, and it goes on foot, because some things should not go by barge. Today it is a remedy, for somebody at Last Light, and there is a feather tied to it. The feather means: do not stop to talk.'],
        parts: [{ is: 'marks', says: 'Down the line, and along the pier.', inOrder: true, holding: 'courierBag', marks: [{ id: 'hut' }, { id: 'flag8' }, { id: 'pierEnd', says: 'A hand comes out of a door, and takes it, and the door shuts. A moment later it opens again. “Thank you,” says somebody.' }], spoilt: { sank: 'You are wet, and the bag is not. You had it over your head the whole time. Nobody taught you that. Begin again at the hut.' } }],
        end: 'The strap has worn a place on your shoulder. Ge Feiyan has one in the same spot. She does not say anything about it, but she looks.',
        later: { asks: ['“Bag is on the nail,” says Ge Feiyan. “South end. There is a feather on it.”'], ends: ['It was a birthday cake. You were told so only at the other end, and are glad.', 'They have hung a lamp out for you at the south end. It is the middle of the day.', 'You give Ge Feiyan the empty bag. She smells it. “Rain by evening,” she says.'] },
      },
    ],
    contests: [{
      id: `${REED}.day`, place: REED, name: 'The day of the bag', says: '“Every ten days,” says Qin Man. “Whoever is quickest carries the bag until the next time. It has hung on the same nail for forty years, because she says that nobody was quick enough. I should like it to be me. I should not mind if it were you. I should mind a bit.”',
      on: { every: 10, day: 6 }, by: { course: `${REED}.run` },
      turns: [
        { says: 'There is a wind across the line this morning, from the left. The flags all point at you.', options: [{ id: 'lean', label: 'Step on the left side of every tuft', by: 10, says: 'The reeds lean, and you are standing where they lean to.' }, { id: 'fast', label: 'Go before it gets stronger', by: 2, says: 'You are quick. So is the wind.' }, { id: 'wait', label: 'Wait for a lull', by: -4, says: 'There is a lull. Everybody else had seen it as well.' }] },
        { says: 'At the fifth flag a heron is standing on your reed. It does not look like leaving.', options: [{ id: 'round', label: 'Take the tuft beside it', by: 6, says: 'It is a poor tuft, but it does. The heron looks after you as one looks after a tall person at the theatre.' }, { id: 'shoo', label: 'Clap your hands', by: -2, says: 'It goes. It goes in front of you, slowly, all the way to the sixth.' }, { id: 'over', label: 'Jump, and take both in one', by: 12, says: 'You see its face from above. It has never been looked at from there.' }] },
      ],
      rivals: [{ name: 'Qin Man', strength: 62, says: 'She has been up since three, and has eaten nothing, and has told everybody that she does not care.' }, { name: 'A clerk from Lampwick', strength: 35, says: 'He has read a book about it. He has brought the book.' }, { name: 'Shuan, from the peat farm', strength: 48, says: 'He runs like somebody with a cow behind him. He says that it is how he learned.' }, { name: 'The younger Zhu', strength: 55, says: 'He is quick, and light, and will stop at the third flag to tell his brother something.' }],
      gives: { insight: 'wind' }, won: 'Ge Feiyan takes the bag down from its nail. She needs both hands, and then she needs a moment. She hangs it on you. “Ten days,” she says. “And you oil the strap.”', placed: 'You are in, and dry, and not the last. Somebody hands you tea. Ge Feiyan tells you where you lost it, reed by reed. She had her eyes shut.', last: 'You are the last one in. The clerk from Lampwick comes to shake your hand. He is so happy that you do not mind very much.',
    }],
  },

  // ---- 284. Grandfather Peat's Farm: a cow who is somebody, and what is how old
  {
    id: PEAT,
    people: {
      peat: {
        offers: [`${PEAT}.load`], works: [{ is: 'judge', eye: `${PEAT}.depths`, label: 'Say how deep it lay' }, { is: 'gift', likes: ['bone_broth', 'honeyed_rice', 'wine_plum_season'], says: 'He looks at it, and at the bog, and puts it down on the wall to cool, or to dry, or because he has forgotten that it is food. A moment later it has gone. “Very good,” says Grandfather Peat.' }],
        asks: [{ id: 'round', when: [knows(`${CRANE}.cranes`)], ask: 'Tell him what the cranes walk round', says: '“Hollow,” says Grandfather Peat. He goes out, and stands behind the cow, and looks at where she puts her feet, and then a long way out, at the cranes. “So does she,” he says. “I had thought that it was manners.” He takes down his longest spade, and hangs it up again. “There will be something under there,” he says. “It can stay under there. It has been so good about it.”' }, { id: 'bow', when: [knows(`${MARKET}.missed`)], ask: 'Tell him how to feel whether it is missed', says: 'He takes the shoe down, and holds it with his eyes shut. “On the heel,” says Grandfather Peat. “There. Somebody pulled it on for a child.” He is quiet for a time. “It is hardly warm at all any more,” he says. “I think that she has got it back, by now. In some way.” He ties the bow again, more loosely.' }],
      },
    },
    newThings: [{ id: 'cow', by: 'wall', name: 'The cow', use: 'Wish her a good day', works: [{ is: 'care', beast: `${PEAT}.cow`, label: 'See to the cow' }], text: [{ says: ['She is black, with one white foot, and it is the foot that she puts down first. She has a name, but the old man says that she does not like strangers to use it.'] }, { says: ['She has turned round to see who it is, and has turned back. That is what she does with family.'], when: [bond(`${PEAT}.cow`, 3)] }] }],
    changed: [{ id: 'peatCut', when: [did(`${PEAT}.kept`)] }, { id: 'cowRibbon', when: [bond(`${PEAT}.cow`, 3)], model: 'redRibbon', by: 'cow' }],
    beasts: [{
      id: `${PEAT}.cow`, place: PEAT, name: 'the cow', kind: 'cow', eats: ['spirit_grass', 'beast_feed', 'spirit_rice', 'dew_lotus'], likes: 'spirit_grass',
      says: [{ of: 0, says: 'She goes on chewing. She has seen a great many people go by, and one or two of them go down.' }, { of: 1, says: 'She lets you stand on the dry side. She has shown you, with one hip, which side that is.' }, { of: 2, says: 'When you come she breathes out. It is like having a stable opened at one.' }, { of: 3, says: 'She has begun to wait for you at the bad places. She does not wait for Shuan. He has noticed.' }, { of: 5, says: 'She puts her chin on your shoulder and leaves it there. It weighs about as much as a child, and is thinking of something else.' }],
      does: { feed: 'Her tongue goes once round your hand and once round your wrist, in case there was any more of it further up.', groom: 'You brush out half a pound of bog. Underneath she is quite a different colour, and seems a little embarrassed by it.', sit: 'You lean on her, and she leans on you. It takes you some time to see that only one of you could fall over.' }, gives: [{ of: 2, gain: { skill: 'beastTaming' } }],
    }],
    eyes: [{
      id: `${PEAT}.depths`, place: PEAT, name: 'How deep it lay', says: '“A spade is three hundred years, give or take,” says Grandfather Peat. “It takes the colour out of a thing, and then it puts another one in. Shuan finds them, and forgets to say where. You tell me, then, and I shall tell you whether I would have said the same.”',
      answers: [{ id: 'one', label: 'One spade down' }, { id: 'two', label: 'Two spades down' }, { id: 'three', label: 'Three, or deeper' }],
      lots: [
        { id: 'spoon', says: 'A wooden spoon, brown as tea. It has a maker’s mark, and you have seen that mark in Whitepan, over a door.', right: 'one', why: 'That is old Kong’s great-grandfather. He made spoons before he made excuses.' }, { id: 'cord', says: 'A bit of cord with a bead on it. The cord is red still. The wood of the bead has gone as black as the peat.', right: 'two', why: 'Red lasts. Wood is black by the second spade.' },
        { id: 'butter', says: 'A tub of butter, or what was butter. It is grey, and hard, and light. The tub was hollowed out of one log, with a stone.', right: 'three', why: 'With a stone. There was no iron here then, and no Whitepan either.' }, { id: 'glove', says: 'A leather glove, dark, and as soft as an ear. There is a stitch in it that every saddler still does.', right: 'one', why: 'Soft, and not yet black. And the stitch has not had time to change.' },
        { id: 'duck', says: 'A small wooden duck, black all through and pressed quite flat. One can still see that somebody painted an eye on it.', right: 'two', why: 'Black, and flat, but the paint is there. One spade more, and it has no eye.' }, { id: 'grain', says: 'A lump. You break it, and it is a handful of grain, black. Each one is hardly half as large as rice is now.', right: 'three', why: 'It took people a long time to talk rice into being that size.' },
        { id: 'net', says: 'A net weight, of fired clay. The hole was made with a finger. Under the black the clay is white.', right: 'two', why: 'White clay, so they had found the pan already. But no wheel yet. That is a finger.' }, { id: 'tooth', says: 'A tooth as long as your hand. You think of the cow, and look at it again, and stop thinking of the cow.', right: 'three', why: 'There has been nothing of that size here since before there was a here.' },
        { id: 'pot', says: 'Half a lamp bowl. It is stained, but it rings when you flick it. The other half would fit any lamp in Lampwick.', right: 'one', why: 'It fits. In three hundred years nobody has had a better idea.' },
      ],
      ranks: ['Can tell brown from black', 'May put things on the wall', 'Is asked before the old man says it'], gives: [undefined, undefined, { insight: 'time' }],
    }],
    tasks: [{
      id: `${PEAT}.load`, title: 'Dry ones for Whitepan', land: L, sub: 'Grandfather Peat', again: true, order: {}, when: { hours: [6, 17] },
      asks: ['The long kiln at Whitepan wants feeding, and the barge will not come up the last bend. So the peats go down to the water on somebody’s back. “The dry ones,” says Grandfather Peat. “You knock on it. If it says anything, it is dry.”'],
      parts: [{ is: 'marks', says: 'Fill the frame, and take it along to the kiln.', inOrder: true, holding: 'peatFrame', marks: [{ id: 'dryWall', says: 'You knock on one, and it says “tock”. You load forty of them. It is like carrying a very old library.' }, { id: 'bargeBend' }, { id: 'longKiln', says: 'The cat gets up, and looks at the load, and lies down again. It will do.' }], spoilt: { wet: 'You set it down in a puddle. The bottom row has begun to turn into land again. Go back, and stack it once more.' } }],
      end: 'Somebody opens the small door, and pushes one in, and it does not flare up. It only begins to think about it. By midnight it will be white in there.',
      later: { asks: ['“Forty,” says Grandfather Peat. “They have had a day more of the wind than they needed. Take them before they get proud.”'], ends: ['You smell of smoke, and nothing has burnt yet.', 'One of them had a leaf in it, quite green. You kept it back. By evening it was black.', '“They never thank it,” says Hou Dachuan, who helps you unload. “I always say something.” He says something.'] },
    }],
  },

  // ---- 285. The Study on Eleven Posts: a shelf of letters and weather, a chair, and one letter in the other direction
  {
    id: STUDY,
    people: {
      qiao: {
        offers: [`${STUDY}.answer`], works: [{ is: 'library', library: `${STUDY}.desk`, label: 'Ask to see her papers' }, { is: 'gift', likes: ['lotus_ink', 'xuan_sheet', 'moonshadow_grass'], says: 'She cannot take it. You put it down where she looks. “I shall write something with it,” says Madam Qiao Yan, “as soon as you are out of the room. One does not like to be watched picking things up.”' }],
        lines: [{ says: 'You have one of ours in your lamp! How nice. Bring it in, there is no draught. It must be Lei Wuying’s. He used to deliver fish, and was never once in time.', when: [chose(`${MARKET}.flame`, 'lei')] }, { says: 'I had yours framed. No, I beg your pardon, I had not meant to tell you that. Look at the porch, will you, and let me have a face.', when: [did(`${STUDY}.answer`)] }],
      },
    },
    things: { porch: { works: [{ is: 'dwell', ground: `${STUDY}.chair` }] } },
    changed: [{ id: 'secondFrame', when: [did(`${STUDY}.answer`)], model: 'framedLetter', by: 'other' }],
    topics: [
      { id: `${STUDY}.fog`, place: STUDY, name: 'When the fog will lift', says: 'An hour after the frogs stop. If they have not begun, it will not.' }, { id: `${STUDY}.knots`, place: STUDY, name: 'How a net is tied off with a bad hand', says: 'The thumb that does not bend holds the loop open, and the knot shuts on it by itself. It is stronger than the ordinary one.' },
    ],
    tasks: [{
      id: `${STUDY}.answer`, title: 'A letter to a house on posts', land: L, sub: 'Madam Qiao Yan', when: { hours: [18, 6], done: [`${STUDY}.netMaker`] },
      asks: ['She has never had a letter that was not an answer. She says so quite lightly, and moves a pen from one side of the desk to the other, which costs her a good deal. There is paper on the porch. Nobody is there, on either side, and it is much more equal.'],
      parts: [
        { is: 'marks', says: 'Sit down in the dusted chair, and find something to say.', inOrder: true, marks: [at('chair', 'It has been dusted every day for a hundred years, and never sat in. It creaks, out of surprise.'), at('paper', 'You write: “Dear Madam Qiao Yan.” Then you look at the water for some time.', 20)] },
        { is: 'choose', says: 'What do you write about?', options: [
          { id: 'road', label: 'What the road was like', says: 'You put in the mud, and the man with the ducks, and where the bridge is out. It gets rather long. “There was a puddle that looked like Willowmere,” says a voice from the study, reading. Then again, more slowly: “a puddle.”' },
          { id: 'ask', label: 'Ask her what she does all day', says: 'There is no sound from the study for a long time. Then the pen begins. It goes on until it is light. “Nobody has ever asked me that,” she says at dawn, already rather thin. “It is eleven pages. I am so sorry.”' },
          { id: 'line', label: 'Only that you were passing', says: 'It is one line. She reads it. She reads it again. “And that you thought of it,” says Madam Qiao Yan, “while you were passing.” She puts it on the wall by itself, with a good deal of room round it.' },
        ] },
      ],
      end: 'You put it under the door, although the door is open, and go away along the planks, and knock, and come back. She is standing in the middle of the room with it. “There was POST,” she says.',
    }],
    libraries: [{
      id: `${STUDY}.desk`, place: STUDY, keeper: 'qiao', name: 'Madam Qiao’s papers', says: 'There is one shelf, and a desk, and she has everything in order. A ghost cannot well lose things. “Please turn the pages for yourself,” says Madam Qiao Yan. “I can do it, but then the whole book turns.”',
      floors: [{ name: 'The shelf over the desk', books: [`${STUDY}.copies`, `${STUDY}.weather`, `${STUDY}.thumb`, `${STUDY}.staying`] }],
    }],
    writings: [
      { id: `${STUDY}.copies`, place: STUDY, title: 'Letters Sent, the Ninth Volume', by: 'Qiao Yan', kind: 'letters', pages: [
        '“To the headman at Paleford. You whitewashed the stones yesterday, and then stood back to look, and you know what happened. I was behind the willow. I did not laugh. I should like you to have that in writing.”',
        '“To the child in the last house at Eelward. You waved. I am not the red one, I am the one further along. I waved back, but I had not done my arms yet.”',
        '“To the convent. Thank you for the pages. I looked for myself, as one does, and was relieved, and then a little hurt.”\nPinned to it is the answer: “Dear Madam Qiao, we had thought that you would rather not. Shall we?” And to that, a copy again: “Not yet. But it is good to be asked.”',
        '“To whoever lives here after me. The third post from the left complains in winter. It is nothing. Speak to it.”',
      ] },
      { id: `${STUDY}.weather`, place: STUDY, title: 'The Weather, as Seen from One Chair', by: 'Qiao Yan', kind: 'records', pages: [
        'The first day: fog. The second day: fog. The third day: there was a hole in the fog, and I saw a cow.\nI had only meant to do a week. That was a hundred and twelve years ago.',
        'It is not all alike. There is a fog that comes up and a fog that comes in. The one that comes up is the fen’s own, and is thin at the top: whoever stands on something is out of it. The one that comes in is from the sea, and has salt in it, and one had better sit down.',
        'The frogs know. I counted them against it for eleven years. While they sing it stays. When they stop, it has an hour. If they have not begun by dark, then it is the other kind, and will be there in the morning, and so shall I.',
        'The heaviest was in the year of the two funerals. One could lean on it. A man went by here with his arms out, saying “Excuse me” to the willows. I called to him which way it was. He thanked me, and ran, and I am afraid that he ran the right way.',
        'Today: fog. I notice that I have written that with some affection.',
      ], study: { hours: 6, topic: `${STUDY}.fog`, says: 'You look up. The frogs have stopped. You find that you are waiting for something, and an hour later, there is the far bank.' } },
      { id: `${STUDY}.thumb`, place: STUDY, title: 'Notes on a Net Maker’s Left Hand', by: 'Qiao Yan, with drawings', kind: 'craft', pages: [
        'I have watched him from the water for six years. This is not as bad as it sounds. It is the only window on that side with a light in it.\nHis thumb was broken once, and does not bend. He ought not to be able to tie off at all.',
        'Figure one. An ordinary person holds the loop open with the thumb, and at the last moment has to take the thumb away. In that moment the loop goes slack by the thickness of a thumb. That is where nets give.\nFigure two. He cannot take it away. He pulls the whole hand back, straight, and the loop shuts behind it like a door behind somebody polite.',
        'Figure three. I tried it myself, with a piece of fog. It holds.\nI asked him about it in a letter, after some years. He says that he had never noticed. He says that he had always thought that he did it wrong.',
      ], study: { hours: 4, topic: `${STUDY}.knots`, says: 'You tie it on the leg of the chair, with your thumb held stiff. It will not come undone again. She says that it does not matter. Now it is a chair where somebody learned something.' } },
      { id: `${STUDY}.staying`, place: STUDY, title: 'On Not Going Out', by: 'Qiao Yan', kind: 'soul', chained: true, pages: [
        'I am asked by colleagues how it is done. By colleagues I mean the two in the drowned pagoda, and one in a hat.\nOne does not hold on. Those who hold on get thin in the hands, and then they have only hands. One has met them.',
        'One should have something to do on the next day. It need not be large. “Move the chair to the window.” Then on that day one is there, since the chair has to be moved.\nOn the day after, one may move it back.',
        'It helps if somebody expects one. It helps nearly as much if one expects somebody. I have been over this carefully, and I can find no difference in the amount of light.',
        'If you are alive, and are reading this: it is the same.',
      ], study: { hours: 8, gives: { insight: 'soul' }, says: 'You shut it. You think of something that you have to do tomorrow. It is quite small. Behind your eyes something burns a little straighter.' } },
    ],
    grounds: [{
      id: `${STUDY}.chair`, place: STUDY, name: 'The dusted chair', dao: 'yin', kind: 'soul', says: 'Of two chairs one is worn, and in that one she sits, more or less. The other is for whoever comes. One sees the same water from it as she does, only from one chair further along.',
      depths: [
        { name: 'It goes by', hint: 'Sit down. She will pretend not to have noticed.', minutes: 5, says: 'The water goes by between the posts. After a time it is the posts that go by. After a further time nobody goes anywhere, and it is very pleasant.' },
        { name: 'Next to somebody', when: [bond('qiao', 1)], hint: 'It is odd to sit beside somebody whom one hardly knows. Come in and talk to her first.', minutes: 10, says: 'It is cool on the side where she sits. It is not the coolness of a room that is empty. You know the one from the other now, and you will know it anywhere.' },
        { name: 'Further than the skin', when: [studied(`${STUDY}.staying`)], hint: 'She has written something about this. It is on the shelf, and it is on a chain, because the last person walked off with it in his head.', minutes: 15, says: 'You had thought that you stopped at your skin. It is more like a lamp in a window. The lamp stops at the glass. The light does not, and it is the light that people come home by.' },
      ],
    }],
  },

  // ---- 286. The Paper Procession: forty paces further, since somebody tied up a rag
  {
    id: PAPER,
    things: { ditch: { text: [{ says: ['The ditch is empty. In the mud at the bottom are two rows of very light footprints, one going in and one going out, and beside the second the round mark of a lantern, set down to rest.'], when: [did(`${PAPER}.arrive`)] }, { says: ['In the ditch lies a cushion of white paper, plumped up, with a stone on it against the wind. It is out of the chair. So they have understood that it was not the chair that you had anything against. You only wished to sit here.'], when: [{ did: `${PAPER}.chair` }, { knows: 'mirageSands:nineChainKiln.no' }] }] }, row: { offers: [`${PAPER}.chair`] } },
    newThings: [{ id: 'further', by: 'row', name: 'The marks beyond the rag', use: 'See how far they go', hidden: { until: [{ used: `${EEL}.wedding` }], hint: 'Here the marks in the sand leave off, every night at the same reed.' }, offers: [`${PAPER}.arrive`], text: [{ says: ['Forty paces, very close together. Then the sand is smooth, and beyond it begins the path to the Bride’s shrine, with its lanterns. They have stopped just where one would stop to straighten one’s coat.'] }, { says: ['The marks go on now as far as the first step of the shrine. There, on the lowest stone, is a round place without dew, as if every night somebody set down something heavy, and it was empty when they took it up again.'], when: [did(`${PAPER}.arrive`)] }] }],
    changed: [{ id: 'marksToTheRag', when: [{ used: `${EEL}.wedding` }], model: 'paperFootmarks', by: 'row' }, { id: 'chairAtTheShrine', when: [did(`${PAPER}.arrive`)], model: 'emptyChair', by: 'further' }],
    tasks: [{
      id: `${PAPER}.arrive`, title: 'Forty paces further', land: L, sub: 'The marks beyond the rag', pay: { itemId: 'talisman_paper' }, when: { hours: [21, 3], done: [`${PAPER}.walk`, `${EEL}.wedding`] },
      asks: ['They have come past the red rag, all forty, and have stopped again. The shrine is right in front of them. Nobody has ever told them what one does on arriving. The ones who carry the chair have begun to look round. They are looking at you.'],
      parts: [
        { is: 'marks', says: 'Go behind the chair this time, and do not speak.', inOrder: true, holding: 'paperLantern', marks: [at('chair', 'You step in behind it. Forty lanterns come up a little, all together.'), at('path', 'On the path there is a wind from the water. They lean on one another, and rustle, and go on.'), at('step', 'The first step. The bearers do not know whether paper may. You put your own foot on it. It bears.', 6), at('door', 'A red light is standing inside. It does not come out. It has gone quite small, as one does when one has waited for a very long time and somebody knocks.', 10)], spoilt: { spoke: 'You said something. It was only “mind the step”. They have all turned round. You are out on the shore again, by yourself. Begin again at the chair.' } },
        { is: 'choose', says: 'The chair has been set down before the door. It is empty. Everybody waits.', options: [
          { id: 'boots', label: 'Turn it, so that it faces the water', says: 'You turn it round. Now it does not look like a chair that somebody should have come in. It looks like one from which one can see whether he is coming. The red light moves up beside it, and stays.' },
          { id: 'bow', label: 'Bow to the light, and step back', says: 'You bow, and forty bow behind you. It goes on for a while. Then the light bows. It is a little out of practice. All the lanterns flare up at once, and not one of them burns.' },
        ] },
      ],
      end: 'On the way back they do not walk in a row. They go in twos and threes, like people after a wedding, and one of them is carrying its shoes.',
    }, {
        id: `${PAPER}.chair`, title: 'They have dusted it', land: L, sub: 'Lanterns on the shore', gives: { karma: 1 }, when: { hours: [21, 3], done: ['mirageSands:nineChainKiln.nothing', `${PAPER}.walk`] },
        asks: ['The lanterns are on the shore again, and this time they do not go by. The four with the chair have put it down beside you. They have dusted it. The seat is as wide as you are, to the finger. It is very kindly meant, all forty of them mean it, and nobody has ever told them how far it is to come back on foot.'],
        parts: [{ is: 'solve', says: 'What does one say to forty people who mean it well?', right: ['bow', 'kind', 'no', 'sit'], wrong: 'Forty lanterns nod. One of them is already holding your coat. You take it back, and begin again, and this time without the word “perhaps”.', turns: [{ id: 'thanks', label: '“Thank you, only for a moment”' }, { id: 'no', label: '“And no”' }, { id: 'sit', label: 'Sit down again by the road, on the ground' }, { id: 'where', label: '“Where does it go?”' }, { id: 'kind', label: '“It is kind of you”' }, { id: 'bow', label: 'Stand up, and bow to the chair' }] }],
        end: 'They are not offended. They talk it over, and it rustles. Then the one in front takes the strip of red paper off the back of the chair, and ties it round your wrist, as one does for somebody who is staying at home. They pick up the chair. It is a little lighter for them, one would say.',
      }],
  },

  // ---- 287. Lampwick: how a lamp is made ready, and the thirty-first
  {
    id: WICK,
    people: {
      wick: {
        offers: [`${WICK}.trim`, `${WICK}.wind`],
        lines: [{ says: 'You cut it round, not straight. Who taught you that? I did? Then I must have been in a good mood.', when: [did(`${WICK}.trim`)] }],
        works: [{ is: 'gift', likes: ['lotus_seed_cake', 'beeswax', 'furn_clayLamp'], says: '“Shut the door first,” says Tea Aunt Wick. Then she looks at what it is. Then she gets up, and shuts the door again, although it is shut.' }],
        asks: [{ id: 'other', when: [did('blackwindMarsh:otherLampwick.count')], ask: 'Ask about the other Lampwick', says: '“We see them as well,” says Tea Aunt Wick. “On still nights. They have a tea house. There is a woman in it who lights the lamp first and then the stove.” She polishes a cup. “I wave with the cloth,” she says. “I do not look whether she does. If she did, I should have to know which of us was first.”' }],
      },
      post: { lines: [{ says: 'You have been out to the thirty-first? And it was only a lamp. Hm. I had thought of writing it on the board, that it is only a lamp. But then everybody would go.', when: [did(`${WICK}.last`)] }] },
    },
    newThings: [{ id: 'pole31', by: 'poles', name: 'A pole that you have not counted', use: 'Go up to it', hidden: { until: [did(`${WICK}.lamps`), { sense: 90 }], hint: 'On the way back you count thirty-one. You had better not count on the way back.' }, offers: [`${WICK}.last`], text: [{ says: ['It stands at the right distance from the thirtieth. It is dry on the side towards the town, and wet on the other, up to the height of somebody’s chin.'] }, { says: ['It stands at the right distance. Two cans hang on it now, one on each side.'], when: [did(`${WICK}.last`)] }] }],
    changed: [{ id: 'twoCans', when: [did(`${WICK}.last`)], model: 'lampHungLit', by: 'pole31' }],
    tasks: [
      {
        id: `${WICK}.trim`, title: 'Before one lights it', land: L, sub: 'Tea Aunt Wick', when: { hours: [8, 17] },
        asks: ['Thirty lamps come in every morning, and stand on the counter, black. “Lighting it is nothing,” says Tea Aunt Wick. “A moth can do that. In the morning you see who can look after one.”'],
        parts: [{ is: 'solve', says: '“Old oil out, and not into the canal, they write to me about it. Then the glass, from the inside, with your breath. Then you cut the wick, round, like a fingernail. Fresh oil, up to the line. And then you let it stand. It has to have a drink before it works.”', right: ['empty', 'glass', 'cut', 'fill', 'stand'], wrong: '“And now you have oil on the glass,” says Tea Aunt Wick, “and I have a lamp that sees everything twice.” She hands you the next one.', turns: [{ id: 'cut', label: 'Cut the wick round' }, { id: 'stand', label: 'Let it stand' }, { id: 'glass', label: 'Clean the glass' }, { id: 'fill', label: 'Fill it to the line' }, { id: 'empty', label: 'Pour out the old oil' }] }],
        end: 'In the evening you know it from the bridge. It is the ninth. It does not burn brighter than the others. It burns as if somebody had asked it to.',
      },
      {
        id: `${WICK}.wind`, title: 'What the wind has put out', land: L, sub: 'Tea Aunt Wick', again: true, pay: { stones: 6 }, when: { hours: [19, 24], done: [`${WICK}.lamps`] },
        asks: ['“Look along them from the bridge,” says Tea Aunt Wick. “It has put out some, and it has left some alone, and one of them is only pretending.” She gives you the can. “You need not go to those that are burning. They do not like to be looked after.”'],
        parts: [{ is: 'marks', says: 'Five have gone out. Take them as you find them.', need: 5, holding: 'oilCan', marks: [
          at('pole1', 'A moth has gone in, and stayed. You carry it out on your thumb. It seems to have been for the best.'), at('pole5', 'The glass has a crack in it, and the wind whistles in the crack. You turn the crack to the town.'), at('pole10', 'It was dry. Somebody has filled it up to the line, and not with oil. It was a kind thought, and it was soup.'), at('pole15', 'It is burning after all, only very low. It was the one that was pretending. You turn it up, and it is rather embarrassed.'), at('pole20', 'There is a snail on the wick. You wait. It takes a good deal longer than lighting it.'), at('pole25', 'You have your coat round it, and your chin on the coat. It is very bright in there, and smells of dinner.'), at('pole30', 'It lights before you have touched it. You say thank you, over your shoulder, and do not look.'),
        ], spoilt: { out: 'It has gone out in your hands, and the can with the ember as well. You stand still, as you were told. Then you go home, past all those that are burning, and begin again from there.' } }],
        end: 'From the bridge they are all there. You count them, once, on the way in, and Tea Aunt Wick pours the tea out in the same moment, as if she had counted with you.',
        later: { asks: ['The shutters are rattling. She puts the can in your hand, and does up your top button. “Five,” says Tea Aunt Wick. “I have looked.”'], ends: ['The snail is on it again. There has been talk of giving it a name.', '“Five,” you say. “Five,” says Tea Aunt Wick. That is the whole of the report.'] },
      },
      {
        id: `${WICK}.last`, title: 'The one behind you', land: L, sub: 'A pole that you have not counted', when: { hours: [18, 24], done: [`${WICK}.lamps`] },
        asks: ['Somebody lights them behind you, on the way home. They only want to help. You have never looked, because one does not, and because it would put them out. But one could stand still for a while, at the last pole, with one’s back to it.'],
        parts: [
          { is: 'marks', says: 'Go out to the last of them, hang up your can, and turn round.', inOrder: true, marks: [at('hang', 'You hang it up, and look at the town. Thirty lamps, and all of them yours.'), at('stand', 'Behind you a tin handle creaks. Oil is poured, very carefully, by somebody who breathes through the nose.', 20), at('hum', 'They hum. It is the tune that you were told to hum. They have the second half of it.', 15)] },
          { is: 'choose', says: 'You do not look round. What do you do?', options: [
            { id: 'hum', label: 'Hum the first half', says: 'You hum it. There is a pause. Then you do it together, from the beginning, your half and theirs, and it is a much better tune than anybody in Lampwick knows.' },
            { id: 'hold', label: 'Hold out your hand behind you', says: 'After a time something is hung on it. It is a can. It is not yours. It is the same can, with the dent on the other side. You have to carry it about for a while before you understand that it was a present.' },
          ] },
        ],
        end: 'You go home without counting. In the tea house she wants to know what took you so long. You say that you had been talking. “I thought so,” says Tea Aunt Wick, and puts out two cups, and looks at them, and leaves it at that.',
      },
    ],
  },

  // ---- 288. Paleford: the crossing, those who do not dare it, and a sport for wet people
  {
    id: PALE,
    people: {
      ford: {
        offers: [`${PALE}.strangers`], works: [{ is: 'ride', line: `${PALE}.raft`, label: 'Ask to be put across dry' }],
        asks: [
          { id: 'ice', when: [knows('frostpeak:lowthaw.ice')], ask: 'Tell her how ice is read in the north', says: '“Grey is a rumour,” says Ford Mother Pei, and likes it. “With us it is all grey. It freezes for three days in the year, and on each of them somebody walks out to see.” She pushes her stick into the water. “I shall say it to them. They will go in all the same, but they will have been told properly.”' },
          { id: 'boots', when: [{ lent: `${DRY}.waxed` }], ask: 'Show her the waxed boots', says: 'She walks all round you, in the water. “Luo’s,” says Ford Mother Pei. “They came up to HIS chest.” She thinks. “It likes feet,” she says. “You will be a disappointment to it. But you may stand here with me for a bit, and I can sit down.” She sits down, on the stone in the middle, for the first time that you have seen.' },
        ],
        lines: [{ says: 'You sent the fat one first. I should have sent the one who was singing. But yours is a way as well.', when: [did(`${PALE}.strangers`)] }],
      },
    },
    newPeople: [{ id: 'boys', by: 'stones', name: 'Shui Liu', who: 'She is seventeen, and has pushed everybody in Paleford into the water.', look: 'youthFemale', hours: [9, 20], lines: [
      { says: 'Two people, one plank, two poles with a cushion on the end. Whoever is dry has won. It is very old, and quite pointless. Are you coming?' }, { says: 'You have fallen in very well three times. Most people shout.', when: [days('boys', 2)] }, { says: 'You have pushed Mother Pei in. MOTHER PEI. I had to sit down. Nobody is going to believe me, and she has told everybody that she slipped.', when: [{ rung: `${PALE}.poles`, of: 5 }] },
    ], works: [{ is: 'spar', ladder: `${PALE}.poles`, label: 'Get up on the plank' }] }],
    tasks: [{
      id: `${PALE}.strangers`, title: 'Who goes first', land: L, sub: 'Ford Mother Pei', again: true, pay: { stones: 6 }, when: { hours: [7, 19], done: [`${PALE}.ford`] },
      asks: ['Five people stand on the bank who have never been over. “One of them goes first,” says Ford Mother Pei, “and the others do whatever that one does. If he runs, I have five in the water. Have a look at them, and tell me which.”'],
      parts: [
        { is: 'guess', says: 'Who goes first?', tries: 2, wrong: '“That one?” says Ford Mother Pei. “Look at the hands.” The hands are holding on to a bush.', among: [
          { id: 'midwife', label: 'The woman with the bag', tell: 'Four of them look at the water. The woman with the bag looks at the four.' }, { id: 'drover', label: 'The man with the ducks', tell: 'The ducks went in a while ago. The man has taken off his shoes, and tied them round his neck, and is asking the ducks what it is like.' },
          { id: 'boy', label: 'The boy who stammers', tell: 'All of them say that they are not afraid. Only the boy says that he is, a b-bit. Then he asks where one puts one’s left foot.' }, { id: 'granny', label: 'The old woman', tell: 'The old woman has found a stick, and tried it, and thrown it away, and found a better one. She has not said a word about it to anybody.' }, { id: 'porter', label: 'The porter', tell: 'The porter has put down his load, and picked it up again with the weight on the other side: the side that is upstream.' },
        ] },
        { is: 'marks', says: 'Go beside them, on the side where the water comes from.', inOrder: true, marks: [{ id: 'stone1' }, { id: 'stone3', says: '“It is holding my foot,” says somebody. You say that it does that. It is only saying good day.' }, { id: 'farBank' }], spoilt: { hurried: 'You went too fast, and the whole row has begun to run. Ford Mother Pei fishes them out, one by one, with the stick. Begin again with the first.' } },
      ],
      end: 'They stand on the other side and look at their boots, which are clean. All of them begin to talk at once. In a year each of them will have been the first.',
      later: { asks: ['“Five more,” says Ford Mother Pei. “They have been standing there since breakfast, letting each other go first.”'], ends: ['One of them wants to go back, to do it again.', 'The last one over turns round, and thanks the water. It is the right thing to do. Hardly anybody thinks of it.', '“Six stones,” says Ford Mother Pei, “and a duck.” You do not take the duck.'] },
    }],
    ladders: [{
      id: `${PALE}.poles`, place: PALE, name: 'The plank at Paleford', says: 'The plank lies over the deepest place, and is as wide as one foot. The poles have a cushion on the end, stuffed with duck. Half the village has sat down on the bank. They bring something to eat, and they are not on anybody’s side. They are on the side of the splash.',
      rungs: [
        { name: 'Little Bo', who: 'He is ten, and the plank hardly knows that he is there.', edge: 0.7, right: 'patience', tell: 'He hops. He pokes at you eleven times before you have lifted your pole, and after each poke he has to look where his feet are.', wins: 'You wait. At the twelfth he pokes at where you were, and goes past you, politely, into the water.', loses: 'You go for him, and he is not there. He was never there. He is laughing so much that he falls in after you.' },
        { name: 'The headman', who: 'He has painted all the stones, and knows every one of them from below.', edge: 0.85, right: 'speed', tell: 'He takes up his stand. He spits on his hands. He takes up his stand again, better. He has a very good opinion of his stand.', wins: 'You tap him while he is still getting ready. “One moment,” says the headman, and has it, in the air.', loses: 'By the time that you have made up your mind he has finished standing. It is like pushing at a town hall.' },
        { name: 'The two Tao sisters', who: 'One pushes. The other tells her where.', edge: 1, right: 'force', tell: 'The one on the plank does nothing until the one on the bank has said it. “Left,” calls the one on the bank, and then, a breath later, the pole goes left.', wins: 'You go straight through the middle of a word. “Le,” says the sister on the bank.', loses: 'You try to be clever. There are two of them, and they have been cleverer than each other since they were born.' },
        { name: 'Shui Liu', who: 'She is seventeen, and has never yet been wet on the ninth.', edge: 1.15, right: 'guard', tell: 'She comes on like rain on a roof, from everywhere, quite light. None of it would push over a chair. She is waiting for you to be annoyed.', wins: 'You are not annoyed. You stand under it with your pole across, as one stands in a doorway. In the end she leans on you to get her breath, and you take one step back.', loses: 'You were annoyed. You remember it all the way down.' },
        { name: 'Ford Mother Pei', who: 'She has tucked up her skirts. It has gone very quiet.', edge: 1.3, right: 'patience', tell: 'She does nothing at all. She stands there as she does every day, with the pole like a stick, looking at your feet as if they were somebody else’s. “Left,” she says. “No, my left.”', wins: 'You stay where you are. You stay for so long that a duck goes by between you. Then she sighs, and shifts her weight, from the one knee to the other. She has done it every quarter of an hour for forty years.', loses: 'You put your foot where she said. Everybody does. It is only when you are under water that you ask yourself why.' },
      ],
      top: 'You are dry, and you stand on the plank, and there is nobody left. Somebody throws you a dumpling. “And now?” you ask. “Now you stay there,” says Ford Mother Pei, wringing out her sleeve, “until somebody else comes. I was up there for thirty years.”',
    }],
    rides: [{
      id: `${PALE}.raft`, place: PALE, name: 'The dry raft', by: 'raft', fare: 1, hours: [6, 20], says: '“There is a raft,” says Ford Mother Pei. She says it as one admits to an uncle. “For the ones with papers, and the ones with babies. You sit in the middle. You do not put your hand in.”',
      stops: [{ place: TALLOW, name: 'Tallow End' }, { place: DRY, name: 'The Dry Foot' }, { place: LAST, name: 'Last Light' }],
      talk: ['There is a baby on board. It has put its hand in. It is very pleased, and so, you think, is something else.', 'The white stones go by on the left. From here one can see that they are not in a line at all. They are where people fell.', 'A man with papers holds them over his head the whole way. It does not rain. Nothing happens. He gets off shaking.'],
    }],
  },

  // ---- 289. Tallow End: seventeen dips, a book, and who gets what
  {
    id: TALLOW,
    people: {
      chandler: { offers: [`${TALLOW}.crate`], works: [{ is: 'order', maker: `${TALLOW}.dips`, label: 'Have lights made' }], lines: [{ says: 'The three of them send me one crate in ten now, with a bill. The bill has a drawing of a turnip on it. I pay it. I have never had such a well-behaved crime.', when: [chose(`${CELLAR}.deal`, 'report')] }] },
    },
    newPeople: [{ id: 'wife', by: 'racks', name: 'Fei Suhua', who: 'She has the book, the money and the clean apron.', look: 'townswoman', hours: [7, 19], lines: [
      { says: 'If you want a candle, ask him. If you want to know what it costs us, sit down. Not there. That is his chair, it is outside.' }, { says: 'I have written you in under “people who come back”. It is a short page. It has a nice margin.', when: [days('wife', 2)] }, { says: 'You are on the list by the door. It says who may come round the back. There are three of you, and one is the cat.', when: [{ supplied: `${TALLOW}.house`, of: 2 }] },
    ], asks: [{ id: 'who', ask: 'Ask who burns them all', says: '“Lampwick for the poles. The convent, one at a time. The Dry Foot, for the board. Last Light sends for the smallest, and burns them right down. And somebody takes forty dozen a year and has never said where.” She turns the page. “He pays in very old coins,” she says. “They are quite good.”' }], works: [{ is: 'supply', house: `${TALLOW}.house`, label: 'Ask what the vats are short of' }] }],
    things: { racks: { text: [{ says: ['Rows of white fingers, pointing down. There is a new row at the end, a little uneven, and beside it on the wall stands who dipped it: GAN CHANG, TALL, WITH A COLD. The seventeenth coat is without a fault.'], when: [chose(`${CELLAR}.deal`, 'report')] }] } },
    tasks: [{
      id: `${TALLOW}.crate`, title: 'The smallest size, for Last Light', land: L, sub: 'Chandler Fei', again: true, order: {}, when: { hours: [6, 18] },
      asks: ['“Six dozen of the smallest,” says Chandler Fei. “They must not lie in the sun. They must not lie on each other. They must not smell anything strong, or they take it on. And not beside eels.” He looks towards the road, on which there is nothing but sun, and eels.'],
      parts: [{ is: 'marks', says: 'Keep to the shade, and carry them level.', inOrder: true, holding: 'candleCrate', marks: [{ id: 'racks' }, { id: 'willowShade', says: 'You wait here for a cloud. It comes. You go along under it as far as it goes.' }, { id: 'lastPier', says: 'She takes out one, and smells it. “No eels,” says Pier Widow Ru. “You are a careful person.”' }], spoilt: { soft: 'You stood in the sun to look at something, and the top row has bowed to it. Go back for others. He does not say anything. He puts them with the pears.' } }],
      end: 'That evening they are burning in the windows at Last Light, one in each. They last for as long as it takes to say goodnight to somebody, and go out one after another, down the whole row.',
      later: { asks: ['The crate is ready, with wet cloth round it. “There is a cloud coming,” says Chandler Fei. “If you go now, you can have it all the way.”'], ends: ['One was bent when you unpacked them. A child has asked for that one.', '“She smelled it?” asks Chandler Fei. “And?” You say: no eels. He goes and tells his wife.', 'You smell of mutton. On the way home a dog walks with you as far as the ford.'] },
    }],
    makers: [{ id: `${TALLOW}.dips`, place: TALLOW, who: 'chandler', name: 'The dipping house', says: '“Which size?” says Chandler Fei. “It goes by what for. For reading, for finding, for waiting. For waiting is the most expensive. It has to be able to stand it.”', makes: [{ what: 'furn_waxCandle', n: 3, uses: [['beeswax', 5], ['twisted_rope', 1]], hours: 17 }, { what: 'boat_lantern', n: 2, uses: [['beeswax', 3], ['iron_parts', 1], ['boat_pitch', 1]], hours: 20 }], done: 'He knocks on it, and holds it to your ear. “You hear that?” he says. “That is nothing. That is what you pay for.”' }],
    supplies: [{
      id: `${TALLOW}.house`, place: TALLOW, name: 'The dipping house at Tallow End', says: 'She runs her finger down the page. The vats are always short of one thing, and it is never the same thing, and it is never tallow. “We pay what is right,” says Fei Suhua. “I know what is right. I have it in the book.”',
      wants: [{ goods: [['beeswax', 8], ['pine_resin', 6]], says: 'Beeswax, for the ones that go to the convent. They notice. And resin, for hardness.' }, { goods: [['spirit_thread', 3], ['twisted_rope', 3]], says: 'We are out of wick. He has begun on the washing line. I am asking for the sake of the washing.' }, { goods: [['wooden_parts', 8], ['iron_parts', 2]], says: 'A leg has gone on the third frame. It has been standing on a pupil since washing day.' }, { goods: [['dew_lotus', 4], ['rice_vinegar', 3]], says: 'Something against the smell. I do not say that it helps. I say that I should like to have tried it.' }],
      ranks: ['Somebody who brings things', 'May come round the back', 'Stands in the book by name'], thanks: ['She writes it down, and blots it, and says thank you to the page. Then she looks up, and says it again.', '“Come round the back,” says Fei Suhua. “In front one has to talk about candles.”', 'She gives you a chair. It is indoors. From outside, from his own, Chandler Fei looks in at it through the window for a long time.'],
    }],
  },

  // ---- 290. Last Light: who is out there, and who comes in
  {
    id: LAST,
    people: {
      pier: {
        offers: [`${LAST}.haul`],
        lines: [{ says: 'You went out for him, and I held the lamp. It is much worse to hold the lamp. Did you know that? No. You were rowing.', when: [did(`${LAST}.haul`)] }, { says: 'There was somebody at the end of the pier. I did not turn round. He always coughed before he said something, so that I should not be startled. He coughed. That was all. I have slept very well.', when: [chose(`${LAST}.sixth`, 'lamp')] }],
        asks: [{ id: 'lights', when: [knows(`${DRY}.lights`)], ask: 'Tell her how a false light goes', says: '“Level,” says Pier Widow Ru. She looks out for a long time. “So all of those are nobody. And that one there, that goes up and down, has a bad back.” She laughs. It is not a thing that she does often. “That is Old Third. He has been telling me for years that it is his oar.”' }, { id: 'fog', when: [knows(`${STUDY}.fog`)], ask: 'Tell her about the frogs', says: '“An hour after they stop,” says Pier Widow Ru. She thinks back. You can see how far. “They were still singing,” she says at last. “So there was nothing that anybody could have done. One would have had to know about frogs.” She nods several times. It seems to be a good thing to have been told.' }],
        works: [{ is: 'gift', likes: ['furn_waxCandle', 'smoked_perch', 'lotus_root_congee'], says: 'She puts it down on the bench, between the two of you, where a third person would sit. “We shall have it when the fifth is in,” says Pier Widow Ru.' }],
      },
    },
    newPeople: [
      { id: 'kuang', by: 'light', name: 'Net Maker Kuang', who: 'His left thumb does not bend. He has had one letter about it, and is never without it.', look: 'fisherman', hours: [7, 23], lines: [{ says: 'You are standing on it. No, do not move. It is a big net. Just stand there until I have got to you.' }, { says: 'She has written again. Eleven pages! I can only do four. I put a drawing on the fifth, of my other thumb.', when: [did(`${STUDY}.netMaker`)] }, { says: 'She sits out there and thinks about my THUMB. My wife never noticed that I had one.', when: [studied(`${STUDY}.thumb`)] }], works: [{ is: 'order', maker: `${LAST}.nets`, label: 'Have a net made' }] },
      { id: 'sixth', by: 'light', name: 'A man in an old boat', who: 'He is lying off the end of the pier, and does not come nearer.', look: 'fisherman', faint: true, comes: { oneIn: 4 }, hours: [21, 4], seen: [did(`${LAST}.five`)], offers: [`${LAST}.sixth`], lines: [{ says: 'Evening. Is that lamp still hers? I can never make out the pier. I make out the lamp, and when I get to it I am further off.' }, { says: 'You again, with your feet dry. I go by the lamp now. I do not mean to arrive. I just look in.', when: [did(`${LAST}.sixth`)] }] },
    ],
    changed: [{ id: 'lampAtTheEnd', when: [chose(`${LAST}.sixth`, 'lamp')], model: 'lampRoadLit', by: 'light' }, { id: 'sixthRing', when: [chose(`${LAST}.sixth`, 'ring')], model: 'mooringRing', by: 'light' }],
    makers: [{ id: `${LAST}.nets`, place: LAST, who: 'kuang', name: 'Kuang’s net loft', says: '“Reeds for the frame and thread for the rest,” says Net Maker Kuang. “I tie them off wrong. I have it in writing that it is better.”', makes: [{ what: 'hand_net', n: 1, uses: [['lake_reed', 4], ['spirit_thread', 2]], hours: 10 }, { what: 'crab_pot', n: 2, uses: [['thin_cane', 6], ['twisted_rope', 1]], hours: 8 }], done: 'He holds it up against the lamp, and you both look at the evening through it, in small pieces.' }],
    tasks: [
      {
        id: `${LAST}.haul`, title: 'Somebody is late', land: L, sub: 'Pier Widow Ru', again: true, pay: { stones: 8 }, when: { hours: [18, 24], done: [`${LAST}.five`] },
        asks: ['“Four,” says Pier Widow Ru, “and it is past the time.” She has never asked anybody to go. She has the oars out, and they are lying on the bench, and she is looking the other way.'],
        parts: [
          { is: 'guess', says: 'Out on the water you ship the oars, and listen. Which way?', tries: 2, wrong: 'There is nothing there but reeds, and a light that is delighted to see you. You turn the boat.', among: [
            { id: 'bell', label: 'Towards the sound of tin', tell: 'Something knocks, tin on wood, three times and then three times again. The lights out here make no noise at all.' }, { id: 'cold', label: 'Against the wind', tell: 'The wind has turned since noon. Whoever went out with it at their back has it in their face now, and rows half as fast.' }, { id: 'birds', label: 'Where the ducks went up', tell: 'On the left the ducks go up, all at once, and swear. Nobody puts up ducks who has not got a body.' }, { id: 'smell', label: 'After the smell of a pipe', tell: 'You smell tobacco. It is very bad tobacco. You never thought that you would be so pleased about it.' },
          ] },
          { is: 'marks', says: 'Throw him the line, and take him in tow, and keep her lamp over the bows.', inOrder: true, holding: 'towLine', marks: [{ id: 'boat', says: '“Oar went,” he says. “I was not worried.” He has hold of your sleeve, and does not let go of it for some time.' }, { id: 'reedsMouth' }, { id: 'pier' }], spoilt: { lost: 'You looked at the wrong lamp. For a while the two of you row very hard towards nobody. Begin again where you found him.' } },
        ],
        end: 'She counts to five, with her finger. Then she goes in and shouts at him for a quarter of an hour, and one hears a soup plate being put down.',
        later: { asks: ['The oars lie on the bench. “Four,” says Pier Widow Ru, to nobody.'], ends: ['He wants to give you a fish. It is the only one that he has caught, and it is why he was late. You take it, and put it back when he has gone in.', '“Five,” says Pier Widow Ru. You are asked in as well. There is always soup for six.', 'It was the young one this time. She does not shout at him. She does up his coat. He would rather have been shouted at.'] },
      },
      {
        id: `${LAST}.sixth`, title: 'Further off', land: L, sub: 'A man in an old boat', when: { hours: [21, 4], done: [`${LAST}.five`] },
        asks: ['He asks about the pier: whether the fourth plank has been mended, and whether she still sits on the left. He does not ask whether anybody is waiting. He has been rowing towards that lamp for longer than the plank has been there. He has a cough.'],
        parts: [{ is: 'choose', says: 'He cannot arrive. You both know that. What do you do?', options: [
          { id: 'lamp', label: 'Hang a second lamp at the pier’s end', says: 'You hang it out over the water, as far as your arm goes. Now there are two, and between the two one can see what lies in between: planks, a bench, somebody’s back. “Ah,” he says. “On the left.” He ships his oars, and just looks. After a time he coughs.' },
          { id: 'tell', label: 'Tell him that she counts five now', says: '“Five,” he says. He turns it over. “That is right. That is the right number.” He sounds like somebody who has been carrying a thing down a long street and is told at last which house. “I shall not come so near, then. She would only have to begin again.”' },
          { id: 'ring', label: 'Screw a sixth ring into the pier', says: 'It is iron, and you do it in the dark, and you hurt your thumb. Nobody will ever tie up there. In the morning Pier Widow Ru looks at it, and then at your thumb. She oils it twice a year from then on, with the other five.' },
        ] }],
        end: 'When you look up, there is a hundred of them again, going up and down on their string. One of them goes a little unevenly. He never could row straight, she tells you, much later, about somebody else.',
      },
    ],
  },
];

function studied(book: string): Ask { return { studied: book }; }
