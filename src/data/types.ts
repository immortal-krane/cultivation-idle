/** What a weapon item IS, as opposed to how good it is. */
export type WeaponType = 'jian' | 'dao' | 'qiang' | 'gun' | 'bian' | 'shan' | 'fist' | 'gong' | 'xian' | 'huabi' | 'maobi';

// Content type definitions. All game content is data conforming to these types.

export type Element = 'metal' | 'wood' | 'water' | 'fire' | 'earth' | 'lightning' | 'ice' | 'wind';
export type BaseElement = 'metal' | 'wood' | 'water' | 'fire' | 'earth';
/** What a blow carries in a fight: the five phases, and ice, which fights as itself (docs/STAGE-65-ICE-KARMA-DEATH-PLAN.md). */
export type CombatElement = BaseElement | 'ice';
export type DamageType = 'physical' | 'qi' | 'soul';
/**
 * A blow's nature, beside its damage type: karmic (judged by karma) or death (it takes life). It keeps
 * its type's armour, then meets the foe's own resistance to it (data/blowNatures.ts).
 */
export type BlowNature = 'karmic' | 'death';

export type ModifierKey =
  | 'cultivationPct'
  /** Qi speed multiplied on its own, after every other bonus: +100 doubles the whole rate. */
  | 'cultivationMorePct'
  /** Attack and vitality multiplied on their own, after every other bonus (Blood Burning). */
  | 'attackMorePct'
  | 'maxHpMorePct'
  /** A many-rooted cultivator's deeper foundation: attack and vitality multiplied once more, by themselves (systems/character.ts). */
  | 'foundationPct'
  | 'skillXpPct'
  | 'skillSpeedPct'
  | 'gatherYieldPct'
  | 'preserveChancePct'
  | 'breakthroughChance'
  | 'maxHpFlat'
  | 'maxHpPct'
  | 'attackFlat'
  | 'attackPct'
  | 'physiqueFlat'
  | 'qiShieldFlat'
  | 'soulDefenseFlat'
  | 'accuracyFlat'
  | 'evasionFlat'
  | 'critChancePct'
  | 'attackSpeedPct'
  | 'maxQiFlat'
  | 'qiRegenFlat'
  | 'hpRegenFlat'
  | 'lifestealPct'
  | 'pathXpPct'
  | 'swordIntentGainPct'
  | 'bloodQiGainPct'
  | 'toxicityThreshold'
  | 'lootChancePct'
  | 'luckFlat'
  | 'tribulationResistPct'
  | 'insightPct'
  | 'stabilityPct'
  | 'heartDemonResist'
  | 'turbulenceDecayPct'
  | 'toxicityDecayPct'
  | 'acupointChancePct'
  | 'opportunityChancePct'
  | 'purityCapFlat'
  | 'farmingSpeedPct'
  | 'farmingYieldPct'
  | 'temperingPct'
  /** Soul cultivation speed: the pace of nurturing the soul (systems/soul.ts, soulRate). */
  | 'soulPacePct'
  | 'craftQualityFlat'
  | 'lifespanFlat'
  | 'lifespanPct'
  | 'skillSpeedMorePct'
  | 'physiquePct'
  | 'qiShieldPct'
  | 'soulDefensePct'
  | 'accuracyPct'
  | 'evasionPct'
  | 'maxQiPct'
  | 'qiRegenPct'
  | 'hpRegenPct';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export interface Modifier {
  key: ModifierKey;
  value: number;
}

/**
 * Bonuses that multiply the rest instead of joining them (engine/modifiers.ts, LAYERED): the perks
 * of past lives, and the Gu's killer moves. Everything else adds into one pile.
 *
 * The progression rework (docs/PROGRESSION_REWORK.md) gave the investments meant to matter for many
 * realms a layer of their own: the bonds of the heart, the last gate, the clan, the domain, the
 * universe you shaped and the title you wear. Ordinary upgrades that later realms outgrow still add.
 */
export type BonusLayer = 'pastLives' | 'killerMoves' | 'vow' | 'wheel' | 'trials' | 'bonds' | 'gates' | 'clan' | 'domain' | 'universe' | 'title';

