import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { gateShaders, passKey } from './shaderGate';

/** A renderer with only what the gate touches: one draw call, a target, the async compiler. */
function fakeRenderer(ready: { program?: { isReady: () => boolean }; builtFor?: 'screen' | 'mirror'; programs?: Map<string, { isReady: () => boolean }> } = {}) {
  const drawn: THREE.Object3D[] = [];
  let target: THREE.WebGLRenderTarget | null = null;
  let finish: () => void = () => {};
  const compiled: { objects: THREE.Object3D[]; target: THREE.WebGLRenderTarget | null; fog: THREE.Fog | THREE.FogExp2 | null }[] = [];
  const gl = {
    renderBufferDirect(_c: unknown, _s: unknown, _g: unknown, _m: unknown, o: THREE.Object3D) {
      drawn.push(o);
    },
    getRenderTarget: () => target,
    setRenderTarget: (t: THREE.WebGLRenderTarget | null) => (target = t),
    compileAsync: (only: THREE.Object3D, _c: THREE.Camera, scene: THREE.Scene) => {
      const objects: THREE.Object3D[] = [];
      only.traverse((o) => objects.push(o));
      compiled.push({ objects, target, fog: scene.fog });
      return new Promise<void>((r) => (finish = r));
    },
    outputColorSpace: THREE.SRGBColorSpace,
    toneMapping: THREE.ACESFilmicToneMapping,
    // What three keeps of the program last built for each material: here, for the screen or the mirror.
    properties: {
      get: (m: THREE.Material) => ({
        currentProgram: ready.program,
        programs: ready.programs,
        __version: m.version,
        outputColorSpace: ready.builtFor === 'mirror' ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace,
        toneMapping: ready.builtFor === 'mirror' ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping,
        fog: null,
      }),
    },
  };
  return { gl: gl as unknown as THREE.WebGLRenderer, drawn, compiled, finish: () => finish(), setTarget: (t: THREE.WebGLRenderTarget | null) => (target = t) };
}

const draw = (gl: THREE.WebGLRenderer, scene: THREE.Scene, mesh: THREE.Mesh) => gl.renderBufferDirect(new THREE.Camera(), scene, mesh.geometry, mesh.material as THREE.Material, mesh, null as unknown as THREE.GeometryGroup);

