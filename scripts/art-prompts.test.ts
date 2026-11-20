// Writes art/MONSTER-PROMPTS.txt, and the portrait, world and scene parts of art/OTHER-ART-PROMPTS.txt, from the game's data, so every
// portrait gets a prompt written from the same template and nothing is left to be typed by hand.
//
//   npm run prompts
//
// Skipped during the normal test run, the same way the balance report and the screenshot save are.
// It is a test only because vitest is what can import the TypeScript data directly.
//
// The order is the order to paint them in: every boss first — they are the fights a player
// remembers, and there are only 23 — then each region's ordinary monsters, lowest realm first, so
// the art a new player meets is the art that exists earliest.
import { BODY_REALMS } from '../src/data/bodyRoad';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MONSTERS, REGIONS } from '../src/data/combat';
import { COMPANIONS } from '../src/data/companions';
import { SECTS } from '../src/data/sects';
import { MAP_HEIGHT, MAP_WIDTH, REGION_LOOK, REGION_POS } from '../src/data/worldMap';
import { REALMS } from '../src/data/realms';
import { ELEMENT_INFO } from '../src/data/roots';
import type { MonsterDef } from '../src/data/types';
import { LOOKS } from './portrait-looks';
import { REGION_SCENES, SECT_EMBLEMS } from './world-looks';
import { BEYOND_POS, BEYOND_REGIONS } from '../src/data/beyondMap';
import { LOADING_SCENES } from './scene-looks';
import { OPPORTUNITIES } from '../src/data/opportunities';
import { RIVALS } from '../src/data/rivals';
import { ORIGINS, STORY_BEATS, type StoryBeat } from '../src/data/story';
import { writePromptFile, writePromptPart } from './prompt-files';
import { TOWN_LOOKS } from '../src/data/townView';

const RUN = import.meta.env.MODE === 'prompts';

/** What an element looks like, in the words an image model responds to. */
const ELEMENT_LOOK: Record<string, string> = {
  metal: 'silver-white and pale grey, edges like blades',
  wood: 'spring green, bark and leaves, vines',
  water: 'deep blue and teal, ripples and mist',
  fire: 'cinnabar red and orange, embers and flame tips',
  earth: 'ochre and stone grey, heavy and rooted',
};

/**
 * The style, set once at the top of the conversation.
 *
 * The first set of portraits were dark matte paintings, and at the size combat shows them (48-136px)
 * they read as dark squares with something in them. The player asked for the look of a game
 * bestiary — bold flat creatures that read at a glance, each on its own with no box — painted in
 * the game's ink-wash. So: an icon's shapes, an ink brush's line and wash. The background is
 * transparent, so the creature stands straight on the game's panel.
 */
const STYLE = `I am making monster art for a Chinese xianxia cultivation video game called Ascendant Dao.
I will ask for one monster per message, many of them, and every one must share the style below
exactly, so they look like one set.

THE STYLE: a flat game-icon crossed with Chinese ink-wash painting.
- The shapes of a game bestiary icon: one bold, simple, instantly readable silhouette, built
  from a few large flat shapes of colour. It must still read clearly when shrunk to 48 pixels.
- Drawn with a Chinese brush: a confident black ink outline that swells and thins like
  calligraphy, with slightly dry, broken edges in places.
- Shaded with ink wash instead of cel shading: one soft wash of a darker tone bleeding across
  each shape, a little rice-paper grain, and at most one small ink splash for weight.
- Colour: muted and harmonious, never neon or candy. Ink black, bone white #e4e0d4, jade
  #4fbf9f, aged gold #d8b44a and cinnabar red, plus the creature's own element colour.
- Character: stylised and a little charming, with chunky confident proportions - but still a
  monster, with menace to match its strength. Not chibi, not kawaii, not anime.
- The whole creature, centred, three-quarter view, filling about 80% of the frame, with light
  coming from the top left.

THE BACKGROUND: transparent. Nothing behind the creature at all - no scenery, no floor, no
circle, no frame, no border, no glow filling the corners. (If you cannot make it transparent,
use one flat, even colour, #1a2024, with nothing else on it.)

NEVER: text, letters, calligraphy, red seal stamps, signatures, watermarks, frames, borders,
photorealism, 3D rendering, glossy plastic highlights, Japanese motifs.

Confirm you understand and wait for my first monster.`;

function prompt(m: MonsterDef, region: string): string {
  const realm = REALMS[m.realm]?.name ?? '';
  const element = m.element ? `${ELEMENT_INFO[m.element].name}: ${ELEMENT_LOOK[m.element] ?? ''}` : 'no element: its own natural colours';
  const framing = m.boss
    ? 'A BOSS. Same style, but grander than any ordinary monster: more detail, gold accents, a swirl of ink and qi around it, filling more of the frame. Still one clear silhouette.'
    : 'An ordinary monster. Keep it simple: one clear pose, few details.';
  return [
    `"${m.name}", a monster from the ${region}.`,
    `What it is: ${m.description}`,
    `Colours - ${element}.`,
    `Strength: ${realm} realm. The higher the realm, the more otherworldly it looks.`,
    framing,
    'Square 1024x1024, same style as the others: flat icon shapes, ink-brush outline, ink-wash shading, transparent background.',
  ].join('\n');
}

