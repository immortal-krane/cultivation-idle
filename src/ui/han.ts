// The Chinese on the interface: the seal beside each page's title, the heading over each group of
// the side menu, the hours of the day.
//
// It is set in Ma Shan Zheng, a brush face, and the game ships that face cut down to exactly the
// characters its source uses (`npm run fonts`, scripts/build-fonts.mjs): the whole face is 5 MB,
// the cut one a few KB. A character added anywhere without running it falls back to the system's
// own Kai or Song face, still Chinese but not brushed, and src/ui/han.test.ts fails to say so.
//
// Decoration only. Every one of these sits beside the English that says the same thing, and is
// hidden from screen readers where it is used, so nobody is read a word they did not need twice.

/** Over each group of the side menu. */
export const NAV_GROUP_HAN: Record<string, string> = {
  Cultivation: '修行',
  'Your Domain': '洞府',
  Combat: '争锋',
  Fortune: '机缘',
  'The World': '天下',
  Professions: '百艺',
  Legacy: '传承',
  Account: '账户',
};

/**
 * The seal stamped beside each page's title, by the page's key (App's `pageKey`: a profession is
 * `skill:<id>`). Two characters, read top to bottom as a seal is.
 */
export const PAGE_SEAL: Record<string, string> = {
  cultivation: '修炼',
  meridians: '经脉',
  dao: '悟道',
  galaxy: '三千',
  physique: '炼体',
  gu: '蛊道',
  seclusion: '闭关',
  soul: '神魂',
  character: '本命',
  abode: '洞府',
  bank: '储物',
  combat: '斗法',
  techniques: '功法',
  opportunities: '机缘',
  treasures: '法宝',
  world: '天下',
  sect: '宗门',
  ownSect: '开宗',
  martial: '擂台',
  companions: '道侣',
  lineage: '师徒',
  clan: '家族',
  universe: '开天',
  legacy: '传承',
  achievements: '功绩',
  codex: '典籍',
  guide: '指南',
  settings: '设置',
  legal: '规约',
  'skill:herbGathering': '采药',
  'skill:mining': '采矿',
  'skill:woodcutting': '伐木',
  'skill:fishing': '垂钓',
  'skill:divination': '卜算',
  'skill:farming': '灵植',
  'skill:beastTaming': '御兽',
  'skill:alchemy': '炼丹',
  'skill:forging': '炼器',
  'skill:enchanting': '铭文',
  'skill:talismans': '符箓',
  'skill:formations': '阵法',
  'skill:cuisine': '灵膳',
  'skill:puppetry': '傀儡',
};

/** The twelve double-hours, in the order of `SHICHEN` in src/data/time.ts (Zi first). */
export const SHICHEN_HAN = ['子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时'];

/** The single character in the side menu's roundel. */
export const BRAND_HAN = '道';

/** The Chronicle's heading. */
export const CHRONICLE_HAN = '纪事';

/** The seal in the corner of the world map, as a painting is signed. */
export const MAP_SEAL = '界';

/** A town's name, brushed, for the seal on its sheet; by region id (one town to a region). */
export const PLACE_SEAL: Record<string, string> = {
  azureFoothills: '云栖',
  blackwindMarsh: '苇泽',
  emberWastes: '烬炉',
  frostpeak: '霜关',
  leviathanCoast: '望潮',
  venomJungle: '九叶',
  soulValley: '魂谷',
  fallenBattlefield: '神陨',
  willowmere: '柳泽',
  redDust: '红尘',
  kunlun: '石羊',
  mirageSands: '九井',
  thousandIsles: '珠港',
  ghostlightFens: '灯芯',
  cloudpiercer: '云鞍',
  southernWilds: '红绳',
};

/** A region's name, lettered across its painting on a place's sheet, as a scroll's title is. */
export const REGION_HAN: Record<string, string> = {
  azureFoothills: '青云山麓',
  blackwindMarsh: '黑风泽',
  emberWastes: '焚烬荒原',
  frostpeak: '霜峰',
  leviathanCoast: '巨鲲海岸',
  soulValley: '哀魂谷',
  venomJungle: '万毒林',
  fallenBattlefield: '陨神战场',
  willowmere: '柳泽平原',
  redDust: '红尘十字',
  kunlun: '昆仑高原',
  mirageSands: '蜃楼沙海',
  thousandIsles: '千岛',
  ghostlightFens: '鬼火沼',
  cloudpiercer: '穿云峰',
  southernWilds: '南荒',
};


/** Beside the tribulation faced by hand (ui/HandStorm.tsx): heaven's calamity. */
export const STORM_SEAL = '天劫';
