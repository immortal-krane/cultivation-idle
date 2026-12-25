// DRAFTS: definitions for the ordinary houses (rooms/more.ts), those of crafts and commerce. Every `place` here is '': what is kept of
// them is kept town by town. Nothing of the game may import this file.
//
// What an eye, a contest or a book of a house gives is had again in every town that has such a house, so it is never more than a
// day's lesson in a profession (rooms/houses.test.ts). Whatever is made to order takes what the craft itself takes for it (data/skills.ts,
// data/steamCrafts.ts); the price of the work is the engine's (world/commission.ts).
import type { BeastDef, EyeDef, Goods, GroundDef, InnDef, LenderDef, LibraryDef, MadeDef, MakerDef, SupplyDef, WritingDef } from '../../../data/steamWorks';
import type { SkillId } from '../../../data/types';
import type { Ask } from '../../spots/types';
import type { Defs } from '../../works/types';

const made = (what: string, n: number, hours: number, ...uses: Goods): MadeDef => ({ what, n, hours, uses });
const maker = (id: string, name: string, says: string, done: string, makes: MadeDef[]): MakerDef => ({ id: `house.${id}`, place: '', name, says, done, makes });
const want = (says: string, ...goods: Goods): SupplyDef['wants'][number] => ({ says, goods });
const supply = (id: string, name: string, says: string, wants: SupplyDef['wants'], ranks: SupplyDef['ranks'], thanks: SupplyDef['thanks']): SupplyDef => ({ id: `house.${id}`, place: '', name, says, wants, ranks, thanks });
/** `answers`: "id|label"; a lot is what is right, what is seen, and why. A lot's id is its number: new ones go to the end. */
const eye = (id: string, name: string, skill: SkillId | null, says: string, answers: string[], ranks: EyeDef['ranks'], lots: [right: string, says: string, why: string][]): EyeDef => ({
  id: `house.${id}`, place: '', name, says, answers: answers.map((x) => { const [k, label] = x.split('|'); return { id: k, label }; }), ranks,
  ...(skill ? { skill, gives: [{ skill }, { skill }, { skill }] as EyeDef['gives'] } : {}),
  lots: lots.map(([right, seen, why], i) => ({ id: `l${i + 1}`, says: seen, right, why })),
});

