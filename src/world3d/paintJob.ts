import { paintParts, paintZones, recolour } from './paintPixels';
import type { Style } from './site';

/**
 * One model's paint to repaint in a place's colours, as plain data, so the paint worker can do it
 * (paint.worker.ts) or, where there is no worker, the page itself: the same work either way.
 * Which part and which zone each pixel is depends only on the model, so they are worked out once
 * (`parts`, `zones` undefined) and handed back to be kept with the model for its next repainting.
 */
export interface PaintJob {
  pixels: Uint8ClampedArray;
  guide: Uint8ClampedArray;
  width: number;
  height: number;
  from: Style;
  to: Style;
  gilt: boolean;
  keep: string[];
  plinth: number;
  /** The model's triangles, when it has them and its parts or zones are still to work out. */
  mesh: { position: ArrayLike<number>; uv: ArrayLike<number>; index: ArrayLike<number> } | null;
  parts: Int8Array | null | undefined;
  zones: Uint8Array | null | undefined;
}

export interface PaintDone {
  changed: boolean;
  pixels: Uint8ClampedArray;
  parts: Int8Array | null;
  zones: Uint8Array | null;
}

export function repaint(job: PaintJob): PaintDone {
  const { pixels, guide, width, height, from, to, gilt, keep, plinth, mesh } = job;
  const parts = job.parts !== undefined ? job.parts : mesh ? paintParts(mesh.position, mesh.uv, mesh.index, pixels, width, height, from, plinth, gilt) : null;
  const zones = job.zones !== undefined ? job.zones : mesh ? paintZones(mesh.position, mesh.uv, mesh.index, width, height, plinth) : null;
  const changed = recolour(pixels, from, to, guide, zones ?? undefined, gilt, keep, parts ?? undefined);
  return { changed, pixels, parts, zones };
}
