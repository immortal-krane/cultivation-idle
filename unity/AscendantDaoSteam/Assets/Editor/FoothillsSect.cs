// The Azure Cloud Sword Sect on its mountain, from the kit (art/blender/steamkit/sect.py and sectspans.py): the grand
// stair that climbs its terraces, paved ways, halls facing down the climb or onto the way, the sky bridges and stair
// bridges between the peaks, what each peak is known for, and its pines. Every long piece is measured into
// sectspans.json; the kit build reads that, and a piece whose model no longer fits shows as plain beams and is reported.
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class SectSpan { public string name, kind; public Vector2 a, b; public float width, ya, yb, rise, land; public int steps; }
        static readonly List<SectSpan> sectSpans = new List<SectSpan>();
        static readonly List<Road> sectWays = new List<Road>();
        const int Flight = 20;       // steps between landings (sectspans.py uses the same)
        const float StepUp = 0.16f;

        // Width along the front and depth, as sect.py's MODELS have them.
        static readonly Dictionary<string, Vector2> SectSize = new Dictionary<string, Vector2>
        {
            { "sectHall", new Vector2(28, 17) }, { "sectHallSide", new Vector2(17, 12) }, { "sectHallGreen", new Vector2(30, 19) }, { "sectHallSideGreen", new Vector2(17, 12) },
            { "supremeHall", new Vector2(52, 34) }, { "summitHall", new Vector2(17, 12) }, { "summitPavilion", new Vector2(7, 7) }, { "sectPavilion", new Vector2(6, 6) }, { "sectPavilionGreen", new Vector2(6, 6) },
            { "sectDorm", new Vector2(22, 8.4f) }, { "sectDormGreen", new Vector2(19, 8.4f) }, { "scriptureTower", new Vector2(16, 14) }, { "scriptureTowerGreen", new Vector2(16, 14) },
            { "mountainGate", new Vector2(17, 3) }, { "innerGate", new Vector2(17, 3) }, { "spanGate", new Vector2(5.6f, 5.6f) }, { "spanGateGold", new Vector2(5.6f, 5.6f) },
            { "alchemyFurnace", new Vector2(13, 13) }, { "swordStone", new Vector2(15, 15) }, { "trialRing", new Vector2(21, 21) }, { "artifactForge", new Vector2(14, 10) },
            { "beastYard", new Vector2(18, 13) }, { "ruinHall", new Vector2(24, 14) }, { "ruinHut", new Vector2(11, 8) }
        };

        /// <summary>One building the sect wants: where, in metres across the climb (west positive) and up it from the terrace's middle; facing down the climb, or onto the nearest way.</summary>
        struct Want { public string model; public float u, v; public bool down; }
        static Want Down(string m, float u, float v) { return new Want { model = m, u = u, v = v, down = true }; }
        static Want Side(string m, float u, float v) { return new Want { model = m, u = u, v = v }; }

        // The first on a peak is its heart: the ways lead to it.
        static readonly Dictionary<string, Want[]> SectPlan = new Dictionary<string, Want[]>
        {
            { "entrance", new[] { Down("sectHall", -22, 6), Side("sectHallSide", 22, -6), Side("sectHallSide", -20, -24), Side("sectDorm", 34, 12), Side("sectDorm", 48, -2), Side("sectDorm", -48, 8), Side("sectDorm", -44, -14), Side("sectPavilion", 14, -24), Side("sectPavilion", -40, -32) } },
            { "outerLow", new[] { Down("sectHall", 26, 22), Side("sectHallSide", 20, -6), Side("sectHallSide", -30, 6), Side("sectHallSide", 46, 4), Side("sectDorm", 64, 20), Side("sectPavilion", 64, 6), Side("sectDorm", -14, 28), Side("sectDorm", -46, 24), Side("sectDorm", -46, -8), Side("sectDorm", 40, -14), Side("sectDorm", -28, -18), Side("sectPavilion", 12, 32), Side("sectPavilion", 70, -10) } },
            { "outerMid", new[] { Down("scriptureTower", -24, 10), Down("sectHall", -50, 8), Side("sectHallSide", 30, -8), Side("sectHallSide", -22, -16), Side("sectHallSide", 52, 4), Side("sectDorm", -70, 0), Side("sectDorm", -50, -14), Side("sectDorm", -60, 24), Side("sectDorm", 24, 24), Side("sectDorm", 70, 8), Side("sectDorm", 54, 18), Side("sectDorm", -76, 16), Side("sectPavilion", 12, 14), Side("sectPavilion", 40, -22) } },
            { "outerHigh", new[] { Down("sectHall", 24, 14), Side("sectHallSide", 22, -10), Side("sectHallSide", -24, -10), Side("sectHallSide", 48, 8), Side("sectHallSide", -34, -24), Side("sectDorm", 60, -6), Side("sectDorm", 44, -20), Side("sectDorm", 20, 34), Side("sectDorm", -46, 24), Side("sectDorm", -56, 4), Side("sectDorm", 62, 22), Side("sectPavilion", 10, -24), Side("sectPavilion", -50, -16) } },
            { "inner", new[] { Down("sectHallGreen", 28, 22), Down("scriptureTowerGreen", -30, 22), Side("sectHallSideGreen", 24, -8), Side("sectHallSideGreen", -24, -14), Side("sectHallSideGreen", 46, -4), Side("sectHallSideGreen", -48, 4), Side("sectHallSideGreen", 20, -34), Side("sectDormGreen", 62, 10), Side("sectDormGreen", 56, 28), Side("sectDormGreen", -56, 26), Side("sectDormGreen", -62, -12), Side("sectDormGreen", -40, -34), Side("sectDormGreen", 44, -30), Side("sectPavilion", 12, 40), Side("sectPavilion", -14, 40) } },
            { "innerHigh", new[] { Down("sectHallGreen", 0, 18), Side("sectHallSideGreen", 26, 0), Side("sectHallSideGreen", -26, 2), Side("sectHallSideGreen", 34, 18), Side("sectHallSideGreen", -36, 18), Side("sectDormGreen", -44, -4), Side("sectDormGreen", -28, -20), Side("sectDormGreen", 22, -20), Side("sectPavilion", 14, 34), Side("sectPavilion", -16, 34) } },
            { "supreme", new[] { Down("supremeHall", 0, 8), Side("summitHall", 34, -18), Side("summitHall", -32, -14), Down("summitHall", 0, 38), Side("summitPavilion", 36, 12), Side("summitPavilion", -38, 12), Side("summitPavilion", 15, -36), Side("summitPavilion", -15, -36), Side("summitPavilion", 24, 36), Side("summitPavilion", -24, 36), Side("summitPavilion", 44, -2), Side("summitPavilion", -44, -2), Side("summitPavilion", 24, -30), Side("summitPavilion", -24, -30) } },
            { "sword", new[] { Down("swordStone", 0, -4), Down("sectHallSideGreen", -18, 14), Side("sectHallSideGreen", 24, -6), Side("sectHallSideGreen", -24, -10), Side("sectDormGreen", 0, -28), Side("sectPavilion", -36, -16), Side("sectPavilion", -30, 6), Side("sectDormGreen", 28, 16) } },
            { "alchemy", new[] { Down("alchemyFurnace", -8, 0), Side("sectHallSideGreen", 24, 8), Side("sectHallSideGreen", -30, 8), Side("sectHallSideGreen", 22, -12), Side("sectDormGreen", -24, -20), Side("sectPavilion", 12, 24), Side("sectPavilion", 34, -6), Side("sectDormGreen", 6, -26) } },
            { "beast", new[] { Down("beastYard", -8, 2), Down("beastYard", -20, 18), Side("sectHallSideGreen", 22, -4), Side("sectHallSideGreen", -12, -20), Side("sectDormGreen", -30, -2), Side("sectPavilion", 12, -18), Side("sectDormGreen", 20, 16) } },
            { "trial", new[] { Down("trialRing", -4, -6), Side("sectHallSideGreen", 22, -10), Side("sectDormGreen", -26, 8), Side("sectPavilion", -12, 20), Side("sectPavilion", 20, 8), Side("sectPavilion", -28, -14), Side("sectDormGreen", 4, 28) } },
            { "artifact", new[] { Down("artifactForge", 0, -6), Down("artifactForge", -20, 2), Side("sectHallSideGreen", 20, 4), Side("sectHallSideGreen", -24, -18), Side("sectDormGreen", 4, -26), Side("sectPavilion", -8, 12), Side("sectDormGreen", 26, -14) } },
            { "abandoned", new[] { Down("ruinHall", 12, 4), Side("ruinHall", 0, -16), Side("ruinHut", -16, -6), Side("ruinHut", 20, -12), Side("ruinHut", 14, 18) } }
        };

        /// <summary>What each hall of a place is for, in the order SectPlan names them (the plans of art/blender/steamkit/sectrooms.py).</summary>
        static readonly Dictionary<string, string[]> SectUses = new Dictionary<string, string[]>
        {
            { "entrance", new[] { "mission", "study", "infirmary" } },
            { "outerLow", new[] { "refectory", "talismans", "armoury", "meditation" } },
            { "outerMid", new[] { "lecture", "study", "meditation", "talismans" } },
            { "outerHigh", new[] { "treasury", "armoury", "meditation", "infirmary", "study" } },
            { "inner", new[] { "lecture", "study", "pills", "quarters", "meditation", "quarters" } },
            { "innerHigh", new[] { "council", "quarters", "meditation", "talismans", "quarters" } },
            { "supreme", new[] { "throne", "quarters", "meditation", "quarters" } },
            { "sword", new[] { "armoury", "meditation", "quarters" } },
            { "alchemy", new[] { "pills", "pills", "quarters" } },
            { "beast", new[] { "infirmary", "quarters" } },
            { "trial", new[] { "armoury" } },
            { "artifact", new[] { "study", "quarters" } }
        };

        /// <summary>What the i-th building of a place is for; null where one cannot go in.</summary>
        static string SectUse(string id, Want[] wants, int i)
        {
            System.Predicate<string> hall = m => m.StartsWith("sectHall") || m == "supremeHall" || m == "summitHall";
            string model = wants[i].model; if (model.StartsWith("sectDorm")) return "dorm"; if (model.StartsWith("scriptureTower")) return "scriptures";
            string[] uses; if (!hall(model) || !SectUses.TryGetValue(id, out uses)) return null;
            int at = 0; for (int k = 0; k < i; k++) if (hall(wants[k].model)) at++;
            return uses[at];
        }

        // ------------------------------------------------------------------ the grand stair

        /// <summary>The climb from terrace to terrace: each leg between two shelves is one broad stair as long as its height asks, the ground cut and filled to carry it; paved way between.</summary>
        static void GrandStair(JsonValue stair, JsonValue sc)
        {
            sectSpans.Clear(); sectWays.Clear();
            if (stair == null || sc == null) return;
            var pts = new List<Vector2>(); foreach (var p in stair["points"].Items) pts.Add(EN(p));
            var tiers = sc["tiers"].Items; float w = Num(stair, "width", 8), hw = w * 0.5f; int total = 0;
            var from = pts[0]; // where the paved way of this shelf begins
            for (int i = 0; i + 1 < Mathf.Min(pts.Count, tiers.Count); i++)
            {
                Vector2 A = pts[i], B = pts[i + 1]; float ya = Num(tiers[i], "height", 0), yb = Num(tiers[i + 1], "height", 0), len = Vector2.Distance(A, B); var d = (B - A) / len;
                float s0 = len, s1 = 0;
                for (float s = 0; s <= len; s += 0.5f) { var u = U(A + d * s); if (Hat(u.x, u.y) > ya + 1f) { s0 = s; break; } }
                for (float s = len; s >= 0; s -= 0.5f) { var u = U(A + d * s); if (Hat(u.x, u.y) < yb - 1f) { s1 = s; break; } }
                int steps = Mathf.CeilToInt((yb - ya) / StepUp); const float land = 1.8f;
                float run = Mathf.Min(steps * 0.32f + steps / Flight * land, len - 8f), mid = Mathf.Clamp((s0 + s1) * 0.5f, run * 0.5f + 3f, len - run * 0.5f - 3f);
                var a = A + d * (mid - run * 0.5f); var b = A + d * (mid + run * 0.5f);
                StairBed(A, d, len, mid - run * 0.5f, mid + run * 0.5f, ya, yb, hw + 1.1f);
                var span = new SectSpan { name = "sectStair_" + i, kind = "grand", a = U(a), b = U(b), width = w, ya = ya, yb = yb, steps = steps, land = land };
                sectSpans.Add(span); StairBeams(span); Pave(a, b, w + 2f);
                Way(w, from, A, a - d * 0.1f);
                from = b + d * 0.1f; total += steps;
            }
            Way(w, from, pts[Mathf.Min(pts.Count, tiers.Count) - 1]);
            report.Add("  the sect's grand stair: " + sectSpans.Count + " climbs, " + total + " steps");
        }

        /// <summary>The ground along one leg: level at each end, and just under the steps where it climbs.</summary>
        static void StairBed(Vector2 A, Vector2 d, float len, float s0, float s1, float ya, float yb, float half)
        {
            const float ease = 5f; float reach = half + ease; var B = A + d * len;
            for (float e = Mathf.Floor(Mathf.Min(A.x, B.x) - reach); e <= Mathf.Max(A.x, B.x) + reach; e += 1f)
                for (float n = Mathf.Floor(Mathf.Min(A.y, B.y) - reach); n <= Mathf.Max(A.y, B.y) + reach; n += 1f)
                {
                    var o = new Vector2(e, n) - A; float s = Vector2.Dot(o, d), lat = Mathf.Abs(o.x * d.y - o.y * d.x);
                    if (s < 0 || s > len || lat > reach) continue;
                    var u = U(new Vector2(e, n)); int k = Cell(u.x, u.y);
                    if (!float.IsNaN(waterAt[k])) continue;
                    float want = Mathf.Lerp(ya, yb, Mathf.InverseLerp(s0, s1, s));
                    if (s > s0 && s < s1) want -= Mathf.Min(0.45f, Mathf.Min(s - s0, s1 - s) * 0.3f + 0.05f);
                    float t = Mathf.SmoothStep(0, 1, (lat - half) / ease);
                    field[k] = Mathf.Lerp(want, field[k], t);
                }
        }

        /// <summary>A paved way through these points (east, north): marked on the ground, and laid with the avenues' slabs.</summary>
        static void Way(float width, params Vector2[] en)
        {
            var p = new List<Vector2>();
            foreach (var q in en) if (p.Count == 0 || Vector2.Distance(p[p.Count - 1], U(q)) > 0.5f) p.Add(U(q));
            if (p.Count < 2) return;
            for (int i = 0; i + 1 < p.Count; i++) Pave(U(p[i]), U(p[i + 1]), width, 0.9f);
            sectWays.Add(new Road { id = "sectWay" + sectWays.Count, kind = "street", width = width, pts = p });
        }

        /// <summary>What you stand on along a stair span: a box for each step, each twentieth reaching on as a landing (sectspans.py steps_of).</summary>
        static void StairBeams(SectSpan s)
        {
            var A = new Vector3(s.a.x, s.ya, s.a.y); var flat = new Vector3(s.b.x - s.a.x, 0, s.b.y - s.a.y); float span = flat.magnitude; var dir = flat / span;
            float tread = (span - s.steps / Flight * s.land) / s.steps, up = (s.yb - s.ya) / s.steps, x = 0, y = s.ya; var rot = Quaternion.LookRotation(dir, Vector3.up);
            for (int k = 0; k < s.steps; k++)
            {
                y += up; float len = tread + ((k + 1) % Flight == 0 ? s.land : 0f);
                var c = A + dir * (x + len * 0.5f); c.y = y - 0.15f;
                beams.Add(new Beam { c = c, rot = rot, size = new Vector3(s.width, 0.3f, len + 0.02f), mat = s.kind == "grand" ? "stone" : "bridge", deck = true, bridge = s.name });
                x += len;
            }
        }

        // ------------------------------------------------------------------ the buildings

        static bool SectPlace(JsonValue sc, string id, out Vector2 c, out float y, out float r)
        {
            foreach (var p in sc["peaks"].Items) if (p["id"].AsString() == id) { c = EN(p["at"]); y = Num(p, "terrace", 150); r = Num(p, "radius", 40); return true; }
            foreach (var t in sc["tiers"].Items) if (t["id"].AsString() == id) { c = EN(t["at"]); y = Num(t, "height", 100); r = Mathf.Min(Num(t, "across", 60), Num(t, "along", 40)); return true; }
            c = Vector2.zero; y = 0; r = 0; return false;
        }

        static void SectFeet(JsonValue fh, JsonValue plan)
        {
            var sc = fh["sect"];
            var up = (EN(sc["axis"]["to"]) - EN(sc["axis"]["from"])).normalized; var west = new Vector2(-up.y, up.x);
            var ends = SkyBridges(sc);
            Gateways(up);
            int total = 2, wantAll = 2;
            foreach (var pj in plan.Items)
            {
                bool peak = pj["tier"] == null; string id = (peak ? pj["peak"] : pj["tier"]).AsString();
                Vector2 c; float level, rr; Want[] wants;
                if (!SectPlace(sc, id, out c, out level, out rr) || !SectPlan.TryGetValue(id, out wants)) { report.Add("  sect, " + id + ": no plan"); continue; }
                string cat = id == "supreme" ? "sectSummit" : id == "abandoned" ? "ruin" : peak || id.StartsWith("inner") ? "sectInner" : "sect";
                Foot heart = null; int got = 0; var missed = "";
                for (int i = 0; i < wants.Length; i++)
                {
                    if (cat == "sectInner" && wants[i].model == "sectPavilion") wants[i].model = "sectPavilionGreen";
                    var f = SectBuilding(wants[i], c, up, west, level, cat);
                    if (f == null) { missed += " " + wants[i].model; continue; }
                    f.use = SectUse(id, wants, i); feet.Add(f); got++; Tally("sect: " + wants[i].model);
                    if (i != 0) continue;
                    heart = f;
                    PeakWays(id, peak, c, heart, level, ends);
                }
                total += got; wantAll += wants.Length;
                report.Add("  sect, " + id + ": " + got + " of " + wants.Length + (missed.Length > 0 ? " (no room for" + missed + ")" : ""));
            }
            report.Add("  the sect: " + total + " of " + wantAll);
        }

        /// <summary>The mountain gate across the road as it reaches the first terrace, and the inner sect's gate at the head of its stair.</summary>
        static void Gateways(Vector2 up)
        {
            var first = sectSpans.Find(s => s.name == "sectStair_0"); var inner = sectSpans.Find(s => s.name == "sectStair_3");
            if (first == null || inner == null) return;
            Road road = null; float best = 60f; Vector2 foot = Vector2.zero;
            foreach (var r in roads)
            {
                if (r.pts.Count < 12 || r.id.StartsWith("city")) continue;
                foreach (var end in new[] { r.pts[0], r.pts[r.pts.Count - 1] }) { float dd = Vector2.Distance(end, sectWays[0].pts[0]); if (dd < best) { best = dd; road = r; foot = end; } }
            }
            if (road != null)
            {
                bool last = road.pts[road.pts.Count - 1] == foot; int i = last ? road.pts.Count - 11 : 10; // 20 m before the way begins
                var d = (road.pts[i + 1] - road.pts[i - 1]).normalized * (last ? -1f : 1f); // down the road, the way visitors come from
                AcrossWay("mountainGate", U(road.pts[i]), U(d), "sect");
            }
            else report.Add("    the mountain gate: no road reaches the sect");
            var up3 = U(inner.b - inner.a).normalized;
            AcrossWay("innerGate", U(inner.b) + up3 * 4f, -up3, "sectInner");
        }

        static void AcrossWay(string model, Vector2 en, Vector2 front, string cat)
        {
            var z = SectSize[model]; var u = U(en);
            feet.Add(Named(new Foot { c = u, yaw = YawOf(new Vector2(-front.y, front.x)), w = z.x, d = z.y, y = Hat(u.x, u.y), height = 8f, cat = cat, fixedY = true }, model, front));
            Tally("sect: " + model);
        }

        /// <summary>The free spot nearest the one the plan names.</summary>
        static Foot SectBuilding(Want q, Vector2 c, Vector2 up, Vector2 west, float level, string cat)
        {
            var size = SectSize[q.model]; var target = c + west * q.u + up * q.v;
            for (float r = 0; r <= 70f; r += 2f)
            {
                int n = r < 1f ? 1 : Mathf.CeilToInt(r * 2.2f);
                for (int k = 0; k < n; k++)
                {
                    float a = k * Mathf.PI * 2f / n; var en = target + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r;
                    var u = U(en); if (Mathf.Abs(Hat(u.x, u.y) - level) > 1.3f) continue;
                    var facing = q.down ? -up : OntoWay(en, up, west);
                    foreach (var front in q.down ? new[] { facing } : new[] { facing, -up, west, -west })
                    {
                        var f = Named(new Foot { c = u, yaw = YawOf(new Vector2(-front.y, front.x)), w = size.x, d = size.y, y = level, height = 6f, roof = 2f, cat = cat }, q.model, front);
                        if (SectRoom(f, level)) return f;
                    }
                }
            }
            return null;
        }

        /// <summary>Of the four ways a building can face, the one towards the nearest paved way.</summary>
        static Vector2 OntoWay(Vector2 en, Vector2 up, Vector2 west)
        {
            var p = U(en); float best = float.MaxValue; var to = -up;
            foreach (var w in sectWays)
                for (int i = 0; i + 1 < w.pts.Count; i++)
                {
                    Vector2 a = w.pts[i], ab = w.pts[i + 1] - a; var q = a + ab * Mathf.Clamp01(Vector2.Dot(p - a, ab) / Mathf.Max(1e-4f, ab.sqrMagnitude)); float dd = (q - p).sqrMagnitude;
                    if (dd < best) { best = dd; to = U(q - p); }
                }
            var pick = -up; float most = float.MinValue;
            foreach (var d in new[] { -up, up, west, -west }) { float v = Vector2.Dot(d, to); if (v > most) { most = v; pick = d; } }
            return pick;
        }

        static bool SectRoom(Foot f, float level)
        {
            var ex = Ax(f.yaw); var ez = Az(f.yaw); float hd = f.d * 0.5f + 1f, hw = f.w * 0.5f + 1f; // a metre of level ground all round
            int nd = Mathf.CeilToInt(hd * 2f / 1.5f), nw = Mathf.CeilToInt(hw * 2f / 1.5f);
            for (int i = 0; i <= nd; i++)
                for (int j = 0; j <= nw; j++)
                {
                    var p = f.c + ex * (-hd + 2f * hd * i / nd) + ez * (-hw + 2f * hw * j / nw); int k = Cell(p.x, p.y);
                    if (roadAt[k] > 0.25f || !float.IsNaN(waterAt[k]) || Mathf.Abs(field[k] - level) > 1.4f) return false;
                }
            // Room before the door too, so no hall opens onto another's back.
            var front = f.c + ex * (f.face * (hd + 2f));
            foreach (var o in feet) if (Overlap(f, o, 3f) || InFoot(o, front, 1f)) return false;
            foreach (var o in feet) if (o.face != 0 && o.cat != null && (o.cat.StartsWith("sect") || o.cat == "ruin") && InFoot(f, o.c + Ax(o.yaw) * (o.face * (o.d * 0.5f + 3f)), 1f)) return false;
            return true;
        }

        /// <summary>The paved forecourt before a place's heart, and a way to it from each bridge's end, round its corners where it stands between.</summary>
        static void PeakWays(string id, bool peak, Vector2 c, Foot heart, float level, List<KeyValuePair<string, Vector2>> ends)
        {
            var fwd = U(Ax(heart.yaw) * heart.face); var side = new Vector2(-fwd.y, fwd.x); var hc = U(heart.c);
            float hw = heart.w * 0.5f, hd = heart.d * 0.5f;
            if (id == "abandoned") return;
            var fore = hc + fwd * (hd + 0.6f);
            if (id == "supreme") { var stop = fore; while (Vector2.Distance(stop, fore) < 26f) { var u = U(stop + fwd * 4f); if (Mathf.Abs(Hat(u.x, u.y) - level) > 1.5f) break; stop += fwd; } Smooth(fore, stop, level, 13f); Way(22f, fore, stop); }
            else if (peak) { Smooth(fore, fore + fwd * 6f, level, 6f); Way(10f, fore, fore + fwd * 6f); }
            foreach (var e in ends)
            {
                if (e.Key != id) continue;
                var way = WayRound(e.Value, peak ? hc + fwd * (hd + 4f) : c, level, 1.6f) ?? WayRound(e.Value, peak ? hc + fwd * (hd + 4f) : c, level, 0.7f); // a tighter squeeze past a crag if need be
                if (way == null) { report.Add("    the sect: no level way from a bridge to the middle of " + id); continue; }
                for (int i = 0; i + 1 < way.Count; i++) Smooth(way[i], way[i + 1], level, 2.6f);
                Way(4f, way.ToArray());
            }
        }

        /// <summary>The shortest level way across a terrace (east, north), round its crag and its buildings, then pulled straight.</summary>
        static List<Vector2> WayRound(Vector2 a, Vector2 b, float level, float room)
        {
            const int N = 81; const float C = 1.5f; var mid = (a + b) * 0.5f - Vector2.one * (N - 1) * C * 0.5f;
            System.Func<Vector2, bool> open = en =>
            {
                var u = U(en);
                for (int i = 0; i < 9; i++) if (Mathf.Abs(Hat(u.x + (i % 3 - 1) * room, u.y + (i / 3 - 1) * room) - level) > 1.8f) return false;
                foreach (var f in feet) if (InFoot(f, u, room + 1f)) return false;
                return true;
            };
            var free = new bool[N * N]; for (int k = 0; k < N * N; k++) free[k] = open(mid + new Vector2(k % N, k / N) * C);
            System.Func<Vector2, int> at = p => Mathf.Clamp(Mathf.RoundToInt((p.x - mid.x) / C), 0, N - 1) + N * Mathf.Clamp(Mathf.RoundToInt((p.y - mid.y) / C), 0, N - 1);
            int from = at(a), to = at(b); free[from] = free[to] = true;
            var far = new float[N * N]; var came = new int[N * N]; var done = new bool[N * N]; for (int k = 0; k < far.Length; k++) { far[k] = float.MaxValue; came[k] = -1; }
            var heap = new MinHeap(); far[from] = 0; heap.Push(from, 0);
            while (heap.Count > 0)
            {
                int k = heap.Pop(); if (done[k]) continue; done[k] = true; if (k == to) break;
                for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++)
                {
                    int x = k % N + dx, y = k / N + dy; if (dx == 0 && dy == 0 || x < 0 || y < 0 || x >= N || y >= N) continue;
                    int m = y * N + x; if (!free[m]) continue; float v = far[k] + (dx != 0 && dy != 0 ? 1.414f : 1f);
                    if (v < far[m]) { far[m] = v; came[m] = k; heap.Push(m, v); }
                }
            }
            if (!done[to]) return null;
            var path = new List<Vector2> { b }; for (int k = came[to]; k >= 0 && k != from; k = came[k]) path.Add(mid + new Vector2(k % N, k / N) * C); path.Add(a); path.Reverse();
            var way = new List<Vector2> { a };
            for (int i = 0; i < path.Count - 1;)
            {
                int j = path.Count - 1;
                for (; j > i + 1; j--) { bool clear = true; float len = Vector2.Distance(path[i], path[j]); for (float t = 1f; t < len - 1f && clear; t += 1f) clear = open(Vector2.Lerp(path[i], path[j], t / len)); if (clear) break; }
                way.Add(path[j]); i = j;
            }
            return way;
        }

        /// <summary>Takes the small bumps out of a terrace along a way: to its level within `half`, eased over 3 m, never over an edge.</summary>
        static void Smooth(Vector2 a, Vector2 b, float level, float half, float most = 2.6f)
        {
            float len = Vector2.Distance(a, b), reach = half + 3f; if (len < 0.1f) return; var d = (b - a) / len;
            for (float e = Mathf.Floor(Mathf.Min(a.x, b.x) - reach); e <= Mathf.Max(a.x, b.x) + reach; e += 1f)
                for (float n = Mathf.Floor(Mathf.Min(a.y, b.y) - reach); n <= Mathf.Max(a.y, b.y) + reach; n += 1f)
                {
                    var o = new Vector2(e, n) - a; float s = Vector2.Dot(o, d), lat = Mathf.Abs(o.x * d.y - o.y * d.x);
                    if (s < -1f || s > len + 1f || lat > reach) continue;
                    var u = U(new Vector2(e, n)); int k = Cell(u.x, u.y);
                    if (!float.IsNaN(waterAt[k]) || Mathf.Abs(field[k] - level) > most) continue;
                    field[k] = Mathf.Lerp(level, field[k], Mathf.SmoothStep(0, 1, (lat - half) / 3f));
                }
        }

        // ------------------------------------------------------------------ the sky bridges

        /// <summary>Lays every sky bridge and gives back where each comes down, by the place it lands on.</summary>
        static List<KeyValuePair<string, Vector2>> SkyBridges(JsonValue sc)
        {
            var ends = new List<KeyValuePair<string, Vector2>>(); var sb = sc["skyBridges"];
            if (sb == null) return ends;
            foreach (var pair in sb.Items)
            {
                string ia = pair.Items[0].AsString(), ib = pair.Items[1].AsString();
                Vector2 ca, cb; float ya, yb, r;
                if (!SectPlace(sc, ia, out ca, out ya, out r) || !SectPlace(sc, ib, out cb, out yb, out r)) continue;
                if (yb < ya) { var t = ia; ia = ib; ib = t; var tc = ca; ca = cb; cb = tc; float ty = ya; ya = yb; yb = ty; } // every span climbs from a to b
                // Try the straight line between the terraces, then lines beside it, until both ends land on the
                // terrace (not on a crag) and nothing stands in the way below the deck.
                var dir = (cb - ca).normalized; var perp = new Vector2(-dir.y, dir.x);
                Vector2 ra = ca, rb = cb; float span = 0, slope = 0; bool found = false;
                // First only lines that come down on level ground both ends, clear of crags and other bridges; failing that, the same with the line
                // turned a little, each end shifted by itself; failing that, any.
                var straight = dir;
                for (int pass = 0; pass < 3 && !found; pass++)
                for (int oi = 0; oi <= 20; oi++)
                for (int oj = pass == 1 ? 0 : oi; oj <= (pass == 1 ? 20 : oi); oj++)
                {
                    int strict = pass < 2 ? 1 : 0;
                    if (found && slope <= 0.32f) break;
                    Vector2 sa = ca + perp * ((oi + 1) / 2 * 5f * (oi % 2 == 0 ? 1f : -1f)), sbb = cb + perp * ((oj + 1) / 2 * 5f * (oj % 2 == 0 ? 1f : -1f));
                    dir = pass == 1 ? (sbb - sa).normalized : straight;
                    var ua = U(sa); var ub = U(sbb);
                    if (Mathf.Abs(Hat(ua.x, ua.y) - ya) > 1.5f || Mathf.Abs(Hat(ub.x, ub.y) - yb) > 1.5f) continue;
                    float total = Vector2.Distance(sa, sbb);
                    Vector2 pa = sa, pb = sbb;
                    for (float t = 0; t < total; t += 1f) { var u = U(sa + dir * t); float g = Hat(u.x, u.y); if (g < ya - 1.5f || g > ya + 3f) break; pa = sa + dir * t; }
                    for (float t = 0; t < total; t += 1f) { var u = U(sbb - dir * t); float g = Hat(u.x, u.y); if (g < yb - 1.5f || g > yb + 3f) break; pb = sbb - dir * t; }
                    float sp = Vector2.Dot(pb - pa, dir);
                    if (sp < 10f || strict == 1 && (!LevelLanding(pa, dir, ya) || !LevelLanding(pb, -dir, yb))) continue;
                    float sl = Mathf.Abs(yb - ya) / sp;
                    bool blocked = false;
                    for (float t = 2f; t < sp - 2f; t += 1f)
                    {
                        float f = t / sp; var u = U(pa + dir * t);
                        float deck = Mathf.Lerp(ya, yb, f) - sp * 0.025f * 4f * f * (1 - f);
                        if (Hat(u.x, u.y) > deck - 2f) { blocked = true; break; }
                    }
                    if (blocked) continue;
                    if (found && sl >= slope) continue; // keep the gentlest line found
                    ra = pa; rb = pb; span = sp; slope = sl; found = true;
                }
                if (found) dir = (rb - ra).normalized;
                if (!found || slope > 0.5f)
                {
                    report.Add("  sky bridge " + ia + " to " + ib + ": left out (" + (found ? "slope " + (slope * 100).ToString("0") + "%" : "no clear line between the terraces") + ")");
                    continue;
                }
                string name = "sectSpan_" + ia + "_" + ib + "_";
                if (slope > 0.32f)
                {
                    // Too steep to sag on chains: a stair bridge, steps 16 cm high, a landing every twentieth; in lengths of five flights.
                    int steps = Mathf.CeilToInt((yb - ya) / StepUp); const float land = 1.6f;
                    float tread = (span - steps / Flight * land) / steps, x = 0, y = ya, each = (yb - ya) / steps;
                    for (int k = 0, part = 0; k < steps; part++)
                    {
                        int n = Mathf.Min(Flight * 5, steps - k); if (steps - k - n < Flight * 2) n = steps - k;
                        float len = n * tread + n / Flight * land;
                        var s = new SectSpan { name = name + part, kind = "stair", a = U(ra + dir * x), b = U(ra + dir * (x + len)), width = 3f, ya = y, yb = y + each * n, steps = n, land = land };
                        sectSpans.Add(s); StairBeams(s); RailBeams(s);
                        x += len; y += each * n; k += n;
                    }
                    Tally("sect: stair bridges");
                    report.Add("  sky bridge " + ia + " to " + ib + ": a stair bridge, " + span.ToString("0") + " m, " + (slope * 100).ToString("0") + "%, " + steps + " steps");
                }
                else
                {
                    // A chain bridge sagging a little, in lengths of about 80 m that share one curve.
                    float sag = span * 0.025f, clear = float.MaxValue; int parts = Mathf.Max(1, Mathf.RoundToInt(span / 80f));
                    System.Func<float, float> curve = t => Mathf.Lerp(ya, yb, t) - sag * 4f * t * (1 - t);
                    for (int p = 0; p < parts; p++)
                    {
                        float t0 = p / (float)parts, t1 = (p + 1f) / parts;
                        var s = new SectSpan { name = name + p, kind = "chain", a = U(ra + dir * (span * t0)), b = U(ra + dir * (span * t1)), width = 3f, ya = curve(t0), yb = curve(t1), rise = -sag / (parts * parts) };
                        sectSpans.Add(s); int from = beams.Count, n = Mathf.CeilToInt(span / parts / 3f);
                        for (int q = 0; q < n; q++)
                        {
                            float q0 = Mathf.Lerp(t0, t1, q / (float)n), q1 = Mathf.Lerp(t0, t1, (q + 1f) / n); Vector2 e0 = U(ra + dir * (span * q0)), e1 = U(ra + dir * (span * q1));
                            Deck(new Vector3(e0.x, curve(q0), e0.y), new Vector3(e1.x, curve(q1), e1.y), 3f, 0.3f, "bridge");
                            if (q0 > 0.08f && q1 < 0.92f) clear = Mathf.Min(clear, curve(q0) - Hat(e0.x, e0.y));
                        }
                        for (int i = from; i < beams.Count; i++) beams[i].bridge = s.name;
                    }
                    Tally("sect: sky bridges");
                    report.Add("  sky bridge " + ia + " to " + ib + ": " + span.ToString("0") + " m, " + (slope * 100).ToString("0") + "%, at least " + clear.ToString("0") + " m over the ground");
                }
                float bow = slope > 0.32f ? 0f : 0.1f; // a sagging deck leaves each end a little steeper
                Landing(ia, ra, dir, ya, slope - bow, ends); Landing(ib, rb, -dir, yb, -slope - bow, ends);
            }
            return ends;
        }

        static bool LevelLanding(Vector2 at, Vector2 on, float y)
        {
            var side = new Vector2(-on.y, on.x); int bad = 0;
            for (float b = 1f; b <= 11f; b += 1f) for (float l = -3f; l <= 3f; l += 1.5f) { var u = U(at - on * b + side * l); if (Mathf.Abs(Hat(u.x, u.y) - y) > 1.4f) bad++; }
            foreach (var f in feet) if (f.model != null && f.model.StartsWith(Drawn + "spanGate") && Vector2.Distance(f.c, U(at - on * 3f)) < 13f) return false;
            return bad <= 4;
        }

        /// <summary>The roofed gateway where a bridge comes down, on level ground, and the first steps of its way. `on` points out along the bridge, whose deck climbs `grade` that way.</summary>
        static void Landing(string id, Vector2 at, Vector2 on, float y, float grade, List<KeyValuePair<string, Vector2>> ends)
        {
            Smooth(at - on * 11f, at - on * 0.5f, y, 3.2f, 9f); // cut level into a crag's foot, or filled out, where it must be
            var side = new Vector2(-on.y, on.x);
            for (float b = -0.5f; b <= 12f; b += 0.5f) for (float l = -3f; l <= 3f; l += 0.5f) // no ground through the deck
                { var u = U(at + on * b + side * l); int k = Cell(u.x, u.y); if (float.IsNaN(waterAt[k])) field[k] = Mathf.Min(field[k], y + grade * Mathf.Max(0f, b) - 0.5f + (b < 0 ? 0.45f : 0f)); }
            AcrossWay(id == "supreme" ? "spanGateGold" : "spanGate", at - on * 2.85f, -on, id == "supreme" ? "sectSummit" : "sectInner");
            feet[feet.Count - 1].y = y - 0.05f;
            Way(4f, at - on * 5.7f, at - on * 9f);
            ends.Add(new KeyValuePair<string, Vector2>(id, at - on * 9f));
        }

        static void RailBeams(SectSpan s)
        {
            var A = new Vector3(s.a.x, s.ya, s.a.y); var B = new Vector3(s.b.x, s.yb, s.b.y); var across = Vector3.Cross(Vector3.up, (B - A).normalized).normalized;
            foreach (int k in new[] { -1, 1 })
                beams.Add(new Beam { c = (A + B) * 0.5f + across * (k * 1.42f) + Vector3.up, rot = Quaternion.LookRotation((B - A).normalized, Vector3.up), size = new Vector3(0.12f, 0.12f, (B - A).magnitude), mat = "bridge", bridge = s.name });
        }

        // ------------------------------------------------------------------ the kit's pieces

        /// <summary>Measures the sect's long pieces for the kit build, and gives each its model where one fits (after BridgePicks, which begins the list).</summary>
        static void SectSpanPicks()
        {
            var ci = CultureInfo.InvariantCulture; var rows = new List<string>(); int drawn = 0, plain = 0;
            foreach (var s in sectSpans)
            {
                float span = Vector2.Distance(s.a, s.b);
                rows.Add(string.Format(ci, " {{\"name\": \"{0}\", \"kind\": \"{1}\", \"span\": {2:0.###}, \"width\": {3:0.###}, \"ya\": {4:0.###}, \"yb\": {5:0.###}, \"rise\": {6:0.####}, \"steps\": {7}, \"land\": {8:0.##}}}", s.name, s.kind, span, s.width, s.ya, s.yb, s.rise, s.steps, s.land));
                var v = kitVars.Find(x => x.name == s.name);
                if (v == null || Mathf.Abs(v.w - span) > 0.1f || Mathf.Abs(v.eave - (s.yb - s.ya)) > 0.06f) { plain++; continue; }
                bridgePicks.Add(new BridgePick { b = new BridgeRec { road = "sect", name = s.name, a = s.a, b = s.b, width = s.width, ya = s.ya, yb = s.yb, rise = s.rise }, v = v, c = (s.a + s.b) * 0.5f }); drawn++;
                beams.RemoveAll(x => x.bridge == s.name && !x.deck);
                foreach (var x in beams) if (x.bridge == s.name) x.drawn = false;
            }
            string path = Path.GetFullPath(Path.Combine(Application.dataPath, "../../../art/blender/steamkit/sectspans.json")), json = "{\"spans\": [\n" + string.Join(",\n", rows.ToArray()) + "\n]}\n";
            if (Directory.Exists(Path.GetDirectoryName(path)) && (!File.Exists(path) || File.ReadAllText(path) != json)) File.WriteAllText(path, json);
            report.Add("  the sect's stairs and sky bridges from the kit: " + drawn + " lengths" + (plain > 0 ? ", " + plain + " still plain (run art/blender/steamkit/build.py, then build the world again)" : ""));
        }

        // ------------------------------------------------------------------ pines and lanterns

        /// <summary>Old pines on every terrace, most where the ground breaks away; stone lanterns along the paved ways.</summary>
        static int SectTrees(JsonValue sc)
        {
            if (sc == null) return 0;
            int trees = 0; var rnd = new System.Random(4099);
            var all = new List<KeyValuePair<JsonValue, bool>>(); foreach (var t in sc["tiers"].Items) all.Add(new KeyValuePair<JsonValue, bool>(t, false)); foreach (var p in sc["peaks"].Items) all.Add(new KeyValuePair<JsonValue, bool>(p, true));
            foreach (var kv in all)
            {
                var c = EN(kv.Key["at"]); bool peak = kv.Value; float level = Num(kv.Key, peak ? "terrace" : "height", 100), reach = peak ? Num(kv.Key, "radius", 40) : Num(kv.Key, "across", 60) + 4f;
                bool ruined = kv.Key["id"].AsString() == "abandoned"; int want = peak ? 7 : 15, got = 0; var put = new List<Vector2>();
                for (int tries = 0; tries < 1500 && got < want; tries++)
                {
                    float a = Rand(rnd, 0, Mathf.PI * 2f), r = reach * Mathf.Sqrt(Rand(rnd, 0.05f, 1f)); var p = U(c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r);
                    if (Mathf.Abs(Hat(p.x, p.y) - level) > 1.6f || Rise(p, 0.8f) > 0.8f || !float.IsNaN(waterAt[Cell(p.x, p.y)])) continue;
                    if (tries < 900 && Rise(p, 7f) < 2.5f) continue; // the edges first
                    bool ok = true;
                    for (int i = 0; i < 8 && ok; i++) { float b = i * Mathf.PI / 4f; ok = roadAt[Cell(p.x + Mathf.Cos(b) * 2.4f, p.y + Mathf.Sin(b) * 2.4f)] < 0.2f; }
                    if (ok) foreach (var f in feet) if (FootDist(f, p) < 3.2f) { ok = false; break; }
                    if (ok) foreach (var q in put) if ((q - p).sqrMagnitude < 49f) { ok = false; break; }
                    if (!ok) continue;
                    AddPlant(ruined && got % 2 == 0 ? "trees/deadTree" : Pick(rnd, "trees/huangshanPine", "trees/huangshanPine", "trees/greenPine", "trees/greenPineTall"), p, Rand(rnd, 6.5f, 10.5f), rnd); put.Add(p); got++; trees++;
                }
            }
            int lamps = 0;
            foreach (var w in sectWays)
            {
                if (w.width < 7f || w.width > 12f) continue;
                for (int i = 0; i + 1 < w.pts.Count; i++)
                {
                    Vector2 a = w.pts[i], b = w.pts[i + 1]; float len = Vector2.Distance(a, b); var d = (b - a) / Mathf.Max(1e-4f, len); var s = new Vector2(-d.y, d.x);
                    for (float t = 4f; t < len - 2f; t += 13f)
                        foreach (int k in new[] { -1, 1 })
                        {
                            var p = a + d * t + s * (k * (w.width * 0.5f + 0.7f)); bool ok = Rise(p, 0.6f) < 0.5f;
                            foreach (var f in feet) if (FootDist(f, p) < 0.8f) { ok = false; break; }
                            foreach (var o in sectWays) if (o != w) for (int q = 0; q + 1 < o.pts.Count && ok; q++) if (SegDist(p, o.pts[q], o.pts[q + 1]) < o.width * 0.5f + 0.4f) ok = false;
                            if (ok) { AddProp("stoneLantern", p, YawAlong(d)); lamps++; }
                        }
                }
            }
            report.Add("    the sect: " + trees + " pines, " + lamps + " stone lanterns");
            return trees;
        }
    }
}
