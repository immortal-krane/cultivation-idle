import type { DaoId } from './daos';

/**
 * What a Dao adds at Unity (the owner, 2026-11-06): one named effect, a new mechanic and not a bigger
 * number. And what a fused Dao adds to its two parents, whose abilities it holds with no slot of its own.
 * The working is at the moment each one happens, in the system it belongs to.
 */
export interface UnityEffect {
  name: string;
  says: string;
}

export const DAO_UNITY: Record<DaoId, UnityEffect> = {
  // Elemental: combat
  fire: { name: 'Wildfire', says: 'Your burns pass to the next foe when this one falls.' },
  water: { name: 'Returning Tide', says: 'What Flow Around takes from the first hit of each foe goes back at it.' },
  earth: { name: 'The Mountain Answers', says: 'While Rooted, your plain strikes add 0.25% of your health as damage.' },
  metal: { name: 'Sundering', says: 'Each blow wears the foe\'s defence down a little more, as far as 30%.' },
  lightning: { name: 'Chain Without End', says: 'A Forked Strike can fork again, with a one in three chance each time.' },
  ice: { name: 'The Frozen Moment', says: 'When Slowing Cold is full, the foe freezes for a moment, once a foe.' },
  mist: { name: 'Vanish', says: 'After a hit misses through Half-There, your next plain strike is a sure crit.' },
  crystal: { name: 'The Flaw Found', says: 'Blows on a foe\'s weakness also ignore a quarter of its armour.' },
  darkness: { name: 'Unseen', says: 'Your first strike against each foe also stuns it for 2 seconds.' },
  // Elemental: utility
  wood: { name: 'Forest Memory', says: 'A plot that grows back by Regrowth starts half grown.' },
  wind: { name: 'Walking on Wind', says: 'A road of a day or less is no time at all.' },
  snow: { name: 'No Trace', says: 'You always feel an ambush on the road before it springs.' },
  cloud: { name: 'The Cloud Sea', says: 'A 10% chance that what a kill drops comes twice.' },
  rain: { name: 'Monsoon', says: 'Every crop you bring in waters the rest: each grows on by a tenth of the time that crop took, up to a tenth of its own.' },
  stone: { name: 'Unmoved', says: 'Breaking a seclusion term early no longer costs Dao Heart.' },
  sand: { name: 'The Whole Desert', says: 'The ground gives up what only grows where you stand twice as often.' },
  magma: { name: 'The Earth\'s Heart', says: 'Your first rune of each day costs no spirit stones.' },
  light: { name: 'Nothing Hidden', says: 'Each kill brings a treasure lead on twice as far.' },
  // Conceptual: combat
  life: { name: 'Second Breath', says: 'When the door holds open, your qi refills as well.' },
  death: { name: 'The Reaper', says: 'A foe below 8% of its health falls at once. Not a boss.' },
  karma: { name: 'The Debt Paid', says: 'What you return to a boss is doubled.' },
  balance: { name: 'The Still Point', says: 'While your health and qi are within a tenth of each other, plain strikes do 10% more.' },
  chaos: { name: 'Two at Once', says: 'Before the Places gives two of its effects together.' },
  illusion: { name: 'The Mirror Strikes', says: 'When the image breaks, it strikes the foe for your attack.' },
  // Conceptual: utility
  creation: { name: 'The Unprecedented', says: 'When a craft comes out higher, a quarter of the time it comes out two grades higher.' },
  destruction: { name: 'Ashes to Runes', says: 'A 20% chance that gear you sell leaves a Refining Stone.' },
  fate: { name: 'The Weaver', says: 'Luck checks in opportunities count 10 more luck.' },
  fortune: { name: 'Windfall', says: 'A 10% chance that an opportunity brings another with it.' },
  order: { name: 'Clockwork', says: 'While your queue runs, 5% of its crafts use no materials.' },
  truth: { name: 'Unveiled', says: 'Searching a chamber in a secret realm always finds what is there.' },
  dream: { name: 'Lucid', says: 'While you are away, now and then an epiphany comes to the Dao you know best.' },
  wisdom: { name: 'The Lesson Returned', says: 'Teaching a disciple no longer costs you comprehension or qi.' },
  emotion: { name: 'Heart to Heart', says: 'Each level of your bond adds 0.5% cultivation speed.' },
  desire: { name: 'The Coveted', says: 'One rival walks away from every lot before the bidding starts.' },
  freedom: { name: 'Unbound', says: 'Your job beside runs on the road and behind a sealed door as well.' },
  oblivion: { name: 'Forgetting', says: 'A failed Dao breakthrough brings no Dao Confusion.' },
  eternity: { name: 'Without End', says: 'While you are away, what pills give you waits: it does not run down, and does not work until you are back.' },
  samsara: { name: 'Turning Again', says: 'A life that ends pays 10% more Dao Imprints.' },
  // Cosmological: combat
  primordial: { name: 'Before Names', says: 'An element that yields to the foe\'s no longer weakens your blow.' },
  infinity: { name: 'No Last Number', says: 'Your burns and venom ignore all armour.' },
  yang: { name: 'The Inexhaustible', says: 'Every fifth technique costs no qi.' },
  taiji: { name: 'The Turning', says: 'Below 30% health, your qi pours into your body, once every five minutes of fighting.' },
  gravity: { name: 'The Long Fall', says: 'Every foe attacks 10% slower.' },
  tribulation: { name: 'Thunder Within', says: 'Your plain strikes sometimes call down the storm you kept, for more the more bolts you took.' },
  // Cosmological: utility
  heaven: { name: 'The Mandate', says: 'Each bolt you survive gives twice the Lightning Refinement: +1% max vitality instead of +0.5%.' },
  origin: { name: 'First Breath', says: 'A new life has one more reroll of its spirit root.' },
  time: { name: 'Lord of the River', says: 'Once per hour of fighting, a foe stops acting for 3 seconds.' },
  space: { name: 'Folded', says: 'Teleporting somewhere you have never been costs no more than anywhere else.' },
  spacetime: { name: 'Both Banks', says: 'River and Banks can be used twice a day.' },
  void: { name: 'At Home in It', says: 'You can step into a Void Rift however hurt you are.' },
  yin: { name: 'Still Water', says: 'A failed breakthrough is half as likely to turn into a qi deviation.' },
  sun: { name: 'High Noon', says: 'Lights Every Other holds until 6 in the evening.' },
  moon: { name: 'The Full Moon', says: 'On the nights around a real full moon, Rules the Tides is doubled.' },
  star: { name: 'The Falling Star', says: 'A Star Fragment comes to you each day.' },
  constellation: { name: 'Fixed Stars', says: 'Your first reading of the stars each day costs no threads.' },
  celestialCycle: { name: 'The Turning Year', says: 'No hour or season takes anything from your gathering.' },
  world: { name: 'The World\'s Heart', says: 'Each epoch asks for one fewer offering, never below one.' },
  astral: { name: 'Beyond the Body', says: 'Your soul is nurtured at a quarter of its pace whatever you are doing.' },
  // Specialized: combat
  sword: { name: 'One Sword Breaks All Laws', says: 'A technique cast at full sword intent ignores a quarter of the foe\'s armour.' },
  saber: { name: 'One Cut', says: 'All the Weight doubles again on a foe below half its health.' },
  spear: { name: 'Through and Through', says: 'A strike that ignores armour also does 5% of the foe\'s health, up to half your attack.' },
  bow: { name: 'The Second Arrow', says: 'Your first strike against each foe is loosed twice.' },
  staff: { name: 'The Firm Answer', says: 'A Firm Stand also stuns the foe for a second and a half.' },
  fist: { name: 'The Empty Hand', says: '+15% attack speed while your hand is empty or holds a fist weapon.' },
  whip: { name: 'No Line to Block', says: 'Your plain strikes cannot miss.' },
  fan: { name: 'The Wind Sent Back', says: 'A blow that misses you sends the air back at the foe for a quarter of your attack.' },
  palm: { name: 'The Inner Wound', says: 'Every tenth blow bursts inside the foe for your whole attack.' },
  shield: { name: 'The Wall', says: 'While a beast or puppet fights beside you, it takes half the first hit from each foe for you, at most once every 12 seconds.' },
  poison: { name: 'Blood Rot', says: 'A foe with How Little\'s venom full hits 15% softer.' },
  soul: { name: 'Soul Flame', says: 'Your soul blows give back 1% of your qi.' },
  blood: { name: 'The River Turned', says: 'Below half health, your lifesteal is doubled.' },
  music: { name: 'The Chorus', says: 'Every 30 seconds, your beasts and puppets strike again at once.' },
  painting: { name: 'Living Ink', says: 'While the painted beast is beside you, you take 10% less.' },
  // Specialized: utility
  alchemy: { name: 'The Clean Pill', says: 'A batch of pills is never spoiled.' },
  forging: { name: 'Unbroken', says: 'A failed rune never loses a level.' },
  formation: { name: 'Laid in Advance', says: 'On any path, a small array greets each new foe for half your attack.' },
  talisman: { name: 'The Living Script', says: 'An Escape Talisman saves you and is not used up.' },
  medicine: { name: 'The Open Body', says: 'Your body stops answering a pill half as fast.' },
  beastTaming: { name: 'The Pack', says: 'Your beasts can grow 10 levels past your Beast Taming, and the Blood Jiao and the Yin-Yang Koi bond with you whatever your karma or root.' },
  puppet: { name: 'The Self-Moving', says: 'A puppet can fight beside you however small your workshop.' },
  gu: { name: 'The Queen', says: 'An unfed Gu goes dormant and never dies.' },
  strength: { name: 'The Unbroken Vessel', says: 'A failed tempering trial leaves no injury.' },
  calligraphy: { name: 'The Word Made Flesh', says: 'Each cast counts twice toward a technique\'s mastery.' },
  cooking: { name: 'The Feast', says: 'A meal heals its own amount and a tenth of your health, up to your full health.' },
};

