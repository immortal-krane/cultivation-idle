import { PATHS } from '../../data/combat';
import { DAO_ORDER, DAOS } from '../../data/daos';
import { GU_LIST } from '../../data/gu';
import { REGION_MAP } from '../../data/map';
import { ELEMENT_INFO } from '../../data/roots';

// The generated art, resolved to URLs by Vite.
//
// Everything under src/assets/art/ is written by `npm run art` from the masters in art/ and is
// never hand-edited. Importing through Vite rather than referencing /art/... is deliberate: Vite
// rewrites these for whatever base the build uses, and the itch build is served from a
// subdirectory where an absolute path would quietly 404.

const icons = import.meta.glob('../../assets/art/icons/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const regions = import.meta.glob('../../assets/art/regions/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
// The itch build carries only the first hundred portraits (vite.config.ts, itchArtCap): the rest come
// back undefined and are dropped here, so those monsters keep their emoji.
const monsters = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/art/monsters/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string | undefined>).filter(([, url]) => url),
) as Record<string, string>;
const scenes = import.meta.glob('../../assets/art/scenes/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const world = import.meta.glob('../../assets/art/world/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const sects = import.meta.glob('../../assets/art/sects/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const portraits = import.meta.glob('../../assets/art/portraits/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const loading = import.meta.glob('../../assets/art/loading/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const meetings = import.meta.glob('../../assets/art/meetings/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const moments = import.meta.glob('../../assets/art/moments/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const battlegrounds = import.meta.glob('../../assets/art/battlegrounds/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const story = import.meta.glob('../../assets/art/story/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const towns = import.meta.glob('../../assets/art/towns/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const bodyRoad = import.meta.glob('../../assets/art/body-road/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const cultivators = import.meta.glob('../../assets/art/cultivators/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** The story's scenes painted for the loading scroll (art/loading/), any names; none until painted. */
export const loadingPaintings = (): string[] => Object.values(loading);

function byName(map: Record<string, string>, name: string): string | undefined {
  const hit = Object.entries(map).find(([path]) => path.endsWith(`/${name}.webp`));
  return hit?.[1];
}

/** The scene of first meeting one of the cast (art/meetings/), behind the talk sheet. */
export const meetingArt = (castId: string) => byName(meetings, castId);
/** An opportunity's scene (art/moments/), a band across the top of its card. */
export const momentArt = (opportunityId: string) => byName(moments, MOMENT_STAND_INS[opportunityId] ?? opportunityId);
/**
 * An encounter without its own painting that another one fits (reviewed 2026-11-25): a partner's
 * breakthrough is the same churning qi over a peak as a rival's. The rest of the companion
 * encounters keep the scene of meeting that companion (OpportunitiesPage) until they are painted.
 */
const MOMENT_STAND_INS: Record<string, string> = { partnerBreakthrough: 'rivalBreakthrough' };
/** Where a region's fights happen (art/battlegrounds/), a band across the top of the fight. */
export const battlegroundArt = (regionId: string) => byName(battlegrounds, regionId);
/** A moment of the story (art/story/<beatId>), filling the screen behind its words. */
/**
 * A moment of the story as a painting: `art/story/<beat>.png`, or, where the cultivator is in the
 * picture, `<beat>-male.png` and `<beat>-female.png`, so a man is not shown as a girl (an audit,
 * 2026-11-19: the burned village's "Ash"). The plain one stands in until a version is painted.
 */
export const storyArt = (beatId: string, gender?: 'male' | 'female' | null) => (gender ? byName(story, `${beatId}-${gender}`) : undefined) ?? byName(story, beatId);
/**
 * The seated cultivator of each cultivation (art/cultivators/<qi|body|soul>): Cultivation, the Body
 * Road and Soul pages, drawn over in seatedPoint.ts's frame. Undefined until painted, as every other.
 */
export const cultivatorArt = (kind: 'qi' | 'body' | 'soul') => byName(cultivators, kind);
/** A Body Road trial (art/body-road/trial-<realm>), behind its dialog; none until painted. */
export const trialArt = (realm: number) => byName(bodyRoad, `trial-${realm}`);
/** The Body Road's band (art/body-road/header), across the top of its tab. */
export const bodyRoadHeaderArt = () => byName(bodyRoad, 'header');
/** A kind of town as a painting (art/towns/<village|town|city>), its venues lettered on it (data/townView.ts). */
export const townArt = (tier: string) => byName(towns, tier);

/** Undefined until the art exists, so every caller falls back to its emoji on its own. */
/**
 * A path's icon.
 *
 * The art was drawn before the martial paths and the weapon styles became one thing, so the seven
 * martial paths are named "style-jian" and the four others "path-soul". Both spellings are tried
 * rather than renaming the masters, because the file that exists is the one the artist made and the
 * lookup is the cheap side of the problem. `art/icons/path-sword` and `path-body` are superseded by
 * `style-jian` and `style-quan`, which draw the weapon rather than an abstract mark.
 */
export const pathArt = (id: string) => byName(icons, `path-${id}`) ?? byName(icons, `style-${id}`);
export const elementArt = (id: string) => byName(icons, `el-${id}`);
export const regionArt = (id: string) => byName(regions, id);

/**
 * A monster's portrait, named for its data id: `art/monsters/moonshadowWolfKing.png`.
 *
 * There are 148 monsters and each portrait is made by hand, so they arrive a few at a time — the
 * bosses first. Until a given one exists, the card shows the emoji it always had. See
 * art/MONSTER-PROMPTS.txt, which `npm run prompts` writes from the monster data.
 */
export const monsterArt = (id: string) => byName(monsters, MONSTER_ART_ALIASES[id] ?? id);

/**
 * Portraits whose file is named differently from the monster id. The master is kept exactly as it
 * came back (see art/README.md: a script is fixed to match a file, never the other way round), so
 * the difference is recorded here, in one place, where a test can see it.
 */
export const MONSTER_ART_ALIASES: Record<string, string> = {
  // Empty. The one alias there was (an American spelling of theEmperorSFavourite) went when the
  // master was renamed to match; content.test.ts noticed the file it pointed at had gone.
};

/** A named character's painted portrait, by the character's id. */
export const portraitArt = (id: string) => byName(portraits, id);

/** The player's own painted portrait, one per gender: art/portraits/player-male.png and player-female.png. */
export const playerPortraitId = (gender: 'male' | 'female') => `player-${gender}`;

/** Every portrait that has been added, by file name. Exported so a test can catch a misnamed file. */
export const portraitArtIds = () => Object.keys(portraits).map((path) => path.slice(path.lastIndexOf('/') + 1, -'.webp'.length));

/** Every monster portrait that has been added, by id. Exported so a test can catch a misnamed file. */
export const monsterArtIds = () =>
  Object.keys(monsters).map((path) => path.slice(path.lastIndexOf('/') + 1, -'.webp'.length));

/** A page illustration: `cultivation`, `meridians`. */
export const sceneArt = (name: string) => byName(scenes, name);

/** The painted world map, if one has been made. The map draws itself without it. */
export const worldMapArt = () => byName(world, 'world-map');

/** The painted Upper Lands, if made. The upper map draws itself without it. */
export const upperMapArt = () => byName(world, 'upper-map');

/** The painted world below. Its map is shown only once it is painted. */
export const belowMapArt = () => byName(world, 'below-map');
export const beyondMapArt = () => byName(world, 'beyond-map');

/** A sect's painted emblem, by the sect's id, if one has been made. */
export const sectArt = (id: string) => byName(sects, id);

/** Every sect emblem that has been added. Exported so a test can catch a misnamed file. */
export const sectArtIds = () => Object.keys(sects).map((path) => path.slice(path.lastIndexOf('/') + 1, -'.webp'.length));

/**
 * A Dao's icon.
 *
 * Six of the eight Daos are elements and already have art. The Dao of the Sword and the Dao of
 * Strength do not, so they borrow the straight sword and the fist — the two drawings that already
 * mean exactly those things. The Whip and the Fan (stage 42) borrow their paths' drawings until the
 * owner paints their own. A dedicated `dao-<id>` file wins over both if one is ever made.
 */
const DAO_BORROWS: Record<string, string> = { sword: 'style-jian', strength: 'style-quan', whip: 'style-bian', fan: 'style-shan' };

export const daoArt = (id: string) =>
  byName(icons, `dao-${id}`) ??
  byName(icons, `el-${id}`) ??
  (DAO_BORROWS[id] ? byName(icons, DAO_BORROWS[id]) : undefined);

/**
 * Gu art is named for the creature rather than for the data id ("gu-cicada", not
 * "springAutumnCicada"), because the artwork is of a cicada. The mapping is spelled out here so a
 * renamed file fails loudly in one place instead of silently showing an emoji forever.
 */
const GU_ART: Record<string, string> = {
  moonlightGu: 'gu-moonlight',
  liquorwormGu: 'gu-liquorworm',
  ironskinGu: 'gu-ironskin',
  huntingGu: 'gu-hunting',
  springAutumnCicada: 'gu-cicada',
  myriadVenomGu: 'gu-venom',
  stoneApertureGu: 'gu-stone',
  fateGu: 'gu-fate',
};

export const guArt = (defId: string) => {
  const name = GU_ART[defId];
  return name ? byName(icons, name) : undefined;
};

/**
 * Every Gu of ranks 1 to 5 has an entry above. Exported so a test can prove it. The Immortal Gu
 * (ranks 6 to 9, the Gu pass) wait for the owner's brush (art/icons/gu-<name>.png) and show their
 * emoji until then.
 */
export const guArtCoverage = () => GU_LIST.filter((g) => g.rank <= 5).map((g) => g.id).filter((id) => !GU_ART[id]);
export const guAwaitingArt = () => GU_LIST.filter((g) => g.rank > 5).map((g) => g.id).filter((id) => !GU_ART[id]);

/**
 * Ids the art cannot resolve. Exported so a test can prove there are none: renaming a path once
 * already broke every path icon silently, because a missing icon falls back to its emoji and looks
 * merely plain rather than broken.
 */
/**
 * The paths of roadmap stage 41 wait on the owner's brush (art/icons/path-<id>.png, art/OTHER-ART-PROMPTS.txt)
 * and show their emoji until then; every path before them is held to having its icon.
 */
const PATHS_AWAITING_ART = new Set(['gong', 'kuilei', 'hua', 'shu']);

export const artCoverage = () => ({
  paths: Object.keys(PATHS).filter((id) => !pathArt(id) && !PATHS_AWAITING_ART.has(id)),
  pathsAwaitingArt: Object.keys(PATHS).filter((id) => !pathArt(id) && PATHS_AWAITING_ART.has(id)),
  // Of the eighty-four Daos (data/daos.ts), the eight that came first are held to having their art;
  // the rest wait on the owner's icons (art/icons/dao-<id>.png) and show their emoji until then.
  daos: DAO_ORDER.filter((id) => !daoArt(id)),
  daosAwaitingArt: Object.keys(DAOS).filter((id) => !daoArt(id)),
  elements: Object.keys(ELEMENT_INFO).filter((id) => !elementArt(id)),
  // The eight regions that came first are held to having their painting; the eight painted onto the
  // big map later (2026-10-23) wait on the owner's (art/regions/<id>.png) and open plain until then.
  regions: REGION_MAP.slice(0, 8).map((r) => r.id).filter((id) => !regionArt(id)),
  regionsAwaitingArt: REGION_MAP.slice(8).map((r) => r.id).filter((id) => !regionArt(id)),
  gu: guArtCoverage(),
  guAwaitingArt: guAwaitingArt(),
});

// ── The redesign's art (docs/SPEC.md ("The redesign")) ─────────────────────────────────────────────────────

const ui = import.meta.glob('../../assets/art/ui/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const headers = import.meta.glob('../../assets/art/headers/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const skills = import.meta.glob('../../assets/art/skills/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const techniques = import.meta.glob('../../assets/art/techniques/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const fileName = (path: string) => path.slice(path.lastIndexOf('/') + 1, -'.webp'.length);

/** A piece of the interface kit (art/OTHER-ART-PROMPTS.txt), by its file name: `panel-frame`, `seal`. */
export const uiArt = (name: string) => byName(ui, name);

/** Every kit piece that has been added. */
export const uiArtIds = () => Object.keys(ui).map(fileName);

/**
 * The painting across the top of a page, by the page's key (App's `pageKey`): `world`, or
 * `skill:alchemy` for a profession, whose file is `skill-alchemy`.
 */
export const headerArt = (pageKey: string) => byName(headers, pageKey.replace(/^skill:/, 'skill-'));

/**
 * How high each header painting's subject sits, for its shallow band (PageHeader, .page-banner-art).
 * The band shows about a fifth of a 3:2 painting's height on a wide screen, so a centred crop
 * missed the duel on Combat, the ring on the Storage Ring and the axe in its stump (reviewed
 * 2026-11-25, all 37). Not listed: 45%, where most of them stand.
 */
const HEADER_FOCUS: Record<string, string> = {
  combat: '22%',
  bank: '28%',
  dao: '32%',
  meridians: '38%',
  achievements: '52%',
  character: '55%',
  settings: '60%',
  gu: '55%',
  legacy: '55%',
  techniques: '58%',
  treasures: '60%',
  'skill-talismans': '55%',
  'skill-farming': '55%',
  'skill-woodcutting': '68%',
};
export const headerFocus = (pageKey: string) => `60% ${HEADER_FOCUS[pageKey.replace(/^skill:/, 'skill-')] ?? '45%'}`;

/** Every header painting that has been added, by file name. */
export const headerArtIds = () => Object.keys(headers).map(fileName);

/** A profession's painted icon (art/OTHER-ART-PROMPTS.txt), by skill id. The line glyph stands in. */
export const skillArt = (id: string) => byName(skills, id);

/** A technique's painted icon, by technique id. Its path's icon stands in. */
export const techniqueArt = (id: string) => byName(techniques, id);

/**
 * Hands the kit to the stylesheet: `--ui-panel-frame: url(...)` on <html> for every piece that
 * exists, and a `has-ui-panel-frame` class beside it for the few rules that change layout when the
 * piece is there. The stylesheet draws its own stand-in for any piece that is not (a CSS gradient,
 * a hairline), so a missing file costs looks, never function.
 *
 * Custom properties rather than url()s in the stylesheet, because a url() to a file that has not
 * been made yet fails the whole build.
 */
export function applyUiArt(root: HTMLElement = document.documentElement) {
  for (const [path, url] of Object.entries(ui)) {
    const name = fileName(path);
    root.style.setProperty(`--ui-${name}`, `url("${url}")`);
    root.classList.add(`has-ui-${name}`);
  }
}

const soulRoad = import.meta.glob('../../assets/art/soul-road/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
/**
 * The Sea of Consciousness as the soul has made it (art/soul-road/sea-<stage>): the reflection
 * startled awake (Awakened Soul), the lamp lit over the water (Soul Lamp), the reflection walking
 * out in daylight (Yang Spirit). Each painting holds until the next; none before Awakened Soul.
 */
export const SEA_PAINTINGS: { fromRank: number; name: string; focus: string }[] = [
  // focus: how high its subject sits, for the page header's shallow band (as HEADER_FOCUS): a
  // centred crop cut the walker off at the neck.
  { fromRank: 9, name: 'sea-yang', focus: '3%' },
  { fromRank: 6, name: 'sea-lamp', focus: '16%' },
  { fromRank: 4, name: 'sea-awakened', focus: '60%' },
];
export const seaArt = (soulRank: number) => {
  const at = SEA_PAINTINGS.find((p) => soulRank >= p.fromRank);
  return at ? byName(soulRoad, at.name) : undefined;
};
export const seaFocus = (soulRank: number) => SEA_PAINTINGS.find((p) => soulRank >= p.fromRank)?.focus;
