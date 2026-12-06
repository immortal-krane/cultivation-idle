import { useCallback, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { buildSite } from './architecture';
import { BuildingScene, type BuildingGroup } from './BuildingScene';
import { buildingModelName, buildingModelUrl, coloursFor, groupKey } from './buildingModels';
import { bodyMaterial, glowMaterial, inkMaterial } from './kit';
import { MillWheels } from './MillWheel';
import { PlaqueMesh } from './Plaques';
import type { Piece, Site } from './site';

/**
 * A region's town, sect and landmarks, drawn (docs/SPEC.md (M19), M19.2): everything built in three
 * draws (body, outline, glow), and a signboard for each venue and hall. A building that has a 3D
 * model is drawn from it instead (BuildingScene), once the model has arrived.
 */

export function SiteScene({ site, ramp }: { site: Site; ramp: THREE.Texture }) {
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
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set());
  const onReady = useCallback((keys: string[]) => setReady((had) => (keys.every((k) => had.has(k)) ? had : new Set([...had, ...keys]))), []);
  const built = useMemo(() => buildSite(site, (p) => ready.has(modelOf.get(p) ?? '')), [site, modelOf, ready]);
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
      {groups.length > 0 && <BuildingScene groups={groups} onReady={onReady} />}
      <MillWheels site={site} />
    </>
  );
}
