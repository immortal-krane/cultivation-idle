/**
 * Whether this browser will draw 3D at all, kept apart from every scene so a page can ask without
 * loading three.js.
 *
 * Two ways to find out. Asking first (`canDrawWebgl`) catches a browser with no WebGL. But a browser
 * that has it can still refuse the picture when it is asked for: hardware acceleration switched off,
 * a graphics driver the browser will not trust, or WebGL shut for the site after the graphics card
 * fell over. three.js then throws, and before `WebglGuard` that took the whole game to the "Something
 * went wrong" screen (a player's report, 2026-11-29). So a refusal is remembered here too, and
 * nothing asks again until the page is reloaded.
 */

let drawable: boolean | null = null;

/**
 * Asked once: each ask makes a WebGL context, and a page asking on every render ran the browser out
 * of them, and the galaxy's own was the one it lost.
 */
export function canDrawWebgl(): boolean {
  if (drawable !== null) return drawable;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    drawable = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    drawable = false;
  }
  return drawable;
}

/** The browser refused a 3D picture it was asked for: the pages that ask first now hear no. */
export function webglRefused(): void {
  drawable = false;
}

/** three.js's own words when the browser hands it no context to draw with (WebGLRenderer). */
export function isWebglRefusal(error: unknown): boolean {
  return error instanceof Error && /creating WebGL context/i.test(error.message);
}

/** For the tests: forget what was learned. */
export function forgetWebgl(): void {
  drawable = null;
}
