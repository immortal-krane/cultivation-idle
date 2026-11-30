import type { BeastSpeciesDef } from './beasts';
import { monsterFor, slug, type Blueprint } from './highRealms';
import { REALMS } from './realms';
import type { ItemDef, MonsterDef, RegionDef } from './types';

/**
 * The world below (roadmap stage 12): a lower world of demons and the dead beneath the mortal one,
 * from Core Formation to the immortal ranks, beside the Upper Lands rather than after them, so the
 * middle of the climb has two roads. Its beasts lay eggs found nowhere else, and three of them will
 * only bond with a cultivator of the right kind (`bindableBy`, systems/beasts.ts).
 *
 * The way down is the Ghost Gate under the Blackwind Marsh: a cultivator who has stood in the marsh
 * has found it. Its regions are hunting grounds on the Combat page, and places on a map of their own
 * (data/belowMap.ts), on the owner's painting since 2026-10-31.
 *
 * Monsters are made by the high realms' own rule (data/highRealms.ts, monsterFor), so a demon of a
 * rank is exactly as hard as a beast of the same rank above.
 */

export const BELOW_OPENS = 3;
/** The region of the mortal world the gate is in: stand there once and you know the way down. */
export const BELOW_GATE_REGION = 'blackwindMarsh';

interface BelowRegion {
  id: string;
  name: string;
  realms: [number, number];
  qiDensity: number;
  description: string;
  denizens: Blueprint[];
}

