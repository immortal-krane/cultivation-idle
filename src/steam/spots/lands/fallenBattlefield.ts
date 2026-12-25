// DRAFTS: who and what is at the new places of the Battlefield of Fallen Gods (docs/world-plan/HOW-TO-WRITE-A-PLACE.md). What is
// done there is tasks/lands/fallenBattlefield.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import type { Ask, Spot } from '../types';

const L = 'fallenBattlefield';
const did = (task: string): Ask => ({ did: `${L}:${task}` });
const chose = (task: string, as: string): Ask => ({ chose: `${L}:${task}`, as });
const days = (met: string, n: number): Ask => ({ met, days: n });

export const FALLEN_BATTLEFIELD_SPOTS: Spot[] = [
  {
    id: `${L}:orderOfTheLevelGrave`,
    // A bearer, a recorder, a warden: the Order says which it is with the length of the sash and in no other way.
    standing: [
      [did('orderOfTheLevelGrave.bearer')],
      [did('orderOfTheLevelGrave.helmet'), days('lu', 2)],
      [did('orderOfTheLevelGrave.stand'), did('rollCall.names')],
      [did('gravediggerGeneralsRows.dig'), days('duan', 5)],
    ],
    people: [
      {
        id: 'duan', name: 'Elder Duan Ping', who: 'First of the six elders of the Order.', look: 'oldWoman', offers: [`${L}:orderOfTheLevelGrave.bearer`, `${L}:orderOfTheLevelGrave.stand`],
        lines: [
          { says: 'You are the right height for a bier. Most people are, if there are four of them.' },
          { says: 'Your sash is on the second hook. It is a bearer’s, so it is short. It gets longer as you go on, and by the end you have to hold it up on the stairs.', when: [did('orderOfTheLevelGrave.bearer')] },
          { says: 'He has not got up again. The bearers have asked me what you said to him. I told them that as far as I know you said nothing.', when: [did('orderOfTheLevelGrave.stand')] },
          { says: 'Warden. It means that you may be woken at any hour. I have been hoping to share it with somebody.', when: [{ standing: 4 }] },
        ],
        asks: [
          { id: 'side', ask: 'Ask which side the Order took', says: 'She holds up the spade that is leaning beside her. “This side,” she says. She turns it round. “And this one.”' },
          { id: 'cold', ask: 'Ask about the Cold Row in the Fens', says: 'They believe that the dead should get up. We believe that they should lie down. Once a year we have dinner together, and nobody mentions it, and it is the worst dinner of the year.' },
          { id: 'deserter', ask: 'Ask who gets no stone', says: 'Nobody has asked me that who did not have somebody in mind. Bring them. We do not ask how they came to be lying there.', when: [{ standing: 2 }] },
        ],
      },
      {
        id: 'lu', name: 'Lu Shuzhen', who: 'Recorder. She keeps the names, and the places where names should be.', look: 'townswoman', hours: [7, 19], offers: [`${L}:orderOfTheLevelGrave.helmet`],
        lines: [
          { says: 'Wipe your feet, please. No, not because of the floor. That is somebody’s field you have on them.' },
          { says: 'There are forty thousand and six in these books. The six are the ones whom I met.', when: [days('lu', 2)] },
          { says: 'I have changed Ladle to Zuo, cook. I left Ladle in as well. He had answered to it since the spring.', when: [did('rollCall.names')] },
        ],
      },
      {
        id: 'chu', name: 'Chu Dali', who: 'He makes the spades.', look: 'townsman', hours: [6, 18],
        lines: [
          { says: 'All one length. And who pays for the ash wood? Out of the candle money, every spring, and every spring they ask me what I did with last year’s. Mind that one, it is wet.' },
          { says: 'You were digging in the north. I can see it from the handle. He wears them down at the left hand, and so do you now.', when: [did('gravediggerGeneralsRows.dig')] },
        ],
        asks: [{ id: 'length', ask: 'Ask why they are all one length', says: 'You dig until the handle is level with the ground, and then you stop. A general gets one handle. The boy who held his horse gets one handle. I did not make that up. I only make the handles.' }, { id: 'spade', ask: 'Ask about the spade on the end hook', says: 'That is yours, for the next time that you have something to put back. It is as long as all the others. I have only cut a ring round the handle, up where your hand goes. It does not say anything. It is a ring.', when: [{ used: `${L}:pickersRow.ring` }, { chose: `${L}:pickersRow.ring`, as: 'back' }] }],
      },
    ],
    things: [
      { id: 'field', name: 'The field of plain stones', use: 'Look along the stones', text: [{ says: ['They are all flat and all the same size, and nothing is written on any of them.', 'If you kneel and lay your cheek on one, you can see across the whole field, and not one of them stands a finger higher than the rest.'] }, { says: ['One of these is yours, in a way. You carried him.', 'You look for it, as you always do, and as always you cannot find it. It has stopped feeling like a failure.'], when: [did('orderOfTheLevelGrave.bearer')] }, { says: ['They are all flat and all the same size, and nothing is written on any of them. Under one there is only a sheet of paper, with a face on it that nobody has now.', 'You look for it, and cannot find it. That was what it was for.'], when: [{ used: 'emberWastes:ashenWanderersFire.hunter' }, { chose: 'emberWastes:ashenWanderersFire.hunter', as: 'gone' }] }] },
      { id: 'gate', name: 'The gate without a door', use: 'Look at the hinges', text: [{ says: ['There are hinges, good ones, and they have been greased. There has never been a door.', 'A bearer going past sees you looking. “That is so that they can see we thought about it,” she says.'] }] },
      { id: 'bell', name: 'The bell of the Order', use: 'Read the rim', text: [{ says: ['ONE STROKE WHEN SOMEBODY COMES IN.', 'A slip of paper is stuck to the frame with rice: “Kitchen asks whether it might be two strokes for dinner.” Someone has turned it over and answered on the back: “No. Somebody would come running with a bier.”'] }] },
      { id: 'cell', name: 'An empty cell', use: 'Sit down', text: [{ says: ['A mat, a window, and a hook for a sash. The six elders have cells no different from this one, except that in theirs the hook is higher up.'] }], seat: 'Somebody outside is digging, slowly, and stopping, and digging. The cell smells of floor soap.' },
    ],
  },
  {
    id: `${L}:gravediggerGeneralsRows`,
    people: [
      {
        id: 'general', name: 'The Gravedigger General', who: 'He digs.', look: 'oldMan', serves: ['master'], offers: [`${L}:gravediggerGeneralsRows.dig`],
        lines: [
          { says: '…' },
          { says: 'You are standing where I was going to put the earth.', when: [days('general', 2)] },
          { says: 'Somebody has already sat in that one, so I have dug another. I thought that you might like to know that it was not wasted.', when: [chose('gravediggerGeneralsRows.dig', 'me')] },
          { says: 'I still say that it was too short.', when: [chose('gravediggerGeneralsRows.dig', 'him')] },
        ],
        asks: [
          { id: 'who', ask: 'Ask whom the graves are for', says: 'He looks along the row to where it goes over the edge of the plain, and back again. “They were in a great hurry,” he says. “I thought that I had better not be.”' },
          { id: 'rank', ask: 'Ask what he was general of', says: 'He tells you with his chin. It was all of this.', when: [did('gravediggerGeneralsRows.dig')] },
        ],
      },
    ],
    things: [
      { id: 'first', name: 'A flat stone', use: 'Look ahead', text: [{ says: ['Ten paces on there is another.'] }], offers: [`${L}:gravediggerGeneralsRows.line`] },
      { id: 'shed', name: 'The tool shed', use: 'Look inside', hidden: { until: [did('gravediggerGeneralsRows.line')] }, text: [{ says: ['Spades stand along the wall in the order in which they wore out. The first is hardly more than a handle. There are a hundred and twelve.', 'Beside the door hangs a general’s helmet. He keeps his seed onions in it.'] }] },
      { id: 'bowl', name: 'The covered bowl', use: 'Lift the lid', hidden: { until: [did('gravediggerGeneralsRows.line')] }, text: [{ says: ['It is empty, and washed, and there is an onion in it. That is how the Order knows that he liked it.'] }] },
      { id: 'edge', name: 'The edge of the newest one', use: 'Sit down', hidden: { until: [did('gravediggerGeneralsRows.line')] }, text: [{ says: ['It is a comfortable height. He has thought about that as well.'] }], seat: 'You sit with your feet in it and the whole plain in front of you. The earth is cool, and smells of onions.' },
    ],
  },
  {
    id: `${L}:quarrelsEndFord`,
    people: [
      {
        id: 'gou', name: 'Gou Dazhen', who: 'East bank. She keeps the inn, and one hen.', look: 'stallholder', serves: ['bed'], offers: [`${L}:quarrelsEndFord.quarrel`],
        lines: [
          { says: 'Come in, sit down, and before you eat anything, tell me: whose is an egg?' },
          { says: 'A very sound judgment. I said so to the hen.', when: [chose('quarrelsEndFord.quarrel', 'east')] },
          { says: 'She and I both sleep on the ferry now. We hardly notice the crossing. The west bank has sent us a blanket, and I am considering what they meant by it.', when: [chose('quarrelsEndFord.quarrel', 'west')] },
          { says: 'One in seven to that man. He has named the hen, did you know? She answers to it. She never answered to me.', when: [chose('quarrelsEndFord.quarrel', 'ferry')] },
        ],
        asks: [{ id: 'wedding', ask: 'Ask about the wedding', says: 'It was my great-grandmother and his great-grandfather. It was held in the middle of the river, so that neither had to cross. They were very happy. They argued about the toll until they were ninety, only now it was at breakfast.' }],
      },
      {
        id: 'ke', name: 'Ke Fugui', who: 'West bank. He has the shop.', look: 'merchant', hours: [7, 20], serves: ['trade'], goods: ['iron_hoe', 'iron_rod', 'iron_wok', 'iron_knife', 'stream_minnow', 'hemp_robe', 'minor_healing_pill'],
        lines: [
          { says: 'It is the only shop in this whole land. That does not make it dear. It makes it the only shop.' },
          { says: 'I have had a sign painted since you were here. It says SHOP. The east bank thinks that it is boastful.', when: [days('ke', 3)] },
        ],
        asks: [{ id: 'coin', ask: 'Ask about the coin nailed to the counter', says: 'That was the last toll anybody paid. It goes over to the inn at new year, and she nails it to hers, and the year after it comes back. We are both of us short one coin in the books for ever.' }],
      },
      {
        id: 'shui', name: 'Shui Ada', who: 'The ferryman. He is related to everybody by marriage.', look: 'fisherman', hours: [6, 20], serves: ['ferry'], offers: [`${L}:quarrelsEndFord.rope`],
        lines: [
          { says: 'East bank is the one that says it is on the right. So is the west bank.' },
          { says: 'They both told me how well you pulled. I had to listen to it on both sides.', when: [did('quarrelsEndFord.rope')] },
          { says: 'I had an egg this morning. Nobody has ever given me an egg. I looked at it until it was cold.', when: [chose('quarrelsEndFord.quarrel', 'ferry')] },
        ],
      },
      {
        id: 'tiezhu', name: 'Gou Tiezhu', who: 'The smith. An east bank name and a west bank forge.', look: 'townsman', hours: [7, 19], offers: [`${L}:quarrelsEndFord.hoe`],
        lines: [
          { says: 'If you have brought a sword, I will tell you what else it could be. Most are pleased, once they have got over it.' },
          { says: 'I tried yours on my mother’s cabbages. She wants to know whether there are any more swords.', when: [did('quarrelsEndFord.hoe')] },
        ],
      },
    ],
    things: [
      { id: 'shrine', name: 'The joint shrine', use: 'Read the two tablets', text: [{ says: ['The left tablet says: HERE THE EAST BANK FORGAVE THE WEST.', 'The right tablet says: HERE THE WEST BANK FORGAVE THE EAST.', 'They have been set at exactly the same height. There are wedges under both.'] }] },
      { id: 'board', name: 'The list of quarrels', use: 'Read down the list', text: [{ says: ['It hangs in the inn, one line to a year. “The matter of the washing line.” “Whether soup is a drink.” “The bell, and who was meant to be asleep.” “Uncle Ke’s hat.”', 'Beside Uncle Ke’s hat somebody has written: “Not settled.”'] }, { says: ['The newest line is “The hen”. After it stands your name, as judge, and then, since they are careful people, a space in case you should change your mind.'], when: [did('quarrelsEndFord.quarrel')] }] },
      { id: 'landing', name: 'A bench on the landing', use: 'Sit down', text: [{ says: ['It has been built with its back to the inn, so that one can watch the other bank. There is a bench over there which does the same.'] }], seat: 'The rope creaks, the water goes by, and somebody on the far side lifts a hand. You lift yours.' },
    ],
  },
  {
    id: `${L}:pangDrillYard`,
    people: [
      {
        id: 'jinhua', name: 'Pang Jinhua', who: 'She calls the drill.', look: 'discipleFemale', offers: [`${L}:pangDrillYard.dawn`],
        lines: [
          { says: 'We form up at dawn. You are not late. You are extremely early for tomorrow.' },
          { says: 'You looked down on the turn. You all but got away with it.', when: [did('pangDrillYard.dawn')] },
          { says: 'Straw? In your ear. So how many, before he hit the gong? No, do not tell me. Tell my brother, at supper, when everybody is listening.', when: [did('strawArmy.hundred')] },
        ],
        asks: [{ id: 'lost', ask: 'Ask why they drill for a lost battle', says: 'Who told you that it was lost? We were never told. We were told to hold until relieved.' }],
      },
      {
        id: 'jiulao', name: 'Pang Jiulao', who: 'He is ninety-one, and sits in the front rank.', look: 'oldMan', offers: [`${L}:pangDrillYard.stakes`],
        lines: [
          { says: 'Sit. If you sit beside me, she cannot shout at you. That is how I have done it for eleven years.' },
          { says: 'Do you hang the rope slack? Good. My son-in-law always pulls it tight, and that is why he is my son-in-law and not the enemy.', when: [did('pangDrillYard.stakes')] },
          { says: 'I have been taken prisoner again. It is going to be sesame.', when: [chose('pangDrillYard.children', 'win')] },
        ],
        asks: [{ id: 'banner', ask: 'Ask about the banner that still stands', says: 'It is ours. We go and look at it at new year. Nobody ever says anything, and then on the way home we all talk at once.' }],
      },
      {
        id: 'daoshan', name: 'Pang Daoshan', who: 'He is the head of the family, and has been since he was nineteen.', look: 'townsman', offers: [`${L}:pangDrillYard.children`, `${L}:pangDrillYard.whistle`],
        lines: [
          { says: 'You are welcome here. I am told to say so standing up straight.' },
          { says: 'He asked me at breakfast who comes to relieve us. I said that I would look it up.', when: [chose('pangDrillYard.children', 'on')] },
          { says: 'It was the first quiet morning in this yard for a thousand years, and I stood about in it like a man in somebody else’s coat.', when: [chose('pangDrillYard.children', 'sleep')] },
          { says: 'He won. He asked me whether winning is always that short. I have been thinking about it since.', when: [chose('pangDrillYard.children', 'win')] },
        ],
      },
      {
        id: 'xiaoyi', name: 'Pang Xiaoyi', who: 'He will be seven tomorrow. It has been tomorrow for some days.', look: 'childBoy', hours: [7, 20],
        lines: [
          { says: 'I can do all of it already. I do it behind the wall, so that they will be surprised.' },
          { says: 'The dogs came right up to the gate in the night! They were sitting in a row! Aunt Jinhua went out and inspected them. She walked along the whole row. She told one that his ears were a disgrace, and he was so pleased!', when: [did('pangDrillYard.whistle')] },
          { says: 'Is it true that you gave them an order? Did they do it? Nobody does it when I give one.', when: [did('dogsOfTheLeftWing.order')] },
        ],
      },
    ],
    things: [
      { id: 'names', name: 'The wall of names', use: 'Read the names', text: [{ says: ['It is the roll of the left wing, man by man, and after each name there is a small dash.', 'It takes you a while to see that the dash is not a decoration. It is the place where one writes when they came back.'] }, { says: ['It is the roll of the left wing, man by man, and after each name there is a small dash, the place where one writes when they came back.', 'After one of them there is something now. It is the last line of all: “Hounds, twenty. Seen, and well.” Somebody has put a grey hair under a drop of wax beside it, for a seal.'], when: [{ used: `${L}:dogsOfTheLeftWing.order` }] }] },
      { id: 'armoury', name: 'The armoury', use: 'Look along the racks', text: [{ says: ['Forty spears, oiled. Forty shields, oiled. One umbrella, oiled.', 'On a nail by itself hangs a bone whistle, with a strap as thin as a grass stalk.'] }, { says: ['Forty spears, forty shields, one umbrella, and a nail with a pale place under it in the shape of a whistle. Somebody has pinned up a note: “Out on duty.”'], when: [did('pangDrillYard.whistle')] }] },
      { id: 'mark', name: 'The left end of the line', use: 'Stand there', text: [{ says: ['The ground in the yard is as hard as a plate, and there are two hollows in it, side by side, the size of a pair of feet. It is a long time since anybody’s feet were in them.'] }, { says: ['The two hollows fit you rather better than they did. You are not sure which of you has given way.'], when: [did('pangDrillYard.dawn')] }] },
    ],
  },
  {
    id: `${L}:pickersRow`,
    people: [
      {
        id: 'ren', name: 'Old Ren', who: 'She keeps the assay table, and the bucket.', look: 'oldWoman', offers: [`${L}:pickersRow.mud`, `${L}:pickersRow.ring`],
        lines: [
          { says: 'Whose nephew are you? Never mind. I do not want to have to remember it.' },
          { says: 'That ring of yours is back in the ground, then. I have had the hole marked ‘dug already’. It is not a lie. It is only out of date.', when: [chose('pickersRow.ring', 'back')] },
          { says: 'He came back, the city man. He had looked inside it after all. He wanted to know which hole. I said that we do not give refunds, and he said that it was not that.', when: [chose('pickersRow.ring', 'sell')] },
          { says: 'You are turning it again. No, I did not say anything.', when: [chose('pickersRow.ring', 'keep')] },
        ],
        asks: [
          { id: 'order', ask: 'Ask about the Order of the Level Grave', says: 'They take what we dig up and put it back, and we take it out again. Between the two of us that hillside has never been in better condition.' },
          { id: 'rules', ask: 'Ask what they will not sell', says: 'Nothing with a name on it, nothing that was in somebody’s hand, and nothing small enough to have been a child’s. We are thieves, not magistrates.' },
          { id: 'thirteen', ask: 'Ask about the thirteen diggers', says: 'We tried it here, the five of us. By the third night everybody had his own things back, and we were all very tired. It wants thirteen. If there are only five of you, you keep on meeting.', when: [{ used: 'mirageSands:diggersCamp.night' }] },
        ],
      },
      {
        id: 'sixth', name: 'Sixth Nephew', who: 'He sells what has been washed.', look: 'porter', hours: [8, 22], serves: ['trade'], goods: ['iron_sword', 'ash_shaft_spear', 'iron_ingot', 'bronze_compass', 'iron_pickaxe', 'iron_parts', 'copper_ingot'],
        lines: [
          { says: 'It is all old and it is all real. I say that because the last fellow asked me whether it was new.' },
          { says: 'I kept you the one with the straight handle. There is a tooth mark on it. Somebody was brave.', when: [days('sixth', 2)] },
        ],
      },
      {
        id: 'yan', name: 'Mr Yan', who: 'He buys for a house in Red Dust City. He has very clean boots.', look: 'merchant', comes: { oneIn: 2 }, hours: [9, 18],
        lines: [
          { says: 'I am here for my health. That is what I tell my wife, and since the air is terrible it does me credit.' },
          { says: 'You again! We were never here, either of us. How are you?', when: [days('yan', 2)] },
          { says: '“Back by harvest.” I did look. I have moved the harvest dinner forward this year. They asked me why at the office, and I said that it was the price of coal.', when: [chose('pickersRow.ring', 'sell')] },
        ],
        asks: [{ id: 'ringNow', ask: 'Ask where the ring is now', says: 'On my desk, on top of the price of coal. I was home by harvest. My wife asked me whether I had lost my post. I said no, it was rather the other way about.', when: [{ used: `${L}:pickersRow.ring` }, { chose: `${L}:pickersRow.ring`, as: 'sell' }] }],
      },
    ],
    things: [
      { id: 'tents', name: 'Five pickers by their tents', use: 'Look at their hands', text: [{ says: ['All five say good evening. All five put their hands in their sleeves.'] }], offers: [`${L}:pickersRow.hands`] },
      { id: 'shelf', name: 'The shelf over the assay table', use: 'Look along the shelf', hidden: { until: [did('pickersRow.hands')] }, text: [{ says: ['A comb with four teeth. A flute stopped with earth. Half a pair of scissors. A cup, whole, with a thumbprint fired into the clay.', 'Nobody has put a price on the cup. If you ask, they say that it is being washed.'] }] },
      { id: 'pit', name: 'The cook pit', use: 'Look into the pot', hidden: { until: [did('pickersRow.hands')] }, text: [{ says: ['It is turnip. The pot is a cavalry helmet, the lid is a shield, and the ladle was somebody’s idea of a joke and has a dragon on it.'] }] },
    ],
  },
  {
    id: `${L}:sappersTown`,
    people: [],
    things: [
      { id: 'lids', name: 'Two well covers', use: 'Look at them both', text: [{ says: ['They are the same size, the same stone and the same distance from the road. Whoever did this was pleased with it.'] }], offers: [`${L}:sappersTown.lids`] },
      { id: 'drumStand', name: 'The listening drum', use: 'Pick up the drum', hidden: { until: [did('sappersTown.lids')] }, text: [{ says: ['A skin stretched over a jar. There is an ear on the skin, in grease, where a great many people have leaned on it.'] }], offers: [`${L}:sappersTown.drum`] },
      { id: 'duty', name: 'The duty board', use: 'Read the board', hidden: { until: [did('sappersTown.drum')] }, text: [{ says: ['Nobody has been changed about since the day they left. One boat is still on LISTENING. You have begun to walk on the sides of your feet.'] }, { says: ['Boat, arrow, boat, and one plain peg. You gave the plain peg a small turn, to straighten it, and stood back, and gave it another.'], when: [did('sappersTown.pegs')] }], offers: [`${L}:sappersTown.pegs`] },
      { id: 'tally', name: 'The wall of tally marks', use: 'Count them', hidden: { until: [did('sappersTown.drum')] }, text: [{ says: ['Five to a bundle, forty bundles to a row. You suppose that it is the days, or the dead.', 'Over the first bundle is written: “Wu, draughts.” Over the second: “Boatman Ho, draughts.” Ho was ahead by three games.'] }] },
      { id: 'letters', name: 'Letters in two boxes', use: 'Read the top ones', hidden: { until: [did('sappersTown.drum')] }, text: [{ says: ['One box has an arrow on it: “They are nearer every night. I can hear them breathe. I hope that they cannot hear me, I have a cold.”', 'The other has a boat: “We are very close now. One of them has a cold. Ho has suggested that we leave some ginger.”'] }] },
      { id: 'chapel', name: 'The chapel under the road', use: 'Sit down', hidden: { until: [did('sappersTown.drum')] }, text: [{ says: ['There are two altars here too, cut out of the one rock. Sappers do not waste a wall.', 'Someone passes on the road overhead. The dust comes down in a thin straight line, exactly as long as a cart.'] }], seat: 'Down here the war was a noise from upstairs. It has stopped, and nobody came to tell them.' },
    ],
  },
  {
    id: `${L}:parleyTable`,
    people: [
      {
        id: 'river', name: 'The river general', who: 'A shade. He came up in boats.', look: 'guard', hours: [18, 23],
        lines: [
          { says: 'I shall be civil. I shall let him speak first, and I shall watch his hands.' },
          { says: 'His hands shook, did you see? I thought that it was rage. You have sat over there. What was it?', when: [did('parleyTable.river'), did('parleyTable.hill')] },
          { says: 'It is a good hill. I have said so to him. I ought to have opened with it.', when: [did('parleyTable.message')] },
        ],
      },
      {
        id: 'hill', name: 'The hill general', who: 'A shade. He held the heights, with food for four days.', look: 'sectElder', hours: [18, 23],
        lines: [
          { says: 'He must not see the kettle. If he sees the kettle, he will ask why it is not on.' },
          { says: 'They meant to go home. Did they? All of them? And I sat here and thought of tea.', when: [did('parleyTable.river'), did('parleyTable.hill')] },
          { says: 'You will have to excuse us. We are talking about fishing.', when: [did('parleyTable.message')] },
        ],
      },
    ],
    things: [
      { id: 'riverSeat', name: 'The north bench', use: 'Sit beside him', text: [{ says: ['By day it is a stone bench, facing a hill. In front of it the ground has been scuffed by one heel, over and over, in the same place. He was getting up to go. He never did it.'] }], offers: [`${L}:parleyTable.river`] },
      { id: 'hillSeat', name: 'The south bench', use: 'Sit beside him', text: [{ says: ['By day it is a stone bench, facing a river that is too far off to be seen. On the flat of the arm somebody has worn four small hollows, with four fingers, tapping.'] }], offers: [`${L}:parleyTable.hill`] },
      { id: 'table', name: 'The stone table', use: 'Look at the table', text: [{ says: ['There are two rings on it, where two cups stood. They are a long way apart. It is a small table. They must have put them as far apart as it would go.'] }, { says: ['There are two rings on it, close together, in the middle.'], when: [did('parleyTable.message')] }], offers: [`${L}:parleyTable.message`] },
      { id: 'hearths', name: 'Two rings of hearths', use: 'Count the hearths', text: [{ says: ['To the north lie two hundred cold hearths, and to the south lie two hundred more. In the northern ones there are ashes. In the southern ones, all but nine are clean. They laid them out to be counted from a distance.'] }] },
    ],
  },
  {
    id: `${L}:strawArmy`,
    people: [
      {
        id: 'gao', name: 'Gao Liang', who: 'He farms at Last Well, and sells soldiers by the dozen.', look: 'farmer', hours: [6, 20], offers: [`${L}:strawArmy.ten`, `${L}:strawArmy.hundred`, `${L}:strawArmy.stuff`],
        lines: [
          { says: 'Three hundred, less the one that the goat had. Are you buying, or hitting?' },
          { says: 'Ten is nothing. My mother does ten before breakfast, and she is only going past to the well.', when: [did('strawArmy.ten')] },
          { says: 'A hundred. I would write it up in the barn, but the Pangs would only come and stand in front of it.', when: [did('strawArmy.hundred')] },
        ],
        asks: [
          { id: 'spring', ask: 'Ask who stuffs them again in spring', says: 'I do the ones that you knock down. In spring they are all of them full, and it is not my straw. It is long and blue, and it smells of salt. The nearest sea is two lands off. My wife says to leave it alone, so I have left it alone, and I lie awake.' },
          { id: 'buyers', ask: 'Ask who buys them by the dozen', says: 'Farmers, against crows. One widow, against callers. And a captain at the Iron Line, who has them up on his wall at night with lamps, between his own men, so that it will look as if he had enough.' },
        ],
      },
    ],
    things: [
      { id: 'ranks', name: 'Three hundred straw soldiers', use: 'Walk along the front', text: [{ says: ['Each has a face, two dabs of tar and a line. Somebody has taken trouble with the lines. About one in twenty looks as if he had just thought of something.'] }] },
      { id: 'racks', name: 'The racks of wooden arms', use: 'Look at the swords', text: [{ says: ['Swords, spears and one wooden ladle. The ladle has the most dents.'] }] },
      { id: 'match', name: 'A plank nailed to the barn', use: 'Read the plank', text: [{ says: ['THE PANG FAMILY YEARLY MATCH. HOLDER OF THE LADLE:', 'Pang Jinhua. Pang Jinhua. Pang Jinhua. Pang Daoshan (she had a cough). Pang Jinhua.'] }] },
    ],
  },
  {
    id: `${L}:washingStone`,
    people: [
      {
        id: 'she', name: 'The washerwoman', who: 'Nobody has ever seen her arrive.', look: 'washerwoman', hours: [5, 20], offers: [`${L}:washingStone.wash`],
        lines: [
          { says: 'It will come out. Nearly everything comes out, if one starts with cold water.' },
          { says: 'It cuts just as well. You were afraid to ask.', when: [chose('washingStone.wash', 'blade')] },
          { says: 'You have been wearing it on the good side. Turn it now and again.', when: [chose('washingStone.wash', 'robe')] },
          { says: 'Show me. Yes. That is only ink.', when: [chose('washingStone.wash', 'hands')] },
        ],
        asks: [
          { id: 'whose', ask: 'Ask whose shirts these are', says: '“This one is the ninth day’s,” she says, and wrings it out, and will not be drawn any further.' },
          { id: 'come', ask: 'Ask how she got here', says: 'By the time that people ask me that, I have usually been here for hours.', when: [did('washingStone.arrive')] },
          { id: 'sash', ask: 'Ask about the sash', says: 'Bring it again when you have carried another. I do not mind how often it is. It is a very small place, and there is plenty of water.', when: [{ used: `${L}:orderOfTheLevelGrave.bearer` }] },
        ],
      },
    ],
    things: [
      { id: 'hooks', name: 'A row of hooks', use: 'Look at the hooks', text: [{ says: ['Twelve hooks. The first six were put up by one hand and the other six by another. You can tell, because the second man has tried so hard to match them.'] }] },
      { id: 'bank', name: 'The dry end of the stone', use: 'Sit down', text: [{ says: ['The stone is warm at this end. From here you can see the whole of the path, both ways, which is exactly what everybody else thought who has sat here.'] }], seat: 'Water runs over the stone and off it again, and takes a little of the red with it.', offers: [`${L}:washingStone.arrive`] },
      { id: 'soap', name: 'A niche with a piece of soap', use: 'Look at the soap', text: [{ says: ['It is worn to the shape of a palm. Over the niche is scratched: “PUT IT BACK.” Below, in the lettering of the other army: “We always do.”'] }] },
    ],
  },
  {
    id: `${L}:shrineOfBothArmies`,
    people: [
      {
        id: 'zhongan', name: 'Zhong’an', who: 'He is the abbot this month, and the cook every month.', look: 'monk', serves: ['bed'], offers: [`${L}:shrineOfBothArmies.bowls`],
        lines: [
          { says: 'There is one pot and there are two altars. Whichever you bow to first, I did not see it.' },
          { says: 'You held the ladle very straight. Five of us have been arguing about who should ask you whether you are staying.', when: [did('shrineOfBothArmies.bowls')] },
          { says: 'She has sent a letter from the hill. It is addressed to “the kitchen, and to Mr Tu, if he should happen to be there”. He has happened to be here since the new moon.', when: [did('shrineOfBothArmies.ropes'), days('zhongan', 3)] },
        ],
        asks: [{ id: 'five', ask: 'Ask why there are five monks', says: 'Two for each altar, and one to be on nobody’s side. We take it in turns. It is by far the hardest month.' }],
      },
      {
        id: 'qi', name: 'Mrs Qi', who: 'A pilgrim. Her people held the hill.', look: 'oldWoman', offers: [`${L}:shrineOfBothArmies.ropes`],
        lines: [
          { says: 'I was told that it was a bell. Nobody said that it was a bell and a stranger.' },
          { says: 'He put ginger in my tea without asking. I drank it. One must be polite in a holy place.', when: [did('shrineOfBothArmies.ropes')] },
        ],
      },
      {
        id: 'tu', name: 'Mr Tu', who: 'A pilgrim. His people came by river.', look: 'oldMan',
        lines: [
          { says: 'I have carried this ginger for three hundred li. It is for my ancestor. He was sick on boats.' },
          { says: 'My ancestor has had half. She said that it did her knee good. I had not told anybody that I have a sister with a knee, but I shall now, so as to have something to go on with.', when: [did('shrineOfBothArmies.ropes')] },
        ],
        asks: [{ id: 'general', ask: 'Ask about the river general', says: 'I went and sat with him one evening. I had the ginger with me. He cannot eat it, but he asked me what it was for. When I told him, he said that he had been sick as well, the whole way, and had not let anybody see.', when: [{ used: `${L}:parleyTable.message` }, { chose: `${L}:parleyTable.message`, as: 'river' }] }],
      },
    ],
    things: [
      { id: 'altars', name: 'Two altars, back to back', use: 'Walk round them', text: [{ says: ['The hill altar looks north and the river altar looks south, and they share a back wall. There is a crack in the wall, at the height of a mouth.', 'It has been stopped up with incense ash from one side. From the other side somebody has poked it out again.'] }, { says: ['The hill altar looks north and the river altar looks south. At the corner two small paper masks hang from one nail, and turn, so that by evening each of them has seen both.', 'There is no ash in the crack in the wall any more. It would seem that it was poked out from both sides on the same day.'], when: [{ used: 'emberWastes:ashenWanderersFire.hunter' }, { chose: 'emberWastes:ashenWanderersFire.hunter', as: 'sit' }] }] },
      { id: 'pot', name: 'The one pot', use: 'Read the lid', text: [{ says: ['Round the rim of the lid run some words in enamel: IT HAS GOT EVERYTHING IN IT. IT HAD TO.'] }] },
      { id: 'porch', name: 'The porch between two paths', use: 'Sit down', text: [{ says: ['The path from the hill comes in on the left, and the path from the river on the right. Where they meet there is a stone with a dip in it, and in the dip are two umbrellas, one from each side. They have been put in crosswise, so that neither is on top.'] }], seat: 'A snail is on its way from the one path to the other. It has got as far as the umbrellas.' },
    ],
  },
  {
    id: `${L}:rollCall`,
    people: [
      {
        id: 'jia', name: 'Jia Ting', who: 'She came for one evening, six years ago, and has sent for her blankets.', look: 'discipleFemale', hours: [16, 20], offers: [`${L}:rollCall.names`],
        lines: [
          { says: 'Sit where the grass is flat already. If you talk, we lose a man.' },
          { says: 'They wrote to us, about the cook! One line. We have had it framed. Then we remembered that we have no wall.', when: [did('rollCall.names')] },
          { says: 'It is a shorter list, since you did that. I had not noticed that I was dreading the one name until it was not there.', when: [chose('rollCall.answer', 'home')] },
        ],
      },
      {
        id: 'yi', name: 'Yi Bing', who: 'He was only passing. That was four years ago.', look: 'youthMale', hours: [16, 20], offers: [`${L}:rollCall.answer`],
        lines: [
          { says: 'I do the ones that begin with a cough. She cannot hear those.' },
          { says: 'There is a man on the list with my name. The whole of it. The first time, I said ‘here’. I felt such a fool. He has not been called since.', when: [days('yi', 2)] },
          { says: 'It goes quicker now. We are home in time for supper, and we do not know what to say to each other.', when: [chose('rollCall.answer', 'here')] },
        ],
      },
      {
        id: 'dingmo', name: 'Ding Mo', who: 'He writes down the pauses.', look: 'oldMan', hours: [16, 20],
        lines: [
          { says: 'Sorry. They do the names. I only do the gaps. How long he waits. That one there, look. Sorry. He was fond of that one.' },
          { says: 'You did not say a word, and I have put you down all the same. Here. You are the long one.', when: [chose('rollCall.answer', 'stand')] },
        ],
      },
    ],
    things: [
      { id: 'slope', name: 'A bare slope', use: 'Sit down', text: [{ says: ['There is not a tree on it, or a stone. There is only the grass, and it has a parting in it, like hair, where the wind goes through every evening at the same place.'] }], seat: 'You sit facing the way that the wind will come. It is like waiting for a door to be opened.' },
    ],
  },
  {
    id: `${L}:letterCart`,
    people: [
      {
        id: 'xin', name: 'Old Xin', who: 'A postman. He is retired.', look: 'oldMan', hours: [7, 18], comes: { oneIn: 2 }, offers: [`${L}:letterCart.three`, `${L}:letterCart.late`, `${L}:letterCart.road`],
        lines: [
          { says: 'I am not working. I am out for a walk, and this is what I walk with.' },
          { says: 'It sticks, does it not? The third one. I wrote to them about it in the year of the flood.', when: [did('letterCart.three')] },
          { says: 'At dusk! Of course. I always go off at five. I may have missed any number of people.', when: [did('parleyTable.message')] },
        ],
        asks: [
          { id: 'retired', ask: 'Ask what he did when he retired', says: 'They gave me a dinner, and a clock. The next morning I got up at four and put the clock on the cart. It is that one. It is four minutes fast, so that I am never late.' },
          { id: 'open', ask: 'Ask whether he ever reads them', says: 'He takes off his hat to answer. “Only if there is no name on it,” he says. “Then you have to find out whom they were fond of.”' },
          { id: 'envoy', ask: 'Tell him where the envoy’s letter is', says: 'Delivered, not opened, and gone back to whoever sent it. He takes off his hat. “Then that is the whole of the post,” says Old Xin. “People always think that it is only the middle part.”', when: [{ used: `${L}:parleyTable.message` }, { chose: `${L}:parleyTable.message`, as: 'table' }] },
        ],
      },
    ],
    things: [
      { id: 'holes', name: 'The cart of pigeonholes', use: 'Read the labels', text: [{ says: ['The labels do not give places. They say SOON, WHEN PASSING, and TOO LATE BUT STILL. Then there is a large one at the bottom: MOTHERS.', 'The bottom one is full.'] }, { says: ['The labels do not give places. They say SOON, WHEN PASSING, and TOO LATE BUT STILL, and the large one at the bottom says MOTHERS.', 'In TOO LATE BUT STILL there is a slip with three words on it, and under them a list. “Pinewatch: no. Rushlight: no. Mapleford: a woman cried, but it was not hers. Ask again after harvest.”'], when: [{ used: `${L}:pickersRow.ring` }, { chose: `${L}:pickersRow.ring`, as: 'keep' }] }] },
    ],
  },
  {
    id: `${L}:secondPlanting`,
    people: [
      {
        id: 'tian', name: 'Tian Youliang', who: 'He is trying beans, for the second time.', look: 'farmer', offers: [`${L}:secondPlanting.plough`],
        lines: [
          { says: 'Mind the string. That is a bean. That is all of it beans, if you look at it the right way.' },
          { says: 'I talk to them now. My wife says that I must stop telling them about last year.', when: [did('secondPlanting.plough')] },
          { says: 'Nine of them are up. No, ten. I had to go and stand somewhere else for a bit.', when: [did('secondPlanting.water')] },
          { says: 'Eleven beans to the pod, and they are a little red inside. We ate the first one between the five of us. I had the string.', when: [did('secondPlanting.water'), days('tian', 5)] },
        ],
        asks: [{ id: 'why', ask: 'Ask why they came here, of all places', says: 'It was free. And nobody else’s cow has ever been on it. You would be surprised how seldom those two go together.' }, { id: 'row', ask: 'Ask about the crooked row', says: 'That one is yours. It goes round something, and I have dug there, and there is nothing. It comes up a day before the others. My wife would like to know why. I have told her to look more to the left.', when: [{ used: `${L}:quarrelsEndFord.hoe` }] }],
      },
      {
        id: 'chun', name: 'Chun Niang', who: 'She does the sums.', look: 'townswoman', offers: [`${L}:secondPlanting.water`, `${L}:secondPlanting.flower`],
        lines: [
          { says: 'We have seed for one more year. I have not told the children, and they have not told me that they know.' },
          { says: 'I have sent word to Willowmere, where we had the seed from. I put ‘ten’, and then I thought that they would not believe it, and put ‘nine’.', when: [did('secondPlanting.water')] },
          { says: 'There is a fence round a flower. In my day it was the crop that had the fence.', when: [chose('secondPlanting.flower', 'leave')] },
          { says: 'It has taken very well there. We say good evening to it now, on the way in. It seemed rude not to.', when: [chose('secondPlanting.flower', 'soldier')] },
        ],
      },
      {
        id: 'erdou', name: 'Tian Erdou', who: 'The middle one. He has a helmet.', look: 'childBoy', hours: [7, 20],
        lines: [
          { says: 'I found this. It was under the ground. I am not taking it off, so you need not ask.' },
          { says: 'If you put your ear on the bean you can hear it. Put your ear on it. No, you have to take your hat off first.', when: [did('secondPlanting.water')] },
          { says: 'It did not taste blue. I only said so. It tasted like the outside of a door.', when: [chose('secondPlanting.flower', 'seed')] },
        ],
      },
    ],
    things: [
      { id: 'scarecrow', name: 'A scarecrow in armour', use: 'Look under the visor', text: [{ says: ['There is a turnip, with a nose. The breastplate has a hole in it, over the heart, and a wren has built in there.'] }, { says: ['The visor is up. It was the wind, very likely. The turnip has been turned a little, so that it faces the beans.'], when: [did('secondPlanting.water')] }] },
      { id: 'well', name: 'A well with a red rim', use: 'Taste the water', text: [{ says: ['It tastes like a spoon that somebody else has had in his mouth, for a thousand years.'] }] },
      { id: 'fence', name: 'The fence of spears', use: 'Look at the fence', text: [{ says: ['Spears make a good fence. Every one of them has been put in with the point downward.', 'The girl has tied a rag to each, so that nobody should walk into it in the dark. The rags are all from the one red cloak.'] }] },
    ],
    changed: [
      { id: 'bedsPloughed', when: [did('secondPlanting.plough')] },
      { id: 'bedsUp', when: [did('secondPlanting.water')] },
      { id: 'bedsHigh', when: [did('secondPlanting.water'), days('tian', 5)] },
      { id: 'flowerFence', when: [chose('secondPlanting.flower', 'leave')] },
      { id: 'flowerSoldier', when: [chose('secondPlanting.flower', 'soldier')] },
    ],
  },
  {
    id: `${L}:dogsOfTheLeftWing`,
    people: [],
    things: [
      { id: 'mouth', name: 'The mouth of the gorge', use: 'Listen', text: [{ says: ['There is a growl. It is not a loud one. It comes from about twenty places, and it stops exactly when you do.'] }, { says: ['Nothing growls. A grey head comes up from behind a rock, looks at you, and goes down again. You have been entered in the book.'], when: [did('dogsOfTheLeftWing.patrol')] }, { says: ['There is the beginning of a growl, and it stops. The grey one comes down by herself and smells at your knee, for the news from the village. When she has heard all of it she goes back up, and you can hear her passing it on.'], when: [{ used: 'blackwindMarsh:stubbornHollow.table' }, { chose: 'blackwindMarsh:stubbornHollow.table', as: 'dog' }] }], offers: [`${L}:dogsOfTheLeftWing.patrol`] },
      { id: 'paw', name: 'The stone with a paw mark', use: 'Look at the mark', text: [{ says: ['Your hand goes in as far as the wrist. One dog could not have done that, nor could a hundred.', 'Beside it is cut: LEFT WING. FOUR WATCHES. WAIT HERE.'] }, { says: ['LEFT WING. FOUR WATCHES. WAIT HERE.', 'Low down beside the old letters is something new, a row of short scratches, one next to another. It takes you a while. Somebody has begun to count the days on which the whistle was blown.'], when: [{ used: `${L}:pangDrillYard.whistle` }] }] },
      { id: 'kennel', name: 'The kennel wall', use: 'Look over the wall', hidden: { until: [did('dogsOfTheLeftWing.patrol')], hint: 'Something behind the wall gets up. You decide to look at it from here.' }, text: [{ says: ['Twenty hollows in the straw, in four rows of five. There is one more, by the gate, larger, with a folded cloak in it. It must have belonged to whoever told them to wait.', 'Nobody has lain on the cloak. They have only slept nearer to it than to anything else.'] }], offers: [`${L}:dogsOfTheLeftWing.order`] },
    ],
    changed: [
      { id: 'dogsAtEase', when: [chose('dogsOfTheLeftWing.order', 'down')] },
      { id: 'dogsOnWatch', when: [chose('dogsOfTheLeftWing.order', 'on')] },
      { id: 'dogsByYou', when: [chose('dogsOfTheLeftWing.order', 'sit')] },
    ],
  },
  {
    id: `${L}:houseOfTheNinthWick`,
    people: [
      {
        id: 'grandmother', name: 'Grandmother Deng', who: 'She has the matches.', look: 'oldWoman', offers: [`${L}:houseOfTheNinthWick.wicks`, `${L}:houseOfTheNinthWick.light`],
        lines: [
          { says: 'You will hear fourteen accounts of it in this house. Mine is the shortest. They were wrong.' },
          { says: 'What does the ninth one do! I have gone about for days saying it over. I had the answer ready before I was married.', when: [did('houseOfTheNinthWick.offers')] },
          { says: 'They walked it home with me as far as the stone, those lamp makers, all of them, very slowly, because of my hip. It was very dull. I would not have missed it.', when: [chose('houseOfTheNinthWick.light', 'stone')] },
          { says: 'EIGHT IS PLENTY. In red! I have asked for a ladder. I am going to write underneath it.', when: [chose('houseOfTheNinthWick.light', 'home')] },
        ],
      },
      {
        id: 'baihe', name: 'Deng Baihe', who: 'He trims the wicks. He disagrees.', look: 'townsman', offers: [`${L}:houseOfTheNinthWick.offers`],
        lines: [
          { says: 'Whatever my aunt has told you, it was the other way about.' },
          { says: 'Now it has been lit, some of us wish to begin on a second lamp. Some of us wish to polish the first. You may imagine the mornings.', when: [did('houseOfTheNinthWick.light')] },
          { says: 'The whole quay stood there with its mouth open. My cousin says that it was the wind. There was no wind. We are not speaking.', when: [chose('houseOfTheNinthWick.light', 'quay')] },
        ],
        asks: [{ id: 'agree', ask: 'Ask what all fourteen agree on', says: 'He opens his mouth, and shuts it, and goes away to ask. From the next room you hear voices, and then the voices going up.' }],
      },
      {
        id: 'suguang', name: 'Su Guang', who: 'He sits at the halfway stone for the lamp makers of Lampwick.', look: 'youthMale', hours: [8, 18],
        lines: [
          { says: 'I am the enemy. Would you like half of my umbrella?' },
          { says: 'Between you and me, there is a drawing of nine in the attic of our hall. It is ours. It is older than theirs. Nobody will talk about that either.', when: [did('houseOfTheNinthWick.offers')] },
          { says: 'I have been given a post indoors, for bringing peace. I miss the stone. Nobody indoors is the enemy, and the tea is dreadful.', when: [chose('houseOfTheNinthWick.light', 'stone')] },
        ],
      },
    ],
    things: [
      { id: 'lamp', name: 'The one lamp', use: 'Look at the lamp', text: [{ says: ['It is as tall as a door, and every hand’s breadth of it has been taken off at some time and done better.', 'By the foot are the marks of four generations. The last says: “Finished.” Under that: “Nearly.” Under that: “Leave it ALONE, Baihe.”'] }, { says: ['There is soot on the ninth wick, about as much as you could put on a fingertip. Somebody has built a little rail round it.'], when: [did('houseOfTheNinthWick.light')] }] },
      { id: 'contract', name: 'The shrine to the lost contract', use: 'Read the contract', text: [{ says: ['It lies under glass, with a bowl of oranges. It is an ordinary contract. The last clause has been underlined, in four different inks: “each lamp to have eight (8) wicks.”', 'In the margin a small, steady hand has put: “At least.”'] }] },
      { id: 'cellar', name: 'The wax cellar', use: 'Sit down', text: [{ says: ['The wax stands in rounds, like cheeses, and each round has a date. It smells of every summer since the quarrel.'] }], seat: 'It is dark, it is quiet, and upstairs, very faintly, somebody says “No, on the left.”' },
    ],
    changed: [
      { id: 'lampAtHome', when: [chose('houseOfTheNinthWick.light', 'home')] },
      { id: 'lampAtStone', when: [chose('houseOfTheNinthWick.light', 'stone')] },
      { id: 'lampAtQuay', when: [chose('houseOfTheNinthWick.light', 'quay')] },
    ],
  },
];