const makers: MakerDef[] = [
  // ---- What is only offered to whoever this town’s families have opened to (the `later` of tradeKinds.ts)
  maker('backMedicine', 'The second cupboard', 'It stands behind the first one, and has no labels. “I know what is in it,” they say, “and now you do.” These are the things that take somebody a whole evening.', 'It comes in a cup without a handle, which you are to bring back. Nobody brings them back.', [
    made('eye_drops', 2, 2, ['glass_vial', 1], ['dew_lotus', 1], ['spirit_grass', 1]), made('honey_salve', 2, 2, ['clear_honey', 1], ['spirit_grass', 1], ['medicine_jar', 1]), made('toad_breath_pill', 1, 6, ['toad_venom', 1], ['spirit_grass', 3]), made('ginseng_extract', 1, 10, ['jade_ginseng', 4]), made('silk_step_pill', 1, 12, ['spider_silk', 2], ['dew_lotus', 2]),
  ]),
  maker('backIron', 'What does not hang on the wall', 'They take down a roll of leather, and untie it, and look round once to see who is in the shop. “That we make for people,” they say. “The wall is for customers.”', 'It is wrapped in a rag that has been washed for it.', [
    made('iron_knife', 1, 4, ['iron_ore', 3], ['spirit_wood', 1]), made('iron_leash', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]), made('iron_banded_staff', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]), made('coiled_iron_whip', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]), made('iron_ribbed_fan', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]),
  ]),
  maker('backStone', 'The drawer with the glyphs', 'It is a flat drawer with a felt bottom, and it squeaks, so that one always hears when somebody is at it. “These I cut on evenings that I have not got,” she says.', 'She breathes on it, and holds it to the lamp, and then lets you have it, one finger at a time.', [
    made('seal_stone', 1, 1, ['shelf_stone', 1]), made('cutters_lens', 1, 4, ['clear_pane', 1]), made('glyph_iron_1', 1, 6, ['copper_ore', 2], ['spirit_grass', 2]), made('glyph_clear_1', 1, 6, ['copper_ore', 2], ['spirit_grass', 2]), made('glyph_fortune_1', 1, 8, ['copper_ore', 2], ['spirit_grass', 2]),
  ]),
  maker('backCloth', 'What is sewn after closing', 'When the shutters are up the good scissors come out. “That is for the family, really,” you are told, “and for the other family,” and somebody pushes a stool towards you with a foot.', 'There is a very small stitch in another colour on the inside. It says whose evening it was.', [
    made('silk_cord', 1, 1, ['cloud_thread', 1]), made('silk_sieve', 1, 3, ['cloud_skein', 1], ['wooden_parts', 1]), made('wish_ribbon', 1, 3, ['cloud_skein', 1], ['spirit_ink', 1]), made('picking_apron', 1, 5, ['cloud_skein', 2]),
  ]),
  maker('backWood', 'Made from what was left', 'Behind the good timber lie the ends of it, sorted by length. “Every one of them would like to be something,” the joiner says. “It is only a question of who asks.”', 'He runs his thumb along it, and then takes a splinter out of the thumb, and is satisfied.', [
    made('wooden_parts', 10, 2, ['spirit_wood', 1], ['copper_ore', 1]), made('bamboo_flute', 1, 2, ['thin_cane', 1]), made('hemp_puppet_threads', 1, 6, ['spirit_wood', 2], ['spirit_thread', 4]), made('puppet_woodenGatherer', 1, 30, ['puppet_joint', 8], ['spirit_wood', 10], ['spirit_thread', 4]),
  ]),
  maker('backPaper', 'What is written in the back room', 'There is a second desk in the back, with a better lamp. What is written there is not hung on the string. “In front they buy with their eyes,” it is explained to you.', 'It has dried under a stone, and has been left there a day longer than it need have been.', [
    made('paper_charm', 1, 1, ['talisman_paper', 1], ['spirit_ink', 1]), made('spirit_inkstick', 10, 4, ['spirit_ink', 1], ['ironwood', 1]), made('small_almanac', 1, 8, ['talisman_paper', 3], ['spirit_ink', 1], ['seal_stone', 1]), made('night_charm', 1, 10, ['waxed_paper', 2], ['spirit_ink', 2], ['silk_cord', 1]), made('disc_lesserGathering', 1, 12, ['array_flag', 4], ['spirit_grass', 5]),
  ]),
  maker('backKitchen', 'What the cook eats', 'It is not on the slate. It stands at the back of the stove with a plate on it, and it is what everybody who works here has when the guests have gone. “Sit there,” says the cook. “Not there. There.”', '“That is how it ought to taste,” says the cook. “In front I have to think of people who do not like onions.”', [
    made('smoked_perch', 1, 2, ['willow_perch', 1]), made('honey_cake', 2, 2, ['pale_honey', 1], ['spirit_rice', 1]), made('bone_broth', 2, 8, ['boar_tusk', 1], ['spirit_rice', 4]), made('dish_stream', 2, 4, ['stream_minnow', 3], ['jade_carp', 1]), made('gilded_lotus_candy', 2, 6, ['copper_ore', 1], ['dew_lotus', 3]),
  ]),
  maker('backCellar', 'The barrel behind the barrels', 'One has to move three others to get at it. It has a number on it, and the number has been crossed out so often that nobody drinks it for the number.', 'He pours it slowly, and stops before it is full, and looks at you. Then he fills it.', [
    made('honeyed_rice', 1, 2, ['pale_honey', 1], ['spirit_rice', 2]), made('lotus_tincture', 1, 6, ['glass_vial', 1], ['dew_lotus', 2]), made('moonshadow_wine', 1, 40, ['moonshadow_grass', 1], ['spirit_rice', 5]),
  ]),
  maker('backLamps', 'For the way home', 'These do not stand with the others. They are for those who have stayed too long talking, and have to go home in the dark, and that is by now quite often you.', '“Bring back the handle,” you are told. The rest belongs to you.', [
    made('water_lamp', 1, 1, ['lamp_wick', 1], ['talisman_paper', 1]), made('tallow_dip', 1, 1, ['lamp_wick', 1], ['beast_meat', 1]), made('paper_lantern', 1, 3, ['lamp_wick', 1], ['waxed_paper', 1], ['wooden_parts', 1]), made('diggers_lamp', 1, 5, ['lamp_wick', 1], ['copper_ore', 3], ['beeswax', 1]), made('spirit_clay_jar', 1, 24, ['spirit_clay', 2], ['blue_clay', 1]),
  ]),
  // ---- Medicine and pills
  maker('remedies', 'Medicine made up', '“Bring me the leaves and tell me where it hurts,” says the herbalist. “In that order. I can make it up while you talk.”', 'She has written on the paper when to take it, and under that, larger, that it is not a sweet.', [
    made('minor_healing_pill', 2, 1, ['spirit_grass', 2], ['dew_lotus', 1]), made('body_tempering_pill', 1, 3, ['bloodvine', 2], ['wolf_pelt', 1]), made('vitality_pill', 2, 4, ['bloodvine', 2], ['dew_lotus', 2]),
    made('spirit_grass_extract', 1, 2, ['spirit_grass', 5]), made('plain_antidote', 1, 2, ['spirit_grass', 2], ['rice_vinegar', 1], ['medicine_jar', 1]),
  ]),
  maker('wetRemedies', 'Against what bites here', 'This shelf has a skull on it, drawn by a child, and smiling. “It is all against something,” says the herbalist. “Or for something. It depends on who is holding it.”', '“Not near the tea,” she says. “I say that to everybody. You would be surprised.”', [
    made('venom_extract', 1, 4, ['toad_venom', 2]), made('serpent_coating', 3, 6, ['venom_extract', 1], ['bloodvine', 1]), made('numbing_coating', 3, 6, ['venom_extract', 1], ['dew_lotus', 2]), made('withering_coating', 3, 8, ['venom_extract', 1], ['jade_ginseng', 1]),
  ]),
  maker('coldRemedies', 'Against the cold', 'Everything on this shelf has been slept beside, so that it did not freeze. “The orchid is colder than the weather,” says the herbalist. “That is why it helps.”', '“Swallow it before you go out,” she says, “and not when you are lying in it.”', [
    made('meridian_mending_pill', 1, 8, ['bloodvine', 2], ['frost_orchid', 1]), made('clear_mind_pill', 1, 8, ['frost_orchid', 2], ['spirit_jade', 2]), made('calm_qi_pill', 1, 3, ['spirit_grass', 2], ['dew_lotus', 2]),
  ]),
  maker('pillOrders', 'Pills to order', '“I do not sell luck,” says the alchemist. “You bring what goes in. What comes out is what went in, only rounder.”', 'It is still warm. There is a fingerprint on it, and the alchemist will not say that it is a mistake.', [
    made('qi_gathering_pill', 1, 1, ['spirit_grass', 3]), made('calm_qi_pill', 1, 3, ['spirit_grass', 2], ['dew_lotus', 2]), made('spirit_condensing_pill', 1, 6, ['jade_ginseng', 2], ['beast_core_1', 1]),
    made('base_consolidation_pill', 1, 8, ['jade_ginseng', 1], ['spirit_jade', 1], ['dew_lotus', 2]), made('burning_blood_pill', 1, 8, ['flame_lily', 2], ['blood_essence', 1]), made('iron_marrow_pill', 1, 12, ['bloodvine', 3], ['boar_tusk', 2]),
    made('purity_refining_pill', 1, 18, ['frost_orchid', 2], ['thunderwood_bark', 1]),
  ]),
  maker('teaOrders', 'Your own leaves, brewed', '“Everybody thinks that it is the leaf,” says the tea master. “It is the water, and the hour, and who is talking. But do bring the leaf.”', 'He pours a thimble of it off for himself, looks at the ceiling for a while, and gives you the rest.', [
    made('dao_enlightenment_tea', 1, 6, ['jade_ginseng', 2], ['dew_lotus', 3], ['frost_orchid', 1]),
  ]),
  // ---- Fire and iron
  maker('smithOrders', 'Work for the smith', '“You bring the ore, I bring the noise,” says the smith. A tool, or only good clean iron. He does not mind which, and says so with his back to you.', 'It has been wiped. On a smith’s bench that is as good as a ribbon.', [
    made('copper_ingot', 1, 1, ['copper_ore', 4]), made('iron_ingot', 1, 2, ['iron_ore', 4]), made('refining_stone', 1, 2, ['copper_ore', 4]), made('iron_hammer', 1, 4, ['iron_ore', 3], ['spirit_wood', 2]),
    made('iron_pickaxe', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]), made('iron_axe', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]), made('iron_hoe', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]),
    made('iron_sickle', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]), made('iron_wok', 1, 5, ['iron_ore', 5], ['spirit_wood', 1]), made('bronze_furnace', 1, 10, ['copper_ore', 10], ['iron_ore', 4]),
  ]),
  maker('vatOrders', 'Colour and ink', '“We had the vat hot anyway,” they say. Whatever is left when the cloth is out is good enough to write with, if one knows how to thicken it.', 'It is in a stoppered pot, and there is a blue thumb on the stopper.', [
    made('spirit_ink', 2, 1, ['dew_lotus', 1], ['copper_ore', 1]), made('cinnabar_ink', 2, 4, ['cinnabar', 1], ['spirit_ink', 2]), made('lotus_ink', 1, 3, ['dew_lotus', 3], ['spirit_grass', 2]), made('forge_ash', 3, 1, ['spirit_wood', 2]),
  ]),
  maker('glueOrders', 'Things that hold together', 'Whoever minds the glue pot also does the small work that nobody else has the patience for. It is dried overnight under a stone.', 'One of them has a hair stuck in it. They have left it, because taking it out would have been worse.', [
    made('bamboo_arrow', 10, 1, ['spirit_wood', 1], ['iron_ore', 1]), made('ironwood_arrow', 10, 3, ['ironwood', 1], ['iron_ore', 2]), made('array_flag', 2, 1, ['spirit_wood', 1], ['copper_ore', 1]), made('puppet_joint', 2, 2, ['spirit_wood', 2], ['copper_ore', 1]),
  ]),
  maker('candles', 'Lamps to order', 'Forty paper lanterns hang drying from the beam, and one has to be a certain height to be a customer. “Wax, I need,” says a voice behind them.', '“Straight up, always,” says the lantern maker. “Never lay it down lit. People do.”', [
    made('furn_waxCandle', 1, 2, ['beeswax', 2]), made('boat_lantern', 1, 4, ['thin_cane', 1], ['beeswax', 1]),
  ]),
  maker('blades', 'A weapon made', 'She looks at your hands first, then at your shoulders, and then at your shoes. “Go on,” she says. “What did you think you wanted?”', '“Do not name it,” she says. “They all come back in a week and want to change the name.”', [
    made('iron_sword', 1, 6, ['iron_ore', 4], ['spirit_wood', 2]), made('willow_leaf_saber', 1, 6, ['iron_ore', 4], ['spirit_wood', 2]), made('ash_shaft_spear', 1, 6, ['iron_ore', 4], ['spirit_wood', 2]), made('hardwood_staff', 1, 6, ['iron_ore', 4], ['spirit_wood', 2]),
    made('leather_nine_whip', 1, 6, ['iron_ore', 4], ['spirit_wood', 2]), made('bamboo_shortbow', 1, 6, ['iron_ore', 2], ['spirit_wood', 4]), made('iron_knuckles', 1, 4, ['iron_ore', 5]), made('bamboo_arrow', 10, 1, ['spirit_wood', 1], ['iron_ore', 1]),
  ]),
  maker('armourOrders', 'Something to be hit in', '“Lift your arms,” says the armourer. “Higher. Now breathe out, as if somebody had said something unkind.” He writes down one number.', '“It will pinch for a week,” he says, “and after that it will be you that pinches.”', [
    made('beast_hide_robe', 1, 8, ['wolf_pelt', 4], ['rabbit_fur', 4]), made('tiger_bone_gauntlets', 1, 18, ['boar_tusk', 4], ['iron_ore', 6], ['beast_core_1', 1]), made('cloud_silk_robe', 1, 36, ['spider_silk', 6], ['frost_orchid', 2], ['beast_core_2', 1]),
  ]),
  maker('artifactOrders', 'Better than iron', 'It is a quiet workshop, and nobody hammers. They wait beside the crucible, take turns to breathe on it, and speak of it as “she”.', 'It is handed over on a cloth, with two hands. You find that you have taken it in the same way.', [
    made('jade_pendant', 1, 6, ['spirit_jade', 4], ['copper_ore', 2]), made('azure_steel_sword', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]), made('nine_ring_saber', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]),
    made('serpent_tongue_spear', 1, 24, ['iron_ore', 8], ['spirit_jade', 3], ['ironwood', 2], ['beast_core_1', 1]), made('horn_recurve_bow', 1, 24, ['iron_ore', 4], ['spirit_jade', 3], ['ironwood', 4], ['beast_core_1', 1]), made('puppet_jade_core', 1, 12, ['spirit_jade', 4], ['beast_core_1', 1]),
  ]),
  maker('jewels', 'Cut and set', 'She turns the stone round for a long time without saying anything. “It has decided already what it is,” she says. “I only take off the rest.”', 'There is a pinch of green dust in the paper with it. “That is yours too,” she says.', [
    made('jade_pendant', 1, 8, ['spirit_jade', 4], ['copper_ore', 2]), made('jade_array_flag', 2, 5, ['spirit_jade', 2], ['ironwood', 2]), made('puppet_jade_core', 1, 12, ['spirit_jade', 4], ['beast_core_1', 1]),
  ]),
  // ---- Cloth, wood, clay, paper
  maker('clothOrders', 'Cut and sewn', 'You stand on a box with your arms out, and are walked round. There is chalk on you by now. “You are longer on one side,” you are told. “Everybody is. Nobody tells them.”', 'It fits. They look at it with their heads on one side all the same, and pull once at the hem.', [
    made('spirit_thread', 2, 1, ['rabbit_fur', 2], ['dew_lotus', 1]), made('woven_silk', 1, 8, ['spider_silk', 4]), made('beast_hide_robe', 1, 8, ['wolf_pelt', 4], ['rabbit_fur', 4]), made('cloud_silk_robe', 1, 36, ['spider_silk', 6], ['frost_orchid', 2], ['beast_core_2', 1]),
  ]),
  maker('joinery', 'Out of cane and wood', '“Measure where it is going to stand,” says the joiner, “and then measure the door. I have sold very good beds to people with small doors.”', 'You sit on it, lie on it or lean on it, as is expected. It does not say a word.', [
    made('furn_caneBasket', 1, 2, ['thin_cane', 2]), made('furn_caneMat', 1, 2, ['lake_reed', 2], ['thin_cane', 1]), made('furn_caneBlind', 1, 4, ['thin_cane', 2], ['lake_reed', 1]), made('furn_caneScreen', 1, 10, ['purple_bamboo', 2], ['lake_reed', 2]),
    made('furn_caneBed', 1, 18, ['purple_bamboo', 4], ['thin_cane', 4]), made('puppet_joint', 2, 2, ['spirit_wood', 2], ['copper_ore', 1]), made('boat_plank', 1, 3, ['spirit_wood', 2]),
  ]),
  maker('pots', 'Fired for you', 'The potter does not look at you but at your clay, and pulls a small stone out of it. “That would have been the end of the whole shelf,” she says.', 'It is still warm from the kiln. It ticks a few times on the way home, and then it has finished.', [
    made('furn_clayCups', 1, 6, ['blue_clay', 1]), made('furn_clayBowlWhole', 1, 8, ['blue_clay', 2]), made('furn_clayVase', 1, 10, ['blue_clay', 2]), made('medicine_jar', 1, 6, ['blue_clay', 2]), made('wine_jar', 1, 8, ['blue_clay', 3]), made('roof_tile', 2, 6, ['blue_clay', 1]),
    made('furn_clayLamp', 1, 6, ['blue_clay', 1], ['beeswax', 1]),
  ]),
  maker('sheets', 'Paper by the sheet', 'Wet paper hangs over every rope, and one walks through it bent double. “It was a tree last market,” says the paper maker, who still seems surprised by it.', 'You hold a sheet up to the window. In the middle, very faint, is the mark of the house, and it is a carp.', [
    made('talisman_paper', 3, 1, ['spirit_wood', 2]), made('xuan_sheet', 10, 2, ['talisman_paper', 1]), made('pressed_paper', 1, 2, ['spirit_grass', 3], ['spirit_wood', 1]), made('cloud_paper', 3, 6, ['cloud_pine', 2]),
  ]),
  maker('charms', 'Written for you', '“What is it for?” says the writer. “No, not what does it do. What is it for?” She does not dip the brush before you have thought of something.', 'She has blown on it until it was dry. The sand is still in the folds.', [
    made('fireball_talisman', 2, 2, ['talisman_paper', 1], ['spirit_ink', 1]), made('golden_shield_talisman', 2, 4, ['talisman_paper', 1], ['spirit_ink', 2], ['iron_ore', 2]), made('qi_gathering_talisman', 1, 3, ['talisman_paper', 2], ['spirit_ink', 1], ['spirit_grass', 3]),
    made('escape_talisman', 1, 6, ['talisman_paper', 2], ['spirit_ink', 2], ['serpent_gall', 1]), made('peachwood_ward_talisman', 2, 8, ['talisman_paper', 2], ['peach_wood', 2], ['cinnabar_ink', 1]),
  ]),
  maker('arrays', 'Flags and discs', 'There is a chalk ring on the floor, and everybody walks round it, the customers too, without knowing why. “You may step over it,” says the master. “It only makes you sneeze.”', 'He has packed the flags with their points together. “Never the other way,” he says, and does not go on.', [
    made('array_flag', 2, 1, ['spirit_wood', 1], ['copper_ore', 1]), made('jade_array_flag', 2, 5, ['spirit_jade', 2], ['ironwood', 2]),
    made('disc_herbNurturing', 1, 8, ['array_flag', 4], ['dew_lotus', 4], ['spirit_wood', 4]), made('disc_stabilizing', 1, 12, ['array_flag', 6], ['spirit_jade', 2]), made('bronze_compass', 1, 5, ['copper_ore', 6], ['spirit_wood', 2]),
  ]),
  // ---- Kitchens, vats, nets
  maker('dishes', 'Cooked for the road', '“You bring it, I cook it, and nobody says how his mother did it.” It hangs over the hatch on a board, and has been underlined by several hands.', 'It is wrapped in a leaf and tied with a stalk, and it is hot right through the leaf.', [
    made('steamed_spirit_rice', 1, 1, ['spirit_rice', 2]), made('roast_beast_meat', 1, 1, ['beast_meat', 1]), made('lotus_root_congee', 1, 2, ['dew_lotus', 2], ['spirit_rice', 2]), made('herb_braised_meat', 1, 3, ['beast_meat', 2], ['spirit_grass', 2]),
    made('serpent_soup', 1, 4, ['serpent_gall', 1], ['beast_meat', 2]), made('bloodvine_stew', 1, 5, ['beast_meat', 2], ['bloodvine', 2], ['spirit_rice', 1]), made('frost_dumplings', 1, 6, ['frost_orchid', 1], ['beast_meat', 2], ['spirit_rice', 2]),
  ]),
  maker('brewOrders', 'From the vats', '“Wine I do not make to order,” says the brewer. “Wine makes itself, and it does not take orders. But all that goes in, or is left over, that you can have.”', 'The pot is corked with a rag. “Let it breathe once a day,” she says. “So should you.”', [
    made('wine_yeast', 1, 3, ['spirit_rice', 1]), made('rice_vinegar', 2, 6, ['spirit_rice', 2]), made('beast_feed', 1, 2, ['spirit_rice', 1], ['spirit_grass', 1]),
  ]),
  maker('feeds', 'Mixed for one beast', '“What does it like?” says the feed seller. “Not what should it eat. If it does not like it, you will be eating it.”', 'The sack has a paw print on it, to say who it is for. Something has been at one corner already.', [
    made('beast_feed', 2, 1, ['spirit_grass', 2], ['spirit_rice', 1]), made('lotus_seed_cake', 1, 2, ['dew_lotus', 2], ['spirit_rice', 2]), made('bloodvine_jerky', 1, 4, ['beast_meat', 2], ['bloodvine', 1]), made('spirit_beast_feed', 1, 6, ['beast_meat', 2], ['jade_ginseng', 1]),
  ]),
  maker('nets', 'Lines, nets and pots', 'He goes on knotting while he talks, and never looks at it. “What are you after?” he says. “Do not tell me it is peace and quiet. That is what they all say.”', '“The fish have seen it now,” he says. “Give them a day to forget.”', [
    made('iron_rod', 1, 5, ['iron_ore', 5], ['spirit_wood', 2]), made('hand_net', 1, 4, ['twisted_rope', 1], ['spirit_thread', 1]), made('crab_pot', 1, 4, ['thin_cane', 2], ['twisted_rope', 1]), made('bait_worms', 5, 1, ['spirit_grass', 2]), made('bait_dough', 5, 2, ['spirit_rice', 2], ['spirit_grass', 1]),
  ]),
  maker('boatGoods', 'For a boat', 'The ribs of a boat stand in the shed, with a man asleep in them. “Planks, pitch, rope,” says the shipwright. “Everything else about a boat is talk.”', '“Now keep the water on the outside,” says the shipwright. It is what he says to everybody.', [
    made('twisted_rope', 1, 1, ['lake_reed', 2]), made('boat_pitch', 1, 2, ['pine_resin', 1]), made('boat_plank', 1, 3, ['spirit_wood', 2]), made('boat_lantern', 1, 4, ['thin_cane', 1], ['beeswax', 1]), made('boat_sail', 1, 12, ['twisted_rope', 1], ['spirit_thread', 2]), made('boat_tank', 1, 12, ['boat_plank', 2], ['boat_pitch', 1]),
  ]),
];