describe.skipIf(!RUN)('monster prompts', () => {
  it('writes art/MONSTER-PROMPTS.txt', () => {
    const regionOf = new Map<string, string>();
    for (const r of REGIONS) for (const id of r.monsters) if (!regionOf.has(id)) regionOf.set(id, r.name);

    const all = Object.values(MONSTERS).filter((m) => regionOf.has(m.id));
    const bosses = all.filter((m) => m.boss).sort((a, b) => a.realm - b.realm || a.stage - b.stage);
    const rest = all.filter((m) => !m.boss).sort((a, b) => a.realm - b.realm || a.stage - b.stage);

    const out: string[] = [
      'ASCENDANT DAO - MONSTER PORTRAIT PROMPTS',
      '========================================',
      '',
      'Written by `npm run prompts` from the monster data. Do not edit by hand; edit the template',
      'in scripts/art-prompts.test.ts and run it again.',
      '',
      'HOW TO USE',
      '',
      '1. Start a NEW ChatGPT conversation and paste the STYLE block below on its own. Every',
      '   prompt after it goes into that SAME conversation, one per message.',
      '2. Check the first three look like one set. If a later one drifts - scenery creeping in, a',
      '   background, a glossy 3D look - paste the STYLE block again and ask for that one again.',
      '3. Download each as PNG and save it under the exact file name shown, into art/monsters/,',
      '   replacing the old painting if there is one. The name is the monster\'s id in the game',
      '   data, so it must match letter for letter, capitals included.',
      '4. Run `npm run art`. The game shows each portrait as soon as its file exists; until then it',
      '   shows the emoji it always had. You do not need to make all of them at once.',
      '',
      `There are ${bosses.length} bosses and ${rest.length} other monsters. Start with the bosses.`,
      '',
    ];

    out.push('', '='.repeat(79), 'STYLE - PASTE THIS FIRST, ON ITS OWN', '='.repeat(79), '', STYLE, '');

    const block = (title: string, list: MonsterDef[]) => {
      out.push('', '='.repeat(79), title, '='.repeat(79));
      for (const m of list) {
        out.push('', '-'.repeat(79), `SAVE AS: art/monsters/${m.id}.png`, '-'.repeat(79), '', prompt(m, regionOf.get(m.id)!));
      }
    };
    block(`PART 1 - THE ${bosses.length} BOSSES`, bosses);
    block(`PART 2 - EVERY OTHER MONSTER, WEAKEST FIRST`, rest);

    writePromptFile('art/MONSTER-PROMPTS.txt', out);
    expect(bosses.length + rest.length).toBe(all.length);
  });
});

/**
 * The cast and the meridian body, in the monsters' style.
 *
 * The same look as the monsters, so a companion's face and the thing they are fighting beside you
 * were plainly drawn by one hand. Portraits are busts on a transparent ground; the build finds the
 * head and crops to it (scripts/head-crop.mjs), so framing only has to be roughly right, but
 * nothing may rise above the head.
 *
 * The first brief said "icon" and "ink-wash" and got back a refined, realistic illustration: fine
 * hairline strands, true-to-life proportions, pale colour, a still pose (Lin Tian, 2026-09-26). The
 * monsters it was meant to match are animated - thick outlines, chunky simplified shapes, strong
 * colour, a pose with energy and a swirl of qi. So the brief now says what that means for a person,
 * names the illustration look as the thing to avoid, and asks for a monster to be attached as the
 * reference, which does more than any description.
 */
const PEOPLE_STYLE = `I am making character art for a Chinese xianxia cultivation video game called Ascendant Dao.
I will ask for one portrait per message, many of them. They must look like they come from the SAME
animated game as the monster art I have attached (or that you made earlier in this conversation):
the same hand, the same line, the same energy - just people instead of monsters.

THE STYLE: animated game character art, drawn with a Chinese ink brush.
- Like a character from an animated film or a stylised game, not a book illustration. Stylised
  proportions: a slightly larger head, strong simple features, big clear shapes.
- THICK, bold black ink outlines, the same weight as the monsters, swelling and thinning like
  calligraphy. Never thin, fine or sketchy lines.
- Hair drawn as a few big sculpted ink shapes with a clean highlight - never hundreds of fine
  individual strands.
- Faces simple and expressive: bold brows, clear eyes with a highlight, an expression you can read
  from across a room, pushed a little further than life.
- Lively: a pose with energy - a turn of the head, a gesture, sleeves and ribbons caught
  mid-movement, and a swirl of qi or ink in their own colour curling around the shoulders, the way
  the monsters have one.
- Colour: strong and confident, like the monsters - each person's own colour carries their robes
  clearly. Ink-wash shading and a little rice-paper grain, but never pale or washed out.
- Adults, dignified, Han-style robes, hair worn up or tied in the Chinese manner.

AVOID - this is the look I do NOT want: delicate manhua or webtoon illustration, fine hairline
linework, realistic anatomy and faces, pale washed-out colour, stiff still poses, a plain white or
empty-looking figure. If one comes out like that, it is wrong.

THE BACKGROUND: transparent. Nothing behind the figure at all - no scenery, no floor, no circle,
no frame, no border, no glow filling the corners. (If you cannot make it transparent, use one
flat, even colour, #1a2024, with nothing else on it.)

NEVER: text, letters, calligraphy, red seal stamps, signatures, watermarks, frames, borders,
3D rendering, glossy plastic highlights, Japanese motifs, chibi or kawaii.

These are invented characters in a fantasy setting, not real people. Confirm you understand and
wait for my first request.`;

const MERIDIAN_BODY = `The meridian body. Portrait, 1024x1536.
A full-length figure for a cultivation chart, in the same style: like a bronze acupuncture statue
of old China, made into our icon-and-ink look. A calm, sexless human figure with a smooth body in
pale bone-white and jade, simple loose trousers, bare arms and chest with no anatomical detail,
hair in a small topknot, eyes closed, serene.
POSE, exactly: standing straight, facing directly forward, perfectly symmetrical left to right.
Arms hanging down and held a little away from the sides, palms turned forward. Feet slightly
apart. Head to feet fills the height, with a small margin above the head and below the feet.
Do NOT draw any meridian lines, channels, dots or points on the body - the game draws those
itself on top. Transparent background.`;