const BELOW: BelowRegion[] = [
  {
    id: 'ghostGateHollow', name: 'The Ghost Gate Hollow', realms: [3, 4], qiDensity: 1.8,
    description: 'Under the Blackwind Marsh the water drains into a hollow, and the hollow into a gate. The dead queue here, and are in no hurry.',
    denizens: [
      { name: 'Queueing Shade', icon: '👤', element: 'water', damageType: 'soul', bulk: 0.8, description: 'It has been waiting its turn for a hundred years, and you have pushed in.' },
      { name: 'Gate Hound', icon: '🐕', element: 'fire', damageType: 'physical', bite: 1.2, description: 'One of the hounds that keeps the queue honest. It has never been fed enough.' },
      { name: 'Marsh-Drowned Lantern Bearer', icon: '🏮', element: 'water', damageType: 'qi', description: 'He lit the way for the dead and fell in. He is still lighting it, from the bottom.' },
      { name: 'Paper Effigy', icon: '📃', element: 'wood', damageType: 'soul', bulk: 0.7, bite: 1.2, description: 'Burned for the dead as a servant. It took the work seriously.' },
      { name: 'Ox-Headed Gatekeeper', icon: '🐂', element: 'earth', damageType: 'physical', bulk: 1.3, description: 'He checks names against a list. Yours is not on it, which he considers your fault.' },
      { name: 'Horse-Face, Keeper of the Gate', icon: '🐴', element: 'metal', damageType: 'physical', boss: true, description: 'The Ox-Head’s partner, and the one who decides what happens to anyone not on the list.' },
    ],
  },
  {
    id: 'yellowSprings', name: 'The Yellow Springs', realms: [4, 5], qiDensity: 2.2,
    description: 'The springs the dead drink from, yellow as old paper. Drink, and you forget the road you came by.',
    denizens: [
      { name: 'Forgetful Wanderer', icon: '🚶', element: 'water', damageType: 'soul', bulk: 0.9, description: 'It drank. It does not remember what it was, only that you should not be here.' },
      { name: 'Spring Leech', icon: '🪱', element: 'water', damageType: 'qi', bite: 1.3, bulk: 0.7, description: 'Fat on the memories of everyone who knelt to drink.' },
      { name: 'Yellow Mud Golem', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'The bank of the spring, standing up because someone stepped on it.' },
      { name: 'Nether Hound', icon: '🐺', element: 'fire', damageType: 'physical', bite: 1.2, description: 'It runs the banks at night, and the dead do not drink while it is about.' },
      { name: 'Weeping Willow Spirit', icon: '🌳', element: 'wood', damageType: 'soul', description: 'A willow that grew from tears shed into the spring. It has a great many branches.' },
      { name: 'The Spring Matron', icon: '🫗', element: 'water', damageType: 'soul', boss: true, bulk: 1.2, description: 'She pours for the dead, and has poured for kings. She will pour for you whether you drink or not.' },
    ],
  },
  {
    id: 'naiheBridge', name: 'The Bridge of No Return', realms: [5, 6], qiDensity: 2.6,
    description: 'The bridge every soul crosses, over a river of blood and the faces in it. At its far end an old woman ladles out soup.',
    denizens: [
      { name: 'Face in the River', icon: '😶', element: 'water', damageType: 'soul', bulk: 0.8, bite: 1.2, description: 'Somebody who would not cross. It would like you to stay with it.' },
      { name: 'Bridge Toll Demon', icon: '👺', element: 'metal', damageType: 'physical', description: 'It charges a toll in years, and has never once given change.' },
      { name: 'Blood River Serpent', icon: '🐍', element: 'water', damageType: 'physical', bulk: 1.3, description: 'It grew long on what fell from the bridge.' },
      { name: 'Lantern Moth', icon: '🦋', element: 'fire', damageType: 'qi', bulk: 0.7, description: 'Drawn to the lantern every soul carries. It eats the light, and then the soul.' },
      { name: 'Soup Ladle Golem', icon: '🥄', element: 'metal', damageType: 'physical', bulk: 1.2, description: 'Meng Po’s helper, built to make sure nobody refuses the bowl.' },
      { name: 'Meng Po, Who Serves the Soup', icon: '🍲', element: 'water', damageType: 'soul', boss: true, bulk: 1.3, description: 'One bowl and every life you lived is gone. She has never yet been refused twice.' },
    ],
  },
  {
    id: 'lanternForest', name: 'The Forest of Hanging Lanterns', realms: [6, 7], qiDensity: 3,
    description: 'Every tree is hung with lanterns for souls who never found their way. They light the forest, and lead nowhere.',
    denizens: [
      { name: 'Lost Lantern Soul', icon: '🕯️', element: 'fire', damageType: 'soul', bulk: 0.8, description: 'Still looking for the way out, and very sure you are it.' },
      { name: 'Hanging Root Strangler', icon: '🌿', element: 'wood', damageType: 'physical', bulk: 1.3, description: 'The forest’s roots grow down from the branches here, and they are not choosy about what they grow into.' },
      { name: 'Wick-Eater', icon: '🐛', element: 'wood', damageType: 'qi', bite: 1.3, bulk: 0.7, description: 'It snuffs lanterns from the inside. A forest dark enough is a forest it can live in.' },
      { name: 'Bone Wyvern', icon: '🐲', element: 'metal', damageType: 'physical', bite: 1.2, description: 'It nests in the canopy among the lanterns and has learned to look like one.' },
      { name: 'Fox of the Dark Paths', icon: '🦊', element: 'fire', damageType: 'soul', description: 'It leads travellers off the lit paths, sometimes out of kindness.' },
      { name: 'The Lantern Warden', icon: '🏮', element: 'fire', damageType: 'qi', boss: true, bulk: 1.2, description: 'He hung every lantern himself, and knows the soul in each by name.' },
    ],
  },
  {
    id: 'bloodPool', name: 'The Blood Pool', realms: [7, 8], qiDensity: 3.4,
    description: 'Where the demons of the world below bathe to grow strong. It is warm, and it is never the same depth twice.',
    denizens: [
      { name: 'Blood Pool Bather', icon: '😈', element: 'fire', damageType: 'physical', description: 'A demon halfway through its soak, and in a very bad temper about the interruption.' },
      { name: 'Clotted Horror', icon: '🩸', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'Blood that sat still long enough to want things.' },
      { name: 'Blood Jiao', icon: '🐉', element: 'water', damageType: 'qi', bite: 1.3, description: 'A flood dragon that has never known clean water, and does not miss it.' },
      { name: 'Crimson Gu Swarm', icon: '🐜', element: 'wood', damageType: 'qi', bulk: 0.7, bite: 1.3, description: 'Raised in the pool by a demon who has since been eaten by them.' },
      { name: 'Demon General’s Shade', icon: '⚔️', element: 'metal', damageType: 'physical', bulk: 1.2, description: 'A general of an old demon war, still bathing for a battle that ended.' },
      { name: 'The Blood Pool Sovereign', icon: '🔴', element: 'fire', damageType: 'qi', boss: true, bulk: 1.3, bite: 1.1, description: 'The pool’s first bather. The pool is mostly her by now.' },
    ],
  },
  {
    id: 'boneThroneWastes', name: 'The Bone Throne Wastes', realms: [8, 9], qiDensity: 3.8,
    description: 'A plain of bones to the horizon, and a throne at its middle that nobody has the nerve to sit on.',
    denizens: [
      { name: 'Ossuary Crawler', icon: '🦂', element: 'earth', damageType: 'physical', bulk: 1.2, description: 'It builds itself from the plain and takes the plain apart to grow.' },
      { name: 'Wind of Dry Bones', icon: '🌪️', element: 'metal', damageType: 'qi', bulk: 0.8, bite: 1.2, description: 'It rattles across the wastes and anything it rattles through comes with it.' },
      { name: 'Throne Claimant', icon: '👑', element: 'metal', damageType: 'physical', description: 'He sat on the throne once. He is part of it now, and walks out to discourage others.' },
      { name: 'Marrow Vulture', icon: '🦅', element: 'wood', damageType: 'physical', bite: 1.2, description: 'The plain’s only scavenger, and it has never once run short.' },
      { name: 'Yin-Yang Koi', icon: '🐟', element: 'water', damageType: 'soul', bulk: 0.8, description: 'Two fish circling in a pool of black and white, in the one wet place on the plain. It does not want to be caught.' },
      { name: 'The Throne of Bones', icon: '💀', element: 'earth', damageType: 'soul', boss: true, bulk: 1.4, description: 'Not the king. The seat. It is still waiting for one worthy of it, and testing everyone.' },
    ],
  },
  {
    id: 'ninefoldPalace', name: 'The Ninefold Nether Palace', realms: [9, 10], qiDensity: 4.2,
    description: 'The courts of the ten kings of the dead, where every life is weighed. The scales are very old and very accurate.',
    denizens: [
      { name: 'Court Clerk of the Dead', icon: '📜', element: 'metal', damageType: 'soul', bulk: 0.8, bite: 1.2, description: 'He has your record. He has read it, and he has notes.' },
      { name: 'Ten-Thousand-Year Bailiff', icon: '⛓️', element: 'metal', damageType: 'physical', bulk: 1.3, description: 'He drags the unwilling before the kings, and has not yet met one he could not drag.' },
      { name: 'Scale of Merit', icon: '⚖️', element: 'earth', damageType: 'qi', bulk: 1.2, description: 'It weighs what you did against what you did not, and acts on the result.' },
      { name: 'Moonlit Bai Ze', icon: '🦌', element: null, damageType: 'soul', bulk: 0.9, description: 'The beast that knows the name of every demon, wandering the palace to make sure they still answer to it.' },
      { name: 'Judge of the Eighth Court', icon: '🧑‍⚖️', element: 'fire', damageType: 'qi', description: 'Unfilial children, before him. He finds most of them guilty.' },
      { name: 'King Yama of the Fifth Court', icon: '👹', element: null, damageType: 'soul', boss: true, bulk: 1.3, bite: 1.1, description: 'The most famous of the ten. He was demoted once, for being too lenient. He has not repeated the mistake.' },
    ],
  },
  {
    id: 'demonAncestorAbyss', name: 'The Abyss of the Demon Ancestor', realms: [10, 10], qiDensity: 4.6,
    description: 'The bottom of everything, where the first demon was sealed when the world was young. The seal is old and has opinions about you.',
    denizens: [
      { name: 'Seal-Gnawer', icon: '🐀', element: 'earth', damageType: 'physical', bulk: 0.9, bite: 1.2, description: 'It has been chewing on the seal for an age and has made real progress.' },
      { name: 'Ancestor’s Breath', icon: '💨', element: 'fire', damageType: 'qi', bulk: 0.8, bite: 1.3, description: 'The Ancestor breathes once a century. This is some of it, still on its way out.' },
      { name: 'Chained Demon Lord', icon: '⛓️', element: 'metal', damageType: 'physical', bulk: 1.3, description: 'One of the Ancestor’s generals, chained beside him. The chains are longer than they used to be.' },
      { name: 'Abyssal Mirror', icon: '🪞', element: 'water', damageType: 'soul', description: 'It shows you as you would be had you been born down here, and that one would like a word.' },
      { name: 'Seal Guardian Statue', icon: '🗿', element: 'earth', damageType: 'physical', bulk: 1.4, description: 'Left to watch the seal. It now watches anyone who comes near it, in case.' },
      { name: 'The Demon Ancestor, Half Awake', icon: '🌑', element: null, damageType: 'soul', boss: true, bulk: 1.5, bite: 1.2, description: 'Sealed, but not entirely. What reaches you through the seal is more than enough.' },
    ],
  },
];

