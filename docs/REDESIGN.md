# The redesign: a richer ink-wash game

> Status: the look is agreed on the World page mockup
> (https://claude.ai/artifact/2RvFUWzcGrjV7U4pfCWSgg), and the prompts for its art are written.
> Next: the rollout, page by page.

## Why

The owner's words: the game "looks a bit basic and not enough detail", and generic. The aim is a
game that looks crafted and amazing, not a web page.

## The direction (agreed 2026-09-27 and 28)

- **References:** 鬼谷八荒 Tale of Immortal, Where Winds Meet, Naraka: Bladepoint, Path of Kung Fu.
- **The interface is a blend:**
  - **Tale of Immortal's materials:** dark lacquer panels with gold hairlines and cloud-scroll corners, aged parchment, silk brocade mounting, red cinnabar seals, brush titles.
  - **Where Winds Meet's elegance:** restraint, space, thin lines, ornament only at corners and ends.
- **Paintings, by place:**
  - **Ink-wash:** the interface and the world map.
  - **Cinematic, misty:** headers, scenes and the title screen, in the manner of Where Winds Meet and Naraka.
- **Kept:**
  - the painted art already made (portraits, monsters, regions, world map);
  - the dark-ink, gold and jade colours, with cinnabar red added for seals and highlights;
  - the layout.
- **Type:**
  - **Headings:** Cinzel, carved-stone capitals, chosen from three.
  - **Body:** Alegreya Sans.
  - **Chinese labels and seals:** Ma Shan Zheng.
- **The Chronicle** becomes a parchment hanging scroll with dark ink text.
- **Phones:**
  - no bottom tab bar;
  - the side menu stays, sliding out from a menu button.
- **Motion:** subtle life, such as mist drifting over the map or ink spreading as a panel opens. It is always still under Reduced motion.
- **Small fixes that ship with the rollout:**
  - The jungle camera no longer goes inside tree canopies.
  - Walk becomes a player setting, on by default.
  - No blue text selection on a held drag, and no right-click menu (text boxes still work).

## The art

The owner makes the art in ChatGPT, and the game takes it in with `npm run art`. The prompts are written from the game's data by `npm run prompts` (`scripts/design-prompts.test.ts`, with looks in `scripts/design-looks.ts`):

- `art/UI-PROMPTS.txt`:
  - the interface kit (panel frame, corner ornament, plaque, buttons, brush stroke, divider, parchment, rice paper, silk, scroll roller, seal, medallion, bar frame, cloud motif, ink mountains);
  - a cinematic header for every page and every skill.
- `art/SKILL-PROMPTS.txt`: an icon for each of the 12 skills and each of the 443 techniques, in the order a player meets them.
- `art/MODEL-PROMPTS.txt`:
  - reference pictures for 3D models: the player, the 28 cast, 20 buildings, and the 36 monsters of the walkable regions;
  - the steps from picture to model (Meshy or Tripo, then Mixamo, then Blender to one GLB).

Until a piece exists, the game draws its own stand-in, so the rollout does not wait on the art.