const supplies: SupplyDef[] = [
  supply('herbShelf', 'What the herb shop is short of', 'There is a list on the inside of the cabinet door, where customers do not see it. It is what she has told people will come tomorrow.', [
    want('“Grass. I know. You would not believe how much of it is grass.”', ['spirit_grass', 20]), want('Lotus, picked early. Somebody has brought her some that was picked at lunch, and it is still being talked about.', ['dew_lotus', 10]),
    want('Bloodvine, tied up well. The last bundle got as far as the stairs.', ['bloodvine', 6]), want('Three good roots of jade ginseng, with the legs on. “People like to see the legs.”', ['jade_ginseng', 3]),
  ], ['Brings the right leaf', 'Comes in by the back', 'Has a drawer of their own'], ['She counts it, and the lips move. “All there,” she says, a little surprised.', 'She has put the kettle on when she saw you from the window. The list is shorter by one line.', 'There is a label on the lowest drawer on the left now, where the question mark used to be. It is your name.']),
  supply('innKitchen', 'What the kitchen is short of', 'The cook has it all in her head, and her head is in the larder. “Rice,” comes the voice. “No, there is rice. No, there was.”', [
    want('Rice and a bit of meat, for a table of nine who have written that they are six.', ['spirit_rice', 10], ['beast_meat', 5]), want('Six perch. It says “fish” on the slate already.', ['willow_perch', 6]), want('Wood for the stove. The guests have begun to look at the chairs.', ['spirit_wood', 15]),
    want('Lotus root for the soup of the day, which has been the soup of the day for some days.', ['dew_lotus', 6], ['spirit_rice', 8]),
  ], ['Wipes their feet', 'May lift the lid', 'Eats in the kitchen'], ['“Put it there. No, there.” She gives you a dumpling, so that you have something in your mouth.', 'There is a stool in the corner of the kitchen now. Nobody has said for whom.', 'The cook asks you whether it wants salt. The kitchen boy looks up. She has never asked anybody that.']),
  supply('oreBin', 'What the smith is short of', 'Three bins stand by the door, each with a mark for how full it ought to be. In two of them somebody has made the mark again, further down.', [
    want('Cold iron, and no matter how ugly.', ['iron_ore', 8]), want('Copper for the kettles. There is a wedding, and everybody has had the same idea.', ['copper_ore', 15]), want('Wood for handles, straight. “Straight, I said to the last one. He asked, how straight?”', ['spirit_wood', 20]),
    want('Ash and copper, for the soldering.', ['forge_ash', 10], ['copper_ore', 10]),
  ], ['Can carry', 'Knows iron from soot', 'Is shouted for by name'], ['He picks out one lump, hits it, listens, and nods at you.', '“This is the one who brings the straight ones,” he tells the boy.', 'There is a hook with nothing on it by the door. “For your coat,” says the smith, and goes on hitting.']),
  supply('hearth', 'What the furnace eats', 'An alchemist’s furnace is never let out, and so it is never full. The apprentice has worked out what it has eaten since he came, and wishes that he had not.', [
    want('Wood, dry, and no pine. Pine spits.', ['spirit_wood', 20]), want('Bloodvine. The apprentice will take it from you with the tongs.', ['bloodvine', 6]), want('Two flame lilies, in something that does not burn.', ['flame_lily', 2]), want('Venom, three small bottles, and nobody is to run.', ['toad_venom', 3]),
  ], ['Does not run', 'Stands on the right side of the furnace', 'Has kept their eyebrows'], ['The apprentice thanks you from behind a wet cloth.', '“You came in without sneezing,” says the alchemist. It has been noticed.', 'They let you put the wood on yourself. The fire takes it out of your hand like a horse.']),
  supply('larder', 'What the kitchen wants', 'A string of paper slips hangs over the hatch. The green ones are for tonight, the red ones were for last night.', [
    want('Meat, and a good deal of it. A caravan has come in, and they are looking at the door.', ['beast_meat', 12]), want('Rice. One can hear the spoon on the bottom.', ['spirit_rice', 20]), want('Minnows for the soup. Small ones, they have the taste.', ['stream_minnow', 10]), want('Grass and vine, for the pot that is never emptied.', ['spirit_grass', 10], ['bloodvine', 5]),
  ], ['Knows the back door', 'Is given the crisp bit', 'Has a dish named after them'], ['The slip comes off the string, and the cook eats it. It is made of rice paper, you are told afterwards.', '“Sit,” says the cook, and there is a bowl. You have not asked for a bowl.', 'It stands at the bottom of the slate, with your name on it. It is mostly noodles.']),
  supply('barracks', 'What the guard is short of', 'The quartermaster has a list, and beside the list a second list of what he was sent instead.', [
    want('Arrows, forty. They have been practising, and the hedge has most of them.', ['bamboo_arrow', 40]), want('Pills for small wounds. Two were cut in the kitchen, but it all counts.', ['minor_healing_pill', 5]), want('Something hot for the night watch that can be eaten with gloves on.', ['roast_beast_meat', 5]), want('Pelts. The north wall has a draught, and the draught has a corporal.', ['wolf_pelt', 6]),
  ], ['Is let past', 'Is saluted by the young ones', 'On the list for soup'], ['He signs for it, and has you sign for his signature.', 'The guard at the door moves his spear out of your way before you have come to it.', 'There is a bowl on the shelf with the guards’ own bowls. It has a number, like the others. Yours is the last one, and the largest.']),
  supply('threadBox', 'What the tailor is short of', 'The thread box has forty small drawers, and in each lies either thread or a note saying where the thread has gone.', [
    want('Rabbit fur, to be spun. She has the time for it now that it rains.', ['rabbit_fur', 12]), want('Five skeins of spirit thread, for hems that are to be trodden on.', ['spirit_thread', 5]), want('Pelts for a hunter who has been growing.', ['wolf_pelt', 8]), want('Two hanks of spider silk, and please shut the lid.', ['spider_silk', 2]),
  ], ['Does not lean on the cloth', 'Holds the other end', 'May use the good scissors'], ['She feels it between two fingers and says nothing. That is good, says the girl.', '“Hold that,” she says, and you hold it for an hour, and hear everything about her sister.', 'She hands you the good scissors, handles first. The girl has stopped sewing to watch.']),
  supply('timber', 'What the joiner is short of', 'The wood stands on end along the wall, and there are gaps. The joiner knows each of the gaps by name.', [
    want('Plain spirit wood. For the insides, that nobody looks at.', ['spirit_wood', 20]), want('Peachwood for a cradle.', ['peach_wood', 15]), want('Ironwood for pegs. A peg must be harder than what it goes into, and than who hits it.', ['ironwood', 5]), want('Purple bamboo, five good canes, and not trodden on.', ['purple_bamboo', 5]),
  ], ['Carries it level', 'Knows which end was up', 'Is shown the joints'], ['He sights along it with one eye shut. “It will do,” he says, to the wood.', '“That way up,” you both say.', 'He takes apart a drawer to show you how it is held. There is nothing holding it. It simply does not want to leave.']),
  supply('vatGoods', 'What goes into the vats', 'The vats are fed at dawn, like cattle. Whoever is late with the rice hears it from all the neighbours, who can smell it.', [
    want('Rice. It is always rice.', ['spirit_rice', 20]), want('Lotus for the spring wine, with the dew on.', ['dew_lotus', 10]), want('Wood for the steamers, and it may smell of something. It helps.', ['spirit_wood', 15]),
  ], ['Has clean feet', 'May tread the mash', 'Is asked if it is ready'], ['“Feet,” says the brewer, and looks at them, and lets you in as far as the second vat.', 'You are given a spoon, and are asked for your opinion. She writes it down, under several others.', 'She holds the lamp, and you listen at the vat. “Tomorrow,” you say. She nods. She had thought so too.']),
  supply('slipway', 'What the yard is short of', 'What there is lies in the sun, and what there is not has been drawn on the wall in chalk, life size.', [
    want('Wood for planks. A boat is mostly planks, and some hope.', ['spirit_wood', 25]), want('Ironwood for the keel. Six lengths, and mind your feet.', ['ironwood', 6]), want('Iron for nails, although he would rather not. “A boat ought to hold together because it wants to.”', ['iron_ore', 8]),
  ], ['Has wet boots', 'Can caulk a seam', 'Is allowed to name one'], ['He knocks on every piece of it, and listens as if there were somebody in.', 'You are given a mallet and a stretch of seam as long as yourself. Nobody looks at it afterwards. They sail in it.', 'There is a small one at the end of the row that has no name yet. He looks at the sky while you think.']),
  supply('packers', 'What the caravans need', 'Nine carts stand in the yard, and at each somebody is saying that this is the last time. The packing master has a pencil behind either ear.', [
    want('Wood for crates.', ['spirit_wood', 20]), want('Paper, to wrap eighty bowls one by one.', ['talisman_paper', 15]), want('Feed for the beasts, for as far as the first pass.', ['beast_feed', 12]), want('Pelts to go over the load. It rains on the other side, says everybody who has been.', ['wolf_pelt', 8]),
  ], ['Ties a good knot', 'Rides on the first cart', 'Is waited for'], ['He pulls at your knot, and then he pulls harder, and then he looks at you.', '“Up here,” says the driver of the first cart, only for as far as the gate. One sees a good deal from there.', 'It is a quarter past, and they have not left. “There you are,” says the packing master.']),
  supply('sheetWood', 'What goes into the pulp', 'Paper is made of what nobody wants. All the same there is never enough of it.', [
    want('Wood with the bark on. It is the bark that they are after, and the rest boils the water.', ['spirit_wood', 20]), want('Grass, long, and not from the graveyard. Last time the paper would not keep a secret.', ['spirit_grass', 20]), want('Two canes of cloud pine, for the sheets that are to last.', ['cloud_pine', 2]),
  ], ['Drips on the right side', 'Can tell wet from ready', 'Is in the watermark'], ['It goes straight into the vat, and you are handed a paddle.', 'She holds up two sheets, and you point at the one. It is the one.', 'You hold a new sheet up to the window. Beside the carp there is now somebody, very small, with a bundle on their back.']),
  supply('kilnWood', 'What the kiln eats', 'A kiln burns for two nights, and somebody has to sit up with it. By the second night they have fed it everything but the bench.', [
    want('Wood, cut short.', ['spirit_wood', 25]), want('Ash for the glaze. It has to be sieved, and it will be in your hair.', ['forge_ash', 15]), want('Copper. It goes on brown and comes out green, and nobody has ever got used to it.', ['copper_ore', 15]),
  ], ['Shuts the door behind them', 'Sits up the second night', 'Hears when it is done'], ['She points at a shelf of crooked cups. You may choose one to drink from while you are here.', 'You take the second half of the night. She sleeps against the warm wall, and wakes when the wood changes its sound.', '“Now,” you say, and she has her hand on the bricks already.']),
];