/** The world below's monsters, made by the high realms' rule, each with a chance of Nether Essence. */
export function belowMonsters(): MonsterDef[] {
  const out: MonsterDef[] = [];
  for (const region of BELOW) {
    const [lo, hi] = region.realms;
    region.denizens.forEach((b, i) => {
      const realm = b.boss ? hi : lo + (i % 2 === 1 ? hi - lo : 0);
      const m = monsterFor(b, realm, b.boss ? 6 : (i % 3) * 3);
      m.loot.push({ itemId: 'nether_essence', min: 1, max: b.boss ? 4 : 1, chance: b.boss ? 1 : 0.3 });
      out.push(m);
    });
  }
  return out;
}

export function belowRegions(): RegionDef[] {
  return BELOW.map((r) => ({
    id: r.id,
    name: r.name,
    realmBand: r.realms[0] === r.realms[1] ? REALMS[r.realms[0]].name : `${REALMS[r.realms[0]].name} – ${REALMS[r.realms[1]].name}`,
    qiDensity: r.qiDensity,
    monsters: r.denizens.map((b) => slug(b.name)),
    description: r.description,
    below: true,
  }));
}

export function belowItems(): ItemDef[] {
  return [
    {
      id: 'nether_essence', name: 'Nether Essence', category: 'material', icon: '🌫️', sellPrice: 900,
      description: 'Yin qi of the world below, gathered into a cold drop. Beasts grow on it fast, and the beasts of the world below faster. (+5,000 beast xp)',
    },
  ];
}

