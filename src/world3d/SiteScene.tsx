import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { buildSite } from './architecture';
import { BuildingScene, type BuildingGroup } from './BuildingScene';
import { buildingModelName, buildingModelUrl, coloursFor, groupKey } from './buildingModels';
import { bodyMaterial, glowMaterial, inkMaterial } from './kit';
import { MillWheels } from './MillWheel';
import { PlaqueMesh } from './Plaques';
import type { Piece, Site } from './site';
import { useAttempt, useEntry } from './entry';

/**
 * How near where you arrive a building must stand to be waited for before the walk is shown
 * (entry.ts): what you can see from the gate. Those further off arrive while you walk.
 */
export const WAIT_FOR_WITHIN = 70;

/** The wait for one building model group (entry.ts). */
export const buildingWait = (key: string) => `building:${key}`;

/**
 * A region's town, sect and landmarks, drawn (docs/SPEC.md (M19), M19.2): everything built in three
 * draws (body, outline, glow), and a signboard for each venue and hall. A building that has a 3D
 * model is drawn from it instead (BuildingScene). Its old block shape is no longer drawn while the
 * model comes: the walk waits for the buildings near where you arrive (entry.ts), and those further
 * off arrive as you walk. Only a model that will not load leaves its building drawn from shapes.
 */

export function SiteScene({ site, ramp, from }: { site: Site; ramp: THREE.Texture; /** Where the walk begins: the buildings near it are waited for. */ from?: { x: number; z: number } }) {
  // Which group of models draws each piece, if any: the pieces gathered by model and colours.
  const { modelOf, groups } = useMemo(() => {
    const modelOf = new Map<Piece, string>();
    const byKey = new Map<string, BuildingGroup>();
    for (const p of site.pieces) {
      const name = buildingModelName(p, (n) => buildingModelUrl(n) !== null);
      if (!name) continue;
      const style = coloursFor(p, name);
      const key = groupKey(name, style);
      modelOf.set(p, key);
      const group = byKey.get(key) ?? { name, url: buildingModelUrl(name)!, style, pieces: [], water: site.land.waterLevel };
      group.pieces.push(p);
      byKey.set(key, group);
    }
    return { modelOf, groups: [...byKey.values()] };
  }, [site]);
  const watch = useEntry();
  const attempt = useAttempt();
  // Where the walk began, as it was then: the buildings waited for do not change as you walk.
  const [start] = useState(from);
  useLayoutEffect(() => {
    if (!watch || !start) return;
    for (const g of groups) {
      if (!g.pieces.some((p) => Math.hypot(p.x - start.x, p.z - start.z) < WAIT_FOR_WITHIN)) continue;
      watch.expect(buildingWait(groupKey(g.name, g.style)), `The ${g.name.replace(/[-_]/g, ' ')}`, g.url, 'need');
    }
  }, [watch, start, groups]);
  // The models that would not load this try: their buildings are drawn from shapes.
  const [failed, setFailed] = useState<{ attempt: number; urls: ReadonlySet<string> }>({ attempt: 0, urls: new Set() });
  const failedNow = failed.attempt === attempt ? failed.urls : null;
  const onReady = useCallback((keys: string[]) => keys.forEach((k) => watch?.ready(buildingWait(k))), [watch]);
  const onFail = useCallback(
    (url: string) => {
      setFailed((had) => (had.attempt === attempt && had.urls.has(url) ? had : { attempt, urls: new Set(had.attempt === attempt ? [...had.urls, url] : [url]) }));
      for (const g of groups) if (g.url === url) watch?.fail(buildingWait(groupKey(g.name, g.style)));
    },
    [attempt, groups, watch],
  );
  const urlOf = useMemo(() => new Map(groups.map((g) => [groupKey(g.name, g.style), g.url])), [groups]);
  const built = useMemo(() => buildSite(site, (p) => { const k = modelOf.get(p); return !!k && !failedNow?.has(urlOf.get(k)!); }), [site, modelOf, urlOf, failedNow]);
  const materials = useMemo(() => ({ body: bodyMaterial(ramp), ink: inkMaterial(0.05), glow: glowMaterial() }), [ramp]);
  useEffect(
    () => () => {
      built.body.dispose();
      built.glow?.dispose();
      materials.body.dispose();
      materials.ink.dispose();
      materials.glow.dispose();
    },
    [built, materials],
  );
  return (
    <>
      <mesh geometry={built.body} material={materials.body} />
      <mesh geometry={built.body} material={materials.ink} />
      {built.glow && <mesh geometry={built.glow} material={materials.glow} />}
      {built.plaques.map((p, i) => (
        <PlaqueMesh key={i} p={p} />
      ))}
      {groups.length > 0 && <BuildingScene groups={groups} attempt={attempt} onReady={onReady} onFail={onFail} />}
      <MillWheels site={site} />
    </>
  );
}