const eyes: EyeDef[] = [
  eye('leaves', 'Which leaf is it?', 'herbGathering', 'She lays something on the counter, and puts her hand over the label. “What is it?” she says. “Take your time. They do not run away. Well, one of them does.”',
    ['grass|Spirit grass', 'lotus|Morning dew lotus', 'vine|Crimson bloodvine', 'ginseng|Jade ginseng', 'orchid|Frost soul orchid'], ['Knows grass from hay', 'Trusted with the small drawers', 'Could label the cabinet'], [
      ['grass', 'A handful of something green that might be out of any ditch. When you breathe on it, it leans towards you a little.', 'Common grass, with a little qi in it. The leaning is the qi.'],
      ['lotus', 'Pale petals, folded shut. There is a drop in the middle of each, and it does not run out when you tip them.', 'It was picked before sunrise, as it should be. By noon the drop is gone, and most of the use with it.'],
      ['vine', 'A dark red stem with hooks on it. It was put down beside the butcher’s parcel last night, and has turned round.', 'Bloodvine lives on what has fallen. She keeps it away from the meat, and from the cat.'],
      ['ginseng', 'A root with two legs and one arm. You hold it before the lamp and can see your own thumb through it.', 'Jade ginseng lets the light through. The common sort keeps it to itself.'],
      ['orchid', 'A small blue flower in a wooden box. There is frost on the inside of the lid, and it is the middle of the day.', 'The cold is its own. It travels in wood, because a hand would come away numb.'],
      ['grass', 'It is tied up with a silk thread, and has a price on it that makes you look twice. It smells of meadow.', 'Somebody has put a silk thread round spirit grass. It is still spirit grass.'],
      ['ginseng', 'It has been sliced, so there are no legs to go by. The slices lie on a printed page, and you can read the page.', 'Cut or whole, the light goes through it.'],
      ['vine', 'Dried, ground, and in a jar, so that it could be anything. A fly has been sitting on the lid since yesterday and will not leave.', 'The fly knows. It smells of blood to anybody who has the nose for it.'],
      ['lotus', 'The petals are brown at the edges, and there is no drop in them any more. “Sunrise”, says the label, and does not say which.', 'It is dew lotus all the same, only old. “Which sunrise?” is a good question in a shop.'],
      ['orchid', 'A dry stalk, with nothing on it. You put it down, and your fingers take a while to come back.', 'Even dead it is colder than the room. That is what calms the qi.'],
    ]),
  eye('packets', 'By the hand', 'alchemy', 'Before the beam there was the hand, says the herbalist. She gives you a packet, and a brass duck that weighs what the packet ought to.',
    ['light|Too light', 'right|Just right', 'heavy|Too heavy'], ['Can hold a duck', 'Is seldom out by a leaf', 'The beam is only for the customers'], [
      ['light', 'The packet in one hand, the duck in the other. The hand with the duck goes down.', 'There is less in it than there should be. Somebody was called away.'],
      ['right', 'Both hands stay where they are. You change over, to be sure, and they stay again.', 'Changing over is the whole art. One hand is always more tired than the other.'],
      ['light', 'It feels right. Then you see that the string on it is twice as long as on the others, and wet.', 'Take away the wet string, and it is not enough tea.'],
      ['heavy', 'It comes down on the counter with a thump. The duck has never done that.', 'Somebody has been generous. It will be remembered on both sides of the counter.'],
      ['light', 'The beam hangs level. A thumb is lying on the pan beside the packet, and it is the errand boy’s.', 'Without the thumb it would go up. He says that he was only resting it.'],
      ['right', 'It looks far too large. It is chrysanthemum, which is mostly air, and the beam does not move at all.', 'The eye buys by the size, and the scales do not.'],
      ['heavy', 'It is the smallest of the row, and pulls the beam down on its side. “Root,” says the label.', 'Roots are heavier than they look. So are some people.'],
    ]),
  eye('pillEye', 'What is the matter with it?', 'alchemy', 'The alchemist has a drawer for the ones that came back. She tips a few on to a dish. “Some of these are perfectly good,” she says. “It was the customer.”',
    ['sound|Nothing, it is sound', 'burnt|The fire was too high', 'damp|It was kept damp', 'chalk|It is painted chalk'], ['Smells it first', 'Would not be cheated', 'Is asked before it is sold'], [
      ['sound', 'Round, dull, and a little ugly. It smells of the herb it was made from, and of nothing else.', 'That is what they look like. The pretty ones want a second look.'],
      ['burnt', 'It has a fine dark shine on one side, and a crust on the other.', 'The fire was too high at the end. It shines because it was nearly glass.'],
      ['damp', 'You press it with a nail, and the nail leaves a mark that stays.', 'It has stood in a cellar, and has been drinking. It will do half of what it should.'],
      ['chalk', 'The finest green that you have ever seen on a pill. Some of it is on the paper, and some is on you.', 'Paint. Underneath it is white, and good for writing on slates.'],
      ['sound', 'Three in a jar, each a slightly different size. A thread of warmth comes off them.', 'They were rolled by hand, by somebody in no hurry.'],
      ['chalk', 'Twelve of them, as like as eggs, and each has a seam round the middle.', 'They were pressed in a mould. Nothing that comes out of a furnace has a seam.'],
      ['burnt', 'It smells of toast.', 'There is no herb in the book that smells of toast.'],
      ['damp', 'They have stuck together in pairs, and the jar has no wax on its lid.', 'The wax is not there for the look of it.'],
    ]),
  eye('oreEye', 'What has he been sold?', 'mining', 'The smith buys from anybody with a sack, and afterwards he looks into the sack. “Go on,” he says, and tips it out. “What have I bought?”',
    ['iron|Cold iron', 'copper|Spirit copper', 'black|Black meteoric iron', 'scorch|Scorch iron', 'slag|Slag'], ['Has dirty hands', 'Taps it first', 'Buys for the smith'], [
      ['iron', 'Black and plain. It has been lying beside the furnace since the morning, and it is cold.', 'Cold iron stays cold even in a furnace. That is how it got the name.'],
      ['copper', 'Reddish brown, and soft enough to take the mark of a key. It hums a little when you hold it and breathe in.', 'It answers to qi, but only faintly, like somebody in the next room.'],
      ['black', 'A lump the size of a fist, and as heavy as a bucket. One side of it is smooth, as if it had been licked.', 'It fell out of the sky, and melted on the way down. That is the smooth side.'],
      ['scorch', 'Rust red, and warm. It came in from the snow a minute ago.', 'The fire under the earth has had it for ten thousand years. It does not forget.'],
      ['slag', 'It glitters more than anything else on the table, and weighs nothing.', 'It is what is left when the ore has been taken out. They put it on the path.'],
      ['iron', 'Somebody has painted it red. You lay your cheek on it, and take your cheek away again.', 'Paint does not make it warm.'],
      ['slag', 'It is full of small round holes, like bread.', 'The holes are where the good of it went.'],
      ['copper', 'It was wrapped in a wet cloth, and the cloth has gone green.', 'Nothing else does that to a cloth. It does it to roofs as well.'],
      ['black', 'You let it slip, and everybody in the smithy looks up. It has gone into the floor.', 'It weighs three times what it should. The floor has several such holes.'],
    ]),
  eye('teaEye', 'What is in the cup?', 'cuisine', 'He turns the tin so that you cannot see the label, and pours. “Do not say that it is nice,” says the tea master. “I know that it is nice.”',
    ['first|The first picking', 'autumn|Autumn leaf', 'smoked|Smoked over pine', 'old|Last year’s'], ['Blows on it', 'Smells the lid', 'Is poured for without asking'], [
      ['first', 'Small leaves, pale, with a down on them like an ear.', 'Only the first leaves of the spring have the down. It is gone in a week.'],
      ['smoked', 'You smell it, and look round for the fire.', 'It was dried over pine. The first time, it is said, it was an accident.'],
      ['old', 'It smells of the tin.', 'Tea gives away its smell, and takes what it gets for it.'],
      ['autumn', 'Broad and dark, with a good strong stalk in it. It gives colour at once, and then it goes on giving.', 'The autumn leaf has had all summer to make up its mind.'],
      ['first', 'There is next to no colour in the cup. You think that you have been given water, and then you do not think so.', 'It takes a moment. So does the spring.'],
      ['old', 'He pours without a word, and watches you over the pot. It tastes of having been nice.', 'Last year’s. He keeps it for people who are in a hurry.'],
      ['smoked', 'A charcoal burner at the next table breathes in, and says that he must be getting home.', 'Pine smoke. He could smell his own hut.'],
      ['autumn', 'It has stood in the pot since breakfast. It is black, and one could still drink it, and the carters do.', 'Any other leaf would have been bitter by now. This one only gets louder.'],
    ]),
  eye('lots', 'Hands behind your back', null, 'You may look for as long as you like, says the porter, and you may not touch. What is it really? He knows. He is not allowed to say, and it makes him very unhappy.',
    ['true|It is what it says it is', 'mended|It has been mended', 'copy|It is a copy'], ['Reads the small print', 'Is asked, quietly', 'Makes the porters nervous'], [
      ['mended', 'A white vase. The porter flicks it with a nail, and it rings, and then it rings again, lower.', 'There is a crack under the glaze, filled and painted over. The second note is the crack.'],
      ['copy', 'A very old scroll with wormholes in it. Each hole has a neat brown edge.', 'They were made with a hot needle. A worm does not singe.'],
      ['true', 'A plain sword with a nick in it. “Used for sixty years to open crates,” says the catalogue.', 'Nobody invents a thing like that.'],
      ['true', 'The seal on the bottom is a little crooked. So is the seal on its brother, in the next case.', 'The potter’s seal was crooked. Somebody who copied him would have put it straight.'],
      ['copy', 'A painting of a heron. It has been signed by the painter in three places.', 'He signed once, and very small. It takes somebody else to be so sure of him.'],
      ['mended', 'A jade cup with a gold band round the middle. It is a handsome band, and nobody says what it is doing there.', 'Under the band there are two halves.'],
      ['copy', 'A bronze bell, green all over with age. It smells of vinegar.', 'One can have a hundred years in a week, with vinegar.'],
      ['mended', 'A carved chair. Three of its feet are worn down, and one is not.', 'The fourth leg is younger than you are.'],
      ['true', 'A box with nothing in it. “Contents: none,” says the catalogue. “They were not good.”', 'It is a very honest house. The box is a good box.'],
    ]),
  eye('stones', 'Full, empty or glass?', null, 'The clerk has a tray of spirit stones that were taken in this morning. “All day long,” he says, “one after the other. I dream of pebbles.”',
    ['full|A good stone', 'drained|It has been drained', 'glass|Glass'], ['Counts twice', 'Counts once', 'Hears it fall'], [
      ['full', 'You close your hand round it. After one breath the hand is warm, right down to the wrist.', 'It gives before it is asked. That is what one pays with.'],
      ['drained', 'The right size, the right weight, and as dull as something out of a stream.', 'Somebody has breathed it empty and put it back in the purse. It is nearly always an uncle.'],
      ['glass', 'It throws a fine light on the wall, and there is a bubble in it.', 'There is no air in a stone. Where would it have come from?'],
      ['full', 'There is a corner missing. The corner lies beside it, and glows by itself.', 'Broken, and still good. They are weighed, not counted, when they are like that.'],
      ['drained', 'It warms slowly in your hand, and stops when it is as warm as you are.', 'The warmth was your own.'],
      ['glass', 'Ten of them in a row. Nine make the hairs on your arm stand up. This is the tenth.', 'Glass has nothing to say to an arm.'],
      ['glass', 'It is a very large one. Whoever paid with it was already at the door.', 'People let a good one go slowly.'],
    ]),
  eye('weave', 'Between two fingers', null, 'She holds out a corner of something. “Shut your eyes,” says the tailor. “They only get in the way.”',
    ['silk|Silk', 'hemp|Hemp', 'spider|Spider silk', 'mixed|Half and half'], ['Washes their hands first', 'Knows the wrong side', 'Is shown the bottom drawer'], [
      ['silk', 'She pulls the whole width of it through a finger ring, and it goes.', 'Only silk folds up so small. There is a story about a tent, too, but it is not true.'],
      ['hemp', 'You let go of it, and it stays standing.', 'It will be soft in about ten years. The grandchildren are always very pleased.'],
      ['spider', 'It weighs nothing. You try to tear it, and she lets you try. A moth has settled on it, and is not able to leave.', 'The spiders that make it sit on corpses. It is the strongest thread there is, and it is not sold beside the food.'],
      ['mixed', 'Smooth along it, and rough across.', 'Silk one way and hemp the other. It is a good cloth, as long as it is sold as what it is.'],
      ['silk', 'She burns one thread. It smells of singed hair, and crumbles between her fingers.', 'It came out of an animal, like hair, and burns like it.'],
      ['hemp', 'She burns one thread. It smells of bonfires, and does not want to stop.', 'It is a plant, and burns like one. She has her foot on it already.'],
      ['spider', 'It is kept in a jar with a lid, and the weaver puts on gloves.', 'It sticks for a year. After that one can wear it.'],
      ['mixed', 'One half of the bolt has taken the dye. The other half seems to be thinking about it.', 'Two threads, two minds. It was woven to look dear from the front.'],
    ]),
  eye('fishEye', 'When was it caught?', 'fishing', '“This morning,” says the fishmonger, before you have asked. He says it about all of them. He says it very well.',
    ['today|Today', 'yesterday|Yesterday, for soup', 'never|Not even for the cat'], ['Looks it in the eye', 'Lifts the gill', 'Is told the truth'], [
      ['today', 'The eye is round and black, and looks at you as if it had been your fault.', 'A fresh fish still bears a grudge.'],
      ['never', 'It is lying under a great deal of parsley.', 'The parsley is fresh. That is what one is meant to notice.'],
      ['yesterday', 'The eye has gone flat, and the gills are as brown as good tea. It still smells of the river.', 'Tonight, in a soup, with ginger, nobody will ever know.'],
      ['today', 'You press it with a thumb, and the dent comes out again by itself.', 'When the dent stays, one leaves.'],
      ['yesterday', 'It lies right at the front, and costs a little less than its brother behind it.', 'He is not dishonest. He only likes to be asked.'],
      ['never', 'The cat has been to look at it, and has gone to sit somewhere else.', 'She has been in the trade longer than he has.'],
      ['today', 'It has just jumped off the table.', 'That is the best sign there is. Mind your sleeve.'],
    ]),
  eye('gemEye', 'Is it jade?', 'mining', 'She has four little dishes, and drops a stone into whichever it belongs in without looking. There is a heap in the middle for you.',
    ['jade|Jade', 'soap|Soapstone', 'glass|Glass', 'dyed|Dyed'], ['Holds it to the light', 'Holds it to the ear', 'Has a dish of their own'], [
      ['jade', 'She taps it with another. It rings once, and leaves off.', 'One clear note, and then it has said it.'],
      ['soap', 'Your nail leaves a white line on it.', 'It is good for carving when one is eight years old.'],
      ['glass', 'The same green all the way through, and in it a bubble as round as a full moon.', 'Stone has clouds. Only glass has moons.'],
      ['dyed', 'The green is darkest in the cracks.', 'That is where the colour ran to. In real jade it goes where it likes.'],
      ['jade', 'It has been lying in the sun, and it is cool. It has been in your hand for some time, and is still cool.', 'It stores what it is given, and does not hand it on in a hurry.'],
      ['jade', 'There is a brown stain across one corner. The cutter has left it, and made it into a bear.', 'It is the skin of the stone. Nobody bothers to put a skin on a false one.'],
      ['dyed', 'She wipes it with a wet cloth. She looks at the cloth, and then she shows you the cloth.', 'It would have been a grey stone, and nobody would have minded.'],
      ['glass', 'Light, warm at once, and it costs exactly what you have with you.', 'It is a wonder how often that happens.'],
    ]),
  eye('papers', 'Is it in order?', null, 'A clerk sits behind a heap of permits, with his head in his hands. “You are not busy?” he says. It is not really a question.',
    ['good|It is in order', 'late|It has run out', 'false|It is not one of ours'], ['May blow on the ink', 'May hold the stamp', 'Is left alone with the drawer'], [
      ['good', 'A permit to cross the bridge with a cart and two geese. The stamp is right. Something has bitten a piece out of it.', 'That was the geese. They do it every time.'],
      ['late', 'It is stamped, in good red ink, by an officer who is now a great-grandfather.', 'It was in order for a very long time.'],
      ['false', 'The stamp says “Goverment Hall”.', 'Ours has a crack through the middle, but it has all its letters.'],
      ['false', 'It is dated last spring, and the ink is wet.', 'He might at least have gone round the block with it.'],
      ['good', 'There is no stamp on it, only a thumb in soot, and beside it two lines in the captain’s hand: “That is his thumb. I was there.”', 'It is better than a stamp. A stamp can be anywhere.'],
      ['late', 'A licence to sell ice in the square, “until the thaw”. A fly is walking across it.', 'He has not got any ice left either.'],
      ['good', 'It allows one Old Du to sit on the bench by the gate, for life. Old Du has brought it to be looked at. He brings it every week.', 'It is in order, Old Du. He only likes to hear it.'],
    ]),
  eye('strokes', 'Will it hold?', 'talismans', 'She has pinned up a row of talismans with their faces to the wall, and turns them round one by one. “These are my pupils’,” she says. “I have put mine in too. Be careful.”',
    ['good|It will hold', 'broken|A stroke is broken', 'order|Written in the wrong order', 'ink|The ink is bad'], ['Holds their breath', 'Sees where the brush stopped', 'Has found hers'], [
      ['good', 'The line goes in thick and comes out thin, and nowhere in it has anybody stopped to think.', 'One breath. It does not matter much what it looks like.'],
      ['broken', 'There is a gap in the tail, no wider than a hair.', 'Somebody sneezed. The fire would come out just there, and to the left.'],
      ['order', 'Where the two lines cross, the one that should lie underneath is on top.', 'It says the same, but it says it backwards.'],
      ['ink', 'The line has a small brown beard on both sides, all the way along.', 'It was thinned with tea. She knows who it was.'],
      ['good', 'It is crooked. Close to your ear the paper hums.', 'A crooked one that hums is worth ten straight ones that do not.'],
      ['broken', 'It is a beautiful hand. In the middle of the long stroke he lifted the brush, to look at it.', 'One admires it afterwards.'],
      ['order', 'The frame has been drawn first, very neatly, and the rest has been fitted into it.', 'The frame comes last, since it shuts the door. This has shut it with nobody in.'],
      ['ink', 'It is black by day. She holds it in the shadow, and it does not shine at all.', 'Soot and water. There was never any spirit in it.'],
    ]),
  eye('flags', 'Which flag is wrong?', 'formations', 'On a tray of sand stands an array no larger than a plate, with four flags and a candle in the middle. “One of them is wrong,” says the master. “Or none is. I forget.”',
    ['north|The north flag', 'east|The east flag', 'south|The south flag', 'west|The west flag', 'none|None of them'], ['Walks round it', 'Walks round it once', 'Does not need to walk'], [
      ['east', 'The candle leans to the west, and nobody has opened a window.', 'It is being pushed. The east flag stands too near.'],
      ['north', 'Frost has come up along the north side of the tray, and nowhere else.', 'That flag is in too deep, and has found something cold.'],
      ['none', 'The candle burns straight up. You let go of a feather over it, and it comes down as far as a finger above the flame, and stays there.', 'It is all in balance. He would like his feather back.'],
      ['south', 'Three of the flags hang inwards. The one on the south side hangs out, like washing.', 'They ought all to be looking at the middle.'],
      ['west', 'An ant is walking round the tray, and cannot get out. Then it comes to the west side, and walks out.', 'A ring has a gap where something can leave it.'],
      ['none', 'You put your hand in, and cannot feel your sleeve. The master takes your hand out for you.', 'There was nothing wrong with it at all. That was the trouble.'],
      ['north', 'It hums, on two notes. He lays a finger on the north flag, and there is one note left, and it is the right one.', 'Only what is loose rattles.'],
      ['south', 'The sand has crept a little way up three of the poles. Round the south one there is a small ditch.', 'Three are drawing, and the fourth is giving it all away again.'],
    ]),
  eye('backDrawer', 'What came in by the back door', 'enchanting', 'They wait until the shop is empty, and then pull out the drawer, and lay it before you on the velvet. “We do not put a word to it,” they say. “You do.”',
    ['true|It is what it says', 'mended|It is true, and has been mended', 'later|It was made to look older', 'lost|Somebody is looking for it'], ['Has seen the drawer', 'Is asked before the lamp is lit', 'Has a hook for a coat in the back'], [
      ['true', 'A plain bronze cup. It has been polished in one place only, where a thumb goes.', 'Nobody forges a thumb. It takes sixty years.'],
      ['later', 'A cup, very green, and just as green on the bottom, where it stood.', 'It never stood anywhere. It lay in vinegar.'],
      ['mended', 'A jade hairpin. In the light a line goes through it, as thin as a hair, and on both sides of the line it is the same stone.', 'Somebody dropped it, and somebody else sat up with it. It is worth less, and one would rather have it.'],
      ['lost', 'A ring with nothing on the outside. On the inside stands: “Back by the first snow.”', 'One does not sell that. One puts up a notice.'],
      ['true', 'A seal with one corner gone. The same corner is missing on every paper that it ever stamped.', 'It was dropped in the first week. They can be told by it.'],
      ['later', 'A painted fan, signed by a master. The folds go through the signature.', 'It was folded first, then painted, then signed. A master would have started with the paper flat.'],
      ['mended', 'A sword guard, very old. One of the four clouds on it is a little happier than the others.', 'Three are by the one smith. The fourth had a good day, a hundred years later.'],
      ['lost', 'A child’s silver bell, on a red string. The string has been cut, and not untied.', 'Whoever wears one does not cut it off. Ask at the well. Somebody will begin to cry, and then to laugh.'],
      ['later', 'A coin of a very early reign. It says so on it: “Very early reign.”', 'They did not know it at the time.'],
    ]),
  eye('practicePaper', 'A practice paper', null, 'The clerk has the old papers in a box, for anybody who would like to be frightened in good time. “Which of the crafts is meant?” it says at the top.',
    ['alchemy|Alchemy', 'forging|Forging', 'talismans|Talismans', 'formations|Formations', 'cuisine|Cuisine', 'puppetry|Puppetry'], ['Has sharpened the pencil', 'Has read the question', 'Could have set it'], [
      ['alchemy', '“Name three things that a candidate should tie back.”', 'Hair, sleeves, and the examiner’s beard.'],
      ['forging', '“The candidate will be asked everything twice.”', 'The examiner has been standing beside an anvil for thirty years.'],
      ['talismans', '“How long can you hold your breath? Begin now, and write.”', 'A stroke is one breath. They really do ask it.'],
      ['formations', '“You have four flags and a hill. Where is the hill?”', 'It is always about where one is standing.'],
      ['cuisine', '“The examiner has had no breakfast. What do you do first?”', 'It is the only one of the six where that is an advantage.'],
      ['puppetry', '“Something on the bench has waved at you. Was it (a) finished?”', 'If it was not, one leaves the room slowly.'],
      ['alchemy', '“It has gone black. Give the day, the hour, and your excuse.”', 'There are nine excuses that the hall accepts. None of them is the cat.'],
      ['formations', '“Correct answer: a little to the left. Explain.”', 'Nobody has ever been able to. They mark the way one points.'],
      ['talismans', '“Somebody opens the door. Where is your answer now?”', 'Paper. One learns to put a stone on it.'],
      ['forging', '“What colour is too late?”', 'White. By then one is only watching.'],
    ]),
  eye('oldThings', 'How old is it?', null, 'The dealer puts it before you, and takes one step back, so as not to be in the way. “I never say anything,” he says. “I find that people tell themselves.”',
    ['old|It is old', 'young|It is new', 'both|Old, and improved'], ['Turns it over', 'Looks at the wear', 'Is offered a chair'], [
      ['old', 'A bronze mirror. The back of it is worn smooth in one place, just where a thumb goes.', 'It took a good many thumbs. That is hard to do in a week.'],
      ['young', 'It is covered in dust. The dust comes off in one piece.', 'It was put on with a brush, and a little glue.'],
      ['both', 'A plain brown bowl, two hundred years if it is a day. Round the rim somebody has written a poem.', 'The bowl is old. The poem is from last week, and does not rhyme.'],
      ['old', 'There is a mend in it, and then a mend in the mend.', 'Somebody loved it, and so did somebody else.'],
      ['young', 'He does say something after all. He tells you whose it was, and whose before that. It smells of varnish.', 'An old thing does not know so many people.'],
      ['both', 'It is an old sword with new dragons on it. One of the dragons has five legs.', 'It was a good plain sword. It was always going to be harder to sell.'],
      ['old', 'A child’s shoe, one of a pair, stiff as wood. “I do not know why I bought it,” says the dealer.', 'Nobody makes a false one of those.'],
    ]),
  eye('pledges', 'Will they come back for it?', null, 'Everything on these shelves belongs to somebody. The pawnbroker has a good memory for hands. “One knows,” she says, “mostly. Go on, you try.”',
    ['back|They will come back', 'gone|They will not'], ['Reads the ticket', 'Looks at the shoes', 'Knows, mostly'], [
      ['back', 'A fiddle. The strings have been let down, and there is a note on how to keep it from the damp.', 'He was here on the first of the month. He tuned it at the counter.'],
      ['gone', 'A ring. She put it down quickly, and asked, in a good clear voice, where one could get dinner.', 'She sent a card, from a long way off. It has a boat on it.'],
      ['back', 'A winter coat, in the fifth month.', 'He comes with the first frost, every year. She has it aired by then.'],
      ['back', 'A cooking pot. Four children were standing in the door, and all of them were looking at the pot.', 'It was gone again by evening. She had not written a ticket for it.'],
      ['gone', 'A drum. The neighbours came along, to help him carry it.', 'They have been in since, to make sure that it was still here.'],
      ['gone', 'A book, “On Patience”. He could not wait for the ticket.', 'She has read it. It is not bad.'],
      ['back', 'A wooden duck on wheels. The man wrote down his name, his street, and what he would be earning by market day.', 'He ran the last bit. One could hear him from the corner.'],
    ]),
  eye('letters', 'Where does it go?', null, 'The rain has been in the bag, and there is not an address left that one could swear to. “Read what there is,” says the sorter, “and think of where you have been.”',
    ['willowmere|Willowmere', 'redDust|Red Dust City', 'frost|Frostmarch Hold', 'sands|Ninewells Oasis', 'isles|Pearlhaven', 'fens|Lampwick'], ['Licks no stamps', 'Has a bag of their own', 'Knows everybody’s street'], [
      ['frost', '“To the last ridge before the ice.” There are mittens in it.', 'Frostmarch Hold is cut into that ridge. Nobody there ever has enough mittens.'],
      ['willowmere', '“At the mill. It is the wheel that does not stop. Ask for my brother, he is the one who is asleep.”', 'The wheel at Willowmere has been turning for two hundred years. One can sleep through anything.'],
      ['redDust', '“Under the red roofs, inside the third gate. Or ask at one of the others.”', 'Red tiles and too many gates. It can only be Red Dust City.'],
      ['sands', '“At the ninth well. If they are quarrelling there, at the eighth.”', 'There is only one place with so many wells, and they do quarrel.'],
      ['isles', '“To the harbourmaster, who is charging me for my own boat.” There are scales on the envelope.', 'Pearlhaven. He charges everybody for being left alone.'],
      ['fens', '“The house with the lamp. No, with the green lamp. No, ask.”', 'In Lampwick every house has a lamp of its own, so as not to be taken for one of the others out there.'],
      ['willowmere', 'It is not a letter but an empty sack that held rice. “With thanks from three sects,” says the label.', 'Three sects eat from those paddies, and all three are polite there.'],
      ['redDust', '“To my uncle, who lives where every road ends. He is at home. He is tired of roads.”', 'They all end at one gate or another of Red Dust City.'],
      ['fens', '“Knock at the shutters, and say loudly that you are the post.”', 'They do not open to a light in Lampwick, and one sees why.'],
      ['sands', 'There is nothing to read on it at all. You turn it over, and sand runs out.', 'The sorter has a jar for that. It is nearly full.'],
    ]),
  eye('water', 'Would you put out?', 'fishing', 'The clerk of the ferry looks at the water before he looks at anybody. “You are the ferryman,” he says. “Nine people, a goat. What do you say to them?”',
    ['go|Get in', 'wait|In an hour', 'stay|Not today'], ['Can swim', 'Looks up first', 'Is asked by the ferryman'], [
      ['go', 'The smoke on the other bank goes straight up, and the gulls are sitting on the water.', 'When the gulls sit, one can go. They hate to be wet.'],
      ['stay', 'There is a dark line across the water. It is nearer than it was when you began to look.', 'That is the wind. One can hear it before one has got the rope off.'],
      ['wait', 'You cannot see the other side. You can hear somebody over there, beating a carpet.', 'Fog, and no wind in it. The sun will have it in an hour.'],
      ['stay', 'It is a lovely morning. The ferryman’s dog will not get in.', 'He has crossed with that dog eleven years. He is not going to begin to argue with it.'],
      ['go', 'It is raining hard, and straight down. Between the drops the water is as flat as a plate.', 'It is only wet. The goat will complain.'],
      ['wait', 'The water is going the wrong way, up instead of down.', 'It is the tide. It turns round by itself, if one lets it.'],
      ['wait', 'A raft of logs is coming down, a long one, with a man at the end of it who is waving. He is not greeting you.', 'One lets him by. It takes as long as it takes.'],
    ]),
  eye('beastEye', 'What is the matter with it?', 'beastTaming', '“They cannot tell you,” says the beast seller, “and so they tell you all the time. Look at this one. What does he want?”',
    ['well|Nothing, it is well', 'tired|It wants to rest', 'ill|It wants a doctor', 'cross|It wants to be left alone'], ['Stands to the side', 'Lets it come', 'Is leaned on'], [
      ['well', 'It has finished its own dinner, and is looking at yours.', 'There is not much wrong with anybody who does that.'],
      ['tired', 'The head hangs low, and one hind foot is tipped up. It sighs when it thinks that nobody is near.', 'It has come over the pass. Give it a day, and straw.'],
      ['ill', 'It has not eaten. It has not bitten the boy either, and it has bitten him every day since it came.', 'The boy was the first to say so. He was nearly in tears.'],
      ['cross', 'The ears lie flat, and nothing moves but the end of the tail.', 'It has told you quite clearly. Step back while it is still only the tail.'],
      ['ill', 'The nose is dry, and one eye is half shut. It leans on the wall, and then it leans on you.', 'It does not lean on people. Fetch somebody.'],
      ['well', 'It has rolled in something, and is very pleased with itself.', 'It is in the best of health. It is you who will be ill.'],
      ['tired', 'It lies down in the middle of the lane, sighs, and puts its chin on somebody’s foot.', 'There is nothing to be done. The somebody has been standing there since ten.'],
      ['cross', 'It has turned its back to the gate, and to the bucket, and to you. When you go round, it turns too.', 'It has been sold today, and has understood.'],
    ]),
];

