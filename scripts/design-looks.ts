/**
 * What the redesign's art should show (art/OTHER-ART-PROMPTS.txt and art/TECHNIQUE-PROMPTS.txt): the scene at the head of each page, what each skill and each martial path
 * looks like as an icon, and the buildings and the player for the 3D walk. Written by hand; the
 * prompts are written from these by scripts/design-prompts.test.ts, and a test there fails if a
 * skill or a path is added without one.
 *
 * The look was agreed on 2026-09-28 (docs/SPEC.md ("The redesign")): Tale of Immortal's materials (lacquer,
 * parchment, silk, seals) with Where Winds Meet's elegance; ink-wash for the interface and the
 * map, cinematic misty paintings for headers and scenes.
 */

/** The painting at the head of each page: its subject, in a sentence or two. By page id (src/App.tsx). */
export const PAGE_SCENES: Record<string, { title: string; scene: string }> = {
  cultivation: { title: 'Cultivation', scene: 'A lone cultivator seated in meditation on a flat rock at the edge of a cliff above a sea of cloud, at dawn; faint threads of golden qi drawn in towards them from the sunrise, pines clinging to the cliff, far peaks rising out of the mist.' },
  meridians: { title: 'Meridians', scene: 'A quiet stone chamber lit by one lantern, a bronze acupuncture figure on a stand beside open bamboo scrolls of meridian charts, faint blue lines of qi glowing along the figure, incense smoke curling up.' },
  dao: { title: 'Dao', scene: 'A vast still lake at night reflecting the sky, a great faint yin-yang of mist turning slowly over the water, eight trigrams glinting as stars around it, a single pavilion on the shore.' },
  physique: { title: 'Physique', scene: 'A body cultivator training under a thundering waterfall, the water striking bare shoulders, steam rising, a gorge of dark wet rock and hanging vines, sunlight cutting through the spray.' },
  gu: { title: 'Gu Cultivation', scene: 'A dim jungle grotto where jars of glazed clay stand on moss-covered shelves, a few luminous insects drifting like lanterns between them, roots hanging from the ceiling, green light filtering down.' },
  seclusion: { title: 'Seclusion', scene: 'A hermitage cave mouth high on a snowy mountain, a stone door half sealed with talismans, a single lamp glowing inside, snow falling softly over pines, the valley far below lost in mist.' },
  character: { title: 'Character', scene: 'A cultivator’s study at dusk: a low desk with brush, ink stone and an open record of their life, a sword on its rack, a window open onto terraced mountains turning gold.' },
  abode: { title: 'Cave Abode', scene: 'A cave abode carved into a cliff above a waterfall, wooden balconies and round moon doors set into the rock, a small herb garden on a ledge, spirit cranes circling, warm light in the windows.' },
  bank: { title: 'Storage Ring', scene: 'A jade storage ring floating over an open palm, and within its glow, as if seen through it, a boundless hall of shelves, chests, scrolls and treasures fading into mist.' },
  combat: { title: 'Combat', scene: 'Two cultivators clashing in mid-air over a misty gorge, sword qi and a fist of force meeting in a burst of light, cloaks streaming, broken rocks and leaves flung outward, storm clouds behind.' },
  techniques: { title: 'Techniques', scene: 'A secret manual library: scrolls and jade slips on towering shelves, one scroll unrolled on a lectern with the silhouette of a sword form drawn in glowing ink rising off the page.' },
  opportunities: { title: 'Opportunities', scene: 'A hidden valley glimpsed through a crack in a cliff: a glowing spirit fruit tree beside a spring, ancient ruins half swallowed by green, a shaft of golden light falling on it.' },
  treasures: { title: 'Treasures', scene: 'A treasury vault of dark stone: a flame, a pearl and a mirror floating each above its own plinth, glowing in their own colours, cloud-patterned pillars receding into shadow.' },
  world: { title: 'The World', scene: 'Seen from a high pass at dawn: range after range of mountains in mist stretching to the sea, a river threading through, towns and sect halls as small warm lights on the slopes.' },
  sect: { title: 'Sects', scene: 'The gates of a great sect on a mountaintop: a towering paifang gate, a thousand stone steps rising through the clouds, halls with sweeping roofs above, disciples as tiny figures on the stairs.' },
  ownSect: { title: 'My Sect', scene: 'A young sect’s hall under construction on a green hillside at sunset: scaffolding, new red pillars and a fresh signboard not yet hung, a few disciples looking out over the valley they will guard.' },
  martial: { title: 'Martial Stage', scene: 'A great round stone arena on a mountain summit ringed by banners of every sect, crowds on the tiers, two duellists facing each other in the centre under a clear sky.' },
  companions: { title: 'Dao Companion', scene: 'Two cultivators seated back to back under a blossoming peach tree beside a moonlit pond, their qi intertwining as a faint ribbon of light, petals drifting on the water.' },
  lineage: { title: 'Master & Disciples', scene: 'An old master teaching a young disciple a sword form in a courtyard at first light, both mid-movement in the same pose, a plum tree in bloom, morning mist over the roof tiles.' },
  legacy: { title: 'Legacy', scene: 'An ancestral hall at night: rows of memorial tablets lit by candles, incense smoke rising, and through the open doors the stars wheeling over the mountains.' },
  achievements: { title: 'Achievements', scene: 'A cliff face carved with a stele of great deeds, each name cut into the stone, a cultivator looking up at it at sunset, banners snapping in the wind.' },
  codex: { title: 'Codex', scene: 'A scholar’s pavilion of illustrated bestiaries and herbals, pages spread open showing painted beasts and plants, specimens in jars, brushes and a magnifying crystal on the desk.' },
  settings: { title: 'Settings', scene: 'A quiet tea table on a veranda looking out on a misty garden: a clay teapot, a guqin, and a folded letter, rain dripping from the eaves.' },
  legal: { title: 'Policies', scene: 'A sect’s archive of sealed documents: scrolls tied with red cord, a ledger open beside a seal and a pot of cinnabar paste, soft light from a paper window.' },
};

