import { coldArt, natureOfArt } from './blowNatures';
import { addPathManualDrops } from './pathManuals';
import { buildForm } from './artForms';
import { buildCreatedArt, CREATED_ART_REALM } from './createdArts';
import { terrorMonsters } from './terrors';
import { DAOS } from './daos';
import { REALMS } from './realms';
import { BEAST_SPECIES } from './beasts';
import { highRealmMonsters, highRealmRegions } from './highRealms';
import { belowMonsters, belowRegions } from './worldBelow';
import { ladderTechniques } from './techniqueLadder';
import { addCatalogueDrops, catalogueTechniques } from './catalogueArts';
import { SIX_PATH_ARTS } from './sixPaths';
import type { DamageType, LootEntry, MonsterDef, PathDef, PathId, RegionDef, TechniqueDef } from './types';
import { AMMO } from './ammo';
import { LINE_CORE_CHANCE, LINE_CORE_SOURCES } from './lineCores';
import { floorChapters } from './chapterFloor';
import { vaultGuardians } from './roads';

export const PATHS: Record<PathId, PathDef> = {
  jian: {
    id: 'jian',
    starterWeapon: 'wooden_sword',
    name: 'Jian Cultivation',
    english: 'Straight Sword',
    icon: '🗡️',
    weapons: ['jian'],
    resource: 'swordIntent',
    resourceName: 'Sword Intent',
    resourceMax: 10,
    basicGain: 1,
    damageType: 'physical',
    character: 'Precise, light, and unforgiving of a wasted movement.',
    description:
      'One sword, one heart. The weapon of scholars and immortals, double-edged and balanced. Every strike builds Sword Intent, released in devastating finishers.',
    perLevel: [
      { key: 'accuracyFlat', value: 3 },
      { key: 'critChancePct', value: 0.3 },
      { key: 'attackPct', value: 1 },
    ],
  },
  dao: {
    id: 'dao',
    starterWeapon: 'willow_leaf_saber',
    name: 'Dao Cultivation',
    english: 'Saber',
    icon: '🔪',
    weapons: ['dao'],
    resource: 'bladeMomentum',
    resourceName: 'Momentum',
    resourceMax: 12,
    basicGain: 2,
    damageType: 'physical',
    character: 'Heavy, single-edged, and built entirely around not stopping.',
    description:
      'Called the general of all weapons, because an army can be taught it in a season. Each cut sets up the next, and Momentum is lost the moment you hesitate.',
    perLevel: [
      { key: 'attackPct', value: 1.4 },
      { key: 'lifestealPct', value: 0.15 },
    ],
  },
  qiang: {
    id: 'qiang',
    starterWeapon: 'ash_shaft_spear',
    name: 'Qiang Cultivation',
    english: 'Spear',
    icon: '🔱',
    weapons: ['qiang'],
    resource: 'spearFocus',
    resourceName: 'Focus',
    resourceMax: 8,
    basicGain: 1,
    damageType: 'physical',
    character: 'Reach. You are hitting them before they are hitting you.',
    description:
      'The king of weapons. A spear is a lever that keeps the fight at the distance you chose, and every step your enemy takes to close it is a step you planned for.',
    perLevel: [
      // Percentage, not flat. Flat attack is worth +4900% of base at Body Tempering and +3% at
      // Void Refinement, because it is added before the multiplier and the base grows a
      // thousandfold across the realms. The reach lives in accuracy and evasion instead.
      { key: 'attackPct', value: 1 },
      { key: 'accuracyFlat', value: 3 },
      { key: 'evasionFlat', value: 2 },
    ],
  },
  gun: {
    id: 'gun',
    starterWeapon: 'hardwood_staff',
    name: 'Gun Cultivation',
    english: 'Staff',
    icon: '🦯',
    weapons: ['gun'],
    resource: 'rootedStance',
    resourceName: 'Root',
    resourceMax: 100,
    resourceRegenPerSec: 3,
    basicGain: 4,
    damageType: 'physical',
    character: 'Both ends work. So does the middle.',
    description:
      'The grandfather of all weapons, and the one monks keep because it draws no blood unless you insist. Sweeping, defensive, and very difficult to get past.',
    perLevel: [
      { key: 'maxHpPct', value: 1.2 },
      { key: 'qiShieldFlat', value: 3 },
      { key: 'physiqueFlat', value: 0.8 },
      { key: 'attackPct', value: 1.5 },
    ],
  },
  bian: {
    id: 'bian',
    starterWeapon: 'leather_nine_whip',
    name: 'Bian Cultivation',
    english: 'Whip',
    icon: '⛓️',
    weapons: ['bian'],
    resource: 'coilingForce',
    resourceName: 'Coil',
    resourceMax: 15,
    basicGain: 2,
    damageType: 'physical',
    character: 'Nothing about it travels in a straight line, including the part that hits you.',
    description:
      'A soft weapon: chain, rope dart, nine-section whip. It cannot be blocked the way a blade can, because it has no line to block, and it is as dangerous to the untrained wielder as to anyone else.',
    perLevel: [
      { key: 'attackSpeedPct', value: 0.5 },
      { key: 'critChancePct', value: 0.25 },
      { key: 'attackPct', value: 0.6 },
    ],
  },
  shan: {
    id: 'shan',
    starterWeapon: 'paper_war_fan',
    name: 'Shan Cultivation',
    english: 'Fan',
    icon: '🪭',
    weapons: ['shan'],
    resource: 'windGather',
    resourceName: 'Gathered Wind',
    resourceMax: 100,
    resourceRegenPerSec: 4,
    basicGain: 3,
    damageType: 'qi',
    character: 'The weapon you are allowed to carry into a banquet.',
    description:
      'An iron-ribbed fan is a sword you can bring anywhere, a shield when opened, and a way of moving air that a cultivator can make into something much worse than air.',
    perLevel: [
      { key: 'attackPct', value: 0.8 },
      { key: 'evasionFlat', value: 3 },
      { key: 'maxQiFlat', value: 10 },
      { key: 'qiRegenFlat', value: 0.2 },
    ],
  },
  // The bow (roadmap stage 41, from Adorian's idea of paths that fight with what they make): slow,
  // sure, and far. Its arts loose the arrows you make at the forge (TechniqueDef.ammo, data/ammo.ts).
  gong: {
    id: 'gong',
    starterWeapon: 'bamboo_shortbow',
    name: 'Gong Cultivation',
    english: 'Bow',
    icon: '🏹',
    weapons: ['gong'],
    resource: 'drawnString',
    resourceName: 'Draw',
    resourceMax: 10,
    resourceRegenPerSec: 0.4,
    basicGain: 1,
    damageType: 'physical',
    character: 'Decided before the string is let go, and never wrong about where.',
    description:
      'Every shot is drawn a little further than the last. Draw builds as you loose and as you wait, and the bow’s arts spend it with the arrows you have made, so a quiver is part of the cultivation.',
    perLevel: [
      { key: 'accuracyFlat', value: 4 },
      { key: 'critChancePct', value: 0.35 },
      { key: 'attackPct', value: 1 },
    ],
  },
  // The puppeteer (roadmap stage 41, Adorian's idea): fights beside puppets it made, as the beast
  // tamer does beside beasts. More combat puppets as the path climbs (systems/puppets.ts,
  // combatPuppetSlots), and its arts spend the spare parts it makes at Puppetry (data/ammo.ts).
  kuilei: {
    id: 'kuilei',
    starterWeapon: 'hemp_puppet_threads',
    name: 'Kuilei Cultivation',
    english: 'Puppeteer',
    icon: '🪆',
    weapons: ['xian'],
    resource: 'puppetStrings',
    resourceName: 'Strings',
    resourceMax: 12,
    resourceRegenPerSec: 0.3,
    basicGain: 1,
    damageType: 'physical',
    character: 'Never alone in a fight, and never the one standing closest.',
    description:
      'Spirit threads run from your fingers to puppets you built. The path fields more of them as it climbs, they strike harder with every level of it and of Puppetry, and its arts drive them past what they were made for, wearing out the spare parts you carry.',
    perLevel: [
      { key: 'attackPct', value: 0.9 },
      { key: 'physiqueFlat', value: 2 },
      { key: 'accuracyFlat', value: 2 },
    ],
  },
  // The painter (roadmap stage 41, Adorian's idea): what it paints steps off the paper and fights
  // beside it for a few seconds, then fades (systems/paintings.ts). Its arts spend painting sheets
  // made at Talisman Crafting (data/ammo.ts).
  hua: {
    id: 'hua',
    starterWeapon: 'goat_hair_painting_brush',
    name: 'Hua Cultivation',
    english: 'Painter',
    icon: '🎨',
    weapons: ['huabi'],
    resource: 'inkWash',
    resourceName: 'Wash',
    resourceMax: 10,
    resourceRegenPerSec: 0.35,
    basicGain: 1,
    damageType: 'qi',
    character: 'Three brushstrokes, and there are four of you in the fight.',
    description:
      'Every art paints something on a sheet of spirit paper (a tiger, a crane, a storm) and it steps off the page to fight beside you for a few seconds before the ink runs. The higher the path, the harder they strike. The arts spend the painting sheets you make at Talisman Crafting.',
    perLevel: [
      { key: 'attackPct', value: 0.9 },
      { key: 'accuracyFlat', value: 3 },
      { key: 'evasionFlat', value: 2 },
    ],
  },
  // The calligrapher (roadmap stage 41, Adorian's idea): each art writes a character on the foe that
  // weakens it, three at most; the arts that spend all their Intent read them out (systems/calligraphy.ts).
  // Its arts spend the inksticks made at Talisman Crafting (data/ammo.ts).
  shu: {
    id: 'shu',
    starterWeapon: 'bamboo_writing_brush',
    name: 'Shu Cultivation',
    english: 'Calligrapher',
    icon: '✒️',
    weapons: ['maobi'],
    resource: 'brushIntent',
    resourceName: 'Intent',
    resourceMax: 12,
    resourceRegenPerSec: 0.3,
    basicGain: 1,
    damageType: 'qi',
    character: 'It writes "break" on you, and then you do.',
    description:
      'Every art writes a character on the foe in spirit ink (Break, Bind, Seal), and the words stay, three at a time, each one wearing at its guard and its blows. The great arts read every word out at once, and they land far harder for it. The arts spend the inksticks you make at Talisman Crafting.',
    perLevel: [
      { key: 'attackPct', value: 0.85 },
      { key: 'accuracyFlat', value: 3 },
      { key: 'critChancePct', value: 0.2 },
    ],
  },
  quan: {
    id: 'quan',
    starterWeapon: 'iron_knuckles',
    name: 'Quan Cultivation',
    english: 'Fist',
    icon: '👊',
    weapons: ['fist'],
    resource: 'bloodQi',
    resourceName: 'Blood Qi',
    resourceMax: 100,
    basicGain: 5,
    damageType: 'physical',
    character: 'No weapon to lose, and no weapon to be disarmed of.',
    description:
      'Temper flesh into divine iron. Empty hands, gauntlets, or a body tempered until the distinction stops mattering: endure what others cannot, and gather Blood Qi from every blow.',
    perLevel: [
      { key: 'maxHpPct', value: 1.5 },
      { key: 'physiqueFlat', value: 1.5 },
      { key: 'attackPct', value: 1.2 },
    ],
  },

  soul: {
    id: 'soul',
    name: 'Soul Cultivation',
    icon: '👁️',
    resource: 'soulEnergy',
    resourceName: 'Soul Energy',
    resourceMax: 100,
    // Soul Needle, Mind Shatter and Soul Ward together ask for about 483 energy a minute. At the
    // old 5 a second the path earned 375, so the pool sat near empty and Heavenly Soul Execution —
    // which needs half a full pool before it will even consider firing — never fired at all, at
    // any level, in any fight. 8 covers the belt and leaves the finisher something to consume.
    resourceRegenPerSec: 8,
    basicGain: 3,
    damageType: 'soul',
    description: 'Strike the soul, not the flesh. Soul damage ignores physique; suppression saps the enemy’s strength.',
    perLevel: [
      // Soul cultivation deals damage — all four of its techniques do — so it has to scale damage.
      // Without this it grew only accuracy and soul defence, which meant a soul cultivator hit more
      // reliably for the same amount forever and fell further behind every realm. It sits with
      // Poison and Formation rather than with the blades: the path's real advantage is that soul
      // damage walks straight past physique.
      { key: 'attackPct', value: 0.8 },
      { key: 'accuracyFlat', value: 2 },
      { key: 'soulDefenseFlat', value: 1 },
    ],
  },
  spell: {
    id: 'spell',
    name: 'Five Elements Spellcraft',
    icon: '🔮',
    resource: 'elementChain',
    resourceName: 'Element Chain',
    resourceMax: 5,
    basicGain: 0,
    damageType: 'qi',
    description: 'Wood feeds Fire, Fire makes Earth, Earth bears Metal, Metal gathers Water, Water nourishes Wood. Cast in that order to chain devastating spells.',
    perLevel: [
      { key: 'maxQiFlat', value: 3 },
      { key: 'attackPct', value: 1 },
    ],
  },
  poison: {
    id: 'poison',
    name: 'Poison & Gu Arts',
    icon: '🦂',
    resource: 'venom',
    resourceName: 'Venom Stacks',
    resourceMax: 20,
    basicGain: 1,
    damageType: 'qi',
    description: 'Every strike leaves venom behind. Let it fester, corrode their defences, then detonate it all.',
    perLevel: [
      { key: 'attackPct', value: 0.8 },
      { key: 'evasionFlat', value: 2 },
    ],
  },
  formation: {
    id: 'formation',
    name: 'Formation Combat',
    icon: '🔯',
    resource: 'arrayCharge',
    resourceName: 'Array Charges',
    resourceMax: 6,
    // The four arrays, all fired on cooldown, want about 27 charges a minute between them. At the
    // old 0.25 the income was 15: the two cheap arrays sit in the early belt slots, drank all of
    // it, and the level-22 and level-34 arrays could never fire at all — not "rarely", never, in a
    // four-minute boss fight with flags to spare. There are exactly four arrays and exactly four
    // belt slots, so the player cannot choose to leave the cheap ones off and the economy has to
    // carry the whole set. 0.4 lets the capstone land about four times in that fight rather than
    // zero, and leaves Formation a little ahead of Poison on a boss — which it pays for in flags,
    // roughly eleven hundred an hour, a treadmill no other path runs. When Poison was trimmed (roadmap
    // stage 47, it dealt twice the middle path's damage in a hunt) Formation led every boss fight by a
    // fifth; 0.37 (the least that still feeds all four arrays) and a smaller attack per level keep it the boss path by under a tenth.
    resourceRegenPerSec: 0.37,
    basicGain: 0,
    damageType: 'physical',
    description: 'The battlefield is your array. Ambush every foe as it appears, bind it in place, and grind bosses to dust, at the cost of array flags.',
    perLevel: [
      { key: 'physiqueFlat', value: 1 },
      { key: 'attackPct', value: 0.75 },
    ],
  },
};