const ask = (realm: number): Ask[] => [{ realm }];
const inns: InnDef<Ask>[] = [
  { id: 'house.emptyHouse', place: '', name: 'A house that stands empty', rooms: [
    { id: 'front', name: 'The room on the street', price: 1, says: 'There is a mark on the wall for every picture that hung there. You lie and look at them, and hang up a few of your own.' },
    { id: 'court', name: 'The room on the court', price: 3, quiet: true, says: 'A cricket has stayed on. It was not in the deed, says the agent, and he cannot let it go for less. It sings as if it paid the rent.' },
    { id: 'roof', name: 'The whole of it, for one night', price: 8, quiet: true, when: [{ realm: 2 }], says: 'You have all the doors open. You go from the one end to the other, and hear how large it is. Towards morning you know which corner the bed ought to stand in.' },
  ], book: [
    '“The stairs creak on the fourth and the seventh. I should miss it.” They did not take it. They have been back twice, only to go up the stairs.', '“Too large for one,” writes somebody. Below that, a month later, in the same hand: “Is it still free? We should like to see it again.”', 'A child has drawn the house, with smoke, and with a dog that there is not. Underneath, in the agent’s hand: “Dog to be discussed.”', '“I only wanted to sleep somewhere where nobody knew where I was. It was very nice. My wife is standing outside.”',
  ] },
  { id: 'house.innRooms', place: '', name: 'The rooms', rooms: [
    { id: 'loft', name: 'A place in the loft', price: 1, says: 'Six mattresses under the roof, and a beam to remember. The one by the chimney is warm. The one by the window has the moon.' },
    { id: 'back', name: 'The room at the back', price: 3, quiet: true, says: 'It looks out on a wall and a plum tree. The wall keeps the street out, and nobody has ever complained about the plum tree.' },
    { id: 'court', name: 'The room across the court', price: 8, quiet: true, says: 'It has a mat, a screen, a door that shuts, and a bell that nobody rings. People who cultivate ask for it. They leave it very tidy, or without a roof.' },
  ], book: [
    '“Slept well. Slept well. Slept well, but the man in the next room did not, and told me so.”', 'On one page there is only a date. Under it, a year later to the day and in the same hand: “She came.”', '“The noodles are too long,” writes a guest. Below that, in the cook’s hand: “No.”',
    '“We were two when we came,” says a line, “and are leaving as three. Thank you for the hot water.”', 'A pressed fern. “From the road,” it says. “It was a long road.”', '“To whoever has the bed by the window after me: wake up at four, once, and look out. Then go to sleep again.”',
    'Half a page has been torn out. On the half that is left it says “and furthermore the pillow”.', '“I came to break through, and did not. The soup was good. I shall try again after the soup.”',
  ] },
  { id: 'house.innCold', place: '', name: 'The rooms round the stove', rooms: [
    { id: 'shelf', name: 'A place on the warm bench', price: 1, says: 'One long brick bench with a fire under it, and everybody on it side by side, like loaves. Whoever comes last lies at the door end.' },
    { id: 'box', name: 'A cupboard bed', price: 3, quiet: true, says: 'A bed in a box, with sliding doors. One’s own breath has it warm in no time. It is very quiet in there, and very dark, and a few people have cried out in the night and only been in a cupboard.' },
    { id: 'chimney', name: 'The room behind the chimney', price: 8, quiet: true, says: 'The chimney goes up through the middle of it. There is ice on the inside of the window and a mat on the warm side. One sits between the two, and has something to think about.' },
  ], book: [
    '“Three of us came over the pass. The fourth is behind us, he stops to look at things. Please keep some soup.” Under it: “I am here. It was worth looking at.”', '“Do not leave your boots by the door.” In another hand: “I left my boots by the door.” A drawing of two blocks of ice, with laces.',
    '“Snowed in, first day. Everybody very kind.” “Fourth day. The man from the south knows one song.” “Seventh day. We all know it now.”', '“I had forgotten that one can hear snow.”', '“The dog sleeps on whoever is coldest. It chose me. I am honoured, and cannot feel my legs.”',
    '“Nobody told me about the last stair. I have told everybody since.”',
  ] },
  { id: 'house.innWater', place: '', name: 'The rooms over the water', rooms: [
    { id: 'hammock', name: 'A hammock under the eaves', price: 1, says: 'It hangs between two posts, over the water, and goes with the wind. One is told not to turn over, and turns over, once.' },
    { id: 'jetty', name: 'The room on the jetty', price: 3, quiet: true, says: 'The water goes to and fro under the boards all night, and breathes for you. The door can only be got at by people who want to get at it.' },
    { id: 'roof', name: 'The room with the roof walk', price: 8, quiet: true, says: 'Four windows, one for each wind, and a ladder to the roof. There is a mat up there, tied down.' },
  ], book: [
    '“My ship was to go in the morning. It is the ninth morning. I have learned to mend nets, and have been asked to a wedding.”', '“A fish came up through the floor.” Under it, in the landlady’s hand: “That was extra.”', '“If you hear knocking under the bed, it is the boat.” “It was not the boat.” “It was the other boat.”',
    'A ring from a wet glass, and round it the names of eleven people, like the numbers on a clock.', '“I have crossed four seas and was never sick, and I was sick in the hammock.”', '“The tide took my hat, and brought it back. I have never been treated so well by anybody.”',
  ] },
  { id: 'house.innSand', place: '', name: 'The rooms round the yard', rooms: [
    { id: 'roof', name: 'A mat on the roof', price: 1, says: 'By day nobody could stand up here. By night it is the best room in the house: a mat, a jug, and all the stars, and forty other people lying very still.' },
    { id: 'cellar', name: 'The cool room', price: 3, quiet: true, says: 'Eleven steps down. The walls are of clay, and sweat a little. It is so quiet that one hears one’s own ears.' },
    { id: 'arcade', name: 'The merchant’s room', price: 8, quiet: true, says: 'A carved door, a carpet, a basin with a lemon leaf in it. The last man who had it paid in bells. There is a mat in the corner that faces no window.' },
  ], book: [
    '“Water, thank you. Water. Thank you.” The rest of the page is about water too.', '“My camel does not wish to be spoken of,” writes one guest, and another: “I should like to speak of his camel.”', '“Went to look at the thing on the horizon. There was no thing on the horizon. Walked back. It took longer.”',
    '“Whoever finds a blue bead in the cool room, it is mine, and you may keep it.”', '“I lay on the roof and counted up to four thousand and something. Then somebody else, two mats along, said the next number.”', '“The sand is in the bread. The sand is in the bed. The welcome is without sand.”',
  ] },
  { id: 'house.clinicBeds', place: '', name: 'Beds for the sick', rooms: [
    { id: 'ward', name: 'A bed in the long room', price: 1, says: 'White screens, and somebody behind each who is being brave. You are given a hot stone for your feet, and are told when to breathe.' },
    { id: 'still', name: 'The still room', price: 3, quiet: true, when: ask(1), says: 'It is for people whose qi has gone off by itself. The walls are padded with straw, and there is nothing in it that could be broken any more.' },
  ], book: ['“They said three days, and it was three days. I had hoped to be more interesting.”', '“The soup has no salt in it.” In the doctor’s hand: “I know.”', '“I came in on a door, and am going out through one.”', '“To the man behind the third screen: you laughed at the right places. I never saw your face. Good luck with the knee.”'] },
];

