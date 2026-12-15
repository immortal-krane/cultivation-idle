import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { siteFor } from '../src/world3d/site';
import { TOWN_PLANS } from '../src/world3d/townPlan';
it('roads', () => {
  const plan = (TOWN_PLANS as any).azureFoothills;
  const site: any = siteFor('azureFoothills', { plan, edition: 'steam' });
  const R=(v:number)=>Math.round(v*10)/10;
  const out = (site.land.roads ?? []).map((r: any) => [R(r.a.x),R(r.a.z),R(r.a.h),R(r.b.x),R(r.b.z),R(r.b.h),r.width,r.over?1:0]);
  writeFileSync('scratch-tmp/roads.json', JSON.stringify({ n: out.length, keys: Object.keys(site.land), roads: out }));
});