export const MASTERY_TIERS = [
  { name: 'Initial', uses: 0 },
  { name: 'Minor Success', uses: 40 },
  { name: 'Major Success', uses: 150 },
  { name: 'Perfection', uses: 500 },
  { name: 'Great Perfection', uses: 1500 },
];
export const MASTERY_EFFECT_PER_TIER = 0.12;
export const MASTERY_COOLDOWN_PER_TIER = 0.05;

const techniques: TechniqueDef[] = [
  // Sword
  {
    id: 'cloudPiercingThrust', path: 'jian', name: 'Cloud-Piercing Thrust', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0,
    cooldownSec: 6, qiCost: 5, damageMult: 1.5, resourceGain: 1,
    description: 'A thrust that parts the clouds. 150% damage, +1 Sword Intent.',
  },
  {
    id: 'swordQiCrescent', path: 'jian', name: 'Sword Qi Crescent', grade: 'mortal', shelf: 'spiritual', pathLevel: 10, realm: 0,
    cooldownSec: 10, qiCost: 12, resourceCost: 3, damageMult: 3, damageType: 'qi',
    description: 'Consumes 3 Sword Intent to launch a crescent of sword qi. 300% qi damage.',
  },
  {
    id: 'flowingWaterSword', path: 'jian', name: 'Flowing Water Sword', grade: 'mortal', shelf: 'spiritual', pathLevel: 18, realm: 0,
    cooldownSec: 20, qiCost: 10,
    buff: { id: 'flowingWater', name: 'Flowing Water', durationSec: 8, modifiers: [{ key: 'evasionFlat', value: 160 }, { key: 'attackSpeedPct', value: 40 }] },
    description: 'The blade moves like water. +160 evasion and +40% attack speed for 8s.',
  },
  {
    id: 'tenThousandSwords', path: 'jian', name: 'Ten Thousand Swords Return to One', grade: 'spiritual', shelf: 'earth', pathLevel: 30, realm: 1,
    cooldownSec: 25, qiCost: 30, resourceCost: 'all', damageMult: 1, damagePerResource: 1.26, cannotMiss: true, damageType: 'qi',
    description: 'Consumes all Sword Intent. 100% + 126% per stack qi damage. Cannot miss.',
  },
  // Body
  {
    id: 'ironFist', path: 'quan', name: 'Iron Fist of the Mountain', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0,
    cooldownSec: 5, qiCost: 0, damageMult: 1.5, stunSec: 0.8,
    description: 'A punch with the weight of a mountain. 150% damage and a brief stun.',
  },
  {
    id: 'bronzeSkin', path: 'quan', name: 'Bronze Skin Tempering', grade: 'mortal', shelf: 'mortal', pathLevel: 8, realm: 0,
    cooldownSec: 25, qiCost: 0, resourceCost: 20,
    buff: { id: 'bronzeSkin', name: 'Bronze Skin', durationSec: 15, modifiers: [{ key: 'physiqueFlat', value: 50 }, { key: 'hpRegenFlat', value: 6 }] },
    description: 'Spend 20 Blood Qi: +50 physique and +6 HP/s for 15s.',
  },
  {
    id: 'bloodQiSurge', path: 'quan', name: 'Blood Qi Surge', grade: 'mortal', shelf: 'spiritual', pathLevel: 15, realm: 0,
    cooldownSec: 18, qiCost: 0, hpCostPct: 12,
    buff: { id: 'bloodSurge', name: 'Blood Qi Surge', durationSec: 6, modifiers: [{ key: 'attackPct', value: 100 }, { key: 'lifestealPct', value: 20 }] },
    description: 'Burn 12% of max HP: +100% attack and 20% lifesteal for 6s.',
  },
  {
    id: 'vajraUnbreakable', path: 'quan', name: 'Unbreakable Vajra Body', grade: 'spiritual', shelf: 'earth', pathLevel: 28, realm: 1,
    cooldownSec: 30, qiCost: 0, resourceCost: 60, healPctMaxHp: 30,
    buff: { id: 'vajra', name: 'Vajra Body', durationSec: 5, modifiers: [{ key: 'physiqueFlat', value: 150 }] },
    description: 'Spend 60 Blood Qi: heal 30% max HP and gain +150 physique for 5s.',
  },
  // Soul
  {
    id: 'soulNeedle', path: 'soul', name: 'Soul Needle', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0,
    cooldownSec: 5, qiCost: 0, resourceCost: 20, damageMult: 1.6, suppress: { pct: 15, sec: 4 },
    description: '20 Soul Energy: a needle of will, 160% soul damage and 15% suppression for 4s.',
  },
  {
    // The ice Soul art (players, 2026-11-21; roadmap stage 65): a thought gone cold. Leaves the Chilled mark.
    id: 'hoarfrostThought', path: 'soul', innate: true, name: 'Hoarfrost Thought', grade: 'mortal', pathLevel: 8, realm: 0, element: 'ice',
    cooldownSec: 10, qiCost: 0, resourceCost: 30, damageMult: 1.9,
    description: '30 Soul Energy: a thought gone cold, 190% soul damage as ice.',
  },
  {
    id: 'mindShatter', path: 'soul', name: 'Mind Shatter', grade: 'mortal', shelf: 'spiritual', pathLevel: 12, realm: 0,
    cooldownSec: 14, qiCost: 0, resourceCost: 40, damageMult: 2.4, stunSec: 1.5,
    description: '40 Soul Energy: 240% soul damage and a 1.5s stun.',
  },
  {
    id: 'soulWard', path: 'soul', name: 'Soul Ward', grade: 'mortal', shelf: 'spiritual', pathLevel: 20, realm: 0,
    cooldownSec: 25, qiCost: 0, resourceCost: 30,
    // Soul blows take 10% less while it lasts (systems/combat.ts): the flat soul defence it gave was
    // worth 3% at Nascent Soul and nothing from Heaven Immortal (docs/SOUL-ROAD-PLAN.md).
    buff: { id: 'soulWard', name: 'Soul Ward', durationSec: 8, modifiers: [{ key: 'evasionFlat', value: 60 }] },
    description: '30 Soul Energy: soul blows take 10% less, and +60 evasion, for 8s.',
  },
  {
    id: 'soulExecution', path: 'soul', name: 'Heavenly Soul Execution', grade: 'spiritual', shelf: 'earth', pathLevel: 32, realm: 1,
    cooldownSec: 30, qiCost: 0, resourceCost: 'all', damageMult: 1, damagePerResource: 0.084, cannotMiss: true, suppress: { pct: 30, sec: 8 },
    description: 'Consumes all Soul Energy: 100% + 8.4% per point soul damage, cannot miss, 30% suppression for 8s.',
  },
  // Five Elements Spellcraft
  {
    id: 'fireBolt', path: 'spell', name: 'Fire Bolt', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0, element: 'fire',
    cooldownSec: 4, qiCost: 6, damageMult: 1.5,
    description: 'Fire. 150% qi damage.',
  },
  {
    id: 'earthSpike', path: 'spell', name: 'Earth Spike', grade: 'mortal', shelf: 'mortal', pathLevel: 6, realm: 0, element: 'earth',
    cooldownSec: 5, qiCost: 8, damageMult: 1.7, stunSec: 0.5,
    description: 'Earth. 170% qi damage and a brief stun. Follows Fire.',
  },
  {
    id: 'metalBlades', path: 'spell', name: 'Golden Blade Storm', grade: 'mortal', shelf: 'spiritual', pathLevel: 12, realm: 0, element: 'metal',
    cooldownSec: 6, qiCost: 12, damageMult: 2,
    description: 'Metal. 200% qi damage. Follows Earth.',
  },
  {
    id: 'tidalWave', path: 'spell', name: 'Tidal Wave', grade: 'mortal', shelf: 'spiritual', pathLevel: 18, realm: 0, element: 'water',
    cooldownSec: 8, qiCost: 18, damageMult: 2.4,
    description: 'Water. 240% qi damage. Follows Metal.',
  },
  {
    id: 'verdantStorm', path: 'spell', name: 'Verdant Storm', grade: 'spiritual', shelf: 'spiritual', pathLevel: 26, realm: 1, element: 'wood',
    cooldownSec: 10, qiCost: 24, damageMult: 2.8, dot: { mult: 0.4, sec: 4 },
    description: 'Wood. 280% qi damage plus thorns for 40% attack per second for 4s. Follows Water, feeds Fire.',
  },
  {
    id: 'fiveElementsCataclysm', path: 'spell', name: 'Five Elements Cataclysm', grade: 'spiritual', shelf: 'earth', pathLevel: 36, realm: 2,
    cooldownSec: 30, qiCost: 50, damageMult: 1.5, chainDamagePerLink: 1, cannotMiss: true,
    description: 'Consumes the element chain: 150% + 100% per link qi damage. Cannot miss.',
  },
  // Poison & Gu
  {
    id: 'venomPalm', path: 'poison', name: 'Venom Palm', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0,
    cooldownSec: 5, qiCost: 5, damageMult: 1.2, venomStacks: 3,
    description: '120% qi damage and 3 venom stacks.',
  },
  {
    id: 'miasmaCloud', path: 'poison', name: 'Miasma Cloud', grade: 'mortal', shelf: 'spiritual', pathLevel: 10, realm: 0,
    cooldownSec: 15, qiCost: 14, venomStacks: 6, lingerSec: 15, cannotMiss: true, damageMult: 0.5,
    description: 'An unavoidable cloud: 50% qi damage and 6 venom stacks. The cloud hangs for 15s: every foe that appears in it starts with the venom too.',
  },
  {
    id: 'corrosiveGu', path: 'poison', name: 'Corrosive Gu', grade: 'mortal', shelf: 'spiritual', pathLevel: 18, realm: 0,
    cooldownSec: 12, qiCost: 12, damageMult: 1, venomStacks: 2, shred: { pct: 30, sec: 8 },
    description: 'A gu worm eats through armour: 100% damage, 2 venom and −30% enemy defence for 8s.',
  },
  {
    id: 'myriadVenomBurst', path: 'poison', name: 'Myriad Venom Burst', grade: 'spiritual', shelf: 'earth', pathLevel: 30, realm: 1,
    cooldownSec: 25, qiCost: 30, damageMult: 0.5, detonatePerStack: 0.35, cannotMiss: true,
    description: 'Detonates all venom: 50% + 35% per stack qi damage. Needs 5+ stacks.',
  },
  // Formation Combat
  //
  // The two boss multipliers were 1.5 and 2. Measured over twelve seeds against the Blackwater
  // Crocodile King, that put Formation 11% clear of Poison — and Poison is the path whose entire
  // identity is ramping up over a long fight. bossMult is the right lever for this because it is
  // the only one that touches bosses ALONE: charge regeneration turned out to be non-monotonic
  // (0.34 outscored 0.36, because income races four cooldowns and small changes flip which array
  // wins a charge), so tuning it would have been tuning to a step function.
  //
  // 1.3 and 1.7 land Formation at 16463 against Poison's 16055 — a 2.5% gap, well inside the
  // spread across seeds. Level, not beaten. It is tied for the best boss path in the game and pays
  // for that with roughly eleven hundred array flags an hour, a resupply treadmill no other path
  // runs and one the damage figures do not capture at all.
  {
    id: 'trappingArray', path: 'formation', name: 'Trapping Array', grade: 'mortal', shelf: 'mortal', pathLevel: 1, realm: 0,
    cooldownSec: 8, qiCost: 0, resourceCost: 1, flagCost: { itemId: 'array_flag', qty: 1 }, dot: { mult: 0.5, sec: 6 }, stunSec: 1, cannotMiss: true,
    description: '1 charge + 1 Array Flag: traps the foe (1s stun) in an array dealing 50% attack per second for 6s.',
  },
  {
    id: 'swordQiArray', path: 'formation', name: 'Sword Qi Array', grade: 'mortal', shelf: 'spiritual', pathLevel: 12, realm: 0,
    cooldownSec: 15, qiCost: 0, resourceCost: 2, flagCost: { itemId: 'array_flag', qty: 2 }, damageMult: 2.5, bossMult: 1.3, cannotMiss: true,
    description: '2 charges + 2 Array Flags: 250% damage (×1.3 against bosses). Cannot miss.',
  },
  {
    id: 'heavenLockingArray', path: 'formation', name: 'Heaven-Locking Array', grade: 'spiritual', shelf: 'spiritual', pathLevel: 22, realm: 1,
    cooldownSec: 25, qiCost: 0, resourceCost: 2, flagCost: { itemId: 'jade_array_flag', qty: 1 }, damageMult: 1.3, stunSec: 2, suppress: { pct: 40, sec: 6 }, cannotMiss: true,
    description: '2 charges + 1 Jade Array Flag: 130% damage, a 2s stun and 40% suppression for 6s.',
  },
  {
    id: 'myriadKillingArray', path: 'formation', name: 'Myriad Killing Array', grade: 'spiritual', shelf: 'earth', pathLevel: 34, realm: 1,
    cooldownSec: 35, qiCost: 0, resourceCost: 4, flagCost: { itemId: 'jade_array_flag', qty: 2 }, dot: { mult: 2, sec: 8 }, bossMult: 1.7, cannotMiss: true,
    description: '4 charges + 2 Jade Array Flags: 200% attack per second for 8s (×1.7 against bosses).',
  },
];


