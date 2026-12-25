// DRAFTS: the second layer of Cloudpiercer Peaks (docs/world-plan/improve/HOW.md). Nothing of the game may import this file. The
// five settlements of the land are cloudpiercerTowns.ts, and what was done for each entry is
// docs/world-plan/improve/record/cloudpiercer.json.
import type { Mark } from '../../tasks/types';
import type { More } from '../../works/types';

const LAND = 'cloudpiercer';
const id = (place: string, word = ''): string => `${LAND}:${place}${word && `.${word}`}`;
const at = (word: string, says: string, after?: number): Mark => (after ? { id: word, says, after } : { id: word, says });

/** The Long Stair itself is climbed from Cloudsaddle (cloudpiercerTowns.ts). */
const STAIR = id('townCloudsaddle', 'stair');
const STARS = id('starNeedle', 'stars'), SILK = id('quSilkCourt', 'silk'), WIND = id('nineGaps', 'wind');
const HOURS = id('dewGarden', 'hours'), DRYING = id('oldCloudsaddle', 'drying'), BACKS = id('stillrainMonastery', 'backs');
const LOADS = id('lowcloudLanding', 'loads'), ECHO = id('sunkenStream', 'echo'), HEMS = id('fieldOfEmptyRobes', 'says');
/** Known from other lands. */
const LISTENING = 'frostpeak:listeningBladeRetreat.listening', FALLING = 'frostpeak:templeOfTheFallingWater.falling';
const NOTES = 'kunlun:ropeBasketLibrary.notes', SEVEN = 'willowmere:roofsBelow.seven';

