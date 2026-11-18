import { MONSTER_PARTS, partId } from './monsterParts';
import { REALMS } from './realms';
import type { BaseElement, DamageType, ItemDef, MonsterDef, RegionDef } from './types';

/**
 * Enemies and places for the ranks above Core Formation.
 *
 * Monsters stopped at realm 4. The ladder now runs to eighteen, so thirteen ranks had techniques,
 * stat curves and tribulations and nothing whatsoever to fight — you could cultivate into the
 * immortal world and find it empty.
 *
 * The first pass gave each of those ranks one place and two things in it, which fixed "empty" and
 * left "thin": a cultivator spends thirty hours or more on a single stage up here, and two enemies
 * is not a place, it is a wall with two posters on it. Measured against the early ranks, which have
 * seven to thirteen, the upper world now runs a chain of fourteen regions — every rank is the top
 * of one and the bottom of the next — so each rank has roughly eight things in it, and walking up
 * changes what you are looking at rather than just what the numbers say.
 *
 * Realm 4 is in here for a different reason. It had three monsters and all three were bosses: a
 * whole rank with nothing ordinary to fight. The Sundered Monastery is the ground floor of this
 * chain and fixes that.
 *
 * Stats are DERIVED FROM THE PLAYER'S OWN CURVE rather than invented, for the same reason the
 * realms above Void Refinement were: thirty hand-picked numbers is thirty chances to put a wall or
 * a pushover in the middle of the ladder, and a ratio can be tested where a magic number can only
 * be squinted at. Measured from the monsters that already exist, a rank-appropriate enemy carries
 * roughly six times the player's vitality and hits for about their own attack; a boss carries
 * twenty times and hits half again as hard.
 */

export interface Blueprint {
  name: string;
  icon: string;
  element: BaseElement | null;
  damageType: DamageType;
  /** Tougher or flimsier than the rank's baseline. */
  bulk?: number;
  /** Harder or softer hitting than the rank's baseline. */
  bite?: number;
  boss?: boolean;
  /**
   * A boss that keeps the lower of the region's two ranks. Past the Nameless One two regions share each
   * pair of ranks and both bosses sat at the top, so Void Walker, Unbound Existence and The Unwritten had
   * no lord of their own (roadmap stage 47); one boss of each pair now holds the lower rank.
   */
  lower?: boolean;
  description: string;
}

interface HighRegion {
  id: string;
  name: string;
  /** The ranks this place belongs to. */
  realms: [number, number];
  qiDensity: number;
  description: string;
  denizens: Blueprint[];
}

/** What a monster of a rank is worth, relative to a cultivator standing at that rank. */
const VS_PLAYER = { hp: 6, attack: 1, accuracy: 0.9, evasion: 0.85, defense: 0.9 };
const BOSS = { hp: 3.4, attack: 1.5, accuracy: 1.15, evasion: 1.1, defense: 1.3 };

/**
 * The chain. Each place spans two ranks and overlaps its neighbours by one, so every rank from
 * Nascent Soul to Dao Ancestor is the bottom of one region and the top of another. That overlap is
 * what makes the density even without hand-counting it.
 */