// The weapon arts. Each martial path is a weapon style, so these are simply its techniques;
// they were written for M16 and moved here when the two systems became one.
techniques.push(
  { id: 'art_threading_needle', path: 'jian', innate: true, name: 'Threading the Needle', grade: 'mortal', pathLevel: 5, realm: 0, cooldownSec: 9, qiCost: 18, damageMult: 2.2, description: 'One thrust, placed where the armour is not.' },
  { id: 'art_plum_blossom', path: 'jian', innate: true, name: 'Plum Blossom Sword', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 16, qiCost: 42, damageMult: 1.1, hits: 5, description: 'Five points, scattered like blossom and landing like hail.' },
  { id: 'art_sword_heart', path: 'jian', innate: true, name: 'Sword Heart Unclouded', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 45, qiCost: 90, buff: { id: 'sword_heart', name: 'Sword Heart Unclouded', modifiers: [ { key: 'critChancePct', value: 50 }, { key: 'accuracyFlat', value: 400 }, ], durationSec: 18 }, description: 'For eighteen breaths you do not miss, because you have stopped trying to.' },
  { id: 'art_mountain_splitting', path: 'dao', innate: true, name: 'Mountain-Splitting Cut', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 11, qiCost: 22, damageMult: 2.6, description: 'Everything you have, brought down in one line.' },
  { id: 'art_wind_chasing', path: 'dao', innate: true, name: 'Wind-Chasing Blade', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 15, qiCost: 38, damageMult: 1.5, hits: 3, description: 'Three cuts that are really one cut you did not finish.' },
  { id: 'art_blood_drinking', path: 'dao', innate: true, name: 'Blood-Drinking Stance', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 40, qiCost: 80, buff: { id: 'blood_drinking', name: 'Blood-Drinking Stance', modifiers: [ { key: 'lifestealPct', value: 44 }, { key: 'attackPct', value: 36 }, ], durationSec: 20 }, description: 'The saber takes its share, and gives some of it back to you.' },
  { id: 'art_coiling_dragon', path: 'qiang', innate: true, name: 'Coiling Dragon Thrust', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 10, qiCost: 20, damageMult: 2.4, description: 'The shaft turns as it goes in, and the wound turns with it.' },
  { id: 'art_hundred_birds', path: 'qiang', innate: true, name: 'Hundred Birds Facing Phoenix', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 18, qiCost: 46, damageMult: 0.9, hits: 6, description: 'Six thrusts too fast to count, which is the point of the name.' },
  { id: 'art_halting_spear', path: 'qiang', innate: true, name: 'The Spear That Halts', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 34, qiCost: 70, damageMult: 3.3, stunSec: 3, description: 'They walked onto it. Now they are not walking.' },
  { id: 'art_sweeping_thousand', path: 'gun', innate: true, name: 'Sweeping a Thousand Armies', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 12, qiCost: 20, damageMult: 1.9, stunSec: 1.5, description: 'Low, fast, and it takes the legs.' },
  { id: 'art_iron_gate', path: 'gun', innate: true, name: 'Iron Gate Stance', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 30, qiCost: 40, buff: { id: 'iron_gate', name: 'Iron Gate Stance', modifiers: [ { key: 'qiShieldFlat', value: 120 }, { key: 'physiqueFlat', value: 60 }, ], durationSec: 22 }, description: 'Nothing gets past. That is the entire technique.' },
  { id: 'art_monkey_king', path: 'gun', innate: true, name: 'As-You-Will Cudgel', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 38, qiCost: 85, damageMult: 2.0, hits: 3, description: 'The staff is as long as you need it to be, for as long as you need that.' },
  { id: 'art_nine_section', path: 'bian', innate: true, name: 'Nine-Section Lash', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 10, qiCost: 19, damageMult: 1.2, hits: 4, description: 'Four impacts from one throw, none of them where they were looking.' },
  { id: 'art_binding_chain', path: 'bian', innate: true, name: 'Binding the Limbs', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 22, qiCost: 44, damageMult: 2.4, stunSec: 2.5, description: 'It wraps. Then it pulls. Then they are somewhere they did not choose.' },
  // Beast arts on the whip (roadmap stage 56, MMJ, Blackshard and Adorian): the whip as the tamer's tool.
  { id: 'art_lash_sending', path: 'bian', innate: true, name: 'Lash of Sending', grade: 'earth', pathLevel: 30, realm: 3, cooldownSec: 18, qiCost: 40, beastArt: 'send', description: 'One crack beside its ear and your beast goes in: each beast at your side strikes twice at once. Waits for a beast at your side.' },
  { id: 'art_calling_home', path: 'bian', innate: true, name: 'Calling the Beast Home', grade: 'earth', pathLevel: 50, realm: 4, cooldownSec: 40, qiCost: 70, beastArt: 'mend', description: 'The whip draws a circle and your beasts come back inside it to tend you: 6% of your health for each beast at your side, and they warm to you a little. Waits for a beast at your side, and for a wound worth tending.' },
  { id: 'art_one_breath', path: 'bian', innate: true, name: 'Two Strikes, One Breath', grade: 'heaven', pathLevel: 70, realm: 5, cooldownSec: 30, qiCost: 110, damageMult: 1.5, beastArt: 'together', description: 'You and your beast move as one: the lash lands, and each beast at your side lands with it three times as hard as it would alone. Waits for a beast at your side.' },
  { id: 'art_serpent_storm', path: 'bian', innate: true, name: 'Serpent Storm', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 36, qiCost: 88, damageMult: 1.0, hits: 9, description: 'Nine sections, nine strikes, and no straight line among them.' },
  { id: 'art_scattering_petals', path: 'shan', innate: true, name: 'Scattering Petals', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 9, qiCost: 21, damageMult: 1.4, hits: 3, description: 'Opened once, and the air does the rest.' },
  { id: 'art_folding_mountain', path: 'shan', innate: true, name: 'Folding the Mountain Away', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 26, qiCost: 48, buff: { id: 'folding_mountain', name: 'Folding the Mountain Away', modifiers: [ { key: 'evasionFlat', value: 360 }, { key: 'qiRegenFlat', value: 16 }, ], durationSec: 16 }, description: 'You are still standing there. You are simply not where the blow is going.' },
  { id: 'art_white_crane', path: 'shan', innate: true, name: 'White Crane Cools the Blood', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 44, qiCost: 76, healPctMaxHp: 32, description: 'A fan is for breathing. Everyone forgets that until they need it.' },
  // The new paths' first three (stage 41 balance pass): each older path learns three as it levels, at
  // path levels 1, 20 and 40, and the four new ones began with none. Each spends what its path makes.
  { id: 'art_quick_draw', path: 'gong', innate: true, name: 'Quick Draw', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 8, qiCost: 18, damageMult: 1.5, hits: 2, description: 'Two arrows on the string before the first has landed.' },
  { id: 'art_pinning_shot', path: 'gong', innate: true, name: 'Pinning Shot', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 22, qiCost: 42, damageMult: 2.5, stunSec: 2.5, description: 'Through the sleeve and into the tree behind it. They will be a moment getting loose.' },
  { id: 'art_rain_of_arrows', path: 'gong', innate: true, name: 'Rain of Arrows', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 36, qiCost: 84, damageMult: 0.9, hits: 9, description: 'Loosed high, and they all come down at once.' },
  { id: 'art_puppet_lunge', path: 'kuilei', innate: true, name: 'Puppet Lunge', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 9, qiCost: 20, damageMult: 1.3, hits: 3, description: 'A tug, and the puppet throws itself forward three times faster than it should.' },
  { id: 'art_wooden_guard', path: 'kuilei', innate: true, name: 'Wooden Guard', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 26, qiCost: 48, buff: { id: 'wooden_guard', name: 'Wooden Guard', modifiers: [ { key: 'physiqueFlat', value: 320 }, { key: 'qiRegenFlat', value: 12 }, ], durationSec: 16 }, description: 'The puppet steps in front of you, and takes what was meant for you.' },
  { id: 'art_spare_hands', path: 'kuilei', innate: true, name: 'Spare Hands', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 44, qiCost: 76, healPctMaxHp: 30, description: 'A puppet’s hands are steady, and they know where the bandages are.' },
  { id: 'art_three_stroke_sparrow', path: 'hua', innate: true, name: 'Three-Stroke Sparrow', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 9, qiCost: 20, damageMult: 1.3, hits: 3, description: 'Head, wing, tail. It is already pecking.' },
  { id: 'art_mist_wash', path: 'hua', innate: true, name: 'Mist Wash', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 26, qiCost: 48, buff: { id: 'mist_wash', name: 'Mist Wash', modifiers: [ { key: 'evasionFlat', value: 360 }, { key: 'qiRegenFlat', value: 16 }, ], durationSec: 16 }, description: 'A wash of grey across the paper, and you are somewhere in the mist.' },
  { id: 'art_painted_spring', path: 'hua', innate: true, name: 'Painted Spring', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 44, qiCost: 76, healPctMaxHp: 32, description: 'A spring painted at your feet. The water is cold and real.' },
  { id: 'art_character_for_one', path: 'shu', innate: true, name: 'The Character for One', grade: 'mortal', pathLevel: 1, realm: 0, cooldownSec: 8, qiCost: 18, damageMult: 1.6, hits: 2, description: 'One stroke, written twice, and both of them land.' },
  { id: 'art_seal_the_meridians', path: 'shu', innate: true, name: 'Seal the Meridians', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 22, qiCost: 44, damageMult: 2.4, stunSec: 2.5, description: 'The character for “closed”, written on the foe’s own pulse.' },
  { id: 'art_running_script', path: 'shu', innate: true, name: 'Running Script', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 36, qiCost: 84, damageMult: 1.0, hits: 8, description: 'A whole line without lifting the brush, and every character a blow.' },
  { id: 'art_cannon_fist', path: 'quan', innate: true, name: 'Cannon Fist', grade: 'mortal', pathLevel: 5, realm: 0, cooldownSec: 8, qiCost: 16, damageMult: 2.3, description: 'Hip, shoulder, knuckle, in that order, all at once.' },
  { id: 'art_iron_mountain', path: 'quan', innate: true, name: 'Iron Mountain Lean', grade: 'mortal', pathLevel: 20, realm: 0, cooldownSec: 20, qiCost: 36, damageMult: 2.8, stunSec: 2, description: 'No fist at all. You simply arrive where they were standing.' },
  { id: 'art_hundred_step', path: 'quan', innate: true, name: 'Hundred-Step Divine Fist', grade: 'spiritual', pathLevel: 40, realm: 2, cooldownSec: 42, qiCost: 95, damageMult: 2.2, hits: 3, description: 'The strike lands at a hundred paces. Nobody has explained how.' },
);

// Built after every push above, so the lookup contains the weapon arts too.
// The ladder: two techniques for every path at every rank, generated from a curve in
// techniqueLadder.ts. The hand-written ones above keep their place at the bottom of their paths —
// they are better than anything a generator produces, because somebody thought about each one.
//
// Pushed BEFORE the record is built, because a record built from a list that is appended to
// afterwards silently omits everything added later. That has already cost this project one blank
// screen, when the weapon arts were pushed after TECHNIQUES was frozen.
techniques.push(...ladderTechniques(PATHS));
// The owner's catalogue: hand-written arts for every path's later ranks (data/catalogueArts.ts).
techniques.push(...catalogueTechniques());
// The Six Paths arts, one for each road of the wheel, beltable on any martial path (data/sixPaths.ts).
techniques.push(...SIX_PATH_ARTS);
// The arts of a path that fights with what it makes spend it (roadmap stage 41, data/ammo.ts): the
// bow's arrows, the puppeteer's spare parts. One for a plain art, two for one that spends the path's
// resource, three for one that spends it all. Set here, once, for the ladder and the catalogue.
for (const t of techniques) {
  if (!AMMO[t.path] || t.ammo !== undefined) continue;
  t.ammo = t.resourceCost === 'all' ? 3 : typeof t.resourceCost === 'number' ? 2 : 1;
}

// Ice and the natures (roadmap stage 65, data/blowNatures.ts): an art with a cold name and no element
// carries ice; a Judgement is karmic and what withers takes life.
for (const t of techniques) {
  if (!t.element && coldArt(t.name)) t.element = 'ice';
  t.nature ??= natureOfArt(t.name);
}

