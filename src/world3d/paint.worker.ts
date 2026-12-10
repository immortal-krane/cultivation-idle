/// <reference lib="webworker" />
import { repaint, type PaintJob } from './paintJob';

/**
 * Repaints a building model's paint in a place's colours (paintJob.ts), off the main thread, so
 * the picture keeps moving while a town's buildings are made ready (BuildingScene.tsx).
 */
self.onmessage = (e: MessageEvent<PaintJob & { id: number }>) => {
  const { id, ...job } = e.data;
  const done = repaint(job);
  const send: Transferable[] = [done.pixels.buffer];
  (self as unknown as DedicatedWorkerGlobalScope).postMessage({ id, ...done }, send);
};
