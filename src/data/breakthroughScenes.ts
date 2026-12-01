// The breakthrough scene (roadmap stage 59, release 2): five beats you meet in time, drawn from what
// the realm you break into means. Our own words. Never needed: the attempt without a scene is today's.

export interface SceneTheme {
  /** What the scene is, as a heading: "Opening the meridians". */
  title: string;
  /** One line before the first beat. */
  intro: string;
  /** The five beats, in order: what each press does. */
  beats: [string, string, string, string, string];
  /** Said after a clean scene, and after a rough one. */
  clean: string;
  rough: string;
}

/** By the index of the realm broken into. Realms past those named take their family's theme below. */
const BY_TARGET: Record<number, SceneTheme> = {
  1: {
    title: 'Opening the meridians',
    intro: 'Qi waits at the gate of each channel. Press as it gathers, and the channel opens.',
    beats: ['The Lung channel', 'The Heart channel', 'The Liver channel', 'The Spleen channel', 'The Kidney channel'],
    clean: 'Five channels open in one breath, and the qi runs clean through all of them.',
    rough: 'The channels open, a little ragged at the edges.',
  },
  2: {
    title: 'Raising the pillars',
    intro: 'Liquid qi settles into the foundation. Set each pillar as the qi beneath it firms.',
    beats: ['The first pillar', 'The second pillar', 'The third pillar', 'The fourth pillar', 'The roof beam'],
    clean: 'Four pillars stand true and the beam sits level across them.',
    rough: 'The pillars stand, though not all of them plumb.',
  },
  3: {
    title: 'Packing the core',
    intro: 'The foundation folds in on itself. Press as each layer tightens, and pack it down.',
    beats: ['The outer shell', 'The second layer', 'The third layer', 'The heart of it', 'The seal'],
    clean: 'The core closes round and hard, with no seam to it.',
    rough: 'The core closes, with a seam or two left in it.',
  },
  4: {
    title: 'Gathering the soul',
    intro: 'The core cracks and something scattered stirs inside. Call each part home as it turns toward you.',
    beats: ['The eyes', 'The breath', 'The hands', 'The name', 'The waking'],
    clean: 'Every scattered part comes home, and the small one opens its eyes whole.',
    rough: 'Most of it comes home; the small one wakes a little unsure.',
  },
  5: {
    title: 'Severing the threads',
    intro: 'Threads tie the soul to the world. Cut each one as it pulls tight.',
    beats: ['The thread of hunger', 'The thread of fear', 'The thread of pride', 'The thread of longing', 'The last thread'],
    clean: 'Five threads part cleanly and the soul stands on its own.',
    rough: 'The threads part, one of them with a ragged end.',
  },
  6: {
    title: 'Refining the void',
    intro: 'Emptiness presses in. Breathe it in as it comes, and make it yours.',
    beats: ['The first breath of nothing', 'The second', 'The third', 'The fourth', 'The stillness after'],
    clean: 'The void settles in you as calm as still water.',
    rough: 'The void settles, though it still stirs at the edges.',
  },
  7: {
    title: 'Joining body and qi',
    intro: 'Flesh and qi are two rivers. Press as they meet, and make them one.',
    beats: ['The bones', 'The blood', 'The breath', 'The skin', 'The whole'],
    clean: 'Body and qi run as one river with no line between them.',
    rough: 'They run together, with an eddy where they met.',
  },
  8: {
    title: 'The great ascension',
    intro: 'The world lets go of you a step at a time. Take each step as it opens.',
    beats: ['The first step up', 'The clouds', 'The wind above them', 'The last of the sky', 'The threshold'],
    clean: 'You rise as if the world had always meant to set you down there.',
    rough: 'You rise, though the world held on a moment too long.',
  },
};

/** The immortal realms, Earth Immortal to Dao Ancestor. */
const IMMORTAL: SceneTheme = {
  title: 'Touching heaven',
  intro: 'Heaven’s law runs past you like a current. Take hold of each strand as it passes.',
  beats: ['The law of earth', 'The law of sky', 'The law of time', 'The law of self', 'The law beneath them all'],
  clean: 'Each strand of law takes your hand, and heaven makes room for you.',
  rough: 'Heaven makes room for you, grudgingly.',
};

/** Past Dao Ancestor, where the realms are about making and unmaking worlds. */
const BEYOND: SceneTheme = {
  title: 'Holding a world',
  intro: 'A world turns in your hands, too large to hold. Close your grip as each part comes round.',
  beats: ['Its sky', 'Its seas', 'Its ages', 'Its people', 'Its ending'],
  clean: 'The whole of it settles in your hands, and stays.',
  rough: 'It settles in your hands, though a part of it slips.',
};

export const SCENE_BEATS = 5;

export function sceneTheme(target: number): SceneTheme {
  return BY_TARGET[target] ?? (target <= 17 ? IMMORTAL : BEYOND);
}