/** The painting at the head of each skill's page, by skill id (src/data/skills.ts). */
export const SKILL_SCENES: Record<string, string> = {
  herbGathering: 'A gatherer with a woven basket among terraced slopes of glowing spirit herbs in morning mist, dew on the leaves, a waterfall in the distance.',
  mining: 'A mine shaft opening onto a cavern of veins of glowing blue and green spirit crystal, a lantern on a pick handle, carts on wooden rails.',
  woodcutting: 'An ancient forest of enormous pale-barked spirit trees, a woodcutter’s axe in a stump, shafts of light and floating seeds.',
  alchemy: 'An alchemist’s pavilion: a bronze pill furnace with jade flames inside, herbs drying from the rafters, pills glowing in a dish.',
  forging: 'A forge in the side of a volcano: an anvil throwing sparks, a half-made sword glowing orange, molten metal pouring from a crucible.',
  talismans: 'A desk of yellow talisman paper and cinnabar ink, a brush mid-stroke, finished talismans lifting off the table and glowing.',
  formations: 'A formation master planting array flags on a mountaintop, glowing lines linking them into a great circle of light across the ground at dusk.',
  cuisine: 'A mountain kitchen: steam rising from bamboo steamers, a wok over fire, spirit ingredients laid out on a board, lanterns outside.',
  farming: 'Spirit rice paddies in terraced steps down a valley, water shining in the sunset, a farmer in a straw hat among glowing stalks.',
  divination: 'A star-reading tower at night: an armillary sphere, turtle shells and yarrow stalks on a table, the sky full of constellations.',
  fishing: 'A misty stream at dawn below terraced hills: a cultivator on a flat rock with a bamboo rod, a jade-scaled carp breaking the water, a wicker creel beside them.',
  beastTaming: 'A young spirit beast curled on a mossy rock beside a tamer offering its food, eggs in a nest of warm stones, a forest glade.',
  puppetry: 'A puppet workshop: wooden and jade puppets hanging on strings, one half-assembled on the bench, gears and talismans, lamplight.',
  enchanting: 'An enchanter’s table: glyphs glowing on jade discs, a gauntlet and a sword laid out with empty sockets, ink, crushed ore and herbs, candlelight.',
};