/** Who a beast will bond with: a demonic cultivator (a demon, or deep demonic karma), a heavenly root, or the divine. */
export type BindableBy = 'demonic' | 'heavenly' | 'divine' | 'chaos';

/** The realm a beast of chaos (data/beasts.ts, CHAOS_SPECIES) will bond from: Chaos Sovereign. */
export const CHAOS_BEAST_REALM = 26;

/** Karma at or below which a cultivator of any race counts as demonic to a beast of the world below. */
export const DEMONIC_KARMA = -50;

/** The beasts of the world below. Their eggs fall only from its creatures (`eggSource`). */
export const BELOW_SPECIES: BeastSpeciesDef[] = [
  {
    id: 'netherHound', name: 'Nether Hound Pup', icon: '🐺', eggItem: 'egg_netherHound', tamingLevel: 42, hatchSec: 14400,
    perLevel: [{ key: 'attackPct', value: 0.42 }, { key: 'lifestealPct', value: 0.07 }], combatPower: 0.55,
    eggSource: { monsterId: 'netherHound', chance: 0.012 }, eggPrice: 12000,
    description: 'It runs the banks of the Yellow Springs grown, and your heels now. It never forgets a scent.',
    mount: { height: 2, seat: 0.7 },
  },
  {
    id: 'lanternMoth', name: 'Lantern Moth', icon: '🦋', eggItem: 'egg_lanternMoth', tamingLevel: 48, hatchSec: 18000,
    perLevel: [{ key: 'insightPct', value: 0.24 }, { key: 'soulDefenseFlat', value: 1.45 }, { key: 'soulDefensePct', value: 0.48 }], combatPower: 0.4,
    eggSource: { monsterId: 'lanternMoth', chance: 0.01 }, eggPrice: 18000,
    description: 'Raised by your lamp rather than a soul’s, it eats only the light you are done with, and thinks by it.',
  },
  {
    id: 'boneWyvern', name: 'Bone Wyvern Hatchling', icon: '🐲', eggItem: 'egg_boneWyvern', tamingLevel: 60, hatchSec: 32400,
    perLevel: [{ key: 'critChancePct', value: 0.19 }, { key: 'maxHpPct', value: 0.39 }], combatPower: 0.7,
    eggSource: { monsterId: 'boneWyvern', chance: 0.008 }, eggPrice: 60000,
    description: 'All bone and no fear. It grows its wings from whatever it is fed, so feed it well.',
    mount: { height: 2.7, seat: 0.72 },
  },
  {
    id: 'bloodJiao', name: 'Blood Jiao', icon: '🐉', eggItem: 'egg_bloodJiao', tamingLevel: 66, hatchSec: 43200, bindableBy: 'demonic',
    perLevel: [{ key: 'attackPct', value: 0.35 }, { key: 'bloodQiGainPct', value: 1 }], combatPower: 0.8,
    eggSource: { monsterId: 'bloodJiao', chance: 0.008 }, eggPrice: 120000,
    description: 'A flood dragon of the Blood Pool. It will bond only with a demonic cultivator: one born a demon, or one whose karma has gone deep enough to smell like one.',
    mount: { height: 2.6, seat: 0.6 },
  },
  {
    id: 'yinYangKoi', name: 'Yin-Yang Koi', icon: '🐟', eggItem: 'egg_yinYangKoi', tamingLevel: 72, hatchSec: 54000, bindableBy: 'heavenly',
    perLevel: [{ key: 'cultivationPct', value: 0.38 }, { key: 'insightPct', value: 0.19 }], combatPower: 0.5,
    eggSource: { monsterId: 'yinYangKoi', chance: 0.008 }, eggPrice: 200000,
    description: 'Two fish that are one beast, circling the balance. Only a heavenly root is still enough for it to settle beside.',
  },
  {
    id: 'baize', name: 'Moonlit Bai Ze', icon: '🦌', eggItem: 'egg_baize', tamingLevel: 80, hatchSec: 72000, bindableBy: 'divine',
    perLevel: [{ key: 'tribulationResistPct', value: 0.17 }, { key: 'heartDemonResist', value: 0.28 }], combatPower: 0.6,
    eggSource: { monsterId: 'moonlitBaiZe', chance: 0.006 }, eggPrice: 400000,
    description: 'It knows every demon’s name and tells them to its master. It will bond only with the divine.',
    mount: { height: 2.4, seat: 0.7 },
  },
];

/** Why a beast of the world below (or of chaos) will not bond with you, or null if it will (or if it is not choosy). */
export function bindableReason(species: BeastSpeciesDef, who: { race: string; karma: number; rootGrade: string; realm: number }): string | null {
  if (species.bindableBy === 'demonic' && who.race !== 'demon' && who.karma > DEMONIC_KARMA) return `Only a demonic cultivator: one born a demon, or karma of ${DEMONIC_KARMA} or lower`;
  if (species.bindableBy === 'heavenly' && who.rootGrade !== 'heavenly') return 'Only a cultivator with a heavenly root';
  if (species.bindableBy === 'divine' && who.race !== 'divine') return 'Only one born divine';
  if (species.bindableBy === 'chaos' && who.realm < CHAOS_BEAST_REALM) return 'Only a Chaos Sovereign';
  return null;
}
