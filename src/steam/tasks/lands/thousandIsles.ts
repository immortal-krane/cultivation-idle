// What is done at the new places of the Thousand Isles (spots/lands/thousandIsles.ts has the people). DRAFTS: the owner has read
// none of it yet (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). It is clear over the isles, or it rains. There is never any mist.
import type { Mark, Task } from '../types';

const at = (id: string, says: string): Mark => ({ id, says });
const marks = (...ids: string[]): Mark[] => ids.map((id) => ({ id }));
const L = 'thousandIsles';
const STEPS = `${L}:unlitSteps`, KEEL = `${L}:keelrest`, OAR = `${L}:houseOfTheQuietOar`, TOMB = `${L}:tideLockTomb`, ISLE = `${L}:isleWithNoName`;
const LAMP = `${L}:lampNobodyLit`, MARKET = `${L}:lashedMarket`, POSTS = `${L}:ninePosts`, WINGS = `${L}:tenThousandWings`, LUNG = `${L}:lung`;
const STAIR = `${L}:pearlStair`, SAILS = `${L}:schoolOfNineSails`, LATE = `${L}:lateBoat`;

export const THOUSAND_ISLES_TASKS: Task[] = [
  // ---- The Unlit Steps
  {
    id: `${STEPS}.watch`, title: 'A crossing', land: L, sub: 'Skipper Hei, who is in charge', when: { realm: 2, hours: [20, 3] },
    asks: ['“You found the path, so you have eyes,” says Skipper Hei. “Then sit up on that rock with them and hoot if you see a light on the water. If you see me, you did not.” Two boats go tonight. There is nothing in them that you could sell.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'rock' },
      { id: 'first', after: 15, says: 'A girl comes down the steps with a wedding dress over her arm. She drops it into the first boat, like someone paying a fare, and gets in after it.' },
      { id: 'second', after: 15, says: 'Then come an old couple with a hen. They were taxed for a field that the sea has had. Then a boy in soldier’s boots, far too big, who keeps saying thank you to the oars.' },
      { id: 'light', after: 15, says: 'A lantern goes along the shore, slowly, and stops. You hoot. It is a very bad hoot. An actual owl answers. The lantern goes on.' },
      { id: 'gone', after: 10 },
    ], spoilt: { stood: 'You stood up to see better. So did somebody on the beach. The boats slide back under the cliff, and the whole night has to be started again.' } }],
    end: 'The water closes, and no one was here. “They all say that they will write,” says Skipper Hei. She has a tin. It is quite full.',
  },
  {
    id: `${STEPS}.baker`, title: 'The man behind the flour', land: L, sub: 'Skipper Hei, who is in charge', gives: { karma: 1 }, when: { realm: 2, hours: [18, 4], done: [`${STEPS}.watch`] },
    asks: ['There is a baker in the store, behind the sacks. He has been there for a week, and the crew has never eaten so well. He signed for his brother’s debt, and the brother died of being pleased about it. Now it is his. “Du Zhanhun is sitting on the beach,” says Skipper Hei. “He is not hiding. He never does. He has brought a cushion. He says that he only collects from the living, and he can wait.”'],
    parts: [
      { is: 'marks', says: 'Hear both of them.', marks: [
        at('baker', '“I would pay it,” says the baker. “I have worked it out. I should have to bake every night until I am a hundred and ninety.” He is putting something in a cloth while he talks. It is a bun. “Would you take him that? He looks cold.”'),
        at('beach', 'Du Zhanhun eats the bun, all of it, down to the last crumb on his glove. “I take no pleasure in this one,” he says. “It is written down, and so I am here. If it were written down otherwise, I should be somewhere else.”'),
      ] },
      { is: 'choose', says: 'The tide is right for another hour.', options: [
        { id: 'hide', label: 'Hoot twice, and let the boat go', says: 'It goes. Du Zhanhun looks at the water, exactly there. “I did not see that,” he says. “I am looking at it, and I do not see it.” He folds up the cushion. In the spring a crumb of something very good arrives from the Isles, in a letter with no name.' },
        { id: 'hand', label: 'Bring the baker down to him', says: 'They sit side by side on the cushion. They talk for so long that the tide goes. Then the two of them walk off along the beach together. He bakes now in the kitchen of Du Zhanhun’s house, every night. He says that it is warm, and the man eats standing up, like a horse, and always says thank you.' },
        { id: 'name', label: '“Write my name there instead”', says: 'He does not tell you that it is foolish. He gets out his book, and turns it round, so that you can see him do it. “You are among the living,” he says. “I shall be in touch.” He has not been so far. But you notice, now and then, that you are walking rather straighter.' },
      ] },
    ],
  },
  {
    id: `${STEPS}.over`, title: 'Over by night', land: L, sub: 'Hai Er, at the bow oar', pay: { stones: 12 }, again: true, when: { realm: 2, hours: [21, 3], done: [`${STEPS}.watch`] },
    asks: ['They are one short for the stern oar. “You put it in like a spoon into a sleeping man’s soup,” whispers Hai Er, “and you pull, and you take it out before he notices. And you do not talk to them. They will want to tell you all about it. Let them do it over there, where they can be loud.”'],
    parts: [{ is: 'marks', inOrder: true, holding: 'oar', marks: [{ id: 'cave' }, { id: 'reef', after: 10 }, { id: 'guard', after: 12, says: 'The guard boat goes by, so near that you can smell its supper. In your own boat nobody breathes.' }, { id: 'swell', after: 10 }, { id: 'keelrest' }], spoilt: { splash: 'Splash. Everyone in the boat looks at you. You lie flat for as long as it takes, and drift home on the tide. Again.' } }],
    end: 'At Keelrest they step out on to the slip one by one. They stand about a bit. Then the child asks in a perfectly ordinary voice whether there is anything to eat, and they all start to laugh, and cannot stop.',
    later: { asks: ['“Stern oar,” says Hai Er, and that is the last word that you will get out of him until morning. There are people in the boat already, sitting very straight, with bundles.'], ends: [
      'At Keelrest a man gets out and stands on the slip with his hat in his hands. He asks whom he has to ask. Nobody, they tell him. He asks again.',
      'Two sisters get out, who have not looked at each other the whole way over. On the slip one of them says, “You brought the CLOCK?”',
      'An old woman counts her children on to the slip, and then counts them again, and then she counts you.',
      'They go up the slip in the dark. After a while there is a light in one of the sheds, and somebody is asking what size their feet are.',
    ] },
  },

  // ---- Keelrest
  {
    id: `${KEEL}.hull`, title: 'A day on a hull', land: L, sub: 'Shipwright Gong', pay: { itemId: 'wayfarers_rice' }, again: true, when: { realm: 3, hours: [6, 12] },
    asks: ['You go along the seams with a mallet and listen. A tight one says “tock”. A loose one says “tuck”. You drive some hemp in there until it comes round to the other opinion. “She will be twenty years out there with people in her,” says Shipwright Gong. “They will never think about you once. That is how you know you did it right.”'],
    parts: [{ is: 'marks', holding: 'mallet', inOrder: true, marks: [
      { id: 'bow' }, { id: 'port' },
      at('keel', 'Under the keel there are words in chalk, where nobody will read them but fish. You add one of your own.'),
      { id: 'starboard' }, { id: 'stern' },
    ], spoilt: { missed: '“Tuck,” says a voice behind you. It is Nail, who is six. She points. You go back to the bow.' } }],
    end: 'Gong walks along her with his palm on the planks, as one does with a horse. He stops once. Then he goes on. It was only that he likes that plank.',
    later: { asks: ['There is a new row of chalk marks along the hull. “She talks a bit today, on the left,” says Shipwright Gong, and gives you the mallet.'], ends: [
      'Gong walks along her with his palm on the planks. “Tock,” he says at the end, quietly, to her and not to you.',
      'There is rice, and you eat it sitting under her, in the shade, with nine other people and their mallets. Nobody talks. Everybody is still listening.',
      'Nail goes along after you with her ear to the planks. She holds up one finger, thinks, and puts it down again.',
    ] },
  },
  {
    id: `${KEEL}.boat`, title: 'A small one of your own', land: L, sub: 'Shipwright Gong', owns: 'boat', keep: { plain: 'a half model of your boat, in pine', broad: 'a half model of your boat, in pine', quick: 'a half model of your boat, in pine' }, use: { is: 'shelf', line: 'Half a boat the length of your hand, flat on one side, so that it can hang on a wall. He made it with his eyes shut, to see whether he had understood you.' }, better: {
      end: '“You have one already,” says Shipwright Gong, in the doorway. He goes down to the landing and walks round her, and knocks, and says nothing against whoever built her. What was to be your new boat goes into the old one, and under the stern he cuts his mark.',
      fits: [['lantern', 'There is a lantern at her bow now. That is so that he can see you coming, he says.'], ['sail', 'She has a small sail now. It is cut a little too large. “She will grow into it,” he says.'], ['tank', 'There is a tank amidships now, for fish. He has tried it himself, with one leg.']],
    }, when: { realm: 3, done: [`${KEEL}.hull`] },
    asks: ['“I do not ask people what boat they want,” says Shipwright Gong. “They tell me about their neighbour’s. I ask three other things.” He is planing something. He seems to listen better so.'],
    parts: [
      { is: 'choose', says: '“You are half way over, and it starts to blow. Do you go on, or home?”', options: [{ id: 'on', label: 'On', says: 'He takes off a long curl of wood. “High bow, then,” he says.' }, { id: 'home', label: 'Home', says: 'He nods. “So she has to turn quickly.”' }, { id: 'wait', label: 'Neither. One waits', says: 'He stops planing. “Not many say that,” he says. “She will need a flat bottom, to sit in.”' }] },
      { is: 'choose', says: '“Someone is standing on a rock out there, waving. You do not know them.”', options: [{ id: 'fetch', label: 'Fetch them', says: '“Two benches,” he says, and makes a mark.' }, { id: 'wave', label: 'Wave back, and look twice', says: '“One bench,” he says, “and a locker you can lock.” He does not seem to think the worse of you.' }] },
      { is: 'choose', says: '“Last one. She is old. She leaks. What do you do with her?”', options: [
        { id: 'plain', label: 'Mend her', says: '“Then I shall put her together so that one can take her apart,” says Gong. “It is slower, and it is dearer, and I am only telling you because I am not going to charge you for it.” He holds out his hand. It is full of splinters.' },
        { id: 'broad', label: 'Turn her over, and live under her', says: 'Gong looks up. “My father did that,” he says. “I was born in one.” He goes to the back of the shed, to a stack that he has never let anybody touch, and draws out a plank.' },
        { id: 'quick', label: 'Give her to somebody who can', says: '“Good,” says Gong. “Then I need not think about only you.” He gets up and fetches the good varnish.' },
      ] },
    ],
  },
  {
    id: `${KEEL}.launch`, title: 'The wedges', land: L, sub: 'Shipwright Gong', keep: 'a wedge with a date on it', use: { is: 'shelf', line: 'A wedge of ironwood with a flat side where the mallet struck. It held up a ship, and then it was taken away. It does very well for a door.' }, when: { realm: 3, every: { days: 9, on: 3 }, hours: [8, 18], done: [`${KEEL}.hull`] },
    asks: ['A ship is held on the slip by six wedges, and on the high tide they are knocked out: from the bow down, and turn about, left and right. The last is the one at the stern on the left. The youngest person there sits on her deck, because a ship should have somebody small to look after from the beginning. That is Nail. She has got a new coat.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'mallet', marks: [
      { id: 'bowRight' }, { id: 'bowLeft' }, { id: 'midRight' }, { id: 'midLeft' }, { id: 'sternRight' },
      at('sternLeft', 'For a moment nothing at all happens. Everybody has stopped breathing. Then the shed begins, very slowly, to move away backwards. It is not the shed.'),
    ], spoilt: { wrong: 'She leans. It is only the width of a hand, but fifty-five people say “ah” at the same time. Gong is under her already with his shoulder. All the wedges go back in.' } }],
    end: 'She goes in with hardly a sound, and sits down on the water and looks about. A long way up a very small voice shouts, “I AM A SHIP!”',
  },
  {
    id: `${KEEL}.shrine`, title: 'The unlaunched', land: L, sub: 'Tar Widow Bei', when: { realm: 3, hours: [6, 20], done: [`${KEEL}.launch`] },
    asks: ['By the tar house is a shrine with forty little boats on the shelf, no longer than your finger. They are the ones that were ordered, and nobody came to fetch: someone fell ill, or changed their mind, or married inland. “You cannot burn them,” says the Tar Widow. “You cannot sail them. So they stand here and keep each other company.” One of them has got a name on it, and no paint. She has been looking at it while she talks.'],
    parts: [{ is: 'choose', says: '“He was going to take me round all the isles,” she says. “He had only got as far as the name.”', options: [
      { id: 'paint', label: 'Paint it, there and then', says: 'She holds the lamp for you. You have only tar, so it is black. “It looks well,” says the Tar Widow. “It looks like someone at a wedding.” Next time one of the forty is missing from the shelf. She has got it at home, on the window sill, pointing out.' },
      { id: 'float', label: 'Put it in the water', says: 'You go down to the slip together, after dark, like two thieves. It floats. It turns round once, and goes out on the tide. Neither of you says a word. A week later a fisherman says that he has seen a very odd thing, right out by the last isle, and going strongly.' },
      { id: 'ask', label: '“Is it too late to go round the isles?”', says: 'She laughs until she has to wipe her eyes, and that gets tar in them. Then she stops. On the next fine day the tar house is shut. There is a sign on it: “Back when I have seen them.”' },
    ] }],
  },

  // ---- The House of the Quiet Oar
  {
    id: `${OAR}.favours`, title: 'Three favours in Netmend', land: L, sub: 'An old man mending a net', when: { realm: 3, hours: [6, 20] },
    asks: ['You ask in Netmend after the family that rows without a sound. Nobody has heard of them. An old man says it with a needle in his mouth, and goes on with his net. After a time he remarks to the net that Granny Pan’s shutter bangs, that the well rope is nearly through, and that somebody has left the ferryman’s supper on the wrong side of the harbour.'],
    parts: [{ is: 'marks', marks: [
      at('shutter', 'You wedge the shutter with a bit of cork. In the quiet you hear that there is a cricket behind it. It must have been trying to be heard for weeks.'),
      at('rope', 'You splice the well rope. When you look up there is a bucket next to you, full, with a clean cloth over it. You did not hear anybody put it there.'),
      at('supper', 'You take the ferryman his supper. He looks into the pot. “Somebody has been talking to you,” he says, “or has not.”'),
    ] }],
    end: 'The old man bites off his thread. In your sleeve is a strip of felt as long as an oar blade is wide, wound up, and tied with a very good knot. You never felt a thing.',
  },
  {
    id: `${OAR}.cove`, title: 'Under wrapped oars', land: L, sub: 'A strip of felt', gives: { insight: 'freedom' }, when: { realm: 3, hours: [20, 4], done: [`${OAR}.favours`] },
    asks: ['You wind the felt round your oars. On the inside there is something written, very small. “Come when nobody would. Do not call out. If you can hear yourself, go home and practise.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'harbour' },
      { id: 'stacks', after: 12, says: 'You begin to hear what else there is: a fish turning over, a rope that is thinking about creaking, and somewhere, somebody’s whole house asleep.' },
      { id: 'gap', after: 12, says: 'There is a hole in the cliff no wider than the boat. You ship the oars and just go on.' },
      { id: 'landing' },
    ], spoilt: { heard: 'One drop fell off the blade. A window is lit somewhere high up in the rock, and is dark again. Go home and practise.' } }],
    end: 'There are thirty people on the landing, in the dark. They have been standing there the entire time. All at once everybody begins to talk, at the top of their voices. It is the noisiest house in the Isles.',
  },
  {
    id: `${OAR}.widow`, title: 'An oar for Granny Pan', land: L, sub: 'Mother Ruo of the Quiet Oar', keep: 'an oar with your name on it, hung up', use: { is: 'show', to: `${KEEL}.gong`, says: 'He runs his thumb along the blade. “I made that one,” says Shipwright Gong. “I never knew whom for. Someone had put the money on the bench. It was counted out very neatly, and I was sitting there.”' }, when: { realm: 3, done: [`${OAR}.cove`] },
    asks: ['There are ninety oars on the wall in the oar room, and each has a name on it. None of the names is of this family. “We never carried goods,” says Mother Ruo. “When people had to be got away from something, we came in at night and fetched them. One of ours for each oar, one of theirs in the boat. When we have rowed somebody, we write them down.”', 'One of the oars has been taken off its peg. “He is dead now. She ought to have it. She never knew how he got out.”'],
    parts: [
      { is: 'marks', says: 'Take it back to Netmend.', inOrder: true, holding: 'oar', marks: [{ id: 'landing' }, at('pan', 'Granny Pan comes to the door. The shutter does not bang. She reads the name on the blade. “He told me that he swam,” she says. “For forty years. He could not swim! He would not go into the tub!”')] },
      { is: 'choose', says: 'She has hold of one end, and you have the other. “Who was it?” she says.', options: [
        { id: 'tell', label: '“People who would sooner not be thanked”', says: '“Would they,” says Granny Pan. From that day there has been a pot of soup on her sill every evening after dark. It is always empty by morning, and washed. She says that it is very hard work, thanking those people.' },
        { id: 'say', label: '“I could not say”', says: 'She looks at you for a while. She looks over your shoulder at an old man who is mending a net. “No,” she says loudly. “Nobody could. There is nobody here who would know a thing about it.” His ears have gone red.' },
      ] },
    ],
    end: 'When you come back to the oar room, there is one new oar on the wall. The paint on the name is wet.',
  },

  // ---- The Tide-Lock Tomb
  {
    id: `${TOMB}.levels`, title: 'The lock room', land: L, when: { realm: 3 },
    asks: ['The sea door shuts behind you. You are in a stone room with three sluices and three doors, one over another. The navigator did not believe in locks that keep people out. He believed in people who can wait for the water.', 'On the wall: “High water lifts the boat. Half water frees the chain. No water shows the way. A sailor boards, casts off, and only then looks where he is going.”'],
    parts: [{ is: 'solve', says: 'The boat is up by the ceiling, on a ledge. The chain is half way down. The floor is under your feet.', right: ['high', 'half', 'none'], wrong: 'There is a clank, and a gurgle, and all of it goes back to where it was. A small stone fish on the wall opens its mouth and shuts it again.', turns: [{ id: 'none', label: 'Let all of it out' }, { id: 'half', label: 'Bring it to half' }, { id: 'high', label: 'Let it rise to the top' }] }],
    end: 'The last of the water runs out through a slot in the floor, and there is a stair under it. It has a rope for a handrail, and the rope is new. No. It has only never been used.',
  },
  {
    id: `${TOMB}.ropes`, title: 'The hall of ropes', land: L, when: { realm: 3, done: [`${TOMB}.levels`] },
    asks: ['Seven ropes hang out of the dark. One of them opens the way on. The other six ring a bell, and one gathers that that is embarrassing. Each has a name on a tag, as ropes do on a ship. Under them is cut: “I was in a hurry only once. It was blowing hard, she was going over, and I had one hand free.”'],
    parts: [{ is: 'guess', says: 'Which one do you pull?', tries: 2, wrong: 'DONG. You can feel it in your teeth. All the ropes swing, and slowly hang still again.', among: [
      { id: 'anchor', label: 'Anchor', tell: 'You look at the flagstones. Under six of the ropes they are rough. Under the anchor’s somebody has stood, often.' },
      { id: 'mainSheet', label: 'Main sheet', tell: 'Six tags are written out in full, in a fair hand. On the main sheet’s the last stroke runs right off the edge.' },
      { id: 'halyard', label: 'Halyard', tell: 'The dust lies on six of them like fur. On the halyard it lies like fur too, apart from one place, at the height of a hand.' },
      { id: 'jib', label: 'Jib sheet', tell: 'You breathe on them. Six swing. The jib sheet does not. There is something on the other end of it that weighs a good deal.' },
      { id: 'bell', label: 'Bell rope', tell: 'Six have a proper end, whipped with thread. The bell rope has been cut, with an axe, at one blow. You would not do that to a bell.' },
    ] }],
    end: 'It comes down easily, hand over hand, as if somebody were hauling at the other side. A wall goes up. Behind it is water, quite still, and a boat with a man in it.',
  },
  {
    id: `${TOMB}.helmsman`, title: 'The stone helmsman', land: L, gives: { insight: 'water' }, keep: 'a leaf out of a navigator’s chart', use: { is: 'map', place: STAIR, name: 'The Pearl Stair' }, when: { realm: 3, done: [`${TOMB}.ropes`] },
    asks: ['He is made of stone, and has his hand on the tiller. The boat is also a coffin. There is a cushion in it, for visitors. “Course?” says the helmsman. His voice has not been used for a long time, and he is careful with it.'],
    parts: [{ is: 'choose', says: 'He waits. He could do it for another thousand years. It would be nice if he did not have to.', options: [
      { id: 'home', label: '“Home”', says: '“His, or yours?” asks the helmsman. While you are thinking about that the boat has moved. It goes once round the walls. All the isles are painted there, with every rock. He names them as you go by, and at the end he says one that is not on any map, and tears off that corner, and gives it to you.' },
      { id: 'on', label: '“As she goes”', says: 'He straightens. You had not known that stone could. “As she goes,” he repeats. It must be what they always said. He takes you round the painted sea in the dark, without a word, and it is like being shown a house by somebody who grew up there.' },
      { id: 'rest', label: '“You may stand down”', says: 'He looks at his hand. It takes both of you to get it off the tiller. He sits down in the bow, where he can see for once where they are going, and you steer. “A little to the left,” says the helmsman, after a while. He cannot help it.' },
    ] }],
  },

  // ---- The Isle with No Name
  {
    id: `${ISLE}.tea`, title: 'Stay for the tea', land: L, sub: 'The Ferryman’s Grandmother', when: { realm: 3 },
    asks: ['“Sit there,” she says. “No, that is the cat’s. Sit there.” There is no cat. The kettle is a large one and the fire is a small one. She has put out two cups. They were out when you landed.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'chair' },
      { id: 'kettle', after: 20, says: 'You ask about the teaching. “What did you have for breakfast?” she says. You tell her. She wants to know how it was cooked.' },
      { id: 'boil', after: 25, says: 'It boils. She takes it off, and waits until it has stopped being pleased with itself.' },
      { id: 'pour', after: 20, says: 'You drink. It is tea. It is hot. It is rather strong. There seems to be nothing else in the world to say about it, and you notice that you have not looked at the door for a while.' },
      { id: 'second', after: 20 },
    ], spoilt: { left: 'You got up. You only wanted to look at the boat. When you turn round there are two clean cups on the table, upside down. The kettle is cold. Come again.' } }],
    end: '“Well,” says the Ferryman’s Grandmother. “That was a visit.” She takes up her knitting. “They all want to know what it is that I teach,” she says. “I never get to the biscuits.” There are biscuits.',
  },
  {
    id: `${ISLE}.cups`, title: 'Nobody stays for the washing up', land: L, sub: 'The Ferryman’s Grandmother', keep: 'the second cup', use: { is: 'show', to: `${ISLE}.grandmother`, says: '“There you are,” she says, and holds out her hand for the cup, and rinses it, and fills it. “I had wondered whether you would bring it back, or keep it on a shelf.” She gives it to you again, full. “That is what it is for, you see.”' }, when: { realm: 3, done: [`${ISLE}.tea`] },
    asks: ['She washes and you dry, or the other way about. There are a great many cups for somebody who has only two. They are from everybody. “That one was a prince,” she says. “He did not stay either.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'basin' },
      at('cup1', '“That one went off to find out what the sea is made of. That one wanted to live for ever. He may be doing so. He never writes.”'),
      at('cup2', '“That is my grandson’s. He rows people over. He never says a word about me to anybody. He is ashamed, because he has not been here since the plums.”'),
      { id: 'shelf' },
    ] }],
    end: 'You put the last one on the shelf. She takes it down again and gives it to you. “You had better have that one,” she says. “It has got your name on it.” It has not. But there is a chip on the rim now, just where your thumb goes, and you could swear that it is an old one.',
  },

  // ---- The Lamp Nobody Lit
  {
    id: `${LAMP}.diary`, title: 'The keeper’s diary', land: L, when: { realm: 3 },
    asks: ['It is a good tower. The lens has not a scratch on it. There is a bed with the blanket turned down, a hook with a coat on it, and a diary. In sixty years nobody has moved any of it. The fishers do not land here. They say only that the lamp was never lit, and look at their feet.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('page1', '“First day. All in order. Lamp filled, and trimmed. The oil boat brought half of what it ought to have. I have written to the Harbour Board.”'),
      at('page2', '“Ninth day. Reply from the Board. They wish me to be sparing. I am to light it only when there is a ship. I have written to ask how I shall know that there is a ship.”'),
      at('page3', '“Fortieth day. Oil for one night. If I light it tonight I have none for tomorrow. I have sat with the match since dusk. It is quite clear out. I shall save it.”'),
      at('page4', 'After that there is one more line, in the same neat writing. “It was not clear after midnight.”'),
    ] }],
    end: 'Then come eleven names, copied out neatly, and copied out again on the next page, and the next, all the way to the back cover. In the oil room stands one can. It is full.',
  },
  {
    id: `${LAMP}.oil`, title: 'Whether it should burn', land: L, gives: { insight: 'yang' }, when: { realm: 3, hours: [16, 22], done: [`${LAMP}.diary`] },
    asks: ['You bring the oil out yourself this time, from Pearlhaven, enough for a year. The woman who sells it asks what it is for. Then she will not take the money. She has gone quite white. “They say that it is unlucky,” she says. “They say, if it were lit, one would have to see how near it was.”'],
    parts: [
      { is: 'marks', says: 'Up to the lamp room. It is a hundred and eight steps.', inOrder: true, holding: 'oilCan', marks: marks('landing', 'oilRoom', 'stair', 'lampRoom'), spoilt: { spilt: 'It runs down a hundred and eight steps and out at the door, very handsomely. Start again from the boat, and mind how you walk.' } },
      { is: 'choose', says: 'It is getting dark. There is the match, still in its dish.', options: [
        { id: 'light', label: 'Light it', says: 'The beam goes out over the water, and round, and strikes on the reef. It is so near that you can see the weed on it. All along the shore of Pearlhaven doors are opening. They come out and stand there with their hands over their mouths. In the morning somebody has rowed out a basket of eggs.' },
        { id: 'his', label: 'Light it with his can first', says: 'It burns for one night: that is what it was for. You sit up with it. Toward midnight it clouds over. You read the eleven names aloud, and after each of them the light goes by. When his can is empty you fill the lamp from yours, and it never so much as flickers.' },
        { id: 'dark', label: 'Leave it dark until there is somebody here', says: 'A lamp with nobody in it is a promise that no one has made. You fill it, and trim it, and turn the blanket down again. You take the matches with you, so that whoever comes will have to be given them.' },
      ] },
    ],
  },
  {
    id: `${LAMP}.keeper`, title: 'A keeper', land: L, keep: 'the first page of the new diary, copied out', use: { is: 'show', to: 'leviathanCoast:blueFireOnThePines.shan', says: 'Old Shan reads it, and moves his lips. “‘All in order,’” he says. “‘Lamp lit.’” He looks out over a sea with nothing on it. “Who writes that?” You tell him who is sitting out there. He takes off his hat, and puts it on again, in the direction of the Isles.' }, when: { realm: 3, done: [`${LAMP}.oil`] },
    asks: ['You have put it about in the harbours. Three people have written that they would do it. None of them asks what it pays. One has to sit in the dark out there and mind about people who will never know one’s name.'],
    parts: [{ is: 'choose', says: 'You lay the three letters side by side on the bed.', options: [
      { id: 'pusher', label: 'The man who used to push a lamp about', says: '“I know all about lamps,” he has written. “I know what they do.” He does not say where he learned it. He comes with one shirt. On the first night he goes down four times to make sure that the tower has no wheels.' },
      { id: 'sister', label: 'The daughter of the third name', says: 'She is sixty-two. “I have been angry with that lamp all my life,” says her letter. “I should like to have a proper look at it.” She takes the coat down from the hook and brushes it. She hangs it up again, and her own next to it.' },
      { id: 'twins', label: 'Two sisters, who cannot sleep anyway', says: 'They have one bad leg each and quarrel about the oil. From the water you can hear them as far off as you can see them. The fishers say that you could steer by either.' },
    ] }],
    end: '“First day,” somebody has written in a new diary. “All in order. Lamp lit.”',
  },

  // ---- The Lashed Market
  {
    id: `${MARKET}.across`, title: 'From boat to boat', land: L, sub: 'Sister Qiong, the lookout', again: true, pay: { itemId: 'spirit_inkstick' }, when: { realm: 3, hours: [20, 4] },
    asks: ['Twenty boats tied together with old rope, a plank here and there, and a swell. They sell what they sell. On one night in five it is here, and by morning there is only sea. “You have come over the side like a sack,” says Sister Qiong. “If you want to buy, get to the cook boat without wetting your feet. We do not deal with people who fall in. They drip on the papers. Not that there are papers.”'],
    parts: [{ is: 'marks', inOrder: true, within: 60, marks: marks('lookout', 'silk', 'lanterns', 'goats', 'cookBoat'), spoilt: { wet: 'You are in the sea between a boat of silk and a boat of goats. A goat looks over the side. They fish you out with the hook they keep for it, which is worn. Begin again.' } }],
    end: 'The cook has your bowl ready. He had it ready when you left the goats. “I bet my wife a spoon on you,” he says, and gets out a second one.',
    later: { asks: ['They have tied up in another order tonight, so nothing is where it was. “Dry feet, or no soup,” says Sister Qiong. “The goats are in the middle this time.”'], ends: [
      'Fat Zhao has your bowl ready. “She had her spoon on you tonight,” he says, and points at his wife with the ladle. “So I have lost again.”',
      'You sit down with dry feet. Behind you there is a splash, and everybody lifts a bowl to whoever it was.',
      'The soup is hot. A goat has followed you across, all the way, and has dry feet as well. It gets a bowl.',
    ] },
  },
  {
    id: `${MARKET}.lot`, title: 'A lot, unseen', land: L, sub: 'Auctioneer Mi, on the raft', keep: { rattles: 'forty left-hand gloves', sloshes: 'a jar of sea from somewhere warm', silent: 'an empty chest with a very good lid' }, use: { rattles: { is: 'show', to: `${MARKET}.coral`, says: '“FORTY?” says Granny Coral. She reaches under the bench and brings out a parcel in brown paper. She has had it for seven years, and has never been able to tell anybody why. They are all right-hand ones.' }, sloshes: { is: 'shelf', line: 'A jar of grey water. When it is cold at home, it is warm. Something very small and blue lives in it and comes to the glass if you tap.' }, silent: { is: 'shelf', line: 'An empty chest. The lid shuts with a sound like a word. You find yourself opening it only in order to shut it.' } }, when: { realm: 3, hours: [21, 4], done: [`${MARKET}.across`] },
    asks: ['Three chests from the bottom of the sea, still with the weed on. It is the custom that nobody opens them before they are sold, and that nobody complains afterwards. “You may lift, and you may shake,” says Auctioneer Mi. “You may not weep. I shall let you have one for helping to get them on board. I like to watch.”'],
    parts: [{ is: 'choose', says: 'You put your ear to them, one after the other.', options: [
      { id: 'rattles', label: 'The one that rustles', says: 'It is gloves. There are forty of them, kidskin, hardly spoilt. They are all for the left hand. The entire raft sighs with happiness. “Oh, that is a good one,” says Auctioneer Mi. “Oh, that is the best since the wooden leg.”' },
      { id: 'sloshes', label: 'The one that sloshes', says: 'It is a glass jar, packed in straw, and in it is some sea. It is warm. “Who would take a jar of that TO SEA?” somebody asks. A very old sailor puts his finger in, tastes it, and has to go and stand by himself for a little.' },
      { id: 'silent', label: 'The one that makes no sound', says: 'It is empty. It is quite dry, and it smells of cedar, and the lid shuts with a click so sweet that Mi makes you do it five times. “You could keep nothing in that,” he says with envy, “for years.”' },
    ] }],
  },
  {
    id: `${MARKET}.dawn`, title: 'Before the ropes are cut', land: L, sub: 'Sister Qiong, the lookout', when: { realm: 3, hours: [3, 6], done: [`${MARKET}.across`] },
    asks: ['It gets grey in the east. Nobody says anything. There is just less and less of the market. “When I drop the lamp, they cut,” says Sister Qiong, “and whoever is still on a plank is a swimmer. There is always somebody asleep somewhere. Go round, will you, and knock on the boats. I count to a hundred. I count honestly. I hate it.”'],
    parts: [{ is: 'marks', inOrder: true, within: 100, marks: [
      { id: 'raft' },
      at('silk', 'A silk merchant sits up among his bales and asks whether it is Pearlhaven. You put him in a boat. It is somebody’s.'),
      { id: 'goats' },
      at('cookBoat', 'Under the table of the cook boat a very small thief is asleep, with a whole ham in his arms. You take them both.'),
      { id: 'lookout' },
    ] }],
    end: 'The lamp goes out, there is a “tchk”, twenty times over, and the boats turn away from each other without a word. When the sun comes up, you are sitting in the middle of an empty sea next to a boy with a ham. “Halves?” he says.',
  },

  // ---- The Nine Posts
  {
    id: `${POSTS}.cross`, title: 'Post to post', land: L, sub: 'Coach Tan Lu, on the first post', gives: { insight: 'wind' }, when: { realm: 3, hours: [6, 20] },
    asks: ['There are nine pillars of rock with the sea in between, each a bit further from the next than you would like. “You are looking at the gap!” shouts Coach Tan Lu. “Nobody ever landed on a gap! Look at the POST! Before you have got there you should be bored with it, and looking at the next one!”'],
    parts: [{ is: 'marks', inOrder: true, within: 80, marks: marks('post1', 'post3', 'post5', 'post7', 'post9'), spoilt: { fell: 'You come up with a crab on your ear. “That was a gap!” shouts Coach Tan Lu. “You looked at it! I SAW you look at it!”' } }],
    end: 'You are standing on the ninth, and do not really know how. There is a bell. From here he is a very small man on a very small rock, jumping up and down, and shouting something. You think that it might be “bored!”.',
  },
  {
    id: `${POSTS}.bell`, title: 'Once', land: L, sub: 'Coach Tan Lu, on the first post', when: { realm: 3, done: [`${POSTS}.cross`] },
    asks: ['“You did not ring it,” says Coach Tan Lu. “Good. They all go for it like a gull for a sausage. You get to ring it once. Not once a day. Once. I have had pupils who saved it up for their wedding.”'],
    parts: [
      { is: 'marks', says: 'Go out to it again.', marks: marks('post9') },
      { is: 'choose', says: 'It is small and green, and the rope has been held by a great many people.', options: [
        { id: 'now', label: 'Ring it', says: 'It is not a loud bell. It goes on for much longer than you would think, over the water, from isle to isle, and people look up from what they are doing. When it is quite over you see that the coach is sitting down. Nobody has ever seen him do that.' },
        { id: 'later', label: 'Leave it for another day', says: 'You put your hand on it, so that it knows you, and go back. “Well?” shouts Coach Tan Lu. “Later,” you call. He nods for so long that he nearly falls off. There are forty-one people going about in the world with a ring of that bell in their pocket. He knows all of them.' },
      ] },
    ],
  },
  {
    id: `${POSTS}.coach`, title: 'The second post', land: L, sub: 'A pupil of the Nine Sails, whispering', when: { realm: 3, hours: [6, 20], done: [`${POSTS}.cross`] },
    asks: ['“Have you noticed,” whispers the pupil, “that he has never got off it?” It is true. His breakfast is brought to him. He has taught three hundred people to cross, and not one of them has seen him on the second post. It is four steps away. He has got a very good speech about why a coach has to stand where the beginners are.'],
    parts: [{ is: 'choose', says: 'He is in the middle of the speech. His toes, you now see, are holding on to the rock.', options: [
      { id: 'shout', label: 'Go to the second post, and shout at him', says: '“You are looking at the GAP!” you shout. Coach Tan Lu stops with his mouth open. He goes red, and he goes white. Then he shuts his eyes, says something rude, and is standing next to you. He looks at the first post as if he had never seen it. “It is so small,” he says.' },
      { id: 'plank', label: 'Come at night, with a plank', says: 'You lay it across and go away again. In the morning it is lying on the second post, neatly, on the far side. There is a boot print on it. He never mentions it. But the speech has got a good deal shorter.' },
      { id: 'leave', label: 'Say that it is an excellent speech', says: '“It is,” says Coach Tan Lu. “I have had thirty years to work on it.” He looks at you, and then at the second post. “I got across once,” he says quietly. “I was the only one who did. We had been five.” Then he sees a pupil looking at a gap.' },
    ] }],
  },

  // ---- Ten Thousand Wings
  {
    id: `${WINGS}.low`, title: 'Walk low', land: L, sub: 'Uncle Shu, who counts', again: true, pay: { stones: 13 }, when: { realm: 3, hours: [5, 19] },
    asks: ['“If one goes up they all go up,” whispers Uncle Shu, “and when they all go up the eggs get cold, and I lose my place.” You go on your hands and knees, with your collar turned up, and you do not think about fish. They always know. He wants the fallen feathers from the far ledge. There is a fan maker in the school who pays for them.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'hut' }, { id: 'stack1' },
      { id: 'stare', after: 10, says: 'One of them has seen you. It puts its head on one side. You put yours on one side. That seems to settle it.' },
      { id: 'ledge' }, { id: 'home' },
    ], spoilt: { up: 'You stood up. There is a sound like the end of the world, and then no sky. Uncle Shu sits down where he is and waits. “Four thousand and six,” he says sadly. “I had got to four thousand and six.”' } }],
    end: 'There is a feather in your hair that you did not pick up. Uncle Shu says to leave it. They do that sometimes. He does not know what it means, and he has got nine of them.',
    later: { asks: ['“On the ground,” whispers Uncle Shu, and gets down there himself to show you. There are more feathers on the far ledge. He has lost his place already, and it was not you.'], ends: [
      'All of them are still sitting. Uncle Shu ties up the feathers by size, and moves his lips the whole time. “Three thousand and twelve,” he says. “Do not speak to me.”',
      'One of the birds has walked back behind you the whole way. Uncle Shu gives it a severe look and puts it down as one.',
      'There is an egg in your collar. The two of you take it back, on your stomachs, and its mother does not even look round.',
    ] },
  },
  {
    id: `${WINGS}.count`, title: 'The number for the Board', land: L, sub: 'Uncle Shu, who counts', keep: { less: 'a pencil of Uncle Shu’s', right: 'a pencil of Uncle Shu’s', word: 'a pencil of Uncle Shu’s' }, use: { is: 'shelf', line: 'A pencil, two fingers long, bitten at the end. Every so often you take it down and write a number with it, always a bit smaller than it might be.' }, when: { realm: 3, hours: [5, 19], done: [`${WINGS}.low`] },
    asks: ['Each year he sends the Harbour Board a number. Each year it is nine thousand, nine hundred and something. People laugh about it: a whole island called Ten Thousand Wings, and Shu always comes out short. He asks you to go over it with him. You take the ones that are sitting down, and he takes the ones that are not.'],
    parts: [
      { is: 'marks', says: 'Count.', marks: [at('left', 'You get six thousand two hundred. Those are just the ones who are sitting.'), at('right', 'He gets nearly as many. He writes down: “Nine thousand, nine hundred and seventy.” He writes it very neatly, and does not look at you.'), at('letter', 'Over his table is pinned an old rule of the Board’s, brown at the edges. “Any colony above ten thousand birds shall be open to egging.”')] },
      { is: 'choose', says: '“I was never any good at sums,” says Uncle Shu. He holds out the pencil. This year there is a second line on the form: “Counted by”.', options: [
        { id: 'less', label: 'Sign it, as it stands', says: 'You write your name. He blows on it. “It is a great relief,” says Uncle Shu, “to be wrong with somebody.”' },
        { id: 'right', label: 'Write the true one. Strike out the rule', says: 'It takes some nerve to strike out a rule. You do it with a ruler. The form comes back in the autumn. Somebody at the Board has put a small tick next to your line, and nothing else, and it is a different pencil.' },
        { id: 'word', label: 'Write: “Would not keep still”', says: 'He reads it. He begins to shake. It is some time before you are certain that he is laughing. The Board writes that it quite understands, and would he try again next year.' },
      ] },
    ],
  },

  // ---- The Lung
  {
    id: `${LUNG}.in`, title: 'As it breathes out', land: L, gives: { body: true }, when: { realm: 3 },
    asks: ['There is a hole in the rock at low water, and the sea goes in at it and comes out again. In, out. It is slower than you, and does not vary at all. When it goes out you go in. When it comes back you had better be standing on something.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'mouth' },
      { id: 'ledge1', after: 8, says: 'It comes in after you, up to your knees, and stops, and leaves again. The gravel rattles after it.' },
      { id: 'ledge2', after: 10, says: 'It is quite dark here. You cannot see the water. You breathe out, and there it goes.' },
      { id: 'dry', after: 10 },
    ], spoilt: { wet: 'You went when you were ready, and it was not. You are breathed out, and lie on the rocks outside with weed in your mouth. Go in when it goes out. Begin again.' } }],
    end: 'The last chamber is dry. The air in it is moved to and fro, a very little, by nothing that you can see. You stand in the middle, going to and fro.',
  },
  {
    id: `${LUNG}.wall`, title: 'Writing on the last wall', land: L, keep: 'a breath, four lines long', use: { is: 'show', to: `${SAILS}.fan`, says: 'Master Hongfan makes you say it to her three times. She has gone to the window. “I have taught breath here for forty years,” she says. “I had the first three lines.”' }, when: { realm: 3, done: [`${LUNG}.in`] },
    asks: ['There are four lines on the wall. They are cut at different heights, and by different hands. The lowest would have been done kneeling. You would need a lamp, and you would need to stop breathing so loudly.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('line1', '“I came in to hide. It took no notice of me. I have counted, and it is the same as when I was carried.”'),
      at('line2', '“Breathe out first. Everybody starts at the wrong end.”'),
      at('line3', '“It is not the sea. I have been on the Island That Breathes, and it is the same breath. They are a day’s sail apart. Whoever it is must be very long.”'),
      { id: 'line4', after: 15, says: 'The fourth line is at the top. It is a single stroke, going up a bit, and down a bit. You look at it for a while, and then you see that your own chest is doing it.' },
    ] }],
    end: 'You go out when it does. In the sun a gull shouts. You hear the whole of it, and then the quiet at the end of it.',
  },

  // ---- The Pearl Stair
  {
    id: `${STAIR}.down`, title: 'While the sea stands open', land: L, when: { realm: 3, every: { days: 15, on: 7 } },
    asks: ['On the lowest tide of the month there is a line on the sea, and it is a crack, and there are steps in it. They are made of shell, and they go down between two walls of green water. The walls are standing quite still. A fish in the left-hand one looks out at you as from a window.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'top' },
      at('step40', 'On the fortieth step lies a diver’s knife. She got as far as this, then, the one with the pearl. She had only to put it down, and she would have had her hands free for the rail.'),
      at('gate', 'Before a gate of shells there is a scale. In one pan lies a feather. You put down what you are carrying: sword, ring, boots. It does not move. You put down what you were going to say. It moves.'),
      { id: 'hall' },
    ], spoilt: { grabbed: 'There was a pearl on the step, just one. You only wanted to look at it. The walls have moved a hand’s breadth nearer. You put it back, and they stop. Start again from the top.' } }],
    end: 'They have been standing along the wall all the time, long and pale, with their hands folded. They do not speak. One of them opens her mouth, and there is a note in it, and she hands it to you as you would hand somebody a cup.',
  },
  {
    id: `${STAIR}.songs`, title: 'Three songs', land: L, when: { realm: 3, done: [`${STAIR}.down`] },
    asks: ['The Pearlfolk have no words for buying and selling. They sing a thing, and you have it. There are three rooms, and in each somebody sings the same song until you can. They are very patient. They have got all of the sea.'],
    parts: [{ is: 'marks', marks: [
      at('first', 'The first goes up and stays there. It is what you sing when somebody comes. It has a gap at the end, for their name.'),
      at('second', 'The second goes round and round and is about a child who will not eat. Everybody in the room is smiling. It seems that it is about somebody they know.'),
      at('third', 'The third goes down. It is for people who are leaving. You learn it with your back to her, because she asks you to. She does it by turning you round.'),
    ] }],
    end: 'You have them. They are in there with your own, with the one about the hat, and whatever it was that your mother sang. They do not seem to mind each other.',
  },
  {
    id: `${STAIR}.answer`, title: 'Answer in the right one', land: L, gives: { insight: 'music' }, keep: 'the third song of the Pearlfolk', use: { is: 'show', to: `${OAR}.boy`, says: 'He listens with his mouth open. Then he hums the first bar of it back to you, exactly. “That is what the seals do,” he says, “when we go by.”' }, when: { realm: 3, done: [`${STAIR}.songs`] },
    asks: ['In the garden of coral somebody very old sits on a stone. She has weed in her hair and it is in flower. They have brought her a small one, who hides behind her. They would like to know what you are. The way to find out is to sing to each other. She begins.', 'She sings to you as one does to somebody who has come. The small one looks round the corner, with a full plate, and pushes it away. Then the water overhead gets a bit darker, and all of them look up.'],
    parts: [{ is: 'solve', says: 'Three times it is your turn.', right: ['come', 'eat', 'leave'], wrong: 'Somebody puts their hand over their mouth. It would appear that you have just wished an old lady a good appetite, or a good journey. She waves it away, and begins once more.', turns: [{ id: 'leave', label: 'The song that goes down' }, { id: 'eat', label: 'The one that goes round' }, { id: 'come', label: 'The one that goes up' }] }],
    end: 'You go up with green water closing step by step behind your heels. At the top you turn round. There is only sea. Then, from under it, very faint, comes the first one again. In the gap at the end is something that must be your name.',
  },

  // ---- The School of Nine Sails
  {
    id: `${SAILS}.knots`, title: 'The knot test', land: L, sub: 'Master Hongfan', when: { realm: 3, hours: [7, 18] },
    asks: ['“You are to be tied to a mast,” says Master Hongfan. “It is quite all right. I tied it. Undo it.” She has her watch in her hand. Everybody at the school was tied to the mast once. Two of them were still there at supper.', '“Never pull,” she says. “Push the loop back first, so that it forgets that it is a knot. Then find the end. Then it goes out the way it came in. Only then may you pull. And after that,” she adds, “you coil it up. Nobody does.”'],
    parts: [{ is: 'solve', says: 'It is a very good rope.', right: ['push', 'find', 'back', 'pull', 'coil'], wrong: 'It tightens, with a small smug creak. A pupil goes by with a tray and looks at you in brotherly understanding.', turns: [{ id: 'pull', label: 'Pull' }, { id: 'coil', label: 'Coil it' }, { id: 'back', label: 'Take the end back through' }, { id: 'push', label: 'Push the loop' }, { id: 'find', label: 'Find the end' }] }],
    end: 'You hand her the rope, coiled. She looks at the watch, and at the rope, and shuts the watch. “I had it stopped,” says Master Hongfan. “I only wanted to see about the coil.”',
  },
  {
    id: `${SAILS}.class`, title: 'Out with a class', land: L, sub: 'Old Master Bo', again: true, pay: { stones: 16 }, when: { realm: 3, hours: [8, 15], done: [`${SAILS}.knots`] },
    asks: ['Ten pupils in one boat, and one of them has to steer. Old Master Bo sits in the stern with his hat over his face. “I am not here,” he says out of the hat. “You go round the three rocks and bring them back. All of them. Count them now, and count them again later. It is not such a stupid idea as you think.”'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      { id: 'jetty' },
      at('rock1', 'All of them wish to go to the left of it, apart from one, who is right. She says so very quietly. You put her at the helm.'),
      at('rock2', 'Two are being sick, in step.'),
      at('rock3', 'You count. Eleven. One of them is a seal from these rocks, who likes to sit between the two smallest and look straight ahead.'),
      { id: 'home' },
    ], spoilt: { lost: 'Nine. You go back. He is sitting on the second rock, and is quite cheerful. He says that he had wanted to see how long it would take. Begin again from the jetty.' } }],
    end: '“All there?” asks the hat. “All there,” you say. The pupils go up the hill talking louder than they came down it. The quiet one stays for a while and looks at her hand.',
    later: { asks: ['Another ten, in the same boat. “I am still not here,” says the hat. “The three rocks. Bring back as many as you took.”'], ends: [
      '“All there?” asks the hat. You say that there is one too many. “He has paid,” says the hat. He means the seal.',
      'The two who were sick go up the hill arm in arm. They have decided to go in for charts.',
      '“All there,” you say. The hat does not answer. The class creeps off the boat on tiptoe, and somebody tucks in his feet.',
    ] },
  },
  {
    id: `${SAILS}.supper`, title: 'The cook everyone fears', land: L, sub: 'A pupil, very pale', when: { realm: 3, hours: [16, 20], done: [`${SAILS}.knots`] },
    asks: ['Six masters and seventy pupils are afraid of Cook Bing. She has a ladle. She stands beside you while you eat. “It is not that it is bad,” whispers the pupil. “It is that she asks you what is in it. And nobody has ever, ever known.” There is one empty place at the long table. It has been left for you by everybody.'],
    parts: [
      { is: 'marks', says: 'Eat.', marks: [at('soup', 'It tastes of fish, of ginger, and of something that you have not thought about for years. You put down your spoon. There is not a sound in the hall. “Well?” says Cook Bing.')] },
      { is: 'choose', says: 'The ladle is quite near.', options: [
        { id: 'rain', label: '“A house. It is raining, and I am in it”', says: 'Cook Bing says nothing. She turns round, goes into the kitchen and shuts the door. After a time you hear a nose being blown. She comes out again and looks round the hall. “FINALLY,” says Cook Bing. You get a second helping, and so does everyone, whether they want it or not.' },
        { id: 'know', label: '“I do not know”', says: '“No,” says Cook Bing. “But you stopped to think.” She moves along to the next. “And you?” The boy puts his whole face into his bowl. “My aunt’s kitchen,” he says, amazed. The ladle has sunk quite low.' },
        { id: 'ask', label: '“What is it?”', says: 'It would seem that nobody has ever turned the question round. She lowers the ladle. She sits down. It takes the rest of the evening. There was a boat in it, and a brother, and one particular onion. The masters have moved their chairs nearer, very softly.' },
      ] },
    ],
  },
  {
    id: `${SAILS}.pilot`, title: 'From pupil to pilot', land: L, sub: 'Master Hongfan', keep: 'a stone key, cold and rather wet', use: { is: 'opens', at: `${TOMB}.door`, says: 'It goes in as far as your wrist. For a moment there is a pull at the other end, as when you shake hands. Then the sea goes out of the lock with a long sigh, and the door stands open.' }, when: { realm: 3, hours: [18, 23], done: [`${SAILS}.class`, `${SAILS}.supper`] },
    asks: ['“There is only one question in the pilot’s examination,” says Master Hongfan, “and all of them have been studying the wrong thing.” She blows out the lamp. You are in a boat, at night, among the rocks, with no chart, and the wind has dropped. You are allowed to use one thing.'],
    parts: [{ is: 'guess', says: '“How do you know where you are?” It is dark. There is a noise that you had not noticed while the lamp was on.', tries: 1, wrong: '“You are aground,” says Master Hongfan in the dark. “It is not so bad. One gets to know the rock. Come again tomorrow night.”', among: [
      { id: 'surf', label: 'By the surf', tell: 'It is a breaking sound, and it is louder in your left ear.' },
      { id: 'birds', label: 'By the birds', tell: 'Somebody is muttering, up high. It is a great many people muttering, all of them about fish.' },
      { id: 'smell', label: 'By the smell', tell: 'You have been listening so hard that you hold your breath. When you let it go, you find that there is pine in the next one.' },
      { id: 'cold', label: 'By your hand in the water', tell: 'Your sleeve has slipped down over the edge of the boat. On one side of the keel it is warmer than on the other.' },
      { id: 'bell', label: 'By the bell', tell: 'It is a small one, green by the sound of it. Somebody has got a ring of it left after all.' },
    ] }],
    end: 'She lights the lamp. You are sitting in the chart hall. You could have sworn that your feet were wet. “Pilot,” says Master Hongfan. She unlocks a drawer. “The founder left this for whoever would know what to do with it. I do not. I have not told the others.”',
  },

  // ---- The Late Boat
  {
    id: `${LATE}.year`, title: 'Tell them the year', land: L, when: { realm: 3, sky: ['rain'], hours: [17, 22] },
    asks: ['An old ferry stands in the rain at dusk with all its lanterns lit. The deck is full. They have umbrellas, of a kind that your grandmother had. You row up. “Is it much further?” someone calls down. “Only my sister is waiting with the supper.” You had been told about this boat. You had thought that they would be more frightening.'],
    parts: [
      { is: 'marks', says: 'Come alongside.', marks: [at('boy', '“We were just going past the light,” says a boy at the rail. “Only there wasn’t one.”'), at('woman', 'A woman has a cake box on her knees, tied with ribbon. She has kept the rain off it with both hands. “What is the time, please?” she asks. “We must be dreadfully late.”')] },
      { is: 'choose', says: 'All along the rail they have turned their faces to you. The rain goes through them, a little.', options: [
        { id: 'plain', label: 'Tell them the year', says: 'Nobody says anything. You hear the rain on the water. Then an old man takes out his watch, winds it, and puts it to his ear. “Then she will have eaten,” he says. Somebody laughs. It goes along the rail, and there is a great deal of crying in it, and it does them good.' },
        { id: 'song', label: 'Ask what they are singing in the harbour', says: 'They tell you, all of them at once. You say that your grandmother used to sing that. It gets very quiet. The woman with the cake looks at your oars, at your coat, and at your face. “Your grandmother,” she says slowly. She is quite quick. She reaches out and takes the boy’s hand.' },
        { id: 'supper', label: '“She has kept it warm for you”', says: 'It is true, in its way. She set the place every evening until she died, and after that somebody else did. You tell them so. Nobody asks how long. The woman looks down at the ribbon. “Then we had better not keep her any longer,” she says.' },
      ] },
    ],
  },
  {
    id: `${LATE}.pilot`, title: 'Bring them in', land: L, gives: { insight: 'yin', karma: 1 }, when: { realm: 3, sky: ['rain'], hours: [17, 23], done: [`${LATE}.year`] },
    asks: ['They cannot see the way: that was the whole trouble. You row in front with a lantern on your stern, and the old ferry comes after you, creaking. It is not far to Pearlhaven. It was never very far. If there is a light out there on the reef tonight you will find it easier.'],
    parts: [{ is: 'marks', inOrder: true, holding: 'lantern', marks: [
      { id: 'boat' },
      at('reef', 'You go by the reef. Up on the deck it is dead quiet. The boy waves to it, as one does to a dog that has bitten one.'),
      at('bar', 'They have begun to sing. It is the wrong tune for the words, and always was. You can hear a second lot of voices, and that is from the shore.'),
      at('quay', 'They come down the plank and say good night, and that it was very kind. “It was quite near,” says the boy.'),
    ], spoilt: { fast: 'You looked round, and there was only rain. You had rowed too fast. You wait with your lantern up until they have found you again.' } }],
    end: 'When you have made fast there is no ferry, just wet planks. On the bollard stands a cake box with a ribbon.',
  },
  {
    id: `${LATE}.name`, title: 'One stroke less', land: L, keep: 'a ribbon off a cake box', use: { is: 'opens', at: `${LAMP}.names`, says: 'You tie the ribbon round the old diary. It was not written for you, and it need not be read any more. It shuts, for the first time in sixty years, quite flat.' }, when: { realm: 3, hours: [16, 20], done: [`${LATE}.pilot`] },
    asks: ['Each evening at dusk the harbour bell of Pearlhaven is struck, once for every boat that did not come home. The ringer has a list. He has rung it every day of his life, and his father did, and it only ever gets longer. You have seen something that he ought to know.'],
    parts: [{ is: 'marks', inOrder: true, marks: [
      at('ringer', 'He hears you out with the rope in his hand. He does not ask whether you are sure. He looks at the cake box. “That is Lin’s,” he says. “They shut when I was a boy.” He gets out the list, and a pencil, and cannot do it. You do it.'),
      { id: 'bell', after: 10, says: 'He rings. All along the quay people are counting, without knowing it. He stops one short. You see them, one by one, put down what they are holding.' },
    ] }],
    end: 'Somebody opens a window. “Is it wrong?” she calls. “No,” says the ringer. He has to try twice. “No. It is right.”',
  },
];