export interface RealmStats {
  hp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: number;
  maxQi: number;
}

export interface RealmDef {
  id: string;
  index: number;
  name: string;
  stageNames: string[];
  /** Cultivation required for stage 0; later stages scale by (1 + 0.35 * s). */
  stageBaseQi: number;
  /** Base qi per second while meditating. */
  baseRate: number;
  /** Chance to break INTO this realm from the previous realm's peak (0..1). */
  breakthroughChance: number;
  /**
   * How much each failed try at this threshold steadies the next, and the most it can add. Absent:
   * BREAKTHROUGH_PER_TRY and BREAKTHROUGH_TRY_CAP (engine/systems/cultivation.ts).
   */
  retry?: { perTry: number; cap: number };
  lifespan: number;
  skillCap: number;
  stats: RealmStats;
  flavor: string;
  /** Heavens' test that must be survived to enter this realm. */
  tribulation?: { bolts: number; power: number; heartDemon?: boolean };
  /** Highest Dao insight level required to break into this realm. */
  daoRequirement?: number;
  /** True until the milestone that implements this realm ships. */
  locked?: boolean;
  /** True for the ranks above the mortal world. */
  immortal?: boolean;
}

export type RootGrade = 'heavenly' | 'variant' | 'earth' | 'human' | 'mixed' | 'pseudo';

export interface PhysiqueDef {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
  weight: number;
  /**
   * A body with a price (roadmap stage 54): what it costs, in one line beside the gift. Never given
   * by an awakening or an inheritance, and gone with the body once it climbs past the Heaven rank.
   */
  price?: string;
}

export type ItemCategory =
  | 'herb'
  | 'ore'
  | 'material'
  | 'pill'
  | 'food'
  | 'weapon'
  | 'robe'
  | 'treasure'
  | 'manual'
  | 'talisman'
  | 'food'
  | 'tool'
  | 'formation'
  | 'wood'
  | 'egg'
  | 'puppet'
  | 'furniture'
  | 'glyph'
  | 'currency';

export type EquipSlot = 'weapon' | 'robe' | 'treasure';

export interface PillEffect {
  /** Read, not swallowed: the body never tires of it. */
  book?: boolean;
  heal?: number;
  cultivation?: number;
  breakthroughBonus?: number;
  /** If set, the breakthrough bonus only applies when breaking into this realm. */
  breakthroughRealm?: number;
  /** `after`: what it leaves when it ends (a demonic pill's price, data/lifePills.ts), as an injury. */
  buff?: { id: string; name: string; modifiers: Modifier[]; durationSec: number; after?: { id: string; name: string; modifiers: Modifier[]; durationSec: number } };
  /** Change to Qi Purity (before the automatic pill-impurity cost). */
  purity?: number;
  /** Instant stability gain on the current stage. */
  stability?: number;
  /** Change to qi turbulence (negative calms). */
  turbulence?: number;
  /** Buff ids this pill removes (injuries, heart demons). */
  cleanse?: string[];
  /** Added chance when breaching a Heavenly Gate (consumed during the attempt). */
  breachBonus?: number;
  /** Permanently raises the purity of every spirit root. */
  rootPurity?: number;
  /** Years of lifespan added (halved for each earlier pill of the same kind). */
  lifespan?: number;
  toxicity: number;
}