/** Each skill's icon: one bold subject, by skill id. */
export const SKILL_ICONS: Record<string, string> = {
  herbGathering: 'a spirit herb pulled up by its roots, its leaves glowing faintly',
  mining: 'a pickaxe biting into a glowing blue spirit crystal',
  woodcutting: 'an axe sunk into a pale spirit-wood log, chips flying',
  alchemy: 'a small bronze three-legged pill furnace with jade flame inside and one glowing pill rising',
  forging: 'a hammer striking a glowing sword blade on an anvil, sparks bursting',
  talismans: 'a yellow talisman slip standing upright, a brush finishing a stroke of glowing cinnabar',
  formations: 'three small array flags planted round a glowing circle of light',
  cuisine: 'a round bamboo steamer, lid lifted, steam curling out',
  farming: 'a bound sheaf of golden spirit rice, grains glowing',
  divination: 'a turtle shell with yarrow stalks across it, a single star shining above',
  fishing: 'a bamboo rod bent over a jade-scaled carp leaping from rippling water',
  beastTaming: 'a spirit beast egg cracking open, a small bright-eyed beast peeking out',
  puppetry: 'a jointed wooden puppet hand hanging from strings, a jade core in its palm',
  enchanting: 'a glowing glyph on a round jade disc, fitted into a socket on a sword guard',
};

/** What each martial path's arts look like, for the technique icons. By path id (src/data/combat.ts). */
export const PATH_LOOKS: Record<string, string> = {
  jian: 'the straight sword: blades of light, sword qi arcs, flying swords, a sword held in a stance',
  quan: 'the fist and the body: striking fists, palms, bronze and gold skin, shockwaves',
  soul: 'the soul: pale spirit flames, a ghostly second self, eyes of light, drifting souls',
  spell: 'spells of the elements: fire, water, lightning, wind and ice drawn as shapes of qi',
  poison: 'poison and gu: green-black venom, insects, mist, needles, withered things',
  formation: 'formations: array flags, glowing circles, lines of light on the ground, trigrams',
  dao: 'the saber: broad curved blades, heavy sweeping cuts, a saber raised overhead',
  qiang: 'the spear: long spears, a thrusting spear point, a spear spinning, piercing lines',
  gun: 'the staff: a long staff swinging, spinning, crushing blows, ringing impacts',
  bian: 'the whip: coiling whips, lashing curves, a whip cracking into light',
  shan: 'the fan: war fans opening, wind blades from a fan, a fan held before the face',
  gong: 'the bow: a bow drawn to full, arrows in flight, a rain of arrows, a single arrow splitting another',
  shu: 'the calligrapher: a writing brush mid-stroke, glowing characters written in the air and on a foe, ink flung in a single great stroke',
  hua: 'the painter: a brush mid-stroke, ink beasts and warriors stepping off a sheet of paper, a landscape coming alive',
  kuilei: 'the puppeteer: spirit threads from the fingers, jointed wooden and iron puppets fighting, a cross-bar of strings',
};

/** How strong a technique's grade looks. */
export const GRADE_LOOKS: Record<string, string> = {
  mortal: 'plain and earthy, with a faint grey-brown aura',
  spiritual: 'a clear jade-green aura',
  earth: 'a rich gold aura, a little more detail',
  heaven: 'a brilliant azure-white aura with a sense of vastness',
  king: 'a regal azure-and-gold aura, banners of qi',
  emperor: 'an imperial gold aura, heavy and commanding',
  saint: 'a serene white-gold halo, calm and luminous',
  immortal: 'a radiant violet-and-gold aura, drifting clouds',
  divine: 'a blazing violet aura with stars caught in it',
  primordial: 'a deep, swirling aura of the first light and dark',
  chaos: 'an aura of churning, colourless chaos at the edges of form',
  transcendent: 'no aura at all, only stillness that bends the light around it',
  // The bands past Dao Ancestor (data/grades.ts, 2026-11-11).
  ancestral: 'an ancient bronze-and-ink aura, like a rubbing taken from a stele older than the sects',
  origin: 'a single thread of pale light running back to a point before the world began',
  genesis: 'an aura in the act of becoming, half-formed mountains and rivers drawing themselves',
  boundless: 'an aura with no edge, fading into the page as if the painting continues past its frame',
  unbound: 'broken chains of light falling away, the space around it slightly out of register',
  eternal: 'a quiet unchanging glow, the same at dawn and dusk, with no shadow at all',
};