/**
 * A person's colour, stronger than a monster's element wording. "Silver-white and pale grey" is fine
 * for a metal beast and is exactly how Lin Tian came out washed out, so every entry here names a
 * colour that can carry a robe.
 */
const PORTRAIT_COLOUR: Record<string, string> = {
  metal: 'bright polished steel and silver with aged-gold trim - crisp and bright, never pale',
  wood: 'rich jade and leaf green',
  water: 'deep azure and teal',
  fire: 'cinnabar red and ember orange',
  earth: 'ochre, amber and warm umber',
};

/**
 * The player. One portrait per gender for every player, whatever they are called and whatever they
 * chose, so it cannot lean on an element or a path: a young cultivator at the very start of the
 * road, in colours that belong to nobody else in the cast. Shown beside every monster in a fight.
 */
const PLAYER_PROMPT = (gender: 'male' | 'female') =>
  [
    `You - the player's own cultivator. ${gender === 'male' ? 'A young man' : 'A young woman'}, at the very start of the road to immortality.`,
    // The first female player came back as a near-copy of the male one, made just before it.
    gender === 'female'
      ? 'She must read as a woman at first glance: a woman’s face and build. She is a different person from the young man in the previous portrait - do not reuse his face or pose.'
      : 'He must read as a man at first glance: a man’s face and build.',
    'Plain but well-kept robes in bone white and jade green with a thin gold trim - a disciple’s robes, not a master’s - hair tied up simply. A look of quiet determination, and a little hunger: somebody who intends to go all the way. Light jade qi rising off one raised hand.',
    'This one is seen more than any other portrait in the game (beside every monster in every fight), so make the face clear and likeable, and keep the silhouette simple.',
    'Square 1024x1024, animated like the monsters: thick ink outline, bold simple shapes, strong colour, a lively pose. A bust - head and shoulders, three-quarter view facing slightly to the RIGHT (towards the monsters), the head near the top of the frame, nothing rising above the head. Transparent background.',
  ].join('\n');

function colourOf(element: string | null): string {
  return element ? `${ELEMENT_INFO[element as keyof typeof ELEMENT_INFO].name}: ${PORTRAIT_COLOUR[element] ?? ''}` : 'their own natural colours';
}

/**
 * Said outright, every time. Four stern warrior women (a saber, two spears, a beast tamer) came back
 * as men, and one soft-spoken man came back as a woman: the model drifts toward the face it drew
 * last in a long conversation, and "Woman." at the start of a description was not enough to hold it.
 */
function genderLine(gender: 'male' | 'female'): string {
  return gender === 'female'
    ? 'SHE IS A WOMAN and must read as one at first glance: a woman’s face, features and build - not a young man with long hair. A stern or warlike woman is still plainly a woman. Do not reuse the face from the portrait before this one.'
    : 'HE IS A MAN and must read as one at first glance: a man’s face, features and build. Do not reuse the face from the portrait before this one.';
}

function portraitPrompt(c: (typeof COMPANIONS)[number]): string {
  const their = c.gender === 'female' ? 'her' : 'his';
  return [
    `${c.name}, "${c.title}".`,
    genderLine(c.gender),
    LOOKS[c.id],
    `${their[0].toUpperCase()}${their.slice(1)} colour - ${colourOf(c.element)}.`,
    `Square 1024x1024, animated like the monsters: thick ink outline, bold simple shapes, strong colour, a lively pose with a swirl of qi in ${their} colour. A bust - head and shoulders, three-quarter view, the head near the top of the frame, nothing rising above the head. Transparent background.`,
  ].join('\n');
}

/**
 * What still needs making: portraits held back for being wrong (scripts/held-art.json, and only
 * while the held file is still the one there), and any with no file at all.
 */
function redoList(): string[] {
  const held = JSON.parse(readFileSync('scripts/held-art.json', 'utf8')).held as Record<string, { why: string; sha256: string }>;
  const out: string[] = [];
  for (const [path, { why, sha256 }] of Object.entries(held)) {
    const file = `art/${path}`;
    if (existsSync(file) && createHash('sha256').update(readFileSync(file)).digest('hex') === sha256) out.push(`- ${file} - ${why}`);
  }
  const ids = [...COMPANIONS.map((c) => c.id), 'player-male', 'player-female'];
  for (const id of ids) if (!existsSync(`art/portraits/${id}.png`)) out.push(`- art/portraits/${id}.png - not made yet`);
  return out;
}

describe('portrait looks', () => {
  // Always runs: a companion added without a written look would get no portrait prompt at all.
  it('describe every companion, and nobody else', () => {
    const ids = COMPANIONS.map((c) => c.id).sort();
    expect(Object.keys(LOOKS).sort()).toEqual(ids);
  });
});

