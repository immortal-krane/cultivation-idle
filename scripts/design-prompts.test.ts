// Writes the redesign's prompt files from the game's data (docs/SPEC.md ("The redesign")):
//
//   art/OTHER-ART-PROMPTS.txt     the interface kit (panels, plaques, buttons, parchment, silk, seals) and
//                          a painted header for every page and every skill
//   art/TECHNIQUE-PROMPTS.txt  an icon for every technique (the profession icons go into
//                          art/OTHER-ART-PROMPTS.txt, with the parts below; scripts/join-prompts.mjs)
//   art/OTHER-ART-PROMPTS.txt  reference pictures for 3D models: the player, the cast, the buildings, the
//                          monsters of the walkable regions, with the steps from picture to model
//
//   npm run prompts
//
// Like art-prompts.test.ts, a test only because vitest imports the TypeScript data directly, and
// skipped in the normal run; the checks that every page, skill and path has a written look always run.
import { describe, expect, it } from 'vitest';
import { MONSTERS, PATHS, REGIONS, TECHNIQUE_LIST } from '../src/data/combat';
import { COMPANIONS } from '../src/data/companions';
import { SKILL_ORDER, SKILLS } from '../src/data/skills';
import { BUILDING_LOOKS, GRADE_LOOKS, PAGE_SCENES, PATH_LOOKS, PLAYER_LOOKS, SKILL_ICONS, SKILL_SCENES, TAMED_BEAST_LOOKS, TOWNSFOLK_LOOKS } from './design-looks';
import { LOOKS } from './portrait-looks';
import { TOWNSFOLK_MODELS } from '../src/world3d/people';
import { BEAST_BY_ID, BEAST_SPECIES } from '../src/data/beasts';
import { writePromptFile, writePromptPart } from './prompt-files';

const RUN = import.meta.env.MODE === 'prompts';
const rule = (ch: string) => ch.repeat(79);
const WALKABLE = ['azureFoothills', 'blackwindMarsh', 'emberWastes', 'frostpeak', 'leviathanCoast', 'soulValley', 'venomJungle', 'fallenBattlefield'];

// ── The interface kit and the headers ─────────────────────────────────────────

const UI_STYLE = `I am making the interface art for a Chinese xianxia cultivation video game called Ascendant Dao.
I will ask for many pieces, one per message, and every one must share the style below exactly, so
they fit together as one set.

THE LOOK: a blend of Tale of Immortal (鬼谷八荒) and Where Winds Meet.
- Materials: dark lacquered wood, thin lines of aged gold, cloud-scroll (xiangyun) ornaments,
  aged parchment and rice paper, silk brocade, red cinnabar seal stamps, touches of jade.
- Elegant and restrained, never busy: most of each piece is plain, and ornament lives at the
  corners and the ends, the way a fine scroll mounting or a lacquer box is decorated.
- Palette, exactly: lacquer black #111617 to #1b2122; aged gold #c9a24a, highlights #f1d68a;
  jade #4fae8a; cinnabar red #a8342a; parchment #e6d9bb; ink black #0b0d0e.
- Drawn crisp and flat, straight on, with no perspective and no tilt, lit evenly from the top
  left. Fine detail in the gold, a little wear and grain in the lacquer and paper.

TECHNICAL, for every piece unless I say otherwise:
- Transparent background around the piece: nothing outside its edge.
- No text, letters, numbers or calligraphy of any kind (the game writes its own).
- No drop shadow outside the piece; the game adds its own.
- Square corners on the canvas; the piece itself fills the canvas edge to edge unless I say.

NEVER: text, watermarks, signatures, photographs, 3D renders, glossy plastic, neon, Japanese or
Western motifs, gems stuck everywhere.

Confirm you understand and wait for my first piece.`;

/**
 * The kit. `stretch` pieces are drawn so the game can stretch their middle and keep their corners
 * (nine-slice): the ornament must stay inside the outer band, and the middle plain.
 */
