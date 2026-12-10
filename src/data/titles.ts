import type { GameState } from '../engine/state';
import type { Modifier, ModifierKey } from './types';
import { ACHIEVEMENTS, type AchievementDef } from './achievements';

/**
 * Titles (Roadmap stage 4, a player's suggestion): a name the world knows you by, worn beside your
 * own. Each is earned by an achievement (data/achievements.ts, TITLE_OF) and kept through rebirth,
 * as achievements are. You wear one at a time, chosen on the Character page; it shows under your
 * name there, in a fight and on the Martial Stage's slab, and people in the towns you walk through
 * sometimes know you by it (world3d/talk.ts).
 *
 * A title worn carries a little of the deed that earned it (El's ask): one bonus that fits the deed,
 * sized by how rare the title is (titleBonus). Only the one you wear counts.
 */

export interface TitleDef {
  /** The achievement that earns it, whose id it shares. */
  id: string;
  achievement: AchievementDef;
  /** A man's, then a woman's (the same for most). */
  names: [string, string];
}

export const TITLES: TitleDef[] = ACHIEVEMENTS.flatMap((a) =>
  a.title ? [{ id: a.id, achievement: a, names: typeof a.title === 'string' ? [a.title, a.title] : a.title } as TitleDef] : [],
);

export const TITLE_BY_ID: Record<string, TitleDef> = Object.fromEntries(TITLES.map((t) => [t.id, t]));

/** The title's name for this cultivator: "Patriarch" or "Matriarch". */
export function titleName(id: string, gender: GameState['player']['gender']): string {
  const t = TITLE_BY_ID[id];
  if (!t) return '';
  return gender === 'female' ? t.names[1] : t.names[0];
}

export function titleEarned(state: GameState, id: string): boolean {
  return !!TITLE_BY_ID[id] && !!state.legacy.achievements[id];
}

/** The titles this cultivator may wear, in the order of the achievements that earn them. */
export function earnedTitles(state: GameState): TitleDef[] {
  return TITLES.filter((t) => state.legacy.achievements[t.id]);
}

/** The title being worn, by name, or null: none chosen, or one no longer earned. */
export function wornTitle(state: GameState): string | null {
  const id = state.player.title;
  return id && titleEarned(state, id) ? titleName(id, state.player.gender) : null;
}

/**
 * How rare a title is, by the reward of the deed that earns it (the achievement's imprints): plain,
 * then jade, violet, and gold for the hardest, which shimmers (a player's ask: a title with its own
 * colour and a little motion).
 */
export type TitleTier = 'plain' | 'jade' | 'violet' | 'gold';
export function titleTier(id: string): TitleTier {
  const imprints = TITLE_BY_ID[id]?.achievement.imprints ?? 0;
  return imprints >= 15 ? 'gold' : imprints >= 10 ? 'violet' : imprints >= 6 ? 'jade' : 'plain';
}

/** The id of the title being worn, or null. */
export function wornTitleId(state: GameState): string | null {
  const id = state.player.title;
  return id && titleEarned(state, id) ? id : null;
}