/** The player, for their 3D model: the same person as art/portraits/player-*.png. */
export const PLAYER_LOOKS: Record<'male' | 'female', string> = {
  male: 'A young man, a cultivator setting out: long bone-white robes (#ebe6d8) with jade-green (#2f8a68) hems, sash and cuffs, loose wide sleeves ending at the wrist, soft cloth boots, black hair in a topknot with a jade pin, a plain sword at his left hip in a dark scabbard. Calm, determined, lean build.',
  female: 'A young woman, a cultivator setting out: long bone-white robes (#ebe6d8) with jade-green (#2f8a68) hems, sash and cuffs, loose wide sleeves ending at the wrist, soft cloth boots, black hair in a high bun with a jade pin and a fall of hair down her back to the shoulder blades, a plain sword at her left hip in a dark scabbard. Calm, determined, lean build.',
};

/** The buildings of the walk, most-seen first, by the file the game will look for. */
export const BUILDING_LOOKS: { id: string; name: string; look: string }[] = [
  { id: 'house', name: 'Town house', look: 'A one-storey house of the Azure Foothills: a stone plinth, pale plastered walls, red wooden pillars and lattice windows, a dark grey tiled roof with gently upturned corners. About 7 m wide and 7 m deep.' },
  { id: 'hall', name: 'Sect hall', look: 'A great two-storey sect hall: a wide stone plinth with steps, red pillars along the front, white walls, two sweeping tiers of blue-grey tiled roof with dragon ridge ornaments and lifted corners, a blank signboard under the upper eaves. About 18 m wide.' },
  { id: 'gate', name: 'Memorial gateway (paifang)', look: 'A three-bay stone and timber paifang gateway: four red pillars on stone bases, carved lintels, a small tiled roof over each bay, the middle one higher, with a blank board for a name. About 7 m wide and 7 m tall.' },
  { id: 'pagoda', name: 'Pagoda', look: 'A five-tiered pagoda: square, each tier smaller than the one below, white walls and red pillars, dark tiled roofs with upturned corners and small bells, a gold finial on top. About 16 m tall.' },
  { id: 'teahouse', name: 'Teahouse', look: 'A two-storey teahouse: a wooden balcony running along the upper floor, paper lanterns hanging from the eaves, open lattice doors below, a tiled roof, a blank signboard. About 8 m wide.' },
  { id: 'restaurant', name: 'Restaurant', look: 'A one-storey restaurant with a deep porch, red lanterns at the door, a steaming stove visible inside, cloth banners by the entrance with no writing, a tiled roof. About 8 m wide.' },
  { id: 'auction', name: 'Auction house', look: 'A grand two-storey auction house: wide stone steps, gilded pillars, heavy carved double doors, gold ornaments on the roof ridges, a blank signboard, lanterns. About 12 m wide.' },
  { id: 'stall', name: 'Market stall', look: 'A market stall: a wooden counter under a sloping cloth awning on four poles, baskets of herbs and goods on the counter. About 3 m wide.' },
  { id: 'hut', name: 'Village hut', look: 'A small village hut: mud-plastered walls, a thatched roof of straw, a wooden door, a bench outside. About 6 m wide.' },
  { id: 'stiltHut', name: 'Marsh house on stilts', look: 'A marsh house on wooden stilts: weathered dark planks, a thatched roof, a ladder down to the water, fishing nets drying on a line. About 6 m wide.' },
  { id: 'gatehouse', name: 'City gatehouse', look: 'A walled city’s gatehouse: two stone towers flanking an arched passage, a wooden hall with a tiled roof on top, a crenellated wall running off each side. About 10 m wide.' },
  { id: 'shrine', name: 'Wayside shrine', look: 'A small wayside shrine: a stone base, four thin pillars, a little tiled roof, an altar with an incense burner inside. About 4 m wide.' },
  { id: 'lantern', name: 'Street lantern', look: 'A tall wooden lantern post with a square paper lantern hanging from a bracket at the top. About 3 m tall.' },
  { id: 'boat', name: 'Fishing boat', look: 'A wooden fishing junk: a curved hull, a small cabin with a woven roof, a single mast with a ribbed batten sail. About 8 m long.' },
  { id: 'chimney', name: 'Forge chimney', look: 'A square brick forge chimney, soot-blackened, with an orange glow at its mouth. About 7 m tall.' },
  { id: 'waystone', name: 'Waystone', look: 'A roadside waystone: a tall carved stone slab on a low base, a small tiled cap on top, a blank face where a place name would be carved. About 3.5 m tall.' },
  { id: 'swordMonument', name: 'The Azure Cloud sword', look: 'A giant stone and steel sword planted point-down in a square stone base, its blade as tall as a house, a gold guard and a jade pommel. About 10 m tall.' },
  { id: 'bellTower', name: 'The Heavenly Thunder bell', look: 'A great bronze bell hanging in an open pavilion of four red pillars under a tiled roof, a wooden striking beam beside it. About 6 m tall.' },
  { id: 'cauldron', name: 'The Hundred Pills cauldron', look: 'A huge bronze three-legged pill cauldron on a stone base, handles on each side, jade-green flame glowing within. About 5 m tall.' },
  { id: 'starArray', name: 'The Nine Star array', look: 'A round stone platform with nine short stone pillars in a ring, each topped with a glowing blue crystal, lines of light joining them. About 7 m across.' },
];