const KIT: { file: string; name: string; size: string; prompt: string; use: string; stretch?: boolean; tile?: boolean }[] = [
  { file: 'panel-frame', name: 'Lacquer panel frame', size: '1024x1024', stretch: true, use: 'The frame round every panel and card.', prompt: 'A rectangular panel of dark lacquer with a thin aged-gold line inset a little from its edge and a second, fainter gold line inside that. At each of the four corners, a small gold cloud-scroll (xiangyun) ornament curling into the corner, no bigger than the outer 110 pixels. The long edges between the corners are plain gold lines only. The whole middle is plain dark lacquer with a faint grain.' },
  { file: 'corner-ornament', name: 'Corner ornament', size: '512x512', use: 'The cloud-scroll corner, placed by the game on panels of any size.', prompt: 'A single gold cloud-scroll (xiangyun) corner ornament for the TOP-LEFT corner of a frame: two thin gold lines meeting at a right angle in the top-left, with a curling cloud motif where they meet, filling about the top-left 60% of the canvas. Everything else transparent.' },
  { file: 'plaque', name: 'Name plaque', size: '1536x512', stretch: true, use: 'The plaques that name towns on the map, and headings on cards.', prompt: 'A horizontal nameplate of dark lacquer framed by a thin gold border, with a small gold diamond ornament at the centre of each short end, set half outside the plate. The middle is plain dark lacquer for text. Keep the ornaments inside the outer 160 pixels at each end.' },
  { file: 'button', name: 'Button plate', size: '1024x384', stretch: true, use: 'Every ordinary button.', prompt: 'A button plate: a flat rectangle of dark lacquer with a slightly raised gold edge, the corners cut at a small angle, a very subtle lighter sheen along the top edge. Plain in the middle for text.' },
  { file: 'button-jade', name: 'Button plate, jade', size: '1024x384', stretch: true, use: 'The main action on a screen (Set out, Buy, Breakthrough).', prompt: 'The same button plate as before, but the lacquer is deep jade green (#16342a to #1f4a3a) with the same gold edge.' },
  { file: 'button-cinnabar', name: 'Button plate, cinnabar', size: '1024x384', stretch: true, use: 'A dangerous or final action (Fight, Release, Leave the sect).', prompt: 'The same button plate as before, but the lacquer is deep cinnabar red (#5a1a15 to #7a2a1f) with the same gold edge.' },
  { file: 'tab-brush', name: 'Current-page brush stroke', size: '1024x256', use: 'Behind the page you are on, in the side menu.', prompt: 'One horizontal brush stroke of cinnabar-red ink, laid down fast with a dry brush: heavy and wet at the left, thinning and breaking into dry streaks towards the right, fading out by the right edge. Nothing else.' },
  { file: 'divider', name: 'Divider', size: '2048x128', use: 'Under page titles and between sections.', prompt: 'A long horizontal divider: a thin line of aged gold with a gentle brush-like swell, a small gold diamond in the exact centre, the line fading out towards both ends.' },
  { file: 'parchment', name: 'Parchment', size: '1024x1024', tile: true, use: 'The Chronicle scroll, the market’s shelves, and every parchment surface.', prompt: 'A texture of aged parchment (#e6d9bb): soft fibres, faint stains, the lightest foxing, even in tone all over. It must TILE SEAMLESSLY: the left edge continues into the right and the top into the bottom, with no border, no vignette and no dark corners. Opaque, not transparent.' },
  { file: 'rice-paper', name: 'Rice paper', size: '1024x1024', tile: true, use: 'A faint grain over the dark backgrounds.', prompt: 'A texture of handmade rice paper seen close: long pale fibres in a warm off-white, very even in tone. It must TILE SEAMLESSLY with no border or vignette. Opaque.' },
  { file: 'silk', name: 'Silk brocade', size: '1024x1024', tile: true, use: 'The mounting round the world map and paintings.', prompt: 'A texture of dark silk brocade for scroll mounting: a deep brown-maroon ground (#2b2320) woven with a small repeating pattern of gold cloud motifs, subtle and low in contrast. It must TILE SEAMLESSLY with no border or vignette. Opaque.' },
  { file: 'scroll-roller', name: 'Scroll roller', size: '1536x256', use: 'The rollers at the ends of the map and the Chronicle.', prompt: 'A horizontal wooden scroll roller: a round rod of dark polished rosewood running the full width, with a gold cap on each end. Seen straight on, side view.' },
  { file: 'seal', name: 'Seal stamp', size: '512x512', use: 'The red seals beside titles; the game letters them itself.', prompt: 'A square red cinnabar seal impression on paper, as if stamped by hand: a strong red square with a thin border line inside its edge, slightly uneven ink with small gaps where the paper shows through. The inside is EMPTY: no characters, one even red.' },
  { file: 'medallion', name: 'Map medallion', size: '512x512', use: 'The round markers for towns on the world map; the game puts the icon in the middle.', prompt: 'A round medallion: a ring of aged gold with a fine band of tiny studs, a thin dark lacquer rim inside it, and a plain dark lacquer centre. Straight on, perfectly round, filling 90% of the canvas.' },
  { file: 'bar-frame', name: 'Health and qi bar frame', size: '1536x192', stretch: true, use: 'Round the health, qi and progress bars.', prompt: 'A long, thin horizontal bar frame: a dark lacquer channel with a thin gold edge, the two ends capped with small gold ornamental tips. The inside of the channel is plain dark, for the game to fill.' },
  { file: 'cloud-motif', name: 'Cloud motif', size: '1024x512', use: 'Decoration in empty corners and behind headings.', prompt: 'A single auspicious cloud (xiangyun) motif in aged gold line work, curling spirals, elegant and symmetrical.' },
  { file: 'ink-mountains', name: 'Ink mountains', size: '1536x512', use: 'The faint mountains at the foot of the side menu.', prompt: 'A band of far mountains painted in ink wash: two or three ridges of soft grey-green ink, the nearer ones darker, fading into mist at the top. The bottom edge solid, the top fading to transparent.' },
];

