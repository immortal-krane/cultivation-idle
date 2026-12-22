import { amount, an, sentence } from '../engine/numText';
import { gradeForRealm, oldGradeForRealm, type OldGrade } from './grades';
import { LADDER_TOP, STANCE_BOOST, STUN_STRIKE_SHARE, lateGrowth } from './techniqueLadder';
import { REALMS } from './realms';
import type { BaseElement, CultivationManualDef, ItemDef, MonsterDef, PathId, TechniqueDef } from './types';

/**
 * The owner's technique catalogue (docs/TECHNIQUES.md, 2026-10-16), made into the game: hand-written
 * arts for every combat path from Mortal to Primordial grade, and twelve cultivation methods.
 *
 * The ladder (techniqueLadder.ts) teaches two arts a rank and is generated; these are taught by
 * scrolls, found on the bosses of their realm and, up to Heaven grade, in a sect's Scripture
 * Pavilion. Each is a little stronger than the ladder's art of its rank, because somebody thought
 * about it, and each does what its line in the catalogue says it does, as near as a fight allows.
 *
 * Numbers follow the ladder's own curve at the art's realm, so they never fall behind: a multiplier
 * says how much better an art is than swinging, not how strong you are.
 */

type Kind = 'strike' | 'multi' | 'pierce' | 'burst' | 'control' | 'drain' | 'stance' | 'guard' | 'mend' | 'shred' | 'suppress' | 'dot' | 'venom' | 'detonate' | 'chain' | 'speed';

interface Row {
  name: string;
  /**
   * The grade the catalogue gave it on the old twelve-step ladder. History only: an art's grade is
   * now its realm's band (data/grades.ts, 2026-11-11).
   */
  grade: OldGrade;
  kind: Kind;
  hits?: number;
  element?: BaseElement;
  /** The catalogue's line, which is what the art is. */
  text: string;
  /** The realm it opens at. */
  realm?: number;
  /** A share of its kind's damage, for an art that measured above the plain arts of its path (docs/COMBAT-DAO-SIM.md). */
  power?: number;
}

const P = (name: string, grade: OldGrade, kind: Kind, text: string, extra: Partial<Row> = {}): Row => ({ name, grade, kind, text, ...extra });
/**
 * The realm an art opens at, written beside it (2026-11-11). It was worked out from its grade and
 * its place in the list, so adding or regrading one moved the others.
 */
const at = (realm: number, row: Row): Row => ({ ...row, realm });
/**
 * An art written after grades became bands (2026-11-12): its old grade is only its realm's, kept so
 * a row reads like the others.
 */
const late = (realm: number, name: string, kind: Kind, text: string, extra: Partial<Row> = {}): Row => at(realm, P(name, oldGradeForRealm(realm), kind, text, extra));

