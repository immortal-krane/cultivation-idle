import type { Choice, OpportunityDef } from './opportunities';

// Opportunities for the realms past Core Formation (the Opportunities pass, 2026-10-16). Before
// these, the newest encounter opened at Core Formation, and a Dao Ancestor met the same wounded
// elder and the same bandits as a Body Tempering disciple, for bigger numbers. Each band now has
// its own: what a cultivator of that height would actually stumble into. Items are the band's own
// materials; stone rewards and insight still scale with the realm the encounter was found in.
//
// And the follow-ups: encounters that come back days later, shaped by what you chose the first
// time (`followUp` on an outcome). They are never drawn at random (`followUpOnly`).

const WALK: Choice = { id: 'leave', label: 'Leave it be', success: { text: 'Not every door is yours to open. You go on your way.' } };

export const LATE_OPPORTUNITIES: OpportunityDef[] = [
  // ── Nascent Soul ────────────────────────────────────────────────
  {
    id: 'soulMarket', title: 'The Night Market of Souls', icon: '🏮', sources: ['explore', 'meditate'], minRealm: 4, weight: 5,
    text: 'Lanterns hang from nothing above a crossroads that is not on any map. The stall keepers have no shadows, and they take payment in years as readily as in stones.',
    choices: [
      {
        id: 'buy', label: 'Buy a sealed jar, unopened', cost: { stones: 23_000 }, check: { kind: 'luck', difficulty: 0.3 },
        success: { text: 'Inside, curled like a sleeping cat, is a shard of a severed spirit.', items: [{ itemId: 'spirit_shard', qty: 3 }], lootTable: [{ itemId: 'bodhi_insight_pill', qty: 1, weight: 2 }, { itemId: 'heaven_defying_fruit', qty: 1, weight: 1 }] },
        failure: { text: 'The jar is empty, and the keeper is gone. The lantern above you goes out.', turbulence: 10 },
      },
      {
        id: 'trade', label: 'Trade a memory for a scripture', check: { kind: 'daoHeart', min: 55 },
        success: { text: 'You give up the smell of your mother’s kitchen. In its place a passage you never read sits whole in your mind.', insight: { dao: 'soul', amount: 90 }, daoHeart: -2 },
        failure: { text: 'The keeper takes the memory and gives back a blank page. You cannot remember what you lost.', daoHeart: -5 },
      },
      WALK,
    ],
  },
  {
    // The Six Paths arts' temple (MMJ, 2026-12-06; data/sixPaths.ts). Each sutra teaches the next art of
    // its ring the ring has turned far enough for, so it comes back across lives as the rings turn.
    id: 'sixPathsTemple', title: 'The Temple of the Six Paths', icon: '🛕', sources: ['explore', 'meditate'], minRealm: 4, weight: 3,
    text: 'A small temple on a pass nobody uses, its walls painted with the great wheel: gods above, beasts and ghosts and fire below, and people in the middle, looking both ways. The old nun sweeping it asks which half of the wheel you came to read.',
    choices: [
      {
        id: 'upper', label: 'Read the upper wheel: Deva, Human, Animal',
        success: { text: 'She takes down a sutra wrapped in yellow silk. “Merit turns this half,” she says. “Read it when your ring has turned.”', items: [{ itemId: 'sutra_upper_wheel', qty: 1 }], insight: { dao: 'samsara', amount: 60 }, karma: 2 },
      },
      {
        id: 'lower', label: 'Read the lower wheel: Asura, Hungry Ghost, Hell',
        success: { text: 'She takes down a sutra wrapped in red silk, and does not look at you while she gives it. “Sin turns this half. It turns faster.”', items: [{ itemId: 'sutra_lower_wheel', qty: 1 }], insight: { dao: 'samsara', amount: 60 } },
      },
      WALK,
    ],
  },
  {
    id: 'sunkenMonastery', title: 'The Monastery Under the Lake', icon: '🛕', sources: ['explore', 'combat'], minRealm: 4, weight: 4,
    text: 'The drought has dropped the lake enough to show a roof of green tiles. Below it, a bell is still being rung, very slowly, by something that has been dead a long time.',
    choices: [
      {
        id: 'enter', label: 'Go down and stop the bell', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'The ringer was an abbot who would not leave his post. You finish his last sutra for him, and he lets the rope go.', items: [{ itemId: 'part_ashMonk', qty: 2 }], insight: { dao: 'samsara', amount: 80 }, karma: 4 },
        failure: { text: 'The water returns in the night. You climb out through the bell tower with lungs full of lake.', damagePct: 0.3 },
      },
      {
        id: 'loot', label: 'Strip the library while the bell rings', check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'Waterlogged scrolls, but some are legible, and one is a recipe.', items: [{ itemId: 'manual_kiln_fire', qty: 1 }], karma: -3 },
        failure: { text: 'The bell stops. Every head in the drowned hall turns toward you.', damagePct: 0.4, karma: -3 },
      },
      WALK,
    ],
  },

  // ── Spirit Severing ─────────────────────────────────────────────
  {
    id: 'severedThread', title: 'A Thread You Could Cut', icon: '🧵', sources: ['meditate'], minRealm: 5, weight: 5,
    text: 'In deep meditation you see it plainly: a thread running from your heart to someone you once wronged. It is thin. It would cut easily.',
    choices: [
      {
        id: 'cut', label: 'Sever it, and the guilt with it', check: { kind: 'daoHeart', min: 60 },
        success: { text: 'It parts without a sound. You feel lighter, and a little colder.', stability: 60, karma: -4, daoHeart: 3 },
        failure: { text: 'Your hand shakes. The thread frays instead of parting, and frays you with it.', turbulence: 25, daoHeart: -3 },
      },
      {
        id: 'mend', label: 'Follow it back and make amends', cost: { stones: 50 },
        success: { text: 'It takes a season of your life and a fortune in stones. The thread thickens into something that holds you up.', karma: 10, daoHeart: 4, insight: { dao: 'karma', amount: 100 } },
      },
      WALK,
    ],
  },
  {
    id: 'skyRiftHarvest', title: 'A Tear in the Sky', icon: '🌌', sources: ['explore', 'combat'], minRealm: 5, weight: 4,
    text: 'The sky over the ridge has split like old silk. Through the gap falls a slow rain of star-iron, and the beasts of the mountain have smelled it.',
    choices: [
      {
        id: 'gather', label: 'Gather what falls before the beasts do', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'You come away with arms full of metal still warm from the void.', items: [{ itemId: 'starfall_iron', qty: 4 }, { itemId: 'star_marrow', qty: 2 }] },
        failure: { text: 'The beasts were already there. You keep your life and not much else.', damagePct: 0.35, items: [{ itemId: 'starfall_iron', qty: 1 }] },
      },
      {
        id: 'study', label: 'Sit beneath the rift and watch it close', check: { kind: 'daoLevel', min: 4 },
        success: { text: 'You watch the world stitch itself shut, and understand a little of how.', insight: { dao: 'space', amount: 140 }, epiphany: 'space' },
        failure: { text: 'It closes faster than you can follow. Only a headache remains.', insight: { dao: 'space', amount: 30 } },
      },
      WALK,
    ],
  },

  // ── Void Refinement ─────────────────────────────────────────────
  {
    id: 'unwrittenValley', title: 'The Valley Nobody Named', icon: '📜', sources: ['explore'], minRealm: 6, weight: 4,
    text: 'The map simply stops here. Past the last brushstroke, the grass is a colour that has no word yet, and the wind speaks a name it has stolen from someone.',
    choices: [
      {
        id: 'name', label: 'Give the valley a name', check: { kind: 'daoHeart', min: 65 },
        success: { text: 'You name it, and it takes the name. From now on it was always called that. The world shifts a hair’s breadth around you.', insight: { dao: 'creation', amount: 160 }, daoHeart: 3, items: [{ itemId: 'part_unwrittenBeast', qty: 2 }] },
        failure: { text: 'The valley rejects the name, and for three days nobody can remember yours.', daoHeart: -4, turbulence: 20 },
      },
      {
        id: 'chase', label: 'Chase the wind and take the name back', cost: { hpPct: 0.15 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'You catch it at the valley mouth and shake it out. A dozen stolen names fall like leaves, and one solid thing among them, and one of the names is a place.', items: [{ itemId: 'part_namewind', qty: 1 }, { itemId: 'ascendant_marrow', qty: 2 }], karma: 5, treasureLead: true },
        failure: { text: 'The wind is faster, and it laughs in a voice you almost recognise.', damagePct: 0.25 },
      },
      WALK,
    ],
  },
  {
    id: 'swordSpiritGrave', title: 'A Sword With No Master', icon: '🗡️', sources: ['combat', 'explore'], minRealm: 6, weight: 4,
    text: 'A sword hangs in the air above an unmarked grave, turning slowly to face whoever approaches. It has been waiting for someone worth following for nine hundred years.',
    choices: [
      {
        id: 'prove', label: 'Prove yourself to it', check: { kind: 'path', path: 'jian' },
        success: { text: 'It tests you for a night and a day. At dawn it sheathes itself in your sword intent and leaves its tassel in your hand.', items: [{ itemId: 'part_forgottenSwordSpirit', qty: 1 }], insight: { dao: 'sword', amount: 200 }, epiphany: 'sword' },
        failure: { text: 'It looks at the way you hold yourself, and turns away. You are not a swordsman, and it knows.', daoHeart: -1 },
      },
      {
        id: 'bury', label: 'Bury it with its master', success: { text: 'It lets you. Something in the grave sighs, and the hillside is quieter after.', karma: 6, daoHeart: 2, insight: { dao: 'death', amount: 80 } },
      },
      WALK,
    ],
  },

  // One for every other path (Fĕ̈r, on the spear path, asked for the sword's): each met only by a
  // cultivator of its own path, who proves themselves to it and is given a weapon of their kind, or
  // for the paths of qi, a charm. The other choice is always something quieter.
  {
    id: 'sabreInIce', title: 'The Saber in the Ice', icon: '🔪', sources: ['explore', 'combat'], minRealm: 6, weight: 4, path: 'dao',
    text: 'Frozen into a glacier wall, a heavy saber hangs point down, and the ice around it is cracked in one clean line, as if the blade has been trying to finish a single stroke for a thousand years.',
    choices: [
      {
        id: 'finish', label: 'Finish its stroke for it',
        success: { text: 'You draw it with the stroke it was waiting for, and the glacier splits behind you for a hundred paces. The saber stays in your hand.', items: [{ itemId: 'hg_6_dao', qty: 1 }], insight: { dao: 'saber', amount: 200 }, epiphany: 'saber' },
      },
      { id: 'leave', label: 'Leave it to its patience', success: { text: 'Some strokes are better left unfinished. You watch it for an hour and learn something about stillness.', daoHeart: 2, insight: { dao: 'ice', amount: 80 } } },
      WALK,
    ],
  },
  {
    id: 'spearAtThePass', title: 'A Spear Planted at the Pass', icon: '🔱', sources: ['explore', 'combat'], minRealm: 6, weight: 4, path: 'qiang',
    text: 'At the narrowest point of a mountain pass a spear stands planted in the rock, where a general once held the way alone for forty days. Nothing has come through the pass since. Nothing has tried.',
    choices: [
      {
        id: 'hold', label: 'Take up the spear and hold the pass a night',
        success: { text: 'Things come up the pass in the dark, and you hold it, as he did. At dawn the spear comes out of the rock in your hand as though it had only been waiting for the next watch.', items: [{ itemId: 'hg_6_qiang', qty: 1 }], insight: { dao: 'spear', amount: 200 }, epiphany: 'spear' },
      },
      { id: 'salute', label: 'Salute the general and pass by', success: { text: 'You raise your fist to the spear. The wind in the pass drops, for a moment, like a man nodding.', karma: 4, daoHeart: 2, insight: { dao: 'spear', amount: 80 } } },
      WALK,
    ],
  },
  {
    id: 'staffUnburned', title: 'The Staff That Would Not Burn', icon: '🦯', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'gun',
    text: 'A temple burned here long ago, down to its stones. In the middle of the ash a monk’s staff stands upright, plain wood, without so much as a scorch mark on it.',
    choices: [
      {
        id: 'take', label: 'Ask the staff if it will travel',
        success: { text: 'You bow, and ask, and lift it. It is heavier than wood should be, and lighter than iron, and it fits your hands as if it had been cut for them.', items: [{ itemId: 'hg_6_gun', qty: 1 }], insight: { dao: 'staff', amount: 200 }, epiphany: 'staff' },
      },
      { id: 'rebuild', label: 'Raise a shrine around it from the stones', success: { text: 'It takes you a day. When you go, a little smoke rises from the new shrine, though you lit no incense.', karma: 6, daoHeart: 2 } },
      WALK,
    ],
  },
  {
    id: 'chainInTheRiver', title: 'The Chain in the River', icon: '⛓️', sources: ['explore', 'combat'], minRealm: 6, weight: 4, path: 'bian',
    text: 'A nine-section chain whip lies in the bed of a fast river, and it is moving: coiling slowly upstream, against the current, like a snake that knows exactly where it is going.',
    choices: [
      {
        id: 'follow', label: 'Follow it upstream',
        success: { text: 'It leads you to the river’s source, a spring in a cave, and there it stops, and lets you pick it up. It has never had a straight line in it, and neither, it decides, have you.', items: [{ itemId: 'hg_6_bian', qty: 1 }], insight: { dao: 'freedom', amount: 200 }, epiphany: 'freedom' },
      },
      { id: 'let', label: 'Let it go where it is going', success: { text: 'You sit on the bank and watch it out of sight. Some things should not be held.', daoHeart: 3, insight: { dao: 'water', amount: 80 } } },
      WALK,
    ],
  },
  {
    id: 'fanLeftOpen', title: 'A Fan Left Open', icon: '🪭', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'shan',
    text: 'On a bare clifftop a war fan lies open on a flat stone, its ribs of black iron, its silk torn. The wind on this cliff has not stopped blowing in living memory, and every gust bends towards it.',
    choices: [
      {
        id: 'close', label: 'Close the fan',
        success: { text: 'You close it, and the wind stops for the first time in a hundred years. Then you open it again, and the wind comes back, and it comes when you call it.', items: [{ itemId: 'hg_6_shan', qty: 1 }], insight: { dao: 'wind', amount: 200 }, epiphany: 'wind' },
      },
      { id: 'listen', label: 'Sit in the wind and listen', success: { text: 'The wind tells you about every cliff it has crossed. It takes all afternoon.', daoHeart: 2, insight: { dao: 'wind', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'steleInTheRain', title: 'A Stele in the Rain', icon: '✒️', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'shu',
    text: 'On a hillside a stone stele stands in the rain, its characters worn almost smooth. Almost: where the rain runs down them, the strokes fill with water, and for a moment you can read them.',
    choices: [
      {
        id: 'trace', label: 'Trace the characters with your finger',
        success: { text: 'Stroke by stroke the old hand goes into yours. At the foot of the stele, under a loose stone, a brush is waiting for whoever finished reading.', items: [{ itemId: 'hg_6_maobi', qty: 1 }], insight: { dao: 'calligraphy', amount: 200 }, epiphany: 'calligraphy' },
      },
      { id: 'read', label: 'Stand in the rain and read it', success: { text: 'It is a poem about rain. It is a very good poem.', daoHeart: 2, insight: { dao: 'calligraphy', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'unfinishedScroll', title: 'An Unfinished Scroll', icon: '🎨', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'hua',
    text: 'In a hermit’s empty hut a landscape is pinned to the wall, finished but for one bare corner. The ink on the brush beside it is still wet, and something in the painting is watching that corner.',
    choices: [
      {
        id: 'finish', label: 'Finish the corner',
        success: { text: 'You paint a crane. It flies out of the corner and round the hut once, and when it lands it is a brush, which its maker clearly meant you to have.', items: [{ itemId: 'hg_6_huabi', qty: 1 }], insight: { dao: 'painting', amount: 200 }, epiphany: 'painting' },
      },
      { id: 'study', label: 'Study it and leave it as it is', success: { text: 'Some paintings are better unfinished. You think you understand why, nearly.', daoHeart: 2, insight: { dao: 'painting', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'puppetAtTheTable', title: 'A Puppet Left at the Table', icon: '🪆', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'kuilei',
    text: 'In an empty teahouse a wooden puppet sits at a table set for two, its threads trailing to a cross-bar on the other chair. The tea in both cups is still warm.',
    choices: [
      {
        id: 'take', label: 'Take up the cross-bar',
        success: { text: 'The puppet pours you a cup, bows, and stands aside. Under its chair, wrapped in oilcloth, are threads its maker meant to finish one day.', items: [{ itemId: 'hg_6_xian', qty: 1 }], insight: { dao: 'puppet', amount: 200 }, epiphany: 'puppet' },
      },
      { id: 'sit', label: 'Sit with it and drink the tea', success: { text: 'It is very good tea. The puppet does not say anything, which is the right thing to say.', daoHeart: 2, insight: { dao: 'puppet', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'quiverInTheReeds', title: 'A Quiver in the Reeds', icon: '🏹', sources: ['explore', 'combat'], minRealm: 6, weight: 4, path: 'gong',
    text: 'Half sunk in a reed bed, a quiver of lacquered wood holds a single arrow. Across the water a target is nailed to a dead tree, and every arrow in it has struck the same hole.',
    choices: [
      {
        id: 'loose', label: 'Loose the last arrow',
        success: { text: 'It goes into the hole with the others, and the tree splits. In its heart someone left a bow, unstrung, for whoever could do that next.', items: [{ itemId: 'hg_6_gong', qty: 1 }], insight: { dao: 'bow', amount: 200 }, epiphany: 'bow' },
      },
      { id: 'count', label: 'Count the arrows in the target', success: { text: 'Nine hundred and ninety-nine. Somebody stood where you are standing a very long time.', daoHeart: 2, insight: { dao: 'bow', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'pillarWithAHand', title: 'The Pillar With a Hand in It', icon: '👊', sources: ['explore', 'combat'], minRealm: 6, weight: 4, path: 'quan',
    text: 'In a ruined training hall a stone pillar thicker than three men has a hole punched clean through it, the exact shape of a fist. Beside it, carved into the floor: "Again."',
    choices: [
      {
        id: 'again', label: 'Punch the pillar',
        success: { text: 'The first hundred times it is only a pillar. On the hundred and first your fist goes through it beside the old hole, and in the rubble you find a pair of gauntlets that were waiting for whoever did that next.', items: [{ itemId: 'hg_6_fist', qty: 1 }], insight: { dao: 'fist', amount: 200 }, epiphany: 'fist' },
      },
      { id: 'kneel', label: 'Kneel where the master stood', success: { text: 'The floor is worn smooth in two places, a shoulder’s width apart. You kneel in them, and understand how long he stood there.', daoHeart: 3, insight: { dao: 'strength', amount: 80 } } },
      WALK,
    ],
  },
  {
    id: 'lanternNobodyHolds', title: 'A Lantern Nobody Holds', icon: '🏮', sources: ['meditate', 'explore'], minRealm: 6, weight: 4, path: 'soul',
    text: 'A paper lantern drifts through the trees at the height of a person’s hand, lit, and swaying, as if somebody were carrying it. There is nobody carrying it. Not that the eye can see.',
    choices: [
      {
        id: 'walk', label: 'Walk beside the one who carries it',
        success: { text: 'You walk with them all night, and on the way you talk, soul to soul, about the road they never finished. At dawn the lantern goes out, and in its place is a charm warm with somebody’s thanks.', items: [{ itemId: 'hg_6_charm', qty: 1 }], insight: { dao: 'soul', amount: 200 }, epiphany: 'soul' },
      },
      { id: 'guide', label: 'Light them a path out of the forest', success: { text: 'You set talisman lights along the way out. The lantern follows them, and does not come back.', karma: 6, daoHeart: 2 } },
      WALK,
    ],
  },
  {
    id: 'fiveStones', title: 'Five Stones in a Ring', icon: '🔮', sources: ['meditate', 'explore'], minRealm: 6, weight: 4, path: 'spell',
    text: 'In a clearing stand five standing stones in a ring: one of wood, one of fire, one of earth, one of metal. Where the fifth should be, for water, there is only a dry hollow.',
    choices: [
      {
        id: 'complete', label: 'Stand in the fifth place yourself',
        success: { text: 'You stand where the water stone should be, and the ring closes around you, and for a moment the five elements go through you in their order like a wheel turning. When it lets you go, a charm is lying in the hollow.', items: [{ itemId: 'hg_6_charm', qty: 1 }], insight: { dao: 'balance', amount: 200 }, epiphany: 'balance' },
      },
      { id: 'fill', label: 'Fill the hollow with river water', success: { text: 'The hollow drinks it, and the ring hums, and somewhere a spring that had dried up starts again.', karma: 5, insight: { dao: 'water', amount: 100 } } },
      WALK,
    ],
  },
  {
    id: 'gardenThatKills', title: 'The Garden That Kills', icon: '🌺', sources: ['explore', 'meditate'], minRealm: 6, weight: 4, path: 'poison',
    text: 'Behind a wall of thorns is a garden where everything that grows is deadly, tended so carefully that it is beautiful. In the middle is a grave, and on the grave someone has written: "She knew the dose of everything."',
    choices: [
      {
        id: 'tend', label: 'Tend her garden for a season',
        success: { text: 'You learn the dose of everything. When you leave, the garden lets you take a charm from the grave, wrapped in a leaf that would kill a tiger.', items: [{ itemId: 'hg_6_charm', qty: 1 }], insight: { dao: 'poison', amount: 200 }, epiphany: 'poison' },
      },
      { id: 'seal', label: 'Seal the garden so nobody wanders in', success: { text: 'You plant the thorns thicker. A child will not die here by accident. That seems the right thing to leave behind.', karma: 6, daoHeart: 2 } },
      WALK,
    ],
  },
  {
    id: 'arrayStillRunning', title: 'An Array Still Running', icon: '🌀', sources: ['meditate', 'explore'], minRealm: 6, weight: 4, path: 'formation',
    text: 'An array covers a whole empty valley, its flags rotted to threads, and it is still running: whatever it was laid to guard is long gone, but the valley still turns back every traveller to the road they came from.',
    choices: [
      {
        id: 'read', label: 'Walk it until you understand it',
        success: { text: 'It takes you three days and a great deal of walking in circles. On the third you find its heart, a charm the size of a coin, and the array lets you take it, as if it were glad somebody had finally read it to the end.', items: [{ itemId: 'hg_6_charm', qty: 1 }], insight: { dao: 'formation', amount: 200 }, epiphany: 'formation' },
      },
      { id: 'release', label: 'Let it rest', success: { text: 'You lift one flag. The whole array sighs out of the valley like a held breath, and travellers start using the road again by spring.', karma: 5, insight: { dao: 'formation', amount: 80 } } },
      WALK,
    ],
  },

  // ── Body Integration ────────────────────────────────────────────
  {
    id: 'furnaceGolemOffer', title: 'The Furnace That Wants an Apprentice', icon: '🔥', sources: ['explore', 'meditate'], minRealm: 7, weight: 4,
    text: 'An alchemist’s furnace walks out of the ruins on stubby iron legs and sets itself down in front of you, lid rattling hopefully.',
    choices: [
      {
        id: 'feed', label: 'Feed it what it asks for', cost: { stones: 80_000 },
        success: { text: 'It eats your stones and three days of your attention, and in return remembers one of its old master’s recipes.', items: [{ itemId: 'part_furnaceGolem', qty: 1 }], insight: { dao: 'alchemy', amount: 180 } },
      },
      {
        id: 'break', label: 'Break it open for its core', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.3 },
        success: { text: 'Inside is a pool of running quicksilver and a lifetime of ash.', items: [{ itemId: 'part_quicksilverPool', qty: 2 }, { itemId: 'chaos_crystal', qty: 2 }], karma: -2 },
        failure: { text: 'It was not as tame as it looked. You put out your sleeves for an hour.', damagePct: 0.3 },
      },
      WALK,
    ],
  },

  // ── Great Ascension ─────────────────────────────────────────────
  {
    id: 'failedAscender', title: 'One Who Did Not Make It', icon: '⚡', sources: ['meditate', 'explore'], minRealm: 8, weight: 5,
    text: 'On the scorched peak lies a cultivator half through the door: the lower half of him still mortal and cooling, the upper half already light. He is conscious. He would like to talk.',
    choices: [
      {
        id: 'listen', label: 'Listen to what went wrong', check: { kind: 'daoHeart', min: 65 },
        success: { text: 'He tells you exactly where the ninth bolt found him. You will not leave that gap open.', insight: { dao: 'tribulation', amount: 220 }, buff: { id: 'ascenderWarning', name: 'A Dead Man’s Warning', kind: 'pill', modifiers: [{ key: 'tribulationResistPct', value: 15 }], durationSec: 4 * 3600 } },
        failure: { text: 'His voice is lightning. You hear only the crack, and your hands shake for a day.', turbulence: 30 },
      },
      {
        id: 'finish', label: 'Help him finish the crossing', cost: { hpPct: 0.3 }, check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'You take the last bolt on your own back. He goes up, and from above drops something in thanks.', items: [{ itemId: 'immortal_jade', qty: 2 }, { itemId: 'part_failedAscender', qty: 1 }], karma: 10 },
        failure: { text: 'Heaven does not like to be argued with. It takes him, and singes you for the trouble.', damagePct: 0.45, karma: 4 },
      },
      {
        id: 'take', label: 'Take his storage ring', success: { text: 'He watches you do it. He has no hands left to stop you.', items: [{ itemId: 'hg_8_pill', qty: 1 }, { itemId: 'beast_core_5', qty: 3 }], karma: -10, daoHeart: -3 },
      },
    ],
  },
  {
    id: 'gateWardenToll', title: 'The Warden at the Gate', icon: '🚪', sources: ['combat', 'explore'], minRealm: 8, weight: 4,
    text: 'Between the last mortal realm and the first immortal one there is a gate, and at the gate there is a warden, and the warden has a ledger with your name already in it.',
    choices: [
      {
        id: 'pay', label: 'Pay the toll it asks', cost: { stones: 300_000 },
        success: { text: 'It stamps your name, and as you pass mutters where something precious was dropped by the last one through.', items: [{ itemId: 'part_gateWarden', qty: 1 }], stability: 80, treasureLead: true },
      },
      {
        id: 'argue', label: 'Argue the toll down', check: { kind: 'daoLevel', min: 5 },
        success: { text: 'You argue Dao with it for a night. At dawn it closes the ledger and lets you keep your stones, and a little of its patience.', insight: { dao: 'order', amount: 200 }, daoHeart: 2 },
        failure: { text: 'It writes something next to your name. You do not get to see what.', karma: -3 },
      },
      WALK,
    ],
  },

  // ── Earth Immortal ──────────────────────────────────────────────
  {
    id: 'flyingPalaceWreck', title: 'Wreck of a Flying Palace', icon: '🏯', sources: ['explore', 'combat'], minRealm: 9, weight: 5,
    text: 'A palace that once sailed the clouds lies broken across three hills. Its formations are still trying to fly, and whole wings lift a few feet off the ground and fall again.',
    choices: [
      {
        id: 'salvage', label: 'Salvage the core formation', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'You cut the heart out of the array as it shudders, and the whole palace finally lies still.', items: [{ itemId: 'part_wreckOfAFlyingPalace', qty: 2 }, { itemId: 'immortal_jade', qty: 3 }], insight: { dao: 'formation', amount: 160 } },
        failure: { text: 'A wing comes down on the spot you were standing. You were nearly not quick enough.', damagePct: 0.4 },
      },
      {
        id: 'search', label: 'Search the crew quarters for survivors', success: { text: 'There is one: a cabin girl, centuries old and still waiting for orders. You send her home.', karma: 8, daoHeart: 2, followUp: { id: 'palaceHeir', hours: 30 } } },
      WALK,
    ],
  },
  {
    id: 'thresholdHound', title: 'A Hound at the Threshold', icon: '🐕', sources: ['combat'], minRealm: 9, weight: 4,
    text: 'A great grey hound sits across the path down from the immortal realms, as if it has been told that nobody goes back.',
    choices: [
      {
        id: 'fight', label: 'Go through it', cost: { hpPct: 0.25 }, check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'It fights like a thing with orders. When it falls, its collar is still warm.', items: [{ itemId: 'part_thresholdHound', qty: 2 }, { itemId: 'beast_core_5', qty: 3 }] },
        failure: { text: 'It does not let you past. It does not chase you either. It just goes back to sitting.', damagePct: 0.4 },
      },
      {
        id: 'befriend', label: 'Sit with it a while', check: { kind: 'daoHeart', min: 70 },
        success: { text: 'By evening it puts its head on your knee. You never learn who left it there, or why.', daoHeart: 4, karma: 4, insight: { dao: 'beastTaming', amount: 180 } },
        failure: { text: 'It growls, low and long. You think better of it.', daoHeart: -1 },
      },
      WALK,
    ],
  },

  // ── Heaven Immortal ─────────────────────────────────────────────
  {
    id: 'heavenlySummons', title: 'A Summons From the Heavenly Court', icon: '📯', sources: ['meditate', 'explore'], minRealm: 10, weight: 5,
    text: 'A crane lands on your shoulder with a scroll in its beak. The Heavenly Court has noticed you, and would like you to collect an overdue levy from a mountain sect two prefectures away.',
    choices: [
      {
        id: 'serve', label: 'Collect the levy', check: { kind: 'luck', difficulty: 0.3 },
        success: { text: 'The sect pays, sullenly. The Court pays you better, and remembers your name.', stones: 30, items: [{ itemId: 'void_iron', qty: 2 }, { itemId: 'part_courtEnforcer', qty: 1 }], karma: -2 },
        failure: { text: 'The sect has hidden its treasury and its disciples. You return with nothing, and the Court is not pleased.', karma: -2, daoHeart: -2 },
      },
      {
        id: 'warn', label: 'Warn the sect instead', success: { text: 'They thank you and scatter into the mountains. The crane looks at you for a long moment, and flies away.', karma: 8, daoHeart: 3, followUp: { id: 'courtsDispleasure', hours: 36 } } },
      { id: 'refuse', label: 'Send the crane back unread', success: { text: 'The Court will ask again. It always does.', daoHeart: 1 } },
    ],
  },

  // ── True Immortal ───────────────────────────────────────────────
  {
    id: 'cloudFieldHarvest', title: 'Harvest in the Cloud Fields', icon: '🌾', sources: ['explore', 'meditate'], minRealm: 11, weight: 4,
    text: 'Immortal rice ripens in fields laid on the clouds. The farmers are short a pair of hands, and they pay in grain that has never touched the ground.',
    choices: [
      {
        id: 'work', label: 'Work the harvest', success: { text: 'Hard work, honest work, and at the end of it a sack of grain and a farmer’s nod.', items: [{ itemId: 'part_cloudFarmer', qty: 2 }, { itemId: 'void_iron', qty: 1 }], daoHeart: 3, insight: { dao: 'life', amount: 120 } },
      },
      {
        id: 'ox', label: 'Tame the mist ox that tramples the fields', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'It throws you twice and then decides you are its farmer now.', items: [{ itemId: 'part_mistfieldOx', qty: 2 }], insight: { dao: 'beastTaming', amount: 200 } },
        failure: { text: 'It throws you a third time, off the edge of the cloud.', damagePct: 0.4 },
      },
      WALK,
    ],
  },

  // ── Golden Immortal ─────────────────────────────────────────────
  {
    id: 'strayInsight', title: 'An Insight Without an Owner', icon: '💡', sources: ['meditate'], minRealm: 12, weight: 5,
    text: 'An understanding drifts past your meditation like a leaf on a stream. It belonged to someone once. They are not coming back for it.',
    choices: [
      {
        id: 'take', label: 'Take it in whole', check: { kind: 'daoHeart', min: 70 },
        success: { text: 'It fits. Not perfectly, but it fits, and something in you that was stuck is moving again.', items: [{ itemId: 'part_wanderingDaoFragment', qty: 2 }], insight: { dao: 'fated', amount: 260 }, epiphany: 'fated' },
        failure: { text: 'It was shaped for a different heart. It cuts on the way in.', turbulence: 35, deviation: true },
      },
      {
        id: 'study', label: 'Study it from outside', success: { text: 'You learn its outline without letting it in. Safer, and less.', insight: { dao: 'wisdom', amount: 150 } } },
      WALK,
    ],
  },
  {
    id: 'goldenDuel', title: 'The Duellist Made of Glass', icon: '🥂', sources: ['combat'], minRealm: 12, weight: 4,
    text: 'A duellist of clear glass stands on a stage nobody built, and bows to you. Inside it, you can see every fight it has ever lost, and there are very few.',
    choices: [
      {
        id: 'duel', label: 'Bow back and draw', cost: { hpPct: 0.25 }, check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'You find the crack in it at last. It shatters, and every one of its victories falls out as a lesson.', items: [{ itemId: 'beast_core_6', qty: 3 }, { itemId: 'part_gildedRevenant', qty: 1 }], insight: { dao: 'highest', amount: 240 } },
        failure: { text: 'You see your own defeat appear inside it, small and clear, beside all the others.', damagePct: 0.5, daoHeart: -3 },
      },
      { id: 'watch', label: 'Watch it fight its own reflection', success: { text: 'It fights itself to a standstill. You note how.', insight: { dao: 'highest', amount: 90 } } },
    ],
  },

  // ── Immortal Lord ───────────────────────────────────────────────
  {
    id: 'deadVein', title: 'The Vein That Died', icon: '🐉', sources: ['explore'], minRealm: 13, weight: 4,
    text: 'A dragon vein that fed a whole region has stopped. The forests above it are greying. At its heart something still flickers, a last pulse, very faint.',
    choices: [
      {
        id: 'revive', label: 'Pour your own qi in to restart it', cost: { hpPct: 0.3 }, check: { kind: 'daoHeart', min: 75 },
        success: { text: 'It catches. The pulse steadies, the forests take a breath, and the land remembers you.', karma: 12, daoHeart: 4, insight: { dao: 'life', amount: 260 }, items: [{ itemId: 'part_cinderCartographer', qty: 1 }] },
        failure: { text: 'It drinks everything you give it and still stops.', damagePct: 0.3, daoHeart: -2 },
      },
      {
        id: 'harvest', label: 'Take the last pulse while it is still worth something', check: { kind: 'luck', difficulty: 0.35 },
        success: { text: 'You catch it in a jade box as it fades. Behind you, the forests go grey all at once.', items: [{ itemId: 'part_veinAshDrake', qty: 2 }, { itemId: 'beast_core_6', qty: 4 }], karma: -8 },
        failure: { text: 'It slips away while you are still opening the box.', items: [{ itemId: 'beast_core_6', qty: 1 }] },
      },
      WALK,
    ],
  },

  // ── Immortal King ───────────────────────────────────────────────
  {
    id: 'kingsDomain', title: 'Lost in a King’s Domain', icon: '👑', sources: ['explore', 'combat'], minRealm: 14, weight: 4,
    text: 'You step over a border stone and the sky changes colour. This land is one Immortal King’s own domain, folded into the world, and in here even the weather takes his orders.',
    choices: [
      {
        id: 'walk', label: 'Walk it, and learn how it is made', check: { kind: 'daoLevel', min: 7 },
        success: { text: 'You map the folds of it from the inside. When you step out, you know how a world is held shut.', insight: { dao: 'world', amount: 300 }, items: [{ itemId: 'part_domainSentinel', qty: 1 }, { itemId: 'dao_fragment', qty: 1 }] },
        failure: { text: 'You walk for three days and come out where you came in.', turbulence: 25 },
      },
      {
        id: 'steal', label: 'Steal a storm on the way out', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'You leave with a storm in a bottle, still obeying the king, still trying to go home.', items: [{ itemId: 'beast_core_7', qty: 2 }, { itemId: 'dao_fragment', qty: 2 }], karma: -6 },
        failure: { text: 'The weather notices. So does the king, briefly, from very far away.', damagePct: 0.45, karma: -2 },
      },
      WALK,
    ],
  },

  // ── Immortal Emperor ────────────────────────────────────────────
  {
    id: 'emperorsHunt', title: 'Quarry of the Emperor’s Hunt', icon: '🦌', sources: ['combat', 'explore'], minRealm: 15, weight: 4,
    text: 'A great stag with arrows in its flank crashes through the trees and stops in front of you. Horns sound behind it. It is the quarry of an Immortal Emperor’s hunt, and it is asking you, quite plainly, for help.',
    choices: [
      {
        id: 'hide', label: 'Hide it', check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'The hunt rides past. The stag leaves you one of its antlers, which grow back, and the forest’s gratitude, which does not.', items: [{ itemId: 'part_quarryThatTurned', qty: 1 }, { itemId: 'dao_fragment', qty: 2 }], karma: 10, daoHeart: 3 },
        failure: { text: 'The hounds find it. The huntsmen look at you very carefully before they ride on.', karma: 2, daoHeart: -2 },
      },
      {
        id: 'take', label: 'Finish it, and claim the kill', cost: { hpPct: 0.15 },
        success: { text: 'You claim it before the hunt arrives. The Emperor’s huntsmen pay you for it, coldly, and remember your face.', items: [{ itemId: 'beast_core_7', qty: 4 }, { itemId: 'part_woundedSkyBoar', qty: 1 }], karma: -10 },
      },
      WALK,
    ],
  },

  // ── Immortal Venerate ───────────────────────────────────────────
  {
    id: 'worldRootSplinter', title: 'A Splinter of the World Root', icon: '🌳', sources: ['explore', 'meditate'], minRealm: 16, weight: 4,
    text: 'The great tree whose roots hold the worlds apart has shed a splinter, and it has fallen here. Around it, everything is growing a little too fast.',
    choices: [
      {
        id: 'plant', label: 'Plant it again', check: { kind: 'daoHeart', min: 80 },
        success: { text: 'It takes root at once. In a hundred years there will be a forest here, and the forest will know your name.', karma: 12, daoHeart: 4, insight: { dao: 'life', amount: 320 }, epiphany: 'life' },
        failure: { text: 'It will not take root for you. Something about the way you hold it.', daoHeart: -3 },
      },
      {
        id: 'keep', label: 'Keep it', success: { text: 'It hums against your palm, trying to grow toward the ground.', items: [{ itemId: 'part_rootOfTheWorldTree', qty: 1 }, { itemId: 'beast_core_8', qty: 2 }] } },
    ],
  },

  // ── Dao Ancestor ────────────────────────────────────────────────
  {
    id: 'unfinishedThought', title: 'A Thought the World Never Finished', icon: '💭', sources: ['meditate'], minRealm: 17, weight: 5,
    text: 'At the edge of your meditation, older than any Dao, sits a thought that the world began to think at its making and never finished. It is waiting for someone to finish it.',
    choices: [
      {
        id: 'finish', label: 'Finish it', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You finish the thought. For an instant the whole of existence is a little more certain of itself, and so are you.', items: [{ itemId: 'part_unfinishedThought', qty: 1 }], insight: { dao: 'origin', amount: 400 }, epiphany: 'origin', daoHeart: 5 },
        failure: { text: 'You reach for the end of it and find it is longer than you are.', turbulence: 40 },
      },
      {
        id: 'leave', label: 'Leave it for someone after you', success: { text: 'Some things are better left open. You feel the world agree.', karma: 8, daoHeart: 3, insight: { dao: 'origin', amount: 150 } },
      },
    ],
  },
  {
    id: 'witnessEye', title: 'The Witness', icon: '👁️', sources: ['explore', 'combat'], minRealm: 17, weight: 4,
    text: 'Something has been watching every cultivator who ever reached this height. Today it opens its eye fully and looks at you, and waits to see what you will do about it.',
    choices: [
      {
        id: 'meet', label: 'Meet its gaze', check: { kind: 'daoHeart', min: 85 },
        success: { text: 'You look back, and it blinks first. An eyelash falls; you keep it.', items: [{ itemId: 'part_witness', qty: 1 }], insight: { dao: 'truth', amount: 380 }, daoHeart: 3 },
        failure: { text: 'It sees everything you have hidden from yourself.', daoHeart: -6, turbulence: 30 },
      },
      { id: 'bow', label: 'Bow, and walk on', success: { text: 'It closes its eye. You are noted, and let be.', karma: 3, insight: { dao: 'truth', amount: 120 } } },
    ],
  },

  // ── Past Dao Ancestor (data/realms.ts, BEYOND) ──────────────────
  {
    id: 'daoAsksASovereign', title: 'A Dao Asks for a Sovereign', icon: '🀄', sources: ['meditate'], minRealm: 18, weight: 5,
    text: 'A Dao nobody has ruled for an age comes and kneels at the edge of your meditation. It does not ask to be mastered. It asks to be told what it is for.',
    choices: [
      {
        id: 'rule', label: 'Tell it', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You tell it, and it rises, and goes off to be that. It leaves its seal behind as thanks.', items: [{ itemId: 'dao_seal', qty: 1 }], insight: { dao: 'order', amount: 500 }, daoHeart: 4 },
        failure: { text: 'You do not know either, and it can tell.', turbulence: 40 },
      },
      { id: 'free', label: 'Tell it to find out for itself', success: { text: 'It goes, a little offended and a little freer. So are you.', karma: 6, insight: { dao: 'freedom', amount: 250 } } },
    ],
  },
  {
    id: 'worldBringsItsDao', title: 'A World Brings You Its Dao', icon: '🌍', sources: ['explore', 'meditate'], minRealm: 19, weight: 5,
    text: 'A whole world has sent its Dao to you to be judged: it has grown crooked, and its people suffer for it. You could reshape it. You could also leave it as it is.',
    choices: [
      {
        id: 'reshape', label: 'Reshape it', check: { kind: 'daoHeart', min: 85 },
        success: { text: 'You straighten it, gently. Somewhere very far away a harvest comes in that would not have.', items: [{ itemId: 'part_worldDaoSupplicant', qty: 1 }], insight: { dao: 'world', amount: 550 }, karma: 8 },
        failure: { text: 'Your hand slips. The world will be fine, eventually. You are less sure about yourself.', daoHeart: -5, turbulence: 35 },
      },
      { id: 'leave', label: 'Send it home unchanged', success: { text: 'It is theirs to fix. You hope they do.', insight: { dao: 'balance', amount: 220 } } },
    ],
  },
  {
    id: 'lastMilestoneSpeaks', title: 'The Last Milestone', icon: '🪨', sources: ['explore', 'combat'], minRealm: 20, weight: 4,
    text: 'At the very end of a road you have walked since Body Tempering stands a milestone that reads zero. Under the zero, very small, someone has scratched an arrow pointing on.',
    choices: [
      {
        id: 'follow', label: 'Follow the arrow', check: { kind: 'luck', difficulty: 0.6 },
        success: { text: 'There is nothing past it, and then, a long way on, there is a little more. You come back with some of it.', items: [{ itemId: 'dao_seal', qty: 2 }], insight: { dao: 'infinity', amount: 600 }, epiphany: 'infinity' },
        failure: { text: 'There is nothing past it. You come back tired, and certain it is not true.', damagePct: 0.3 },
      },
      { id: 'rest', label: 'Sit down beside it', success: { text: 'You rest at the end of the road for an afternoon. It is the first rest you have had since it began.', daoHeart: 6, stability: 60 } },
    ],
  },
  {
    id: 'heavenSendsASummons', title: 'Heaven Sends a Summons', icon: '📜', sources: ['meditate', 'explore'], minRealm: 21, weight: 5,
    text: 'A summons from heaven arrives on a cloud, sealed in gold: you are to present yourself for judgement. Nobody has ever refused one. The cloud waits politely for your answer.',
    choices: [
      {
        id: 'tear', label: 'Tear it up', check: { kind: 'daoHeart', min: 90 },
        success: { text: 'It tears like any paper. The cloud goes home empty, and the sky is quiet for a long time after.', items: [{ itemId: 'part_tornDecree', qty: 1 }], insight: { dao: 'freedom', amount: 650 }, daoHeart: 5 },
        failure: { text: 'Your hand shakes on the seal. Heaven notices that too.', daoHeart: -5, turbulence: 40 },
      },
      { id: 'go', label: 'Go, and hear what it has to say', success: { text: 'Heaven reads out a list of your offences. It is long, and you are rather proud of it.', karma: -6, insight: { dao: 'order', amount: 300 } } },
    ],
  },
  {
    id: 'aThreadComesLoose', title: 'A Thread Comes Loose', icon: '🧵', sources: ['meditate'], minRealm: 22, weight: 5,
    text: 'In deep meditation you find the cut end of your own fate, and beside it, still whole, the thread of someone you knew in an earlier life. It would be easy to cut theirs loose too.',
    choices: [
      {
        id: 'cut', label: 'Cut them free', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'The thread parts cleanly. Somewhere, someone wakes up and does not know why they are smiling.', items: [{ itemId: 'severed_thread', qty: 1 }], karma: 8, insight: { dao: 'karma', amount: 600 } },
        failure: { text: 'The shears slip and nick your own. It heals, slowly.', damagePct: 0.3, turbulence: 30 },
      },
      { id: 'leave', label: 'Leave their fate to them', success: { text: 'It is their thread. You put it down gently.', daoHeart: 4, insight: { dao: 'balance', amount: 280 } } },
    ],
  },
  {
    id: 'theHourThatStayed', title: 'The Hour That Stayed', icon: '⏸️', sources: ['meditate', 'explore', 'combat'], minRealm: 23, weight: 4,
    text: 'An hour stops beside you and does not move on. Inside it the world holds still: a falling leaf, a raised cup, a bird halfway into the air. You could stay in it as long as you liked.',
    choices: [
      {
        id: 'stay', label: 'Stay a while', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You stay what would have been a year, and come out the same afternoon with a year of cultivation behind you.', insight: { dao: 'time', amount: 700 }, stability: 80, epiphany: 'time' },
        failure: { text: 'You stay too long, and forget for a moment which side of the hour you belong on.', turbulence: 45, daoHeart: -4 },
      },
      { id: 'let', label: 'Let it go on its way', success: { text: 'You step aside. The leaf lands, the cup is drunk from, the bird flies.', daoHeart: 6, insight: { dao: 'time', amount: 300 } } },
    ],
  },
  {
    id: 'theFirstFireFlickers', title: 'The First Fire Flickers', icon: '🔥', sources: ['meditate', 'explore'], minRealm: 24, weight: 5,
    text: 'Far out in the primordial dark, a fire flickers that was lit before the first sky. It is going out. Nobody has tended it in an age.',
    choices: [
      {
        id: 'tend', label: 'Shelter it until it takes', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You shelter it in both hands until it takes again. When you leave, a little of what it burns comes with you.', items: [{ itemId: 'primordial_qi', qty: 2 }], insight: { dao: 'primordial', amount: 650 } },
        failure: { text: 'It gutters in your hands, and for a moment the dark comes very close.', damagePct: 0.2, turbulence: 40 },
      },
      { id: 'watch', label: 'Let it burn down', success: { text: 'Some fires are meant to go out. You watch it to the last spark.', daoHeart: 5, insight: { dao: 'primordial', amount: 300 } } },
    ],
  },
  {
    id: 'aRealmLeftUnfinished', title: 'A Realm Left Unfinished', icon: '🏺', sources: ['explore'], minRealm: 25, weight: 5,
    text: 'On the clay plain you find a little realm somebody stopped shaping: a valley, half a river, and a sky with one star in it. Its maker never came back.',
    choices: [
      {
        id: 'finish', label: 'Finish it', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You finish the river and set a second star in the sky. It is a small realm, and very pleased with itself.', karma: 6, stability: 60, insight: { dao: 'creation', amount: 650 } },
        failure: { text: 'Your thumb slips and the valley folds in on itself. It will not let you try again.', turbulence: 35, daoHeart: -4 },
      },
      { id: 'leave', label: 'Leave it for its maker', success: { text: 'Perhaps they will come back. You leave a mark so they know somebody looked after it.', daoHeart: 4, insight: { dao: 'origin', amount: 280 } } },
    ],
  },
  {
    id: 'aPerilAsleepOnTheShore', title: 'A Peril Asleep on the Shore', icon: '👹', sources: ['explore', 'combat'], minRealm: 26, weight: 4,
    text: 'One of the old perils of chaos hauls itself out of the sea beside you, belly full, and goes to sleep. In the foam beside it lies an egg.',
    choices: [
      {
        id: 'take', label: 'Take the egg', check: { kind: 'daoHeart', min: 90 },
        success: { text: 'You lift the egg out of the foam and walk away very quietly. It snores the whole time.', items: [{ itemId: 'egg_chaosTaotie', qty: 1 }] },
        failure: { text: 'It opens one eye. You leave quickly, and not with the egg.', damagePct: 0.35, turbulence: 30 },
      },
      { id: 'let', label: 'Let it sleep', success: { text: 'You let the peril sleep, and it lets you go. In the chaos that counts as friendship.', daoHeart: 5, insight: { dao: 'chaos', amount: 300 } } },
    ],
  },
  {
    id: 'aLawThatWillNotHold', title: 'A Law That Will Not Hold', icon: '⚖️', sources: ['meditate', 'explore'], minRealm: 27, weight: 5,
    text: 'You set a law down in the chaos, small and plain: that water runs downhill. It holds for a breath, and then the chaos leans on it.',
    choices: [
      {
        id: 'hold', label: 'Hold it up', check: { kind: 'daoHeart', min: 90 },
        success: { text: 'You hold it until the chaos gives up leaning. Somewhere, water runs downhill for the first time.', items: [{ itemId: 'law_shard', qty: 1 }], insight: { dao: 'order', amount: 700 } },
        failure: { text: 'It breaks under your hand, and the chaos laughs, if chaos can.', turbulence: 40, daoHeart: -4 },
      },
      { id: 'let', label: 'Let it wash away', success: { text: 'Not every law is worth keeping. You let this one go.', daoHeart: 5, insight: { dao: 'chaos', amount: 300 } } },
    ],
  },
  {
    id: 'theStormLooksBack', title: 'The Storm Looks Back', icon: '🌪️', sources: ['meditate'], minRealm: 28, weight: 4,
    text: 'Deep in meditation you feel the Chaos Tribulation watching you, the way weather watches a field. It is curious what you will do next.',
    choices: [
      {
        id: 'stare', label: 'Look back at it', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You look back until it looks away. Your body remembers the stare.', insight: { dao: 'tribulation', amount: 700 }, stability: 60 },
        failure: { text: 'It looks back harder. You come out of meditation with your hair standing on end.', damagePct: 0.25, turbulence: 35 },
      },
      { id: 'sit', label: 'Go on meditating', success: { text: 'You let it watch. It learns nothing from you, and leaves.', daoHeart: 5, insight: { dao: 'balance', amount: 300 } } },
    ],
  },
  {
    id: 'aCupFromTheSpring', title: 'A Cup from the Spring', icon: '⛲', sources: ['explore'], minRealm: 29, weight: 4,
    text: 'At the spring of origin, a cup floats to you across the water, already full. Nobody is holding the other end.',
    choices: [
      {
        id: 'drink', label: 'Drink', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'It tastes of nothing, then of everything, then of nothing again. You feel newly begun.', insight: { dao: 'origin', amount: 750 }, daoHeart: 6, stability: 80 },
        failure: { text: 'It is too much beginning at once. You spend an hour forgetting your own name.', turbulence: 45, daoHeart: -5 },
      },
      { id: 'pour', label: 'Pour it back', success: { text: 'You pour it back into the spring. The spring seems pleased, which springs do not often manage.', karma: 6, insight: { dao: 'origin', amount: 300 } } },
    ],
  },
  {
    id: 'aPrincipleInTheMargin', title: 'A Principle in the Margin', icon: '📝', sources: ['meditate', 'explore'], minRealm: 30, weight: 5,
    text: 'In the margin of one of the world’s first principles somebody has written a small correction, in a hand you almost recognise. It is your own, from a life you do not remember.',
    choices: [
      {
        id: 'ink', label: 'Ink it over properly', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You ink it over properly. The world shifts, very slightly, in your favour.', items: [{ itemId: 'genesis_spark', qty: 1 }], insight: { dao: 'truth', amount: 750 } },
        failure: { text: 'The ink runs. Whatever you meant to say, the world did not hear it.', turbulence: 40, daoHeart: -4 },
      },
      { id: 'erase', label: 'Rub it out', success: { text: 'Some corrections are better unmade. You rub it out gently.', daoHeart: 5, insight: { dao: 'order', amount: 300 } } },
    ],
  },
  {
    id: 'theSecondSkyAsks', title: 'The Second Sky Asks', icon: '🌠', sources: ['meditate'], minRealm: 31, weight: 4,
    text: 'Your second universe asks you, in the voice of a whole sky, what colour it ought to be.',
    choices: [
      {
        id: 'answer', label: 'Tell it', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You tell it. It turns that colour and keeps it, and loves you a little for it.', insight: { dao: 'creation', amount: 750 }, stability: 80 },
        failure: { text: 'You hesitate, and it chooses for itself. It chose grey.', turbulence: 30, daoHeart: -3 },
      },
      { id: 'let', label: 'Let it choose', success: { text: 'It chooses a colour you have no word for. It suits it.', daoHeart: 6, insight: { dao: 'freedom', amount: 300 } } },
    ],
  },
  {
    id: 'anAgeAsksToBeUnmade', title: 'An Age Asks to Be Unmade', icon: '🕳️', sources: ['meditate', 'explore'], minRealm: 32, weight: 4,
    text: 'One of the ages of your universe comes to you and asks to be unmade. It does not like what it became.',
    choices: [
      {
        id: 'grant', label: 'Unmake it, and make it again', check: { kind: 'daoHeart', min: 95 },
        success: { text: 'You unmake it gently and make it again. It thanks you in a voice like weather.', items: [{ itemId: 'genesis_spark', qty: 2 }], insight: { dao: 'destruction', amount: 750 } },
        failure: { text: 'Your hand shakes. It stays as it is, and so does its sorrow.', turbulence: 45, daoHeart: -5 },
      },
      { id: 'refuse', label: 'Tell it to live with what it is', success: { text: 'It goes back to being what it is. Later you hear it has made its peace.', karma: 4, insight: { dao: 'samsara', amount: 300 } } },
    ],
  },
  {
    id: 'aDoorLeftOpen', title: 'A Door Left Open', icon: '🚪', sources: ['meditate', 'explore'], minRealm: 33, weight: 5,
    text: 'Behind you, a door you walked out of stands open, and through it you can see the world you left: small, bright and busy.',
    choices: [
      {
        id: 'close', label: 'Close it gently', check: { kind: 'daoHeart', min: 95 },
        success: { text: 'You close it. Boundlessness settles around you, and a mote of it stays in your hand.', items: [{ itemId: 'boundless_mote', qty: 1 }], insight: { dao: 'space', amount: 750 } },
        failure: { text: 'Your hand will not do it. You stand in the doorway a long time.', turbulence: 40, daoHeart: -4 },
      },
      { id: 'look', label: 'Look a while longer', success: { text: 'You watch the world you came from until someone there looks up, as if they felt it.', daoHeart: 6, karma: 4, insight: { dao: 'samsara', amount: 300 } } },
    ],
  },
  {
    id: 'anEchoAsksYourName', title: 'An Echo Asks Your Name', icon: '👥', sources: ['meditate'], minRealm: 34, weight: 4,
    text: 'An echo of one of your past lives sits down across from you and asks what your name is now.',
    choices: [
      {
        id: 'tell', label: 'Tell it', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You tell it. It says the name back in its own old voice, and it sounds right.', insight: { dao: 'samsara', amount: 750 }, stability: 80 },
        failure: { text: 'You find you are not sure. It waits, and then it goes.', turbulence: 35, daoHeart: -3 },
      },
      { id: 'ask', label: 'Ask it its name instead', success: { text: 'It tells you. It is a name you had once, and forgot.', daoHeart: 6, insight: { dao: 'oblivion', amount: 300 } } },
    ],
  },
  {
    id: 'theLastPageStirs', title: 'The Last Page Stirs', icon: '📃', sources: ['meditate', 'explore'], minRealm: 35, weight: 4,
    text: 'On the last page of the Dao a single stroke appears that nobody wrote. It looks very like the beginning of your name.',
    choices: [
      {
        id: 'finish', label: 'Finish the stroke', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You finish the stroke, and only that stroke. The page keeps it.', items: [{ itemId: 'boundless_mote', qty: 2 }], insight: { dao: 'truth', amount: 750 } },
        failure: { text: 'The ink runs, and the stroke is gone as if it never was.', turbulence: 45, daoHeart: -5 },
      },
      { id: 'leave', label: 'Leave it unfinished', success: { text: 'Some things are better begun than finished. You let it be.', karma: 4, insight: { dao: 'eternity', amount: 300 } } },
    ],
  },
  {
    id: 'aGapOpensUnderfoot', title: 'A Gap Opens Underfoot', icon: '🕳️', sources: ['meditate', 'explore'], minRealm: 36, weight: 5,
    text: 'You put your foot down, and for one step there is nothing under it: a gap between universes, wide open, with a warm wind coming up out of it.',
    choices: [
      {
        id: 'step', label: 'Take the step', check: { kind: 'luck', difficulty: 0.55 },
        success: { text: 'You come down somewhere else, and then, without hurrying, back. Something came with you, stuck to your sole.', items: [{ itemId: 'abyss_pearl', qty: 1 }], insight: { dao: 'void', amount: 800 } },
        failure: { text: 'It is a long way down and a long way back. You are not the same shape for some days.', turbulence: 45 },
      },
      { id: 'over', label: 'Step over it', success: { text: 'You have walked further on worse. It closes behind you, a little disappointed.', daoHeart: 6, stability: 80 } },
    ],
  },
  {
    id: 'theBrokerCalls', title: 'The Broker Calls', icon: '🤝', sources: ['meditate'], minRealm: 37, weight: 4,
    text: 'Something from the deep sits down across from you, with the manners of someone who has already read your file. It would like to make you an offer.',
    choices: [
      {
        id: 'hear', label: 'Hear it out, and give nothing', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You let it talk until it has told you what it wants, which is worth knowing. It leaves its pen behind.', insight: { dao: 'truth', amount: 800 }, karma: 3 },
        failure: { text: 'You are nearly sure you said nothing. You check, and a small thing you were fond of is gone.', daoHeart: -5, turbulence: 30 },
      },
      { id: 'door', label: 'Show it the door', success: { text: 'It goes politely, and says it will be in touch. It will.', daoHeart: 7 } },
    ],
  },
  {
    id: 'aRuleLetsGo', title: 'A Rule Lets Go', icon: '🪢', sources: ['meditate', 'explore'], minRealm: 38, weight: 4,
    text: 'For about as long as a breath, nothing falls. The water stands in the air, and the sparrows look as surprised as you are. Somewhere, a rule has slipped.',
    choices: [
      {
        id: 'tie', label: 'Tie it back on', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'You find the loose end and make it fast. The sparrows come down. The rule leaves a little of itself in your fingers.', items: [{ itemId: 'abyss_pearl', qty: 2 }], karma: 4 },
        failure: { text: 'It slides through your hand and takes the skin with it, and it goes back on by itself, crooked.', turbulence: 40 },
      },
      { id: 'look', label: 'Watch, while it lasts', success: { text: 'You will not see this again, and you pay attention. It is worth having seen.', insight: { dao: 'space', amount: 500 } } },
    ],
  },
  {
    id: 'aToolLeftOut', title: 'A Tool Left Out', icon: '🔨', sources: ['explore'], minRealm: 39, weight: 5,
    text: 'On a flat stone, as if somebody had only stepped away, lies a tool for making something. You cannot say what. It fits your hand better than your own hand does.',
    choices: [
      {
        id: 'use', label: 'Make something with it', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'It is very small, and it is alive, and it looks at you and then walks off to get on with things. The tool leaves a stain of ink on your palm.', items: [{ itemId: 'unwritten_ink', qty: 1 }], insight: { dao: 'creation', amount: 800 } },
        failure: { text: 'It comes out wrong. You do what has to be done, and you do not speak of it.', daoHeart: -5, turbulence: 35 },
      },
      { id: 'leave', label: 'Leave it for its owner', success: { text: 'You put it back exactly straight. Something, a very long way off, notices.', karma: 6 } },
    ],
  },
  {
    id: 'aDraftOfThisDay', title: 'A Draft of This Day', icon: '📄', sources: ['meditate'], minRealm: 40, weight: 4,
    text: 'A page drifts down. On it is this morning, as you lived it, with one line crossed out and a better one written in over it in somebody else’s hand.',
    choices: [
      {
        id: 'keep', label: 'Keep it as you wrote it', check: { kind: 'luck', difficulty: 0.5 },
        success: { text: 'You strike the correction, and the day stays yours. There is a little wet ink left over.', items: [{ itemId: 'unwritten_ink', qty: 2 }], daoHeart: 5 },
        failure: { text: 'Whoever it is corrects it back, and you cannot now remember how it went.', turbulence: 45 },
      },
      { id: 'accept', label: 'Take the better line', success: { text: 'It is better. You try not to mind that.', insight: { dao: 'fate', amount: 500 } } },
    ],
  },
  {
    id: 'theSeatKept', title: 'The Seat That Was Kept', icon: '🪑', sources: ['meditate', 'explore'], minRealm: 41, weight: 4,
    text: 'Someone has kept you a place, on a bench in an hour that does not move. The tea is hot, and it has been hot for longer than there has been tea.',
    choices: [
      {
        id: 'sit', label: 'Sit for a while', check: { kind: 'daoLevel', min: 9 },
        success: { text: 'You sit. Nothing happens, at great length, and you get up the better for it.', items: [{ itemId: 'unwritten_ink', qty: 3 }], insight: { dao: 'eternity', amount: 900 } },
        failure: { text: 'It is hard to remember why you would get up. It takes a long time to remember.', turbulence: 50, daoHeart: -5 },
      },
      { id: 'thanks', label: 'Say thank you, and walk on', success: { text: 'It will keep. Everything here does.', daoHeart: 7, karma: 3 } },
    ],
  },
];

/**
 * Encounters that come back. Each is reached only through `followUp` on an earlier choice, and keeps
 * that encounter's realm, rival and companion.
 */
export const FOLLOW_UPS: OpportunityDef[] = [
  {
    id: 'seniorReturns', title: 'The Senior You Saved', icon: '🧓', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The elder you pulled back from death walks up the path, upright and well, with a young disciple at his heels. “I owe you a life,” he says. “I would rather pay it in something useful.”',
    choices: [
      { id: 'teach', label: 'Ask him to teach you', success: { text: 'He stays a week and corrects everything you thought you knew about the body.', insight: { dao: 'strength', amount: 200 }, daoHeart: 3, stability: 40 } },
      { id: 'gift', label: 'Accept whatever he offers', success: { text: 'He empties a pouch into your hands, and tells you where, as a young man, he once saw a treasure he was never strong enough to take.', stones: 120, karma: 3, treasureLead: true } },
    ],
  },
  {
    id: 'seniorsEnemies', title: 'The Men Who Killed Your Benefactor', icon: '🗡️', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The ones who hunted the dying senior have found out who took his inheritance. Three of them wait at the ford.',
    choices: [
      {
        id: 'fight', label: 'Finish what he started', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.4 },
        success: { text: 'You fight with his techniques, and they recognise them before they fall. His vengeance is paid.', stones: 100, karma: 4, daoHeart: 4, insight: { dao: 'strength', amount: 120 } },
        failure: { text: 'Three is too many. You escape across the river, and they keep the field.', damagePct: 0.4 },
      },
      { id: 'flee', label: 'Avoid the ford', success: { text: 'You go around. The vengeance stays unpaid, and you feel it.', daoHeart: -3 } },
    ],
  },
  {
    id: 'demonsDebt', title: 'The Demon Remembers', icon: '⛓️', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The demonic cultivator whose bonds you cut steps out of the dark beside your fire. “I pay my debts,” he says, “and I am offering you a way to make many more friends like me.”',
    choices: [
      { id: 'repay', label: 'Take only what you are owed', success: { text: 'He nods, as if you passed a test, and leaves a pouch of soul essence on the stone.', items: [{ itemId: 'soul_essence', qty: 4 }], karma: -2 } },
      {
        id: 'join', label: 'Hear his offer', check: { kind: 'daoHeart', min: 50 },
        success: { text: 'You listen, and refuse, and he respects the refusal more than he would have the yes.', daoHeart: 4, insight: { dao: 'darkness', amount: 160 } },
        failure: { text: 'You listen too long. Some of it stays with you, like smoke in a robe.', karma: -10, buff: { id: 'demonsWhisper', name: 'A Demon’s Whisper', kind: 'injury', modifiers: [{ key: 'heartDemonResist', value: -15 }], durationSec: 6 * 3600 } },
      },
    ],
  },
  {
    id: 'villageShrine', title: 'A Shrine in Your Name', icon: '⛩️', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The plague village has built a small shrine at its edge, and the figure carved inside it, badly but lovingly, is you.',
    choices: [
      { id: 'pray', label: 'Kneel with them once', success: { text: 'Their faith is a small, warm thing. You carry a little of it away.', daoHeart: 5, karma: 6, insight: { dao: 'karma', amount: 150 } } },
      { id: 'refuse', label: 'Ask them to take it down', success: { text: 'They will not, of course. They do put a roof over it.', daoHeart: 2, karma: 2 } },
    ],
  },
  {
    id: 'caravanMaster', title: 'The Caravan Master’s Thanks', icon: '🐴', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The caravan you saved from the bandits has reached its city and come back the long way to find you. The master has a chest, and a proposal.',
    choices: [
      { id: 'chest', label: 'Accept the chest', success: { text: 'Silks, spice, and a pouch of stones heavier than it looks.', stones: 160, karma: 2 } },
      { id: 'route', label: 'Ask for a share of the route instead', success: { text: 'He agrees. For a season, every caravan on the road pays a little to you.', buff: { id: 'caravanShare', name: 'A Share of the Road', kind: 'pill', modifiers: [{ key: 'lootChancePct', value: 15 }, { key: 'luckFlat', value: 5 }], durationSec: 8 * 3600 } } },
    ],
  },
  {
    id: 'banditsBounty', title: 'Bounty Hunters on Your Trail', icon: '🎯', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The bandits you rode with have been caught, and they gave up every name they had, including yours. Two bounty hunters are a day behind you.',
    choices: [
      {
        id: 'fight', label: 'Turn and face them', cost: { hpPct: 0.2 }, check: { kind: 'luck', difficulty: 0.45 },
        success: { text: 'They were good. You were better. The bounty dies with them.', karma: -4, stones: 60 },
        failure: { text: 'They take a pound of flesh and the reward, and leave you breathing.', damagePct: 0.45, stones: -40 },
      },
      { id: 'pay', label: 'Pay off the bounty yourself', cost: { stones: 120 }, success: { text: 'You buy your name back. It costs more than the plunder ever did.', karma: 5, daoHeart: 2 } },
    ],
  },
  {
    id: 'palaceHeir', title: 'The Palace’s Heir', icon: '🏯', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The cabin girl you sent home from the wrecked palace has come back with its last heir, a very old man who wants to see who was kind to his servant.',
    choices: [
      { id: 'key', label: 'Accept the palace’s key', success: { text: 'He gives you the key to a vault the wreck never reached. Inside is what a flying palace kept for a rainy century.', items: [{ itemId: 'immortal_jade', qty: 4 }, { itemId: 'beast_core_5', qty: 2 }], stones: 40 } },
      { id: 'story', label: 'Ask him what the palace was', success: { text: 'He talks until the moon sets. Somewhere in it is how the whole thing stayed up, and where the palace’s treasure fell when it did not.', insight: { dao: 'formation', amount: 260 }, daoHeart: 2, treasureLead: true } },
    ],
  },
  {
    id: 'courtsDispleasure', title: 'The Court’s Displeasure', icon: '📯', sources: [], minRealm: 0, weight: 0, followUpOnly: true,
    text: 'The Heavenly Court has worked out who warned the mountain sect. An enforcer in jade armour is waiting at your door, very politely.',
    choices: [
      {
        id: 'stand', label: 'Stand by what you did', check: { kind: 'daoHeart', min: 70 },
        success: { text: 'You do not bow. After a long silence, neither does he. He leaves, and the mountain sect sends you a jar of its best wine.', daoHeart: 5, karma: 6, items: [{ itemId: 'part_jadeGuardCaptain', qty: 1 }] },
        failure: { text: 'Your voice shakes, and he notes it. The Court fines you, and keeps you in mind.', stones: -30, daoHeart: -3 },
      },
      { id: 'pay', label: 'Pay the fine', cost: { stones: 30 }, success: { text: 'He takes it, stamps a writ, and goes. Nothing else comes of it, this time.', karma: -1 } },
    ],
  },
];

/** Which choices bring which follow-ups, kept beside the follow-ups so both are written together. */
export const FOLLOW_UP_LINKS: { opportunity: string; choice: string; followUp: string; hours: number }[] = [
  { opportunity: 'dyingSenior', choice: 'heal', followUp: 'seniorReturns', hours: 24 },
  { opportunity: 'dyingSenior', choice: 'accept', followUp: 'seniorsEnemies', hours: 36 },
  { opportunity: 'captiveDemon', choice: 'free', followUp: 'demonsDebt', hours: 48 },
  { opportunity: 'villagePlague', choice: 'give', followUp: 'villageShrine', hours: 72 },
  { opportunity: 'caravanBandits', choice: 'defend', followUp: 'caravanMaster', hours: 24 },
  { opportunity: 'caravanBandits', choice: 'rob', followUp: 'banditsBounty', hours: 24 },
];