const HEADER_STYLE = `A second set now, in the SAME conversation but a different style: wide cinematic paintings for the
top of each page of the game.

THE LOOK: Where Winds Meet and Naraka: Bladepoint, painted as Chinese ink-wash meets cinematic
concept art.
- Layered mountains, cliffs and architecture in mist; depth through layers of haze.
- Dramatic light: warm sunlight, lanterns or qi-glow against cool blue-grey mist.
- Rich detail at the focal point, dissolving into loose ink wash and bare paper at the edges.
- Colours rich but never saturated or neon; the game's palette is dark ink, aged gold, jade and
  cinnabar red, so let those colours lead.

FRAMING, for every one:
- Landscape, 1536x1024. The game shows a wide band across the top of a page: roughly the middle
  45% of the picture's height, full width. Keep the subject inside that middle band.
- The page title sits over the LEFT third, so keep the left third quieter (sky, mist, soft forms)
  and put the focal point in the centre or right.
- Figures, where there are any, are small in the scene and seen from behind or at a distance: no
  faces in close-up.

NEVER: text, letters, calligraphy, signatures, watermarks, frames, borders, UI, photorealism,
Japanese motifs.

Confirm you understand and wait for my first header.`;

// ── The icons ─────────────────────────────────────────────────────────────────

const ICON_STYLE = `I am making the icons for skills and martial techniques in a Chinese xianxia cultivation video game
called Ascendant Dao. I will ask for one per message, hundreds of them, and every one must share
this style exactly so they read as one set.

THE STYLE: a square painted skill icon, like the skill icons of Tale of Immortal or Where Winds
Meet, painted in Chinese ink wash.
- One bold subject that reads at a glance at 40 pixels: a weapon mid-move, a hand, a beast, a
  flame. Never a whole scene, never several small things.
- A confident black ink outline that swells and thins like calligraphy; shading in ink washes.
- Behind the subject, a soft circular glow of its aura colour fading into a dark ink ground
  (#0e1213) at the edges. The whole square is painted: NO border, no frame, no rounded corners
  (the game adds its own frame).
- Palette: dark ink, aged gold #c9a24a, jade #4fae8a, cinnabar #a8342a, bone white #e4e0d4, plus
  the aura colour I give you.
- Square, 1024x1024, subject centred and filling about 70%.

NEVER: text, letters, calligraphy, seals, signatures, watermarks, borders, frames, photorealism,
3D renders, Japanese motifs.

Confirm you understand and wait for my first icon.`;

// ── The 3D references ─────────────────────────────────────────────────────────

