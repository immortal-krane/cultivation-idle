/**
 * What each monster above Core Formation leaves behind: a piece of itself.
 *
 * Every one of the hundred and twelve used to drop the same handful of things, a beast core and
 * one rare material per band, so a monk, a stone lion and a moth in the same place were the same
 * kill with different names. Now each leaves something of its own, and the high forging recipes
 * of its band ask for it (highCrafting.ts). That gives a hunting ground a reason to hunt one thing
 * rather than whatever is nearest. Keyed by monster id, which highRealms.ts derives from the name.
 *
 * The words are written by hand, like the monsters' own descriptions. The numbers are not: a part
 * is worth what its rank is worth.
 */

export interface MonsterPart {
  name: string;
  icon: string;
  description: string;
}

const part = (name: string, icon: string, description: string): MonsterPart => ({ name, icon, description });

export const MONSTER_PARTS: Record<string, MonsterPart> = {
  // ── The Sundered Monastery ──────────────────────────────────────────
  ashMonk: part('Ash Monk’s Prayer Beads', '📿', 'Every bead is warm, as though somebody is still counting them.'),
  bellBrokenNovice: part('Cracked Bell Shard', '🔔', 'It rings on the hour whether anybody touches it or not.'),
  kneelingStatue: part('Prayer-Worn Stone', '🪨', 'Smoothed by four hundred years of the same request.'),
  sutraMoth: part('Scripture-Dust Wing', '🦋', 'Tiny characters, still legible, printed across every scale.'),
  cloisterSerpent: part('Flooded-Hall Scale', '🐍', 'As cold as the water it came out of, and it stays that way.'),
  incenseWraith: part('Prayed-Through Ash', '🕯️', 'Burn a pinch of it and the smoke kneels.'),
  gateLionOfStone: part('Stone Lion’s Pearl', '⚪', 'The ball from under its paw. It had never let go of it before.'),
  theLastAbbot: part('Abbot’s Door Bar', '🪵', 'The beam he held the doors with. It is heavier than any beam should be.'),

  // ── The Severed Sky ─────────────────────────────────────────────────
  skysunderedRoc: part('Rift-Roc Pinion', '🪶', 'A flight feather long enough to steer by. It still pulls upward.'),
  severingWraith: part('Severed Thread', '🧵', 'Whatever the wraith cut, still in its hand. It will not say what it was tied to.'),
  riftSerpent: part('Tear-Slick Scale', '🐉', 'Wet with something that is not water, from the inside of the sky.'),
  galeRemnant: part('Bottled Gale', '🌬️', 'A jar of the wind that tore the sky. Keep the stopper in.'),
  skyfallScavenger: part('Scavenger’s Gizzard Stone', '🪨', 'Everything that ever fell through the gap, ground into one smooth stone.'),
  cloudDrownedCorpse: part('Cloud-Drowned Shroud', '☁️', 'Damp with cloud. It was never dry, all the way up.'),
  tearTender: part('Sky-Mending Needle', '🪡', 'Threaded with blue. It was getting somewhere.'),
  heavenTornColossus: part('Shard of the Old Sky', '🔷', 'A piece of the sky from before the war, still the colour it was then.'),

  // ── The Void Margin ─────────────────────────────────────────────────
  hollowWalker: part('Hollow Footprint', '👣', 'Cut out of the ground where it walked. There is nothing underneath.'),
  voidLamprey: part('Lamprey Ring-Tooth', '🦷', 'A circle of teeth that still drinks qi from whoever holds it.'),
  unwrittenBeast: part('Unwritten Hide', '🌑', 'Nothing about it can be described, including what colour it is.'),
  edgeCrawler: part('Edge-Crawler Carapace', '🦂', 'Shaped to the rim of the world, and curved the wrong way for this one.'),
  forgottenSwordSpirit: part('Nameless Sword Tassel', '🎐', 'Its cultivator tied it on. Nobody alive remembers him.'),
  blankPage: part('Unmarked Leaf', '📄', 'Write on it and the ink goes somewhere. Not onto the page.'),
  namewind: part('Stolen Name', '🌫️', 'Somebody’s. It does not say whose, and nobody has come to ask.'),
  theMarginItself: part('Edge of the Map', '⬛', 'The last line before the blank. Handle it carefully; it cuts.'),

  // ── The Nine Cauldron Vault ─────────────────────────────────────────
  furnaceGolem: part('Ever-Stirring Paddle', '🥄', 'Set it down and it keeps stirring the air.'),
  pillRevenant: part('Undigested Pill', '💊', 'Whatever it was, it is still working.'),
  quicksilverPool: part('Running Quicksilver', '🪞', 'Your reflection in it is a few seconds ahead of you.'),
  cauldronSlag: part('Four-Age Slag', '🪨', 'Every failed batch of four ages, fused. Some of it nearly worked.'),
  vaultKeeperSShade: part('Vault Keeper’s Key', '🗝️', 'It fits no lock left in the vault. She kept it anyway.'),
  ninefoldFlame: part('Ninth-Furnace Ember', '🔥', 'A coal from the fire that was never meant to leave its furnace.'),
  recipeThief: part('Gnawed Recipe', '📃', 'Half a formula. The half it kept is the useful half.'),
  theNinthCauldron: part('Ninth Cauldron Lid', '🍲', 'The lid nobody lifted. It is still warm from underneath.'),

  // ── The Ascension Gate ──────────────────────────────────────────────
  failedAscender: part('Half-Shed Bone', '🦴', 'Bone that had started turning into something else, and stopped.'),
  tribulationRemnant: part('Caught Lightning', '⚡', 'A forked bolt, held still. It is waiting to finish striking.'),
  gateWarden: part('Warden’s Seal', '🛡️', 'Stamped on every cultivator it turned back. The count is worn off.'),
  halfAscended: part('Ascended Down', '🪽', 'One arm went up. These came off it on the way.'),
  gateMoth: part('Crossing-Burnt Wing', '🦋', 'Scorched at the edges by a light that is not fire.'),
  thresholdHound: part('Threshold Collar', '⛓️', 'It was bred to wear this. It never once slipped it.'),
  weightOfTheMortalWorld: part('Mortal Weight', '🌍', 'A handful of the world that held you down. It weighs what the world does.'),
  theThingThatWaitsAbove: part('Eye That Waited', '👁️', 'Everyone who sees it describes a different eye. All of them are right.'),

  // ── The Mortal Shore ────────────────────────────────────────────────
  newlyImmortal: part('First Immortal Tear', '💧', 'He cried when he arrived. They all do, and it does not evaporate.'),
  shoreboundDrifter: part('Drifter’s Coral', '🪸', 'Grown on someone who stood still too long on the shore.'),
  tideOfNames: part('Washed-Up Name', '📛', 'A name the tide brought in. Nobody here has claimed it.'),
  saltQilin: part('Salt Qilin Horn', '🦌', 'Crusted white. Lick it and you taste the whole sea at once.'),
  wreckOfAFlyingPalace: part('Flying Palace Beam', '🏯', 'A roof beam that still remembers flying, and leans toward the sky.'),
  customsImmortal: part('Stamped Permit', '📋', 'Valid. That alone makes it the rarest thing on the shore.'),
  undertowSpirit: part('Undertow Pearl', '🌀', 'It pulls gently toward the water, wherever the water is.'),
  wardenOfTheShore: part('Warden’s Trident Tine', '🔱', 'One prong of the trident that decides who walks inland.'),

  // ── The Jade Court ──────────────────────────────────────────────────
  courtEnforcer: part('Enforcer’s Writ', '📜', 'Authority to end one argument. The name has been left blank.'),
  jadeCraneImmortal: part('Jade Crane Plume', '🕊️', 'Perfectly white, perfectly courteous, and sharp along the edge.'),
  censorOfTheLedger: part('Ledger Page', '📒', 'Your name is on it, with a remark in very small writing.'),
  courtScribe: part('Scribe’s Brush', '🖌️', 'It is still writing down what you are doing.'),
  gildedPalanquin: part('Palanquin Curtain', '🛕', 'Gold thread, nine ages of dust, and nobody ever drew it back.'),
  petitionerWhoWaited: part('Unanswered Petition', '📨', 'Sealed, stamped, and nine ages overdue for a reply.'),
  jadeGuardCaptain: part('Captain’s Jade Tally', '🎖️', 'A rank token. It is resentful even as an object.'),
  marshalOfTheJadeCourt: part('Marshal’s Jade Seal', '💠', 'Third from the throne, carved to look like it was first.'),

  // ── The Cloud Prefecture ────────────────────────────────────────────
  cloudFarmer: part('Cloud-Field Grain', '🌾', 'Whatever he grows up here. It is heavier than grain should be.'),
  taxCollectorSShade: part('Overdue Levy Coin', '🪙', 'Four ages of interest, stamped into a single coin.'),
  mistfieldOx: part('Mistfield Ox Horn', '🐂', 'Ploughs cloud. Hold it up and the weather comes in through it.'),
  prefectureCrane: part('Undelivered Letter', '✉️', 'Addressed to a county that has since moved.'),
  hollowMagistrate: part('Magistrate’s Gavel', '⚖️', 'It has passed a great many judgements, all of them hollow.'),
  granaryRat: part('Immortal Rice Husk', '🍚', 'What the rats left. Even the husk is better fed than you.'),
  nineCountyStorm: part('Storm’s Seal of Office', '⛈️', 'The weather was given a title. This is the title.'),
  thePrefect: part('Prefect’s Vermilion Seal', '⛩️', 'Nine counties obey this mark. She never once raised her voice.'),

  // ── The Golden Wastes ───────────────────────────────────────────────
  gildedRevenant: part('Gilded Bone', '🥇', 'Gold all the way through. It won, and it shows.'),
  sunspillQilin: part('Sunspill Hoof', '🦌', 'Too bright to look at for long, and too hot to hold for longer.'),
  wanderingDaoFragment: part('Stray Insight', '🔆', 'A thought that was somebody’s. It still finishes itself.'),
  glassDuellist: part('Duellist’s Glass Edge', '🪞', 'A blade of glass, still in the angle it was raised at.'),
  moltenTally: part('Molten Tally Stick', '🔢', 'The wastes keep score on these. Yours is on it.'),
  sunSwornLion: part('Oath-Bright Mane', '🦁', 'Still shining for something that has set.'),
  goldBlindPilgrim: part('Pilgrim’s Gold Glass', '🔅', 'He came to see it. Now it is the only thing he can.'),
  theUndefeated: part('Unbroken Crown', '👑', 'Never once knocked off, until today.'),

  // ── The Ashen Meridian ──────────────────────────────────────────────
  veinAshDrake: part('Ash Drake Scale', '🐲', 'Grey, brittle, and still faintly warm with qi it never had.'),
  meridianLeech: part('Gorged Leech', '🪱', 'Full of what was left in the vein. It is still thirsty.'),
  cinderCartographer: part('Map of a Dead Vein', '🗺️', 'Every channel, carefully drawn, with notes on how to restart it.'),
  channelWarden: part('Channel Warden’s Chain', '⛓️', 'It guarded a vein that died. It guarded it very well.'),
  backflowSpirit: part('Backflowing Qi', '🔄', 'A thread of qi running the wrong way. Do not let it touch yours.'),
  ashChokedTitan: part('Titan’s Ash Plug', '🌋', 'What it stopped the channel with: itself, compressed.'),
  emberSutra: part('Burning Verse', '📕', 'One line of a scripture written in fire. It is still legible.'),
  theVeinThatDied: part('Last Pulse of a Dragon Vein', '💀', 'The final beat of a dying vein, still happening in your hand.'),

  // ── The Throne of Ages ──────────────────────────────────────────────
  domainSentinel: part('Border Stone', '🗼', 'A piece of the frontier. Carrying it is a kind of trespass.'),
  skyHoundOfTheKing: part('Sky-Hound Fang', '🐕', 'It was loosed at you. This is the part that arrived.'),
  agelessConcubine: part('Ageless Hairpin', '🪮', 'Older than the king, and it has been used as a weapon before.'),
  borderHerald: part('Herald’s Horn', '📯', 'Blow it and something on the other side of the border answers.'),
  throneShadow: part('Shadow of the Seat', '👥', 'Cast by an empty throne, and still the shape of somebody sitting.'),
  domainWeather: part('Obedient Storm', '🌪️', 'A little weather that takes instructions. It is waiting for yours.'),
  consortSBlade: part('Fifth Consort’s Tassel', '🔪', 'Tied on for the fifth. The blade has kept all of them.'),
  anImmortalKing: part('King’s Domain Pearl', '♛', 'A king’s whole sky, held in a pearl. The weather inside is his.'),

  // ── The King's Hunt ─────────────────────────────────────────────────
  quarryThatTurned: part('Quarry’s Antler', '🦌', 'From the one that was meant to run, and did not.'),
  beaterSpirit: part('Beater’s Drumskin', '🥁', 'Tap it and everything nearby starts running.'),
  huntingHawkOfTheEmperor: part('Imperial Jess', '🦅', 'The strap from its leg, worn smooth by one flight an age.'),
  trophyHallRevenant: part('Trophy Plaque', '🏆', 'Nine ages on a wall. The tally on the back is in its own hand.'),
  snareOfNineSkies: part('Nine-Sky Snare Cord', '🕸️', 'A length of the trap that the ground was the whole time.'),
  gamekeeperImmortal: part('Gamekeeper’s Ledger', '🌿', 'Every beast he stocked, and the names of every poacher.'),
  woundedSkyBoar: part('Old Arrowhead', '🏹', 'The one from an age ago. The boar never forgave it.'),
  theEmperorSFavourite: part('Favourite’s Silk Ribbon', '🎏', 'Tied on by the Emperor himself. It has made the beast unbearable.'),

  // ── The Origin ──────────────────────────────────────────────────────
  echoOfAVenerate: part('Discarded Understanding', '🌀', 'What a Venerate stopped needing on the way past.'),
  firstBeast: part('First Scale', '🐲', 'From before the word for beast. It is not quite any shape.'),
  keeperOfTheOrigin: part('Keeper’s Lamp Oil', '🕯️', 'It has burned since before the sky. A drop is still enough.'),
  unfinishedThought: part('Half a Thought', '💭', 'The Dao began it here and was called away mid-way.'),
  rootOfTheWorldTree: part('World-Root Splinter', '🌳', 'From what the world tree stood in. It is still trying to grow one.'),
  firstFlame: part('Spark Older Than Burning', '🔥', 'It has not decided yet what it is for.'),
  namelessAncestor: part('Blank Ancestral Tablet', '🪔', 'A tablet for a forebear from before anybody had any.'),
  aDaoAncestor: part('Thread of the Dao', '☯️', 'A strand of what the Dao is partly made of. It noticed you first.'),

  // ── The Unspoken Name ───────────────────────────────────────────────
  theWordBeforeWords: part('Unvoiced Syllable', '🔇', 'Not a sound. What a sound would be made out of.'),
  thingThatWasNotMade: part('Unmade Matter', '🌌', 'Everything else was made. This simply is.'),
  silenceOfTheDao: part('Bottled Silence', '⚪', 'The Dao saying nothing, very loudly, in a jar.'),
  witness: part('Witness’s Eyelash', '👀', 'It watched every ascension there has been. It did not blink for any.'),
  lastTribulation: part('Heaven’s Last Bolt', '🌩️', 'Kept up here in case anybody got this far. Somebody has.'),
  hollowOfAGod: part('God-Shaped Absence', '🕳️', 'You can hold it. There is nothing there, and it is very heavy.'),
  ninthHeavenSFloor: part('Floor-Tile of Heaven', '🧱', 'The underside of everything above, prised loose.'),
  theUnspoken: part('Letter of the Unspoken Name', '❔', 'One letter of it. Do not read it aloud.'),

  // ── The Hall of Ruled Daos ──────────────────────────────────────────
  kneelingDaoOfFire: part('Ember of a Kneeling Dao', '🔥', 'It still burns, a little ashamed of how long it knelt.'),
  unruledWind: part('Unruled Gust', '🌬️', 'Bottled with difficulty. It has not accepted the bottle.'),
  alcoveWarden: part('Warden’s Alcove Key', '🗝️', 'It opens the place a Dao is kept, and that is all it opens.'),
  petitioningDao: part('Petition to the Sovereign', '📜', 'A request to the sovereign, still sealed, still hopeful.'),
  crownlessPretender: part('Pretender’s Circlet', '⭕', 'A crown with no jewel, for someone the throne would not have.'),
  theFirstKneeling: part('First Knee-Stone', '🪨', 'Worn into the shape of a knee by the first Dao ever to kneel.'),

  // ── The Throne Steps ────────────────────────────────────────────────
  stepThroneSitter: part('Step-Throne Cushion', '🟥', 'Flattened by an age of somebody refusing to get up.'),
  bannerOfManyDaos: part('Many-Dao Thread', '🧵', 'One thread from the banner, and a dozen Daos still tangled in it.'),
  heraldOfTheStair: part('Stair Herald’s Horn', '📯', 'It knows the name of everyone who ever climbed. Not yours yet.'),
  dethronedSovereign: part('Fallen Sovereign’s Seal', '🔏', 'It still stamps, though nothing it stamps is obeyed.'),
  stairLion: part('Stair Lion’s Mane', '🦁', 'Stone hair, and somehow still proud of itself.'),
  edictWraith: part('Self-Carrying Edict', '📃', 'An order that will carry itself out if you let it go.'),
  courtDragonOfTheSteps: part('Three-Throne Scale', '🐉', 'Warm from three thrones at once.'),
  theSovereignOfTheMiddleStep: part('Middle Step Crown', '👑', 'The crown of whoever decides who goes further.'),

  // ── The Emperor’s Dao Court ─────────────────────────────────────────
  worldDaoSupplicant: part('A World’s Plea', '🌍', 'The weight of a whole world asking for something.'),
  suppressingSeal: part('Suppression Stamp', '🔏', 'Press it on anything and it feels a little flatter.'),
  courtReshaper: part('Reshaper’s Chisel', '🛠️', 'It cuts Daos, not stone, and it is never quite clean.'),
  exiledDao: part('Exile’s Mist', '🌫️', 'It drifts toward a world it may not return to.'),
  imperialExecutionerOfLaws: part('Law-Breaker’s Axe Head', '🪓', 'Notched by every law it has ever ended.'),
  jadeRobedCensor: part('Censor’s Ledger Page', '🧾', 'A record of reshaped Daos, with a space left at the bottom.'),
  throneBoundQilin: part('Judging Qilin’s Horn', '🦄', 'It still knows what you are by the smell of you.'),
  theEmperorOfAHundredWorlds: part('Hundred-World Seal', '🏯', 'A hundred worlds’ Daos answer to whoever holds it.'),

  // ── The Summit Where Roads End ──────────────────────────────────────
  roadSEndGuardian: part('End-of-Road Stone', '🗿', 'Proof that a road stops, which nobody believes until they hold it.'),
  lastMilestone: part('Final Milestone Mark', '🪨', 'It reads zero, and has for a very long time.'),
  pinnacleWind: part('Wind From the Top', '🌪️', 'Nothing has ever been above it, and it shows.'),
  echoOfEveryMaster: part('Every Master’s Word', '🔊', 'All of them, at once, saying the same thing for once.'),
  summitPhoenix: part('Summit Phoenix Plume', '🪶', 'It burns down and grows back while you hold it.'),
  theSupremeAtTheSummit: part('Summit Crown of Every Dao', '⛰️', 'Every road’s end, worn on one head.'),

  // ── The Breach in Heaven ──────────────────────────────────────────
  mendingThunder: part('Stitch of Thunder', '🌩️', 'A single stitch of lightning, still trying to close something.'),
  ruleKeeperOfHeaven: part('Rule-Keeper’s Measure', '📏', 'It measures how far you have strayed from heaven’s law. All the way.'),
  tornDecree: part('Half of a Decree', '📜', 'The half you have says what heaven wanted. The other half said why.'),
  shadeOfTheDefiant: part('Ember of Defiance', '🔥', 'It goes on burning against the wind, out of principle.'),
  celestialHoundOfPursuit: part('Pursuit Hound’s Collar', '🐕', 'Heaven’s mark on a hound that never caught anyone until you.'),
  theHandOfTheHeavenlyDao: part('Finger of the Heavenly Dao', '✋', 'One finger of the hand heaven reaches out with. It still points.'),

  // ── The Sky of Broken Restrictions ────────────────────────────────
  shatteredProhibition: part('Shard of a Prohibition', '🚫', 'Even broken, it forbids you something. You are not sure what.'),
  chainOfHeaven: part('Link of Heaven’s Chain', '⛓️', 'One link, and nothing left for it to bind.'),
  fallenConstellation: part('Fallen Star-Pin', '✨', 'A star that pinned a law to the sky, and fell when the law did.'),
  weightlessMountain: part('Weightless Stone', '🪨', 'It floats an inch above your palm and will not say why.'),
  unboundStorm: part('Unbound Wind-Knot', '🎐', 'A storm tied in a knot that keeps trying to undo itself.'),
  wardenOfTheOldOrder: part('Old Order Badge', '🛡️', 'The badge of a warden whose order is long gone.'),
  freedTribulationBeast: part('Broken Lightning Leash', '🐲', 'The lightning that leashed it, snapped in two.'),
  theLastRestriction: part('Key to the Last Restriction', '🔒', 'It opens the one rule heaven had left.'),

  // ── The Loom of Fate ──────────────────────────────────────────────
  threadSpinner: part('Spun Fate-Silk', '🕸️', 'Fine as breath, and it already knows whose life it belongs to.'),
  karmicShuttle: part('Karmic Shuttle Point', '🪡', 'It has passed through a million lives and kept a little of each.'),
  knotOfDebts: part('Knot of Unpaid Debts', '🪢', 'Untie it and somebody, somewhere, is owed a little less.'),
  fateMoth: part('Fate Moth Wing', '🦋', 'Dusted with the endings of lives.'),
  houndOfTheWeaver: part('Weaver Hound’s Fang', '🐺', 'It bit through a thread once, and a kingdom fell.'),
  unwrittenLife: part('Page of an Unwritten Life', '📄', 'Blank, and somehow still sad.'),
  severingShears: part('Blade of the Severing Shears', '✂️', 'Half of the shears that cut fates. It cuts whatever it is pointed at.'),
  theWeaverOfAllFates: part('The Weaver’s Spindle', '🧶', 'Every fate there is was wound on it once.'),

  // ── The River Outside Time ────────────────────────────────────────
  stoppedHour: part('A Stopped Hour', '⏸️', 'An hour that never ended, kept in a jar.'),
  agelessCarp: part('Ageless Carp Scale', '🐟', 'Older than the first day, and still bright.'),
  clocklessSentinel: part('Clockless Heart-Stone', '🗿', 'It does not beat. There is nothing here to keep time for.'),
  eddyOfYesterdays: part('Bottled Yesterday', '🌀', 'A little of a day that already happened, still swirling.'),
  eternalHeron: part('Eternal Heron Feather', '🪶', 'It never falls, only drifts.'),
  theSovereignOfNoHours: part('Crown of No Hours', '⌛', 'Whoever wears it is never late, because there is no time to be late for.'),

  // ── The Primordial Expanse ────────────────────────────────────────
  unpartedQi: part('Unparted Breath', '🌫️', 'A breath of heaven and earth from before they were two things.'),
  primordialOx: part('Primordial Ox Horn', '🐂', 'It ploughed the first furrow through nothing. The tip is still dusty.'),
  firstfireWisp: part('Coal of the First Fire', '🔥', 'Warm, and older than warmth.'),
  namelessForce: part('A Force With No Name', '🌀', 'It pulls toward something that has not been named yet.'),
  elderOfTheFirstDawn: part('Light of the First Dawn', '🌅', 'A little of the first morning, kept from going out.'),
  theFirstMonarch: part('Seal of the First Monarch', '👑', 'It sealed the forces before heaven, before there was anything else to seal.'),

  // ── The Clay of Unmade Realms ─────────────────────────────────────
  halfMadeRealm: part('Shard of a Half-Made Realm', '🏺', 'A hill and part of a cloud, fired hard.'),
  clayGolemOfTheMakers: part('Makers’ Clay', '🗿', 'Clay realms are made of. It takes your thumbprint and keeps it.'),
  kilnSpirit: part('Kiln Ember', '♨️', 'Hot enough to fire a world.'),
  discardedSky: part('Scrap of a Discarded Sky', '☁️', 'Blue on one side, and on the other the night it was meant to have.'),
  shapingHand: part('Shaper’s Fingerbone', '✋', 'It shaped realms. It still tries to shape whatever it touches.'),
  mouldOfAThousandWorlds: part('Mould-Shard of a Thousand Worlds', '🫙', 'The shape of a world, pressed into clay.'),
  glazeSerpent: part('Glaze Serpent Scale', '🐍', 'The last bright layer of a realm, on a snake.'),
  thePotterOfRealms: part('The Potter’s Wheel-Pin', '⚱️', 'A thousand realms turned on it.'),

  // ── The Sea of Chaos ──────────────────────────────────────────────
  chaosTide: part('Bottled Chaos', '🌊', 'A little of the sea universes are drawn from. Do not shake it.'),
  broodOfTaotie: part('Taotie Milk Tooth', '👹', 'Shed young, and still hungry.'),
  wingedQiongqi: part('Qiongqi Pinion', '🐅', 'A tiger’s feather. It rewards the wrong people, if you let it.'),
  unrulyTaowu: part('Taowu Tusk', '🐗', 'It would not be taught anything, and it would not be broken either.'),
  murkLeviathan: part('Murk Leviathan Baleen', '🐋', 'It strained universes out of the chaos like krill.'),
  sparkOfUnformedLaw: part('Spark of an Unformed Law', '⚡', 'A law of no universe yet, flickering between two answers.'),
  drownedUniverse: part('Pearl of a Drowned Universe', '🫧', 'A whole universe that sank, rolled small and smooth.'),
  theFacelessDeep: part('Faceless Shell', '🥚', 'A piece of the shell of the deep. It has no face on either side.'),

  // ── The Womb of Universes ─────────────────────────────────────────
  unbornUniverse: part('Heartbeat of an Unborn Universe', '🌌', 'Faint, quick, and very far away.'),
  midwifeOfWorlds: part('Midwife’s Thread', '🤲', 'It tied off the first breath of a universe.'),
  chaosWyrm: part('Chaos Wyrm Coil-Scale', '🐉', 'Still warm from the universes it wrapped round.'),
  primevalEggGuard: part('Egg-Guard’s Shield Plate', '🛡️', 'It has stood between one egg and everything else since before the first.'),
  dreamOfAFirstStar: part('Dreamt Starlight', '⭐', 'Light from a star that has only been dreamt of. It bites.'),
  theChaosSovereignWhoWaits: part('The Waiting Sovereign’s Summons', '🌀', 'It calls chaos to whoever holds it, and chaos comes.'),

  // ── The Lawgiver's Reach ──────────────────────────────────────────
  freshSetLaw: part('Wet Ink of a Law', '⚖️', 'A law still drying. It smudges onto whatever touches it.'),
  chaosBull: part('Chaos Bull Horn', '🐃', 'It has broken through a hundred laws and kept a splinter of each.'),
  lawlessWisp: part('Uncaught Scrap of Chaos', '💨', 'No law has caught it yet, and you have only nearly.'),
  heraldOfDecrees: part('Horn of Decrees', '📯', 'Blow it and somebody, somewhere, has to obey something.'),
  judgeOfTheUnformed: part('Judge’s Unblinking Eye', '👁️', 'It still judges, though it no longer has anyone to judge with it.'),
  theLawgiverOfChaos: part('The Lawgiver’s Seal', '📜', 'It sealed the first laws in chaos. They still hold where it pressed.'),

  // ── The Edge of Chaos ─────────────────────────────────────────────
  frayingChaos: part('Thread of Fraying Chaos', '🌪️', 'Pull it and a little more of the edge comes away.'),
  edgeWalker: part('Edge-Walker’s Sandal', '🚶', 'Worn down on one side only: the side away from the edge.'),
  shorelineColossus: part('Shoreline Stone', '🏔️', 'A stone from where chaos stops. Nothing goes past it.'),
  lastRipple: part('The Last Ripple, Caught', '🫗', 'It is still spreading, very slowly, in your hand.'),
  unmadeWyvern: part('Half a Wyvern Wing', '🐲', 'The other half went over the edge.'),
  sentinelOfBothSides: part('Two-Faced Sentinel Badge', '🛡️', 'It faces both ways and trusts neither.'),
  chaosEaterMoth: part('Chaos-Eater Wing Dust', '🦋', 'It ate the edge of chaos. A little of the edge is in it still.'),
  theWardenAtTheEdge: part('Key to the Edge of Chaos', '🗝️', 'It opens the edge of everything. Be careful which way.'),

  // ── Past the Edge ─────────────────────────────────────────────────
  preformlessThing: part('Shapeless Remnant', '⚪', 'It has no shape, and you are fairly sure it had several.'),
  originHound: part('Origin Hound’s Nose', '🐾', 'It still finds where things began.'),
  seedOfALaw: part('Unsprouted Law-Seed', '🌱', 'Plant it and something will have to obey it.'),
  firstEcho: part('Shard of the First Echo', '🔔', 'Hold it to your ear and hear the first sound there ever was.'),
  unbegunTitan: part('Titan’s Unbegun Heart', '🦣', 'It never beat. It was waiting its turn.'),
  dawnBeforeLight: part('The Dark Before Dawn', '🌄', 'A little of the dark that came before the first light, kept.'),
  rootOfChaos: part('Root-Tip of Chaos', '🌳', 'The root the sea of chaos grows from, a finger’s length of it.'),
  theOneWhoSteppedPast: part('Footprint from Past the Edge', '👣', 'A footprint pressed into nothing, from the far side of chaos.'),

  // ── The Spring of Origin ──────────────────────────────────────────
  wellSpirit: part('Drop of the Well-Spirit', '⛲', 'One drop of something that drank from the origin until it was made of it.'),
  originCrane: part('Origin Crane Plume', '🕊️', 'From a crane that stood in the spring before there were legs.'),
  firstSpringSerpent: part('First-Spring Serpent Scale', '🐍', 'Wet from the first spring, and it never dries.'),
  keeperOfBeginnings: part('Page of Beginnings', '📖', 'A page from the book every beginning is written in. Yours is not on it.'),
  newbornLaw: part('Newborn Law, Unobeyed', '🌟', 'A law that has never once been kept. It is getting impatient.'),
  theWellkeeperOfOrigin: part('The Wellkeeper’s Cup', '🪣', 'The cup it would never let anyone drink from. It is empty, and never quite.'),

  // ── The Library of First Principles ───────────────────────────────
  rewrittenPrinciple: part('Torn Page of a Principle', '📝', 'Two versions of the same principle, one written over the other.'),
  marginWyrm: part('Margin Wyrm Scale', '🦎', 'Covered in tiny notes it has eaten and not digested.'),
  inkOfFirstThings: part('Drop of First Ink', '🖋️', 'The ink the first principles were written in. It is still wet.'),
  librarianOfOrigins: part('Librarian’s Catalogue Card', '📚', 'It lists where everything is kept, and has you down as missing.'),
  struckOutLaw: part('Struck-Out Line', '❌', 'A line crossed out of the world. It can still be read, just.'),
  theAuthorOfPrinciples: part('The Author’s Pen', '✒️', 'It wrote the principles the world runs on. It is out of ink, nearly.'),

  // ── The Second Dawn ───────────────────────────────────────────────
  undecidedBeast: part('Undecided Pelt', '🐆', 'Spotted, then striped, then neither.'),
  twinSunbird: part('Twin Sunbird Feather', '🌞', 'Warm on both sides.'),
  upwardRain: part('A Drop That Falls Up', '🌧️', 'Let go of it and it rises out of your hand.'),
  newbornMountain: part('Newborn Mountain Stone', '🗻', 'A stone from a mountain on its first day. It still smells new.'),
  heraldOfTheSecondWorld: part('Second World’s Proclamation', '📣', 'It announces a universe to anyone who unrolls it.'),
  mirrorOfTheFirst: part('Shard of the Mirror of the First', '🪞', 'It shows the first universe, small and far away.'),
  dawnwingMoth: part('Dawnwing Scale', '🪽', 'It glows like the first morning of a world.'),
  theFirstbornOfTheSecondWorld: part('The Firstborn’s Crown of Dawn', '🌠', 'Worn by the first thing a universe made.'),

  // ── The Field of Unmaking ─────────────────────────────────────────
  unmadeShape: part('Corner of an Unmade Shape', '🔺', 'It was part of how a world once looked.'),
  hammerOfRemaking: part('Remaking Hammer-Head', '🔨', 'It unmade a world once, so it could be made again.'),
  pileOfOldEpochs: part('Fossil of an Old Epoch', '🗃️', 'A whole age, pressed flat.'),
  shardOfAFormerSky: part('Piece of a Former Sky', '🔷', 'Blue, but not a blue anybody uses any more.'),
  regretOfAMaker: part('A Maker’s Regret, Kept', '🕯️', 'It burns low and steady and does not go out.'),
  seamStitcher: part('Stitcher’s Needle', '🧷', 'It stitched worlds back together, badly but faithfully.'),
  kilnOfRemaking: part('Remaking Kiln Brick', '🌋', 'Worlds went through it and came out different.'),
  theUnmaker: part('The Unmaker’s Empty Hand', '🕳️', 'It took worlds apart. It is open, and holding nothing.'),

  // ── The Forge of Genesis ──────────────────────────────────────────
  genesisSmith: part('Genesis Smith’s Apron', '🔥', 'Scorched by the striking of universes.'),
  wildGenesisSpark: part('Spark That Never Landed', '✴️', 'It was struck off a universe and is still looking for somewhere to fall.'),
  anvilGuardian: part('Shard of the Anvil of Genesis', '🛡️', 'A chip off the anvil universes are struck on.'),
  bellowsOfCreation: part('Breath of the Bellows', '🌬️', 'One breath of the bellows that fans the forge of genesis.'),
  quenchOfWorlds: part('Quenching Water of Worlds', '💦', 'New universes were cooled in it. It is still warm.'),
  theSmithOfTheFirstUniverse: part('Tongs of the First Smith', '⚒️', 'They held the first universe while it was struck.'),

  // ── The Rooms Beyond Space ────────────────────────────────────────
  doorlessRoom: part('Corner of a Doorless Room', '🚪', 'Hold it and you feel shut in, wherever you are.'),
  causelessEffect: part('Spark Without a Cause', '💥', 'It is going off for no reason, and will go on doing it.'),
  spacelessGiant: part('Spaceless Giant’s Knuckle', '🦍', 'It takes up no room at all, and weighs a great deal.'),
  timelessHound: part('Timeless Hound Fang', '🐕', 'It has already bitten you, or is about to. Hard to say.'),
  thresholdKeeper: part('Threshold Keeper’s Bell', '🛎️', 'Ring it, and something asks you the last question.'),
  theBoundlessWalker: part('Boundless Walker’s Footprint', '♾️', 'A footprint with no edge, from a road with no end.'),

  // ── The Gap Between Universes ─────────────────────────────────────
  crossingFerryman: part('Ferryman’s Toll Coin', '⛵', 'It pays one crossing between universes. Only one.'),
  strayStar: part('Stray Starlight', '💫', 'Light from a star that lost its universe.'),
  borderWyrm: part('Border Wyrm Scale', '🦕', 'One side faces one universe, the other another.'),
  lostTraveller: part('Lost Traveller’s Map', '🧳', 'A map of a universe nobody can find any more.'),
  echoOfAnotherWorld: part('Echo From Another World', '🌐', 'A sound from somewhere else, still going.'),
  gapwing: part('Gapwing Membrane', '🦇', 'Thin enough to see another universe through.'),
  universeEaterLarva: part('Larva’s Shed Skin', '🪱', 'It shed this after a universe or two.'),
  theKeeperOfTheCrossing: part('The Keeper’s Anchor-Chain', '⚓', 'It held the crossing between universes still.'),

  // ── The Hall of Past Lives ────────────────────────────────────────
  forgottenSelf: part('A Self You Forgot', '👥', 'It is yours. You do not remember it at all.'),
  ancestralGhost: part('Ancestral Tablet', '👻', 'A name on it is still faintly warm.'),
  lifeLongGrudge: part('Edge of an Old Grudge', '🗡️', 'Kept sharp through a whole life and into the next.'),
  wheelGuardian: part('Spoke of the Wheel of Lives', '☸️', 'One spoke of the wheel every life turns on.'),
  memoryOfADeath: part('Pressed Flower of a Death', '🥀', 'How a life ended, kept between pages.'),
  rebornHero: part('Reborn Hero’s Banner', '⚔️', 'It flew in a war that is still being fought, life after life.'),
  unfinishedVow: part('Bead of an Unkept Vow', '📿', 'It is waiting to be kept.'),
  theFirstOfYourLives: part('Ash of Your First Life', '🌑', 'All that is left of the first life you lived. It is warm.'),

  // ── The Unwritten Page ────────────────────────────────────────────
  livingInk: part('Drop of Living Ink', '✍️', 'It wants to write something, and it knows what.'),
  erasedName: part('Ghost of an Erased Name', '📛', 'A name rubbed out, still showing through.'),
  marginOfTheDao: part('Folded Margin of the Dao', '📃', 'The edge of the last page, folded very small.'),
  wordlessBeast: part('Wordless Beast’s Mane', '🦁', 'From a beast nobody has dared to name.'),
  finalStroke: part('The Final Stroke, Unfinished', '〰️', 'Half a stroke of a character no one finished writing.'),
  theNameless: part('A Piece of the Nameless', '⬛', 'It has no name. Nor, now that you hold it, does your hand.'),

  // ── The Gaps Between ───────────────────────────────────
  seamCrawler: part('Seam Thread', '🧵', 'Pulled from the join between two universes. Neither of them has noticed yet.'),
  starlessPike: part('Lightless Tooth', '🦷', 'It casts no shine in any light you have.'),
  stillbornWorld: part('Unstarted Core', '🌑', 'The middle of a world that never began, still waiting to be told.'),
  hollowTide: part('Bottle of Nothing Tide', '🍶', 'Sealed at the turn. The bottle is lighter when the tide is out.'),
  roadlessWanderer: part('Worn-Through Sandal', '🩴', 'It walked further than there was road, and the sole gave up first.'),
  keeperOfTheLastGap: part('Key to Nothing', '🗝️', 'It opens the last gap, which has no door, and no other side worth seeing.'),

  // ── The Abyss Under the Origin ─────────────────────────
  undertowOfBeing: part('Coil of Undertow', '🌀', 'Hold it loosely. It is still pulling.'),
  firstHunger: part('First Tooth', '🦷', 'The first thing in all existence that was ever for biting.'),
  worldBottomfeeder: part('Sifting Claw', '🦀', 'Worn smooth on dead universes, and it has a little of each on it.'),
  paleAbyssal: part('Unlit Eye', '👁️', 'It has never seen anything. It knows you anyway.'),
  pactBroker: part('Unsigned Pact', '📜', 'It is blank, and it has your name on it.'),
  theDepthThatLooksBack: part('Shard of the Depth', '⚫', 'A piece of the dark from under everything. It looks back from your palm.'),

  // ── Where the Rules Came Undone ────────────────────────
  upwardStone: part('Risen Pebble', '🪨', 'Tie it down, or you will not have it long.'),
  twoWayArrow: part('Backward Fletching', '🪶', 'It flies point last, and it arrives first.'),
  slippedChain: part('Open Link', '🔗', 'It will close around nothing. That is what it was forged not to do.'),
  unruledFlame: part('Rule-Eaten Ember', '🔥', 'It burns the wrong way round, and it is cold to touch.'),
  uncountedCat: part('Tuft of the Uncounted', '🐾', 'There may be some more of this in your pack. There may be less.'),
  theLastBinding: part('Last Knot', '🪢', 'The only thing here that still holds. It holds very hard.'),

  // ── The Maker’s Workshop ───────────────────────────────
  trialPiece: part('Practice Fragment', '🧩', 'A corner of something that was not good enough. It is better than most finished things.'),
  discardedSun: part('Slag of a Sun', '🌞', 'What is left in the pan when a sun does not come out right.'),
  livingClay: part('Lump of Willing Clay', '🏺', 'It shifts a little in the hand, hoping to be told what it is.'),
  handOfTheMaker: part('Maker’s Fingernail', '💅', 'Pared off some age ago. There is still a little world under it.'),
  mouldOfABeast: part('Shard of the Mould', '🫙', 'The inside of it is the outside of something with far too many teeth.'),
  theFirstAttempt: part('Crack of the First Attempt', '🗿', 'The flaw in the first thing ever made. Everything since has had it too.'),

  // ── The Struck-Out Pages ───────────────────────────────
  struckOutHero: part('Struck-Out Name', '📛', 'You can still read it through the line, if you try. Nobody tries.'),
  crossedOutEnding: part('Last Line, Deleted', '🔚', 'It reads very well. That is what is frightening about it.'),
  spreadingBlot: part('Dried Blot', '💧', 'It has stopped spreading, as long as you keep it dry.'),
  unlivedDay: part('Page of an Unlived Day', '📅', 'Nothing happened on it, in great detail.'),
  handlessScribe: part('Scribe’s Quill', '🪶', 'It keeps on writing, a little, when nobody is holding it.'),
  theLastCorrection: part('Red Nib', '✒️', 'It has corrected a great deal. It would like to see your work.'),

  // ── The Hour That Stays ────────────────────────────────
  seatedSage: part('Worn Sitting Mat', '🧘', 'The shape in it is deep enough to fall into.'),
  unfallingLeaf: part('Edge of a Leaf', '🍂', 'It hangs where you let it go. It cuts what passes under it.'),
  wornMountain: part('Last Grain of a Mountain', '⛰️', 'Everything else of it went a long time ago. This much is staying.'),
  lastCandle: part('Flame That Stays', '🕯️', 'It needs no wax and wants no wind, and it will not go out for you either.'),
  houndOfTheSameHour: part('Same Hour’s Collar', '⌛', 'It buckles on at the moment it always has.'),
  theOneWhoStayed: part('Place Kept for You', '🪑', 'It is only a seat. It has been held a very long time, and it is your size.'),
};

/** The item a monster's part is, when it has one. */
export const partId = (monsterId: string) => `part_${monsterId}`;
