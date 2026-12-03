import { TECHNIQUES } from '../../data/combat';
import { contributions, CREATED_ART_COST, CREATED_ART_MAX, CREATED_ART_REALM, createdArtId, parseCreatedArt, tradeSays, type ArtTrade } from '../../data/createdArts';
import { DAO_LEVEL_NAMES, DAOS, MAX_DAO_LEVEL, type DaoId } from '../../data/daos';
import { ITEMS } from '../../data/items';
import { realmTitle } from '../../data/realms';
import type { TechniqueDef } from '../../data/types';
import type { GameContext, GameState } from '../state';
import { daoLevel } from './dao';
import { itemCount, removeItem } from './inventory';

// Arts of your own making, from two mastered Daos (players, 2026-11-21; data/createdArts.ts).

/** The arts you have made this life. */
export function createdArts(state: GameState): string[] {
  return state.player.learnedTechniques.filter((id) => !!parseCreatedArt(id));
}

/** Why this pair cannot be made into an art now, or null. */
export function createArtBlocker(state: GameState, a: DaoId, b: DaoId, trade: ArtTrade | null = null): string | null {
  if (state.player.realm < CREATED_ART_REALM) return `Opens at ${realmTitle(CREATED_ART_REALM)}.`;
  if (a === b) return 'Two different Daos.';
  const short = [a, b].filter((d) => daoLevel(state, d) < MAX_DAO_LEVEL);
  if (short.length) return `Needs ${short.map((d) => DAOS[d].name).join(' and ')} at ${DAO_LEVEL_NAMES[MAX_DAO_LEVEL]}.`;
  const id = createdArtId(state.player.activePath, a, b, trade);
  if (state.player.learnedTechniques.includes(id)) return 'You have made this art already.';
  if (createdArts(state).length >= CREATED_ART_MAX) return `You hold ${CREATED_ART_MAX} arts of your own already this life.`;
  if (itemCount(state, CREATED_ART_COST.itemId) < CREATED_ART_COST.qty) return `Needs ${CREATED_ART_COST.qty} ${ITEMS[CREATED_ART_COST.itemId]?.name}.`;
  return null;
}

/** The finished art, before it is made: its numbers and what each Dao gave it. */
export function previewArt(state: GameState, a: DaoId, b: DaoId, trade: ArtTrade | null = null): { def: TechniqueDef | undefined; says: string[]; blocked: string | null } {
  const def = TECHNIQUES[createdArtId(state.player.activePath, a, b, trade)];
  return {
    def,
    says: [...contributions(a, b, (d) => DAOS[d]?.name ?? d, (d) => DAOS[d]?.perLevel[0]), ...tradeSays(trade)],
    blocked: createArtBlocker(state, a, b, trade) ?? (def ? null : 'Your path has no art to build on.'),
  };
}

/** Make the art: it is learned at once, for your martial path, and can be put on your belt of arts. */
export function createArt(g: GameContext, a: DaoId, b: DaoId, trade: ArtTrade | null = null): string | null {
  const s = g.state;
  const p = previewArt(s, a, b, trade);
  if (p.blocked || !p.def) return null;
  removeItem(s, CREATED_ART_COST.itemId, CREATED_ART_COST.qty);
  s.player.learnedTechniques.push(p.def.id);
  g.log(`✨ From the ${DAOS[a].name} and the ${DAOS[b].name}, an art of your own: ${p.def.name}.`, 'realm');
  g.invalidate();
  return p.def.id;
}

/** At Dao Ancestor, your own Dao may carry a name you give it (players, 2026-11-21). */
export function nameOwnDao(g: GameContext, name: string): boolean {
  const s = g.state;
  const clean = name.replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 40);
  if (!s.uniqueDao.id || s.player.realm < CREATED_ART_REALM || clean.length < 2) return false;
  s.uniqueDao.name = clean;
  g.log(`Your Dao has a name of your giving: ${clean}.`, 'realm');
  return true;
}