// No later chapter hits softer than an earlier realm's (data/chapterFloor.ts). Last, over every art.
floorChapters(techniques);

const TECHNIQUE_TABLE: Record<string, TechniqueDef> = Object.fromEntries(techniques.map((t) => [t.id, t]));
/** A path's own best plain art at Dao Ancestor: what an art made from Daos is measured against (data/createdArts.ts). */
function createdBaseline(path: PathId): TechniqueDef | undefined {
  return TECHNIQUE_TABLE[`lad_${path}_17_s`] ?? techniques.filter((t) => t.path === path && (t.realm ?? 0) <= CREATED_ART_REALM).sort((a, b) => (b.realm ?? 0) - (a.realm ?? 0))[0];
}
const CREATED = new Map<string, TechniqueDef | undefined>();
const FORMED = new Map<string, TechniqueDef | undefined>();
/**
 * Every art by id. An art made from two mastered Daos (`dao:qiang:lightning+spear`) is built the first
 * time it is asked for and kept apart, so the catalogue's lists never take it in.
 */
export const TECHNIQUES: Record<string, TechniqueDef> = new Proxy(TECHNIQUE_TABLE, {
  get(t, k) {
    const v = t[k as string];
    if (v !== undefined || typeof k !== 'string') return v;
    // A changed form of an art (data/artForms.ts), built from the original whenever it is asked for.
    if (k.startsWith('form:')) {
      if (!FORMED.has(k)) FORMED.set(k, buildForm(k, (id) => TECHNIQUES[id]));
      return FORMED.get(k);
    }
    if (!k.startsWith('dao:')) return v;
    if (!CREATED.has(k)) CREATED.set(k, buildCreatedArt(k, createdBaseline, (d) => DAOS[d]?.name ?? d, (d) => DAOS[d]?.perLevel[0]));
    return CREATED.get(k);
  },
  has(t, k) {
    return k in t || (typeof k === 'string' && k.startsWith('form:') && !!buildForm(k, (id) => TECHNIQUES[id])) || (typeof k === 'string' && k.startsWith('dao:') && !!buildCreatedArt(k, createdBaseline, (d) => DAOS[d]?.name ?? d, (d) => DAOS[d]?.perLevel[0]));
  },
});

export const TECHNIQUE_LIST = techniques;
export const STARTER_TECHNIQUES = ['cloudPiercingThrust', 'ironFist'];
export const TECHNIQUE_SLOTS = 4;