/**
 * The ordinary people of the walk, for their 3D models (art/models/townsfolk/<id>.glb): the
 * townsfolk on the street, the keepers at the venues' doors, the disciples drilling in a sect's
 * courtyard and a city's gate guards. One model serves every region, so each is plain enough to
 * belong anywhere, and none carries anything in their hands (they walk, and a carried thing would
 * swing through the body). By the file the game will look for (src/world3d/people.ts).
 */
export const TOWNSFOLK_LOOKS: { id: string; name: string; look: string }[] = [
  { id: 'townsman', name: 'Townsman', look: 'Man, about thirty. An ordinary townsman of a xianxia market town: a knee-length cross-collared tunic of undyed hemp (#9a8a70) over loose trousers tied at the ankle, a dark cloth sash, cloth shoes. Black hair in a simple topknot wrapped in a brown cloth. Friendly, unremarkable, a working man on an errand.' },
  { id: 'townswoman', name: 'Townswoman', look: 'Woman, about thirty. An ordinary townswoman: a cross-collared jacket of dusty rose (#a87a6a) over an ankle-length skirt of slate grey (#5a6a7a), a pale apron tied at the waist, cloth shoes. Black hair in a low bun with a wooden pin. Busy and cheerful, on her way to the market.' },
  { id: 'oldMan', name: 'Old man', look: 'Man, about seventy. A town elder: a long faded indigo robe (#4a5a72) with a grey sash, a padded sleeveless vest over it, cloth shoes. Thin white beard, white hair in a small topknot, a little stooped, hands clasped behind his back. Kindly, talkative, has seen everything twice.' },
  { id: 'oldWoman', name: 'Old woman', look: 'Woman, about seventy. A grandmother of the town: a dark plum quilted jacket (#6a5a6f) over a long brown skirt, a black headband, cloth shoes. Grey hair pulled back into a tight bun, a small jade bangle on one wrist, a little stooped. Sharp-eyed and warm.' },
  { id: 'porter', name: 'Porter', look: 'Man, about forty. A porter and road-hand: a short sleeveless hemp tunic (#8a7a62) belted with rope over rolled trousers, straw sandals, a wide conical straw hat, a folded cloth over one shoulder. Broad, sun-browned forearms. Hands empty. Steady and unhurried.' },
  { id: 'stallholder', name: 'Market stallholder', look: 'Woman, about forty. A market stallholder: a sturdy olive-green jacket (#6f7a5a) with sleeves tied back by a cord, a long dark apron with a pocket full of copper coins, trousers and cloth shoes. Black hair wrapped in a patterned headscarf. Brisk, shrewd, already smiling at a sale.' },
  { id: 'auctioneer', name: 'Auctioneer', look: 'Man, about fifty. The auction house’s master of the hall: rich layered robes of deep wine red (#7a2a2a) with gold-embroidered cloud borders, a black outer vest, a jade belt plaque, black hat of office with a small gold ornament, soft boots. Neat moustache. Polished, smooth, every gesture a little theatrical.' },
  { id: 'host', name: 'Restaurant host', look: 'Man, about thirty-five. The host of a busy restaurant: a white cross-collared jacket with sleeves pushed up, a brown cloth apron, a white cloth over one shoulder, dark trousers and cloth shoes, a small cloth cap. Round-faced and beaming, ready to show you to a table.' },
  { id: 'teaMaster', name: 'Tea master', look: 'Woman, about forty. The mistress of a teahouse: a long, quiet robe of celadon green (#7a9a8a) with cream trim and wide sleeves that end at the wrist, a pale sash, soft slippers. Black hair in an elegant low bun with a single wooden hairpin. Serene, graceful, unhurried.' },
  { id: 'discipleMale', name: 'Sect disciple (man)', look: 'Man, about twenty. An outer disciple of a cultivation sect in training dress: a plain off-white training robe (#e8e2d4) cut short at the knee, a grey-blue sash and matching cuffs, close-fitting trousers bound at the shin, cloth boots, a sword sheathed at the left hip. Black hair in a tidy topknot with a plain band. Earnest and disciplined.' },
  { id: 'discipleFemale', name: 'Sect disciple (woman)', look: 'Woman, about twenty. An outer disciple of a cultivation sect in training dress: a plain off-white training robe (#e8e2d4) cut short at the knee, a grey-blue sash and matching cuffs, close-fitting trousers bound at the shin, cloth boots, a sword sheathed at the left hip. Black hair in a high ponytail with a plain band. Earnest and disciplined.' },
  { id: 'guard', name: 'Gate guard', look: 'Man, about thirty-five. A city gate guard: a lamellar cuirass of dark iron plates laced with red cord over a brown (#5a4a3e) knee-length tunic, leather bracers and greaves, boots, a round iron helmet with a short red plume, a sheathed saber at the left hip. Tall, square-shouldered, stern but not cruel.' },
  { id: 'fisherman', name: 'Fisherman', look: 'Man, about sixty-five. A river fisherman: a reed rain-cape over his shoulders, a short faded hemp tunic (#8a7a62) and trousers rolled to the knee, bare calves, straw sandals. Lean and weathered, a short thick grey beard. Patient and quiet, smelling faintly of the river.' },
  { id: 'merchant', name: 'Merchant', look: 'Man, about fifty. A wealthy merchant: a rich brocade robe of deep red (#7a2a2a) patterned in gold, a broad dark sash with a jade pendant at the belt, a round cap, soft boots. Plump and well fed, pleased with himself and with the day’s trade.' },
  { id: 'scholar', name: 'Scholar', look: 'Man, about twenty-five. A young scholar: a long pale blue robe (#9ab0c8) with a dark sash, a black scholar’s cap with his hair tied up beneath it, cloth shoes. Slim and clean-shaven. Bookish and polite, a little absent-minded.' },
  { id: 'monk', name: 'Travelling monk', look: 'Man, about forty. A travelling monk: a grey wrapped robe (#6a6a6a) with a brown patchwork outer robe (#7a5a3e) over one shoulder, a string of large wooden prayer beads around the neck, straw sandals. Shaven head, a calm face. Gentle and unhurried.' },
  { id: 'farmer', name: 'Farmer', look: 'Man, about forty-five. A farmer from the fields: a short hemp jacket (#8a7a62) and trousers rolled up to the knee, straw sandals, a wide conical straw hat. Sun-browned and strong-handed. Plain-spoken and hard-working.' },
  { id: 'child', name: 'Village child', look: 'Girl, about eight. A village child: a short padded jacket of faded red (#a85a4a) over plain trousers, cloth shoes, black hair in two small buns. Drawn shorter than a grown figure. Cheerful and curious about everything.' },
  { id: 'washerwoman', name: 'Washerwoman', look: 'Woman, about twenty-five. A washerwoman: a plain green-grey cotton dress (#6f7a6a) with the sleeves tied back, a pale apron, cloth shoes, hair wrapped in a cloth. Strong forearms from the washing. Brisk and good-humoured.' },
  { id: 'sectElder', name: 'Sect elder', look: 'Man, about seventy. A sect elder: a white and pale-gold layered robe (#e8e2d4, #c9a24a), a sash of pale gold, cloth boots. Tall, long white hair tied in a topknot, a long thick white beard ending at the chest. A calm, stern face that misses nothing.' },
];

