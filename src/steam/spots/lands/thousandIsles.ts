// The people and things of the new places of the Thousand Isles. What is done there is tasks/lands/thousandIsles.ts. The owner said yes on 25 December 2026 (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
import type { Spot } from '../types';

const L = 'thousandIsles';
const STEPS = `${L}:unlitSteps`, KEEL = `${L}:keelrest`, OAR = `${L}:houseOfTheQuietOar`, TOMB = `${L}:tideLockTomb`, ISLE = `${L}:isleWithNoName`;
const LAMP = `${L}:lampNobodyLit`, MARKET = `${L}:lashedMarket`, POSTS = `${L}:ninePosts`, WINGS = `${L}:tenThousandWings`, LUNG = `${L}:lung`;
const STAIR = `${L}:pearlStair`, SAILS = `${L}:schoolOfNineSails`, LATE = `${L}:lateBoat`, ROCK = `${L}:hollowRock`;
/** The ledger the two wreckers carried off (tasks/lands/emberWastes.ts). */
const LEDGER = 'emberWastes:falseLightShore.two';

export const THOUSAND_ISLES_SPOTS: Spot[] = [
  {
    id: STEPS,
    people: [
      {
        id: 'hei', name: 'Skipper Hei', who: 'She is in charge. She says that there is nothing to be in charge of.', look: 'townswoman', offers: [`${STEPS}.watch`, `${STEPS}.baker`],
        lines: [
          { says: 'There is no path here. You have not come down it. Mind the third step, it is loose.' },
          { says: 'It began with my sister. I had a boat, and she had a husband. After that somebody asked, and then somebody else did.', when: [{ met: 'hei', days: 2 }] },
          { says: 'We are back to eating biscuit. The entire crew is in mourning. I have told them that a man is worth more than his rolls, and they are thinking about it.', when: [{ did: `${STEPS}.baker` }] },
          { says: 'You row better than you hoot.', when: [{ did: `${STEPS}.over` }] },
        ],
        asks: [{ id: 'goods', ask: 'Do you never carry goods?', says: 'Once. A crate of tea, as a favour. I could not sleep for it. A crate does not hold on to the side and look at you.' }],
      },
      {
        id: 'er', name: 'Hai Er', who: 'He has the bow oar, and speaks only on land.', look: 'fisherman', offers: [`${STEPS}.over`],
        lines: [
          { says: 'On the water I do not talk. So I am getting it all done now. Good evening. How are you? It has been very mild.' },
          { says: 'A man once asked me, right in the middle, whether he was doing the right thing. I shook my head. I only meant, not here. He worried about it for a year. He wrote to me.', when: [{ met: 'er', days: 2 }] },
        ],
      },
      {
        id: 'zhu', name: 'Aunt Zhu', who: 'She sees to their feet. They never have the right shoes.', look: 'townswoman',
        lines: [
          { says: 'You would not believe what people run away in. Slippers! One came in stilts. He was very glad to sit down.' },
          { says: 'I ask them their size and not their name. By the time that it is safe to ask I have got them in my head as ‘Small, Left Heel Worn’. I do hope that he is well.', when: [{ met: 'zhu', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'shelf', name: 'A shelf of odd shoes', use: 'Look along the shelf', text: [{ says: ['They are sorted by size and not by pairs. At the end stand the soldier’s boots, very big, with straw in the toes. Somebody has polished them.'] }] },
      { id: 'tin', name: 'Skipper Hei’s tin', use: 'Look at the letters', hidden: { until: [{ did: `${STEPS}.watch` }] }, text: [
        { says: ['“We have a door.” “It is a boy.” “I sold the dress.” “The hen has settled in.” None of them is signed. She has written on each in pencil whom she thinks it is from.'] },
        { says: ['“We have a door.” “It is a boy.” “The hen has settled in.” The one on top is only an envelope with a crumb in it. She has not written anything on that one. She would know that crumb anywhere.'], when: [{ chose: `${STEPS}.baker`, as: 'hide' }] },
      ] },
    ],
  },
  {
    id: KEEL,
    people: [
      {
        id: 'gong', name: 'Shipwright Gong', who: 'He builds them, and does not like boats to leave.', look: 'townsman', offers: [`${KEEL}.hull`, `${KEEL}.boat`, `${KEEL}.launch`],
        lines: [
          { says: 'You are standing on her tail. No, there, the chalk. That is going to be her tail.' },
          { says: 'They go to Pearlhaven to be painted. I went to see one there. Red and green, with eyes! I said to her, ‘It is only me.’', when: [{ met: 'gong', days: 2 }] },
          { says: 'I found your chalk under there. I had a word with her about it. She thinks that you mean well.', when: [{ did: `${KEEL}.hull` }] },
          { says: 'How does she turn? Does she still pull her nose up? Good. You need not bring her in. I can see it from here.', when: [{ did: `${KEEL}.boat` }] },
        ],
      },
      {
        id: 'bei', name: 'Tar Widow Bei', who: 'She boils the tar. She has not been clean since her wedding.', look: 'townswoman', offers: [`${KEEL}.shrine`],
        lines: [
          { says: 'Do not shake hands. You would have to marry me.' },
          { says: 'It smells, I know. They come home from the sea after a year, and they get a noseful of that, and grown men sit down and cry. I do not take it personally.', when: [{ met: 'bei', days: 2 }] },
          { says: 'There are four hundred and six of them that one can land on. I got to thirty. I had to come back for the tar. I am going again when it is warm.', when: [{ chose: `${KEEL}.shrine`, as: 'ask' }] },
        ],
      },
      {
        id: 'hu', name: 'Lao Hu', who: 'He has the inn, and four beds in the shape of bunks.', look: 'host', serves: ['restaurant', 'bed'],
        lines: [
          { says: 'Upper or lower? There is a board on the side, so that you do not roll out. Yes, I know that we are on land. They sleep better.' },
          { says: 'There is a man from the Ember side eating here. He walks up behind people and pushes the chair in for them. He cannot help it. A little to the left, a little to the right.', when: [{ did: LEDGER }] },
          { says: 'On launching days I cook for sixty, and everybody has two mouths.', when: [{ did: `${KEEL}.launch` }] },
        ],
      },
      {
        id: 'she', name: 'Clerk She', who: 'She keeps the market shed, and a list of ships that are late.', look: 'stallholder', serves: ['market'],
        lines: [
          { says: 'Nails, by weight. Rope, by the arm. My arm, not yours.' },
          { says: 'There are nineteen on my list. I do not write ‘lost’. I write ‘late’. It costs no more ink.', when: [{ met: 'she', days: 2 }] },
          { says: 'I have been through it, page by page, with the list next to it. Eleven of my nineteen are in there. I have had to write to eleven houses. Nine have written back to thank me. I do not understand people at all.', when: [{ used: LEDGER }] },
        ],
        asks: [{ id: 'ledger', ask: 'What would you give for that ledger?', says: 'I would have given anything. Now that I have got it I should like to give it back. But the light has been out since then, and there have been no new ones on the list. I look every morning.', when: [{ used: LEDGER }] }, { id: 'column', ask: 'Ask what the second column is for', says: 'The first one is ‘late’. The second one is ‘home’. I had never needed two. I write to Driftrow every month now, and a child writes back. She presses very hard with the pencil, and she has not made a mistake yet.', when: [{ used: 'leviathanCoast:driftrow.names' }] }],
      },
      {
        id: 'nail', name: 'Nail', who: 'She is six, and hears “tuck” through a wall.', look: 'childGirl',
        lines: [
          { says: 'You said ‘tock’ and it was ‘tuck’. I am not telling anybody. I am only telling you.' },
          { says: 'I have been a ship three times. You go down, and then you do NOT go down.', when: [{ did: `${KEEL}.launch` }] },
        ],
      },
    ],
    things: [
      { id: 'slip', name: 'The slip', use: 'Sit down by the water', seat: 'A mallet stops. Somebody says “tuck”, in a small clear voice, and it starts again.', text: [{ says: ['Tar, sawdust, and the smell of dinner. Somebody is singing in one shed and somebody else in the next, and the mallets are keeping time for both.'] }] },
      { id: 'shrine', name: 'The shrine of unlaunched boats', use: 'Look at the shelf', text: [
        { says: ['Forty little boats, no longer than your finger. There is a saucer of sea water in front of them. It is changed every day.'] },
        { says: ['There are thirty-nine little boats. The others have been moved up, so that it does not look like a gap.'], when: [{ chose: `${KEEL}.shrine`, as: 'float' }] },
      ] },
      { id: 'mooring', name: 'A mooring', use: 'Look at the ring', works: [{ is: 'boat', when: [{ owns: 'boat' }] }], text: [
        { says: ['There is a ring in the stone with nothing tied to it. Under it Gong has already cut a small flat place, for a name.'] },
        { says: ['Your boat lies here, and moves its nose up and down, like somebody agreeing with you.'], when: [{ did: `${KEEL}.boat` }] },
      ] },
    ],
    changed: [{ id: 'launched', when: [{ did: `${KEEL}.launch` }] }, { id: 'ownBoat', when: [{ did: `${KEEL}.boat` }] }, { id: 'tarShut', when: [{ chose: `${KEEL}.shrine`, as: 'ask' }] }],
  },
  {
    id: OAR,
    people: [
      {
        id: 'ruo', name: 'Mother Ruo', who: 'The head of the family. She laughs like a door.', look: 'oldWoman', offers: [`${OAR}.widow`],
        lines: [
          { says: 'COME IN! Was that you, by the second stack? We heard your sleeve! Not bad! SIT DOWN!' },
          { says: 'It has to go somewhere, you see. All that quiet. My husband used to come home from a crossing and fall down the stairs on purpose.', when: [{ met: 'ruo', days: 2 }] },
          { says: 'I have seen the pot. It is a very large pot. We go in turns, and we have drawn up a list, and there has already been a quarrel.', when: [{ chose: `${OAR}.widow`, as: 'tell' }] },
        ],
        asks: [
          { id: 'founders', ask: 'Is it true about the lighthouse founders?', says: 'We rowed them out, in the dark, four hundred years ago. They have left a jar at the Stele with something about it in it. We asked them not to. We have been waiting for four hundred years for somebody to read the wretched thing.' },
          { id: 'market', ask: 'Do you sell at the Lashed Market?', says: 'Well, nobody can hear us coming, and nobody there asks. We sell felt. They think that it is for slippers.', when: [{ met: 'ruo', days: 2 }] },
        ],
      },
      {
        id: 'shen', name: 'The old man with the net', who: 'You have seen him before. He never lived in Netmend.', look: 'oldMan',
        lines: [
          { says: 'That net? It has no holes in it. I unpick it at night. Somebody has to sit there.' },
          { says: 'I have had soup every evening. I have not eaten so well since I began not being there.', when: [{ did: `${OAR}.widow` }] },
        ],
      },
      {
        id: 'boy', name: 'Ayu', who: 'He is eight. He is allowed to shout until supper.', look: 'childBoy',
        lines: [
          { says: 'I CAN DO THE WHOLE COVE WITHOUT A DROP! WATCH! I mean, you cannot watch, it is dark, but LISTEN!' },
          { says: 'You did not hear me yesterday. I was behind you all the way to the landing.', when: [{ met: 'boy', days: 2 }] },
          { says: 'I sang it to the seals, that bit of yours. They sang the end. Now I know how it goes on, and you never told me.', when: [{ used: `${STAIR}.answer` }] },
        ],
      },
      {
        id: 'lian', name: 'Lian', who: 'She felts the oars, and teaches the children to walk.', look: 'townswoman',
        lines: [
          { says: 'On the outside of the foot! Outside! You are not stamping, no. But the cups know that you are there.' },
          { says: 'We have a wedding next month. No one will hear the music until they are inside. It is a great pity for the neighbours. There are no neighbours.', when: [{ met: 'lian', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'net', name: 'An old man’s net, in Netmend', use: 'Hold the other end for him', offers: [`${OAR}.favours`], text: [
        { says: ['He is mending a net that seems to have nothing the matter with it. He nods to you. He does not say that it is a fine evening, and one feels that he has noticed.'] },
        { says: ['The net is hanging there by itself. A needle is stuck into it, still swinging.'], when: [{ did: `${OAR}.favours` }] },
      ] },
      { id: 'gap', name: 'A strip of felt', use: 'Unroll it', hidden: { until: [{ did: `${OAR}.favours` }], hint: 'The cliff has a crack in it here, about as wide as a boat. Nothing about it says that it goes anywhere.' }, offers: [`${OAR}.cove`], text: [{ says: ['It is good thick grey felt, and smells of salt and soup. “Come when nobody would,” it says on the inside.'] }] },
      { id: 'oars', name: 'The oar room', use: 'Sit down among the oars', hidden: { until: [{ did: `${OAR}.cove` }] }, seat: 'It smells of felt and old varnish. Somebody comes in with a lamp, sees you, and goes out again, and you hear neither the one nor the other.', text: [
        { says: ['Ninety oars on the wall, and on each blade a name. A cook. A judge. “The girl with the cat.” “The cat.”'] },
        { says: ['Eighty-nine, and one more in new paint. They have spelt you right. They must have asked somebody.'], when: [{ did: `${OAR}.widow` }] },
      ] },
    ],
    changed: [{ id: 'newOar', when: [{ did: `${OAR}.widow` }] }],
  },
  {
    id: TOMB,
    people: [],
    things: [
      { id: 'door', name: 'A sea door', use: 'Look for the lock', text: [
        { says: ['It is a round stone door, low down, where the tide only just lets go of it. In the middle there is a hole shaped like a key, but big enough for an arm.', 'Over it a ship with nine sails is cut into the rock. There is a school somewhere in the Isles that has the same one over its gate.'] },
        { says: ['The door stands open. The sea comes up as far as the sill, and there it stops.'], when: [{ used: `${SAILS}.pilot` }] },
      ] },
      { id: 'lock', name: 'The lock room', use: 'Look at the sluices', hidden: { until: [{ used: `${SAILS}.pilot` }] }, offers: [`${TOMB}.levels`], text: [{ says: ['Three brass wheels, green. By each there is a hollow worn into the floor where somebody used to stand and wait. The one at “slowly” is the deepest.'] }] },
      { id: 'hall', name: 'The hall of ropes', use: 'Look up', hidden: { until: [{ did: `${TOMB}.levels` }] }, offers: [`${TOMB}.ropes`], text: [{ says: ['Seven ropes, very long. The ceiling must be up there somewhere. Every so often one of them moves a little, as ropes do when a ship turns over in her sleep.'] }] },
      { id: 'boat', name: 'The coffin boat', use: 'Go aboard', hidden: { until: [{ did: `${TOMB}.ropes` }] }, offers: [`${TOMB}.helmsman`], text: [
        { says: ['The navigator lies under the thwarts, in a good coat. He is not dressed for lying down. He is dressed for the weather.'] },
        { says: ['The helmsman is sitting in the bow with his hands in his lap. He is looking at the painted sea with great attention, as if there might be a test.'], when: [{ chose: `${TOMB}.helmsman`, as: 'rest' }] },
        { says: ['The helmsman has his hand on the tiller. As you step aboard he moves it, by the width of a hair, to make up for your weight.'], when: [{ did: `${TOMB}.helmsman` }, { chose: `${TOMB}.helmsman`, as: 'on' }] },
      ] },
    ],
    changed: [{ id: 'seaDoor', when: [{ used: `${SAILS}.pilot` }] }],
  },
  {
    id: ISLE,
    people: [{
      id: 'grandmother', name: 'Grandmother', who: 'The ferryman’s. She has put out two cups.', look: 'oldWoman', serves: ['master'], opens: 'thousandIsles', offers: [`${ISLE}.tea`, `${ISLE}.cups`],
      lines: [
        { says: 'Everyone comes for the teaching. Nobody comes for the tea. Stay for the tea.' },
        { says: 'You again. I had just put it on. I had just put it on yesterday as well, but yesterday it did not mean anything.', when: [{ did: `${ISLE}.tea` }] },
        { says: 'It rains on the roof and it rains on the sea, and only one of them makes a fuss about it.', sky: ['rain'], when: [{ did: `${ISLE}.tea` }] },
        { says: 'He came! With plums! He stood there on one leg. I asked whether he had been told to come, and he said no, a cup had been missing. I do not know what he meant.', when: [{ used: `${ISLE}.cups` }] },
        { says: 'I have had yours every day this week. I shut my eyes. There is a hill in it, and nobody on it is raising their voice. How very nice that must be.', when: [{ used: 'emberWastes:leeward.batch' }] },
      ],
      asks: [
        { id: 'name', ask: 'Why has the isle no name?', says: 'They asked me for one, for the chart. I said that I should think of something. That is a while ago now. I would not want to be hasty, people have to live with it.', when: [{ did: `${ISLE}.tea` }] },
        { id: 'cat', ask: 'Where is the cat?', says: 'Out.', when: [{ met: 'grandmother', days: 2 }] },
      ],
    }],
    things: [
      { id: 'step', name: 'The step of a small house', use: 'Sit on the step', seat: 'The step is warm. In the house behind you a kettle lid has begun to rattle, and nobody gets up.', text: [
        { says: ['There is a saucer on it. The saucer is empty and has been licked.'] },
        { says: ['There are two saucers on it.'], when: [{ met: 'grandmother', days: 5 }] },
      ] },
    ],
  },
  {
    id: LAMP,
    people: [
      {
        id: 'keeper', name: 'The keeper of the lamp', who: 'The man who used to push a lamp about.', look: 'porter', seen: [{ chose: `${LAMP}.keeper`, as: 'pusher' }],
        lines: [
          { says: 'It stays where it is. I go down and look, of an evening. It has not moved. I cannot tell you what that is like.' },
          { says: 'A ship went by last night. She saw me, and she turned a bit, and went on. That was all. That was all that she did! I had to sit down on the stairs.', when: [{ met: 'keeper', days: 2 }] },
        ],
      },
      {
        id: 'sister', name: 'Miss Third', who: 'Her father is the third name in the diary.', look: 'oldWoman', seen: [{ chose: `${LAMP}.keeper`, as: 'sister' }],
        lines: [
          { says: 'I had a speech for him. I practised it for fifty years. And then I found the bit about the oil.' },
          { says: 'I have written to the Board. I asked how I shall know that there is a ship. They have sent six barrels, and a man who took his hat off.', when: [{ met: 'sister', days: 2 }] },
        ],
      },
      {
        id: 'twin', name: 'Big Wu', who: 'The elder of two sisters. The other one is on the stairs.', look: 'oldWoman', seen: [{ chose: `${LAMP}.keeper`, as: 'twins' }],
        lines: [
          { says: 'You have let it burn too high again! Not you! HER!' },
          { says: 'She says that it is her turn. It is always her turn when it is a nice night. SIT DOWN, there is cake.', when: [{ met: 'twin', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'names', name: 'The diary on the table', use: 'Open the diary', offers: [`${LAMP}.diary`], text: [
        { says: ['The pages are stiff with salt. It opens by itself at one place, the way a book does that has been opened there too often.'] },
        { says: ['It is shut, with a ribbon round it. Beside it lies a new one. You read only the last line. “Clear. Lamp lit anyway.”'], when: [{ used: `${LATE}.name` }] },
      ] },
      { id: 'lens', name: 'The great lens', use: 'Go up to the lamp room', offers: [`${LAMP}.oil`, `${LAMP}.keeper`], hidden: { until: [{ did: `${LAMP}.diary` }] }, seat: 'The rail is cold and the glass is clean. Far below a wave breaks on the reef, and you see it before you hear it.', text: [
        { says: ['You are in it eleven times, upside down. There is a clean cloth folded over the rail. He polished it every day.'] },
        { says: ['It burns, and goes round, and lies for a moment on each of the isles in turn, like a hand on a row of heads.'], when: [{ did: `${LAMP}.keeper` }] },
      ] },
    ],
    changed: [{ id: 'lampLit', when: [{ chose: `${LAMP}.oil`, as: 'light' }] }, { id: 'lampLit2', when: [{ chose: `${LAMP}.oil`, as: 'his' }] }, { id: 'lampKept', when: [{ did: `${LAMP}.keeper` }] }],
  },
  {
    id: MARKET,
    people: [
      {
        id: 'qiong', name: 'Sister Qiong', who: 'The lookout. She holds a lamp under the water.', look: 'townswoman', comes: { oneIn: 5 }, hours: [20, 6], offers: [`${MARKET}.across`, `${MARKET}.dawn`],
        lines: [
          { says: 'This is a fishing ground. We are fishing. All sixty of us. What did you say you wished to buy?' },
          { says: 'I hold it a hand’s breadth down. From a boat you see it. From the Board’s launch you see it too, but there they think it is a very big squid. They have a file on it.', when: [{ met: 'qiong', days: 2 }] },
          { says: 'He is with me now, the boy with the ham. He is learning to count to a hundred. He says that he goes slowly, in case.', when: [{ did: `${MARKET}.dawn` }] },
        ],
      },
      {
        id: 'cook', name: 'Fat Zhao', who: 'He cooks for whoever gets that far.', look: 'host', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], serves: ['restaurant'],
        lines: [
          { says: 'Dry feet? Then you get the good soup. The wet ones get the same soup, but I make a face.' },
          { says: 'I had a house once, with a floor. Everything stayed where I had put it. I got ill.', when: [{ met: 'cook', days: 2 }] },
        ],
      },
      {
        id: 'mi', name: 'Auctioneer Mi', who: 'He sells what nobody has looked into.', look: 'auctioneer', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], serves: ['auction'], offers: [`${MARKET}.lot`],
        lines: [
          { says: 'I have never cheated anybody. I say to them, ‘I do not know what is in it.’ They do not believe me. I can do no more.' },
          { says: 'Forty left-hand gloves! I told my mother, and she had to be taken outside.', when: [{ chose: `${MARKET}.lot`, as: 'rattles' }] },
          { says: 'I lie awake, and I hear that click. If you should ever wish to part with it, I have a wooden leg.', when: [{ chose: `${MARKET}.lot`, as: 'silent' }] },
        ],
      },
      {
        id: 'coral', name: 'Granny Coral', who: 'She sells coral, and other things without papers.', look: 'oldWoman', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], serves: ['market'],
        lines: [
          { says: 'Where is it from? From down there. Who gave it to me? Nobody wanted it back. Have you got any more questions, or have you got money?' },
          { says: 'The bald young fellow in Pearlhaven sells the same with a certificate. I sell the certificates, too. Three stones.', when: [{ met: 'coral', days: 2 }] },
          { says: 'Forty pairs. Gone in a night. I kept the one. I have kept your one, too. They are holding hands, in the drawer.', when: [{ used: `${MARKET}.lot` }, { chose: `${MARKET}.lot`, as: 'rattles' }] },
        ],
      },
      {
        id: 'wei', name: 'Mister Nobody', who: 'He buys anything, and has forgotten your face already.', look: 'merchant', comes: { oneIn: 5, with: 'qiong' }, hours: [20, 5], serves: ['merchant'],
        lines: [
          { says: 'I never saw you before. I shall never have seen you before. What have you got?' },
          { says: 'I have never seen you before. How is your boat? What boat? I know nothing of any boat. Is she still pulling to the left?', when: [{ met: 'wei', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'water', name: 'A light under the water', use: 'Look at the water', text: [
        { says: ['By day there is nothing here but sea, and one old rope end, floating, that has been cut very cleanly.', 'The gulls sit round it. They know which night it is.'] },
        { says: ['One rope end is floating here, cleanly cut. Beside it, bobbing, is the end of a ham.'], when: [{ did: `${MARKET}.dawn` }] },
      ] },
    ],
  },
  {
    id: POSTS,
    people: [{
      id: 'tan', name: 'Coach Tan Lu', who: 'He is on the first post. He is always on the first post.', look: 'townsman', offers: [`${POSTS}.cross`, `${POSTS}.bell`],
      lines: [
        { says: 'You there! In the boat! Your left foot is lazy! I can see it from the way you SIT!' },
        { says: 'In the old days they used to put a crocodile in. I thought, that is one more thing to look at. I had it taken away.', when: [{ met: 'tan', days: 2 }] },
        { says: 'You were BORED! On the seventh! I saw it from here! It was the finest thing I have seen this year!', when: [{ did: `${POSTS}.cross` }] },
        { says: 'I go across every morning now, before they are up. As far as the third. There is a gull there. We are not friends yet.', when: [{ chose: `${POSTS}.coach`, as: 'shout' }] },
        { says: 'Somebody has left a plank lying about. I have had it put away. In my hut. Near the bed.', when: [{ chose: `${POSTS}.coach`, as: 'plank' }] },
        { says: 'I had their names cut on the back of it. The first post. Where one stands and does not see it. You could look, if you wanted.', when: [{ chose: `${POSTS}.coach`, as: 'leave' }] },
      ],
      asks: [{ id: 'kang', ask: 'Ask what he thinks of the iron posts', says: 'I wrote to the man! I asked him, ‘Which foot?’ He wrote back, ‘Both.’ BOTH! I have tried it up here, when nobody was looking. It is perfectly dreadful. One cannot fall off!', when: [{ used: 'leviathanCoast:standingWater.far' }] }],
    }],
    things: [
      { id: 'shelter', name: 'The shelter', use: 'Look in', offers: [`${POSTS}.coach`], text: [
        { says: ['There are wet socks on a line, thirty or so, all different. A pupil of the Nine Sails is wringing out another. She looks over her shoulder and beckons.'] },
        { says: ['Wet socks on a line, thirty or so. One pair is an old man’s, darned at the heel, and still dripping.'], when: [{ chose: `${POSTS}.coach`, as: 'shout' }] },
      ] },
      { id: 'bell', name: 'The bell on the ninth post', use: 'Look at it from here', text: [
        { says: ['It is a small green bell, a long way off. The wind moves the rope about and never quite manages to ring it.'] },
        { says: ['It is a small green bell a long way off. When the wind gets at it you can hear it in your teeth.'], when: [{ chose: `${POSTS}.bell`, as: 'now' }] },
      ] },
    ],
  },
  {
    id: WINGS,
    people: [{
      id: 'shu', name: 'Uncle Shu', who: 'He counts them. He is never quite sure.', look: 'oldMan', offers: [`${WINGS}.low`, `${WINGS}.count`], hours: [5, 21],
      lines: [
        { says: 'Four hundred and eleven, four hundred and twelve, four hundred and good morning. One. Two.' },
        { says: 'Hang your sword on the nail. They do not mind it. I mind it. I once saw a man wave one, to make a point, and it rained eggs.', when: [{ met: 'shu', days: 2 }] },
        { says: 'The one with the bent tail has got chicks. I have not put them down. I told her, ‘I did not see that.’ She looked straight at me. She brought me a fish.', when: [{ did: `${WINGS}.count` }] },
      ],
      asks: [{ id: 'long', ask: 'How long have you been counting?', says: 'Thirty-three years. I came for one summer, for the Board. The first number that I got was a true one. I had it in an envelope. Then I read what they would do with it.', when: [{ did: `${WINGS}.count` }] }],
    }],
    things: [
      { id: 'ledge', name: 'A grassy ledge', use: 'Lie down in the grass', seat: 'One of them lands beside your ear, says something short, and begins to put your hair in order.', text: [{ says: ['All the ledges are full, and they are all talking, and in all of it there is not one that has lost her own egg. You lie there and try to work out how.'] }] },
      { id: 'nail', name: 'A nail by the door of the hut', use: 'Look at the nail', text: [
        { says: ['It says “SWORDS” over it. A sword hangs there with a nest in the guard. There is a slip on it: “Back in a minute.” The nest has had four families in it.'] },
      ] },
    ],
  },
  {
    id: LUNG,
    people: [],
    things: [
      { id: 'mouth', name: 'A hole in the rock', use: 'Listen', offers: [`${LUNG}.in`], text: [
        { says: ['Hhhhh, says the hole, and wets your shoes. Then it takes a very long time about it, and says the other half.'] },
        { says: ['Hhhhh, says the hole. You say it too. It is only good manners.'], when: [{ did: `${LUNG}.wall` }] },
      ] },
      { id: 'wall', name: 'The last chamber', use: 'Hold the lamp to the wall', hidden: { until: [{ did: `${LUNG}.in` }], hint: 'There is a dry sound at the end of it, a long way in, as if there were a room there.' }, offers: [`${LUNG}.wall`], seat: 'The hollow in the floor fits you. The sea comes up to the door, and goes, and the flame of your lamp leans after it.', text: [{ says: ['It is dry. There is a hollow in the floor where a good many people have sat, one after another, with a very long time in between.'] }] },
    ],
  },
  {
    id: STAIR,
    people: [],
    things: [
      { id: 'top', name: 'The top of a stair', use: 'Look down', offers: [`${STAIR}.down`], text: [
        { says: ['On most days there is nothing here, only a place where the waves do not quite meet. A gull that swims over it goes round.'] },
        { says: ['The waves do not quite meet here. If you put your head under, you can hear somebody going over a scale. She always goes wrong at the same place, and somebody laughs.'], when: [{ did: `${STAIR}.answer` }] },
      ] },
      { id: 'hall', name: 'The singing rooms', use: 'Stand and listen', hidden: { until: [{ did: `${STAIR}.down` }] }, offers: [`${STAIR}.songs`], text: [
        { says: ['Quiet people, long and pale, are standing along the wall. If you should ask one of them what it costs, she puts her hand over your mouth, not unkindly, and then over your heart, and raises her eyebrows.'] },
        { says: ['One of them comes toward you with her hands open. She has thought of a better way to do the end of the second one. It has taken her since you were last here.'], when: [{ did: `${STAIR}.songs` }] },
      ] },
      { id: 'garden', name: 'The coral garden', use: 'Go in to the old one', hidden: { until: [{ did: `${STAIR}.songs` }] }, offers: [`${STAIR}.answer`], text: [
        { says: ['Everything here has been grown, and not built, and pruned with teeth. An old one sits in the middle on a stone, with weed in her hair, in flower.'] },
        { says: ['The small one has seen you first. It sings the one that goes up, very fast, and gets your name wrong, and hides.'], when: [{ did: `${STAIR}.answer` }] },
      ] },
    ],
  },
  {
    id: SAILS,
    people: [
      {
        id: 'fan', name: 'Master Hongfan', who: 'She has the knot room, and the last word.', look: 'oldWoman', serves: ['union'], offers: [`${SAILS}.knots`, `${SAILS}.pilot`],
        lines: [
          { says: 'New? Stand there. Do not lean on the mast. You will see enough of the mast.' },
          { says: 'I have seventy of them. In three years they will all be out there in the dark, and I shall be in bed, listening to the wind. So I am strict now.', when: [{ met: 'fan', days: 2 }] },
          { says: 'Good evening, Pilot. That is how one says it. You will find that they all get up, and it is terribly embarrassing. One does not get used to it.', when: [{ did: `${SAILS}.pilot` }] },
          { says: 'I have put it in the timetable, the fourth line. They think that I have gone odd. ‘Breathe,’ I say, and seventy of them go up a bit, and down a bit.', when: [{ used: `${LUNG}.wall` }] },
        ],
        asks: [{ id: 'key', ask: 'What is the stone key for?', says: 'There is a door in the north, at low water, with our ship on it. He taught here, whoever lies behind that. He used to say that he would explain on the last day. On the last day it was blowing, and he went out to look.', when: [{ did: `${SAILS}.pilot` }] }],
      },
      {
        id: 'bo', name: 'Old Master Bo', who: 'He teaches sailing with a hat over his face.', look: 'oldMan', offers: [`${SAILS}.class`],
        lines: [
          { says: 'Hm? I am awake. The boat leans if there is something wrong. I feel it in my hat.' },
          { says: 'If you look at them, they look at you. If you do not, they have to look at the sea.', when: [{ met: 'bo', days: 2 }] },
          { says: 'You put the quiet one at the helm. I was two years finding that out about her. I am a bit put out.', when: [{ did: `${SAILS}.class` }] },
        ],
      },
      {
        id: 'bing', name: 'Cook Bing', who: 'She has a ladle.', look: 'townswoman', hours: [5, 22],
        lines: [
          { says: 'It is hot. You will eat it while it is. What are you looking at? That is what it looks like.' },
          { says: 'Six of them knew it last night. SIX. I had to go and count the pots. Do not grin at me.', when: [{ did: `${SAILS}.supper` }] },
          { says: 'I have written to those two with the vinegar. I asked who has the ladder now. They wrote back on one sheet. ONE. It is up in the pantry.', when: [{ used: 'redDust:zhuoFamilyVinegarCourt.brothers' }] },
        ],
      },
      {
        id: 'tou', name: 'Little Tou', who: 'A pupil. He has rope burns, and is proud of them.', look: 'youthMale', offers: [`${SAILS}.supper`],
        lines: [
          { says: 'I was on the mast until supper! No one has been on it longer, apart from one, and he is the harbour master in Pearlhaven now.' },
          { says: 'I got ‘my aunt’s kitchen’. I was right. I wrote to her about it. She says that she has had the very same onion trouble.', when: [{ chose: `${SAILS}.supper`, as: 'know' }] },
          { says: 'They let me coil it now, after the others. I am the coil monitor. It is not a real post. I have made a badge.', when: [{ did: `${SAILS}.knots` }] },
        ],
      },
      {
        id: 'xun', name: 'Xun', who: 'A pupil. She says very little, and is right.', look: 'youthFemale',
        lines: [
          { says: 'Left. Sorry. Nothing. It was only that you were about to go right.' },
          { says: 'They ask me now. Before we go out. I say what I think, and they all write it down. It is dreadful. I have never been so happy.', when: [{ did: `${SAILS}.class` }] },
        ],
      },
    ],
    things: [
      { id: 'charts', name: 'The chart hall', use: 'Open a drawer', text: [
        { says: ['Nine hundred charts, and each has been corrected by whoever ran on to the thing that was not on it. “Rock here.” “And here.” “Not here, I was mistaken, sorry.”', 'On one, right out in the blue, it says, “There is a house here. She gave me tea.” Someone else has written, “Where?”'] },
        { says: ['Nine hundred charts, and all the rocks that anybody was ever sorry about. There is a peg on the wall that says “Pilots”, and a hat on it in your size.'], when: [{ did: `${SAILS}.pilot` }] },
      ] },
      { id: 'deck', name: 'The ship on dry land', use: 'Climb up to the masthead', seat: 'The mast creaks as if she were under way. Down in the yard somebody very small is being untied from another one.', text: [{ says: ['She has never been in the water. She has been sunk on paper six thousand times. The figurehead has a scarf on. It is somebody’s birthday.'] }] },
    ],
  },
  {
    id: LATE,
    people: [],
    things: [
      { id: 'ferry', name: 'An old ferry', use: 'Row nearer', offers: [`${LATE}.year`, `${LATE}.pilot`], text: [
        { says: ['There is a place out here where it rains a little harder. Now and then, at dusk, you see lanterns in it, and hear people laughing who are trying to keep a cake dry.'] },
        { says: ['It is raining, and it is only rain. It falls on the water as on any other bit of water. You row across the place slowly all the same.'], when: [{ did: `${LATE}.pilot` }] },
      ] },
      { id: 'box', name: 'A cake box', use: 'Look at the label', hidden: { until: [{ did: `${LATE}.pilot` }] }, offers: [`${LATE}.name`], text: [
        { says: ['“Lin’s, on the Quay,” it says. It is dry. It weighs about as much as a cake.'] },
        { says: ['The box is empty now. In Pearlhaven, on the evening that the bell stopped one short, everybody had a piece. It was sixty years old, and there was orange in it.'], when: [{ did: `${LATE}.name` }] },
      ] },
    ],
  },
  // The village in the hollow rock: the owner gave every line of it on 1 January 2027. Nobody here pays, asks for anything or is an enemy.
  {
    id: ROCK,
    people: [
      {
        id: 'keeper', name: 'The keeper of the shed', who: 'Trades in ordinary goods at ordinary prices.', look: 'merchant', serves: ['trade'],
        goods: ['stream_minnow', 'willow_perch', 'dish_stream', 'minor_healing_pill', 'wooden_parts', 'furn_lantern'],
        looks: 'Then look. Looking is free. Touching is not.', sold: 'Good. Now you are a customer, and customers do not tell.',
        lines: [
          { says: 'By the gate, you’re a guest. Over the wall, you’re something else. We’ll call it the gate.' },
          { says: 'Rope, oil, salt. All of it paid for. Most of it.', when: [{ met: 'keeper', days: 1 }] },
        ],
      },
      {
        id: 'mender', name: 'The net mender', who: 'Lives in the village in the rock.', look: 'fisherman',
        lines: [
          { says: 'A net does not ask who the fish belonged to.' },
        ],
      },
      {
        id: 'cook', name: 'The cook', who: 'Lives in the village in the rock.', look: 'host',
        lines: [
          { says: 'Fish. Tomorrow, fish. On feast days we have fish, and somebody sings.' },
        ],
      },
      {
        id: 'lookout', name: 'The lookout', who: 'Lives in the village in the rock.', look: 'porter',
        lines: [
          { says: 'I saw you when you were still on the beach. You walk very loudly.' },
          { says: 'Two lamps on the water. One is the moon.', hours: [20, 5] },
        ],
      },
      {
        id: 'oldHand', name: 'The old hand', who: 'Lives in the village in the rock.', look: 'oldMan',
        lines: [
          { says: 'I came in here to hide for one night. That was thirty years ago.' },
        ],
      },
      {
        id: 'captain', name: 'The captain', who: 'Lives in the village in the rock.', look: 'townswoman',
        lines: [
          { says: 'Nobody finds this place. So you were never here, and you are welcome.' },
          { says: 'Still not here? Good. Mind the bridge, it is older than I am.', when: [{ met: 'captain', days: 1 }] },
        ],
      },
    ],
    things: [],
  },
];
