// DRAFTS: what the kinds of building let one do (docs/world-plan/TWO-LANDS-PLAN.md, section 10). NOTHING OF THE GAME
// MAY IMPORT THIS FILE: a kind the owner has said yes to is a line in APPROVED_ROOMS (spots/list.ts), and
// `node scripts/ship-spots.mjs` writes it to shipped.ts. The owner said yes to them on 25 December 2026, and what ships is written from here.
import { LEARNING_KINDS } from './drafts/learningKinds';
import { TRADE_KINDS } from './drafts/tradeKinds';
import type { RoomKind, RoomThing } from './types';
import { withAdded } from './waiting';

const STRANGER = 3, TEA = 6;
/** What a herbalist keeps against, and how an inn puts people up, goes by the land. What is in none of them has the plain one. */
const COLD = ['frostpeak', 'cloudpiercer', 'kunlun'], WET = ['blackwindMarsh', 'ghostlightFens', 'venomJungle', 'southernWilds'];
const SHORE = ['thousandIsles', 'leviathanCoast', 'blackwindMarsh', 'ghostlightFens'], SAND = ['mirageSands', 'emberWastes'];
const INLAND = ['azureFoothills', 'willowmere', 'redDust', 'venomJungle', 'southernWilds', 'soulValley', 'fallenBattlefield'];

/** The door of a family, whatever they live from. */
const door = (says: RoomThing['says']): RoomThing => ({ id: 'door', name: 'The door of the house', use: 'Knock', says });
const shutChest = (days: number): RoomThing => ({
  id: 'chest', name: 'A chest', use: 'Look at it',
  says: [{ says: 'It is shut, and it is theirs. They have asked you to sit down, not to look into the chest.' }, { says: 'A shut chest with a cat on it. The cat looks at your hand.' }, { says: 'It has a lock like a fist. The key hangs beside it on a nail, for everybody to see.' }, { says: 'Two names have been carved into the lid, with a year. The second was added with another knife.' }],
  leave: { days, not: 'It is shut, and it is somebody else’s. So it stays shut.' },
});

