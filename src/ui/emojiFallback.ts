import { ACHIEVEMENTS } from '../data/achievements';
import { MONSTERS, PATHS } from '../data/combat';
import { ROOMS } from '../data/abode';
import { RIVALS } from '../data/rivals';
import { DAOS } from '../data/daos';
import { CROPS } from '../data/farming';
import { ITEMS } from '../data/items';
import { PUPPETS } from '../data/puppets';
import { SKILL_ACTIONS, SKILLS } from '../data/skills';

/**
 * Emoji newer than Emoji 12 (2019), each with an older one that says nearly the same.
 *
 * Older Windows 10 and older phones have no picture for these and draw nothing: an Earth Marrow Root
 * (🪵) showed as an empty square in a player's storage ring (2026-11-14). Where the device cannot
 * draw one, the older emoji stands in. Where it can, nothing changes.
 */
export const OLDER_EMOJI: Record<string, string> = {
  '🪨': '⛰️', '🪷': '🌸', '🪢': '➰', '🪵': '🌲', '🪶': '🍃', '🪞': '🔮', '🫧': '💧', '🪱': '🐛',
  '🪭': '🎐', '🪡': '📍', '🫀': '❤️', '🫙': '🏺', '🫚': '🥕', '🪽': '🕊️', '🪖': '⛑️', '🪬': '🧿',
  '🪙': '💰', '🪆': '🧵', '🫖': '🍵', '🪜': '🧗', '🪻': '💐', '🫗': '🥛', '🩵': '💙', '🥷': '👤',
  '🫳': '✋', '🪸': '🐚', '🦣': '🐘', '🪣': '🧺', '🫕': '🍲', '🪟': '🖼️', '🪴': '🌱', '🪿': '🦢',
  '🪲': '🐞', '🪮': '✨', '🩴': '👡', '🪄': '✨', '🪦': '⚰️', '🫁': '💨',
};

/** Whether this browser draws the emoji, rather than an empty box or nothing. */
function canDraw(ctx: CanvasRenderingContext2D, emoji: string): boolean {
  const paint = (text: string) => {
    ctx.clearRect(0, 0, 24, 24);
    ctx.fillText(text, 0, 0);
    return ctx.getImageData(0, 0, 24, 24).data;
  };
  const drawn = paint(emoji);
  if (!drawn.some((v, i) => i % 4 === 3 && v > 0)) return false;
  // A codepoint no font has: whatever the browser draws for "missing".
  const missing = paint('\u{10FFFD}');
  return drawn.some((v, i) => v !== missing[i]);
}

/** Which of the newer emoji this device cannot draw, each mapped to its stand-in. */
export function undrawableEmoji(): Map<string, string> {
  const out = new Map<string, string>();
  if (typeof document === 'undefined') return out;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 24;
    ctx = canvas.getContext('2d', { willReadFrequently: true });
  } catch {
    return out;
  }
  if (!ctx) return out;
  ctx.textBaseline = 'top';
  ctx.font = '20px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
  for (const [emoji, older] of Object.entries(OLDER_EMOJI)) {
    try {
      if (!canDraw(ctx, emoji)) out.set(emoji, older);
    } catch {
      // A canvas that will not be read (a privacy setting): leave the emoji as it is.
      return new Map();
    }
  }
  return out;
}

/** Put the stand-ins into an icon wherever the device cannot draw what is there. */
export function withDrawable(icon: string, swap: Map<string, string>): string {
  let out = icon;
  for (const [emoji, older] of swap) if (out.includes(emoji)) out = out.split(emoji).join(older);
  return out;
}

/**
 * Keep everything written under `root` drawable, now and as the page changes: any text holding an
 * emoji this device cannot draw has the stand-in put in its place. Returns how to stop.
 *
 * The lists below reach the icons kept in the main tables, but an icon also lives in a graded copy
 * of a puppet, a legacy node, a line of the Chronicle or the page's own markup, and each of those
 * was found one report at a time: a Masterwork Heavenly General Puppet's helmet and the Legacy
 * page's Body Remembered were blank in Chrome on Windows (Adorian, 2026-11-27). This catches the
 * rest where they are drawn. It runs only on a device that is missing some of them.
 */
export function keepDrawable(root: Node, swap: Map<string, string>): () => void {
  if (!swap.size || typeof MutationObserver === 'undefined') return () => {};
  const any = new RegExp([...swap.keys()].join('|'), 'u');
  const fixText = (node: Node) => {
    const text = node.nodeValue;
    if (text && any.test(text)) node.nodeValue = withDrawable(text, swap);
  };
  const fix = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) fixText(node);
    else if (node.nodeType === Node.ELEMENT_NODE) {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      for (let text = walker.nextNode(); text; text = walker.nextNode()) fixText(text);
    }
  };
  fix(root);
  // A stand-in holds none of the emoji looked for, so putting one in never asks for another pass.
  const watcher = new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'characterData') fixText(change.target);
      else change.addedNodes.forEach(fix);
    }
  });
  watcher.observe(root, { childList: true, subtree: true, characterData: true });
  return () => watcher.disconnect();
}

/** Once, before the game draws: every icon in the main lists becomes one this device can draw. */
export function applyEmojiFallback(): void {
  const swap = undrawableEmoji();
  if (!swap.size) return;
  if (document.body) keepDrawable(document.body, swap);
  const lists: Iterable<{ icon?: string }>[] = [
    Object.values(ITEMS),
    Object.values(SKILL_ACTIONS),
    CROPS,
    Object.values(DAOS),
    Object.values(MONSTERS),
    ACHIEVEMENTS,
    PUPPETS,
    // The paths too: the puppeteer's doll was blank on the Paths page and the belt in Chrome on Windows (2026-11-18).
    Object.values(PATHS),
    Object.values(SKILLS),
    RIVALS,
    ROOMS,
  ];
  for (const list of lists) {
    for (const def of list) {
      if (typeof def.icon === 'string') def.icon = withDrawable(def.icon, swap);
    }
  }
}
