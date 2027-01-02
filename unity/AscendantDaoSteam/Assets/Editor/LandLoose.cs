// The last touches of a land's ground, by its plan. All of it comes after everything that grows and stands, with dice of its own, so no house, road,
// place or tree of today moves for it; a land whose plan has no "loose" is built as before.
//
//   "loose" { scree (0 to 1: small loose stones at the foot of steep ground),
//             bushes (metres: bushes that high or higher come out from before landmarks and gates, as trees do),
//             soil (0 to 1: patches of bare earth on slopes and round the edges of villages), floor (0 to 1: bare earth instead of grass under close trees), lawn (0.5: how much grass is left where the trees stand wider; 0 none),
//             crust (0 to 1: dark patches of bare rock in open level ground),
//             trod [{ from, to, half, much }]: a strip of bare earth from one point to another,
//             untouched [{ at, in, out, clear, ring, what, high }]: a round patch of whole grass ("in" metres) with bare earth and rock about it as far as "out"; no wild flower, fern
//               or bush within "clear" metres, and a closed ring of "what" at "ring" metres,
//             stone (hex: the colour of the land's boulders and stones), alone (0 to 1: how many of the stones between the clumps are taken away),
//             stand [{ what, at, face, wet (in water: metres over its face) }]: pieces of the kit set down when everything else stands and grows. "stands" sets a building down before the yards are
//             dressed, and one watch tower moved a village's well, its notice board and half the land's trees; these move nothing: each looks up to 40 m
//             ("within") round for free ground, and only what grows wild on that spot goes,
//               "rise": how many metres the free ground may fall under it (0.9; it is made level);
//               "exact": true stands it on that very spot or not at all, beside things that belong to it (a seat before a statue, a village on its rock);
//               "sill": [a, b, c] sets it into a slope: level with the ground at its foot, and under it the hill is cut down to 0 as far as a metres behind its
//               front edge, then to b metres more for each metre, c at most; the piece's own rock covers that,
//             hang [{ what, line [[east, north], ...], deck, open }]: a walk of planks pinned to a cliff, one piece (12 m) from point to point, all at that height over
//               the sea; "open": the side with the fall under it as one walks the line, "left" or "right". The ground is brought to it at its two ends, and all along the
//               side of the rock, so that nobody slips in between planks and wall; the fall on the open side stays,
//             rope [{ road, within [east, north, metres], off, every, drop }]: posts with a guide rope along the outer side of a way, where the ground falls away,
//             deep { from [kinds], to [kinds], height [low, high], share }: in the deep wood that share of the first kinds of tree is one of the others }
//   a place's "drawn": [metres to its front, metres up]: its model stands that far off its own ground, which stays where it was
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static float[] looseAt; // 0 to 1: how much of the grass is gone here, for the paint alone
        static float[] crustAt; // and how much of it is rock
        static readonly Dictionary<Foot, Vector3> drawnOff = new Dictionary<Foot, Vector3>();

        static JsonValue Loose() { return land == null || land.plan == null ? null : land.plan["loose"]; }
        static void ForgetLoose() { pebbles.Clear(); guideRopes.Clear(); looseAt = null; crustAt = null; plantModels.Clear(); }

        /// <summary>How high a bush must be to come out from before a landmark; out of reach where the plan does not ask.</summary>
        static float BushFrom() { var j = Loose(); return j == null || j["bushes"] == null ? float.MaxValue : Num(j, "bushes", 1f); }

        static void LooseGround(float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            var j = Loose(); if (j == null) return;
            LateStands(j["stand"]); HungWalks(j["hang"]); GuideWays(j["rope"]); DeepWood(j["deep"]); LoneStones(Num(j, "alone", 0f)); Scree(Num(j, "scree", 0f), road, water, built, city); LoosePaint(j, road, water, built, city); Untouched(j["untouched"], road, water, city);
        }

        static void LateStands(JsonValue j)
        {
            if (j == null) return; int put = 0, moved = 0, grown = 0; var none = new List<string>();
            foreach (var t in j.Items)
            {
                string what = t["what"].AsString(); var v = AnyVariant(what); if (v == null) { none.Add(ToldAt("loose", t) + ": NOT IN THE KIT"); continue; }
                var front = LooksTo(t); var side = new Vector2(front.y, -front.x); var c0 = U(EN(t["at"])); var c = c0; float best = float.MaxValue; bool stone = what.StartsWith("boulder");
                if (t["wet"] != null)
                {
                    float face = waterAt[Cell(c0.x, c0.y)]; if (float.IsNaN(face) || roadAt[Cell(c0.x, c0.y)] > 0.1f || t["exact"] == null && Blocked(c0, v.w * 0.5f + 0.3f)) { none.Add(ToldAt("loose", t) + ": no open water"); continue; } face += Num(t, "wet", 0f); put++;
                    if (v.kit == "prop") { Stand(what, c0, YawOfDir(front), face); continue; }
                    var lies = new Foot { c = c0, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 0.3f, cat = "shrine", face = 1, fixedY = true, y = face, model = Drawn + what }; feet.Add(lies); kitPicks.Add(NamedPick(lies, v)); kitted.Add(lies); continue;
                }
                var sill = t["sill"]; bool exact = t["exact"] != null; if (exact && SpotFor(c0, front, side, v.w, v.d)) best = 0f;
                int within = exact ? -1 : (int)Num(t, "within", 40); for (int x = -within; x <= within; x++) for (int z = -within; z <= within; z++)
                {
                    float m = Mathf.Sqrt(x * x + z * z); if (m > within || m >= best) continue; var q = c0 + new Vector2(x, z); if (FreeFor(q, front, side, v.w, v.d, sill != null ? 999f : Num(t, "rise", stone ? 1.8f : 0.9f))) { best = m; c = q; }
                }
                if (best == float.MaxValue) { none.Add(ToldAt("loose", t)); continue; } if (best > 0f) moved++; put++;
                if (v.kit == "prop") { grown += Uproot(c, front, side, v.w * 0.5f + 0.2f, v.d * 0.5f + 0.2f); Stand(what, c, YawOfDir(front)); continue; }
                grown += Uproot(c, front, side, v.w * 0.5f + 0.7f, v.d * 0.5f + 0.7f); float sum = 0f, low = float.MaxValue; int n = 0;
                for (float a = -0.5f; a <= 0.5f; a += 0.1f) for (float b = -0.5f; b <= 0.5f; b += 0.1f) { var q = c + side * (v.w * a) + front * (v.d * b); float h = Hat(q.x, q.y); sum += h; n++; low = Mathf.Min(low, h); }
                var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 3f, roof = 1f, cat = "shrine", face = 1, fixedY = true, y = stone ? low : sum / n, model = Drawn + what };
                if (sill != null) { sum = 0f; n = 0; for (float a = -0.5f; a <= 0.5f; a += 0.05f) for (float s = -1.5f; s < 2f; s += 1f) { var q = c + side * (v.w * a) + front * (v.d * 0.5f - s); sum += Hat(q.x, q.y); n++; } f.y = sum / n; }
                if (!stone) LevelFor(f, front, side, sill, exact); feet.Add(f); newFeet.Add(f); kitPicks.Add(NamedPick(f, v)); kitted.Add(f);
            }
            ToldStands("set down last of all, where nothing moves for them", put, none); report.Add("    " + moved + " of them a few steps beside the planned spot; " + grown + " wild plants gone from under them");
        }
        static void HungWalks(JsonValue j)
        {
            if (j == null) return; int put = 0; float beside = 0f; var none = new List<string>();
            foreach (var t in j.Items)
            {
                string what = t["what"].AsString(); var v = AnyVariant(what); var pts = new List<Vector2>(); foreach (var q in t["line"].Items) pts.Add(U(EN(q))); string told = what + " at " + t["line"].Items[0].Items[0].Number + " E, " + t["line"].Items[0].Items[1].Number + " N";
                if (v == null) { none.Add(told + ": NOT IN THE KIT"); continue; } float deck = Num(t, "deck", 0f), open = t["open"].AsString() == "left" ? 1f : -1f; string no = null;
                for (int i = 0; i + 1 < pts.Count && no == null; i++)
                {
                    var along = (pts[i + 1] - pts[i]).normalized; var front = new Vector2(-along.y, along.x) * open; var c = (pts[i] + pts[i + 1]) * 0.5f; int sunk = 0;
                    if (Mathf.Abs(Vector2.Distance(pts[i], pts[i + 1]) - v.w) > 0.5f) no = "a piece is " + v.w + " m long"; else if (!SpotFor(c, front, along, v.w, v.d)) no = "something stands there";
                    for (float s = 1.5f; s < v.w - 1.5f; s += 0.5f) for (float o = -0.8f; o <= 0.81f; o += 0.4f) { var q = pts[i] + along * s + front * o; if (Hat(q.x, q.y) > deck) sunk++; } if (no == null && sunk > 4) no = "the ground lies over its deck";
                }
                if (no != null) { none.Add(told + ": " + no); continue; }
                for (int e = 0; e < 2; e++) // where one steps on: 2 m of ground at the height of the deck, easing out to the old over 2 m; the fall under it stays
                {
                    var end = e == 0 ? pts[0] : pts[pts.Count - 1]; var out_ = (end - (e == 0 ? pts[1] : pts[pts.Count - 2])).normalized; var over = new Vector2(-out_.y, out_.x);
                    for (float x = Mathf.Floor(end.x - 6f); x <= end.x + 6f; x++) for (float z = Mathf.Floor(end.y - 6f); z <= end.y + 6f; z++)
                    {
                        var p = new Vector2(x, z); int k = Cell(x, z); float s = Vector2.Dot(p - end, out_), a = Mathf.Abs(Vector2.Dot(p - end, over)); if (s < 0f || !float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f || used[k] != 0) continue;
                        float away = Mathf.Max(s - 2f, a - 1.4f); if (away < 2f) field[k] = Mathf.Lerp(deck - 0.04f, field[k], Mathf.SmoothStep(0, 1, Mathf.Clamp01(away / 2f)));
                    }
                }
                RockUpTo(pts, open, deck); beside = Mathf.Max(beside, GapBeside(pts, open, deck));
                for (int i = 0; i + 1 < pts.Count; i++)
                {
                    var along = (pts[i + 1] - pts[i]).normalized; var front = new Vector2(-along.y, along.x) * open; var c = (pts[i] + pts[i + 1]) * 0.5f; Uproot(c, front, along, v.w * 0.5f + 1f, v.d * 0.5f + 2f); // no crown comes up through the planks
                    var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 1.2f, roof = 0f, cat = "shrine", face = 1, fixedY = true, y = deck, model = Drawn + what };
                    feet.Add(f); newFeet.Add(f); kitPicks.Add(NamedPick(f, v)); kitted.Add(f); put++;
                }
            }
            ToldStands("hung on a cliff", put, none); if (put > 0) report.Add("    on the side of the rock the ground lies at most " + beside.ToString("0.00") + " m under the planks" + (beside > 0.3f ? ": A GAP TO FALL INTO" : ""));
        }
        /// <summary>The rock brought up to the planks on its own side: flat for 2 m, then easing down by half a metre a metre, and only where the ground lies lower. The open side keeps its fall.</summary>
        static void RockUpTo(List<Vector2> pts, float open, float deck)
        {
            const float Flat = 2f, Reach = 12f; Vector2 lo = pts[0], hi = pts[0]; foreach (var p in pts) { lo = Vector2.Min(lo, p); hi = Vector2.Max(hi, p); }
            var by = feet.FindAll(f => f.c.x > lo.x - 40f && f.c.x < hi.x + 40f && f.c.y > lo.y - 40f && f.c.y < hi.y + 40f); var to = new Dictionary<int, float>();
            for (float x = Mathf.Floor(lo.x - Reach); x <= hi.x + Reach; x++) for (float z = Mathf.Floor(lo.y - Reach); z <= hi.y + Reach; z++)
            {
                var p = new Vector2(x, z); if (!Within(p)) continue; float best = float.MaxValue, rock = 0f;
                for (int i = 0; i + 1 < pts.Count; i++)
                {
                    var along = (pts[i + 1] - pts[i]).normalized; var o = p - pts[i]; float d = (o - along * Mathf.Clamp(Vector2.Dot(o, along), 0f, Vector2.Distance(pts[i], pts[i + 1]))).magnitude;
                    if (d < best) { best = d; rock = -Vector2.Dot(o, new Vector2(-along.y, along.x) * open); }
                }
                int k = Cell(x, z); float up = deck - 0.04f - Mathf.Max(0f, best - Flat) * 0.5f; // from under the middle of the planks on: the ground is one height a metre, and slopes from there to the next
                if (best > Reach || rock < -0.45f || field[k] >= up || !float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f || used[k] != 0 || by.Exists(f => InFoot(f, p, 1f))) continue; to[k] = up;
            }
            var near = new List<int>(); for (int i = 0; i < wilds.Count; i++) { var w = wilds[i].at; if (w.x > lo.x - Reach - 2f && w.x < hi.x + Reach + 2f && w.z > lo.y - Reach - 2f && w.z < hi.y + Reach + 2f) near.Add(i); }
            var was = near.ConvertAll(i => Hat(wilds[i].at.x, wilds[i].at.z)); foreach (var c in to) field[c.Key] = c.Value;
            for (int n = 0; n < near.Count; n++) { var w = wilds[near[n]]; w.at.y += Hat(w.at.x, w.at.z) - was[n]; wilds[near[n]] = w; }
        }
        /// <summary>How far under the planks the ground lies at the most, from their edge to 2 m towards the rock.</summary>
        static float GapBeside(List<Vector2> pts, float open, float deck)
        {
            float worst = 0f;
            for (int i = 0; i + 1 < pts.Count; i++)
            {
                var along = (pts[i + 1] - pts[i]).normalized; var rock = new Vector2(along.y, -along.x) * open;
                for (float s = 0f; s <= Vector2.Distance(pts[i], pts[i + 1]); s += 0.25f) for (float o = 0.85f; o <= 2f; o += 0.23f) { var q = pts[i] + along * s + rock * o; worst = Mathf.Max(worst, deck - Hat(q.x, q.y)); }
            }
            return worst;
        }
        /// <summary>Whether a thing this big may stand here: dry, off roads, footpaths, yards, fields and doorways, with nothing planted or put there, and fairly level.</summary>
        static bool FreeFor(Vector2 c, Vector2 front, Vector2 side, float w, float d, float rise)
        {
            if (!OwnsRound(c, 6f)) return false; float lo = float.MaxValue, hi = float.MinValue, a1 = w * 0.5f + 0.8f, b1 = d * 0.5f + 0.8f, far = Mathf.Max(a1, b1) + 1f;
            for (float a = -a1; a < a1 + 0.5f; a += 0.6f) for (float b = -b1; b < b1 + 0.5f; b += 0.6f)
            {
                var q = c + side * a + front * b; if (!Within(q)) return false; int k = Cell(q.x, q.y); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f || used[k] != 0 || greenAt[k]) return false; float h = Hat(q.x, q.y); lo = Mathf.Min(lo, h); hi = Mathf.Max(hi, h);
            }
            if (hi - lo > rise || Kept(c, far)) return false; foreach (var s in keptPlaces) if (Vector2.Distance(s.at, c) < far + 1.5f) return false;
            foreach (var f in feet)
            {
                if ((f.c - c).sqrMagnitude > 1600f || f.model == Drawn) continue; float W, D; var n = Front(f, out W, out D); var o = c - f.c; float fwd = Vector2.Dot(o, n) - D * 0.5f, lat = Mathf.Abs(Vector2.Dot(o, new Vector2(-n.y, n.x)));
                if (fwd > -0.5f && fwd < far + 4f && lat < far + 1f) return false; // the way to a door stays open
            }
            for (float a = -a1; a < a1 + 0.5f; a += 1f) for (float b = -b1; b < b1 + 0.5f; b += 1f) if (Blocked(c + side * a + front * b, 0.4f)) return false;
            foreach (var p in plants) if (InBox(new Vector2(p.at.x, p.at.z) - c, front, side, a1 + 0.8f, b1 + 0.8f) && !p.model.StartsWith("nature/")) return false;
            foreach (var p in dress) if (InBox(new Vector2(p.at.x, p.at.z) - c, front, side, a1 + 0.8f, b1 + 0.8f)) return false;
            foreach (var y in walkedWays) if (OnLine(y.Value, c, far)) return false; foreach (var s in keptPlaces) if (s.way != null && s.way.Count > 1 && OnLine(s.way.ToArray(), c, far)) return false;
            return true;
        }
        /// <summary>Whether that very spot is free for a thing that belongs beside another: dry, off the road, and nothing built, put or planted in its own box.</summary>
        static bool SpotFor(Vector2 c, Vector2 front, Vector2 side, float w, float d)
        {
            for (float a = -0.5f; a <= 0.501f; a += 0.1f) for (float b = -0.5f; b <= 0.501f; b += 0.1f)
            {
                var q = c + side * (w * a) + front * (d * b); if (!Within(q)) return false; int k = Cell(q.x, q.y); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f) return false;
                foreach (var f in feet) if ((f.c - q).sqrMagnitude < 1600f && InFoot(f, q, 0.1f)) return false;
            }
            foreach (var p in plants) if (!p.model.StartsWith("nature/") && InBox(new Vector2(p.at.x, p.at.z) - c, front, side, w * 0.5f + 0.4f, d * 0.5f + 0.4f)) return false;
            foreach (var p in dress) if (InBox(new Vector2(p.at.x, p.at.z) - c, front, side, w * 0.5f + 0.4f, d * 0.5f + 0.4f)) return false;
            return true;
        }

        sealed class GuideRope { public Vector3 a, b; }
        static readonly List<GuideRope> guideRopes = new List<GuideRope>();
        /// <summary>Posts and a rope at hand height along the outer side of a way, only where the ground beside it falls away.</summary>
        static void GuideWays(JsonValue j)
        {
            if (j == null) return; var v = AnyVariant("guideRopePost"); if (v == null) { report.Add("    guide ropes: NO guideRopePost IN THE KIT"); return; }
            foreach (var t in j.Items)
            {
                string id = t["road"].AsString(); var r = roads.Find(x => x.id == id); if (r == null) { report.Add("    guide rope: NO ROAD " + id); continue; }
                Vector2 mid = Vector2.zero; float reach = float.MaxValue; if (t["within"] != null) { mid = U(new Vector2((float)t["within"].Items[0].Number, (float)t["within"].Items[1].Number)); reach = (float)t["within"].Items[2].Number; }
                float off = Num(t, "off", 0.9f) + r.width * 0.5f, every = Num(t, "every", 5f), drop = Num(t, "drop", 0.8f), gone = every; int posts = 0, spans = 0, was = 0; var run = new List<Vector3>(); var looks = new List<Vector2>();
                System.Action end = () =>
                {
                    if (run.Count > 2) for (int i = 0; i < run.Count; i++) // two posts alone guide nobody
                    {
                        var c = new Vector2(run[i].x, run[i].z); var front = looks[i]; Uproot(c, front, new Vector2(front.y, -front.x), 0.4f, 0.4f);
                        var f = new Foot { c = c, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = v.w, d = v.d, height = 1.4f, roof = 0f, cat = "shrine", face = 1, fixedY = true, y = run[i].y, model = Drawn + "guideRopePost" };
                        feet.Add(f); newFeet.Add(f); kitPicks.Add(NamedPick(f, v)); kitted.Add(f); posts++; if (i == 0) continue; spans++;
                        guideRopes.Add(new GuideRope { a = Hand(run[i - 1], looks[i - 1]), b = Hand(run[i], front) });
                    }
                    run.Clear(); looks.Clear();
                };
                for (int i = 1; i + 1 < r.pts.Count; i++)
                {
                    var p = r.pts[i]; gone += Vector2.Distance(p, r.pts[i - 1]); if (gone < every || (p - mid).magnitude > reach) continue;
                    var along = (r.pts[i + 1] - r.pts[i - 1]).normalized; var left = new Vector2(-along.y, along.x); float h = Hat(p.x, p.y); System.Func<int, float> falls = s => { var q = p + left * (s * (off + 3f)); return Within(q) ? h - Hat(q.x, q.y) : -99f; };
                    int by = falls(1) > falls(-1) ? 1 : -1; var c = p + left * (by * off); int k = Cell(c.x, c.y);
                    if (falls(by) < drop || !Within(c) || !float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f || Mathf.Abs(Hat(c.x, c.y) - h) > 2f || Blocked(c, 0.35f) || roads.Exists(o => o != r && OnLine(o.pts.ToArray(), c, o.width * 0.5f + 0.5f))) continue;
                    var at = new Vector3(c.x, Hat(c.x, c.y), c.y);
                    if (run.Count > 0) { var o = run[run.Count - 1]; var half = (o + at) * 0.5f; if (was != by || Vector3.Distance(o, at) > every * 2.6f || roadAt[Cell(half.x, half.z)] > 0.1f || Hat(half.x, half.z) > half.y + 0.7f) end(); }
                    run.Add(at); looks.Add(-left * by); was = by; gone = 0f;
                }
                end();
                report.Add("    guide rope along " + id + ": " + posts + " posts, " + spans + " lengths of rope");
            }
        }
        static Vector3 Hand(Vector3 post, Vector2 front) { return post + new Vector3(front.x * 0.12f, 1f, front.y * 0.12f); } // the ring on the post
        /// <summary>The guide ropes whose middle lies in one tile (DressTile).</summary>
        static void RopesIn(ref GameObject root, int a, int b)
        {
            Material mat; mmMats.TryGetValue("mm_darkTimber", out mat); int n = 0;
            foreach (var s in guideRopes)
            {
                var mid = (s.a + s.b) * 0.5f; if (!InTile(new Vector2(mid.x, mid.z), a, b)) continue; if (root == null) { root = new GameObject("Street props"); root.isStatic = true; }
                var go = new GameObject("Guide rope " + n++); go.transform.SetParent(root.transform, false); go.isStatic = true; float sag = Mathf.Min(0.03f * Vector3.Distance(s.a, s.b), 0.25f);
                System.Func<float, Vector3> at = t => Vector3.Lerp(s.a, s.b, t) + Vector3.down * (sag * 4f * t * (1f - t)); var one = RopeMesh(go.transform, at, mat ?? kitMat, "Guide rope " + a + " " + b + " " + n);
                var g = go.AddComponent<LODGroup>(); g.SetLODs(new[] { new LOD(0.02f, new[] { one }) }); g.RecalculateBounds();
            }
        }
        static bool InBox(Vector2 o, Vector2 front, Vector2 side, float a, float b) { return Mathf.Abs(Vector2.Dot(o, side)) < a && Mathf.Abs(Vector2.Dot(o, front)) < b; }
        static int Uproot(Vector2 c, Vector2 front, Vector2 side, float a, float b)
        {
            plants.RemoveAll(p => p.model.StartsWith("nature/") && InBox(new Vector2(p.at.x, p.at.z) - c, front, side, a, b));
            return wilds.RemoveAll(w => InBox(new Vector2(w.at.x, w.at.z) - c, front, side, a + wildKinds[w.kind].trunk * w.height, b + wildKinds[w.kind].trunk * w.height));
        }
        /// <summary>The ground made level under it, with 2.5 m of slope round it; what grows on that slope goes up or down with it.</summary>
        static void LevelFor(Foot f, Vector2 front, Vector2 side, JsonValue sill, bool exact)
        {
            const float Ease = 2.5f; float reach = (f.w + f.d) * 0.5f + Ease + 2f; var near = new List<int>(); for (int i = 0; i < wilds.Count; i++) if ((new Vector2(wilds[i].at.x, wilds[i].at.z) - f.c).sqrMagnitude < reach * reach) near.Add(i); var was = near.ConvertAll(i => Hat(wilds[i].at.x, wilds[i].at.z)); var by = feet.FindAll(o => (o.c - f.c).magnitude < reach + (o.w + o.d) * 0.5f);
            System.Func<float, float> under = s => sill == null ? f.y : f.y + Mathf.Clamp((s - (float)sill.Items[0].Number) * (float)sill.Items[1].Number, 0f, (float)sill.Items[2].Number);
            for (float x = Mathf.Floor(f.c.x - reach); x <= f.c.x + reach; x++) for (float z = Mathf.Floor(f.c.y - reach); z <= f.c.y + reach; z++)
            {
                var p = new Vector2(x, z); int k = Cell(x, z); var o = p - f.c; float away = Mathf.Max(Mathf.Abs(Vector2.Dot(o, side)) - f.w * 0.5f, Mathf.Abs(Vector2.Dot(o, front)) - f.d * 0.5f) - 0.7f;
                if (away > Ease || !float.IsNaN(waterAt[k]) || roadAt[k] > 0.1f || used[k] != 0 && !exact || by.Exists(q => InFoot(q, p, 1f))) continue;
                float to = under(f.d * 0.5f - Vector2.Dot(o, front)); if (sill != null && field[k] < to) to = Mathf.Max(field[k], f.y); // a hill is only cut down for it, never heaped up over its foot
                field[k] = away <= 0f ? to : Mathf.Lerp(to, field[k], Mathf.SmoothStep(0, 1, away / Ease));
            }
            for (int n = 0; n < near.Count; n++) { var w = wilds[near[n]]; w.at.y += Hat(w.at.x, w.at.z) - was[n]; wilds[near[n]] = w; }
        }

        static void DeepWood(JsonValue j)
        {
            if (j == null) return; var from = new HashSet<int>(); var to = new List<int>(); int n = 0; float share = Num(j, "share", 0.5f), low = (float)j["height"].Items[0].Number, high = (float)j["height"].Items[1].Number;
            foreach (var k in j["from"].Items) from.Add(WK(k.AsString())); foreach (var k in j["to"].Items) to.Add(WK(k.AsString()));
            for (int i = 0; i < wilds.Count; i++)
            {
                var w = wilds[i]; if (!from.Contains(w.kind)) continue; var p = new Vector2(w.at.x, w.at.z); if (!Within(p) || woodAt[Cell(p.x, p.y)] < 0.5f || Hash01(p, 5) > share) continue;
                w.kind = to[Mathf.Min(to.Count - 1, (int)(Hash01(p, 6) * to.Count))]; w.height = Mathf.Lerp(low, high, Hash01(p, 7)); wilds[i] = w; n++;
                wildBy.Add(new Vector3(p.x, p.y, wildKinds[w.kind].trunk * w.height), p, 2.2f);
            }
            report.Add("    trees of the deep wood that are another kind: " + n);
        }
        static bool Within(Vector2 p) { return p.x > X0 && p.y > Z0 && p.x < X0 + FW - 1 && p.y < Z0 + FH - 1; }

        static void LoneStones(float much)
        {
            if (much <= 0f) return;
            int n = wilds.RemoveAll(w => { if (!wildKinds[w.kind].stone) return false; var p = new Vector2(w.at.x, w.at.z); return Perlin(p, 38f, 619f) < 0.6f && Hash01(p, 8) < much; });
            report.Add("    lone stones taken from between the clumps: " + n);
        }

        static void Scree(float much, float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            if (much <= 0f) return; const float G = 2.2f; const int Most = 14000; var rnd = new System.Random(4519); var found = new List<Vector2>(); int r1 = WK("rock1"), r2 = WK("rock2");
            for (float z = Z0 + 12; z < Z0 + FH - 14; z += G) for (float x = X0 + 12; x < X0 + FW - 14; x += G)
            {
                var p = new Vector2(x + Rand(rnd, 0, G), z + Rand(rnd, 0, G)); double r = rnd.NextDouble(); int k = Cell(p.x, p.y);
                if (road[k] < 1.4f || built[k] < 2.5f || water[k] < 0.8f) continue;
                var up = new Vector2(Hat(p.x + 2, p.y) - Hat(p.x - 2, p.y), Hat(p.x, p.y + 2) - Hat(p.x, p.y - 2)); float s = up.magnitude / 4f; if (s < 0.05f || s > 0.6f) continue;
                up.Normalize(); var over = p + up * 5f; if (SlopeAt(over) < 0.8f || Hat(over.x, over.y) - Hat(p.x, p.y) < 2.2f) continue; // steep ground stands over it
                if (r > much * (Perlin(p, 13f, 271f) > 0.5f ? 0.9f : 0.3f) || city(p) || Kept(p)) continue; found.Add(p);
            }
            float keep = Mathf.Min(1f, Most / (float)Mathf.Max(1, found.Count)); int n = 0;
            foreach (var p in found) { double a = rnd.NextDouble(), b = rnd.NextDouble(), c = rnd.NextDouble(); if (a > keep) continue; AddWild(b < 0.55 ? r1 : r2, p, Hat(p.x, p.y) - 0.05f, Mathf.Lerp(0.14f, 0.5f, (float)(c * c)), rnd); n++; }
            report.Add("    loose stones at the foot of steep ground: " + n + (keep < 1f ? " of " + found.Count + " spots" : "")); Pebbles(found, road, water, built); // LandPebbles.cs
        }

        /// <summary>Worked out once, when the woods stand: what Paint lays over its own. Gone 40 m before a border, where the neighbour paints on without it.</summary>
        static void LoosePaint(JsonValue j, float[] road, float[] water, float[] built, System.Func<Vector2, bool> city)
        {
            float soil = Num(j, "soil", 0f), floor = Num(j, "floor", 0f), crust = Num(j, "crust", 0f); var trod = j["trod"]; float lawn = Num(j, "lawn", 0.5f); if (soil <= 0f && floor <= 0f && crust <= 0f && trod == null) return;
            looseAt = new float[FW * FH]; if (crust > 0f) crustAt = new float[FW * FH]; int me = Lands.World.Index(land.id), bare = 0, dark = 0; const int B = 16; var wood = floor > 0f ? Spread(woodAt, 22) : woodAt; // the woods' own edge can be a straight line, where two patches of the plan meet
            for (int bz = 0; bz < FH; bz += B) for (int bx = 0; bx < FW; bx += B)
            {
                int who; float edge = ToBorder(new Vector2(X0 + bx + B / 2, Z0 + bz + B / 2), 90f, me, out who); if (who >= 0 && edge < 24f) continue; bool near = who >= 0;
                for (int z = bz; z < bz + B && z < FH; z++) for (int x = bx; x < bx + B && x < FW; x++)
                {
                    int k = z * FW + x; if (road[k] < 0.5f || water[k] < 1f || greenAt[k]) continue; var p = new Vector2(X0 + x, Z0 + z); if (city(p)) continue;
                    float fade = near ? Step01(40f, 80f, ToBorder(p, 90f, me, out who)) : 1f; if (fade <= 0f) continue;
                    float w = wood[k], v = 0f;
                    if (soil > 0f)
                    {
                        float n = Perlin(p, 21f, 811f) * 0.62f + Perlin(p, 6f, 823f) * 0.38f; float here = Step01(0.54f, 0.64f, n);
                        if (here > 0f) v = soil * here * Mathf.Max(Step01(0.16f, 0.34f, SlopeAt(p)), 0.9f * Step01(16f, 4f, built[k]));
                    }
                    if (floor > 0f && w > 0.2f) v = Mathf.Max(v, floor * Step01(0.36f, 0.54f, Perlin(p, 10f, 839f) * 0.6f + Perlin(p, 3.4f, 853f) * 0.4f - lawn * Step01(0.8f, 0.25f, w)) * Step01(1f, 4f, road[k]) * Step01(1f, 4f, built[k]));
                    v *= fade; looseAt[k] = v; if (v > 0.25f) bare++;
                    if (crust > 0f && w < 0.3f && built[k] > 3f) { float c = crust * fade * Step01(0.56f, 0.63f, Perlin(p, 34f, 877f) * 0.6f + Perlin(p, 8f, 881f) * 0.4f); crustAt[k] = c; if (c > 0.5f) dark++; }
                }
            }
            if (trod != null) foreach (var t in trod.Items)
            {
                var a = U(EN(t["from"])); var b = U(EN(t["to"])); float half = Num(t, "half", 1f), much = Num(t, "much", 0.95f), reach = half * 1.6f + 1f; var lo = Vector2.Min(a, b) - Vector2.one * reach; var hi = Vector2.Max(a, b) + Vector2.one * reach;
                for (float z = Mathf.Floor(lo.y); z <= hi.y; z++) for (float x = Mathf.Floor(lo.x); x <= hi.x; x++)
                {
                    var p = new Vector2(x, z); if (!Within(p)) continue; int k = Cell(x, z); if (!float.IsNaN(waterAt[k]) || greenAt[k]) continue;
                    float far = SegDist(p, a, b) / half + (Perlin(p, 7f, 907f) - 0.5f) * (half > 3f ? 0.9f : 0.3f); looseAt[k] = Mathf.Max(looseAt[k], much * Step01(1.15f, 0.7f, far));
                }
            }
            report.Add("    bare earth painted between the grass: " + bare + " m2" + (crust > 0f ? ", dark crust " + dark + " m2" : ""));
        }

        /// <summary>A patch that nothing trod on, in ground where everything else is gone.</summary>
        static void Untouched(JsonValue j, float[] road, float[] water, System.Func<Vector2, bool> city)
        {
            if (j == null) return; if (looseAt == null) looseAt = new float[FW * FH]; if (crustAt == null) crustAt = new float[FW * FH];
            foreach (var t in j.Items)
            {
                var c = U(EN(t["at"])); float whole = Num(t, "in", 8f), end = Num(t, "out", 19f), clear = Num(t, "clear", 34f), ring = Num(t, "ring", 0f); string what = t["what"] == null ? "nature/flowers" : t["what"].AsString(); int bare = 0, put = 0;
                for (float z = Mathf.Floor(c.y - end - 3f); z <= c.y + end + 3f; z++) for (float x = Mathf.Floor(c.x - end - 3f); x <= c.x + end + 3f; x++)
                {
                    var p = new Vector2(x, z); if (!Within(p) || city(p)) continue; int k = Cell(x, z); if (road[k] < 0.5f || water[k] < 1f || greenAt[k]) continue; float far = (p - c).magnitude;
                    if (far < whole) { looseAt[k] = 0f; crustAt[k] = 0f; continue; }
                    float v = Step01(whole, whole + 1.5f, far) * Step01(end, end - 6f, far + (Perlin(p, 6f, 929f) - 0.5f) * 6f), rock = v * Step01(0.5f, 0.6f, Perlin(p, 5f, 937f)); // its outer edge frays, the patch is round
                    looseAt[k] = Mathf.Max(looseAt[k] * (1f - rock), 0.95f * v * (1f - rock)); crustAt[k] = Mathf.Max(crustAt[k], 0.9f * rock); if (v > 0.5f) bare++;
                }
                int gone = wilds.RemoveAll(w => { string m = wildKinds[w.kind].model; return (m.StartsWith("nature/flowers") || m.StartsWith("nature/bush") || m == "nature/fern" || m == "nature/plant") && (new Vector2(w.at.x, w.at.z) - c).sqrMagnitude < clear * clear; });
                int n = ring > 0f ? Mathf.RoundToInt(ring * Mathf.PI * 2f / 1.1f) : 0;
                for (int i = 0; i < n; i++)
                {
                    float a = i * Mathf.PI * 2f / n, r = ring + (Hash01(c + new Vector2(i, 3f), 9) - 0.5f) * 0.5f; var p = c + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r; if (!Within(p) || Blocked(p, 0.2f)) continue;
                    plants.Add(new Plant { model = what, at = new Vector3(p.x, Hat(p.x, p.y), p.y), yaw = Hash01(p, 10) * 360f, height = Num(t, "high", 0.9f) * Mathf.Lerp(0.85f, 1.15f, Hash01(p, 11)) }); put++;
                }
                report.Add("    an untouched patch at " + t["at"].Items[0].Number + " E, " + t["at"].Items[1].Number + " N: " + put + " of " + n + " in its ring, " + bare + " m2 bare about it, " + gone + " wild flowers, ferns and bushes gone from near it");
            }
        }

        /// <summary>The mean over a square of so many metres to each side.</summary>
        static float[] Spread(float[] of, int r)
        {
            var a = new float[of.Length]; var b = new float[of.Length]; float n = 2 * r + 1;
            for (int z = 0; z < FH; z++) { float s = 0f; for (int x = -r; x < FW; x++) { if (x + r < FW) s += of[z * FW + x + r]; if (x - r - 1 >= 0) s -= of[z * FW + x - r - 1]; if (x >= 0) a[z * FW + x] = s / n; } }
            for (int x = 0; x < FW; x++) { float s = 0f; for (int z = -r; z < FH; z++) { if (z + r < FH) s += a[(z + r) * FW + x]; if (z - r - 1 >= 0) s -= a[(z - r - 1) * FW + x]; if (z >= 0) b[z * FW + x] = s / n; } }
            return b;
        }

        /// <summary>Paint's last word: grass and meadow give way to earth, and to rock where the land has a crust.</summary>
        static void LooseOver(int k, ref float meadow, ref float rock, ref float earth)
        {
            if (looseAt == null) return; float free = Mathf.Max(0f, 1f - rock - earth), v = looseAt[k], c = crustAt == null ? 0f : crustAt[k]; if (v <= 0f && c <= 0f) return;
            float up = free * v, dark = (free - up) * c; earth += up; rock += dark; meadow *= (1f - v) * (1f - c);
        }

        /// <summary>The land's own colour for its stones: a material of its own for each, in the land's folder, so no other land's change.</summary>
        static void OwnStones(string name, Material[] mats, int part)
        {
            var j = Loose(); if (name == "nature/rock3Dry") return; /* LandStones.cs has dried it */ if (j == null || j["stone"] == null || !(name.StartsWith("nature/rock") || name == "nature/mossyBoulder")) return; Color to = Hex(j["stone"].AsString());
            for (int i = 0; i < mats.Length; i++)
            {
                if (mats[i] == null) continue; string key = mats[i].HasProperty("baseColorFactor") ? "baseColorFactor" : mats[i].HasProperty("_BaseColor") ? "_BaseColor" : null; if (key == null) continue;
                string dir = Out + "Stones"; if (!AssetDatabase.IsValidFolder(dir)) AssetDatabase.CreateFolder(Out.TrimEnd('/'), "Stones"); string path = dir + "/" + name.Substring(name.LastIndexOf('/') + 1) + " " + part + " " + i + ".mat"; var m = new Material(mats[i]) { enableInstancing = true };
                string pic = m.HasProperty("baseColorTexture") ? "baseColorTexture" : "_BaseMap"; var bare = Bare(m.HasProperty(pic) ? m.GetTexture(pic) as Texture2D : null); Color usual = bare != null ? new Color(BareMean, BareMean, BareMean) : new Color(78 / 255f, 88 / 255f, 64 / 255f); // the mean of their picture, bare or as it was
                if (bare != null) m.SetTexture(pic, bare); m.SetColor(key, new Color(to.r / usual.r, to.g / usual.g, to.b / usual.b, 1f)); AssetDatabase.CreateAsset(m, path); mats[i] = m;
            }
        }

        const float BareMean = 150 / 255f;
        /// <summary>The stones' picture without its moss: light and dark only, what was green a little lighter, for the moss is painted dark. Made once, in Built/Common.</summary>
        static Texture2D Bare(Texture2D of)
        {
            string from = of == null ? "" : AssetDatabase.GetAssetPath(of); if (!(from.EndsWith(".jpg") || from.EndsWith(".png"))) return null; if (from.EndsWith(" bare.png")) return of;
            string dir = "Assets/World/Built/Common/Stones", path = dir + "/" + System.IO.Path.GetFileNameWithoutExtension(from) + " bare.png"; var made = AssetDatabase.LoadAssetAtPath<Texture2D>(path); if (made != null) return made;
            var t = new Texture2D(2, 2); if (!t.LoadImage(System.IO.File.ReadAllBytes(from))) return null; var px = t.GetPixels(); double sum = 0; int seen = 0;
            for (int i = 0; i < px.Length; i++) { var c = px[i]; float v = (0.3f * c.r + 0.59f * c.g + 0.11f * c.b) * (1f + 0.5f * Mathf.Clamp01((c.g - Mathf.Max(c.r, c.b)) * 255f / 40f) + 0.35f * Mathf.Clamp01((Mathf.Min(c.r, c.g) - c.b) * 255f / 50f)); px[i] = new Color(v, v, v); if (v > 0.03f) { sum += v; seen++; } } // black is no part of the stone
            float to = BareMean / Mathf.Max(0.01f, (float)(sum / Mathf.Max(1, seen))); for (int i = 0; i < px.Length; i++) { float v = Mathf.Min(1f, px[i].r * to); px[i] = new Color(v, v, v); }
            t.SetPixels(px); System.IO.Directory.CreateDirectory(dir); System.IO.File.WriteAllBytes(path, t.EncodeToPNG()); Object.DestroyImmediate(t); AssetDatabase.ImportAsset(path); report.Add("    a picture of bare stone made: " + path); return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }

        static void DrawnOff(JsonValue j, Foot f, Place pl)
        {
            if (j["drawn"] == null) return; var d = j["drawn"].Items; var on = pl.front.normalized * (float)d[0].Number; drawnOff[f] = new Vector3(on.x, (float)d[1].Number, on.y);
            report.Add("    " + pl.name + ": its model stands " + d[0].Number.ToString("0.0") + " m to the front and " + d[1].Number.ToString("0.0") + " m up from its ground");
        }
        static Vector3 DrawnFrom(Foot f) { Vector3 v; return drawnOff.TryGetValue(f, out v) ? v : Vector3.zero; }
    }
}