const monsters: MonsterDef[] = [
  // Azure Cloud Foothills
  {
    id: 'spiritRabbit', name: 'Spirit Rabbit', icon: '🐇', realm: 0, stage: 1,
    hp: 30, attack: 4, accuracy: 25, evasion: 30, defense: 0, attackIntervalSec: 2.6, element: 'wood', damageType: 'physical',
    pathXp: 6, spiritStones: [0, 2],
    loot: [{ itemId: 'rabbit_fur', min: 1, max: 1, chance: 0.8 }, { itemId: 'spirit_grass', min: 1, max: 3, chance: 0.4 }],
    description: 'Quick and harmless, mostly.',
  },
  {
    id: 'greyWolf', name: 'Grey Foothill Wolf', icon: '🐺', realm: 0, stage: 4,
    hp: 75, attack: 8, accuracy: 45, evasion: 38, defense: 2, attackIntervalSec: 2.4, element: null, damageType: 'physical',
    pathXp: 14, spiritStones: [1, 4],
    loot: [{ itemId: 'wolf_pelt', min: 1, max: 1, chance: 0.75 }],
    description: 'Hunts in packs along the lower trails.',
  },
  {
    id: 'greenSerpent', name: 'Green Scale Serpent', icon: '🐍', realm: 0, stage: 7,
    hp: 120, attack: 12, accuracy: 60, evasion: 55, defense: 4, attackIntervalSec: 2.2, element: 'wood', damageType: 'physical',
    pathXp: 24, spiritStones: [2, 6],
    loot: [{ itemId: 'serpent_gall', min: 1, max: 1, chance: 0.5 }, { itemId: 'beast_core_1', min: 1, max: 1, chance: 0.05 }],
    description: 'Its bite numbs qi circulation.',
  },
  {
    id: 'ironbackBoar', name: 'Iron-back Boar', icon: '🐗', realm: 1, stage: 0,
    hp: 280, attack: 20, accuracy: 110, evasion: 70, defense: 12, attackIntervalSec: 2.8, element: 'earth', damageType: 'physical',
    pathXp: 45, spiritStones: [4, 10],
    loot: [{ itemId: 'boar_tusk', min: 1, max: 2, chance: 0.6 }, { itemId: 'beast_core_1', min: 1, max: 1, chance: 0.12 }],
    description: 'A first-tier spirit beast with hide like plate armour.',
  },
  {
    id: 'rogueCultivator', name: 'Rogue Cultivator', icon: '🥷', realm: 1, stage: 3,
    hp: 380, attack: 28, accuracy: 150, evasion: 110, defense: 10, attackIntervalSec: 2.4, element: 'metal', damageType: 'qi',
    pathXp: 70, spiritStones: [10, 25],
    loot: [{ itemId: 'blood_essence', min: 1, max: 1, chance: 0.3 }, { itemId: 'qi_gathering_pill', min: 1, max: 3, chance: 0.4 }, { itemId: 'iron_sword', min: 1, max: 1, chance: 0.03 }, { itemId: 'iron_knuckles', min: 1, max: 1, chance: 0.03 }, { itemId: 'jade_pendant', min: 1, max: 1, chance: 0.02 }, { itemId: 'tech_sword_crescent', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_bronze_skin', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_earth_spike', min: 1, max: 1, chance: 0.03 }, { itemId: 'manual_golden_edge', min: 1, max: 1, chance: 0.015 }, { itemId: 'manual_azure_wood', min: 1, max: 1, chance: 0.015 }, { itemId: 'manual_iron_mountain', min: 1, max: 1, chance: 0.015 }],
    description: 'Robs travellers on the mountain road. His storage pouch may hold something.',
  },
  {
    id: 'moonshadowWolfKing', name: 'Moonshadow Wolf King', icon: '🌕', realm: 1, stage: 8,
    hp: 1400, attack: 46, accuracy: 260, evasion: 180, defense: 22, attackIntervalSec: 2.6, element: 'water', damageType: 'physical',
    pathXp: 260, spiritStones: [60, 120],
    // A second-tier core now and then: the Foundation Establishment Pill asks for one, and the beasts that
    // carry them otherwise stand a realm above anyone who still needs the pill (MJ58).
    loot: [{ itemId: 'beast_core_1', min: 2, max: 3, chance: 1 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.4 }, { itemId: 'wolf_fang_charm', min: 1, max: 1, chance: 0.08 }, { itemId: 'tech_flowing_water', min: 1, max: 1, chance: 0.06 }, { itemId: 'manual_flowing_river', min: 1, max: 1, chance: 0.05 }],
    description: 'Boss. Rules the foothills under the full moon.',
  },
  // Blackwind Marsh
  {
    id: 'marshToad', name: 'Venomous Marsh Toad', icon: '🐸', realm: 1, stage: 4,
    hp: 520, attack: 30, accuracy: 170, evasion: 90, defense: 16, attackIntervalSec: 2.6, element: 'water', damageType: 'qi',
    pathXp: 85, spiritStones: [8, 18],
    loot: [{ itemId: 'toad_venom', min: 1, max: 2, chance: 0.6 }, { itemId: 'beast_core_1', min: 1, max: 1, chance: 0.15 }],
    description: 'Spits venom laced with water qi.',
  },
  {
    id: 'blackwindPython', name: 'Blackwind Python', icon: '🐉', realm: 1, stage: 7,
    hp: 900, attack: 40, accuracy: 220, evasion: 150, defense: 24, attackIntervalSec: 2.8, element: 'wood', damageType: 'physical',
    pathXp: 130, spiritStones: [15, 30],
    loot: [{ itemId: 'serpent_gall', min: 2, max: 3, chance: 0.7 }, { itemId: 'beast_core_1', min: 1, max: 2, chance: 0.3 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.06 }, { itemId: 'dao_seed_wood', min: 1, max: 1, chance: 0.02 }],
    description: 'Coils in the black reeds, waiting.',
  },
  {
    id: 'corpseSpider', name: 'Corpse Silk Spider', icon: '🕷️', realm: 2, stage: 0,
    hp: 2200, attack: 70, accuracy: 340, evasion: 260, defense: 40, attackIntervalSec: 2.4, element: 'metal', damageType: 'physical',
    pathXp: 260, spiritStones: [30, 60],
    loot: [{ itemId: 'spider_silk', min: 1, max: 3, chance: 0.8 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.08 }],
    description: 'Wraps its prey in silk that seals qi.',
  },
  {
    id: 'bloodMoonDisciple', name: 'Blood Moon Disciple', icon: '🧛', realm: 2, stage: 1,
    hp: 2600, attack: 85, accuracy: 380, evasion: 300, defense: 36, attackIntervalSec: 2.2, element: 'fire', damageType: 'qi',
    pathXp: 320, spiritStones: [50, 100],
    loot: [{ itemId: 'blood_essence', min: 1, max: 3, chance: 0.8 }, { itemId: 'burning_blood_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'azure_steel_sword', min: 1, max: 1, chance: 0.03 }, { itemId: 'tiger_bone_gauntlets', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_blood_surge', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_venom_palm', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_trapping_array', min: 1, max: 1, chance: 0.03 }, { itemId: 'manual_blazing_sun', min: 1, max: 1, chance: 0.015 }],
    description: 'A demonic sect disciple harvesting blood in the marsh.',
  },
  {
    id: 'blackwaterCrocKing', name: 'Blackwater Crocodile King', icon: '🐊', realm: 2, stage: 3,
    hp: 9000, attack: 120, accuracy: 480, evasion: 320, defense: 70, attackIntervalSec: 3, element: 'water', damageType: 'physical',
    pathXp: 1200, spiritStones: [300, 600],
    loot: [{ itemId: 'beast_core_2', min: 1, max: 2, chance: 1 }, { itemId: 'tech_ten_thousand', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_vajra', min: 1, max: 1, chance: 0.04 }, { itemId: 'lightning_warding_talisman', min: 1, max: 2, chance: 0.15 }, { itemId: 'koi_scale_amulet', min: 1, max: 1, chance: 0.05 }],
    description: 'Boss. Its jaws have crushed Foundation cultivators.',
  },
  // Scorched Ember Wastes
  {
    id: 'emberScorpion', name: 'Ember Scorpion', icon: '🦂', realm: 2, stage: 2,
    hp: 3200, attack: 95, accuracy: 420, evasion: 300, defense: 55, attackIntervalSec: 2.4, element: 'fire', damageType: 'physical',
    pathXp: 380, spiritStones: [40, 80],
    loot: [{ itemId: 'ember_scale', min: 1, max: 2, chance: 0.7 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.08 }],
    description: 'Its tail drips molten venom.',
  },
  {
    id: 'flameWisp', name: 'Flame Spirit Wisp', icon: '🔥', realm: 2, stage: 4,
    hp: 2600, attack: 120, accuracy: 500, evasion: 460, defense: 30, attackIntervalSec: 2, element: 'fire', damageType: 'qi',
    pathXp: 420, spiritStones: [45, 90],
    loot: [{ itemId: 'flame_lily', min: 1, max: 3, chance: 0.6 }, { itemId: 'ember_ginseng', min: 1, max: 1, chance: 0.2 }],
    description: 'A living flame, hard to strike and harder to hold.',
  },
  {
    id: 'scorchGolem', name: 'Scorch Iron Golem', icon: '🗿', realm: 2, stage: 6,
    hp: 7000, attack: 130, accuracy: 480, evasion: 200, defense: 140, attackIntervalSec: 3.2, element: 'earth', damageType: 'physical',
    pathXp: 620, spiritStones: [70, 130],
    loot: [{ itemId: 'scorch_iron', min: 2, max: 4, chance: 0.9 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.12 }],
    description: 'An ancient guardian of a sect long turned to ash.',
  },
  {
    id: 'ashenCultivator', name: 'Ashen Wanderer', icon: '🧙', realm: 2, stage: 8,
    hp: 6500, attack: 170, accuracy: 620, evasion: 480, defense: 90, attackIntervalSec: 2.3, element: 'fire', damageType: 'qi',
    pathXp: 800, spiritStones: [120, 240],
    loot: [{ itemId: 'purity_refining_pill', min: 1, max: 1, chance: 0.1 }, { itemId: 'base_consolidation_pill', min: 1, max: 2, chance: 0.2 }, { itemId: 'flamesteel_sword', min: 1, max: 1, chance: 0.02 }, { itemId: 'flame_silk_robe', min: 1, max: 1, chance: 0.02 }, { itemId: 'thunderwood_charm', min: 1, max: 1, chance: 0.02 }, { itemId: 'tech_fire_bolt', min: 1, max: 1, chance: 0.05 }, { itemId: 'manual_nine_suns', min: 1, max: 1, chance: 0.01 }, { itemId: 'heavens_fortune_pendant', min: 1, max: 1, chance: 0.008 }],
    description: 'A rogue at the peak of Foundation, searching the ash for a way to form his core.',
  },
  {
    id: 'salamanderKing', name: 'Blazing Salamander King', icon: '🦎', realm: 3, stage: 0,
    hp: 30000, attack: 300, accuracy: 1100, evasion: 700, defense: 180, attackIntervalSec: 2.8, element: 'fire', damageType: 'physical',
    pathXp: 3200, spiritStones: [800, 1500],
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'manual_nine_suns', min: 1, max: 1, chance: 0.05 }, { itemId: 'thunderwood_charm', min: 1, max: 1, chance: 0.1 }, { itemId: 'lightning_warding_talisman', min: 1, max: 3, chance: 0.4 }, { itemId: 'dao_seed_fire', min: 1, max: 1, chance: 0.05 }, { itemId: 'manual_furnace_heart', min: 1, max: 1, chance: 0.04 }],
    description: 'Boss. A third-tier beast that bathes in magma.',
  },
  // Frostpeak Range
  {
    id: 'frostWolf', name: 'Frostfang Wolf', icon: '🐺', realm: 2, stage: 7,
    hp: 6000, attack: 150, accuracy: 600, evasion: 520, defense: 80, attackIntervalSec: 2.2, element: 'ice', damageType: 'physical',
    pathXp: 700, spiritStones: [90, 160],
    loot: [{ itemId: 'frost_wolf_fang', min: 1, max: 2, chance: 0.7 }],
    description: 'Hunts in blizzards where it cannot be seen.',
  },
  {
    id: 'thunderEagle', name: 'Thunder Roc', icon: '🦅', realm: 3, stage: 0,
    hp: 14000, attack: 260, accuracy: 1050, evasion: 900, defense: 120, attackIntervalSec: 2.2, element: 'metal', damageType: 'qi',
    pathXp: 1500, spiritStones: [250, 450],
    loot: [{ itemId: 'thunder_eagle_feather', min: 1, max: 2, chance: 0.7 }, { itemId: 'beast_core_3', min: 1, max: 1, chance: 0.1 }, { itemId: 'dao_seed_metal', min: 1, max: 1, chance: 0.03 }],
    description: 'Rides the storm front. Its cry calls lightning.',
  },
  {
    id: 'iceWraith', name: 'Ice Soul Wraith', icon: '👻', realm: 3, stage: 1,
    hp: 12000, attack: 280, accuracy: 1000, evasion: 800, defense: 90, attackIntervalSec: 2.4, element: 'ice', damageType: 'soul',
    pathXp: 1700, spiritStones: [260, 480],
    loot: [{ itemId: 'frost_jade', min: 1, max: 2, chance: 0.5 }, { itemId: 'frostbone_gauntlets', min: 1, max: 1, chance: 0.02 }, { itemId: 'manual_frozen_heart', min: 1, max: 1, chance: 0.015 }, { itemId: 'heart_calming_pill', min: 1, max: 1, chance: 0.03 }, { itemId: 'manual_moon_tide', min: 1, max: 1, chance: 0.01 }],
    description: 'Attacks the soul directly. Physique is no defence.',
  },
  {
    id: 'yetiElder', name: 'Snowpeak Ape Elder', icon: '🦍', realm: 3, stage: 2,
    hp: 26000, attack: 330, accuracy: 1100, evasion: 500, defense: 260, attackIntervalSec: 3, element: 'earth', damageType: 'physical',
    pathXp: 2100, spiritStones: [320, 600],
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 0.2 }, { itemId: 'snow_lotus', min: 1, max: 1, chance: 0.15 }, { itemId: 'dao_seed_strength', min: 1, max: 1, chance: 0.03 }, { itemId: 'dao_seed_earth', min: 1, max: 1, chance: 0.02 }],
    description: 'Guards the snow lotus fields with fists like boulders.',
  },
  {
    id: 'frostWyrm', name: 'Frostpeak Wyrm', icon: '🐉', realm: 3, stage: 3,
    hp: 90000, attack: 520, accuracy: 1500, evasion: 1000, defense: 320, attackIntervalSec: 3, element: 'ice', damageType: 'qi',
    pathXp: 9000, spiritStones: [2500, 4500],
    loot: [{ itemId: 'beast_core_4', min: 1, max: 1, chance: 0.5 }, { itemId: 'manual_frozen_heart', min: 1, max: 1, chance: 0.06 }, { itemId: 'star_iron_sword', min: 1, max: 1, chance: 0.05 }, { itemId: 'heart_calming_pill', min: 1, max: 2, chance: 0.3 }, { itemId: 'dao_seed_water', min: 1, max: 1, chance: 0.05 }],
    description: 'Boss. A wyrm that has slept under the glacier for an age.',
  },
  // Leviathan Coast
  {
    id: 'tideSerpent', name: 'Tide Serpent', icon: '🐍', realm: 3, stage: 2,
    hp: 30000, attack: 360, accuracy: 1200, evasion: 850, defense: 200, attackIntervalSec: 2.6, element: 'water', damageType: 'physical',
    pathXp: 2400, spiritStones: [350, 650],
    loot: [{ itemId: 'leviathan_scale', min: 1, max: 1, chance: 0.4 }, { itemId: 'beast_core_3', min: 1, max: 1, chance: 0.15 }],
    description: 'Rises with the tide to drag cultivators under.',
  },
  {
    id: 'demonicElder', name: 'Blood Moon Elder', icon: '🧛', realm: 3, stage: 3,
    hp: 45000, attack: 520, accuracy: 1400, evasion: 1100, defense: 240, attackIntervalSec: 2.4, element: 'fire', damageType: 'qi',
    pathXp: 4000, spiritStones: [700, 1300],
    loot: [{ itemId: 'dragon_bone_gauntlets', min: 1, max: 1, chance: 0.03 }, { itemId: 'manual_mountain_sea', min: 1, max: 1, chance: 0.02 }, { itemId: 'manual_thousand_edge', min: 1, max: 1, chance: 0.015 }, { itemId: 'soul_condensation_pill', min: 1, max: 1, chance: 0.01 }, { itemId: 'heavens_fortune_pendant', min: 1, max: 1, chance: 0.01 }],
    description: 'A demonic elder at the peak of Core Formation, seeking souls to birth his own.',
  },
  {
    id: 'abyssalLeviathan', name: 'Abyssal Leviathan', icon: '🐋', realm: 4, stage: 0,
    hp: 400000, attack: 1400, accuracy: 3200, evasion: 2300, defense: 600, attackIntervalSec: 3.2, element: 'water', damageType: 'physical',
    pathXp: 40000, spiritStones: [12000, 20000],
    loot: [{ itemId: 'beast_core_4', min: 2, max: 3, chance: 1 }, { itemId: 'leviathan_scale_robe', min: 1, max: 1, chance: 0.1 }, { itemId: 'sea_sovereign_pearl', min: 1, max: 1, chance: 0.08 }, { itemId: 'manual_mountain_sea', min: 1, max: 1, chance: 0.08 }],
    description: 'Boss. A Nascent Soul sea sovereign. Only the prepared return.',
  },
  // Valley of Wailing Souls
  {
    id: 'wailingGhost', name: 'Wailing Ghost', icon: '👻', realm: 1, stage: 5,
    hp: 600, attack: 32, accuracy: 190, evasion: 170, defense: 8, attackIntervalSec: 2.4, element: 'water', damageType: 'soul',
    pathXp: 95, spiritStones: [10, 22],
    loot: [{ itemId: 'soul_essence', min: 1, max: 2, chance: 0.6 }, { itemId: 'tech_soul_needle', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_mind_shatter', min: 1, max: 1, chance: 0.025 }],
    description: 'Its cry goes straight past the ears to the soul.',
  },
  {
    id: 'soulMoth', name: 'Soul-Eating Moth', icon: '🦋', realm: 1, stage: 8,
    hp: 850, attack: 40, accuracy: 230, evasion: 260, defense: 10, attackIntervalSec: 2, element: 'wood', damageType: 'soul',
    pathXp: 130, spiritStones: [14, 30],
    loot: [{ itemId: 'soul_essence', min: 1, max: 2, chance: 0.6 }],
    description: 'Drawn to strong souls like moths to flame.',
  },
  {
    id: 'hollowArmor', name: 'Hollow General’s Armor', icon: '🛡️', realm: 2, stage: 1,
    hp: 3000, attack: 80, accuracy: 380, evasion: 150, defense: 120, attackIntervalSec: 3, element: 'metal', damageType: 'physical',
    pathXp: 330, spiritStones: [40, 80],
    loot: [{ itemId: 'black_iron', min: 1, max: 3, chance: 0.6 }, { itemId: 'tech_soul_ward', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_metal_blades', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_sword_qi_array', min: 1, max: 1, chance: 0.025 }],
    description: 'Empty armour still marching for a war that ended an age ago. Physique cannot reach it, the soul can.',
  },
  {
    id: 'ghostKing', name: 'Ghost King of the Valley', icon: '💀', realm: 2, stage: 4,
    hp: 11000, attack: 130, accuracy: 520, evasion: 380, defense: 60, attackIntervalSec: 2.6, element: 'water', damageType: 'soul',
    pathXp: 1500, spiritStones: [350, 650],
    loot: [{ itemId: 'soul_essence', min: 3, max: 5, chance: 1 }, { itemId: 'tech_soul_execution', min: 1, max: 1, chance: 0.05 }, { itemId: 'heart_calming_pill', min: 1, max: 1, chance: 0.2 }],
    description: 'Boss. Commands every ghost in the valley.',
  },
  // Myriad Venom Jungle
  {
    id: 'venomFrog', name: 'Crimson Poison Frog', icon: '🐸', realm: 2, stage: 3,
    hp: 3400, attack: 90, accuracy: 430, evasion: 330, defense: 45, attackIntervalSec: 2.3, element: 'wood', damageType: 'qi',
    pathXp: 400, spiritStones: [40, 85],
    loot: [{ itemId: 'gu_venom', min: 1, max: 2, chance: 0.7 }],
    description: 'One drop of its sweat could kill a Qi Refining cultivator.',
  },
  {
    id: 'guCentipede', name: 'Gold-Thread Gu Centipede', icon: '🐛', realm: 2, stage: 5,
    hp: 4500, attack: 110, accuracy: 500, evasion: 380, defense: 70, attackIntervalSec: 2.2, element: 'metal', damageType: 'physical',
    pathXp: 520, spiritStones: [55, 110],
    loot: [{ itemId: 'gu_venom', min: 1, max: 3, chance: 0.7 }],
    description: 'Bred by the venom sect as a living weapon.',
  },
  {
    id: 'jungleShaman', name: 'Venom Sect Shaman', icon: '🧙‍♀️', realm: 2, stage: 7,
    hp: 5200, attack: 150, accuracy: 600, evasion: 450, defense: 60, attackIntervalSec: 2.4, element: 'wood', damageType: 'qi',
    pathXp: 700, spiritStones: [100, 200],
    loot: [{ itemId: 'gu_venom', min: 2, max: 3, chance: 0.8 }, { itemId: 'tech_venom_palm', min: 1, max: 1, chance: 0.04 }, { itemId: 'tech_miasma_cloud', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_corrosive_gu', min: 1, max: 1, chance: 0.025 }, { itemId: 'tech_tidal_wave', min: 1, max: 1, chance: 0.025 }, { itemId: 'tech_verdant_storm', min: 1, max: 1, chance: 0.025 }],
    description: 'Casts spells between doses of poison.',
  },
  {
    id: 'venomMother', name: 'Myriad Venom Mother', icon: '🕷️', realm: 3, stage: 0,
    hp: 32000, attack: 280, accuracy: 1100, evasion: 750, defense: 170, attackIntervalSec: 2.8, element: 'wood', damageType: 'qi',
    pathXp: 3400, spiritStones: [900, 1600],
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'tech_venom_burst', min: 1, max: 1, chance: 0.05 }, { itemId: 'dao_seed_wood', min: 1, max: 1, chance: 0.05 }, { itemId: 'manual_evergreen_pine', min: 1, max: 1, chance: 0.04 }],
    description: 'Boss. Every poisonous thing in the jungle is her child.',
  },
  // Battlefield of Fallen Gods
  {
    id: 'revenantSoldier', name: 'Revenant Soldier', icon: '⚔️', realm: 3, stage: 2,
    hp: 34000, attack: 400, accuracy: 1250, evasion: 800, defense: 260, attackIntervalSec: 2.6, element: 'metal', damageType: 'physical',
    pathXp: 2600, spiritStones: [400, 750],
    loot: [{ itemId: 'black_iron', min: 2, max: 4, chance: 0.7 }, { itemId: 'golden_essence_ore', min: 1, max: 1, chance: 0.3 }, { itemId: 'tech_heaven_locking', min: 1, max: 1, chance: 0.025 }, { itemId: 'manual_rooted_mountain', min: 1, max: 1, chance: 0.01 }],
    description: 'Killed ten thousand years ago; still fighting.',
  },
  {
    id: 'godbloodWraith', name: 'God-Blood Wraith', icon: '🔥', realm: 3, stage: 3,
    hp: 38000, attack: 460, accuracy: 1350, evasion: 1100, defense: 180, attackIntervalSec: 2.4, element: 'fire', damageType: 'soul',
    pathXp: 3200, spiritStones: [500, 900],
    loot: [{ itemId: 'soul_essence', min: 3, max: 5, chance: 0.8 }, { itemId: 'tech_cataclysm', min: 1, max: 1, chance: 0.02 }],
    description: 'Born where a god’s blood soaked the earth.',
  },
  {
    id: 'fallenGeneral', name: 'Fallen Divine General', icon: '🪖', realm: 4, stage: 0,
    hp: 180000, attack: 1100, accuracy: 3000, evasion: 2000, defense: 500, attackIntervalSec: 3, element: 'metal', damageType: 'physical',
    pathXp: 20000, spiritStones: [5000, 9000],
    loot: [{ itemId: 'beast_core_4', min: 1, max: 1, chance: 0.5 }, { itemId: 'tech_myriad_killing', min: 1, max: 1, chance: 0.04 }, { itemId: 'star_iron_sword', min: 1, max: 1, chance: 0.1 }, { itemId: 'manual_kiln_fire', min: 1, max: 1, chance: 0.04 }],
    description: 'Boss. Once commanded a heavenly legion.',
  },
  {
    id: 'godCorpse', name: 'Corpse of a Fallen God', icon: '🗿', realm: 4, stage: 2,
    hp: 700000, attack: 1900, accuracy: 3800, evasion: 2600, defense: 750, attackIntervalSec: 3.4, element: 'metal', damageType: 'soul',
    pathXp: 60000, spiritStones: [20000, 35000],
    loot: [{ itemId: 'beast_core_4', min: 3, max: 3, chance: 1 }, { itemId: 'dao_seed_metal', min: 1, max: 1, chance: 0.2 }, { itemId: 'nine_nether_flame', min: 1, max: 1, chance: 0.05 }, { itemId: 'soul_condensation_pill', min: 1, max: 1, chance: 0.1 }],
    description: 'Boss. Its will did not die with its body.',
  },
];

// M2: beast meat for Spirit Cuisine, and flames for Alchemy/Forging.
const MEAT_BEASTS = ['spiritRabbit', 'greyWolf', 'ironbackBoar', 'marshToad', 'blackwindPython', 'emberScorpion', 'frostWolf', 'yetiElder', 'tideSerpent', 'venomFrog', 'guCentipede'];
const BOSSES = new Set(['moonshadowWolfKing', 'blackwaterCrocKing', 'salamanderKing', 'frostWyrm', 'abyssalLeviathan', 'ghostKing', 'venomMother', 'fallenGeneral', 'godCorpse']);
const EXTRA_LOOT: Record<string, LootEntry[]> = {
  spiritRabbit: [{ itemId: 'spirit_rice', min: 1, max: 2, chance: 0.25 }],
  rogueCultivator: [{ itemId: 'tech_soul_needle', min: 1, max: 1, chance: 0.025 }],
  iceWraith: [{ itemId: 'tech_soul_needle', min: 1, max: 1, chance: 0.03 }],
  flameWisp: [{ itemId: 'earth_fire_seed', min: 1, max: 1, chance: 0.03 }],
  scorchGolem: [{ itemId: 'earth_fire_seed', min: 1, max: 1, chance: 0.02 }],
  salamanderKing: [{ itemId: 'salamander_flame', min: 1, max: 1, chance: 0.1 }],
  frostWyrm: [{ itemId: 'cold_soul_flame', min: 1, max: 1, chance: 0.08 }],
  abyssalLeviathan: [{ itemId: 'nine_nether_flame', min: 1, max: 1, chance: 0.05 }],
  // A qilin of the immortal shore, and now and then the egg of one.
  saltQilin: [{ itemId: 'egg_qilin', min: 1, max: 1, chance: 0.01 }],
};
for (const b of BEAST_SPECIES) {
  if (b.eggSource) (EXTRA_LOOT[b.eggSource.monsterId] ??= []).push({ itemId: b.eggItem, min: 1, max: 1, chance: b.eggSource.chance });
}
// Cores of a beast's own line (roadmap stage 56, data/lineCores.ts).
for (const l of LINE_CORE_SOURCES) (EXTRA_LOOT[l.monsterId] ??= []).push({ itemId: l.itemId, min: 1, max: 1, chance: LINE_CORE_CHANCE });
for (const m of monsters) {
  if (MEAT_BEASTS.includes(m.id)) m.loot.push({ itemId: 'beast_meat', min: 1, max: 1 + m.realm, chance: 0.6 });
  m.loot.push(...(EXTRA_LOOT[m.id] ?? []));
  m.boss = BOSSES.has(m.id);
}

// The ranks above Core Formation, which had no enemies at all until M19. Pushed before the record
// is built, for the same reason the technique ladder is.
// Their extra drops (beast eggs, at the top of Beast Taming) are attached here, since they arrive
// after the loop above.
const highMonsters = highRealmMonsters();
for (const m of highMonsters) m.loot.push(...(EXTRA_LOOT[m.id] ?? []));
monsters.push(...highMonsters);
// And the world below's (data/worldBelow.ts), whose beasts' eggs are attached the same way.
const belowM = belowMonsters();
for (const m of belowM) m.loot.push(...(EXTRA_LOOT[m.id] ?? []));
monsters.push(...belowM);

export const MONSTERS: Record<string, MonsterDef> = Object.fromEntries(monsters.map((m) => [m.id, m]));
// Their scrolls fall from the bosses of their realm.
addCatalogueDrops(MONSTERS);
addPathManualDrops(MONSTERS);
// The sealed vaults' guardians (roadmap stage 46, data/roads.ts), made from their realms' bosses
// once those have their scrolls. Not lords of any realm: they wait behind a sealed door.
for (const g of vaultGuardians(monsters)) MONSTERS[g.id] = g;

/**
 * The creatures of the eight lands painted onto the big map (2026-10-23).
 *
 * Each stands on an existing creature's footing: the same rank and stage, so the same place on the
 * curve the early ranks were tuned to by hand, a little tougher or softer than it, with its own
 * drops. A tougher one pays more for the longer fight and a softer one less, so a new land is a
 * second place to hunt at a rank and never a faster one. Added after the catalogue's scrolls were
 * shared out, so no scroll a player already hunts moved to a new boss.
 */
interface Kin {
  id: string;
  from: string;
  name: string;
  icon: string;
  element: MonsterDef['element'];
  damageType: MonsterDef['damageType'];
  bulk?: number;
  bite?: number;
  /** Vitality alone, on top of bulk: it falls later and pays what it paid (docs/world-plan/finish/LAST-LANDS-PROPOSAL.md). */
  stamina?: number;
  loot: LootEntry[];
  description: string;
}
const r2 = (n: number) => Math.max(1, Math.round(n));
function kinOf(k: Kin): MonsterDef {
  const t = MONSTERS[k.from];
  const bulk = k.bulk ?? 1;
  const bite = k.bite ?? 1;
  return {
    id: k.id,
    name: k.name,
    icon: k.icon,
    realm: t.realm,
    stage: t.stage,
    hp: r2(r2(t.hp * bulk) * (k.stamina ?? 1)),
    attack: r2(t.attack * bite),
    accuracy: t.accuracy,
    evasion: t.evasion,
    defense: t.defense,
    attackIntervalSec: t.attackIntervalSec,
    element: k.element,
    damageType: k.damageType,
    pathXp: r2(t.pathXp * bulk),
    spiritStones: [r2(t.spiritStones[0] * bulk), r2(t.spiritStones[1] * bulk)],
    loot: k.loot,
    description: k.description,
    ...(t.boss ? { boss: true } : {}),
  };
}
const meat = (realm: number): LootEntry => ({ itemId: 'beast_meat', min: 1, max: 1 + realm, chance: 0.6 });
const LAND_KIN: Kin[] = [
  // Willowmere Plains
  { id: 'paddyCrab', from: 'spiritRabbit', name: 'Paddy Crab', icon: '🦀', element: 'water', damageType: 'physical', bulk: 1.1, bite: 0.9,
    loot: [{ itemId: 'spirit_rice', min: 1, max: 2, chance: 0.4 }, meat(0)], description: 'It lives in the flooded fields and has strong opinions about feet.' },
  { id: 'willowGoose', from: 'greyWolf', name: 'Willow Goose', icon: '🪿', element: 'wood', damageType: 'physical', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'spirit_grass', min: 1, max: 3, chance: 0.5 }, meat(0)], description: 'The farmers keep geese to warn them of strangers. This one decided you are one.' },
  { id: 'waterBuffalo', from: 'greenSerpent', name: 'Spirit Water Buffalo', icon: '🐃', element: 'earth', damageType: 'physical', bulk: 1.25, bite: 0.85,
    loot: [{ itemId: 'beast_core_1', min: 1, max: 1, chance: 0.06 }, meat(0)], description: 'Ploughed the same field for forty years, drank from a spirit spring, and stopped taking orders.' },
  { id: 'walkingScarecrow', from: 'ironbackBoar', name: 'Walking Scarecrow', icon: '🌾', element: 'wood', damageType: 'qi', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'spirit_rice', min: 2, max: 4, chance: 0.5 }, { itemId: 'qi_gathering_pill', min: 1, max: 2, chance: 0.3 }, { itemId: 'beast_core_1', min: 1, max: 1, chance: 0.1 }],
    description: 'Somebody tucked a talisman into its hat to keep the crows off. It kept the crows off, and then it kept going.' },
  { id: 'goldenCarpKing', from: 'moonshadowWolfKing', name: 'Old Whiskers, the Golden Carp', icon: '🐟', element: 'water', damageType: 'qi',
    loot: [{ itemId: 'beast_core_1', min: 2, max: 3, chance: 1 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.4 }, { itemId: 'koi_scale_amulet', min: 1, max: 1, chance: 0.08 }, { itemId: 'dao_seed_water', min: 1, max: 1, chance: 0.02 }],
    description: 'Boss. The weir was built to keep him in the millpond. He has been letting it think so for a century.' },
  // Red Dust Crossroads
  { id: 'dustJackal', from: 'marshToad', name: 'Dust Jackal', icon: '🐕', element: 'earth', damageType: 'physical', bulk: 0.95, bite: 1.05,
    loot: [{ itemId: 'wolf_pelt', min: 1, max: 1, chance: 0.6 }, { itemId: 'beast_core_1', min: 1, max: 1, chance: 0.12 }, meat(1)], description: 'They follow the caravans for what falls off the carts, and lately for what they can pull off.' },
  { id: 'roadBandit', from: 'rogueCultivator', name: 'Red Dust Bandit', icon: '🗡️', element: 'metal', damageType: 'physical', bulk: 1.1, bite: 0.95,
    loot: [{ itemId: 'qi_gathering_pill', min: 1, max: 3, chance: 0.4 }, { itemId: 'iron_sword', min: 1, max: 1, chance: 0.03 }, { itemId: 'iron_knuckles', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_sword_crescent', min: 1, max: 1, chance: 0.03 }],
    description: 'Every caravan pays the road. Some pay the guards, and some pay him.' },
  { id: 'sandViper', from: 'blackwindPython', name: 'Red Sand Viper', icon: '🐍', element: 'earth', damageType: 'physical', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'serpent_gall', min: 1, max: 2, chance: 0.6 }, { itemId: 'beast_core_1', min: 1, max: 2, chance: 0.25 }, meat(1)], description: 'The colour of the road, and it lies along the road, and the road is where you walk.' },
  { id: 'banditCaptain', from: 'bloodMoonDisciple', name: 'Bandit Captain', icon: '🏴', element: 'fire', damageType: 'qi',
    loot: [{ itemId: 'burning_blood_pill', min: 1, max: 1, chance: 0.2 }, { itemId: 'azure_steel_sword', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_blood_surge', min: 1, max: 1, chance: 0.03 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.06 }],
    description: 'Failed a sect’s entrance exam, twice. Runs forty men now, which is more disciples than the sect has.' },
  { id: 'counterfeitImmortal', from: 'corpseSpider', name: 'Counterfeit Immortal', icon: '🎭', element: 'metal', damageType: 'soul', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'qi_gathering_pill', min: 2, max: 4, chance: 0.5 }, { itemId: 'tech_mind_shatter', min: 1, max: 1, chance: 0.025 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.08 }],
    description: 'He sells pills that do nothing, which is a mercy, set beside the ones he sells that do something.' },
  { id: 'tollKing', from: 'blackwaterCrocKing', name: 'The Toll King of Red Dust', icon: '👑', element: 'metal', damageType: 'physical',
    loot: [{ itemId: 'beast_core_2', min: 1, max: 2, chance: 1 }, { itemId: 'tech_ten_thousand', min: 1, max: 1, chance: 0.04 }, { itemId: 'koi_scale_amulet', min: 1, max: 1, chance: 0.05 }, { itemId: 'manual_golden_edge', min: 1, max: 1, chance: 0.05 }],
    description: 'Boss. He took the old fort on the west road and charged for passing it. The city decided that was cheaper than a war.' },
  // Kunlun Highlands
  { id: 'stonehornRam', from: 'emberScorpion', name: 'Stonehorn Ram', icon: '🐏', element: 'earth', damageType: 'physical', bulk: 1.1, bite: 0.95,
    loot: [{ itemId: 'beast_core_2', min: 1, max: 1, chance: 0.08 }, { itemId: 'iron_ore', min: 1, max: 3, chance: 0.4 }, meat(2)], description: 'It licks the iron out of the cliffs. Its horns ring when it charges.' },
  { id: 'highlandVulture', from: 'frostWolf', name: 'Highland Vulture', icon: '🦅', element: 'metal', damageType: 'physical', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'thunder_eagle_feather', min: 1, max: 1, chance: 0.3 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.1 }], description: 'It circles the fallen sect’s halls, because for three hundred years that has been where the bodies are.' },
  { id: 'ruinSentinel', from: 'scorchGolem', name: 'Ruin Sentinel', icon: '🗿', element: 'earth', damageType: 'physical',
    loot: [{ itemId: 'black_iron', min: 1, max: 3, chance: 0.6 }, { itemId: 'earth_marrow_crystal', min: 1, max: 1, chance: 0.2 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.12 }],
    description: 'It guards a sect that no longer exists against people who no longer care.' },
  { id: 'unquietDisciple', from: 'ashenCultivator', name: 'Unquiet Disciple of Kunlun', icon: '👤', element: 'metal', damageType: 'soul', bulk: 0.95, bite: 1.05,
    loot: [{ itemId: 'base_consolidation_pill', min: 1, max: 2, chance: 0.2 }, { itemId: 'tech_soul_ward', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_metal_blades', min: 1, max: 1, chance: 0.03 }, { itemId: 'soul_essence', min: 1, max: 2, chance: 0.4 }],
    description: 'Still running the morning forms in the ruined yard. He corrects yours.' },
  { id: 'brokenSwordPatriarch', from: 'salamanderKing', name: 'The Broken Sword Patriarch', icon: '⚔️', element: 'metal', damageType: 'qi',
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'dao_seed_metal', min: 1, max: 1, chance: 0.05 }, { itemId: 'manual_golden_edge', min: 1, max: 1, chance: 0.08 }, { itemId: 'star_iron_sword', min: 1, max: 1, chance: 0.03 }],
    description: 'Boss. The last master of the sect that fell here. He has held its gate for three hundred years, against nobody.' },
  // Mirage Sands
  { id: 'glassScorpion', from: 'emberScorpion', name: 'Glass Scorpion', icon: '🦂', element: 'earth', damageType: 'physical', bulk: 0.95, bite: 1.05,
    loot: [{ itemId: 'ember_scale', min: 1, max: 2, chance: 0.6 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.08 }, meat(2)], description: 'Clear as glass and only seen when it moves, which it does just before you notice it.' },
  { id: 'duneWurm', from: 'scorchGolem', name: 'Dune Wurm', icon: '🪱', element: 'earth', damageType: 'physical', bulk: 1.15, bite: 0.9,
    loot: [{ itemId: 'cinnabar', min: 1, max: 2, chance: 0.4 }, { itemId: 'beast_core_2', min: 1, max: 1, chance: 0.14 }, meat(2)], description: 'The dunes move at night. Mostly that is the wind.' },
  { id: 'mirageFox', from: 'flameWisp', name: 'Mirage Fox', icon: '🦊', element: 'fire', damageType: 'soul', bulk: 0.95, bite: 1.05,
    loot: [{ itemId: 'flame_lily', min: 1, max: 2, chance: 0.5 }, { itemId: 'soul_essence', min: 1, max: 1, chance: 0.3 }, { itemId: 'tech_mind_shatter', min: 1, max: 1, chance: 0.025 }],
    description: 'You see three. There is one. It is never the one you hit.' },
  { id: 'tombGuardian', from: 'ashenCultivator', name: 'Tomb Guardian', icon: '⚱️', element: 'metal', damageType: 'physical', bulk: 1.1, bite: 0.9,
    loot: [{ itemId: 'golden_essence_ore', min: 1, max: 1, chance: 0.15 }, { itemId: 'purity_refining_pill', min: 1, max: 1, chance: 0.1 }, { itemId: 'flamesteel_sword', min: 1, max: 1, chance: 0.02 }, { itemId: 'tech_earth_spike', min: 1, max: 1, chance: 0.04 }],
    description: 'Buried standing up, with orders. The orders did not say when to stop.' },
  { id: 'sandQueen', from: 'venomMother', name: 'The Sleeping Queen of the Sands', icon: '🏺', element: 'earth', damageType: 'soul',
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'dao_seed_earth', min: 1, max: 1, chance: 0.05 }, { itemId: 'heavens_fortune_pendant', min: 1, max: 1, chance: 0.02 }, { itemId: 'golden_essence_ore', min: 1, max: 2, chance: 0.4 }],
    description: 'Boss. Buried with her court, and her court with her. She does not like the sound of digging.' },
  // The Thousand Isles
  { id: 'coralCrab', from: 'thunderEagle', name: 'Coral-Shell Crab', icon: '🦀', element: 'water', damageType: 'physical', bulk: 1.2, bite: 0.85,
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 0.1 }, { itemId: 'spirit_spring_water', min: 1, max: 1, chance: 0.2 }, meat(3)], description: 'The reef grew on its back, and it has started to think of the reef as its armour.' },
  { id: 'reefShark', from: 'tideSerpent', name: 'Reef Shark', icon: '🦈', element: 'water', damageType: 'physical', bulk: 0.95, bite: 1.05,
    loot: [{ itemId: 'leviathan_scale', min: 1, max: 1, chance: 0.3 }, { itemId: 'beast_core_3', min: 1, max: 1, chance: 0.14 }, meat(3)], description: 'It circles the boats in the shallows, patient as a tax collector.' },
  { id: 'islePirate', from: 'demonicElder', name: 'Isle Pirate', icon: '🏴‍☠️', element: 'metal', damageType: 'qi', bulk: 0.9, bite: 1.05,
    loot: [{ itemId: 'dragon_bone_gauntlets', min: 1, max: 1, chance: 0.03 }, { itemId: 'manual_thousand_edge', min: 1, max: 1, chance: 0.015 }, { itemId: 'heavens_fortune_pendant', min: 1, max: 1, chance: 0.01 }],
    description: 'Calls himself a free cultivator. The harbourmaster calls him a reason to raise the harbour fee.' },
  { id: 'pearlDiver', from: 'iceWraith', name: 'Drowned Pearl Diver', icon: '🫧', element: 'water', damageType: 'soul',
    loot: [{ itemId: 'frost_jade', min: 1, max: 1, chance: 0.3 }, { itemId: 'heart_calming_pill', min: 1, max: 1, chance: 0.03 }, { itemId: 'tech_soul_needle', min: 1, max: 1, chance: 0.03 }],
    description: 'She dived for pearls until she became one of the things down there worth diving for.' },
  { id: 'isleTurtle', from: 'frostWyrm', name: 'The Turtle Who Carries an Isle', icon: '🐢', element: 'water', damageType: 'physical',
    loot: [{ itemId: 'beast_core_4', min: 1, max: 1, chance: 0.5 }, { itemId: 'sea_sovereign_pearl', min: 1, max: 1, chance: 0.03 }, { itemId: 'dao_seed_water', min: 1, max: 1, chance: 0.05 }, { itemId: 'spirit_spring_water', min: 2, max: 4, chance: 0.6 }],
    description: 'Boss. Old enough that a village grew on its back. The village is most unhappy whenever it moves.' },
  // Ghostlight Fens
  { id: 'fenLight', from: 'iceWraith', name: 'Fen Light', icon: '🔵', element: 'water', damageType: 'soul', bulk: 0.9, bite: 1.1,
    loot: [{ itemId: 'soul_essence', min: 1, max: 2, chance: 0.6 }, { itemId: 'tech_soul_needle', min: 1, max: 1, chance: 0.03 }], description: 'A light over the water that wants you to follow it. Everyone who has found out where it goes is still there.' },
  { id: 'bogCorpse', from: 'revenantSoldier', name: 'Bog-Drowned Corpse', icon: '🧟', element: 'water', damageType: 'physical',
    loot: [{ itemId: 'black_iron', min: 1, max: 3, chance: 0.6 }, { itemId: 'beast_core_3', min: 1, max: 1, chance: 0.08 }], description: 'The fen keeps them so well that their families still come to argue with them.' },
  { id: 'mireLeech', from: 'tideSerpent', name: 'Mire Leech', icon: '🪱', element: 'water', damageType: 'qi', bulk: 0.9, bite: 1.05,
    loot: [{ itemId: 'blood_essence', min: 1, max: 3, chance: 0.6 }, { itemId: 'beast_core_3', min: 1, max: 1, chance: 0.12 }], description: 'It does not drink blood. It drinks the qi out of it, and leaves the rest, which is somehow worse.' },
  { id: 'paleBride', from: 'godbloodWraith', name: 'The Pale Bride', icon: '👰', element: 'water', damageType: 'soul', bulk: 0.95,
    loot: [{ itemId: 'soul_essence', min: 2, max: 4, chance: 0.8 }, { itemId: 'soul_calming_orchid', min: 1, max: 1, chance: 0.2 }, { itemId: 'tech_soul_execution', min: 1, max: 1, chance: 0.02 }],
    description: 'Married to the fen, she says. The fen was never asked.' },
  { id: 'lanternKeeper', from: 'salamanderKing', name: 'The Lantern Keeper', icon: '🏮', element: 'water', damageType: 'soul', bulk: 1.1,
    loot: [{ itemId: 'beast_core_3', min: 1, max: 1, chance: 1 }, { itemId: 'soul_condensation_pill', min: 1, max: 1, chance: 0.05 }, { itemId: 'heart_calming_pill', min: 1, max: 2, chance: 0.3 }, { itemId: 'soul_essence', min: 3, max: 5, chance: 1 }],
    description: 'Boss. He lit the lamps for travellers crossing the fen at night. Now the lamps are the travellers.' },
  // Cloudpiercer Peaks
  { id: 'cloudCrane', from: 'ashMonk', name: 'Cloud Crane', icon: '🦢', element: 'metal', damageType: 'qi', stamina: 1.25, bulk: 0.85, bite: 1.15,
    loot: [{ itemId: 'thunder_eagle_feather', min: 1, max: 2, chance: 0.5 }, { itemId: 'beast_core_4', min: 1, max: 1, chance: 0.4 }], description: 'Immortals ride them in the paintings. This one has seen the paintings and is insulted.' },
  { id: 'cliffApe', from: 'kneelingStatue', name: 'Cliff Ape', icon: '🦍', element: 'earth', damageType: 'physical', stamina: 2,
    loot: [{ itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }, { itemId: 'golden_essence_ore', min: 1, max: 2, chance: 0.3 }, meat(4)], description: 'It climbs the stair faster than any cultivator, and throws the slow ones off it.' },
  { id: 'snowLeopard', from: 'cloisterSerpent', name: 'Summit Snow Leopard', icon: '🐆', element: 'metal', damageType: 'physical', stamina: 1.25, bite: 1.1, bulk: 0.95,
    loot: [{ itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }, { itemId: 'frost_wolf_fang', min: 1, max: 2, chance: 0.4 }, meat(4)], description: 'You will hear it once, which is when it means you to.' },
  { id: 'failedAscendant', from: 'gateLionOfStone', name: 'Failed Ascendant', icon: '🪜', element: null, damageType: 'soul', stamina: 1.25, bulk: 0.85, bite: 1.1,
    loot: [{ itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }, { itemId: 'soul_condensation_pill', min: 1, max: 1, chance: 0.02 }, { itemId: 'soul_essence', min: 2, max: 4, chance: 0.6 }],
    description: 'He climbed the stair to the gate, looked through, and came back down. He will not say what he saw. He will fight you about it.' },
  { id: 'stairGatekeeper', from: 'fallenGeneral', name: 'The Keeper of the Long Stair', icon: '⛩️', element: 'metal', damageType: 'qi',
    loot: [{ itemId: 'beast_core_4', min: 1, max: 2, chance: 0.6 }, { itemId: 'dao_seed_metal', min: 1, max: 1, chance: 0.1 }, { itemId: 'star_iron_sword', min: 1, max: 1, chance: 0.08 }, { itemId: 'thunder_crystal', min: 1, max: 3, chance: 0.5 }],
    description: 'Boss. Every cultivator who goes up the stair passes him. He has stopped a few, and remembers all of them.' },
  // The Southern Wilds
  { id: 'ancientTusker', from: 'gateLionOfStone', name: 'Ancient Tusker', icon: '🐗', element: 'earth', damageType: 'physical', stamina: 2, bulk: 0.9,
    loot: [{ itemId: 'boar_tusk', min: 2, max: 4, chance: 0.7 }, { itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }, meat(4)], description: 'Its tusks have been mistaken for fallen trees, briefly, by people who then had more pressing things to think about.' },
  { id: 'canopyWeaver', from: 'ashMonk', name: 'Canopy Weaver', icon: '🕷️', element: 'wood', damageType: 'qi', stamina: 1.75, bite: 1.05,
    loot: [{ itemId: 'spider_silk', min: 2, max: 4, chance: 0.8 }, { itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }], description: 'Its web spans two of the great trees. Birds do not fly in that part of the wood, because birds learn.' },
  { id: 'shadowTiger', from: 'cloisterSerpent', name: 'Shadow-Striped Tiger', icon: '🐅', element: 'metal', damageType: 'physical', stamina: 1.25, bite: 1.15, bulk: 0.9,
    loot: [{ itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }, { itemId: 'tiger_bone_gauntlets', min: 1, max: 1, chance: 0.04 }, meat(4)], description: 'The hunters never name the tiger. They say "the cat" and look over their shoulders.' },
  { id: 'walkingElder', from: 'kneelingStatue', name: 'Walking Elder Tree', icon: '🌳', element: 'wood', damageType: 'physical', stamina: 1.75, bulk: 1.1, bite: 0.9,
    loot: [{ itemId: 'ironwood', min: 2, max: 4, chance: 0.6 }, { itemId: 'dao_seed_wood', min: 1, max: 1, chance: 0.02 }, { itemId: 'beast_core_4', min: 1, max: 2, chance: 0.45 }],
    description: 'It walks about a pace a year. The hunters set their camp by it, and move the camp every decade.' },
  { id: 'whiteStag', from: 'abyssalLeviathan', name: 'The White Stag of the Deep Wood', icon: '🦌', element: 'wood', damageType: 'qi',
    loot: [{ itemId: 'beast_core_4', min: 2, max: 3, chance: 1 }, { itemId: 'dao_seed_wood', min: 1, max: 1, chance: 0.08 }, { itemId: 'manual_evergreen_pine', min: 1, max: 1, chance: 0.06 }, { itemId: 'jade_ginseng', min: 3, max: 6, chance: 0.8 }],
    description: 'Boss. The hunters’ outpost was built to hunt it. Six generations on, the outpost is still there, and so is it.' },
];
for (const k of LAND_KIN) MONSTERS[k.id] = kinOf(k);
// The lands' named terrors (roadmap stage 57, data/terrors.ts), grown from their lords as the vaults'
// guardians are, once every land's lord is here and before the bites are set against their realms.
for (const t of terrorMonsters(MONSTERS)) MONSTERS[t.id] = t;