describe.skipIf(!RUN)('portrait prompts', () => {
  it('writes the portrait part of art/OTHER-ART-PROMPTS.txt', () => {
    const rivals = COMPANIONS.filter((c) => c.kind === 'rival');
    const wanderers = COMPANIONS.filter((c) => c.kind !== 'rival');
    const rule = (ch: string) => ch.repeat(79);
    const out: string[] = [
      'ASCENDANT DAO - CHARACTER PORTRAITS AND THE MERIDIAN BODY',
      '=========================================================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the looks are in',
      'scripts/portrait-looks.ts and the template in scripts/art-prompts.test.ts.',
      '',
      'HOW TO USE',
      '',
      '1. Paste the STYLE block below on its own, WITH one of your finished monster images',
      '   attached (moonshadowWolfKing.png is a good one) as the style to match. A picture',
      '   holds the style far better than words. Best of all, use the conversation you made the',
      '   monsters in. Every prompt after it goes into that SAME conversation, one per message.',
      '   If a portrait still comes back looking like a fine, realistic illustration, reply',
      '   "Too realistic and too fine. Redraw it animated like the monsters: thick outlines,',
      '   bold simple shapes, stronger colour, more energy." and use the second try.',
      '2. Make them all in one sitting if you can. They are one cast, and a face made next week',
      '   is the one that will not match.',
      '3. Download each as PNG and save it under the exact file name shown, replacing the old',
      "   one if there is one. The name is the character's id in the game, letter for letter.",
      '4. Run `npm run art`. Portraits appear in the game straight away: the build crops each',
      '   one to the face by itself.',
      '5. The meridian body is ALREADY DONE and in the game. Skip Part 1 unless you want a new',
      '   one: every acupoint is measured onto it, so a new body needs Claude to re-measure it',
      '   (the game draws its own figure until then, so nothing breaks).',
      '6. Check each face against who it is before you save it. If a woman comes back looking',
      '   like a man (or a man like a woman), reply "She must be clearly a woman: a woman\'s face',
      '   and build. Redraw her." (or the same for him) and use the second try.',
      '',
      ...(() => {
        const redo = redoList();
        return redo.length
          ? ['REDO THESE FIRST', '', ...redo, '', 'The game shows its own drawn stand-in for each until a new file is saved over it.', '']
          : [];
      })(),
      `There is 1 meridian body and ${rivals.length + wanderers.length + 2} portraits: ${rivals.length} rivals, ${wanderers.length} wanderers, and you (one of each).`,
      '',
      '',
      rule('='),
      'STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      PEOPLE_STYLE,
      '',
      '',
      rule('='),
      'PART 1 - THE MERIDIAN BODY',
      rule('='),
      '',
      rule('-'),
      'ALREADY MADE - skip this unless you want to replace it (see step 5).',
      'SAVE AS: art/scenes/meridians.png',
      rule('-'),
      '',
      MERIDIAN_BODY,
    ];
    const block = (title: string, list: typeof COMPANIONS) => {
      out.push('', '', rule('='), title, rule('='));
      for (const c of list) out.push('', rule('-'), `SAVE AS: art/portraits/${c.id}.png`, rule('-'), '', portraitPrompt(c));
    };
    block(`PART 2 - THE ${rivals.length} RIVALS`, rivals);
    block(`PART 3 - THE ${wanderers.length} WANDERERS`, wanderers);
    out.push('', '', rule('='), 'PART 4 - YOU (the player, one of each)', rule('='));
    for (const gender of ['male', 'female'] as const) {
      out.push('', rule('-'), `SAVE AS: art/portraits/player-${gender}.png`, rule('-'), '', PLAYER_PROMPT(gender));
    }
    out.push(
      '',
      '',
      rule('='),
      'IF IT REFUSES OR SOFTENS ONE',
      rule('='),
      '',
      'Xue Wuhen, Hei Yao, Yan Hongluan and Du Zhanhun are the likeliest to be sanitised into',
      'something bland because of the words around them. If that happens, drop the adjective and',
      'describe the picture instead: "a still, composed man in dark crimson robes". The menace is',
      'meant to come from stillness, not from anything violent, so nothing is lost.',
    );
    writePromptPart('PORTRAIT', out);
    expect(rivals.length + wanderers.length).toBe(Object.keys(LOOKS).length);
  });
});

/**
 * The world in the monsters' style: the map, the eight regions, the six sect emblems and the
 * tribulation's storm. The same animated ink as the monsters and the cast, applied to places.
 *
 * The map is special. The game puts its dots, roads and labels on top of the painting at measured
 * points (src/data/worldMap.ts), so the prompt says where each region has to be, worked out from
 * those points; and the build does not ship a new map until the points have been measured onto it
 * (src/data/worldMapChart.json), the same way the meridian body is protected.
 */
const PLACES_STYLE = `I am making art for a Chinese xianxia cultivation video game called Ascendant Dao: its world map,
its regions, its sect emblems and one stormy sky. Every one must match the monster art I have
attached (or that you made earlier in this conversation) - the same animated game style, applied
to places.

THE STYLE: a painted background from an animated film or a stylised game, drawn with a Chinese ink
brush.
- Bold, simple, readable shapes: mountains, trees, rocks and water as big clear forms, not a
  thousand fine details.
- THICK confident black ink outlines, the same weight as the monsters, swelling and thinning like
  calligraphy.
- Strong, confident colour in big flat areas, shaded with ink wash and a little rice-paper grain.
  Never pale or washed out, never neon.
- Depth by layers: a clear foreground, middle ground and background, with mist between them.

NEVER: text, letters, calligraphy, labels, signatures, watermarks, frames, borders, photorealism,
3D rendering, people in the foreground, Japanese motifs.

Confirm you understand and wait for my first request.`;

/** Where on the painting a map point lands, as words and as percentages (the box is the painting's shape). */
function mapSpot(p: { x: number; y: number }): string {
  const fx = p.x / MAP_WIDTH;
  const fy = p.y / MAP_HEIGHT;
  const across = fx < 0.3 ? 'left' : fx < 0.42 ? 'centre-left' : fx < 0.58 ? 'centre' : fx < 0.75 ? 'centre-right' : 'right';
  const down = fy < 0.3 ? 'top' : fy < 0.6 ? 'middle' : 'bottom';
  return `${down} ${across} (about ${Math.round(fx * 100)}% across, ${Math.round(fy * 100)}% down)`;
}