export interface ItemDef {
  id: string;
  name: string;
  category: ItemCategory;
  icon: string;
  description: string;
  sellPrice: number;
  equip?: {
    slot: EquipSlot;
    realmReq: number;
    modifiers: Modifier[];
    attackSpeedSec?: number;
    /** What this weapon IS, which decides whether your weapon style is at home in your hands. */
    weaponType?: WeaponType;
  };
  pill?: PillEffect;
  /** Reading a manual teaches a cultivation manual, technique or physique forging method. */
  teaches?: { kind: 'manual' | 'technique' | 'physique' | 'method'; id: string };
  /** Consumed to push a Dao breakthrough. `dao` limits it to one Dao. */
  daoCatalyst?: { bonus: number; dao?: string };
  /** Grade variants point back at their Mid-Grade/Common base item. */
  baseId?: string;
  grade?: string;
  /** One dose of a whole pill, split by a Moon Hare Spirit (data/items.ts, doseItemId): the pill it came from. */
  doseOf?: string;
  food?: { heal: number; buff?: { name: string; modifiers: Modifier[]; durationSec: number } };
  /** `gather`: a gathering tool's speed and double-haul bonus to its own craft (data/gatheringTools.ts). */
  tool?: { kind: ToolKind; quality: number; gather?: { speedPct: number; yieldPct: number } };
  /** An enchanting glyph (data/enchanting.ts): set into a socket of a gear slot. */
  glyph?: { slot: EquipSlot | 'tool'; kind: string; grade: number; modifiers: Modifier[] };
  talisman?: TalismanEffect;
  /** Formation disc: id into FORMATIONS. */
  formation?: string;
  /** A rare find that opens a new road (data/roads.ts), read or used from the Storage Ring. */
  road?: 'map' | 'recipe' | 'key' | 'token' | 'echo' | 'glint';
  /** Given only at a place of the Steam world: the website knows it, because it opens the same save, and does not count it as missing. */
  steam?: true;
}

export type ToolKind = 'furnace' | 'hammer' | 'flame' | 'brush' | 'compass' | 'wok' | 'knife' | 'axe' | 'pickaxe' | 'sickle' | 'leash' | 'board' | 'hoe' | 'stylus' | 'rod';

export interface TalismanEffect {
  combat?:
    | { kind: 'attack'; mult: number; damageType: DamageType; cooldownSec: number }
    /** `realm` is the realm it is made for: its flat numbers grow from there with yours. */
    | { kind: 'shield'; modifiers: Modifier[]; durationSec: number; hpBelowPct: number; cooldownSec: number; realm?: number }
    | { kind: 'escape' }
    /**
     * A blade poison (roadmap stage 58, data/refined.ts): coats your blade for so many blows, each
     * leaving venom, holding the foe's next strike back, or weakening its attack. One at a time.
     */
    | { kind: 'coat'; blows: number; venom?: number; slowSec?: number; weaken?: { pct: number; sec: number } };
  buff?: { id: string; name: string; modifiers: Modifier[]; durationSec: number };
}

export type SkillId =
  | 'herbGathering'
  | 'mining'
  | 'woodcutting'
  | 'alchemy'
  | 'forging'
  | 'talismans'
  | 'formations'
  | 'cuisine'
  | 'farming'
  | 'beastTaming'
  | 'puppetry'
  | 'divination'
  | 'enchanting'
  | 'fishing';

export interface ItemQty {
  itemId: string;
  qty: number;
}

export interface SkillActionDef {
  id: string;
  skill: SkillId;
  name: string;
  icon: string;
  level: number;
  intervalSec: number;
  xp: number;
  inputs: ItemQty[];
  outputs: (ItemQty & { chance?: number })[];
  realmReq?: number;
  description?: string;
  /** A lost recipe (data/roads.ts): unknown, and unmade, until a torn recipe page teaches it. */
  lost?: boolean;
  /** A hidden recipe (roadmap stage 58, data/hiddenRecipes.ts): unmade until an experiment finds it. */
  hidden?: boolean;
  /** A cast at Fishing (roadmap stage 58, data/fishing.ts): which water, with which bait. The catch is rolled by engine/systems/fishing.ts. */
  fishing?: { water: string; bait: string };
  /** Extra yield chance (%) at night / by season. */
  nightBonusPct?: number;
  seasonBonusPct?: Partial<Record<SeasonId, number>>;
}

export interface SkillDef {
  id: SkillId;
  name: string;
  icon: string;
  kind: 'gathering' | 'artisan' | 'passive';
  description: string;
  verb: string;
}

