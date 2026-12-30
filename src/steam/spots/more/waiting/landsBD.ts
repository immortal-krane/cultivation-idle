// Frostpeak, the Venom Jungle, the Ember Wastes, the Leviathan Coast, the Mirage Sands and the Thousand Isles: what the finish list
// found missing (docs/world-plan/finish/WORDS-lands-b-d.md). Everything here hangs on people, things and spots that stand already,
// so none of it needs a new layout.
import type { Waiting } from './lay';

const SNOW = 'frostpeak:redSnow', WARM = 'frostpeak:townWarmwater';
const TOMB = 'venomJungle:tombWithItsDoorOutside', HEAD = 'venomJungle:beastHead', VINE = 'venomJungle:townSaltvine';
const CINDER = 'emberWastes:townCinderforge', SALT = 'emberWastes:townSaltash';
const RIB = 'leviathanCoast:townRibstead', GRASS = 'leviathanCoast:townSaltgrass', TIDE = 'leviathanCoast:townTidewatch', GULL = 'leviathanCoast:townGullwatch';
const SHADE = 'mirageSands:townPottersShade', TOWER = 'mirageSands:sandReadersTower', KILN = 'azureFoothills:blueBowlKiln';
const NETS = 'thousandIsles:townNetmend';
const at = (id: string, says: string, after?: number) => ({ id, says, ...(after ? { after } : {}) });