const MODEL_STYLE = `I am making reference pictures for 3D models, for a Chinese xianxia cultivation video game called
Ascendant Dao. Each picture will be turned into a 3D model by an image-to-3D tool, so it must be
drawn the way those tools need. I will ask for one per message.

THE LOOK: stylised hand-painted game art, like a stylised action RPG (think a simplified Where
Winds Meet): clear, readable shapes, rich but not busy, painted textures with visible brushwork.

WHAT THE 3D TOOL NEEDS, for every picture:
- ONE subject, whole and in frame, with a little space around it. Nothing cut off.
- A plain, flat, light grey background (#d8d8d8). No scenery, no floor, no shadow on the ground.
- Even, soft, flat lighting from the front. No dramatic shadows, no rim light, no glow.
- Straight on or three-quarter as I say, from eye height, no perspective distortion.
- Solid shapes: few thin loose parts. Ribbons, tassels, single strands of hair, smoke, flames
  and floating things cannot be rebuilt in 3D, so keep them short, thick and attached, or leave
  them out.

NEVER: text, letters, calligraphy, watermarks, frames, photorealism, multiple views in one
picture unless I ask, Japanese motifs.

Confirm you understand and wait for my first subject.`;

function characterRef(look: string): string {
  return [
    look,
    'Full body, head to feet, standing in a relaxed A-pose: arms held a little away from the body and angled down, legs slightly apart, facing the viewer straight on. Sleeves and robe hems not trailing past the knees or wrists by much, so the arms and legs can move. Any weapon sheathed at the hip, not held.',
  ].join('\n');
}

describe('design looks', () => {
  // Always runs: a skill or a path added without a written look would get no prompt at all.
  it('describe every skill, every martial path and every technique grade', () => {
    expect(Object.keys(SKILL_SCENES).sort()).toEqual([...SKILL_ORDER].sort());
    expect(Object.keys(SKILL_ICONS).sort()).toEqual([...SKILL_ORDER].sort());
    expect(Object.keys(PATH_LOOKS).sort()).toEqual(Object.keys(PATHS).sort());
    for (const t of TECHNIQUE_LIST) expect(GRADE_LOOKS[t.grade], `${t.id}'s grade ${t.grade}`).toBeDefined();
  });

  it('have a written look for every member of the cast', () => {
    for (const c of COMPANIONS) expect(LOOKS[c.id], c.id).toBeDefined();
  });

  it('have a written look for every tamed beast, the mounts first', () => {
    expect(TAMED_BEAST_LOOKS.map((b) => b.id).sort()).toEqual(BEAST_SPECIES.map((b) => b.id).sort());
    const mounts = BEAST_SPECIES.filter((b) => b.mount).length;
    expect(TAMED_BEAST_LOOKS.slice(0, mounts).every((b) => BEAST_BY_ID[b.id].mount)).toBe(true);
  });

  it('have a written look for every townsfolk model the walk asks for, and none it does not', () => {
    expect(TOWNSFOLK_LOOKS.map((t) => t.id).sort()).toEqual([...TOWNSFOLK_MODELS].sort());
  });
});

