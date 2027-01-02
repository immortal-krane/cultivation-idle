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
        struct StepPiece { public string model; public Vector3 at; public float yaw; public bool slim; } // slim: a landing with its corners drawn in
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
            holes.Clear(); dugIn.Clear(); var list = land.plan["hollows"]; if (list == null) return; bool brims = !AscendantDao.Game.Route.Flag("-nobrims") && !UnityEditor.SessionState.GetBool("-nobrims", false);
            foreach (var j in list.Items)
            {
                var h = DugHole.Read(j); holes.Add(h); int m2 = 0, wet = 0, brim = 0; float most = 0f; float deepest = 0f; bool out_ = false;
                Corners(h.east - h.Far, h.north - h.Far, h.east + h.Far, h.north + h.Far, (k, e, n) =>
                {
                    float was = field[k], now = h.Dig(e, n, was); if (!Owns(U(new Vector2(e, n)))) { out_ |= now < was - 0.05f; return; }
                    if (now < was) { field[k] = now; if (was - now > 0.05f) { dugIn.Add(k); m2++; deepest = Mathf.Max(deepest, was - now); } }
                    if (brims && Brim(h, k, e, n, ref most)) { brim++; return; }
                    if (h.Wet(e, n, field[k])) { waterAt[k] = h.water; wet++; }
                });
                if (brims) Corners(h.east - h.Far - Lip, h.north - h.Far - Lip, h.east + h.Far + Lip, h.north + h.Far + Lip, (k, e, n) => { if (float.IsPositiveInfinity(h.Floor(e, n)) && Owns(U(new Vector2(e, n))) && Brim(h, k, e, n, ref most)) brim++; });
                if (brim > 0) report.Add("  " + h.id + ": a low brim of earth on " + brim + " m2, up to " + most.ToString("0.00") + " m high, where the ground round it lies lower than its water");
                report.Add("  " + h.id + ": " + m2 + " m2 dug, " + deepest.ToString("0.0") + " m at the deepest" + (wet > 0 ? ", with " + wet + " m2 of water at " + h.water + " m" : "") + (m2 == 0 ? ": THE GROUND LIES LOWER THAN IT ALREADY" : "") + (out_ ? ": it goes over the land's edge, and is NOT DUG there" : ""));
            }
        }

        const float Lip = 4f; // how far beyond a hole its brim runs out into the ground

        /// <summary>
        /// Round a pool the ground may lie a little lower than its water. The water then ran out over it as far as the hole's last ring, and ended there in the open along the squares of the ground,
        /// like a stair. So where the hole's own side has come up out of the water, the ground is brought up to that side, at most a hand over the water, and runs out beyond the last ring.
        /// Ground that lies much lower is left as it is: that is a valley, or the pool's way out. True where it was raised.
        /// </summary>
        static bool Brim(DugHole h, int k, float e, float n, ref float most)
        {
            if (float.IsNaN(h.water) || !float.IsNaN(waterAt[k])) return false; float floor = h.Floor(e, n), was = field[k], top = h.water + 0.12f; if (floor <= h.water || was >= top) return false;
            float far = Mathf.Sqrt((e - h.east) * (e - h.east) + (n - h.north) * (n - h.north)), to = float.IsPositiveInfinity(floor) ? Mathf.Lerp(top, was, Mathf.SmoothStep(0, 1, (far - h.Far) / Lip)) : Mathf.Min(floor, top);
            if (top - was > 0.6f || to - was < 0.005f) return false; field[k] = to; most = Mathf.Max(most, to - was); return true;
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
                foreach (var b in j["bed"].Items) { var bed = StepBed.Read(b); bed.half += 0.5f; beds.Add(bed); } // the ground has a corner every metre: beside a way that runs aslant the bank stood through the edge of the steps
                foreach (var s in j["steps"].Items) { string model = s["model"].AsString(); if (!Made(model)) { gone++; continue; } var c = U(EN(s["at"])); stepPieces.Add(new StepPiece { model = model, at = new Vector3(c.x, Num(s, "y", 0f), c.y), yaw = Num(s, "facing", 0f) + 180f }); }
            }
            EvenPads(list); JoinWays(list); float deepest = CutBeds(); foreach (var b in beds) Beside(b, 1f, (k, e, n) => { if (used[k] == 0) used[k] = 1; });
            report.Add("Steps up to the new places: " + list.Items.Count + " ways of " + stepPieces.Count + " pieces, cut up to " + deepest.ToString("0.0") + " m into the ground" + (gone > 0 ? "; " + gone + " pieces HAVE NO MODEL IN THE KIT: their beds are cut, and are a slope to walk on" : ""));
        }

        /// <summary>A landing lies square to the flight that comes up to it. Turned half way between two flights, its corner stood out over the lower one's last step, and nobody got past.</summary>
        static void EvenPads(JsonValue list)
        {
            int turned = 0;
            foreach (var j in list.Items)
            {
                var s = j["steps"].Items;
                for (int i = 0; i < s.Count; i++)
                {
                    if (StairPiece.Rise(s[i]["model"].AsString()) != 0f) continue; var c = U(EN(s[i]["at"])); float y = Num(s[i], "y", 0f);
                    System.Func<int, bool> under = o => o >= 0 && o < s.Count && StairPiece.Rise(s[o]["model"].AsString()) > 0f && Num(s[o], "y", 0f) <= y - 0.2f;
                    if (under(i - 1) && under(i + 1) && Mathf.Abs(Mathf.DeltaAngle(Num(s[i - 1], "facing", 0f) * 4f, Num(s[i + 1], "facing", 0f) * 4f)) > 4f)
                    {
                        // Two flights come up to it from two sides, aslant to each other: square to neither, and no wider than its corners may reach.
                        int by = stepPieces.FindIndex(p => (new Vector2(p.at.x, p.at.z) - c).sqrMagnitude < 0.01f && Mathf.Abs(p.at.y - y) < 0.05f); if (by >= 0) { var q = stepPieces[by]; q.slim = true; stepPieces[by] = q; turned++; } continue;
                    }
                    foreach (int o in new[] { i - 1, i + 1 })
                    {
                        if (o < 0 || o >= s.Count || !(StairPiece.Rise(s[o]["model"].AsString()) > 0f) || Num(s[o], "y", 0f) > y - 0.2f) continue; float yaw = Num(s[o], "facing", 0f) + 180f;
                        int at = stepPieces.FindIndex(p => (new Vector2(p.at.x, p.at.z) - c).sqrMagnitude < 0.01f && Mathf.Abs(p.at.y - y) < 0.05f); if (at < 0) break; var q = stepPieces[at];
                        if (Mathf.Abs(Mathf.DeltaAngle(q.yaw * 4f, yaw * 4f)) > 4f) { q.yaw = yaw; stepPieces[at] = q; turned++; } break;
                    }
                }
            }
            if (turned > 0) report.Add("  landings turned square to the flight below them: " + turned);
        }

        /// <summary>Two ways up of one place, the end of one a few metres from the foot of the next: the ground between is dug as well (the terrace in the Green Eye had a bank across it).</summary>
        static void JoinWays(JsonValue list)
        {
            var ends = new List<KeyValuePair<int, Vector3>>(); for (int w = 0; w < list.Items.Count; w++) { var s = list.Items[w]["steps"].Items; if (s.Count == 0) continue; if (s.Count < 2) continue; foreach (int i in new[] { 0, s.Count - 1 })
                { int o = i == 0 ? 1 : i - 1; float y = Num(s[i], "y", 0f), rise = StairPiece.Rise(s[i]["model"].AsString()); var c = Foot_(s[i], U(EN(s[o]["at"]))); ends.Add(new KeyValuePair<int, Vector3>(w, new Vector3(-c.x, rise > 0f && Num(s[o], "y", 0f) < y - 0.1f ? y + rise : y, -c.y))); } }
            for (int a = 0; a < ends.Count; a++) for (int b = a + 1; b < ends.Count; b++)
                {
                    Vector3 p = ends[a].Value, q = ends[b].Value; if (ends[a].Key == ends[b].Key || Mathf.Abs(p.y - q.y) > 0.6f || new Vector2(p.x - q.x, p.z - q.z).magnitude > 8f) continue;
                    beds.Add(new StepBed { e0 = p.x, n0 = p.z, y0 = p.y, e1 = q.x, n1 = q.z, y1 = q.y, half = 0.9f, bank = 1.5f });
                }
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
            Ditches(true); if (beds.Count == 0) { EvenWays(true); return; } int filled = FillFeet(); float again = CutBeds(); EvenWays(true); filled += FillFeet(); CutBeds(); if (filled > 0) report.Add("  ground filled up to the landings at the ends of the ways: " + filled + " m2"); WalkSteps(); System.IO.File.WriteAllLines(OutFile("place-ways.txt"), placeWays); var wet = new List<string>();
            foreach (var p in stepPieces) if (WaterHere(p.at.x, p.at.z) && waterAt[Cell(p.at.x, p.at.z)] > p.at.y + 0.1f) wet.Add((-p.at.x).ToString("0") + " E, " + (-p.at.z).ToString("0") + " N");
            if (again > 0.05f) report.Add("  the ways had heaped up to " + again.ToString("0.0") + " m of earth against the steps: cut away again"); if (wet.Count > 0) report.Add("  steps UNDER WATER at " + string.Join("; ", wet.ToArray()));
        }

        /// <summary>
        /// A lane that runs up to the lowest landing had its last metres smoothed into the slope, and the landing stood 0.4 m over it: too high for a step (the Tide-Lock Tomb).
        /// The ground round a landing at a way's end is filled up to it, and falls off at one in five. Nothing is lowered here, and no hollow deeper than 0.8 m is filled.
        /// </summary>
        static int FillFeet()
        {
            int filled = 0; var list = land.plan["climbs"]; if (list == null) return 0;
            foreach (var j in list.Items)
            {
                var s = j["steps"].Items; if (s.Count == 0) continue;
                foreach (var end in s.Count > 1 ? new[] { s[0], s[s.Count - 1] } : new[] { s[0] })
                {
                    if (StairPiece.Rise(end["model"].AsString()) != 0f) continue; var c = EN(end["at"]); float y = Num(end, "y", 0f), flat = StairPiece.Pad * 0.5f + 0.8f;
                    Corners(c.x - 6f, c.y - 6f, c.x + 6f, c.y + 6f, (k, e, n) =>
                    {
                        float d = new Vector2(e - c.x, n - c.y).magnitude, to = y - 0.04f - 0.2f * Mathf.Max(0f, d - flat), less = to - field[k];
                        if (less <= 0.02f || less > 0.8f || !float.IsNaN(waterAt[k]) || !Owns(U(new Vector2(e, n)))) return; field[k] = to; filled++;
                    });
                }
            }
            return filled;
        }

        /// <summary>The checks walk them, from the middle of each piece to the next, and a stride beyond the first and the last.</summary>
        static void WalkSteps()
        {
            var list = land.plan["climbs"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var s = j["steps"].Items; var way = s.ConvertAll(o => U(EN(o["at"]))); if (way.Count == 0) continue; string name = j["name"].AsString() + " (" + j["id"].AsString() + ")";
                var from = ComeTo(s[0], way.Count > 1 ? way[1] : way[0], name); var on = ComeTo(s[s.Count - 1], way[Mathf.Max(0, way.Count - 2)], name); way.Insert(0, from); way.Add(on);
                int old = walkedWays.FindIndex(w => w.Key == name); if (old >= 0) { placeWays.Remove(WayLine(name, walkedWays[old].Value)); walkedWays.RemoveAt(old); } Walked(name, way.ToArray()); // told anew when the ground is settled
            }
        }

        /// <summary>
        /// Where one steps on to a way's end: straight on past it, unless the ground there lies too low or too high for a step. Then from the side where it is level with it
        /// (the landing at the top of Verdigris Cut stands on the cliff's edge, and one comes to it from the houses, not out of the air). No such side is said in the report.
        /// </summary>
        static Vector2 ComeTo(JsonValue s, Vector2 from, string name)
        {
            var best = Foot_(s, from); if (StairPiece.Rise(s["model"].AsString()) != 0f) return best; float y = Num(s, "y", 0f), off = Mathf.Abs(Hat(best.x, best.y) - y); if (off <= 0.35f) return best;
            var c = U(EN(s["at"])); for (int a = 0; a < 360; a += 15) { var p = c + FwdOf(a) * (StairPiece.Pad * 0.5f + 0.7f); if ((from - c).sqrMagnitude > 0.01f && Vector2.Angle(from - c, p - c) < 60f || WaterHere(p.x, p.y)) continue; float d = Mathf.Abs(Hat(p.x, p.y) - y); if (d < off - 0.05f) { off = d; best = p; } }
            if (off > 0.35f) report.Add("    " + name + ": NO SIDE of its end at " + (-c.x).ToString("0") + " E, " + (-c.y).ToString("0") + " N is level with the ground, " + off.ToString("0.0") + " m at the best"); return best;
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
                if (root == null) { root = new GameObject("Steps"); root.isStatic = true; } var go = KitStreet.Place(root.transform, v, kitMat, p.at, p.yaw, false); if (p.slim) go.transform.localScale = new Vector3(0.71f, 1f, 0.71f);
            }
        }
    }
}
