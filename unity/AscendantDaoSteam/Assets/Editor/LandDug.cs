// The ground dug for the new places, and the steps up to them (docs/world-plan/improve/LAYOUT-FIXES.md, orders 1 and 2). A land's plan gets both from
// shared/world/spots (LandSpots.cs):
//
//   "hollows"  { id, at, rings: [[metres out, height], ...], side: { bearing, half, soft, rings }, water, walls: rock|earth }: a hole, with its lake
//   "climbs"   { id, name, wide, steps: [{ model, at, y, facing }], bed: [{ from: [e, n, y], to, half, bank }] }: a way up in pieces of the kit, each just
//              where it says, and the ground cut away under it
//
// The holes are dug before the lanes and the houses, the beds once the lanes are cut, and the beds once more after the ways have been settled, which can
// heap earth up against them. Neither ever makes the ground higher (Scripts/Core/DugGround.cs has the arithmetic, and Core.Tests holds every entry to it).
using System.Collections.Generic;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        struct StepPiece { public string model; public Vector3 at; public float yaw; }
        static readonly List<StepPiece> stepPieces = new List<StepPiece>(); static readonly List<StepBed> beds = new List<StepBed>(); static readonly List<DugHole> holes = new List<DugHole>();
        static readonly HashSet<int> dugIn = new HashSet<int>(); // the corners a hole has lowered: no grass, and no tree, below the rim

        /// <summary>Every corner of the field within a box on the map, with its place east and north.</summary>
        static void Corners(float e0, float n0, float e1, float n1, System.Action<int, float, float> take)
        {
            int x0 = Mathf.Max(0, Mathf.FloorToInt(-e1 - X0)), x1 = Mathf.Min(FW - 1, Mathf.CeilToInt(-e0 - X0)), z0 = Mathf.Max(0, Mathf.FloorToInt(-n1 - Z0)), z1 = Mathf.Min(FH - 1, Mathf.CeilToInt(-n0 - Z0));
            for (int gz = z0; gz <= z1; gz++) for (int gx = x0; gx <= x1; gx++) take(gz * FW + gx, -(X0 + gx), -(Z0 + gz));
        }

        /// <summary>The holes, before anything is laid out. The land's own water has been filled in by now.</summary>
        static void DigHoles()
        {
            holes.Clear(); dugIn.Clear(); var list = land.plan["hollows"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var h = DugHole.Read(j); holes.Add(h); int m2 = 0, wet = 0; float deepest = 0f; bool out_ = false;
                Corners(h.east - h.Far, h.north - h.Far, h.east + h.Far, h.north + h.Far, (k, e, n) =>
                {
                    float was = field[k], now = h.Dig(e, n, was); if (!Owns(U(new Vector2(e, n)))) { out_ |= now < was - 0.05f; return; }
                    if (now < was) { field[k] = now; if (was - now > 0.05f) { dugIn.Add(k); m2++; deepest = Mathf.Max(deepest, was - now); } }
                    if (h.Wet(e, n, field[k])) { waterAt[k] = h.water; wet++; }
                });
                report.Add("  " + h.id + ": " + m2 + " m2 dug, " + deepest.ToString("0.0") + " m at the deepest" + (wet > 0 ? ", with " + wet + " m2 of water at " + h.water + " m" : "") + (m2 == 0 ? ": THE GROUND LIES LOWER THAN IT ALREADY" : "") + (out_ ? ": it goes over the land's edge, and is NOT DUG there" : ""));
            }
        }

        /// <summary>What the holes' walls look like: bare rock where they are steep, as any cliff here, or bare earth.</summary>
        static void HoleWalls()
        {
            foreach (var h in holes) Corners(h.east - h.Far, h.north - h.Far, h.east + h.Far, h.north + h.Far, (k, e, n) =>
            {
                if (!dugIn.Contains(k) || used[k] != 0 && roadAt[k] > 0.2f) return; if (used[k] == 0) used[k] = 1; if (h.rock || !float.IsNaN(waterAt[k])) return;
                float x = -e, z = -n, dx = (Hat(x + 1f, z) - Hat(x - 1f, z)) * 0.5f, dz = (Hat(x, z + 1f) - Hat(x, z - 1f)) * 0.5f; soilAt[k] = Mathf.Max(soilAt[k], 0.95f * Mathf.SmoothStep(0, 1, Mathf.InverseLerp(0.2f, 0.7f, Mathf.Sqrt(dx * dx + dz * dz))));
            });
        }

        /// <summary>The ways up, out of the plan: their beds are cut, and what they are laid of is kept for the tiles.</summary>
        static void StepWays()
        {
            stepPieces.Clear(); beds.Clear(); HoleWalls(); KeepMoorings(); var list = land.plan["climbs"]; if (list == null) return; int gone = 0;
            foreach (var j in list.Items)
            {
                foreach (var b in j["bed"].Items) beds.Add(StepBed.Read(b));
                foreach (var s in j["steps"].Items) { string model = s["model"].AsString(); if (!Made(model)) { gone++; continue; } var c = U(EN(s["at"])); stepPieces.Add(new StepPiece { model = model, at = new Vector3(c.x, Num(s, "y", 0f), c.y), yaw = Num(s, "facing", 0f) + 180f }); }
            }
            float deepest = CutBeds(); foreach (var b in beds) Beside(b, 1f, (k, e, n) => { if (used[k] == 0) used[k] = 1; });
            report.Add("Steps up to the new places: " + list.Items.Count + " ways of " + stepPieces.Count + " pieces, cut up to " + deepest.ToString("0.0") + " m into the ground" + (gone > 0 ? "; " + gone + " pieces HAVE NO MODEL IN THE KIT: their beds are cut, and are a slope to walk on" : ""));
        }

        /// <summary>The ground under the steps and the banks beside them. As often as one likes: the second time does nothing that is not needed.</summary>
        static float CutBeds()
        {
            float deepest = 0f; foreach (var b in beds) Beside(b, 14f, (k, e, n) =>
            {
                // Water that stands higher than a bed would be over the steps: such a corner is left, and told below.
                if (!Owns(U(new Vector2(e, n))) || !float.IsNaN(waterAt[k])) return; float now = b.Cut(e, n, field[k]); deepest = Mathf.Max(deepest, field[k] - now); field[k] = now;
            });
            return deepest;
        }

        static void Beside(StepBed b, float far, System.Action<int, float, float> take)
        {
            Corners(Mathf.Min(b.e0, b.e1) - far, Mathf.Min(b.n0, b.n1) - far, Mathf.Max(b.e0, b.e1) + far, Mathf.Max(b.n0, b.n1) + far, (k, e, n) => { if (b.Near(e, n, far)) take(k, e, n); });
        }

        /// <summary>After everything that settles the ground: the beds are cut again, and what can be told of them now is told.</summary>
        static void StepsAgain()
        {
            Ditches(true); if (beds.Count == 0) return; float again = CutBeds(); var wet = new List<string>();
            foreach (var p in stepPieces) if (WaterHere(p.at.x, p.at.z) && waterAt[Cell(p.at.x, p.at.z)] > p.at.y + 0.1f) wet.Add((-p.at.x).ToString("0") + " E, " + (-p.at.z).ToString("0") + " N");
            if (again > 0.05f) report.Add("  the ways had heaped up to " + again.ToString("0.0") + " m of earth against the steps: cut away again"); if (wet.Count > 0) report.Add("  steps UNDER WATER at " + string.Join("; ", wet.ToArray()));
        }

        /// <summary>The checks walk them, from the middle of each piece to the next, and a stride beyond the first and the last.</summary>
        static void WalkSteps()
        {
            var list = land.plan["climbs"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var s = j["steps"].Items; var way = s.ConvertAll(o => U(EN(o["at"]))); if (way.Count == 0) continue;
                way.Insert(0, Foot_(s[0], way.Count > 1 ? way[1] : way[0])); way.Add(Foot_(s[s.Count - 1], way[Mathf.Max(0, way.Count - 2)])); Walked(j["name"].AsString() + " (" + j["id"].AsString() + ")", way.ToArray());
            }
        }

        /// <summary>The end of a piece that looks away from its neighbour, and half a metre on.</summary>
        static Vector2 Foot_(JsonValue s, Vector2 from)
        {
            var c = U(EN(s["at"])); string model = s["model"].AsString(); var d = FwdOf(Num(s, "facing", 0f) + 180f); if (StairPiece.Rise(model) == 0f && (c - from).sqrMagnitude > 0.01f) d = (c - from).normalized; else if (Vector2.Dot(c - from, d) < 0f) d = -d;
            return c + d * (StairPiece.Deep(model) * 0.5f + 0.5f);
        }

        static bool OnSteps(Vector2 p, float by) { foreach (var b in beds) if (b.Near(-p.x, -p.y, by)) return true; return false; }

        /// <summary>Nothing grows and nothing lies on the steps, whatever put it there.</summary>
        static void ClearSteps()
        {
            if (beds.Count == 0) return; int grown = plants.RemoveAll(t => OnSteps(new Vector2(t.at.x, t.at.z), 1f)), lying = dress.RemoveAll(d => d.at.y < Hat(d.at.x, d.at.z) + 1.5f && OnSteps(new Vector2(d.at.x, d.at.z), 0.6f));
            if (grown + lying > 0) report.Add("    taken off the steps: " + grown + " plants and stones, " + lying + " things");
        }

        /// <summary>No blade within a metre of the steps, nor below the rim of a hole.</summary>
        static void DugMask()
        {
            foreach (int k in dugIn) grassOff[k] = true; foreach (var b in beds) Beside(b, 1f, (k, e, n) => grassOff[k] = true);
        }

        static void StepTile(int a, int b)
        {
            GameObject root = null;
            foreach (var p in stepPieces)
            {
                if (!InTile(new Vector2(p.at.x, p.at.z), a, b)) continue; var v = kitVars.Find(o => o.name == p.model); if (v == null) { Unmade(p.model); continue; }
                if (root == null) { root = new GameObject("Steps"); root.isStatic = true; } KitStreet.Place(root.transform, v, kitMat, p.at, p.yaw, false);
            }
        }
    }
}