const REGIONS_HIGH: HighRegion[] = [
  {
    id: 'sunderedMonastery',
    name: 'The Sundered Monastery',
    realms: [4, 5],
    qiDensity: 2.2,
    description: 'A mountain cloister split down the middle by something that came through it on its way somewhere else. The bells still ring on the hour.',
    denizens: [
      { name: 'Ash Monk', icon: '🧘', element: 'fire', damageType: 'physical', description: 'He finished his meditation. Nobody told him the hall had burned down around him.' },
      { name: 'Bell-Broken Novice', icon: '🔔', element: 'metal', damageType: 'qi', bulk: 0.8, description: 'She rang the alarm until the bell cracked, and has not stopped since.' },
      { name: 'Kneeling Statue', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'Four hundred years in the posture of prayer, and it objects to being disturbed.' },
      { name: 'Sutra Moth', icon: '🦋', element: 'wood', damageType: 'soul', bulk: 0.7, bite: 1.2, description: 'It ate the scriptures. What it learned from them is the problem.' },
      { name: 'Cloister Serpent', icon: '🐍', element: 'water', damageType: 'physical', description: 'It lives in the flooded lower halls and is the only thing down there thriving.' },
      { name: 'Incense Wraith', icon: '🕯️', element: null, damageType: 'soul', bite: 1.2, description: 'Smoke that has been prayed through too many times to disperse.' },
      { name: 'Gate Lion of Stone', icon: '🦁', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'One of a pair. Nobody has ever found the other one.' },
      { name: 'The Last Abbot', icon: '📿', element: null, damageType: 'soul', boss: true, bulk: 1.2, description: 'He stayed behind to hold the doors. The doors are gone and he is still holding.' },
    ],
  },
  {
    id: 'severedSky',
    name: 'The Severed Sky',
    realms: [5, 6],
    qiDensity: 2.6,
    description: 'Where a war between Spirit Severing cultivators tore the sky and it never closed. Things fall out of the gap.',
    denizens: [
      { name: 'Skysundered Roc', icon: '🦅', element: 'wood', damageType: 'physical', bite: 1.2, bulk: 0.8, description: 'It nests in the wound and considers the sky its own.' },
      { name: 'Severing Wraith', icon: '👤', element: 'water', damageType: 'soul', bulk: 0.7, description: 'What is left of a cultivator who severed the wrong thing.' },
      { name: 'Rift Serpent', icon: '🐉', element: 'metal', damageType: 'physical', bulk: 1.3, description: 'It swims through the tear the way a fish swims through a net.' },
      { name: 'Gale Remnant', icon: '🌬️', element: 'wood', damageType: 'qi', bulk: 0.7, description: 'The wind that tore the sky, still circling the hole it made.' },
      { name: 'Skyfall Scavenger', icon: '🪶', element: 'metal', damageType: 'physical', description: 'It eats whatever drops through, and it has never once been hungry.' },
      { name: 'Cloud-Drowned Corpse', icon: '☁️', element: 'water', damageType: 'soul', bulk: 1.1, description: 'They fell upward. It took a long time and they were awake for all of it.' },
      { name: 'Tear-Tender', icon: '🧵', element: null, damageType: 'qi', bite: 1.3, description: 'Something is trying to sew the sky shut and does not care to be interrupted.' },
      { name: 'Heaven-Torn Colossus', icon: '🗿', element: 'earth', damageType: 'physical', boss: true, bulk: 1.2, description: 'A piece of the old sky that learned to stand up.' },
    ],
  },
  {
    id: 'voidMargin',
    name: 'The Void Margin',
    realms: [6, 7],
    qiDensity: 3.1,
    description: 'The edge of the world, where the map stops being wrong and starts being blank. Nothing here has a name it was given.',
    denizens: [
      { name: 'Hollow Walker', icon: '🕳️', element: null, damageType: 'soul', bulk: 0.8, description: 'It walks as though it remembers having somewhere to be.' },
      { name: 'Void Lamprey', icon: '🪱', element: 'water', damageType: 'qi', bite: 1.3, bulk: 0.7, description: 'It does not eat flesh. It eats the qi that was keeping the flesh going.' },
      { name: 'Unwritten Beast', icon: '🌑', element: null, damageType: 'physical', bulk: 1.4, description: 'Nobody has recorded one. The ones who saw it had nothing left to write with.' },
      { name: 'Edge-Crawler', icon: '🦂', element: 'earth', damageType: 'physical', bulk: 1.2, description: 'It walks the boundary the way an ant walks the rim of a table.' },
      { name: 'Forgotten Sword Spirit', icon: '🗡️', element: 'metal', damageType: 'qi', bite: 1.4, bulk: 0.7, description: 'Its cultivator appears in no record anywhere. It is still looking for him.' },
      { name: 'Blank Page', icon: '📄', element: null, damageType: 'soul', bite: 1.2, description: 'What the map shows for this place, standing up.' },
      { name: 'Namewind', icon: '🌫️', element: 'wood', damageType: 'qi', bulk: 0.9, description: 'It takes what you were called. People come back and answer to nothing.' },
      { name: 'The Margin Itself', icon: '⬛', element: null, damageType: 'soul', boss: true, bulk: 1.4, bite: 1.2, description: 'Not a creature. A place that objects to being stood in.' },
    ],
  },
  {
    id: 'nineCauldronVault',
    name: 'The Nine Cauldron Vault',
    realms: [7, 8],
    qiDensity: 3.4,
    description: 'An alchemical vault sealed at the end of an age, with nine furnaces still lit and nobody left alive to tend them.',
    denizens: [
      { name: 'Furnace Golem', icon: '🏺', element: 'fire', damageType: 'physical', bulk: 1.3, description: 'Built to stir. It has been stirring for an age and will not stop for you.' },
      { name: 'Pill Revenant', icon: '💊', element: 'wood', damageType: 'qi', description: 'He ate the whole shelf. Something in it worked.' },
      { name: 'Quicksilver Pool', icon: '🪞', element: 'water', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'It holds a reflection of you that is running a few seconds ahead.' },
      { name: 'Cauldron Slag', icon: '🪨', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'Four ages of failed batches poured into one corner, now upright.' },
      { name: 'Vault Keeper’s Shade', icon: '🔑', element: null, damageType: 'soul', description: 'She had one job and the vault is still sealed, which she counts as success.' },
      { name: 'Ninefold Flame', icon: '🔥', element: 'fire', damageType: 'qi', bite: 1.4, bulk: 0.7, description: 'The ninth furnace’s fire, which was never meant to leave it.' },
      { name: 'Recipe Thief', icon: '🐀', element: 'metal', damageType: 'physical', description: 'Something small got in during the sealing and has been reading ever since.' },
      { name: 'The Ninth Cauldron', icon: '🍲', element: 'fire', damageType: 'qi', boss: true, bulk: 1.3, description: 'The one they never opened. It has opened itself.' },
    ],
  },
  {
    id: 'ascensionGate',
    name: 'The Ascension Gate',
    realms: [8, 9],
    qiDensity: 3.8,
    description: 'The crossing out of the mortal world. Those who failed it did not all fall back down, and not all of them are dead.',
    denizens: [
      { name: 'Failed Ascender', icon: '💀', element: 'fire', damageType: 'physical', bite: 1.2, description: 'They got most of the way. Most of the way is the worst place to stop.' },
      { name: 'Tribulation Remnant', icon: '⚡', element: 'fire', damageType: 'qi', bite: 1.4, bulk: 0.7, description: 'Lightning that struck something and decided to stay.' },
      { name: 'Gate Warden', icon: '🛡️', element: 'metal', damageType: 'physical', bulk: 1.5, description: 'It has turned back more cultivators than any sect has produced.' },
      { name: 'Half-Ascended', icon: '🪽', element: 'wood', damageType: 'physical', bulk: 0.9, description: 'One arm is light. The rest of him did not come with it.' },
      { name: 'Gate Moth', icon: '🦋', element: null, damageType: 'qi', bulk: 0.6, bite: 1.4, description: 'Drawn to the crossing, and burning in it, for ever.' },
      { name: 'Threshold Hound', icon: '🐺', element: 'metal', damageType: 'physical', bite: 1.2, description: 'Bred to stop people leaving. It does not distinguish that from entering.' },
      { name: 'Weight of the Mortal World', icon: '🌍', element: 'earth', damageType: 'soul', bulk: 1.4, description: 'What holds you down when you try to go up, and it has hands.' },
      { name: 'The Thing That Waits Above', icon: '👁️', element: null, damageType: 'soul', boss: true, bulk: 1.5, bite: 1.3, description: 'Every cultivator who reaches the gate sees it. None of them agree on what it looked like.' },
    ],
  },
  {
    id: 'mortalShore',
    name: 'The Mortal Shore',
    realms: [9, 10],
    qiDensity: 4.2,
    description: 'The first ground above the gate, where everything that ascends washes up and finds out what it has become.',
    denizens: [
      { name: 'Newly Immortal', icon: '🌊', element: 'water', damageType: 'physical', description: 'Three days up, and still counting his own fingers.' },
      { name: 'Shorebound Drifter', icon: '🪸', element: 'water', damageType: 'qi', bulk: 1.1, description: 'They made the crossing and then could not think what to do next.' },
      { name: 'Tide of Names', icon: '📛', element: null, damageType: 'soul', bite: 1.3, bulk: 0.8, description: 'Everything that arrived here and lost hold of what it was called.' },
      { name: 'Salt Qilin', icon: '🦌', element: 'metal', damageType: 'physical', bite: 1.2, description: 'A holy beast that got here early and has grown territorial about it.' },
      { name: 'Wreck of a Flying Palace', icon: '🏯', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'Somebody brought their whole sect up with them. It did not fit.' },
      { name: 'Customs Immortal', icon: '📋', element: null, damageType: 'qi', description: 'He is very sorry, but your paperwork is not in order.' },
      { name: 'Undertow Spirit', icon: '🌀', element: 'water', damageType: 'soul', bulk: 0.7, bite: 1.4, description: 'Not everything that washes up stays up.' },
      { name: 'Warden of the Shore', icon: '🔱', element: 'water', damageType: 'physical', boss: true, bulk: 1.3, description: 'She decides who walks inland, and she is in no hurry whatsoever.' },
    ],
  },
  {
    id: 'jadeCourt',
    name: 'The Jade Court',
    realms: [10, 11],
    qiDensity: 4.6,
    description: 'The lowest heaven, and a bureaucracy. Immortals here hold posts, and a post is worth killing over.',
    denizens: [
      { name: 'Court Enforcer', icon: '⚔️', element: 'metal', damageType: 'physical', description: 'Employed to end arguments, and paid by the argument.' },
      { name: 'Jade Crane Immortal', icon: '🕊️', element: 'wood', damageType: 'qi', bulk: 0.8, bite: 1.2, description: 'Serene, courteous, and entirely willing.' },
      { name: 'Censor of the Ledger', icon: '📜', element: null, damageType: 'soul', bulk: 1.2, description: 'It has your name written down, and an opinion about it.' },
      { name: 'Court Scribe', icon: '🖌️', element: 'wood', damageType: 'qi', bulk: 0.8, description: 'Writing down what you are doing, which is worse than it sounds.' },
      { name: 'Gilded Palanquin', icon: '🛕', element: 'metal', damageType: 'physical', bulk: 1.4, description: 'Whoever is inside has not been seen in nine ages. The bearers are still walking.' },
      { name: 'Petitioner Who Waited', icon: '🕰️', element: null, damageType: 'soul', bite: 1.2, description: 'He has been in the queue since before there was a queue.' },
      { name: 'Jade Guard Captain', icon: '🎖️', element: 'earth', damageType: 'physical', bite: 1.2, description: 'Promoted for loyalty, kept for competence, resentful of both.' },
      { name: 'Marshal of the Jade Court', icon: '🏯', element: 'earth', damageType: 'physical', boss: true, bulk: 1.3, description: 'Third from the throne, and unhappy about the two above.' },
    ],
  },
  {
    id: 'cloudPrefecture',
    name: 'The Cloud Prefecture',
    realms: [11, 12],
    qiDensity: 5,
    description: 'The Court’s countryside: nine cloud-counties, taxed by immortals and farmed by things that were never mortal.',
    denizens: [
      { name: 'Cloud Farmer', icon: '🌾', element: 'wood', damageType: 'physical', description: 'He grows something up here. He will not say what, and the fields are not empty.' },
      { name: 'Tax Collector’s Shade', icon: '💰', element: 'metal', damageType: 'qi', bite: 1.2, description: 'The levy fell due four ages ago, and interest has been accruing.' },
      { name: 'Mistfield Ox', icon: '🐂', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'It ploughs cloud. The furrows stay open, which is how the weather gets in.' },
      { name: 'Prefecture Crane', icon: '🦢', element: 'water', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'It carries the post between counties and resents every single stop.' },
      { name: 'Hollow Magistrate', icon: '⚖️', element: null, damageType: 'soul', description: 'The robes are full. The judgement is not.' },
      { name: 'Granary Rat', icon: '🐁', element: 'metal', damageType: 'physical', bulk: 0.7, description: 'Up here the vermin are immortal too, and better fed than you are.' },
      { name: 'Nine-County Storm', icon: '⛈️', element: 'water', damageType: 'qi', bite: 1.4, description: 'A weather that was given a title and started behaving like one.' },
      { name: 'The Prefect', icon: '⛩️', element: 'earth', damageType: 'soul', boss: true, bulk: 1.3, description: 'Nine counties answer to her. She has never once had to raise her voice.' },
    ],
  },
  {
    id: 'goldenWastes',
    name: 'The Golden Wastes',
    realms: [12, 13],
    qiDensity: 5.5,
    description: 'Where Golden Immortals go to settle things the Court will not rule on. The ground is glass and the glass is gold.',
    denizens: [
      { name: 'Gilded Revenant', icon: '🥇', element: 'metal', damageType: 'physical', bulk: 1.2, description: 'It won its duel. It has not noticed that was nine ages ago.' },
      { name: 'Sunspill Qilin', icon: '🦌', element: 'fire', damageType: 'qi', bite: 1.3, description: 'A holy beast, and holiness at this height is not gentle.' },
      { name: 'Wandering Dao Fragment', icon: '🔆', element: null, damageType: 'soul', bulk: 0.7, bite: 1.5, description: 'Somebody’s understanding, still moving, no longer attached to anybody.' },
      { name: 'Glass Duellist', icon: '🪞', element: 'metal', damageType: 'physical', bite: 1.2, description: 'Still in the stance it died in, still waiting for an answer.' },
      { name: 'Molten Tally', icon: '🔢', element: 'fire', damageType: 'qi', bulk: 0.8, description: 'The wastes keep score, and the score walks.' },
      { name: 'Sun-Sworn Lion', icon: '🦁', element: 'fire', damageType: 'physical', bulk: 1.3, description: 'It swore an oath to something that has since set.' },
      { name: 'Gold-Blind Pilgrim', icon: '🚶', element: 'earth', damageType: 'soul', description: 'He came to see the glass and cannot now see anything else.' },
      { name: 'The Undefeated', icon: '👑', element: 'metal', damageType: 'physical', boss: true, bulk: 1.4, bite: 1.2, description: 'A Golden Immortal who has never lost, which is a thing that can be fixed.' },
    ],
  },
  {
    id: 'ashenMeridian',
    name: 'The Ashen Meridian',
    realms: [13, 14],
    qiDensity: 6,
    description: 'A dragon vein that died, and the hundred li of scorched channel it left behind. The qi still runs. It runs wrong.',
    denizens: [
      { name: 'Vein-Ash Drake', icon: '🐲', element: 'fire', damageType: 'physical', bite: 1.2, description: 'Hatched in the channel after the vein went out. It has never known good qi.' },
      { name: 'Meridian Leech', icon: '🪱', element: 'water', damageType: 'qi', bulk: 0.7, bite: 1.4, description: 'It drinks what is left in the line, and it is still thirsty.' },
      { name: 'Cinder Cartographer', icon: '🗺️', element: null, damageType: 'soul', description: 'Mapping the dead vein, and convinced it can be restarted.' },
      { name: 'Channel Warden', icon: '⛓️', element: 'metal', damageType: 'physical', bulk: 1.4, description: 'Posted to guard a vein. Nobody told it the vein had died.' },
      { name: 'Backflow Spirit', icon: '🔄', element: 'water', damageType: 'qi', bite: 1.3, description: 'Qi that turned around. Everything it touches starts running the wrong way too.' },
      { name: 'Ash-Choked Titan', icon: '🌋', element: 'earth', damageType: 'physical', bulk: 1.6, description: 'It lay down in the channel to plug it, and has been there ever since.' },
      { name: 'Ember Sutra', icon: '📕', element: 'fire', damageType: 'soul', bulk: 0.8, description: 'Somebody’s scripture, burned into the air and still perfectly legible.' },
      { name: 'The Vein That Died', icon: '💀', element: null, damageType: 'qi', boss: true, bulk: 1.4, bite: 1.3, description: 'Not the corpse of a dragon vein. The death of one, still happening.' },
    ],
  },
  {
    id: 'throneOfAges',
    name: 'The Throne of Ages',
    realms: [14, 15],
    qiDensity: 6.6,
    description: 'Where Immortal Kings keep their domains, and each domain is a sky of its own with its own weather and its own laws.',
    denizens: [
      { name: 'Domain Sentinel', icon: '🗼', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It is the border. Crossing it is the same as fighting it.' },
      { name: 'Sky-Hound of the King', icon: '🐕', element: 'fire', damageType: 'physical', bite: 1.4, bulk: 0.8, description: 'Loosed at whatever its master last looked at.' },
      { name: 'Ageless Concubine', icon: '🪭', element: 'water', damageType: 'soul', bite: 1.3, description: 'Older than the king, and considerably more dangerous.' },
      { name: 'Border Herald', icon: '📯', element: 'metal', damageType: 'qi', description: 'It announces you at the frontier, to everything on the other side of it.' },
      { name: 'Throne-Shadow', icon: '👥', element: null, damageType: 'soul', bulk: 0.8, bite: 1.4, description: 'Cast by a seat that nobody is sitting in.' },
      { name: 'Domain Weather', icon: '🌪️', element: 'water', damageType: 'physical', bulk: 1.2, description: 'Inside a king’s sky, the storms take instructions.' },
      { name: 'Consort’s Blade', icon: '🔪', element: 'metal', damageType: 'physical', bite: 1.3, description: 'It has outlived four consorts and is working on its fifth.' },
      { name: 'An Immortal King', icon: '♛', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.4, description: 'Not the greatest of them. Greatness is relative, and this is still a king.' },
    ],
  },
  {
    id: 'kingsHunt',
    name: 'The King’s Hunting Ground',
    realms: [15, 16],
    qiDensity: 7.2,
    description: 'A sky set aside for sport. Everything in it was put there, and everything in it knows why.',
    denizens: [
      { name: 'Quarry-That-Turned', icon: '🦌', element: 'wood', damageType: 'physical', bite: 1.3, description: 'It was released to be hunted. That went differently.' },
      { name: 'Beater Spirit', icon: '🥁', element: null, damageType: 'qi', bulk: 0.7, description: 'It drives the game toward the guns, and is not fussy about which game.' },
      { name: 'Hunting Hawk of the Emperor', icon: '🦅', element: 'metal', damageType: 'physical', bite: 1.4, bulk: 0.8, description: 'Loosed once an age, and it remembers every single one.' },
      { name: 'Trophy Hall Revenant', icon: '🏆', element: 'earth', damageType: 'soul', bulk: 1.2, description: 'Mounted on a wall for nine ages, and it kept count the whole time.' },
      { name: 'Snare of Nine Skies', icon: '🕸️', element: null, damageType: 'qi', bulk: 1.3, description: 'The ground is the trap. It has been the trap the whole time.' },
      { name: 'Gamekeeper Immortal', icon: '🌿', element: 'wood', damageType: 'soul', description: 'He stocks the sky, and disapproves of poachers on principle.' },
      { name: 'Wounded Sky-Boar', icon: '🐗', element: 'earth', damageType: 'physical', bulk: 1.5, bite: 1.2, description: 'Somebody shot it an age ago. It has spent the age getting angrier.' },
      { name: 'The Emperor’s Favourite', icon: '🎏', element: 'fire', damageType: 'physical', boss: true, bulk: 1.4, bite: 1.3, description: 'The one beast he will not have killed, which has made it insufferable.' },
    ],
  },
  {
    id: 'origin',
    name: 'The Origin',
    realms: [16, 17],
    qiDensity: 8,
    description: 'Where the Dao is thin enough to see through. There is nothing above this and very little in it.',
    denizens: [
      { name: 'Echo of a Venerate', icon: '🌀', element: null, damageType: 'soul', bulk: 1.2, bite: 1.3, description: 'Not the Venerate. What the Venerate stopped needing on the way past.' },
      { name: 'First Beast', icon: '🐲', element: 'wood', damageType: 'physical', bulk: 1.6, description: 'It was here before the word for beast.' },
      { name: 'Keeper of the Origin', icon: '🕯️', element: 'fire', damageType: 'qi', bite: 1.4, description: 'It has been tending something for longer than the sky has existed and will not say what.' },
      { name: 'Unfinished Thought', icon: '💭', element: null, damageType: 'soul', bulk: 0.7, bite: 1.4, description: 'The Dao started something here and was called away.' },
      { name: 'Root of the World Tree', icon: '🌳', element: 'wood', damageType: 'physical', bulk: 1.6, description: 'The tree is not here. This is what it stood in.' },
      { name: 'First Flame', icon: '🔥', element: 'fire', damageType: 'qi', bite: 1.3, description: 'Older than burning. It has not yet decided what it is for.' },
      { name: 'Nameless Ancestor', icon: '🪔', element: null, damageType: 'soul', bulk: 1.2, description: 'Somebody’s forebear, from before anybody had any.' },
      { name: 'A Dao Ancestor', icon: '☯️', element: null, damageType: 'soul', boss: true, bulk: 1.8, bite: 1.5, description: 'Not a cultivator of the Dao. A thing the Dao is partly made of, and it has noticed you.' },
    ],
  },
  {
    id: 'unspokenName',
    name: 'The Unspoken Name',
    realms: [17, 17],
    qiDensity: 9,
    description: 'The last place. It does not have a name so much as decline one, and nothing in it can be described to anybody who has not stood here.',
    denizens: [
      { name: 'The Word Before Words', icon: '🔇', element: null, damageType: 'soul', bite: 1.5, bulk: 0.8, description: 'It is not a sound. It is what a sound is made out of.' },
      { name: 'Thing That Was Not Made', icon: '🌌', element: null, damageType: 'physical', bulk: 1.5, description: 'Everything else was. This one simply is.' },
      { name: 'Silence of the Dao', icon: '⚪', element: null, damageType: 'qi', bite: 1.3, description: 'The Dao says nothing here, at considerable volume.' },
      { name: 'Witness', icon: '👀', element: null, damageType: 'soul', bulk: 1.1, description: 'It has watched every ascension there has ever been. It has never once helped.' },
      { name: 'Last Tribulation', icon: '🌩️', element: 'fire', damageType: 'qi', bite: 1.5, bulk: 0.7, description: 'Heaven’s final objection, kept up here in case anybody ever got this far.' },
      { name: 'Hollow of a God', icon: '🕳️', element: 'earth', damageType: 'physical', bulk: 1.7, description: 'The shape something enormous left behind when it stopped being there.' },
      { name: 'Ninth Heaven’s Floor', icon: '🧱', element: 'metal', damageType: 'physical', bulk: 1.6, description: 'You are standing on the underside of everything above.' },
      { name: 'The Unspoken', icon: '❔', element: null, damageType: 'soul', boss: true, bulk: 2, bite: 1.6, description: 'It has a name. Saying it is what ends you, not the fighting.' },
    ],
  },
  // ── Past Dao Ancestor (data/realms.ts, BEYOND): the realms open so far ──────────────────────────
  {
    id: 'hallOfRuledDaos',
    name: 'The Hall of Ruled Daos',
    realms: [18, 18],
    qiDensity: 9.6,
    description: 'Every Dao there is kneels here in its own alcove, waiting for a sovereign. Some of them have stopped waiting politely.',
    denizens: [
      { name: 'Kneeling Dao of Fire', icon: '🔥', element: 'fire', damageType: 'qi', bite: 1.3, description: 'It knelt for so long that it forgot it was fire, and is remembering now.' },
      { name: 'Unruled Wind', icon: '🌬️', element: 'wood', damageType: 'qi', bulk: 0.8, bite: 1.2, description: 'A Dao that never knelt to anyone, and does not mean to start.' },
      { name: 'Alcove Warden', icon: '🛡️', element: 'metal', damageType: 'physical', bulk: 1.4, description: 'It keeps each Dao in its place, and you are not in yours.' },
      { name: 'Petitioning Dao', icon: '📜', element: 'water', damageType: 'soul', description: 'It has a request for the sovereign. It is prepared to make it by force.' },
      { name: 'Crownless Pretender', icon: '👤', element: null, damageType: 'soul', bulk: 1.1, description: 'Somebody sat down on a throne here before you. The throne did not agree.' },
      { name: 'The First Kneeling', icon: '🙇', element: 'earth', damageType: 'physical', boss: true, bulk: 1.4, description: 'The oldest Dao in the hall, which knelt first and will stand up last.' },
    ],
  },
  {
    id: 'throneSteps',
    name: 'The Throne Steps',
    realms: [18, 19],
    qiDensity: 10.2,
    description: 'A stair of thrones, each a step on the way up to the next. Every one of them is occupied by something that would like it to stay that way.',
    denizens: [
      { name: 'Step-Throne Sitter', icon: '🪑', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'It has held this one step for an age and means to hold it for another.' },
      { name: 'Banner of Many Daos', icon: '🚩', element: 'wood', damageType: 'qi', bulk: 0.8, description: 'A standard woven of a dozen Daos, carried by nothing at all.' },
      { name: 'Herald of the Stair', icon: '📯', element: 'metal', damageType: 'soul', bite: 1.2, description: 'It announces whoever climbs. It has not decided yet what to call you.' },
      { name: 'Dethroned Sovereign', icon: '🥀', element: 'water', damageType: 'qi', description: 'Pushed off a step long ago, and still climbing back.' },
      { name: 'Stair Lion', icon: '🦁', element: 'metal', damageType: 'physical', bulk: 1.2, bite: 1.1, description: 'Carved to guard the stair, and long since too proud to stay carved.' },
      { name: 'Edict Wraith', icon: '📃', element: null, damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'An order nobody was left to carry out, carrying itself out.' },
      { name: 'Court Dragon of the Steps', icon: '🐉', element: 'fire', damageType: 'qi', bulk: 1.1, description: 'It coils round three thrones at once, and sits on none of them.' },
      { name: 'The Sovereign of the Middle Step', icon: '👑', element: null, damageType: 'qi', boss: true, bulk: 1.3, bite: 1.1, description: 'Halfway up, and the one that decides who goes further.' },
    ],
  },
  {
    id: 'emperorsDaoCourt',
    name: 'The Emperor’s Dao Court',
    realms: [19, 20],
    qiDensity: 10.8,
    description: 'A court where the Daos of whole worlds come to be judged, and are sometimes reshaped before they are sent home.',
    denizens: [
      { name: 'World-Dao Supplicant', icon: '🌍', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'The Dao of one whole world, here to ask a favour, and in a mood.' },
      { name: 'Suppressing Seal', icon: '🔏', element: 'metal', damageType: 'soul', bite: 1.2, description: 'A seal that presses a Dao flat. It is not particular about whose.' },
      { name: 'Court Reshaper', icon: '🛠️', element: 'fire', damageType: 'qi', description: 'It reshapes Daos that have grown wrong. It has an opinion about yours.' },
      { name: 'Exiled Dao', icon: '🌫️', element: 'water', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'Sent away from its world for something it will not talk about.' },
      { name: 'Imperial Executioner of Laws', icon: '🪓', element: 'metal', damageType: 'physical', bite: 1.3, description: 'Laws that broke the rules end here, and so might you.' },
      { name: 'Jade-Robed Censor', icon: '🧾', element: 'wood', damageType: 'soul', description: 'It keeps the record of every Dao ever reshaped, and adds you to it.' },
      { name: 'Throne-Bound Qilin', icon: '🦄', element: 'earth', damageType: 'qi', bulk: 1.2, description: 'It sits at the foot of the Emperor’s seat and judges by smell.' },
      { name: 'The Emperor of a Hundred Worlds', icon: '🏯', element: null, damageType: 'soul', boss: true, bulk: 1.4, bite: 1.2, description: 'Not the only Dao Emperor, but the one who holds this court, and holds it hard.' },
    ],
  },
  {
    id: 'summitWhereRoadsEnd',
    name: 'The Summit Where Roads End',
    realms: [20, 20],
    qiDensity: 11.4,
    description: 'Every road the Dao has comes up here and stops. What waits at the end of each one has had a long time to think about who would come.',
    denizens: [
      { name: 'Road’s-End Guardian', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It stands where one road stops, and does not let anyone pretend otherwise.' },
      { name: 'Last Milestone', icon: '🪨', element: 'metal', damageType: 'qi', bulk: 1.2, description: 'The final stone on a road, still counting distances to nowhere.' },
      { name: 'Pinnacle Wind', icon: '🌪️', element: 'wood', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'The wind at the very top of everything, with nothing above it to slow it.' },
      { name: 'Echo of Every Master', icon: '🔊', element: null, damageType: 'soul', bite: 1.2, description: 'Every master who taught the road you came by, speaking at once.' },
      { name: 'Summit Phoenix', icon: '🐦‍🔥', element: 'fire', damageType: 'qi', description: 'It nests on the very top and rises again whenever it falls off.' },
      { name: 'The Supreme at the Summit', icon: '⛰️', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'The pinnacle of every Dao, standing where the roads stop and asking whether you mean to go further.' },
    ],
  },
  // Heavenly Transcendent to Eternal Sovereign: heaven defied, fate cut, time left behind.
  {
    id: 'heavensBreach',
    name: 'The Breach in Heaven',
    realms: [21, 21],
    qiDensity: 12,
    description: 'Where the first cultivator who refused heaven tore its restrictions open. The edges of the tear are still trying to close, and do not mind what they close on.',
    denizens: [
      { name: 'Mending Thunder', icon: '🌩️', element: 'metal', damageType: 'qi', bite: 1.2, description: 'It tries to stitch the breach shut, and anything standing in it.' },
      { name: 'Rule-Keeper of Heaven', icon: '📏', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'It enforces a law that no longer applies to you, and nobody has told it.' },
      { name: 'Torn Decree', icon: '📜', element: null, damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'Half an order from heaven. The other half was lost in the tear.' },
      { name: 'Shade of the Defiant', icon: '👤', element: 'fire', damageType: 'qi', description: 'Someone defied heaven here before you and lost. They have not stopped defying.' },
      { name: 'Celestial Hound of Pursuit', icon: '🐕', element: 'water', damageType: 'physical', bite: 1.2, description: 'Heaven sends it after anyone who leaves without permission.' },
      { name: 'The Hand of the Heavenly Dao', icon: '✋', element: null, damageType: 'soul', boss: true, bulk: 1.4, bite: 1.2, description: 'Not heaven itself. Only the hand it reaches out with, which is enough.' },
    ],
  },
  {
    id: 'brokenRestrictions',
    name: 'The Sky of Broken Restrictions',
    realms: [21, 22],
    qiDensity: 12.6,
    description: 'Every rule heaven ever set lies broken here like hail, and the things that kept those rules are looking for someone to blame.',
    denizens: [
      { name: 'Shattered Prohibition', icon: '🚫', element: 'metal', damageType: 'soul', description: 'A prohibition broken into pieces, each still forbidding something.' },
      { name: 'Chain of Heaven', icon: '⛓️', element: 'metal', damageType: 'physical', bulk: 1.3, description: 'It bound something once. It would like to bind something again.' },
      { name: 'Fallen Constellation', icon: '✨', element: 'fire', damageType: 'qi', bite: 1.2, description: 'Stars that held a law in place, fallen when the law did.' },
      { name: 'Weightless Mountain', icon: '⛰️', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'Heaven’s rule of weight no longer holds it, and it is enjoying itself.' },
      { name: 'Unbound Storm', icon: '🌪️', element: 'wood', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'A storm with no season and no sky to answer to.' },
      { name: 'Warden of the Old Order', icon: '🛡️', element: 'earth', damageType: 'soul', description: 'It keeps an order that ended an age ago, and keeps it hard.' },
      { name: 'Freed Tribulation Beast', icon: '🐲', element: 'water', damageType: 'qi', bulk: 1.1, description: 'The lightning used to be its leash.' },
      { name: 'The Last Restriction', icon: '🔒', element: null, damageType: 'qi', boss: true, bulk: 1.4, bite: 1.1, description: 'The one rule still standing, and it has made itself very large.' },
    ],
  },
  {
    id: 'loomOfFate',
    name: 'The Loom of Fate',
    realms: [22, 23],
    qiDensity: 13.2,
    description: 'Where the thread of every life is woven, and cut. Something here has noticed that yours is already cut, and wants it back on the loom.',
    denizens: [
      { name: 'Thread-Spinner', icon: '🕸️', element: 'wood', damageType: 'soul', description: 'It spins the thread of lives not born yet, and dislikes being watched.' },
      { name: 'Karmic Shuttle', icon: '🪡', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It has passed through a million lives and stopped in none of them.' },
      { name: 'Knot of Debts', icon: '🪢', element: 'earth', damageType: 'qi', bulk: 1.3, description: 'Every debt left unpaid, tied into one hard knot.' },
      { name: 'Fate Moth', icon: '🦋', element: 'fire', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'It eats the threads of lives that have ended, and is not fussy about waiting.' },
      { name: 'Hound of the Weaver', icon: '🐺', element: 'water', damageType: 'physical', description: 'It fetches threads that have come loose. You have come loose.' },
      { name: 'Unwritten Life', icon: '📄', element: null, damageType: 'soul', description: 'A life the loom never wove, looking for a thread to wear.' },
      { name: 'Severing Shears', icon: '✂️', element: 'metal', damageType: 'qi', bulk: 0.9, bite: 1.3, description: 'The shears that cut fates, walking about on their own.' },
      { name: 'The Weaver of All Fates', icon: '🧶', element: null, damageType: 'soul', boss: true, bulk: 1.5, bite: 1.2, description: 'She wove every life there is. She would like to weave yours again, properly this time.' },
    ],
  },
  {
    id: 'riverOutsideTime',
    name: 'The River Outside Time',
    realms: [23, 23],
    qiDensity: 13.8,
    description: 'A river that runs beside time rather than in it. Nothing on its banks grows older, and what lives there has been waiting since before the first day.',
    denizens: [
      { name: 'Stopped Hour', icon: '⏸️', element: 'water', damageType: 'soul', description: 'An hour that never ended, and resents everything that did.' },
      { name: 'Ageless Carp', icon: '🐟', element: 'water', damageType: 'qi', description: 'It swam here before time began, and has not got any older or any kinder.' },
      { name: 'Clockless Sentinel', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It has stood guard for no time at all, which here is a very long time.' },
      { name: 'Eddy of Yesterdays', icon: '🌀', element: 'wood', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'A swirl of days that already happened, pulling you back into them.' },
      { name: 'Eternal Heron', icon: '🪶', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It has been about to strike the same fish forever. You will do instead.' },
      { name: 'The Sovereign of No Hours', icon: '⌛', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'It rules the river outside time, and has never once been in a hurry.' },
    ],
  },
  // Primordial Monarch to Chaos Sovereign: what was here before heaven, the clay realms are made
  // of, and the chaos universes come out of.
  {
    id: 'primordialExpanse',
    name: 'The Primordial Expanse',
    realms: [24, 24],
    qiDensity: 14.4,
    description: 'The country from before heaven and earth were parted: no up, no down, and forces with no names yet drifting about like weather.',
    denizens: [
      { name: 'Unparted Qi', icon: '🌫️', element: null, damageType: 'qi', description: 'Heaven and earth, still one thing, and annoyed at being looked at.' },
      { name: 'Primordial Ox', icon: '🐂', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'It pulled the first plough through nothing, and has not stopped since.' },
      { name: 'Firstfire Wisp', icon: '🔥', element: 'fire', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'The first fire there was, from before there was anything to burn.' },
      { name: 'Nameless Force', icon: '🌀', element: 'wood', damageType: 'soul', description: 'A force from before names. It has no word for you either.' },
      { name: 'Elder of the First Dawn', icon: '🌅', element: 'metal', damageType: 'qi', bite: 1.2, description: 'It watched the first dawn come up, and has disliked every one since.' },
      { name: 'The First Monarch', icon: '👑', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It held the primordial forces before anyone did, and does not see why it should share them.' },
    ],
  },
  {
    id: 'clayOfRealms',
    name: 'The Clay of Unmade Realms',
    realms: [24, 25],
    qiDensity: 15.1,
    description: 'A plain of wet grey clay where realms are shaped and left to dry. Some of the half-made ones have opinions about how they turned out.',
    denizens: [
      { name: 'Half-Made Realm', icon: '🏺', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'A world somebody stopped shaping halfway. It would like to be finished, or to finish you.' },
      { name: 'Clay Golem of the Makers', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'The makers of realms left it to knead the clay. It kneads whatever is nearest.' },
      { name: 'Kiln Spirit', icon: '♨️', element: 'fire', damageType: 'qi', bite: 1.2, description: 'It fires new realms hard, and anything else that wanders into the kiln.' },
      { name: 'Discarded Sky', icon: '☁️', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'A sky made for a realm nobody kept, still looking for something to hang over.' },
      { name: 'Shaping Hand', icon: '✋', element: 'metal', damageType: 'physical', description: 'A hand that shapes realms, out looking for clay. You will do.' },
      { name: 'Mould of a Thousand Worlds', icon: '🫙', element: 'wood', damageType: 'qi', description: 'A thousand worlds were cast in it. It would like to cast one more, around you.' },
      { name: 'Glaze Serpent', icon: '🐍', element: 'water', damageType: 'qi', bite: 1.2, description: 'It coats new realms in their last bright layer, and coats you too.' },
      { name: 'The Potter of Realms', icon: '⚱️', element: null, damageType: 'soul', boss: true, bulk: 1.4, bite: 1.2, description: 'It made a thousand realms with its own hands, and broke the ones it did not like.' },
    ],
  },
  {
    id: 'chaosSea',
    name: 'The Sea of Chaos',
    realms: [25, 26],
    qiDensity: 15.9,
    description: 'A churning sea that universes are drawn up out of like buckets from a well. The old perils of chaos breed in it, and something older lies at the bottom.',
    denizens: [
      { name: 'Chaos Tide', icon: '🌊', element: 'water', damageType: 'qi', description: 'A wave of what everything was before it was anything. It does not break; it unmakes.' },
      { name: 'Brood of Taotie', icon: '👹', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'The Gluttonous Fiend’s young, all mouth, raised on drowned worlds and still hungry.' },
      { name: 'Winged Qiongqi', icon: '🐅', element: 'metal', damageType: 'physical', bite: 1.3, description: 'A winged tiger that eats the honest and rewards the wicked. It has not yet decided which you are.' },
      { name: 'Unruly Taowu', icon: '🐗', element: 'wood', damageType: 'physical', bulk: 1.4, description: 'It cannot be taught and will not be told. It fights until it is the only thing left.' },
      { name: 'Murk Leviathan', icon: '🐋', element: 'water', damageType: 'qi', bulk: 1.2, description: 'It swims so deep in the chaos that it has never seen anything that was finished.' },
      { name: 'Spark of Unformed Law', icon: '⚡', element: 'fire', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'A law of some universe that has not been made yet, trying itself out on you.' },
      { name: 'Drowned Universe', icon: '🫧', element: null, damageType: 'soul', description: 'A universe that sank back into the chaos before it was finished, still hoping.' },
      { name: 'The Faceless Deep', icon: '🥚', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'The bottom of the sea of chaos. It has no face, as Hundun had none, and the eggs it lays hatch into something very like it.' },
    ],
  },
  {
    id: 'wombOfUniverses',
    name: 'The Womb of Universes',
    realms: [26, 26],
    qiDensity: 16.7,
    description: 'Where universes come out of the chaos, still curled up and dreaming. Whatever keeps them keeps them very hard.',
    denizens: [
      { name: 'Unborn Universe', icon: '🌌', element: null, damageType: 'qi', description: 'A whole universe, curled up small, kicking in its sleep.' },
      { name: 'Midwife of Worlds', icon: '🤲', element: 'water', damageType: 'soul', description: 'She brings universes out of the chaos, and does not let strangers near them.' },
      { name: 'Chaos Wyrm', icon: '🐉', element: 'fire', damageType: 'qi', bite: 1.2, description: 'It coils round the unborn universes to keep them warm, and to keep you off.' },
      { name: 'Primeval Egg-Guard', icon: '🛡️', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It has guarded the same egg since before the first universe hatched.' },
      { name: 'Dream of a First Star', icon: '⭐', element: 'metal', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'An unborn universe dreaming of its first star. The dream bites.' },
      { name: 'The Chaos Sovereign Who Waits', icon: '🌀', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'It has called chaos to it since before the first universe, and has been waiting a long time for someone to call it back.' },
    ],
  },
  // Chaos Emperor to Origin Lord: laws set down in chaos, the edge where it ends, and the spring
  // everything began at.
  {
    id: 'lawgiversReach',
    name: 'The Lawgiver’s Reach',
    realms: [27, 27],
    qiDensity: 17.5,
    description: 'Chaos with laws set down in it, as stones are set in a river. Some of the laws hold. The things that live between them are not sure which.',
    denizens: [
      { name: 'Fresh-Set Law', icon: '⚖️', element: 'metal', damageType: 'qi', description: 'A law set down in the chaos yesterday, and very keen to be obeyed.' },
      { name: 'Chaos Bull', icon: '🐃', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'It charges through laws as if they were fences, and mostly they are.' },
      { name: 'Lawless Wisp', icon: '💨', element: 'wood', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'A scrap of chaos no law has caught yet. It means to stay that way.' },
      { name: 'Herald of Decrees', icon: '📯', element: 'fire', damageType: 'qi', bite: 1.2, description: 'It announces every new law, loudly, and enforces it more loudly.' },
      { name: 'Judge of the Unformed', icon: '👁️', element: 'water', damageType: 'soul', description: 'It judges things that have not been made yet, and has never once acquitted anyone.' },
      { name: 'The Lawgiver of Chaos', icon: '📜', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It set the first laws in chaos, and has been setting them ever since, mostly on whoever is nearest.' },
    ],
  },
  {
    id: 'edgeOfChaos',
    name: 'The Edge of Chaos',
    realms: [27, 28],
    qiDensity: 18.4,
    description: 'Even chaos ends. Here it thins to a ragged shore, and the things that live on it guard the edge from both sides.',
    denizens: [
      { name: 'Fraying Chaos', icon: '🌪️', element: 'water', damageType: 'qi', description: 'Chaos coming apart at the edge, and taking whatever it can with it.' },
      { name: 'Edge-Walker', icon: '🚶', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It walks the edge of chaos and has never once looked over it.' },
      { name: 'Shoreline Colossus', icon: '🏔️', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'A mountain standing where chaos stops, to stop anything else.' },
      { name: 'Last Ripple', icon: '🫗', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'The last ripple of the sea of chaos, still spreading, with nowhere left to go.' },
      { name: 'Unmade Wyvern', icon: '🐲', element: 'fire', damageType: 'qi', description: 'It flew too near the edge, and part of it went over.' },
      { name: 'Sentinel of Both Sides', icon: '🛡️', element: 'earth', damageType: 'soul', bulk: 1.3, description: 'It guards chaos from what is beyond, and what is beyond from chaos, and trusts neither.' },
      { name: 'Chaos-Eater Moth', icon: '🦋', element: 'wood', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'It eats the edge of chaos a little at a time, and you are near the edge.' },
      { name: 'The Warden at the Edge', icon: '🗝️', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It holds the key to the edge of chaos, and nobody has ever asked for it politely.' },
    ],
  },
  {
    id: 'pastTheEdge',
    name: 'Past the Edge',
    realms: [28, 29],
    qiDensity: 19.3,
    description: 'What lies past the edge of chaos: not nothing, which would be simpler, but the place everything came from before it was even chaos.',
    denizens: [
      { name: 'Preformless Thing', icon: '⚪', element: null, damageType: 'soul', description: 'Older than shape. It tries several on you.' },
      { name: 'Origin Hound', icon: '🐾', element: 'water', damageType: 'physical', bite: 1.2, description: 'It follows every scent back to where it began, and you began somewhere.' },
      { name: 'Seed of a Law', icon: '🌱', element: 'wood', damageType: 'qi', description: 'A law that has not sprouted yet. It roots in whatever it lands on.' },
      { name: 'First Echo', icon: '🔔', element: 'metal', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'The echo of the first sound there ever was, still going, still loud.' },
      { name: 'Unbegun Titan', icon: '🦣', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It was going to be the first of something, and is waiting its turn.' },
      { name: 'Dawn Before Light', icon: '🌄', element: 'fire', damageType: 'qi', bite: 1.2, description: 'The moment before the first light, and very protective of the dark.' },
      { name: 'Root of Chaos', icon: '🌳', element: 'wood', damageType: 'physical', bulk: 1.3, description: 'The root the sea of chaos grows from. It does not like being dug at.' },
      { name: 'The One Who Stepped Past', icon: '👣', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.25, description: 'A Chaos Supreme of an age gone by, who stepped past the edge and never came back the same.' },
    ],
  },
  {
    id: 'springOfOrigin',
    name: 'The Spring of Origin',
    realms: [29, 29],
    qiDensity: 20.3,
    description: 'Where everything begins, welling up out of the ground as clear water. Things come to drink at it, and do not share.',
    denizens: [
      { name: 'Well-Spirit', icon: '⛲', element: 'water', damageType: 'qi', description: 'It has drunk from the origin so long that it is made of it.' },
      { name: 'Origin Crane', icon: '🕊️', element: 'metal', damageType: 'qi', bite: 1.2, description: 'It stands in the spring on one leg, and has since before there were legs.' },
      { name: 'First-Spring Serpent', icon: '🐍', element: 'water', damageType: 'physical', description: 'It drank first, and means to drink last.' },
      { name: 'Keeper of Beginnings', icon: '📖', element: 'earth', damageType: 'soul', bulk: 1.3, description: 'It keeps the book every beginning is written in, and you are not in it yet.' },
      { name: 'Newborn Law', icon: '🌟', element: 'fire', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'A law of the world so new it has never been obeyed. It would like to start with you.' },
      { name: 'The Wellkeeper of Origin', icon: '🪣', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'It has kept the spring of origin since the first drop, and has never let anyone take a cup.' },
    ],
  },
  // Origin Sovereign to Genesis Supreme: the principles the world runs on, a second universe's
  // dawn, the field where worlds are unmade, and the forge where they are made.
  {
    id: 'libraryOfPrinciples',
    name: 'The Library of First Principles',
    realms: [30, 30],
    qiDensity: 21.3,
    description: 'Every principle the world runs on, shelved in a library with no walls. Some have been rewritten in the margins, and resent it.',
    denizens: [
      { name: 'Rewritten Principle', icon: '📝', element: 'metal', damageType: 'soul', description: 'A principle somebody rewrote. It remembers what it used to say, and says it at you.' },
      { name: 'Margin Wyrm', icon: '🦎', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'It lives in the margins of the world’s principles, and eats the notes.' },
      { name: 'Ink of First Things', icon: '🖋️', element: 'water', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'The ink the first principles were written in. Still wet, and still sharp.' },
      { name: 'Librarian of Origins', icon: '📚', element: 'wood', damageType: 'soul', description: 'It keeps every principle in order, and you are out of order.' },
      { name: 'Struck-Out Law', icon: '❌', element: 'fire', damageType: 'qi', bite: 1.2, description: 'A law crossed out by someone greater. It has not accepted it.' },
      { name: 'The Author of Principles', icon: '✒️', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It wrote the principles the world runs on, and does not care for editors.' },
    ],
  },
  {
    id: 'secondDawn',
    name: 'The Second Dawn',
    realms: [30, 31],
    qiDensity: 22.4,
    description: 'The edge of a universe being made beside the first, where the light is new and nothing has yet decided what it is.',
    denizens: [
      { name: 'Undecided Beast', icon: '🐆', element: 'wood', damageType: 'physical', description: 'It has not decided what kind of beast it is, and tries each one on you.' },
      { name: 'Twin Sunbird', icon: '🌞', element: 'fire', damageType: 'qi', bite: 1.2, description: 'It flies between the two suns of the second world and burns on both sides.' },
      { name: 'Upward Rain', icon: '🌧️', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'Rain that falls up, and would like to take you with it.' },
      { name: 'Newborn Mountain', icon: '🗻', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'A mountain on its first day, and very proud of its height.' },
      { name: 'Herald of the Second World', icon: '📣', element: 'metal', damageType: 'qi', description: 'It announces the second universe to anyone who will listen, and to you.' },
      { name: 'Mirror of the First', icon: '🪞', element: null, damageType: 'soul', bulk: 1.2, description: 'It shows the first universe back at you, and fights the way you do.' },
      { name: 'Dawnwing Moth', icon: '🪽', element: 'wood', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'A moth of the second dawn, drawn to whatever made it.' },
      { name: 'The Firstborn of the Second World', icon: '🌠', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'The first thing the second universe made. It is not sure it wanted a maker.' },
    ],
  },
  {
    id: 'fieldOfUnmaking',
    name: 'The Field of Unmaking',
    realms: [31, 32],
    qiDensity: 23.6,
    description: 'Where the shapes of worlds are taken apart to be made again. The pieces lie everywhere, and some of them still think they are whole.',
    denizens: [
      { name: 'Unmade Shape', icon: '🔺', element: null, damageType: 'soul', description: 'A shape a world once took, taken apart. It wants to be put back.' },
      { name: 'Hammer of Remaking', icon: '🔨', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It unmakes so that something better can be made, and is not fussy about what.' },
      { name: 'Pile of Old Epochs', icon: '🗃️', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'Ages that were unmade, heaped up and still grumbling.' },
      { name: 'Shard of a Former Sky', icon: '🔷', element: 'water', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'A sky that was, before somebody chose another.' },
      { name: 'Regret of a Maker', icon: '🕯️', element: 'fire', damageType: 'soul', description: 'Every maker regrets something. This is one of them, walking about.' },
      { name: 'Seam-Stitcher', icon: '🧷', element: 'wood', damageType: 'qi', description: 'It stitches unmade worlds back together, badly.' },
      { name: 'Kiln of Remaking', icon: '🌋', element: 'fire', damageType: 'physical', bulk: 1.3, description: 'Unmade worlds go in, and come out as something else.' },
      { name: 'The Unmaker', icon: '🕳️', element: null, damageType: 'qi', boss: true, bulk: 1.55, bite: 1.25, description: 'It takes worlds apart so they can be made again, and has never once put one back itself.' },
    ],
  },
  {
    id: 'forgeOfGenesis',
    name: 'The Forge of Genesis',
    realms: [32, 32],
    qiDensity: 24.9,
    description: 'Where universes are made, hammered out of nothing on an anvil the size of a sky. The smiths do not take kindly to visitors.',
    denizens: [
      { name: 'Genesis Smith', icon: '🔥', element: 'metal', damageType: 'physical', description: 'It hammers universes out of nothing, and you are in the way of the hammer.' },
      { name: 'Wild Genesis Spark', icon: '✴️', element: 'fire', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'A spark struck off a new universe that never landed anywhere. It is landing on you.' },
      { name: 'Anvil Guardian', icon: '🛡️', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It has guarded the anvil of genesis since the first universe was struck on it.' },
      { name: 'Bellows of Creation', icon: '🌬️', element: 'wood', damageType: 'qi', description: 'It breathes on the forge of genesis, and on you, hard.' },
      { name: 'Quench of Worlds', icon: '💦', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'The water new universes are quenched in. It hisses at you.' },
      { name: 'The Smith of the First Universe', icon: '⚒️', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'It struck the first universe out of nothing on this anvil, and is still deciding whether it did it right.' },
    ],
  },
  // Boundless Transcendent to the Nameless One: the rooms past space and time, the gap between
  // universes, the hall of every life, and the last page of the Dao.
  {
    id: 'roomsBeyondSpace',
    name: 'The Rooms Beyond Space',
    realms: [33, 33],
    qiDensity: 26.2,
    description: 'Space, time and cause, walked out of like rooms. The doors stand open behind you, and things have followed you through.',
    denizens: [
      { name: 'Doorless Room', icon: '🚪', element: null, damageType: 'soul', description: 'A room with no door in or out. It wants one, and you look like a door.' },
      { name: 'Causeless Effect', icon: '💥', element: 'fire', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'It happened for no reason, and keeps happening, mostly to you.' },
      { name: 'Spaceless Giant', icon: '🦍', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'Too large for space, so it left.' },
      { name: 'Timeless Hound', icon: '🐕', element: 'water', damageType: 'physical', bite: 1.2, description: 'It is always about to bite. Then it has.' },
      { name: 'Threshold Keeper', icon: '🛎️', element: 'metal', damageType: 'soul', description: 'It keeps the last threshold before boundlessness, and asks every traveller the same question.' },
      { name: 'The Boundless Walker', icon: '♾️', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It walked out of space and time an age ago, and has been walking ever since, through whatever it likes.' },
    ],
  },
  {
    id: 'gapBetweenUniverses',
    name: 'The Gap Between Universes',
    realms: [33, 34],
    qiDensity: 27.6,
    description: 'The thin dark between one universe and the next, where travellers cross and things wait for them.',
    denizens: [
      { name: 'Crossing Ferryman', icon: '⛵', element: 'water', damageType: 'soul', description: 'It ferries cultivators between universes, and some of them it keeps.' },
      { name: 'Stray Star', icon: '💫', element: 'fire', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'A star that wandered out of its universe and cannot find the way back.' },
      { name: 'Border Wyrm', icon: '🦕', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'It coils along the border of two universes and eats whatever tries to cross.' },
      { name: 'Lost Traveller', icon: '🧳', element: 'metal', damageType: 'physical', description: 'A cultivator lost between universes so long they forgot which was theirs.' },
      { name: 'Echo of Another World', icon: '🌐', element: 'wood', damageType: 'soul', description: 'A sound from a universe that is not yours, still carrying.' },
      { name: 'Gapwing', icon: '🦇', element: 'wood', damageType: 'qi', bite: 1.2, description: 'It roosts in the gaps between worlds and hunts by the light leaking through.' },
      { name: 'Universe-Eater Larva', icon: '🪱', element: 'earth', damageType: 'qi', bulk: 1.2, description: 'Small, for now. It has only eaten a few universes.' },
      { name: 'The Keeper of the Crossing', icon: '⚓', element: null, damageType: 'qi', boss: true, bulk: 1.5, bite: 1.2, description: 'It decides who crosses between universes, and has never once been asked nicely.' },
    ],
  },
  {
    id: 'hallOfPastLives',
    name: 'The Hall of Past Lives',
    realms: [34, 35],
    qiDensity: 29.1,
    description: 'Every life you have lived stands in this hall, and every life anyone has lived. Not all of them are glad to see you.',
    denizens: [
      { name: 'Forgotten Self', icon: '👥', element: null, damageType: 'soul', description: 'A life you lived and do not remember. It remembers you.' },
      { name: 'Ancestral Ghost', icon: '👻', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.3, description: 'An ancestor of somebody, perhaps of you, and still disappointed.' },
      { name: 'Life-Long Grudge', icon: '🗡️', element: 'metal', damageType: 'physical', bite: 1.2, description: 'A grudge carried through a whole life and into the next.' },
      { name: 'Wheel Guardian', icon: '☸️', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It guards the wheel of lives, and does not like it turned backwards.' },
      { name: 'Memory of a Death', icon: '🥀', element: 'wood', damageType: 'soul', description: 'How one of your lives ended. It would like to show you again.' },
      { name: 'Reborn Hero', icon: '⚔️', element: 'fire', damageType: 'qi', description: 'A hero in one life, a beast in the next, and still fighting the same war.' },
      { name: 'Unfinished Vow', icon: '📿', element: 'water', damageType: 'qi', description: 'A vow a past life made and never kept. It is still waiting.' },
      { name: 'The First of Your Lives', icon: '🌑', element: null, damageType: 'qi', boss: true, bulk: 1.55, bite: 1.25, description: 'The first life you ever lived, grown old and strange in the hall, and not ready to be left behind.' },
    ],
  },
  {
    id: 'unwrittenPage',
    name: 'The Unwritten Page',
    realms: [35, 35],
    qiDensity: 30.8,
    description: 'The last page of the Dao, still blank. Whatever is written here is written into everything.',
    denizens: [
      { name: 'Living Ink', icon: '✍️', element: 'water', damageType: 'soul', description: 'Ink with a will of its own, and a name it would like to write.' },
      { name: 'Erased Name', icon: '📛', element: 'fire', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'A name somebody wrote here and somebody else rubbed out. It has not forgiven either.' },
      { name: 'Margin of the Dao', icon: '📃', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'The edge of the last page, folded over and very heavy.' },
      { name: 'Wordless Beast', icon: '🦁', element: 'metal', damageType: 'physical', bite: 1.2, description: 'A beast with no name, because nobody has dared to write one for it.' },
      { name: 'Final Stroke', icon: '〰️', element: 'wood', damageType: 'qi', description: 'The last stroke of a character never finished. It cuts like one.' },
      { name: 'The Nameless', icon: '⬛', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'It has no name and wants none. It is what you will be, if you get past it.' },
    ],
  },
  {
    id: 'theGapsBetween',
    name: 'The Gaps Between',
    realms: [36, 37],
    qiDensity: 32.4,
    description: 'The space between one universe and the next. Nothing was ever meant to be here, and a great deal is.',
    denizens: [
      { name: 'Seam Crawler', icon: '🪱', element: 'earth', damageType: 'physical', description: 'It lives in the join between two universes, and has never had to choose one.' },
      { name: 'Starless Pike', icon: '🐟', element: 'metal', damageType: 'physical', bulk: 0.7, bite: 1.3, description: 'It hunts by the light it does not have, and you have light.' },
      { name: 'Stillborn World', icon: '🌑', element: 'earth', damageType: 'qi', bulk: 1.5, description: 'A universe that never started. It is very small now, and very heavy.' },
      { name: 'Hollow Tide', icon: '🌊', element: 'water', damageType: 'qi', description: 'A tide with no sea under it, coming in from nowhere and going back to the same place.' },
      { name: 'Roadless Wanderer', icon: '🚶', element: 'fire', damageType: 'soul', description: 'A walker who came too far to turn round. It will ask whether you know the way, and then it will take yours.' },
      { name: 'Keeper of the Last Gap', icon: '🕳️', element: null, damageType: 'qi', boss: true, lower: true, bulk: 1.6, bite: 1.3, description: 'Something has to stand at the far end of the gaps. It has never once asked why.' },
    ],
  },
  {
    id: 'theAbyssUnderTheOrigin',
    name: 'The Abyss Under the Origin',
    realms: [36, 37],
    qiDensity: 34,
    description: 'Everything came up from the Origin. This is what the Origin came up from, and it has not stopped being deep.',
    denizens: [
      { name: 'Undertow of Being', icon: '🌀', element: 'water', damageType: 'qi', description: 'It pulls at whatever exists, gently and without end. So far, everything has gone.' },
      { name: 'First Hunger', icon: '🦷', element: 'fire', damageType: 'soul', bulk: 0.7, bite: 1.3, description: 'Before there was anything to eat, this was already hungry.' },
      { name: 'World Bottomfeeder', icon: '🦞', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'Dead universes sink. This is what meets them at the bottom.' },
      { name: 'Pale Abyssal', icon: '👁️', element: 'metal', damageType: 'soul', description: 'It has never seen light, and it has eyes all the same. It keeps them for looking at you.' },
      { name: 'Pact Broker', icon: '🤝', element: 'wood', damageType: 'qi', description: 'It will give you anything for something you will not miss until later.' },
      { name: 'The Depth That Looks Back', icon: '⚫', element: null, damageType: 'soul', boss: true, bulk: 1.6, bite: 1.3, description: 'It has been down here longer than down has been a direction.' },
    ],
  },
  {
    id: 'whereTheRulesCameUndone',
    name: 'Where the Rules Came Undone',
    realms: [38, 39],
    qiDensity: 35.6,
    description: 'A country where the laws have been untied. Stones fall upward on some days, and on others there is no up.',
    denizens: [
      { name: 'Upward Stone', icon: '🪨', element: 'earth', damageType: 'physical', bulk: 1.5, description: 'It fell off the ground some time ago and is still going. It stops for nothing but you.' },
      { name: 'Two-Way Arrow', icon: '🏹', element: 'metal', damageType: 'physical', bulk: 0.7, bite: 1.3, description: 'It hits before it is loosed, and again after.' },
      { name: 'Slipped Chain', icon: '🔗', element: 'metal', damageType: 'qi', description: 'It held something once. What it held is the reason this place is like this.' },
      { name: 'Unruled Flame', icon: '🔥', element: 'fire', damageType: 'qi', description: 'It burns water and it burns cold, and it has started on the idea of burning.' },
      { name: 'Uncounted Cat', icon: '🐈', element: 'wood', damageType: 'soul', description: 'There is one of it, or none, or nine, and it is not telling.' },
      { name: 'The Last Binding', icon: '🪢', element: 'earth', damageType: 'physical', boss: true, lower: true, bulk: 1.6, bite: 1.3, description: 'The only rule left here, and it knows it. It would very much like to hold something again.' },
    ],
  },
  {
    id: 'theMakersWorkshop',
    name: 'The Maker’s Workshop',
    realms: [38, 39],
    qiDensity: 37.2,
    description: 'Where whatever made the worlds left its tools lying and its trial pieces unburned. Some of them have got up.',
    denizens: [
      { name: 'Trial Piece', icon: '🧩', element: 'earth', damageType: 'physical', description: 'Practice for a mountain, or a person. It was never told which, and it has tried both.' },
      { name: 'Discarded Sun', icon: '🌞', element: 'fire', damageType: 'qi', bite: 1.2, description: 'It came out too small, and it was thrown in a corner. It has burned there ever since, out of spite.' },
      { name: 'Living Clay', icon: '🏺', element: 'wood', damageType: 'physical', bulk: 1.5, description: 'It was left out wet. It has been shaping itself, badly, for a very long time.' },
      { name: 'Hand of the Maker', icon: '✋', element: 'metal', damageType: 'physical', bulk: 0.7, bite: 1.3, description: 'It was left behind with the tools. It still reaches for whatever is unfinished.' },
      { name: 'Mould of a Beast', icon: '🫙', element: 'water', damageType: 'soul', description: 'Every beast was poured from this. It is still trying to pour.' },
      { name: 'The First Attempt', icon: '🗿', element: null, damageType: 'qi', boss: true, bulk: 1.6, bite: 1.3, description: 'The first thing ever made, made badly, and kept. It has had a long time to think about that.' },
    ],
  },
  {
    id: 'theStruckOutPages',
    name: 'The Struck-Out Pages',
    realms: [40, 41],
    qiDensity: 38.8,
    description: 'Every page the world was drafted on before the one that stayed. In a thousand hands, here, you never happened.',
    denizens: [
      { name: 'Struck-Out Hero', icon: '🗡️', element: 'metal', damageType: 'physical', description: 'The story wanted a hero once, and then thought better of it. The hero did not.' },
      { name: 'Crossed-Out Ending', icon: '🔚', element: 'fire', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'It was how everything was going to finish. It would still like to.' },
      { name: 'Spreading Blot', icon: '💧', element: 'water', damageType: 'qi', bulk: 1.5, description: 'One slip of a pen, and it has been getting larger ever since.' },
      { name: 'Unlived Day', icon: '📅', element: 'wood', damageType: 'soul', description: 'A day cut from the calendar before anyone had it. It wants one of yours.' },
      { name: 'Handless Scribe', icon: '🪶', element: 'earth', damageType: 'soul', description: 'It was paid to copy the world out. It lost the hands and kept the job.' },
      { name: 'The Last Correction', icon: '✒️', element: null, damageType: 'soul', boss: true, lower: true, bulk: 1.6, bite: 1.3, description: 'It offers to fix everything you have ever regretted. It does not stop at those.' },
    ],
  },
  {
    id: 'theHourThatStays',
    name: 'The Hour That Stays',
    realms: [40, 41],
    qiDensity: 40.4,
    description: 'There are no more years here. There is this one hour, which does not end, and those who have been standing in it.',
    denizens: [
      { name: 'Seated Sage', icon: '🧘', element: 'earth', damageType: 'soul', description: 'They sat down to wait out one hour. Nobody has told them.' },
      { name: 'Unfalling Leaf', icon: '🍂', element: 'wood', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'It let go of its branch, and it has not reached the ground. In all that time it has grown an edge.' },
      { name: 'Worn Mountain', icon: '⛰️', element: 'earth', damageType: 'physical', bulk: 1.6, description: 'Time has worn it down to exactly this, and can do no more.' },
      { name: 'Last Candle', icon: '🕯️', element: 'fire', damageType: 'qi', description: 'Everything else has gone out. It is not going to, and it does not forgive you for being warm.' },
      { name: 'Hound of the Same Hour', icon: '🐕', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It has caught you already. It has been catching you, in this same hour, for ever.' },
      { name: 'The One Who Stayed', icon: '♾️', element: null, damageType: 'qi', boss: true, bulk: 1.7, bite: 1.35, description: 'Everyone else went on, or ended. It did neither, and it has kept you a place.' },
    ],
  },
];

export const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1)))
    .join('');

const round3 = (n: number) => {
  const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 2));
  return Math.round(n / mag) * mag;
};

/**
 * The beast core the beasts of a realm drop: a tier for each of the mortal ranks up to Core
 * Formation's fourth, then the fifth from Earth Immortal, the sixth from Golden Immortal, the seventh
 * from Immortal King and the eighth from Immortal Venerate. Anything that asks a cultivator for
 * "a core of your realm" asks for this one (systems/curse.ts), so it is one they can get.
 */
export function coreOfRealm(realm: number): string {
  return realm >= 16 ? 'beast_core_8'
    : realm >= 14 ? 'beast_core_7'
    : realm >= 12 ? 'beast_core_6'
    : realm >= 9 ? 'beast_core_5'
    : `beast_core_${Math.max(1, Math.min(4, realm - 1))}`;
}

/**
 * What a monster at this rank drops, escalating with the rank rather than repeating tier four.
 *
 * Immortal materials start at the Earth Immortal rank and not before: the Sundered Monastery and
 * the Severed Sky are mortal ground, and a mortal beast that drops Immortal Jade would be telling
 * the player something about the world that is not true. The mortal ranks above Core Formation get
 * two bands of their own, because four ranks all dropping the same beast core is a ladder whose
 * loot stopped climbing while everything else kept going.
 */
function lootFor(id: string, realm: number, boss: boolean) {
  const core = coreOfRealm(realm);
  const rare =
    realm >= 39 ? 'unwritten_ink'
    : realm >= 36 ? 'abyss_pearl'
    : realm >= 33 ? 'boundless_mote'
    : realm >= 30 ? 'genesis_spark'
    : realm >= 27 ? 'law_shard'
    : realm >= 24 ? 'primordial_qi'
    : realm >= 21 ? 'severed_thread'
    : realm >= 18 ? 'dao_seal'
    : realm >= 14 ? 'dao_fragment'
    : realm >= 11 ? 'void_iron'
    : realm >= 9 ? 'immortal_jade'
    : realm >= 7 ? 'ascendant_marrow'
    : realm >= 5 ? 'spirit_shard'
    : null;
  const loot = [{ itemId: core, min: boss ? 2 : 1, max: boss ? 4 : 2, chance: boss ? 1 : 0.45 }];
  // A piece of the monster itself, which its band's forging asks for (monsterParts.ts).
  if (MONSTER_PARTS[id]) loot.unshift({ itemId: partId(id), min: 1, max: boss ? 2 : 1, chance: boss ? 1 : 0.4 });
  if (rare) loot.push({ itemId: rare, min: 1, max: boss ? 3 : 1, chance: boss ? 0.6 : 0.12 });
  return loot;
}

export function monsterFor(b: Blueprint, realm: number, stage: number): MonsterDef {
  const p = REALMS[realm].stats;
  const boss = !!b.boss;
  const bulk = (b.bulk ?? 1) * (boss ? BOSS.hp : 1);
  const bite = (b.bite ?? 1) * (boss ? BOSS.attack : 1);
  return {
    id: slug(b.name),
    name: b.name,
    icon: b.icon,
    realm,
    // Kept to the stages the realm has: every realm here has four, and a stage of six named none,
    // so forty-odd monsters read "Nascent Soul," with nothing after it. Only the label reads it.
    stage: Math.min(stage, REALMS[realm].stageNames.length - 1),
    hp: round3(p.hp * VS_PLAYER.hp * bulk),
    attack: round3(p.attack * VS_PLAYER.attack * bite),
    accuracy: round3(p.accuracy * VS_PLAYER.accuracy * (boss ? BOSS.accuracy : 1)),
    evasion: round3(p.evasion * VS_PLAYER.evasion * (boss ? BOSS.evasion : 1)),
    defense: round3(p.defense * VS_PLAYER.defense * (boss ? BOSS.defense : 1)),
    attackIntervalSec: boss ? 3 : 2.4,
    element: b.element,
    damageType: b.damageType,
    // Path experience and stones have to keep pace with the rank or the top of the ladder is a
    // grind against numbers that stopped growing.
    pathXp: round3(p.hp * 0.9 * (boss ? 4 : 1)),
    spiritStones: [round3(p.maxQi * 0.6 * (boss ? 5 : 1)), round3(p.maxQi * 1.1 * (boss ? 5 : 1))] as [number, number],
    loot: lootFor(slug(b.name), realm, boss),
    description: b.description,
    ...(boss ? { boss: true } : {}),
  };
}

export function highRealmMonsters(): MonsterDef[] {
  const out: MonsterDef[] = [];
  for (const region of REGIONS_HIGH) {
    const [lo, hi] = region.realms;
    region.denizens.forEach((b, i) => {
      // Spread the denizens across the two ranks the place covers, bosses at the top.
      // Where the boss keeps the lower rank, the ordinary ones lean the other way, so both ranks stay full.
      const lowered = region.denizens.some((d) => d.lower);
      const realm = b.boss ? (b.lower ? lo : hi) : lo + ((i % 2 === 1) !== lowered ? hi - lo : 0);
      out.push(monsterFor(b, realm, b.boss ? 6 : (i % 3) * 3));
    });
  }
  return out;
}

export function highRealmRegions(): RegionDef[] {
  return REGIONS_HIGH.map((r) => ({
    id: r.id,
    name: r.name,
    realmBand: r.realms[0] === r.realms[1] ? REALMS[r.realms[0]].name : `${REALMS[r.realms[0]].name} – ${REALMS[r.realms[1]].name}`,
    qiDensity: r.qiDensity,
    monsters: r.denizens.map((b) => slug(b.name)),
    description: r.description,
  }));
}

/**
 * The parts of every high monster as items, priced by the rank they come from, as a kill's spirit
 * stones are. A boss's part is worth three of an ordinary one.
 */
export function highRealmParts(): ItemDef[] {
  return highRealmMonsters()
    .filter((m) => MONSTER_PARTS[m.id])
    .map((m) => {
      const def = MONSTER_PARTS[m.id];
      return {
        id: partId(m.id),
        name: def.name,
        category: 'material' as const,
        icon: def.icon,
        sellPrice: round3(REALMS[m.realm].stats.maxQi * 0.3 * (m.boss ? 3 : 1)),
        description: def.description,
      };
    });
}

/** Each high region's parts, ordinary first and the boss's last, with the rank the region starts at. */
export function highRegionParts(): { regionId: string; floor: number; parts: string[]; bossParts: string[] }[] {
  return REGIONS_HIGH.map((r) => {
    const ids = r.denizens.map((b) => ({ id: slug(b.name), boss: !!b.boss })).filter((d) => MONSTER_PARTS[d.id]);
    return {
      regionId: r.id,
      floor: r.realms[0],
      parts: ids.filter((d) => !d.boss).map((d) => partId(d.id)),
      bossParts: ids.filter((d) => d.boss).map((d) => partId(d.id)),
    };
  });
}