/** What each fused Dao adds to the two it holds. */
export const FUSED_EFFECTS: Record<string, UnityEffect> = {
  heavenSplitting: { name: 'The Sky Divided', says: 'Every 8 seconds, a crit splits the air: half as much again as a second blow.' },
  myriadBlades: { name: 'The Falling Blades', says: 'Every eighth plain strike brings a volley down on the foe for three times your attack.' },
  immovableMountain: { name: 'The Summit', says: 'While Rooted, no hit takes more than a quarter of your health.' },
  burningBlood: { name: 'Blood on Fire', says: 'The less health you have, the stronger the burns you set.' },
  endlessSpring: { name: 'The Full Spring', says: 'At full health, the next hit is halved.' },
  ashRebirth: { name: 'From the Ash', says: 'Every 2 minutes of fighting, a fatal blow burns you to ash and you rise at a quarter of your health.' },
  yinYang: { name: 'Fire Under Water', says: 'A foe with your burns on it hits 15% softer.' },
  coldMoon: { name: 'The Cold Edge', says: 'A crit lowers the foe\'s defence by a fifth for 5 seconds.' },
  goldAndStone: { name: 'The Rich Seam', says: 'A 5% chance that mining also turns up a Refining Stone.' },
  tribulationFire: { name: 'Heaven\'s Own Fire', says: 'Each new foe starts burning, the more for each bolt you took in your last storm.' },
  thunderSpear: { name: 'Before the Guard Rises', says: 'A crit stuns the foe for half a second, at most once every 6 seconds.' },
  boundlessSea: { name: 'The Deep Reserve', says: 'Below a quarter of your qi, it regenerates twice as fast in a fight.' },
  myriadGrowth: { name: 'Everything Returns', says: 'A harvested plot has a further 25% chance to grow back by itself.' },
};