describe('the shader gate', () => {
  it('keeps a new thing back until its shaders are built, then draws it', async () => {
    const f = fakeRenderer();
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([]);
    gate.flush();
    expect(f.compiled[0].objects).toEqual([mesh]);
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([]);
    f.finish();
    await new Promise((r) => setTimeout(r, 0));
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([mesh]);
    gate.remove();
  });

  it('builds each pass in its own setting: the mirror in its target, the glow without fog', () => {
    const f = fakeRenderer();
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xffffff, 1, 2);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    const mirror = new THREE.WebGLRenderTarget(1, 1);
    f.setTarget(mirror);
    draw(f.gl, scene, mesh);
    f.setTarget(null);
    const fog = scene.fog;
    scene.fog = null;
    draw(f.gl, scene, mesh);
    scene.fog = fog;
    gate.flush();
    expect(f.compiled.map((c) => [c.target, c.fog])).toEqual([
      [mirror, fog],
      [null, null],
    ]);
    // Put back as it was.
    expect(f.gl.getRenderTarget()).toBe(null);
    expect(scene.fog).toBe(fog);
    gate.remove();
  });

  it('lets through what is already built, and shadows and overrides always', () => {
    const f = fakeRenderer({ program: { isReady: () => true } });
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    draw(f.gl, scene, mesh);
    f.gl.renderBufferDirect(new THREE.Camera(), null as unknown as THREE.Scene, mesh.geometry, new THREE.MeshDepthMaterial(), mesh, null as unknown as THREE.GeometryGroup);
    expect(f.drawn).toEqual([mesh, mesh]);
    gate.remove();
  });

  it('does not take a program built for the mirror as ready for the screen', () => {
    const f = fakeRenderer({ program: { isReady: () => true }, builtFor: 'mirror' });
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([]);
    gate.remove();
  });

  it('holds a changed material back again while its new shaders are built, a few times at most', async () => {
    const f = fakeRenderer();
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    const settle = async () => {
      gate.flush();
      f.finish();
      await new Promise((r) => setTimeout(r, 0));
    };
    draw(f.gl, scene, mesh);
    await settle();
    draw(f.gl, scene, mesh);
    expect(f.drawn.length).toBe(1);
    for (let i = 0; i < 3; i++) {
      (mesh.material as THREE.Material).needsUpdate = true;
      draw(f.gl, scene, mesh);
      expect(f.drawn.length).toBe(1 + i);
      await settle();
      draw(f.gl, scene, mesh);
      expect(f.drawn.length).toBe(2 + i);
    }
    // Changed a fourth time: let through as it is.
    (mesh.material as THREE.Material).needsUpdate = true;
    draw(f.gl, scene, mesh);
    expect(f.drawn.length).toBe(5);
    gate.remove();
  });

  it('holds back again a material that changed while its shaders were being built', async () => {
    const f = fakeRenderer();
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    draw(f.gl, scene, mesh);
    gate.flush();
    (mesh.material as THREE.Material).needsUpdate = true;
    f.finish();
    await new Promise((r) => setTimeout(r, 0));
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([]);
    gate.flush();
    expect(f.compiled.length).toBe(2);
    gate.remove();
  });

  it('asks a built program for its parts before it is wanted, a few each frame, and once each', () => {
    const asked: number[] = [];
    let slow = 6;
    const programs = [0, 1, 2].map((i) => ({
      isReady: () => i !== 2,
      getUniforms: () => {
        const t = performance.now();
        while (performance.now() - t < slow) {}
        asked.push(i);
      },
      getAttributes: () => {},
    }));
    const f = fakeRenderer();
    Object.assign(f.gl, { info: { programs } });
    const gate = gateShaders(f.gl, new THREE.Scene(), () => new THREE.PerspectiveCamera());
    gate.flush();
    expect(asked).toEqual([0]);
    // The walk is not shown with a built one still to ask.
    expect(gate.waiting()).toBeGreaterThan(0);
    gate.flush();
    slow = 0;
    gate.flush();
    // The third is still being built, and is not asked: that would wait for it.
    expect(asked).toEqual([0, 1]);
    expect(gate.waiting()).toBe(0);
    gate.remove();
  });

  it('takes itself off the renderer', () => {
    const f = fakeRenderer();
    const own = f.gl.renderBufferDirect;
    const gate = gateShaders(f.gl, new THREE.Scene(), () => new THREE.PerspectiveCamera());
    expect(f.gl.renderBufferDirect).not.toBe(own);
    gate.remove();
    expect(f.gl.renderBufferDirect).toBe(own);
  });

  it('starts a crowd of new things over several frames, not all in one', () => {
    const f = fakeRenderer();
    const slow = f.gl.compileAsync.bind(f.gl);
    f.gl.compileAsync = ((...a: Parameters<typeof slow>) => {
      const t = performance.now();
      while (performance.now() - t < 3) {}
      return slow(...a);
    }) as typeof slow;
    const scene = new THREE.Scene();
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    for (let i = 0; i < 60; i++) draw(f.gl, scene, new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial()));
    gate.flush();
    const first = f.compiled.flatMap((c) => c.objects).length;
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(60);
    for (let i = 0; i < 30; i++) gate.flush();
    expect(f.compiled.flatMap((c) => c.objects).length).toBe(60);
    gate.remove();
  });

  it('waits for every drawing of a material to be built, not only the one asked for last', async () => {
    // The figure drawn for the mirror and for the screen: the screen's is done, the mirror's is not.
    let mirrorDone = false;
    const screens = { isReady: () => true };
    const f = fakeRenderer({ programs: new Map([['mirror', { isReady: () => mirrorDone }], ['screen', screens]]) });
    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
    const gate = gateShaders(f.gl, scene, () => new THREE.PerspectiveCamera());
    f.setTarget(new THREE.WebGLRenderTarget(1, 1));
    draw(f.gl, scene, mesh);
    gate.flush();
    f.finish();
    await new Promise((r) => setTimeout(r, 40));
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([]);
    expect(gate.waiting()).toBe(1);
    mirrorDone = true;
    await new Promise((r) => setTimeout(r, 40));
    draw(f.gl, scene, mesh);
    expect(f.drawn).toEqual([mesh]);
    expect(gate.waiting()).toBe(0);
    gate.remove();
  });

  it('tells apart the kinds of object one material is drawn on', () => {
    expect(passKey(0, false, {})).not.toBe(passKey(0, false, { isInstancedMesh: true }));
    expect(passKey(0, false, {})).not.toBe(passKey(1, false, {}));
    expect(passKey(0, true, {})).not.toBe(passKey(0, false, {}));
  });
});
