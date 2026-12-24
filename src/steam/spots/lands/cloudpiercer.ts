// The new places of Cloudpiercer: who stands there, what they say and what can be looked at (docs/world-plan/HOW-TO-WRITE-A-PLACE.md).
// Drafts, every word of them. What is done there is tasks/lands/cloudpiercer.ts.
import type { Spot } from '../types';

const LAND = 'cloudpiercer';
const id = (place: string, word = ''): string => `${LAND}:${place}${word && `.${word}`}`;

export const CLOUDPIERCER_SPOTS: Spot[] = [
  {
    id: id('lowcloudLanding'),
    standing: [
      [{ met: 'gao', days: 1 }, { met: 'fu', days: 1 }],
      [{ did: id('lowcloudLanding', 'lift') }],
      [{ did: id('lowcloudLanding', 'missed') }, { met: 'pang', days: 2 }],
      [{ did: id('lowcloudLanding', 'declare') }, { met: 'gao', days: 5 }],
    ],
    people: [
      {
        id: 'gao', name: 'Lift Captain Gao', who: 'He runs the rope lift, and knows what everybody weighs.', look: 'porter', offers: [id('lowcloudLanding', 'lift')],
        lines: [
          { says: 'A barrel and a half. Do not be offended, I am a barrel and three quarters, and I could tell you where I keep it.' },
          { says: 'You have had breakfast since last time.', when: [{ met: 'gao', days: 2 }] },
          { says: 'You look at how they put their feet down. Good. Most people look at the hat.', when: [{ did: id('lowcloudLanding', 'lift') }] },
          { says: 'It does not go in the dark. The top cannot see the bottom, and each of them thinks that is the other one’s doing.', hours: [20, 5] },
          { says: 'I could let you ride for nothing, now. But then I should have to stop telling you what you weigh, and I have got interested.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'why', ask: 'What is up there?', says: 'Grass, mostly. Monks who buy water. Some robes on sticks. It is the longest way round to anywhere, and it is a good deal shorter if you start from here.' },
          { id: 'weigh', ask: 'Ask what you weigh today', says: 'A barrel and a half, on the flat. A quarter less when you have just been up at Shuo’s. I put the other basket down to it, and it came out right. I have not told anybody. They would all want to be it.', when: [{ used: `${LAND}:nineGaps.nine` }] },
        ],
      },
      {
        id: 'xi', name: 'Officer Xi', who: 'The customs man. He also minds the notice board.', look: 'guard', offers: [id('lowcloudLanding', 'declare')], serves: ['board'],
        lines: [
          { says: 'Anything to declare? No. No, of course not. Forgive me, it is only that you had a bag.' },
          { says: 'There was a man with a cheese, two new moons ago. He only wanted to show it to me. It was a very fine cheese.', when: [{ met: 'xi', days: 2 }] },
          { says: 'Snow is free of duty. I looked it up. I looked up hail as well, while I was there.', sky: ['snow'] },
          { says: 'You are in the book. I showed the page to Host Tu. I hope that you do not mind. I held my thumb over the amount.', when: [{ did: id('lowcloudLanding', 'declare') }] },
        ],
        asks: [{ id: 'nine', ask: 'Ask about the nine smugglers', says: 'I have copied it into the book, under ‘Elsewhere’. It is the best page in there. Host Tu has asked to hear it twice. At the place where they count the blankets, I lower my voice.', when: [{ used: 'kunlun:nightWinch.choose' }, { chose: 'kunlun:nightWinch.choose', as: 'report' }] }],
      },
      {
        id: 'fu', name: 'Fu Niang', who: 'She carries water up to Stillrain.', look: 'townswoman',
        lines: [
          { says: 'Eighty jars a day. They sit on top of all the rain in the world, and buy their water from me.' },
          { says: 'The abbot counts the money into my hand himself. There is always a coin too much. I have told him. He says that it must be the damp.', when: [{ met: 'fu', days: 2 }] },
          { says: 'It was you who swept the cistern, then. He told me about it. He told me about the footprints too. I pour round them.', when: [{ did: id('stillrainMonastery', 'cistern') }] },
        ],
      },
      {
        id: 'pang', name: 'Pang', who: 'He rows for the Broken Oar, and is ashore.', look: 'fisherman', offers: [id('lowcloudLanding', 'missed')],
        lines: [
          { says: 'Wait. Do not talk to me for a moment. It was on the end of my tongue when we came round the point.' },
          { says: 'I went up and down seven times. It was not the lift. Next time I shall say the lift, so that I have to do it again.', when: [{ chose: id('lowcloudLanding', 'missed'), as: 'lift' }] },
          { says: 'I have put on a cup and a half. He told me so this morning without being asked.', when: [{ chose: id('lowcloudLanding', 'missed'), as: 'weighed' }] },
          { says: 'They have all begun to remember things for me now. I cannot move for people being helpful.', when: [{ chose: id('lowcloudLanding', 'missed'), as: 'new' }] },
        ],
      },
      {
        id: 'lian', name: 'Old Lian', who: 'His boat goes over to Saltgrass.', look: 'fisherman', serves: ['ferry'],
        lines: [
          { says: 'Saltgrass, if the tide is with us. If it is not, Saltgrass, and you will get to know me.' },
          { says: 'The Covenant people will ask what you would miss. Have an answer ready. I said ‘lunch’ once, without thinking, and I had just had it.', when: [{ met: 'lian', days: 2 }] },
        ],
      },
      {
        id: 'tu', name: 'Host Tu', who: 'He keeps the inn on the quay.', look: 'host', serves: ['restaurant', 'bed'],
        lines: [
          { says: 'There is soup. It has been on since my father had the house: I take some out, and I put some in. There are parts of it that knew him.' },
          { says: 'You can have the room that looks at the cliff. People think it is the bad one. The other one looks at the gulls, and they look back.', hours: [18, 24] },
          { says: 'That bowl is from the bottom of the pot. I do not give everybody the bottom. I should say that it is from about the year my father bought the hat.', when: [{ standing: 2 }] },
        ],
      },
      {
        id: 'shan', name: 'Shan Liu', who: 'She sells whatever the last boat brought.', look: 'stallholder', serves: ['market'],
        lines: [
          { says: 'It all smells a little of rope. That goes off by itself, or you get used to it. Either way I do not take things back.' },
          { says: 'The tablecloth is cut from a sail. If you hold it up to the light you can see the patch, and what went through it.', when: [{ met: 'shan', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'lift', name: 'The rope lift', use: 'Look at the baskets', text: [{ says: ['Two baskets on one rope, over a wheel so far up that you can hear it and not see it. There is no ox, and nobody turns a handle. Somebody has painted a name on this one: Coming.', 'The other one, says a porter, is called Also Coming.'] }] },
      {
        id: 'book', name: 'The customs book', use: 'Read the last nineteen years', text: [
          { says: ['“First year. Rope, rice, salt. One forged permit. It was my own. I had filled it in wrongly.”', '“Eighth year. A man declared a grievance. Told him there is no duty on those, if they are for his own use.”', '“Twelfth year. Nothing. Fine weather.”', '“Nineteenth year. Cheese.”'] },
          { says: ['There is a new page. At the top is your name, very straight, and under it what you declared. He has ruled a double line beneath, as one does at the end of a good year.', 'Then he has begun the next page, and written only the date, and left the rest of it free.'], when: [{ did: id('lowcloudLanding', 'declare') }] },
          { says: ['Behind your page a second sheet has been pinned in, rather wet. It is your own form, “In transit”. It came up from Saltgrass in a crab pot.', 'He has not written “Arrived” on it. He has written “No longer with the sender”, and stamped it, once, and quite straight.'], when: [{ used: `${LAND}:lowcloudLanding.declare` }, { chose: `${LAND}:lowcloudLanding.declare`, as: 'heavy' }] },
        ],
      },
      { id: 'quay', name: 'The end of the quay', use: 'Sit down here', text: [{ says: ['The whole tableland hangs over you with cloud along its edge. A thin rain comes down from it which is mostly gone before it arrives.'] }], seat: 'The rope hums when a basket passes, on two notes, and the lower one is the one with people in it.' },
    ],
  },
  {
    id: id('stillrainMonastery'),
    standing: [
      [{ met: 'jue', days: 1 }, { did: id('stillrainMonastery', 'rain') }],
      [{ did: id('stillrainMonastery', 'cistern') }, { met: 'wen', days: 2 }],
      [{ did: id('stillrainMonastery', 'storm') }, { read: 'sutra' }, { read: 'ledger' }],
      [{ did: id('stillrainMonastery', 'upper') }, { met: 'wen', days: 5 }],
    ],
    people: [
      {
        id: 'wen', name: 'Abbot Shi Wen', who: 'He laughs easily, and is never wet.', look: 'monk', offers: [id('stillrainMonastery', 'storm'), id('stillrainMonastery', 'upper')], serves: ['feast'],
        lines: [
          { says: 'You came up through it! What was it like? No, truly. We have it only from above, and I am told that it is quite different.' },
          { says: 'A man came to ask me the meaning of rain. I asked him to go down and stand in it, and he was cross. He came back the next year to be cross again, and he had brought an umbrella for me. I was so happy.', when: [{ met: 'wen', days: 2 }] },
          { says: 'In Cloudsaddle they say that we have our heads in the clouds. I have measured. It is the feet.', when: [{ met: 'wen', days: 3 }] },
          { says: 'You see? Nobody up there. Just the roof, doing its best. I go up and empty the bucket on the days when I feel wise.', when: [{ did: id('stillrainMonastery', 'upper') }] },
        ],
        asks: [
          { id: 'wet', ask: 'How is it that you are never wet?', says: 'I step to one side. Everybody asks, and I always say so, and then they look at one another. It is the only thing I know that I have never been able to teach.', when: [{ met: 'wen', days: 2 }] },
        ],
      },
      {
        id: 'jue', name: 'Brother Jue', who: 'He keeps the gate, the board and the guest house.', look: 'monk', offers: [id('stillrainMonastery', 'rain')], serves: ['bed'],
        lines: [
          { says: 'A guest’s cell has a bed, a blanket and a window. Do not lean out of the window. It is not a rule. It is only the window.' },
          { says: 'Yesterday I had written ‘thread’, and at noon it turned. I had to go out and cross through it in front of everybody.', when: [{ did: id('stillrainMonastery', 'rain') }] },
          { says: 'I left a line free for you on the board. Your sevens are nicer than mine.', when: [{ standing: 2 }] },
        ],
      },
      {
        id: 'mu', name: 'Novice Mu', who: 'He is twelve, and has the cistern.', look: 'monk', offers: [id('stillrainMonastery', 'cistern')],
        lines: [
          { says: 'I have never been rained on. I came up here when I was very small, and it was a dry day. Do not tell the others.' },
          { says: 'I put my own foot next to one of them. Only next to it. Brother Jue says six more years, if I eat.', when: [{ did: id('stillrainMonastery', 'cistern') }] },
          { says: 'I have been rained on. It was one drop, and it was from above the roof, so I did not know whether it counts. I have asked. Brother Jue says that it counts.', when: [{ used: `${LAND}:stillrainMonastery.upper` }] },
          { says: 'Did you know that it starts as snow? All of it? Brother Jue says so. It changes its mind on the way down.', sky: ['snow'] },
        ],
      },
      {
        id: 'sheng', name: 'Brother Ansheng', who: 'He keeps the infirmary.', look: 'monk', serves: ['doctor'],
        lines: [
          { says: 'Put out your tongue. Thank you. Now tell me what you were worrying about on the way up, because that is what I am looking at.' },
          { says: 'Nobody here is ever ill in a storm. The next day they all are. I have learned to put the kettle on in between.', when: [{ met: 'sheng', days: 2 }] },
        ],
        asks: [
          { id: 'pill', ask: 'How do you make your Heart-Calming Pill?', says: 'Two Soul-Calming Orchids, one Snow Lotus, one piece of Frost Jade. The jade goes in first, by itself, so that the others come into a room that is quiet already. Most people keep it for last, because it was dear. Then they wonder why the pill is anxious.' },
          { id: 'calm', ask: 'And if there is no pill?', says: 'Then somebody sits with them. It takes longer, and you cannot sell it. It is the older recipe, though. We only wrote the other one down because nobody had the time.', when: [{ met: 'sheng', days: 2 }] },
          { id: 'lotus', ask: 'Ask what he learned from the lotus', says: 'I have changed the recipe. Where it said ‘one Snow Lotus’, it now says ‘one Snow Lotus, and ask who sat with it’. Half the pills come out better for it. The other half I no longer make.', when: [{ used: 'frostpeak:lotusSteps.bed' }] },
        ],
      },
      {
        id: 'shao', name: 'Old Shao', who: 'He cooks for the house. He is no monk.', look: 'oldMan',
        lines: [
          { says: 'I came up to mend the stove. That was before the abbot was the abbot. It is a very bad stove.' },
          { says: 'They fast on the days without a cloud. There are three of those in a year, and I cook all through them, so that it does not go to their heads.', when: [{ met: 'shao', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'sutra', name: 'The Sutra of the Bucket', use: 'Read from the shelf', text: [{ says: ['“A pupil asked: Master, where does the rain go? The master said: Down. The pupil was disappointed, and wrote it in his book.', 'He was ninety when he found the page again. It had been raining all that day, and there were small children in the yard, standing in it with their mouths open.', 'Under ‘Down’ he wrote: ‘Oh.’”'] }] },
      { id: 'ledger', name: 'Those It Has Fallen On', use: 'Read from the shelf', text: [{ says: ['The monks ask everybody who climbs up from below, and write down what they say.', '“A potter: it came in at the corner that my brother mended.” “A bride: I did not notice. My aunt says that it poured.” “A soldier: we stopped, and so did they. We all stood under the one tree.”', '“A duck: no complaints.” This one is in the abbot’s hand.'] }] },
      { id: 'bell', name: 'The frozen bell', use: 'Look at the bell', text: [{ says: ['There is a finger of ice all the way round it. They do not ring it when a storm is under the house. It answered once, and nobody liked what it said.'] }] },
      { id: 'rail', name: 'The rail in the rain hall', use: 'Sit down at the rail', text: [{ says: ['Where the floor ought to be there is a round of sky. Twenty-six cushions stand about it. Each of them has been worn on the side that faces in.'] }], seat: 'The cloud goes by under your knees, and now and then it has a light on in it.' },
    ],
  },
  {
    id: id('quSilkCourt'),
    standing: [
      [{ met: 'ting', days: 1 }, { read: 'tablets' }],
      [{ did: id('quSilkCourt', 'thread') }],
      [{ did: id('quSilkCourt', 'city') }, { met: 'min', days: 2 }],
      [{ did: id('quSilkCourt', 'loom') }, { met: 'old', days: 4 }],
    ],
    people: [
      {
        id: 'old', name: 'Old Madam Qu', who: 'She is a hundred and forty, and the head of the clan.', look: 'oldWoman', offers: [id('quSilkCourt', 'city')],
        lines: [
          { says: 'Sit. You have been walking fast. I can hear it in your sleeves, they have not finished yet.' },
          { says: 'I hurried once. There was a fire. We lost the roof, and I dropped a cup. I still think about the cup.', when: [{ met: 'old', days: 2 }] },
          { says: 'She talks about nothing but noodles. It has been good for the weaving. Last week one of the girls put a street into a border.', when: [{ did: id('quSilkCourt', 'city') }] },
          { says: 'Come in. No, leave the door, somebody will shut it by and by.', when: [{ standing: 4 }] },
        ],
      },
      {
        id: 'suyin', name: 'Qu Suyin', who: 'She has the first loom.', look: 'townswoman', offers: [id('quSilkCourt', 'loom')],
        lines: [
          { says: 'You are standing in the moon. No, stay there now. If you jump out of it I shall have a jump in the cloth.' },
          { says: 'I make a scarf in one winter. If I made it in half a winter it would only be damp.', when: [{ met: 'suyin', days: 2 }] },
          { says: 'I saw what they ask for it in Cloudsaddle. She told me. I was cross for the whole of a day. Then I put up my price.', when: [{ did: id('quSilkCourt', 'city') }] },
          { says: 'You wear it with the bad place on the outside. So do I. It is the only part that anybody made on purpose.', when: [{ did: id('quSilkCourt', 'loom') }] },
        ],
      },
      {
        id: 'lan', name: 'Qu Lan', who: 'The eldest daughter. She would like to see a city.', look: 'youthFemale',
        lines: [
          { says: 'You are from somewhere! Do not tell me where. Tell me what was next door to it.' },
          { says: 'I have drawn it all out on the back of the thread book. This is the street. Those are the people. I ran out of room for people.', when: [{ chose: id('quSilkCourt', 'city'), as: 'thread' }] },
          { says: 'It is market day today. I am not going. I only like knowing that they are having it.', when: [{ chose: id('quSilkCourt', 'city'), as: 'market' }] },
          { says: 'At the third hour of the night a man comes out and moves a chair, and goes in again. In the whole of that city I am the only one who knows.', when: [{ chose: id('quSilkCourt', 'city'), as: 'night' }] },
        ],
      },
      {
        id: 'ting', name: 'Qu Ting', who: 'He gathers the thread, and sells what they can spare.', look: 'townsman', offers: [id('quSilkCourt', 'thread')],
        lines: [
          { says: 'You found us by the cloth on the needle, did you? She will hang it there. I have told her that it is as good as a sign.' },
          { says: 'The kite people take a hundred skeins a year. They bring some of it back, burnt, and tell us how well it did.', when: [{ met: 'ting', days: 2 }] },
          { says: 'It lay down for you nicely this morning. It does not do that for the kite people. They hum.', when: [{ did: id('quSilkCourt', 'thread') }] },
        ],
      },
      {
        id: 'min', name: 'Qu Min', who: 'She used to weave. She keeps the accounts.', look: 'townswoman',
        lines: [
          { says: 'It was for a wedding, and they wanted it by the full moon. So I was quick. That was eight years ago. I am very quick at sums.' },
          { says: 'It does not hurt. It is as if you went to say a word you have always known, and there was only a place where it used to be.', when: [{ met: 'min', days: 2 }] },
          { says: 'I sat with my hands in my lap this evening, the way she had you do it. The cloth moved. Only a little. I have not told her.', when: [{ did: id('quSilkCourt', 'loom') }, { met: 'min', days: 3 }] },
        ],
        asks: [{ id: 'silk', ask: 'Ask about the thread in the grey silk', says: 'I think about it when I ought to be adding up. It went wrong there, and they wove on, and now it is only the place where it went wrong. I had not known that one was allowed to weave on.', when: [{ used: 'blackwindMarsh:quietLoomHouse.weave' }] }],
      },
    ],
    things: [
      { id: 'tablets', name: 'The clan’s tablets', use: 'Read the tablets', text: [{ says: ['Each ancestor has a tablet, and on it what they made. “Qu Baishan, forty scarves and a curtain.” “Qu Yao, a sail. It was too good, and did not come back.”', 'One has only a name, and after it: “She was in a hurry.” The cup of tea in front of it is fresh.'] }] },
      { id: 'platform', name: 'The watch platform', use: 'Look out to the west', text: [{ says: ['Needles, and cloud between them, and very far off one roof with the sun on it. The boards are worn at this corner and nowhere else.'] }, { says: ['One roof with the sun on it. Somebody has scratched an arrow in the rail to point at it, and under the arrow, small: “noodles”.'], when: [{ did: id('quSilkCourt', 'city') }] }] },
      { id: 'hall', name: 'The loom hall', use: 'Sit down by the wall', text: [{ says: ['Five looms, and a sound as of somebody turning over in bed. Nobody looks up. They will, when it is a good place to stop.'] }], seat: 'At night the moon comes in along the thread, and you can watch it being used.' },
    ],
  },
  {
    id: id('manOnTheLastStep'),
    people: [
      {
        id: 'man', name: 'The Man on the Last Step', who: 'He sits one step below the top.', look: 'oldMan', offers: [id('manOnTheLastStep', 'nothing')], serves: ['master'], opens: LAND,
        lines: [
          { says: 'Mind the edge. People look at me, and then they look at the top. Nobody looks at the edge.' },
          { says: 'You again. Your breath got here a little before you did. Let it sit down first.', when: [{ met: 'man', days: 2 }] },
          { says: 'The light is at its best just now. I say so every evening, and I have not been wrong yet.', hours: [17, 20] },
          { says: 'Sit. It is turned to the side that you like.', when: [{ did: id('manOnTheLastStep', 'nothing') }] },
          { says: 'An old woman on a needle has sent me word that I am in front of a star. So I lean a little to the left. You would not believe how tiring that is.', when: [{ did: id('starNeedle', 'missing') }] },
        ],
        asks: [
          { id: 'tea', ask: 'Where do you get your tea?', says: 'At the foot of the stair they give every climber a cup of it. Some are too frightened to drink. The apes bring those up to me. They spill less than you would think.' },
          { id: 'nineteen', ask: 'Ask about the nineteen', says: 'I heard them the whole way up. It took them sixty-one years, and they talked about doorsteps. Hardly anybody has come by since who talked about something that he could do. When I hear a chisel, I still lift my feet a little.', when: [{ used: `${LAND}:stairThatGoesDown.tablet` }] },
        ],
      },
    ],
    things: [
      { id: 'step', name: 'The last step', use: 'Look at the last step', text: [{ says: ['It is worn in the middle, like all the others. Close beside him there is a piece as wide as a hand that has never been trodden on, and its edge is as sharp as on the day that it was cut.', 'People go round him.'] }, { says: ['Beside him the edge of it is as sharp as on the day that it was cut. Now that you know where to look, there are two hollows in the rock under his step, side by side. Somebody had begun to cut there, and then asked him to lift his feet.'], when: [{ did: id('stairThatGoesDown', 'tablet') }] }] },
      { id: 'cushion', name: 'The step below his', use: 'Sit down', text: [{ says: ['Everybody who ever sat here was looking up. The stone has gone that way.'] }], seat: 'He does not say anything. He is very good at it.' },
    ],
  },
  {
    id: id('secondCup'),
    people: [
      {
        id: 'hui', name: 'Host Hui', who: 'He keeps the inn. He has failed the climb twice.', look: 'host', serves: ['restaurant', 'bed'], offers: [id('secondCup', 'snow')],
        lines: [
          { says: 'Up or down? If it is down, sit by the stove. If it is up, sit by the stove as well, but look at it properly.' },
          { says: 'The first cup is at the foot of the stair, and the monks give it to anybody. This is the second. You have to have come back for it.', when: [{ met: 'hui', days: 2 }] },
          { says: 'Hear that? No. Neither do I. That is what I do not like about it.', sky: ['snow'] },
          { says: 'I might go up again, you know. I say so every spring. By the time that I have found somebody to mind the stove it is autumn.', when: [{ did: id('secondCup', 'wall') }] },
        ],
      },
      {
        id: 'bao', name: 'Cook Bao', who: 'He has lived under that stair all his life, and never tried it.', look: 'townsman',
        lines: [
          { says: 'People come in here and tell me about it. I listen. Then I ask them what they had to eat up there, and that is the end of that.' },
          { says: 'Somebody asked me whether I was afraid. I had nine pots on. I said: come back when I have eight.', when: [{ met: 'bao', days: 2 }] },
        ],
      },
      {
        id: 'ge', name: 'Old Ge', who: 'He pours the tea, and wipes the board.', look: 'teaMaster', serves: ['teahouse'], offers: [id('secondCup', 'pour'), id('secondCup', 'wall')],
        lines: [
          { says: 'It is pine needles, nothing more. You will think there is something else in it. That is how far you have walked.' },
          { says: 'You did not ask him. He asked me who you were. He has not asked me anything in four days, and I give him the tea.', when: [{ did: id('secondCup', 'pour') }] },
          { says: 'Four people have read your line and gone up. Three of them read it again on the way back, and nodded.', when: [{ did: id('secondCup', 'wall') }, { met: 'ge', days: 3 }] },
        ],
      },
      {
        id: 'guest', name: 'The man by the window', who: 'He came down four days ago.', look: 'townsman',
        lines: [
          { says: 'He looks at you, and at the empty chair, and then out of the window again. It has begun to be a very interesting window.' },
          { says: 'I wrote to my brother about the tile. He says that there is no tile off. So now I shall have to go home and look.', when: [{ did: id('secondCup', 'pour') }] },
        ],
      },
      {
        id: 'luo', name: 'Luo Shan', who: 'He has one arm in a sling.', look: 'townsman',
        lines: [
          { says: 'You bounce more than you would expect. The apes seemed quite surprised.' },
          { says: 'She sent me a letter, the lady I let pass. From the top. It says ‘Thank you’. There was room for more.', when: [{ met: 'luo', days: 3 }] },
        ],
        asks: [{ id: 'apes', ask: 'Ask what he thinks of the apes now', says: 'I am going up that way again as soon as the arm is out of this. I shall take them pears. Bruised ones, was it? I have bruises enough for all of us. I may just take myself.', when: [{ used: `${LAND}:apesWinery.fruit` }] }],
      },
      {
        id: 'pu', name: 'Brother Pu', who: 'He is going up tomorrow.', look: 'monk',
        lines: [
          { says: 'I go tomorrow. I am all packed. I only sat down to tie my shoe.' },
          { says: 'Tomorrow, without fail. My shoes are not quite dry.', when: [{ met: 'pu', days: 2 }] },
          { says: 'Do you know, I have heard everybody’s way up this stair by now. I could draw it for you. I do sometimes think that I must have been.', when: [{ met: 'pu', days: 4 }] },
        ],
      },
    ],
    things: [
      {
        id: 'board', name: 'The board over the counter', use: 'Read the board', text: [
          { says: ['One line, half wiped: “Wear the other pair.” Nobody remembers now who wrote it, or which pair.'] },
          { says: ['“The Keeper remembers you.” It is written large enough to be read from the door. Somebody has added, much smaller: “He asked after Hui.”'], when: [{ chose: id('secondCup', 'wall'), as: 'keeper' }] },
          { says: ['“Do not be slow where there are apes.” Under it is a small drawing of a man letting a lady pass.'], when: [{ chose: id('secondCup', 'wall'), as: 'apes' }] },
          { says: ['“Hold on when the light is below.” The chalk has been gone over since, more than once, and not by the same person.'], when: [{ chose: id('secondCup', 'wall'), as: 'light' }] },
        ],
      },
      { id: 'platform', name: 'The view platform', use: 'Look back at the stair', text: [{ says: ['From here it is a scratch on the sky. You can cover all of it with one finger, and there is not a guest at the inn who has not done that.'] }], seat: 'The road from Frostpeak comes up on one side and the stair goes up on the other. In between is a bench.' },
    ],
  },
  {
    id: id('dewGarden'),
    people: [
      {
        id: 'da', name: 'Ou Da', who: 'The elder brother. He hangs his nets loose.', look: 'townsman', offers: [id('dewGarden', 'nets')],
        lines: [
          { says: 'There is not a stream in this land, or a pond, or a puddle that stays. So we ask the cloud. You would be surprised how few people have thought of asking.' },
          { says: 'He hangs them tight because our father did. Our father hung them tight because he had short arms.', when: [{ met: 'da', days: 2 }] },
        ],
      },
      {
        id: 'er', name: 'Ou Er', who: 'The younger brother. He hangs his nets tight.', look: 'townsman', offers: [id('dewGarden', 'buckets')],
        lines: [
          { says: 'Careful of that one, it is full. They look the same. It is a matter of how it does not move.' },
          { says: 'Do you know what they do with it in Cloudsaddle? They boil it. I went once and saw, and I came straight home.', when: [{ did: id('dewGarden', 'buckets') }] },
          { says: 'A jar and a half again. The jar was mine.', when: [{ did: id('dewGarden', 'nets') }], hours: [4, 12] },
        ],
      },
      {
        id: 'yun', name: 'Yunniang', who: 'She married Ou Da’s son, and can tell the hour a cup was caught.', look: 'townswoman', offers: [id('dewGarden', 'hour')],
        lines: [
          { says: 'Have a cup. That is about four in the morning. I was up, so I may as well know.' },
          { says: 'My husband went to see the stair, and he is still seeing it. I keep one cup from the evening he left. I do not drink it. I only like to know that I could.', when: [{ met: 'yun', days: 2 }] },
          { says: 'You tasted the bell in it. I have lived with those two for six years, and neither of them has ever tasted the bell. They hear it. That is not the same.', when: [{ did: id('dewGarden', 'hour') }] },
        ],
      },
    ],
    things: [
      { id: 'jars', name: 'The jars in the shed', use: 'Read the labels', text: [{ says: ['Every jar has its hour on it. “Dusk, clear.” “Midnight, frost.” “Dawn, geese going over.” One says only “Quarrel”, and is kept at the back, for vinegar.'] }] },
      { id: 'nets', name: 'Under the nets', use: 'Sit down under the nets', text: [{ says: ['Forty nets in rows, as grey as the air. A pilgrim once hung his shirt on one to dry. The brothers still bring it up, and it is the only thing that they bring up together.'] }], seat: 'At first light every knot has a drop on it, and all the drops have the same small sun in them.' },
    ],
  },
  {
    id: id('oldCloudsaddle'),
    people: [],
    things: [
      { id: 'cistern', name: 'The dry cistern', use: 'Look down into it', offers: [id('oldCloudsaddle', 'marks')], text: [{ says: ['Steps go down round the inside of it. It is as deep as a house, and as dry as a cupboard. A swallow has built halfway down, where the water used to be.'] }, { says: ['Cold air comes up out of it. You know now where it went. Down on the bottom you left a clean patch, in the shape of an ear.'], when: [{ did: id('oldCloudsaddle', 'marks') }] }] },
      { id: 'board', name: 'The school board', use: 'Look at the lesson', offers: [id('oldCloudsaddle', 'sum')], text: [{ says: ['Nine small desks, and a big one. The last lesson is still on the board. There is chalk in the tray, worn down to a pebble, and there are finger marks all round it.'] }, { says: ['Twenty-four. You could wipe it off. You leave it, in case somebody wants to check it.'], when: [{ did: id('oldCloudsaddle', 'sum') }] }] },
      { id: 'doors', name: 'Sixteen doors', use: 'Look at the doors', offers: [id('oldCloudsaddle', 'door')], text: [{ says: ['Sixteen houses round a square, and boards across every door. Grass has come up through the step of each of them, and at none has it ever been trodden down again.'] }, { says: ['You count the nails as you go by, sixteen times four. He must have carried them in his mouth.'], when: [{ did: id('oldCloudsaddle', 'door') }] }] },
      { id: 'square', name: 'The well stone', use: 'Sit down on it', text: [{ says: ['Somebody has scratched a hopping game on the paving beside it. It goes up to nine, and there is no tenth square.'] }], seat: 'It is so quiet that you catch yourself waiting for a door.' },
    ],
  },
  {
    id: id('needleRoost'),
    people: [],
    things: [
      { id: 'lookout', name: 'The lookout', use: 'Let him look at you', offers: [id('needleRoost', 'slow'), id('needleRoost', 'bow')], text: [{ says: ['A crane as tall as you are, on one leg, on the lowest of the needles. He is looking at your hands. People at the Ledges have had things in theirs.'] }, { says: ['He looks at your hands for a shorter time than before. Then he looks at them again, in case.'], when: [{ did: id('needleRoost', 'slow') }] }, { says: ['He opens one eye, and shuts it again. It is only you.'], when: [{ did: id('needleRoost', 'bow') }] }] },
      { id: 'edge', name: 'The nursery ledge', use: 'Look up at the ledge', offers: [id('needleRoost', 'flight')], text: [{ says: ['Grey heads in a row along the ledge, all looking down, and a white one behind them, looking at how far out they are standing.'] }, { says: ['The ledge is empty but for down, and one old nest that somebody has begun to tidy for next year.'], when: [{ did: id('needleRoost', 'flight') }] }] },
      { id: 'foot', name: 'The foot of the tallest needle', use: 'Sit down here', text: [{ says: ['No wind comes in here, though you can hear it going round and round outside, looking for the way.'] }], seat: 'High up sixty birds turn over in their sleep, one after the other, all the way round the ring.' },
    ],
  },
  {
    id: id('apesWinery'),
    people: [],
    things: [
      { id: 'keeper', name: 'The vat keeper', use: 'Stand in front of him', offers: [id('apesWinery', 'fruit'), id('apesWinery', 'pears')], text: [{ says: ['An old grey ape with purple hands. He shuts one eye, to see fewer of you, and smells your sleeve. Then he points at the row of vats, and at your feet, and shakes his head.'] }, { says: ['He knows you by the sleeve. He moves over by about half an ape.'], when: [{ did: id('apesWinery', 'fruit') }] }, { says: ['He has a stick with nine notches cut in it. He holds it up beside your face, and looks from one to the other, and nods.'], when: [{ did: id('apesWinery', 'pears') }] }] },
      { id: 'vats', name: 'The eight vats', use: 'Look into the vats', offers: [id('apesWinery', 'tread')], text: [{ says: ['Stone, and older than the farms. The first one hisses, the second mutters, and by the eighth they are only humming, as people do when they have stopped listening to the tune.'] }] },
      { id: 'ninth', name: 'The ninth vat', use: 'Sit down beside it', text: [{ says: ['The lid is off. He took it off while you were looking at something else, and he is looking at something else himself.', 'There is no smell of pears. It smells of the whole of one particular autumn, and you were not there, and you miss it.'] }], seat: 'You sit with your back to the warm stone. He is on the other side of it, doing the same.', hidden: { until: [{ did: id('apesWinery', 'tread') }, { did: id('apesWinery', 'pears') }], hint: 'The ninth vat has a lid on it, and he is sitting on the lid.' } },
      { id: 'swing', name: 'The rope swing', use: 'Look at the swing', text: [{ says: ['It goes out over the first vat. That is either a mistake or the whole idea.'] }] },
    ],
    changed: [
      { id: 'pickedPears', when: [{ chose: id('apesWinery', 'pears'), as: 'beam' }] },
      { id: 'jarOnLadder', when: [{ chose: id('apesWinery', 'pears'), as: 'jar' }] },
    ],
  },
  {
    id: id('leopardsThreeDoors'),
    people: [],
    things: [
      { id: 'field', name: 'The field of stones', use: 'Look about you', offers: [id('leopardsThreeDoors', 'signs'), id('leopardsThreeDoors', 'door')], text: [{ says: ['Grey stones, and three dark places among them. The shepherds from Seaward go round by the other road, and leave a sheep’s length between themselves and any rock that is the wrong shape.'] }, { says: ['The same stones. You go over them one at a time now, and you do it from the far end, because that is where you would be if you were she.'], when: [{ did: id('leopardsThreeDoors', 'signs') }] }] },
      { id: 'tally', name: 'A row of pebbles', use: 'Look at the pebbles', text: [{ says: ['On a ledge above the field lie a great many pebbles in a row, a paw’s width apart. A little to one side is a place that has been cleared for another row. There is nothing in it.'] }, { says: ['The long row, and beside it one pebble. It is a white one. She must have gone some way for it.'], when: [{ did: id('leopardsThreeDoors', 'door') }] }] },
      { id: 'den', name: 'The den in the hollow', use: 'Look inside', offers: [id('leopardsThreeDoors', 'third')], text: [{ says: ['Sand, and then dark. It smells of cold fur, and very slightly of you.'] }], seat: 'It is black at the back of it, and the black is comfortable, and not entirely empty.' },
    ],
  },
  {
    id: id('nineGaps'),
    people: [
      {
        id: 'shuo', name: 'Instructor Shuo', who: 'He has fallen off all nine.', look: 'discipleMale', offers: [id('nineGaps', 'straw'), id('nineGaps', 'six'), id('nineGaps', 'nine')],
        lines: [
          { says: 'There are three pagodas in this land without a bridge. The people who built them were either very good or had not finished. Until you know which, you had better practise here.' },
          { says: 'Everybody falls. It is what they do on the way down that I can teach.', when: [{ met: 'shuo', days: 2 }] },
          { says: 'I fell off the seventh again this morning. I went up to look at it, so that I could tell you why. I still do not know. It was beautiful.', when: [{ did: id('nineGaps', 'straw') }] },
          { says: 'I moved your ribbon a hand to the left. That is where you were. You had tied it to where you thought you were. Everybody does that as well.', when: [{ did: id('nineGaps', 'nine') }] },
        ],
        asks: [
          { id: 'first', ask: 'How did you learn it?', says: 'From a man who had never fallen. He was wonderful to watch. In three years he could not tell me one useful thing. So I thought: when I have a school, I shall begin with the falling.' },
          { id: 'kite', ask: 'Ask about the Kite Rider', says: 'He has written! It is mostly about a cloud. At the end he asks what I do about the seventh. I wrote back, ‘I fall off it.’ He has sent me a drawing of how he would fall off it, and it is much better than my way.', when: [{ used: 'frostpeak:kiteJump.line' }] },
        ],
      },
    ],
    things: [
      { id: 'board', name: 'The board of ribbons', use: 'Read the board', text: [{ says: ['One nail for everyone who has flown all nine. There are twenty-two. Beside the board hangs a much longer list, with the title “Nearly”, and it has been written with more affection.'] }, { says: ['There are twenty-three nails. You are on the other list as well, twice.'], when: [{ did: id('nineGaps', 'nine') }] }] },
      { id: 'ninth', name: 'The ninth flag', use: 'Sit down, looking first', text: [{ says: ['The stone is flat, and there is just enough of it. Somebody has carved a chair in outline, where one would be so welcome, and crossed it out.'] }], seat: 'The wind that comes through the last gap has been through all the others first, and is in good order by now.' },
    ],
  },
  {
    id: id('starNeedle'),
    people: [
      {
        id: 'yin', name: 'Watcher Yin', who: 'She draws the stars, and sleeps by day.', look: 'oldWoman', hours: [18, 6], offers: [id('starNeedle', 'ring'), id('starNeedle', 'missing')],
        lines: [
          { says: 'If you have brought a lantern, blow it out. If you have brought a question, wait until it is properly dark.' },
          { says: 'The moon again. It has been in front of my work for half of every month since I was a girl, and I have never had an apology.', when: [{ met: 'yin', days: 2 }] },
          { says: 'Snow. So they have drawn the curtain. Sit down. I shall tell you what is behind it, and you will have to believe me.', sky: ['snow'] },
          { says: 'He leans to the left now, that man of yours. I have had the third star four nights running. I have sent him a pear.', when: [{ did: id('starNeedle', 'missing') }] },
        ],
        asks: [
          { id: 'ladder', ask: 'Why does the ladder stop halfway?', says: 'I sawed off the lower half. A man had come up it to ask me whether he should marry. I told him to go down and ask her.' },
          { id: 'star', ask: 'What do the stars say about me?', says: 'That you are standing on an old woman’s roof in the middle of the night. They are very accurate. People come for the rest of it, and that is only their own voices with a good echo.', when: [{ met: 'yin', days: 2 }] },
          { id: 'nine', ask: 'Does the Nine Star Pavilion want these?', says: 'They write every spring. They call me ‘honoured colleague’ and ask for copies. They have a hundred people down there, and a machine. I have two eyes and no cloud. I send them last year’s.', when: [{ did: id('starNeedle', 'ring') }] },
          { id: 'pair', ask: 'Ask about the man on the stair', says: 'From here he is one dot. Since you brought me that pip I draw him as two, very close together, and the second one is not always there. We have a sign for stars that do that. I had never had to use it for a person.', when: [{ used: `${LAND}:manOnTheLastStep.nothing` }] },
        ],
      },
    ],
    things: [
      { id: 'chart', name: 'This autumn’s chart', use: 'Read the chart', text: [{ says: ['The northern sky, in brown ink: the Dipper, the Ox, the Girl, Emptiness, the Rooftop, the Encampment, the Wall. Each of them has a remark beside it. The Ox: “Slow, but one always knows where one is.” Emptiness: “Two stars. More than you would expect.”', 'At the Rooftop there are two dots, a clean space, and the ring of a cup where she has sat and looked at it.'] }, { says: ['The northern sky, in brown ink. At the Rooftop there is something where the third dot should be, and it has had more care than all the rest of the page.', 'In the margin is a very small man, sitting down.'], when: [{ did: id('starNeedle', 'missing') }] }] },
      { id: 'note', name: 'A note on the door', use: 'Read the note', text: [{ says: ['“Day. Go away.” And under it, in the same hand, but later: “If you have flown all this way, there is soup. Do not wake me to say thank you.”'] }] },
      { id: 'roof', name: 'The edge of the roof', use: 'Sit down here', text: [{ says: ['Every lamp in the land is below you, and there are not many. You could put them all out by holding up your thumb.'] }], seat: 'You look up until your neck gives out, and then you lie down on your back and go on.' },
    ],
  },
  {
    id: id('cloudfall'),
    people: [
      {
        id: 'zhen', name: 'Granny Zhen', who: 'She walks up from Seaward when her knees tell her to.', look: 'oldWoman', comes: { oneIn: 3 }, hours: [14, 21],
        lines: [
          { says: 'My knees say today. My knees are right one time in three, and that is better than the priest.' },
          { says: 'I bring a stool now. I used to stand for it, out of respect, and then all that I could think about was my feet.', when: [{ met: 'zhen', days: 2 }] },
          { says: 'You went in! You have it on your eyebrows. Do not wipe it off, let them see it in Seaward.', when: [{ did: id('cloudfall', 'stand') }] },
        ],
      },
      {
        id: 'bo', name: 'Uncle Bo', who: 'He has come with her for thirty years.', look: 'oldMan', comes: { oneIn: 3, with: 'zhen' }, hours: [14, 21],
        lines: [
          { says: 'It is the quiet that gets me. You see all that go over, and you wait for the crash, and it is never delivered.' },
          { says: 'On a dry day we sit here just the same, and she tells me where it would be.', when: [{ met: 'bo', days: 2 }] },
        ],
      },
      {
        id: 'cai', name: 'Uncle Cai', who: 'He is from Saltgrass, and had only ever seen it from underneath.', look: 'oldMan', comes: { oneIn: 3, with: 'zhen' }, hours: [14, 21],
        lines: [
          { says: 'From below it is rain that never lands. We hang out the washing under it. I came up to see who was doing that, and it turns out that nobody is.' },
          { says: 'That is Tuo’s float you have there. He has been telling people that a whale had it. I should not say anything, if I were you.', when: [{ did: id('cloudfall', 'ledge') }] },
        ],
      },
    ],
    things: [
      { id: 'stone', name: 'The flat stone', use: 'Sit down on it', offers: [id('cloudfall', 'stand')], text: [{ says: ['One flat stone, three hundred metres of edge, and the sea somewhere under it. Someone has scratched marks on the stone, a few for every year: the days on which it came, and beside those, much closer together, the days on which they did.'] }], seat: 'When the cloud is full you sit on the bank of it. When it is not, you sit where the bank would be.' },
      { id: 'edge', name: 'The edge', use: 'Look over', offers: [id('cloudfall', 'ledge')], text: [{ says: ['Wet rock, going down for longer than you care to look at it. A long way below somebody has washing out, and is looking up at you with a hand over her eyes. Neither of you waves. You have not been introduced.'] }, { says: ['Wet rock, going down for longer than you care to look at it. A long way below, somebody has washing out, and among the shirts there is a sheet of paper on the line, with a peg at each corner. She has seen you looking. This time she waves.'], when: [{ used: `${LAND}:lowcloudLanding.declare` }, { chose: `${LAND}:lowcloudLanding.declare`, as: 'heavy' }] }] },
    ],
  },
  {
    id: id('fieldOfEmptyRobes'),
    people: [
      {
        id: 'ying', name: 'Ying Suyi', who: 'She mends the robes.', look: 'townswoman', offers: [id('fieldOfEmptyRobes', 'mend'), id('fieldOfEmptyRobes', 'hems'), id('fieldOfEmptyRobes', 'walker')],
        lines: [
          { says: 'Good day. They do that when somebody comes. Go along the rows, and not between, or they get tangled.' },
          { says: 'I was a tailor in Cloudsaddle. I made that brown one. He paid for it, and went up, and it came back. I thought that I had better see to it.', when: [{ met: 'ying', days: 2 }] },
          { says: 'A few of them are not quite empty. I do not make anything of it. I warm the needle first.', when: [{ did: id('fieldOfEmptyRobes', 'mend') }] },
          { says: 'He is no trouble. He was the first morning, a little, until I had moved him to where he can see the road.', when: [{ did: id('fieldOfEmptyRobes', 'walker') }] },
        ],
        asks: [
          { id: 'bodies', ask: 'What happened to the rest of them?', says: 'You would have to ask up there. What comes down is a robe, and it comes down slowly, and it is warm when I pick it up. That is all I know, and I have been careful not to know more.' },
        ],
      },
    ],
    things: [
      { id: 'rows', name: 'Ninety poles', use: 'Walk along the rows', text: [{ says: ['Ninety poles and eighty-nine robes, all facing the stair. When the wind drops they hang down together, like people who have been told to sit.'] }, { says: ['Ninety poles and ninety robes. The blue one is a little newer than the rest, or only a little better looked after.'], when: [{ did: id('fieldOfEmptyRobes', 'walker') }] }] },
      { id: 'bench', name: 'The mender’s bench', use: 'Sit down among them', text: [{ says: ['Nine colours of grey thread on a board, and a tenth peg that says “blue, for him”.'] }], seat: 'They were all in a great hurry once. It is very restful, now, to sit with them.' },
    ],
    changed: [{ id: 'blueRobe', when: [{ did: id('fieldOfEmptyRobes', 'walker') }] }],
  },
  {
    id: id('stairThatGoesDown'),
    people: [],
    things: [
      { id: 'brooms', name: 'Three brooms', use: 'Look at the brooms', offers: [id('stairThatGoesDown', 'broom')], text: [{ says: ['There is not a leaf on the steps. The brooms lean at the top of the stair, and the wet has not dried out of the newest.', 'So this is where they are.'] }, { says: ['Four brooms. Yours has been cut down by the width of a hand, to suit somebody.'], when: [{ did: id('stairThatGoesDown', 'broom') }] }] },
      { id: 'first', name: 'The first step down', use: 'Look down the stair', offers: [id('stairThatGoesDown', 'count')], text: [{ says: ['It goes down the outer face of the land, with the sea under it. The steps are not all of one height. In all that empty country behind you there is nobody to ask what it is for.'] }, { says: ['Forty steps, and you know now where the other one is kept.'], when: [{ did: id('stairThatGoesDown', 'count') }] }] },
      { id: 'tablet', name: 'The tablet on the landing', use: 'Read the tablet', offers: [id('stairThatGoesDown', 'tablet')], text: [{ says: ['A plain slab with square letters. The stair is swept all round it, and the letters have been cleaned out with something small, like a straw.'] }], hidden: { until: [{ did: id('stairThatGoesDown', 'count') }], hint: 'A landing, and nothing on it. It is very well swept, for nothing.' } },
      { id: 'landing', name: 'The landing', use: 'Sit down here', text: [{ says: ['A square of stone, with a wall on one side and no rail on the other. It has been swept this morning.'] }], seat: 'You have your back against the wall. After a look over the side you pull your feet in as well.' },
      { id: 'door', name: 'The door', use: 'Look at the door', text: [{ says: ['Stone, without a handle or a hinge. There is dust on this side of it, a finger thick, and they have swept up to the very edge of the dust and left it alone.', 'You bend down. No dust has come out from under it. It is quite clean in there. It does not open.'] }] },
    ],
  },
  {
    id: id('porterWithTheStove'),
    people: [
      {
        id: 'kuan', name: 'Porter Kuan', who: 'He carries a lit stove on his back.', look: 'porter', comes: { oneIn: 2 }, offers: [id('porterWithTheStove', 'watch'), id('porterWithTheStove', 'supper')],
        lines: [
          { says: 'Come round to the back, that is where it is warm. Everybody thinks that they can see the pavilion from here. It is four hours. It only looks polite.' },
          { says: 'I slept, you know. All the way through. I dreamed that I was carrying it, but still.', when: [{ did: id('porterWithTheStove', 'watch') }] },
          { says: 'I have thought of that supper since. I have gone past two inns thinking of it.', when: [{ did: id('porterWithTheStove', 'supper') }] },
          { says: 'It likes snow. It thinks that it is winning.', sky: ['snow'] },
        ],
        asks: [
          { id: 'why', ask: 'Why do you not let it go out?', says: 'It was my mother’s kitchen. When we sold the house the buyer wanted the stove in the price, and I said very well, and took out the fire. Then I needed something to keep it in.' },
          { id: 'once', ask: 'Has it ever gone out?', says: 'Once, by this rock, in sleet. But I had given a light to a widow in Pinegate the winter before, for her lamp. So I walked back there, and she let me have it again. She had kept it very nicely.', when: [{ did: id('porterWithTheStove', 'watch') }] },
        ],
      },
    ],
    things: [],
  },
  {
    id: id('undercliff'),
    people: [
      {
        id: 'cao', name: 'Rope Master Cao', who: 'He has the goods rope, and all that hangs on it.', look: 'porter',
        lines: [
          { says: 'Down comes ore, up goes everything else. If it has a handle it is freight. If it has a face it sits still and does not help.' },
          { says: 'I go over the rope every night with my bare hands, from one end to the other. In all my time I have found four things in it. Three of them were bees.', hours: [18, 24] },
          { says: 'You did not hold on to the sides. Most people do, and then I have to bend the basket straight again. You can go up any time.', when: [{ did: id('undercliff', 'bag') }] },
        ],
      },
      {
        id: 'ruan', name: 'Deaf Ruan', who: 'He sorts the ore by its ring.', look: 'townsman', offers: [id('undercliff', 'ore')],
        lines: [
          { says: 'THIS SIDE. The other one is for looks.' },
          { says: 'I hear less every year, and I am never wrong. What does that tell you about people who can hear?', when: [{ did: id('undercliff', 'ore') }] },
          { says: 'You I can hear. You do not say very much. It carries.', when: [{ met: 'ruan', days: 3 }] },
        ],
      },
      {
        id: 'hua', name: 'Granny Hua', who: 'The midwife, for up there and for down here.', look: 'townswoman', offers: [id('undercliff', 'bag')], serves: ['doctor'],
        lines: [
          { says: 'I do elbows as well. It is all the same work. Something is stuck, and there is a husband in the doorway.' },
          { says: 'Half of this town came out of that bag, as far as they know. They are always very polite to it.', when: [{ did: id('undercliff', 'bag') }] },
          { says: 'They have called her Rope. I told them that they might like to sleep on it. They slept on it. She is called Little Rope.', when: [{ did: id('undercliff', 'bag') }, { met: 'hua', days: 3 }] },
        ],
      },
      {
        id: 'fei', name: 'Teacher Fei', who: 'He has the school, and the book of the crafts union.', look: 'scholar', offers: [id('undercliff', 'lesson'), id('undercliff', 'overdue')], serves: ['union'],
        lines: [
          { says: 'GOOD MORNING. I beg your pardon. Good morning. One forgets to stop.' },
          { says: 'There is an examination question this year about a queen in a chest. I did not set it. They did, and I am looking forward to the answers.', when: [{ chose: id('undercliff', 'lesson'), as: 'back' }] },
          { says: 'I have forty pages left. I have had forty pages left for eleven years. It is a very good book, and once I have read them it will be over.', when: [{ did: id('undercliff', 'overdue') }] },
        ],
        asks: [{ id: 'pages', ask: 'Ask about his last forty pages', says: 'I have read one of them. Nothing fell down. So there are thirty-nine. I thought that I would take one every spring, on a fine day, with the door open.', when: [{ used: 'kunlun:ropeBasketLibrary.second' }] }],
      },
      {
        id: 'lu', name: 'Host Lu', who: 'He keeps the inn by the ropeyard.', look: 'host', serves: ['restaurant', 'bed'],
        lines: [
          { says: 'There is a room on the street side, and there is a room on the side where the wheel is. I sleep on the side where the wheel is. I have not slept since the autumn. Take the street.' },
          { says: 'There is a hen in the kitchen who came down in a basket by herself. She had been charged for. I have not liked to do anything about it.', when: [{ met: 'lu', days: 2 }] },
        ],
      },
      {
        id: 'xie', name: 'Old Xie', who: 'He has the teahouse.', look: 'teaMaster', serves: ['teahouse'],
        lines: [
          { says: 'Sit where you like. The ropemen sit on the left, the sorters on the right, and whoever is in the middle hears both sides of it.' },
          { says: 'You will want to know what comes over the cliff after dark. So does everybody. They stop talking when I come round with the pot. So I have to go by what they were saying when I was at the next table.', hours: [19, 24] },
          { says: 'You have sat in the middle again. I notice that sort of thing. The left side and the right side get what is in the pot, and the middle gets a fresh one.', when: [{ met: 'xie', days: 3 }] },
        ],
      },
      {
        id: 'nan', name: 'Nan Ying', who: 'She sells rope, and what people buy when they came for rope.', look: 'stallholder', serves: ['market'],
        lines: [
          { says: 'Rope? The grey or the brown? Take the grey. The brown is cheaper, my cousin makes the brown, I would not hang a ham from it. And gloves. Look at your hands! You want gloves. And a hook. Nobody ever thinks of the hook, and then they come back for the hook.' },
          { says: 'Up at Ramstone the wind takes everything that they do not nail down. Then it drops it here. I sell a good many of them their own hats.', when: [{ met: 'nan', days: 2 }] },
        ],
      },
      {
        id: 'lei', name: 'Guard Lei', who: 'He minds the notice board.', look: 'guard', serves: ['board'],
        lines: [
          { says: 'Read it from the top. The ones at the bottom have been up since the spring, and I have had to pin them twice. If you took one of those I should be obliged to you.' },
          { says: 'In my second week here a wardrobe came down. It landed on its feet, with the doors shut. I wrote to Ramstone, and Ramstone wrote that they were not short of one. So I keep my coat in it.', when: [{ met: 'lei', days: 2 }] },
        ],
      },
      {
        id: 'shitou', name: 'Shitou', who: 'He sits in the back row.', look: 'childBoy',
        lines: [
          { says: 'Did you know that the grey diver hides in the chest? It is geography.' },
          { says: 'I am the teacher now on the days when it is windy. That is all of them. We are doing the queen’s relations.', when: [{ chose: id('undercliff', 'lesson'), as: 'back' }] },
          { says: 'It is a river. I knew that it was a river. I liked it better when it was in the chest.', when: [{ chose: id('undercliff', 'lesson'), as: 'chalk' }] },
          { says: 'It is so quiet in there that you can hear yourself not knowing the answer.', when: [{ chose: id('undercliff', 'lesson'), as: 'inside' }] },
        ],
      },
    ],
    things: [
      { id: 'rope', name: 'The goods rope', use: 'Look up it', text: [{ says: ['It goes up the cliff until it is a hair, and then you only have their word for it. The wind that sweeps the top of Kunlun never comes down here. You stand in the warm, among bees, and watch the baskets lean.'] }] },
      { id: 'shrine', name: 'The wind shrine', use: 'Look at the offerings', text: [{ says: ['They thank the wind here for staying where it is. In the bowl are a hat, a child’s kite and half a letter, all of which it sent down itself.'] }] },
    ],
  },
  {
    id: id('sunkenStream'),
    people: [
      {
        id: 'dai', name: 'Dai Ming', who: 'He fishes on the third bend, in the dark.', look: 'fisherman', offers: [id('sunkenStream', 'touch'), id('sunkenStream', 'fall')],
        lines: [
          { says: 'Good evening. Sit to the left of my voice. The other left.' },
          { says: 'You have cut your hair, or you have been worried. Something about you is a different size.', when: [{ met: 'dai', days: 2 }] },
          { says: 'You have been round there. Do not tell me what it looks like. Tell me how it sounds, from the far side.', when: [{ did: id('sunkenStream', 'fall') }] },
        ],
        asks: [
          { id: 'lamp', ask: 'Why do you not light the lamp?', says: 'I did, my first year. They all came to look at it, every fish in the river, and stayed until it went out. They had such a bad week afterwards. I had never been so ashamed.' },
          { id: 'night', ask: 'Does anybody else come through here?', says: 'Sometimes, late. Something heavy, and somebody who breathes through his mouth. I have never seen them. I tell everybody that who asks me, and it is perfectly true.', when: [{ met: 'dai', days: 2 }] },
        ],
      },
    ],
    things: [
      { id: 'bank', name: 'The hole under the bank', use: 'Look under the bank', offers: [id('sunkenStream', 'chain')], text: [{ says: ['A stream comes out of the grass as if it had always been there and somebody had only now lifted the edge. A chain goes in beside it. It is cold in the mouth of the hole, and it smells of wet stone and, a little, of fish.'] }] },
      { id: 'shelf', name: 'The dry shelf', use: 'Sit down in the dark', text: [{ says: ['You cannot see it, and it is exactly where your hand thought it was.'] }], seat: 'The water goes by on one side, and you learn how wide it is by listening.' },
    ],
  },
];