function worldMapPrompt(): string {
  const lines = Object.entries(REGION_POS).map(([id, p]) => {
    const r = REGIONS.find((x) => x.id === id);
    return `- ${r?.name ?? id}, ${REGION_LOOK[id].land.toLowerCase()}: ${mapSpot(p)}. ${REGION_SCENES[id].split('.')[0]}.`;
  });
  return [
    'The world map. Landscape, 1536x1024.',
    'A painted map of the whole world seen from high above at an angle, like the world map of a fantasy game: one continent, mountains, rivers, forests and coast, in the style above.',
    'Eight regions, each in EXACTLY this place (the game draws its towns and roads on top of these spots, so they must match):',
    ...lines,
    'Keep a small open patch of land at each of those eight spots, so the game’s markers sit on land rather than on a peak or in the sea. Let the regions blend into each other at their edges, with open country between them for roads.',
    'The sea runs along the right-hand edge beside the Leviathan Coast. The top of the map is the high cold north.',
    'No text, no labels, no roads, no borders, no compass, no frame - the game draws all of those itself.',
  ].join('\n');
}

/** The chart of the realms past Dao Ancestor (src/data/beyondMap.ts, roadmap stage 47). */
function beyondMapPrompt(): string {
  const lines = BEYOND_REGIONS.map((id) => {
    const r = REGIONS.find((x) => x.id === id)!;
    return `- ${r.name} (${r.realmBand}): ${mapSpot(BEYOND_POS[id])}. ${r.description.split('.')[0]}.`;
  });
  return [
    'The chart of the realms beyond the Dao. Landscape, 1536x1024, same style.',
    'Not a continent: a chart of the places past heaven, floating in a deep night of stars and drifting nebula, seen from far off. Islands of land, ruined halls, broken stairs, seas without shores, pages, workshops and impossible things, each a small floating place of its own, joined by a faint road of light that climbs from the bottom left, winds back and forth across the chart, and ends at the top.',
    `${BEYOND_REGIONS.length} places, each in EXACTLY this spot (the game draws its markers and names on top of these spots, so they must match):`,
    ...lines,
    'Keep a small flat patch at each of those spots for the game’s marker. Lower on the chart the places are still almost like worlds; higher up they grow stranger, emptier and more abstract, and the topmost are hardly places at all.',
    'No text, no labels, no borders, no compass, no frame - the game draws all of those itself.',
  ].join('\n');
}

function regionPrompt(id: string): string {
  const r = REGIONS.find((x) => x.id === id);
  return [
    `${r?.name ?? id}. Landscape, 1536x1024, same style as the others.`,
    REGION_SCENES[id],
    'It is shown faded behind the town and region screens, with panels of text laid over the lower part, so keep the most striking things in the upper half and the middle of the picture.',
  ].join('\n');
}

const ALIGNMENT_FRAME: Record<string, string> = {
  righteous: 'a frame of azure and polished gold',
  neutral: 'a frame of jade green and bronze',
  demonic: 'a frame of blood red and black iron',
};

function emblemPrompt(id: string): string {
  const sect = SECTS.find((x) => x.id === id)!;
  return [
    `The emblem of the ${sect.name} (${sect.alignment}). "${sect.motto}"`,
    `Inside the crest: ${SECT_EMBLEMS[id]}`,
    `A round crest with ${ALIGNMENT_FRAME[sect.alignment]}, the same size, shape and frame style as the other ${SECTS.length - 1} sect emblems so all ${SECTS.length} read as one set - only the colours of the frame and the picture inside change.`,
    'Square 1024x1024, the crest filling about 85% of the frame, in the monsters’ style: thick ink outline, bold simple shapes, strong colour. It must still read at 24 pixels, so keep the picture inside simple. Transparent background.',
  ].join('\n');
}

const STORM_PROMPT = [
  'The heavenly tribulation. Landscape, 1536x1024, same style.',
  'A sky gathering to strike one cultivator: a vast vortex of dark violet and indigo storm clouds turning around a single eye of white-violet light at the TOP CENTRE, forked lightning crawling through the clouds, the whole sky pressing down.',
  'Keep it centred and symmetrical enough to be cropped from either side (it fills screens from phones to wide monitors). The bottom third fades to near-black with nothing in it: the game stands its cultivator there and lays text over the bottom.',
  'No ground, no figures, no text.',
].join('\n');

describe('world looks', () => {
  // Always runs: a region or sect added without a written look would get no prompt at all.
  it('describe every region on the map and every sect, and nothing else', () => {
    expect(Object.keys(REGION_SCENES).sort()).toEqual(Object.keys(REGION_POS).sort());
    expect(Object.keys(SECT_EMBLEMS).sort()).toEqual(SECTS.map((s) => s.id).sort());
  });
});

