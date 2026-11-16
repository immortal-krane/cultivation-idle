import type { PathId } from '../data/types';

/**
 * How each path's blows look (roadmap stage 43, release 2): the mark its blow leaves on the foe, and
 * how you move to strike. Drawn by the game in CSS (layout.css, .look-* and .self-strike.*), no art.
 */
export const PATH_LOOK: Record<PathId, { mark: string; motion: string }> = {
  jian: { mark: 'arc', motion: 'cut' },
  dao: { mark: 'cleave', motion: 'heavy' },
  qiang: { mark: 'thrust', motion: 'thrust' },
  gun: { mark: 'sweep', motion: 'spin' },
  bian: { mark: 'lash', motion: 'flick' },
  shan: { mark: 'gust', motion: 'sweep' },
  quan: { mark: 'shock', motion: 'drive' },
  gong: { mark: 'arrow', motion: 'loose' },
  kuilei: { mark: 'strings', motion: 'gesture' },
  hua: { mark: 'ink', motion: 'brush' },
  shu: { mark: 'stamp', motion: 'dip' },
  soul: { mark: 'ripple', motion: 'cast' },
  spell: { mark: 'orb', motion: 'cast' },
  poison: { mark: 'venom', motion: 'cast' },
  formation: { mark: 'array', motion: 'cast' },
};

/** The calligrapher's words, stamped on the foe in turn: break, bind, seal, sever. */
export const STAMPS = ['破', '缚', '封', '断'];
