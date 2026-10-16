import { expect, it } from 'vitest';
import { MONSTERS } from '../data/combat';
import { DUNGEONS } from '../data/dungeons';
import { SKILL_ACTIONS } from '../data/skills';
import { CROPS } from '../data/farming';
import { SETTLEMENTS, marketStock } from '../data/settlements';
import { LOT_POOL } from '../data/auction';
import { PHYSIQUE_RANKS } from '../data/physiqueRanks';
import { ALL_PHYSIQUES, HIGH_GRADE_TRIAL_COST, HIGH_GRADE_REALMS, sessionMaterials } from '../data/physiques';
import { ROOMS, roomUpgradeCost, ABODE_LOCATIONS } from '../data/abode';
import { GU_LIST } from '../data/gu';
import { ITEM_LIST, ITEMS } from '../data/items';
import { REALMS } from '../data/realms';
import { OPPORTUNITIES } from '../data/opportunities';

// Every material the finished pages ask for in the later realms can be had by the realm that asks
// for it: hunted, gathered, crafted, bought or bid for. An audit found the Immortal Gu and the Spirit
// Vein's top levels asking for beast cores and Dao Fragments a realm or more before anything dropped
// them, and the Immortal Gates with no gate pill past the early ones (the owner asked for the check).
it('the later realms ask only for what can be had by then', () => {
  const src = new Map<string, { realm: number; how: string }>();
  const note = (id: string, realm: number, how: string) => {
    const cur = src.get(id);
    if (!cur || realm < cur.realm) src.set(id, { realm, how });
  };
  for (const m of Object.values(MONSTERS)) for (const l of m.loot ?? []) note(l.itemId, m.realm, `drop ${m.id}`);
  for (const d of DUNGEONS) {
    const r = Math.min(...d.monsters.map((id) => MONSTERS[id]?.realm ?? 99));
    for (const l of d.chest.loot) note(l.itemId, r, `dungeon ${d.id}`);
    for (const l of d.firstClear) note(l.itemId, r, `dungeon first ${d.id}`);
  }
  // A skill level is reached at the first realm whose cap holds it.
  const realmForLevel = (lv: number) => REALMS.findIndex((r) => r.skillCap >= lv);
  for (const a of Object.values(SKILL_ACTIONS)) for (const o of a.outputs) note(o.itemId, Math.max(a.realmReq ?? 0, realmForLevel(a.level)), `${a.skill} ${a.id}`);
  for (const c of CROPS) note(c.harvest, Math.max(c.realmReq ?? 0, realmForLevel(c.level)), `crop ${c.id}`);
  for (const t of SETTLEMENTS) for (const e of marketStock(t)) note(e.itemId, 0, `market ${t.id}`);
  for (const l of LOT_POOL) if (l.kind === 'item') note(l.id, l.minRealm, 'auction');
  for (const o of OPPORTUNITIES) for (const c of o.choices ?? []) for (const it of c.success?.items ?? []) note(it.itemId, o.minRealm ?? 0, `opportunity ${o.id}`);

  const need: { what: string; itemId: string; realm: number }[] = [];
  for (const r of PHYSIQUE_RANKS) for (const c of r.trialCost) need.push({ what: `body rank ${r.rank} trial`, itemId: c.itemId, realm: r.realmReq });
  for (const d of ALL_PHYSIQUES) for (let st = 0; st < 6; st++) for (const m of sessionMaterials(d, st)) need.push({ what: `${d.id} grade ${st + 1}`, itemId: m.itemId, realm: st < 3 ? d.stageRealms[st] : HIGH_GRADE_REALMS[st - 3] });
  HIGH_GRADE_TRIAL_COST.forEach((cost, i) => cost.forEach((c) => need.push({ what: `forged grade ${i + 4} trial`, itemId: c.itemId, realm: HIGH_GRADE_REALMS[i] })));
  for (const room of ROOMS) for (let lv = 1; lv <= room.maxLevel; lv++) {
    // The first place whose cap (with all five expansions) reaches this level.
    const place = ABODE_LOCATIONS.find((l) => Math.min(room.maxLevel, room.id === 'spiritVein' ? (l.roomCap + 0) * 2 : l.roomCap + 0) >= lv);
    if (!place) continue;
    for (const i of roomUpgradeCost(room, lv).items) need.push({ what: `${room.id} lv${lv}`, itemId: i.itemId, realm: place.realmReq });
  }
  for (const g of GU_LIST) {
    for (const i of g.refineInputs) need.push({ what: `gu ${g.id} refine`, itemId: i.itemId, realm: g.realmReq ?? 0 });
    need.push({ what: `gu ${g.id} upkeep`, itemId: g.upkeep.itemId, realm: g.realmReq ?? 0 });
  }
  const lines: string[] = [];
  const seen = new Set<string>();
  for (const n of need) {
    const s = src.get(n.itemId);
    const key = `${n.itemId}@${n.what}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!ITEMS[n.itemId]) lines.push(`MISSING ITEM ${n.itemId} for ${n.what}`);
    else if (!s) lines.push(`NO SOURCE ${n.itemId} for ${n.what} (needed realm ${n.realm})`);
    else if (s.realm > n.realm) lines.push(`LATE ${n.itemId}: needed ${n.what} at realm ${n.realm}, first at realm ${s.realm} (${s.how})`);
  }
  // From Nascent Soul up, where the later content lives; the early abode levels may wait a realm for
  // their materials, which is only a room built a little later.
  expect(lines.filter((l) => !/at realm [0-3],/.test(l))).toEqual([]);
  // A gate pill for the immortal realms.
  expect(ITEM_LIST.some((i) => !i.baseId && (i.pill?.breachBonus ?? 0) >= 0.2 && (src.get(i.id)?.realm ?? 99) <= 9)).toBe(true);
});