const contests: Defs['contests'] = [
  {
    id: 'house.hallFair', place: '', name: 'The day of the nail', on: { every: 14, day: 3 }, by: { skill: 'forging' },
    says: 'One day in fourteen the hall clears its benches, and everybody makes the same thing: one nail. It is the hardest thing there is, says the clerk, because everybody knows what it should look like.',
    turns: [
      { says: 'You are given a rod of iron, and may choose your fire.', options: [
        { id: 'near', label: 'The fire by the door', by: 2, says: 'It gets air, and too much of it. The iron comes up fast on one side.' }, { id: 'old', label: 'The old fire in the corner', by: 12, says: 'It has been burning since the morning, and has nothing left to prove. The iron comes up evenly.' }, { id: 'big', label: 'The large one', by: -3, says: 'It is a splendid fire. Your rod is in there somewhere.' },
      ] },
      { says: 'The iron is yellow. How do you draw it out?', options: [
        { id: 'hard', label: 'Few blows, and hard ones', by: 4, says: 'It is quickly done, and one can count the blows on it.' }, { id: 'light', label: 'Many light ones, turning it', by: 11, says: 'It sounds like rain. Somebody at the next bench has begun to keep time with you.' }, { id: 'look', label: 'Stop, and look at it', by: -5, says: 'It is very beautiful, and by now it is red.' },
      ] },
      { says: 'Now the head. The clerk has turned the sandglass on its last side.', options: [
        { id: 'plain', label: 'A plain head', by: 10, says: 'Four blows, and one to say goodbye.' }, { id: 'flower', label: 'A small flower', by: 3, says: 'It is a nice flower. The clerk asks which side one hits.' }, { id: 'again', label: 'Begin the whole nail again', by: -8, says: 'You were right about the first one. There is not the time for a second.' },
      ] },
    ],
    rivals: [
      { name: 'The apprentice with the burnt sleeve', strength: 18, says: 'He has made eleven, and is hiding ten of them.' }, { name: 'A carter who was only passing', strength: 34, says: 'He needed a nail.' }, { name: 'The cooper’s widow', strength: 55, says: 'She makes it without looking, and talks to you about your knees.' }, { name: 'Old Nine Fingers', strength: 78, says: 'He holds it with the hand that has four.' },
    ],
    gives: { skill: 'forging' },
    won: 'The clerk drives them all into one board, side by side, and goes along it with his thumb. At yours the thumb stops. It goes up on the wall, in the wall, with your name under it.', placed: 'The thumb goes over yours without stopping, and that is a compliment. It is a good nail. They use it for the notice board.', last: 'It has a bend in it. “That is a hook,” says the clerk kindly, and hangs up his hat.',
  },
  {
    id: 'house.noodles', place: '', name: 'The long noodle', on: { every: 10, day: 6 }, by: { skill: 'cuisine' },
    says: 'One lump of dough each. Whoever has the longest noodle that is still one noodle has won, and then it is eaten. They measure along the street.',
    turns: [
      { says: 'The dough is waiting, and everybody has begun to knead. For how long?', options: [
        { id: 'short', label: 'Until it holds together', by: 1, says: 'It holds together. It does not do more than that.' }, { id: 'long', label: 'Until your arms hurt, and then some', by: 12, says: 'It is as smooth as an ear. You cannot lift your cup.' }, { id: 'rest', label: 'Knead it, and let it sleep', by: 15, says: 'You put a wet cloth over it, and sit down beside it. The others think that you have given up.' },
      ] },
      { says: 'You swing it, and it grows. A dog has come to watch.', options: [
        { id: 'fast', label: 'Swing faster', by: -6, says: 'It is a fine sight. A piece of it is on the lantern.' }, { id: 'even', label: 'Fold, swing, fold', by: 11, says: 'Two, four, eight, sixteen. It hums a little.' }, { id: 'dog', label: 'Send the dog away first', by: 5, says: 'It goes as far as the corner. It is a good thing that you did, you hear afterwards from the man beside you.' },
      ] },
    ],
    rivals: [
      { name: 'Two sisters with one pair of aprons', strength: 25, says: 'They are not speaking, and it goes very well.' }, { name: 'The cook’s own nephew', strength: 45, says: 'Everybody knows, and he knows that they know.' }, { name: 'Grandmother Lian', strength: 72, says: 'She sits on a chair to do it, and has brought her own street.' },
    ],
    gives: { skill: 'cuisine' },
    won: 'It goes from the door as far as the pump, and once round the pump. Then everybody eats it, from both ends, and there is a good deal of laughing in the middle.', placed: 'As far as the third lantern. It is a noodle to be proud of, and it is gone in one bowl.', last: 'It broke at the step. They call that dumplings, and there is vinegar for them.',
  },
];