export interface CultivationManualDef {
  id: string;
  name: string;
  grade: TechniqueGrade;
  /** The realm the method belongs to; its grade is that realm's band. */
  realm: number;
  element: BaseElement | null;
  cultivationMult: number;
  modifiers: Modifier[];
  description: string;
  /**
   * A manual that circulates several elements at once. You must hold every one of them in your
   * spirit root, you get the benefits of all of them, and it runs slower for each extra element:
   * more to balance means more that can go wrong.
   */
  elements?: BaseElement[];
  /** A Harmony manual: with every element held, balancing them is light and a failed breakthrough takes less (data/roots.ts). */
  harmony?: boolean;
  /**
   * A manual of the routes' first tier (roadmap stage 64): how it plays, what it costs (its negative
   * modifiers), and where it is found. `markSecMult` lengthens the element marks its arts leave.
   */
  own?: { style: 'burst' | 'sustain' | 'control'; drawback: string; source: 'boss' | 'pavilion'; markSecMult?: number };
}

/**
 * The path you walk. The first seven are the martial paths, and each one IS a weapon style: the
 * weapon in your hand and the cultivation of it are the same choice, made once at creation.
 * The last four are the paths that do not depend on what you are holding.
 */
export type PathId =
  | 'jian'
  | 'dao'
  | 'qiang'
  | 'gun'
  | 'bian'
  | 'shan'
  | 'quan'
  | 'gong'
  | 'kuilei'
  | 'hua'
  | 'shu'
  | 'soul'
  | 'spell'
  | 'poison'
  | 'formation';

/**
 * The martial paths, in the order they are offered at creation. The bow (roadmap stage 41, from
 * Adorian's idea) came after the first seven, so it is offered last.
 */
export const MARTIAL_PATHS = ['jian', 'dao', 'qiang', 'gun', 'bian', 'shan', 'quan', 'gong', 'kuilei', 'hua', 'shu'] as const;
export type MartialPathId = (typeof MARTIAL_PATHS)[number];
/** The owner's grade ladder, lowest to highest: fifteen bands that follow the realms (data/grades.ts). */
export type TechniqueGrade =
  | 'mortal'
  | 'spiritual'
  | 'earth'
  | 'heaven'
  | 'immortal'
  | 'divine'
  | 'ancestral'
  | 'transcendent'
  | 'primordial'
  | 'chaos'
  | 'origin'
  | 'genesis'
  | 'boundless'
  | 'unbound'
  | 'eternal';
/** A supreme inheritance's class, which sets how far it can grow (data/supremeArts.ts). */
export type SupremeGrade = 'saint' | 'immortal' | 'divine' | 'primordial' | 'chaos' | 'transcendent';

export interface PathDef {
  id: PathId;
  name: string;
  icon: string;
  resource:
    | 'swordIntent'
    | 'bladeMomentum'
    | 'spearFocus'
    | 'rootedStance'
    | 'coilingForce'
    | 'windGather'
    | 'bloodQi'
    | 'soulEnergy'
    | 'elementChain'
    | 'venom'
    | 'arrayCharge'
    | 'drawnString'
    | 'puppetStrings'
    | 'inkWash'
    | 'brushIntent';
  resourceName: string;
  resourceMax: number;
  /** Passive resource regeneration in combat. */
  resourceRegenPerSec?: number;
  /** Resource gained per landed basic attack (venom: stacks applied). */
  basicGain?: number;
  damageType: DamageType;
  description: string;
  /** Passive bonuses gained per path level. */
  perLevel: Modifier[];
  /** The English gloss, for the martial paths whose names are Chinese. */
  english?: string;
  /**
   * Weapon types this path is at home with. Present only on the martial paths. Holding something
   * else costs you most of the path and all of its techniques.
   */
  weapons?: WeaponType[];
  /** One line on what fighting this way feels like. Martial paths only. */
  character?: string;
  /**
   * The weapon a new cultivator of this path is handed. Without it everyone begins holding the
   * same thing, which for six of the seven paths means starting at a fraction of themselves
   * with their own techniques disabled.
   */
  starterWeapon?: string;
}

