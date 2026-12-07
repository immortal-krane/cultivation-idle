// Writes what other things read of a town laid out from its file (src/world3d/towns/):
//
//   shared/layout/<town>.json        the Steam game's layout (unity/, SceneBuilder.cs reads it)
//   docs/map-sheets/<town>-placement.svg and .png   the town from above, drawn from the same data
//
//   npm run layout
//
// Set PROPOSED to a JSON file of a town's plan to draw it beside the one in the game, at the same
// scale, before any of it is made permanent:  PROPOSED=my-cloudrest.json npm run layout
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { BUILD_SCALE, siteFor, type Site } from '../src/world3d/site';
import { layoutOf, townMarks } from '../src/world3d/townMap';
import { checkPlan, TOWN_PLANS, type TownPlan } from '../src/world3d/townPlan';

const RUN = import.meta.env.MODE === 'layout';
const ROOT = resolve(__dirname, '..');
const has = new Set(readdirSync(join(ROOT, 'art/models/buildings')).map((f) => f.replace(/\.glb$/, '')));

function write(file: string, text: string | Buffer) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

/** One town from above: lanes, roads, each building's footprint and name, each door's prompt. North is up. */
function panel(site: Site, plan: TownPlan, title: string, ox: number, moved: Set<string>): string {
  // As far out as the plan reaches, and no less than a village.
  const far = [...plan.buildings, ...(plan.extras ?? []), ...(plan.stops ?? [])].reduce((m, b) => Math.max(m, Math.abs(b.x), Math.abs(b.z)), 0);
  const R = Math.max(52, Math.ceil((far + 14) / 10) * 10);
  const S = (52 * 7) / R; // pixels a metre
  const px = (x: number) => ox + (x + R) * S;
  const pz = (z: number) => 60 + (z + R) * S;
  const out: string[] = [];
  out.push(`<rect x="${ox}" y="60" width="${2 * R * S}" height="${2 * R * S}" fill="#e9e2cf" stroke="#3a332b"/>`);
  out.push(`<text x="${ox}" y="40" font-size="24" font-family="Georgia, serif" fill="#1f1b17">${title}</text>`);
  out.push(`<clipPath id="c${ox}"><rect x="${ox}" y="60" width="${2 * R * S}" height="${2 * R * S}"/></clipPath><g clip-path="url(#c${ox})">`);
  for (const z of plan.reserved ?? []) out.push(`<polygon points="${z.points.map(([x, y]) => `${px(x)},${pz(y)}`).join(' ')}" fill="#9cc79a" fill-opacity="0.45" stroke="#1f6f4a" stroke-width="2" stroke-dasharray="8 5"/><text x="${px(z.points[0][0]) + 6}" y="${pz(z.points[0][1]) + 16}" font-size="12" font-family="Arial, sans-serif" fill="#1f6f4a">Steam: ${z.name}</text>`);
  for (const rv of site.land.rivers ?? []) out.push(`<polyline points="${rv.pts.map((q) => `${px(q.x)},${pz(q.z)}`).join(' ')}" fill="none" stroke="#5f97c9" stroke-width="${rv.hw * 2 * S}" stroke-linejoin="round" stroke-linecap="round"/>`);
  for (const r of site.land.roads ?? []) out.push(`<line x1="${px(r.a.x)}" y1="${pz(r.a.z)}" x2="${px(r.b.x)}" y2="${pz(r.b.z)}" stroke="#cdbb8e" stroke-width="${r.width * S}" stroke-linecap="round"/>`);
  for (const l of plan.lanes) out.push(`<polyline points="${l.points.map(([x, z]) => `${px(x)},${pz(z)}`).join(' ')}" fill="none" stroke="#8a6a2a" stroke-width="1.5" stroke-dasharray="6 4"/>`);
  for (const r of plan.routes) {
    const pts = r.via.map((v) => (typeof v === 'string' ? site.doors.find((d) => d.of === v) ?? (plan.stops ?? []).find((st) => st.id === v)! : { x: v[0], z: v[1] }));
    out.push(`<polyline points="${pts.map((p) => `${px(p.x)},${pz(p.z)}`).join(' ')}" fill="none" stroke="#c9a227" stroke-width="3" opacity="0.8"/>`);
  }
  for (const m of townMarks(site) ?? []) {
    const hot = moved.has(m.id);
    out.push(`<rect x="${-m.w * S / 2}" y="${-m.d * S / 2}" width="${m.w * S}" height="${m.d * S}" transform="translate(${px(m.x)} ${pz(m.z)}) rotate(${(-m.rot * 180) / Math.PI})" fill="${hot ? '#b5452f' : m.venue ? '#4a5560' : '#7d7466'}" stroke="#1f1b17" stroke-width="${m.venue ? 2 : 1}"/>`);
    // A tick out of its front, so the way it faces reads.
    out.push(`<line x1="${px(m.x)}" y1="${pz(m.z)}" x2="${px(m.x + Math.sin(m.rot) * (m.d / 2 + 1.2))}" y2="${pz(m.z + Math.cos(m.rot) * (m.d / 2 + 1.2))}" stroke="#1f1b17" stroke-width="2"/>`);
    if (!m.id.includes('.stall.') && R <= 60) out.push(`<text x="${px(m.x)}" y="${pz(m.z) - m.d * S / 2 - 6}" font-size="12" font-family="Arial, sans-serif" text-anchor="middle" fill="#1f1b17">${m.id.replace(/^[a-z]+\./i, '')}</text>`);
  }
  for (const p of site.pieces) {
    if (!['bridge', 'pier', 'boat', 'millWheel'].includes(p.kind)) continue;
    const fill = p.kind === 'bridge' ? '#b9b3a6' : p.kind === 'millWheel' ? '#c9982a' : '#8a6a44';
    const w = p.kind === 'millWheel' ? 14 : p.w;
    out.push(`<rect x="${-w * S / 2}" y="${-p.d * S / 2}" width="${w * S}" height="${p.d * S}" transform="translate(${px(p.x)} ${pz(p.z)}) rotate(${(-p.rot * 180) / Math.PI})" fill="${fill}" stroke="#1f1b17" stroke-width="1"/>`);
  }
  for (const t of site.planted) out.push(`<circle cx="${px(t.x)}" cy="${pz(t.z)}" r="${4 * t.scale * S / 2}" fill="#7da35a" fill-opacity="0.8" stroke="#3d5a2a"/>`);
  for (const g of site.grounds) out.push(`<circle cx="${px(g.x)}" cy="${pz(g.z)}" r="${g.r * S}" fill="#a02a1e" fill-opacity="0.12" stroke="#a02a1e" stroke-dasharray="4 3"/><text x="${px(g.x)}" y="${pz(g.z)}" font-size="11" text-anchor="middle" font-family="Arial, sans-serif" fill="#7a1f16">${g.name}</text>`);
  for (const l of site.landmarks) out.push(`<circle cx="${px(l.x)}" cy="${pz(l.z)}" r="5" fill="#e8c870" stroke="#1f1b17"/><text x="${px(l.x) + 8}" y="${pz(l.z) + 4}" font-size="11" font-family="Arial, sans-serif" fill="#1f1b17">${l.name}</text>`);
  for (const w of site.waystones) out.push(`<rect x="${px(w.x) - 5}" y="${pz(w.z) - 5}" width="10" height="10" fill="#555" transform="rotate(45 ${px(w.x)} ${pz(w.z)})"/><text x="${px(w.x) + 9}" y="${pz(w.z) + 4}" font-size="11" font-family="Arial, sans-serif" fill="#1f1b17">to ${w.to}</text>`);
  (plan.stops ?? []).forEach((st, i) => out.push(`<circle cx="${px(st.x)}" cy="${pz(st.z)}" r="11" fill="#f2c96b" stroke="#1f1b17" stroke-width="1.5"/><text x="${px(st.x)}" y="${pz(st.z) + 5}" font-size="14" font-weight="bold" text-anchor="middle" font-family="Arial, sans-serif" fill="#1f1b17">${'ABCDEFGH'[i]}</text>`));
  for (const d of site.doors) {
    out.push(`<circle cx="${px(d.x)}" cy="${pz(d.z)}" r="${d.r * S}" fill="none" stroke="#2f6f4f" stroke-width="1.5"/>`);
    if (d.keeper) out.push(`<circle cx="${px(d.keeper.x)}" cy="${pz(d.keeper.z)}" r="4" fill="#2f6f4f"/>`);
  }
  out.push(`<circle cx="${px(site.spawn.x)}" cy="${pz(site.spawn.z)}" r="6" fill="#1f1b17"/><text x="${px(site.spawn.x) + 10}" y="${pz(site.spawn.z) + 4}" font-size="12" font-family="Arial, sans-serif" fill="#1f1b17">you arrive</text>`);
  out.push('</g>');
  // A scale bar: ten metres.
  out.push(`<line x1="${ox + 12}" y1="${60 + 2 * R * S - 14}" x2="${ox + 12 + 10 * S}" y2="${60 + 2 * R * S - 14}" stroke="#1f1b17" stroke-width="3"/><text x="${ox + 18 + 10 * S}" y="${60 + 2 * R * S - 9}" font-size="13" font-family="Arial, sans-serif" fill="#1f1b17">10 m</text>`);
  return out.join('\n');
}

