// What is done at the new places of Cloudpiercer (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). Drafts: who offers each of these is in
// spots/lands/cloudpiercer.ts.
import type { Mark, Task } from '../types';

const LAND = 'cloudpiercer';
const at = (id: string, says: string, after?: number): Mark => (after ? { id, says, after } : { id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const id = (place: string, word: string): string => `${LAND}:${place}.${word}`;

export const CLOUDPIERCER_TASKS: Task[] = [
  // ---- Lowcloud Landing
  {
    id: id('lowcloudLanding', 'lift'), title: 'How many barrels', land: LAND, pay: { stones: 6 }, again: true, when: { hours: [6, 18] },
    asks: ['“One basket goes up because the other comes down,” says Gao. “So I put water in the one at the top. A grown body is a barrel and a half. A child is half a barrel. Whatever it comes to, take the next whole barrel above it.”'],
    parts: [{ is: 'guess', says: 'Who is waiting at the bottom, and how many barrels does Gao need at the top?', tries: 2, wrong: 'The two baskets meet halfway up and stay there, turning slowly. Gao gives them time to talk to each other before he sends for a cup.', among: [
      { id: 'one', label: 'One barrel', tell: 'A boy with a letter. He has been told to hold on to it with both hands, and is wondering what to hold on to the basket with.' },
      { id: 'two', label: 'Two barrels', tell: 'A porter with nothing in his arms for once. He does not know where to put them.' },
      { id: 'three', label: 'Three barrels', tell: 'A woman with a child at each hand. The left one wants to go and the right one wants to have been.' },
      { id: 'four', label: 'Four barrels', tell: 'Two brothers who are not speaking, and between them the small one, who carries what they say.' },
      { id: 'five', label: 'Five barrels', tell: 'Three pilgrims, all grown, all looking up, and each of them letting the others go first.' },
    ] }],
    end: 'The basket goes up as if it had only been waiting to be asked. Far overhead somebody leans out and shouts a number. “He is guessing the next one,” says Gao. “He never gets it.”',
    later: { asks: ['“You know how it goes,” says Gao. “A grown body is a barrel and a half, a child is half a barrel. Take the next whole barrel above it.”'], ends: ['“That is what I make it,” says Gao. He has it written on his palm already, and shows you.', 'The basket stops once on the way up, and then goes on. “Somebody looked down,” says Gao.', 'Up it goes. A hat comes down by itself, and Gao hangs it on a nail with the others.'] },
  },
  {
    id: id('lowcloudLanding', 'missed'), title: 'What Pang said he would miss', land: LAND, when: { hours: [14, 24] },
    asks: ['Before a ship of the Broken Oar sails, each hand says aloud what they would miss. Whoever comes home has to go and do it that same day. Pang came home at noon, and he cannot remember what he said.'],
    parts: [
      { is: 'marks', says: 'Ask the others who were there.', marks: [
        at('mate', '“It was short,” says the mate. “I had said my wife’s dumplings, and that takes a while if you do it properly. Then it was his turn and he only said two words.”'),
        at('cook', '“He looked at the cliff when he said it,” says the ship’s cook. “Up it. So I thought: well, that is not food, and I stopped listening.”'),
        at('gao', '“He comes to me the evening before he sails,” says Gao, “and steps into the basket, and out again. He never goes anywhere. I tell him what he weighs. It is a rude sort of hobby.”'),
      ] },
      { is: 'choose', says: 'It is getting dark, and he has until midnight. What do you tell him?', options: [
        { id: 'lift', label: 'It was the lift', says: 'He rides up and down until the lamps are lit. “No,” he says each time, very happily, and gets back in.' },
        { id: 'weighed', label: 'It was being weighed', says: 'He goes and stands in the basket with his hat off. “Two barrels less a cup,” says Gao, not looking up. “You have not been eating.” Pang cannot say anything at all. He nods to you over Gao’s head: that was it.' },
        { id: 'new', label: 'Miss something new', says: 'He thinks until the harbour lamps have all been lit. “Everybody looking for it,” he says at last. “I should miss that.” So he goes round and thanks each of them, which counts, and which none of them knows how to stop.' },
      ] },
    ],
  },
  {
    id: id('lowcloudLanding', 'declare'), title: 'Anything to declare', land: LAND, when: { hours: [8, 18] },
    keep: { nothing: 'a customs paper for nothing at all, properly stamped', stone: 'a pebble with its duty paid', heavy: 'a customs paper for something heavy, stamped “In transit”' }, use: { nothing: { is: 'show', to: 'frostpeak:politeToll.gu', says: 'Gu Baoshan reads it from top to bottom. It has a number, a weight and two stamps. “Nothing,” he says, “and all of it in order.” He calls the others over to see. “You see, that is how it is done,” he tells them, and he lifts the pole for you himself.' }, stone: { is: 'shelf', line: 'A pebble, and under it the receipt that says it may be here. The receipt is the larger of the two. Nothing else in the house can prove as much.' }, heavy: { is: 'opens', at: `${LAND}:cloudfall.edge`, says: 'You read it through once more. Goods: heavy. Sender: yourself. When the next bit of cloud goes over the edge, you let go of the paper, and it goes too. It does not fall. It is more as if somebody had taken it out of your hand.' } },
    asks: ['Officer Xi was sent here nineteen years ago to catch smugglers. He asks whether you would walk the quay with him, as a second pair of eyes. He says it as if there were a first case waiting.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        at('nets', 'He lifts the edge of a net. A crab looks back at him. “Resident,” he says, and writes it down.'),
        at('crates', 'Six crates and six papers, and they agree. He reads them all once more, in case one of them loses its nerve.'),
        at('office', 'In the office the stamp has a cushion of its own. The ink is wet. He grinds it fresh every morning.'),
      ] },
      { is: 'choose', says: 'He sits down behind the desk and squares the book. “And you?” he says. “Anything to declare?”', options: [
        { id: 'nothing', label: 'Nothing', says: '“Nothing,” he writes, in full, with its number and its weight. He stamps it twice, because the first was crooked and it is your only copy.' },
        { id: 'stone', label: 'A pebble from the tableland', says: 'He finds it in the tariff after some time, under “stone, foreign”. What is owing on it is less than the smallest coin there is. He pays it for you, and gives himself a receipt.' },
        { id: 'heavy', label: 'Something heavy. It is not with me', says: 'He puts down the brush and looks for another form. It asks where the goods are coming from, who is sending them, and when you expect to be rid of them. By the last line you know rather better than you did.' },
      ] },
    ],
  },

  // ---- Stillrain Monastery
  {
    id: id('stillrainMonastery', 'cistern'), title: 'Sweep the cistern', land: LAND, pay: { itemId: 'steamed_spirit_rice' }, again: true, when: { realm: 1, hours: [6, 18] },
    asks: ['The cistern is dry to the bottom, and Fu Niang’s jars come up at noon. Sweep the floor before they do. One line of footprints goes straight across it, left from the last time it was full. “Not those,” says the novice.'],
    parts: [{ is: 'marks', holding: 'broom', marks: marks('north', 'east', 'south', 'west', 'drain'), spoilt: { touched: 'There goes half a heel. The novice puts his hand over his mouth. Then he breathes on the dust and pats some of it back, and you both agree to begin again.' } }],
    end: 'The water goes in, and the footprints go under it. “They are about the abbot’s size,” you say. “A great many people are that size,” says the novice, very fast.',
    later: { asks: ['The cistern is dry again, and the jars come up at noon. “You know which bit not to,” says the novice.'], ends: ['The water goes in. The novice has laid a row of pebbles along the footprints, in case somebody else sweeps here.', 'There was a button in the drain. The novice takes it round the whole house, and nobody will own to it.', 'Fu Niang looks over the edge while she pours. “You have missed a bit,” she says. It is her own shadow.'] },
  },
  {
    id: id('stillrainMonastery', 'rain'), title: 'Write up today’s rain', land: LAND, pay: { itemId: 'calm_qi_pill' }, again: true, when: { realm: 1 },
    asks: [
      '“Thread rain is thin and means no harm,” says Brother Jue. “Hens’ feet come in short runs. The tax collector goes away, so that he can come back. The wedding has the sun in it. And the long aunt arrives at breakfast and is still there at supper.”',
      'Somewhere below, one of them is falling on people. Look over the wall, at the top of the cloud, and write on the board which it is.',
    ],
    parts: [{ is: 'guess', says: 'Thread rain is thin. Hens’ feet run. The tax collector comes back. The wedding has the sun in it. The long aunt stays. Which is it?', tries: 2, wrong: 'Brother Jue looks at the board, and then over the wall. “That is the one you would have liked,” he says.', among: [
      { id: 'thread', label: 'Thread rain', tell: 'The cloud is no thicker than a sheet on a line. You can see a hill through it, getting politely damp.' },
      { id: 'hens', label: 'Hens’ feet', tell: 'Dark patches hurry over the top of the cloud, and stop, and hurry off somewhere else.' },
      { id: 'tax', label: 'The tax collector', tell: 'There is a gap in the cloud with a village in it, putting its washing out again. From up here you can see what is waiting behind the next hill.' },
      { id: 'wedding', label: 'The wedding', tell: 'The edge of the cloud lies across the middle of a field. Both halves of the field are shining, and one of them is wet.' },
      { id: 'aunt', label: 'The long aunt', tell: 'Grey, from one side of the world to the other, and quite flat. It has put its bags down.' },
    ] }],
    end: 'It goes up on the board. “Nobody in this house will get wet by it,” says Brother Jue. “That is why somebody here should take the trouble.”',
    later: { asks: ['“Thread, hens, tax, wedding, aunt,” says Brother Jue, and gives you the chalk. “Look over the wall first.”'], ends: ['It goes up on the board. The abbot comes past, reads it, and opens his umbrella.', 'A guest reads it and goes back in for his hat. Brother Jue has to explain to him about up and down.', 'Brother Jue copies it into the big book. There are years of rain in there, and three of the days are underlined.'] },
  },
  {
    id: id('stillrainMonastery', 'storm'), title: 'A storm from above', land: LAND, gives: { insight: 'rain' }, when: { realm: 1, every: { days: 5, on: 3 } },
    asks: ['The rain hall has no floor in the middle, only a rail and then a great deal of air. Every fifth day a storm goes by underneath. Guests may sit at the rail if they take off their shoes, because a shoe takes a long time to land.'],
    parts: [{ is: 'marks', inOrder: true, says: 'Sit down at the rail, and stay until it has gone by.', marks: [
      { id: 'sit' },
      at('light', 'The light comes from the wrong side. Your shadow is on the ceiling, and so are all the others’, in a ring.', 20),
      at('strike', 'A bolt goes up past the rail like somebody late on a stair. The air smells of hot stone. Nobody has opened his eyes, but one of them is smiling.', 25),
      at('rain', 'And then, a long way down, you hear it land: on tiles, on leaves, on a pond, on a road.', 30),
      { id: 'gone', after: 10 },
    ], spoilt: { left: 'You stood up. All round the ring the shadows on the ceiling turned to see who it was. Sit down again.' } }],
    end: 'You can tell the tiles from the leaves. You had not known that you could. It moves off eastward, still raining on somebody. “It is hard to be fair to a thing,” says Abbot Shi Wen, “while it is falling on your head.”',
  },
  {
    id: id('stillrainMonastery', 'upper'), title: 'The upper cell', land: LAND, keep: 'a small jar of rain from above the rain', use: { is: 'show', to: `${LAND}:stillrainMonastery.mu`, says: 'Novice Mu takes the jar in both hands. “Is it in there?” he says. You tip it over his palm, and one drop comes out. He looks at it until it has dried. “It was cold,” he says. “Nobody ever told me that it was cold!”' },
    when: { realm: 4, done: [id('stillrainMonastery', 'cistern'), id('stillrainMonastery', 'rain'), id('stillrainMonastery', 'storm')] },
    asks: ['The upper cell has no lock. People have climbed up to it before now without asking, and come down saying that there was nothing there. The abbot looks at you for a time, and today he nods.'],
    parts: [
      { is: 'marks', inOrder: true, marks: [
        { id: 'stair' },
        at('bucket', 'A bare cell with a bucket in the middle of it. A drop falls from the roof into the bucket. There is no rain above this roof. There never has been.'),
        at('sat', 'You try to hear where it comes from. Each drop is a little early, and you miss it every time.', 60),
      ], spoilt: { left: 'You went down to ask somebody about the roof. They all looked at the abbot. Go up again.' } },
      { is: 'choose', says: 'The bucket is full. What do you do with it?', options: [
        { id: 'pour', label: 'Pour it over the wall', says: 'It takes a long time to be gone. “That will be Saltgrass,” says the abbot, when you come down. “They will be so surprised. It is a fine day there.”' },
        { id: 'drink', label: 'Drink from it', says: 'It tastes of a roof, and of a very long way. The next time you are rained on you will know who it is.' },
        { id: 'leave', label: 'Leave it, and listen', says: 'It runs over the rim, finds the door, and goes down the stairs one at a time. At the bottom the abbot is walking by. He does not look down and he does not get wet.' },
      ] },
    ],
    end: 'On the way out you find a small jar in your sleeve, stoppered, and still cold.',
  },

  // ---- The Qu Silk Court
  {
    id: id('quSilkCourt', 'thread'), title: 'Thread before sunrise', land: LAND, pay: { itemId: 'spirit_thread' }, again: true, when: { realm: 3, hours: [4, 7] },
    asks: ['The cloud comes into the court at the height of your knee, and leaves its thread on the racks. “Wait until it has lain down,” says Qu Ting. “If you go to it, it goes.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'basket', marks: [{ id: 'rack1', after: 12 }, { id: 'rack2', after: 12 }, { id: 'rack3', after: 12 }, { id: 'rack4', after: 12 }], spoilt: { ran: 'You hurried. Your fingers are wet, and there is a clean empty rack in front of you, and a cloud in the shape of somebody leaving.' } }],
    end: 'Four skeins that weigh as much as breathing out. Qu Ting writes down the number, the hour, and whether anybody talked.',
  },
  {
    id: id('quSilkCourt', 'loom'), title: 'A length of cloud', land: LAND, keep: 'a scarf of cloud cloth', use: { is: 'show', to: 'blackwindMarsh:quietLoomHouse.baosi', says: 'Yin Baosi draws it once through her hand, slowly, and lifts a finger for you to wait. She fetches the other three out to the gate. It goes from one to the next and back again. “It makes no noise at all,” she says at last, aloud, and for her that is a speech.' }, when: { realm: 3, hours: [20, 4], done: [id('quSilkCourt', 'thread')] },
    asks: ['The looms are worked at night, when the air has stopped and the moon is on the thread. Qu Suyin puts the shuttle into your hand and then holds the hand, to see how much of a hurry there is in it.'],
    parts: [
      { is: 'solve', says: '“Throw. Wait until it has landed: that is longer than you think. Beat it once. Then wait again, so that it can forget you did.”', turns: [{ id: 'beat', label: 'Beat' }, { id: 'throw', label: 'Throw' }, { id: 'wait', label: 'Wait' }], right: ['throw', 'wait', 'beat', 'wait'], wrong: 'There is nothing on the loom but a little weather. “That was good cloth,” she says, “nearly.”' },
      { is: 'marks', nextDay: true, inOrder: true, says: 'Tonight she has you sit at the loom with your hands in your lap.', marks: [{ id: 'bench' }, at('still', 'The cloth goes on moving after everybody has stopped. When it lies flat, so do you.', 45)], spoilt: { left: 'She looks at the empty bench, and then at the cloth, which has gone back a finger’s width.' } },
      { is: 'solve', nextDay: true, says: '“The same again, and then the moon goes behind the needle. There you throw, and you wait, and you wait. Do not beat what you cannot see.”', turns: [{ id: 'wait', label: 'Wait' }, { id: 'beat', label: 'Beat' }, { id: 'throw', label: 'Throw' }], right: ['throw', 'wait', 'beat', 'wait', 'throw', 'wait', 'wait'], wrong: '“You were looking at the end of it,” she says, and picks it apart with one finger.' },
    ],
    end: 'It is long enough to go round your neck once. Old Madam Qu holds it up against the lamp, and you can see the lamp, and her thumb, and one place near the edge where you were thinking of something else. She taps it. “That is how we shall know it is yours,” she says.',
  },
  {
    id: id('quSilkCourt', 'city'), title: 'As far as Cloudsaddle', land: LAND, when: { realm: 3, hours: [5, 14] },
    asks: ['Qu Lan is nineteen, and has never seen anybody she is not related to. She may go to Cloudsaddle and back, says her great-grandmother, if somebody goes with her who does not run.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Walk with her to Cloudsaddle.', marks: [at('gate', 'She has packed for a month. Her mother takes things out of the bag at one end while she puts them in at the other.'), at('road', 'She walks on the very edge of the road, as if it might belong to somebody.'), at('cloudsaddle', 'At the first house she stops. “Is it open?” she says. You ask what. “All of it,” she says.')], spoilt: { left: 'She is not behind you. She is a hundred steps back, asking a porter what he is for. Begin again from there.' } },
      { is: 'marks', says: 'Show her what she came for.', marks: [
        at('street', 'She counts the people who go by, aloud, and stops at a hundred and ten. “And they all know where they are going,” she says.'),
        at('tailor', 'There is a scarf of her mother’s in the tailor’s window. She reads the price, and then once more with her finger. “That was the whole of last winter,” she says. “It says here ‘from the east’.”'),
        at('noodles', 'She burns her tongue on a bowl of noodles and is delighted. At home nothing comes to the table until it has quite finished being hot.'),
      ] },
      { is: 'choose', says: 'In the evening she stands at the town gate with her back to the road. “If I stayed until I had seen it all,” she says, “how long would that be?”', options: [
        { id: 'thread', label: 'Too long for the thread', says: 'She laughs, and picks up the bag. At the first bend she looks back once, the way one looks at the number of a page.' },
        { id: 'market', label: 'It is here every week', says: '“Every week?” she says. She puts down the bag. She had been holding it since the morning.' },
        { id: 'night', label: 'Stay one night and see', says: 'You take two rooms. She sits at the window until the last lamp in the street is out, and then for another hour, to see what a street does when it thinks nobody is there. In the morning she is waiting at the door.' },
      ] },
      { is: 'marks', says: 'Bring her home.', marks: marks('court') },
    ],
    end: 'Old Madam Qu asks only whether she ran. “Once,” you say. Nobody goes near the looms that night. They sit in a ring round Qu Lan with their hands out, as people do at a fire.',
  },

  // ---- The Man on the Last Step
  {
    id: id('manOnTheLastStep', 'nothing'), title: 'Ask nothing', land: LAND, keep: 'a pip from his pear, and a place one step below him', use: { is: 'show', to: `${LAND}:starNeedle.yin`, says: 'Watcher Yin puts the pip down on the edge of her chart, and looks from it to the stair, and back. “He gave you half?” she says. “Which half?” You tell her. “Then he had somebody sitting next to him,” she says. “Well, well. I had him down as a fixed point.”' }, gives: { insight: 'heaven' }, when: { realm: 4 },
    asks: ['He sits one step from the top, on a cushion that is mostly hole. The step below his is worn as well, by people who sat down there to ask him something.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Sit down one step below him, and ask nothing.', marks: [{ id: 'sit' }, at('cup', 'After some time he moves his cup from his left side to his right. The sun has come round.', 90)], spoilt: { left: 'You got up. He goes on looking at the place where you were, quite kindly, as if you might have left something there.' } },
      { is: 'marks', nextDay: true, inOrder: true, says: 'Sit down again.', marks: [{ id: 'sit' }, at('wind', '“Wind,” he says. You wait for the rest of it. A little later there is wind.', 90)], spoilt: { left: 'You got up. Behind you he said something, but not to you.' } },
      { is: 'marks', nextDay: true, inOrder: true, says: 'Sit down again.', marks: [{ id: 'sit' }, at('pear', 'He breaks a pear, looks at both halves for a long while, and gives you the one he wanted.', 90)], spoilt: { left: 'You got up. The pear was still in his sleeve.' } },
    ],
    end: 'When you stand up to go he leans down and turns over the cushion on your step. The other side of it has never been used.',
  },

  // ---- The Second Cup
  {
    id: id('secondCup', 'pour'), title: 'The guest who does not talk', land: LAND,
    asks: ['A man sits by the window with his back to the stair. He came down four days ago. “Everybody asks him how far he got,” says Old Ge, and gives you the pot. “You might ask him nothing, and see how far that gets.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'teapot', marks: [
      { id: 'pour' },
      at('second', 'He drinks it. He turns the cup a quarter round on the table, and leaves it there. You fill it.', 35),
      at('third', 'It snows a little, or something blows off the roof. You fill it again. He has moved the other chair out with his foot.', 35),
    ], spoilt: { left: 'You went to see to something. When you came back he was looking at your chair as if it had said something.' } }],
    end: '“Nine hundred and eleven steps,” he says. “You can see my house from there. There is a tile off.” He drinks. “I went up all that way,” he says, “and I stood there thinking about the tile.”',
  },
  {
    id: id('secondCup', 'wall'), title: 'One line on the wall', land: LAND,
    asks: ['Over the counter is a board for advice to people going up. There is room on it for one line. It is scrubbed clean every time somebody comes down who knows better.'],
    parts: [
      { is: 'marks', says: 'Ask the three of them what they would write.', marks: [
        at('hui', '“There is a Keeper on that stair,” says Host Hui, “and he remembers everybody he has stopped. The first time I was ‘you’. The second time I was ‘you again’. Do not go up to be clever at him.”'),
        at('luo', '“It is the slow ones that the apes throw off,” says Luo Shan. “I had stopped to let a lady pass. She was very quick. So were they.”'),
        at('pu', '“Hold on when the light comes from under you,” says Brother Pu. “I am told that by everybody who has been up. I go tomorrow.”'),
      ] },
      { is: 'choose', says: 'Old Ge wets the cloth and looks at you. Which line goes up?', options: [
        { id: 'keeper', label: 'The Keeper remembers you', says: 'Host Hui reads it from the far side of the room. “Bigger,” he says.' },
        { id: 'apes', label: 'Do not be slow where there are apes', says: 'Luo Shan asks whether it could say something about manners as well. There is no room.' },
        { id: 'light', label: 'Hold on when the light is below', says: 'Brother Pu copies it on to his sleeve. There are nine others on that sleeve, and they have been through the wash.' },
      ] },
    ],
  },
  {
    id: id('secondCup', 'snow'), title: 'Beat the pan', land: LAND, pay: { stones: 8 }, again: true, when: { hours: [16, 22], sky: ['snow'] },
    asks: ['When it snows on the Frostpeak road a lamp is no use to anybody. Host Hui goes out on the platform and beats a pan, and listens, and beats it again. His arms are tired.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'pan', marks: [
      { id: 'first' },
      at('second', 'Nothing answers but the snow, which is going past sideways.', 20),
      at('third', 'Something answers. It is very small, and it is not where the road is.', 20),
      at('edge', 'You beat, and it answers, and each time it is a little nearer to being right.', 20),
    ], spoilt: { left: 'You went in to warm your hands. Out there it stopped answering, and then began again in quite another place. So must you.' } }],
    end: 'Two men and a mule come up out of the white. A small pan is tied to the mule. “We thought it was you who were lost,” they say. “We have been trying to bring you in.”',
    later: { asks: ['It is snowing on the road again. Host Hui holds out the pan, and rubs his arms.'], ends: ['It is a boy with a spoon and a kettle. He would like to know whether this is Frostpeak. It is not.', 'Three nuns come up on one rope, singing. The one in front has a ladle and a lid.', 'A pedlar comes up out of the white, hitting a saucepan. He has sold it to Host Hui before he is through the door.'] },
  },

  // ---- The Dew Garden
  {
    id: id('dewGarden', 'nets'), title: 'Forty nets', land: LAND, pay: { itemId: 'dew_lotus' }, again: true, when: { hours: [16, 20] },
    asks: ['“Hang them at dusk, loose,” says Ou Da. “Tight,” says Ou Er. They have done half the garden each, and it comes to the same water. At first light it has to be wrung out, before the sun asks for it.'],
    parts: [
      { is: 'marks', says: 'Hang the nets before it is dark.', holding: 'net', marks: ['row1', 'row2', 'row3', 'row4'].map((x): Mark => ({ id: x, hours: [16, 20] })) },
      { is: 'marks', says: 'Come back at first light. Wring them into the jar, and touch none but the one you are wringing.', inOrder: true, marks: ['row1', 'row2', 'row3', 'jar'].map((x): Mark => ({ id: x, hours: [4, 8] })), spoilt: { touched: 'Your shoulder brushed the next one. It is all down your back now, and it is every bit as cold as they said.' } },
    ],
    end: 'It comes to a jar and a half. Each of the brothers looks at the half, and then at the other’s side of the garden.',
    later: { asks: ['“Loose,” says Ou Da. “Tight,” says Ou Er. The nets lie in two heaps, and it will soon be dusk.'], ends: ['A jar and a half. Yunniang tastes it, and says that it was a restless night.', 'A jar and a half. A spider has been at one of the loose ones, and Ou Er comes over to point it out.', 'A jar and a half, and a moth. The brothers cannot agree on whose side it was.'] },
  },
  {
    id: id('dewGarden', 'hour'), title: 'What hour is this cup', land: LAND, again: true,
    asks: ['“Water stays the hour it was caught,” says Yunniang. “At dusk there is supper in it: Starsilver cooks with everything open. At midnight it is so cold that your teeth find it first. In the fourth hour the monks ring, and it never quite gets over that. Dawn has a taste of tin. And noon is only water.”'],
    parts: [{ is: 'guess', says: 'She puts a cup in front of you. When was it caught?', tries: 2, wrong: 'She drinks what you have left and says nothing. One of the brothers coughs, on your behalf.', among: [
      { id: 'dusk', label: 'At dusk', tell: 'It is clean, and yet you find yourself thinking of onions.' },
      { id: 'midnight', label: 'At midnight', tell: 'You feel it in the back tooth on the left. Then you taste it.' },
      { id: 'bell', label: 'In the fourth hour', tell: 'There is a ring going outwards on the top of it. Nobody has touched the table.' },
      { id: 'dawn', label: 'At dawn', tell: 'It is as if you had licked a spoon.' },
      { id: 'noon', label: 'At noon', tell: 'You wait. It goes down. You have had a drink of water.' },
    ] }],
    end: '“Yes,” she says. “Most people taste the cup.” She fills it again from another jar, for herself, and shuts her eyes. You can see her go to some hour or other, and stay there.',
    later: { asks: ['Yunniang has a cup ready. “Supper at dusk,” she says. “Cold at midnight, the bell in the fourth hour, tin at dawn. And noon is only water.”'], ends: ['“Yes,” she says. Ou Da had said something else, and goes out to look at his nets.', '“Yes,” she says. “That was a good one. There were geese.”', '“Yes,” she says. She drinks the rest of it herself, and tells you what the weather did next.'] },
  },
  {
    id: id('dewGarden', 'buckets'), title: 'Two buckets to Cloudsaddle', land: LAND, pay: { stones: 10 }, again: true, when: { hours: [5, 12] },
    asks: ['The tea kitchen in Cloudsaddle takes two buckets a day, and pays for what arrives. “Do not look at them,” says Ou Er. “They can tell.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'yoke', marks: [{ id: 'cistern' }, at('bend', 'The left one says something, very low. You look at a tree.'), at('pavilion', 'A pilgrim asks you the way to the stair. You tell him with your eyebrows, and he thanks you and goes the wrong way.'), { id: 'kitchen' }], spoilt: { spilt: 'The left one went over your foot. The right one, which had nothing to do with it, went over the other. Back to the cistern.' } }],
    end: 'The kitchen monk puts a spoon in one and then in the other. “Caught in the fourth hour,” he says, “and carried by somebody who was counting.”',
    later: { asks: ['Two buckets, filled and waiting. “Do not look at them,” says Ou Er.'], ends: ['The kitchen monk looks into both buckets, and then at your boots. “Dry,” he says, and pays you.', 'The kettle is waiting. You get the first cup, and drink it standing, with your shoulders still up by your ears.', '“Is that all of it?” says the kitchen monk, as he does every day.'] },
  },

  // ---- Old Cloudsaddle
  {
    id: id('oldCloudsaddle', 'marks'), title: 'Down the dry cistern', land: LAND, when: { realm: 2 },
    asks: ['There are steps down the inside of the cistern, and beside them somebody has cut a line in the wall for every winter the town was here, each lower than the one before. There is writing by some of them.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('first', '“First winter. To the lip.” Then sixteen names, and a space left for more.'),
      at('fourth', '“Fourth winter. A hand below. A dry year.”'),
      at('seventh', '“Seventh. Three hands. Another dry year.” It is the same hand that wrote it, and a blunter chisel.'),
      at('ninth', '“Ninth. It is not the year.”'),
      at('bottom', '“Tenth. Put your ear here.” It is written at the height of your ankle.'),
    ] }],
    end: 'You put your ear there. There is a crack as wide as a finger, and cold air coming up. Ten winters of water went in at this end, and out through the bottom of the mountain on to somebody who thought that it was rain.',
  },
  {
    id: id('oldCloudsaddle', 'sum'), title: 'The sum on the board', land: LAND, when: { realm: 2, done: [id('oldCloudsaddle', 'marks')] },
    asks: ['The school is swept, or the wind has done it. On the board is a sum in white chalk, in a good round hand. Nobody has written the answer.'],
    parts: [{ is: 'solve', says: '“There are 480 jars in the cistern. Sixteen houses each take 2 jars a day. The nets give 12 back. In how many days will it be dry?” Write the answer, one figure after the other.', turns: [{ id: 'nought', label: '0' }, { id: 'one', label: '1' }, { id: 'two', label: '2' }, { id: 'three', label: '3' }, { id: 'four', label: '4' }, { id: 'five', label: '5' }, { id: 'eight', label: '8' }], right: ['two', 'four'], wrong: 'You go through it again, house by house. It does not come out. You rub away what you wrote with your sleeve.' }],
    end: 'Twenty-four. As the dust comes off your sleeve you see that there is more, lower down, in smaller writing: “Teacher, is it this winter?” And under that, in the good round hand: “Well done. Now check it.”',
  },
  {
    id: id('oldCloudsaddle', 'door'), title: 'The door nailed from inside', land: LAND, keep: 'the founders’ plan of the first town', use: { is: 'show', to: 'kunlun:wellDiggersHouse.ma', says: 'Ma turns the plan round until the cistern is on top. “Sixteen houses, and the hole first,” he says. “That is how one ought to begin.” You tell him how it came out. “Dry?” he says. “The whole of it?” He calls his wife. You have not often seen a man so pleased to have company.' }, when: { realm: 2, done: [id('oldCloudsaddle', 'sum')] },
    asks: ['Sixteen houses, and every door is nailed shut from the outside, so that nobody should come back for one more thing. Every door but one.'],
    parts: [
      { is: 'marks', says: 'Find the one.', marks: [
        at('house3', 'Four nails, and their heads all in a line. Whoever did it was not going to be hurried.'),
        at('house8', 'On the lintel in chalk: “We have the cat.”'),
        at('house12', 'These four are bent. He had been at it for some time by then.'),
        at('house16', 'No nails in it at all, and it does not move. Four sharp points are looking out at you through the wood.'),
      ] },
      { is: 'marks', says: 'Go round to the back.', inOrder: true, marks: [at('window', 'The window is open, and a rope goes out of it and down.'), at('table', 'On the table is a school register, everybody ticked, and last of all “the teacher”, ticked as well. Under it lies the plan of the town, as it was going to be.')] },
      { is: 'choose', says: 'In Cloudsaddle the elders tell it like this: they all left together on one fine morning, singing. They ask you what you saw.', options: [
        { id: 'singing', label: 'Nothing that says otherwise', says: 'They are pleased. One of them hums it for you, to show how it went. It is a song for learning to count.' },
        { id: 'last', label: 'Somebody stayed to do the doors', says: 'It is quiet for a while. “He would have,” says the oldest. “He always was the last out. He had the key.”' },
        { id: 'sum', label: 'Twenty-four days', says: 'The oldest puts down his cup, so that it does not rattle. “I was nine,” he says. “I had it right, then.” He has never told that to anybody in the room.' },
      ] },
    ],
  },

  // ---- The Needle Roost
  {
    id: id('needleRoost', 'slow'), title: 'On foot, and slowly', land: LAND, when: { realm: 3 },
    asks: ['Sixty cranes are asleep, and one is not. He stands on the lowest needle on one leg, and he is looking at your hands. Go in on foot, slowly, with nothing in them, as far as the tallest needle.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('edge', 'He puts the other leg down.'),
      at('rock', 'Two more heads come out from under two more wings. Nobody says anything.'),
      at('grass', 'One of them has a bald line across her back, as wide as an arrow. She goes and stands behind the others.'),
      { id: 'foot' },
    ], spoilt: { ran: 'You hurried, and the sky is full of cranes. It takes them until you have gone all the way back to come down.', startled: 'Whatever you did there, somebody at the Ledges did it once as well. They have all gone up. Go back to the edge.' } }],
    end: 'You are under the tallest needle, and sixty birds have decided to go on sleeping. The lookout stays on two legs. He does not take his eyes off you until you are out again.',
  },
  {
    id: id('needleRoost', 'bow'), title: 'The bow', land: LAND, when: { realm: 3, done: [id('needleRoost', 'slow')] },
    asks: ['An old pair nests on the second needle. He has been away since yesterday. She sees him come in over the cloud, and then they do this.'],
    parts: [
      { is: 'solve', says: 'She lets her neck go down. She opens her wings, only half. Then she does nothing whatever, until he has done as much himself. Then she looks up.', turns: [{ id: 'up', label: 'Look up' }, { id: 'wings', label: 'Open the arms, by half' }, { id: 'call', label: 'Call out' }, { id: 'neck', label: 'Let the head go down' }, { id: 'still', label: 'Do nothing whatever' }], right: ['neck', 'wings', 'still', 'up'], wrong: 'Sixty heads turn away. They are being tactful.' },
      { is: 'marks', nextDay: true, says: 'Go and see whether he remembers.', marks: marks('lookout') },
    ],
    end: 'He looks at your hands. He looks at your face. Then he tucks up one leg and puts his head under his wing, with you standing there, and goes to sleep.',
  },
  {
    id: id('needleRoost', 'flight'), title: 'The first flight', land: LAND, keep: 'a crane’s feather, dropped and not plucked', use: { is: 'show', to: 'emberWastes:ashCraneRookery.que', says: 'Lin Que lays it next to one of hers. “It is a hand longer,” she says. “And nobody pulled it.” She looks at the end of the quill for some time, to be sure. Then she wants to know what they were shouting. You tell her as well as you can, and she writes that down as well.' }, when: { realm: 3, hours: [5, 9], every: { days: 9, on: 4 }, done: [id('needleRoost', 'bow')] },
    asks: ['The young ones have been standing on the edge since before it was light, all in a row, each a little behind the next.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Sit down where you will be in nobody’s way.', marks: [{ id: 'sit' }, at('off', 'They go off one after the other, like washing in a wind, and every one of them is astonished.', 40)], spoilt: { left: 'You moved, and they all took three steps back. It will be a while before they have shuffled up to it again.' } },
      { is: 'choose', says: 'One is left. It has its wings open and is holding on with both feet. The whole flock has turned round to look. What do you do?', options: [
        { id: 'away', label: 'Look away', says: 'You take an interest in your boots. After a moment sixty cranes take an interest in the weather. When you look up there is nobody on the ledge, and something small is shouting with joy a long way out.' },
        { id: 'bow', label: 'Give it the bow', says: 'It knows this one. It bows back, properly, wings and all, down and further down, and then it is flying, and looks rather cross about how that was done.' },
        { id: 'beside', label: 'Go and sit beside it', says: 'By noon it is leaning on you. By evening it is heavy. It goes at dusk, when there is nobody to see it but you, and you do not tell them.' },
      ] },
    ],
  },

  // ---- The Apes' Winery
  {
    id: id('apesWinery', 'fruit'), title: 'Fruit for a cup', land: LAND, keep: 'a gourd of the apes’ wine', use: { is: 'show', to: `${LAND}:secondCup.luo`, says: 'Luo Shan smells at the gourd, and sits up. “They made this?” he says. “With those hands?” He holds out his cup, with the good arm. For a while after that he says nothing. Then he says that there are one or two remarks he would like to take back.' }, when: { realm: 2, hours: [6, 18] },
    asks: ['A grey ape sits against the ninth vat with his hands on his knees. He looks at your belt, to see what hangs from it. Then he looks at a stone cup, and then at the pear trees behind Saddlefields, and then at you, as one does with somebody slow.'],
    parts: [{ is: 'marks', holding: 'basket', says: 'Bring him pears. The ones on the ground are nobody’s. The ones on the tree are somebody’s.', marks: marks('pear1', 'pear2', 'pear3', 'pear4', 'pear5', 'pear6'), spoilt: { picked: 'That one was still on the branch. In the next tree a young ape lets out a long, delighted breath, and runs to tell him.' } }],
    end: 'He goes through the basket and gives you back the one with nothing wrong with it. Bruised is what he wants. Then he fills the cup, and then, having looked at your face, a gourd.',
  },
  {
    id: id('apesWinery', 'tread'), title: 'Tread the vats', land: LAND, again: true, gives: { body: true }, when: { realm: 2, done: [id('apesWinery', 'fruit')] },
    asks: ['Eight vats, and somebody has to be in each of them before the one behind it stops hissing. The vat keeper beats the time on a rim. He is not sober, but he is never late.'],
    parts: [{ is: 'marks', inOrder: true, within: 75, marks: marks('vat1', 'vat2', 'vat3', 'vat4', 'vat5', 'vat6', 'vat7', 'vat8'), spoilt: { fell: 'You are lying in it. All the apes lie down in theirs, because it looks like the new way of doing it. He has to begin the count again.' } }],
    end: 'You are purple to the knee. Five apes measure their knees against yours, and one of them is satisfied.',
    later: { asks: ['The vats are hissing, and the vat keeper is knocking on the rim to see whether it is still there. Eight of them, each before the one behind it stops.'], ends: ['A very small ape has been in the last vat the whole time, and has to be lifted out by the scruff.', 'The vat keeper drops his stick on the seventh, and beats the eighth with his heel. He is still in time.', 'You are purple to the knee. All the way home you leave footprints that people will ask each other about.'] },
  },
  {
    id: id('apesWinery', 'pears'), title: 'Nine baskets short', land: LAND, when: { realm: 2, done: [id('apesWinery', 'fruit')] },
    asks: ['Saddlefields loses pears every autumn. It is never eight baskets, and never ten. The farmers would like it to stop, and somebody ought to find out first what it is.'],
    parts: [
      { is: 'marks', says: 'Look round the orchard and the barn, and then go and count the vats.', marks: [
        at('farmer', '“Nine,” says the farmer. “Nine last year. Nine in the year of the hail, when we had eleven. You would think that they would come down a little for hail.”'),
        at('ladder', 'A ladder leans on the last row, on the outside. The farmers say it is not theirs. The rungs are worn, but only where a thumb would go.'),
        at('vats', 'Nine vats, and nine baskets fill them exactly. The baskets are hung up afterwards, clean, in order of size.'),
        at('beam', 'In the barn, behind boards that somebody nailed up later, is a beam with two hands burnt into it. One is a farmer’s. The other has very long fingers. Between them are nine strokes.'),
      ] },
      { is: 'choose', says: 'So somebody shook hands on it once, and one side has forgotten. What do you do?', options: [
        { id: 'beam', label: 'Show the farmers the beam', says: 'They look at it all through supper. In the morning nine baskets stand at the end of the last row, already picked. “It was the ladder I minded,” says the farmer.' },
        { id: 'jar', label: 'Ask the keeper what they get for it', says: 'He thinks about that until it is dark. When the farmer goes out in the morning he is nine baskets short and one jar long, and he has to sit down on the ladder.' },
        { id: 'leave', label: 'Say that nine is nine', says: '“Nine it is,” says the farmer, and nails the boards back. The next autumn he counts them on his fingers, and there is something in his face that would be missing if there were eight.' },
      ] },
    ],
  },

  // ---- The Leopard's Three Doors
  {
    id: id('leopardsThreeDoors', 'signs'), title: 'How to read a door', land: LAND, when: { realm: 3 },
    asks: ['Three dens round a field of stones, and one leopard. She sleeps in a different one each day. You have not seen her. You have the feeling that this is not true the other way round.'],
    parts: [{ is: 'marks', says: 'Look at each of the doors, and learn what it can tell.', marks: [
      at('cliff', 'The den under the cliff has a flat stone for a doorstep, in shade the whole day. It keeps no print and no hair. But lay your hand on it: it can only be warm for one reason.'),
      at('thorn', 'A thorn grows across the second door, and it takes a little of her each time she comes home. Old hair is grey and hangs down. Today’s stands up.'),
      at('hollow', 'The third is in a hollow full of sand. In the morning a print has an edge like cut bean curd. By evening the wind has eaten it round.'),
    ] }],
    end: 'You walk back across the stones. Your own prints are there in the hollow, and in the middle of each is another, put down with care.',
  },
  {
    id: id('leopardsThreeDoors', 'door'), title: 'Which door today', land: LAND, again: true, when: { realm: 3, hours: [7, 19], done: [id('leopardsThreeDoors', 'signs')] },
    asks: ['She is at home behind one of the three. You may walk round once, and then you have to be right. She does not give second tries, and neither does the wind.'],
    parts: [{ is: 'guess', says: 'Where is she?', tries: 1, wrong: 'Nobody is in. A small stone moves on the rock behind you, once, on purpose. By the time you have turned round the rock is bare. One more to her.', among: [
      { id: 'cliff', label: 'Under the cliff', tell: 'Your hand has gone down on something that ought to be cold.' },
      { id: 'thorn', label: 'Behind the thorn', tell: 'Something pale is standing up straight in the wind, and it is very soft.' },
      { id: 'hollow', label: 'In the hollow', tell: 'One grain is still rolling down the side of it.' },
    ] }],
    end: 'She is lying with her chin on her feet, watching the way you ought to have come. Then one ear turns round, and the rest of her goes perfectly still. One to you.',
    later: { asks: ['She is at home behind one of the three. You may walk round once, and you have one guess.'], ends: ['She is washing a foot, and stops with the foot in the air. One to you.', 'She yawns, so that you can see every one of her teeth, and turns her back. One to you.', 'She looks at you, and then past you, in case there is somebody else who found the way. One to you.'] },
  },
  {
    id: id('leopardsThreeDoors', 'third'), title: 'In the third den', land: LAND, keep: 'a tuft of leopard’s fur, left on purpose', use: { is: 'shelf', line: 'A tuft of grey fur. There has not been a mouse in the house since you put it there. The neighbour’s cat came in once, looked up at it, and went out again backwards.' }, gives: { insight: 'darkness' }, when: { realm: 3, hours: [21, 4], done: [id('leopardsThreeDoors', 'door')] },
    asks: ['At night she hunts, and the den in the hollow stands empty. It goes back a good deal further than a leopard needs.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'in' },
      at('dark', 'There is no light here at all. You can hear yourself blink.', 30),
      at('two', 'There are two of you breathing. You could not say since when.', 45),
      at('grey', 'The doorway turns grey, and there is nothing lying in it.', 45),
    ], spoilt: { left: 'You felt your way out. Something was lying across the door, and now it is not. Go back in, and take longer about it.' } }],
    end: 'There is a tuft of fur on your sleeve. It is on the inside of the cuff.',
  },

  // ---- The Nine Gaps
  {
    id: id('nineGaps', 'straw'), title: 'Nine ways to fall', land: LAND, pay: { stones: 8 }, when: { realm: 2, hours: [6, 18] },
    asks: ['Under each gap hangs a net full of straw, and it wants shaking up. Instructor Shuo has been in all nine. He leans over the edge and shouts down to you how each of them happened.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'straw', marks: [
      at('net1', '“I was looking at my feet!”'),
      at('net2', '“I was looking at somebody else’s feet!”'),
      at('net3', '“A bee!”'),
      at('net4', '“I was showing a pupil how not to!”'),
      at('net5', '“I was already on the sixth! In my head!”'),
      at('net6', '“I had got over five, so I bowed!”'),
      at('net7', 'He does not shout anything. “I do not know,” he says, when you have climbed near enough to hear. “I still go and look at that one.”'),
      at('net8', '“I was happy!”'),
      at('net9', '“I had done it! All nine! And I sat down!”'),
    ] }],
    end: 'You look up. There is nothing up there to sit on.',
  },
  {
    id: id('nineGaps', 'six'), title: 'The first six', land: LAND, again: true, when: { realm: 2, hours: [6, 18], done: [id('nineGaps', 'straw')] },
    asks: ['Six tops, six flags, in any style you have. “Some hop it,” says Shuo, “and some glide. One man said that he walked, and I was not looking, so I had to let him have it.”'],
    parts: [{ is: 'marks', inOrder: true, within: 70, marks: marks('flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6'), spoilt: { fell: 'Straw. “Which one was it?” calls Shuo, and by the time you have it out of your ears you know.' } }],
    end: 'On the sixth flag you remember not to bow.',
    later: { asks: ['“Six tops,” says Shuo. “I have shaken up the straw. That is to say, I fell in it.”'], ends: ['“I saw the fourth one,” says Shuo. “I shall not say anything about the fourth one.”', 'A boy on the start platform claps, and then asks whether you meant the third.', 'You are over. Behind you Shuo tries it himself, and you hear the straw.'] },
  },
  {
    id: id('nineGaps', 'nine'), title: 'All nine', land: LAND, keep: 'one half of a blue ribbon; the other half is on the ninth flag', use: { is: 'show', to: `${LAND}:lowcloudLanding.gao`, says: 'Lift Captain Gao lays the ribbon over his palm and moves the hand up and down a little. Then he looks at you, from the boots to the hat. “You were a barrel and a half,” he says. “You are a barrel and a quarter. I do not know what you have put down, but I would leave it there.”' }, gives: { insight: 'wind' }, when: { realm: 3, hours: [6, 18], done: [id('nineGaps', 'six')] },
    asks: ['After the sixth the gaps are wider than anybody can hop, and the seventh has a wind of its own, which it keeps for people it does not know. “Do not go from flag to flag,” says Shuo. “Fly one long line that happens to pass them. Look at the next flag before you have got to this one.”'],
    parts: [{ is: 'marks', inOrder: true, within: 100, marks: marks('flag1', 'flag2', 'flag3', 'flag4', 'flag5', 'flag6', 'flag7', 'flag8', 'flag9'), spoilt: { fell: 'Straw again, and a flag going by above you. “That was nearly a line!” shouts Shuo.' } }],
    end: 'Nobody cheers. You stand on the ninth and feel which way it is all going. Back at the start Instructor Shuo sits down, slowly, feeling for the bench behind him with one hand first.',
  },

  // ---- The Star Needle
  {
    id: id('starNeedle', 'ring'), title: 'Hold the ring', land: LAND, pay: { itemId: 'fate_thread' }, again: true, when: { realm: 3, hours: [20, 4], sky: ['clear'] },
    asks: ['“Hold that,” says Watcher Yin, “and do not breathe on it.” It is a ring of brass as wide as your arms can reach. Through it there are far fewer stars, and they look as if they had been sent for.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'ring' },
      at('heart', '“The Heart,” she says, and writes. “Punctual. No imagination, but punctual.”', 25),
      at('ghost', '“The Ghost. Late. It will say that there was cloud.”', 25),
      at('girl', '“The Girl. Do not nod, you will shake the whole north.”', 25),
    ], spoilt: { left: '“That was the Ox,” she says, “and now it is nowhere. I shall have to write ‘nowhere’.” Take hold of the ring again.' } }],
    end: 'She reads the night back to you like a list of shopping. Then the moon comes up, and she says something to it that is not in any chart, and goes in.',
    later: { asks: ['“Either you are late or the Ox is early,” says Watcher Yin. “Hold that.”'], ends: ['She finds a star that she has written down twice, and is short with it.', 'There is soup afterwards. She asks what you thought of the north, and does not wait for the answer.', 'The moon is up before she has finished. She shuts the book in its face.'] },
  },
  {
    id: id('starNeedle', 'missing'), title: 'One star short', land: LAND, gives: { insight: 'star' }, when: { realm: 3, hours: [20, 4], sky: ['clear'], done: [id('starNeedle', 'ring')] },
    asks: ['“There are three stars in the Rooftop,” says Watcher Yin. “I have drawn it every autumn for sixty years. My teacher drew it with three. You have young eyes. Count.”'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Look at the Rooftop through the ring.', marks: [
        at('count', 'Two. Where the third ought to be there is a small piece of dark that is darker than the rest.'),
        at('edge', 'You look for longer. The dark piece has an edge, and the edge has shoulders.', 20),
        at('low', 'You bring the ring down until there is stone in it. That is the top of the Long Stair, against the sky. Somebody is sitting there, one step from the end.', 20),
      ], spoilt: { left: '“Is it cloud?” she says. “If you say that it is cloud I shall push you off.” Look again.' } },
      { is: 'choose', says: 'She has her brush over the third place in the Rooftop, and a drop is gathering on it. What should she put?', options: [
        { id: 'missing', label: 'Missing', says: 'She writes it. She looks at it. “No,” she says, “that is what I should say of a cat.” She writes underneath: “Looked for.”' },
        { id: 'behind', label: 'Behind somebody', says: '“Sixty years,” she says, “and I never thought to ask whether anybody was in the way.” She writes it very small, so that the Nine Star Pavilion will think it is a speck.' },
        { id: 'draw', label: 'Draw it as always', says: 'She puts the dot in. “It has not gone anywhere,” she says. “It is we who cannot see it. If I left out everything I cannot see, this would be a sheet of paper.”' },
      ] },
    ],
    end: 'Towards morning the man on the stair leans over to pour himself some tea. The third star comes out over his shoulder, looks round, and is covered up again.',
  },

  // ---- The Cloudfall
  {
    id: id('cloudfall', 'stand'), title: 'Stand in it', land: LAND, gives: { insight: 'cloud' }, when: { realm: 3, hours: [15, 21], every: { days: 3, on: 1 } },
    asks: ['Today the cloud is full. It comes over the edge as wide as a river, and falls, and makes no sound whatever. People step back from it all the same, as they would from a wet dog.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('edge', 'It goes over your feet first. You still have them. You ask them to move, and they do.'),
      { id: 'in' },
      at('white', 'There is no up in here. You put out a hand to steady yourself on something, and there is nothing, and you do not fall over.', 45),
      at('under', 'Something goes by you, going down, that is not cloud. It seems to know where it is wanted.', 30),
    ], spoilt: { left: 'You stepped out. The edge was a good deal nearer than you had thought. Take a breath, and go in again.' } }],
    end: 'You walk out on the side you went in by. Your hair is white with drops, and so are your eyebrows. The flat stone has kept you a dry place to sit.',
  },
  {
    id: id('cloudfall', 'ledge'), title: 'What it left', land: LAND, keep: 'a red float that fell upwards', use: { is: 'map', place: 'leviathanCoast:womanWhoFishesWithoutALine', name: 'The Woman Who Fishes Without a Line' }, when: { realm: 3, hours: [5, 12], every: { days: 3, on: 2 }, done: [id('cloudfall', 'stand')] },
    asks: ['The cloud has gone down in the night, and there is a ledge under the edge that nobody sees while it falls. It has left things there. Not all of them came from above.'],
    parts: [{ is: 'marks', marks: [
      at('float', 'A fishing float, painted red. They paint them red at Saltgrass, eighty metres down, and they do not throw them that well.'),
      at('voice', '“And shut the gate after you,” says the air beside your ear, in a woman’s voice. It must have been lying here since last night.'),
      at('dry', 'A patch of rock that is dry, with two feet to it. It is where you stood.'),
      at('bed', 'Where the wet ran longest, small grey shelves have come up overnight, each with a drop on its lip.'),
    ] }],
    end: 'Its owner’s mark is scratched in the float. Under that is an older one: a rock, and somebody on it with a rod and no line.',
  },

  // ---- The Field of Empty Robes
  {
    id: id('fieldOfEmptyRobes', 'mend'), title: 'Mend what the wind tore', land: LAND, pay: { itemId: 'spirit_thread' }, again: true, when: { realm: 4, hours: [6, 18] },
    asks: ['“It goes for the left sleeves,” says Ying Suyi. “I do not know why. I have stopped being offended.” She gives you a needle, and grey thread for the grey ones. She will not have a stranger’s colour on anybody.'],
    parts: [{ is: 'marks', holding: 'needle', marks: marks('robe1', 'robe2', 'robe3', 'robe4'), spoilt: { touched: 'That sleeve was warm. Ying Suyi shakes her head at you across three rows: not that one. She lets you thread the needle again, for as long as it takes.' } }],
    end: 'They all fill at once, and wave, and hang down. “It is only wind,” she says, and she waves back.',
    later: { asks: ['“Left sleeves again,” says Ying Suyi, and holds out the needle and the grey thread.'], ends: ['She looks at your stitches, and undoes one of them. “He was particular,” she says.', 'She gives you half of her bread at the bench. She has brought more than she can eat, as she does every day.', 'By the time that you have put the needle back the wind has got up again. She looks at the sleeves, and rolls up her own.'] },
  },
  {
    id: id('fieldOfEmptyRobes', 'hems'), title: 'Read the hems', land: LAND, when: { realm: 4 },
    asks: ['Those who failed at the summit left nothing behind but what they had on. Their names are not on the poles. “Turn up the hem,” says Ying Suyi. “That is where people put what they do not want to say at the door.”'],
    parts: [{ is: 'marks', marks: [
      at('hem1', '“Wear the grey one under this. It is colder than you think.” Very small stitches, and too many of them.'),
      at('hem2', 'A name, and after it in other thread: “If found, let him be. He will only go again.”'),
      at('hem3', 'Seven knots in a row, one for each time. There is a length of thread left over.'),
      at('hem4', 'Coins are sewn into this one: enough for the road home, and one more, for something hot.'),
      at('hem5', 'It has been let down twice. Whoever this was first tried it before they had finished growing.'),
      at('pole', 'Number forty-one is a pole and nothing else. The grass round it is trodden flat, as if somebody came by of an evening to see whether it was still free.'),
    ] }],
    end: '“That one is blue,” says Ying Suyi, who has not looked up. “He walks on the Ledges, about sunset. I have it all ready. I cannot leave the others.”',
  },
  {
    id: id('fieldOfEmptyRobes', 'walker'), title: 'Number forty-one', land: LAND, gives: { insight: 'death' }, when: { realm: 4, hours: [17, 21], done: [id('fieldOfEmptyRobes', 'hems')] },
    asks: ['Others on the Cloud-Sea Ledges will fight you about what they saw at the top. This one in the blue has not been told that he ever got there.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Find him before it is dark.', marks: [
        { id: 'ledge1' },
        at('ledge2', 'A footprint in the frost, going up. Another beside it, going up. They are the same foot, and there are hundreds.'),
        at('him', 'He sits with his legs over the edge, and moves along to make room. “I am only getting my breath,” he says. “It cannot be far now.”'),
      ] },
      { is: 'choose', says: 'The sun is on the last few steps, a long way up. What do you say?', options: [
        { id: 'told', label: 'You have been there. You fell', says: '“Oh,” he says, and thinks about it. “Recently?” You tell him. He gets up at once and pulls his robe straight. “Then I have been keeping somebody waiting,” he says.' },
        { id: 'place', label: 'They have kept you a place', says: '“Has it a view?” he says. All the way up, you tell him. He walks back beside you, and the grass does not bend where he goes. When he can see the poles he begins to hurry.' },
        { id: 'ask', label: 'What is it like at the top?', says: '“I will tell you when I,” he says, and stops with his mouth open. He looks up at it. He looks down, and that takes him longer. “It was a very good try, though,” he says. “Was it not?” It was.' },
      ] },
    ],
    end: 'In the morning there is a blue robe on number forty-one. The sleeves are crossed over the front, as one leaves a thing for somebody else to put away. Ying Suyi goes over it for tears, twice, and puts her needle back in her collar.',
  },

  // ---- The Stair That Goes Down
  {
    id: id('stairThatGoesDown', 'broom'), title: 'A fourth broom', land: LAND, when: { realm: 4 },
    asks: ['Three brooms stand at the head of the stair, in order of age. The first is worn down to its string, and has been put away as carefully as the others.'],
    parts: [
      { is: 'marks', says: 'Make them a new one.', inOrder: true, holding: 'broom', marks: [at('twigs', 'Birch, from the one birch there is. It leans out so far that you gather the twigs with your eyes shut.'), at('pole', 'A straight one is not to be had up here. You take one with a bend, and find that it goes round the back of the steps rather well.'), { id: 'string' }] },
      { is: 'marks', nextDay: true, says: 'Go and see whether it suits.', marks: marks('look') },
    ],
    end: 'It is standing first in the row now. Its twigs have a bend in them, all one way, from somebody left-handed. You listen for a while. You have the feeling that further down somebody has stopped sweeping, and is listening too.',
  },
  {
    id: id('stairThatGoesDown', 'count'), title: 'Forty down, forty-one up', land: LAND, gives: { insight: 'void' }, when: { realm: 4 },
    asks: ['It is forty steps to the landing. Everybody who has come back up agrees that it is forty-one. Whoever goes straight down finds a landing with nothing on it, and whoever goes straight up finds only that they are tired.'],
    parts: [{ is: 'solve', says: 'Somebody has scratched it on the wall by the first step: “Go half the way. Think better of it. Then go up by the one you did not count, and stand there.”', turns: [{ id: 'one', label: 'Take one step' }, { id: 'ten', label: 'Take ten steps' }, { id: 'turn', label: 'Turn round' }, { id: 'five', label: 'Take five steps' }], right: ['ten', 'ten', 'turn', 'one'], wrong: 'You are on the top step, with the wind behind you. You do not remember the way back. Behind you somebody has swept it.' }],
    end: 'There was no step here when you came down. It is quite dry, and nobody has ever worn it. You stand on it, between the twentieth and the twentieth, and for a little while you are not on the way anywhere. When you go on, there is something on the landing.',
  },
  {
    id: id('stairThatGoesDown', 'tablet'), title: 'Who built the Long Stair', land: LAND, keep: 'a rubbing of nineteen names', use: { is: 'show', to: `${LAND}:manOnTheLastStep.man`, says: 'He goes down the nineteen names with one finger, not fast. At Shi Gen he stops. “He burnt the rice,” he says. “One could smell it up here. They asked me to lift my feet, and I did, and when I put them down again they had all gone home to eat.” He gives it back. “It is a good step,” he says.' }, when: { realm: 4, done: [id('stairThatGoesDown', 'count')] },
    asks: ['A tablet stands on the landing. The letters are deep and square and all of one size, as they are when somebody is used to cutting them for shops.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('part1', '“We were nineteen, from the huts below, where the boats come in. We cut doorsteps. A monk came and asked for a stair. We asked how high, and he pointed.”'),
      at('part2', '“None of us had made a stair before. So we made this one first, downwards, where nobody would see. Some of the steps are bad. Mind the ninth.”'),
      at('part3', '“The other took us sixty-one years. Where it came out there was a man already sitting. We asked him to lift his feet.”'),
      at('part4', '“Somebody has put a slab at the bottom that says we shall all be asked why. That is not our work. We never asked anybody why. We asked how high.”'),
      at('names', 'Then nineteen names, and under them: “We did not go through at the top. It was Shi Gen’s turn to cook. We went home the way we had come, and swept it as we went.”'),
    ] }],
    end: 'It does not say that they stopped.',
  },

  // ---- The Porter With the Stove
  {
    id: id('porterWithTheStove', 'watch'), title: 'While Kuan sleeps', land: LAND, pay: { stones: 12 },
    asks: ['“I have not lain down since the pavilion,” says Kuan. “It is on my back, you see. And if I set it on the ground here the wind has it out before I have shut my eyes.” He is already undoing the straps.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'stove', marks: [
      { id: 'straps' },
      at('open', 'The wind comes across the flat with nothing in its way but you. You turn your back to it, and the stove purrs.'),
      at('feed', 'It wants feeding. You give it a pine cone. It thinks about it, and then goes up red to the lid.', 25),
      at('rock', 'He is asleep behind a low rock, with his mouth open. He is still leaning forward.', 25),
    ], spoilt: { down: 'You set it down, only for a moment, and it went blue. You have your hands round it now, and you are talking to it. Begin again.', ran: 'You ran, and it roared, and ate everything it had. Go back to the straps, and let it get its breath.' } }],
    end: 'He wakes by himself, puts a hand flat on the lid, and then takes yours and looks at the palm. “You kept it on the windy side of you,” he says. “That is right. It is no use both of you being cold.”',
  },
  {
    id: id('porterWithTheStove', 'supper'), title: 'Supper on the way', land: LAND, gives: { item: 'herb_braised_meat' },
    asks: ['“If you have something to put in it, it can cook while we walk,” says Kuan. “I do not stop for meals. It would be a pity to stop for meals, with the kitchen here.”'],
    parts: [
      { is: 'give', says: 'What goes in the pot?', gives: [[{ itemId: 'beast_meat', qty: 3 }], [{ itemId: 'spirit_rice', qty: 5 }], [{ itemId: 'willow_perch', qty: 1 }], [{ itemId: 'jade_ginseng', qty: 1 }]] },
      { is: 'marks', inOrder: true, says: 'Walk behind him, and stir when he tells you.', marks: [at('stir1', '“Now,” he says, over his shoulder. You stir. He is up to his chin in steam and it is running off his hat.'), at('stir2', 'He takes something green out of the lining of his coat and passes it back to you without a word. It goes in.'), { id: 'pavilion' }] },
    ],
    end: 'He sits down with his back to you, so that you can both reach. It is far better than what you gave him. He wraps up what is over, and will not hear of keeping it: he would only have to carry it.',
  },

  // ---- Undercliff
  {
    id: id('undercliff', 'ore'), title: 'By ring and by weight', land: LAND, pay: { itemId: 'iron_ore' }, again: true, when: { hours: [6, 18] },
    asks: ['“Iron gives one clear note and stops,” says Ruan. “Copper goes on about it. Meteoric iron says nothing, and is twice what you thought when you lift it. Earth marrow you hear in the knees. And violet gold has an echo, wherever you are.” He is deaf in one ear, and uses the other for this.'],
    parts: [{ is: 'guess', says: 'A lump comes down the rope, black with dust like all the others. You hit it. What is it?', tries: 2, wrong: 'Ruan takes it from you and holds it against his jaw. He puts it in the right basket without saying which one that is.', among: [
      { id: 'iron', label: 'Cold iron ore', tell: 'It says one thing, once, and that was all it had to say.' },
      { id: 'copper', label: 'Spirit copper ore', tell: 'You put the hammer down. You hang it on its nail. You could go and have your dinner.' },
      { id: 'black', label: 'Black meteoric iron', tell: 'You take it in one hand, and think again, and take it in both. The hammer might as well have hit a mattress.' },
      { id: 'marrow', label: 'Earth marrow crystal', tell: 'You did not hear anything. You seem to have sat down.' },
      { id: 'violet', label: 'Violet gold ore', tell: 'You look round to see who answered. There is only the wall, and it is too near.' },
    ] }],
    end: '“Good,” says Ruan, rather loudly. You will have to say it again on the other side, he tells you, if you would like him to hear what you said.',
    later: { asks: ['“One note is iron,” says Ruan. “Copper goes on. Meteoric says nothing, and is heavy. Marrow is in the knees, and violet gold answers back.” He gives you the hammer.'], ends: ['“THAT IS WHAT I MAKE IT,” says Ruan. He had his good ear to the bench the whole time.', 'He nods, and puts it in its basket. Then he has you hit his lunch, which has gone hard, and laughs until he coughs.', '“Good,” says Ruan. At the next bench a sorter quietly takes something out of one basket and puts it in another.'] },
  },
  {
    id: id('undercliff', 'bag'), title: 'The midwife’s bag', land: LAND, pay: { stones: 15 },
    asks: ['Somebody in Ramstone has begun three weeks early. The goods rope takes one at a time. “Me first,” says Granny Hua, who is in the basket already. “Then the bag, with a person holding it. It has never been up by itself.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'bag', marks: [
      { id: 'bag' },
      at('basket', '“Do not look at the wheel!” shouts the rope master, so you do. It is held on with string. Later he tells you that the string is only so that people look at it, and not at the ground.'),
      at('top', 'The next basket up has a hen in it. Somebody has paid full fare for her.'),
      { id: 'ramstone' },
    ], spoilt: { down: 'You put it down to get a better grip. Something in it rolled out, and it is halfway to the ropeyard by now. Go back to the bottom.' } }],
    end: 'It is a girl, and she has opinions. Granny Hua undoes the bag at last and takes out a bun. “I have not needed the rest of it in years,” she says, “but they like to see it come in at the door.”',
  },
  {
    id: id('undercliff', 'lesson'), title: 'The lesson at the back', land: LAND, when: { hours: [8, 16] },
    asks: ['There is no wind under the cliff, except in the one yard that was free, where the ropes come down. That is the school. Teacher Fei stands at the front of it and shouts. He would like to know what arrives.'],
    parts: [
      { is: 'marks', inOrder: true, says: 'Walk along the rows and read what they have written.', marks: [
        at('front', 'The front row has: “The great river rises in the west, and is fed by eleven streams.”'),
        at('middle', 'The middle row has: “The great liver rises in the vest, and is fed by eleven creams.”'),
        at('back', 'The back row has: “The grey diver hides in the chest, and is wed to a heavenly queen.” It is by far the neatest. Somebody has drawn her.'),
      ] },
      { is: 'choose', says: 'He reads all three, and turns the last one over to see whether there is more. What should he do?', options: [
        { id: 'inside', label: 'Hold it in the sorting hall', says: 'It is quiet there. For the first time he can hear the class when he stops talking. He moves them back into the wind after a week.' },
        { id: 'chalk', label: 'Write it on the wall instead', says: 'He writes it large. The children copy it in silence. By the end of the month the ropemen, who can see that wall from the basket, know a great deal about rivers.' },
        { id: 'back', label: 'Let the back row teach it', says: 'The smallest of them comes to the front and tells it: the diver, the chest, the queen. Nobody coughs. Afterwards Teacher Fei asks, quite humbly, what became of the queen.' },
      ] },
    ],
  },
  {
    id: id('undercliff', 'overdue'), title: 'Eleven years late', land: LAND, when: { hours: [8, 17] },
    asks: ['There is a book under Teacher Fei’s bed that belongs to the library on the rock. “He has a glass up there,” says Teacher Fei. “I have seen the sun on it. I have not gone out on a clear day since the spring of the floods.” Would you take it back?'],
    parts: [{ is: 'marks', inOrder: true, holding: 'book', marks: [
      { id: 'book' },
      at('winch', '“Books, is it,” says the man at the winch. “They always go up with their faces covered.”'),
      at('kang', 'Scholar Kang looks at where the marker is. “He has forty pages to go,” he says. He writes on a slip, shuts it in the book, and gives it back to you.'),
    ], spoilt: { down: 'You put it down on the wet stone. Teacher Fei, who has been watching from behind a shutter, makes a sound like a hinge. Begin again.' } }],
    end: 'The slip says: “Not late. Still reading.”',
  },

  // ---- The Sunken Stream
  {
    id: id('sunkenStream', 'chain'), title: 'In by the chain', land: LAND, when: { realm: 1, hours: [4, 10] },
    asks: ['In the morning the stream is low enough to walk in. A chain goes along the left wall, and a lamp stands on the bank, with a note on it: “Leave this here. They have never seen one, and it is not for us to begin.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('bank', 'You put your hand on the chain, and then there is only your hand and the chain.'),
      at('bend1', 'It is furred and cold. Every so often there is a link worn smooth. That is where people stop and think about going back.'),
      at('bend2', 'Something goes past your knee. It comes back to find out what you were.'),
      at('bend3', '“Good evening,” says a voice, close by. It is morning. You do not like to say so.'),
    ], spoilt: { left: 'You let go of the chain. There were a great many ways to go, all of them down. You are on the bank again, and wet to the ears.' } }],
    end: 'A dry shelf, and a man sitting on it. He has a lamp, and it is not lit. “It keeps my hands company,” he says.',
  },
  {
    id: id('sunkenStream', 'touch'), title: 'What have you got hold of', land: LAND, pay: { itemId: 'stream_minnow' }, again: true, when: { realm: 1, hours: [4, 10], done: [id('sunkenStream', 'chain')] },
    asks: ['“The fish here are not shy,” says Dai Ming. “They have never met anybody. They lie in your hand, just as cold as the water, and wait to be told. An eel has left before you are sure. Roots do not mind you. After that it is boots.”'],
    parts: [{ is: 'guess', says: 'You put both hands down into the dark, and they close on something. What is it?', tries: 2, wrong: '“No,” says the dark. After a moment it says it again, to itself, and enjoys it.', among: [
      { id: 'fish', label: 'A fish', tell: 'You are not certain that you have hold of anything. Then it opens its mouth and shuts it, against your thumb.' },
      { id: 'eel', label: 'An eel', tell: 'It was about as long as that. It was about there.' },
      { id: 'root', label: 'A root', tell: 'You pull. It goes on into the wall. Somewhere up in the daylight a leaf must have moved.' },
      { id: 'boot', label: 'A boot', tell: 'There is gravel in it, and a row of small round holes down the front.' },
      { id: 'foot', label: 'Dai Ming’s foot', tell: 'It is a good deal warmer than the water. It has begun to laugh.' },
    ] }],
    end: '“It is,” says Dai Ming. “It takes most people a year to believe their hands.” When you come out into the day there is a fish in your sleeve. You did not feel him put it there.',
    later: { asks: ['“Good evening,” says Dai Ming. “Hands in. A fish lies still, an eel has gone, a root goes on into the wall. After that it is boots.”'], ends: ['“It is,” says Dai Ming. When you get out, the fish is in your hat.', 'Something lands in your lap, wet. “That one was going your way,” says Dai Ming.', '“It is,” says Dai Ming, and hands you a fish, and asks what you are worried about, because your hands are cold.'] },
  },
  {
    id: id('sunkenStream', 'fall'), title: 'Behind the fall', land: LAND, gives: { insight: 'water' }, when: { realm: 1, hours: [4, 10], done: [id('sunkenStream', 'chain')] },
    asks: ['“It goes on,” says Dai Ming. “I have never been. I have the third bend, and somebody has to have it. But the water that comes round it has been shouted at by something.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('fourth', 'The chain ends. There is a rope after it, and after the rope a row of holes, each just the size of a hand.'),
      at('loud', 'You cannot hear your own feet any more. Then you cannot hear yourself think that.', 15),
      at('grey', 'There is a grey door ahead, and it is moving.', 15),
      { id: 'shelf' },
    ], spoilt: { left: 'You turned back at the noise. Most of it was coming from in front of you. Begin again from the third bend.' } }],
    end: 'You are standing at the back of Underfall’s fall, on a dry shelf with a row of pebbles on it that some child was proud of. Through the water you can see women washing clothes, all in pieces, and put together again. One of them waves. She must do that to the fall every morning.',
  },
];