describe.skipIf(!RUN)('world prompts', () => {
  it('writes the world part of art/OTHER-ART-PROMPTS.txt', () => {
    const rule = (ch: string) => ch.repeat(79);
    const out: string[] = [
      'ASCENDANT DAO - THE WORLD MAP, THE REGIONS, THE SECT EMBLEMS AND THE STORM',
      '==========================================================================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the looks are in',
      'scripts/world-looks.ts and the template in scripts/art-prompts.test.ts.',
      '',
      'HOW TO USE',
      '',
      '1. Paste the STYLE block below on its own, WITH one of your finished monster images attached',
      '   as the style to match (or use the conversation you made the monsters in). Every prompt',
      '   after it goes into that SAME conversation, one per message.',
      '2. Download each as PNG and save it under the exact file name shown, replacing the old one.',
      '3. Run `npm run art`.',
      '',
      'Where each one goes in the game:',
      '- The world map is the page you see under The World. The game places its towns, sect',
      '  pennants and roads on top of it at measured spots, so after you save a new map, tell',
      '  Claude: the spots get re-measured onto it. Until then the game keeps drawing its own map,',
      '  so nothing lands in the wrong place meanwhile.',
      '- The eight regions are the pictures faded behind a town or region when you open it.',
      '- The sect emblems appear on the Sects page, on each sect’s pennant on the map, and when',
      '  you open a sect from the map.',
      '- The storm fills the sky behind the heavenly tribulation.',
      '- The chart beyond the Dao shows every hunting ground past Dao Ancestor. After you save it,',
      '  tell Claude: its spots get measured onto it, and until then those places stay in Combat.',
      '',
      '',
      rule('='),
      'STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      PLACES_STYLE,
      '',
      '',
      rule('='),
      'PART 1 - THE WORLD MAP',
      rule('='),
      '',
      rule('-'),
      'SAVE AS: art/world/world-map.png',
      rule('-'),
      '',
      worldMapPrompt(),
      '',
      '',
      rule('='),
      `PART 2 - THE ${Object.keys(REGION_SCENES).length} REGIONS`,
      rule('='),
    ];
    for (const id of Object.keys(REGION_POS)) out.push('', rule('-'), `SAVE AS: art/regions/${id}.png`, rule('-'), '', regionPrompt(id));
    out.push('', '', rule('='), `PART 3 - THE ${SECTS.length} SECT EMBLEMS`, rule('='));
    for (const sect of SECTS) out.push('', rule('-'), `SAVE AS: art/sects/${sect.id}.png`, rule('-'), '', emblemPrompt(sect.id));
    out.push('', '', rule('='), 'PART 4 - THE STORM', rule('='), '', rule('-'), 'SAVE AS: art/scenes/tribulation.png', rule('-'), '', STORM_PROMPT);
    // The chart past Dao Ancestor: after you save it, tell Claude, and its spots get measured onto it.
    out.push('', '', rule('='), 'PART 5 - THE CHART BEYOND THE DAO', rule('='), '', rule('-'), 'SAVE AS: art/world/beyond-map.png', rule('-'), '', beyondMapPrompt());
    writePromptPart('WORLD', out);
    expect(out.length).toBeGreaterThan(40);
  });
});

/**
 * Painted scenes: people and places together. The owner chose the look from three sheets ChatGPT
 * made of the loading scenes (art/scene-reference.png, 2026-10-27), so the style is that sheet's:
 * richer and warmer than the monsters' icon look. The sheet came out as twelve small panels at
 * once, too small for the scroll, so each scene is asked for again on its own at full size. The
 * player is anybody (either gender, any face), so "you" is never shown face on.
 */
const SCENE_STYLE = `I am making painted scenes for a Chinese xianxia cultivation video game called Ascendant Dao.
I have attached a sheet of twelve scenes in the style I want. Every scene I ask for must look like
it belongs on that sheet: the same hand, the same line, the same colour and light.

THE STYLE, as on the sheet: a hand-painted xianxia illustration, ink and colour.
- Confident black ink outlines that swell and thin like a brush, with fine ink detail in faces,
  robes, wood, stone and leaves.
- Rich colour laid over the ink: warm lamp-light golds and ambers indoors and at sunset, cold
  greys and blues in snow, storm and night, jade green for qi, violet for heaven's lightning.
- Dramatic, cinematic composition: a clear subject, layered depth with mountains and mist behind,
  movement in hair, sleeves and qi.
- Adults, Han-style robes, hair worn up or tied in the Chinese manner.
- THE PLAYER: when a scene says "you", draw a cultivator seen from behind or from a distance, face
  not shown, in plain dark robes, so any player can be them.

ONE scene per picture, filling the whole image edge to edge: never a sheet or a grid of several,
and no frame or border around it.

NEVER: text, letters, calligraphy, labels, speech bubbles, red seal stamps, signatures,
watermarks, frames, borders, photorealism, 3D rendering, Japanese motifs, chibi, gore.

These are invented characters in a fantasy setting, not real people. Confirm you understand and
wait for my first request.`;

/** An opportunity's words, with the rival made anybody and the pronouns plain. */
function plainText(text: string): string {
  return text
    .replaceAll('{rival}', 'a rival cultivator')
    .replace(/\{[rc]:(\w+)\}/g, (_, w: string) => w)
    .replace(/\s+/g, ' ')
    .trim();
}

const BAND =
  'Landscape, 1536x1024. The game shows it as a wide band (about 16:5) cut across the middle, so keep everything that matters in the middle half of the height: nothing important in the top or bottom fifth.';

function loadingPrompt(id: string): string {
  const n = Object.keys(LOADING_SCENES).indexOf(id);
  return [
    `${id}. Landscape, 1536x1024. Shown whole, on a scroll, while the game loads.`,
    `This is panel ${n + 1} on the sheet (row ${Math.floor(n / 3) + 1}, picture ${(n % 3) + 1} from the left). Paint it again on its own at full size, keeping that panel's composition, with more detail now that it has the room.`,
    LOADING_SCENES[id],
  ].join('\n');
}

function meetingPrompt(id: string): string {
  const c = COMPANIONS.find((x) => x.id === id)!;
  return [
    `Meeting ${c.name}, ${c.title}. Landscape, 1536x1024, same style.`,
    `Attach art/portraits/${id}.png and draw ${c.name} exactly as in that portrait: the same face, hair, robes and colours.`,
    `The scene: ${c.meetText}`,
    `${c.name} faces the viewer, as if you have just arrived. Put them in the centre-right, about two thirds across: the left third is quiet scenery, because the game lays a card of text over it.`,
  ].join('\n');
}

function battlegroundPrompt(id: string): string {
  const r = REGIONS.find((x) => x.id === id)!;
  return [
    `The battleground of ${r.name}. ${BAND}`,
    `Where fights in this land happen, seen close at ground level: ${REGION_SCENES[id] ?? r.description}`,
    'An open patch of ground in the middle, as if something is about to happen there. No people and no creatures at all: the game shows the fighters itself.',
  ].join('\n');
}

function momentPrompt(o: (typeof OPPORTUNITIES)[number]): string {
  return [`${o.title}. ${BAND}`, `The scene: ${plainText(o.text)}`, 'Show the moment as the text describes it, before any choice is made.'].join('\n');
}

