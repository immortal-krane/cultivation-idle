// DRAFTS: what the seventeen kinds of building let one do (docs/world-plan/TWO-LANDS-PLAN.md, section 10). NOTHING OF THE GAME
// MAY IMPORT THIS FILE: a kind the owner has said yes to is a line in APPROVED_ROOMS (spots/list.ts), and
// `node scripts/ship-spots.mjs` writes it to shipped.ts. The owner has read none of these yet.
import type { RoomKind, RoomThing } from './types';

const STRANGER = 3, TEA = 6;

/** The door of a family, whatever they live from. */
const door = (says: RoomThing['says']): RoomThing => ({ id: 'door', name: 'The door of the house', use: 'Knock', says });
const shutChest = (days: number): RoomThing => ({
  id: 'chest', name: 'A chest', use: 'Look at it',
  says: [{ says: 'It is shut, and it is theirs. They have asked you to sit down, not to look into the chest.' }, { says: 'A shut chest with a cat on it. As locks go it is a good one.' }],
  leave: { days, not: 'It is shut, and it is somebody else’s. So it stays shut.' },
});

export const ROOM_KINDS: RoomKind[] = [
  {
    id: 'herbs', name: 'Herb shop and pharmacy',
    things: [
      { id: 'counter', name: 'The herbalist’s counter', use: 'Trade, or have a wound seen to', does: [{ is: 'market', label: 'Trade, or have a wound seen to' }], says: [
        { says: 'A small brass weight has been put on the bill for the lamp oil, so that nobody has to read it.' },
        { says: 'Something bitter is drying on the counter in rows. The third row has a gap, and beside the gap sits a boy who is looking at the ceiling.' },
        { says: 'There is a cushion for the wrist, worn in the middle. Everybody who has ever felt ill here has put it in the same place.' },
      ] },
      { id: 'drawers', name: 'The herb drawers', use: 'Look through them', does: [{ is: 'books', shelf: 'wild', book: 'crops', label: 'Ask what grows when' }], says: [
        { says: 'There are a hundred and eight drawers. A hundred and seven have a label, and the last one has a question mark.' },
        { says: 'You pull one out and it is all roots. You pull out the one beside it, and it is the same roots, but with a higher price on them.' },
        { says: 'Whoever wrote the labels had a fine hand until about the sixtieth drawer. After that they were in a hurry.' },
        { says: 'Half of the drawers are empty. “Winter,” says the label on the whole cabinet, on a string, and one turns it round in spring.', seasons: ['winter'] },
      ] },
      { id: 'scales', name: 'The scales', use: 'Look at the scales', does: [
        { is: 'work', label: 'Weigh out the day’s packets', says: 'Three packets of the same tea lie on the counter. They should all weigh the same, and one of them does not. It wants finding before the customer does.', wrong: 'You put it on the scales, and the beam lies level. Not that one.', end: 'You mend the packet and tie it up again. The knot is not as good as the others, and it is left as it is, so that they know which one was yours.', among: [
          { id: 'left', label: 'The one on the left', tell: 'The left one has been tied twice round, because there was too much string left over.' },
          { id: 'middle', label: 'The one in the middle', tell: 'The middle one has a soft corner, as if the paper had been folded for something larger.' },
          { id: 'right', label: 'The one on the right', tell: 'A few crumbs of tea lie by the right one, and the cat has been sitting next to it.' },
        ] },
      ], says: [
        { says: 'With nothing on it, the beam hangs quite level. You breathe out, and it does not any more.' },
        { says: 'One pan is brighter than the other. That is the one the customers look at.' },
      ] },
      { id: 'furnace', name: 'The small furnace in the back', use: 'Look at the furnace', leave: { days: TEA, not: 'It is the herbalist’s own furnace, and it is warm. That is no place for somebody she does not know.' }, does: [{ is: 'bench', craft: 'alchemy', label: 'Work at the furnace' }], says: [
        { says: 'A small furnace with a good door. On the wall above it is a list of what went wrong and on which day, and it is an honest list.' },
      ] },
    ],
  },
  {
    id: 'shop', name: 'Shop: cloth, pots, mixed goods',
    things: [
      { id: 'counter', name: 'The counter', use: 'Buy and sell', does: [{ is: 'market' }], says: [
        { says: 'The counter has a groove in it where forty years of coins have been pushed across.' },
        { says: 'An abacus, a cup of cold tea, and a note that says “back soon”. The keeper is standing behind it.' },
        { says: 'A list of who owes what hangs on a nail. It has been turned to the wall, out of kindness, with the writing showing through.' },
      ] },
      { id: 'shelf', name: 'The shelves', use: 'See what there is', does: [{ is: 'market', label: 'Ask what is for sale' }, { is: 'books', shelf: 'travel', book: 'towns', label: 'Ask what other towns sell' }], says: [
        { says: 'What sells is at the height of the hand. What does not sell is at the height of the eye, so that one has at least seen it.' },
        { says: 'This week everything on the top shelf is blue. Nobody can say how that came about.' },
        { says: 'There is a pale square in the dust. Something stood here for a very long time, and yesterday somebody wanted it.' },
        { says: 'Seven umbrellas, all open, because it is the only way to see the pattern. One has to go round them.', seasons: ['spring', 'summer'] },
        { says: 'They have brought the hand warmers down from the loft. There is still last winter’s ash in one of them.', seasons: ['autumn', 'winter'] },
      ] },
      { id: 'backroom', name: 'The back room', use: 'Look in', says: [
        { says: 'Boxes, a bed for the afternoon, and a broom that has been hidden from somebody.' },
        { says: 'It is the same goods as in front, only without the smile.' },
        { says: 'A child is doing sums on the lid of a crate. One of them is wrong, and the crate has been sold like that.', hours: [15, 20] },
      ] },
    ],
  },
  {
    id: 'stall', name: 'Market stall',
    things: [
      { id: 'counter', name: 'The stall', use: 'Trade', does: [{ is: 'market' }], says: [
        { says: 'It all fits into two baskets and is unpacked every morning in the same order, down to the last radish.', hours: [5, 12] },
        { says: 'By now there is more table than goods. What is left has been moved to the front and turned with its better side to the road.' },
      ] },
      { id: 'goods', name: 'The goods', use: 'Look', says: [
        { says: 'You may look, says the sign. Below that, smaller, it says what happens to those who squeeze.' },
        { says: 'Everything has its price on it. A second price has been crossed out below it, and it is not clear whether there ever was one.' },
        { says: 'Cabbages. They have been built up like a wall, and the one that everybody would like is at the bottom.', seasons: ['autumn', 'winter'] },
        { says: 'The first greens of the year, tied in bundles that are mostly string.', seasons: ['spring'] },
      ] },
    ],
  },
  {
    id: 'smithy', name: 'Smithy and workshop',
    things: [
      { id: 'counter', name: 'What is for sale', use: 'Buy and sell', does: [{ is: 'market' }], says: [
        { says: 'The good pieces hang on the wall. The pieces that nearly were good lie in a box, and are cheaper, and most people here own one.' },
        { says: 'Nothing here has a name on it. “If it is good they will ask who made it,” it says on the beam.' },
      ] },
      { id: 'anvil', name: 'The anvil', use: 'Work at it', does: [{ is: 'bench', craft: 'forging', label: 'Work at the anvil' }, { is: 'books', shelf: 'crafts', book: 'ores', label: 'Ask where which ore lies' }], says: [
        { says: 'It rings if you only lay your hand on it. Somebody has left a horseshoe on its horn, for luck or to cool.' },
        { says: 'The anvil is older than the house. They built round it, because nobody wanted to carry it.' },
        { says: 'It is still warm. A cup of water stands beside it, and the cup is warm as well.', hours: [16, 22] },
      ] },
      { id: 'bench', name: 'The workbench', use: 'Look at the work', does: [{ is: 'bench', craft: 'enchanting', label: 'Work at the bench' }], says: [
        { says: 'Every tool has its own outline painted on the wall behind it. One outline has been empty for years, and nobody has painted it over.' },
        { says: 'A half-made thing lies in the vice. From the front it is going to be a drawer. From behind it is not going to be anything.' },
        { says: 'Shavings up to the ankle. Something is asleep in them. It is somebody’s child, and it has been covered with more shavings.', hours: [13, 16] },
      ] },
      { id: 'vat', name: 'The vats', use: 'Look into them', says: [
        { says: 'Blue. You hold the rail with both hands, and even so one of your cuffs is blue when you leave.' },
        { says: 'The cloth goes in yellow and comes out green, and turns blue while you are looking at it. The dyers do not watch any more. They watch the people watching.' },
      ] },
      { id: 'gluepot', name: 'The glue pot', use: 'Smell it', says: [{ says: 'You did it, and there is nobody else to blame. It was once a great many hooves.' }, { says: 'The brush stands up in it by itself. The brush has stood up in it since spring.' }] },
    ],
  },
  {
    id: 'inn', name: 'Inn',
    things: [
      { id: 'counter', name: 'The innkeeper’s counter', use: 'Ask for a meal or a bed', does: [{ is: 'restaurant' }, { is: 'bed' }], says: [
        { says: 'Eleven keys on eleven hooks. The room for the twelfth is said to have a draught.' },
        { says: 'The soup of the day is written on a slate. It has been the same day for some time.' },
        { says: 'A bell stands on the counter with a sign that asks you not to ring it. One would like to know the story.' },
      ] },
      { id: 'bed', name: 'A guest’s bed', use: 'Ask for a bed', does: [{ is: 'bed' }], says: [
        { says: 'A bed, a hook, a jug. Whoever slept here last folded the blanket better than they had found it.' },
        { says: 'It has been made with a corner turned back, like the page of a book somebody means to go on with.' },
        { says: 'There is a warm brick in it, wrapped in a stocking. You find it with your hand, and are frightened.', seasons: ['winter'] },
      ] },
      { id: 'stove', name: 'The stove', use: 'Cook something', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something' }, { is: 'books', shelf: 'crafts', book: 'dishes', label: 'Look into the cookery book' }], says: [
        { says: 'It is a big stove with four places, and one of them is for guests. The cook has drawn a line on the floor, and it is a friendly line.' },
        { says: 'Something is on that smells of ginger and has a lid on it. It is not yours, and you have been seen looking.' },
      ] },
      { id: 'table', name: 'A table', use: 'Sit down', does: [{ is: 'sit', says: 'You take the end of the bench, by the wall. After a while the room forgets that you are there, and you can hear yourself breathe.' }], says: [
        { says: 'Two carters are talking about a bridge. A woman eats by herself and enjoys it. There is a place free at the end.', hours: [17, 24] },
        { says: 'At this hour there is only a man with a letter. He has read it, folded it, and is unfolding it again.', hours: [0, 17] },
        { says: 'Somebody has cut a game into the table top, and a later guest has cut in the rules.' },
        { says: 'A family is having a birthday at the long table. Nobody will say whose, because he has asked them not to.', hours: [17, 24] },
        { says: 'All the wet boots stand by the stove in a half circle, as if one of them were telling the rest a story.', seasons: ['autumn', 'winter'] },
      ] },
      { id: 'guestbook', name: 'The guest book', use: 'Read in it', says: [
        { says: '“Slept well.” “Slept well.” “Slept well, but the man in the next room did not, and told me so.”' },
        { says: 'On one page somebody has written only a date. Below it, a year later to the day and in the same hand, “She came.”' },
        { says: '“The noodles are too long,” writes a guest. Under that, in the cook’s hand, “No.”' },
        { says: 'A child has drawn the inn, with smoke, and everybody who was in it that night standing on the roof.' },
      ] },
    ],
  },
  {
    id: 'teahouse', name: 'Teahouse',
    things: [
      { id: 'tea', name: 'A tea table', use: 'Sit down for tea', does: [{ is: 'teahouse' }, { is: 'sit', label: 'Only sit', says: 'You hold the cup until it is no longer hot. It is a good way of telling the time when you do not want to know it.' }], says: [
        { says: 'Two old men are arguing about a horse that has been dead for twenty years. It was a good horse. They agree on that.' },
        { says: 'The table has a ring on it from every cup it ever had. You put yours down, and it fits one of them.' },
        { says: 'At the next table they stop talking as you sit down. Then they notice that you are only thirsty, and go on. It is about a nephew.' },
      ] },
      { id: 'stage', name: 'The stage', use: 'Look at the stage', says: [
        { says: 'A stool, a small table, and a block of wood to bang on it at the exciting parts. The block has a dent, and the table has a larger one.' },
        { says: 'The storyteller has stopped at the place where the door opens. He will go on tomorrow. Everybody knows who is behind the door, and everybody will come.', hours: [17, 24] },
      ] },
      { id: 'counter', name: 'The tea master’s counter', use: 'Ask what there is', does: [{ is: 'teahouse', label: 'Ask what there is' }, { is: 'books', shelf: 'travel', book: 'rumours', label: 'Ask what the old maps say' }], says: [
        { says: 'Forty tins, and he does not look at the labels. The labels are for you.' },
        { says: 'He pours the first water away. You must have looked as if that were a pity, because he does it again, more slowly.' },
      ] },
    ],
  },
  {
    id: 'auction', name: 'Auction house',
    things: [
      { id: 'rostrum', name: 'The rostrum', use: 'Ask what goes under the hammer', does: [{ is: 'auction' }], says: [
        { says: 'The hammer lies on a small cushion. The block that it comes down on does not have one.' },
        { says: 'A step has been built in behind it, out of sight. The auctioneer is not as tall as he is on the hall’s day.' },
      ] },
      { id: 'catalogue', name: 'The catalogue', use: 'Read the lots', does: [{ is: 'auction', label: 'See the lots' }], says: [
        { says: 'Somebody has been through it with a pencil and has put a small cross by one lot. Somebody else has rubbed it out, not quite.' },
        { says: '“Condition: as one would be oneself, at that age.”' },
      ] },
      { id: 'boxes', name: 'The viewing room', use: 'Walk round', says: [
        { says: 'Each thing lies on its own piece of cloth, and has a number and a porter. The porters have been told to look as if they were not looking.' },
        { says: 'A man has been standing in front of the smallest box since you came in. He is trying so hard not to look interested that three others have joined him.' },
      ] },
      { id: 'seat', name: 'The gallery', use: 'Sit upstairs', does: [{ is: 'sit', says: 'From up here you see the hands before the faces. The ones who really want a thing sit on theirs.' }], says: [{ says: 'From the gallery one sees everybody’s hat. There is a reason why the serious buyers do not wear one.' }] },
    ],
  },
  {
    id: 'office', name: 'Government hall and barracks',
    things: [
      { id: 'board', name: 'The board', use: 'Read what the town wants done', does: [{ is: 'board' }], says: [
        { says: 'Three new notices, a great many old nails, and the corner of one that somebody took down in a temper.' },
        { says: 'At the very bottom, at the height of a child, a notice about a lost duck. It has been stamped like all the others.' },
      ] },
      { id: 'map', name: 'The map table', use: 'Look at the map', does: [{ is: 'board', label: 'Ask what threatens the town' }, { is: 'books', shelf: 'travel', book: 'rumours', label: 'Ask about the places with no road' }], says: [
        { says: 'The roads are brown and the river is blue. Where the land ends somebody has drawn a face, and it is the captain’s.' },
        { says: 'Little flags stand where trouble was seen. One has been standing in the kitchen for a week. Nobody admits to it.' },
      ] },
      { id: 'records', name: 'The record shelves', use: 'Look something up', does: [{ is: 'books', shelf: 'travel', book: 'towns', label: 'Look up the towns' }, { is: 'books', shelf: 'customs', book: 'sects', label: 'Look up the sects' }], says: [
        { says: 'Births on the left, deaths on the right, and taxes all the way along the middle.' },
        { says: 'A roll of old notices. “The bridge at the mill is not to be used.” “The bridge at the mill may be used.” “There is no bridge at the mill.”' },
        { says: 'A slip of paper lies in the year of the great flood. It is a shopping list, and it says rice, oil, rope, rope, rope.' },
      ] },
      { id: 'rack', name: 'The weapon rack', use: 'Look, and keep your hands down', says: [
        { says: 'Twelve spears, and all of them have been polished. One has been polished by somebody who was thinking of something else.' },
        { says: 'A sign says how many there should be. You count, and there is one more than that. That is a different sort of worry.' },
      ] },
    ],
  },
  {
    id: 'hall', name: 'Cultivators’ halls',
    things: [
      { id: 'desk', name: 'The clerk’s desk', use: 'Ask about the craft unions', does: [{ is: 'union' }], says: [
        { says: 'The rolls of six crafts lie here side by side. The cooks’ roll has a stain, and the clerk will tell you that it was a very good sauce.' },
        { says: 'The clerk has three brushes behind his ear, and is looking for a brush.' },
      ] },
      { id: 'bench', name: 'The hall’s benches', use: 'Work at one', does: [
        { is: 'bench', craft: 'formations', label: 'Lay out a formation' }, { is: 'bench', craft: 'talismans', label: 'Draw a talisman' }, { is: 'bench', craft: 'enchanting', label: 'Cut a glyph' }, { is: 'bench', craft: 'puppetry', label: 'Work on a puppet' },
      ], says: [
        { says: 'Each bench has the marks of its own craft: burns, cuts, ink. The fourth has all three, and a dent the shape of a forehead.' },
        { says: 'A student is ruling lines. She does not look up, so as not to breathe on them.', hours: [8, 18] },
      ] },
      { id: 'exam', name: 'The examination table', use: 'Look at it', does: [{ is: 'union', label: 'Ask about the examination' }], says: [
        { says: 'A bare table and a sandglass. Someone has scratched very small on the underside, where only those find it who have dropped something: “It is nearly over.”' },
      ] },
      { id: 'shelf', name: 'The hall’s shelf', use: 'Take a book down', does: [{ is: 'books', shelf: 'crafts' }], says: [
        { says: 'What each craft is good for, before one has spent anything on it. The most useful of them is the thinnest.' },
      ] },
    ],
  },
  {
    id: 'arena', name: 'Halls called arenas',
    things: [
      { id: 'ring', name: 'The ring', use: 'Look at the sand', says: [
        { says: 'The sand has been raked in circles. There is one set of footprints in it, going in.' },
        { says: 'Two of them are having a bout that has been going on since breakfast. Neither has touched the other, and both are out of breath.', hours: [7, 12] },
        { says: 'An old man sweeps the ring and stops now and then, with the broom held just so. Nobody here has ever asked him about it.', hours: [18, 24] },
      ] },
      { id: 'posts', name: 'The posts', use: 'Look at the posts', says: [
        { says: 'The straw has been wound new, but only at the height where people hit. Further up it is grey, and birds have been at it.' },
        { says: 'One post leans. It leans towards the door, away from everybody.' },
      ], does: [{ is: 'sit', label: 'Sit down by the wall', says: 'You sit with your back to the boards and listen to somebody else’s knuckles. There is a rhythm in it, once they stop trying.' }] },
      { id: 'ranking', name: 'The ranking board', use: 'Read the names', says: [
        { says: 'The top name has been there for so long that the wood round it has a different colour. The second name is new. The second name is always new.' },
        { says: 'The last place is a nail with nothing on it. It is the only one, says the herald, that everybody here has held.' },
      ] },
    ],
  },
  {
    id: 'shrine', name: 'Shrine and temple',
    things: [
      { id: 'bowl', name: 'The incense bowl', use: 'Look into the bowl', does: [{ is: 'feast' }], says: [
        { says: 'A hundred thin grey stalks in the ash, all leaning the way of the door. The one that is still burning stands up straight.' },
        { says: 'There is a dried plum among the ashes. Somebody had no incense, and gave what they had.' },
      ] },
      { id: 'bell', name: 'The bell', use: 'Listen', says: [
        { says: 'You only touch it with a knuckle. It says nothing that anybody would hear. But the sparrow on the beam turns its head.' },
        { says: 'The rope has been mended in five colours. People here bring wool from home for it.' },
      ] },
      { id: 'cushion', name: 'A cushion', use: 'Kneel down', does: [{ is: 'sit', says: 'You sit where a great many knees have been before yours. The cushion knows better than you do how it is done.' }, { is: 'wall' }], says: [
        { says: 'It has two hollows in it, and they are not the same depth. Whoever made them favoured the left knee.' },
        { says: 'An old woman makes room without opening her eyes.', hours: [5, 9] },
      ] },
      { id: 'desk', name: 'The desk with the slips', use: 'Read what is on it', does: [{ is: 'books', shelf: 'customs', book: 'feasts', label: 'Read about the feasts' }], says: [
        { says: 'Slips of paper, a brush, and a dish for a coin. “Wishes,” says a card. “One at a time. It gets confused.”' },
        { says: 'One slip has fallen on the floor. You put it back without reading it, all but the first word, and that is “sorry”.' },
      ] },
    ],
  },
  {
    id: 'library', name: 'Library and scripture tower',
    things: [
      { id: 'shelf', name: 'The shelves', use: 'Take a book down', does: [
        { is: 'books', shelf: 'teaching', label: 'The shelf of teaching' }, { is: 'books', shelf: 'crafts', label: 'The shelf of crafts' }, { is: 'books', shelf: 'wild', label: 'The shelf of herbs and beasts' }, { is: 'books', shelf: 'travel', label: 'The shelf of travel' },
      ], says: [
        { says: 'It smells of dust, camphor and other people’s evenings. The books at the end have not been moved, and their neighbours lean away from them.' },
        { says: 'A gap on the third shelf, and in the gap a slip of paper with a name and a date. The date is eleven years ago. The librarian has not given up hope.' },
      ] },
      { id: 'desk', name: 'A reading desk', use: 'Sit down at it', does: [{ is: 'sit', says: 'You sit in front of an open page and do not turn it. Nobody here would think that odd.' }], says: [
        { says: 'It has been put where the light falls in the afternoon. In the morning people move the desk, and in the evening somebody moves it back.' },
        { says: 'A reader has gone to sleep on his arms. Somebody has put a bookmark in his sleeve.', hours: [13, 23] },
      ] },
      { id: 'stairs', name: 'The stairs with the rope', use: 'Look up the stairs', does: [{ is: 'sect', label: 'Ask who may go up' }], says: [
        { says: 'A red rope hangs across the third step. It has been unhooked so often that the hook shines, and never by you.' },
      ] },
    ],
  },
  {
    id: 'sect', name: 'Sect halls',
    things: [
      { id: 'board', name: 'The mission board', use: 'Speak with whoever keeps it', does: [{ is: 'sect' }], says: [
        { says: 'What is urgent hangs at the top. What has been urgent for three months hangs a little lower.' },
        { says: '“Bring back the ladder,” says one, with no name and no reward. It has been signed by eleven people.' },
      ] },
      { id: 'counter', name: 'The hall’s counter', use: 'Speak with whoever keeps it', does: [{ is: 'sect' }], says: [{ says: 'Behind it stands somebody who has heard every reason why, and would still like to hear yours.' }] },
      { id: 'bench', name: 'The hall’s bench', use: 'Work at it', does: [{ is: 'bench', craft: 'alchemy', label: 'Work at the furnace' }, { is: 'bench', craft: 'talismans', label: 'Work at the desk' }, { is: 'bench', craft: 'forging', label: 'Work at the anvil' }], says: [
        { says: 'Wipe it down when you have finished, says a small sign. Somebody has wiped it so hard that half of the sign has gone.' },
      ] },
      { id: 'stove', name: 'The kitchen stove', use: 'Cook something', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something' }], says: [
        { says: 'The rice pot is as large as a bath, and once was one. It is an old story, and the cook does not like it.' },
        { says: 'The kitchen has been scrubbed for the night. One bowl has been left out on the table, with a plate over it, for whoever comes late.', hours: [20, 5] },
      ] },
      { id: 'bed', name: 'A disciple’s bed', use: 'Look, and do not sit', says: [
        { says: 'It has been made so tightly that one could bounce a pebble on it. Under it stand a pair of shoes, a box, and a second pair of shoes that nobody is supposed to know of.' },
        { says: 'There is a letter from home under the pillow. A corner looks out. The corner says that the goat is well.' },
      ] },
      { id: 'mat', name: 'A mat', use: 'Sit down', does: [{ is: 'sit', says: 'Forty mats, and each has its own place in the row. You take the one that has been left for you, and it is not the last.' }, { is: 'wall' }], says: [
        { says: 'A row of mats, a bare wall, and a stick in the corner for those who fall asleep. The stick has dust on it. Nobody here falls asleep twice.' },
      ] },
      { id: 'rack', name: 'The weapon rack', use: 'Look at the blades', says: [
        { says: 'Practice blades, all with the edge taken off. Someone has tied a thread round one so as to find it again, and four others have done the same.' },
      ] },
      { id: 'shelf', name: 'The hall’s books', use: 'Take one down', does: [{ is: 'books', shelf: 'teaching' }], says: [{ says: 'They have been read by people with ink on their fingers. One can follow the same thumb through the whole of a chapter, and see where it gave up.' }] },
    ],
  },
  {
    id: 'home', name: 'Private home',
    stories: [
      'There is a small coat on a hook by the door, and nobody in the house would fit it. “He is a head taller than I am now,” says the woman. “He laughs at it every time. I know. That is what I keep it for.”',
      'The husband and the wife both tell you, one after the other and each behind a hand, that they have saved up for a surprise. It is the same surprise. You look at the ceiling for some time.',
      'They have a chair that no one sits on. You ask. “The grandfather’s,” they say. He comes in from the garden and tells you that he has never liked it.',
      'A wall of the front room has been painted three times this year. The daughter is choosing a colour for when she gets married. She has not met anybody. She would like to be ready.',
      'There is a clean plate on the table more than there are people. “My brother went to sea,” the man says. “He said, for dinner on the ninth. He did not say of which month.”',
      'A bird with one wing lives in the kitchen, and has done so for six years. It is under the impression that it is the head of the house. Nobody has found a kind way of telling it.',
    ],
    things: [
      door([
        { says: '“Yes?” says a woman with flour on her arms. She is not unfriendly. She has only got something on the stove.' },
        { says: 'A child opens, looks at you from the feet up, shouts “It is nobody!” into the house, and shuts the door again.' },
        { says: '“We have already got one,” says the man at the door, before you have said anything.' },
        { says: 'They are at supper. Somebody comes with the chopsticks still in one hand and says that you will have to speak up, because the uncle is telling the one about the bridge.', hours: [17, 21] },
        { says: 'Nobody answers. From inside comes the breathing of a great many people in a small room.', hours: [22, 5] },
        { says: '“Not today,” someone calls. “The roof has let the rain in, and we are finding out where it has got to.”', seasons: ['spring', 'summer'] },
        { says: '“Oh, it is you,” they say, and stand to one side. There are four pairs of shoes by the door, and a space next to them. “Mind the step. Everybody minds it the second time.”', known: STRANGER },
        { says: '“Come in, come in, you are letting the cold in.” The grandmother has already put a cup on the table. She asks what you have been eating, and does not think much of it.', known: STRANGER, seasons: ['autumn', 'winter'] },
        { says: 'They do not come to the door any more when it is you. They only call out where the tea is.', known: TEA },
      ]),
      { id: 'table', name: 'The family’s table', use: 'Sit down', leave: { days: STRANGER, not: 'It is laid for people who live here. You have not been asked to sit down.' }, says: [
        { says: 'Rice, greens and a small fish that everybody is very polite about. What worries them this year is the roof.', hours: [17, 21] },
        { says: 'They talk about whether the boy should learn to read. The boy is reading, under the table, and says nothing.' },
        { says: 'You are asked to settle whether it rained on the day of the wedding. You were not here. Nor, it turns out, were they.' },
        { says: 'They are counting jars for the winter. It comes to one less each time, and everybody looks at the youngest.', seasons: ['autumn', 'winter'] },
        { says: 'You get tea in the cup with the chip. It is the one the family uses. The good cups are for people one does not know.', known: TEA },
      ] },
      { id: 'stove', name: 'The family’s stove', use: 'Look at the pot', leave: { days: TEA, not: 'It is somebody’s dinner. One does not lift a lid in a strange house.' }, does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something for everybody' }], says: [
        { says: 'You may use it if you leave some for the others, and there are seven others.' },
      ] },
      { id: 'altar', name: 'The family’s altar', use: 'Look at it', says: [
        { says: 'Six name boards, an orange, and a cup of wine. It is good wine. The living here drink the other sort.' },
        { says: 'The oldest board cannot be read any more. They still call him Great-great-uncle, and tell him about the rain.' },
      ] },
      { id: 'loom', name: 'The loom', use: 'Look at the cloth', says: [
        { says: 'It is a hand’s breadth longer than yesterday. There is a mistake in it, near the beginning, and she has gone on making it all the way along, so that it is a pattern.' },
      ] },
      { id: 'bed', name: 'Somebody’s bed', use: 'Look, and leave it', says: [{ says: 'It is somebody’s bed. A small cloth tiger lies in it, tucked in to the chin.' }, { says: 'It is somebody’s bed, and still has somebody’s shape.' }] },
      shutChest(TEA),
    ],
  },
  {
    id: 'farm', name: 'Farmhouse, yard and field',
    stories: [
      'Two apple trees stand in the yard, much too close together. “One for him and one for me,” she says. “We were cross that year.” They have grown into each other, and nobody can tell whose apples are whose.',
      'The farmer has a stone in his field that he ploughs round. His father ploughed round it as well. Last spring he dug it up, out of curiosity. It was a stone. He has put it back.',
      'A line has been cut into the doorpost for each year the river came into the house. There is one for the year when it did not, because people had got used to it.',
    ],
    things: [
      door([
        { says: '“If it is about the gate, we know,” says the farmer.' },
        { says: 'A dog comes out first and then nobody for a long time. The dog is very sorry about it.' },
        { says: 'They are all out in the field. A note on the door says which field, and that there is water in the jug.', hours: [6, 17], seasons: ['spring', 'autumn'] },
        { says: 'Everybody has gone to bed. It is the hour when only the pig is awake, and she does not answer doors.', hours: [21, 4] },
        { says: '“There you are,” they say, and give you something to carry in, as they would anybody who belongs here.', known: STRANGER },
      ]),
      { id: 'gate', name: 'The gate', use: 'Look at the gate', says: [
        { says: 'It is tied up with string. Whoever tied it has tied it so well that the family climbs over beside it.' },
        { says: 'You shut it behind you. In the window somebody nods, and takes you for a better person than they did before.' },
      ] },
      { id: 'well', name: 'The well', use: 'Draw some water', does: [{ is: 'water' }], says: [
        { says: 'The bucket comes up with half the sky in it and one leaf.' },
        { says: 'The rope has worn five grooves into the stone, and yours goes into the deepest without being asked.' },
        { says: 'There is ice in the bucket, as thin as a lid. It breaks with a small, clear note.', seasons: ['winter'] },
      ] },
      { id: 'trough', name: 'The trough', use: 'Look at who is there', says: [
        { says: 'Five hens and a goose. The goose is standing in the trough, and the hens are waiting until she has finished being right.' },
        { says: 'The water is clean, and there is a stick in it that leads up to the edge. It is for the mice. The farmer’s wife says that it is for nothing in particular.' },
      ] },
      { id: 'scarecrow', name: 'The scarecrow', use: 'Look it in the face', says: [
        { says: 'It is wearing a better coat than the farmer. A sparrow is sitting on its arm and has clearly been there for some time.' },
        { says: 'It has the face of somebody’s brother-in-law. You learn later that this was on purpose.' },
      ] },
      { id: 'field', name: 'The edge of the field', use: 'Ask what wants doing', does: [
        { is: 'work', says: 'They would like a hand, but not everywhere. Four beds lie next to one another, and one of them cannot wait until tomorrow.', wrong: 'You kneel down, and have a look, and it is doing very well. You leave it alone.', end: 'You do the row, and then the one next to it, since you are down there. Somebody brings out a bowl, and nobody calls it dinner.', among: [
          { id: 'first', label: 'The first bed', tell: 'The leaves in the first bed hang down like wet washing, and it has not rained.' },
          { id: 'second', label: 'The second bed', tell: 'In the second bed there are neat round bites along the edges, and something green has just stopped moving.' },
          { id: 'third', label: 'The third bed', tell: 'The third bed has come up twice as thick as the others. It is very pretty, and half of it is weeds.' },
          { id: 'fourth', label: 'The fourth bed', tell: 'A hen has been in the fourth bed. She has made herself comfortable.' },
        ] },
        { is: 'books', shelf: 'wild', book: 'crops', label: 'Ask what does well here' },
      ], says: [
        { says: 'It is all just up, and the farmer walks along it with his hands on his back, as if he had nothing to do with it.', seasons: ['spring'] },
        { says: 'It wants water in the morning, and weeding all day, and looking at in the evening.', seasons: ['summer'] },
        { says: 'Half of it has been cut. A row of bent backs is moving across the other half and singing something about a mother-in-law.', seasons: ['autumn'] },
        { says: 'There is nothing to see but straight lines under the frost. “Resting,” they say. They do not mean the field.', seasons: ['winter'] },
      ] },
      { id: 'table', name: 'The kitchen table', use: 'Sit down', leave: { days: STRANGER, not: 'It is laid for those who have been in the field since four.' }, says: [
        { says: 'They eat without a word until the bowls are empty. Then they all speak at once, and it is about the neighbour’s ox.' },
        { says: 'There is a place at the end that is always free, and is always somebody’s. Today it is yours.', known: TEA },
      ] },
      shutChest(TEA),
    ],
  },
  {
    id: 'barn', name: 'Barn, shed, mill, granary',
    things: [
      { id: 'sacks', name: 'The sacks', use: 'Look at the sacks', does: [
        { is: 'work', says: 'They have to go up to the loft, and a sack with a hole in it empties itself on the way. One of these has a hole.', wrong: 'You turn it round, twice. It is a perfectly good sack. A mouse walks out from behind it and looks at you.', end: 'You sew it up with a needle as long as your hand and carry it up after the rest. There is a trail on the ladder all the same, from before you came. The hens will see to that.', among: [
          { id: 'near', label: 'The one by the door', tell: 'By the door the hens are standing much closer together than hens do for company.' },
          { id: 'mid', label: 'The one in the middle', tell: 'The one in the middle leans on its neighbour. It has no reason to be so tired.' },
          { id: 'far', label: 'The one at the back', tell: 'It is dark at the back, but you can hear it: a very small sound, like rain on paper.' },
          { id: 'top', label: 'The one on the top', tell: 'Something falls on your sleeve, and then again, one grain at a time.' },
        ] },
      ], says: [
        { says: 'Each has a knot in its ear. One knot is rice, two is beans, and three, says the farmhand, is that somebody was talking to him.' },
        { says: 'There is a hollow in the topmost sack, still warm, with grey hairs in it. The cat has seen you coming and is pretending to have business elsewhere.' },
      ] },
      { id: 'wheel', name: 'The millstone', use: 'Look at the stone', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook with what it has ground' }], says: [
        { says: 'It is as wide as a cart and has been cut with grooves like the rays round a child’s sun. Each autumn they are cut again, a hair deeper.' },
        { says: 'It stands still. All the same you keep your fingers to yourself, as people do beside a sleeping ox.' },
      ] },
      { id: 'ladder', name: 'The ladder to the loft', use: 'Look up', says: [
        { says: 'Hay, a broken sledge, and four kittens who have never seen anybody before. They would like it to stop.' },
        { says: 'Up under the roof it is warm. Someone has made a place there with a blanket and a book, and has pulled the hay in front of it. You climb down again as quietly as you came.' },
        { says: 'A loft with nothing in it but dust and a sunbeam, and the one shows you the other.' },
      ] },
    ],
  },
  {
    id: 'cavern', name: 'Caverns',
    things: [
      { id: 'mat', name: 'A mat on the stone', use: 'Sit down', does: [{ is: 'sit', says: 'The stone is cold for the first hundred breaths. After that one of you has got used to the other.' }, { is: 'wall' }], says: [
        { says: 'A straw mat, a bowl, and a candle end in a crack. Somebody lived here, and swept before they left.' },
      ] },
      { id: 'spring', name: 'The spring', use: 'Listen to the water', does: [{ is: 'water' }], says: [
        { says: 'It comes out of the wall at the height of your hand and is gone again under your feet. It has the whole mountain to be in, and it spends a yard of its way with you.' },
        { says: 'You drop in a leaf. It goes round twice and then under the wall, to the left. You would have thought to the right.' },
      ] },
      { id: 'ore', name: 'The rock face', use: 'Hold the lamp to it', does: [{ is: 'books', shelf: 'crafts', book: 'ores', label: 'Look up what it is' }], says: [
        { says: 'Something in it answers the lamp. You move the lamp, and it answers from somewhere else.' },
        { says: 'There are pick marks up to the height of a man, and then a handprint in soot, a good deal lower. Somebody brought their child to work.' },
      ] },
    ],
  },
];
