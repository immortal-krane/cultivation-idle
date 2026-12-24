// The new places of Kunlun: who stands there, what they say and what can be looked at (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
// Drafts, every word of them. What is done there is tasks/lands/kunlun.ts.
import type { Spot } from '../types';

const LAND = 'kunlun';
const id = (place: string, word = ''): string => `${LAND}:${place}${word && `.${word}`}`;

export const KUNLUN_SPOTS: Spot[] = [
  {
    id: id('douIronWoolClan'),
    standing: [
      [{ met: 'tie', days: 1 }, { met: 'mian', days: 1 }],
      [{ did: id('douIronWoolClan', 'shear') }],
      [{ did: id('douIronWoolClan', 'spin') }, { met: 'hong', days: 2 }],
      [{ did: id('douIronWoolClan', 'apology') }, { met: 'jin', days: 3 }, { met: 'yin', days: 3 }],
    ],
    people: [
      {
        id: 'jin', name: 'Dou Jin', who: 'One of the twin aunts who lead the clan. She sits on the left.', look: 'oldWoman', offers: [id('douIronWoolClan', 'apology')],
        lines: [
          { says: 'Ram, there is somebody at the gate. Tell my sister to put out a bowl. Tell her not the chipped one.' },
          { says: 'Our wool stopped an arrow in my mother’s time. It was her own brother’s arrow. He was very sorry, and he was a very poor shot.', when: [{ met: 'jin', days: 2 }] },
          { says: 'She has it on now, under her sleeve. She thinks that I do not see. I have mine on as well.', when: [{ chose: id('douIronWoolClan', 'apology'), as: 'threads' }] },
          { says: 'You told us both the same thing. It was a shameless piece of work, and she thinks so too. She said it to me at breakfast. To me.', when: [{ chose: id('douIronWoolClan', 'apology'), as: 'sorry' }] },
          { says: 'I had not heard her voice from the front for thirty years. It has got lower. I expect that mine has.', when: [{ chose: id('douIronWoolClan', 'apology'), as: 'door' }] },
        ],
      },
      {
        id: 'yin', name: 'Dou Yin', who: 'The other one. She sits on the right, and has a cough when it suits her.', look: 'oldWoman',
        lines: [
          { says: 'Ram, say to my sister that it was she who chipped it.' },
          { says: 'People ask what we fell out over. It was a gate. Somebody had left it open. I could tell you who, but that would be the ram’s business.', when: [{ met: 'yin', days: 2 }] },
          { says: 'It was not I who left the gate open. It was not she either, it turns out. We asked. It was Tie’s father. He has been dead for nine years, and we were very fond of him.', when: [{ did: id('douIronWoolClan', 'apology') }] },
        ],
      },
      {
        id: 'tie', name: 'Dou Tie', who: 'He shears. He has a flat nose, and it was not born that way.', look: 'townsman', offers: [id('douIronWoolClan', 'shear')],
        lines: [
          { says: 'They lick the iron out of the cliffs all winter. By spring you can hear them coming. Do not wear a compass.' },
          { says: 'You kept uphill of him. My cousin did not, and he works indoors now.', when: [{ did: id('douIronWoolClan', 'shear') }] },
          { says: 'The rams do not know what to do with themselves since the aunts are talking. They stand under the window and wait to be told something.', when: [{ did: id('douIronWoolClan', 'apology') }] },
        ],
      },
      {
        id: 'mian', name: 'Dou Mian', who: 'She spins.', look: 'townswoman', offers: [id('douIronWoolClan', 'spin')],
        lines: [
          { says: 'Mind the wall. There are some ends in it.' },
          { says: 'Twelve snapped this morning, and it is the cold. When it is not the cold it is me, but it is mostly the cold.', sky: ['snow'] },
          { says: 'Hornfold spins as well, you know. Very soft. You could drop an egg on it. I do not say anything against it.', when: [{ met: 'mian', days: 2 }] },
          { says: 'You have a lining from us now. When you are hit, come and tell me where. I am keeping a drawing.', when: [{ did: id('douIronWoolClan', 'spin') }] },
        ],
      },
      {
        id: 'hong', name: 'Dou Hong', who: 'She has the dye house. Her hands are red to the elbow.', look: 'townswoman',
        lines: [
          { says: 'It takes red, and it takes a sort of brown. If you want blue you must ask a sheep.' },
          { says: 'Every one of us had the red thread on when we were an hour old. Then you grow out of it, and it goes on a horn. It is the only thing that I dye that nobody pays for.', when: [{ met: 'hong', days: 2 }] },
          { says: 'Out of white! My own grandmother. Seventy years, and she never told anybody. I should have done just the same.', when: [{ did: id('douIronWoolClan', 'apology') }] },
        ],
      },
      {
        id: 'sheng', name: 'Dou Sheng', who: 'He packs for the army, and has a list.', look: 'townsman',
        lines: [
          { says: 'Four hundred linings for Frostmarch by the first snow. They write that it is urgent. It has been urgent since my grandfather.' },
          { says: 'The quartermaster sends back the ones with holes in them. Nobody asked him to. He puts a note in each, with the name of whoever is still walking about.', when: [{ met: 'sheng', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'pen', name: 'The pen', use: 'Look over the wall', text: [{ says: ['Five rams the colour of old nails. One of them licks the hinge of the gate, slowly, with his eyes shut, as other people suck a sweet.'] }] },
      { id: 'horns', name: 'The hall of horns', use: 'Look along the wall', text: [{ says: ['The clan has no tablets for its dead. It has a horn for every year, and on it the threads of whoever was born in that one. Some are bare. One bad winter has none, and somebody has hung a bell on it so that it should not be alone.'] }] },
      { id: 'vat', name: 'The red vat', use: 'Sit down on the edge', text: [{ says: ['It is kept warm day and night, and everybody has some reason to come through the dye house in winter.'] }], seat: 'The wind goes by outside, dragging at the doors, and the red turns over once in a while by itself.' },
    ],
  },
  {
    id: id('unswornHouse'),
    standing: [
      [{ met: 'shang', days: 1 }, { read: 'errand' }],
      [{ did: id('unswornHouse', 'papers') }, { met: 'ke', days: 2 }],
      [{ did: id('unswornHouse', 'who') }, { did: id('unswornHouse', 'hall') }],
      [{ did: id('unswornHouse', 'form') }, { met: 'qiao', days: 4 }],
    ],
    people: [
      {
        id: 'shang', name: 'Teacher Shang', who: 'He teaches the five, and says that he does not.', look: 'oldMan', offers: [id('unswornHouse', 'papers'), id('unswornHouse', 'hall'), id('unswornHouse', 'form')],
        lines: [
          { says: 'Come in. We are not a sect. I say so to everybody at the door. It saves them from bowing.' },
          { says: 'In the Halls the name board lies on its face. The miners say that whoever reads the name must take it up. We know the name, of course. Our great-grandparents told us. We have not told anybody that we know.', when: [{ met: 'shang', days: 2 }] },
          { says: 'You have been to the back court. Nineteen! He always told everybody at home that it had been twenty.', when: [{ did: id('backPracticeCourt', 'wall') }] },
          { says: 'I hold the broom, these days, and stand there. An Zhi has asked me whether I should like to sit down. I had not thought of it.', when: [{ chose: id('unswornHouse', 'hall'), as: 'practise' }] },
          { says: 'It leaves crumbs, supper. I sweep them up in the morning. In all my life I have never swept that floor and had something to show for it.', when: [{ chose: id('unswornHouse', 'hall'), as: 'supper' }] },
          { says: 'Six brooms. I have had to teach them all my way of doing the corners. I suppose that I shall have to call that teaching.', when: [{ chose: id('unswornHouse', 'hall'), as: 'keep' }] },
        ],
        asks: [
          { id: 'oath', ask: 'Why may you not take an oath?', says: 'It has to be spoken before the Patriarch, and the Patriarch has to say “Heard”. We have the words. We have a chair. It is the “Heard” that we are short of.' },
          { id: 'fell', ask: 'What happened to the sect?', says: 'I do not know. That is not modesty. There were six who could have said that they were not there, and they said so all their lives. Nobody ever came to them who could say more.', when: [{ did: id('unswornHouse', 'papers') }] },
        ],
      },
      {
        id: 'ke', name: 'Smith Ke', who: 'He has the forge shed.', look: 'townsman',
        lines: [
          { says: 'I straighten what they bend. An honest trade. If they were any better I should have to go back to ploughshares.' },
          { says: 'There is good iron in the Broken Halls, and I do not touch it. It is not that it would be stealing. It would be a relative.', when: [{ met: 'ke', days: 2 }] },
          { says: 'It was very good vinegar. I should like that to be known. Whoever chose those jars knew what they were doing.', when: [{ chose: id('unswornHouse', 'hall'), as: 'supper' }] },
        ],
      },
      {
        id: 'luo', name: 'Luo Heng', who: 'The eldest of the five. One of his boots squeaks.', look: 'youthMale',
        lines: [
          { says: 'I have oiled it. I have changed the sole. I gave them to my brother, and they were quiet as mice. So it is my foot.' },
          { says: 'You all know me by the boot. Fine. I have begun to put the other one down first.', when: [{ did: id('unswornHouse', 'who') }] },
        ],
      },
      {
        id: 'an', name: 'An Zhi', who: 'She counts.', look: 'youthFemale', offers: [id('unswornHouse', 'who')],
        lines: [
          { says: 'You took thirty-one steps from the gate. Most people take twenty-eight. Did you stop to look at the hall?' },
          { says: 'I counted what the six brought back. It comes to forty jars and nine songs, and one word that none of us will explain to the others.', when: [{ met: 'an', days: 2 }] },
          { says: 'On six. You were right. It was always on six. I am going to do it on five, and please do not tell Tong Yu.', when: [{ did: id('unswornHouse', 'who') }] },
        ],
      },
      {
        id: 'shi', name: 'Shi Wu', who: 'He works in the forge before breakfast.', look: 'youthMale',
        lines: [
          { says: 'Smith Ke says that you quench a blade in oil. My great-grandfather’s notes say vinegar. I have proposed it three times. He says over his dead body, and not out of that jar.' },
          { says: 'I went to the Broken Halls once, by night. I only wanted to see it. I found the kitchen. The hooks are lower than ours. They must have been short.', when: [{ met: 'shi', days: 2 }] },
        ],
      },
      {
        id: 'tong', name: 'Tong Yu', who: 'He laughs before he hits.', look: 'youthMale',
        lines: [
          { says: 'It is not that anything is funny. It is that I know what comes next and you do not.' },
          { says: 'I hold my breath now. So then I hiccup. An Zhi says that this is worse, and she has it in numbers.', when: [{ did: id('unswornHouse', 'who') }] },
        ],
      },
      {
        id: 'qiao', name: 'Qiao Man', who: 'She does not say much.', look: 'youthFemale',
        lines: [
          { says: 'She nods. It seems to have been a good morning, on the whole.' },
          { says: 'She moves along the bench. She has brought two cups out today, and she would like it to be thought that this was a mistake.', when: [{ met: 'qiao', days: 3 }] },
          { says: '“Third row,” says Qiao Man. “I go there too. At night.” She thinks it over. “In socks,” she says. It is the longest that anybody has heard her speak.', when: [{ did: id('unswornHouse', 'form') }] },
        ],
      },
    ],
    things: [
      {
        id: 'errand', name: 'The Book of the Errand', use: 'Read it', text: [{ says: [
          '“We were Pei, Shi, Luo, the two An and me. We sold thirty-nine of the jars, one at a time, on the road up and down this coast. It bought the first roof.”',
          '“We went up once to look. We did not find anybody. We shut such doors as there were. Pei turned the board over on to its face himself, and he said it was so that the rain should not get at the letters.”',
          '“After that we did not go again. One can see it from the garden. We planted beans there, and they have done well. They are tall by now.”',
        ] }],
      },
      { id: 'list', name: 'A planting list', use: 'Read the list', text: [{ says: ['It is for a garden under the south cliffs, where the sect grew its medicine. Six beds. “One, for fevers. Two, for bones. Three, for coughs. Four, for people who have come home. Five and six, whatever the cook wants.”', 'Four has been underlined. None of them has ever gone to look. It is a long way down, and somebody might have built on it.'] }] },
      { id: 'jar', name: 'The fortieth jar', use: 'Look at the jar', text: [{ says: ['Brown, stoppered, sealed. There is a clean ring in the dust round it, for they lift it down on one day in the year and put it back. Nobody knows what to do with it. It is, after all, an errand that they have not finished.'] }, { says: ['It is empty, and has been washed. Somebody has put beans in it, in flower.'], when: [{ chose: id('unswornHouse', 'hall'), as: 'supper' }] }] },
      { id: 'hall', name: 'The swept hall', use: 'Sit down on the boards', hidden: { until: [{ did: id('unswornHouse', 'hall') }], hint: 'The door stands open, and the floor shines. A broom leans across it, not quite in the way.' }, text: [{ says: ['Two hundred and twelve boards, and a chair at the end that nobody sits on. There is a cushion on it all the same, and the cushion gets beaten on the first of the month.'] }], seat: 'In the third row there are three hollows in the boards, a long step apart. Your feet find them by themselves.' },
    ],
    changed: [
      { id: 'bootsOutside', when: [{ chose: id('unswornHouse', 'hall'), as: 'practise' }] },
      { id: 'supperTable', when: [{ chose: id('unswornHouse', 'hall'), as: 'supper' }] },
      { id: 'sixBrooms', when: [{ chose: id('unswornHouse', 'hall'), as: 'keep' }] },
    ],
  },
  {
    id: id('ropeBasketLibrary'),
    people: [
      {
        id: 'kang', name: 'Scholar Kang', who: 'He lends one book at a time.', look: 'scholar', offers: [id('ropeBasketLibrary', 'first'), id('ropeBasketLibrary', 'second'), id('ropeBasketLibrary', 'marks')],
        lines: [
          { says: 'Did they send up any lamp oil with you? No. Any onions? Then it must be the books you want. Do sit down. It happens so seldom.' },
          { says: 'I came up here for a week, to read something in peace. I had it nearly finished when I found out what was on the shelf beside it.', when: [{ met: 'kang', days: 2 }] },
          { says: 'No basket today, the winch man will not send it in this. You can stay the night, or you can leave as you are. I should stay. We have reached a very good chapter.', sky: ['snow'] },
          { says: 'The other shelf, the one with the curtain. Those are by people who said that they did not know. I have read them all, and I do not know either. It is excellent company.', when: [{ did: id('ropeBasketLibrary', 'first') }] },
          { says: 'Eleven years I looked down at that school with my glass, and wondered what I had done to offend him. He was ashamed! Over a book! I have put another one aside for him, for afterwards. It is shorter. We are neither of us young.', when: [{ did: 'cloudpiercer:undercliff.overdue' }] },
        ],
        asks: [
          { id: 'goat', ask: 'Why do you have a goat?', says: 'There were mice, and I was told that a goat keeps down the grass, and I did not listen properly. She has never harmed a good book. I have looked into that. There were two that I was not sure about, and she was.' },
        ],
      },
    ],
    things: [
      { id: 'goat', name: 'The goat', use: 'Look at the goat', text: [{ says: ['She is standing on the catalogue. She chews from left to right, like somebody reading, and now and then goes back.'] }, { says: ['She looks at the book you have with you, and then at you, and then at the book. She leaves it alone, and eats the string.'], when: [{ did: id('ropeBasketLibrary', 'second') }] }] },
      { id: 'bees', name: 'On Keeping Bees Where There Are None', use: 'Read a page', text: [{ says: ['“First sit still in the place where the bees would be. Do this for a summer.”', '“You will not have any bees at the end of it. But you will know when they get up, and where the wind would trouble them, and what they would be cross about. If any should come after that, they will find somebody who expected them.”'] }] },
      { id: 'roads', name: 'A Short Way Round Kunlun', use: 'Read a page', text: [{ says: ['“From Seafoot go up. When you can no longer hear yourself, you have arrived.”', '“Ramstone: quarries, dust, good people, no hats. Hornfold: rams. Underfall: ask for the back room, it is dry. If anybody tells you of a ledge south of there where the birds sit, go and see it, and take off your shoes.”', 'On the last page: “I left out one house, north of the Halls. They asked me so politely.”'] }] },
      { id: 'seat', name: 'The window seat', use: 'Sit down by the window', text: [{ says: ['It has a view of nothing, on three sides. The basket hangs outside, and turns a little, with a cabbage in it.'] }], seat: 'Pages turn, and it is not always somebody who is turning them.' },
    ],
    changed: [{ id: 'leftWithUs', when: [{ chose: id('ropeBasketLibrary', 'marks'), as: 'stay' }] }],
  },
  {
    id: id('shrineToWhoeverIsNext'),
    people: [],
    things: [
      { id: 'box', name: 'The shrine box', use: 'Lift the lid', offers: [id('shrineToWhoeverIsNext', 'box')], text: [{ says: ['A box, a lid, and no god anywhere. Where the god would be there is a small mirror of polished tin, hung rather low, so that it does for children.'] }, { says: ['A pair of mittens on a string, and a note: “I have hands like shovels. They will fit somebody.” You try them. They will fit somebody.'], when: [{ did: id('shrineToWhoeverIsNext', 'box') }] }, { says: ['The lid, the tin mirror, and under it what people have left. Your coin is not there. In its place lies a good horn button, with a note.', '“I had the coin for the ferry. They would not take it from me either. I have left it at the other end, in case.”'], when: [{ used: `${LAND}:ramWithTheMedicineBag.bag` }] }] },
      { id: 'rack', name: 'The rack of sticks', use: 'Look at the sticks', text: [{ says: ['Ash, thorn, half a broom, and a table leg with a leather loop on it. They go from the longest to the shortest, and the shortest has a face carved on it, for company.'] }, { says: ['All in order. You look along the road both ways, and put the third one straight.'], when: [{ did: id('shrineToWhoeverIsNext', 'rack') }] }] },
      { id: 'bench', name: 'The bench', use: 'Sit down', offers: [id('shrineToWhoeverIsNext', 'rack')], text: [{ says: ['It has two hollows worn in it, a little way apart. One is for those who have come up, and they sit there and look at the sea. In the other one they look at their shoes.'] }], seat: 'Everybody who goes by here says good day, and means it, since they are all out of breath.' },
    ],
  },
  {
    id: id('wellDiggersHouse'),
    people: [
      {
        id: 'ma', name: 'Well digger Ma', who: 'He knows that there is water. He has nine dry holes.', look: 'townsman', offers: [id('wellDiggersHouse', 'windlass'), id('wellDiggersHouse', 'ninth'), id('wellDiggersHouse', 'tenth')],
        lines: [
          { says: 'Mind that one. And that one. If you come to a plank, do not trust it, that is the fourth.' },
          { says: 'People laugh. Let them. I have found nine places where there is no water, and nobody in this land can say as much.', when: [{ met: 'ma', days: 2 }] },
          { says: 'Listen to it! No, listen. That is me, letting down the bucket. That is it hitting something. I get up at night to do that.', when: [{ did: id('wellDiggersHouse', 'tenth') }] },
        ],
        asks: [{ id: 'cistern', ask: 'Ask about the old town’s cistern', says: 'I have written to their elders. I wrote: you had the right place, it was only the wrong year. I used to say that to myself, down in the ninth. Now they ask whether I would come and look at the new one. A town! I have had to buy a hat.', when: [{ used: 'cloudpiercer:oldCloudsaddle.door' }] }],
      },
      {
        id: 'hou', name: 'Hou Xiulan', who: 'His wife. She fetches the water from the pavilion, two hours there and back.', look: 'townswoman',
        lines: [
          { says: 'He is down it. If you want him, call his name. If you want him to come up, say that there are dumplings.' },
          { says: 'He asked my father for me with mud up to here. My father said, what does he do? I said, he is very thorough.', when: [{ met: 'hou', days: 2 }] },
          { says: 'I do not know what to do with the two hours. Yesterday I sat down. Today I am going to do it again, but on the other chair.', when: [{ did: id('wellDiggersHouse', 'tenth') }] },
        ],
      },
    ],
    things: [
      { id: 'holes', name: 'The nine wells', use: 'Look down one of them', works: [{ is: 'water', label: 'Fill your stone cup at the tenth', when: [{ used: `${LAND}:wellDiggersHouse.tenth` }] }], text: [{ says: ['Dry, and beautifully made. The first is a hole. By the fifth the stones fit together so well that you could not get a leaf in between, and the ninth is the finest well on Kunlun but for one thing.'] }, { says: ['They have found a use for them. The third is for turnips. In the sixth somebody has put a ladder, a mat and a small lamp, and Ma says that it is for the mule, and the mule says nothing.'], when: [{ did: id('wellDiggersHouse', 'tenth') }] }, { says: ['Nine dry ones, beautifully made, with turnips in the third. And a tenth. The rope has been wound so that the end of it comes to your hand.', 'Your name is on the rim, next to the mule’s. The bucket goes down, and does not knock.'], when: [{ used: `${LAND}:wellDiggersHouse.tenth` }] }] },
      { id: 'mule', name: 'The mule', use: 'Look at the mule', text: [{ says: ['He is standing at the end of the washing line, with a pillowcase on his head, and does not mean to move.'] }, { says: ['He has been given a trough, with his name on it. He drinks from the bucket.'], when: [{ did: id('wellDiggersHouse', 'tenth') }] }] },
      { id: 'yard', name: 'The step by the back door', use: 'Sit down here', text: [{ says: ['Warm stone, washing, bees. Up on the tableland they are holding on to their hats.'] }], seat: 'It is so still in this yard that you can hear the soup.' },
    ],
    changed: [{ id: 'tenthWell', when: [{ did: id('wellDiggersHouse', 'tenth') }] }],
  },
  {
    id: id('backPracticeCourt'),
    people: [],
    things: [
      { id: 'wall', name: 'The score wall', use: 'Look at the wall', offers: [id('backPracticeCourt', 'wall')], text: [{ says: ['Scratches, by the thousand, from the height of a knee to as high as somebody could reach on somebody’s shoulders. There is a nail on a ledge, on a string, so that nobody should take it.'] }, { says: ['“Pei 20.” The sentinels do not look at the sea road any more. Now and then one of them looks at this.'], when: [{ chose: id('backPracticeCourt', 'high'), as: 'pei' }] }, { says: ['“Pei 19, and a friend 1”, and a line under it that you could lose a finger in.'], when: [{ chose: id('backPracticeCourt', 'high'), as: 'both' }] }, { says: ['“Pei 19, Sentinel 20.” The space after it has been wiped clean. It is being kept.'], when: [{ chose: id('backPracticeCourt', 'high'), as: 'nothing' }] }] },
      { id: 'sentinels', name: 'The two sentinels', use: 'Bow to them', offers: [id('backPracticeCourt', 'low'), id('backPracticeCourt', 'high')], text: [{ says: ['Two stone fighters, taller than you, with their hands hanging down. You bow. Both of them bow. You straighten up a little too soon, and they wait for you to notice.'] }, { says: ['The one with the moss holds up one finger, and puts its head on one side. It is asking.'], when: [{ did: id('backPracticeCourt', 'low') }] }] },
      { id: 'cushion', name: 'Behind the third rack', use: 'Sit down on the cushion', hidden: { until: [{ did: id('backPracticeCourt', 'wall') }], hint: 'Three racks for practice swords. There is rather more room behind the third than there need be.' }, text: [{ says: ['It is there. It has been re-covered at least twice, and the last time with a piece of very good silk with a dragon’s foot on it. There were not many people in the sect who had a robe like that.'] }], seat: 'Nobody can see you from here. That was the whole idea.' },
    ],
  },
  {
    id: id('woodThatLiesDown'),
    people: [
      {
        id: 'dundun', name: 'Dundun', who: 'He decides what the ground is.', look: 'childBoy', offers: [id('woodThatLiesDown', 'trunks')],
        lines: [
          { says: 'You are standing in it! Get up on something! Oh, it is too late. You will have to be dead until I have counted ten.' },
          { says: 'Today it is grandfathers. If you touch it you wake them up, and they ask how school is.', when: [{ met: 'dundun', days: 2 }] },
          { says: 'You got to the end. You were not very quick, but you drowned well.', when: [{ did: id('woodThatLiesDown', 'trunks') }] },
        ],
      },
      {
        id: 'xiu', name: 'Xiuxiu', who: 'She knows the rules. There are a good many.', look: 'childGirl', offers: [id('woodThatLiesDown', 'upright')],
        lines: [
          { says: 'You may run on them, and sit on them, but not saw them. If you do saw one you have to say sorry to the root end, because that is where it can hear.' },
          { says: 'You must come when you are old as well. Granny did. She put hers on last spring, and four of us had to hold her up.', when: [{ did: id('woodThatLiesDown', 'upright') }] },
        ],
      },
      {
        id: 'goudan', name: 'Goudan', who: 'He tells people things.', look: 'childBoy',
        lines: [
          { says: 'We are not allowed to talk about the tree. What tree? Any of them.' },
          { says: 'I am not allowed to be asked anything now until the new year.', when: [{ chose: id('woodThatLiesDown', 'upright'), as: 'why' }] },
          { says: 'I did not tell you! I never said it! You all heard me not saying it!', when: [{ chose: id('woodThatLiesDown', 'upright'), as: 'quiet' }] },
        ],
      },
      {
        id: 'mantou', name: 'Mantou', who: 'He is the slow one, and does not mind.', look: 'childBoy',
        lines: [
          { says: 'I start before the others. Then they come past me, and I see them all from behind, and then I see them all from in front, coming back. I see the most.' },
          { says: 'When the wind stopped that time I was in the middle, and it all went up under me. I was as high as a house. Nobody believes me. You believe me.', when: [{ did: id('westDoor', 'breath') }] },
        ],
      },
      {
        id: 'quezi', name: 'Quezi', who: 'She is seven, and the fastest.', look: 'childGirl',
        lines: [
          { says: 'I have been all the way there and back since you said hello.' },
          { says: 'My mother says that you came to the house, with the whistle. It is my cousin’s. He is letting me have it on every fifth day.', when: [{ did: id('boneShelf', 'whistle') }] },
        ],
      },
    ],
    things: [
      { id: 'trunk', name: 'The longest trunk', use: 'Lie down beside it', text: [{ says: ['The roots go down as they do in any tree. Then it comes up as thick as a barrel, thinks better of it, and goes off to the east along the ground for sixty paces. There are cones at the far end, and a nest.'] }], seat: 'You lie down as well. The wind goes over you both, and all at once it is no trouble to anybody.' },
      { id: 'tree', name: 'The upright pine', use: 'Look up at it', hidden: { until: [{ did: id('woodThatLiesDown', 'upright') }], hint: 'There is something tall over there. “That is a cloud,” says somebody at your elbow.' }, text: [{ says: ['It is a perfectly ordinary pine. People have walked for two days to look at worse trees than this, and nobody has ever walked here. The rope of the swing has been replaced so often that the branch has grown a groove for it.'] }] },
    ],
  },
  {
    id: id('westDoor'),
    people: [],
    things: [
      { id: 'ring', name: 'The ring of posts', use: 'Walk round it', offers: [id('westDoor', 'posts'), id('westDoor', 'breath'), id('westDoor', 'good')], text: [{ says: ['You walk round it with a hand on your hat. On this side the wind is in your face, and on that side it is in your face as well. In the middle is a patch of air which looks as if somebody had just gone out by it.'] }, { says: ['It blows. You could stop it, and you know what would fall over.'], when: [{ did: id('westDoor', 'good') }] }] },
      { id: 'note', name: 'A note under a stone', use: 'Read the note', text: [{ says: ['“To whoever comes next. Everything here is as I found it, except for the chalk, which is mine, and the dent, which is me.”', '“I came to find out who left it open. I have made a drawing of everybody it could have been. It is a good drawing. If you look across to the west from here there is one more table, with a cliff all round it, and a light on some evenings. I have decided to be short-sighted.” Under it, for a name, is a small man drawn upside down.'] }, { says: ['There is a second one lying on top of the first, in the same chalk.', '“To whoever it was. I have corrected my drawing. It is now a drawing of a door with somebody sitting in it. I did not know your hat, so I have given you mine.” The small man underneath is the right way up this time.'], when: [{ used: `${LAND}:westDoor.breath` }] }] },
      { id: 'middle', name: 'Between the posts', use: 'Sit down in the middle', hidden: { until: [{ did: id('westDoor', 'breath') }], hint: 'You take a step in, and a moment later you are taking a step out.' }, text: [{ says: ['It is quiet in the door itself. All of it begins about a hand’s breadth from your face.'] }], seat: 'In front of you is all the wind of Kunlun. Behind you is a room, or something of about that size, with nobody in it just now.' },
    ],
  },
  {
    id: id('struckTable'),
    people: [
      {
        id: 'zuo', name: 'Zuo Niang', who: 'She sells pills, at a fair price, to people who are waiting for thunder.', look: 'townswoman', serves: ['trade'], goods: ['calm_qi_pill', 'minor_healing_pill'], offers: [id('struckTable', 'clouds')],
        lines: [
          { says: 'What do you need? No, not what do you want. Hold out your hand. Flat. That is steady enough. You need the cheap one, and a night’s sleep.' },
          { says: 'They cost what they cost me, and a little over for the carrying. Some say that I could ask anything I liked, up here. I know I could. That is why I do not.', when: [{ met: 'zuo', days: 2 }] },
          { says: 'You cannot buy today. I am packing. If you have come to do it today, you are a fool, and the cup is on the rock.', sky: ['snow'] },
          { says: 'You looked at the last pair. He did turn round, yes. I had called out to him. I only wanted to say that he had forgotten his pill.', when: [{ did: id('struckTable', 'fourteen') }, { met: 'zuo', days: 3 }] },
        ],
      },
    ],
    things: [
      { id: 'glass', name: 'The glass', use: 'Walk out on it', offers: [id('struckTable', 'fourteen')], serves: ['tribulation'], text: [{ says: ['A hundred paces of black glass, and your face in it, looking up. In the middle is an iron rod, bent double. It was somebody’s good idea.'] }] },
      { id: 'robes', name: 'A row of folded robes', use: 'Look at the robes', text: [{ says: ['Fourteen, on the rock, each folded with a stone on top. They took them off so as not to spoil them. Seven have been fetched since. The others have been shaken out, and folded again along other lines, by somebody who does it every spring.'] }] },
      { id: 'stone', name: 'The stone at the edge', use: 'Sit down here', text: [{ says: ['Whoever came along to watch sat here. It is worn a great deal deeper than any of the footprints.'] }], seat: 'The glass ticks as it cools. Between two ticks there is time enough to think of nearly everything.' },
    ],
  },
  {
    id: id('sealedAbode'),
    people: [],
    things: [
      { id: 'table', name: 'The tea table', use: 'Look at the table', offers: [id('sealedAbode', 'tea'), id('sealedAbode', 'second')], text: [{ says: ['One cup, hot. The steam goes straight up. There is a wind on this cliff that would take the ears off a ram, and it goes round.'] }, { says: ['Two cups. When you are away yours is kept upside down, against the dust. You can see that, because you have come a little early.'], when: [{ did: id('sealedAbode', 'second') }] }] },
      { id: 'court', name: 'The court', use: 'Look about you', offers: [id('sealedAbode', 'tidied')], text: [{ says: ['Raked gravel, a lamp, a broom on a nail. Along the wall is a shelf for hats.', 'You wipe your boots, and then you look for somewhere to stand.'] }, { says: ['Raked gravel, a lamp, a broom on a nail. On the shelf along the wall lies one hat.', 'You take it for his. Then you turn it round. It is the one that the wind had off you on the way up here, a good while ago, and it has been brushed.'], when: [{ used: `${LAND}:sealedAbode.second` }] }] },
      { id: 'door', name: 'The door in the cliff', use: 'Look at the door', serves: ['realm'], opens: 'immortalCave', text: [{ says: ['A door without a handle. The stone round it is worn at one place, as high as a hip, as if somebody leaned there now and then to look at the weather. When it opens it does so for its own reasons, and you may go in.'] }] },
      { id: 'mat', name: 'The second mat', use: 'Sit down on your mat', hidden: { until: [{ did: id('sealedAbode', 'second') }] }, text: [{ says: ['It pricks a little less than last time. The view goes as far as the West Door, where a bit of grass is lying flat. You have the feeling that somebody would rather you did not bring that up.'] }], seat: 'You look at the view. It is a very good one for two.' },
    ],
    changed: [{ id: 'secondCup', when: [{ did: id('sealedAbode', 'second') }] }],
  },
  {
    id: id('nightWinch'),
    people: [
      {
        id: 'nie', name: 'Boss Nie', who: 'He leads the nine of them, chiefly by worrying.', look: 'townsman',
        lines: [
          { says: 'We are, ah. We mend winches. This one is broken. It is broken most nights, that is why we come at night.' },
          { says: 'I have written to my mother that I have a post with the town. She has written back that she had thought so all along.', when: [{ chose: id('nightWinch', 'choose'), as: 'report' }] },
          { says: 'Four hundred and six days until it is paid off. I told my wife. She wrote the number on the door, and she takes one off every morning before I am up. Breakfast has been very good.', when: [{ chose: id('nightWinch', 'choose'), as: 'blame' }] },
          { says: 'Blankets, look. Only blankets. You may count them. I wish that somebody would.', when: [{ chose: id('nightWinch', 'choose'), as: 'cut' }] },
        ],
      },
      {
        id: 'zhuo', name: 'Zhuo Xiaowu', who: 'He keeps their ledger. His brother keeps the town’s.', look: 'townsman', offers: [id('nightWinch', 'choose')],
        lines: [
          { says: 'You did not see me. I mean it kindly. If you had, you would have to say so to my brother, and he would add me up.' },
          { says: 'It comes out! He sleeps all night now. He snores. I lie there and listen to him through the wall, and I could weep.', when: [{ did: id('nightWinch', 'choose') }] },
        ],
      },
      {
        id: 'hao', name: 'Nearsighted Hao', who: 'The lookout.', look: 'townsman', offers: [id('nightWinch', 'lookout')],
        lines: [
          { says: 'Halt! Is that somebody? You need not say who. Only cough, if you are a person.' },
          { says: 'I offered to change with somebody. But they all want to sleep, and I am the only one who is never disappointed by the view.', when: [{ met: 'hao', days: 2 }] },
          { says: 'I knew you by the cough. Two notes, look, I whistle it every time now. A herder whistled it back to me last night. I nearly fell off the rock.', when: [{ did: id('nightWinch', 'lookout') }] },
        ],
      },
      {
        id: 'fang', name: 'Little Fang', who: 'A porter. He is large, and afraid of the edge.', look: 'porter',
        lines: [
          { says: 'I push from here. The others push from there. It is the same push. I have measured how far my arms go.' },
          { says: 'It was me who prayed over you that night. I did not know that you were in it. I should have used the longer one.', when: [{ did: id('nightWinch', 'load') }] },
        ],
      },
      {
        id: 'gou', name: 'Gou San', who: 'He cooks for the bunk hut.', look: 'townsman',
        lines: [
          { says: 'Nine bowls. If you want one there will be ten, and somebody will have the ladle.' },
          { says: 'Nobody down there ever asked where it came from. They asked whether there was any more of the red blankets. We have to dye them ourselves. The Dou are not to know.', when: [{ did: id('nightWinch', 'load') }] },
          { says: 'The blue bowl is yours. Nobody else may have it. Little Fang has to be told so every evening.', when: [{ used: `${LAND}:nightWinch.choose` }, { chose: `${LAND}:nightWinch.choose`, as: 'blame' }] },
        ],
      },
    ],
    things: [
      { id: 'crate', name: 'A crate with its lid half on', use: 'Look into the crate', offers: [id('nightWinch', 'load')], text: [{ says: ['Ore, under straw. The straw has the shape of somebody in it. You are not the first who has thought of this. The last one left an apple core.'] }, { says: ['Two nails out of four. They have begun to put an old coat in, over the ore, in case there should be somebody.'], when: [{ did: id('nightWinch', 'load') }] }] },
      { id: 'winch', name: 'The winch', use: 'Look at the winch', text: [{ says: ['A good quarry winch with the town’s brand filed off, and then, a little to the left, not quite filed off. The rope goes over the rim into the dark. It is a very long way down to anybody who would ask.'] }] },
    ],
  },
  {
    id: id('boneShelf'),
    people: [
      {
        id: 'leng', name: 'Keeper Leng', who: 'He keeps the shelf, for the birds and for the dead.', look: 'oldMan', offers: [id('boneShelf', 'carry'), id('boneShelf', 'first'), id('boneShelf', 'whistle')],
        lines: [
          { says: 'You may stay. Stand where the rock is dark, they are used to somebody there. If one of them looks at your boots, it is only the laces.' },
          { says: 'Hornfold gives me a place at the end of the table, and the good bowl. They are kind. They wash it twice. I should do the same.', when: [{ met: 'leng', days: 2 }] },
          { says: 'She went up by herself, and would not be helped, and that was very like her. The Widow flew with the others that day. It was the first time since spring.', when: [{ did: id('boneShelf', 'carry') }] },
          { says: 'There are nine things left on the ledge. I used to dust them. Now I look at each one and think: who is it that is still leaving the door on the latch?', when: [{ did: id('boneShelf', 'whistle') }] },
        ],
        asks: [
          { id: 'names', ask: 'What are they called?', says: 'That is the Magistrate, he has to walk round everything. Auntie takes what she wants and looks elsewhere. The Twins have never agreed on a rock. Late is late. The one by herself is the Widow. I gave them the names when I was new here, and needed somebody to talk to. They have not asked what they call me.' },
          { id: 'why', ask: 'How does one become a keeper?', says: 'My father’s turn came, and there was nobody to take him back up. So I carried him myself. When I turned round to go home there was a second bier at the bottom of the path, and people looking at me. I thought: well, only this one more.', when: [{ met: 'leng', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'heap', name: 'The clean bones', use: 'Look at the heap', text: [{ says: ['Large ones here, small ones there, all of them white and light and dry. Rams and people lie in the same rows. Leng says that he did sort them, in his first year. Then he thought about who had looked after whom.'] }] },
      { id: 'edge', name: 'The edge of the shelf', use: 'Sit down at the edge', text: [{ says: ['Warm air comes up over the rim, and leans on your face like a hand. A bird the size of a door lets go of the rock beside you. She does not flap. She only stops being here.'] }], seat: 'You sit, and nobody speaks. It is quiet as a house is, when somebody has got off to sleep in it.' },
    ],
  },
  {
    id: id('ramWithTheMedicineBag'),
    people: [],
    things: [
      { id: 'ram', name: 'The ram with the medicine bag', use: 'Stand aside for him', offers: [id('ramWithTheMedicineBag', 'round'), id('ramWithTheMedicineBag', 'bag')], text: [{ says: ['He is a stonehorn, and has a bad scar and a leather bag. The other rams raise their heads as he comes, and make way for him. He nods to them, or it may be the bag.'] }, { says: ['He knows you. He looks at your knee first, and then at the rest of you.'], when: [{ did: id('ramWithTheMedicineBag', 'round') }] }] },
    ],
  },
  {
    id: id('brineSpring'),
    people: [
      {
        id: 'xin', name: 'Herbalist Xin', who: 'She walks over from Dewfield on one day of two.', look: 'townswoman', comes: { oneIn: 2 },
        lines: [
          { says: 'Do not step there. Or there. That was my breakfast, but never mind, step on it now that you have begun.' },
          { says: 'On the other days there is a heron. We have never met. He leaves a feather on the bench, and I leave him the small fish. I think of him as a colleague.', when: [{ met: 'xin', days: 2 }] },
          { says: 'It was in the right place when I came. I had time to sit down, and I got cold.', when: [{ did: id('brineSpring', 'bench') }] },
        ],
        asks: [
          { id: 'blood', ask: 'Why is the grass red?', says: 'It is dragon blood grass, and in Dewfield they will tell you about the dragon. It is the iron in the salt water. I do not correct them. They pay more for the dragon.' },
        ],
      },
    ],
    things: [
      { id: 'bench', name: 'The herbalist’s bench', use: 'Look at the bench', offers: [id('brineSpring', 'bench')], text: [{ says: ['Four legs, and each has a rim of salt at a different height. You could read off it where the spring was in any week of the year, if you had nothing else to do. Somebody has: there are dates.'] }] },
      { id: 'spring', name: 'The two waters', use: 'Kneel down by the water', offers: [id('brineSpring', 'hands')], text: [{ says: ['One comes up clear and the other comes up a little clearer. The red grass leans over them both. On the plank a cutter from Stoneshelf has left his boots, side by side, and they are full.'] }], seat: 'With one ear you hear a stream, and with the other the sea, and both of them are about as wide as a plate.' },
    ],
  },
];