/** Your armour is weighed against this many times your realm's own defence (systems/combat.ts, damageReduction). */
export const PLAYER_ARMOUR_SCALE = 4;

/**
 * The armour a cultivator usually wears against each kind of blow, in their realm's own defence. The
 * instant fights and Combat Power are set against it (systems/combat.ts, usualArmourShare): in this
 * much armour they are what they always were.
 *
 * Up to Immortal Venerate it is what the realm's own gear gives and no more (the balance bot's
 * prepared cultivator: 1.6 to 2.5 times against the body's blows, 1.1 to 1.9 against qi, 0.5 to 0.9
 * against the soul), so nobody in the gear of their realm is worse off than they were. The middle
 * cultivator on the Heavenly Ranking wears more (215 builds, 2026-11-26: 2.1 to 3.5, 1.3 to 4.3 and
 * 0.5 to 1.9) and takes about a seventh less than before. Set at the ranking's middle, the bot's odds
 * against a curse's caster fell from about 35% to between 9% and 25%.
 *
 * From Dao Ancestor it is the ranking's own middle (mostly 10 to 24, 7 to 20 and 2 to 10): twelve
 * times is the most armour turns anyway, so the rivals set against those cultivators stay the
 * contest they were, and a cultivator there in less takes more.
 */
export const USUAL_ARMOUR: Record<DamageType, number> = { physical: 2, qi: 1.5, soul: 0.7 };
export const USUAL_ARMOUR_ANCESTOR: Record<DamageType, number> = { physical: 12, qi: 12, soul: 5 };
/** Dao Ancestor: the realm USUAL_ARMOUR_ANCESTOR starts at. */
export const USUAL_ARMOUR_ANCESTOR_FROM = 17;

