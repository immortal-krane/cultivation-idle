// Cloudrest's trees and gardens: the planting plan. Shade trees in stone kerbs along the streets and round the
// market square; inside every walled lot a garden to suit its people (a courtyard home's tree, pots, table and
// kitchen bed; a noble's lotus pond, rockery and maples; a cultivator's pines and bamboo; a terrace's back
// yards); shrubs and flowers at the foot of the compound walls. FoothillsPlants.cs puts them into the tiles and
// grows the grass. Plants are the shared models (art/models/trees and nature, copied in by
// tools/sync-models.mjs); ponds, beds, pots and kerbs are kit props (art/blender/steamkit/kits.py, "garden
// pieces"). Everything is placed from the layout, the same every build, clear of roads, doors and buildings.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Plant { public string model; public Vector3 at; public float yaw, height; }
        sealed class GardenPath { public List<Vector2> pts; public float half; }

        static readonly List<Plant> plants = new List<Plant>();
        static readonly List<GardenPath> gardenPaths = new List<GardenPath>();

        /// <summary>One lot while its garden is laid out: its buildings and walls, and the room still free.</summary>
        sealed class Yard
        {
            public Foot lot; public List<Foot> solid = new List<Foot>(), houses = new List<Foot>();
            public Vector2 al, inw; // along the frontage, and in from it
            public List<Vector2> free = new List<Vector2>(); // points of the yard
            public List<float> room = new List<float>();     // and how far each is from a building or wall
            public List<Vector3> taken = new List<Vector3>(); // x, z, radius
            public List<GardenPath> paths = new List<GardenPath>();
            public float A(Vector2 p) { return Vector2.Dot(p - lot.c, al); }
            public float B(Vector2 p) { return Vector2.Dot(p - lot.c, inw) + lot.d * 0.5f; }
            public Vector2 At(float a, float b) { return lot.c + al * a + inw * (b - lot.d * 0.5f); }
        }

        /// <summary>How far `p` is outside a footprint (0 inside).</summary>
        static float FootDist(Foot f, Vector2 p)
        {
            var q = p - f.c;
            if (f.round) return Mathf.Max(0, q.magnitude - Mathf.Max(f.w, f.d) * 0.5f);
            float x = Mathf.Max(0, Mathf.Abs(Vector2.Dot(q, Ax(f.yaw))) - f.d * 0.5f), z = Mathf.Max(0, Mathf.Abs(Vector2.Dot(q, Az(f.yaw))) - f.w * 0.5f);
            return Mathf.Sqrt(x * x + z * z);
        }

        /// <summary>How much the ground rises within `r` of `p`.</summary>
        static float Rise(Vector2 p, float r)
        {
            float lo = float.MaxValue, hi = float.MinValue;
            for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { float y = Hat(p.x + i * r, p.y + j * r); lo = Mathf.Min(lo, y); hi = Mathf.Max(hi, y); }
            return hi - lo;
        }

        static string Pick(System.Random rnd, params string[] names) { return names[rnd.Next(names.Length)]; }
        /// <summary>The yaw that turns a prop's long side (its model's x) along `d`.</summary>
        static float YawAlong(Vector2 d) { return Mathf.Atan2(-d.y, d.x) * Mathf.Rad2Deg; }
        static bool InLot(Vector2 p, float r) { foreach (var l in lots) if (InFoot(l, p, r)) return true; return false; }

        static void AddPlant(string model, Vector2 p, float height, System.Random rnd, float lift = 0f)
        {
            float yaw = Rand(rnd, 0, 360); if (AtDoor(p, 0.5f)) return;
            if (treeSwap.Count > 0 && (!InCity(p) || CitySwaps(model)) && SwapTree(ref model)) return; // a land's own trees in its village yards (a walled city's gardens keep theirs)
            if (InSnow(model, p)) return; // LandLook.cs
            plants.Add(new Plant { model = model, at = new Vector3(p.x, Hat(p.x, p.y) + lift, p.y), yaw = yaw, height = height });
            Tally(model.StartsWith("trees/") ? "city: trees" : model.EndsWith("Well") ? "city: wells" : "city: shrubs, flowers and rocks");
        }

        static void AddProp(string name, Vector2 p, float yaw, float lift = 0f)
        {
            var v = PropVariant(name);
            if (v == null || AtDoor(p, 0.6f)) return;
            dress.Add(new DressPick { v = v, at = new Vector3(p.x, Hat(p.x, p.y) + lift, p.y), yaw = yaw });
            Tally("city: garden pieces");
        }

        static bool YardClear(Yard y, Vector2 p, float r)
        {
            foreach (var t in y.taken) if (Vector2.Distance(p, new Vector2(t.x, t.y)) < r + t.z) return false;
            foreach (var g in y.paths) for (int i = 0; i < g.pts.Count - 1; i++) if (SegDist(p, g.pts[i], g.pts[i + 1]) < g.half + r) return false;
            return true;
        }

        /// <summary>The best free point with at least `room` to the nearest building or wall and `r` to what is already planted; taken at once.</summary>
        static bool Spot(Yard y, float room, float r, System.Func<Vector2, float, float> score, out Vector2 at)
        {
            float best = float.MinValue; at = Vector2.zero;
            for (int i = 0; i < y.free.Count; i++)
            {
                if (y.room[i] < room) continue;
                float s = score(y.free[i], y.room[i]);
                if (s <= best || !YardClear(y, y.free[i], r) || AtDoor(y.free[i], r + 0.5f)) continue;
                best = s; at = y.free[i];
            }
            if (best == float.MinValue) return false;
            y.taken.Add(new Vector3(at.x, at.y, r));
            return true;
        }

        static void YardPath(Yard y, float half, params Vector2[] corners)
        {
            var g = new GardenPath { pts = new List<Vector2>(), half = half };
            for (int i = 0; i < corners.Length - 1; i++)
            {
                float len = Vector2.Distance(corners[i], corners[i + 1]);
                if (len < 0.3f) continue;
                int n = Mathf.Max(1, Mathf.CeilToInt(len));
                for (int k = 0; k < n; k++) g.pts.Add(Vector2.Lerp(corners[i], corners[i + 1], k / (float)n));
            }
            g.pts.Add(corners[corners.Length - 1]);
            if (g.pts.Count < 2) return;
            y.paths.Add(g); gardenPaths.Add(g);
        }

        // ------------------------------------------------------------------ the plan

        static void Gardens()
        {
            plants.Clear(); gardenPaths.Clear(); ForgetWilds();
            if (PropVariant("treePit") == null) { report.Add("    gardens: no garden pieces in the kit (run art/blender/steamkit/build.py)"); return; }
            int streetTrees = StreetTrees();
            var yards = new Dictionary<Foot, Yard>(); Yard yd;
            foreach (var l in lots) yards[l] = new Yard { lot = l };
            foreach (var f in feet) if (f.lot != null && yards.TryGetValue(f.lot, out yd)) { yd.houses.Add(f); yd.solid.Add(f); }
            foreach (var f in fences) if (f.lot != null && yards.TryGetValue(f.lot, out yd)) yd.solid.Add(f);
            int homes = 0, nobles = 0, halls = 0, rows = 0, ponds = 0;
            foreach (var l in lots)
            {
                var y = yards[l];
                if (y.houses.Count == 0) continue;
                string kind = null; Foot gate = null;
                foreach (var h in y.houses)
                {
                    if (h.cat == "noble" || h.cat == "cultivation" || h.cat == "government") kind = h.cat;
                    if (h.cat == "gate") gate = h;
                    if (h.cat == "guard" || h.cat == "array" || h.cat == "inn") { kind = "none"; break; }
                }
                if (kind == "none") continue;
                if (kind == null) kind = gate != null ? "home" : "row";
                var rnd = new System.Random(Mathf.RoundToInt(l.c.x * 31.7f) * 7919 + Mathf.RoundToInt(l.c.y * 17.3f));
                Frame(y, kind, gate);
                switch (kind)
                {
                    case "home": HomeGarden(y, gate, rnd); homes++; break;
                    case "noble": if (NobleGarden(y, rnd)) ponds++; nobles++; break;
                    case "cultivation": case "government": HallGarden(y, rnd); halls++; break;
                    default: RowYards(y, rnd); rows++; break;
                }
            }
            int verge = Verges();
            SectTrees(sectData);
            VillageDress(); // the yards, streets and groves outside the wall (FoothillsVillages.cs)
            PlaceDress(); // what stands about the lone places (FoothillsPlaces.cs)
            FellWays(); // LandWays.cs
            SiteDress(); ClearWays(); ClearSteps(); ClearTerraceWalls(); // what is gathered, sat on and found at the kept places (FoothillsSites.cs)
            StandProps(); DitchPieces(); // LandStands.cs
            GrassMask();
            PlanWilds(); // the woods and banks between the settlements (FoothillsWilds.cs)
            RoadLanterns(); // after everything else is planted and put, so nothing moves for them
            FellRoads(); // LandWays' rule for a tree in a way, for the plan's own paths; after the woods, so they grow as they did
            report.Add("    gardens: " + homes + " courtyard homes, " + nobles + " noble estates (" + ponds + " ponds), " + halls + " cultivators' and government halls, " + rows +
                       " terraces and workshops; " + streetTrees + " street trees, " + verge + " clumps along the walls; " + plants.Count + " plants in all");
        }

        /// <summary>
        /// The way from Cloudrest's north gate up to the sect can be followed at night: a red lantern on a post every 32 m or so, to one side and the
        /// other in turn, along the frost road as far as the fork and then the sect road. No dice, and nothing else gives way to them: a post that has
        /// no room looks a few steps along and across the road, or is left out.
        /// </summary>
        static void RoadLanterns()
        {
            if (!Foothills) return;
            var sect = roads.Find(r => r.id == "sectRoad"); var frost = roads.Find(r => r.id == "frostpeak"); if (sect == null || frost == null || sect.pts.Count < 3) return;
            int fork = 0; for (int i = 1; i < frost.pts.Count; i++) if ((frost.pts[i] - sect.pts[0]).sqrMagnitude < (frost.pts[fork] - sect.pts[0]).sqrMagnitude) fork = i;
            var ways = new List<Vector2[]>(); foreach (var w in walkedWays) ways.Add(w.Value);
            int lit = 0, none = 0, side = 1;
            foreach (var r in new[] { frost, sect })
            {
                int last = r == frost ? fork : r.pts.Count - 1;
                for (int i = 8; i < last - 2; i += 16)
                {
                    if (InCity(r.pts[i])) continue; bool put = false;
                    foreach (int step in new[] { 0, 2, -2, 4, -4 })
                    {
                        int k = i + step; if (k < 1 || k > last - 1) continue; var d = (r.pts[k + 1] - r.pts[k - 1]).normalized;
                        foreach (int s in new[] { side, -side })
                        {
                            var sd = new Vector2(-d.y, d.x) * s; var q = r.pts[k] + sd * (r.width * 0.5f + 1.4f);
                            if (!PostRoom(q, ways)) continue;
                            Stand("postLanternRed", q, ArmYaw(-sd)); side = -s; lit++; put = true; break;
                        }
                        if (put) break;
                    }
                    if (!put) none++;
                }
            }
            report.Add("  lanterns along the road from the north gate to the sect: " + lit + (none > 0 ? "; no room for " + none : ""));
        }

        /// <summary>Room for a lantern's post: open dry ground, out of every way and kept place, and not beside another lantern.</summary>
        static bool PostRoom(Vector2 q, List<Vector2[]> ways)
        {
            if (InCity(q) || !Clear(q, 0.4f, null, false) || Blocked(q, 0.5f) || ByPlant(q, 0.5f) || Rise(q, 0.8f) > 0.7f || NearBridge(q, 5f)) return false;
            foreach (var w in ways) if (OnLine(w, q, 1.3f)) return false;
            foreach (var p in keptPlaces) if (Vector2.Distance(p.at, q) < Mathf.Min(p.room, 12f) + 1.5f) return false;
            foreach (var d in dress)
            {
                float far = (new Vector2(d.at.x, d.at.z) - q).magnitude;
                if (far < Mathf.Max(d.v.w, d.v.d) * 0.5f + 0.6f || far < 14f && d.v.name.StartsWith("postLantern")) return false;
            }
            return true;
        }

        /// <summary>FellWays clears the ways to doors and places. A plan's own road that is called a path or a way is trodden too (the path to Jade Mirror Lake had the hermit's bamboo in it).</summary>
        static void FellRoads()
        {
            var ways = new List<Vector2[]>(); foreach (var r in roads) if (r.name != null && !Footpath(r) && Trodden(r.name)) ways.Add(r.pts.ToArray());
            int felled = plants.RemoveAll(t => t.model.StartsWith("trees/") && ways.Exists(w => OnLine(w, new Vector2(t.at.x, t.at.z), TrunkRoom)));
            if (felled > 0) report.Add("    trees felled for the plan's own paths: " + felled);
        }

        /// <summary>Which way a yard faces, and its free points with the room round each.</summary>
        static void Frame(Yard y, string kind, Foot gate)
        {
            var l = y.lot; y.al = Az(l.yaw); y.inw = Ax(l.yaw);
            // The front is the gate's side; without a gate it is where the layout put the first building (a terrace, a workshop, an estate's gate hall).
            var front = gate ?? y.houses[0];
            if (Vector2.Dot(front.c - l.c, y.inw) > 0) y.inw = -y.inw;
            for (float a = -l.w * 0.5f + 0.6f; a <= l.w * 0.5f - 0.6f; a += 0.6f)
                for (float b = 0.6f; b <= l.d - 0.6f; b += 0.6f)
                {
                    var p = y.At(a, b); int c = Cell(p.x, p.y);
                    if (roadAt[c] > 0.3f || !float.IsNaN(waterAt[c])) continue;
                    float room = 9f;
                    foreach (var s in y.solid) { room = Mathf.Min(room, FootDist(s, p)); if (room < 0.6f) break; }
                    if (room < 0.6f) continue;
                    y.free.Add(p); y.room.Add(room);
                }
        }

        static void HomeGarden(Yard y, Foot gate, System.Random rnd)
        {
            Foot main = null; foreach (var h in y.houses) if (h != gate && (main == null || h.w * h.d > main.w * main.d)) main = h;
            if (main == null) return;
            // Setts from the gate to the middle of the court and up to the main house.
            float ga = y.A(gate.c), gb = y.B(gate.c) + 2.3f, ma = y.A(main.c), mb = y.B(main.c) - main.d * 0.5f - 0.45f;
            if (mb > gb + 2f) YardPath(y, 0.65f, y.At(ga, gb), y.At(ga, gb + 0.7f), y.At(ma, gb + 0.7f), y.At(ma, mb));
            Vector2 p;
            // Pots either side of the main house's door.
            string glaze = rnd.NextDouble() < 0.5 ? "potBlue" : "potClay", inPot = Pick(rnd, "nature/bushFlowers", "nature/flowers", "nature/flowersTall", "nature/plant");
            foreach (int s in new[] { -1, 1 })
            {
                p = y.At(ma + s * 1.9f, mb - 0.45f);
                if (YardClear(y, p, 0.4f)) { Pot(p, glaze, inPot, rnd); y.taken.Add(new Vector3(p.x, p.y, 0.5f)); }
            }
            // The court's tree, where there is room for it away from the path; two in a big court.
            for (int t = 0; t < (y.lot.w > 21f ? 2 : 1); t++)
                if (Spot(y, 1.5f, 0.9f, (q, room) => Mathf.Min(room, 3f) + (float)rnd.NextDouble() * 0.5f, out p))
                    AddPlant(Pick(rnd, "trees/blossom", "trees/blossom", "trees/twisted", "trees/redTwisted", "trees/roundLeaf"), p, CrownFits(y, p, Rand(rnd, 4.6f, 6.2f)), rnd);
            double use = rnd.NextDouble();
            if (use < 0.4) { if (Spot(y, 1.5f, 1.3f, (q, room) => Mathf.Min(room, 2.5f), out p) && Rise(p, 1f) < 0.35f) AddProp("stoneTable", p, Rand(rnd, 0, 90)); }
            else if (use < 0.65) { if (Spot(y, 1.4f, 1.1f, (q, room) => Mathf.Min(room, 2.5f), out p) && Rise(p, 0.8f) < 0.35f) AddPlant("buildings/villageWell", p, 2.5f, rnd, -0.05f); }
            Beds(y, rnd.NextDouble() < 0.55 ? rnd.Next(1, 3) : 0, rnd);
            Shrubs(y, rnd.Next(3, 7), rnd);
        }

        static bool NobleGarden(Yard y, System.Random rnd)
        {
            // Paths between the halls on the estate's middle line.
            var halls = new List<Foot>();
            foreach (var h in y.houses) if (h.w >= 9f && Mathf.Abs(Vector2.Dot(Az(h.yaw), y.al)) > 0.7f) halls.Add(h);
            halls.Sort((m, n) => y.B(m.c).CompareTo(y.B(n.c)));
            for (int i = 0; i < halls.Count - 1; i++)
            {
                float b0 = y.B(halls[i].c) + halls[i].d * 0.5f + 0.3f, b1 = y.B(halls[i + 1].c) - halls[i + 1].d * 0.5f - 0.3f, a = y.A(halls[i].c);
                if (b1 > b0 + 1f) YardPath(y, 1.2f, y.At(a, b0), y.At(a, b1));
            }
            Vector2 p; bool pond = false;
            // The pond where there is most room: lotus on it, a rockery and reeds at its edge, a bench to sit by it.
            foreach (var size in new[] { new Vector3(7f, 5f, 3.6f), new Vector3(3.6f, 2.8f, 1.9f) })
            {
                if (!Spot(y, size.z * 0.85f, size.z, (q, room) => room - Rise(q, size.y * 0.5f) * 6f, out p)) continue;
                if (Rise(p, size.y * 0.5f) > 0.7f) { y.taken.RemoveAt(y.taken.Count - 1); continue; }
                bool big = size.x > 5f; float top = float.MinValue;
                for (int k = 0; k < 8; k++) { float an = k * Mathf.PI / 4f; top = Mathf.Max(top, Hat(p.x + Mathf.Cos(an) * size.y * 0.4f, p.y + Mathf.Sin(an) * size.y * 0.4f)); }
                float lift = Mathf.Max(0, top - Hat(p.x, p.y) - 0.08f);
                AddProp(big ? "pondLarge" : "pondSmall", p, YawAlong(y.al), lift); pond = true;
                for (int k = 0; k < (big ? 3 : 1); k++)
                {
                    float an = k * 2.1f + Rand(rnd, 0, 1f), rr = big ? 0.25f : 0.1f;
                    var q = p + y.al * Mathf.Cos(an) * size.x * rr + y.inw * Mathf.Sin(an) * size.y * rr;
                    AddPlant("nature/lotusPatch", q, Rand(rnd, 0.36f, 0.46f), rnd, Hat(p.x, p.y) + lift + 0.13f - Hat(q.x, q.y));
                }
                var mid = p; Vector2 e;
                System.Func<Vector2, float, float> near = (q, room) => -Vector2.Distance(q, mid);
                if (Spot(y, 0.9f, 0.8f, near, out e)) AddPlant("nature/rock3", e, Rand(rnd, 1.3f, 1.9f), rnd, -0.15f);
                if (Spot(y, 0.8f, 0.7f, near, out e)) AddPlant("nature/mossyBoulder", e, Rand(rnd, 0.6f, 0.9f), rnd, -0.1f);
                if (Spot(y, 0.8f, 0.5f, near, out e)) AddPlant("nature/reedClump", e, Rand(rnd, 1.1f, 1.5f), rnd);
                if (Spot(y, 1f, 1f, near, out e)) { var d = (mid - e).normalized; AddProp("stoneBench", e, Mathf.Atan2(d.x, d.y) * Mathf.Rad2Deg); }
                break;
            }
            foreach (var t in new[] { "trees/redTwisted", "trees/blossom", "trees/wisteriaBloom", "trees/twisted", "trees/blossom", "trees/redTwisted" })
                if (Spot(y, 1.7f, 1.5f, (q, room) => Mathf.Min(room, 3f) + (float)rnd.NextDouble() * 2.5f, out p)) AddPlant(t, p, CrownFits(y, p, Rand(rnd, 4.8f, 6.8f)), rnd);
            if (Spot(y, 1.5f, 1.4f, (q, room) => Mathf.Min(room, 2.5f) + (float)rnd.NextDouble(), out p) && Rise(p, 1f) < 0.35f) AddProp("stoneTable", p, Rand(rnd, 0, 90));
            Bamboo(y, 9, rnd);
            Shrubs(y, 14, rnd);
            return pond;
        }

        static void HallGarden(Yard y, System.Random rnd)
        {
            // The middle stays open for training and ceremony: only its sides are planted.
            Vector2 p; float W = y.lot.w;
            for (int t = 0; t < 4; t++)
                if (Spot(y, 1.6f, 1.6f, (q, room) => Mathf.Abs(y.A(q)) * 0.4f + (float)rnd.NextDouble() * 2f + (Mathf.Abs(y.A(q)) < W * 0.14f ? -50f : 0f), out p))
                    AddPlant(Pick(rnd, "trees/greenPine", "trees/greenPineTall", "trees/blossom"), p, Rand(rnd, 6f, 8.5f), rnd);
            if (Spot(y, 1f, 0.9f, (q, room) => Mathf.Abs(y.A(q)) + (float)rnd.NextDouble() * 4f, out p)) AddPlant("nature/mossyBoulder", p, Rand(rnd, 0.7f, 1.1f), rnd, -0.1f);
            Bamboo(y, 8, rnd);
            Shrubs(y, 5, rnd);
        }

        static void RowYards(Yard y, System.Random rnd)
        {
            int n = y.houses.Count; Vector2 p;
            Beds(y, Mathf.RoundToInt(n * 0.5f), rnd);
            for (int t = 0; t < n; t++)
                if (rnd.NextDouble() < 0.3 && Spot(y, 1.2f, 0.8f, (q, room) => (float)rnd.NextDouble(), out p)) AddPlant(Pick(rnd, "trees/blossom", "trees/roundLeaf", "trees/twisted"), p, CrownFits(y, p, Rand(rnd, 3.6f, 5f)), rnd);
            Shrubs(y, Mathf.RoundToInt(n * 0.9f), rnd);
        }

        /// <summary>A tree no taller than its place allows: its crown, about a third of its height each way, stays off the roofs.</summary>
        static float CrownFits(Yard y, Vector2 p, float height)
        {
            float room = 9f; foreach (var h in y.houses) room = Mathf.Min(room, FootDist(h, p));
            return Mathf.Clamp(height, 3f, Mathf.Max(3f, room * 2.6f));
        }

        static void Pot(Vector2 p, string glaze, string plant, System.Random rnd)
        {
            bool bush = plant.EndsWith("bushFlowers");
            AddProp(glaze, p, Rand(rnd, 0, 360));
            AddPlant(plant, p, bush ? 0.7f : 0.85f, rnd, bush ? 0.34f : 0.44f);
        }

        /// <summary>Kitchen beds close by a wall, their long side along the frontage.</summary>
        static void Beds(Yard y, int n, System.Random rnd)
        {
            Vector2 p;
            for (int i = 0; i < n; i++)
            {
                if (!Spot(y, 1.0f, 1.35f, (q, room) => -room + (float)rnd.NextDouble() * 0.6f - Rise(q, 1f) * 4f, out p)) return;
                bool fits = Rise(p, 1f) < 0.4f;
                foreach (var s in y.solid) foreach (int u in new[] { -1, 0, 1 }) foreach (int v in new[] { -1, 1 }) if (FootDist(s, p + y.al * u * 1.3f + y.inw * v * 0.75f) < 0.15f) fits = false;
                if (fits) AddProp("vegBed", p, YawAlong(y.al)); else y.taken.RemoveAt(y.taken.Count - 1);
            }
        }

        static void Shrubs(Yard y, int n, System.Random rnd)
        {
            Vector2 p;
            for (int i = 0; i < n; i++)
                if (Spot(y, 0.62f, 0.45f, (q, room) => -Mathf.Min(room, 2f) * 1.5f + (float)rnd.NextDouble() * 2f, out p)) Shrub(p, rnd);
        }

        static void Shrub(Vector2 p, System.Random rnd)
        {
            double k = rnd.NextDouble();
            if (k < 0.4) AddPlant("nature/bushFlowers", p, Rand(rnd, 0.7f, 1.15f), rnd, -0.08f);
            else if (k < 0.6) AddPlant("nature/fern", p, Rand(rnd, 0.35f, 0.5f), rnd);
            else if (k < 0.78) AddPlant("nature/flowers", p, Rand(rnd, 0.5f, 0.75f), rnd);
            else if (k < 0.92) AddPlant("nature/flowersTall", p, Rand(rnd, 0.6f, 0.85f), rnd);
            else AddPlant("nature/rock1", p, Rand(rnd, 0.35f, 0.6f), rnd, -0.08f);
        }

        /// <summary>A screen of bamboo along one stretch of the back wall.</summary>
        static void Bamboo(Yard y, int n, System.Random rnd)
        {
            Vector2 first, p;
            if (!Spot(y, 0.75f, 0.4f, (q, room) => y.B(q) - room * 3f + (float)rnd.NextDouble() * 3f, out first)) return;
            AddPlant("trees/bamboo", first, Rand(rnd, 4.5f, 6f), rnd);
            for (int i = 1; i < n; i++) if (Spot(y, 0.65f, 0.4f, (q, room) => -Vector2.Distance(q, first) - room, out p)) AddPlant("trees/bamboo", p, Rand(rnd, 4f, 6f), rnd);
        }

        // ------------------------------------------------------------------ streets

        static int StreetTrees()
        {
            int n = 0; var rnd = new System.Random(5081); var sq = squareRect; if (!hasCity) return 0; // no square and no city streets: nothing to plant, and no benches to sit people on off the map
            // Round the market square, inside its edge: a great old tree by each corner with benches, shade trees between.
            for (int side = 0; side < 4; side++)
            {
                bool ew = side < 2; float len = ew ? sq.width : sq.height; int k = Mathf.Max(2, Mathf.RoundToInt((len - 8f) / 13f));
                for (int i = 0; i <= k; i++)
                {
                    bool corner = i == 0 || i == k; if (corner && !ew) continue;
                    float t = Mathf.Lerp(4f, len - 4f, i / (float)k);
                    var p = U(side == 0 ? new Vector2(sq.xMin + t, sq.yMin + 3.4f) : side == 1 ? new Vector2(sq.xMin + t, sq.yMax - 3.4f) : side == 2 ? new Vector2(sq.xMin + 3.4f, sq.yMin + t) : new Vector2(sq.xMax - 3.4f, sq.yMin + t));
                    if (OnRoad(p, 0.8f) || Blocked(p, 1.05f)) continue;
                    float lift = KerbLift(p); if (lift < 0) continue;
                    AddProp("treePit", p, 0, lift);
                    AddPlant(corner ? "trees/banyan" : Pick(rnd, "trees/roundLeaf", "trees/roundLeaf", "trees/twisted"), p, corner ? Rand(rnd, 8f, 9f) : Rand(rnd, 5.8f, 7.2f), rnd, lift + 0.1f); n++;
                    if (!corner) continue;
                    foreach (var d in new[] { new Vector2(1, 0), new Vector2(-1, 0), new Vector2(0, 1), new Vector2(0, -1) })
                    { var q = p + d * 1.75f; if (!OnRoad(q, 0.3f) && !ByBuilding(q, 0.5f)) AddProp("stoneBench", q, Mathf.Atan2(d.x, d.y) * Mathf.Rad2Deg); }
                }
            }
            // Along the streets where the fronts stand back far enough; on the broad avenues also inside the paving's edge, sparser.
            foreach (var r in roads)
            {
                if (r.pts.Count < 2 || r.kind != "avenue" && (r.kind != "street" || r.id == null || !r.id.StartsWith("city"))) continue;
                float hw = r.width * 0.5f, along = 7f; int i = 0;
                for (int seg = 0; seg < r.pts.Count - 1; seg++)
                {
                    Vector2 a = r.pts[seg], b = r.pts[seg + 1]; float len = Vector2.Distance(a, b);
                    var dir = (b - a) / Mathf.Max(1e-4f, len); var left = new Vector2(-dir.y, dir.x);
                    for (; along < len; along += 8f, i++)
                        foreach (float off in hw >= 4.5f ? new[] { hw + 1.4f, hw - 1.9f } : new[] { hw + 1.4f })
                        {
                            if (off < hw && i % 3 != 0) continue;
                            var p = a + dir * along + left * (i % 2 == 0 ? off : -off);
                            if (!float.IsNaN(waterAt[Cell(p.x, p.y)]) || !cityBox.Contains(new Vector2(-p.x, -p.y)) || sq.Contains(new Vector2(-p.x, -p.y)) || InLot(p, 0.9f) || off > hw && roadAt[Cell(p.x, p.y)] > 0.3f || OnCrossRoad(p, 1.1f, dir) || ByBridge(p, 2.5f) || Blocked(p, off < hw ? 0.7f : 1.05f)) continue;
                            float lift = KerbLift(p); if (lift < 0) continue;
                            AddProp("treePit", p, Mathf.Atan2(dir.x, dir.y) * Mathf.Rad2Deg, lift);
                            AddPlant(Pick(rnd, "trees/roundLeaf", "trees/roundLeafTall", "trees/twisted", "trees/blossom"), p, Rand(rnd, 5.4f, 7.4f), rnd, lift + 0.1f); n++;
                            break;
                        }
                    along -= len;
                }
            }
            return n;
        }

        /// <summary>How far to raise a tree's kerb so its uphill side still shows; -1 where the ground is too steep for one.</summary>
        static float KerbLift(Vector2 p)
        {
            float top = float.MinValue, y = Hat(p.x, p.y);
            for (int i = -1; i <= 1; i += 2) for (int j = -1; j <= 1; j += 2) top = Mathf.Max(top, Hat(p.x + i * 0.95f, p.y + j * 0.95f));
            return Rise(p, 0.95f) > 0.4f ? -1f : Mathf.Clamp(top - y - 0.1f, 0f, 0.2f);
        }

        /// <summary>Whether a bridge, its ends included, is within `margin` of p.</summary>
        static bool ByBridge(Vector2 p, float margin)
        {
            foreach (var b in bridgeLog) if (SegDist(p, b.a, b.b) < b.width * 0.5f + margin) return true;
            return false;
        }

        /// <summary>On a road that crosses this one, or within `margin` of it. A road laid along the same line (a gate's road on its avenue) is the same street.</summary>
        static bool OnCrossRoad(Vector2 p, float margin, Vector2 dir)
        {
            foreach (var r in roads)
                for (int i = 0; i < r.pts.Count - 1; i++)
                {
                    if (SegDist(p, r.pts[i], r.pts[i + 1]) >= r.width * 0.5f + margin) continue;
                    if (Mathf.Abs(Vector2.Dot((r.pts[i + 1] - r.pts[i]).normalized, dir)) < 0.9f) return true;
                }
            return false;
        }

        /// <summary>Blocked, but by buildings and walls only: a bench may stand close to its tree.</summary>
        static bool ByBuilding(Vector2 p, float r)
        {
            foreach (var f in feet) if (InFoot(f, p, r)) return true;
            foreach (var f in fences) if (InFoot(f, p, r)) return true;
            foreach (var k in kitPicks)
            {
                if (FarFrom(k, p, r) || Through(k.f, p, r)) continue;
                float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var l = PickLocal(k, p);
                if (Mathf.Abs(l.x) < hw + r && l.y > -hd - r && l.y < hd + walk + r) return true;
            }
            return false;
        }

        /// <summary>Shrubs, ferns and flowers outside the compound walls, at their foot.</summary>
        static int Verges()
        {
            int n = 0; var rnd = new System.Random(7717);
            foreach (var f in fences)
            {
                if (f.lot == null) continue;
                var along = Az(f.yaw); var nrm = Ax(f.yaw); if (Vector2.Dot(f.c - f.lot.c, nrm) < 0) nrm = -nrm;
                for (float t = -f.w * 0.5f + 1f; t < f.w * 0.5f - 0.6f; t += Rand(rnd, 2.2f, 5f))
                {
                    if (rnd.NextDouble() < 0.5) continue;
                    var p = f.c + along * t + nrm * Rand(rnd, 0.7f, 0.95f); int c = Cell(p.x, p.y);
                    if (roadAt[c] > 0.3f || !float.IsNaN(waterAt[c]) || InLot(p, 0.1f) || OnRoad(p, 0.35f) || Blocked(p, 0.3f)) continue;
                    Shrub(p, rnd); n++;
                }
            }
            return n;
        }
    }
}
