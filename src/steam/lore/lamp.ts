// The Returning Lamp Soul Sect of the Valley of Wailing Souls: its people, what can be read there and how a visitor is
// received (docs/world-plan/LORE-TO-READ.md, section 1; the owner said yes to every entry on 2026-12-24). Every word is the
// document's: doorLore.test.ts holds the two together, so change it there first.
//
// Nobody here knows who killed the old sect, or its name, and nothing may hint at either (the owner's rule).
//
// Left out until the world can hold it, with what the errands' endings promise of it: a shelf chosen for a lamp, the large
// bell rung, the terrace bed asked after, the four answers for the incense master, and Chai Dou's walk without a word.
import type { LorePerson, LoreThing } from './types';

const LAND = 'soulValley';

export const LAMP_PEOPLE: LorePerson[] = [
  {
    id: 'lamp.head', name: 'Shen Gui', who: 'head of the sect, called the Last Lamp', land: LAND,
    lines: [
      'They call me the Last Lamp because I go to bed last. There is no more to it than that.',
      'I know every name on the stone. If you ask how many are missing, I shall ask how your journey was.',
      'Sit, if you like. You do not need a reason.',
    ],
    about: [
      'Work: hears every name that is brought in, and turns the great lamp at eight each evening.',
      'Habit: trims wicks with his thumbnail, wherever he happens to be, on lamps that are not his.',
      'Wants: one evening on which nobody has to be looked for.',
    ],
  },
  {
    id: 'lamp.copyist', name: 'Mu Shiyin', who: 'elder of the copyists', land: LAND,
    lines: [
      'One of these is wrong. I cut it myself, and I was very sure at the time.',
      'Read it aloud. Slower. The eye skips what the mouth has to climb over.',
      'We begin on paper, because paper forgives. Then we stop being beginners, and it is stone.',
    ],
    about: [
      'Work: checks each name on paper three times before it may be cut in stone.',
      'Habit: writes characters with one finger on any flat thing, including the table at supper.',
      'Wants: to find the one name she carved wrong. She is certain there is one. She is not certain which.',
    ],
    wish: {
      id: 'lamp.errand.paper', says: 'Eleven copyists, and yesterday they shared one sheet.',
      does: 'cut Cloud Pine in the valley and make 9 Cloud Talisman Paper.', gives: [[{ itemId: 'cloud_paper', qty: 9 }]],
      end: 'she tests a sheet with her finger and no ink. “Yes. Come and see what it becomes.” You are shown one name being copied.',
    },
  },
  {
    id: 'lamp.walker', name: 'Tao Yexing', who: 'elder of the night walkers', land: LAND,
    lines: [
      'There is a suit of armour out there that has kept its watch longer than this sect has stood. Has anybody thanked it? I would start there.',
      'The head says free them all. The head does not walk that road in the small hours.',
      'If you hear your own name out there, keep walking. If you hear somebody else’s, stop.',
    ],
    about: [
      'Work: leads out the walkers after the large bell and brings them home at four.',
      'Habit: walks on the side of the path nearest the dark, and comes in last, counting lamps.',
      'Wants: leave to ask one of the strong dead to stand guard at the gap. Only one, and only to ask.',
    ],
    wish: {
      id: 'lamp.errand.hollow', says: 'Some of them cannot hear a name any more. It has to be done, and I would rather it were done by somebody who minds.',
      does: 'fight the Wailing Ghosts of the Weeping Hollow until you have 3 Soul Essence. Set them, one at a time, before a lamp in the third gallery.',
      gives: [[{ itemId: 'soul_essence', qty: 1 }]], times: 3, at: 'lamp.lines.third',
      end: 'no thanks are given. He lights the lamp and says, “We do not know you yet,” and it is not you he is speaking to.',
    },
  },
  {
    id: 'lamp.incense', name: 'He Anran', who: 'incense master', land: LAND,
    lines: [
      'What does this smell like to you? Be exact. ‘Nice’ is no use to me.',
      'My teacher had a wonderful nose and never weighed anything. Nobody has made his best batch since, and that includes him.',
      'Blue smoke, straight up, and the old man by the door has stopped fidgeting. That will do.',
    ],
    about: [
      'Work: makes the incense for the galleries and the sickroom, by weight, by the colour of the smoke and by the faces of the people near it. She cannot smell.',
      'Habit: asks everyone what a thing smells like, and writes the answer down with the date.',
      'Wants: to know which of her apprentices has been telling her polite lies.',
    ],
    wish: {
      id: 'lamp.errand.nightflowers', says: 'Everyone tells me a flower picked at night smells different. I have nine answers in the book and they do not agree.',
      gives: [[{ itemId: 'soul_calming_orchid', qty: 2 }, { itemId: 'moonshadow_grass', qty: 2 }]],
      end: 'she asks what each one smells like.',
    },
  },
  {
    id: 'lamp.registrar', name: 'Su Wan', who: 'registrar at the gate', land: LAND,
    lines: [
      'Your name, please. Thank you. And your name?',
      'The first time, people tell me what they are called. The second time, they listen to it. I write down the second.',
      'Here is your lamp. It is not lit. That is not an insult. You have not needed it yet.',
    ],
    about: [
      'Work: keeps the gate book: who came, who left, and what the night walkers found.',
      'Habit: asks your name twice.',
      'Wants: a second registrar, so that she can eat her noon meal at noon.',
    ],
  },
  {
    id: 'lamp.ward', name: 'Ji Hanshuang', who: 'keeper of the quiet ward', land: LAND,
    lines: [
      'No. Not today. You may leave the bowl.',
      'She taught me to read. Now I read to her, through the wood, and she still corrects me.',
      'The wards hum lower after a good week. Listen. That is a middling week.',
    ],
    about: [
      'Work: one of the six who carry food to the three sealed halls. Her own teacher sits in the third, which was closed from the inside.',
      'Habit: turns each bowl before she sets it down, so that the chipped side faces away from the door.',
      'Wants: her teacher to ask her for something, anything, other than the hour.',
    ],
    wish: {
      id: 'lamp.errand.bowls', says: 'I cook badly. They are too kind to say so, and one of them has not spoken in years.',
      does: 'make a Lotus Root Congee and carry it hot to the ward door. Once a day, on seven different days.',
      gives: [[{ itemId: 'lotus_root_congee', qty: 1 }]], times: 7, daily: true,
      end: 'on the seventh day the bowl from the third hall comes back washed. She looks at it for some time. “She never washes a bowl.”',
    },
  },
  {
    id: 'lamp.bell', name: 'Rong Qiu', who: 'bell ringer', land: LAND, offers: ['lamp.bell.evening'],
    lines: [
      'Forty-one, forty-two. Good evening. Forty-three.',
      'The small bell is for the living, so I hit it. The large one I only lean on.',
      'They tell me it sounds well from a distance. I would not know. I am always here at ten.',
    ],
    about: [
      'Work: the small bell at six, the large bell at ten, and the stair to the lowest lamps, which he keeps shut.',
      'Habit: counts under his breath: steps, spoons, other people’s sneezes.',
      'Wants: to hear the large bell from the road. He has only ever been underneath it.',
    ],
    wish: {
      id: 'lamp.errand.clapper', says: 'The clapper is worn on one side. I have been standing a little to the left for years.',
      does: 'bring 4 Black Meteoric Iron, taken from the empty armour at the Hall of Empty Armour, or mined.', gives: [[{ itemId: 'black_iron', qty: 4 }]],
      end: 'he counts the pieces twice. “It has marched long enough. Let it say good night to people.”',
    },
  },
  {
    id: 'lamp.lampwright', name: 'Kou Xiaoman', who: 'lampwright', land: LAND,
    lines: [
      'Am I loud? I am loud. They put my workshop as far from the hall as it would go.',
      'Stand back. If it is going to break, let it break here, where nobody is standing in the dark with it.',
      'A lamp is a bowl, a wick and somebody who remembers to look at it. I can make two of those.',
    ],
    about: [
      'Work: casts, mends and tests every lamp in the valley, about four a day.',
      'Habit: drops each new lamp from the height of her knee before she will pass it.',
      'Wants: to make a lamp that Chai Dou cannot break.',
    ],
    wish: {
      id: 'lamp.errand.wicks', says: 'I am out of thread. A lamp without a wick is a small bowl.',
      does: 'bring 6 Spirit Thread.', gives: [[{ itemId: 'spirit_thread', qty: 6 }]],
      end: 'she drops the finished lamp in front of you. It holds. “That one is yours to light. Pick a shelf.”',
    },
  },
  {
    id: 'lamp.steward', name: 'Luan Shuigen', who: 'steward of the orchid terraces', land: LAND,
    lines: [
      'No weather again. I have looked every morning for thirty years, in case.',
      'Orchids like shade, marrow root and being left alone. I like two of those.',
      'The young ones from the sect bow to the flowers. My wife says they might bow to the man with the buckets.',
    ],
    about: [
      'A farmer, not a cultivator, and the fourth of his family to hold the post.',
      'Work: the orchid beds, the fields that feed the sect, and the water that has to be carried up to both.',
      'Habit: looks at the sky every morning and reports to his wife that there is still no weather.',
      'Wants: to stand in his own field in the rain, once.',
    ],
    wish: {
      id: 'lamp.errand.roots', says: 'The beds want feeding. The flowers get marrow root. I get noodles.',
      does: 'dig 6 Earth Marrow Root, which grows in the valley, and carry them up to the terraces.', gives: [[{ itemId: 'earth_marrow_root', qty: 6 }]],
      end: 'he shows you which bed they went to.',
    },
  },
  {
    id: 'lamp.boy', name: 'Chai Dou', who: 'the youngest lampbearer, twelve years old', land: LAND, offers: ['lamp.errand.lastlamp'],
    lines: [
      'I can be quiet. Yesterday I was quiet from the kitchen all the way to the well.',
      'I have broken four lamps. Kou Xiaoman says five, but one was already cracked.',
      'You were on the road at night? What was it like? Start from the gate.',
    ],
    about: [
      'Work: fills the lamps on the lower shelves, since the upper ones are out of his reach.',
      'Habit: whispers, so loudly that people turn round.',
      'Wants: to go on the night walk. He may, on the day he can go from the gate to the hall without a word.',
    ],
  },
  {
    id: 'lamp.oldwoman', name: 'The old woman of the ruins', who: '', land: LAND,
    lines: [
      'The young woman at the gate asks my name every year. I tell her I am still thinking.',
      'One bowl is mine. The other is rice too, if you were wondering.',
      'This was a kitchen. Mind the step. Everybody always minded the step.',
    ],
    about: [
      'She lives in the hut on the old ground and belongs to nobody’s roll.',
      'Work: sweeps floors that no longer have walls.',
      'Habit: puts out two bowls every evening.',
      'Wants: not to be asked.',
    ],
  },
];