/** What each title's deed gives the one who wears it. */
const TITLE_KEY: Record<string, ModifierKey> = {
  realmDaoAncestor: 'cultivationPct', flawlessCore: 'cultivationPct', fourGates: 'acupointChancePct',
  tribulation: 'tribulationResistPct', lightningBody: 'tribulationResistPct', boltsInPerson: 'tribulationResistPct',
  stillHeart: 'heartDemonResist', bodyTranscendent: 'maxHpPct', heartDemons: 'heartDemonResist',
  daoMaster: 'insightPct', manyDaos: 'insightPct',
  kills10k: 'attackPct', aboveRealm: 'attackPct', dungeon50: 'lootChancePct', chaosAll: 'lootChancePct', worldBossGold: 'attackPct',
  tournament: 'attackPct', elderChampion: 'attackPct', duels50: 'accuracyPct', secretRealmClear: 'lootChancePct',
  inheritance: 'insightPct', hunter: 'lootChancePct', hunter250: 'attackPct', regicide: 'attackPct',
  firstName: 'maxHpPct', firstNameHeld: 'physiquePct', upperTen: 'attackPct', upperFirst: 'attackPct', everyThrone: 'attackPct',
  skill50: 'skillXpPct', totalLevels: 'skillXpPct', perfection: 'skillSpeedPct', beyondPeak: 'skillXpPct',
  sovereignBeast: 'lootChancePct', puppets1k: 'skillSpeedPct', stargazer: 'luckFlat', eternalVow: 'hpRegenPct',
  sectFounded: 'luckFlat', fullHall: 'skillXpPct', allHalls: 'skillXpPct', dominantSect: 'attackPct',
  raidersCut: 'physiquePct', warWon: 'attackPct', graduates: 'insightPct', grandElder: 'insightPct',
  opportunities50: 'opportunityChancePct', righteous: 'heartDemonResist', demonic: 'attackPct', heavenlyDemon: 'attackPct',
  wayfarer: 'gatherYieldPct', everyRoad: 'gatherYieldPct', nothingHidden: 'lootChancePct',
  // Treasures come from chances met on the road (opportunities, leads, the auction): worn, more of them.
  treasuresUnderHeaven: 'opportunityChancePct',
  treasuresUnderImmortal: 'opportunityChancePct',
  samsara: 'cultivationPct', codex250: 'insightPct', achievements60: 'luckFlat',
  everyFestival: 'luckFlat', clanOfTheAge: 'luckFlat', townTaken: 'attackPct', universeWhole: 'cultivationPct',
  // The Dao trials: worn, more of what the trial's own lasting bonus gives (data/daoTrials.ts).
  daoTrial_stillness: 'accuracyPct', daoTrial_unbroken: 'maxHpPct', daoTrial_thrift: 'qiRegenPct', daoTrial_swiftness: 'attackSpeedPct',
};

/** Its size by rarity: a share for most, a few points of luck for luck. */
const TITLE_SIZE: Record<TitleTier, number> = { plain: 3, jade: 5, violet: 8, gold: 12 };
const LUCK_SIZE: Record<TitleTier, number> = { plain: 1, jade: 2, violet: 3, gold: 5 };

/** The bonus a title gives while worn. */
export function titleBonus(id: string): Modifier | null {
  const key = TITLE_KEY[id];
  if (!key || !TITLE_BY_ID[id]) return null;
  const tier = titleTier(id);
  return { key, value: key === 'luckFlat' ? LUCK_SIZE[tier] : TITLE_SIZE[tier] };
}

/** A title tier's name in the picker, rarest first. */
export const TITLE_TIER_NAMES: [TitleTier, string][] = [
  ['gold', 'Legendary'],
  ['violet', 'Rare'],
  ['jade', 'Uncommon'],
  ['plain', 'Common'],
];

/**
 * The titles in groups for the picker (hentaiko: sixty in one list was too many; flawzz: by what they
 * give). By rarity, rarest first, each sorted by what it gives; or by what they give, each rarest
 * first. `effect` names a bonus's kind (ui/format.ts modifierLabel), kept out of here as UI wording.
 */
export function groupTitles(titles: TitleDef[], by: 'rarity' | 'effect', effect: (id: string) => string): { label: string; titles: TitleDef[] }[] {
  const rank = (id: string) => TITLE_TIER_NAMES.findIndex(([t]) => t === titleTier(id));
  const byName = (a: TitleDef, b: TitleDef) => a.names[0].localeCompare(b.names[0]);
  if (by === 'rarity') {
    return TITLE_TIER_NAMES.map(([tier, label]) => ({
      label,
      titles: titles.filter((t) => titleTier(t.id) === tier).sort((a, b) => effect(a.id).localeCompare(effect(b.id)) || byName(a, b)),
    })).filter((g) => g.titles.length > 0);
  }
  const labels = [...new Set(titles.map((t) => effect(t.id)))].sort((a, b) => a.localeCompare(b));
  return labels.map((label) => ({ label, titles: titles.filter((t) => effect(t.id) === label).sort((a, b) => rank(a.id) - rank(b.id) || byName(a, b)) }));
}

/**
 * Of titles that give the same kind of bonus, only those that give the most of it (hentaiko, 2026-11-20:
 * the lesser ones of each effect crowd the list). `keep` stays whatever it gives: the one you wear.
 */
export function strongestTitles(titles: TitleDef[], effect: (id: string) => string, keep: string | null = null): TitleDef[] {
  const size = (id: string) => titleBonus(id)?.value ?? 0;
  const best = new Map<string, number>();
  for (const t of titles) best.set(effect(t.id), Math.max(best.get(effect(t.id)) ?? 0, size(t.id)));
  return titles.filter((t) => t.id === keep || size(t.id) >= (best.get(effect(t.id)) ?? 0));
}
