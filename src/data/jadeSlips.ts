import type { ItemDef, TechniqueDef } from './types';

// Jade slips (roadmap stage 61, Later). An art you have Perfected can be written into a jade slip
// that carries your name. Reading it teaches the art, with a head start on its first mastery tier,
// never your mastery itself (the recommended answer to "what a slip passes on"). A slip is an item,
// so it can be sold, kept in the clan vault or given. Its id holds everything:
// `jadeslip:<art id>|<maker>`, so nothing new is saved.

export const SLIP_PREFIX = 'jadeslip:';
/** The mastery tier an art must reach before it can be written (Perfection). */
export const SLIP_TIER = 3;
export const SLIP_COST: { itemId: string; qty: number }[] = [
  { itemId: 'spirit_jade', qty: 3 },
  { itemId: 'spirit_ink', qty: 2 },
];
/** Casts of a head start a reader gets: half of the first mastery tier. */
export const SLIP_HEAD_START = 20;

/** A maker's name, kept to letters, digits, spaces and apostrophes. */
export function cleanMaker(name: string): string {
  return name.replace(/[^\p{L}\p{N} '’-]/gu, '').trim().slice(0, 32) || 'a nameless cultivator';
}

export function slipId(artId: string, maker: string): string {
  return `${SLIP_PREFIX}${artId}|${cleanMaker(maker)}`;
}

export function parseSlip(id: string): { art: string; maker: string } | null {
  if (!id.startsWith(SLIP_PREFIX)) return null;
  const rest = id.slice(SLIP_PREFIX.length);
  const bar = rest.lastIndexOf('|');
  if (bar <= 0) return null;
  return { art: rest.slice(0, bar), maker: rest.slice(bar + 1) };
}

export function buildSlip(id: string, art: (id: string) => TechniqueDef | undefined): ItemDef | undefined {
  const p = parseSlip(id);
  const t = p ? art(p.art) : undefined;
  if (!p || !t) return undefined;
  return {
    id,
    name: `Jade Slip: ${t.name}`,
    category: 'manual',
    icon: '🀄',
    sellPrice: Math.round(60 * 2 ** Math.min(30, t.realm ?? 0)),
    description: `${t.name}, written into jade by ${p.maker}. Reading it teaches the art, with a head start on its first mastery.`,
    teaches: { kind: 'technique', id: t.id },
  };
}