export const LAMP_THINGS: LoreThing[] = [
  {
    id: 'lamp.history', title: 'How the sect began', land: LAND,
    parts: [
      [
        'An age ago a sect of the soul arts held this valley. In one night it was killed, and its dead did not leave. The Lamp does not know who came that night. It does not guess aloud, because a guess cut beside a name would stay there.',
        'Fourteen disciples were away. Some were buying salt, some were visiting their parents, and one lay at an inn with a fever. They came home to a valley where the qi ran backwards and their own teachers did not know them.',
      ],
      [
        'On the first evening, the one who had been ill said the name of the kitchen boy who used to wake him. He lit a lamp and said it again. Nobody answered, but the crying near the kitchen stopped.',
        'That is still the whole of their method: a name, a lamp, and somebody to say it.',
        'The fourteen cut every name they could remember into one tall stone, the Weeping Stele. When memory ran out they went through wash lists, letters and old debts. Others came who wanted the work, and were let in.',
      ],
      [
        'In the time of the fourth head, the Nine Star Formation Pavilion came to study the backward qi. The two sects do not visit. Nine Star’s mist hides the road to the basin, and the Lamp keeps the dead from Nine Star’s doors.',
        'There are about three thousand of them now, and they do not all agree. Some say the strongest dead could guard the road, and ought to be asked. The head lets them say so at supper.',
        'The stone is not finished.',
      ],
    ],
  },
  {
    id: 'lamp.stele', title: 'The Weeping Stele', land: LAND,
    parts: [
      [
        'At the top: a smooth space, wide enough for a sect’s name. Nothing is cut there.',
        'Ruan Qiaoyun, who kept the accounts. She was four coins short and worried about it.',
        'Pan Erhu, of the stables.',
        'Pan Sanhu, his brother, who would want it known that he was the better rider.',
        'Lou Shian, elder. He disliked the title.',
      ],
      [
        'Zong Yuli, nine years old. She could already count to ten thousand.',
        'An Deshui, cook. His soup is still made on the first day of the month.',
        'Ku Rulan, who had arrived that morning. We know her name from her luggage.',
        'Qi Manman, who sang. He was asked to stop, and did not.',
        'The boy who carried the water. We are still asking.',
        'At the foot, at the height of a child’s hand: If you know one who is not here, tell the gate.',
      ],
    ],
    asked: { label: 'Ask a copyist about the smooth space', answer: 'We had different memories of how it was written.' },
  },
  {
    id: 'lamp.lines.great', title: 'The great lamp, in the roof of the Hall of Names', land: LAND,
    parts: [
      [
        'This lamp is for whoever is still on the road.',
      ],
    ],
  },
  {
    id: 'lamp.lines.first', title: 'First gallery, the named', land: LAND,
    parts: [
      [
        'You are home. Sit down.',
      ],
    ],
  },
  {
    id: 'lamp.lines.second', title: 'Second gallery, the half-named', land: LAND,
    parts: [
      [
        'We have part of your name. Somebody is looking for the rest.',
      ],
    ],
  },
  {
    id: 'lamp.lines.third', title: 'Third gallery, the unnamed', land: LAND,
    parts: [
      [
        'We do not know you yet. The light is yours all the same.',
      ],
    ],
  },
  {
    id: 'lamp.lines.blank', title: 'The lamp with no name under it', land: LAND,
    parts: [
      [
        'The board is blank, and has been polished.',
      ],
    ],
  },
  {
    id: 'lamp.lines.lit', title: 'When a lamp is lit', land: LAND,
    parts: [
      [
        'The copyist says it and you repeat it:',
        '“This is your name. This is your light. The door is behind you, and it is open.”',
      ],
    ],
  },
  {
    id: 'lamp.text.gatebook', title: 'The gate book', land: LAND,
    parts: [
      [
        'An open page of the gate book, on the registrar’s desk.',
        'Third day. In: a cloth seller, lost. Fed, and shown the road.',
        'In: two sisters, for their uncle. Found him, second gallery. Now first gallery.',
        'In: a man who would not give a name. Gave him soup. He gave a name.',
        'Out: the two sisters. They left a coat for whoever is cold.',
        'Night walkers out, twelve. In, twelve. With them, one.',
        'In: a dog. Asked its name twice.',
      ],
    ],
  },
  {
    id: 'lamp.text.copyrules', title: 'Above the copyists’ desks', land: LAND,
    parts: [
      [
        'Pinned above the copyists’ desks, in a very neat hand. The last line is in another.',
        'Wash your hands.',
        'Say the name before you write it.',
        'If you are tired, stop. Nobody here is in a hurry any longer.',
        'If you are sad, go on. It does not hurt the writing.',
        'If two people remember a name two ways, write both, and put the question to the family.',
        'Never correct a name to make it prettier.',
        'And do not lick the brush, Chai Dou.',
      ],
    ],
  },
  {
    id: 'lamp.text.walker', title: 'A slip in a night walker’s lamp', land: LAND,
    parts: [
      [
        'A slip folded into a night walker’s lamp.',
        'East road, past the second bend. One soul, a woman, I think. She had walked in a circle so long that there was a path.',
        'I did not speak, as the rule is. I held the lamp low and went slowly. She followed as far as the bridge and stopped, so I stopped.',
        'We stood there until it began to get light. Then she crossed first.',
        'My feet are cold. Please ask the kitchen what the old cook’s wife was called.',
      ],
    ],
  },
  {
    id: 'lamp.text.beds', title: 'A note beside the beds', land: LAND,
    parts: [
      [
        'A note on the wall of a dormitory in the outer court, beside a row of twenty beds that are made up every evening and never slept in.',
        'To the new disciples.',
        'You will ask why we make these when we are short of blankets. We make them because they were always made by the time of the evening bell.',
        'Fold the corners. Do not sit on them. If one has been slept in by morning, do not shout, and do not call anybody. Make it again, and tell the registrar which.',
      ],
    ],
  },
  {
    id: 'lamp.text.smells', title: 'The incense master’s notebook', land: LAND,
    parts: [
      [
        'The incense master’s notebook, open at a page headed “Soul-Calming Incense, spring batch”.',
        'The head: “Like a room somebody has just left.”',
        'The bell ringer: “Like noon.” Asked again. “Like noon, when it is quiet.”',
        'The lampwright: “Can’t say, I have singed my nose.”',
        'The steward of the terraces: “Like what it costs.”',
        'First apprentice: “Lovely.”',
        'Second apprentice: “Lovely.”',
        'Chai Dou: “Like wet dog, but a good dog.”',
        'The boy is the only one of the three I believe.',
      ],
    ],
  },
];

/** How a visitor is received: told once, at the gate, in two pages. */
export const WELCOME: string[][] = [
  [
    'The lamps on the road light as you pass and go dark behind you. Nobody comes to meet you.',
    'At the gate the registrar asks your name, writes nothing, and asks it again. She writes the second answer.',
    'She asks whether you have brought a name with you: somebody you are looking for. “No” is a good answer. Most people say it.',
  ],
  [
    'She lends you a small lamp, unlit. You carry it while you are inside and hand it back when you go.',
    'A porter tells you the three rules. Do not run. Eat what you are given. After the large bell, call nobody by name.',
    'You are shown a bed in the guest hall and where the soup is. Nothing is asked for either.',
    'You may walk in the outer court, the Court of Names, the craft quarter and the terraces. At the needles, the quiet ward and the lowest lamps somebody will stand in your way and say no, politely, as often as it takes.',
  ],
];

/** What everyone in the sect answers when a visitor asks who did it. */
export const WHO_DID_IT = 'We have not finished asking who died. That comes first.';