/** As they were read on 25 December. What has been written for them since is in waiting.ts. */
export const READ_KINDS: RoomKind[] = [
  {
    id: 'herbs', name: 'Herb shop and pharmacy',
    things: [
      { id: 'counter', name: 'The herbalist’s counter', use: 'Buy, sell, or have a wound seen to', does: [
          { is: 'market', opens: 'buy:Herbs and food:0', label: 'Buy herbs' },
          { is: 'market', opens: 'buy:Pills:0', label: 'Buy pills' },
          { is: 'market', opens: 'sell:Herbs and food:0', label: 'Sell herbs' },
          { is: 'heal', label: 'Have a wound or a poison seen to' },
          { is: 'use', work: { is: 'order', maker: 'house.remedies' }, label: 'Have medicine made up' },
          { is: 'use', work: { is: 'order', maker: 'house.wetRemedies' }, label: 'Ask for what is on the skull shelf', lands: WET },
          { is: 'use', work: { is: 'order', maker: 'house.coldRemedies' }, label: 'Ask for something against the cold', lands: COLD },
        ], says: [
        { says: 'A small brass weight has been put on the bill for the lamp oil, so that nobody has to read it.' },
        { says: 'Something bitter is drying on the counter in rows. The third row has a gap, and beside the gap sits a boy who is looking at the ceiling.' },
        { says: 'There is a cushion for the wrist, worn in the middle. Everybody who has ever felt ill here has put it in the same place.' },
        { says: 'Two jars stand side by side. “For sleeping,” says the one. “For the neighbours,” says the other. It is the same tea.' },
        { says: 'A woman is describing a pain, and the herbalist is writing. The pain moves about, and so does the brush.', hours: [8, 18] },
        { says: 'Somebody has left a hen here in payment. It is walking about behind the counter and has not been entered yet.' },
      ] },
      { id: 'drawers', name: 'The herb drawers', use: 'Look through them', does: [
          { is: 'books', shelf: 'wild', book: 'crops', label: 'Ask what grows when' },
          { is: 'use', work: { is: 'judge', eye: 'house.leaves' }, label: 'Put a name to a leaf' },
          { is: 'market', opens: 'ask:of:{land}:herb:0', label: 'Ask where the herbs here grow' },
          { is: 'books', shelf: 'wild', book: 'herbs', label: 'Look up what each is good for' },
          { is: 'books', shelf: 'wild', book: 'marshfen', label: 'Look up what grows in the wet', lands: WET },
          { is: 'books', shelf: 'wild', book: 'snow', label: 'Look up what grows in the snow', lands: COLD },
        ], says: [
        { says: 'All the drawers have a label but the lowest on the left. That one has a question mark.' },
        { says: 'You pull one out and it is all roots. You pull out the one beside it, and it is the same roots, but with a higher price on them.' },
        { says: 'Whoever wrote the labels had a fine hand until about the sixtieth drawer. After that they were in a hurry.' },
        { says: 'A child’s mitten lies in the drawer for ginger. It has been there long enough to smell of it.' },
        { says: 'One of them sticks. You are told, without anybody looking up, to lift it and then pull.' },
        { says: 'Half of the drawers are empty. “Winter,” says the label on the whole cabinet, on a string, and one turns it round in spring.', seasons: ['winter'] },
      ] },
      { id: 'scales', name: 'The scales', use: 'Weigh something', does: [
        { is: 'work', label: 'Weigh out the day’s packets', says: 'Three packets of the same tea lie on the counter. They should all weigh the same, and one of them does not. It wants finding before the customer does.', wrong: 'You put it on the scales, and the beam lies level. Not that one.', end: 'You mend the packet and tie it up again. The knot is not as good as the others, and it is left as it is, so that they know which one was yours.', among: [
          { id: 'left', label: 'The one on the left', tell: 'The left one has been tied twice round, because there was too much string left over.' },
          { id: 'middle', label: 'The one in the middle', tell: 'The middle one has a soft corner, as if the paper had been folded for something larger.' },
          { id: 'right', label: 'The one on the right', tell: 'A few crumbs of tea lie by the right one, and the cat has been sitting next to it.' },
        ] },
        { is: 'use', work: { is: 'judge', eye: 'house.packets' }, label: 'Weigh one by hand' },
        { is: 'use', work: { is: 'supply', house: 'house.herbShelf' }, label: 'Bring what the shop is short of' },
      ], says: [
        { says: 'With nothing on it, the beam hangs level. You breathe out, and it does not any more.' },
        { says: 'One pan is brighter than the other. That is the one the customers look at.' },
        { says: 'The smallest weight is missing. A dried bean lies in its place, and on the bean somebody has written a number.' },
      ] },
      { id: 'furnace', name: 'The small furnace in the back', use: 'Work at the furnace', does: [{ is: 'bench', craft: 'alchemy', label: 'Work at the furnace', wants: { known: TEA, not: 'It is her own. She lends it to those whom the families here know. An alchemist’s is lent to anybody.' } }, { is: 'books', shelf: 'crafts', book: 'cauldron', label: 'Read up on the fire' }, { is: 'use', work: { is: 'judge', eye: 'house.pillEye' }, label: 'Look at the ones that went wrong' }], says: [
        { says: 'On the wall above it is a list of what went wrong and on which day. The last line says only “eyebrows”.' },
        { says: 'It has been let go out, and somebody has swept it. There are three burnt pills on the sill, set out in a row, for the sparrows. The sparrows have not touched them.' },
        { says: 'It ticks as it cools. A pair of socks is drying on the pipe.' },
      ] },
    ],
  },
  {
    id: 'shop', name: 'Shop: cloth, pots, mixed goods',
    things: [
      { id: 'counter', name: 'The counter', use: 'Buy and sell', does: [
          { is: 'market' },
          { is: 'use', work: { is: 'order', maker: 'house.clothOrders' }, label: 'Have something sewn', uses: ['cloth'] },
          { is: 'use', work: { is: 'order', maker: 'house.pots' }, label: 'Have a pot made', uses: ['pottery'] },
          { is: 'use', work: { is: 'order', maker: 'house.candles' }, label: 'Have a lamp made', uses: ['shop', 'mixed'] },
          { is: 'merchant', label: 'Ask what the caravans brought' },
        ], says: [
        { says: 'The counter has a groove in it where the coins are pushed across.' },
        { says: 'A note on the counter says “back soon”. The keeper is standing behind it.' },
        { says: 'A list of who owes what hangs on a nail. It has been turned to the wall. The writing shows through.' },
        { says: '“That one is chipped,” says the keeper, before you have looked at anything. “And that one. That one I dropped myself.”' },
        { says: 'A customer is counting out coppers, very slowly, and the keeper is looking out of the window until she has finished.', hours: [8, 19] },
        { says: 'A child is minding the shop. Everything costs three.', hours: [12, 15] },
      ] },
      { id: 'shelf', name: 'The shelves', use: 'See what there is', does: [{ is: 'market', label: 'Ask what is for sale' }, { is: 'books', shelf: 'travel', book: 'towns', label: 'Ask what other towns sell' }, { is: 'use', work: { is: 'judge', eye: 'house.weave' }, label: 'Feel the cloth', uses: ['cloth'] }, { is: 'use', work: { is: 'judge', eye: 'house.gemEye' }, label: 'Look at the green ones', uses: ['pottery'] }, { is: 'use', work: { is: 'judge', eye: 'house.oldThings' }, label: 'Look at the old things on top', uses: ['shop', 'mixed'] }], says: [
        { says: 'What sells is at the height of the hand. What does not sell is on top, with a cloth over it.' },
        { says: 'Everything on the top shelf is blue. The keeper’s wife did that. He has been told to leave it.' },
        { says: 'There is a pale square in the dust. Something stood here for years, and has been sold.' },
        { says: 'Eight pots, one inside the other. The smallest is not to be had without the rest.' },
        { says: 'Somebody has tried on a hat and put it back on the wrong peg. The keeper has seen it, and is waiting until you have gone.' },
        { says: 'Seven umbrellas, all open, because it is the only way to see the pattern. One has to go round them.', seasons: ['spring', 'summer'] },
        { says: 'They have brought the hand warmers down from the loft. There is still last winter’s ash in one of them.', seasons: ['autumn', 'winter'] },
      ] },
      { id: 'backroom', name: 'The back room', use: 'Look in', does: [{ is: 'use', work: { is: 'supply', house: 'house.threadBox' }, label: 'Bring what the sewing table wants', uses: ['cloth'] }, { is: 'use', work: { is: 'order', maker: 'house.backCloth' }, label: 'Ask what is sewn after closing', uses: ['cloth'], wants: { known: STRANGER, not: 'After closing it is shut. It is shut a little less for those whom the neighbours know.' } }, { is: 'use', work: { is: 'order', maker: 'house.backLamps' }, label: 'Ask for a light to go home by', uses: ['shop', 'mixed', 'pottery'], wants: { known: STRANGER, not: 'That is for people who stay talking until it is dark. You have hardly said good day here yet.' } }, { is: 'use', work: { is: 'supply', house: 'house.kilnWood' }, label: 'Bring what the kiln wants', uses: ['pottery'] }, { is: 'use', work: { is: 'supply', house: 'house.packers' }, label: 'Bring what the next load wants', uses: ['shop', 'mixed'] }], says: [
        { says: 'Boxes, a bed for the afternoon, and a broom that has been hidden from somebody.' },
        { says: 'It is the same goods as in front, only with string round them.' },
        { says: 'A mousetrap, with cheese in it, and beside it a mouse, washing.' },
        { says: 'The keeper’s mother is sitting among the boxes with her feet in a basin. “Shut the door,” she says.', hours: [9, 22] },
        { says: 'A child is doing sums on the lid of a crate. One of them is wrong.', hours: [15, 20] },
      ] },
    ],
  },
  {
    id: 'stall', name: 'Market stall',
    things: [
      { id: 'counter', name: 'The stall', use: 'Trade', does: [
          { is: 'market' },
          { is: 'market', opens: 'buy:Herbs and food:0', label: 'See what is on the table', uses: ['stallProduce', 'stallSteamers', 'stallFish', 'stallTea', 'stallHerbs', 'stallSpices'] },
          { is: 'market', opens: 'buy:Talismans and formations:0', label: 'See what is on the table', uses: ['stallTalismans'] },
          { is: 'market', opens: 'buy:Gear:0', label: 'See what is on the table', uses: ['stallWeapons'] },
          { is: 'market', opens: 'buy:Materials:0', label: 'See what is on the table', uses: ['stallFabric', 'stallJade'] },
          { is: 'use', work: { is: 'order', maker: 'house.dishes' }, label: 'Have something steamed', uses: ['stallSteamers'] },
          { is: 'use', work: { is: 'order', maker: 'house.candles' }, label: 'Have a lantern made', uses: ['stallLanterns'] },
          { is: 'use', work: { is: 'order', maker: 'house.pots' }, label: 'Have a pot made', uses: ['stallPottery'] },
          { is: 'use', work: { is: 'order', maker: 'house.charms' }, label: 'Have one written', uses: ['stallTalismans'] },
          { is: 'merchant', label: 'Ask who else is on the road' }, { is: 'use', work: { is: 'order', maker: 'house.backLamps' }, label: 'Ask what is under the table', uses: ['stall', 'market', 'stallLanterns', 'stallPottery'], wants: { known: STRANGER, not: 'Under the table are the seller’s own feet, he says, and the things for people who come every market day.' } },
          { is: 'books', shelf: 'travel', book: 'road', label: 'Ask how the roads are' },
        ], says: [
        { says: 'It all fits into two baskets and is unpacked every morning in the same order, down to the last radish.', hours: [5, 12] },
        { says: 'By now there is more table than goods. What is left has been moved to the front.', hours: [12, 21] },
        { says: 'The awning has been mended with a piece of somebody’s trousers. The pocket is still on it, and there is change in the pocket.' },
        { says: 'The stallholder is eating her own radishes. “I have to know what I am selling,” she says.', hours: [6, 20] },
        { says: 'It is covered over with a cloth, and there is a stone on each corner.', hours: [21, 5] },
      ] },
      { id: 'goods', name: 'The goods', use: 'Look', does: [
          { is: 'market', opens: 'ask', label: 'Ask where it all comes from' },
          { is: 'books', shelf: 'wild', book: 'crops', label: 'Ask what is in season', uses: ['stall', 'market', 'stallProduce', 'stallSteamers', 'stallSpices'] },
          { is: 'books', shelf: 'customs', book: 'feasts', label: 'Ask which feast they are for', uses: ['stallLanterns'] },
          { is: 'use', work: { is: 'judge', eye: 'house.leaves' }, label: 'Put a name to a leaf', uses: ['stallHerbs', 'stallProduce'] },
          { is: 'use', work: { is: 'judge', eye: 'house.teaEye' }, label: 'Smell the tins', uses: ['stallTea'] },
          { is: 'use', work: { is: 'judge', eye: 'house.fishEye' }, label: 'Look a fish in the eye', uses: ['stallFish'] },
          { is: 'use', work: { is: 'judge', eye: 'house.weave' }, label: 'Feel the cloth', uses: ['stallFabric'] },
          { is: 'use', work: { is: 'judge', eye: 'house.gemEye' }, label: 'Hold one to the light', uses: ['stallJade'] },
          { is: 'use', work: { is: 'judge', eye: 'house.strokes' }, label: 'Look at the brushwork', uses: ['stallTalismans'] },
          { is: 'use', work: { is: 'judge', eye: 'house.oreEye' }, label: 'Ask what it was made of', uses: ['stallWeapons'] },
          { is: 'use', work: { is: 'judge', eye: 'house.oldThings' }, label: 'Turn one over', uses: ['stallPottery'] },
        ], says: [
        { says: 'You may look, says the sign. Below that, smaller, it says what happens to those who squeeze.' },
        { says: 'Everything has its price on it. Under it another has been crossed out, a higher one, in the same ink.' },
        { says: 'A wasp is going from plum to plum. The stallholder is following it with a spoon.', seasons: ['summer', 'autumn'] },
        { says: 'Eggs, in straw. One has a face drawn on it, so that it will be bought last.' },
        { says: 'Cabbages. They have been built up like a wall, and the one that everybody would like is at the bottom.', seasons: ['autumn', 'winter'] },
        { says: 'The first greens of the year, tied in bundles that are mostly string.', seasons: ['spring'] },
      ] },
    ],
  },
  {
    id: 'smithy', name: 'Smithy and workshop',
    things: [
      { id: 'counter', name: 'What is for sale', use: 'Buy, sell or order', does: [
          { is: 'market' },
          { is: 'market', opens: 'buy:Gear:0', label: 'See what hangs on the wall', uses: ['smithy', 'forge', 'workshop'] },
          { is: 'market', opens: 'buy:Tools:0', label: 'See the tools', uses: ['smithy', 'forge', 'workshop'] },
          { is: 'use', work: { is: 'order', maker: 'house.smithOrders' }, label: 'Give the smith an order', uses: ['smithy', 'forge', 'workshop'] },
          { is: 'use', work: { is: 'order', maker: 'house.candles' }, label: 'Have a lantern made', uses: ['lanternMaker'] },
          { is: 'use', work: { is: 'order', maker: 'house.vatOrders' }, label: 'Have ink or colour made', uses: ['dyer'] },
          { is: 'market', opens: 'sell:Gear:0', label: 'Sell something you no longer wear', uses: ['smithy', 'forge', 'workshop'] },
        ], says: [
        { says: 'The good pieces hang on the wall. The pieces that nearly were good lie in a box and are cheaper. Two women are going through the box.' },
        { says: 'Nothing here has a name on it. You ask who made it. Three people look at the floor, and one looks pleased.' },
        { says: 'A bucket of nails, sold by the handful. It says on the bucket whose hand.' },
        { says: 'Somebody has brought back a pair of tongs. It is being discussed.', hours: [8, 19] },
      ] },
      { id: 'anvil', name: 'The anvil', use: 'Work at it', does: [{ is: 'bench', craft: 'forging', label: 'Work at the anvil' }, { is: 'books', shelf: 'crafts', book: 'ores', label: 'Ask where which ore lies' }, { is: 'use', work: { is: 'judge', eye: 'house.oreEye' }, label: 'Look into the sack' }, { is: 'use', work: { is: 'dwell', ground: 'house.smithLesson' }, label: 'Stand beside the smith and learn', wants: { known: STRANGER, not: 'The smith looks at you, and at the two hollows in the floor beside him. “Whose are you?” he says. He would like to hear it from the neighbours.' } }, { is: 'books', shelf: 'crafts', book: 'forge', label: 'Ask how it is done' }, { is: 'use', work: { is: 'supply', house: 'house.oreBin' }, label: 'Fill the bins' },
          { is: 'work', label: 'Work the bellows', says: 'The boy has a stitch, and somebody has to give the fire its air. The smith holds up a hand, and does not say how much he wants.', wrong: 'The fire goes the wrong colour, and so does the smith. “Again,” he says.', end: 'The iron comes out yellow as butter. He does not say thank you, but he moves over a little at the trough, so that there is room for you to wash.', among: [
            { id: 'long', label: 'Long and slow', tell: 'There is a thick piece in the fire, and it has only just gone in.' },
            { id: 'short', label: 'Short and quick', tell: 'It is a thin piece, a blade perhaps, and he has the hammer in his hand already.' },
            { id: 'stop', label: 'Leave off altogether', tell: 'White sparks are coming up out of the coals, like something from a feast day.' },
          ] }], says: [
        { says: 'It rings if you only lay your hand on it. Somebody has left a horseshoe on its horn, for luck or to cool.' },
        { says: 'The anvil is older than the house. They built round it, because nobody wanted to carry it.' },
        { says: 'Two of them are hitting in turn, and talking about a cousin between the blows. You get every second word.', hours: [8, 17] },
        { says: 'A bun is lying on it to keep warm. It has a hammer mark in it.' },
        { says: 'It is still warm. A cup of water stands beside it, and the cup is warm as well.', hours: [16, 22] },
      ] },
      { id: 'bench', name: 'The workbench', use: 'Look at the work', does: [{ is: 'bench', craft: 'enchanting', label: 'Work at the bench' }, { is: 'use', work: { is: 'order', maker: 'house.blades' }, label: 'Have a weapon made', uses: ['smithy', 'forge'] }, { is: 'use', work: { is: 'order', maker: 'house.backIron' }, label: 'Ask what does not hang on the wall', uses: ['smithy', 'forge'], wants: { known: TEA, not: '“It all hangs on the wall,” says the smith. He is sitting on a leather roll. That would be for people with whom the town drinks tea.' } }, { is: 'own', page: 'bag', label: 'Lay out what you have with you' }], says: [
        { says: 'Every tool has its own outline painted on the wall behind it. One outline is empty, and beside it stands a name, and a sum.' },
        { says: 'A half-made thing lies in the vice, with a slip tied to it: “Not like this.”' },
        { says: 'Forty small wooden pegs, all alike, and the knife, and a cup. Whoever is making them has gone to look out of the door.' },
        { says: 'Shavings up to the ankle. Something is asleep in them. It is somebody’s child.', hours: [13, 16] },
      ] },
      { id: 'vat', name: 'The vats', use: 'Look into them', does: [{ is: 'use', work: { is: 'order', maker: 'house.vatOrders' }, label: 'Have ink or colour made' }, { is: 'use', work: { is: 'judge', eye: 'house.weave' }, label: 'Feel the cloth on the line' }], says: [
        { says: 'Blue. You hold the rail with both hands, and even so one of your cuffs is blue when you leave.' },
        { says: 'The cloth goes in yellow and comes out green, and turns blue while you are looking at it. The dyers do not even look up.' },
        { says: 'Red. A dog has been in it, and not long ago. The tracks go out into the street.' },
        { says: 'It is empty, and somebody is standing in it with a brush. Only the top of a hat is to be seen, moving round.', hours: [6, 12] },
      ] },
      { id: 'gluepot', name: 'The glue pot', use: 'Smell it', does: [{ is: 'use', work: { is: 'order', maker: 'house.glueOrders' }, label: 'Have something put together' }], says: [{ says: 'It was once a great many hooves.' }, { says: 'The brush stands up in it by itself. You try to pull it out, and lift the pot.' }] },
    ],
  },
  {
    id: 'inn', name: 'Inn',
    things: [
      { id: 'counter', name: 'The innkeeper’s counter', use: 'Ask for a meal or a bed', does: [{ is: 'restaurant' }, { is: 'bed' }, { is: 'use', work: { is: 'order', maker: 'house.backKitchen' }, label: 'Ask what the cook eats', wants: { known: STRANGER, not: '“That is not for guests,” says the innkeeper. A guest is somebody whom the neighbours do not greet yet.' } }, { is: 'use', work: { is: 'rooms', inn: 'house.innRooms' }, lands: INLAND }, { is: 'use', work: { is: 'rooms', inn: 'house.innCold' }, lands: COLD }, { is: 'use', work: { is: 'rooms', inn: 'house.innWater' }, lands: SHORE }, { is: 'use', work: { is: 'rooms', inn: 'house.innSand' }, lands: SAND }], says: [
        { says: 'A row of keys on a row of hooks. One hook has a paper flower on it instead. “The roof,” says the innkeeper.' },
        { says: 'The soup of the day is written on a slate. Somebody has added “again”.' },
        { says: 'A bell stands on the counter with a sign that asks you not to ring it. A child is standing in front of it, reading the sign for the fourth time.' },
        { says: '“With breakfast or without?” says the innkeeper, before you have your hat off. He is writing already.', hours: [14, 24] },
        { says: 'The innkeeper is asleep with his cheek on the accounts. He says “upstairs, on the left” without opening his eyes.', hours: [23, 6] },
        { says: 'Four umbrellas in the stand, and a sword. The sword has a ticket on it like the others.' },
      ] },
      { id: 'bed', name: 'A guest’s bed', use: 'Ask for a bed', does: [{ is: 'bed' }, { is: 'use', work: { is: 'rooms', inn: 'house.innRooms' }, lands: INLAND }, { is: 'use', work: { is: 'rooms', inn: 'house.innCold' }, lands: COLD }, { is: 'use', work: { is: 'rooms', inn: 'house.innWater' }, lands: SHORE }, { is: 'use', work: { is: 'rooms', inn: 'house.innSand' }, lands: SAND }], says: [
        { says: 'A bed, a hook, a jug. On the hook hangs one glove that somebody has forgotten.' },
        { says: 'It creaks when you sit on it. In the next room another one creaks back.' },
        { says: 'Somebody has written on the wall beside the pillow, very small: “the third stair”.' },
        { says: 'It has been made with a corner turned back. The pillow smells of rosemary.' },
        { says: 'There is a warm brick in it, wrapped in a stocking. You find it with your foot.', seasons: ['winter'] },
      ] },
      { id: 'stove', name: 'The stove', use: 'Cook something', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something' }, { is: 'books', shelf: 'crafts', book: 'dishes', label: 'Look into the cookery book' }, { is: 'use', work: { is: 'order', maker: 'house.dishes' }, label: 'Have the cook make you something' }, { is: 'use', work: { is: 'supply', house: 'house.innKitchen' }, label: 'Bring what the kitchen is short of' }], says: [
        { says: 'It is a big stove with four places, and one of them is for guests. The cook has drawn a line on the floor, and you are to stay on your side of it.' },
        { says: 'Something is on that smells of ginger and has a lid on it. “Do not lift that,” says the cook, with her back to you.' },
        { says: 'The cook is chopping, and does not look at the knife. You do.', hours: [6, 21] },
        { says: 'Onions. Everybody in the kitchen is weeping, and somebody is telling a joke.', hours: [10, 18] },
        { says: 'The fire has been banked for the night. A cat lies on the warm plate, with her feet in the air.', hours: [22, 5] },
      ] },
      { id: 'table', name: 'A table', use: 'Sit down', does: [{ is: 'sit', says: 'You take the end of the bench, by the wall. Somebody puts a log on. The talk goes on over your head, about the price of hay.' }, { is: 'teahouse', opens: 'listen', label: 'Listen to the next table' }, { is: 'books', shelf: 'travel', book: 'road', label: 'Ask the carters about the road' }], says: [
        { says: 'Two carters are talking about a bridge. A woman eats by herself and enjoys it. There is room at the end of the bench.', hours: [17, 24] },
        { says: 'At this hour there is only a man with a letter. He has read it, folded it, and is unfolding it again.', hours: [0, 17] },
        { says: 'Somebody has cut a game into the table top, and a later guest has cut in the rules.' },
        { says: 'A family is having a birthday at the long table. The grandfather has a paper crown on, and is not pleased.', hours: [17, 24] },
        { says: 'All the wet boots stand round the stove in a half circle. One pair is steaming.', seasons: ['autumn', 'winter'] },
        { says: 'A man is showing a table full of strangers how large the fish was. His neighbour quietly moves the cups.', hours: [17, 24] },
        { says: 'Somebody is mending a sandal under the table and swearing at it, one word to a stitch.' },
        { says: 'Two girls are playing at sticks, and the loser has to go out to the pump. It is raining.', hours: [12, 22], seasons: ['spring', 'summer'] },
      ] },
      { id: 'guestbook', name: 'The guest book', use: 'Read in it', does: [{ is: 'use', work: { is: 'rooms', inn: 'house.innRooms' }, label: 'See who slept in which room', lands: INLAND }, { is: 'use', work: { is: 'rooms', inn: 'house.innCold' }, label: 'See who slept in which room', lands: COLD }, { is: 'use', work: { is: 'rooms', inn: 'house.innWater' }, label: 'See who slept in which room', lands: SHORE }, { is: 'use', work: { is: 'rooms', inn: 'house.innSand' }, label: 'See who slept in which room', lands: SAND }], says: [
        { says: '“Slept well.” “Slept well.” “Slept well, but the man in the next room did not, and told me so.”' },
        { says: 'On one page somebody has written only a date. Below it, a year later to the day and in the same hand, “She came.”' },
        { says: '“The noodles are too long,” writes a guest. Under that, in the cook’s hand, “No.”' },
        { says: 'A child has drawn the inn, with smoke, and everybody who was in it that night standing on the roof.' },
        { says: '“Room four: do not look in the wardrobe.” Under it, in four different hands, “Why?”, “Oh.”, “Oh.” and “It is only the coat.”' },
        { says: 'A pressed fern. “From the road,” it says. “It was a long road.”' },
        { says: '“We were two when we came,” says a line, “and are leaving as three. Thank you for the hot water.”' },
        { says: 'Half a page has been torn out. On the half that is left it says “and furthermore the pillow”.' },
      ] },
    ],
  },
  {
    id: 'teahouse', name: 'Teahouse',
    things: [
      { id: 'tea', name: 'A tea table', use: 'Sit down for tea', does: [{ is: 'teahouse' }, { is: 'sit', label: 'Only sit', says: 'You hold the cup until it is no longer hot. At the counter somebody is cracking walnuts.' }, { is: 'use', work: { is: 'judge', eye: 'house.teaEye' }, label: 'Say what is in the cup' }], says: [
        { says: 'Two old men are arguing about a horse that has been dead for twenty years. They have both got hold of the sugar bowl.' },
        { says: 'The table has a ring on it from every cup it ever had. You put yours down, and it fits one of them.' },
        { says: 'At the next table they stop talking as you sit down. Then they go on, lower. It is about a nephew.' },
        { says: 'Somebody has brought his bird, in a cage, and has hung it on the hook over the table. The bird is given the first sip.', hours: [7, 18] },
        { says: 'A woman is reading tea leaves for a carter. “A journey,” she says. The carter looks at his whip.' },
        { says: 'Four people are playing tiles. Nobody has spoken for an hour, and then somebody says “ha”.', hours: [13, 24] },
      ] },
      { id: 'stage', name: 'The stage', use: 'Wait for the storyteller', does: [{ is: 'teahouse', opens: 'listen', label: 'Listen to what is told' }, { is: 'books', shelf: 'customs', book: 'riddles', label: 'Try the riddles between the acts' }, { is: 'books', shelf: 'customs', book: 'feasts', label: 'Ask what is played at which feast' }], says: [
        { says: 'A stool, a small table, and a block of wood to bang on it at the exciting parts. The table has a dent in it from the block.' },
        { says: 'A girl is up there, sweeping it. She looks round, bows to the empty benches, and goes on sweeping.', hours: [6, 16] },
        { says: 'Somebody is playing the two-stringed fiddle, and somebody else is singing to a different tune. Both are being paid.', hours: [17, 24] },
        { says: 'The storyteller has stopped at the place where the door opens. He will go on tomorrow. Everybody knows who is behind the door, and everybody will come.', hours: [17, 24] },
      ] },
      { id: 'counter', name: 'The tea master’s counter', use: 'Ask what there is', does: [{ is: 'teahouse', label: 'Ask what there is' }, { is: 'bench', craft: 'cuisine', label: 'Go behind the counter and brew', wants: { known: STRANGER, not: 'Nobody goes behind the counter whom the regulars do not know. He would have to explain it to every one of them.' } }, { is: 'books', shelf: 'travel', book: 'rumours', label: 'Ask what the old maps say' }, { is: 'use', work: { is: 'order', maker: 'house.teaOrders' }, label: 'Have your own leaves brewed' }, { is: 'books', shelf: 'teaching', book: 'daos', label: 'Ask what the regulars argue about' }], says: [
        { says: 'A wall of tins, and he does not look at the labels. He holds one out to you to smell.' },
        { says: 'He pours the first water away. You look after it, and he does it again, more slowly.' },
        { says: 'The kettle is as black as a boot, and is older than he is. He has a new one. It is on the shelf.' },
        { says: '“Not that one,” he says. “Not in this weather.” He gives you something else, and does not say what.' },
      ] },
    ],
  },
  {
    id: 'auction', name: 'Auction house',
    things: [
      { id: 'rostrum', name: 'The rostrum', use: 'Ask what goes under the hammer', does: [{ is: 'auction' }, { is: 'auction', opens: 'gone', label: 'Ask what has been sold' }, { is: 'auction', opens: 'name', label: 'Ask what they know of you' }, { is: 'books', shelf: 'travel', book: 'stones', label: 'Look up what people bid with' }], says: [
        { says: 'The hammer lies on a small cushion. The block that it comes down on does not have one.' },
        { says: 'A step has been built in behind it, out of sight. The auctioneer steps down from it to shake your hand, and is a head shorter.' },
        { says: 'Somebody is practising. “Going,” he says to the empty chairs. “Going.” He shakes his head and begins again, deeper.', hours: [6, 10] },
      ] },
      { id: 'catalogue', name: 'The catalogue', use: 'Read the lots', does: [{ is: 'auction', label: 'See the lots' }, { is: 'auction', opens: 'give', label: 'Put something in the sale' }, { is: 'use', work: { is: 'judge', eye: 'house.oldThings' }, label: 'Guess the year of lot nine' }], says: [
        { says: 'Somebody has been through it with a pencil and has put a small cross by one lot. Somebody else has tried to rub it out.' },
        { says: '“Condition: as one would be oneself, at that age.”' },
        { says: '“Lot nine: a box. Lot ten: the key to lot nine, sold separately.”' },
        { says: '“A vase, one of a pair. The other was in the last sale, and the buyer is asked to come forward.”' },
      ] },
      { id: 'boxes', name: 'The viewing room', use: 'Walk round', does: [{ is: 'use', work: { is: 'judge', eye: 'house.lots' }, label: 'Look at a lot more closely' }, { is: 'use', work: { is: 'judge', eye: 'house.gemEye' }, label: 'Hold the jade to the light' }, { is: 'use', work: { is: 'judge', eye: 'house.backDrawer' }, label: 'See what they have taken out of the sale', wants: { known: TEA, not: '“Nothing has been taken out,” says the porter, who is standing in front of it. They would only show that to somebody for whom the town would answer.' } }, { is: 'auction', opens: 'home', label: 'Ask what is in this sale' }], says: [
        { says: 'Each thing lies on its own piece of cloth, and has a number and a porter. You put your hands behind your back, and so does the porter.' },
        { says: 'A man has been standing in front of the smallest box since you came in. Three others have now come to stand beside him.' },
        { says: 'A woman lifts a bowl and looks at the under side of it. She puts it down quickly, and then goes and looks at something else, for quite long.' },
      ] },
      { id: 'seat', name: 'The gallery', use: 'Sit upstairs', does: [{ is: 'sit', says: 'You sit upstairs in the last row. Below you a hundred paper fans are going, all at different speeds.' }, { is: 'auction', opens: 'gone', label: 'Ask the old women who won' }], says: [{ says: 'From the gallery one sees everybody’s hat. There is a bald man in the second row whom everybody else is watching.' }, { says: 'Somebody has left a bag of melon seeds on the rail, and a good many shells on the hats below.' }, { says: 'Two old women sit here every time and never bid. They have a bet on, and one of them is losing.' }] },
    ],
  },
  {
    id: 'office', name: 'Government hall and barracks',
    things: [
      { id: 'board', name: 'The board', use: 'Read what the town wants done', does: [{ is: 'board' }, { is: 'use', work: { is: 'supply', house: 'house.barracks' }, label: 'Bring what the guard is short of' }], says: [
        { says: 'Three new notices, a great many old nails, and the corner of one that somebody took down in a temper.' },
        { says: 'At the very bottom, at the height of a child, a notice about a lost duck. It has been stamped like all the others.' },
        { says: '“To whoever took the bench from the gate: it had a loose leg. We are only telling you.”' },
        { says: 'A clerk is up a ladder with his mouth full of nails, and is trying to tell somebody where to stand.', hours: [8, 17] },
      ] },
      { id: 'map', name: 'The map table', use: 'Look at the map', does: [{ is: 'board', opens: 'watch>', label: 'Ask what threatens the town' }, { is: 'books', shelf: 'travel', book: 'rumours', label: 'Ask about the places with no road' }, { is: 'books', shelf: 'travel', book: 'terrors', label: 'Ask about the sixteen terrors' }, { is: 'books', shelf: 'travel', book: 'road', label: 'Ask about the roads' }], says: [
        { says: 'The roads are brown and the river is blue. Where the land ends somebody has drawn a face, and it is the captain’s.' },
        { says: 'Little flags stand where trouble was seen. One is standing in the kitchen of this house.' },
        { says: 'It is weighed down with a teapot, an ink stone, and somebody’s lunch. Under the lunch lies the river.' },
        { says: 'Two guards are bent over it and cannot agree on which way is up.', hours: [6, 20] },
      ] },
      { id: 'records', name: 'The record shelves', use: 'Look something up', does: [{ is: 'books', shelf: 'travel', book: 'towns', label: 'Look up the towns' }, { is: 'books', shelf: 'customs', book: 'sects', label: 'Look up the sects' }, { is: 'use', work: { is: 'judge', eye: 'house.papers' }, label: 'Help the clerk with the permits' }], says: [
        { says: 'Births on the left, deaths on the right, and taxes everywhere else.' },
        { says: 'A roll of old notices. “The bridge at the mill is not to be used.” “The bridge at the mill may be used.” “There is no bridge at the mill.”' },
        { says: 'A slip of paper lies in the year of the great flood. It is a shopping list, and it says rice, oil, rope, rope, rope.' },
        { says: 'Two cousins are looking for a deed. Each has found one, and they are holding them up side by side.', hours: [9, 17] },
        { says: 'A mouse has been at the marriages. One couple has only the date left.' },
      ] },
      { id: 'rack', name: 'The weapon rack', use: 'Look, and keep your hands down', does: [
        { is: 'work', label: 'Count them with the guard', says: 'It is the hour for counting. He reads out the list, and you look, with your hands behind your back. There should be twelve, and there are eleven and an umbrella. Where is the twelfth?', wrong: 'You both go and look. It is not there, and he writes that down as well.', end: 'He puts it back himself, since it is his to put back, and draws a line under the list. You may hold the lamp for him another time.', among: [
          { id: 'gate', label: 'With the guard at the gate', tell: 'Through the window you see the guard at the gate. He is leaning on something.' },
          { id: 'kitchen', label: 'In the kitchen', tell: 'There is a smell of roast goose, and it comes from rather high up.' },
          { id: 'smith', label: 'At the smith’s', tell: 'In the empty place on the rack hangs a slip with a sum on it, and a thumb print in soot.' },
        ] },
        { is: 'books', shelf: 'crafts', book: 'forge', label: 'Ask the guard how they are made' }, { is: 'use', work: { is: 'borrow', lender: 'house.officeRack' }, label: 'Ask what they would lend you', wants: { known: STRANGER, not: 'What hangs on the rack is the town’s. The guard lends from the lower hooks, but only to people whom the town knows.' } }, { is: 'use', work: { is: 'dwell', ground: 'house.nightRound' }, label: 'Go round with the watch', wants: { known: STRANGER, not: 'They would take you along, says the guard. But first the people on the round would have to know you, or else they will all get up.' } },
      ], says: [
        { says: 'Twelve spears, all of them polished. The guard follows your hands with his eyes.' },
        { says: 'A sign says how many there should be. You count, and there is one too many. You count again. The guard has begun to count as well.' },
        { says: 'There is an umbrella among the spears. “Evidence,” says the guard.' },
      ] },
    ],
  },
  {
    id: 'hall', name: 'Cultivators’ halls',
    things: [
      { id: 'desk', name: 'The clerk’s desk', use: 'Ask about the craft unions', does: [{ is: 'union' }, { is: 'union', opens: 'tallies', label: 'See the Tally Exchange' }, { is: 'books', shelf: 'crafts', label: 'Ask what each craft is good for' }], says: [
        { says: 'The rolls of six crafts lie here side by side. The cooks’ roll has a stain on it, and somebody has written “soy” beside the stain.' },
        { says: 'The clerk has three brushes behind his ear, and is looking for a brush.' },
        { says: '“Name. Craft. Fingers,” says the clerk, and looks at your hands. “Ten,” he writes.', hours: [8, 18] },
        { says: 'A man is asking for the third time whether soup counts. The clerk has laid down his brush.', hours: [9, 17] },
      ] },
      { id: 'bench', name: 'The hall’s benches', use: 'Work at one', does: [
        { is: 'bench', craft: 'formations', label: 'Lay out a formation' }, { is: 'bench', craft: 'talismans', label: 'Draw a talisman' }, { is: 'bench', craft: 'enchanting', label: 'Cut a glyph' }, { is: 'bench', craft: 'puppetry', label: 'Work on a puppet' }, { is: 'use', work: { is: 'contest', contest: 'house.hallFair' } },
      ], says: [
        { says: 'Each bench has the marks of its own craft: burns, cuts, ink. Under the third stands a bucket of sand.' },
        { says: 'A student is ruling lines. She is holding her breath, and so, after a moment, are you.', hours: [8, 18] },
      ] },
      { id: 'exam', name: 'The examination table', use: 'Look at it', does: [{ is: 'union', label: 'Ask about the examination' }, { is: 'use', work: { is: 'judge', eye: 'house.practicePaper' }, label: 'Try a practice paper' }, { is: 'use', work: { is: 'dwell', ground: 'house.hallLesson' }, label: 'Take a lesson with the old examiner', wants: { known: STRANGER, not: 'The clerk looks over at the stove. “He only takes those whom somebody sends,” he says. “And who would send you? Go and get to know a few people.”' } }], says: [
        { says: 'A bare table and a sandglass. On the underside somebody has scratched, very small: “It is nearly over.”' },
        { says: 'A young man is sitting at it with nothing in front of him. It is tomorrow, he says. He only wanted to see how the chair was.', hours: [8, 20] },
        { says: 'The sandglass has been laid on its side. Somebody must have gone out in the middle.' },
      ] },
      { id: 'shelf', name: 'The hall’s shelf', use: 'Take a book down', does: [{ is: 'books', shelf: 'crafts' }, { is: 'books', shelf: 'teaching', book: 'daos', label: 'Look up the Daos' }], says: [
        { says: 'What each craft is good for, before one has spent anything on it. The thinnest has been read to pieces.' },
        { says: 'Somebody has written answers in the margins, and somebody else has marked them. Six out of ten.' },
        { says: 'A book on glyphs is holding up the end of the shelf, where a leg is missing.' },
      ] },
    ],
  },
  {
    id: 'arena', name: 'Halls called arenas',
    things: [
      { id: 'ring', name: 'The ring', use: 'Look at the sand', says: [
        { says: 'The sand has been raked in circles. There is one set of footprints in it, going in.' },
        { says: 'Two of them are having a bout that has been going on since breakfast. Neither has touched the other yet, and both are out of breath.', hours: [7, 12] },
        { says: 'An old man sweeps the ring and stops now and then, with the broom held just so. Two of the young ones have stopped to watch.', hours: [18, 24] },
        { says: 'A sandal is lying in the middle. Whoever lost it has not come back for it.' },
        { says: 'Somebody very small is standing on the line, with her fists up, waiting for somebody to have time.', hours: [9, 19] },
      ], does: [{ is: 'use', work: { is: 'spar', ladder: 'house.arenaLadder' } }, { is: 'use', work: { is: 'contest', contest: 'house.arenaDay' } }] },
      { id: 'posts', name: 'The posts', use: 'Look at the posts', says: [
        { says: 'The straw has been wound new, but only at the height where people hit. Further up it is grey, and the sparrows have pulled it out for their nests.' },
        { says: 'One post leans. Somebody has put a brick under it, and has been hitting it from the other side since.' },
        { says: 'One of them has a coat hung on it. The coat has been hit as well.' },
      ], does: [{ is: 'sit', label: 'Sit down by the wall', says: 'You sit with your back to the boards and listen to somebody else’s knuckles. Two, two, one. Then somebody says a word and sucks his hand.' }, { is: 'use', work: { is: 'dwell', ground: 'house.arenaPosts' } }] },
      { id: 'ranking', name: 'The ranking board', use: 'Read the names', says: [
        { says: 'The top name has been there for so long that the wood round it has a different colour. The second name is still wet.' },
        { says: 'The last place is a nail with nothing on it. Everybody starts there, says the herald.' },
        { says: 'Somebody is standing in front of it with his mother. He shows her where. She cannot read, and he reads it out to her.', hours: [9, 20] },
        { says: 'Two of the names have been hung the wrong way round. A small crowd is waiting for the herald.' },
      ], does: [{ is: 'use', label: 'See how you stand', work: { is: 'spar', ladder: 'house.arenaLadder' } }, { is: 'use', work: { is: 'contest', contest: 'house.arenaDay' } }] },
      { id: 'benches', name: 'The benches', use: 'Sit down and watch', says: [
        { says: 'Four rows, each a step higher than the last. The first is empty. Those who sat there yesterday have sand in their tea.' },
        { says: 'A man is explaining the bout to his neighbour. His neighbour was in it.', hours: [9, 21] },
        { says: 'Somebody has carved a tally into the plank, of who has owed whom a bun since the spring. It goes on under the seat.' },
        { says: 'The instructor with the bad hip has a cushion of her own, and a stick, with which she points. “There,” she says. “Did you see? No. Nobody ever does.”', hours: [7, 20] },
      ], does: [
        { is: 'use', label: 'Watch, and say who is open', work: { is: 'judge', eye: 'house.matchEye' } },
        { is: 'use', label: 'Take a lesson', work: { is: 'dwell', ground: 'house.arenaLesson' } },
        { is: 'sit', says: 'You sit down in the third row, where the sand does not reach. Below you two people are being very patient with one another.' },
      ] },
      { id: 'rack', name: 'The rack beside the ring', use: 'Look what hangs there', says: [
        { says: 'Iron sleeves, a belt of sand, and a strip of black cloth on a nail. It all smells of other people’s efforts.' },
        { says: '“Not a coat rack,” says a card. There are two coats on it.' },
        { says: 'The herald is oiling a buckle. She holds up the belt with one hand, without appearing to notice. You try to lift it afterwards.', hours: [7, 20] },
      ], does: [{ is: 'use', work: { is: 'borrow', lender: 'house.arenaRack' } }] },
    ],
  },
  {
    id: 'shrine', name: 'Shrine and temple',
    things: [
      { id: 'bowl', name: 'The incense bowl', use: 'Look into the bowl', does: [
        { is: 'feast' },
        { is: 'offer', label: 'Light a candle for somebody', goods: [['furn_waxCandle', 1]], says: 'A candle for whoever you are thinking of. Nobody asks who it is. Beside the bowl there is a row of stumps, each a little lower than the next.', end: 'It takes, leans over, and stands up straight. You stay a little longer than you had meant to.', gives: { karma: 1 } },
      ], says: [
        { says: 'Thin grey stalks in the ash, a whole field of them. Three are still burning.' },
        { says: 'There is a dried plum among the ashes. Somebody had no incense.' },
        { says: 'A boy is trying to light his from yours. He has been told to be serious, and is being so serious that it goes out.', hours: [6, 20] },
        { says: 'The ash has just been sieved. It lies as smooth as flour, and nobody likes to be the first.', hours: [4, 7] },
      ] },
      { id: 'bell', name: 'The bell', use: 'Listen', does: [{ is: 'use', work: { is: 'dwell', ground: 'house.shrineBell' } }], says: [
        { says: 'You only touch it with a knuckle. The sparrow on the beam turns its head.' },
        { says: 'The rope has been mended in five colours. A strand of it is somebody’s old sock.' },
        { says: '“Not before six,” says a card on the rope. “The baby next door.”' },
        { says: 'There is a dent low down on one side. The beam that strikes it has been hung a little higher since.' },
      ] },
      { id: 'cushion', name: 'A cushion', use: 'Kneel down', does: [{ is: 'sit', says: 'Your knees go into two hollows that are there already. Behind you somebody comes in, puts down a basket, and breathes out.' }, { is: 'wall' }], says: [
        { says: 'It has two hollows in it, and the left one is deeper.' },
        { says: 'It has been patched with a piece of a child’s dress, with ducks on it.' },
        { says: 'A man is kneeling on the next one with his hat still on. He notices, takes it off, and begins again.', hours: [7, 21] },
        { says: 'An old woman makes room without opening her eyes.', hours: [5, 9] },
      ] },
      { id: 'desk', name: 'The desk with the slips', use: 'Read what is on it', does: [
        { is: 'books', shelf: 'customs', book: 'feasts', label: 'Read about the feasts' },
        { is: 'slip', label: 'Draw a slip', slips: [
          '“Whoever sweeps will find it.” It does not say what. The attendant looks at you, and then at the broom.',
          '“In the east, somebody is keeping a place free.” At Willowmere two rivers join, and there is a shrine at the joining. Perhaps it is only that.',
          '“Not today.” The attendant says that it is the best slip in the jar, and that people never see it.',
          '“You have been standing with your weight on your heels.” It is a remarkably exact slip. The arena’s instructor is said to have written some of them.',
          '“Go when you have eaten.” Whatever you had been going to do, it seems that this comes first.',
          '“The green lamp is water.” The attendant says it is for those who go through the marsh by night. The others may keep it until they do.',
          '“Somebody will ask you for the time. Give it.” You turn the slip over. Nothing is on the other side.',
          '“What you are looking for has been handed in.” There is a drawer under the desk. In it are eleven gloves, a flute and a tooth.',
          '“Ask an old man about the well.” In Kunlun, where they dig them, they would tell you to ask the goats.',
          '“Write to them.” You had only been thinking of it for a moment.',
          '“The third time it will hold.” It does not say what was wrong with the first two. You know quite well.',
          '“Good fortune.” That is all. “They cannot all be clever,” says the attendant.',
          '“Turn round.” You turn round. A child is standing behind you, waiting for her turn.',
          '“A letter is waiting.” In the Red Dust is a temple in which the undelivered ones are kept. It may not be for you. Somebody has to carry them, all the same.',
          '“You have done enough for today.” You read it twice, and the attendant lets you keep it.',
          '“There is a stool for whoever is next.” There is a shrine in Kunlun of which one could say that. The attendant has never been, and would like to know if it wobbles.',
        ] },
      ], says: [
        { says: 'Slips of paper, a brush, and a dish for a coin. “Wishes,” says a card. “One each. Write clearly.”' },
        { says: 'One slip has fallen on the floor. You put it back without reading more than the first word. It is “sorry”.' },
        { says: 'Somebody has wished for rain. The next slip, in another hand, has wished for no rain until the hay is in.', seasons: ['spring', 'summer'] },
        { says: 'A woman is dictating, and the attendant is writing. “With a red saddle,” she says. “No. Put any saddle.”', hours: [8, 18] },
        { says: 'The brush has been tied to the desk with string. The last brush is in the ash bowl.' },
      ] },
      { id: 'figure', name: 'The one who sits here', use: 'Sit down in front of it', does: [
        { is: 'use', lands: ['willowmere', 'blackwindMarsh', 'thousandIsles', 'leviathanCoast', 'ghostlightFens'], work: { is: 'dwell', ground: 'house.shrineWater' } },
        { is: 'use', lands: ['azureFoothills', 'frostpeak', 'cloudpiercer', 'kunlun'], work: { is: 'dwell', ground: 'house.shrineWind' } },
        { is: 'use', lands: ['emberWastes', 'redDust', 'mirageSands'], work: { is: 'dwell', ground: 'house.shrineHearth' } },
        { is: 'use', lands: ['soulValley', 'fallenBattlefield'], work: { is: 'dwell', ground: 'house.shrineDead' } },
        { is: 'use', lands: ['venomJungle', 'southernWilds'], work: { is: 'dwell', ground: 'house.shrineWood' } },
      ], says: [
        { says: 'It is smaller than you had thought. Everybody says so, says the attendant, and then they sit down, and after that they no longer say it.' },
        { says: 'One knee shines like a chestnut. That is where people touch it who are only passing.' },
        { says: 'Somebody has put a scarf round its neck. It is not a beautiful scarf, but it is a long one.', seasons: ['autumn', 'winter'] },
        { says: 'A fly is walking over its forehead. It bears that better than you would.', seasons: ['spring', 'summer'] },
      ] },
      { id: 'sutras', name: 'The chest with the sutras', use: 'Lift the lid', does: [{ is: 'use', label: 'Look what may be read', work: { is: 'library', library: 'house.sutraChest' } }], says: [
        { says: 'It is not locked. “Who would steal a prayer?” says the attendant. Somebody did, once, and has brought it back with the corners straightened.' },
        { says: 'It smells of camphor and of rain. Between two volumes lies a pressed fern, exactly where somebody stopped reading.' },
        { says: 'The lid has been polished by sleeves. On the inside there is a mouse’s nest, made of a commentary.' },
      ] },
      { id: 'kitchen', name: 'The kitchen for everybody', use: 'Look in', does: [{ is: 'use', work: { is: 'supply', house: 'house.shrineKitchen' } }], says: [
        { says: 'One pot, a long table, and a row of bowls of which no two match. Whoever has eaten washes theirs, and one more.' },
        { says: 'A pilgrim, a carter and somebody in very good shoes are sitting side by side, and all three of them are blowing on their spoons.', hours: [10, 20] },
        { says: 'The slate by the door says what is wanted. Underneath it says “thank you”, and that has never been wiped off.' },
      ] },
    ],
  },
  {
    id: 'library', name: 'Library and scripture tower',
    things: [
      { id: 'shelf', name: 'The shelves', use: 'Take a book down', does: [
        { is: 'books', shelf: 'teaching', label: 'The shelf of teaching' }, { is: 'books', shelf: 'crafts', label: 'The shelf of crafts' }, { is: 'books', shelf: 'wild', label: 'The shelf of herbs and beasts' }, { is: 'books', shelf: 'travel', label: 'The shelf of travel' },
        { is: 'use', label: 'Go along the three floors', work: { is: 'library', library: 'house.library' } },
        { is: 'use', label: 'The sect’s own scriptures', uses: ['scriptures'], work: { is: 'library', library: 'house.scriptures' } },
      ], says: [
        { says: 'It smells of dust, camphor and other people’s evenings. On the lowest shelf the books have been put in by size, and a child has done it.' },
        { says: 'A gap on the third shelf, and in the gap a slip of paper with a name and a date. It ought to have been brought back in the spring.' },
        { says: 'Somebody has left a comb in one as a bookmark, at page twelve.' },
        { says: 'Two people are reaching for the same book. Both say “please”. Neither lets go.', hours: [9, 20] },
        { says: 'The librarian goes along the row with a feather. She takes out one book, blows on it, reads a page standing, and forgets the feather.', hours: [7, 18] },
      ] },
      { id: 'desk', name: 'A reading desk', use: 'Sit down at it', does: [{ is: 'sit', says: 'You sit in front of an open page and do not turn it. Behind the shelves somebody else turns theirs, and turns it back.' }, { is: 'use', label: 'Ask for a book to study', work: { is: 'library', library: 'house.library' } }], says: [
        { says: 'It stands where the light falls in the afternoon. There are scratches on the floor to the window and back.' },
        { says: 'Somebody has left spectacles here, folded, on a page about kidneys.' },
        { says: 'A girl is copying a chapter. She has ink on her chin, and has got to the word “finally”.', hours: [8, 21] },
        { says: 'A reader has gone to sleep on his arms. Somebody has put a bookmark in his sleeve.', hours: [13, 23] },
      ] },
      { id: 'stairs', name: 'The stairs with the rope', use: 'Look up the stairs', does: [{ is: 'sect', label: 'Ask who may go up' }, { is: 'use', label: 'Look what stands on which floor', work: { is: 'library', library: 'house.library' } }], says: [
        { says: 'A red rope hangs across the third step. It has been unhooked so often that the hook shines.' },
        { says: 'Up there somebody is walking to and fro, eight steps and eight steps. The dust comes down through the boards.', hours: [8, 23] },
        { says: 'On the second step sits a cup of tea for whoever is upstairs. It has a skin on it.' },
      ] },
    ],
  },
  {
    id: 'sect', name: 'Sect halls',
    things: [
      { id: 'board', name: 'The mission board', use: 'Speak with whoever keeps it', does: [{ is: 'sect' }], says: [
        { says: 'What is urgent hangs at the top. Below that hangs what was urgent in the spring.' },
        { says: '“Bring back the ladder,” says one, with no name and no reward. A good many people have signed it.' },
        { says: 'Two disciples are reading the same notice and pretending to read the one beside it.', hours: [6, 20] },
        { says: 'A slip has been taken down, and put back, and taken down again. It has more holes than words.' },
      ] },
      { id: 'counter', name: 'The hall’s counter', use: 'Speak with whoever keeps it', does: [
        { is: 'sect' }, { is: 'use', label: 'Bring something for the stores', work: { is: 'supply', house: 'house.sectStores' } }, { is: 'use', label: 'Ask for a bed for the night', work: { is: 'rooms', inn: 'house.guestHouse' } },
      ], says: [{ says: '“Reason?” says whoever is on duty, with the brush held ready.' }, { says: 'Somebody is handing in a broken sword, in three pieces, and an account of it, in nine pages.' }, { says: 'A small boy in very new robes is asking where one hands in letters. He asks quickly, and looks at the ceiling.' }] },
      { id: 'bench', name: 'The hall’s bench', use: 'Work at it', does: [{ is: 'bench', craft: 'alchemy', label: 'Work at the furnace' }, { is: 'bench', craft: 'talismans', label: 'Work at the desk' }, { is: 'bench', craft: 'forging', label: 'Work at the anvil' }], says: [
        { says: '“Wipe it down when you have finished,” says a small sign. Half of the sign has been wiped off.' },
        { says: 'Whoever was here last has left a list: charcoal, tongs, bandages. The bandages have been underlined.' },
        { says: 'A disciple is standing beside it with one sleeve shorter than the other, and the short one is still smoking.', hours: [8, 21] },
      ] },
      { id: 'stove', name: 'The kitchen stove', use: 'Cook something', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something' }], says: [
        { says: 'The rice pot is as large as a bath. The cook stirs it with an oar.' },
        { says: 'Six disciples are peeling, as a punishment. They have got a song going, and the cook is wondering whom to tell.', hours: [7, 18] },
        { says: '“Not the ladle,” says the cook, without turning round. You put back the ladle.', hours: [5, 20] },
        { says: 'The kitchen has been scrubbed for the night. One bowl has been left out on the table, with a plate over it, for whoever comes late.', hours: [20, 5] },
      ] },
      { id: 'bed', name: 'A disciple’s bed', use: 'Look, and do not sit', says: [
        { says: 'It has been made so tightly that you could bounce a pebble on it. Under it stand a box and a pair of shoes, side by side.' },
        { says: 'A corner of a letter is looking out from under the pillow. The corner says that the goat is well.' },
        { says: 'Somebody has cut a row of notches into the bedpost, and stopped at a hundred.' },
        { says: 'A sock is hanging over the lamp to dry, which is forbidden. It says so on the wall behind the sock.' },
      ] },
      { id: 'mat', name: 'A mat', use: 'Sit down', does: [{ is: 'sit', says: 'You take an empty mat in the middle of the row. The boards are cold, and whoever sits in front of you whistles a little through the nose.' }, { is: 'wall' },
        { is: 'use', lands: ['azureFoothills'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matSword' } },
        { is: 'use', lands: ['emberWastes'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matFurnace' } },
        { is: 'use', lands: ['venomJungle'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matBeast' } },
        { is: 'use', lands: ['frostpeak'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matThunder' } },
        { is: 'use', lands: ['soulValley'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matArray' } },
        { is: 'use', lands: ['blackwindMarsh'], wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'dwell', ground: 'house.matBlood' } },
      ], says: [
        { says: 'A row of mats, a bare wall, and a stick in the corner for those who fall asleep.' },
        { says: 'Somebody is asleep on the last one, bolt upright. Their neighbour has moved the stick behind the door.', hours: [4, 10] },
        { says: 'They have been beaten and laid out again, and smell of outside. One is new, and has been given the place by the draught.' },
      ] },
      { id: 'rack', name: 'The weapon rack', use: 'Look at the blades', says: [
        { says: 'Practice blades, all with the edge taken off. Somebody has tied a red thread round one so as to find it again, and four others have done the same.' },
        { says: 'One place is empty. Underneath it hangs a slip: “Back before the bell. Truly.”' },
        { says: 'An elder is going along the row and lifting each one by the tip. At the seventh he stops.', hours: [6, 12] },
      ], does: [
        { is: 'use', label: 'Borrow a practice blade', wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'borrow', lender: 'house.sectRack' } },
        { is: 'use', label: 'Go through the forms with it', work: { is: 'dwell', ground: 'house.yardForms' } },
        { is: 'use', label: 'The morning bouts', wants: { member: 0, not: 'That is for disciples of this sect.' }, work: { is: 'spar', ladder: 'house.sectYard' } },
        { is: 'use', wants: { member: 1, not: 'That is for Outer Disciples of this sect, and those above them.' }, work: { is: 'contest', contest: 'house.sectBout' } },
      ] },
      { id: 'shelf', name: 'The hall’s books', use: 'Take one down', does: [{ is: 'books', shelf: 'teaching' }, { is: 'use', label: 'The sect’s own scriptures', work: { is: 'library', library: 'house.scriptures' } }], says: [{ says: 'They have been read by people with ink on their fingers. You can follow the same thumb as far as page forty.' }, { says: 'Somebody has drawn a small moustache on the founder. Somebody has tried to turn it into a shadow.' }, { says: 'The first volume is in rags, the second is worn, and the third is as good as new.' }] },
    ],
  },
  {
    id: 'home', name: 'Private home',
    stories: [
      'There is a small coat on a hook by the door, and nobody in the house would fit it. “He is a head taller than I am now,” says the woman. “He laughs at it every time. I know. That is what I keep it for.”',
      'The husband and the wife both tell you, one after the other and each behind a hand, that they have saved up for a surprise. It is the same surprise. You promise both of them to say nothing.',
      'They have a chair that no one sits on. You ask. “The grandfather’s,” they say. He comes in from the garden and tells you that he has never liked it.',
      'A wall of the front room has been painted three times this year. The daughter is choosing a colour for when she gets married. She has not met anybody. She would like to be ready.',
      'There is a clean plate on the table more than there are people. “My brother went to sea,” the man says. “He said, for dinner on the ninth. He did not say of which month.”',
      'A bird with one wing lives in the kitchen, and has done so for six years. It eats first. When it is asleep they all whisper.',
    ],
    things: [
      door([
        { says: '“Yes?” says a woman with flour on her arms. She has something on the stove, and keeps looking round at it.', hours: [5, 22] },
        { says: 'A child opens, looks at you from the feet up, shouts “It is nobody!” into the house, and shuts the door again.', hours: [5, 22] },
        { says: '“He is out,” says a girl through the gap. You had not asked for anybody. “He is out,” she says again, and somebody behind her coughs.', hours: [5, 22] },
        { says: 'An old man opens, listens to you with his hand behind his ear, nods all the way through, and shuts the door.', hours: [5, 22] },
        { says: '“Leave it on the step!” somebody calls. You have nothing to leave.', hours: [5, 22] },
        { says: 'You knock. Inside a chair is pushed back, somebody whispers, and the chair is pulled in again.' },
        { says: '“Whose are you?” asks a woman with a baby on her arm. You tell her your name. She repeats it to the baby, who has never heard of you.', hours: [5, 22] },
        { says: 'They are carrying a bed out, or in. You hold the door for them. “Thank you,” they say, and shut it.', hours: [8, 18] },
        { says: '“We have already got one,” says the man at the door, before you have said anything.', hours: [5, 22] },
        { says: 'They are at supper. Somebody comes with the chopsticks still in one hand and says that you will have to speak up, because the uncle is telling the one about the bridge.', hours: [17, 21] },
        { says: 'Nobody answers. From inside comes the breathing of a great many people in a small room.', hours: [22, 5] },
        { says: 'A shutter opens by a hand’s breadth. “Is it fire?” It is not fire. The shutter closes.', hours: [22, 5] },
        { says: 'There is one lamp still burning, and somebody walking up and down with a child that will not sleep. You do not knock.', hours: [22, 5] },
        { says: '“Not today,” someone calls. “The roof has let the rain in, and we are finding out where it has got to.”', hours: [5, 22], seasons: ['spring', 'summer'] },
        { says: '“Oh, it is you,” they say, and stand to one side. There are four pairs of shoes by the door, and a space next to them. “Mind the step.”', known: STRANGER, hours: [5, 22] },
        { says: '“It is the one with the questions,” the child shouts into the house, and holds the door open with one foot.', known: STRANGER, hours: [5, 22] },
        { says: 'The woman opens with a needle in her mouth and points you in with her elbow.', known: STRANGER, hours: [5, 22] },
        { says: '“You can settle this,” says the man, and pulls you in by the sleeve. By the time you have your shoes off they have settled it.', known: STRANGER, hours: [5, 22] },
        { says: '“Is it raining where you come from?” asks the grandfather. He asks everybody that. He used to be a roofer.', known: STRANGER, hours: [5, 22] },
        { says: 'The daughter of the house opens. She has cut her own hair. “Do not say anything,” she says.', known: STRANGER, hours: [5, 22] },
        { says: '“Come in, come in, you are letting the cold in.” The grandmother has already put a cup on the table. She asks what you have been eating, and does not think much of it.', known: STRANGER, hours: [5, 22], seasons: ['autumn', 'winter'] },
        { says: 'The door is open for the draught, and they are all sitting on the floor of the passage, where it is cool. They move up.', known: STRANGER, hours: [5, 22], seasons: ['summer'] },
        { says: 'A bolt is drawn. “You,” says the man, in his shirt. “At this hour. Is somebody ill?”', known: STRANGER, hours: [22, 5] },
        { says: 'Nobody comes to the door any more when it is you. They only call out where the tea is.', known: TEA, hours: [5, 22] },
        { says: '“Shoes!” says the smallest, who has only just learned it herself.', known: TEA, hours: [5, 22] },
        { says: 'Somebody puts a bowl of beans into your hands before you are over the step. They want shelling.', known: TEA, hours: [5, 22] },
        { says: '“Good, you are tall,” says the woman, or it may be “Good, you are small.” Either way something has gone behind the cupboard.', known: TEA, hours: [5, 22] },
        { says: 'They are in the middle of a quarrel, and do not stop for you. It is about who left the lid off.', known: TEA, hours: [5, 22] },
        { says: 'The house is empty and the door is open. On the table stands a plate with a cloth over it, and you know by now that you may look.', known: TEA, hours: [8, 17] },
        { says: 'The door is on the latch. Somebody lifts their head, sees who it is, and lies down again.', known: TEA, hours: [22, 5] },
      ]),
      { id: 'table', name: 'The family’s table', use: 'Sit down', leave: { days: STRANGER, not: 'It is laid for people who live here. You have not been asked to sit down.' }, says: [
        { says: 'Rice, greens, and one small fish that is passed round and that nobody has touched yet. “Somebody take it,” says the mother.', hours: [17, 21] },
        { says: 'They talk about whether the boy should learn to read. The boy is reading, under the table, and says nothing.' },
        { says: 'You are asked to settle whether it rained on the day of the wedding. You were not here. Nor, it turns out, were they.' },
        { says: 'They are counting jars for the winter. It comes to one less each time, and everybody looks at the youngest.', seasons: ['autumn', 'winter'] },
        { says: 'The boy is explaining the rules of a game. He has been explaining them since yesterday, and he is winning.' },
        { says: 'Somebody has taken a clock apart on the table. The table is not to be touched, breathed on, or eaten at.' },
        { says: 'They have a letter from an uncle and are reading it aloud. He is well. He would like some money.' },
        { says: 'The mother is cutting the father’s hair, and he is holding the bowl himself.', hours: [8, 21] },
        { says: 'The table has been cleared. One small child is still sitting in front of one small turnip.', hours: [18, 22] },
        { says: 'You get tea in the cup with the chip. It is the one the family uses. The good cups are for people one does not know.', known: TEA },
        { says: 'They have moved the bench up, so that there is room for you between the aunt and the wall. The aunt talks. The wall is warm.', known: TEA },
        { says: '“Eat,” says the grandmother. You have eaten. “Eat,” she says.', known: TEA },
        { says: 'Someone gives you the baby, because they need both hands. Nobody comes to take it back until it has fallen asleep.', known: TEA },
        { says: 'They tell you what the neighbours have done now. You are told not to repeat it, and that the neighbours have been told the same about you.', known: TEA },
        { says: 'The daughter pushes a sheet of writing across to you. She wants to know whether it is spelt right. It is a letter to a boy, and it is spelt right.', known: TEA },
      ], does: [
        { is: 'use', label: 'Put something in the pot', work: { is: 'supply', house: 'house.neighbours' } },
        { is: 'use', label: 'Ask about the family’s letters', wants: { known: TEA, not: 'They will take the box down for somebody they know better.' }, work: { is: 'library', library: 'house.lettersBox' } },
        { is: 'work', label: 'Lend a hand', says: 'Somebody has lost something, and everybody is looking for it in the same place. It is the grandmother’s thimble, and she has had it for sixty years.', wrong: 'It is not there. You find a button, and are thanked for the button.', end: 'There it is. She puts it on, looks at it, and says that she had always known that it was in there. You are given a pear.', among: [
          { id: 'basket', label: 'The sewing basket', tell: 'The cat keeps putting one paw into the sewing basket, and something in there answers.' },
          { id: 'jar', label: 'The bean jar', tell: 'Whenever anybody walks past, the bean jar gives a small, bright click that beans do not.' },
          { id: 'coat', label: 'The coat on the hook', tell: 'One pocket of the coat hangs a little lower than the other, and she wore it yesterday.' },
          { id: 'child', label: 'The smallest child', tell: 'The smallest child is the only one who is not looking. He has one hand shut.' },
        ] },
      ] },
      { id: 'stove', name: 'The family’s stove', use: 'Look at the pot', leave: { days: TEA, not: 'It is somebody’s dinner. One does not lift a lid in a strange house.' }, does: [{ is: 'bench', craft: 'cuisine', label: 'Cook something for everybody' }], says: [
        { says: 'You may use it if you leave some for the others, and there are seven others.' },
        { says: 'There is a pot at the back that is always on. It had beans in it once, and since then it has had everything.' },
        { says: 'The lid is tied on with string. “It jumps,” they say.' },
        { says: 'The kindling is stacked by size. The youngest does that, and does not like it when somebody takes from the middle.' },
      ] },
      { id: 'altar', name: 'The family’s altar', use: 'Look at it', says: [
        { says: 'Six name boards, an orange, and a cup of wine. It is good wine. The living here drink the other sort.' },
        { says: 'The oldest board cannot be read any more. They still call him Great-great-uncle, and tell him about the rain.' },
        { says: 'Somebody has lost a tooth. It lies in a saucer in front of the grandfather’s board, to be looked after.' },
        { says: 'A bowl of rice, two sticks of incense, and a pair of spectacles. “He never could find them,” says the woman.' },
        { says: 'They have dusted. One board has been put back the wrong way round, and nobody has noticed yet.' },
      ] },
      { id: 'loom', name: 'The loom', use: 'Look at the cloth', says: [
        { says: 'There is a mistake in it, near the beginning, and she has gone on making it all the way along, so that it is a pattern.' },
        { says: 'It is blue, with a grey stripe. She has run out of the grey, and has written “grey” on the wall, so as not to forget.' },
        { says: 'The cat has been in it. A corner is hanging down in loops, and she is putting it right, thread by thread, without saying a word.' },
        { says: 'A row of knots has been tied along the edge, one for each day she has worked at it. There are gaps, and beside one gap somebody has pinned a dried flower.' },
      ], does: [{ is: 'use', label: 'Ask her to weave something', wants: { known: STRANGER, not: 'She does not weave for people whom she has only seen once or twice.' }, work: { is: 'order', maker: 'house.loom' } }] },
      { id: 'garden', name: 'The bed behind the house', use: 'Look over the wall', does: [
        { is: 'use', label: 'Look after the corner they gave you', wants: { known: STRANGER, not: 'It is their garden. If they knew you a little better, there might be a corner to spare.' }, work: { is: 'grow', as: 'corner', crops: ['spiritRice', 'spiritGrass', 'dewLotus', 'bloodvine'] } },
      ], says: [
        { says: 'Beans, onions, and a small grave with a stick on it. “The first hen,” says the child.' },
        { says: 'It is as large as two blankets. The grandmother knows each leaf in it, and does not like all of them.' },
        { says: 'Everything has been covered with straw and old coats. It looks as if the family had gone to bed out there.', seasons: ['winter'] },
        { says: 'Somebody has planted a chopstick. It has been watered very regularly.', seasons: ['spring', 'summer'] },
      ] },
      { id: 'bed', name: 'Somebody’s bed', use: 'Look, and leave it', says: [{ says: 'A small cloth tiger lies in it, tucked in to the chin.' }, { says: 'It has not been made. The blanket is still thrown back, and the pillow has a dent in it.' }, { says: 'Three pillows, side by side, and one small one across the foot.' }, { says: 'Under the bed stand a pair of boots, a jar of plums, and a boy who is not there. He puts a finger to his lips.', hours: [8, 20] }], does: [{ is: 'use', label: 'Ask to stay the night', wants: { known: TEA, not: 'It is somebody’s bed, and they do not know you well enough yet.' }, work: { is: 'rooms', inn: 'house.spareBed' } }] },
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
        { says: '“If it is about the gate, we know,” says the farmer.', hours: [5, 21] },
        { says: 'A dog comes out first and then nobody for a long time. The dog sits down on your foot.' },
        { says: '“Were you the one who wanted the calf?” You are not. “A pity,” says the farmer’s wife. “It eats.”', hours: [5, 21] },
        { says: 'A boy opens with a hen under each arm, and has no hand left to shut the door again.', hours: [5, 21] },
        { says: '“Boots,” says somebody from inside. You look down at your boots. “That is what I mean,” says the voice.', hours: [5, 21] },
        { says: 'They are threshing in the yard, and nobody hears you. A girl waves with a flail, and you step back.', hours: [7, 18], seasons: ['autumn'] },
        { says: 'They are all out in the field. A note on the door says which field, and that there is water in the jug.', hours: [6, 17], seasons: ['spring', 'autumn'] },
        { says: 'Everybody has gone to bed. In the sty the pig gets up, listens, and lies down again.', hours: [21, 4] },
        { says: '“There you are,” they say, and give you something to carry in, as they would anybody who belongs here.', known: STRANGER, hours: [4, 21] },
        { says: '“Hold this,” says the farmer. It is one end of a rope. It is some time before you see that there is a calf at the other.', known: STRANGER, hours: [4, 21] },
        { says: 'The dog knows you by now and does not get up. The farmer’s wife does. “Bread is on the board,” she says.', known: STRANGER, hours: [4, 21] },
        { says: '“Mind the bucket,” they call. You mind the bucket. “The other bucket,” they call.', known: STRANGER, hours: [4, 21] },
        { says: 'The farmer is standing in the door with a lamp and looking at the sky. “Go in,” he says. “I am only making sure.”', known: STRANGER, hours: [21, 4] },
      ]),
      { id: 'gate', name: 'The gate', use: 'Look at the gate', says: [
        { says: 'It is tied up with string. Whoever tied it has tied it so well that the family climbs over beside it.' },
        { says: 'You shut it behind you. In the window somebody nods.' },
        { says: 'Somebody has hung a bell on it, and then stuffed the bell with straw.' },
        { says: 'It has dropped on its hinge. There is a groove in the earth where it is dragged open, and another where the pig goes underneath.' },
        { says: 'A sheet has been nailed to the post: the weighing of the gourds, once in thirty days. Somebody has added “and marrows”, and somebody else has crossed that out.' },
      ], does: [{ is: 'use', work: { is: 'contest', contest: 'house.gourdDay' } }] },
      { id: 'well', name: 'The well', use: 'Draw some water', does: [{ is: 'water' }], says: [
        { says: 'The bucket comes up with half the sky in it and one leaf.' },
        { says: 'The rope has worn five grooves into the stone, and yours goes into the deepest.' },
        { says: 'There is a frog in the bucket. You let the bucket down again, and draw it up, and there is the frog.', seasons: ['spring', 'summer'] },
        { says: 'Somebody has let a melon down into it on a string, to keep cool. You draw round it.', seasons: ['summer'] },
        { says: 'There is ice in the bucket, as thin as a lid. It breaks with a small, clear note.', seasons: ['winter'] },
      ] },
      { id: 'trough', name: 'The trough', use: 'Look at who is there', says: [
        { says: 'Five hens and a goose. The goose is standing in the trough, and the hens are waiting for her to get out.' },
        { says: 'The water is clean, and there is a stick in it that leads up to the edge. It is for the mice, so that they can climb out. The farmer’s wife says that she does not know who put it there.' },
        { says: 'An ox is drinking. He takes his time, looks at you with a wet chin, and goes on.' },
        { says: 'It has frozen over, and somebody has been round with a hatchet already. The pieces lie beside it.', seasons: ['winter'] },
      ], does: [
        { is: 'use', lands: ['azureFoothills', 'soulValley', 'southernWilds', 'fallenBattlefield'], work: { is: 'care', beast: 'house.yardOx' } },
        { is: 'use', lands: ['frostpeak', 'cloudpiercer', 'kunlun', 'venomJungle'], work: { is: 'care', beast: 'house.yardGoat' } },
        { is: 'use', lands: ['willowmere', 'blackwindMarsh', 'ghostlightFens', 'thousandIsles', 'leviathanCoast'], work: { is: 'care', beast: 'house.yardDucks' } },
        { is: 'use', lands: ['redDust', 'emberWastes', 'mirageSands'], work: { is: 'care', beast: 'house.yardCamel' } },
      ] },
      { id: 'scarecrow', name: 'The scarecrow', use: 'Look it in the face', says: [
        { says: 'It is wearing a better coat than the farmer. A sparrow is sitting on its arm.' },
        { says: 'It has lost its hat. A child has given it a cabbage leaf instead.' },
        { says: 'It has been turned round, so that it faces the house. “He was looking at the neighbours,” says the girl.' },
        { says: 'It has the face of somebody’s brother-in-law. You learn later that this was on purpose.' },
      ], does: [{ is: 'use', label: 'Say what ails the rows', work: { is: 'judge', eye: 'house.fieldEye' } }] },
      { id: 'plot', name: 'The strip by the wall', use: 'Look at the earth', does: [
        { is: 'use', lands: ['willowmere', 'azureFoothills', 'blackwindMarsh', 'ghostlightFens', 'thousandIsles', 'leviathanCoast'], work: { is: 'grow', as: 'wetStrip', crops: ['spiritRice', 'spiritGrass', 'dewLotus'] } },
        { is: 'use', lands: ['redDust', 'emberWastes', 'mirageSands', 'fallenBattlefield'], work: { is: 'grow', as: 'dryStrip', crops: ['spiritGrass', 'bloodvine', 'flameLily'] } },
        { is: 'use', lands: ['frostpeak', 'cloudpiercer', 'kunlun'], work: { is: 'grow', as: 'coldStrip', crops: ['spiritGrass', 'jadeGinseng', 'frostOrchid'] } },
        { is: 'use', lands: ['venomJungle', 'southernWilds', 'soulValley'], work: { is: 'grow', as: 'shadeStrip', crops: ['spiritGrass', 'bloodvine', 'jadeGinseng'] } },
      ], says: [
        { says: 'It lies fallow. The farmer is not using it. “Somebody could,” he says, to the ox.' },
        { says: 'Whoever wants to put something in it may, and may come for it when it is ripe. The hens have been told.' },
        { says: 'It is frozen as hard as a table. Something has been scratched into it with a stick: “Mine. Li, 7.”', seasons: ['winter'] },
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
        { says: 'Half of it has been cut. A row of bent backs is moving across the other half and singing.', seasons: ['autumn'] },
        { says: 'There is nothing to see but straight lines under the frost. In the third one stands a boot.', seasons: ['winter'] },
      ] },
      { id: 'table', name: 'The kitchen table', use: 'Sit down', leave: { days: STRANGER, not: 'It is laid for those who have been in the field since four.' }, says: [
        { says: 'They eat without a word until the bowls are empty. Then they all speak at once, and it is about the neighbour’s ox.' },
        { says: 'Somebody has fallen asleep with the spoon in his hand. They eat round him.', hours: [11, 22] },
        { says: 'They are sorting beans. Good ones left, bad ones right, and the doubtful ones to the child, who eats them raw.' },
        { says: 'There is a pair of muddy trousers over the back of a chair, and a long silence, and a boy with bare legs.' },
        { says: 'There is a place at the end that is always free. Today it is yours.', known: TEA },
        { says: 'The farmer pushes the bread over to you, and the knife. “Thick,” he says.', known: TEA },
        { says: 'They want to know what a pound of beans costs in the city. You tell them. Nobody says anything for a while.', known: TEA },
        { says: 'Your cup has been hung on the fourth nail. The third is for the uncle, when he comes.', known: TEA },
      ], does: [{ is: 'use', label: 'Ask what they are short of', work: { is: 'supply', house: 'house.farmWants' } }] },
      shutChest(TEA),
    ],
  },
  {
    id: 'barn', name: 'Barn, shed, mill, granary',
    things: [
      { id: 'sacks', name: 'The sacks', use: 'Look at the sacks', does: [
        { is: 'work', says: 'They have to go up to the loft, and a sack with a hole in it empties itself on the way. One of these has a hole.', wrong: 'You turn it round, twice. It is a perfectly good sack. A mouse walks out from behind it and looks at you.', end: 'You sew it up with a needle as long as your hand and carry it up after the rest. There is a trail up the ladder all the same, from before you came. The hens are already on it.', among: [
          { id: 'near', label: 'The one by the door', tell: 'By the door the hens are standing much closer together than hens do for company.' },
          { id: 'mid', label: 'The one in the middle', tell: 'The one in the middle leans on its neighbour. It is half as thick as the rest.' },
          { id: 'far', label: 'The one at the back', tell: 'It is dark at the back, but you can hear it: a very small sound, like rain on paper.' },
          { id: 'top', label: 'The one on the top', tell: 'Something falls on your sleeve, and then again, one grain at a time.' },
        ] },
        { is: 'use', label: 'Put a hand in and say how it is', work: { is: 'judge', eye: 'house.grainEye' } },
        { is: 'use', label: 'Bring something for the granary', work: { is: 'supply', house: 'house.granary' } },
      ], says: [
        { says: 'Each has a knot in its ear. One knot is rice, two is beans, and three is a mistake, says the farmhand.' },
        { says: 'There is a hollow in the topmost sack, still warm, with grey hairs in it. The cat is sitting on the beam above, waiting for you to go.' },
        { says: 'Somebody has chalked a tally on the wall, and somebody else a pig. The tally goes round the pig.' },
        { says: 'You push a hand in between two of them. It is cool in there, and smells of summer.' },
      ] },
      { id: 'wheel', name: 'The millstone', use: 'Look at the stone', does: [{ is: 'bench', craft: 'cuisine', label: 'Cook with what it has ground' }, { is: 'use', label: 'Have something ground', work: { is: 'order', maker: 'house.miller' } }], says: [
        { says: 'It is as wide as a cart and has been cut with grooves like the rays round a child’s sun. Each autumn they are cut again, a hair deeper.' },
        { says: 'It stands still. All the same you keep your fingers to yourself.' },
        { says: 'There is flour in every crack of the wood round it, and in the flour are the tracks of a mouse, there and back.' },
        { says: 'It is running. You feel it in your feet, and the miller has to say everything twice.', hours: [6, 18] },
      ] },
      { id: 'ladder', name: 'The ladder to the loft', use: 'Look up', says: [
        { says: 'Hay, a broken sledge, and four kittens who have never seen anybody before. They would like it to stop.' },
        { says: 'Up under the roof it is warm. Someone has made a place there with a blanket and a book, and has pulled the hay in front of it. You climb down again as quietly as you came.' },
        { says: 'Dust and a sunbeam, and at the end of the sunbeam an egg.', hours: [7, 18] },
        { says: 'The third rung has been mended with string. You find that out with your foot.' },
        { says: 'An owl is sitting on the beam. She turns her head right round, away from you.' },
      ], does: [
        { is: 'use', work: { is: 'care', beast: 'house.loftCat' } },
        { is: 'sit', label: 'Sit down in the hay', says: 'You sit in the hay under the roof. It pricks for a while, and then it has got used to you. Down below somebody is calling for somebody.' },
      ] },
      { id: 'tools', name: 'The wall of tools', use: 'Look along the wall', does: [{ is: 'bench', craft: 'forging', label: 'Mend something at the block' }], says: [
        { says: 'Rakes, a scythe, and a thing with three hooks. “That was here when we came,” says the farmhand. Nobody has ever found out what it is for, and nobody throws it away.' },
        { says: 'Every handle has been worn to the hand of its owner. One of the hoes has two hollows on the left, and there is nobody left-handed here any more.' },
        { says: 'The scythes have been hung up high, with rag round the blades. Underneath hangs a very small wooden one.' },
      ] },
    ],
  },
  {
    id: 'cavern', name: 'Caverns',
    things: [
      { id: 'mat', name: 'A mat on the stone', use: 'Sit down', does: [{ is: 'sit', says: 'The stone is cold through the straw. Somewhere behind you a drop falls, and you catch yourself waiting for the next one.' }, { is: 'wall' }, { is: 'use', label: 'Lean back against the rock', work: { is: 'dwell', ground: 'house.caveStone' } }], says: [
        { says: 'A straw mat, a bowl, and a candle end in a crack. Somebody lived here, and swept before they left.' },
        { says: 'The straw has been changed not long ago. There is a mark on the wall above it, black, where somebody leant their head.' },
        { says: 'Somebody has scratched lines into the rock beside it, in fives. After the ninth five they stopped.' },
      ] },
      { id: 'spring', name: 'The spring', use: 'Listen to the water', does: [{ is: 'water' }, { is: 'use', label: 'Listen for the other one', work: { is: 'dwell', ground: 'house.caveSpring' } }], says: [
        { says: 'It comes out of the wall at the height of your hand and is gone again under your feet. There is a cup on a ledge beside it, upside down.' },
        { says: 'You drop in a leaf. It goes round twice and then under the wall, to the left.' },
        { says: 'It is louder than a spring of this size ought to be. When you put your ear to the rock, you hear a second one.' },
      ] },
      { id: 'ore', name: 'The rock face', use: 'Hold the lamp to it', does: [{ is: 'books', shelf: 'crafts', book: 'ores', label: 'Look up what it is' }, { is: 'use', label: 'Say what the stones are', work: { is: 'judge', eye: 'house.rockEye' } }], says: [
        { says: 'Something in it answers the lamp. You move the lamp, and it answers from somewhere else.' },
        { says: 'There are pick marks up to the height of a man, and then a handprint in soot, much lower, and very small.' },
        { says: 'Somebody has dug in for a yard, straight as a drawer, and then given up. The pick is still in there.' },
        { says: 'It is wet, and red where the water runs. You have it on your fingers now.' },
      ] },
      { id: 'marks', name: 'The marks round the opening', use: 'Hold the lamp to them', uses: ['cavern', 'cave', 'spring', 'hermit', 'tomb', 'ruin'], says: [
        { says: 'Someone has written on the wall with a burnt stick. Further in, round the opening at the back, there are finer lines, and they have been cut.' },
        { says: 'A drop runs along one of the lines, comes to the corner, and goes round it.' },
        { says: 'Your lamp leans over here, although you can feel no wind.' },
      ], does: [{ is: 'use', label: 'Read what is on the wall', work: { is: 'dwell', ground: 'house.caveWords' } }, { is: 'use', label: 'Follow the cut lines', work: { is: 'dwell', ground: 'house.caveArray' } }] },
      { id: 'lair', name: 'The heap in the corner', use: 'Look, and listen', uses: ['cavern', 'cave', 'den'], says: [
        { says: 'It is dry here, and something has slept in it. It is not here now. You look round once more, to be sure.' },
        { says: 'It smells of fur and of last winter.' },
        { says: 'There is a dent in the middle, and the dent has been trodden round three times before being lain in.' },
      ], does: [{ is: 'use', label: 'Say whose house it is', work: { is: 'judge', eye: 'house.trackEye' } }] },
      // Card c74: the soldiers' five posts in the war tunnels. The arena's own words, without the sparrows, the listener by the wall and the lessons that want iron sleeves.
      { id: 'posts', name: 'The posts', use: 'Look at the posts', uses: ['mine'], lands: ['fallenBattlefield'], says: [
        { says: 'One post leans. Somebody has put a brick under it, and has been hitting it from the other side since.' },
        { says: 'One of them has a coat hung on it. The coat has been hit as well.' },
      ], does: [{ is: 'sit', says: 'You hit it until you stop thinking about your hand. The post does not hit back, which takes some getting used to. After a time you notice that you have been breathing out each time, and that nobody told you to.' }] },
    ],
  },
  ...TRADE_KINDS,
  ...LEARNING_KINDS,
];
export const ROOM_KINDS: RoomKind[] = withAdded(READ_KINDS);
