// DRAFTS: further kinds of building of learning, faith, farming and living, beside the seventeen of rooms/uses.ts, which lists them.
// Nothing of the game may import this file.
import type { RoomKind } from '../types';

const STRANGER = 3;

export const LEARNING_KINDS: RoomKind[] = [
  {
    id: 'academy', name: 'Martial academy',
    things: [
      { id: 'floor', name: 'The drill floor', use: 'Step on to the boards', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.academyForm' } }], says: [
        { says: 'There is a mark on the boards for each foot. By now they are hollows, and one could sail a pea in them.' },
        { says: 'Twenty small voices are counting to eight. Nineteen of them get there together.', hours: [7, 18] },
        { says: 'It has just been scrubbed, and has a wet dog’s footprints across it.' },
      ] },
      { id: 'line', name: 'The line of pupils', use: 'Look along the line', does: [{ is: 'use', work: { is: 'spar', ladder: 'house.academyLadder' } }], says: [
        { says: 'They stand by how long they have been here, and not by size, so that it goes up and down like a roof.' },
        { says: 'The one at the end has a hiccup. The whole line is very serious about it.', hours: [7, 18] },
        { says: 'Everybody has gone home. Eleven pairs of straw shoes stand along the wall, and one single one.', hours: [18, 7] },
        { says: '“Straighter,” says the teacher. They are straighter for as long as he is looking.' },
      ] },
      { id: 'shelf', name: 'The low shelf', use: 'Take one down', does: [{ is: 'use', work: { is: 'library', library: 'house.academyShelf' } }, { is: 'books', shelf: 'teaching', label: 'The other books' }], says: [
        { says: 'The books have been read with bread in the other hand. One can tell what sort of bread.' },
        { says: 'Somebody has written “boring” on a spine, and the teacher has written “page 40” under it.' },
        { says: 'A pressed beetle marks the place. It has been labelled as well.' },
      ] },
      { id: 'notice', name: 'The notice by the door', use: 'Read it', does: [{ is: 'work', label: 'Help to find out who it was', says: 'One of the small ones has knocked over the bucket, and none of them has. The teacher would like to know, and would not like to have to ask. Four of them are studying the ceiling.', wrong: 'You look at them for a while, and they look back, quite dry. It was somebody else.', end: 'You do not say anything. You only hold out the mop, and it is taken. The teacher has been watching from the door, and thinks that you might do this for a living.', among: [
        { id: 'tall', label: 'The tall one', tell: 'The tall one leaves a wet footprint each time he shifts from one leg to the other.' },
        { id: 'plaits', label: 'The one with plaits', tell: 'The end of one of her plaits is dripping, quite slowly, on to the boards.' },
        { id: 'grin', label: 'The one who is grinning', tell: 'The one who is grinning is standing in front of something that is round, and has a handle.' },
        { id: 'quiet', label: 'The quiet one', tell: 'The quiet one has rolled up his sleeves, and nobody else has. It is not warm.' },
      ] }], says: [
        { says: '“New pupils on the first. Bring: shoes. Leave at home: swords.” Somebody has drawn a very small sword, crossed out.' },
        { says: 'The fees are written up, and beside them, smaller: “Or eggs.”' },
        { says: 'A list of those who have passed. The last name has been written by its owner, and is twice as large as the rest.' },
      ] },
    ],
  },
  {
    id: 'chamber', name: 'Cultivation chamber',
    things: [
      { id: 'mat', name: 'The mat in the round room', use: 'Sit down', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.chamber' } }, { is: 'sit', says: 'The door closes with the sound of a large book. After that there is only the lamp, and you, and what you have brought in with you.' }, { is: 'wall' }], says: [
        { says: 'One mat, one lamp, and a very thick door. Somebody has scratched into the wall, very low down: “It is only a room.”' },
        { says: 'The mat has been turned. On the other side it was worn through, in the shape of somebody patient.' },
        { says: 'It smells of nothing. That is a good deal of work, says the attendant.' },
      ] },
      { id: 'lever', name: 'The lever with four notches', use: 'Look at it', says: [
        { says: 'It lets the qi in under the floor. The first two notches shine. The third is dull. In the fourth there is a spider.' },
        { says: '“Attendant only,” says a sign. The attendant is leaning on it, asleep.', hours: [13, 16] },
        { says: 'It has been oiled. You can see how far it goes, and that somebody has once wanted it to go farther.' },
      ], does: [{ is: 'use', label: 'Ask him to set it', work: { is: 'dwell', ground: 'house.chamber' } }] },
      { id: 'desk', name: 'The attendant’s desk', use: 'Ask for a room', does: [{ is: 'use', work: { is: 'rooms', inn: 'house.quietRooms' } }], says: [
        { says: 'He writes down when people go in, and when they want to be called, and what they say to him when he does.' },
        { says: 'On the hook hang felt shoes for visitors. They are all left ones.' },
        { says: '“Sh,” he says, before you have said anything.' },
        { says: 'A tray stands ready, with a bowl, and a pear cut into eight. The door that it belongs to has been shut for nine days.' },
      ] },
    ],
  },
  {
    id: 'pavilion', name: 'Dao pavilion',
    things: [
      { id: 'post', name: 'The post with the question', use: 'Sit down under it', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.pavilionQuestion' } }], says: [
        { says: 'The question has been written in a large, friendly hand. Underneath hang the answers, and below those the corrections.' },
        { says: 'Two old men have been disagreeing since the morning. They came together, and they will go home together.', hours: [9, 20] },
        { says: 'A gust has turned the card round. On the back is the shopping.' },
      ] },
      { id: 'benches', name: 'The round of benches', use: 'Sit down', does: [{ is: 'sit', says: 'You sit in the draught from all sides. Somebody is just saying “On the other hand”, and has been doing so for some time.' }, { is: 'slip', label: 'Take a card from the bowl', slips: [
        '“If a thing is worth saying, is it worth saying second?” You think of several people to whom you would like to give this card.',
        '“What did you know as a child, and were talked out of?”', '“Is a door open or shut to somebody who has not noticed it?”', '“Which of your habits would you like to meet in somebody else?”',
        '“Say something true about the weather.” It is harder than you would think.', '“For whom are you strong?”', '“What would the other one say?” There is a picture of a goat on the back, and it may not belong to it.',
        '“What have you finished?”', '“When did you last change your mind, and who was there?”', '“How would you know if you were wrong?” The corner of this one has been chewed.',
      ] }], says: [
        { says: 'They stand in a ring, so that nobody can sit at the head. There is one with a cushion all the same.' },
        { says: 'Somebody has left half a rice cake here, and half an argument, on a sheet of paper.' },
        { says: 'A sect’s disciples are sitting on the one side and another sect’s on the other. Between them a very small child is asleep, with a foot in each camp.', hours: [9, 19] },
      ] },
      { id: 'table', name: 'The table with the books', use: 'See what is lying there', does: [{ is: 'books', shelf: 'teaching', label: 'The shelf of teaching' }, { is: 'use', label: 'Watch how they answer', work: { is: 'judge', eye: 'house.caseEye' } }], says: [
        { says: 'Everybody puts down here the book that he has been quoting from. By the evening there are eleven of the same one.' },
        { says: 'There is tea in the big pot. The cups hang on nails, and each nail has somebody’s name under it, or what the others call them.' },
        { says: 'A small dispute is being heard at the end of the table. It is about a broom.', hours: [9, 19] },
      ] },
    ],
  },
  {
    id: 'exam', name: 'Examination and trial hall',
    things: [
      { id: 'papers', name: 'The jar with the questions', use: 'Draw one', does: [{ is: 'use', work: { is: 'judge', eye: 'house.examEye' } }, { is: 'use', work: { is: 'contest', contest: 'house.examDay' } }], says: [
        { says: 'It is a large jar, that once had pickles in it. The questions smell slightly.' },
        { says: 'The man with the cold sneezes, counts the slips, sneezes, and begins again.', hours: [8, 18] },
        { says: 'Along the wall stand forty small tables, all of them facing the same way, and on one lies a lucky onion.' },
      ] },
      { id: 'stone', name: 'The stone of plain answers', use: 'Lay a hand on it', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.trialStone' } }], says: [
        { says: 'It is dark and smooth, and at the height of a hand it is smoother. Beside it stands a chair, for afterwards.' },
        { says: 'A big man has his palm on it, and is telling it about his brother. The examiner is looking out of the window.', hours: [8, 18] },
        { says: 'It is quite cool. You had half expected it to say something.' },
      ] },
      { id: 'list', name: 'The list of those who passed', use: 'Read the names', does: [{ is: 'books', shelf: 'customs', label: 'Look up the rules' }], says: [
        { says: 'There are red circles beside some of them. Beside one is a heart, and it has been crossed out by an official.' },
        { says: 'A family has come to look at a name. They have brought a stool for the grandfather, a cake, and a drum.', hours: [8, 18] },
        { says: 'The oldest list is under four others. At one corner one can see that somebody passed in the year of the flood, and only just.' },
      ] },
    ],
  },
  {
    id: 'discipline', name: 'Discipline hall',
    things: [
      { id: 'rules', name: 'The forty-one rules', use: 'Read them', does: [{ is: 'use', label: 'Read what the reasons were', work: { is: 'library', library: 'house.scriptures' } }], says: [
        { says: 'They hang on forty-one boards. Between the eighteenth and the nineteenth there is one empty hook.' },
        { says: 'A boy is copying out Rule 9 for the fortieth time. He has begun to illustrate it.', hours: [8, 19] },
        { says: '“No geese,” says one that has been turned to the wall.' },
      ] },
      { id: 'bench', name: 'The bench for the public', use: 'Sit and listen', does: [{ is: 'use', work: { is: 'judge', eye: 'house.caseEye' } }], says: [
        { says: 'Small matters are heard with the door open. The bench has been polished by people who only wanted to look in for a moment.' },
        { says: 'The elder is listening to somebody. He listens with his whole face, and says nothing, and they are beginning to tell him the rest.', hours: [8, 18] },
        { says: 'There is nobody here. On the elder’s table stand a cup, a stone, and a toy horse that has been taken in evidence.', hours: [18, 8] },
        { says: 'There are two umbrellas under the bench, tied together, with a label: “Settle it yourselves.”' },
      ] },
      { id: 'cell', name: 'The cell with the open door', use: 'Step over the line', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.silentCell' } }, { is: 'wall' }], says: [
        { says: 'The door is open. Across the threshold somebody has drawn a line in chalk, and it has clearly been drawn again this morning.' },
        { says: 'On the far wall are four words, scratched in with a nail: “It was my turn.”' },
        { says: 'Somebody is sitting in the next one, and hums. When you listen, it stops.', hours: [6, 22] },
      ] },
    ],
  },
  {
    id: 'clanhall', name: 'Clan and ancestral hall',
    things: [
      { id: 'boards', name: 'The name boards', use: 'Read the names', does: [{ is: 'offer', label: 'Leave a bowl of rice', goods: [['spirit_rice', 2]], says: 'You may, says the steward, although you are not of the name. There are always a few of them who have nobody left to do it. He shows you which.', end: 'You put it down in front of a board at the end of the row. The steward reads the name out for you. It is a long one, and he does all of it.' }], says: [
        { says: 'They go up to the rafters in rows. The ones at the top are so dark that only the steward can still say who they are, and he may be making it up.' },
        { says: 'A pan without a handle hangs in the middle, over all of them.' },
        { says: 'One board is new. The wood is quite white, and the shavings have not been swept up yet.' },
        { says: 'A small girl is looking for her own name. She is told that she must be patient about that.', hours: [8, 19] },
      ] },
      { id: 'book', name: 'The book of the name', use: 'Ask to see it', does: [{ is: 'use', work: { is: 'library', library: 'house.clanShelf' } }], says: [
        { says: 'It lies on a stand of its own, and is as thick as a loaf. One does not lean on the stand.' },
        { says: 'It is open at the last page. The ink has been dry for some time, and all the same the steward blows on it.' },
        { says: 'A distant cousin is looking for proof of something. The steward turns the pages for him very slowly.', hours: [9, 17] },
      ] },
      { id: 'table', name: 'The long table', use: 'Look at the table', does: [{ is: 'use', work: { is: 'supply', house: 'house.clanTable' } }], says: [
        { says: 'It seats sixty, or ninety if they like each other. It is laid at one end, for one.' },
        { says: 'Underneath, somebody has been carving a dragon for three generations. It has got as far as the claws.' },
        { says: 'The steward is laying out place cards. He puts two of them together, stands there, and takes them apart again.', hours: [9, 19] },
      ] },
    ],
  },
  {
    id: 'garden', name: 'Herb garden and glasshouse',
    things: [
      { id: 'beds', name: 'The bed that is free', use: 'Look at the earth', does: [{ is: 'use', work: { is: 'grow', as: 'herbBed', crops: ['spiritGrass', 'dewLotus', 'bloodvine', 'jadeGinseng', 'flameLily'] } }, { is: 'books', shelf: 'wild', book: 'crops', label: 'Ask what grows when' }], says: [
        { says: 'The gardener has left one free, and put a stick in it with nothing on the label. “It is for somebody,” she says.' },
        { says: 'It has been dug as fine as flour. In the middle sits a robin, and is of the opinion that it was done for him.' },
        { says: 'There is a net over it, and a cat on the net, and a blackbird watching the cat.', seasons: ['spring', 'summer'] },
        { says: 'It has been covered with leaves for the winter. Something is asleep in there, and breathes.', seasons: ['winter'] },
      ] },
      { id: 'bench', name: 'The bench among the beds', use: 'Sit down', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.gardenBench' } }, { is: 'sit', says: 'You sit where the old gardener’s back used to hurt. A bee comes by, looks into your sleeve, and does not find what it was after.' }], says: [
        { says: 'From here one sees all of the beds, and that something wants doing in each of them. It is a hard bench to sit on for that reason.' },
        { says: 'A glove is lying on it, palm upwards, with a ladybird in it.' },
        { says: 'The seat has been mended with a spade handle. One can still read whose spade it was.' },
      ] },
      { id: 'shed', name: 'The gardener’s shed', use: 'Look in', does: [{ is: 'use', work: { is: 'borrow', lender: 'house.gardenShed' } }, { is: 'work', label: 'Help with the seedlings', says: 'Four trays of seedlings have come out of the glasshouse, and one of them has to go straight back in. She would like to know whether you can see which.', wrong: 'You lift it up, and the gardener shakes her head. They are as they should be, and would like to stay out.', end: 'You carry it in with both arms. By the time the door is shut they have already begun to lift their heads. “They sulk,” says the gardener. “But not for long.”', among: [
        { id: 'red', label: 'The tray with the red label', tell: 'In the tray with the red label they have laid all their leaves flat on the earth.' },
        { id: 'blue', label: 'The tray with the blue label', tell: 'In the tray with the blue label the stalks have gone glassy, like something that has been cooked.' },
        { id: 'chipped', label: 'The chipped tray', tell: 'In the chipped tray they are huddled together on the side that is away from the wind.' },
        { id: 'big', label: 'The biggest tray', tell: 'In the biggest tray every leaf has rolled itself up as small as a needle.' },
      ] }], says: [
        { says: 'Every tool has its outline drawn on the wall. One outline has nothing hanging on it, and it is the shape of a duck.' },
        { says: 'It smells of string, earth and apples. The apples are on the top shelf, and there are teeth marks in the shelf.' },
        { says: 'The gardener is sharpening something, and stops to listen to a thrush, and then goes on in time with it.', hours: [6, 18] },
      ] },
    ],
  },
  {
    id: 'stable', name: 'Stable',
    things: [
      { id: 'box', name: 'The last box', use: 'Look over the door', does: [{ is: 'use', work: { is: 'care', beast: 'house.stableHorse' } }], says: [
        { says: 'Eleven heads look out over eleven doors. Over the twelfth nobody is looking.' },
        { says: 'Somebody has hung a wreath of hay on the door. It is being eaten from the other side.' },
        { says: 'There is a name on the door, in chalk, and it is not quite dry, or else it has been licked.' },
      ] },
      { id: 'loft', name: 'The hay loft', use: 'Climb up', does: [{ is: 'use', work: { is: 'supply', house: 'house.stableStores' } }, { is: 'sit', label: 'Sit down in the hay', says: 'It is warm up there from all the breathing underneath. Somebody down below shifts from one hoof to the other three.' }], says: [
        { says: 'Hay up to the roof, and a hole in it as large as a boy. The boy is wanted downstairs.' },
        { says: 'There is one swallow’s nest per beam. The ostler goes round under them in a hat.', seasons: ['spring', 'summer'] },
        { says: 'It is getting low. One can see the boards, and somebody’s boot from last year.', seasons: ['winter', 'spring'] },
        { says: 'You put a hand in, and it is warm, and dry, and something in it squeaks.' },
      ] },
      { id: 'tack', name: 'The wall of saddles', use: 'Look at the leather', does: [{ is: 'work', label: 'Find the buckle that is going', says: 'A family is leaving in an hour, with four saddles. One of the buckles will not see the evening. The ostler has had the feeling all morning, and no time.', wrong: 'You pull at it with your whole weight. It creaks, and holds. It is not that one.', end: 'It comes away in your hand. The ostler looks at it, and at the smallest of the family, whose saddle it was, and puts on two new ones.', among: [
        { id: 'black', label: 'The black saddle', tell: 'The strap of the black saddle has a fine white line across it, just at the hole that is always used.' },
        { id: 'brown', label: 'The brown saddle', tell: 'Under the buckle of the brown saddle there is a little red dust on the leather.' },
        { id: 'small', label: 'The small saddle', tell: 'The tongue of the small saddle’s buckle is bent, and somebody has bent it back before.' },
        { id: 'pack', label: 'The pack saddle', tell: 'The pack saddle has been mended with yellow thread, and the yellow thread is down to its last three stitches.' },
      ] }], says: [
        { says: 'Eleven saddles, and a twelfth that is much too small for anybody. “My daughter’s,” says the ostler. “She is a blacksmith now. She is about so wide.”' },
        { says: 'It smells of oil and horse, and a little of plum cake. There is a plate behind the bridles.' },
        { says: 'A bridle with bells on it hangs apart from the others. It is for weddings, and for one horse who will not go without.' },
      ] },
    ],
  },
  {
    id: 'nursery', name: 'Beast nursery and infirmary',
    things: [
      { id: 'pen', name: 'The place behind the stove', use: 'Crouch down', does: [{ is: 'use', work: { is: 'care', beast: 'house.foundling' } }], says: [
        { says: 'The warmest place in the house has been fenced off with a chair. Somebody is living there who would rather not discuss it.' },
        { says: 'There is a bowl, a blanket and half of a shoe. The other half is on the foot of the one with the apron.' },
        { says: 'You hear breathing. It stops when yours does.' },
      ] },
      { id: 'table', name: 'The table where they are treated', use: 'Look on', does: [{ is: 'use', work: { is: 'judge', eye: 'house.sickEye' } }, { is: 'own', page: 'beast', label: 'See to a beast of your own' }], says: [
        { says: 'It has been scrubbed white, and has little scratches in it, and at one corner a row of small tooth marks, all from the same patient.' },
        { says: 'Somebody very large is being told that it will not hurt. He is holding the rabbit. It is he who is being told.', hours: [8, 20] },
        { says: 'A tortoise is on the table. It was brought in yesterday, and is thought to be ready to start.' },
      ] },
      { id: 'larder', name: 'The nine bowls', use: 'Look into them', does: [{ is: 'use', work: { is: 'supply', house: 'house.nurseryStore' } }], says: [
        { says: 'Mash, fish, clover, mash, something that moves, honey, gravel, and mash. The ninth bowl is empty, and there is a note in it.' },
        { says: 'A hedgehog is asleep in the third one. Nobody has the heart.' },
        { says: 'They have been licked so clean that one could see one’s face in them, and a face is looking out of one.' },
      ] },
      { id: 'eggs', name: 'The basket of eggs', use: 'Hold the lamp behind one', does: [{ is: 'work', label: 'Say which wants turning', says: 'They have to be turned, or whoever is inside grows on to the shell. One of the four has been forgotten since the morning. One can tell, if one takes one’s time.', wrong: 'You turn it over, and there is an indignant tap from inside. It had only just got comfortable.', end: 'You turn it with two fingers. For a moment nothing happens, and then something in there turns too, the other way, and settles down. You put it back into its hollow.', among: [
        { id: 'speckled', label: 'The speckled one', tell: 'The speckled one is warm on the top, and underneath it is as cool as a pebble.' },
        { id: 'blue', label: 'The blue one', tell: 'There is a fine dust on the blue one, and a straw lies across it that has not been moved.' },
        { id: 'big', label: 'The big one', tell: 'Against the lamp there is a shadow in the big one, and it hangs right over to one side.' },
        { id: 'brown', label: 'The brown one', tell: 'The brown one rolls a little, all by itself, always to the same side.' },
      ] }], says: [
        { says: 'Seven eggs, seven sizes, and a warm stone in the middle. One of them has a hat on, and nobody will say why.' },
        { says: 'It is very quiet in here. Somebody has tied cloth round the feet of the chair.' },
        { says: 'One of them has a crack in it, as fine as a hair. All of the nursery is walking on tiptoe.', seasons: ['spring', 'summer'] },
      ] },
    ],
  },
  {
    id: 'bathhouse', name: 'Bathhouse',
    things: [
      { id: 'pools', name: 'The four pools', use: 'Hang up your things', does: [{ is: 'use', work: { is: 'pool', pool: 'house.bath' } }], says: [
        { says: 'There is a nail for each guest. On the first hangs a robe that has been there since the spring. “He went home in a towel,” says the woman at the door.' },
        { says: 'Steam, and voices in it. They are talking about knees.', hours: [6, 23] },
        { says: 'A child is being washed who does not agree with it.', hours: [15, 21] },
        { says: 'The pools are being let out. A row of small dry islands comes up, and a comb.', hours: [23, 6] },
      ] },
      { id: 'bench', name: 'The bench in the steam', use: 'Sit down', does: [{ is: 'sit', says: 'You sit in the steam in a row of other people’s outlines. Nobody has a rank in here. One can only tell who has a belly.' }], says: [
        { says: 'Whoever sits down here says “ah”. It is not in the rules, but nobody has managed not to.' },
        { says: 'A general, a porter and a priest are sitting side by side. One finds that out later, when they have got dressed.' },
        { says: 'It is slippery at the one end. Everybody knows that, and moves up, and says nothing to whoever comes in.' },
      ] },
      { id: 'stove', name: 'The boiler', use: 'Look into the fire', does: [{ is: 'work', label: 'Give the stoker a hand', says: 'One of the four pools is getting cold, and there have been remarks. The stoker cannot leave the fire. Somebody would have to find out which of the pipes it is.', wrong: 'You lay a hand on it, and take it away again quickly. There is nothing the matter with that one.', end: 'You knock on it with the poker, twice. Something gives a gulp, goes along the wall, and arrives. In there somebody says “ah”.', among: [
        { id: 'first', label: 'The first pipe', tell: 'There are drops standing on the first pipe, and they are cold ones.' },
        { id: 'second', label: 'The second pipe', tell: 'The cat, who lies on the second pipe every day, is lying on the floor beside it.' },
        { id: 'third', label: 'The third pipe', tell: 'The third pipe does not tick. All of the others tick.' },
        { id: 'fourth', label: 'The fourth pipe', tell: 'Somebody has hung stockings on the fourth pipe, and they are still wet.' },
      ] }], says: [
        { says: 'The stoker has been here since four, and is the only one in the house who has never been in the water. “I know what is in it,” he says. “Me.”' },
        { says: 'He is roasting a chestnut on the shovel, and one more, since you have come.', seasons: ['autumn', 'winter'] },
        { says: 'The boiler hums to itself. The stoker hums a third below it, and does not know that he does.' },
      ] },
      { id: 'towels', name: 'The woman with the towels', use: 'Wait your turn', says: [
        { says: '“Washed?” she says. You have washed. “Behind the ears?”' },
        { says: 'She folds a towel, puts it on the pile, takes it off again, and folds it properly.' },
        { says: 'She knows everybody here by their backs, she says, and it is remarkable what people think that they are hiding.' },
        { says: '“You have been here before,” she says. “I never forget a towel.”', known: STRANGER },
      ] },
    ],
  },
];