// ---- Lent, taught and read, to whoever is known in the town
const lenders: LenderDef[] = [
  { id: 'house.officeRack', place: '', name: 'What the watch lends', says: 'The spears stay where they are. But there is a second row of hooks, lower down, for those whom the captain knows by their first name. “It is entered,” says the guard. “Everything is entered. The umbrella is entered.”', late: '“You have something of the town’s,” says the guard. He turns the book round. He has underlined it, and then gone over the line again.',
    things: [
      { id: 'house.watchLantern', name: 'The watchman’s lantern', days: 4, says: 'It has a shutter in front, so that one sees and is not seen. It squeaks. The whole town knows the squeak, and turns over, and sleeps on.', back: 'The guard opens the shutter, and shuts it, and listens. “You have oiled it,” he says, quite shaken. “Now nobody will know that we have been.”' },
      { id: 'house.watchHorn', name: 'The horn of the night watch', days: 4, says: 'One note means fire, two mean water, and three mean that the captain’s mother has come to visit. There is a fourth, but it was only blown once, and nobody would say afterwards what it was for.', back: 'He looks down the horn from both ends. There is half a biscuit in it. It was in it when you took it, he says, and writes “complete”.' },
    ] },
];
const lesson = (name: string, minutes: number, hint: string, says: string, when?: Ask[]): GroundDef<Ask>['depths'][number] => ({ name, minutes, hint, says, ...(when ? { when } : {}) });
const grounds: GroundDef<Ask>[] = [
  { id: 'house.nightRound', place: '', name: 'Once round with the watch', dao: 'darkness', kind: 'sense', says: 'One of the two has a cold, and so there is room for somebody. It is not patrolling, says the other. It is going round and looking whether it is all still there.', depths: [
    lesson('Behind the one who knows the way', 5, 'You could go along behind him, and keep quiet.', 'He says good evening to a wall. When you are past it he tells you who lives behind it, and that she cannot sleep. You had seen a wall. He goes round every night, and what he sees is forty people lying down.'),
    lesson('With the lantern in your own hand', 10, '“You go in front,” he says. “But for that you need the lantern, and it hangs on the hook in the hall, and somebody has to sign for it.”', 'You open the shutter by a finger’s breadth, and shut it again. After the third street you leave it shut. One sees less with it, and what one sees stands still. It is in the dark that things go on.', [{ lent: 'house.watchLantern' }]),
    lesson('By yourself, with the horn', 15, 'The last round one goes alone, with the horn on its strap. He would lend you his, but he needs it for the biscuit. There is another on the hook.', 'You have the horn at your side the whole night, and the whole night you do not blow it. In the morning you see that this was the work. The baker’s light goes on. Nothing has happened, forty times, and you were there.', [{ lent: 'house.watchHorn' }, { realm: 1 }]),
  ] },
  { id: 'house.smithLesson', place: '', name: 'Beside the smith, on the left', dao: 'metal', kind: 'body', says: 'On the left stands whoever is being taught. There are two hollows in the floor there, and they were not made by the smith. “Do nothing,” says the smith. “Do it here.”', depths: [
    lesson('Only listen', 5, 'You could begin by standing in the hollows, with your hands behind you.', 'Three strokes on the iron, and one on the anvil. You had thought that the fourth was a mistake. It is where he thinks. After an hour you know before he does when he is going to turn the piece over.'),
    lesson('Strike where he points', 10, 'He holds out the small hammer to you, looks at your wrists, and takes it back. “When there is some qi in them,” says the smith.', 'He taps, and you strike where he has tapped. You try to do it well. “No,” he says. So you try to do it where he tapped. “Yes,” says the smith. It is not the same thing at all, and it has taken you half of the day to see it.', [{ realm: 1 }]),
    lesson('Your own three strokes', 15, 'There is a piece of iron lying in the box that nobody wants. He says that you may have it, when your Foundation stands. Until then you would only be hitting it.', 'It becomes a hook. It is not quite straight, and it holds. He looks at it, and drives a nail into the beam beside the door, and hangs it on that, and his apron on the hook. He does not say anything. He has hung his apron on it.', [{ realm: 2 }]),
  ] },
  { id: 'house.hallLesson', place: '', name: 'The hour with the old examiner', dao: 'order', kind: 'dao', says: 'He has not examined anybody for eleven years. He sits at the end of the hall, by the stove, and teaches whoever the clerk sends over to him. It costs nothing. One has to bring in wood.', depths: [
    lesson('What you already do', 5, 'He would like to see your hands first. “Pick something up,” he says. “Anything. Now put it down.”', 'He has you put down the same cup nineteen times. “You see,” he says, “you put it down as if somebody might take it from you.” You had come to learn something new. He seems to be of the opinion that you have a good deal to be getting on with.'),
    lesson('What you leave out', 10, '“First refine your qi,” says the examiner, “and then we shall see what you do with it. It is like money. One learns a great deal about people.”', 'You work at the bench, and he looks at the ceiling. “There,” he says. “You have left something out.” You have been leaving it out for years. It went well all the same, and so nobody had told you. He tells you what it is. It is breathing out.', [{ realm: 1 }]),
    lesson('What you would teach', 15, '“And now you tell me,” says the examiner. “But not before you have a Foundation under you. I am old. I do not want to have to hold up both of us.”', 'He sits down on your stool, and is a beginner. He does everything wrong, with great pleasure. You explain it to him three times, each time with fewer words. At the end you only move his elbow. “Yes,” says the examiner. “That was all that I was ever told, too.”', [{ realm: 2 }]),
  ] },
];
const beasts: BeastDef[] = [
  { id: 'house.shyOne', place: '', name: 'The one that nobody has bought', kind: 'beast', eats: ['beast_meat', 'spirit_rice', 'smoked_perch'], likes: 'smoked_perch',
    does: { feed: 'It waits until you have looked away. Then there is a sound, and your hand is empty, and it is sitting where it sat before.', groom: 'It holds out one ear. After that it thinks for a time, and holds out the other.', sit: 'You sit down on the straw with your back to it. The straw moves, very little by very little.' },
    says: [{ of: 0, says: 'At the back of the pen sits something that is mostly ears. The price on its leash has been crossed out four times. Now it says: “Ask.”' }, { of: 1, says: 'It has come forward by the length of one ear. It is looking past you, at something very interesting on the wall.' }, { of: 2, says: 'When you come in it stands up, and then does not know what comes next, and sits down again.' }, { of: 3, says: 'It is at the rail before you are. The seller has taken the price off the leash. He says that it fell off.' }, { of: 5, says: 'It has laid its chin on your shoe. “I have got used to it now,” says the seller. “I could not possibly sell it. But it asks after you, on the days in between.”' }],
    gives: [{ of: 3, gain: { skill: 'beastTaming' } }] },
];
const writings: WritingDef[] = [
  { id: 'house.oldHands', place: '', kind: 'travel', title: 'What the Old Hands Told the New Ones', by: 'by everybody who has carried anything', study: { hours: 4, says: 'You have repacked your bag before you noticed it. The heavy things are at the top now, near the shoulders. Who would have thought it?' }, pages: [
    'Put the heavy things at the top, close to the shoulders, and not at the bottom. The bottom is where one would put them, and that is why there are so many people sitting beside the road and rubbing their backs. Oil on the outside, bread on the inside. If it is the other way round you will find out by noon.',
    'Ask the way of somebody who is carrying something. Whoever stands about empty-handed will send you by the pretty road. Children know the short cuts, but they are as wide as a child. Never ask two people at the same time. You will still be standing there in the evening, and they will have made it up, and you will not have.',
    'If a bridge has one new plank, step on the old ones. Somebody put in the new one because he had to, and he was in a hurry. If all the planks are new, take off your hat to it, and go over in the middle. If there is no plank at all, there will be a man near by who has a boat. He will not know anything about the planks.',
    'A letter goes on the skin, money goes in the shoe, and the cheese goes on the outside, on a string, so that a dog has something to think about. When you come in at night say first that you are alone, and then that you are expected somewhere. Both should be true. If they are not, see to it, for that is no way to live.',
  ] },
];
const libraries: LibraryDef<Ask>[] = [
  { id: 'house.roadShelf', place: '', name: 'The shelf behind the door', says: 'It is only seen when the door is shut, and the door is only shut when all the customers have gone. What stands on it has been on the road more often than most people.', lends: true, floors: [
    { name: 'For those who are setting out', books: ['house.oldHands', 'house.stairAndFerry'] },
    { name: 'For those who have come back', books: ['house.pilgrimsRound', 'house.whereWells'], when: [{ studied: 'house.oldHands' }], shut: '“Have you read what the old hands say?” you are asked. “All of it? With the bit about the cheese? First that. Then these.”' },
  ] },
];

export const DEFS: Partial<Defs> = { makers, supplies, eyes, inns, contests, lenders, grounds, writings, libraries, beasts };