export const WAITING: Waiting[] = [
  // ---- E143.3. The red snow in winter: its three older tasks go in snow now, and she says how
  { id: 'redSnowInWinter', more: [{
    id: SNOW,
    people: { sang: { lines: [
      { when: [{ season: 'winter' }, { met: 'sang', days: 1 }], says: '“I got tired of digging,” she says, from under three scarves. “Now I am here at five with the broom, and sweep off the night. By the time that it is light it is lying there as it does in spring. After nine I let it be covered up again. Would you like to get up in this?”' },
    ] } },
  }] },
  // ---- E167.1a. The evening on which the pool is let out, before the day of the brushes
  { id: 'lettingOut', more: [{
    id: WARM,
    people: { bo: { offers: [`${WARM}.plug`] } },
    tasks: [{
      id: `${WARM}.plug`, title: 'The fish and the plug', land: 'frostpeak', when: { hours: [17, 23], every: { days: 7, on: 4 } },
      asks: ['“Tomorrow it is scrubbed, so tonight it goes out,” says Bath Father Bo. He has sent everybody home. There is one hat of snow left on the edge, and nobody under it. “It takes the whole night. I always stay for the beginning. It is not work. But one should not let it go by itself.”'],
      parts: [
        { is: 'marks', inOrder: true, says: 'First the tap, up by the hill. Then the plug.', marks: [
          at('tap', 'You turn it, and turn it, and the roar becomes a trickle, and then a drop, and then you can hear the village.'),
          at('first', 'The chain is under the snow. It wants two hands. Something down there says “oh”, and lets go.', 6),
        ] },
        { is: 'choose', says: 'The water does not seem to do anything. Then there is a dark line on the stone, all the way round, as wide as a finger. What do you do?', options: [
          { id: 'watch', label: 'Watch the line', says: 'Two fingers. A hand. The steam sinks with it, and lies in the pool like a cat in a box. At the third step there are nine hairpins in a row, and nobody has ever said that she had lost one.' },
          { id: 'fish', label: 'Look out for the fish', says: 'First there is a red spot, and it is moving. That is the water. Then it is moving less. Then there is a fish, painted, lying quite still on the floor of a pool, and looking up at you as if you had come in without knocking.' },
          { id: 'feet', label: 'Put your feet in while there is any', says: 'It goes down past your knees, and your shins, and your ankles. You go down a step after it. Bath Father Bo has taken off his shoes as well. “Everybody does that,” he says. “Nobody admits it.”' },
        ] },
      ],
      end: 'Toward the end it turns once round the plug, and makes a long rude noise. Bath Father Bo takes off his hat. “My father used to say that that was him,” he says. Then he hands you a broom, and says that it can wait until the morning.',
    }],
  }] },
  // ---- E216.1b. The way in found by walking: from one spot, the door and the hill are in line
  { id: 'doorInLine', more: [{
    id: TOMB,
    things: { paintedDoor: { offers: [`${TOMB}.line`] } },
    tasks: [{
      id: `${TOMB}.line`, title: 'Where he was standing', land: 'venomJungle', when: { done: [`${TOMB}.gate`] },
      asks: ['The painted door is a very good one, and it is crooked. The ring is too long, and the crack of light leans to one side. Nobody who could paint like that paints like that. Unless one is not meant to look at it from here.'],
      parts: [
        { is: 'marks', says: 'Go round by the Gate, stop at each side of it, and look back at the mound through it.', marks: [
          at('gateSill', 'From the sill there is a tree in the way. It is eight hundred years old. He may have been annoyed about it.'),
          at('gateRight', 'From the right-hand post you see half the mound, and a door that has been sat on.'),
          at('gateLeft', 'From the left-hand post the mound stands exactly in the Gate, as if it had been hung there. The ring is round. The crack is straight. It is a door, and it is ajar.'),
          at('gateLintel', 'From under the lintel you see a good deal of vine.'),
        ] },
        { is: 'solve', says: 'So there is one spot in this wood from which it is right. Walk it again, from there to the hill, in your mind. What did he do, on his way home?', right: ['left', 'through', 'straight', 'beside'], wrong: 'You end up with your nose against the paint. So has everybody else. You can see the marks.', turns: [
          { id: 'through', label: 'Go through the empty Gate' }, { id: 'beside', label: 'At the last step, a hand to the side' }, { id: 'left', label: 'Stand by the left-hand post' }, { id: 'round', label: 'Go round the back of the mound' }, { id: 'straight', label: 'Keep the door in the middle, and walk' },
        ] },
      ],
      end: 'You walk it. With every step the painted door gets a little worse, and the bank beside it gets a little more like a cupboard, and your hand is on it before you have decided anything. He had had it painted for one person, coming home, from one side, in the evening. Everybody else was welcome to the crowbar.',
      keep: 'the one spot from which the painted door is right', use: { is: 'shelf', line: 'A sketch of a door, with the ring too long. Hold it out to the left, and shut one eye. There.' },
    }],
  }] },
  // ---- E226.1c, E226.1a. One audience with the head of the sect, through the door, and one thing for tamers
  { id: 'throughTheDoor', more: [{
    id: HEAD,
    // Told by the steward afterwards, and no topic: nobody anywhere asks about it.
    people: { xiaobo: { offers: [`${HEAD}.audience`], asks: [{ id: 'after', when: [{ did: `${HEAD}.audience` }], ask: 'How one leads a strong beast', says: 'Do not go in front. Go beside it, a little behind the shoulder, and want to go where it is going. After a year it will ask you.' }] } },
    tasks: [{
      id: `${HEAD}.audience`, title: 'One question, through the door', land: 'venomJungle', when: { sect: 'myriadBeast', sectRank: 4, hours: [9, 20], done: [`${HEAD}.long`] },
      asks: ['“He will see you,” says Steward Bo Shan. “That is to say, he will hear you. He is at dinner, and when he is at dinner he does not like to be looked at. It is on account of the soup.” He puts down a mat before the door. “One question. He counts.”'],
      parts: [
        { is: 'marks', inOrder: true, says: 'Sit down where one sits.', marks: [at('mat', 'Behind the door somebody puts down a spoon. It is quiet. Then something very large breathes out, and it is not the head of the sect. “Never mind her,” says the voice of Ba Tieshan. “Ask.”')] },
        { is: 'choose', says: 'You have thought about it for four ranks. What do you ask?', options: [
          { id: 'lead', label: 'How does one lead what is stronger?', says: '“From behind,” says the voice. “I have been in front. In front, one is dinner.”' },
          { id: 'sect', label: 'How does one lead a sect?', says: '“The same as a herd,” says the voice. “I find out where they were going, and then I shout it.” There is a pause. “Do not tell the elders. They think that it is the shouting.”' },
          { id: 'dragon', label: 'How long was it, really?', says: 'It is quiet for so long that Bo Shan has shut his eyes. “I was nine,” says the voice at last, much lower. “It was as long as I was. It was hurt, and I carried it. It let me sit on it, afterwards, once.” The spoon is picked up again. “AT LEAST,” says Ba Tieshan, loudly, for the courtyard.' },
        ] },
        { is: 'choose', says: '“And yours?” asks the voice. “The one that you have at home. Who walks in front?”', options: [
          { id: 'me', label: 'I do', says: '“Hm,” says the voice. “Turn round now and then. See whether it is still there because it wants to be.”' },
          { id: 'it', label: 'It does', says: '“And do you know where to?” You say, not always. “Good,” says the voice. “That is honest. Next year you will.”' },
          { id: 'none', label: 'I have none yet', says: '“Then nobody has asked you yet,” says the voice. “Sit still somewhere. Bring something to eat, and eat it yourself.”' },
        ] },
      ],
      end: 'A bowl is pushed out under the door. It has been licked clean, and not by a person. “That was three questions,” says Steward Bo Shan, and picks up the mat. “He has never let anybody have three. I shall have to say that it was one long one.”',
    }],
  }] },
  // ---- E231.1c. What the salt keeps fresh, and somebody who wants it
  { id: 'atHerFeet', more: [{
    id: VINE,
    people: { vine: { offers: [`${VINE}.feet`] }, wife: { works: [{ is: 'order', maker: `${VINE}.jar`, label: 'Have something put up in the salt', when: [{ did: `${VINE}.feet` }] }] } },
    makers: [{
      id: `${VINE}.jar`, place: VINE, who: 'wife', name: 'Put up in the salt',
      says: 'By the door stand pots with a stone on the lid. “It is not cooking,” says Grandmother Nong. “It is patience, with a stone on it.” You bring what grows at the vine’s feet, and she does what her mother did.',
      makes: [{ what: 'lotus_seed_cake', n: 2, uses: [['dew_lotus', 6], ['spirit_rice', 6]], hours: 6 }, { what: 'lotus_root_congee', n: 2, uses: [['dew_lotus', 5], ['spirit_rice', 5]], hours: 4 }],
      done: 'She lifts the stone, and smells it, and holds it out to you, so that you can smell it too. “A week,” she says. “It would have kept for a year. But then one has to wait for a year.”',
    }],
    tasks: [{
      id: `${VINE}.feet`, title: 'At her feet', land: 'venomJungle', again: true, pay: { itemId: 'dew_lotus' }, when: { hours: [5, 9], done: [`${VINE}.vine`] },
      asks: ['“Nothing grows where she has cried,” says Terrace Father Nong. “Except that.” At the foot of the wall, in the white crust, stands a lotus no higher than your hand. “It comes up from the terrace, and thinks that it has gone to heaven. The salt keeps it as it was before sunrise. All day. You could sell it at noon.”'],
      parts: [{ is: 'marks', says: 'Look along the foot of the wall, and take only those that are open.', marks: [
        at('vine2', 'Here is one, and it is shut. You leave it, and it looks relieved.'), at('vine3', 'This one is open, with a drop in it, and the drop is as cold as a coin.'), at('vine5', 'Two, close together. You take the one that is nearer to you, and they have both let go.'),
      ], spoilt: { tore: 'You have leaned on the vine, and she has rolled up her leaves and shaken herself. Everything at her feet has shut. “She does not like to be leaned on,” says Terrace Father Nong. “Who does?”' } }],
      end: 'He wraps it in a leaf, with a pinch of the crust. “From her,” says Terrace Father Nong. You thank the vine. He is pleased that you thought of it.',
      later: { asks: ['“There are some open,” says Terrace Father Nong. “She was in a good mood last night. I read to her.”'], ends: ['There was a frog in it. He goes with you as far as the gate.', 'She drops a leaf on your hat. Terrace Father Nong says that this is a compliment, and leaves it there.', 'It still has the morning in it when you unwrap it, a long way from here.'] },
    }],
  }] },
  // ---- E383.2c. A counter of the city's own trade
  { id: 'offTheCart', more: [{
    id: CINDER,
    people: { mu: {
      serves: ['trade'], goods: ['copper_ore', 'iron_ore', 'spirit_wood'],
      lines: [{ when: [{ met: 'mu', days: 4 }], says: 'There is a shelf by the door now, for people from outside. It is ore, and something to burn. They come in, look at the pour, and want to buy THAT. I say, that is not finished. They say, no, the light.' }],
    } },
  }] },
  // ---- E387.1c. What becomes of the salt after the rake
  { id: 'greyToWhite', more: [{
    id: SALT,
    people: { yan: { offers: [`${SALT}.boil`] } },
    tasks: [{
      id: `${SALT}.boil`, title: 'Grey into white', land: 'emberWastes', again: true, pay: { stones: 5 }, when: { hours: [6, 18], done: [`${SALT}.rake`] },
      asks: ['“That is only sea with the sea gone,” says Raker Yan of the grey heap. In the shed stand a tub, a cloth and a pan as wide as a bed. “It has ash in it, and gulls, and once a shoe. All of that has to come out, and the salt has to stay in. And it all wants to do it the other way round.”'],
      parts: [
        { is: 'solve', says: '“Go on, then,” he says. “You have got hands.” In what order?', right: ['brine', 'settle', 'cloth', 'fire', 'dry'], wrong: 'It is grey. It is now also wet, and there is more of it. Raker Yan tastes it, from politeness. “We have all made that,” he says.', turns: [
          { id: 'fire', label: 'A low fire under the pan' }, { id: 'cloth', label: 'Pour it through the cloth' }, { id: 'brine', label: 'Stir it into clean water' }, { id: 'stir', label: 'Stir it while it boils, hard' }, { id: 'dry', label: 'Spread it on the boards' }, { id: 'settle', label: 'Let it stand until the ash lies down' },
        ] },
        { is: 'marks', inOrder: true, holding: 'saltRake', says: 'Now stay with it.', marks: [
          at('shed', 'For a long time there is only a pan of hot water, and you, and you both feel a little foolish.'),
          at('lantern', 'A skin. It breaks, and there is another. They are square. You had not thought that anything would take the trouble, down there.', 12),
          at('rim', 'You draw it to the edge, white, and it squeaks as snow does.', 8),
        ] },
      ],
      end: 'One heap was grey, and as high as your belt. The other is white, and would go in a hat. Raker Yan tastes it. “There was a shoe in that,” he says. “You would never know.”',
      later: { asks: ['“There is a grey heap,” says Raker Yan. “It has been asking for you.”'], ends: ['Little Yan has sold half of it before it is dry, to the other half of his family.', 'There was a feather in the cloth, quite clean. You keep it behind your ear until the evening.', 'You forget to stir it, and that is the art. It comes out in squares as big as a fingernail.'] },
    }],
  }] },
  // ---- E405.o1. Something of bone for the house
  { id: 'lampOfBone', more: [{
    id: RIB,
    people: { gu: { works: [{ is: 'order', maker: `${RIB}.lamps`, label: 'Ask for something for the house', when: [{ did: `${RIB}.healed` }] }] } },
    makers: [{
      id: `${RIB}.lamps`, place: RIB, who: 'gu', name: 'For the evening',
      says: '“Bone and light like each other,” says Gui Ya. “You saw through a hand, once, against the sun. Everybody has. It is that.” He turns a piece this way and that before the window, until it goes the colour of honey, and marks the place with his thumbnail.',
      makes: [{ what: 'furn_clayLamp', n: 1, uses: [['blue_clay', 3], ['whale_bone', 2], ['beeswax', 1]], hours: 6 }, { what: 'furn_waxCandle', n: 1, uses: [['whale_bone', 1], ['beeswax', 3]], hours: 2 }],
      done: 'The bowl is clay, and the foot and the shade are bone, so thin that the flame has a room of its own. “If it hums, there is a storm coming,” says Gui Ya. “If it does not hum, it is a lamp.”',
    }],
  }] },
  // ---- E407.1b. Supper out of the razors
  { id: 'supperOfRazors', more: [{
    id: GRASS,
    people: { twig: { offers: [`${GRASS}.supper`] } },
    tasks: [{
      id: `${GRASS}.supper`, title: 'And do not count them', land: 'leviathanCoast', again: true, pay: { itemId: 'lotus_root_congee' }, when: { hours: [10, 20], done: [`${GRASS}.razors`] },
      asks: ['The basket is still by the door, and it is clicking. “They are talking about you,” says Auntie Samphire. She has a pan, and a lid, and a pot of rice from this morning. “It takes as long as it takes to say so. Everybody does it for too long. Then you may as well fry the basket.”'],
      parts: [{ is: 'solve', says: 'What first?', right: ['rinse', 'hot', 'in', 'lid', 'rice'], wrong: 'It is a pan of small brown laces. “My husband made them like that,” says Auntie Samphire. “I was very fond of him.”', turns: [
        { id: 'in', label: 'All of them in at once' }, { id: 'rinse', label: 'Stand them in clean sea water' }, { id: 'long', label: 'Leave them until they are quite done' }, { id: 'lid', label: 'Lid on, and count to nine' }, { id: 'rice', label: 'Over the rice, with all the juice' }, { id: 'hot', label: 'Let the pan get frighteningly hot' },
      ] }],
      end: 'You eat out of the pan, standing, with the door open, and the sea goes out in front of you. Then she fills a bowl from the bottom of the pot, where the juice has gone, and ties a cloth over it. “For the road,” says Auntie Samphire. “That is the best of it. I only ever tell people afterwards.”',
      later: { asks: ['“They are clicking,” says Auntie Samphire, and has the pan in her hand.'], ends: ['She counts to nine aloud, and at seven she looks at you, and you leave the lid where it is.', 'A gull has walked in, and stands behind you like a guest who has been told to wait.', 'You counted them. She saw your lips. There was one more than there should have been.'] },
    }],
  }] },
  // ---- E427.1d. A shard for the Blue Bowl Kiln, and what the kiln says
  { id: 'shardThatSweats', more: [
    {
      id: SHADE,
      people: { potter: {
        offers: [`${SHADE}.shard`],
        lines: [{ when: [{ used: `${SHADE}.shard` }], says: '“She BIT it?” says Potter Sha Lan. She stops the wheel to think about it. “Then she is a potter. Tell her that I use a finger of ash to a hand of clay. No. Do not tell her. Tell her that I said that she would find out.”' }],
      } },
      tasks: [{
        id: `${SHADE}.shard`, title: 'What would she say to that?', land: 'mirageSands', when: { hours: [5, 11], done: [`${SHADE}.jar`] },
        asks: ['“You come from where it is wet,” says Potter Sha Lan. “They have a kiln up there, in the Foothills, with a blue that everybody talks about. A bowl that lets nothing through.” She says it as one speaks of a neighbour who never opens the window. “I should like to know what she would say to one of mine.”'],
        parts: [
          { is: 'guess', tries: 2, says: 'There is a heap of broken ones behind the wall. It has to be one that still does what it was made for. You pour a little water into each.', wrong: '“That one is only broken,” says Potter Sha Lan. “I want her to see something that is broken and GOOD.”', among: [
            { id: 'belly', label: 'The piece of a belly', tell: 'It goes dark from the middle, slowly, like a face that has understood something. The outside is cold.' },
            { id: 'neck', label: 'The piece of a neck', tell: 'The water stands in it. Then there is one drop on the outside, exactly in the middle, and it is waiting for you to look.' },
            { id: 'foot', label: 'The piece of a foot', tell: 'It has drunk all of it before you have put down the ladle, and the sand beneath has not got wet.' },
          ] },
          { is: 'choose', says: 'She wraps it in a wet rag. “And say something with it,” she says. “From me. But not that it is from me.”', options: [
            { id: 'ask', label: '“What is wrong with it?”', says: '“Good,” says Potter Sha Lan. “Then she has to look for it.”' },
            { id: 'cool', label: '“Drink out of it at noon”', says: '“They have not got a noon up there,” she says. “They have a time when it rains less. But good.”' },
            { id: 'none', label: 'Nothing. It will speak for itself', says: 'She looks at you for a moment. Then she gives you a melon, which she has never done before.' },
          ] },
        ],
        end: '“To Sun Meizhen,” says Potter Sha Lan. She has known the name the whole time. “If she throws it away, then come back and do not tell me. If she puts it on the shelf, the same. But if she does something odd with it, I want to hear.”',
        keep: 'a wet shard, for the potter of the Blue Bowl Kiln',
        use: { is: 'show', to: `${KILN}.sun`, says: 'Sun Meizhen turns it over. She pours her tea into it, and watches her tea come out on the other side. Then she bites off a corner, and chews. “Ash,” she says. “She puts HOLES in it. On purpose!” She calls her husband. She calls the boy. “I have spent thirty years stopping them up,” she says. “Tell her that it is the rudest thing I have ever seen. Tell her that I want to know how much.”' },
      }],
    },
    {
      id: KILN,
      people: { sun: { asks: [{ id: 'shard', when: [{ used: `${SHADE}.shard` }], ask: 'Ask about the shard from the sands', says: 'It lies on the sill, and she keeps it wet. “I have made eleven,” says Sun Meizhen. “Nine have fallen over, and one is a flowerpot. The last one sweats.” She looks round, and lowers her voice. “My butter has been hard for a week. Do not tell Guang. He thinks that it is the weather.”' }] } },
    },
  ] },
  // ---- E450.1b. Something to mend a net with
  { id: 'twineOnTheNail', more: [{
    id: NETS,
    people: { knot: {
      works: [{ is: 'order', maker: `${NETS}.twine`, label: 'Have fur spun into twine', when: [{ did: `${NETS}.hole` }] }],
      asks: [{ id: 'twine', ask: 'Have you anything to mend a net with?', says: '“Bring me fur, and my wife will spin it,” says Net Father Ou. “Rope and twine I do not sell. Whoever buys a rope does not know what is in it. Whoever has brought the fur knows exactly, and is careful.”' }],
    } },
    makers: [{
      id: `${NETS}.twine`, place: NETS, who: 'knot', name: 'Twine for a net',
      says: 'It is his wife who spins it, behind the ninth net. One hears the wheel, and now and then a remark. “She says that yours was a thin rabbit,” says Net Father Ou.',
      makes: [{ what: 'spirit_thread', n: 2, uses: [['rabbit_fur', 6]], hours: 3 }],
      done: 'It is wound on a bit of driftwood, very tight, and the end is tucked in so well that you have to look for it. “That is so that you begin with patience,” says Net Father Ou.',
    }],
  }] },
  // ---- E391.1b, E413.1d, E413.1e, E434.1e, E455.1f. Five things that one can be told
  { id: 'fiveThingsTold', more: [
    { id: CINDER, people: { bo: { asks: [{ id: 'lily', ask: 'Do you ever see anything rare on the road?', says: '“A red one,” says Bo Da. “A lily. She only comes up where the fire has broken through, so where there is one it is no place for a mule. Up by the ember vents. I have never picked one. I wait until somebody comes running down with one in his hand, and then I ask him whether he would like a lift.”' }] } } },
    { id: TIDE, people: { hai: { asks: [{ id: 'noLine', ask: 'Who catches the most, along this coast?', says: '“There is an old woman out on the rocks who has no line on her rod,” says Cook Barnacle. “I asked her what she catches. She said, ‘Today, you.’ I had been standing there for an hour. My soup had burnt.” She stirs. “I go on my free day now, and sit beside her. I have caught nothing as well.”' }] } } },
    { id: GULL, people: { jin: { asks: [{ id: 'comesIn', ask: 'What comes in here?', says: '“The boat from Tidewatch, below the steps, if the sea lets it,” says Look-out Jin. “I write down when I see the sail, and when I see the hat. Between the sail and the hat it is as long as a cup of tea. If it is longer they have the wind against them. If there are two hats, then somebody is coming to see us, and I shout.”' }] } } },
    { id: TOWER, people: { ma: { asks: [{ id: 'clear', ask: 'When does one see the most?', says: '“When the wind has been asleep since noon,” says Ma Suyin. “Then the dust has sat down. After a storm it takes three nights, and until then they all look as if they had a cold. And come late. Before midnight the sand is still warm, and the air over it wobbles, and I have measured a whole evening of wobble before now.”' }] } } },
    { id: NETS, people: { knot: { asks: [{ id: 'hunts', ask: 'What is out there that bites?', says: '“Sharks,” says Net Father Ou. “They are honest. They leave a clean half moon, and all the ends are the same length. You can tell from the width whether you should have been out there.” He holds his hands apart, and then a little further. “If it is wider than that I do not mend the net. I go and see whether everybody is home.”' }] } } },
  ] },
];