/** The cast by name, for the story's moments that have one of them in them. */
const CAST_BY_NAME: [string, string][] = [...new Map([...COMPANIONS, ...RIVALS].map((c) => [c.id, c.name])).entries()].map(([id, name]) => [name, id]);

/**
 * A moment of the story (data/story.ts): it fills the whole screen with the words over its foot
 * (src/ui/StoryWindow.tsx), so what matters is kept high. The words are the beat's own.
 */
function storyPrompt(b: StoryBeat): string {
  const text = b.lines
    .map((l) => (l.who ? `${l.who}: "${l.text}"` : l.text))
    .join(' ')
    .replaceAll('{name}', 'you')
    .replaceAll('{sect}', 'the sect')
    .replaceAll('{partner}', 'your Dao partner');
  const cast = CAST_BY_NAME.filter(([name, id]) => text.includes(name) && existsSync(`art/portraits/${id}.png`));
  // Letters, ledgers and steles came back with the story's words written on them in English.
  const writing = /letter|ledger|stele|journal|carved|wrote|written|page|label|book/i.test(text);
  return [
    `${b.title}. Landscape, 1536x1024. It fills the whole screen, and the game lays its words over the bottom third, so keep the people and everything that matters in the upper two thirds.`,
    ...cast.map(([name, id]) => `Attach art/portraits/${id}.png and draw ${name} as in that portrait: the same face, hair, robes and colours.`),
    `The moment: ${text}`,
    b.mark === 'choice' ? 'Paint the moment just before the choice is made, with nothing decided yet.' : '',
    writing ? 'Any writing in it (a letter, a ledger, a carving) is faint brush marks too small to read: no words, in any language.' : '',
    'Paint one moment from it, the most striking: one picture, never a sequence or several panels.',
  ]
    .filter(Boolean)
    .join('\n');
}