/**
 * The tamed beasts, for their 3D models (art/models/beasts/<species>.glb): the ones you hatch and
 * raise, who walk with you in the walk, and the big ones you ride (BeastSpeciesDef.mount). A
 * spirit beast is drawn young but already itself: the cub of a qilin is a small qilin, not a foal.
 * Mounts first, since riding waits on them. By species id (src/data/beasts.ts).
 */
export const TAMED_BEAST_LOOKS: { id: string; look: string }[] = [
  { id: 'qilin', look: 'A young qilin, already the size of a horse and strong enough to carry a rider: a deer-like body covered in overlapping jade-green and gold scales (#3f8a6a, #c9a24a), cloven hooves, a flowing pale mane and tail like curling clouds, a single short branching antler-horn on its head, a gentle dragon-like face. Bare-backed, no saddle or harness.' },
  { id: 'ironTortoise', look: 'A great iron-shell tortoise as broad as an ox, wide and flat enough on top to sit on: a domed shell of dark grey iron plates (#4a4f55) with bronze rims, thick pillar-like legs, a calm old head on a short neck. Nothing on its back.' },
  { id: 'thunderRoc', look: 'A young thunder roc, a great eagle-like bird as big as a horse, standing on the ground with wings folded: storm-grey and white feathers (#5a6474, #e8ecf0) with streaks of electric blue, a hooked golden beak, strong yellow talons, a short crest of stiff feathers. Bare-backed, no saddle.' },
  { id: 'vermilionPhoenix', look: 'A young vermilion phoenix as big as a horse, standing on the ground with wings folded close: brilliant scarlet and gold plumage (#b8302a, #e0a03a), long but thick tail feathers that end above the ground, a graceful neck, a small flame-shaped crest, golden legs. Bare-backed, no saddle. Keep flames out: only feathers coloured like fire.' },
  { id: 'azureDragon', look: 'A young azure dragon, a long serpentine Chinese dragon with four short legs, its body held low and level like a long horse so it could be ridden: deep blue scales (#2f5a8a) with a paler belly, a flowing white mane along its back, short antlers, long whiskers, clawed feet planted on the ground. Its tail curls beside it, not up in the air.' },
  { id: 'netherHound', look: 'A nether hound pup grown big enough to ride, the size of a pony: a lean black hound (#1e1e24) with a coat like smoke at the edges, ember-red eyes, a long muzzle, a ridge of stiff dark fur along its back, long legs planted firmly. Bare-backed, no saddle. Solid fur, no real smoke.' },
  { id: 'boneWyvern', look: 'A bone wyvern hatchling grown as big as a horse, standing on two legs with its wings folded: a body of pale bone plates (#d8d0bc) over dark grey hide (#3a3a40), a long horned skull-like head, bony wing ribs with grey membranes folded tight, a short tail. Bare-backed, no saddle.' },
  { id: 'bloodJiao', look: 'A blood jiao, a young flood dragon with no horns, long and serpentine with four short legs, its body held low and level so it could be ridden: deep crimson scales (#7a1e24) with a darker back and a paler belly, a long finned crest along its spine, whiskers, clawed feet on the ground. Its tail curls beside it.' },
  { id: 'baize', look: 'A moonlit bai ze, a sacred beast the size of a horse: a white ox-like body with a lion-like mane of silver hair (#e8ecf0, #b8c4d0), two short curved horns, calm wise eyes, cloven hooves, a long tufted tail. Bare-backed, no saddle.' },
  { id: 'chaosTaotie', look: 'A taotie whelp grown as big as an ox and broad enough to ride: a heavy horned beast with a huge wide mouth full of blunt teeth, a body of dark bronze hide (#5a4a32) patterned with swirling cloud-and-mask markings like the ones on ancient bronze vessels, thick short legs with clawed feet, small fierce eyes. Bare-backed, no saddle.' },
  { id: 'chaosQiongqi', look: 'A qiongqi cub grown as big as a horse: a winged tiger, striped tawny and black (#b07a3a, #2a2420), with a pair of feathered wings folded close along its sides, spiky fur like a hedgehog\'s along its neck and back, a heavy tiger head, standing on all four paws. Bare-backed, no saddle.' },
  { id: 'chaosTaowu', look: 'A taowu calf grown as big as an ox: a stubborn boar-like beast with long thick bristly grey-brown hair (#6a5a4a), a pig-like snout, long curved tusks, a human-like frowning face, sturdy legs planted wide, a long tail. Bare-backed, no saddle.' },
  { id: 'jadeRabbit', look: 'A jade moon rabbit about the size of a large cat: soft white fur with a faint pale green sheen (#e8f0ea), long upright ears, bright red eyes, sitting up on its hind legs.' },
  { id: 'cloudFox', look: 'A nine-tailed cloud fox kit about the size of a large dog, though with only one tail for now: cloud-white fur with silver-blue tips (#e8eef4, #9ab0c8), a single big fluffy tail, a clever narrow face, alert ears, standing on all four legs.' },
  { id: 'frostSerpent', look: 'A frost soul serpent: a thick coiled snake of icy pale blue scales (#9ec4dc) with darker blue diamond markings, pale glowing eyes, its head raised above its coils. Coiled on the ground, head up, mouth closed.' },
  { id: 'guWorm', look: 'A gold-thread gu: a fat segmented golden worm the length of a forearm (#c9a24a), with fine dark gold threads along its sides and tiny legs, its head raised a little. Simple and solid, no thin antennae.' },
  { id: 'emberSalamander', look: 'An ember salamander about the size of a dog: a stout lizard with smooth dark red skin (#7a2a1e) speckled with glowing orange (#e07a2a), a thick tail, short sturdy legs. Standing on all four legs, no flames, only colours like embers.' },
  { id: 'moonToad', look: 'A three-legged moon toad about the size of a large dog: a squat golden-green toad (#8a9a4a) with warts like little coins, three thick legs (two in front, one behind), a round old gold coin held in its wide mouth. Sitting squarely on the ground.' },
  { id: 'lanternMoth', look: 'A lantern moth about the size of a cat: a plump furry moth with broad dusk-orange wings (#c9702a) marked with pale rings like lantern paper, a soft cream body, feathery antennae kept short and thick, its wings spread flat. Solid wings, no glow effects.' },
  { id: 'yinYangKoi', look: 'A yin-yang koi: two koi the size of a cat each, one black (#1e1e24) and one white (#ece9e1), curled nose to tail in a circle as if swimming round each other, each with a single dot of the other colour by its eye, propped on their fins. Solid fins, no water.' },
  { id: 'chaosHundun', look: 'A hundun hatchling about the size of a large dog: a round, plump, faceless beast like a soft red-gold sack (#b8483a, #e0a03a) with no eyes, ears, nose or mouth, four stubby legs and two pairs of small folded wings on its back. Standing on the ground, calm. No face at all.' },
  { id: 'kunPeng', look: 'A kun-peng hatchling: a stout dark blue fish (#2a4a6a) about the size of a dog with large fan-like pectoral fins that already look a little like wings, a pale belly and big round eyes, propped upright on its fins and tail as if about to take its first step. Solid fins, no thin trailing parts.' },
];