const ARTS: Record<PathId, Row[]> = {
  soul: [
    at(0, P('Still Pond Meditation', 'mortal', 'stance', 'Settles distracting thoughts and improves concentration.')),
    at(1, P('Spirit Lantern Visualization', 'spiritual', 'pierce', 'Forms an inner light that sharpens spiritual perception.')),
    at(3, P('Seven Bells Soul Guard', 'earth', 'guard', 'Raises successive mental barriers against spiritual attacks.')),
    at(4, P('Thousand Threads Spirit Sense', 'heaven', 'multi', 'Splits perception into fine strands, and each finds its own way in.', { hits: 4 })),
    at(5, P('Dream-Walking Butterfly Art', 'heaven', 'control', 'Sends your awareness into a foe’s dreams and holds them there.')),
    at(6, P('Soul Needle Scripture', 'king', 'pierce', 'Compresses spiritual force into precise piercing attacks.')),
    at(8, P('Mirror Palace Soul Canon', 'emperor', 'suppress', 'Creates false spiritual signatures that confuse hostile perception.')),
    at(9, P('Ninefold Soul Lotus', 'saint', 'mend', 'Nine layers of petals around the soul, each closing over what was hurt.')),
    at(11, P('Undying Ember Soul Scripture', 'immortal', 'drain', 'Keeps one spark of the soul alight by feeding it on the foe.')),
    at(15, P('Primordial True-Self Canon', 'primordial', 'burst', 'Knows itself so completely that whatever is false breaks against it.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Lamp Soul Sutra', 'pierce', 'Lights a lamp in the sea of consciousness whose beam finds any hidden thought.'),
    late(16, 'Venerable Mind Palace Canon', 'guard', 'Builds a palace of will around the soul, every gate barred from within.'),
    late(19, 'Ancestral Soul Bell', 'control', 'Strikes a bell only souls can hear, and leaves them ringing.'),
    late(22, 'Fate-Reading Soul Art', 'suppress', 'Reads where an opponent’s intent will go and stands there first.'),
    late(25, 'Primordial Spirit Sea', 'burst', 'Lets the whole sea of consciousness rise as one wave.'),
    late(27, 'Chaos Mind Forge', 'pierce', 'Hammers scattered thoughts into a single blade of will.'),
    late(30, 'Origin Soul Mirror', 'mend', 'Shows the soul its own first shape, and the soul remembers it.'),
    late(32, 'Genesis Thought Seeds', 'multi', 'Plants small thoughts in a foe’s mind that bloom all at once.', { hits: 4 }),
    late(34, 'Boundless Soul Sky', 'guard', 'Spreads the soul so wide that a blow finds nothing to strike.'),
    late(37, 'Nameless Self Canon', 'suppress', 'Forgets its own name so that no curse or claim can hold it.'),
    late(40, 'Eternal Soul Lamp', 'burst', 'Burns the lamp that was lit at the first breath, all at once.'),
  ],
  quan: [
    at(0, P('Iron Reed Conditioning', 'mortal', 'guard', 'Develops a body that bends under impact without breaking.')),
    at(1, P('Bronze Bell Body Art', 'spiritual', 'guard', 'Uses qi vibrations to reinforce skin and muscle.')),
    at(3, P('Jade Marrow Washing Scripture', 'earth', 'mend', 'Purifies marrow and strengthens the body’s recovery.')),
    at(3, P('Hundred Beasts Sinew Canon', 'earth', 'multi', 'Adapts movement patterns from spiritual beasts.', { hits: 3 })),
    at(4, P('Mountain-Carrying Titan Art', 'heaven', 'stance', 'Builds immense strength and a stable fighting stance.')),
    at(6, P('Thunder-Forged Meridian Body', 'king', 'burst', 'Tempers the body with controlled spiritual lightning.')),
    at(8, P('Crimson Furnace Blood Scripture', 'emperor', 'drain', 'Refines blood into a powerful reserve of vitality.')),
    at(9, P('Diamond Lotus Saint Body', 'saint', 'guard', 'Combines hardened defences with flexible internal qi circulation.')),
    at(11, P('Ash-Rebirth Body Canon', 'immortal', 'mend', 'Rebuilds damaged flesh by consuming stored vitality.')),
    at(15, P('World-Bearing Primordial Frame', 'primordial', 'stance', 'Develops a body capable of bearing extraordinary spiritual pressure.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Body of a Hundred Forgings', 'guard', 'Hammers the body a hundred times until it rings like struck gold.'),
    late(16, 'Venerable Dragon-Elephant Frame', 'stance', 'Gives the body the strength of a dragon and the weight of an elephant.'),
    late(19, 'Ancestral Blood Furnace', 'drain', 'Lights a furnace in the blood that feeds on every blow it lands.'),
    late(22, 'Fate-Defying Bone Canon', 'guard', 'Rebuilds the bones so that what was written for them no longer holds.'),
    late(25, 'Primordial Giant’s Body', 'burst', 'Wakes the giant every body remembers from before the world was small.'),
    late(27, 'Chaos-Tempered Flesh', 'mend', 'Tempers flesh in chaos qi until a wound forgets it was made.'),
    late(30, 'Origin Marrow Rebirth', 'mend', 'Returns the marrow to its first purity and lets the body grow again from it.'),
    late(32, 'Genesis Star Body', 'stance', 'Gathers starlight into the meridians until the body burns with it.'),
    late(34, 'Boundless Vajra Body', 'guard', 'A body without an edge to break and without a limit to its weight.'),
    late(37, 'Abyss-Forged Sinews', 'multi', 'Sinews drawn from the deep, quick as a snapping cable.', { hits: 3 }),
    late(40, 'Eternal Undying Frame', 'drain', 'A frame that takes back from the world whatever the world takes from it.'),
  ],
  jian: [
    at(0, P('Willow Leaf Sword Forms', 'mortal', 'multi', 'Light cuts, deflections, and economical footwork.', { hits: 2 })),
    at(1, P('Returning Swallow Sword', 'spiritual', 'drain', 'Links retreating cuts into sudden counterattacks.')),
    at(3, P('Rain-on-Jade Sword Scripture', 'earth', 'shred', 'Repeated precise strikes steadily erode defences.')),
    at(4, P('Moon Beneath the Water', 'heaven', 'pierce', 'Conceals the true blade among reflected sword images.')),
    at(6, P('One Thread Severing Art', 'king', 'burst', 'Concentrates sword qi onto a single narrow cutting line.')),
    at(8, P('Thousand Peaks Flying Sword Canon', 'emperor', 'multi', 'Coordinates flying swords as an advancing mountain range.', { hits: 5 })),
    at(9, P('Sword Without Sound', 'saint', 'control', 'Suppresses the spiritual disturbance preceding a strike.')),
    at(11, P('Horizon-Parting Sword Scripture', 'immortal', 'strike', 'Extends a cut across great distances through spatial insight.')),
    at(13, P('Heaven’s Verdict Sword', 'divine', 'shred', 'Marks an opponent before delivering a concentrated descending strike.')),
    at(15, P('Origin-Severing Sword Canon', 'primordial', 'suppress', 'Cuts the root a foe’s strength grows from.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Thread Sword Canon', 'pierce', 'Draws sword qi into one golden thread that slips through any guard.'),
    late(16, 'Venerable Falling River Sword', 'multi', 'Lets sword light pour from above like a river off a cliff.', { hits: 4 }),
    late(19, 'Ancestral Sword Mirror', 'burst', 'Reflects every sword the cultivator has drawn into a single cut.'),
    late(22, 'Fate-Cutting Sword Sutra', 'shred', 'Severs the threads that hold an opponent’s protections in place.'),
    late(25, 'Edge Before All Edges', 'pierce', 'Remembers the first sharpness, from before anything was cut.'),
    late(27, 'Chaos-Carving Sword Scripture', 'multi', 'Carves order out of chaos one stroke at a time.', { hits: 5 }),
    late(30, 'Sword Returning to Origin', 'burst', 'Sends the sword back to where swords began, and everything in its way with it.'),
    late(32, 'Genesis Sword Script', 'control', 'Writes a law of stillness in the air with the sword’s tip.'),
    late(34, 'Boundless Sword Sea', 'multi', 'Fills the horizon with sword qi that has no shore.', { hits: 6 }),
    late(37, 'Nameless Sword, Unwritten Cut', 'suppress', 'A cut without a name, which nothing knows how to answer.'),
    late(40, 'One Sword for Eternity', 'burst', 'One sword, held for an age and released once.'),
  ],
  dao: [
    at(0, P('Hidden Sleeve Knife', 'mortal', 'pierce', 'Conceals a short blade within ordinary hand movements.')),
    at(1, P('Butcher’s Clean Cut', 'spiritual', 'shred', 'Targets openings with minimal wasted motion.')),
    at(3, P('Twin Fang Knife Dance', 'earth', 'multi', 'Uses paired knives for trapping and rapid counterattacks.', { hits: 2 })),
    at(3, P('Red Sand Saber Scripture', 'earth', 'control', 'Sweeping cuts obscure the timing of the next attack.', { power: 0.6 })),
    at(4, P('Returning Crescent Blade', 'heaven', 'pierce', 'Sends curved blade qi around shields and obstacles.')),
    at(6, P('Night Ferry Assassination Art', 'king', 'burst', 'Masks killing intent until the final approach.')),
    at(8, P('Mountain-Splitting Tyrant Saber', 'emperor', 'strike', 'Sacrifices subtlety for overwhelming downward strikes.')),
    at(9, P('Empty Scabbard Execution', 'saint', 'burst', 'Stores blade intent in the sheath for a single explosive draw.')),
    at(11, P('Nine Horizons Severing Saber', 'immortal', 'multi', 'Chains long-reaching cuts through successive retreat routes.', { hits: 3 })),
    at(13, P('Dusk That Ends the Heavens', 'divine', 'suppress', 'Forms a vast dark blade arc that suppresses opposing light and qi.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Crow Sunset Saber', 'drain', 'Each cut drinks the light as dusk drinks the sun.'),
    late(16, 'Venerable Tiger Descends', 'strike', 'Falls like a tiger from a cliff, all its weight in one blow.'),
    late(19, 'Ancestral Butcher’s Canon', 'shred', 'Knows the joints of every creature and cuts only there.'),
    late(22, 'Fate-Ending Saber', 'burst', 'Brings down the saber at the point where a life was written to end.'),
    late(25, 'Primordial Beast-Cleaving Art', 'multi', 'The cuts the first hunters made against the first beasts.', { hits: 3 }),
    late(27, 'Chaos Tide Saber Scripture', 'drain', 'Rides the tide of a fight and takes back what it spends.'),
    late(30, 'Saber Without Return', 'burst', 'A saber that, once drawn, does not go back into its sheath.'),
    late(32, 'Genesis Dawn Cleaver', 'strike', 'Cuts the dark from the light the way the first morning did.'),
    late(34, 'Boundless Horizon Saber', 'multi', 'Each cut reaches the horizon, and the next one starts from there.', { hits: 4 }),
    late(37, 'Abyss-Drinking Saber', 'drain', 'A blade that drinks from the abyss and is never full.'),
    late(40, 'Eternal Dusk Saber', 'suppress', 'Brings the evening down on everything in reach.'),
  ],
  qiang: [
    at(0, P('Gatekeeper’s Six Thrusts', 'mortal', 'multi', 'Reliable thrusts and guards for holding a narrow position.', { hits: 6 })),
    at(1, P('Coiling Reed Spear', 'spiritual', 'drain', 'Flexible movements redirect attacks into immediate thrusts.')),
    at(3, P('Hundred-Pace Heartseeker', 'earth', 'pierce', 'Delivers accurate spear qi at medium range.')),
    at(4, P('Flood Dragon Spear Scripture', 'heaven', 'multi', 'Builds pressure through continuous spiraling attacks.', { hits: 4 })),
    at(6, P('Returning Tide Spear', 'king', 'multi', 'Draws back an attack’s remaining force for a second impact.', { hits: 2 })),
    at(8, P('Army-Breaking Banner Spear', 'emperor', 'shred', 'Splits coordinated defences and disrupts battle lines.')),
    at(9, P('Still Point Saint Spear', 'saint', 'control', 'Holds a precise threat that punishes entry into its range.')),
    at(11, P('Star-Nailing Spear Canon', 'immortal', 'suppress', 'Nails a foe’s spirit in place with points of starlight.')),
    at(13, P('Heavenly Pillar Overturning Art', 'divine', 'burst', 'Converts a planted spear into the pivot of a devastating strike.')),
    at(15, P('First Light Pierces Chaos', 'primordial', 'pierce', 'Concentrates immense power into a single advancing point.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Dragon Rising Spear', 'multi', 'Three thrusts that coil upward like a dragon leaving the water.', { hits: 3 }),
    late(16, 'Venerable Mountain-Piercing Spear', 'pierce', 'Goes through a mountain rather than around it.'),
    late(19, 'Ancestral War Banner Spear', 'shred', 'The spear the first army followed, which broke every wall it met.'),
    late(22, 'Fate-Pinning Spear', 'control', 'Nails a foe to the moment it stands in.'),
    late(25, 'Primordial Comet Spear', 'burst', 'Throws the whole body behind the spear like a falling star.'),
    late(27, 'Chaos-Threading Spear Canon', 'pierce', 'Finds the one straight line through a storm of qi.'),
    late(30, 'Spear of the First Line', 'strike', 'Draws the first straight line there ever was, through the foe.'),
    late(32, 'Genesis Heaven-Nailing Spear', 'suppress', 'Pins the heavens above a foe so that they press down on it.'),
    late(34, 'Boundless Pursuit Spear', 'multi', 'Follows a fleeing foe through every step it takes.', { hits: 5 }),
    late(37, 'Void-Threading Spear', 'pierce', 'Passes through the gaps between places to strike from nowhere.'),
    late(40, 'Eternal Pillar Spear', 'burst', 'Plants the spear as a pillar that holds up the sky, then brings it down.'),
  ],
  gun: [
    at(0, P('Traveling Monk’s Staff', 'mortal', 'control', 'Practical guards, sweeps, and disarming strikes.')),
    at(1, P('Bamboo in the Wind', 'spiritual', 'guard', 'Redirects force through flexible circular movements.')),
    at(3, P('Stone Bridge Guardian Art', 'earth', 'guard', 'Holds ground against multiple attackers.')),
    at(4, P('Eight Directions Sweeping Staff', 'heaven', 'multi', 'Covers surrounding space with linked strikes.', { hits: 4 })),
    at(6, P('River-Turning Dragon Pole', 'king', 'control', 'Uses spiraling force to upset balance and deflect projectiles.')),
    at(8, P('Mountain Bell Resonance Staff', 'emperor', 'dot', 'Transmits repeated vibrations through an opponent’s guard.')),
    at(9, P('Empty Circle Saint Staff', 'saint', 'guard', 'Establishes a defensive circle that redirects incoming force.')),
    at(11, P('Cloud-Walking Immortal Staff', 'immortal', 'speed', 'Combines aerial movement with changing staff length.')),
    at(13, P('Heaven-Supporting Pillar Art', 'divine', 'burst', 'Manifests an enormous staff to brace, block, or crush.')),
    at(15, P('World-Axis Turning Canon', 'primordial', 'suppress', 'Rotates a local field of force around the planted staff.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Hoop Staff Canon', 'guard', 'Turns the staff into a ring of gold that nothing gets through.'),
    late(16, 'Venerable Sea-Calming Staff', 'control', 'The staff that stills the sea also stills a foe.'),
    late(19, 'Ancestral Pillar of Heaven', 'burst', 'Grows the staff until it is a pillar of heaven, and lets it fall.'),
    late(22, 'Fate-Turning Staff', 'suppress', 'Turns the wheel of a fight so that the foe’s blows fall short.'),
    late(25, 'Primordial Mountain Staff', 'guard', 'Holds a mountain on the staff’s end and stands behind it.'),
    late(27, 'Chaos-Stirring Staff Art', 'multi', 'Stirs the fight like a pot until the foe cannot find its feet.', { hits: 4 }),
    late(30, 'Origin Axis Staff', 'control', 'Plants the staff at the world’s axis and turns the foe around it.'),
    late(32, 'Genesis Rooted Staff', 'guard', 'Roots the staff as the first tree was rooted, and cannot be moved.'),
    late(34, 'Boundless Sweeping Staff', 'multi', 'Sweeps everything under heaven in one turning.', { hits: 6 }),
    late(37, 'Abyss-Sounding Staff', 'dot', 'Strikes the ground so hard that the abyss beneath keeps answering.'),
    late(40, 'Eternal Unmoving Staff', 'suppress', 'A staff that has never moved, against which every blow is wasted.'),
  ],
  bian: [
    at(0, P('Shepherd’s Returning Lash', 'mortal', 'strike', 'Controls distance with quick strikes and withdrawals.')),
    at(1, P('Silver Snake Whip', 'spiritual', 'pierce', 'Changes direction around a defender’s weapon.')),
    at(3, P('Thorn-Vine Binding Art', 'earth', 'control', 'Wraps limbs and weapons with constricting qi.')),
    at(4, P('Nine Bends River Lash', 'heaven', 'multi', 'Delivers attacks through several abrupt changes of direction.', { hits: 3 })),
    at(6, P('Thunderclap Chain Whip', 'king', 'burst', 'Releases stored lightning when its segments snap into alignment.')),
    at(8, P('Dragon Tendon Capturing Art', 'emperor', 'control', 'Restrains powerful targets through shifting tension.')),
    at(9, P('Thousand Knots Sealing Whip', 'saint', 'suppress', 'Creates qi knots that hinder circulation where they attach.')),
    at(11, P('Horizon-Coiling Immortal Lash', 'immortal', 'pierce', 'Extends through short spatial folds to strike unusual angles.')),
    at(13, P('Star-Herding Divine Whip', 'divine', 'shred', 'Herds falling stars with the lash and drives them through a foe’s guard.')),
    at(15, P('Heaven-Binding Primordial Cord', 'primordial', 'control', 'Anchors enormous spiritual entities to prepared binding points.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Serpent Coil', 'control', 'Wraps a foe in coils that tighten with every breath it takes.'),
    late(16, 'Venerable Lightning Lash', 'burst', 'Cracks the whip so fast that lightning follows the sound.'),
    late(19, 'Ancestral Binding Cord', 'control', 'The cord that bound the first beasts, and has not let go since.'),
    late(22, 'Fate-Knotting Whip', 'suppress', 'Ties knots in a foe’s fate so that its strength goes astray.'),
    late(25, 'Primordial Vine Lash', 'dot', 'Lashes with vines older than the forest, which keep growing in the wound.'),
    late(27, 'Chaos Serpent Whip', 'multi', 'Strikes from every side at once, like a nest of serpents.', { hits: 4 }),
    late(30, 'Origin-Tethering Cord', 'control', 'Ties a foe back to where it came from, and holds it there.'),
    late(32, 'Genesis Thread Lash', 'pierce', 'A lash as fine as the first thread ever spun, and as sure.'),
    late(34, 'Boundless Coiling Whip', 'multi', 'A whip with no end, whose coils keep arriving.', { hits: 5 }),
    late(37, 'Void-Snaring Lash', 'shred', 'Snares the space around a foe and pulls its guard apart.'),
    late(40, 'Eternal Binding of Stars', 'control', 'Binds a foe as the stars are bound to their courses.'),
  ],
  shan: [
    at(0, P('Scholar’s Iron Fan', 'mortal', 'strike', 'Uses the closed fan for strikes and the open fan for deflection.')),
    at(1, P('Falling Petal Fan Dance', 'spiritual', 'multi', 'Hides small projectiles behind flowing movements.', { hits: 4 })),
    at(3, P('Autumn Gale Scripture', 'earth', 'shred', 'Produces cutting gusts and sudden pressure changes.')),
    at(4, P('Painted Landscape Fan', 'heaven', 'suppress', 'Projects illusory terrain across the battlefield.')),
    at(6, P('Nine Embers Phoenix Fan', 'king', 'dot', 'Releases successive waves of flame from its ribs.')),
    at(8, P('Winter Palace Folding Art', 'emperor', 'control', 'Compresses cold qi into the fan before opening a freezing field.')),
    at(9, P('Mountain-and-River Saint Fan', 'saint', 'guard', 'Shapes nearby terrain using a landscape inscribed on the fan.')),
    at(11, P('Thousand Li Within a Fold', 'immortal', 'burst', 'Folds a thousand li into the fan, then opens it all at once.')),
    at(13, P('Sun-Eclipsing Divine Fan', 'divine', 'suppress', 'Casts a moving shadow that saps whoever stands in it.')),
    at(15, P('First Wind of Creation', 'primordial', 'pierce', 'Separates mixed energies with a single controlled sweep.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Phoenix Feather Fan', 'dot', 'Each sweep scatters phoenix feathers that burn where they land.'),
    late(16, 'Venerable Moonlit Fan', 'speed', 'Moves like moonlight on water, there and gone.'),
    late(19, 'Ancestral Landscape Fan', 'guard', 'Opens a painted landscape between the cultivator and every blow.'),
    late(22, 'Fate-Folding Fan', 'control', 'Folds the moment shut with the fan, and the foe inside it.'),
    late(25, 'Primordial Wind Fan', 'multi', 'Raises the first wind that ever blew, in gusts.', { hits: 4 }),
    late(27, 'Chaos Cloud Fan', 'suppress', 'Fills the field with clouds of chaos that dull a foe’s strength.'),
    late(30, 'Origin Breeze Fan', 'speed', 'A breeze from before the world, which nothing can catch.'),
    late(32, 'Genesis Ink Fan', 'shred', 'Paints over a foe’s defences with the ink the world was written in.'),
    late(34, 'Boundless Sky Fan', 'multi', 'Opens the fan and the whole sky comes with it.', { hits: 6 }),
    late(37, 'Abyssal Shadow Fan', 'dot', 'Casts a shadow from the deep that keeps cutting after it passes.'),
    late(40, 'Eternal Spring Fan', 'burst', 'Holds all of spring in the fan and lets it out in one sweep.'),
  ],
  // The bow (roadmap stage 41): arts loosed with the arrows you make (TechniqueDef.arrows).
  gong: [
    at(0, P('Willow Leaf Arrow', 'mortal', 'strike', 'A plain arrow, loosed at the one moment the leaf stops turning.')),
    at(1, P('Seven Stars Volley', 'spiritual', 'multi', 'Seven arrows in the time it takes to draw one.', { hits: 7 })),
    at(2, P('Armour-Splitting Shaft', 'spiritual', 'pierce', 'A bodkin head that finds the gap a smith left.')),
    at(3, P('Drifting Cloud Archery', 'earth', 'speed', 'Loosing while moving, so the foe never knows where you stand.')),
    at(4, P('Falcon-Stoop Arrow', 'heaven', 'burst', 'Shot high, and falls on the foe faster than it rose.')),
    at(6, P('Thunderhead Rain', 'king', 'multi', 'A rain of arrows from a cloud you drew yourself.', { hits: 5 })),
    at(8, P('Frost-Nail Sealing Shot', 'emperor', 'control', 'An arrow of cold qi that pins the foe to where it stood.')),
    at(9, P('Moon-Bow Saint Art', 'saint', 'shred', 'Draws the moon’s light along the string and through every guard.')),
    at(11, P('Heaven-Nailing Arrow', 'immortal', 'pierce', 'Loosed upward, and heaven does not move until it is pulled out.')),
    late(12, 'Sunset Burning Shaft', 'dot', 'An arrow that keeps burning in the wound it made.'),
    at(13, P('Nine Suns Shooting Art', 'divine', 'burst', 'The art the old archer used on the suns, one arrow at a time.')),
    late(16, 'Venerable Windless Shot', 'speed', 'Loosed into still air, so nothing turns it.'),
    late(19, 'Ancestral Quiver', 'guard', 'Arrows held in the air around the archer, turning blows aside.'),
    late(22, 'Fate-Severing Arrow', 'control', 'Cuts the thread between the foe and its next move.'),
    late(25, 'Primordial Rain of Arrows', 'multi', 'Every arrow ever made, falling at once.', { hits: 6 }),
    late(27, 'Chaos-Seeking Shaft', 'suppress', 'An arrow that follows the foe’s strength and drinks it.'),
    late(30, 'Origin String Art', 'speed', 'The first string ever drawn, and the speed it had.'),
    late(32, 'Genesis Fletching', 'shred', 'Arrows fletched with the feathers the world was written with.'),
    late(34, 'Boundless Sky Volley', 'multi', 'Draws the whole sky back, and lets it go.', { hits: 8 }),
    late(37, 'Abyssal Heartseeker', 'pierce', 'Finds the heart of a thing that has no heart.'),
    late(40, 'Eternal Last Arrow', 'burst', 'The arrow that is always the last one loosed.'),
  ],
  // The puppeteer (roadmap stage 41): its puppets do the fighting; the arts are what it commands.
  // The painter (roadmap stage 41): every art paints something that fights beside it for a while.
  // The calligrapher (roadmap stage 41): every art writes a word on the foe, or reads them all out.
  shu: [
    at(0, P('Single Stroke Character', 'mortal', 'strike', 'One horizontal stroke. It is the character for “one”, and it is enough.')),
    at(1, P('Eight Principles Flurry', 'spiritual', 'multi', 'The eight strokes of the character for “eternal”, one after another, very fast.', { hits: 4 })),
    at(2, P('Binding Seal Script', 'spiritual', 'control', 'An old seal-script character for “hold”, and the foe is held.')),
    at(3, P('Iron Wall Calligraphy', 'earth', 'guard', 'The character for “wall”, written large enough to stand behind.')),
    at(4, P('Running Hand Torrent', 'heaven', 'burst', 'A whole line in running hand without lifting the brush, and the foe at the end of it.')),
    at(6, P('Thousand Character Classic', 'king', 'multi', 'A thousand characters, none repeated, and each one a blow.', { hits: 5 })),
    at(8, P('Cinnabar Decree', 'emperor', 'burst', 'Written in red, as decrees are, and obeyed as quickly.')),
    at(9, P('Grass Script Gale', 'saint', 'speed', 'Grass script is written as fast as a thought, and now so are you.')),
    at(11, P('Heaven-Written Edict', 'immortal', 'control', 'An edict written where heaven can read it.')),
    late(12, 'Erasing Stroke', 'shred', 'A stroke drawn through the foe’s guard, as through a wrong character.'),
    at(13, P('Ten Thousand Word Scroll', 'divine', 'multi', 'Ten thousand words unrolled at the foe, all of them unkind.', { hits: 6 })),
    late(16, 'Venerable Unfading Ink', 'speed', 'What you write no longer fades, and you write faster for knowing it.'),
    late(19, 'Ancestral Stele Script', 'guard', 'The old masters’ characters cut in stone, and you behind them.'),
    late(22, 'Fate-Writing Hand', 'control', 'You write the foe’s next move before it makes it.'),
    late(25, 'Primordial Text Host', 'multi', 'The first writing, before there were words, and every mark of it a blow.', { hits: 6 }),
    late(27, 'Chaos-Script Torrent', 'suppress', 'A script no one can read, least of all the foe.'),
    late(30, 'Origin Stroke Script', 'speed', 'The first stroke of the first character, and how quickly it was made.'),
    late(32, 'Genesis Inscription', 'shred', 'The words the world was written in, carved again into the foe.'),
    late(34, 'Boundless Text Host', 'multi', 'A book with no last page, read aloud at the foe.', { hits: 8 }),
    late(37, 'Abyssal Ink Script', 'pierce', 'A character written in the ink of the deep, which goes straight through.'),
    late(40, 'Eternal Final Sentence', 'burst', 'The last sentence of every story. It ends this one.'),
  ],
  hua: [
    at(0, P('Ink Sparrow Sketch', 'mortal', 'strike', 'Three strokes make a sparrow, and the sparrow has a beak.')),
    at(1, P('Bamboo Grove Wash', 'spiritual', 'multi', 'A grove in one wash of ink, every leaf an edge.', { hits: 4 })),
    at(2, P('Coiled Ink Serpent', 'spiritual', 'control', 'The serpent is painted round the foe, and then it tightens.')),
    at(3, P('Mountain Screen Painting', 'earth', 'guard', 'A mountain painted between you and the blow. It is heavier than it looks.')),
    at(4, P('Tiger Leaps the Scroll', 'heaven', 'burst', 'The tiger is finished on the last stroke, and is already moving.')),
    at(6, P('Hundred Cranes Scroll', 'king', 'multi', 'A hundred cranes unrolled at once, and all of them hungry.', { hits: 5 })),
    at(8, P('Cinnabar Phoenix Painting', 'emperor', 'burst', 'Red ink, a phoenix, and the paper does not survive it.')),
    at(9, P('Flowing River Wash', 'saint', 'speed', 'You paint a river and step into its current.')),
    at(11, P('Heaven-Painted Cage', 'immortal', 'control', 'The bars are ink. They hold.')),
    late(12, 'Ink-Rot Stroke', 'shred', 'A stroke that soaks into armour and does not dry.'),
    at(13, P('Thousand Li Landscape', 'divine', 'multi', 'Rivers and mountains for a thousand li, and every one of them falls on the foe.', { hits: 6 })),
    late(16, 'Venerable Unfading Brush', 'speed', 'What you paint no longer runs in the rain.'),
    late(19, 'Ancestral Painted Wall', 'guard', 'A painted wall the old masters left on a cliff. You have learned to carry it.'),
    late(22, 'Fate-Drawn Line', 'control', 'You draw the line the foe will walk, and it walks it.'),
    late(25, 'Primordial Ink Host', 'multi', 'An army of the first ink, which remembers being the dark before the world.', { hits: 6 }),
    late(27, 'Chaos-Splash Painting', 'suppress', 'Ink flung without a plan, which the foe cannot plan for either.'),
    late(30, 'Origin Stroke Art', 'speed', 'The first stroke ever made, and how quickly it moved.'),
    late(32, 'Genesis Landscape', 'shred', 'A landscape painted as the world was, rock first.'),
    late(34, 'Boundless Scroll Host', 'multi', 'A scroll with no end, unrolled on the foe.', { hits: 8 }),
    late(37, 'Abyssal Ink Dragon', 'pierce', 'A dragon of ink from the bottom of the inkstone, which is deeper than it looks.'),
    late(40, 'Eternal Last Stroke', 'burst', 'The stroke that finishes every painting, and whatever is in front of it.'),
  ],
  kuilei: [
    at(0, P('Hemp Thread Command', 'mortal', 'strike', 'Two tugs on the threads, and the puppet does what you would have done, slower.')),
    at(1, P('Many-Handed Rush', 'spiritual', 'multi', 'Every jointed hand of every puppet at once.', { hits: 4 })),
    at(2, P('Joint-Lock Snare', 'spiritual', 'control', 'A puppet throws its arms round the foe and locks every joint it has.')),
    at(3, P('Lacquer Shell Formation', 'earth', 'guard', 'The puppets stand round you shoulder to shoulder, and take the blows.')),
    at(4, P('Iron-Limb Onslaught', 'heaven', 'burst', 'Drives an iron puppet past the strength it was built for, once.')),
    at(6, P('Nine Threads Dance', 'king', 'multi', 'Nine threads, nine puppets, nine blows that land as one.', { hits: 5 })),
    at(8, P('Puppet-Sacrifice Art', 'emperor', 'burst', 'A puppet breaks itself on the foe, and you build another.')),
    at(9, P('Jade-Core Resonance', 'saint', 'speed', 'The puppets’ jade cores hum on one note, and move on it.')),
    at(11, P('Heaven-Strung Marionette', 'immortal', 'control', 'A thread of heaven tied to the foe’s own wrist.')),
    late(12, 'Rusting Grip', 'shred', 'Iron hands that leave rust in every guard they touch.'),
    at(13, P('Thousand-Puppet Array', 'divine', 'multi', 'A thousand puppets that are really nine, moving very fast.', { hits: 6 })),
    late(16, 'Venerable Tireless Hands', 'speed', 'Puppets do not tire, and now neither do you.'),
    late(19, 'Ancestral Puppet Wall', 'guard', 'A wall of carved warriors between you and everything.'),
    late(22, 'Fate-Thread Command', 'control', 'The foe moves on a thread too, and you have found it.'),
    late(25, 'Primordial Clockwork Host', 'multi', 'An army of the first puppets ever made, wound and let go.', { hits: 6 }),
    late(27, 'Chaos-Jointed Colossus', 'suppress', 'A colossus whose joints bend every way, and bend the foe’s strength with them.'),
    late(30, 'Origin Thread Art', 'speed', 'The first thread ever pulled, and how quickly it moved.'),
    late(32, 'Genesis Carving', 'shred', 'Puppets carved with the tools the world was carved with.'),
    late(34, 'Boundless Puppet Host', 'multi', 'More puppets than there is sky to fight under.', { hits: 8 }),
    late(37, 'Abyssal Puppet Heart', 'pierce', 'A puppet with a heart from the deep, that goes straight for the foe’s.'),
    late(40, 'Eternal Last Command', 'burst', 'The one command every puppet was made to obey.'),
  ],
  spell: [
    at(1, P('Ember Seed Spell', 'spiritual', 'dot', 'Plants small embers that ignite on command.', { element: 'fire' })),
    at(2, P('Coiling Root Snare', 'spiritual', 'control', 'Grows roots that bind and sense movement.', { element: 'wood' })),
    at(2, P('Flowing Water Shield', 'spiritual', 'guard', 'Spreads an impact across a moving water barrier.', { element: 'water' })),
    at(2, P('Earthen Rampart Seal', 'spiritual', 'guard', 'Raises walls and stabilizes loose ground.', { element: 'earth' })),
    at(2, P('Golden Needle Rain', 'spiritual', 'multi', 'Forms a volley of fine piercing needles.', { element: 'metal', hits: 5 })),
    at(3, P('Azure Forest Renewal', 'earth', 'mend', 'Calls up the breath of a living forest to close your wounds.', { element: 'wood' })),
    at(3, P('Furnace Lotus Bloom', 'earth', 'multi', 'Opens layered petals of flame around a target.', { element: 'fire', hits: 3 })),
    at(3, P('Deep River Crushing Sphere', 'earth', 'strike', 'Encloses a target in rotating, crushing water.', { element: 'water' })),
    at(4, P('Walking Mountain Mantle', 'heaven', 'guard', 'Forms moving stone armour around the caster.', { element: 'earth' })),
    at(5, P('Ten Thousand Blades Edict', 'heaven', 'multi', 'Shapes nearby metal into controlled weapons.', { element: 'metal', hits: 5 })),
    at(6, P('Five Elements Generating Wheel', 'king', 'chain', 'Cycles compatible elements to reinforce successive spells.')),
    at(8, P('Five Elements Overcoming Seal', 'emperor', 'suppress', 'Selects an opposing element to disrupt an enemy spell.')),
    at(9, P('Five Palaces Harmonization', 'saint', 'stance', 'Maintains five elemental manifestations without mutual interference.')),
    at(11, P('World-Weaving Five Elements Canon', 'immortal', 'dot', 'Builds a sustained battlefield environment from all five elements.')),
    at(15, P('Primordial Fivefold Return', 'primordial', 'chain', 'Recombines the five elements into origin qi for one powerful release.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Sun Furnace', 'burst', 'Calls down a furnace of sunfire on a single foe.', { element: 'fire' }),
    late(16, 'Venerable Glacier Seal', 'control', 'Seals a foe inside a glacier that takes an age to melt.', { element: 'water' }),
    late(19, 'Ancestral Five Peaks Seal', 'guard', 'Raises five mountains around the caster as a wall.', { element: 'earth' }),
    late(22, 'Fate-Weaving Wood Spell', 'dot', 'Grows a vine through the threads of a foe’s fate.', { element: 'wood' }),
    late(25, 'Primordial Metal Rain', 'multi', 'Rains down the first metal ever forged, as blades.', { element: 'metal', hits: 5 }),
    late(27, 'Chaos Fivefold Storm', 'chain', 'Lets the five elements rage together, each feeding the next.'),
    late(30, 'Origin Flame Lotus', 'dot', 'Blooms a lotus of the first fire on a foe.', { element: 'fire' }),
    late(32, 'Genesis Tide Spell', 'strike', 'Raises the tide that covered the world before land.', { element: 'water' }),
    late(34, 'Boundless Forest Canon', 'mend', 'Grows a forest within the body that heals what it touches.', { element: 'wood' }),
    late(37, 'Abyssal Earth Seal', 'suppress', 'Opens the earth beneath a foe and lets the deep pull at it.', { element: 'earth' }),
    late(40, 'Eternal Five Elements Return', 'chain', 'Returns the five elements to one, and spends them all at once.'),
  ],
  poison: [
    at(1, P('Spirit Venom Sensing Method', 'spiritual', 'venom', 'Feels for the poison already in a foe’s qi, and wakes it.')),
    at(2, P('Jade Cocoon Nurturing Art', 'spiritual', 'mend', 'Safely raises a bonded Gu within a protective cocoon.')),
    at(3, P('Hundred Venoms Vessel Scripture', 'earth', 'guard', 'Toughens the body by refining a hundred venoms inside it.')),
    at(3, P('Emerald Miasma Mantle', 'earth', 'venom', 'Surrounds the user with a drifting, qi-corroding mist.')),
    at(4, P('Seven-Colored Dream Moth', 'heaven', 'control', 'Uses Gu wing dust to induce spiritual illusions.')),
    at(5, P('Iron-Eating Gu Swarm', 'heaven', 'shred', 'Commands insects that consume enchanted metal and armour qi.')),
    at(6, P('Heartbound Twin Gu Covenant', 'king', 'drain', 'Links a willing cultivator and Gu so they share senses and vitality.')),
    at(7, P('Hollow Meridian Venom Art', 'king', 'suppress', 'Temporarily disrupts an opponent’s qi circulation.')),
    at(8, P('Thousand Brood Sovereign Scripture', 'emperor', 'venom', 'Coordinates several specialized Gu colonies.')),
    at(9, P('Calamity Cocoon Rebirth', 'saint', 'mend', 'Wraps the body in a cocoon and leaves the wounds behind in it.')),
    at(11, P('Fate-Gnawing Cicada Art', 'immortal', 'detonate', 'A rare Gu gnaws at a foe’s fate until the venom in them bursts.')),
    at(15, P('Primordial Myriad Gu Ancestor Canon', 'primordial', 'detonate', 'Cultivates a progenitor Gu capable of producing divergent spiritual broods.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Silkworm Gu Canon', 'venom', 'Raises golden silkworms whose bite gnaws at qi itself.'),
    late(16, 'Venerable Corpse Lotus Gu', 'detonate', 'Plants a lotus Gu that blooms when the venom around it is ripe.'),
    late(19, 'Ancestral Hundred Gu Cauldron', 'venom', 'Seals a hundred Gu in a cauldron and keeps only the last one living.'),
    late(22, 'Fate-Eating Gu', 'suppress', 'A Gu that eats a foe’s luck, and its strength with it.'),
    late(25, 'Primordial Miasma Sea', 'dot', 'Floods the field with the first rot, which nothing escapes.'),
    late(27, 'Chaos Brood Mother', 'venom', 'A brood mother that lays a new venom with every heartbeat.'),
    late(30, 'Origin Gu of First Hunger', 'detonate', 'Wakes the hunger every Gu was born from, and feeds it the venom.'),
    late(32, 'Genesis Spore Art', 'dot', 'Seeds a foe with spores that grow the longer the fight runs.'),
    late(34, 'Boundless Swarm Scripture', 'venom', 'Commands a swarm so large it darkens the sky.'),
    late(37, 'Abyss Worm Covenant', 'shred', 'Calls worms from the deep that eat through any armour.'),
    late(40, 'Eternal Gu Ancestor Rebirth', 'detonate', 'The ancestor of all Gu, reborn, which bursts every venom it finds.'),
  ],
  formation: [
    at(0, P('Three Stakes Guarding Array', 'mortal', 'guard', 'Creates a basic defensive boundary using prepared anchors.')),
    at(1, P('Four Corners Spirit Ward', 'spiritual', 'suppress', 'Detects intrusion and slows passage across its edges.')),
    at(3, P('Seven Steps Hidden Formation', 'earth', 'dot', 'Places array marks through deliberate footwork.')),
    at(4, P('Eight Gates Shifting Battlefield', 'heaven', 'control', 'Redirects movement through changing paths and false openings.')),
    at(5, P('Five Elements Suppression Array', 'heaven', 'suppress', 'Uses elemental nodes to weaken matching enemy techniques.')),
    at(6, P('Roaming Banner Battle Scripture', 'king', 'dot', 'Moves a formation’s boundaries by repositioning its banners.')),
    at(8, P('Nine Palaces Siege Formation', 'emperor', 'dot', 'Divides a battlefield into independently controlled zones.')),
    at(9, P('Formation Within Formation', 'saint', 'burst', 'Conceals secondary arrays inside the structure of a visible one.')),
    at(10, P('Mountain-and-River Grand Array', 'saint', 'guard', 'Uses natural terrain as the formation’s supporting framework.')),
    at(11, P('Hundred Allies, One Breath', 'immortal', 'stance', 'Synchronizes willing allies’ qi into coordinated defence and attacks.')),
    at(13, P('Walking Heavenly Formation', 'divine', 'dot', 'Carries a complex formation around the cultivator as its living centre.')),
    at(15, P('World-as-Array Primordial Canon', 'primordial', 'burst', 'Treats a vast territory’s natural energy flows as formation lines.')),
    // The overhaul's named arts for the realms that had none (release 5, 2026-11-12).
    late(12, 'Golden Lock Array', 'control', 'Locks a foe inside a golden lattice of array lines.'),
    late(16, 'Venerable Star-Map Formation', 'dot', 'Lays out the stars as an array whose light keeps falling.'),
    late(19, 'Ancestral Mountain-Sealing Array', 'guard', 'Seals the cultivator inside a mountain the array raises.'),
    late(22, 'Fate-Binding Grand Array', 'suppress', 'An array that binds a foe’s fate to its lines and weakens it.'),
    late(25, 'Primordial Heaven-and-Earth Array', 'burst', 'Makes heaven and earth the array’s two flags, and strikes between them.'),
    late(27, 'Chaos-Ordering Array', 'control', 'Lays order over chaos, and over the foe within it.'),
    late(30, 'Origin Diagram Formation', 'dot', 'Draws the first diagram of the world, which keeps cutting.'),
    late(32, 'Genesis Seed Array', 'guard', 'Plants an array that grows into a fortress around the caster.'),
    late(34, 'Boundless Killing Array', 'multi', 'An array with no edge, whose blades come from everywhere.', { hits: 5 }),
    late(37, 'Void-Sealing Array', 'suppress', 'Seals the space around a foe so that its strength cannot reach out.'),
    late(40, 'Eternal Grand Formation', 'burst', 'The array beneath all arrays, set off once.'),
  ],
};

/** A hand-written art is this much better than the ladder's art of its rank. */
const HAND = 1.15;

const round2 = (n: number) => {
  if (n < 10) return Math.round(n * 10) / 10;
  const mag = Math.pow(10, Math.floor(Math.log10(n)) - 1);
  return Math.round(n / mag) * mag;
};
const asPct = (mult: number) => `${Math.round(mult * 100)}%`;
const slug = (s: string) =>
  s
    .replace(/[’']/g, '')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join('');

/** The path level an art of this realm asks for: well into the realm's own range. */
function levelFor(realm: number): number {
  const cap = REALMS[realm].skillCap;
  return realm <= 5 ? Math.max(1, Math.round(cap * 0.6)) : Math.min(cap, 60 + 2 * (realm - 6));
}

function build(path: PathId, row: Row, realm: number): TechniqueDef {
  const maxQi = REALMS[realm].stats.maxQi;
  const def = REALMS[realm].stats.defense;
  // Past Dao Ancestor an art grows as the ladder's does (techniqueLadder.ts, lateGrowth): its damage
  // keeps climbing and its other numbers stop where a percentage needs no more. Up to Dao Ancestor
  // `lr` is the realm and `late` is 1, so the arts written before 2026-11-12 did not move.
  const lr = Math.min(realm, LADDER_TOP);
  const late = lateGrowth(realm);
  const value = Math.round((12 + lr * 2.5) * HAND);
  const durationSec = 12 + lr;
  const strike = round2((1.6 + lr * 0.26) * HAND * late);
  const base = {
    id: `cat_${path}_${slug(row.name)}`,
    path,
    name: row.name,
    grade: gradeForRealm(realm),
    realm,
    pathLevel: levelFor(realm),
    qiCost: Math.round(maxQi * 0.12),
    ...(row.element ? { element: row.element } : {}),
  };
  const say = (what: string) => `${row.text} ${what}`;
  switch (row.kind) {
    case 'strike':
      return { ...base, cooldownSec: 8, damageMult: round2(strike * 1.1), description: say(`${asPct(round2(strike * 1.1))} damage.`) };
    case 'multi': {
      const hits = row.hits ?? 3;
      const each = Math.round(((strike * 1.15) / hits) * 100) / 100;
      return { ...base, cooldownSec: 9, damageMult: each, hits, description: say(`${hits} strikes, ${asPct(each)} each.`) };
    }
    case 'pierce':
      return { ...base, cooldownSec: 9, damageMult: strike, cannotMiss: true, description: say(`${asPct(strike)} damage. Cannot miss.`) };
    case 'burst': {
      const mult = round2((2.4 + lr * 0.42) * HAND * late);
      return { ...base, cooldownSec: 28, qiCost: Math.round(maxQi * 0.16), damageMult: mult, cannotMiss: true, description: say(`${asPct(mult)} damage. Cannot miss.`) };
    }
    case 'control': {
      // A stun lands most of a strike of its realm on top of its own blow (techniqueLadder.ts, STUN_STRIKE_SHARE).
      const mult = round2(((1 + lr * 0.14) * HAND * late + strike * STUN_STRIKE_SHARE) * (row.power ?? 1));
      const stunSec = Math.round((1.2 + Math.min(3, lr * 0.16)) * 10) / 10;
      return { ...base, cooldownSec: 22, damageMult: mult, stunSec, cannotMiss: true, description: say(`${asPct(mult)} damage and a ${stunSec}s stun. Cannot miss.`) };
    }
    case 'drain': {
      const mult = round2((1.4 + lr * 0.2) * HAND * late);
      return {
        ...base,
        cooldownSec: 20,
        damageMult: mult,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'lifestealPct', value }] },
        description: say(`${asPct(mult)} damage, and ${value}% lifesteal for ${durationSec}s.`),
      };
    }
    case 'stance': {
      // Doubled (techniqueLadder.ts, STANCE_BOOST): a stance had given a fraction of what a strike did.
      const attack = value * STANCE_BOOST;
      const crit = Math.round(value / 2) * STANCE_BOOST;
      return {
        ...base,
        cooldownSec: 26,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'attackPct', value: attack }, { key: 'critChancePct', value: crit }] },
        description: say(`+${attack}% attack and +${crit}% critical chance for ${durationSec}s.`),
      };
    }
    case 'speed': {
      const speed = Math.round(value * 0.8) * STANCE_BOOST;
      const evasion = round2(REALMS[realm].stats.evasion * 0.3 * STANCE_BOOST);
      return {
        ...base,
        cooldownSec: 26,
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'attackSpeedPct', value: speed }, { key: 'evasionFlat', value: evasion }] },
        description: say(`+${speed}% attack speed and +${amount(evasion)} evasion for ${durationSec}s.`),
      };
    }
    case 'guard': {
      const physique = round2(Math.max(value * 3, def * (0.25 + lr * 0.01) * HAND));
      const shield = round2(Math.max(value * 5, def * (0.4 + lr * 0.015) * HAND));
      return {
        ...base,
        cooldownSec: 26,
        // A soul path's guard guards the soul (the Soul Road): its shield goes to soul defence.
        buff: { id: base.id, name: row.name, durationSec, modifiers: [{ key: 'physiqueFlat', value: physique }, { key: path === 'soul' ? 'soulDefenseFlat' : 'qiShieldFlat', value: shield }] },
        description: say(`+${amount(physique)} physique and +${amount(shield)} ${path === 'soul' ? 'soul defence' : 'qi shield'} for ${durationSec}s.`),
      };
    }
    case 'mend': {
      const heal = Math.min(50, 20 + lr);
      return { ...base, cooldownSec: 30, healPctMaxHp: heal, description: say(`Restores ${heal}% of your vitality.`) };
    }
    case 'shred': {
      const pct = Math.min(60, 15 + Math.round(lr * 1.5));
      return { ...base, cooldownSec: 16, damageMult: strike, shred: { pct, sec: 10 }, description: say(`${asPct(strike)} damage, and the foe is ${pct}% easier to wound for 10s.`) };
    }
    case 'suppress': {
      const pct = Math.min(60, 15 + Math.round(lr * 1.5));
      return { ...base, cooldownSec: 18, damageMult: round2(strike * 0.8), suppress: { pct, sec: 10 }, description: say(`${asPct(round2(strike * 0.8))} damage, and the foe strikes ${pct}% weaker for 10s.`) };
    }
    case 'dot': {
      const mult = Math.round((0.25 + lr * 0.04) * HAND * late * 100) / 100;
      return { ...base, cooldownSec: 14, damageMult: round2(strike * 0.6), dot: { mult, sec: 8 }, description: say(`${asPct(round2(strike * 0.6))} damage, then ${asPct(mult)} a second for 8s.`) };
    }
    case 'venom': {
      const stacks = 3 + Math.round(lr / 3);
      return { ...base, cooldownSec: 10, damageMult: round2(strike * 0.7), venomStacks: stacks, description: say(`${asPct(round2(strike * 0.7))} damage and ${stacks} venom.`) };
    }
    case 'detonate': {
      const per = Math.round((0.3 + lr * 0.03) * late * 100) / 100;
      return { ...base, cooldownSec: 24, damageMult: strike, detonatePerStack: per, description: say(`${asPct(strike)} damage, and +${asPct(per)} for every venom it bursts.`) };
    }
    case 'chain': {
      const per = Math.round((0.4 + lr * 0.04) * late * 100) / 100;
      return { ...base, cooldownSec: 24, damageMult: round2(strike * 1.2), chainDamagePerLink: per, cannotMiss: true, description: say(`${asPct(round2(strike * 1.2))} damage, +${asPct(per)} for each link of the elemental chain it spends. Cannot miss.`) };
    }
  }
}

/** Every catalogue art, path by path. */
export function catalogueTechniques(): TechniqueDef[] {
  const out: TechniqueDef[] = [];
  for (const [path, rows] of Object.entries(ARTS) as [PathId, Row[]][]) {
    // In realm order: the later chapters were written at the end of each path's list (2026-11-12).
    // Stable, so arts of one realm keep their order, and with it the bosses their scrolls fall from.
    [...rows].sort((a, b) => a.realm! - b.realm!).forEach((row) => out.push(build(path, row, row.realm!)));
  }
  return out;
}

// ── The cultivation methods ─────────────────────────────────────────

/**
 * The catalogue's methods: its twelve, and eight later chapters (2026-11-12). Most are neutral, held by any root at ×1, and stronger for it
 * than the elemental methods of their grade are unmatched; an elemental one is better on its own
 * root, as every method is. None outruns a matched method of the grade above it by much: a method
 * is a choice of what to grow beside the qi, not a way past the realm.
 */
export const CATALOGUE_MANUALS: CultivationManualDef[] = [
  { id: 'returningBreathScripture', name: 'Returning Breath Scripture', grade: 'mortal', realm: 0, element: null, cultivationMult: 1.4, modifiers: [{ key: 'stabilityPct', value: 8 }], description: 'Steady breathing gathers qi and builds a reliable foundation.' },
  { id: 'dewGatheringLotusMethod', name: 'Dew-Gathering Lotus Method', grade: 'spiritual', realm: 1, element: 'water', cultivationMult: 1.55, modifiers: [{ key: 'acupointChancePct', value: 10 }, { key: 'hpRegenFlat', value: 2 }], description: 'Collects gentle dawn qi to nourish damaged meridians.' },
  { id: 'jadeRiverCirculation', name: 'Jade River Circulation', grade: 'spiritual', realm: 1, element: null, cultivationMult: 1.7, modifiers: [{ key: 'turbulenceDecayPct', value: 15 }, { key: 'purityCapFlat', value: 3 }], description: 'Keeps qi flowing smoothly, reducing waste during cultivation.' },
  { id: 'mountainRootFoundationSutra', name: 'Mountain Root Foundation Sutra', grade: 'earth', realm: 3, element: 'earth', cultivationMult: 1.85, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'maxHpPct', value: 8 }], description: 'Compresses the foundation for exceptional stability and endurance.' },
  { id: 'fourSeasonsRenewalScripture', name: 'Four Seasons Renewal Scripture', grade: 'earth', realm: 3, element: 'wood', cultivationMult: 1.85, modifiers: [{ key: 'farmingSpeedPct', value: 15 }, { key: 'lifespanFlat', value: 15 }], description: 'Cycles through growth, flourishing, harvest, and recovery.' },
  { id: 'fiveElementsReturningCycle', name: 'Five Elements Returning Cycle', grade: 'earth', realm: 4, element: null, cultivationMult: 2.2, modifiers: [{ key: 'insightPct', value: 10 }, { key: 'attackPct', value: 6 }], description: 'Refines five elemental qi types through a balanced generating cycle, so no root is left out of it.' },
  { id: 'nineFurnaceDantianArt', name: 'Nine Furnace Dantian Art', grade: 'heaven', realm: 6, element: 'fire', cultivationMult: 2.25, modifiers: [{ key: 'craftQualityFlat', value: 3 }, { key: 'maxHpPct', value: 6 }], description: 'Creates auxiliary qi furnaces that refine energy in stages.' },
  { id: 'sunMoonConfluenceScripture', name: 'Sun–Moon Confluence Scripture', grade: 'heaven', realm: 8, element: null, elements: ['fire', 'water'], cultivationMult: 3.0, modifiers: [{ key: 'attackPct', value: 10 }, { key: 'stabilityPct', value: 15 }], description: 'Alternates solar and lunar cultivation to balance opposing forces. It asks for fire and water both.' },
  { id: 'silentHeavenCommunion', name: 'Silent Heaven Communion', grade: 'immortal', realm: 9, element: null, cultivationMult: 2.55, modifiers: [{ key: 'insightPct', value: 25 }], description: 'Deep meditation strengthens comprehension of a chosen Dao.' },
  { id: 'tenThousandStreamsReturningScripture', name: 'Ten Thousand Streams Returning Scripture', grade: 'immortal', realm: 11, element: null, cultivationMult: 2.7, modifiers: [{ key: 'purityCapFlat', value: 6 }, { key: 'maxHpPct', value: 10 }], description: 'Purifies different compatible energies into a unified reserve.' },
  { id: 'primordialBreathOfOrigin', name: 'Primordial Breath of Origin', grade: 'divine', realm: 15, element: null, cultivationMult: 2.9, modifiers: [{ key: 'stabilityPct', value: 20 }, { key: 'insightPct', value: 12 }], description: 'Refines qi toward an undifferentiated state before elemental division.' },
  { id: 'boundlessChaosCrucible', name: 'Boundless Chaos Crucible', grade: 'ancestral', realm: 17, element: null, cultivationMult: 3.1, modifiers: [{ key: 'turbulenceDecayPct', value: 30 }, { key: 'attackPct', value: 10 }], description: 'Slowly converts chaotic energy into usable cultivation power.' },
  // The later chapters (technique overhaul, release 5, 2026-11-12): one for each band past Dao Ancestor,
  // each only a little faster than the last, so finding one is worth it and none races the road.
  { id: 'heavenTranscendingBreathSutra', name: 'Heaven-Transcending Breath Sutra', grade: gradeForRealm(21), realm: 21, element: null, cultivationMult: 3.15, modifiers: [{ key: 'insightPct', value: 15 }, { key: 'stabilityPct', value: 20 }], description: 'Breathes past the edge of heaven, where the qi has never been breathed before.' },
  { id: 'primordialSeaGatheringArt', name: 'Primordial Sea Gathering Art', grade: gradeForRealm(24), realm: 24, element: null, cultivationMult: 3.2, modifiers: [{ key: 'purityCapFlat', value: 6 }, { key: 'maxHpPct', value: 10 }], description: 'Gathers qi as the first sea gathered water: slowly, and all of it.' },
  { id: 'chaosLotusHeartScripture', name: 'Chaos Lotus Heart Scripture', grade: gradeForRealm(26), realm: 26, element: null, cultivationMult: 3.25, modifiers: [{ key: 'turbulenceDecayPct', value: 30 }, { key: 'attackPct', value: 10 }], description: 'Grows a lotus in the heart that blooms calm out of chaos.' },
  { id: 'originSpringCirculation', name: 'Origin Spring Circulation', grade: gradeForRealm(29), realm: 29, element: null, cultivationMult: 3.3, modifiers: [{ key: 'stabilityPct', value: 25 }, { key: 'lifespanFlat', value: 30 }], description: 'Draws on the spring every river began from, which never runs dry.' },
  { id: 'genesisSeedBreathingMethod', name: 'Genesis Seed Breathing Method', grade: gradeForRealm(32), realm: 32, element: null, cultivationMult: 3.35, modifiers: [{ key: 'insightPct', value: 20 }, { key: 'craftQualityFlat', value: 4 }], description: 'Breathes around a single seed of qi until it grows into a world.' },
  { id: 'boundlessSkyCommunion', name: 'Boundless Sky Communion', grade: gradeForRealm(33), realm: 33, element: null, cultivationMult: 3.4, modifiers: [{ key: 'insightPct', value: 25 }, { key: 'purityCapFlat', value: 6 }], description: 'Sits beneath a sky with no edge and lets it pour in.' },
  { id: 'namelessHeartSutra', name: 'Nameless Heart Sutra', grade: gradeForRealm(35), realm: 35, element: null, cultivationMult: 3.45, modifiers: [{ key: 'stabilityPct', value: 25 }, { key: 'attackPct', value: 12 }], description: 'Cultivates a heart that has given up its name, and with it every limit.' },
  { id: 'eternalReturnScripture', name: 'Eternal Return Scripture', grade: gradeForRealm(39), realm: 39, element: null, cultivationMult: 3.5, modifiers: [{ key: 'maxHpPct', value: 12 }, { key: 'insightPct', value: 20 }], description: 'Circulates qi in a loop that has no first breath and no last.' },
];

// ── Scrolls, and where they fall ─────────────────────────────────────

const scrollPrice = (realm: number) => {
  const n = 120 * Math.pow(3, realm);
  const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1));
  return Math.round(n / mag) * mag;
};

