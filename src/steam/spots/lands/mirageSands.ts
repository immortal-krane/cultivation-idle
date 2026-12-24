// The people and things of the new places of the Mirage Sands. What is done there is tasks/lands/mirageSands.ts. DRAFTS: the
// owner has read none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Spot } from '../types';

const L = 'mirageSands';
const YONGSHA = `${L}:yongsha`, OASIS = `${L}:secondOasis`, KILN = `${L}:nineChainKiln`, AWNING = `${L}:redAwningPeople`;
const GLASS = `${L}:houseOfUnpouredGlass`, READER = `${L}:sandReadersTower`, DUNE = `${L}:duneThatRuns`, CELLAR = `${L}:coolCellar`;
const FOXES = `${L}:courtOfSmallFoxes`, UNDER = `${L}:waterUnderTheSand`, CAMP = `${L}:diggersCamp`;

export const MIRAGE_SANDS_SPOTS: Spot[] = [
  {
    id: YONGSHA,
    people: [
      {
        id: 'anming', name: 'Chu Anming', who: 'Lamp keeper. The last, or the last but one.', look: 'townsman', offers: [`${YONGSHA}.first`, `${YONGSHA}.second`],
        lines: [
          { says: 'You have come down the tower! Are they still up there? All of them? Do they still have camels?' },
          { says: 'I go round at what we take to be evening. My father showed me when it was, and his father showed him. We may be out by now. We might be lighting them at breakfast.', when: [{ met: 'anming', days: 2 }] },
          { says: 'Eighty lamps. It takes me until noon, or midnight. I have never been so tired. I would not have believed how many cats there were painted on that wall.', when: [{ did: `${YONGSHA}.first` }] },
          { says: 'They salute me now, down there. I salute back. I do not know what the word was for ‘at ease’. So they are not.', when: [{ did: `${YONGSHA}.second` }] },
          { says: 'I knock every evening. He knocks back. We do not know who he is. The boy has worked out how to say ‘onion’.', when: [{ used: `${UNDER}.which` }] },
        ],
        asks: [{ id: 'live', ask: 'What do you live on?', says: 'There is a granary. It was laid in for six hundred years, for forty thousand people. There are three of us. The boy wishes that it had been something other than millet.' }],
      },
      {
        id: 'lan', name: 'Chu Lan', who: 'She can read, and has begun at the top shelf.', look: 'townswoman', offers: [`${YONGSHA}.petition`],
        lines: [
          { says: 'Do you read? Do not touch anything. Sit down. Read me that, I want to know whether it says the same when somebody else does it.' },
          { says: 'I had been brought up to hate him, you know. The king. It passes the time. Now I have got a shelf full of him saying ‘granted’.', when: [{ did: `${YONGSHA}.petition` }] },
          { says: 'It is so loud up there. Everything goes on to the edge. We are going again on the next what is it called. Day.', when: [{ chose: `${YONGSHA}.petition`, as: 'grant' }] },
        ],
        asks: [{ id: 'gate', ask: 'Where does the big gate lead?', says: 'Out. It has a brother, they say, that stands up in the open, half in the sand. It opens inwards, that one too. I used to think that was odd. You only build one so if you mean to let people in.', when: [{ did: `${YONGSHA}.first` }] }],
      },
      {
        id: 'wick', name: 'Wick', who: 'He is nine. He has a list of questions.', look: 'childBoy',
        lines: [
          { says: 'What is weather? Father says that it is when the ceiling is wet.' },
          { says: 'I have got a list. What is a hill? What is it like when somebody comes whom you do not know? Oh. I can cross that one off.', when: [{ met: 'wick', days: 2 }] },
          { says: 'It was round, and it had marks on it like a plate. I have drawn it over my bed. Mother says that it changes shape. I do not know that I shall like that.', when: [{ chose: `${YONGSHA}.petition`, as: 'grant' }] },
        ],
      },
    ],
    things: [
      { id: 'towers', name: 'Six stumps of brick', use: 'Look into one', offers: [`${YONGSHA}.tower`], text: [
        { says: ['They are waist high, and plugged with stones. A caravan has cut its name into one, and a joke. It is six hundred years old, and still funny.'] },
        { says: ['On one of the six the stone has been put aside. A little cool air comes up out of it, and a smell of onions.'], when: [{ did: `${YONGSHA}.tower` }] },
      ] },
      { id: 'library', name: 'A shelf of the library', use: 'Take down a scroll', hidden: { until: [{ did: `${YONGSHA}.first` }] }, seat: 'A whole city’s sand hangs over you. Now and then a few grains of it come down on the page, and you blow them off.', text: [{ says: ['“On the Management of Heat.” “On the Management of Noise.” “On Neighbours.” The last is in four volumes.', 'In the back of the first somebody has scratched with a pin: “It is lovely and cool. I miss the swifts.”'] }] },
      { id: 'cupboard', name: 'A cupboard in the guard room', use: 'Look at the shelf', hidden: { until: [{ did: `${YONGSHA}.first` }] }, text: [
        { says: ['Five black bowls stand in a row, and there is a ring in the dust where a sixth stood. In front of them is a slip: “One lent. To a gentleman who said that he was thirsty.”'] },
        { says: ['Six black bowls. The slip has been turned over. On the back is written “Returned”, in Chu Lan’s hand, with the date, or her best guess.'], when: [{ used: `${KILN}.talk` }] },
      ] },
    ],
    changed: [{ id: 'openTower', when: [{ did: `${YONGSHA}.tower` }] }, { id: 'firstLamps', when: [{ did: `${YONGSHA}.first` }] }, { id: 'secondLamps', when: [{ did: `${YONGSHA}.second` }] }],
  },
  {
    id: OASIS,
    people: [{
      id: 'gardener', name: 'A man with a watering can', who: 'He is here on the days when it is here.', look: 'oldMan', comes: { oneIn: 12 }, hours: [9, 16], offers: [`${OASIS}.real`],
      lines: [
        { says: 'Mind the ditch. No, you are quite right. There is no ditch. Mind it all the same.' },
        { says: 'You came back! Nobody ever comes back. They dine out on it for the rest of their life, and they never come to see how the beans are.', when: [{ did: `${OASIS}.real` }] },
      ],
      asks: [{ id: 'caravan', ask: 'Did a caravan ever come here?', says: 'Twelve camels. Lovely people. They sang. I told them, ‘It is only until sunset,’ and they said that they would just take the packs off.', when: [{ did: `${OASIS}.real` }] }],
    }],
    things: [
      { id: 'post', name: 'A post with a tin cup', use: 'Read what is scratched on it', offers: [`${OASIS}.turn`], seat: 'You look at the palms, and you look away, and you look again. They are a thumb’s breadth further to the left.', text: [
        { says: ['“Go on, then. But turn round at the flag.” Under it are a good many initials, and a drawing of a frog.', 'The cup is full.'] },
        { says: ['“Go on, then. But turn round at the flag.” And under it, scratched with the same nail: “He knew.”', 'An old skin is hanging next to the cup.'], when: [{ chose: `${OASIS}.follow`, as: 'skin' }] },
      ] },
      { id: 'prints', name: 'Prints that go on', use: 'Look at the prints', hidden: { until: [{ did: `${OASIS}.turn` }] }, offers: [`${OASIS}.follow`], text: [
        { says: ['Left, right, stick. Left, right, stick. They do not hurry and they do not wander. It is somebody going home.'] },
        { says: ['Left, right, stick. Where they end, somebody has planted a date palm. You did not do it.'], when: [{ did: `${OASIS}.real` }] },
      ] },
    ],
  },
  {
    id: KILN,
    people: [
      {
        id: 'hao', name: 'Warden Hao, the elder', who: 'He is asleep on his feet, by a post.', look: 'townsman', offers: [`${KILN}.watch`],
        lines: [
          { says: 'Keep to the outside of the posts. If you hear something clever, it was not one of us.' },
          { says: 'It is a post of honour. Potters’ Shade draws lots for it. I have won four times.', when: [{ met: 'hao', days: 2 }] },
          { says: 'I slept. Five hours. I dreamt that I was a chain.', when: [{ did: `${KILN}.watch` }] },
        ],
        asks: [{ id: 'stool', ask: 'Ask about the other warden', says: 'I wrote to her. It was four pages. I asked her how she bears it. She has written back: ‘Sitting down.’ So I have asked for a stool. In all the time that there have been three of us, nobody had thought of it.', when: [{ used: 'emberWastes:throat.nine' }] }],
      },
      {
        id: 'xi', name: 'Mrs Xi', who: 'She has the forge, and her uncle’s hammer.', look: 'townswoman', offers: [`${KILN}.chain`],
        lines: [
          { says: 'Do you know what he does all day? He pays me compliments. I have had nothing like it from my husband.' },
          { says: 'It was a good link. I have gone over it with my thumb every morning. Nothing. I am nearly disappointed.', when: [{ did: `${KILN}.chain` }] },
          { says: 'He asked me about a goat today. I said that I knew nothing about a goat. He was in a bad temper until the evening.', when: [{ did: `${KILN}.talk` }] },
        ],
      },
      {
        id: 'young', name: 'Warden Hao, the younger', who: 'He has wax in his ears, and takes it out for you.', look: 'townsman', offers: [`${KILN}.talk`],
        lines: [
          { says: 'What? Wait. Wax. Good evening! No, that was to you. That was to THEM!' },
          { says: 'My brother thinks we should tell him the truth, as a thing he does not expect. I tried it. I said, ‘I am tired.’ He was quiet for the whole night. I do not know what he did with it.', when: [{ met: 'young', days: 2 }] },
          { says: 'You took his lesson. I can smell it on you. I am not cross. I have moved my bed. It is nothing. You hum in your sleep now, that is all, and I know the tune.', when: [{ did: `${KILN}.lesson` }] },
          { says: 'You said no to him! To his face! He has asked me about you three times since. What do they eat? he says. I said soup. I hope that was all right.', when: [{ chose: `${KILN}.lesson`, as: 'no' }] },
        ],
      },
    ],
    things: [
      { id: 'kiln', name: 'The kiln', use: 'Put your ear to the clay', offers: [`${KILN}.lesson`], text: [
        { says: ['It is as warm as a cow. Somebody inside it is keeping very still, so as not to disturb you while you listen.'] },
        { says: ['“Is it raining?” somebody asks at once.'], when: [{ chose: `${KILN}.lesson`, as: 'rain' }] },
        { says: ['Somebody inside it says your milk name, softly, to see how it sounds on this side of the wall.'], when: [{ chose: `${KILN}.lesson`, as: 'name' }] },
        { says: ['“And did they ever find the bell?” somebody asks. It takes you a moment. The bell was in the part about the goat.'], when: [{ chose: `${KILN}.lesson`, as: 'goat' }] },
        { says: ['“I was only asking,” says somebody, when you have listened for long enough.'], when: [{ chose: `${KILN}.lesson`, as: 'no' }] },
      ] },
      { id: 'roster', name: 'The roster in the guard house', use: 'Read the roster', text: [{ says: ['Three names, round and round, for two hundred pages. Now and then there is one crossed out, and next to it: “Answered.”'] }] },
    ],
    changed: [{ id: 'newLink', when: [{ did: `${KILN}.chain` }] }],
  },
  {
    id: AWNING,
    people: [
      {
        id: 'where', name: 'Grandmother Where', who: 'She finds the way. She is looking just past you.', look: 'oldWoman', offers: [`${AWNING}.water`],
        lines: [
          { says: 'Come nearer. You walk like someone from a place with stairs.' },
          { says: 'There is a smell to a road. That one is salt and leather. That one is robbers: they use too much oil.', when: [{ met: 'where', days: 2 }] },
          { says: 'They all think that I do not know they know. My grandson says, ‘Look, Grandmother, the red tent on your left!’ Such a clever boy. I say, ‘What a very nice red.’', when: [{ did: `${AWNING}.water` }] },
        ],
      },
      {
        id: 'when', name: 'Grandmother When', who: 'She says when. She is seldom asked twice.', look: 'oldWoman', offers: [`${AWNING}.stage`],
        lines: [
          { says: 'Not yet.' },
          { says: 'I was born on the road, and early. They had to put down the salt. I have been making up the time ever since.', when: [{ met: 'when', days: 2 }] },
          { says: 'You hold the girth on the wrong side. But you hold it.', when: [{ did: `${AWNING}.stage` }] },
        ],
      },
      {
        id: 'whether', name: 'Grandmother Whether', who: 'She decides whether. The other two think that they do.', look: 'oldWoman', offers: [`${AWNING}.load`, `${AWNING}.whether`],
        lines: [
          { says: 'You may come in under. You may sit. We shall see about the tea.' },
          { says: 'Do you know what is the hardest thing to say in a desert? ‘No, we shall stop here.’ I have lost only two who would not hear it.', when: [{ met: 'whether', days: 2 }] },
          { says: 'You will have some tea. There, you see? I had settled that on the first day. I wished to find out whether you would ask.', when: [{ did: `${AWNING}.load` }] },
          { says: 'I have been at this since I was a girl, and I ask a stranger, and what I felt was: how restful. I must remember not to do it again.', when: [{ did: `${AWNING}.whether` }] },
        ],
      },
      {
        id: 'cousin', name: 'Cousin Tie', who: 'He sells for the clan, and gives away the prices.', look: 'merchant', serves: ['merchant'],
        lines: [
          { says: 'It is eleven. It is really nine. Grandmother Whether says that I have an honest face and it is ruining us.' },
          { says: 'I am practising. It is eleven! It is eleven! What? Yes, all right. Nine.', when: [{ met: 'cousin', days: 2 }] },
        ],
      },
      {
        id: 'xiaoshu', name: 'Xiaoshu', who: 'She is learning to write, in the sand, under a cloth.', look: 'childGirl',
        lines: [
          { says: 'We have got the best school. When you make a mistake you just wait.' },
          { says: 'I can write ‘camel’. I cannot write it if there is one standing on it.', when: [{ met: 'xiaoshu', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'pole', name: 'The pole of the great awning', use: 'Look at the pole', text: [{ says: ['There are notches in it for everybody’s height, camels included. The cloth over it has been patched so often that nobody can say which is the first red.'] }] },
      { id: 'mother', name: 'Mother-in-Law', use: 'Look her in the eye', text: [
        { says: ['She looks you up and down, chewing. She has seen people like you. They were not married to her daughter either.'] },
        { says: ['She turns her head a little, so that the left ear is where you could reach it. She is looking the other way. It has nothing to do with her.'], when: [{ did: `${AWNING}.load` }] },
      ] },
    ],
  },
  {
    id: GLASS,
    people: [
      {
        id: 'kong', name: 'Abbot Kongping', who: 'He looks through you, in a kindly way.', look: 'monk', offers: [`${GLASS}.fire`],
        lines: [
          { says: 'You are most welcome. Please do not lean on that. There is nothing there, but we have only just got it to stay.' },
          { says: 'My teacher was going to pour it into a bell. His teacher, a lamp. I have wondered about a spoon. But one sees that that is only because it is nearly lunch.', when: [{ met: 'kong', days: 2 }] },
          { says: 'You saw a horse in it? The fifth abbot saw a horse. I have never told anyone. We are not supposed to be fond of the horse.', when: [{ did: `${GLASS}.fire` }] },
        ],
      },
      {
        id: 'wuying', name: 'Brother Wuying', who: 'He moves the windows about at night.', look: 'monk', offers: [`${GLASS}.windows`],
        lines: [
          { says: 'Good morning. Is it? Look first. I shall wait.' },
          { says: 'People go from here out into the dunes and come upon a palace with a fountain. They say, “Hm. A bit too good.” We get letters.', when: [{ did: `${GLASS}.windows` }] },
        ],
      },
      {
        id: 'chengzi', name: 'Brother Chengzi', who: 'He grinds lenses. He has worn a dip in the table.', look: 'monk', offers: [`${GLASS}.lens`],
        lines: [
          { says: 'Sh. It is on the last turn. It has been on the last turn since the plum rains.' },
          { says: 'I can sit in it at noon now. It is on my knee by the third bell. I do not get anything done.', when: [{ chose: `${GLASS}.lens`, as: 'clear' }] },
          { says: 'She wrote. She has named it after me. A star! It is a bubble. I went out and stood in the garden for a while.', when: [{ used: `${GLASS}.lens` }, { chose: `${GLASS}.lens`, as: 'flawed' }] },
        ],
      },
      {
        id: 'cook', name: 'Brother Man', who: 'He cooks, and is the only one who sees what is on the plate.', look: 'monk', serves: ['feast'],
        lines: [
          { says: 'They sit there and contemplate it. It is a dumpling! It is getting cold!' },
          { says: 'I put a pebble in the Abbot’s soup, to see. He said that it was the first thing in years that had surprised him.', when: [{ met: 'cook', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'pot', name: 'The unpoured glass', use: 'Look into the pot', seat: 'There is light in it, and it does not come from anywhere, or fall on anything. You sit in front of it with your eyes half shut.', text: [{ says: ['You cannot see it. You see the bottom of the pot, and the bottom of the pot looks better than any pot’s bottom ever did.'] }] },
      { id: 'shards', name: 'The garden of shards', use: 'Walk along the path', text: [{ says: ['Whatever has cracked in a thousand years has been stuck in the ground here, upright. In the evening it is very fine. The brothers go about in it in thick boots.', 'By the smallest a card says: “Abbot Six. He sneezed.”'] }] },
    ],
  },
  {
    id: READER,
    people: [{
      id: 'ma', name: 'Ma Suyin', who: 'She has not slept at night for twenty years.', look: 'oldWoman', hours: [18, 7], offers: [`${READER}.dial`, `${READER}.deck`, `${READER}.chart`],
      lines: [
        { says: 'Shut the door, you are letting out the dark. Now, stand there. Is that one flickering, or is it me?' },
        { says: 'The people in Saltferry think that I tell fortunes. They want to know whom they will marry. I tell them that it will be clear tomorrow, and a bit windy. They go away very struck.', when: [{ met: 'ma', days: 2 }] },
        { says: 'I have hung a cloth over that bit of the sky. No, do not lift it. I know which one it is. I had a name for it.', when: [{ did: `${READER}.dial` }] },
        { says: 'I slept again! On a night when it was cloudy. I lay there and thought: well, nobody can see. It was like being ill as a child.', when: [{ did: `${READER}.deck` }] },
      ],
      asks: [
        { id: 'truth', ask: 'When does the Sundial tell the truth?', says: 'Between the middle of the night and the time it takes to eat an egg. You can set your life by it then. You will find that it is somebody else’s life. But it is right.', when: [{ did: `${READER}.dial` }] },
        { id: 'hermit', ask: 'Who was the hermit?', says: 'A man with a very bad cough and a very good hand at chess. He walked from one house to the next, losing. People were so pleased with him everywhere. I found out too late what he had been doing.', when: [{ used: `${CELLAR}.chess` }] },
      ],
    }],
    things: [
      { id: 'tube', name: 'The long glass', use: 'Look through it', text: [
        { says: ['There is an empty ring at the end, wrapped in a stocking. Through it you see the sky as anybody sees it, only round.'] },
        { says: ['You see so many that you take your eye away. When you look with your own, there are still the same few hundred, being modest.'], when: [{ used: `${GLASS}.lens` }] },
      ] },
      { id: 'floor', name: 'The map floor', use: 'Walk across it', text: [{ says: ['All of the sands are here in grey and yellow stone, with each dune where it was on the day it was laid. She has pencilled in where they are now. The pencil has been rubbed out so often that the floor is hollow.'] }] },
      { id: 'deck', name: 'The star deck', use: 'Lie down on your back', seat: 'You are at the bottom of it, looking up, or at the top, looking down. By and by it makes no difference.', text: [{ says: ['There is a rail, a blanket, and a mug with a ring of cold tea in it, facing north.'] }] },
    ],
  },
  {
    id: DUNE,
    people: [{
      id: 'kuai', name: 'Old Kuai', who: 'He was a courier. He sells water, dear.', look: 'oldMan', offers: [`${DUNE}.bell`, `${DUNE}.dust`, `${DUNE}.price`],
      lines: [
        { says: 'Water, three stones. Yes, I know. Yes, a robber. Do sit down while you say it, it is hot.' },
        { says: 'It moved in the night. I had the bench under the other end of it, yesterday. I run after it like a hen.', sky: ['dust'] },
        { says: 'I once carried a letter over that in a storm, to a man who read it and said, ‘Oh, that.’ Forty years, and it is the one that I remember.', when: [{ did: `${DUNE}.bell` }] },
        { says: 'Ten names! It looks well. I touch yours as I go by, for luck. It is still warm. That is the sun, I suppose.', when: [{ did: `${DUNE}.dust` }] },
      ],
      asks: [{ id: 'why', ask: 'Why do you not move to the well?', says: 'It has been thought of. But then I should be a man sitting beside a well.', when: [{ did: `${DUNE}.price` }] }, { id: 'price', ask: 'Ask what the water costs now', says: 'Three stones. But now I tell them about a cup of ice that I once drank out of, and while I am telling it I pour. They say that it is the coldest water in the Sands. It is the same water. It is the cup that they are drinking.', when: [{ used: 'frostpeak:hollowOfTheXiong.carve' }, { chose: 'frostpeak:hollowOfTheXiong.carve', as: 'cup' }] }, { id: 'postman', ask: 'Tell him about the postman’s cart', says: 'With a clock on it? Retired? So am I. I know exactly how that is done. I have sent him a line, by hand. It says, ‘Did they ever mend the flap on the third box?’ It has had me by the sleeve for thirty years, that flap.', when: [{ used: `${L}:duneThatRuns.dust` }] }],
    }],
    things: [
      { id: 'dune', name: 'The dune', use: 'Watch it for a while', text: [{ says: ['It is running without going anywhere, with a noise like someone pouring rice. A lizard is going up it. The lizard has the look of having been there for some time.'] }] },
      { id: 'post', name: 'The bell post', use: 'Read the names', hidden: { until: [{ did: `${DUNE}.bell` }], hint: 'There is a post right at the top, with a bell on it.' }, text: [
        { says: ['There are nine names, burnt in. One belongs to somebody who reached it and wrote “MOTHER” instead.'] },
        { says: ['There are ten names. Yours is a bit crooked. He was holding on to the post with his other arm.'], when: [{ did: `${DUNE}.dust` }] },
      ] },
    ],
  },
  {
    id: CELLAR,
    people: [
      {
        id: 'dong', name: 'Madam Dong', who: 'She owns it, and hears everything through the floor.', look: 'stallholder', serves: ['bed', 'restaurant', 'market'], offers: [`${CELLAR}.noon`, `${CELLAR}.chess`],
        lines: [
          { says: 'Down you come. Shoes. There is a room, there is soup, and there is a board. You look to me like a person who takes horses.' },
          { says: 'Nobody up there but fools and salt!', hours: [11, 15] },
          { says: 'That tooth! She had it out! He got the letter the very next day. He has been treating the whole table, and you are to have anything you like as long as it is noodles.', when: [{ did: `${CELLAR}.noon` }] },
          { says: 'I have moved the wagon. Look. I have been moving it all day. Whom shall I play with now, that is what I should like to know? Sit down.', when: [{ did: `${CELLAR}.chess` }] },
          { says: 'Your room is ready. The one with the shelf. The clan left a cheese on it.', when: [{ used: `${AWNING}.stage` }] },
        ],
      },
      {
        id: 'ji', name: 'Old Ji', who: 'The porter. He carries the soup, and what goes with it.', look: 'oldMan', offers: [`${CELLAR}.news`],
        lines: [
          { says: 'East table, west table. Do not put a western cup on the east table. I did it in my first year. They are still talking about it, separately.' },
          { says: 'I have been watching her not look at that wagon since before my knees went. I did not say anything. You must have imagined it.', when: [{ did: `${CELLAR}.chess` }] },
          { says: 'They have pushed the tables a bit nearer together. By a hand. They say that the floor is better there.', when: [{ did: `${CELLAR}.news` }] },
        ],
      },
      {
        id: 'sui', name: 'Sui', who: 'She pours the tea, in the dark, by the sound.', look: 'teaMaster', serves: ['teahouse'],
        lines: [
          { says: 'Say when. No, do not say it. I shall hear it.' },
          { says: 'A cup sings higher and higher and then it stops wanting to. It is just before that.', when: [{ met: 'sui', days: 2 }] },
        ],
      },
      {
        id: 'peng', name: 'Peng', who: 'A dealer. He has the room on the left.', look: 'merchant', serves: ['merchant'], hours: [10, 23],
        lines: [
          { says: 'I travel in salt. When I say that, people always tell me that they travel in shoes.' },
          { says: 'Which market was it? Was there a man there with a goose? That is Willowmere! That is our market! He is my brother-in-law! How did he look?', when: [{ did: `${CELLAR}.noon` }] },
        ],
      },
    ],
    things: [
      { id: 'icewell', name: 'The ice well', use: 'Lift the lid', text: [{ says: ['Cold comes up round your ankles. The ice is from Kunlun, and is carried here at night, in straw, by men who are paid by what is left.'] }] },
      { id: 'board', name: 'The chess board', use: 'Look at the board', text: [
        { says: ['A game has been laid out ready. One of the black horses stands a little further forward than it need. It has been polished by all the hands that took it.'] },
        { says: ['There is a new nick at the edge of the board, where a wagon came down hard. She has not had it seen to.'], when: [{ did: `${CELLAR}.chess` }] },
      ] },
    ],
    changed: [{ id: 'tablesNearer', when: [{ did: `${CELLAR}.news` }] }],
  },
  {
    id: FOXES,
    people: [],
    things: [
      { id: 'saddle', name: 'A throne made out of a saddle', use: 'Bow, a little', offers: [`${FOXES}.gift`, `${FOXES}.word`], text: [
        { says: ['A very old fox is lying on it with her paws crossed. One of her ears is white. She does not bow back. But a small one behind her does, and falls off the stone.'] },
        { says: ['She moves her tail to one side. That is where one sits.'], when: [{ did: `${FOXES}.gift` }] },
        { says: ['She opens one eye, and sees who it is. She goes on sleeping, rather more deeply than before.'], when: [{ did: `${FOXES}.word` }] },
        { says: ['She is asleep, with her paws crossed. On the horn of the saddle hangs a paper lantern as big as a plum. It has come a long way, and nobody here will say who brought it.', 'The small one behind her has been told not to look at it, and is looking at it.'], when: [{ used: `${L}:courtOfSmallFoxes.word` }] },
      ] },
      { id: 'court', name: 'The court', use: 'Take your place', hidden: { until: [{ did: `${FOXES}.gift` }] }, offers: [`${FOXES}.hat`], seat: 'Nothing that you see here is so, and everybody knows it. Somebody small has gone to sleep on your foot.', text: [{ says: ['Forty foxes sit in rows by rank. Rank goes by hats. There is a general’s, two bonnets, a lampshade, and something that was a tea cosy.', 'They hunt nobody. They would like it to be said on the Glass Dunes, where people come with bows, that they had noticed.'] }] },
    ],
  },
  {
    id: UNDER,
    people: [
      {
        id: 'kan', name: 'Old Kan', who: 'The keeper up above. He has one ear on the pipe.', look: 'oldMan', offers: [`${UNDER}.knock`],
        lines: [
          { says: 'Quiet. He is telling me something. No. He has dropped a spoon.' },
          { says: 'He is my wife’s brother. We fell out over whose turn it was to be down there. That was thirty years ago. It is still his turn to say so. We knock all day.', when: [{ met: 'kan', days: 2 }] },
          { says: 'He says that you have good hands. That is nine knocks, “good hands”. He does not waste knocks, down there.', when: [{ did: `${UNDER}.fall` }] },
        ],
        asks: [{ id: 'down', ask: 'Why not go down and see him?', says: 'I should have to use the ladder.', when: [{ met: 'kan', days: 2 }] }],
      },
      {
        id: 'ba', name: 'Old Ba', who: 'The keeper down below. He whispers.', look: 'oldMan', offers: [`${UNDER}.fall`, `${UNDER}.which`],
        lines: [
          { says: 'Hm? Do not shout. It goes all the way to Ninewells. In the third well they would think that it was the water god, and he owes them money.' },
          { says: 'What does he look like now? Kan? Has he gone grey? No. Do not tell me. He knocks like a man with all his hair.', when: [{ did: `${UNDER}.fall` }] },
          { says: 'Somebody knocks from over there of an evening, past the tenth. One, and then he waits. I give him one. I have told Kan. We do not know what to make of it. We are very pleased.', when: [{ used: `${UNDER}.which` }] },
        ],
      },
    ],
    things: [
      { id: 'pipe', name: 'The pipe', use: 'Put your ear to it', text: [{ says: ['Knock, knock. Pause. Knock.', 'Pause.', 'Knock-knock-knock-knock-knock. You would say that that was laughing.'] }] },
      { id: 'shrine', name: 'The shrine to the first digger', use: 'Sit down by the water', hidden: { until: [{ did: `${UNDER}.knock` }] }, seat: 'It goes by in the dark, very cold. Now and then there is a straw in it, or half a leaf, from up where it is day.', text: [{ says: ['There is no statue. There is a short spade in a niche, and a hat. The spade is worn down to a spoon.'] }] },
      { id: 'ladder', name: 'A ladder', use: 'Look at the ladder', hidden: { until: [{ did: `${UNDER}.which` }] }, text: [{ says: ['It is leaning beside the shaft, the old wood dark and one new rung in it. It was not there last week. Nobody has said a word about it. Nobody has knocked a word about it, either.'] }] },
    ],
    changed: [{ id: 'ladder', when: [{ did: `${UNDER}.which` }] }],
  },
  {
    id: CAMP,
    people: [
      {
        id: 'lai', name: 'Boss Lai', who: 'He deals in antiquities. Some of them are still wet.', look: 'townsman', offers: [`${CAMP}.real`, `${CAMP}.night`],
        lines: [
          { says: 'Three thousand years old, that. Do not touch it. It has to dry.' },
          { says: 'We sell to a gentleman who comes by night and has a hole on the beach where he keeps things. He has never once asked whether it was real. I do not call that manners.', when: [{ met: 'lai', days: 2 }] },
          { says: 'There was a thumb on it, a small one. Someone’s girl had helped. I have it here, in my scarf. It is no good to me at all, I cannot possibly sell it.', when: [{ did: `${CAMP}.real` }] },
          { says: 'You want to buy a map? No? Then have you seen my trowel?', when: [{ did: `${CAMP}.night` }] },
        ],
      },
      {
        id: 'scholar', name: 'Yan Shouyi', who: 'He thought that this was an expedition.', look: 'scholar', offers: [`${CAMP}.scholar`],
        lines: [
          { says: 'Ah, a colleague! No? Everybody here is so very friendly. They carry my notes for me. They will not let me carry them myself at all.' },
          { says: 'I have been here for a year. I know. But every evening I think, just that one shard, and then I really must be cross with them.', when: [{ met: 'scholar', days: 2 }] },
          { says: 'I got as far as Saltferry, and it has been printed. Thirteen people have read it. Twelve of them have written to say that there is no such city. So I am here to count the doors once more, and they have given me my old tent.', when: [{ chose: `${CAMP}.scholar`, as: 'go' }] },
          { says: 'They have all got brushes now. They dig with BRUSHES! Boss Lai shouts at them if they breathe. I have to go and lie down sometimes, I am so happy.', when: [{ chose: `${CAMP}.scholar`, as: 'stay' }] },
          { says: 'Ask me any house. Street of the Dyers, fourteen? Three rooms, and a bird. You see? It is all still there. I have only stopped being afraid for it.', when: [{ chose: `${CAMP}.scholar`, as: 'burn' }] },
        ],
      },
      {
        id: 'niu', name: 'Tiny', who: 'He is a very large man, and he makes the handles.', look: 'porter',
        lines: [
          { says: 'That is real, that one. Three thousand years. I did it on my knee.' },
          { says: 'A lady bought one of my cups, and she cried over it. I nearly told her. Then I thought, well, it is a good cup.', when: [{ met: 'niu', days: 2 }] },
        ],
      },
      {
        id: 'mao', name: 'Six Fingers', who: 'He digs next to Tiny. He has five.', look: 'porter',
        lines: [
          { says: 'Somebody has been in my pit. I shall not say who. I shall just look at him.' },
          { says: 'It was somebody else! All this time I have been looking at the wrong man. I have had to begin again from the start.', when: [{ did: `${CAMP}.night` }] },
        ],
      },
    ],
    things: [
      { id: 'cart', name: 'A locked cart', use: 'Look through the slats', text: [
        { says: ['There is a dog asleep under it, with a key on its collar. Between the slats you can see paper, a very great deal of it, in tiny writing, squared off as neatly as bricks.'] },
        { says: ['It is empty and the door is open. The dog is asleep inside it. It has kept the key.'], when: [{ chose: `${CAMP}.scholar`, as: 'go' }] },
      ] },
      { id: 'kiln', name: 'A small kiln, behind the tents', use: 'Look at it', text: [{ says: ['It has got a blanket over it. A sign on the blanket says “Privy”.'] }] },
    ],
    changed: [{ id: 'expedition', when: [{ chose: `${CAMP}.scholar`, as: 'stay' }] }, { id: 'openCart', when: [{ chose: `${CAMP}.scholar`, as: 'go' }] }],
  },
];