describe.skipIf(!RUN)('scene prompts', () => {
  it('writes the scene part of art/OTHER-ART-PROMPTS.txt', () => {
    const rule = (ch: string) => ch.repeat(79);
    const piece = (path: string, prompt: string) => ['', rule('-'), `SAVE AS: ${path}`, rule('-'), '', prompt];
    const part = (title: string) => ['', '', rule('='), title, rule('=')];
    const cast = COMPANIONS.filter((c) => c.meetText && existsSync(`art/portraits/${c.id}.png`));
    // A companion's own opportunities show the scene of meeting them, so they need no scene of their own.
    const moments = OPPORTUNITIES.filter((o) => !/\{companion/.test(o.text + o.title)).sort((a, b) => a.minRealm - b.minRealm);
    // Every moment shown in a window: the Chronicle's lines are only words in the log.
    const told = STORY_BEATS.filter((b) => b.mark !== 'chronicle');
    const out: string[] = [
      'ASCENDANT DAO - PAINTED SCENES',
      '=============================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the loading scenes are in',
      'scripts/scene-looks.ts and the template in scripts/art-prompts.test.ts.',
      '',
      'HOW TO USE',
      '',
      '1. Start a NEW ChatGPT conversation. Paste the STYLE block below on its own, WITH',
      '   art/scene-reference.png attached: the sheet of twelve you chose, which sets the style for',
      '   every scene. Every prompt after it goes into that SAME conversation, one per message.',
      '   Ask for one picture at a time: a sheet of several comes out too small for the game.',
      '2. For a meeting, attach that character’s portrait to the message too, so they look the same.',
      '3. If one drifts (a grid of pictures, a border, a glossy 3D look, text in the picture), paste the',
      '   STYLE block again and ask for that one again.',
      '4. Download each as PNG and save it under the exact file name shown. The name must match',
      '   letter for letter, capitals included.',
      '5. Run `npm run art`. Each one shows in the game as soon as its file exists, and nothing',
      '   changes where there is none yet, so make them in any order and as many as you like.',
      '',
      'Where each kind goes in the game:',
      '- Loading scenes (art/loading/) show on the scroll while a walk or a room loads, one at random.',
      '- Meetings (art/meetings/) fill the screen behind the card when you talk to one of the cast,',
      '  and top that person’s opportunities.',
      '- Battlegrounds (art/battlegrounds/) are a band across the top of a fight in that land.',
      '- Moments (art/moments/) are a band across the top of that opportunity.',
      '- The story (art/story/) fills the screen behind its words, one painting for each moment of it.',
      '- The towns (art/towns/) open a town as its painting, each place named on its building: one each for a village, a town and a city.',
      '  Until one is painted, the painting of the land you are in stands in.',
      '',
      `There are ${Object.keys(LOADING_SCENES).length} loading scenes, ${cast.length} meetings, ${REGIONS.length} battlegrounds, ${moments.length} moments and ${told.length} moments of the story.`,
      '',
      ...part('STYLE - PASTE THIS FIRST, ON ITS OWN'),
      '',
      SCENE_STYLE,
      ...part('PART 1 - LOADING SCENES: FIGHTS, TALK AND THE REST'),
    ];
    for (const id of Object.keys(LOADING_SCENES)) out.push(...piece(`art/loading/${id}.png`, loadingPrompt(id)));
    out.push(...part('PART 2 - MEETING THE CAST'));
    for (const c of cast) out.push(...piece(`art/meetings/${c.id}.png`, meetingPrompt(c.id)));
    out.push(...part('PART 3 - BATTLEGROUNDS, IN THE ORDER A PLAYER REACHES THEM'));
    for (const r of REGIONS) out.push(...piece(`art/battlegrounds/${r.id}.png`, battlegroundPrompt(r.id)));
    out.push(...part('PART 4 - MOMENTS, EARLIEST FIRST'));
    for (const o of moments) out.push(...piece(`art/moments/${o.id}.png`, momentPrompt(o)));
    // The story: the opening and Act I, Acts II to IV, a new life after the end, then each origin's thread.
    out.push(...part('PART 5 - THE STORY: THE OPENING AND ACT I'));
    for (const b of told.filter((x) => !x.origin && !x.world && x.act < 2)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    // Act II, both roads: a player sees one road, but every scene on either is painted.
    out.push(...part('PART 5 - THE STORY: ACT II, THE SEVERED SKY'));
    for (const b of told.filter((x) => x.act === 2)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    // Act III: the Gate refused (two ways) and the Gate knelt at, both painted.
    out.push(...part('PART 5 - THE STORY: ACT III, THE GATE'));
    for (const b of told.filter((x) => x.act === 3)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    // Act IV, both roads, the finale and the epilogue (an origin's own epilogue is with its origin).
    out.push(...part('PART 5 - THE STORY: ACT IV, ABOVE THE CLOUDS, AND THE END'));
    for (const b of told.filter((x) => x.act === 4 && !x.origin)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    // A life born after the story's end opens on one of these instead of the prologue.
    out.push(...part('PART 5 - THE STORY: AFTER THE END, A NEW LIFE'));
    for (const b of told.filter((x) => x.world)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    for (const o of ORIGINS) {
      out.push(...part(`PART 5 - THE STORY: ${o.name.toUpperCase()}`));
      for (const b of told.filter((x) => x.origin === o.id)) out.push(...piece(`art/story/${b.id}.png`, storyPrompt(b)));
    }
    // The cultivator in the first pictures a life meets, as a man and as a woman (an audit, 2026-11-19:
    // the burned village's "Ash" showed a girl to a man). The plain painting stands in until these
    // exist (src/ui/art/gameArt.ts, storyArt).
    out.push(...part('PART 5 - THE STORY: YOUR OWN FACE, AS A MAN AND AS A WOMAN'));
    for (const b of told.filter((x) => x.id === 'a1_body' || (x.origin && x.when.kind === 'start'))) {
      for (const g of ['male', 'female'] as const) {
        const who = g === 'male' ? 'a young man' : 'a young woman';
        out.push(
          ...piece(
            `art/story/${b.id}-${g}.png`,
            [
              storyPrompt(b),
              `The cultivator in it ("you") is ${who}. Attach art/story/${b.id}.png and paint the same moment, the same place and light, with only the cultivator changed.`,
              `If art/story/${b.id}.png already shows ${who}, copy it to this name instead of painting it again.`,
            ].join('\n'),
          ),
        );
      }
    }
    // The towns as paintings (data/townView.ts): one of each kind, its venues where the game letters them.
    out.push(...part('PART 6 - THE TOWNS, ONE PAINTING FOR EACH KIND'));
    for (const tier of ['village', 'town', 'city'] as const) {
      out.push(
        ...piece(
          `art/towns/${tier}.png`,
          [
            `A ${tier} of the cultivation world, as a painted scene in the style above. Landscape, 1536x1024.`,
            TOWN_LOOKS[tier],
            'Each of those buildings clearly its own, with open ground around it, because the game letters its name on it: keep them where they are asked for. No text, no signs with writing, no people close to the viewer.',
          ].join(' '),
        ),
      );
    }
    // The Body Road (data/bodyRoad.ts): its band, and each realm's trial of endurance, behind the trial's dialog.
    out.push(...part('PART 7 - THE BODY ROAD: ITS BAND, AND EACH REALM\'S TRIAL'));
    out.push(
      ...piece(
        'art/body-road/header.png',
        [
          `The Body Road. ${BAND}`,
          'A body cultivator tempering the body, seen from behind: you, seated low and cross-legged in a carved stone medicinal bath in a dark stone hall, knees wide, palms pressed on the thighs, steam rising, warm copper lamp-light, bone-white robe folded on the rim. Mountains and mist through an opening behind.',
          'Calm, strained, disciplined: the moment between two breaths.',
        ].join('\n'),
      ),
    );
    for (const d of BODY_REALMS) {
      if (!d.trial) continue;
      out.push(
        ...piece(
          `art/body-road/trial-${d.realm}.png`,
          [
            `${d.trial.name}: the trial into ${d.name}. Landscape, 1536x1024. The game sets its trial dialog over the middle, so keep what matters to the left and right thirds.`,
            `The trial: ${d.trial.line}`,
            'You, the cultivator, seen from behind or at a distance, braced to take the blow, in plain dark robes. Show the moment just before the impact lands.',
          ].join('\n'),
        ),
      );
    }
    // The Soul Road (docs/SOUL-ROAD-PLAN.md): the Sea of Consciousness at the heart of the Soul page,
    // one painting for each turn of the road, shown from release 3.
    out.push(...part('PART 8 - THE SOUL ROAD: THE SEA OF CONSCIOUSNESS'));
    const SEA = 'The Sea of Consciousness: a dark, still inner sea under no sky, a low shore of pale stone, mist on the water, quiet and vast. Landscape, 1536x1024. The game sets text beside it, so keep what matters to the middle and the left half.';
    for (const [file, moment] of [
      ['sea-awakened', 'Awakened Soul: one reflection on the dark water, your own seated figure, faint and startled, and nothing else on the sea.'],
      ['sea-lamp', 'Soul Lamp: a small flame floats above the water and its light goes down into it, showing shapes beneath the surface: half-sunk memories, a gate, the outline of a face.'],
      ['sea-yang', 'Yang Spirit: the reflection has stood up out of the water and steps onto the shore in daylight, casting a shadow, while the seated body stays on the stone behind it.'],
    ] as const) {
      out.push(...piece(`art/soul-road/${file}.png`, [SEA, moment, 'No text, no other people.'].join('\n')));
    }
    writePromptPart('SCENE', out);
    expect(out.length).toBeGreaterThan(100);
  });
});