/** What each path is called in a sentence. */
const PATH_WORDS: Record<PathId, string> = {
  jian: 'straight sword', dao: 'saber', qiang: 'spear', gun: 'staff', bian: 'whip', shan: 'fan', gong: 'bow', quan: 'fist',
  kuilei: 'puppeteer’s', hua: 'painter’s', shu: 'calligrapher’s', soul: 'soul', spell: 'Five Elements', poison: 'poison and Gu', formation: 'formation',
};

/** A scroll for every catalogue art and method. */
export function catalogueScrolls(): ItemDef[] {
  const arts: ItemDef[] = catalogueTechniques().map((t) => ({
    id: `scroll_${t.id}`,
    name: `Martial Scroll: ${t.name}`,
    category: 'manual',
    icon: '📘',
    sellPrice: scrollPrice(t.realm ?? 0),
    description: `Teaches ${an(sentence(t.grade))}-grade technique of the ${PATH_WORDS[t.path]} path.`,
    teaches: { kind: 'technique', id: t.id },
  }));
  const methods: ItemDef[] = CATALOGUE_MANUALS.map((m) => ({
    id: `scroll_${m.id}`,
    name: `Scroll: ${m.name}`,
    category: 'manual',
    icon: '📗',
    sellPrice: scrollPrice(m.realm),
    description: `${sentence(an(sentence(m.grade)))}-grade cultivation method.`,
    teaches: { kind: 'manual', id: m.id },
  }));
  return [...arts, ...methods];
}

/**
 * Where each scroll falls: on the bosses of its realm, or the first realm above it that has any.
 * Added to the monsters once, when combat.ts builds them.
 */
export function addCatalogueDrops(monsters: Record<string, MonsterDef>): void {
  const bossesAt = (realm: number) => {
    for (let r = realm; r < REALMS.length; r++) {
      const list = Object.values(monsters).filter((m) => m.boss && m.realm === r);
      if (list.length) return list;
    }
    return [];
  };
  // Round the realm's bosses, so each carries a few scrolls rather than two carrying them all.
  const turn = new Map<number, number>();
  const drop = (itemId: string, realm: number) => {
    const list = bossesAt(realm);
    if (!list.length) return;
    const i = turn.get(realm) ?? 0;
    turn.set(realm, i + 1);
    list[i % list.length].loot.push({ itemId, min: 1, max: 1, chance: 0.06 });
  };
  for (const t of catalogueTechniques()) drop(`scroll_${t.id}`, t.realm ?? 0);
  for (const m of CATALOGUE_MANUALS) drop(`scroll_${m.id}`, m.realm);
}