export interface TechniqueDef {
  id: string;
  path: PathId;
  name: string;
  grade: TechniqueGrade;
  /**
   * The cultivation rank this technique belongs to, as an index into REALMS.
   *
   * The ladder is eighteen ranks and a path carries two techniques at each, so realm is the coarse
   * gate and `pathLevel` is the fine one within it. It is optional because the techniques written
   * before M19 predate the idea; those are treated as realm 0, which is where they have always
   * effectively been.
   */
  realm?: number;
  /**
   * Where a sect's Scripture Pavilion shelves it, for the original arts written before the realms:
   * their grade from then, so the shelves did not move when grades became bands (2026-11-11).
   */
  shelf?: 'mortal' | 'spiritual' | 'earth' | 'heaven';
  pathLevel: number;
  cooldownSec: number;
  qiCost: number;
  /** Path resource consumed (intent stacks / blood qi); 'all' consumes everything. */
  resourceCost?: number | 'all';
  /**
   * What the art spends of its path's ammunition (roadmap stage 41, data/ammo.ts): the bow's arrows,
   * the puppeteer's spare parts. Spent with the qi, the best held first; the art waits with too few.
   */
  ammo?: number;
  damageMult?: number;
  /** Repeated strikes in one activation, each rolled separately. */
  hits?: number;
  /**
   * Worked out by walking the path rather than taught by a scroll. Granted automatically when
   * the path reaches `pathLevel`, which is what makes a martial path teach its own arts.
   */
  innate?: boolean;
  /** Additional damage multiplier per resource point consumed. */
  damagePerResource?: number;
  damageType?: DamageType;
  cannotMiss?: boolean;
  resourceGain?: number;
  hpCostPct?: number;
  healPctMaxHp?: number;
  stunSec?: number;
  buff?: { id: string; name: string; modifiers: Modifier[]; durationSec: number };
  /** Spellcraft element; drives the generating chain. Ice counts as water there. */
  element?: CombatElement;
  /** Karmic or death: judged in full against the foe's resistance to it (data/blowNatures.ts). */
  nature?: BlowNature;
  /** Consumes the element chain: +chainDamagePerLink per link. */
  chainDamagePerLink?: number;
  /** Venom stacks applied to the enemy. */
  venomStacks?: number;
  /** The venom lingers on the field this long: each foe that spawns meanwhile starts with these stacks. */
  lingerSec?: number;
  /** Consumes all venom: +detonatePerStack per stack. */
  detonatePerStack?: number;
  /** The share of the venom a detonation leaves on the foe, still ticking (0 unless set). */
  detonateKeeps?: number;
  suppress?: { pct: number; sec: number };
  shred?: { pct: number; sec: number };
  /** Damage over time: attack × mult per second for sec. */
  dot?: { mult: number; sec: number };
  /** Array flags consumed from storage. */
  flagCost?: ItemQty;
  bossMult?: number;
  /**
   * A whip art worked with your beasts (roadmap stage 56): 'send' has each beast at your side strike
   * at once, 'mend' heals you for each, 'together' adds each one's strike to the blow. Waits for a
   * beast at your side.
   */
  beastArt?: 'send' | 'mend' | 'together';
  /**
   * A Six Paths art (data/sixPaths.ts): any martial path belts it, and its ring's lit turns make it
   * stronger. `turn` is the ring's turn it asks before it can be learned.
   */
  sixPath?: { ring: 'merit' | 'sin'; turn: number };
  description: string;
}

export interface LootEntry {
  itemId: string;
  min: number;
  max: number;
  chance: number;
}

export interface MonsterDef {
  id: string;
  name: string;
  icon: string;
  realm: number;
  stage: number;
  hp: number;
  attack: number;
  accuracy: number;
  evasion: number;
  defense: number;
  attackIntervalSec: number;
  element: CombatElement | null;
  damageType: DamageType;
  pathXp: number;
  spiritStones: [number, number];
  loot: LootEntry[];
  description: string;
  boss?: boolean;
  /** A sealed vault's guardian (data/roads.ts): no realm's lord, and not hung in the hall. */
  guardian?: boolean;
}

export interface RegionDef {
  id: string;
  name: string;
  realmBand: string;
  qiDensity: number;
  monsters: string[];
  description: string;
  /** In the world below (data/worldBelow.ts), through the Ghost Gate. */
  below?: boolean;
}
