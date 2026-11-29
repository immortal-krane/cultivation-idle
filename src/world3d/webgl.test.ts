import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WebglGuard } from './WebglGuard';
import { canDrawWebgl, forgetWebgl, isWebglRefusal, webglRefused } from './webgl';

/** The error a player sent in on 2026-11-29, word for word. */
const REFUSED = new Error('THREE.WebGLRenderer: Error creating WebGL context.');

const guard = (error: unknown) => {
  const g = new WebglGuard({ fallback: 'no 3D here', children: 'the scene' });
  g.state = error === undefined ? g.state : WebglGuard.getDerivedStateFromError(error);
  return g;
};

afterEach(() => {
  forgetWebgl();
  vi.unstubAllGlobals();
});

describe('a browser that will not draw 3D', () => {
  it('knows three.js saying it was given no context, in both its wordings', () => {
    expect(isWebglRefusal(REFUSED)).toBe(true);
    expect(isWebglRefusal(new Error('THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.'))).toBe(true);
    expect(isWebglRefusal(new TypeError("Cannot read properties of undefined (reading 'position')"))).toBe(false);
    expect(isWebglRefusal('Error creating WebGL context.')).toBe(false);
  });

  it('draws the scene while nothing has gone wrong', () => {
    expect(guard(undefined).render()).toBe('the scene');
  });

  it('puts the fallback where the picture would have been, instead of stopping the game', () => {
    expect(guard(REFUSED).render()).toBe('no 3D here');
  });

  it('still sends any other fault up to the crash screen', () => {
    const fault = new TypeError('a real bug in a scene');
    expect(() => guard(fault).render()).toThrow(fault);
  });

  it('tells the page, and the pages that ask first hear no from then on', () => {
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ getExtension: () => null }) }) });
    expect(canDrawWebgl()).toBe(true);
    const told = vi.fn();
    const g = new WebglGuard({ fallback: null, onRefused: told, children: null });
    g.componentDidCatch(new TypeError('a real bug in a scene'));
    expect(told).not.toHaveBeenCalled();
    expect(canDrawWebgl()).toBe(true);
    g.componentDidCatch(REFUSED);
    expect(told).toHaveBeenCalledOnce();
    expect(canDrawWebgl()).toBe(false);
  });

  it('remembers a refusal without asking the browser again', () => {
    const createElement = vi.fn(() => ({ getContext: () => null }));
    vi.stubGlobal('document', { createElement });
    webglRefused();
    expect(canDrawWebgl()).toBe(false);
    expect(createElement).not.toHaveBeenCalled();
  });
});

describe('every 3D picture in the game', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.tsx') ? [join(dir, e.name)] : []));

  it('is drawn inside the guard, so a new one cannot take the game down either', () => {
    const drawing = files('src').filter((f) => /import \{[^}]*\bCanvas\b[^}]*\} from '@react-three\/fiber'/.test(readFileSync(f, 'utf8')));
    expect(drawing.length).toBeGreaterThanOrEqual(5);
    for (const f of drawing) {
      const text = readFileSync(f, 'utf8');
      const canvases = text.match(/<Canvas\b/g)?.length ?? 0;
      const guards = text.match(/<WebglGuard\b/g)?.length ?? 0;
      expect(guards, `${f} draws ${canvases} canvas(es) inside ${guards} guard(s)`).toBe(canvases);
    }
  });
});