describe.skipIf(!RUN)('design prompts', () => {
  it('writes the interface part of art/OTHER-ART-PROMPTS.txt', () => {
    const out: string[] = [
      'ASCENDANT DAO - THE INTERFACE KIT AND THE PAGE HEADERS',
      '=======================================================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the pieces are in',
      'scripts/design-prompts.test.ts and the page scenes in scripts/design-looks.ts.',
      'The look was agreed on the World mockup: https://claude.ai/artifact/2RvFUWzcGrjV7U4pfCWSgg',
      '',
      'HOW TO USE',
      '',
      '1. Open a NEW ChatGPT conversation. Paste the KIT STYLE block below on its own and wait for',
      '   it to confirm. Every kit piece after it goes into that SAME conversation, one per message.',
      '2. Download each as PNG and save it under the exact file name shown (make the folder if it',
      '   is not there). Ask again if a piece has text in it, a shadow outside it, or a background',
      '   where it should be transparent.',
      '3. After the kit, paste the HEADER STYLE block into the same conversation, then the headers.',
      '4. Run `npm run art`, and tell Claude which pieces you added: the game uses each one as it',
      '   arrives, and draws its own stand-in until then.',
      '',
      'Pieces marked STRETCH are stretched by the game in the middle, keeping the corners: if one',
      'comes back with ornament in the middle of an edge, ask for it again with the middle plain.',
      'Pieces marked TILE are repeated side by side: if a seam or a dark edge shows, ask again.',
      '',
      '',
      rule('='),
      'KIT STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      UI_STYLE,
      '',
      '',
      rule('='),
      `PART 1 - THE INTERFACE KIT (${KIT.length} pieces)`,
      rule('='),
    ];
    for (const k of KIT) {
      out.push('', rule('-'), `SAVE AS: art/ui/${k.file}.png${k.stretch ? '   (STRETCH)' : ''}${k.tile ? '   (TILE)' : ''}`, `WHERE: ${k.use}`, rule('-'), '', `${k.name}. ${k.size}.`, k.prompt);
    }
    out.push('', '', rule('='), 'HEADER STYLE - PASTE THIS ON ITS OWN BEFORE THE HEADERS', rule('='), '', HEADER_STYLE, '', '', rule('='), `PART 2 - THE PAGE HEADERS (${Object.keys(PAGE_SCENES).length} pages, then ${SKILL_ORDER.length} skills)`, rule('='));
    for (const [id, p] of Object.entries(PAGE_SCENES)) {
      out.push('', rule('-'), `SAVE AS: art/headers/${id}.png`, `WHERE: the top of the ${p.title} page`, rule('-'), '', `Header for "${p.title}". Same style and framing as the others.`, p.scene);
    }
    for (const id of SKILL_ORDER) {
      out.push('', rule('-'), `SAVE AS: art/headers/skill-${id}.png`, `WHERE: the top of the ${SKILLS[id].name} page`, rule('-'), '', `Header for "${SKILLS[id].name}". Same style and framing as the others.`, SKILL_SCENES[id]);
    }
    writePromptPart('UI', out);
    expect(out.length).toBeGreaterThan(100);
  });

  it('writes art/TECHNIQUE-PROMPTS.txt, and the skill icons into the everything-else file', () => {
    const paths = Object.keys(PATHS);
    const out: string[] = [
      'ASCENDANT DAO - THE TECHNIQUE ICONS',
      '===================================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the looks are in',
      'scripts/design-looks.ts and the template in scripts/design-prompts.test.ts.',
      '',
      'HOW TO USE',
      '',
      '1. Open a NEW ChatGPT conversation. Paste the STYLE block below on its own and wait for it to',
      '   confirm. Every prompt after it goes into that SAME conversation, one per message. If the',
      '   conversation gets very long and the style starts to drift, start a new one: paste the',
      '   style again with two of your finished icons attached as examples.',
      '2. Download each as PNG and save it under the exact file name shown.',
      '3. Run `npm run art`. A technique with no icon yet shows its path’s icon, so you can do',
      '   them in any order and stop whenever you like.',
      '',
      `There are ${TECHNIQUE_LIST.length} techniques. The order below is the order a player meets them:`,
      'each path’s techniques from the first learned to the last, so the icons a new player sees are',
      'the ones made first.',
      '',
      '',
      rule('='),
      'STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      ICON_STYLE,
    ];
    // The profession icons share the style, and go into the everything-else file (writePromptPart).
    const skills: string[] = [
      'HOW TO USE: the same as the technique icons (art/TECHNIQUE-PROMPTS.txt). A NEW ChatGPT conversation,',
      'the STYLE block first, then one prompt per message; save each as PNG under the name shown and run',
      '`npm run art`.',
      '',
      rule('='),
      'STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      ICON_STYLE,
      '',
      '',
      rule('='),
      `PART 1 - THE ${SKILL_ORDER.length} PROFESSIONS`,
      rule('='),
    ];
    for (const id of SKILL_ORDER) {
      skills.push('', rule('-'), `SAVE AS: art/skills/${id}.png`, rule('-'), '', `The skill "${SKILLS[id].name}": ${SKILLS[id].description}`, `Show: ${SKILL_ICONS[id]}. Aura: aged gold.`);
    }
    for (const [n, path] of paths.entries()) {
      const list = TECHNIQUE_LIST.filter((t) => t.path === path).sort((a, b) => a.pathLevel - b.pathLevel);
      out.push('', '', rule('='), `PART ${n + 1} - ${PATHS[path as keyof typeof PATHS].name.toUpperCase()} (${list.length} techniques)`, rule('='));
      for (const t of list) {
        out.push(
          '',
          rule('-'),
          `SAVE AS: art/techniques/${t.id}.png`,
          rule('-'),
          '',
          `"${t.name}", a ${t.grade}-grade technique of ${PATHS[t.path as keyof typeof PATHS].name}.`,
          `What it does: ${t.description}`,
          `Its path is ${PATH_LOOKS[t.path]}. Show THIS technique as one bold subject from that world.`,
          `Aura: ${GRADE_LOOKS[t.grade]}.`,
        );
      }
    }
    writePromptFile('art/TECHNIQUE-PROMPTS.txt', out);
    writePromptPart('SKILL', skills);
    expect(out.length).toBeGreaterThan(TECHNIQUE_LIST.length * 6);
  });

  it('writes the 3D model part of art/OTHER-ART-PROMPTS.txt', () => {
    const monsters = WALKABLE.flatMap((r) => (REGIONS.find((x) => x.id === r)?.monsters ?? []).map((id) => ({ id, region: REGIONS.find((x) => x.id === r)!.name })));
    const out: string[] = [
      'ASCENDANT DAO - REFERENCE PICTURES FOR 3D MODELS',
      '=================================================',
      '',
      'Written by `npm run prompts` from the game data. Do not edit by hand: the looks are in',
      'scripts/design-looks.ts and scripts/portrait-looks.ts, the template in',
      'scripts/design-prompts.test.ts.',
      '',
      'HOW IT WORKS: ChatGPT paints a clean reference picture; an image-to-3D tool turns it into a',
      'textured model; characters are then given a skeleton and animations. You make every step;',
      'the game takes the finished file in.',
      '',
      'STEP BY STEP',
      '',
      '1. PICTURE. Open a NEW ChatGPT conversation, paste the STYLE block on its own, then one',
      '   prompt per message. Save each picture (PNG) anywhere; it is only the input for step 2.',
      '   If a picture has scenery, a shadow on the ground, or a cut-off hand or foot, ask again:',
      '   the 3D tool copies whatever is in the picture.',
      '2. MODEL. In Meshy (meshy.ai) or Tripo (tripo3d.ai), choose Image to 3D and upload the',
      '   picture. Settings, where the tool offers them:',
      '     - Style or art style: stylised / cartoon rather than realistic.',
      '     - Polygon count: low or medium: about 15,000 for a character, 8,000 for a building,',
      '       10,000 for a monster. More does not look better at the size the game shows them.',
      '     - Texture: 1024 or 2048 px, with the colours painted in (PBR can stay off).',
      '     - For characters and monsters, turn on "A-pose" or "T-pose" if offered.',
      '   Check the model from every side. A bad back or a melted hand: generate again, or ask',
      '   ChatGPT for a clearer picture.',
      '3. BONES AND MOVES (anything shaped like a person: the player, the cast, and the human',
      '   monsters). Export from Meshy or Tripo as FBX. Upload it to Mixamo',
      '   (mixamo.com, free with an Adobe account), place the markers it asks for (chin, wrists,',
      '   elbows, knees, groin), and let it rig. Then download these animations, each as FBX,',
      '   "With Skin", 30 fps: an idle, a walk, a run and one strike (a sword slash).',
      '   Meshy and Tripo can also rig and animate a humanoid themselves, which saves this step.',
      '4. ONE FILE. Put the model and its animations together in one GLB: in Blender (free), import',
      '   the FBX files, rename each action to "Idle", "Walk", "Run" and "Attack", and export as',
      '   glTF Binary (.glb). Buildings and anything that does not move skip steps 3 and 4: export',
      '   straight from Meshy or Tripo as GLB.',
      '   ANIMAL MONSTERS (four legs, no legs, many legs) skip steps 3 and 4 too: Mixamo only rigs',
      '   people. Export them straight as GLB, standing still; the game moves them itself (a',
      '   prowl, a lunge, a coil), so no bones are needed.',
      '5. SAVE it under the exact file name shown below, keep it under 6 MB, and run `npm run art`.',
      '   Tell Claude which ones you have added.',
      '',
      'WHERE THINGS STAND: the game takes in the player models, the cast, the buildings, the',
      'monsters and the townsfolk, each used as soon as it is in art/models/ and `npm run art` has',
      'shipped it; until then the game draws its own. Anything already made is left out of this list.',
      '',
      '',
      rule('='),
      'STYLE - PASTE THIS FIRST, ON ITS OWN',
      rule('='),
      '',
      MODEL_STYLE,
      '',
      '',
      rule('='),
      'PART 1 - THE PLAYER (2)',
      rule('='),
    ];
    for (const g of ['male', 'female'] as const) {
      out.push('', rule('-'), `SAVE AS: art/models/player-${g}.glb`, `PICTURE FROM: art/portraits/player-${g}.png (attach it: "the same person, full body")`, rule('-'), '', characterRef(PLAYER_LOOKS[g]));
    }
    out.push('', '', rule('='), `PART 2 - THE CAST (${COMPANIONS.length})`, rule('='));
    for (const c of COMPANIONS) {
      out.push('', rule('-'), `SAVE AS: art/models/cast/${c.id}.glb`, `PICTURE FROM: art/portraits/${c.id}.png if you have it (attach it: "the same person, full body")`, rule('-'), '', `${c.name}, ${c.title}.`, characterRef(LOOKS[c.id]));
    }
    out.push('', '', rule('='), `PART 3 - THE BUILDINGS (${BUILDING_LOOKS.length})`, rule('='));
    for (const b of BUILDING_LOOKS) {
      out.push('', rule('-'), `SAVE AS: art/models/buildings/${b.id}.glb`, rule('-'), '', `${b.name}. ${b.look}`, 'The whole building on its own, with the ground cut away under its base, seen in three-quarter view from a little above so the front and one side both show. No people, no plants around it, no signs with writing.');
    }
    out.push('', '', rule('='), `PART 4 - THE MONSTERS OF THE WALKABLE REGIONS (${monsters.length})`, rule('='));
    for (const { id, region } of monsters) {
      const m = MONSTERS[id];
      out.push('', rule('-'), `SAVE AS: art/models/monsters/${id}.glb`, `PICTURE FROM: art/monsters/${id}.png (attach it: "the same creature, as a 3D model reference")`, rule('-'), '', `"${m.name}", from the ${region}. ${m.description}`, 'The whole creature standing in a neutral pose on all its legs (or upright, if it walks upright), side-on three-quarter view, mouth closed, limbs apart from the body so they can move. If it floats or is made of flame or smoke, give it a solid core body the model can be built from.');
    }
    out.push('', '', rule('='), `PART 5 - THE TOWNSFOLK (${TOWNSFOLK_LOOKS.length})`, rule('='));
    out.push('', 'The people of the towns, the keepers at the venues, the sect disciples and the gate guards.', 'One model each, used in every region. Save each picture as art/model-refs/townsfolk/<name>.png', '(the name shown after SAVE AS) and tell Claude: Claude makes and rigs the models.');
    for (const t of TOWNSFOLK_LOOKS) {
      out.push('', rule('-'), `SAVE AS: art/models/townsfolk/${t.id}.glb`, `PICTURE: art/model-refs/townsfolk/${t.id}.png`, rule('-'), '', `${t.name}.`, characterRef(t.look), 'Hands empty, nothing carried.');
    }
    const mounts = TAMED_BEAST_LOOKS.filter((b) => BEAST_BY_ID[b.id].mount);
    out.push('', '', rule('='), `PART 6 - THE TAMED BEASTS (${TAMED_BEAST_LOOKS.length})`, rule('='));
    out.push(
      '',
      'The beasts you hatch and raise, who walk with you. The first ' + mounts.length + ' are big enough to ride (R in the walk),',
      'and riding waits on their models, so make those first. Save each picture as',
      'art/model-refs/beasts/<name>.png and tell Claude: no bones are needed, the game moves them itself.',
    );
    for (const b of TAMED_BEAST_LOOKS) {
      const def = BEAST_BY_ID[b.id];
      out.push('', rule('-'), `SAVE AS: art/models/beasts/${b.id}.glb`, `PICTURE: art/model-refs/beasts/${b.id}.png`, rule('-'), '', `${def.name}${def.mount ? ' (a mount)' : ''}.`, b.look, 'The whole creature standing in a neutral pose, side-on three-quarter view, mouth closed (except anything it holds), limbs apart from the body so they can move. Nothing on its back, no rider, no harness.');
    }
    writePromptPart('MODEL', out);
    expect(out.length).toBeGreaterThan(100);
  });
});