describe.runIf(RUN)('town layouts', () => {
  it.each(Object.values(TOWN_PLANS))('writes $id', async (plan) => {
    expect(checkPlan(plan, BUILD_SCALE)).toEqual([]);
    // The Steam game gets everything, each thing marked with its edition.
    const steam = siteFor(plan.regionId, { plan, edition: 'steam' });
    write(join(ROOT, 'shared/layout', `${plan.id}.json`), `${JSON.stringify(layoutOf(steam, (n) => has.has(n), plan), null, 1)}\n`);

    const web = siteFor(plan.regionId);
    const file = process.env.PROPOSED;
    let proposed: TownPlan | null = null;
    if (file && existsSync(file)) {
      const p = JSON.parse(readFileSync(file, 'utf8')) as TownPlan;
      if (p.id === plan.id) proposed = p;
    }
    const W = 2 * 52 * 7;
    const panels = [panel(web, plan, `${plan.id}: in the game`, 30, new Set())];
    if (proposed) {
      const wrong = checkPlan(proposed, BUILD_SCALE);
      const moved = new Set(proposed.buildings.filter((b) => JSON.stringify(b) !== JSON.stringify(plan.buildings.find((o) => o.id === b.id))).map((b) => b.id));
      panels.push(panel(siteFor(plan.regionId, { plan: proposed }), proposed, `${plan.id}: proposed${wrong.length ? ' (NOT SOUND: ' + wrong[0] + ')' : ''}`, 60 + W, moved));
    }
    const width = 30 + panels.length * (W + 30);
    const stops = (plan.stops ?? []).map((st, i) => `${'ABCDEFGH'[i]} ${st.name}`).join(' → ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${W + 110}" viewBox="0 0 ${width} ${W + 110}"><rect width="100%" height="100%" fill="#f6f1e4"/>\n${panels.join('\n')}\n<text x="30" y="${W + 92}" font-size="13" font-family="Arial, sans-serif" fill="#1f1b17">North is up. Dark: venues. Red: moved. Green rings: where a door is offered; green dot: its keeper. Gold: the town's routes. Dashed: its lanes.${stops ? ' Route: ' + stops + '.' : ''}</text></svg>`;
    const name = proposed ? `${plan.id}-placement-proposed` : `${plan.id}-placement`;
    write(join(ROOT, 'docs/map-sheets', `${name}.svg`), svg);
    write(join(ROOT, 'docs/map-sheets', `${name}.png`), await sharp(Buffer.from(svg)).png().toBuffer());
  }, 300_000);
});

// The cave abode, for the Steam game (roadmap stage 62): the same rooms, furniture kinds and
// built-in layouts the website draws (src/data/abodeRooms.ts), so one cultivator's home is one home.
// What the player has moved or set out is the save's (abode.placed, abode.layouts), keyed by the
// same room and furniture ids; this file is only what a room holds before anybody touches it.
describe.runIf(RUN)('the cave abode layout', () => {
  it('writes shared/layout/abode.json', async () => {
    const { DECOR_BY_KIND, FURNITURE, ROOM_D, ROOM_ENTRY, ROOM_LAYOUT, ROOM_W, WALL_H, roomName } = await import('../src/data/abodeRooms');
    const rooms = Object.fromEntries(Object.entries(ROOM_LAYOUT).map(([key, pieces]) => [key, { name: roomName(key as keyof typeof ROOM_LAYOUT), pieces }]));
    const furniture = Object.fromEntries(Object.entries(FURNITURE).map(([kind, def]) => [kind, { ...def, itemId: DECOR_BY_KIND[kind as keyof typeof FURNITURE]?.itemId ?? null }]));
    const out = {
      note: 'Made by npm run layout from src/data/abodeRooms.ts. Do not edit. x east, z towards the back wall, metres from the room\'s middle; rot radians, 0 faces the door. A save\'s abode.placed[room] replaces a room\'s pieces whole; a piece with own:true is the player\'s.',
      room: { w: ROOM_W, d: ROOM_D, h: WALL_H, entry: ROOM_ENTRY },
      rooms,
      furniture,
    };
    write(join(ROOT, 'shared/layout/abode.json'), JSON.stringify(out));
    expect(Object.keys(rooms)).toContain('hall');
    for (const r of Object.values(rooms)) for (const p of r.pieces) expect(furniture[p.kind], p.kind).toBeDefined();
  });
});