export function usualArmour(realm: number, kind: DamageType = 'physical'): number {
  return (realm >= USUAL_ARMOUR_ANCESTOR_FROM ? USUAL_ARMOUR_ANCESTOR : USUAL_ARMOUR)[kind];
}
/** From this realm on a beast's bite is set against its realm (MONSTER_THREAT_FROM, monsterThreat). */
export const MONSTER_THREAT_FROM = 4;

/**
 * How much harder the beasts of a realm bite than they were written to. Up to Core Formation a beast's
 * blow was about a seventh of its realm's health; from Nascent Soul it fell to a twentieth, and by Dao
 * Ancestor to under a hundredth, so the strongest lord in the world could not hurt an immortal in rags.
 * Each realm's beasts are brought back up to Core Formation's bite, all together, so a lord still bites
 * harder than the beasts around it.
 */
function threatOf(realm: number): number {
  if (realm < MONSTER_THREAT_FROM) return 1;
  const bite = (r: number) => {
    const ms = Object.values(MONSTERS).filter((m) => m.realm === r && !m.boss);
    return ms.reduce((sum, m) => sum + m.attack, 0) / Math.max(1, ms.length) / REALMS[r].stats.hp;
  };
  const own = bite(realm);
  return own > 0 ? Math.max(1, bite(MONSTER_THREAT_FROM - 1) / own) : 1;
}
const THREAT = new Map<number, number>();
for (const m of Object.values(MONSTERS)) if (!THREAT.has(m.realm)) THREAT.set(m.realm, threatOf(m.realm));
for (const m of Object.values(MONSTERS)) m.attack = Math.round(m.attack * THREAT.get(m.realm)!);