export const MORE: More[] = [
  // ---- Lowcloud Landing
  {
    id: id('lowcloudLanding'),
    topics: [{ id: LOADS, place: id('lowcloudLanding'), name: 'How a load hangs', says: 'If it turns on the rope, something inside it has moved. If it does not turn at all, somebody is holding on to it.' }],
    rides: [{
      id: id('lowcloudLanding', 'baskets'), place: id('lowcloudLanding'), name: 'Coming, and Also Coming', by: 'lift', fare: 1, hours: [5, 20],
      says: '“Everything that I go to is above you,” says Gao. “So you need only say which. Feet in the middle. Hands inside. If you want to look down, do it now, while it is not far.”',
      stops: [
        { place: id('stillrainMonastery'), name: 'Stillrain Monastery, above you' },
        { place: id('fieldOfEmptyRobes'), name: 'The Field of Empty Robes, above you' },
        { place: id('cloudfall'), name: 'The Cloudfall, above you, by the edge' },
        { place: id('stairThatGoesDown'), name: 'The stair that goes down, above you', when: [{ realm: 4 }], shut: 'Gao looks along your finger. “There is a stair there that nobody owns to,” he says. “I do not put people down beside it before they can look after themselves. Nascent Soul, I should say. I have a scale for that as well.”' },
      ],
      talk: [
        'Halfway up you meet the other basket coming down. There is a goat in it. You nod to each other.',
        'The porter beside you has shut his eyes. “I have done this four thousand times,” he says. “I should like to see it once. Not today.”',
        'A woman is taking a pot of soup up to her sister. She holds it on her knees, and the whole basket leans in to see how full it is.',
        'It stops. Nobody says anything. Then it goes on, and everybody has something to say at once.',
        'At the edge of the cloud it is wet for as long as it takes to say so, and then there is sun on your hat.',
        'A small boy asks what would happen if the rope broke. The whole basket tells him that it will not. “I know,” he says. “But what would happen?”',
      ],
    }],
    eyes: [{
      id: id('lowcloudLanding', 'cargo'), place: id('lowcloudLanding'), name: 'How it hangs',
      says: '“The paper says what is in it,” says Officer Xi. “The rope says how it feels.” You stand by the wheel with your head back, and a load goes up over you, a hand’s breadth at a time. As far as the cloud there is time to say something. After that it is somebody else’s business.',
      answers: [{ id: 'well', label: 'All is well: let it go up' }, { id: 'moved', label: 'Something inside it has moved' }, { id: 'holds', label: 'Somebody is holding on to it' }, { id: 'knot', label: 'It is slipping: bring it down' }],
      lots: [
        { id: 'rice', says: 'Four sacks of rice. They swing out once as they leave the quay, and come back, and after that only the rope moves.', right: 'well', why: 'One swing is only manners. It has said good day, and now it is on its way.' },
        { id: 'sage', says: 'A stone sage for the monastery. He turns a quarter, until he is facing the sea. Then he turns back again, and faces the cliff.', right: 'well', why: 'The wind turns a load and gives it back. What has moved inside does not give anything back.' },
        { id: 'goose', says: 'A goose, in a crate. The whole crate jerks twice, and says something. Then it hangs quite straight.', right: 'well', why: 'That was the goose. She is allowed to. She is on the paper.' },
        { id: 'jars', says: 'Eight jars in straw. As far as the second ring they go up like a prayer. Then there is a small sound, and it begins to turn, slowly, and goes on, always the same way round.', right: 'moved', why: 'One of them had got tired of standing. Seven came down whole.' },
        { id: 'salt', says: 'A barrel of salt. It hangs with one shoulder lower than it did on the quay.', right: 'moved', why: 'There was a smaller barrel inside it, and that had come adrift. There was plum wine in the smaller one. He has paid for both.' },
        { id: 'chest', says: 'A chest of old clothes. There is nothing to be seen. But the rope was humming one note, and now it is humming two.', right: 'moved', why: 'All of it had gone over to one side, so that two strands were doing what three are for. Clothes do not do that. Copper pans do.' },
        { id: 'cabbage', says: 'Twenty cabbages. There is a wind, and the crate on the other rope is spinning like a top. This one hangs as still as a picture.', right: 'holds', why: 'It was a boy who wanted to see the top. He had both his arms round the ring. He was given a cabbage, and sent home with it.' },
        { id: 'carpet', says: 'One carpet, rolled up. It leaves the quay without the least swing. At the first ring it draws in its feet.', right: 'holds', why: 'It was a novice who had been told to stay down for his cough. He was let off the last part of it, and got the carpet.' },
        { id: 'candles', says: 'A box of candles. It hangs very nicely. But the tail of the knot over it was as long as a hand, down on the quay, and now it is as long as a finger.', right: 'knot', why: 'A knot does not eat its tail in one bite. It leaves you just the time to notice.' },
        { id: 'oil', says: 'Two jars of lamp oil. Gao is winding evenly, and they go up in small jerks all the same. A little dust is coming down on your face, and it is hemp.', right: 'knot', why: 'The strands were going, one after another. He let it down again as one carries a full cup. The rope has been given to the children, for a swing, near the ground.' },
      ],
      ranks: ['Stands with the head back', 'Hears the second note', 'Gao looks round at them first'],
      gives: [{ topic: LOADS }, undefined, { item: 'boat_lantern' }],
    }],
    people: {
      gao: {
        works: [{ is: 'ride', line: id('lowcloudLanding', 'baskets'), label: 'Step into a basket' }],
        asks: [
          { id: 'heights', ask: 'What is above me here, and what is below?', says: '“From here? Everything is above. You are standing on the bottom. A hundred and six up is the tableland, with the monks and the robes and Cloudsaddle, all on one level, so that once you are up you can put your neck away. The Cloudfall is where that breaks off, a little lower. And on a needle, three times as high as my rope, sits an old woman with a ring. I do not go there. I have not got the rope.”' },
          { id: 'cargo', ask: 'Ask what he looks for in a load', says: '“I do not look at it. I look at the rope. If it turns, something in there has moved. If it does not turn at all, somebody is holding on. I tell Xi, and he writes it down, and it is in the book now as ‘The Turning, see Gao’.”' },
        ],
      },
      xi: {
        works: [{ is: 'judge', eye: id('lowcloudLanding', 'cargo'), label: 'Stand by the wheel with him, and look up' }],
        lines: [{ says: 'I found something yesterday, by myself. It was a second paper, under the first, and it said the same. I have thought about it all night. Why two?', when: [{ eye: id('lowcloudLanding', 'cargo'), of: 2 }] }],
      },
    },
    things: { lift: { works: [{ is: 'ride', line: id('lowcloudLanding', 'baskets'), label: 'Get into the one called Coming' }] } },
    newThings: [
      { id: 'callBell', by: 'lift', name: 'The bell at the foot of the lift', use: 'Ring for a basket', works: [{ is: 'ride', line: id('lowcloudLanding', 'baskets'), label: 'Ring once, for up' }], text: [{ says: ['One pull is for up. Two are for a goat. Three are for Gao’s lunch, and he comes at once.', 'It hangs at the height of a hand, and there is another at the height of a child’s, because they will ring it anyway.'] }] },
      { id: 'scale', by: 'lift', name: 'The cargo scale', use: 'Look at what is going up', works: [{ is: 'judge', eye: id('lowcloudLanding', 'cargo'), label: 'Watch how the loads hang' }], text: [{ says: ['A platform of planks with a painted post beside it. The post has rings on it, one for every half barrel, and somebody has drawn Gao beside the ring that is his.', 'The loads stand in a line with their papers on. They look like people waiting for a doctor.'] }] },
    ],
  },

  // ---- Stillrain Monastery
  {
    id: id('stillrainMonastery'),
    topics: [{ id: BACKS, place: id('stillrainMonastery'), name: 'What a cloud is like from behind', says: 'Flat where it means to stay, heaped where it means to go, and hollow in the middle when it is about to come down.' }],
    libraries: [{
      id: id('stillrainMonastery', 'sutras'), place: id('stillrainMonastery'), name: 'The sutra house', keeper: 'jue', lends: true,
      says: 'It is the driest room in the land, and it is about rain from the floor to the roof. “The low shelf is for guests,” says Brother Jue. “The high one is for guests who put things back.”',
      floors: [
        { name: 'The low shelf', books: [id('stillrainMonastery', 'rainBook'), id('stillrainMonastery', 'cloudBook')], shelves: ['teaching'] },
        { name: 'The high shelf', books: [id('stillrainMonastery', 'margins')], when: [{ standing: 2 }], shut: 'There is a ladder to it, and Novice Mu is sitting on the ladder. “It is for people we know,” he says. “I do not know you very much yet. Brother Jue says that it comes of itself, if one sweeps.”' },
      ],
    }],
    writings: [
      {
        id: id('stillrainMonastery', 'rainBook'), place: id('stillrainMonastery'), title: 'Rain, by the Day', by: 'whoever had the chalk', kind: 'records', chained: true,
        pages: [
          'This is the forty-first volume. It says on the first page what is in all of them: the day, the rain, how long it stayed, and on whom it is thought to have fallen. The last was struck out by the second abbot, as being no business of ours. The third abbot put it back. He wrote beside it: “Whose, then?”',
          '“Third day of spring. Thread. All morning. A road, and two people on it who had only one hat.” “Fourth day. Thread again. The same road. Two hats.” “Fifth day. Nothing. We looked for them all the same.”',
          '“Ninth month. The tax collector, six times. A wedding was being held out of doors, and each time that it stopped they carried the tables out again. By the fifth time they were singing while they did it. At the sixth they left the tables where they were, and got wet, and that was when it cleared.”',
          'Three days are underlined. The first says only: “None. None anywhere.” The second says: “Everywhere at once. We could hear it.” The third is forty years old, and is in a child’s hand: “Rain today. My mother is under it. I waved.” Below that somebody grown has written the hour.',
          'At the end there is a table of how often each kind has come, over all the years. The long aunt is well ahead. At the foot is a remark, very small: “It has never once been late. We have often written that it was. It had not said when.”',
        ],
        study: { hours: 6, gives: { skill: 'divination' }, says: 'You go down the columns with a finger, year after year, and after some hours you begin to know the next line before you come to it. You are wrong about one in three. Brother Jue says that the abbot is wrong about one in four, and that he has been at it since he was nine.' },
      },
      {
        id: id('stillrainMonastery', 'cloudBook'), place: id('stillrainMonastery'), title: 'Nine Clouds, Seen From Behind', by: 'Brother Wu, who lost a sandal', kind: 'travel',
        pages: [
          'Everybody knows a cloud from the front. It is dark, or it is not, and one takes a hat or leaves it. Nobody has thought to write down what it looks like from the side that it does not know is being looked at. I have a stool, and a great deal of time.',
          'The first cloud is flat on top like a bed that has been made. That is one that means to stay. The second is heaped up at one end. It is leaving, and the heap is where it is going. People below say that a cloud comes from the west. From here one sees that it is being pulled, and not pushed.',
          'The fifth cloud has a hollow in it, as when somebody has just got up from a cushion. Do not stand over it. That is where it has begun to come down, and it takes the air above it along for company. I lost a sandal in this way. I write it here because the others have begun to tell it differently.',
          'The ninth cloud I have seen once. It had no top. It went up past me, and past the bell, and I sat inside it for a night and a day, and in all that time it did not do anything. I have never been in such good company. In the morning it had left a sheet of itself on the rail, quite dry, as thin as paper.',
        ],
        study: { hours: 8, topic: BACKS, says: 'You read it at the rail and not at the desk, looking up from each page to see whether it is so. It is so. By the evening you say “that one is staying” aloud, and Novice Mu, who has been waiting for you to say it, says that he knew that already.' },
      },
      {
        id: id('stillrainMonastery', 'margins'), place: id('stillrainMonastery'), title: 'The Bucket, With Quarrels', by: 'three hands', kind: 'dao',
        pages: [
          'It is the Sutra of the Bucket again, in large letters, with a very wide margin. One can see that somebody meant to write in it. Two people have.',
          '“Where does the rain go? The master said: Down.” Beside it, in brown ink: “He is being short with the boy.” Beside that, in black: “He is being exact with the boy.” Brown: “It is the same thing.” Black: “It is not, and you know that it is not, and supper is at six.”',
          'From here the two inks go down the margin together, year after year. The brown one grows shaky. The black one writes larger, so that the brown one can read it. In one place black has written “You were right about the duck”, and brown has written, “Which duck?”',
          'On the last leaf the black ink stands alone. “I have nobody to disagree with. I find that I now think he was short with the boy.” Under this there is a third hand, very fine and old, in the ink of the text itself. “I was,” it says. “It was a wet day, and my feet hurt.”',
        ],
        damaged: { pages: [2, 3], mend: [['pressed_paper', 1], ['pine_resin', 2]], says: 'The last leaves have been wet, in a house where nothing is ever wet, and have stuck together. They could be backed with new paper, if somebody had some, and a little resin.' },
        study: { hours: 10, gives: { insight: 'wisdom' }, says: 'You find that you have taken sides, and then that you have changed them. When you put it back you stand it a little further out than the other books, where somebody will fall over it.' },
      },
    ],
    grounds: [{
      id: id('stillrainMonastery', 'below'), place: id('stillrainMonastery'), name: 'The round of sky', dao: 'rain', kind: 'element',
      says: 'Twenty-six cushions, and one that nobody has worn yet. The cloud goes by underneath. There is nothing to be done here but to be fair to it, and that takes some time.',
      depths: [
        { name: 'The top of it', minutes: 5, hint: 'Sit down at the rail. There is nothing else to it.', says: 'It has a top. You had always thought of rain as something that has only an under side. It goes by like the back of a very large animal that has somewhere to be.' },
        { name: 'Where it lets go', minutes: 10, when: [{ did: id('stillrainMonastery', 'storm') }], hint: 'You have seen cloud go by. You have not sat through a whole storm yet, and one can tell by how you hold the rail.', says: 'There is no moment at which it begins. You look for it, drop by drop. The cloud is holding on, and then it has already stopped holding on, and nothing at all has happened in between.' },
        { name: 'Whom it is for', minutes: 15, when: [{ realm: 4 }, { knows: BACKS }], hint: 'You see rain, and you see cloud, and you cannot tell yet which cloud means it. There is a book in the sutra house by somebody who lost a sandal over that.', says: 'That one is staying. That one is only passing. It is not for anybody. It falls on the just and on the washing, and it does so with great care, each drop to the end.' },
        { name: 'The same water', minutes: 25, when: [{ realm: 5 }, { did: id('stillrainMonastery', 'upper') }], hint: 'You are still asking where it goes. There is a bucket in the upper cell, and after that there is the rest of the road up.', says: 'It goes down, and it comes up again somewhere, and it goes by under your knees. You have seen this one before. You cannot say how you know. It seems to know you as well, and is as polite about it as the abbot.' },
      ],
    }],
    rides: [
      {
        id: id('stillrainMonastery', 'down'), place: id('stillrainMonastery'), name: 'The head of the lift', by: 'lift', fare: 1, hours: [5, 20],
        says: 'The wheel is up here. From below one can only hear it. Fu Niang’s jars stand beside it in rows, and a monk with a grease pot looks at your shoes, and then at the way down.',
        stops: [{ place: id('lowcloudLanding'), name: 'Lowcloud Landing, below you' }],
        talk: [
          'The monk lets go of the brake. “It is not falling,” he says, “if somebody is waiting for you.”',
          'Fu Niang is in the basket as well, with eighty empty jars. All the way down they talk to one another.',
          'You go into the cloud from the top. It is exactly like getting into a bed that somebody else has just left.',
          'Coming up on the other side is a pilgrim with his eyes shut, humming. The goat beside him has hers open.',
        ],
      },
      {
        id: id('stillrainMonastery', 'soup'), place: id('stillrainMonastery'), name: 'The watcher’s soup basket', by: 'basket', fare: 0, hours: [18, 6],
        says: 'A thin rope goes off from the wall to a needle that you cannot see the top of. Every evening a pot of soup goes along it, and every morning the pot comes back. It is a large pot, and there is room beside it.',
        stops: [{ place: id('starNeedle'), name: 'The Star Needle, far above you', when: [{ realm: 3 }, { did: id('stillrainMonastery', 'rain') }], shut: '“She gets her soup by that,” says Brother Jue. “She does not get people by it, unless I know that they can look at the sky without asking it for something. Come back in Core Formation, and write up a day’s rain for me first.”' }],
        talk: [
          'You hold the lid on with both hands. It is the only thing that is asked of you, and you are glad of it.',
          'Below you the lamps of the monastery draw together until they are one lamp. Then you are above the last thing that anybody has lit.',
          'The rope hums. Somewhere ahead of you a voice says, “If that is the soup, it is late. If it is not the soup, it is very late.”',
        ],
      },
    ],
    people: {
      jue: {
        works: [{ is: 'library', library: id('stillrainMonastery', 'sutras'), label: 'Ask for the sutra house' }],
        asks: [
          { id: 'below', ask: 'What lies below us here, and what above?', says: '“Below: Lowcloud Landing, straight down by the lift, and all the rain. On a level with us: the robes, the stair, Cloudsaddle to the west. Above: one needle, with a light on it that is not a star. She will tell you so herself. Her soup goes up from our wall at dusk.”' },
          { id: 'hands', ask: 'Ask about the third hand in the margin', says: '“You have seen that before, then, at the library on the rope? Two who quarrel, and a third who wrote it. We had always taken ours for a joke of some novice’s.” He turns the leaf to the window. “It is the same ink as the text,” he says. “I have dusted this for twenty years.” He goes to tell the abbot, and does not run, and it costs him something.', when: [{ knows: NOTES }, { read: 'shelves' }] },
        ],
        lines: [{ says: 'Shoes in pairs, please, left of the door. You may sit where you sat last time. I have not let anybody have it.', when: [{ event: 'stormGuests' }, { did: id('stillrainMonastery', 'storm') }] }],
      },
      mu: { offers: [id('stillrainMonastery', 'snow')], lines: [{ says: 'I have sent down eleven things now. They sent up a sock. We think that it was by mistake, but Brother Jue has let me hang it up.', when: [{ did: id('stillrainMonastery', 'bang') }, { met: 'mu', days: 4 }] }] },
      sheng: { asks: [{ id: 'dew', ask: 'Ask what he boils his herbs in', says: '“Dew, when I can get it. Caught at midnight, for a fever, because it is already cold when it goes in. Caught at dawn, for people who cannot get up. If it says ‘noon’ on the jar I use it for the floor.”', when: [{ knows: HOURS }] }] },
    },
    things: { rail: { works: [{ is: 'dwell', ground: id('stillrainMonastery', 'below'), label: 'Sit, and look down into it' }], offers: [id('stillrainMonastery', 'bang')] } },
    newThings: [
      { id: 'shelves', by: 'sutra', name: 'The sutra house', use: 'Look along the shelves', works: [{ is: 'library', library: id('stillrainMonastery', 'sutras') }], text: [{ says: ['Two shelves, a desk, and a window that looks at nothing but white. The forty-first volume of the rain lies open on its chain, with the brush beside it.', 'Somebody has put a small umbrella over it. It is a joke, and it is dusted every day.'] }] },
      { id: 'liftHead', by: 'bell', name: 'The head of the lift', use: 'Go down in a basket', works: [{ is: 'ride', line: id('stillrainMonastery', 'down'), label: 'Get in, for down' }], text: [{ says: ['The great wheel, black with grease, and a rope as thick as an arm going over it and out of sight. This basket is called Also Coming.', 'A post stands beside it with two arms. One says DOWN: THE SEA. The other has been painted over, and says UP: ASK.'] }] },
      { id: 'soupRope', by: 'jue', name: 'The soup rope', use: 'Look along it', works: [{ is: 'ride', line: id('stillrainMonastery', 'soup'), label: 'Get in beside the soup' }], text: [{ says: ['It goes from a ring in the wall up into the dark, and is as thin as a finger. There is a basket on it, lined with an old blanket. A slip of paper is pinned to the blanket: “Less salt. Y.”'] }] },
      { id: 'mats', by: 'rail', name: 'The guests’ side of the rail', use: 'Sit down among the guests', hidden: { until: [{ event: 'stormGuests' }], hint: 'A stack of mats against the wall. They are put out when there is a storm to sit over.' }, works: [{ is: 'dwell', ground: id('stillrainMonastery', 'below'), label: 'Sit with them, and look down' }], text: [{ says: ['Mats, a table with tea on it, and a row of people in their socks. A screen of thick glass has been set along the rail, as high as a sitting head. The storm comes up to it now and then, and looks in.', 'Nobody speaks. A lady lifts her cup, and there is a flash, and for a moment you see all the tea in it.'] }] },
    ],
    newPeople: [{
      id: 'roofer', by: 'rail', name: 'A roofer from Saltgrass', who: 'He has come up to see the other side of his trade.', look: 'townsman', seen: [{ event: 'stormGuests' }], hours: [6, 21],
      lines: [
        { says: 'Thirty years I have been mending what that does. I thought that I should like to see its face once. It has not got one. It is all shoulders.' },
        { says: 'I went home and told them that it does not mean it. They said, tell that to the tiles. So I have come up again. I do find that I nail differently.', when: [{ met: 'roofer', days: 1 }] },
      ],
    }],
    changed: [{ id: 'longString', when: [{ did: id('stillrainMonastery', 'bang') }], model: 'cordSpool', by: 'rail' }, { id: 'extraCushion', when: [{ depth: id('stillrainMonastery', 'below'), of: 2 }], model: 'seatCushion', by: 'rail' }],
    tasks: [
      {
        id: id('stillrainMonastery', 'snow'), title: 'Snow in the cistern', land: LAND, again: true, pay: { itemId: 'dew_lotus' }, when: { realm: 1, hours: [6, 18], sky: ['snow'] },
        asks: ['“When it snows, Fu Niang need not climb,” says the novice. “It all lies up here already. It only has to be told where to go.” He gives you a broom that is a good deal taller than he is. “Down off the roofs, into the gutter, and the board must be out before the snow is in. And do not let the big roof do it by itself!”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'broom', marks: [
          at('board', 'You pull the board out of the gutter. Behind it are leaves, a spoon, and somebody’s poem.'),
          at('lowRoof', 'It comes off the low roof in one piece, like a cat that has been asked to move.'),
          at('longRoof', 'This one goes along the whole gutter by itself, and says “shhh” all the way.'),
          at('bigRoof', 'You do the big roof from the ends towards the middle. The middle looks at you. You look at the middle.'),
          at('steps', 'In the cistern it has begun to turn to water already, blue at the edge.'),
        ], spoilt: { slid: 'The big roof has done it by itself. The novice is a white shape with two eyes in it. “Again,” says the shape, delighted.' } }],
        end: 'Two hands deep, and still melting. The novice drops a pebble in, to hear it, and then has to explain the pebble to Brother Jue.',
        later: { asks: ['It is snowing, and the cistern is low. “The board first,” says the novice. “And the big roof last, from the ends.”'], ends: ['Two hands deep. Fu Niang sends up word that she has had a lie-in, and that it did not suit her.', 'There was a bird’s nest in the gutter, empty. You put it on the sill of the infirmary, where it is out of the way of science.', 'The abbot has walked across the yard while it snowed. There is a line of footprints, and he is quite dry.'] },
      },
      {
        id: id('stillrainMonastery', 'bang'), title: 'Something on a string', land: LAND, gives: { insight: 'cloud' }, when: { realm: 1, hours: [6, 18] },
        asks: ['Novice Mu has a string. It is the whole house’s string, from every parcel in eleven years, with knots in it, and it is wound on a rolling pin. “It is as long as down,” he whispers. “I have worked it out. I have never been down. I thought that I would let something go there first, and see whether it comes back.”'],
        parts: [
          { is: 'choose', says: 'He has laid three things on the mat. “It has to be something that they can tell it is from here,” he says.', options: [
            { id: 'pebble', label: 'A pebble out of the rain hall', says: '“It has never been wet,” he says to the pebble. “You are going to be so surprised.”' },
            { id: 'bun', label: 'Half of his bun', says: 'He ties it in, and then unties it, and takes one more bite. “They will want to know that it is a good one,” he says.' },
            { id: 'question', label: 'A note: “Is it raining?”', says: 'He writes it himself. It takes him a long time, because he wants the “r” to be good. Under it he draws a box to tick, and then a second, for no.' },
          ] },
          { is: 'marks', inOrder: true, says: 'Let it down over the rail, hand under hand.', marks: [
            at('string', 'The cloud closes over it, as a cat closes over a mouse. The knots go through your fingers, and every one of them was somebody’s parcel.'),
            at('pull', 'All at once it weighs nothing. It has arrived. You look at each other. Down there, somewhere, somebody is looking up.', 20),
          ], spoilt: { snagged: 'It has caught on something, and you pull up a wet string and a great many leaves. “That is a tree!” whispers the novice. “It has been in a TREE!” He puts one of the leaves in his sleeve. Then you begin again.' } },
          { is: 'marks', nextDay: true, says: 'It has hung there all night, tied to the rail with a bow. It is heavier than it was. The novice holds out both hands under it, without knowing that he does.', marks: [{ id: 'string' }] },
        ],
        end: 'A cabbage leaf, tied up. In it are a smoked eel, a radish with a face cut in it, and a scrap of sacking with writing in tar: “YES. SEND ANOTHER.” The novice reads it four times. Then he wants to know which of the two is a person.',
      },
    ],
  },

  // ---- The Qu Silk Court
  {
    id: id('quSilkCourt'),
    topics: [{ id: SILK, place: id('quSilkCourt'), name: 'How spirit silk is reeled', says: 'From the outside in, and never on a windy day. What lies in the middle is not the beginning. It is only what was afraid.' }],
    makers: [{
      id: id('quSilkCourt', 'looms'), place: id('quSilkCourt'), who: 'suyin', name: 'What the first loom will make',
      says: '“You bring the thread,” says Qu Suyin, “and I bring the time. I have more of it than most. Do not ask me when it will be ready. I shall tell you, and then it will be true, and then we shall both have to live with it.”',
      makes: [
        { what: 'cloud_silk_sheet', n: 4, uses: [['spirit_thread', 1], ['xuan_sheet', 4]], hours: 8 },
        { what: 'furn_cushion', n: 1, uses: [['spirit_thread', 2], ['rabbit_fur', 3]], hours: 12 },
        { what: 'woven_silk', n: 1, uses: [['spirit_thread', 6], ['beeswax', 1]], hours: 24 },
        { what: 'boat_sail', n: 1, uses: [['spirit_thread', 2], ['twisted_rope', 1]], hours: 24, bond: 1 },
        { what: 'cloud_silk_robe', n: 1, uses: [['woven_silk', 2], ['spirit_thread', 6]], hours: 72, bond: 2 },
      ],
      done: 'It lies on the bench, folded into a third of what you would have thought. She lets you find the place where she was thinking of something else. There always is one. She says that a cloth without one has nobody in it.',
    }],
    people: {
      suyin: {
        works: [
          { is: 'craft', craft: 'weaving', teaches: true, when: [{ did: id('quSilkCourt', 'loom') }], says: '“If you hurry, it knows,” says Qu Suyin. “Sit down, breathe out, and let the thread come to you. It has nowhere else to be.” She moves up on the bench by the width of one person, and does not look to see whether you have sat down.' },
          { is: 'order', maker: id('quSilkCourt', 'looms'), label: 'Have something woven' },
          { is: 'gift', likes: ['beeswax', 'honey_cake', 'dew_lotus'], says: 'She puts it on the window sill and finishes the row. Then she comes and looks at it, for quite as long as she looks at cloth.' },
        ],
        offers: [id('quSilkCourt', 'border')],
        lines: [{ says: 'There is a hole in that one. Do not unpick it. Look at it, and think what you were in a hurry for. I had one just like it. It was a boy with a cart.', when: [{ craft: 'weaving', rank: 2 }] }],
        asks: [{ id: 'hand', ask: 'Ask whether she hears your loom at night', says: '“I hear five,” she says. “I used to hear four, and myself. Now there are five, and I have to think which of them I am.” She goes on for a whole row. “Do not take that for praise,” she says. “It is a great nuisance.”', when: [{ craft: 'weaving', rank: 3 }] }, { id: 'hair', ask: 'Ask about the bride’s hair in the woods', says: '“You reel from the outside,” she says, “so whatever has gone wrong comes off first. If somebody has begun in the middle, I should want to know who frightened them.” She does not ask where you saw it. She goes on throwing the shuttle, a little more softly.', when: [{ knows: SILK }, { bond: 'suyin', of: 2 }] }],
      },
      min: {
        offers: [id('quSilkCourt', 'reel'), id('quSilkCourt', 'bolt')],
        asks: [{ id: 'hands', ask: 'Ask whether her hands have come back', says: '“They came back while I was showing you. I did not notice. One does not, that is the whole trouble with noticing.” She holds them out, and turns them over. “I have not told anybody. If I tell them they will be pleased, and then I shall be in a hurry again.”', when: [{ did: id('quSilkCourt', 'reel') }, { met: 'min', days: 2 }] }],
      },
      lan: { asks: [{ id: 'where', ask: 'What is above here, and what is below?', says: '“Above us there is only the needle with the cloth on it. Cloudsaddle is on a level with us, to the west. I have paced it. Below are the kite people, and the sea, and everybody who has ever bought a scarf.” She thinks. “It is very odd to be on top of all one’s customers.”' }] },
    },
    newPeople: [{
      id: 'dou', by: 'platform', name: 'Qu Dou', who: 'He is eight, and holds the hooks while it is still dark.', look: 'childBoy', hours: [4, 8],
      works: [{ is: 'raw', raw: 'cloudThread', when: [{ did: id('quSilkCourt', 'thread') }], label: 'Take thread off the cold air' }],
      lines: [
        { says: 'You have to be here before the sun. After that it is only cloud, and it does not know that it was ever anything else. You may have the hook on the left. The right one is mine.' },
        { says: 'I am allowed to talk until it comes. Then I am not. It is coming.', when: [{ met: 'dou', days: 1 }] },
        { says: 'Is that a comb? For thread? Oh! It lies down for that as if it had been asked by name. Uncle Ting must not see it. He will want to put it in the accounts.', when: [{ has: 'thread_comb' }] },
      ],
    }],
    newThings: [{ id: 'fifthLoom', by: 'hall', name: 'The fifth loom', use: 'Sit down at it', works: [{ is: 'craft', craft: 'weaving', when: [{ craft: 'weaving', rank: 1 }], label: 'Weave' }], text: [
      { says: ['Four are being used. The fifth has a sheet over it. It is Qu Min’s. Everybody in the hall walks round it a little further out than they need to.'] },
      { says: ['The fifth has its sheet folded on the bench beside it, for a cushion. Qu Min has had the treadles set to the length of your legs. She has not mentioned it. It is in the accounts, under “moved”.'], when: [{ craft: 'weaving', rank: 1 }] },
    ] }, { id: 'reel', by: 'hall', name: 'The reeling frame', use: 'Look at the frame', text: [{ says: ['A wheel as light as a birdcage, with nine arms. It has stood in the corner for eight years with a cloth over it.'] }, { says: ['It stands by the window, without its cloth. There is a skein on it, half wound, and a stool pushed back by somebody who means to come again.'], when: [{ did: id('quSilkCourt', 'reel') }] }] }],
    changed: [{ id: 'reelByWindow', when: [{ did: id('quSilkCourt', 'reel') }], model: 'silkReel', by: 'hall' }],
    tasks: [
      {
        id: id('quSilkCourt', 'reel'), title: 'From the outside in', land: LAND, gives: { topic: SILK }, when: { realm: 3, done: [id('quSilkCourt', 'thread')] },
        asks: ['“I cannot weave any more,” says Qu Min, “but I can count, and I can tell somebody what I used to do. That is only accounts.” She takes the cloth off the frame. The thread on the rack is a soft grey ball, like something asleep.'],
        parts: [{ is: 'solve', says: '“It wants quiet air, before anything else. Then you look for the end that is lying loose. It will be on the outside. Then you wind, and you wind it from there inwards. And when you come to the little knot in the middle, you leave it alone.”', turns: [
          { id: 'middle', label: 'Pull at the middle' }, { id: 'wind', label: 'Wind it inwards' }, { id: 'end', label: 'Find the loose end' }, { id: 'leave', label: 'Leave the knot alone' }, { id: 'door', label: 'Shut the door' },
        ], right: ['door', 'end', 'wind', 'leave'], wrong: 'It is all over the floor, and then it is not on the floor either. “That is what I did,” says Qu Min, quite cheerfully. “Well. That is one more thing written off.” She fetches another.' }],
        end: 'It lies on the frame, as even as rain. The knot is in her palm. “That is where it was afraid,” she says, “right at the beginning. Everybody always wants to start there.” She looks down. She has been winding for some time now, with both hands, and you have only been holding the stool.',
      },
      {
        id: id('quSilkCourt', 'border'), title: 'A border for it', land: LAND, when: { realm: 3, hours: [20, 4], done: [id('quSilkCourt', 'loom')] },
        keep: { moon: 'the border with the moon in it', street: 'the border with a street in it', plain: 'the border that is only a border' },
        use: {
          moon: { is: 'shelf', line: 'Nine moons in a row, from thin to full. On clear nights the seventh is a little brighter than one remembers.' },
          street: { is: 'shelf', line: 'A street, with a chair outside one of the doors. Somebody who has never lived in a town drew it. One would like to live there.' },
          plain: { is: 'shelf', line: 'Grey on grey. Visitors look at it, and then sit down, and stay longer than they had meant to.' },
        },
        asks: ['“A scarf that somebody made themselves wants an edge,” says Qu Suyin. “Or it goes on for ever. I shall weave it. You need only say what is to be on it, and then not say anything else until I have finished.”'],
        parts: [
          { is: 'choose', says: 'Three little cards of thread hang on the end of the loom.', options: [
            { id: 'moon', label: 'The moon, going from thin to full', says: '“That is nine nights,” she says. “I can only do each of them on its night.”' },
            { id: 'street', label: 'A street, as Qu Lan drew it', says: 'Qu Lan is fetched. She corrects the chair twice.' },
            { id: 'plain', label: 'Nothing. A good edge', says: 'She looks at you for longer than she has ever done. “Hardly anybody dares,” she says.' },
          ] },
          { is: 'marks', nextDay: true, says: 'Sit by the loom until she has tied it off.', inOrder: true, marks: [{ id: 'bench' }, at('tied', 'She bites off the thread, and lets it hang there by itself for the space of a breath.', 30)], spoilt: { left: 'She has stopped. The shuttle lies on the cloth. She is not cross. She is waiting for you to sit down.' } },
        ],
        end: 'It is a hand wide, and as long as the edge of something you made. She does not sew it on. “You may want to take it off again some day,” she says, “when you are somebody else.”',
      },
      {
        id: id('quSilkCourt', 'bolt'), title: 'A bolt for the tailor', land: LAND, again: true, order: {}, when: { realm: 3, hours: [6, 14] },
        asks: ['A bolt of cloud cloth has been promised to the tailor in Cloudsaddle. “Carry it over both arms,” says Qu Min, “like somebody asleep. If you walk so fast that it wakes up, there will be a crease in it, and he will take that off the price. I have a column for creases.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'bolt', marks: [
          at('take', 'It weighs so little that you look down, to see whether you have it.'),
          at('needle', 'Round the needle there is wind. You turn your back to it, and go round sideways like a crab with manners.'),
          at('road', 'A pilgrim asks what you have there. “Cloud,” you say. He looks up, and then again at your arms.'),
          { id: 'tailor' },
        ], spoilt: { ran: 'You ran, and it has woken up. It is going past your ears in both directions. You go back to the gate, and Qu Min folds it with you, corner to corner, without a word about the column.' } }],
        end: 'The tailor holds it up against the door, and his whole shop goes quiet. Then he looks for a crease.',
        later: { asks: ['“Both arms,” says Qu Min. “Like somebody asleep.” The next bolt lies ready.'], ends: ['He finds no crease. He is a little put out by that, and pays.', 'There is a wedding in the shop, all in their socks. They stop talking when you unroll it.', 'He asks how one gets to the place that it comes from. “Slowly,” you say, and he writes that down as if it were a village.'] },
      },
    ],
  },

  // ---- The Man on the Last Step
  {
    id: id('manOnTheLastStep'),
    grounds: [{
      id: id('manOnTheLastStep', 'beside'), place: id('manOnTheLastStep'), name: 'One step below him', dao: 'heaven', kind: 'dao',
      says: 'He has moved his feet a little, so that there is room. He does not say what one is supposed to be doing. There is a step, and there is a good deal of light, and after a time you notice that he has begun to breathe more slowly, and that you have too.',
      depths: [
        { name: 'The step', minutes: 10, when: [{ did: id('manOnTheLastStep', 'nothing') }], hint: 'He looks at the light. You have not sat below him for long enough yet to look at it as well.', says: 'It is a step. It is wide enough, and it is warm from the sun. You had come all this way in order to be on another one.' },
        { name: 'The way up to it', minutes: 15, when: [{ course: STAIR, tier: 3 }], hint: 'You feel how high it is. You do not feel how far. That has to come up through the feet, all the way from Cloudsaddle.', says: 'You feel all of them under you, down to the first, and somebody on nearly every one. They are not behind you. They are what you are sitting on.' },
        { name: 'The edge', minutes: 20, when: [{ realm: 5 }], hint: 'You look up, and then you look at him. He told you once what nobody looks at. It will come with the next realm, or it will not.', says: 'Everybody looks at the top. The stone leans that way. You look at the edge, as he said that nobody does, and it is only the place where the mountain has finished what it had to say.' },
        { name: 'The width of a hand', minutes: 30, when: [{ realm: 6 }, { sense: 270 }], hint: 'There is something about the place beside him. Whenever you try to look at it you find that you are looking at the pear. Your senses would have to be a good deal quieter.', says: 'Nobody has trodden there, and everybody has gone round. You had thought that they were going round him.' },
      ],
    }],
    rides: [{
      id: id('manOnTheLastStep', 'tray'), place: id('manOnTheLastStep'), name: 'The tea basket, going down', by: 'basket', fare: 0,
      says: 'The apes bring his tea up in it. Going down it is empty, apart from the cups. A young ape is holding the rope with one foot, and eating something with the other.',
      stops: [{ place: id('townCloudsaddle'), name: 'Cloudsaddle, below you' }],
      talk: ['You go down past all the steps that you came up. From the side they look much more reasonable.', 'Halfway down the ape stops, to scratch. There is a good view.', 'A pilgrim on the stair takes off his hat to you as you go by. You have three cups on your knees, and cannot do anything about it.'],
    }],
    people: { man: {
      works: [{ is: 'dwell', ground: id('manOnTheLastStep', 'beside'), label: 'Sit down below him, and say nothing' }],
      asks: [{ id: 'beside', ask: 'Look at the place beside him', says: 'You do not ask. You look at the hand’s breadth of stone where nobody treads, and he looks at you looking. After a while he takes another cup out of his sleeve and sets it down there. It is empty. He turns it, so that the chip is on the far side. “It gets cold so quickly up here,” he says. Then he moves his own cup a little, until the two of them stand side by side, and goes back to the light.', when: [{ depth: id('manOnTheLastStep', 'beside'), of: 4 }] }],
    } },
    things: { cushion: { works: [{ is: 'dwell', ground: id('manOnTheLastStep', 'beside'), label: 'Stay, and look where he looks' }] } },
    newThings: [{ id: 'teaBasket', by: 'cushion', name: 'The tea basket', use: 'Look into the basket', works: [{ is: 'ride', line: id('manOnTheLastStep', 'tray'), label: 'Get in with the empty cups' }], text: [{ says: ['Three cups, washed. One of them was too frightening for somebody, down there at the foot of the stair, and he has drunk it here instead.'] }] }],
  },

  // ---- The Second Cup
  {
    id: id('secondCup'),
    inns: [{
      id: id('secondCup', 'rooms'), place: id('secondCup'), name: 'The bunk house',
      rooms: [
        { id: 'stove', name: 'A bench by the stove', price: 1, says: 'It is as wide as one person who does not turn over. At about three in the morning Host Hui comes and puts on a log, and pulls your blanket straight, and thinks that you do not know.' },
        { id: 'window', name: 'The room that looks at the stair', price: 3, says: 'One can lie in bed and see all of it. Most guests ask for this room the first night, and for another one the second.' },
        { id: 'other', name: 'The room that does not', price: 8, quiet: true, says: 'It looks at a wall, with moss on it. The walls are a hand thick, and stuffed with wool from Hornfold. Nobody has ever said anything clever in here. It is the best room in the land for sitting still.' },
      ],
      book: [
        '“Two thousand and six. My hat got further.”',
        '“I came to find out whether I was a person who goes up. I am a person who has been up some of it. It is not at all the same, and it is a good deal better than I had feared.”',
        '“The soup. The soup. The soup.”',
        '“Seventy-one years old. As far as the first landing. There is a very nice stone there, and I sat on it, and saw my whole valley, and it was the right way round.”',
        '“To whoever has the bed after me: the third board. You will find out.”',
        '“I turned back one step before a man who asked whether I was in a hurry. I said yes. I have been thinking about that ever since, and it has been four years.”',
        '“We came up as two, and go down as two. That was not certain.” Below it, in another hand: “It was to me.”',
        '“Nothing hurts today. I write this down so that there is a record of it.”',
      ],
    }],
    contests: [{
      id: id('secondCup', 'climbingDay'), place: id('secondCup'), name: 'The day for climbing', on: { event: 'highNinth' }, by: { body: true },
      says: 'On this day everybody goes up something. Whoever would like it to be written down goes up the little stair behind the inn, three times before the lamps are lit. There is a cup at the first bench, a cup at the turn, and somebody at the top who tells you that you look well. “It is not a race,” says Host Hui, and holds the sand glass up against the light.',
      turns: [
        { says: 'It is early, and there is a table with everything on it. The others are already tying their shoes. What do you take?', options: [
          { id: 'soup', label: 'Two bowls of soup', by: -5, says: 'It is very good soup. You can hear it, all the way to the first bench.' },
          { id: 'cake', label: 'A chrysanthemum cake, in the sleeve', by: 10, says: 'At the turn you break it in half. The other half goes to somebody who is sitting on a stone and saying that he is not.' },
          { id: 'none', label: 'Nothing', by: 2, says: 'You are light, and quick, and by the second time up you can think of nothing but cake.' },
        ] },
        { says: 'At the turn the stair divides. The pilgrims’ side is long and has a rail. The goats’ side is short and has goats.', options: [
          { id: 'rail', label: 'Keep to the rail', by: 8, says: 'You go past the goats a little higher up. They have stopped to consider something.' },
          { id: 'goats', label: 'Follow a goat', by: -4, says: 'It was not going to the top. It was going to a thistle.' },
          { id: 'ask', label: 'Ask whoever is coming down', by: 12, says: '“The rail, but on the inside,” she says. “It is less worn there. Everybody walks where everybody walks.”' },
        ] },
        { says: 'It is the third time up, and the light is going. In front of you somebody has sat down and put his head on his knees.', options: [
          { id: 'by', label: 'Go by. He will want to be let alone', by: 5, says: 'He does want that. You hear him get up behind you, when he thinks that you cannot.' },
          { id: 'sit', label: 'Sit down as well, for ten breaths', by: 9, says: 'You both look at the view. “Right,” he says, after nine. You go up the last of it side by side, and it goes much quicker than you would have thought.' },
          { id: 'run', label: 'Run', by: -6, says: 'You run. It is astonishing how long a small stair can be.' },
        ] },
      ],
      rivals: [
        { name: 'Cook Bao', strength: 12, says: 'He goes up once, to be able to say that he has, and comes down to see to a pot.' },
        { name: 'A lady of seventy-one', strength: 34, says: 'She does not hurry, and she does not stop, and it is very hard to get past her.' },
        { name: 'Luo Shan, one arm in a sling', strength: 48, says: 'He has a good word for every goat.' },
        { name: 'Two brothers, tied together', strength: 62, says: 'One of them is fast, and the other is careful. They have been arguing since the first bench.' },
        { name: 'Host Hui', strength: 74, says: 'He has gone up this one every morning for eleven years. He only does not talk about it.' },
      ],
      won: 'Host Hui looks at the sand glass, and then at you, and turns it over to see whether it runs. Then he takes the cloth, and wipes the top line of the board clean, and gives you the chalk.',
      placed: 'You are on the board. It is a small board, and he writes large, and there you are. Somebody puts a cup into your hand, and it is the second one.',
      last: '“Everybody who came down again gets a cup,” says Host Hui. “That is the only rule there is.” He has counted, and it comes out.',
    }],
    people: {
      hui: {
        offers: [id('secondCup', 'stove')],
        works: [{ is: 'rooms', inn: id('secondCup', 'rooms'), label: 'Ask what rooms there are' }, { is: 'contest', contest: id('secondCup', 'climbingDay'), label: 'Put your name down for the climb' }],
        asks: [
          { id: 'routes', ask: 'Ask what is good to know for the stair', says: '“Four things. Up from Cloudsaddle, never down to it, or you will be tired in the wrong order. Sit at every landing, whether you want to or not. There are apes at the third, and they throw. And the last bit is shut in by rock on both sides, so you will think that you have lost your way. You have not. There is only the one.”' },
          { id: 'third', ask: 'Ask how his third climb was', says: '“‘You again,’ he said. The Keeper. And I said, yes, and I have left somebody at my stove. He thought about that. ‘Is it in good hands?’ he said. I said that it was.” He wipes the counter where it is clean. “He let me by. I went three steps further than anybody has to, and turned round, and came home. I had left the soup on.”', when: [{ did: id('secondCup', 'stove') }] },
        ],
      },
      ge: {
        offers: [id('secondCup', 'tea')],
        asks: [
          { id: 'dew', ask: 'Ask what water he makes the tea with', says: '“Dew, from the brothers. The fourth hour, if I have it. There is a bell in it. You put needles into that, and people hear it, and do not know what they are hearing, and stop talking. It is worth two of the other.”', when: [{ knows: HOURS }] },
          { id: 'porter', ask: 'Ask where the man with the stove is', says: '“He was here for his pine cones. He will be on the flat to the east of us now, on this same level. You go neither up nor down, only on, until you smell it.”', when: [{ stop: id('porterWithTheStove', 'road'), at: 'inn' }] },
        ],
      },
      bao: { works: [{ is: 'bench', craft: 'cuisine', label: 'Cook something on his ninth fire' }] },
      pu: { asks: [{ id: 'little', ask: 'Ask whether he has been up again', says: '“This morning! By myself. I had only gone out to see whether my shoes were dry.” He looks at them with a kind of wonder. “There is quite a view. I think that I shall go again tomorrow. That is to say, I think that I shall go again.”', when: [{ did: id('secondCup', 'steps') }] }] },
    },
    things: {
      board: { works: [{ is: 'records', courses: [STAIR], label: 'See who got how far' }] },
      platform: { offers: [id('secondCup', 'steps'), id('secondCup', 'goats')] },
    },
    changed: [{ id: 'ninthFire', when: [{ did: id('secondCup', 'stove') }], model: 'goodsStove', by: 'hui' }, { id: 'puStick', when: [{ did: id('secondCup', 'steps') }], model: 'walkingSticks', by: 'pu' }],
    tasks: [
      {
        id: id('secondCup', 'tea'), title: 'Which pot for whom', land: LAND, again: true, gives: { skill: 'cuisine' },
        asks: ['“There are four pots,” says Old Ge, “and it is all pine needles. With salt and a bit of butter, for whoever is going up. With ginger, for whoever has come down cold. Thin, for whoever has come down and cannot sleep for it. And hot water with nothing in it, for whoever has not decided. Look at them. Do not ask. If you ask, they say ‘tea’.”'],
        parts: [{ is: 'guess', says: 'Somebody has sat down. Which pot?', tries: 2, wrong: 'They drink it, because they are polite, and look into the cup afterwards for some time. Old Ge puts his hand round a different pot.', among: [
          { id: 'salt', label: 'Salt and butter', tell: 'She has two pairs of socks on, and is counting the straps of her pack for the third time.' },
          { id: 'ginger', label: 'Ginger', tell: 'He has not taken his gloves off. He is looking at the hook where one hangs gloves.' },
          { id: 'thin', label: 'Thin', tell: 'He is telling the table about the top. The table is empty. His eyes are very bright.' },
          { id: 'water', label: 'Hot water', tell: 'He has one shoe tied, and the other in his hand, and he has been like that since before noon.' },
        ] }],
        end: 'The cup goes down empty. Nobody says that it was good. They say, “Where were we?” and that, says Old Ge, is what it is for.',
        later: { asks: ['“Salt for up, ginger for cold, thin for awake, and water for the ones who have not decided,” says Old Ge. “There is one by the door.”'], ends: ['The cup comes back empty, and with it a chestnut.', 'They have gone to sleep where they sat. Old Ge moves the cup away from the elbow without looking.', '“You put your hand on the pot first,” says Old Ge. “I saw it. You are beginning to think with it.”'] },
      },
      {
        id: id('secondCup', 'stove'), title: 'Somebody to mind the stove', land: LAND, when: { hours: [14, 20], done: [id('secondCup', 'wall'), id('secondCup', 'snow')] },
        asks: ['“Every spring I say it,” says Host Hui, “and every spring there is nobody to mind the stove.” He has his boots on. He has had them on since breakfast. He looks at you, and at the stove, and then a little past you, out of the window, where it goes up.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Mind the stove. It wants a log when it stops ticking.', holding: 'log', marks: [
            at('first', 'It ticks. Outside he goes past the window, and then past it again, the other way. He has forgotten his hat.'),
            at('soup', 'Somebody comes in and wants soup. You find that you have said “Up or down?” before you had thought about it.', 25),
            at('night', 'It has stopped ticking. You put on a log. Cook Bao puts a tenth pot on the end of the stove without a word.', 25),
            at('lamp', 'You set the lamp in the window that looks at the stair.', 25),
          ], spoilt: { out: 'It has gone out. The whole room has turned to look at you. Old Ge lights it again from his pipe. “We have never told him about the other times, either,” he says.' } },
          { is: 'marks', nextDay: true, says: 'He is not back. Keep it going until somebody comes.', inOrder: true, marks: [{ id: 'log' }, at('door', 'The door opens. First cold comes in, then a hat, then Host Hui.', 25)], spoilt: { out: 'It went out while you were looking out of the window. It is lit again. Nobody is going to say anything.' } },
        ],
        end: 'He goes straight past you, and lays his hand on the stove. It ticks. “Up or down?” says Old Ge. “Down,” says Host Hui, and sits, for the first time that anybody can remember, on the side where the guests sit.',
      },
      {
        id: id('secondCup', 'steps'), title: 'Tomorrow, today', land: LAND, when: { hours: [6, 18] },
        asks: ['“Tomorrow,” says Brother Pu. He has one shoe on. Behind the inn a stair goes up to a knoll, about as high as three houses. A host before Hui built it, for guests who wished to know beforehand what their legs would say. “That is not the stair,” you say. “That is only the one behind the house.” He looks at it. “Oh,” he says, “well, that one,” and puts on the other shoe.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Go up in front of him, and not too fast.', marks: [
            at('start', 'He tells you about the first step of the Long Stair, and how one ought to take it. While he is telling you he has taken this one.'),
            at('bench', 'The first bench. He would like to mention his shoes. You both look at them. They are quite dry.', 12),
            at('turn', 'A cup stands on the wall at the turn. It is for him, and it is still hot. “How did Ge know?” he says. Down on the platform Old Ge is looking at something else.', 12),
            at('rail', 'He has stopped talking. You hear him behind you, one hand on the rail, breathing like somebody who is doing a thing.'),
          ], spoilt: { ran: 'You were quick, and he is sitting on the first bench with his shoe off again. He says that it was the lace. You begin again, side by side.' } },
          { is: 'choose', says: 'Three steps below the top he stands still. “Is that all of it?” says Brother Pu. “It looked a great deal more from the table.”', options: [
            { id: 'after', label: 'After you', says: 'You stand against the rock and let him by. He goes past you sideways, with great politeness, and is at the top before he has noticed that it is the top.' },
            { id: 'hand', label: 'Give him a hand', says: 'He looks at your hand, and takes it. You could not say afterwards which of you did the pulling. It is a small hand, and it has never carried anything but a cup.' },
            { id: 'sit', label: 'Sit down where you are', says: 'You both sit on the third step from the end, and look out. After a time he gets up to see whether there is a better view from higher up. There is.' },
          ] },
          { is: 'marks', marks: [at('bell', 'He rings it. He rings it a second time, in case the first had been somebody else.')] },
        ],
        end: 'Down on the platform somebody lifts a hand without turning round. Then they do turn round. One after another they all come out: Hui with his cloth, Old Ge, Cook Bao with a lid in his hand. Nobody says a word. “It was on the way,” says Brother Pu.',
      },
      {
        id: id('secondCup', 'goats'), title: 'The hat of Host Hui', land: LAND, gives: { skill: 'beastTaming' }, when: { hours: [6, 19] },
        asks: ['Host Hui has no hat on. It hung outside on the hook, he says, and he will say nothing further. Above the inn, on the side where there is no stair, there are ledges with goats on them. They are looking down, as if you had been expected and were late. One of them is wearing a hat.'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Find something that a goat would rather have than a hat.', holding: 'hay', marks: [
            at('hay', 'You hold up some hay. They look at you as one looks at somebody who has brought water to a river.'),
            at('thorn', 'A twig of the thorn, picked with care. That goes round quickly, but to the wrong goat.'),
            at('thistle', 'A thistle. Every one of them has stopped chewing.'),
          ] },
          { is: 'marks', inOrder: true, says: 'Now go up to her with it, and stand still when she looks.', holding: 'thistle', marks: [
            at('lip', 'She looks. You take an interest in the view.', 10),
            at('kid', 'A kid is standing where you had meant to stand. It moves up by one hoof.', 8),
            at('crack', 'She stretches out her neck. The hat comes too. For the space of a breath you are holding one end of a thistle and she the other.', 10),
          ], spoilt: { fell: 'You put out your hand for the hat. Then you are sitting in the hay, and high up a goat has put its head over the edge, to see how that is done.' } },
          { is: 'choose', nextDay: true, says: 'In the morning the hat hangs on its hook. Nobody saw it come. There is a small bite out of the brim, very even. What do you tell Host Hui?', options: [
            { id: 'goat', label: 'That the goat has returned it', says: '“Returned,” says Host Hui. He puts it on, takes it off, and looks through the bite at the sky. “She will have found that it did not suit her,” he says.' },
            { id: 'paid', label: 'That he owes a goat a thistle', says: 'He nods slowly. He is a man who knows what he owes. From that day on there is a thistle on the hook in the evening, and in the morning there is none.' },
            { id: 'nothing', label: 'Nothing. He is already wearing it', says: 'He wears it all morning, with the bite to the back. Every guest sees it. Every guest finds that he has something to look at in his soup.' },
          ] },
        ],
        end: 'On the third ledge she is standing with nothing on her head, and looks as if somebody had moved a mountain a little to one side.',
      },
    ],
  },

  // ---- The Dew Garden
  {
    id: id('dewGarden'),
    topics: [{ id: HOURS, place: id('dewGarden'), name: 'What water remembers', says: 'It stays the hour that it was caught. Whoever boils it has to know which hour he is pouring.' }],
    makers: [{
      id: id('dewGarden', 'still'), place: id('dewGarden'), who: 'yun', name: 'What Yunniang does with it',
      says: '“They catch it, and quarrel, and there it stands,” says Yunniang. “I thought that somebody ought to do something with it.” She has a small still in the shed behind the jars, made out of a kettle and a flute.',
      makes: [
        { what: 'spirit_grass_extract', n: 1, uses: [['spirit_grass', 6]], hours: 4 },
        { what: 'lotus_ink', n: 1, uses: [['dew_lotus', 4], ['pine_soot_inkstick', 1]], hours: 8 },
        { what: 'spirit_spring_water', n: 1, uses: [['dew_lotus', 8], ['medicine_jar', 1]], hours: 12, bond: 1 },
      ],
      done: 'It is in the cool at the back, with a label on it. She has written the hour on it, and beside the hour what sort of night it was.',
    }],
    people: {
      yun: {
        offers: [id('dewGarden', 'night')],
        works: [{ is: 'order', maker: id('dewGarden', 'still'), label: 'Have something made of dew' }, { is: 'gift', likes: ['honey_cake', 'lotus_seed_cake', 'mountain_plum'], says: 'She breaks it into four, for a house of three, and sets the fourth piece beside the cup that she does not drink from.' }],
        asks: [{ id: 'cup', ask: 'Ask about the cup from that evening', says: '“I tasted it. Only the edge. It was the evening that he left, with everything in it, the dust, and his mother’s onions. And do you know, there was no quarrel in it at all. I had always thought that there had been a quarrel.” She puts the lid back on. “So he really has only gone to look at the stair. I might go and fetch him.”', when: [{ knows: HOURS }, { bond: 'yun', of: 3 }] }],
      },
      da: { asks: [{ id: 'where', ask: 'What is above here, and what is below?', says: '“It is all one table, up here. Starsilver Rest is on it, to the west, and Cloudsaddle to the east, and you go neither up nor down to them. The cloud is below. In the evening it comes up, and then for a while we are below. It is the only time that my brother is ever higher than I am. He stands on a bucket.”' }] },
    },
    things: { nets: { works: [{ is: 'grow', as: 'row', crops: ['dewLotus', 'starlightDewGrass', 'snowLotus'], label: 'The bed under the last net' }] } },
    tasks: [{
      id: id('dewGarden', 'night'), title: 'A whole night of it', land: LAND, gives: { topic: HOURS }, when: { hours: [17, 21], done: [id('dewGarden', 'hour')] },
      asks: ['“You can tell them apart,” says Yunniang. “That is the tongue. Now come and be there while it happens.” She has set out four cups on a board, and two stools, and a blanket. “They will be asleep. They sleep loose and tight as well.”'],
      parts: [{ is: 'marks', inOrder: true, says: 'Stay up with her, and set out each cup in its hour.', marks: [
        { id: 'dusk', hours: [17, 21], says: 'Down in Starsilver somebody is frying. You hold the cup out from the edge of the net, and there it goes in: onions.' },
        { id: 'midnight', hours: [23, 2], says: 'Nothing moves. It does not fall, it is simply there, all over the net at once, as if it had been thought of. It is so cold that it hardly wants to be a drop.' },
        { id: 'fourth', hours: [3, 5], says: 'The bell. You see it before you hear it: it goes along all forty nets, and every drop shivers, and one of them lets go. That is the one you catch.' },
        { id: 'dawn', hours: [5, 8], says: 'The sun puts its edge on the wire, and you taste tin. So that is what it is. It is only the wire, waking up.' },
      ] }],
      end: 'Four cups. She does not label them. “You would know,” she says. The brothers come out by two doors, and each looks first at the other’s nets.',
    }],
  },

  // ---- Old Cloudsaddle
  {
    id: id('oldCloudsaddle'),
    topics: [{ id: DRYING, place: id('oldCloudsaddle'), name: 'How a cistern goes dry', says: 'It is not the year. It is a crack as wide as a finger, at the bottom, where nobody thinks of putting an ear.' }],
    people: {},
    things: { doors: { offers: [id('oldCloudsaddle', 'jars')] } },
    newThings: [
      { id: 'secondHouse', by: 'doors', name: 'The house with the open shutter', use: 'Climb in and look', text: [{ says: ['A table for six, scrubbed. A row of pegs, and a paler place on the wall under each, where six coats used to hang. Somebody has swept, and stood the broom in the corner with its head up, as one does when one is coming back.', 'The water jar is by the door. There is one ring on the inside of it, high up. They did not wait.'] }] },
      { id: 'ninthHouse', by: 'doors', name: 'The house with the cloth on the sill', use: 'Climb in and look', text: [{ says: ['The beds have been pushed together into the one room that has a stove. A cloth lies over the window sill, as stiff as a board. They had hung it out at night, and wrung it in the morning. You have seen forty of those, on strings.', 'The water jar has seven rings, each lower than the last. At the bottom it has been wiped dry with a finger.'] }, { says: ['The beds, the stove, the cloth on the sill. It was a good idea. It was only a very small cloth.', 'You know two brothers who would have a great deal to say about how it is hung.'], when: [{ did: id('dewGarden', 'nets') }] }] },
      { id: 'loomHouse', by: 'square', name: 'The house with the cradle', use: 'Climb in and look', text: [{ says: ['A cradle, turned over so that no dust should get into it. Beside it is a list on the wall, in charcoal: “Pot. Knife. Blanket. Her. Him. The other blanket.” All of it is crossed off but the last.', 'The other blanket is still there. The water jar has three rings.'] }] },
      { id: 'teacherHouse', by: 'doors', name: 'The room behind the sixteenth door', use: 'Sit down at his table', hidden: { until: [{ did: id('oldCloudsaddle', 'door') }], hint: 'The sixteenth door. It does not move. The nails are on the inside.' }, seat: 'It is his chair, and it faces the window with the rope. One can see quite a long way.', text: [{ says: ['A bed, made. Ninety-six nails bent straight again, in a cup. He had meant to be of use to somebody with them.', 'On the shelf are nine slates, washed, and on each a name in the corner, so that they would find their own. His water jar has eleven rings. The last of them is on the bottom.'] }] },
    ],
    newPeople: [{
      id: 'nine', by: 'board', name: 'Elder Xun', who: 'He was nine, and had it right.', look: 'oldMan', seen: [{ chose: id('oldCloudsaddle', 'door'), as: 'sum' }], comes: { oneIn: 3 }, hours: [8, 17],
      lines: [
        { says: 'I had thought that it would be larger. That is my desk. I can still get one knee under it.' },
        { says: 'I have told the others how it was. They were quiet, and then one of them said, “We sang, though.” And we did. He taught us that song on purpose. It is for counting, and there are ninety-six nails.', when: [{ met: 'nine', days: 1 }] },
        { says: 'He came the last day, down the rope at the back. He told us that the door was stuck. We all believed it. I believed it until this winter.', when: [{ met: 'nine', days: 2 }] },
      ],
      asks: [{ id: 'song', ask: 'Ask him for the song', says: 'He looks round, to see whether anybody is there. Then he sings it, quite softly, beating time on the desk. “One for the door and one for the floor.” At four he stops, and waits, and begins the next house. You notice that he is looking at the sixteen doors, and that it comes out.' }],
    }],
    changed: [{ id: 'openDoor', when: [{ chose: id('oldCloudsaddle', 'door'), as: 'sum' }], model: 'doorNoNails', by: 'doors' }],
    tasks: [{
      id: id('oldCloudsaddle', 'jars'), title: 'Who went first', land: LAND, gives: { topic: DRYING }, when: { realm: 2, done: [id('oldCloudsaddle', 'marks')] },
      keep: 'half a recipe, in a round hand',
      use: { is: 'show', to: `${LAND}:townCloudsaddle.pots`, says: 'Kitchen Sister Lao holds it up to the steam. “‘Bean cakes, without water,’” she reads. “‘Take the dew from three cloths.’ And then it is torn off.” She turns it over, as if the rest might be on the back. “My grandmother made that,” she says. “She never would tell us why she stood outside for it in the mornings.”' },
      asks: ['Four of the houses can be got into. In every one of them a water jar stands by the door, and on the inside of a jar the water leaves a ring for each week that it stood. The more rings, the longer they stayed.'],
      parts: [
        { is: 'marks', says: 'Look into the four jars.', marks: [
          at('house2', 'The house with the open shutter. One ring, near the top.'),
          at('house5', 'The house with the cradle. Three rings.'),
          at('house9', 'The house with the cloth on the sill. Seven rings, and the last has been wiped out with a finger.'),
          at('house16', 'The sixteenth, from the window at the back. You can just see down into it. Eleven rings, and the last one is on the bottom.'),
        ] },
        { is: 'solve', says: 'In what order did they go? Begin with the first.', turns: [{ id: 'cloth', label: 'The cloth on the sill' }, { id: 'shutter', label: 'The open shutter' }, { id: 'teacher', label: 'The sixteenth door' }, { id: 'cradle', label: 'The cradle' }], right: ['shutter', 'cradle', 'cloth', 'teacher'], wrong: 'You stand in the square and walk it through, house by house. It does not come out. Somebody would have had to leave before they were thirsty.' },
      ],
      end: 'So it went out house by house, like lamps, and the last one had four nails for each of the others. In the jar of the third you find a scrap of paper, stuck to the side. And you know now how it begins: not with an empty cistern, but with a ring that is a little lower than one would have thought.',
    }],
  },

  // ---- The Needle Roost
  {
    id: id('needleRoost'),
    beasts: [
      {
        id: id('needleRoost', 'watch'), place: id('needleRoost'), name: 'The lookout', kind: 'cloud crane', eats: ['stream_minnow', 'willow_perch', 'spirit_rice'], likes: 'willow_perch',
        says: [
          { of: 0, says: 'He looks at your hands. He goes on doing it when there is nothing in them.' },
          { of: 1, says: 'He looks at your hands, and then at your face, in that order. It has been quicker each time.' },
          { of: 2, says: 'He has turned his back to you, to look at the other side. It is the greatest politeness that a lookout has.' },
          { of: 3, says: 'When you come over the edge he says one short word, over his shoulder, and nobody up there lifts a head.' },
          { of: 4, says: 'He comes down from his needle and walks round you once. Then he stands beside you, and looks the same way as you, so that there are two of you doing it.' },
          { of: 5, says: 'He is asleep. He has put his head under his wing the moment that he saw who it was. It is your watch.' },
        ],
        does: { feed: 'He takes it by the tail, turns it round in the air, and swallows it with his eyes on the sky. He has never yet had a meal without working.', sit: 'You sit down at the foot of his needle and look out. Whatever he looks at, you look at. Mostly it is weather.' },
        gives: [{ of: 3, gain: { skill: 'beastTaming' } }],
      },
      {
        id: id('needleRoost', 'scar'), place: id('needleRoost'), name: 'The one with the bald line', kind: 'cloud crane', eats: ['stream_minnow', 'spirit_grass'], likes: 'stream_minnow',
        says: [
          { of: 0, says: 'She stands behind the others, on the side away from you. There is a line across her back as wide as an arrow, where nothing grows.' },
          { of: 1, says: 'She stands beside the others now. It is only half a step.' },
          { of: 2, says: 'She has come between you and the wind. You do not think that she meant to. You do not move.' },
          { of: 3, says: 'She lets you see the bald line. She has turned that side to you, and is looking very hard at something else.' },
          { of: 5, says: 'She has a nest this year, on the lowest ledge of all, where anybody might reach it. It is on your side.' },
        ],
        does: { feed: 'You lay it on the grass, and take your hand away, and then the rest of you. She waits until you have breathed out.', groom: 'You go along the line with one finger, a hand’s breadth above it. Then a finger’s breadth. That is all, for today.', sit: 'You sit there and want nothing. It is more difficult than it sounds. She can tell.' },
      },
    ],
    things: {
      lookout: { works: [{ is: 'care', beast: id('needleRoost', 'watch'), label: 'Keep him company' }] },
      edge: { offers: [id('needleRoost', 'down'), id('needleRoost', 'ring')] },
    },
    newThings: [
      { id: 'scarred', by: 'foot', name: 'The one behind the others', use: 'Stand where you are', works: [{ is: 'care', beast: id('needleRoost', 'scar'), when: [{ knows: LISTENING }], label: 'Let your hands go quiet' }], text: [
        { says: ['She is always the furthest. If you go a step to the left, so does somebody else, and she is behind them.', 'It is your hands. They are empty, and you have been careful, and they are still thinking about something. She was shot by somebody with careful hands.'] },
        { says: ['The hand is quiet first, and then the edge, and then the snow. You have learned that with a blade. You had not thought that it would work without one.', 'She has put her head out from behind the others.'], when: [{ knows: LISTENING }] },
      ] },
      { id: 'heights', by: 'foot', name: 'White marks on the needles', use: 'Look up along them', text: [{ says: ['Every needle has a white streak down it, and the streak begins where they sit. So one can read off who sleeps how high. The old ones are at the top. The lookout is lowest, just above you. Everybody else who lives in this land is on a level with your feet, or below.'] }] },
    ],
    changed: [{ id: 'lowNest', when: [{ bond: id('needleRoost', 'scar'), of: 5 }], model: 'craneNest', by: 'foot' }],
    tasks: [
      {
        id: id('needleRoost', 'down'), title: 'Something soft', land: LAND, again: true, when: { realm: 3, hours: [6, 11], done: [id('needleRoost', 'bow')] },
        asks: ['An old nest has slid, and hangs half over its ledge. They have begun to mend it, but there is not much up here to mend with. You could gather what lies about below, and lay it where somebody will find it. Not on the ledge. Nobody likes to have a thing done for them.'],
        parts: [{ is: 'marks', inOrder: true, holding: 'moss', marks: [
          { id: 'moss' },
          at('grass', 'Last year’s grass, dry and long. One of the young ones is watching how you choose.'),
          at('down', 'White down has blown together in a hollow. It weighs nothing, and is warm, as if somebody had only just got up from it.'),
          at('stone', 'You lay it all on the flat stone, and look at the weather, and walk away.'),
        ], spoilt: { near: 'You went too near the ledge with it. Nobody flew up. They only all stopped doing what they were doing. You take three steps back, and start again as somebody who is passing.' } }],
        end: 'When you look round from the edge the stone is bare. Up on the ledge a crane is putting a straw to one side, and then to the other, and then where it was at first.',
        later: { asks: ['There is another gap in the old nest. Moss, grass, down, and then the flat stone, and look at the weather.'], ends: ['They have taken the grass and left the moss. You will know another time.', 'One of the young ones has laid something on the stone for you. It is a pebble. It is the right size for a nest.', 'She has built your straw in crosswise, where one can see it from below.'] },
      },
      {
        id: id('needleRoost', 'ring'), title: 'Behind the young ones', land: LAND, again: true, when: { realm: 3, hours: [5, 19], done: [id('needleRoost', 'flight')] },
        asks: ['Every morning since they learned it, the young ones go round the ring: six needles, once round each, and back to the ledge. They are not training. They are only so pleased. Today the last of them looks back at you, and waits, and it is quite plain what for.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'needle1' }, { id: 'needle2' }, at('needle3', 'They go round this one upside down. You go round it as best you can.'), { id: 'needle4' }, { id: 'needle5' }, { id: 'needle6' }] }],
        end: 'You come in last, and they all move up. Behind the row the white one looks at how far out you are standing.',
        course: { by: 'time', tiers: [{ name: 'They waited for you', within: 100 }, { name: 'They did not have to wait', within: 65 }, { name: 'One of them had to hurry', within: 42, gives: { skill: 'beastTaming' } }] },
      },
    ],
  },

  // ---- The Apes' Winery
  {
    id: id('apesWinery'),
    beasts: [{
      id: id('apesWinery', 'oldHands'), place: id('apesWinery'), name: 'The vat keeper', kind: 'cliff ape', eats: ['mountain_plum', 'honey_cake', 'pale_honey'], likes: 'honey_cake',
      says: [
        { of: 0, says: 'He looks at your belt. He looks at the vats. He puts himself in between.' },
        { of: 1, says: 'He smells your sleeve, sneezes, and gives you back your arm.' },
        { of: 2, says: 'He has you hold his stick while he scratches. When you hand it back he counts the notches on it.' },
        { of: 3, says: 'He takes your hand, looks at it on both sides, and dips it into the third vat up to the wrist. It is purple. He holds his own beside it. Then he pats you on the head, rather hard.' },
        { of: 4, says: 'He is asleep against your shoulder. The young apes come, one after the other, to look at that, and go away on tiptoe.' },
        { of: 5, says: 'There is a tenth notch on the stick. It is a small one, and he has cut it slantwise, so that nobody shall take it for a vat.' },
      ],
      does: { feed: 'He breaks it in two, looks at the pieces, and gives you the smaller. He has very good manners, for somebody who is standing on your foot.', groom: 'You pick a twig out of the fur behind his ear. At once he sits down behind you and begins to go through your hair, thoroughly, for quite some time, and with every sign of disappointment.', sit: 'You sit beside him and look at the vats. One of them says something. He nods.' },
    }],
    ladders: [{
      id: id('apesWinery', 'log'), place: id('apesWinery'), name: 'The log over the first vat',
      says: 'A log lies across the first vat, and it has been trodden smooth. Two go out on it from the two ends. One of them comes back. Nobody is ever hurt, and everybody is purple. The apes have lined up already, in order of size, and are holding their places with one foot.',
      rungs: [
        { name: 'The one who laughs', who: 'A very small ape. He has begun laughing before he is on the log.', edge: 0.5, tell: 'He cannot keep still, and hops from one leg to the other, and laughs so much that he has to hold on to his own ear. He will be off by himself, if one gives him the time.', right: 'patience', wins: 'He laughs until he falls in. From inside the vat you can still hear him.', loses: 'You went at him, and he was not there, and the vat was.' },
        { name: 'The one who throws', who: 'Broad and cheerful, with a pear in each hand.', edge: 0.75, tell: 'He has stopped at his end, and is weighing the first pear in his hand. He has a good arm. He means to do it from there, and he needs three breaths for every throw.', right: 'speed', wins: 'You are in front of him before the second pear. He looks at it, and offers it to you, and steps off by himself.', loses: 'The second pear was the ripe one.' },
        { name: 'The one who runs', who: 'Long arms, and a look as if he had left something at your end.', edge: 1, tell: 'He goes back three steps, and one more, until his heels are over the end. His head is down. He is going to come all the way along in one go, and will not be able to stop.', right: 'guard', wins: 'You stand. He arrives. It is like being hit by a cupboard. Then the cupboard sits down, quite slowly, to one side.', loses: 'You stepped back to give yourself room. There was no more log there.' },
        { name: 'The one who leans', who: 'She is as wide as the log is long. The others have made room for her.', edge: 1.2, tell: 'She walks out to the middle, turns sideways, and leaves it at that. She is not going to do anything whatever. She has all day, and she knows how heavy she is.', right: 'force', wins: 'You put your shoulder to her and push, and nothing happens for a very long time. Then something does. The whole hollow goes quiet, and the vat is empty for a moment, because it is all in the air.', loses: 'You waited for her to begin. She yawned, and leaned.' , gives: { item: 'wine_plum_year' } },
      ],
      top: 'She helps you up out of the vat by the collar, or you help her. It has long since stopped mattering which. They all bang on the rims.',
    }],
    makers: [{
      id: id('apesWinery', 'ninthVat'), place: id('apesWinery'), name: 'What goes into the ninth vat',
      says: 'He moves off the lid. He holds out both hands, and shows you with his fingers how much of each he wants, and for how long. He has only ten fingers, and is not sober, but he has never yet been wrong.',
      makes: [
        { what: 'wine_plum_year', n: 2, uses: [['mountain_plum', 4], ['wine_yeast', 1], ['wine_jar', 1]], hours: 24 },
        { what: 'wine_pine_three', n: 2, uses: [['pine_resin', 4], ['wine_yeast', 1], ['wine_jar', 1]], hours: 72 },
        { what: 'moonshadow_wine', n: 1, uses: [['moonshadow_grass', 1], ['wine_yeast', 1], ['wine_jar', 1]], hours: 72 },
      ],
      done: 'He fishes the jar out of the vat by its string, holds it to his ear, and then to yours. It is humming. He drinks the first of it himself. It is a kind of tax.',
    }],
    things: {
      keeper: { works: [{ is: 'care', beast: id('apesWinery', 'oldHands'), label: 'Sit down with the vat keeper' }] },
      vats: { offers: [id('apesWinery', 'baskets')], works: [{ is: 'spar', ladder: id('apesWinery', 'log'), when: [{ did: id('apesWinery', 'fruit') }], label: 'Go out on the log' }] },
      ninth: { works: [{ is: 'order', maker: id('apesWinery', 'ninthVat'), when: [{ bond: id('apesWinery', 'oldHands'), of: 2 }], label: 'Hang a jar in the ninth vat' }, { is: 'leave', kind: 'jar', as: 'ledge', what: ['plum', 'pine'], label: 'The cool ledge behind it' }] },
      swing: { text: [{ says: ['There is a very small ape in it, and he screams at you. Most people would go away now, or scream. But he has only said where he is, and that there is room. You have read that one answers those two in the right order.', 'So you say first where you are. Then you sit down. It goes out over the first vat with both of you in it, and you find out which of the two it was. It was the whole idea.'], when: [{ knows: 'southernWilds:hallOfSharedBreath.speech' }] }] },
    },
    newThings: [{ id: 'plumTree', by: 'swing', name: 'The plum that leans over', use: 'Reach up', works: [{ is: 'raw', raw: 'mountainPlum', label: 'Pick what is yours to pick' }], text: [{ says: ['It leans out over the hollow, and is nobody’s. The apes have divided it up all the same. The lower branches are for short people. You are being shown, with a good deal of pointing, which those are.'] }] }],
    changed: [{ id: 'tenthCup', when: [{ bond: id('apesWinery', 'oldHands'), of: 3 }], model: 'stoneCupLarge', by: 'ninth' }],
    tasks: [{
      id: id('apesWinery', 'baskets'), title: 'One of the baskets is an ape', land: LAND, again: true, pay: { itemId: 'mountain_plum' }, when: { realm: 2, hours: [6, 19], done: [id('apesWinery', 'fruit')] },
      asks: ['Five baskets of fruit stand by the first vat, each with a cloth over it. The vat keeper holds up five fingers, and folds one down. Then he looks at the baskets, and breathes in through his nose. In one of them is somebody who ought not to be in there, and he has been eating.'],
      parts: [{ is: 'guess', says: 'Which one is it?', tries: 2, wrong: 'Pears. In one of the other baskets somebody is trying very hard not to make a noise, and does not manage it.', among: [
        { id: 'first', label: 'The first basket', tell: 'The cloth on the first goes up a little, and down a little. It does it twice while you look.' },
        { id: 'second', label: 'The second basket', tell: 'Nine wasps are sitting on the baskets. On the second there is not one.' },
        { id: 'third', label: 'The third basket', tell: 'Beside the third lies a pear core. While you are looking at it another one comes to lie next to it.' },
        { id: 'fourth', label: 'The fourth basket', tell: 'The fourth has a tail. It has noticed that, and is drawing it in, a finger at a time.' },
        { id: 'fifth', label: 'The fifth basket', tell: 'The fifth is the only one that has turned round to follow you.' },
      ] }],
      end: 'He comes out with a pear in each cheek, and holds up both hands to show that there is nothing in them. The vat keeper hits the basket with his stick, for form’s sake, and gives you a plum.',
      later: { asks: ['Five baskets, five cloths. The vat keeper folds down one finger, and sighs.'], ends: ['This time there were two in it. They had thought that it would halve the blame.', 'He has fallen asleep in there. You carry basket and all to the vat keeper, who puts the cloth back over him.', 'It was the vat keeper’s own grandson. He is given a talking to. It lasts for one word.'] },
    }],
  },

  // ---- The Leopard's Three Doors
  {
    id: id('leopardsThreeDoors'),
    eyes: [{
      id: id('leopardsThreeDoors', 'age'), place: id('leopardsThreeDoors'), name: 'How long ago',
      says: 'A sign does not say where she is. It says when. You go over the field with your nose a hand above the ground, and with the feeling that somebody is following it all with interest.',
      answers: [{ id: 'now', label: 'She has just gone by' }, { id: 'night', label: 'It was in the night' }, { id: 'old', label: 'It is days old' }],
      lots: [
        { id: 'curd', says: 'A print in the sand. Its edge is as sharp as cut bean curd, and one grain is on its way down.', right: 'now', why: 'Sand holds an edge for as long as it is let alone. A grain that is still rolling has not been let alone.' },
        { id: 'round', says: 'A print in the sand, shallow, with a soft edge. A beetle has walked through it from one side to the other, and has left its own.', right: 'old', why: 'Wind had rounded it, and then a beetle had the time to find it convenient.' },
        { id: 'frost', says: 'A print in the grass. All round it there is frost on the blades, and in it there is frost as well, but thinner.', right: 'night', why: 'The frost came after she did, and had not quite caught up by the morning.' },
        { id: 'grass', says: 'A print in the grass. The blades in it are lying down, and one of them, as you look, gets up.', right: 'now', why: 'Grass lies for about as long as one can hold one’s breath. You had better hold yours.' },
        { id: 'tuft', says: 'A tuft on the thorn. It stands straight out in the wind, white to the root, and there is no dust in it.', right: 'now', why: 'Hair that is new stands up. It has not heard yet that it has been left behind.' },
        { id: 'grey', says: 'A tuft on the thorn, grey, hanging down. A spider has made use of one end of it.', right: 'old', why: 'Spiders do not build on anything that might be fetched.' },
        { id: 'bone', says: 'A bone, clean, and quite dry. The ants have come, and have gone home again.', right: 'old', why: 'First she eats, then the crows, then the ants. When the ants have finished it is history.' },
        { id: 'hare', says: 'Half a hare, under a stone. It is cold, and stiff, and nobody has been at it but her.', right: 'night', why: 'Cold, and no crow yet: they get up with the sun, and the sun is not long up. She will be back for it.' },
        { id: 'stone', says: 'A flat stone in the shade. It is cold, and there is dew on it, except for one place as long as you are.', right: 'night', why: 'Dew falls in the small hours, and somebody had been lying there while it did.' },
        { id: 'warm', says: 'A flat stone in the shade. You lay your hand on it, and take it off again, and look behind you.', right: 'now', why: 'It was warm. You had understood that before you had thought of it, and that is just how it should be.' },
      ],
      ranks: ['Looks down', 'Looks down, and then up', 'Looks where she looks'],
    }],
    things: {
      field: { offers: [id('leopardsThreeDoors', 'across'), id('leopardsThreeDoors', 'road')], works: [{ is: 'judge', eye: id('leopardsThreeDoors', 'age'), label: 'Read the signs' }] },
      tally: { text: [{ says: ['The long row, the one white pebble, and since then a good many more beside it. She has begun to lay yours a paw’s width apart as well.', 'Someone has moved one of hers a little to the left, out of the row. It may have been wind. It looks like a point that was argued about, and given.'], when: [{ eye: id('leopardsThreeDoors', 'age'), of: 2 }, { did: id('leopardsThreeDoors', 'door') }] }] },
    },
    newThings: [{ id: 'lookoutRock', by: 'field', name: 'The rock that is the right shape', use: 'Lie down on it', seat: 'You lie on your stomach. The rock is a little hollow just where you would want it to be, and there is hair in the hollow.', hidden: { until: [{ eye: id('leopardsThreeDoors', 'age'), of: 2 }], hint: 'One of these rocks is a bad place to stand. You cannot say which, and it makes you walk faster.' }, text: [{ says: ['From here one sees all three doors, the whole field, the shepherds’ road, and the spot where you generally tie your shoe.', 'So this is where she keeps the count.'] }] }],
    changed: [{ id: 'sheepRoad', when: [{ did: id('leopardsThreeDoors', 'road') }], model: 'wayMark', by: 'field' }],
    tasks: [
      {
        id: id('leopardsThreeDoors', 'across'), title: 'Across, and unseen', land: LAND, again: true, when: { realm: 3, hours: [6, 20], done: [id('leopardsThreeDoors', 'signs')] },
        asks: ['From the thorn to the hollow there are seven stones that one can lie behind. She is at home, in one door or another, and she is awake. You can see how far you get before an ear goes up. She will not do anything. She will only know.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'thorn' }, { id: 'stone1' }, { id: 'stone2' }, at('stone3', 'Halfway. You become aware of how loud a sleeve is.'), { id: 'stone4' }, { id: 'stone5' }, at('stone6', 'A lark goes up right beside you. You think at it, as hard as you can, that it should be quiet.'), { id: 'hollow' }], spoilt: { seen: 'High up on the rock there is an ear, and it is turned your way. You stand up, and brush off your knees, and bow slightly. It seems the thing to do.' } }],
        end: 'You lie in the hollow with your chin on the sand. There is a pebble in front of your nose. It is a white one, and it was not there when you began.',
        course: { by: 'marks', tiers: [{ name: 'As far as the second stone', marks: 3 }, { name: 'Halfway, and still nobody', marks: 5 }, { name: 'She had to look twice', marks: 8 }] },
      },
      {
        id: id('leopardsThreeDoors', 'road'), title: 'Which way the sheep should go', land: LAND, when: { realm: 3, hours: [7, 19], done: [id('leopardsThreeDoors', 'door')] },
        asks: ['The shepherds of Seaward go round by the other road, and it costs them half a day each way. “If somebody knew where she looks,” one of them says, from a good distance, “and, what is more, where she does not.” He has a flute, and forty sheep, who are all looking at you.'],
        parts: [
          { is: 'marks', says: 'Look at it from her side.', marks: [
            at('high', 'From the cliff one sees the short road, all of it. She lies here in the mornings. There is a worn place for the chin.'),
            at('bones', 'Hares, and more hares, and one very old boot. There is not a sheep’s bone anywhere on this side.'),
            at('smell', 'By the short road the grass is long, and nothing has eaten it for years. It smells of thyme.'),
          ] },
          { is: 'choose', says: 'So she sees them go by, twice a year, and has never touched one. What do you tell them?', options: [
            { id: 'noon', label: 'The short road, but at noon', says: '“At noon she is in the hollow with her back to you,” you say. They go by at noon, on their toes, forty sheep and all. On the cliff an ear goes round after them like a flower.' },
            { id: 'bell', label: 'The short road, with a bell', says: '“She only minds being surprised,” you say. They hang a bell on the first sheep. On the second day she comes out and lies on the cliff to listen to it.' },
            { id: 'stay', label: 'The long road. It is her field', says: '“It is half a day,” says the shepherd. He looks at the three doors, and then at his own house, far off, with its one. “Well,” he says. “She does not come through our kitchen either.”' },
          ] },
        ],
        end: 'They set up a stone at the fork, so that it need not be asked again. The next morning there is a pebble lying on it, a white one, right in the middle.',
      },
    ],
  },

  // ---- The Nine Gaps
  {
    id: id('nineGaps'),
    topics: [{ id: WIND, place: id('nineGaps'), name: 'How a mountain wind turns', says: 'It comes back round the second corner, never the first. So one has just about the time to be wrong.' }],
    contests: [{
      id: id('nineGaps', 'ribbons'), place: id('nineGaps'), name: 'The day of the ribbons', on: { every: 18, day: 9 }, by: { course: id('nineGaps', 'line') },
      says: 'Every eighteenth day whoever has been practising comes, and does the first six in front of the others. Shuo ties a ribbon to the flag that each of them did best. “Anybody can be good at six flags,” he says. “I want to see at which one you were enjoying yourself.”',
      turns: [
        { says: 'You may choose when you go. The wind sock by the hut hangs straight down, and has done so for some time.', options: [
          { id: 'first', label: 'At once, while it is still', by: 10, says: 'It holds as far as the fifth. You feel it wake up under your heel as you leave.' },
          { id: 'wait', label: 'Last, when I have seen the others', by: 4, says: 'You have seen eleven ways of doing it, and have to forget all of them on the start platform.' },
          { id: 'gust', label: 'In the middle of a gust', by: -5, says: 'It was a gust that was going somewhere else.' },
        ] },
        { says: 'Between the third and the fourth it turns on you. What do you do?', options: [
          { id: 'fight', label: 'Push against it', by: -6, says: 'It is much larger than you, and has been doing this for longer.' },
          { id: 'second', label: 'Wait for the second corner', by: 14, says: 'It goes past, and round, and there it comes back, and carries you to the fourth like a parcel.' },
          { id: 'low', label: 'Go low', by: 6, says: 'You take the flag with your toes. Somebody below in the straw applauds, from close by.' },
        ] },
      ],
      rivals: [
        { name: 'A boy from Pinegate', strength: 20, says: 'He asks everybody whether they saw the third.' },
        { name: 'Left, of the sawyer twins', strength: 35, says: 'He is very steady, but at every flag he looks round for his brother.' },
        { name: 'A nun with her sleeves tied up', strength: 52, says: 'She has a style that nobody has ever seen before. It involves a hum.' },
        { name: 'A disciple of the kite people', strength: 68, says: 'He lands late every time, on purpose, for the look of it.' },
        { name: 'Instructor Shuo', strength: 80, says: 'He has never yet got through his own day without falling into one of them. He goes in head first, so as to show how.' },
      ],
      won: 'He ties the ribbon, looks at it, and ties it again, higher up. “There,” he says. “You were laughing, at the fifth. I do not suppose that you noticed.”',
      placed: 'Your ribbon hangs on the flag where you were best. It is not the one that you would have thought.',
      last: '“That was the finest fall of the day,” says Shuo, and he has seen a good many, and been in some. There is a separate ribbon for that. It is made of straw.',
    }],
    people: { shuo: {
      offers: [id('nineGaps', 'line'), id('nineGaps', 'sixth'), id('nineGaps', 'long')],
      works: [{ is: 'contest', contest: id('nineGaps', 'ribbons'), label: 'Fly on the day of the ribbons' }],
      asks: [
        { id: 'turn', ask: 'Ask about the wind at the seventh', says: '“You have got it! It comes back round the second corner. I had been waiting for it at the first for thirty years.” He walks up and down. “So it is not me at all,” he says. Then he stands still. “No,” he says. “It is still me. But now I know where.”', when: [{ knows: WIND }] },
        { id: 'where', ask: 'What is above here, and what is below?', says: '“These nine tops are on one level with Pinegate, and with everything else on the table. What is above you are the three pagodas without a bridge. What is below you is straw. After that, if you miss the straw, comes the river flat, a hundred metres down. Nobody has missed the straw. It is very good straw.”' },
      ],
    } },
    things: { board: { works: [{ is: 'records', courses: [id('nineGaps', 'line'), id('needleRoost', 'ring')], label: 'Look for your own ribbon' }] } },
    changed: [{ id: 'yourRibbon', when: [{ course: id('nineGaps', 'line'), tier: 2 }], model: 'ribbonBlue', by: 'board' }, { id: 'tenthFlag', when: [{ did: id('nineGaps', 'long') }], model: 'racePennantRed', by: 'board' }],
    tasks: [
      {
        id: id('nineGaps', 'line'), title: 'As far as you get', land: LAND, again: true, when: { realm: 2, hours: [6, 18], done: [id('nineGaps', 'straw')] },
        asks: ['“There is no hurry in this one,” says Shuo. “Nobody looks at a glass. You go from flag to flag until you are lying in straw, and then we both know how far you get. Tomorrow you may get further. I have been at the seventh for thirty years, and I look forward to it every morning.”'],
        parts: [{ is: 'marks', inOrder: true, marks: ['flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6'].map((x): Mark => ({ id: x })).concat([at('flag7', 'It pushes you, and lets go, and goes off round the corner. You wait. It comes back.'), { id: 'flag8' }, { id: 'flag9' }]), spoilt: { fell: 'Straw. “That one I know!” calls Shuo. “I was in there on washing day!”' } }],
        end: 'You are on the ninth. You look round for something to be proud on, and there is an outline of a chair, crossed out.',
        course: { by: 'marks', tiers: [{ name: 'Three, and still upright', marks: 3 }, { name: 'The first six', marks: 6, gives: { topic: WIND } }, { name: 'Past the seventh', marks: 7 }, { name: 'All nine', marks: 9 }] },
      },
      {
        id: id('nineGaps', 'sixth'), title: 'The boy from Pinegate', land: LAND, when: { realm: 2, hours: [6, 18], done: [id('nineGaps', 'six')] },
        asks: ['A boy from Pinegate is sitting on the start platform with his arms round his knees. He came up at breakfast. It is no longer breakfast. “I can show him how one falls,” says Shuo, quite low. “That is not what he wants to know. He wants to know what one does when one is standing there. I have forgotten that. You have not, or not so long ago.”'],
        parts: [
          { is: 'choose', says: 'You sit down beside him, and let your legs hang over. He looks at them. “Were you frightened?” he says.', options: [
            { id: 'yes', label: 'Yes', says: '“Oh,” he says. He thinks about it for some time. One of his arms has come away from his knees. “And then you did it frightened,” he says.' },
            { id: 'straw', label: 'I still look for the straw first', says: 'He leans over and looks for the straw. It is there. It is there under every one of them. He counts, and it comes to nine.' },
            { id: 'whose', label: 'Whose idea was it that you should come?', says: '“Mine,” he says, and hears himself say it. It is a while before he goes on. “My brother said that I would not.” Then he says, “But it was mine before that.”' },
          ] },
          { is: 'marks', inOrder: true, says: 'Go in front of him, and at each flag wait until he is there.', marks: [
            { id: 'flag1' }, at('flag2', 'He lands beside you with both hands on your sleeve. He leaves one of them there.', 6), at('flag3', '“That was a bee,” he says. You both let it go by.', 6),
            at('flag4', 'You turn round, and he has already jumped.', 4), at('flag5', 'He takes the hand off your sleeve, to scratch his nose. It does not come back.', 4), at('flag6', 'He gets there before you. You could not swear that you had hurried.', 4),
          ], spoilt: { fell: 'Straw. You dig yourself out, and he is hanging over the edge above you with a face like the moon. “Are you all right?” he shouts. “It IS good straw!” He has never been less afraid in his life. Begin again from the first.' } },
        ],
        end: 'He does not bow. He looks back over the six tops, and then at you, and then he goes all the way back again, alone, because his bag is there. Shuo has his hand over his eyes. “Tell me when he is across,” he says. “Which one did he enjoy?”',
      },
      {
        id: id('nineGaps', 'long'), title: 'The tenth flag', land: LAND, when: { realm: 4, hours: [6, 18], done: [id('nineGaps', 'nine')] },
        asks: ['“There ought to be a tenth,” says Instructor Shuo. He has been sewing. It is red, and the seams are very bad. “It is not for my school. Whoever has the nine wants to be told that it is over, and I do not like to say that to anybody. So I need somebody to hang it up who sees further than I do. My flag, your place.”'],
        parts: [
          { is: 'marks', inOrder: true, says: 'Fly out past the ninth with the pole on your back, and look at what there is.', holding: 'pole', marks: [
            at('flag9', 'From the ninth you see three things: a needle of rock out in the sea of cloud, the underside of the seventh, and the start.'),
            at('farRock', 'The needle. It is as wide as a table. Nobody has ever stood here. There is a thrush’s nest on it, so that is not quite so.', 8),
            at('under7', 'Under the seventh, where the wind goes when it has pushed somebody off. In here it is perfectly still. It is where it lives.', 8),
            at('start', 'And the start platform, with the bench on it, and a man who is pretending to shake out a net.'),
          ], spoilt: { fell: 'The pole wanted to go left. There is straw in the flag, and flag in the straw. “It was a good place!” shouts Shuo. “It was only not there!”' } },
          { is: 'choose', says: 'You have the pole in your hand. Where does it go?', options: [
            { id: 'far', label: 'Out on the needle of rock', says: 'You put it two hands away from the nest. From the ninth it is so small that one has to want it. The thrush comes back, and sits on the pole, and then it looks as if it had been put there for her.' },
            { id: 'under', label: 'Under the seventh, where it is still', says: 'It hangs quite straight down. Nobody will ever see it who has not been thrown there. Then they will be lying in the wind’s own room, and find that somebody has been here before them, and left a light on.' },
            { id: 'start', label: 'By the bench at the start', says: 'You plant it at his elbow. So whoever has done all nine has to come back to where they began, and sit down beside the next one. Shuo looks up at it for a long time.' },
          ] },
        ],
        end: 'On the board of ribbons there is a tenth nail that evening. It is empty. “That one is not for counting,” says Shuo. “I only want to see who asks.”',
      },
    ],
  },

  // ---- The Star Needle
  {
    id: id('starNeedle'),
    topics: [{ id: STARS, place: id('starNeedle'), name: 'The names of the turning stars', says: 'Seven that a pilot steers by, and one that only looks like them. The one that only looks like them is the prettiest.' }],
    grounds: [{
      id: id('starNeedle', 'roof'), place: id('starNeedle'), name: 'On your back on the roof', dao: 'constellation', kind: 'stars',
      says: 'One lies down, because the neck gives out. After that there is no up any more. There is only out, and you are looking over the edge into it with your back against the wall.',
      depths: [
        { name: 'A great many', minutes: 5, hint: 'Lie down. Blow out the lantern first.', says: 'There are a great many of them. You had known that. You had not known that it would be so quiet about it.' },
        { name: 'That they turn', minutes: 10, when: [{ knows: STARS }], hint: 'They all look alike to you, and so you cannot see which of them has moved. Learn their names first. She will teach them, if one holds the ring.', says: 'You pick one, by its name, and lay it on the corner of the chimney. You look at it. It does not move. Then it is not on the corner of the chimney.' },
        { name: 'That it is you', minutes: 15, when: [{ realm: 4 }, { did: id('starNeedle', 'missing') }], hint: 'You have not looked for the one that is not there. She still has a clean space on her chart for it.', says: 'It is not they who turn. It goes through you from the feet to the hair. The whole needle is going round, with the house on it, and the soup, and an old woman, who has known it since she was a girl and holds on to her cup.' },
        { name: 'The one that is not there', minutes: 25, when: [{ realm: 5 }, { did: id('starNeedle', 'sixty') }], hint: 'There is something in her old charts that belongs to this. She has kept every one of them.', says: 'You no longer look for it. You look at the place where it is not, and are as sure of it as of all the rest. That, it seems to you, is most of what there is to be known about stars.' },
      ],
    }],
    rides: [{
      id: id('starNeedle', 'soup'), place: id('starNeedle'), name: 'The soup basket, going back', by: 'basket', fare: 0, hours: [18, 6],
      says: 'The pot goes home when it is empty. She has washed it, which, she says, is more than most people do.',
      stops: [{ place: id('stillrainMonastery'), name: 'Stillrain Monastery, far below you' }],
      talk: ['You sit in the basket with an empty pot on your knees, and the stars go up past you one after the other.', 'Behind you somebody calls, “Tell them, less salt!” When you look round there is only the dark, and it has said it.', 'The cloud comes up like a floor. For a moment you put out a foot.'],
    }],
    people: { yin: {
      offers: [id('starNeedle', 'turning')],
      works: [{ is: 'gift', likes: ['pine_soot_inkstick', 'honeyed_rice', 'boat_lantern', 'mountain_plum'], says: 'She holds it at arm’s length, and then nearer, and then at arm’s length. “It is a thing,” she says. “It is not a question. How nice.”' }],
      asks: [{ id: 'below', ask: 'What can one see from up here?', says: '“Everything, and all of it is below you. That is the monks, by the wall. The string of small ones is Cloudsaddle going to bed. Right down there, where you would say that it is a star which has fallen into the sea, that is a man called Gao, and he has forgotten to blow out his lamp again. There is nothing above you but my work.”' }],
    } },
    things: { roof: { works: [{ is: 'dwell', ground: id('starNeedle', 'roof'), label: 'Lie down, and look' }] } },
    newThings: [
      { id: 'ring', by: 'yin', name: 'The sighting ring', use: 'Look through it', works: [{ is: 'bench', craft: 'divination', label: 'Work at her table' }, { is: 'dwell', ground: id('starNeedle', 'roof'), label: 'Look for as long as it takes' }], text: [{ says: ['Brass, as wide as two arms, with a groove worn into it at the place where her chin goes. It turns on a pin, and will turn for a baby or a bee.', 'Look through it by day, and you see a round piece of day.'] }] },
      { id: 'oldCharts', by: 'chart', name: 'Sixty years of the Rooftop', use: 'Lay them side by side', hidden: { until: [{ did: id('starNeedle', 'missing') }, { sense: 180 }], hint: 'A chest with sixty rolls in it. You can feel that they do not all agree. You cannot feel yet about what.' }, offers: [id('starNeedle', 'sixty')], text: [
        { says: ['One roll for every autumn, tied up with whatever was at hand: string, a hair ribbon, the cord of a dressing gown. On sixty of them are three dots, where this year there were two.'] },
        { says: ['Sixty rolls, back in their chest. On top lies one that is older than the rest, and beside it a magnifying glass. She has not put that away.'], when: [{ did: id('starNeedle', 'sixty') }] },
      ] },
      { id: 'soupHook', by: 'note', name: 'A hook with a rope to it', use: 'Look down along the rope', works: [{ is: 'ride', line: id('starNeedle', 'soup'), label: 'Go down with the empty pot' }], text: [{ says: ['The rope goes down from it into the cloud, towards the monastery. “Soup,” it says beside the hook, and an arrow up. “Pot,” and an arrow down. There is no arrow for people.'] }] },
    ],
    tasks: [
      {
        id: id('starNeedle', 'turning'), title: 'Seven, and one that looks like it', land: LAND, gives: { topic: STARS }, when: { realm: 3, hours: [20, 4], sky: ['clear'], done: [id('starNeedle', 'ring')] },
        asks: ['“Seven,” says Watcher Yin. “Any pilot can say them. He says them as one says the names of one’s children, fast, and always in the order in which they came. Bring the ring round on to each. And do not let yourself be spoken to by the pretty one.”'],
        parts: [
          { is: 'solve', says: '“The Ox is up first, he always is. Then the Girl, who follows him about. Then Emptiness, then the Rooftop, the Encampment and the Wall. And last the Legs, because one gets up on them. Something bright will be hanging next to the Girl. Leave it hanging.”', turns: [
            { id: 'rooftop', label: 'The Rooftop' }, { id: 'girl', label: 'The Girl' }, { id: 'bright', label: 'The bright one beside her' }, { id: 'wall', label: 'The Wall' }, { id: 'ox', label: 'The Ox' }, { id: 'legs', label: 'The Legs' }, { id: 'empty', label: 'Emptiness' }, { id: 'camp', label: 'The Encampment' },
          ], right: ['ox', 'girl', 'empty', 'rooftop', 'camp', 'wall', 'legs'], wrong: '“And there we have a shipwreck,” she says. “Quite a small one. From the Ox.”' },
          { is: 'marks', says: 'Now without her. Bring the ring round, and wait until they have moved on by the width of it.', inOrder: true, marks: [{ id: 'ring' }, at('moved', 'All seven have moved, like people in a boat. So has the bright one, but the other way.', 40)], spoilt: { left: '“It takes as long as it takes,” she says. “That is what is so restful about it.” Take hold again.' } },
        ],
        end: '“That one wanders,” she says. “It has put more ships on the rocks than all the fog there is. I am very fond of it. But I should not go anywhere by it.”',
      },
      {
        id: id('starNeedle', 'sixty'), title: 'Sixty years, side by side', land: LAND, when: { realm: 4, hours: [20, 4], done: [id('starNeedle', 'missing')] },
        asks: ['“I have drawn three every autumn,” says Watcher Yin, “and every autumn I must have seen two. So either there was nobody in the way, or I drew what I had been taught. I should like to know which. I should also like not to know it. You do it. I shall make the soup hot.”'],
        parts: [
          { is: 'marks', says: 'Lay the rolls out along the roof, with a cup on each.', inOrder: true, marks: [
            at('first', 'The first is a girl’s. Three dots, and the third has been pressed so hard that it goes through the paper.'),
            at('twenty', 'Year twenty. Three dots. The third is a little larger than the others, as one writes a word that one is not sure how to spell.'),
            at('forty', 'Year forty. Three. Beside the third there is a tiny question mark. It has been scratched out again.'),
            at('teacher', 'Under them all lies one of her teacher’s. Three dots. You hold it against the lamp. Under the third the paper has been scraped thin, with a knife, very neatly.'),
          ] },
          { is: 'choose', says: 'So he had not seen it either, and she has caught it from him, as one catches a way of holding the spoon. She stands behind you with two bowls. “Well?” she says.', options: [
            { id: 'both', label: 'You both knew that it was there', says: '“That is one way of putting it,” she says. She sets down the bowls. “It was. That is what is so annoying about him.”' },
            { id: 'scraped', label: 'Show her the scraped place', says: 'She holds it up to the lamp for a long time. “He used to say that he had never made a mistake,” she says. “And I was frightened of him for eleven years.” And she begins to laugh.' },
            { id: 'nothing', label: 'Say that the soup is getting cold', says: 'She looks at the rolls, and at the cups that are on them, and at you. “So it is,” she says. She has seen it already. She had only wanted somebody else to have been here.' },
          ] },
        ],
        end: 'She does not put it right on any of them. But on this year’s, beside the third dot, she writes the hour at which it came out over his shoulder, and how long it stayed. “That one I have seen,” she says.',
      },
    ],
  },

  // ---- The Cloudfall
  {
    id: id('cloudfall'),
    grounds: [{
      id: id('cloudfall', 'inside'), place: id('cloudfall'), name: 'Where it goes over', dao: 'cloud', kind: 'element',
      says: 'You sit down on the flat stone, a step from the edge. It comes from behind, goes round you on both sides, and is gone. It does this as if it had never done anything else, and had not made up its mind to do it now.',
      depths: [
        { name: 'That it is wet', minutes: 5, hint: 'Sit down where it comes over.', says: 'It is wet, and cold, and in your collar. That has to be got over first. It takes everybody about as long.' },
        { name: 'That it does not fall', minutes: 10, when: [{ did: id('cloudfall', 'stand') }], hint: 'You are sitting beside it. One day, when it is full, you will have to go and stand in it.', says: 'It does not fall. You have only thought so because you would have. It goes to where it is lower, as somebody sits down.' },
        { name: 'The noise that is not there', minutes: 15, when: [{ knows: FALLING }], hint: 'Something here troubles you, and it is not the wet. You keep waiting for the crash. There are people in Frostpeak who stand under water that does make a noise. They would know what to do about one that does not.', says: 'The weight was never the difficulty. Under the water it was the noise, and here it is that there is none. You stop waiting for it. It has been arriving the whole time.' },
        { name: 'Which one is staying', minutes: 25, when: [{ realm: 5 }, { knows: BACKS }], hint: 'It is all one white to you. In Stillrain there is somebody who has written down what they look like from behind.', says: 'You can tell them apart now, as they come. That one is going down to the sea, to be of use. That one will be back. This one has sat down beside you, and is not going anywhere, and you had not noticed how long it has been there.' },
      ],
    }],
    people: {
      zhen: { asks: [{ id: 'flat', ask: 'Tell her how to know when it will be full', says: '“Flat on top? And then it stays?” She thinks it over. “My knees do not go into such detail,” she says. She turns to Uncle Bo. “We might come two times in three!” she says. Uncle Bo looks as if somebody had taken away his chair. “But on the other days,” he says, “you always tell me where it would be.” She pats his hand. They will go on coming one day in three.', when: [{ knows: BACKS }] }] },
      cai: { asks: [{ id: 'where', ask: 'What is below here, and what above?', says: '“Below, that is my house, there, with the blue shutters. Eighty metres, and I had to go round by the lift to be able to spit on it. I have not done so. Above you there is thirty metres of hill, and then it is flat, and that is where all of the others are. People say ‘up here’. This is not up. This is the top stair of the cellar.”' }] },
    },
    things: { stone: { works: [{ is: 'dwell', ground: id('cloudfall', 'inside'), label: 'Let it go by on both sides' }] }, edge: { offers: [id('cloudfall', 'sheet'), id('cloudfall', 'gate')] } },
    changed: [{ id: 'gateShut', when: [{ did: id('cloudfall', 'gate') }], model: 'fenceBamboo', by: 'edge' }],
    tasks: [
      {
        id: id('cloudfall', 'sheet'), title: 'A sheet of it', land: LAND, again: true, pay: { itemId: 'cloud_paper' }, when: { realm: 3, hours: [5, 10], every: { days: 3, on: 2 }, done: [id('cloudfall', 'ledge')] },
        asks: ['Where it ran thinnest last night it has dried on the rock, and has forgotten to go on being a cloud. It lies there in sheets, white, and as thin as the skin on milk. The sun is on its way. One has to get a finger under it before the sun does.'],
        parts: [{ is: 'marks', inOrder: true, within: 60, marks: [{ id: 'corner' }, { id: 'edge1' }, { id: 'edge2' }, { id: 'roll' }], spoilt: { tore: 'It tore, and both halves remembered at once what they were. There is another, further along.' } }],
        end: 'You have it, rolled up in your sleeve. On the rock there is a clean square, as where a picture has hung.',
        later: { asks: ['It has left its sheets on the rock again. The sun has got as far as the first of them.'], ends: ['There is a drop inside it, flattened, like a flower in a book.', 'You hold it up. One can see through it to the sea, and the sea looks better for it.', 'A gull had gone to sleep on one of them. You took the one beside it.'] },
      },
      {
        id: id('cloudfall', 'gate'), title: 'And shut the gate after you', land: LAND, when: { realm: 3, hours: [5, 12], every: { days: 3, on: 2 }, done: [id('cloudfall', 'ledge')] },
        asks: ['The voice is still lying there, by the ledge: “And shut the gate after you.” This morning there are others beside it. A cloud picks up whatever is left standing about. If one listened to them all, one might find out whose they are.'],
        parts: [
          { is: 'marks', says: 'Put your ear to the places that are still wet.', marks: [
            at('wet1', '“No, leave it, I will do it,” says a man, from quite close by. “You have got the child.”'),
            at('wet2', '“It is only as far as the edge,” says a woman. “I want to see it once. I shall be back before the milk has turned.”'),
            at('wet3', 'A child: “Is it soft?” And the woman, laughing: “I will tell you.”'),
          ] },
          { is: 'marks', nextDay: true, inOrder: true, says: 'They were on their way from Seaward. Look for a gate.', marks: [
            at('gate', 'By the last field of Seaward there is a gate, and it is standing open. Grass has grown up through it. It has been open for a long time.'),
            at('house', 'An old man sits by the house behind it. “My mother said that I was to shut it after me,” he says, “and I forgot. Then she was not there to ask whether it still mattered.”'),
          ] },
          { is: 'choose', says: 'He was the child. He looks at the gate, and then at your sleeve, which is still wet. What do you say?', options: [
            { id: 'laughing', label: 'She was laughing', says: '“Yes,” he says, after some time. “She would have been.” He had not known that anybody could still have that.' },
            { id: 'soft', label: 'It is soft', says: 'He opens his mouth and shuts it again. “She said that she would tell me,” he says. He counts on his fingers. “Sixty-eight years,” he says. “Well. She has always been late.”' },
            { id: 'come', label: 'Take him to hear it', says: 'It takes the whole of the morning, and he will not be carried. He kneels down on the wet rock with his good ear. You go and look at the sea until he has finished.' },
          ] },
        ],
        end: 'In the evening he gets up, goes down to the last field, and shuts the gate. He has to pull out some grass for it. He tries the latch twice.',
      },
    ],
  },

  // ---- The Field of Empty Robes
  {
    id: id('fieldOfEmptyRobes'),
    topics: [{ id: HEMS, place: id('fieldOfEmptyRobes'), name: 'What a hem says', says: 'People sew into the hem what they do not say at the door. It is always on the left, where the hand goes when one is nervous.' }],
    people: { ying: {
      offers: [id('fieldOfEmptyRobes', 'names')],
      works: [{ is: 'gift', likes: ['spirit_thread', 'beeswax', 'steamed_spirit_rice'], says: 'She takes it over to the bench, and lays it down at the place where one lays things when somebody is expected. Then she cuts it in two.' }],
      asks: [
        { id: 'slips', ask: 'Ask whether anybody has come for them', says: '“Four, since there are names on the poles. One brought a brush, and did his shoulders. One only wanted to know which way he was facing. I said, the stair. She said, yes, that will be him.” She threads the needle. “None of them wanted to take one away. I had been a little afraid of that, and I had been a little afraid that they would not.”', when: [{ did: id('fieldOfEmptyRobes', 'names') }] },
        { id: 'where', ask: 'What is above here, and what is below?', says: '“The stair is above, and they all look at it, so you cannot miss which way that is. Lowcloud is straight below, by the lift. The Ledges are on a level with us, to the west. That is where he used to walk.”' },
      ],
    } },
    newThings: [
      { id: 'robe12', by: 'rows', name: 'Number twelve', use: 'Look at it closely', text: [{ says: ['Undyed wool, felted at the shoulders by a strap. The right cuff is burnt in a row of small round holes, as from sparks. The left hem has been sewn with wire.', 'It smells of iron still, on a wet day.'] }, { says: ['Tie Dalang, smith, of Ramstone. His slip is on the pole. The wire in the hem was so that it would hang straight. He could not bear a thing that did not hang straight.'], when: [{ did: id('fieldOfEmptyRobes', 'names') }] }] },
      { id: 'robe33', by: 'rows', name: 'Number thirty-three', use: 'Look at it closely', text: [{ says: ['Good black cotton, shiny at the right elbow and nowhere else. There is ink along the edge of the sleeve, and somebody has tried to wash it out, and has made it larger.', 'Inside the left hem runs a line of very small letters. It is a table of nine times nine, and there is a mistake in the sevens.'] }, { says: ['Wen Boyan, schoolmaster, of Cloudsaddle. His slip is on the pole. Somebody has put the sevens right since, with a pin.'], when: [{ did: id('fieldOfEmptyRobes', 'names') }] }] },
      { id: 'robe58', by: 'bench', name: 'Number fifty-eight', use: 'Look at it closely', text: [{ says: ['A blue apron, cut open and made into a robe by somebody who was in a hurry, or sad, or both. The seams are the seams of a sack.', 'In the pocket, which has been sewn shut, one can feel seven small hard things. They are beans.'] }, { says: ['Lu Sannian, cook, of Pinegate. Her slip is on the pole. The beans are still in there. She had meant to plant them at the top, says the entry, “to see whether they would”.'], when: [{ did: id('fieldOfEmptyRobes', 'names') }] }] },
      { id: 'robe70', by: 'bench', name: 'Number seventy', use: 'Look at it closely', text: [{ says: ['Silk, with a crane on the back. It has been let out at the waist and taken in again, and let out. On the shoulder is a darn in a shape that you know, a small square, turned on its corner. They darn like that by the sea, where it is done on nets.'] }, { says: ['Hai Ruo, net maker’s son, of Lowcloud Landing. His slip is on the pole. It had been his grandfather’s, and his father’s. It has been up there three times, and got to the top with him.'], when: [{ did: id('fieldOfEmptyRobes', 'names') }] }] },
    ],
    newPeople: [{
      id: 'sister', by: 'rows', name: 'A woman with a clothes brush', who: 'She is standing in front of number thirty-three.', look: 'oldWoman', seen: [{ did: id('fieldOfEmptyRobes', 'names') }], comes: { oneIn: 4 }, hours: [8, 17],
      lines: [
        { says: 'It was the sevens, was it not? He never could do them. He did his whole life with a mistake in the sevens, and forty children have got it from him, and they are all grown up, and it does no harm.' },
        { says: 'I do his shoulders, and then I do the ones on either side as well. One cannot just do the one. It looks so pointed.', when: [{ met: 'sister', days: 1 }] },
      ],
    }],
    changed: [{ id: 'nameSlips', when: [{ did: id('fieldOfEmptyRobes', 'names') }], model: 'poleSlips', by: 'rows' }],
    tasks: [{
      id: id('fieldOfEmptyRobes', 'names'), title: 'Four of the ninety', land: LAND, gives: { topic: HEMS }, when: { realm: 4, hours: [8, 18], done: [id('fieldOfEmptyRobes', 'walker')] },
      asks: ['“I used to think that it was no business of mine, what they were called,” says Ying Suyi. “Since he has been back I think about it.” She has a sheet of paper. It is copied from the guest book in Cloudsaddle: four who wrote that they were going up, and who never wrote again.'],
      parts: [
        { is: 'marks', says: 'Look at the four that she thinks it might be.', marks: [
          at('twelve', 'Number twelve. Burnt cuff, a strap across the shoulders, and wire in the hem.'),
          at('thirtythree', 'Number thirty-three. One shiny elbow, ink, and the nine times table.'),
          at('fiftyeight', 'Number fifty-eight. It was an apron once. There are beans in the pocket.'),
          at('seventy', 'Number seventy. Silk, and old, and darned on the shoulder as one darns a net.'),
        ] },
        { is: 'solve', says: 'She reads them out: “A cook of Pinegate. A net maker’s son, in what his grandfather was married in. A smith of Ramstone. A schoolmaster.” Which robe is whose, in that order?', turns: [{ id: 'twelve', label: 'Number twelve' }, { id: 'thirtythree', label: 'Number thirty-three' }, { id: 'fiftyeight', label: 'Number fifty-eight' }, { id: 'seventy', label: 'Number seventy' }], right: ['fiftyeight', 'seventy', 'twelve', 'thirtythree'], wrong: 'She holds the slip against the pole, and the robe swings away from it, only a little. “No,” says Ying Suyi, “that is not him.” She begins again at the top of the sheet.' },
      ],
      end: 'Four slips of paper, on four poles. The wind gets up, and they all fill, all ninety, and it looks as if four of them were standing a little straighter. “Eighty-six,” says Ying Suyi, and sharpens the pencil.',
    }],
  },

  // ---- The Stair That Goes Down
  {
    id: id('stairThatGoesDown'),
    grounds: [{
      id: id('stairThatGoesDown', 'between'), place: id('stairThatGoesDown'), name: 'The landing', dao: 'void', kind: 'dao',
      says: 'It is neither up nor down here. It was practice for something else. You sit on the square stone with your back to the wall, and there is nothing whatever that you ought to be doing.',
      depths: [
        { name: 'On the way to nowhere', minutes: 10, when: [{ did: id('stairThatGoesDown', 'count') }], hint: 'There are forty steps down and forty-one up. As long as you have not found the other one, you are only somebody who is resting.', says: 'All stairs have a landing, so that one can stop being on the stairs. This is the only one you have met that seems to be here for that and nothing else.' },
        { name: 'What was left out', minutes: 20, when: [{ realm: 5 }, { did: id('stairThatGoesDown', 'tablet') }], hint: 'You sit in something that nineteen people have made, and do not feel yet what they left out. Read what they wrote. Then grow a little.', says: 'They took away the stone that was not stair. That is all they did. What you are sitting in is what is not there any more, and it bears you.' },
        { name: 'The clean side', minutes: 30, when: [{ realm: 6 }, { sense: 270 }], hint: 'You have the feeling that you are being listened to. When you listen for it, it is only polite silence. Your senses do not reach through the door.', says: 'On the other side of the door it is quite clean. Somebody is sitting there with their back to the wall. They have been sitting there for as long as you have. When you get up, so do they.' },
        { name: 'Where it is cold', minutes: 30, when: [{ realm: 6 }, { knows: 'soulValley:lampInner.dreaming' }], hint: 'It is very quiet, and you are not sure for how long you have been awake. They know a way of finding that out, in a room with one mat in it, in the valley without weather.', says: 'You look for the draught. There is none under the stone door. It is a beautiful door, and it has everything but that. Then something cold goes down the back of your neck, from above, and it smells of three brooms and a wet stair. So that is the way that you came. It is still there. You need not go yet. You had not known how much of you had been holding on to the edge of the stone.' },
      ],
    }],
    things: {
      first: { offers: [id('stairThatGoesDown', 'bad')] },
      landing: { works: [{ is: 'dwell', ground: id('stairThatGoesDown', 'between'), label: 'Stay between the two' }] },
      door: { text: [{ says: ['Stone, without a handle or a hinge. The dust on this side is as thick as ever, and they have swept up to it and left it alone.', 'In the dust, low down, is the print of a back. It is about as wide as yours. You do not remember having leaned there. You have a look at your shoulders, and they are clean.'], when: [{ depth: id('stairThatGoesDown', 'between'), of: 3 }] }] },
    },
    changed: [{ id: 'pebbleRow', when: [{ did: id('stairThatGoesDown', 'bad') }], model: 'handBoulder', by: 'landing' }],
    newThings: [{ id: 'ninthStep', by: 'first', name: 'The ninth step', use: 'Look at it before you use it', text: [{ says: ['It is a hand higher than the eighth, and slopes outwards. Somebody was learning. There is a chisel mark across it where he lost his temper.', 'On the wall beside it, at the height of a hand, the rock is smooth. Everybody holds on here. You are a hundred metres above the sea, and the land is above you, and that is all the guidance that there is.'] }, { says: ['“Mind the ninth,” the tablet says. So this is the ninth. You put a foot on it, and think of nineteen men, standing round it with their hands on their hips.'], when: [{ did: id('stairThatGoesDown', 'tablet') }] }] }],
    tasks: [{
      id: id('stairThatGoesDown', 'bad'), title: 'Under the bad ones', land: LAND, when: { realm: 4, done: [id('stairThatGoesDown', 'tablet')] },
      asks: ['“Some of the steps are bad,” they wrote, and they did not write which. You find one with your foot. It gives a little, and clicks, and a good way further down somebody stops sweeping. You stand on one leg. After a while it goes on again. It must be a great nuisance to somebody who works by ear.'],
      parts: [
        { is: 'marks', inOrder: true, says: 'Go down with a pocketful of flat pebbles, and put one under every step that clicks.', holding: 'stone', marks: [
          at('tenth', 'Not the ninth. The ninth only looks bad. It is the tenth, which looks as if it had never done anything.'),
          at('sixteenth', 'One pebble is too thin, and two are too many. You rub one of them on the wall until it is right. The sweeping has stopped, but not as it does for a noise.', 10),
          at('twentieth', 'Twenty. You think very clearly about not turning round, and lay a pebble.'),
          at('twentyninth', 'You lie on your stomach and look into the crack. It is clean in there. It has been swept with something about as wide as a feather.', 8),
          at('thirtythird', 'Under the thirty-third there is a pebble already. It is flat, and rubbed to fit, and it was laid from below.'),
        ], spoilt: { clicked: 'It clicked. Below you there is silence, and then one single stroke of the broom, like somebody clearing their throat. You go back up, and begin again on the sides of your feet.' } },
        { is: 'marks', nextDay: true, inOrder: true, says: 'Go down again, and listen.', marks: [
          at('top', 'You go down, and nothing clicks. You are so quiet that you can hear how quiet it is.'),
          at('landing', 'On the landing, just off the middle, five pebbles lie in a row. They are flat, and rubbed on one side. Somebody has seen that you were running out.', 6),
        ] },
        { is: 'choose', says: 'You have never seen them, and they have never seen you. Do you leave something?', options: [
          { id: 'one', label: 'Leave one of the pebbles, for them', says: 'You take four, and leave the best. When you look back from the fortieth step there are still five in the row. You count again. You are quite sure that you have four in your hand.' },
          { id: 'cup', label: 'Leave them a cup of tea', says: 'You pour it from your flask, and go up. Halfway you hear something being set down very carefully on stone. The next time the cup is there, upside down, and it has been dried.' },
          { id: 'sweep', label: 'Sweep the landing yourself, once', says: 'You take the broom, and do it from the left, as the twigs are bent. Below you there is no sound at all. It is the silence of somebody who is sitting down for a moment, for the first time since it was built.' },
        ] },
      ],
      end: 'From that day on nobody down there stops when you come. They go on sweeping, stroke after stroke, as one goes on with one’s work when the person who has come in is from the house.',
    }],
  },

  // ---- The Porter With the Stove
  {
    id: id('porterWithTheStove'),
    roams: [{
      id: id('porterWithTheStove', 'road'), place: id('porterWithTheStove'), name: 'The Porter With the Stove', days: 2,
      stops: [
        { id: 'inn', near: 'the flat to the east of the Second Cup', says: 'He has come from the inn, and has pine cones in every pocket.' },
        { id: 'dew', near: 'the road by the Dew Garden', says: 'The brothers have given him water for the kettle. He has two jars of it, one from each.' },
        { id: 'silver', near: 'the wall of Starsilver Rest', says: 'He stands with his back to the mine, so that the light of the stove goes the other way. They are very grateful to him for that.' },
        { id: 'pavilion', near: 'the last pavilion before Cloudsaddle', says: 'It is the end of his road, or the beginning. He has put down his stick, but not the stove.' },
      ],
    }],
    people: { kuan: {
      offers: [id('porterWithTheStove', 'ember')], serves: ['trade'], goods: ['steamed_spirit_rice', 'roast_beast_meat', 'lotus_root_congee', 'bone_broth', 'herb_braised_meat'],
      works: [
        { is: 'bench', craft: 'cuisine', label: 'Cook on his back while he walks' },
        { is: 'gift', likes: ['pine_resin', 'cloud_pine', 'spirit_wood', 'honey_cake'], says: 'He reaches over his shoulder with it, without looking. There is a crackle. “It says thank you,” he says. “It is not a thing that says it to everybody.”' },
        { is: 'borrow', lender: id('porterWithTheStove', 'small'), label: 'Take the small stove for a stretch', when: [{ knows: 'frostpeak:nineHundredthStep.weight' }] },
      ],
      asks: [
        { id: 'silver', ask: 'Ask why he stands with his back to it', says: '“They cannot do with light in there. One spark, and they are all blind for an hour. So I face the other way and walk past sideways. There is a lad who comes out behind the third curtain and warms his hands on my back. We have never seen each other’s faces.”', when: [{ stop: id('porterWithTheStove', 'road'), at: 'silver' }] },
        { id: 'jars', ask: 'Ask about the two jars', says: '“One from the one brother, one from the other. I may not mix them. I have promised it to both. So there is tea on the left, and tea on the right, and everybody who drinks both says that it is the same tea.” He looks round. “I have not told them that,” he says.', when: [{ stop: id('porterWithTheStove', 'road'), at: 'dew' }] },
        { id: 'way', ask: 'What is above here, and what is below?', says: '“Nothing is above and nothing is below. It is flat. That is what is so mean about it. You see the pavilion the whole time, and it does not get any larger, and then all at once you are leaning on it. If you want up, that is Cloudsaddle, and the stair. If you want down, there is the lift, at the far end of the east. Or you slip.”' },
        { id: 'mother', ask: 'Ask what his mother cooked on it', says: '“Turnips. It was always turnips.” He walks on for a while. “She said ‘what would you like?’ every day, and we said what we would like, and then there were turnips. I have cooked everything on this that there is. It still smells a little of turnip. I would not have that got out for anything.”', when: [{ bond: 'kuan', of: 3 }] },
      ],
      lines: [{ says: 'It suits you. You lean forward, the same as I do. Do not look at the pavilion. That is all the advice that I have got.', when: [{ lent: id('porterWithTheStove', 'little') }] }],
    } },
    tasks: [{
      id: id('porterWithTheStove', 'ember'), title: 'A light for somebody', land: LAND, again: true, pay: { stones: 8 }, when: { sky: ['snow'] },
      asks: ['It is snowing across the flat, and somewhere off the road there is a small bell, not going anywhere. “That will be somebody who sat down,” says Kuan. “I cannot run with this. You can.” He lifts the lid, and puts a live coal into a clay cup, and ash over it, and the cup into your hands.'],
      parts: [{ is: 'marks', inOrder: true, holding: 'ember', marks: [
        at('coal', 'It is warm, like an egg. You hold it against your chest, and hold your sleeve over it.'),
        at('drift', 'The bell again, to the left. The snow comes from there as well. You go backwards.'),
        at('somebody', 'A pedlar is sitting under his own pack. “I am only having a rest,” he says. His eyebrows are white. You put the cup into his hands, and he looks at it as one looks at a letter.'),
        at('back', 'There is a red spot in all that white, and it is humming. You both go towards it.'),
      ], spoilt: { out: 'You ran, and it went out. There is nothing in the cup but a black thing, and it is cold. Go back. Kuan has the lid open already.', down: 'You set it down for a moment, and it has melted its way out of sight. You can see it glowing down there, going away. Fetch another.' } }],
      end: 'He sits with his back against the stove, and by and by he has a face again. “I had thought that you were a star,” he says to it.',
      later: { asks: ['It is snowing, and there is that bell again, off the road. Kuan lifts the lid, and reaches for the clay cup.'], ends: ['It was a mule, by herself. She was not lost at all. She had been waiting for somebody to come along who was.', 'Two pilgrims, back to back. Each had stayed sitting for the sake of the other.', 'It is the same pedlar. “I know,” he says. “I know.” He has brought his own cup this time.'] },
    }],
    lenders: [{
      id: id('porterWithTheStove', 'small'), place: id('porterWithTheStove'), who: 'kuan', name: 'The small stove',
      says: '“Everybody asks how heavy it is,” says Kuan. “You did not. You only looked where the straps go. Where did you learn that? On a stair?” He unhooks something from the side of the big one. “I have never lent it to anybody who would have counted.”',
      late: '“It is not about the stove,” says Kuan. “I only ask myself whether it has been getting anything to eat.”',
      things: [{ id: id('porterWithTheStove', 'little'), name: 'The small stove, lit', says: 'It is as big as a bucket, and has a light in it from the big one. He has hung it on your back before you could say anything. “Do not say it,” says Kuan. “It only gets heavy when somebody says it.”', days: 5, back: 'He lifts the lid, and smells. “It has been about,” he says. “That is somebody else’s soup.” He tips the coal back to the others. You stand there, and are so light all at once that you have to hold on to him.' }],
    }],
  },

  // ---- Undercliff
  {
    id: id('undercliff'),
    eyes: [{
      id: id('undercliff', 'strands'), place: id('undercliff'), name: 'What a rope will tell you',
      says: 'Rope Master Cao lays a length across your knees. “There is rope that is sound,” he says. “There is rope that is tired, and wants to hang in the dry for a week. And there is rope that will let go. It always says so beforehand. It is only that it says so quietly, and people are talking.”',
      answers: [{ id: 'sound', label: 'It is sound' }, { id: 'rest', label: 'It wants a rest' }, { id: 'cut', label: 'Cut it' }],
      lots: [
        { id: 'fur', says: 'It is furry all over, like a peach. You turn the strands open with your thumb, and inside they are as smooth and yellow as on the first day.', right: 'sound', why: 'Fur is only the outside getting old. A rope is what it is on the inside. So is Granny Hua, he says.' },
        { id: 'dust', says: 'The outside is smooth and clean. You open the strands, and a fine brown dust runs out on to your knee.', right: 'cut', why: 'That dust was the rope. It had been eating itself, from the middle, and had said nothing.' },
        { id: 'wet', says: 'It is heavy, and dark, and stiff. When you bend it a little water comes out. The threads are whole.', right: 'rest', why: 'Wet through, and nothing worse. A week in the wind, not in the sun, and it will have forgotten.' },
        { id: 'flat', says: 'It is round, and round, and round, and then for a hand’s breadth it is flat, and shines there.', right: 'cut', why: 'It has been jammed under the wheel. It will go there and nowhere else, and it knows it already.' },
        { id: 'hum', says: 'He has you pull one end, and plucks it. It gives one note, low and clear, and takes its time.', right: 'sound', why: 'One note from one end to the other: every strand is pulling. If one of them were shirking you would hear it.' },
        { id: 'two', says: 'He has you pull one end, and plucks it. There is a note, and a little beside it there is another, that buzzes.', right: 'cut', why: 'Two notes are two ropes. One of the strands had parted, and the rest were covering up for it.' },
        { id: 'kink', says: 'It will not lie down. It has a twist in it, and when you let go it winds itself round your wrist like a child.', right: 'rest', why: 'It has been wound up wet, and against its will. Hang it from a beam with a stone on it, and it will come round.' },
        { id: 'tar', says: 'It is black, and it stinks, and it leaves a line across your palm. The lay of it is even, as far as you can feel.', right: 'sound', why: 'That is only tar. It was meant to stink. The bees do not like it, and that was the idea.' },
        { id: 'splice', says: 'There is a splice in it, thick as a thumb, and old. On either side of the splice it is thin.', right: 'cut', why: 'The splice would have held for another hundred years. It was the rope that had been mended with it that would not.' },
        { id: 'slack', says: 'It is sound all along, but it has gone slack, and longer than it says on the tag. It hung with a load on it from the new moon to the full.', right: 'rest', why: 'It is stretched and not broken. Take the load off. He has said this to his wife about himself.' },
      ],
      ranks: ['Has held a rope', 'Is asked to hold a rope', 'May go over it at night'],
    }],
    lenders: [{
      id: id('undercliff', 'hooks'), place: id('undercliff'), who: 'nan', name: 'What people come back for',
      says: '“Buy? For one climb? Do not be silly,” says Nan Ying, “then I have it back in a week, second hand, and you will want your money. Take it with you. Bring it back dry. I write down your name and what you look like, and I am very good at what people look like.”',
      things: [
        { id: id('undercliff', 'hook'), name: 'The hook that nobody thinks of', days: 6, says: 'It is as long as a hand, on three lengths of the grey. It gets you up to where there is no path. It does not get you down again, she says, that is another hook, and nobody has ever asked for that one.', back: 'She runs her thumb along the point. “You have been somewhere wet,” she says. “I hope that it was nice.”' },
        { id: id('undercliff', 'gloves'), name: 'A pair of ropeman’s gloves', days: 10, says: 'The palms are double. They were made for hands that are larger than yours, and have kept the shape of them. You have the feeling of being held by the hand the whole time.', back: 'She turns them inside out, and there is sand. “He used to bring it back in them as well,” she says.' },
      ],
      late: '“You have still got something of mine,” says Nan Ying across the whole street. “I am not saying anything. I am only saying that people can hear me.”',
    }],
    rides: [{
      id: id('undercliff', 'smallRope'), place: id('undercliff'), name: 'The small rope, on the other side', by: 'basket', fare: 1, hours: [6, 19],
      says: 'The great rope goes up the north cliff to Ramstone, and that is Kunlun, and another journey. But there is a small one as well, on the south side, and it goes up to the Peaks. It carries post, and planks, and now and then somebody who has looked at the road.',
      stops: [
        { place: id('nineGaps'), name: 'The Nine Gaps, above you' },
        { place: id('townPinegate'), name: 'Pinegate, above you' },
        { place: id('oldCloudsaddle'), name: 'The old town, above you', when: [{ did: id('undercliff', 'splice') }], shut: '“That line has not been used since they left up there,” says Rope Master Cao. “I will not hang anybody on it before it has been gone over. I do that once in ten days, when the great rope is looked at. Come and help, and then we shall see.”' },
      ],
      talk: [
        '“If it has a face it sits still,” says Cao. You sit still. Beside you a sack of flour does the same, and gets no praise for it.',
        'For the first half you hear the bees, and after that you hear the school, and after that only the wheel.',
        'A plank is travelling with you. It sticks out on both sides, and now and then it says hello to the cliff.',
        'The wind begins at one particular place. Somebody has painted a line there, and beside it, “Hats”.',
        'Halfway up hangs a small shelf with a cup on it, for whoever mends the rope. It is full. You leave it where it is.',
      ],
    }],
    people: {
      cao: {
        offers: [id('undercliff', 'sections'), id('undercliff', 'splice')],
        works: [{ is: 'ride', line: id('undercliff', 'smallRope'), label: 'Go up by the small rope' }, { is: 'judge', eye: id('undercliff', 'strands'), label: 'Learn about rope' }],
        asks: [
          { id: 'heights', ask: 'What is above here, and what is below?', says: '“Below is the ground, and I should like to keep it so. We are at the bottom of two cliffs. North, that is up to Ramstone, by the great rope. South is up to the Peaks, by the small one: Pinegate, the Gaps, and what used to be Cloudsaddle. And there is a river that goes in under the south side, on our own level, to the west. Nobody has asked me for a rope there. It goes sideways.”' },
          { id: 'turns', ask: 'Tell him what Gao says about a load', says: '“If it turns, something has moved?” He looks up the rope for quite a time. “And if it does not turn, somebody is holding on. That is so. That is quite so. I have known that for thirty years, and I have never said it.” He spits on his hands. “Lowcloud,” he says. “They have only the one rope down there. They have had the time to think.”', when: [{ knows: LOADS }] },
        ],
        lines: [{ says: 'It stands still today, so that everybody can look at it. Go on, put your hand on it. It is like a horse. It likes to know who is there.', when: [{ event: 'ropeWalk' }], hours: [6, 18] }],
      },
      nan: { works: [{ is: 'borrow', lender: id('undercliff', 'hooks'), label: 'Borrow something for a climb' }] },
      lei: { offers: [id('undercliff', 'crate')] },
      shitou: { asks: [{ id: 'song', ask: 'Ask him what he is counting', says: '“Baskets. There were thirty-one before the bell, and since you mended the splice there have been thirty-eight. I am not supposed to look out of the window. But it is geography,” he says. “It is trade.”', when: [{ did: id('undercliff', 'splice') }] }] },
    },
    things: { rope: { works: [{ is: 'judge', eye: id('undercliff', 'strands'), label: 'Feel your way along it' }] } },
    newThings: [{ id: 'smallStation', by: 'cao', name: 'The foot of the small rope', use: 'Look up along it', works: [{ is: 'ride', line: id('undercliff', 'smallRope'), label: 'Get in, for up' }], text: [
      { says: ['A post, a wheel no larger than a table, and a single basket with a cushion in it. A board has three names on it, one under the other, each with an arrow, and all the arrows point up. The lowest name has been painted over.'] },
      { says: ['A post, a wheel, and a basket with a cushion in it. A board has three names on it, and all the arrows point up. The lowest, “The old town”, has been painted in again, and the paint is still a little tacky.'], when: [{ did: id('undercliff', 'splice') }] },
    ] }],
    changed: [{ id: 'oldTownLine', when: [{ did: id('undercliff', 'splice') }], model: 'goodsPylon', by: 'smallStation' }],
    tasks: [
      {
        id: id('undercliff', 'crate'), title: 'A crate for up there', land: LAND, again: true, order: {}, when: { hours: [6, 17] },
        asks: ['A crate has been standing under the notice board since the spring, with an address in Ramstone. “It cannot go by the rope,” says Guard Lei. “It says ‘This side up’ on all six sides. The rope master says that he will not be made a fool of. So it wants somebody with arms, and patience.”'],
        parts: [{ is: 'marks', inOrder: true, holding: 'crate', marks: [
          at('board', 'It is not heavy. Something in it slides, slowly, from one end to the other, and stops with a small “tock”.'),
          at('road', 'The road goes up in bends. At every bend you turn it round, and it says “tock” again, in agreement.'),
          { id: 'ramstone' },
        ], spoilt: { down: 'You put it down, and it was the wrong side. All of them are. You hear a long slide, and a “tock”, and then something quite different. Go back, and Lei will knock the lid tight.' } }],
        end: 'In Ramstone they open it at once, in the street. It is a clock. “It has been going the whole time,” they say. “We only wanted to know how long it takes.”',
        later: { asks: ['There is another one with six sides up. Guard Lei has turned it so that he need not read them.'], ends: ['It is hats. They are the hats that blew down in the autumn. They have been brushed.', 'It is addressed to the wind shrine at Ramstone. “With thanks,” it says, “but we have enough.”', 'It is empty. They are delighted. “She said that she would send it back!”'] },
      },
      {
        id: id('undercliff', 'sections'), title: 'Six lengths, by daylight', land: LAND, again: true, when: { hours: [6, 18], every: { days: 10, on: 4 } },
        asks: ['The great rope stands still, and has been let down into the yard, length by length. “The strand I can find by myself,” says Rope Master Cao. “Today I want somebody who goes along the whole of it, and tells me where it has been. It is not enough that it holds. I want to know what it is like for it.”'],
        parts: [{ is: 'marks', inOrder: true, marks: [
          at('wheelEnd', 'The wheel end. It is polished, like a banister. Nothing is wrong, it is only very used to people.'),
          at('windPart', 'Here is where the wind has it. The outer yarns are bleached, and all lie one way, as hair does.'),
          at('oldSplice', 'The old splice. Six hands made that, says Cao, and only two of them are still here. It is the best part of it all.'),
          at('beeLength', 'It smells of honey. There is wax in the lay of it. Three bees are looking at you.'),
          at('flatPart', 'Here it is a little flat. You tie your bit of red wool round it, and he nods before you have turned round.'),
          at('basketEnd', 'The basket end. There are the marks of a great many hands, always at one spot. That is where people hold on when they are asked not to.'),
        ], spoilt: { missed: '“You were talking,” says Cao, who has not looked up. “There is a hand’s breadth back there that you have only stepped over. From the wheel.”' } }],
        end: 'He goes along it himself, afterwards, as far as the red wool. He cuts there and nowhere else. In the evening the first basket goes up with nobody in it, and everybody watches it all the same.',
        later: { asks: ['The rope lies in the yard. “From the wheel to the basket,” says Rope Master Cao. “And without talking.” He holds out the red wool.'], ends: ['There was no need of the wool today. He looks at it, and puts it away as one puts away an umbrella.', 'You both tie wool to the same place, from two sides. Neither of you says anything. It has gone very well.', 'Somebody has spliced a hair ribbon into the lay. “That stays in,” says Cao. “I know whose that is.”'] },
      },
      {
        id: id('undercliff', 'splice'), title: 'The line to the old town', land: LAND, when: { hours: [6, 18], every: { days: 10, on: 4 } },
        asks: ['“And since we are about it,” says Rope Master Cao. He has a second rope there, thin and grey, and it has lain coiled up in the shed since before he was rope master. “This went up to old Cloudsaddle. They let it down after them, when they left. It is sound. But for one place.”'],
        parts: [
          { is: 'solve', says: '“You unlay both ends. Then you marry them: strand between strand, like fingers. Then you tuck, over one and under one, three times round. Then you roll it under your foot, so that it forgets. And only then do you cut off what sticks out. Whoever cuts first can begin again.”', turns: [{ id: 'cut', label: 'Cut off what sticks out' }, { id: 'marry', label: 'Marry the strands' }, { id: 'roll', label: 'Roll it under the foot' }, { id: 'open', label: 'Unlay both ends' }, { id: 'tuck', label: 'Tuck, over and under' }], right: ['open', 'marry', 'tuck', 'roll', 'cut'], wrong: 'It holds. Then he looks at it, and it does not. “It has to be asked in the right order,” he says, and unpicks it with his thumbnail.' },
          { is: 'marks', nextDay: true, inOrder: true, says: 'It has hung for a night with a stone on it. Go up on it.', marks: [{ id: 'stone' }, at('basket', '“You or I?” says Cao. You look at each other. You both get in.'), at('oldTown', 'It sets you down behind the sixteenth house, by a rope that hangs from a window. The same grey.')] },
        ],
        end: 'Cao reads the board in the school with his hat in his hand. “My teacher made this rope,” he says, “and his let himself down by that one.” On the way home he lays his palm on the splice as you go over it.',
      },
    ],
  },

  // ---- The Sunken Stream
  {
    id: id('sunkenStream'),
    topics: [{ id: ECHO, place: id('sunkenStream'), name: 'How wide a dark room is', says: 'Say one word, and wait. If it comes back smaller, there is a wall. If it does not come back, do not take another step.' }],
    people: { dai: {
      offers: [id('sunkenStream', 'word')],
      works: [{ is: 'gift', likes: ['bait_worms', 'smoked_perch', 'wine_pine_year', 'twisted_rope'], says: 'He turns it round in his fingers for as long as you would need to read a page. “It is blue,” he says. “No, do not tell me.”' }],
      asks: [
        { id: 'levels', ask: 'Where are we, down here?', says: '“Under Pinegate. A hundred metres of hill are standing on us, and they are very quiet about it. Upstream it rises, by steps, to the back of the fall at Underfall. Downstream you come out on the grass, lower than anybody else in this land, but for the people with the boats. Up through the roof there is a chimney with chains in it. I do not know where that goes. I have never been one for up.”' },
        { id: 'chimney', ask: 'Tell him what is up the chimney', says: '“A room,” he says. “With air in it, and dry, and somebody’s cup. How big?” You tell him what you called out, and how long it was away. He measures it against the dark with both arms. “That is just over my head, then,” he says. “All these years. I have been living downstairs.”', when: [{ did: id('sunkenStream', 'room') }] },
      ],
    } },
    things: { bank: { works: [{ is: 'bench', craft: 'fishing', label: 'Fish it, by feel' }] } },
    newThings: [
      { id: 'chimney', by: 'shelf', name: 'A draught from above', use: 'Feel for the chain', offers: [id('sunkenStream', 'chains')], text: [{ says: ['Over the dry shelf the roof goes away. You put up a hand, and there is a chain, furred, and as thick as a wrist. There is another one above it. They have been put there by people who had longer arms than you.', 'The air that comes down smells of dust. There is no dust anywhere in this river.'] }] },
      { id: 'airRoom', by: 'chimney', name: 'The room behind the water', use: 'Feel your way round it', hidden: { until: [{ course: id('sunkenStream', 'chains'), tier: 2 }], hint: 'Up there something is dripping, slowly, and it drips on to wood.' }, offers: [id('sunkenStream', 'room')], text: [
        { says: ['One has to go under for it, through a sill full of water, about as long as a bed. You put your head in, and take it out again. On the far side there is air. You can hear it.'] },
        { says: ['One has to go under for it, through a sill full of water, about as long as a bed. “Out before in, and slower than you think”: it stood on seven pages, in a drowned house, a long way from here. You breathe out, and go through it like somebody who is going into the next room.'], when: [{ knows: SEVEN }] },
      ] },
      { id: 'highSill', by: 'chimney', name: 'A sill above the last chain', use: 'Throw the hook', hidden: { until: [{ lent: id('undercliff', 'hook') }, { course: id('sunkenStream', 'chains'), tier: 3 }], hint: 'Above the last chain there is still something, an edge. Your hand does not reach it. Somebody in Undercliff has something that would.' }, text: [{ says: ['The hook holds at the third throw. You pull yourself up over an edge, and there is light. It is a hole no larger than a plate, and in the hole is grass, and beyond that the foot of a pine.', 'So this is where it comes out: in Pinegate, by the gate of living pines, a hand above the ground. A rabbit looks in at you. You look out. Nobody has any use for the information, and you are both very pleased with it.'] }], seat: 'You sit with your face in the light and the rest of you in the hill.' },
    ],
    changed: [{ id: 'secondCushion', when: [{ did: id('sunkenStream', 'room') }], model: 'seatCushion', by: 'shelf' }],
    tasks: [
      {
        id: id('sunkenStream', 'chains'), title: 'Up the chimney', land: LAND, again: true, when: { realm: 1, hours: [4, 10], done: [id('sunkenStream', 'chain')] },
        asks: ['“It is seven chains,” says Dai Ming. “I have counted them when they knock together. I stand underneath, and if you come down again I shall hear it, and move to one side.” He seems to think it a very ordinary offer.'],
        parts: [{ is: 'marks', inOrder: true, marks: [{ id: 'chain1' }, { id: 'chain2' }, at('chain3', 'This one swings. It knocks against the next, and down below somebody says, “Three.”'), { id: 'chain4' }, at('chain5', 'Here is where the draught comes from. It is on your left, and as wide as a door.'), { id: 'chain6' }, { id: 'chain7' }], spoilt: { fell: 'It is a long way down, and at the bottom of it is a river. “Good evening,” says Dai Ming, to one side.' } }],
        end: 'You hang from the seventh with both hands, and there is no eighth. Below you somebody claps, in the dark, politely.',
        course: { by: 'marks', hand: 'steady', tiers: [{ name: 'He has moved to one side', marks: 3 }, { name: 'As far as the draught', marks: 5 }, { name: 'Seven', marks: 7 }] },
      },
      {
        id: id('sunkenStream', 'word'), title: 'One word, and wait', land: LAND, gives: { topic: ECHO }, when: { realm: 1, hours: [4, 10], done: [id('sunkenStream', 'touch')] },
        asks: ['“Hands are for what is near,” says Dai Ming. “For what is far you have to say something. One word, a short one. And then you must not think about the word, but about how it comes home.” He says “Plum” into the dark, and tilts his head. “Eleven paces,” he says. “And the tide is in.”'],
        parts: [{ is: 'solve', says: '“From here it goes round four corners. The first gives it back at once, that is the near wall. The second gives it back small. The third gives it back twice. And the fourth keeps it. Turn towards each of them, in that order, and say it.”', turns: [{ id: 'keeps', label: 'Where it does not come back' }, { id: 'small', label: 'Where it comes back small' }, { id: 'near', label: 'Where it is back at once' }, { id: 'twice', label: 'Where it comes back twice' }], right: ['near', 'small', 'twice', 'keeps'], wrong: '“You were listening to yourself,” says the dark, without reproach. “Everybody has such a nice voice in here. From the near wall.”' }],
        end: 'You say it for the fourth time, and wait, and go on waiting. “There,” says Dai Ming, very softly. “That is where one does not go.” After a while a drop falls, a long way in and a long way down. You have never known so exactly where you are.',
      },
      {
        id: id('sunkenStream', 'room'), title: 'The room with air in it', land: LAND, when: { realm: 1, hours: [4, 10], done: [id('sunkenStream', 'word')] }, keep: 'a cup without a handle, that was hanging on a nail in the dark', use: { is: 'shelf', line: 'A plain cup. It hung on a nail in the dark for longer than anybody knows. It is quite clean. If you blow across it, the room gets a little larger.' },
        asks: ['Behind the water there is a room. You lie on your back on a wooden floor, and drip, and say one word. It comes back from all sides at once, and small. It is about as large as a kitchen.'],
        parts: [{ is: 'marks', marks: [
          at('nail', 'Three nails in the wall, in a row, at the height of an elbow. On the third hangs a cup.'),
          at('bench', 'A bench, and a hollow in the bench, as wide as one person. In front of it are two more hollows, in the floor, for the feet.'),
          at('wall', 'Letters, cut deep, so that one can read them with a finger. “It is better here. They only think that I went up.”'),
          at('water', 'A bowl in the rock, running over as slowly as honey. It is the sweetest water in the land.'),
        ] }],
        end: 'You sit in the hollow, and it fits. You do not know who it was, or for how long. But somebody has seen to it that the bowl runs over into the river.',
      },
    ],
  },
];