/** From this realm on a lord grows past its land (LORD_GROWTH). */
export const LORD_GROWTH_FROM = 9;
/** A lord's attack and health, ×this for each realm past Great Ascension, up to Dao Ancestor. */
export const LORD_GROWTH = 1.25;
/** The last realm it grows by: past it the realms have their own steps, and the few up there stood well short of a lord grown 25% a realm (realm 35: a thirtieth). */
export const LORD_GROWTH_UNTIL = 17;
/** Past Dao Ancestor they keep pulling ahead, gently: at the full rate they compounded out of reach. */
export const LORD_GROWTH_PAST = 1.05;

/**
 * Past Great Ascension a lord is a little more than the land it rules, more each realm. On the Heavenly
 * Ranking the cultivators of each immortal realm stood three to fourteen times the power of its
 * strongest lord, so no lord there was ever a fight. It pays for the longer fight in path experience
 * and spirit stones, so a lord hunted is not a slower way to earn.
 */
export function lordGrowth(m: Pick<MonsterDef, 'realm' | 'boss'>): number {
  if (!m.boss || m.realm < LORD_GROWTH_FROM) return 1;
  return Math.pow(LORD_GROWTH, Math.min(m.realm, LORD_GROWTH_UNTIL) - LORD_GROWTH_FROM + 1) * Math.pow(LORD_GROWTH_PAST, Math.max(0, m.realm - LORD_GROWTH_UNTIL));
}
for (const m of Object.values(MONSTERS)) {
  const g = lordGrowth(m);
  if (g === 1) continue;
  m.attack = Math.round(m.attack * g);
  m.hp = Math.round(m.hp * g);
  m.pathXp = Math.round(m.pathXp * g);
  m.spiritStones = [Math.round(m.spiritStones[0] * g), Math.round(m.spiritStones[1] * g)];
}

/** The lords of a realm: an immortal breakthrough asks you to have beaten one (systems/cultivation.ts). */
export function realmLords(realm: number): MonsterDef[] {
  return Object.values(MONSTERS).filter((m) => m.boss && m.realm === realm && !m.guardian);
}
export function monsterThreat(realm: number): number {
  return THREAT.get(realm) ?? 1;
}

const baseRegions: RegionDef[] = [
  {
    id: 'azureFoothills',
    name: 'Azure Cloud Foothills',
    realmBand: 'Body Tempering – Qi Refining',
    qiDensity: 1,
    monsters: ['spiritRabbit', 'greyWolf', 'greenSerpent', 'ironbackBoar', 'rogueCultivator', 'moonshadowWolfKing'],
    description: 'Misty green slopes below the Azure Cloud Sect. Every cultivator’s first hunting ground.',
  },
  {
    id: 'blackwindMarsh',
    name: 'Blackwind Marsh',
    realmBand: 'Qi Refining – Foundation',
    qiDensity: 1.2,
    monsters: ['marshToad', 'blackwindPython', 'corpseSpider', 'bloodMoonDisciple', 'blackwaterCrocKing'],
    description: 'A poisonous wetland where demonic cultivators hide from the righteous sects.',
  },
  {
    id: 'emberWastes',
    name: 'Scorched Ember Wastes',
    realmBand: 'Foundation Establishment',
    qiDensity: 1.4,
    monsters: ['emberScorpion', 'flameWisp', 'scorchGolem', 'ashenCultivator', 'salamanderKing'],
    description: 'A desert of ash over rivers of earth-fire. The heat alone kills the unprepared.',
  },
  {
    id: 'frostpeak',
    name: 'Frostpeak Range',
    realmBand: 'Foundation – Core Formation',
    qiDensity: 1.6,
    monsters: ['frostWolf', 'thunderEagle', 'iceWraith', 'yetiElder', 'frostWyrm'],
    description: 'Storm-wracked peaks where lightning never stops falling. Cultivators come here to study tribulation.',
  },
  {
    id: 'leviathanCoast',
    name: 'Leviathan Coast',
    realmBand: 'Core Formation – Nascent Soul',
    qiDensity: 2,
    monsters: ['tideSerpent', 'demonicElder', 'abyssalLeviathan'],
    description: 'Black cliffs over a sea ruled by beasts older than the sects.',
  },
  {
    id: 'soulValley',
    name: 'Valley of Wailing Souls',
    realmBand: 'Qi Refining – Foundation',
    qiDensity: 1.3,
    monsters: ['wailingGhost', 'soulMoth', 'hollowArmor', 'ghostKing'],
    description: 'A valley where a sect was massacred. Its dead never left. Physique means nothing to them, guard your soul.',
  },
  {
    id: 'venomJungle',
    name: 'Myriad Venom Jungle',
    realmBand: 'Foundation – Core Formation',
    qiDensity: 1.5,
    monsters: ['venomFrog', 'guCentipede', 'jungleShaman', 'venomMother'],
    description: 'Territory of a venom sect. Every leaf, frog and breath of air wants you dead.',
  },
  {
    id: 'fallenBattlefield',
    name: 'Battlefield of Fallen Gods',
    realmBand: 'Core Formation – Nascent Soul',
    qiDensity: 2.2,
    monsters: ['revenantSoldier', 'godbloodWraith', 'fallenGeneral', 'godCorpse'],
    description: 'Where gods died in a war before history. Their armies still stand in formation.',
  },
];

// The high realms get their own places. Appended rather than woven in, so the eight regions that
// already existed keep their order and a player's saved region id still means what it meant.
// The eight lands painted onto the big map (2026-10-23), after the eight that came first and before
// the high realms' chain, so the mortal world reads in one run on the Combat page.
const landRegions: RegionDef[] = [
  {
    id: 'willowmere',
    name: 'Willowmere Plains',
    realmBand: 'Body Tempering – Qi Refining',
    qiDensity: 1.05,
    monsters: ['paddyCrab', 'willowGoose', 'waterBuffalo', 'walkingScarecrow', 'goldenCarpKing'],
    description: 'River plains of willow and flooded rice, the breadbasket of three sects. The gentlest ground in the world, mostly.',
  },
  {
    id: 'redDust',
    name: 'Red Dust Crossroads',
    realmBand: 'Qi Refining – Foundation',
    qiDensity: 1.2,
    monsters: ['dustJackal', 'roadBandit', 'sandViper', 'counterfeitImmortal', 'banditCaptain', 'tollKing'],
    description: 'Where every road in the world meets, and everyone on them wants something. The richest city in the mortal lands, and the most crowded.',
  },
  {
    id: 'kunlun',
    name: 'Kunlun Highlands',
    realmBand: 'Foundation – Core Formation',
    qiDensity: 1.55,
    monsters: ['stonehornRam', 'ruinSentinel', 'highlandVulture', 'unquietDisciple', 'brokenSwordPatriarch'],
    description: 'A windswept plateau where a great sect fell. Its halls are broken, its mines are open, and its last master is still on guard.',
  },
  {
    id: 'mirageSands',
    name: 'Mirage Sands',
    realmBand: 'Foundation – Core Formation',
    qiDensity: 1.5,
    monsters: ['glassScorpion', 'mirageFox', 'duneWurm', 'tombGuardian', 'sandQueen'],
    description: 'Dunes over the tombs of a kingdom nobody remembers. The oasis is real. Most of what you see on the way to it is not.',
  },
  {
    id: 'thousandIsles',
    name: 'The Thousand Isles',
    realmBand: 'Core Formation',
    qiDensity: 1.9,
    monsters: ['coralCrab', 'reefShark', 'pearlDiver', 'islePirate', 'isleTurtle'],
    description: 'Green islands scattered across a turquoise sea, reached by boat from the coast. Free cultivators come here to be left alone, and pirates to make sure of it.',
  },
  {
    id: 'ghostlightFens',
    name: 'Ghostlight Fens',
    realmBand: 'Core Formation',
    qiDensity: 1.8,
    monsters: ['fenLight', 'mireLeech', 'bogCorpse', 'paleBride', 'lanternKeeper'],
    description: 'A pale mire past the marsh, where lights drift over the water at night and the shrines have sunk to their roofs.',
  },
  {
    id: 'cloudpiercer',
    name: 'Cloudpiercer Peaks',
    realmBand: 'Nascent Soul',
    qiDensity: 2.3,
    monsters: ['cloudCrane', 'snowLeopard', 'cliffApe', 'failedAscendant', 'stairGatekeeper'],
    description: 'The tallest mountains in the world, needles of rock over a sea of cloud. The long stair up their cliffs is the road to the Upper Lands.',
  },
  {
    id: 'southernWilds',
    name: 'The Southern Wilds',
    realmBand: 'Nascent Soul',
    qiDensity: 2.2,
    monsters: ['ancientTusker', 'canopyWeaver', 'shadowTiger', 'walkingElder', 'whiteStag'],
    description: 'An ancient forest of trees as tall as pagodas, older than any sect. The hunters at its edge have been there six generations, and none has gone all the way in.',
  },
];

export const REGIONS: RegionDef[] = [...baseRegions, ...landRegions, ...highRealmRegions(), ...belowRegions()];

/**
 * The lowest rank anything in a region holds: how far up the ladder the place starts.
 *
 * Derived rather than declared, so a region cannot claim to be beginner ground while holding a Dao
 * Ancestor. `realmBand` is prose for the player; this is the number the UI sorts and folds by.
 */
export function regionFloor(region: RegionDef): number {
  return region.monsters.reduce((lowest, id) => Math.min(lowest, MONSTERS[id]?.realm ?? 0), Infinity);
}

