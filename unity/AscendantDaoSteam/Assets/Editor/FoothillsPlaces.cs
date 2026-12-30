// The lone places between the towns: the Heaven-Worship Altar, the two famous pines, the hermits and their empty cave,
// the wolf's den by Twin Falls, the spring's cave, the sealed door, the bandits' camps, resting caravans, the ferry, the
// pavilion on Jade Mirror Lake, and two stairs in the rock: the Cliff Stair and the Cloud-Washing Steps. Their models are
// art/blender/steamkit/places.py. Layout() calls Places() last, with a random stream of its own, so nothing already in
// the world moves; what stands about them goes out in PlaceDress(), after the villages' things.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class Slab { public string what; public Vector2 p; public float y, yaw; }
        static readonly List<Slab> slabs = new List<Slab>(); // the lake walk's stones
        sealed class Place { public string id, name; public Vector2 c, front; public Foot foot; public float r; }
        static readonly List<Place> places = new List<Place>();

        static readonly List<string> placeWays = new List<string>(); // what PlaceCheck walks

        static string WayLine(string name, Vector2[] pts) { return name + "|" + string.Join(";", System.Array.ConvertAll(pts, p => p.x.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture) + "," + p.y.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture))); }
        static void Walked(string name, params Vector2[] pts)
        {
            walkedWays.Add(new KeyValuePair<string, Vector2[]>(name, pts));
            placeWays.Add(WayLine(name, pts));
        }

        static Vector2 V2(float x, float z) { return new Vector2(x, z); }

        static Place Put(string id, string name, Foot f, Vector2 front)
        {
            if (f == null) { report.Add("    no room for " + name); return null; }
            var p = new Place { id = id, name = name, c = f.c, front = front, foot = f, r = Mathf.Max(f.w, f.d) * 0.5f }; places.Add(p); Told(p); return p;
        }

        static void Told(Place p) { report.Add("  " + p.name + ": " + (-p.c.x).ToString("0") + " E, " + (-p.c.y).ToString("0") + " N, " + Hat(p.c.x, p.c.y).ToString("0") + " m, facing " + Mathf.Repeat(Mathf.Atan2(-p.front.x, -p.front.y) * Mathf.Rad2Deg, 360f).ToString("0")); }

        static Vector2 Down(Vector2 p)
        {
            var g = new Vector2(Hat(p.x + 5, p.y) - Hat(p.x - 5, p.y), Hat(p.x, p.y + 5) - Hat(p.x, p.y - 5)); return g.sqrMagnitude < 1e-4f ? Vector2.right : -g.normalized;
        }

        static Vector2 FrontOf(Foot f) { return Ax(f.yaw) * f.face; }

        /// <summary>A crag with a way into it, its back to a slope and level ground before it.</summary>
        static Foot Against(string model, Vector2 near, float to, System.Random rnd, System.Func<Vector2, float> also = null)
        {
            var f = Raise(model, "ruin", 13f, 7f, 6f, near, 0f, to, 99f, rnd, (p, o) =>
                Mathf.Min(7f, Hat(p.x - o.x * 7f, p.y - o.y * 7f) - Hat(p.x + o.x * 4f, p.y + o.y * 4f)) * 2f - Rise(p + o * 7f, 3.5f) * 3f - (sectSpans.Exists(x => SegDist(p, x.a, x.b) < 22f) ? 99f : 0f) + (also != null ? also(p) : 0f), Down, false);
            if (f == null) return null;
            // It stands on the ground at its mouth, and a little floor is cut level before it.
            var o2 = FrontOf(f); var m = f.c + o2 * 4.5f; f.y = Hat(m.x, m.y); f.fixedY = true;
            var side = new Vector2(-o2.y, o2.x);
            for (float a = -9f; a <= 9f; a += 0.5f) for (float b = -11f; b <= 12f; b += 0.5f)
                {
                    var q = f.c + side * a + o2 * b; int k = Cell(q.x, q.y); if (!float.IsNaN(waterAt[k]) || roadAt[k] > 0.3f) continue;
                    float out_ = Mathf.Max(Mathf.Abs(a) - 2.4f, b - 8f, -6.5f - b); if (out_ > 4f) continue;
                    float want = f.y - (b < 3f ? 0.12f : 0f);
                    field[k] = Mathf.Lerp(want, field[k], Mathf.SmoothStep(0, 1, out_ / 4f));
                }
            return f;
        }

        static float stillLevel; // Jade Mirror Lake's water: a path keeps back from its shore

        static void Shun()
        {
            shun = new bool[FW * FH];
            for (int k = 0; k < shun.Length; k++) if (used[k] != 0 || railAt[k] || !Owns(new Vector2(X0 + k % FW, Z0 + k / FW))) shun[k] = true;
            for (int k = 0; k < shun.Length; k++)
                if (Mathf.Abs(waterAt[k] - stillLevel) < 0.02f) { int x = k % FW, z = k / FW; for (int a = -7; a <= 7; a += 2) for (int b = -7; b <= 7; b += 2) shun[Mathf.Clamp(z + b, 0, FH - 1) * FW + Mathf.Clamp(x + a, 0, FW - 1)] = true; }
            var solid = new List<Foot>(feet); solid.AddRange(walls);
            foreach (var f in solid)
                for (float a = -f.w * 0.5f - 2f; a <= f.w * 0.5f + 2f; a += 1f) for (float b = -f.d * 0.5f - 2f; b <= f.d * 0.5f + 2f; b += 1f) { var q = f.c + Az(f.yaw) * a + Ax(f.yaw) * b; if (!Through(f, q, 0.6f)) shun[Cell(q.x, q.y)] = true; }
            foreach (var s in sectSpans) Under(shun, s.a, s.b, s.width * 0.5f + 2f);
            ShunRails(); // LandWays.cs
        }

        /// <summary>A footpath from the nearest road (of those named, or any) to here, worn round yards and fields.</summary>
        static float pathGrade = 0.28f; // how steep a footpath may be; a caller that wants a gentler one sets it and puts it back
        static List<Vector2> wayToday; // "way" in a plan: the very line of today's game, where new places drove the search round by a longer or steeper one
        static void PathTo(string id, string name, Vector2 to, float within, float width, params string[] from)
        {
            Vector2 at = Vector2.zero; float best = within;
            // Today's places keep today's paths. A new lane may set off from the foot of one of them: with that lane taken for the nearest road the path was not laid, and lane and place hung together in the middle of nowhere.
            var late = OfNew("places").Contains(id) ? new HashSet<string>() : NewLanes(); // NewLanes.cs
            bool only = System.Array.Exists(from, id => !id.StartsWith("place")); // roads named: those alone. A footpath named: one more to set off from, beside every road
            foreach (var r in roads)
            {
                if (System.Array.IndexOf(from, r.id) < 0 && (only || r.id.StartsWith("place") || late.Contains(r.id))) continue;
                foreach (var p in r.pts) { if (InCity(p)) continue; float d = Vector2.Distance(p, to); if (d >= best) continue; d += WetLine(p, to) * 8f + (Walled(p, to) ? 2000f : 0f); if (d < best && !NearBridge(p, 7f) && !feet.Exists(f => InFoot(f, p, 5f))) { best = d; at = p; } }
            }
            if (wayToday != null) at = wayToday[0];
            if (at == Vector2.zero) { report.Add("    no road within " + within + " m of " + name); return; }
            Shun();
            foreach (var p in new[] { at, to }) for (int dx = -4; dx <= 4; dx++) for (int dz = -4; dz <= 4; dz++) shun[Cell(p.x + dx, p.y + dz)] = false;
            var t = new Road { id = "place" + id, name = "the path to " + name, kind = "trail", width = width, grade = pathGrade, pts = wayToday ?? Route(at, to, pathGrade, false) };
            shun = null;
            t.pts = Resample(wayToday ?? Chaikin(t.pts, 3), 2f);
            while (t.pts.Count > 2 && WaterHere(t.pts[t.pts.Count - 1].x, t.pts[t.pts.Count - 1].y)) t.pts.RemoveAt(t.pts.Count - 1);
            if (t.pts.Count < 3) return;
            t.prof = Profile(t); int over = Bridges(t);
            Cut(t); roads.Add(t); Walked(t.name, t.pts.ToArray());
            int hit = 0; foreach (var p in t.pts) foreach (var f in feet) if (InFoot(f, p, 0.4f)) { hit++; break; }
            report.Add("    " + t.name + ", from " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N: " + ((t.pts.Count - 1) * 2) + " m, steepest " + (Steepest(t) * 100f).ToString("0") + "%, " + over + " bridges" + (hit > 0 ? ", " + hit + " of its points under a building" : ""));
            if (Steepest(t) > 0.3f) { int k = 1; for (int i = 1; i < t.pts.Count; i++) if (Mathf.Abs(t.prof[i] - t.prof[i - 1]) > Mathf.Abs(t.prof[k] - t.prof[k - 1])) k = i; var all = new List<string>(); foreach (float y in t.prof) all.Add(y.ToString("0.0")); report.Add("      steepest between its points " + (k - 1) + " and " + k + " of " + t.pts.Count + ": " + string.Join(" ", all.ToArray())); }
        }

        /// <summary>How much of the straight line between two points is over water, in metres.</summary>
        static float WetLine(Vector2 a, Vector2 b) { float len = Vector2.Distance(a, b), wet = 0; for (float t = 0; t < len; t += 2f) { var q = Vector2.Lerp(a, b, t / len); if (WaterHere(q.x, q.y)) wet += 2f; } return wet; }

        /// <summary>A village's wall between two points: the way would have to go round by a gate.</summary>
        static bool Walled(Vector2 a, Vector2 b)
        {
            float len = Vector2.Distance(a, b); foreach (var w in walls) if (SegDist(w.c, a, b) < Mathf.Max(w.w, w.d) && !InCity(w.c)) for (float t = 0; t <= len; t += 1f) if (InFoot(w, Vector2.Lerp(a, b, t / len), 2.5f)) return true;
            return false;
        }

        static Road RoadBy(string id) { return roads.Find(r => r.id == id); }
        static Vector2 OnRoad(string id, float t) { var r = RoadBy(id); if (r == null) { report.Add("    no road " + id); return Vector2.zero; } return r.pts[Mathf.Clamp(Mathf.RoundToInt((r.pts.Count - 1) * t), 0, r.pts.Count - 1)]; }

        static void Places()
        {
            places.Clear(); slabs.Clear(); placeWays.Clear(); walkedWays.Clear(); stillLevel = float.NaN; var rnd = new System.Random(9341); report.Add("The lone places:");
            if (land.id != "azureFoothills") { PlannedPlaces(rnd); RidgesNow(); WornGround(); StandFeet(); TownLanding(); Banks(); ClearDecks(); DistrictHouses(); File.WriteAllLines(OutFile("place-ways.txt"), placeWays); return; }

            CloudSteps();
            CliffStair();
            LakePavilion();

            // Heaven is worshipped from high open ground, in sight of the road to the sect.
            var way = OnRoad("sectRoad", 0.72f);
            var f = Raise("heavenAltar", "shrine", 26f, 26f, 5f, way, 30f, 180f, 5f, rnd, (p, o) => Hat(p.x, p.y) * 0.4f - Rise(p, 13f) * 1.5f - (villages.Exists(v => Vector2.Distance(v.c, p) < v.rad * 1.4f + 50f) ? 99f : 0f) - (Open(p, 26f) ? 0f : 40f), null, false);
            if (f != null) Level(f.c, 18f, 14f);
            var pl = Put("altar", "the Heaven-Worship Altar", f, f == null ? Vector2.up : FrontOf(f));
            if (pl != null) { Walked("up the altar", pl.c + pl.front * 15f, pl.c + pl.front * 1.6f); Open(pl.c, 19f, 0.25f); PathTo("altar", pl.name, pl.c + pl.front * 15f, 600f, 2.6f); }

            // The pine the First Patriarch sat under, at the edge of the sect's high terrace; and its cousin on a knoll over the fields.
            f = Raise("pineSeat", "shrine", 9f, 9f, 2f, U(new Vector2(700, 872)), 8f, 75f, 0.8f, rnd, (p, o) => EdgeNear(p, 14f) * 6f, p => (p - U(new Vector2(700, 872))).normalized, false);
            Put("patriarchPine", "First Patriarch's Pine", f, f == null ? Vector2.up : FrontOf(f));
            f = Raise("pineSeat", "shrine", 9f, 9f, 2f, U(new Vector2(470, -330)), 0f, 190f, 2.6f, rnd, (p, o) => (Hat(p.x, p.y) - Around(p, 45f)) * 2f, p => Down(p), false);
            pl = Put("knollPine", "the Pine on the Knoll", f, f == null ? Vector2.up : FrontOf(f));
            if (pl != null) Open(pl.c, 17f, 0.15f);
            if (pl != null) PathTo("knollPine", pl.name, pl.c + pl.front * 7f, 400f, 1.6f);

            // Caves.
            pl = Crag("caveSpring", "the Spring Cave", "springCave", U(new Vector2(-880, 1120)), 95f, rnd, p => Mathf.Max(-4f, -Vector2.Distance(p, U(new Vector2(-895, 1140))) * 0.05f));
            if (pl != null) PathTo("springCave", pl.name, pl.c + pl.front * 8f, 900f, 1.6f);
            var hermitCave = Crag("caveHermit", "the Hermit's Empty Cave", "hermitCave", U(new Vector2(260, 790)), 150f, rnd, null);
            pl = Crag("caveDen", "the Wolf's Den", "den", U(new Vector2(760, 640)), 95f, rnd, p => Hat(p.x, p.y) > 53f ? -99f : 0f);
            if (pl != null) PathTo("den", pl.name, pl.c + pl.front * 8f, 400f, 1.6f, "placecliffStair"); // a way of its own, off the path to the Cliff Stair or the nearest road
            if (pl != null) { Open(pl.c + pl.front * 7f, 7f, 0.6f); Open(pl.c + pl.front * 15f, 5f, 0.45f); } // the ground before it worn bare by what goes in and out
            f = Against("sealedDoor", U(new Vector2(-630, 1330)), 130f, rnd, p => Hat(p.x, p.y) * 0.05f);
            if (f != null) Open(f.c + FrontOf(f) * 9f, 10f, 0.25f);
            Put("sealedDoor", "the Sealed Door", f, f == null ? Vector2.up : FrontOf(f));

            // Hermits: a hut each, far from any road.
            var huts = new[] { new Vector2(-760, 1010), new Vector2(-250, 1120), new Vector2(1010, -430) };
            for (int i = 0; i < huts.Length; i++)
            {
                f = Raise("farmHouseD", "home", 6.4f, 5f, 3.6f, U(huts[i]), 0f, 110f, 1.6f, rnd, (p, o) => -Rise(p, 8f) * 0.8f, Down, false);
                pl = Put("hermit", "a hermit's hut", f, f == null ? Vector2.up : FrontOf(f)); if (pl != null) Open(pl.c, 9f, 0.35f);
            }

            foreach (var id in new[] { "soulValley", "blackwind" }) Bandits(id, rnd);
            Ferry(rnd);
            CityLanding();
            if (hermitCave != null) { float was = pathGrade; pathGrade = 0.25f; PathTo("hermitCave", hermitCave.name, hermitCave.c + hermitCave.front * 9f, 400f, 1.1f); pathGrade = was; } // a thin footpath in, laid last so that no other place is moved by it: the bamboo opens only where it comes through
            LanesNow(); SpotsAfterPlaces(); WornGround(); StandFeet(); Banks(); ClearDecks(); DistrictHouses(); // LandSpots.cs
            // And up the drum tower: in at the door off its passage, round the four flights, and out by the drum.
            var drum = feet.Find(o => o.model == "kit:drumTowerBase");
            if (drum != null) Walked("the drum tower's stair", System.Array.ConvertAll(new[] { V2(0, 0), V2(-2, -8.6f), V2(-4.65f, -8.65f), V2(-4.65f, -4.65f), V2(-8.75f, -4.65f), V2(-8.75f, -8.75f), V2(-4.65f, -8.75f), V2(-4.6f, -7), V2(0, -7.6f), V2(0, -4) }, p => drum.c + p));
            File.WriteAllLines(OutFile("place-ways.txt"), placeWays);
        }

        /// <summary>What lies behind each mouth: the cavern, and how far in (from the model's middle) the dark takes you and puts you out again.</summary>
        static readonly Dictionary<string, KeyValuePair<string, Vector2>> Behind = new Dictionary<string, KeyValuePair<string, Vector2>>
        {
            { "mineMouth", new KeyValuePair<string, Vector2>("cavernMine", new Vector2(-1.7f, 1.6f)) }, { "caveSpring", new KeyValuePair<string, Vector2>("cavernSpring", new Vector2(-4.9f, -2.2f)) },
            { "caveDen", new KeyValuePair<string, Vector2>("cavernDen", new Vector2(-4.9f, -2.2f)) }, { "caveHermit", new KeyValuePair<string, Vector2>("cavernHermit", new Vector2(-4.9f, -2.2f)) },
            // The rooms of sets hollows.py and delves.py: read off the models, to be measured in Unity. A plan has their mouths as places or posts, or as things, which DressTile sets down.
            { "fallMouth", new KeyValuePair<string, Vector2>("cavernFall", new Vector2(-2.4f, 0.6f)) }, { "millTrap", new KeyValuePair<string, Vector2>("cavernMillCellar", new Vector2(0f, 1.1f)) },
            { "mouthFurnace", new KeyValuePair<string, Vector2>("cavernColdFurnace", new Vector2(-2.4f, 0.6f)) }, { "hatchCustoms", new KeyValuePair<string, Vector2>("cavernCustoms", new Vector2(0f, 1.1f)) },
            { "hullDoor", new KeyValuePair<string, Vector2>("cavernWreckHold", new Vector2(0.1f, 1.6f)) }, { "mouthJaw", new KeyValuePair<string, Vector2>("cavernJaw", new Vector2(-2.4f, 0.6f)) },
            { "cellStair", new KeyValuePair<string, Vector2>("cavernCells", new Vector2(-0.1f, 1.7f)) }, // cellars.py: a door in a brick head against a wall, 1.24 m wide, its dark 0.25 m behind the middle
            { "circleStair", new KeyValuePair<string, Vector2>("cavernCircle", new Vector2(0f, 2f)) }, // cellars.py: a low kerb with drawn steps, under plain turf until the thirteenth stone is found (FoothillsDress.cs)
            { "rootDoor", new KeyValuePair<string, Vector2>("cavernMother", new Vector2(-0.35f, 1.5f)) } // set mines.py: a hollow root, shut until its find has been met (FoothillsDress.cs)
        };

        /// <summary>What the game calls each of those rooms.</summary>
        static readonly Dictionary<string, string> RoomTitles = new Dictionary<string, string>
        {
            { "fallMouth", "the cave behind the fall" }, { "millTrap", "the mill cellar" }, { "mouthFurnace", "the cold furnace" },
            { "hatchCustoms", "the passage under the customs house" }, { "hullDoor", "the wreck's hold" }, { "mouthJaw", "the cave under the Great Jaw" },
            { "circleStair", "the round room under the Circle" },
            { "rootDoor", "the hollow under the Mother Tree" }, { "cellStair", "the cells under the discipline house" }
        };

        /// <summary>What takes one in, in the mouth's own frame: as wide as a cave, a door in a hull or a hatch.</summary>
        static Bounds Dark(string mouth, float at)
        {
            if (mouth == "millTrap" || mouth == "hatchCustoms" || mouth == "cellStair") return new Bounds(new Vector3(0, 0.9f, at), new Vector3(1f, 1.8f, 1f));
            if (mouth == "circleStair") return new Bounds(new Vector3(0, 0.9f, at), new Vector3(1.2f, 1.8f, 1.2f));
            if (mouth == "rootDoor") return new Bounds(new Vector3(0, 1.2f, at), new Vector3(1.4f, 2.4f, 1.3f));
            return new Bounds(new Vector3(0, 1.5f, at), new Vector3(mouth == "hullDoor" ? 1.9f : 3.4f, 3f, 1.3f));
        }

        /// <summary>The same for a mouth that is a thing among the others (a "stands" or an "about" of the plan). A hatch in a floor takes in only who stands on it, and nobody on the floor above. A "wet" thing opens no room: such a door is one of the plan's "posts", or hangs on its wreck in an "about" with "up".</summary>
        static void Cavern(Transform mouth, DressPick d)
        {
            KeyValuePair<string, Vector2> to; if (!Leads(d.v.name, out to)) return; string at = " at " + (-d.at.x).ToString("0") + " E, " + (-d.at.z).ToString("0") + " N";
            if (!caverns.Contains(to.Key)) { report.Add("    no cavern " + to.Key + " behind " + d.v.name + at + " (run art/blender/steamkit/build.py)"); return; }
            var u = mouth.gameObject.AddComponent<Underground>(); u.room = "Rooms/" + to.Key; u.seed = Mathf.Abs(Mathf.RoundToInt(d.at.x * 13f + d.at.z * 7f));
            if (!RoomTitles.TryGetValue(d.v.name, out u.title)) u.title = d.v.name;
            u.entry = Dark(d.v.name, to.Value.x); u.outside = new Vector3(0, 0.1f, to.Value.y); u.below = new Vector3(0, lo - d.at.y - 30f, to.Value.x);
            report.Add("  " + to.Key + " lies behind " + u.title + at + ", " + (-u.below.y).ToString("0") + " m down");
        }

        /// <summary>A mouth opens on its cavern, which lies clear below the lowest ground and water there is (Underground.cs).</summary>
        static void Cavern(Transform mouth, KitPick p)
        {
            KeyValuePair<string, Vector2> to; if (!Leads(p.v.name, out to)) return;
            // A second mining village may have a cavern of its own (caves.py): Kilnrow's. Every other mouth opens on what it always did.
            string own = null; foreach (var mm in moreMines) if (mm.Key == p.f) own = "cavern_" + mm.Value.id; if (own != null && caverns.Contains(own)) to = new KeyValuePair<string, Vector2>(own, to.Value);
            string spot = SpotAt(p.f); if (HasCavern(spot)) to = new KeyValuePair<string, Vector2>("cavern_" + Short(spot), to.Value); else spot = null; // LandInsides.cs
            if (!caverns.Contains(to.Key)) { report.Add("    no cavern " + to.Key + " behind " + p.v.name + " (run art/blender/steamkit/build.py)"); return; }
            var u = mouth.gameObject.AddComponent<Underground>(); u.room = "Rooms/" + to.Key; u.seed = Mathf.Abs(Mathf.RoundToInt(p.at.x * 13f + p.at.z * 7f));
            u.title = p.f == mineFoot ? MineTitle : p.v.name; foreach (var mm in moreMines) if (mm.Key == p.f) u.title = MoreMineTitle(mm.Value); foreach (var o in places) if (o.foot == p.f) u.title = o.name;
            u.entry = Dark(p.v.name, to.Value.x); u.outside = new Vector3(0, 0.1f, to.Value.y); u.below = new Vector3(0, lo - p.at.y - 30f, to.Value.x); if (spot != null) { u.place = spot; Below(u); }
            report.Add("  " + to.Key + " lies behind " + u.title + ", " + (-u.below.y).ToString("0") + " m down");
        }

        static Place Crag(string model, string name, string id, Vector2 near, float to, System.Random rnd, System.Func<Vector2, float> also)
        {
            var f = Against(model, near, to, rnd, also); if (f != null) { Open(f.c + FrontOf(f) * 8f, 8f, 0.3f); Walked("into " + name, f.c + FrontOf(f) * 9f, f.c + FrontOf(f) * 1.8f); } return Put(id, name, f, f == null ? Vector2.up : FrontOf(f));
        }

        /// <summary>A bank that drops sheer to quiet water breaks into ribs on a one-metre grid: lay it back to a steep slope
        /// instead, wherever no road, yard or house stands on it. Falls, gorges and the town's stone canals stay as cut.</summary>
        static void Banks()
        {
            const float most = 7f; int laid = 0; var keep = new bool[FW * FH];
            foreach (var f in feet)
                for (float a = -f.w * 0.5f - 1.5f; a <= f.w * 0.5f + 1.5f; a++) for (float b = -f.d * 0.5f - 1.5f; b <= f.d * 0.5f + 1.5f; b++) { var q = f.c + Az(f.yaw) * a + Ax(f.yaw) * b; keep[Cell(q.x, q.y)] = true; }
            for (int z = 8; z < FH - 8; z++) for (int x = 8; x < FW - 8; x++)
                {
                    int k = z * FW + x; float wl = waterAt[k]; if (float.IsNaN(wl) || InCity(new Vector2(X0 + x, Z0 + z))) continue;
                    bool edge = false, quiet = true;
                    for (int d = 0; d < 4; d++) { int o = k + (d == 0 ? 1 : d == 1 ? -1 : d == 2 ? FW : -FW); if (float.IsNaN(waterAt[o])) edge = true; else if (Mathf.Abs(waterAt[o] - wl) > 0.15f) quiet = false; }
                    if (!edge || !quiet) continue;
                    for (int dz = -5; dz <= 5; dz++) for (int dx = -5; dx <= 5; dx++)
                        {
                            float d = Mathf.Sqrt(dx * dx + dz * dz); if (d > 5f) continue; int o = k + dz * FW + dx;
                            if (!float.IsNaN(waterAt[o]) || keep[o] || roadAt[o] > 0.25f || roadAt[o + 2] > 0.25f || roadAt[o - 2] > 0.25f || roadAt[o + 2 * FW] > 0.25f || roadAt[o - 2 * FW] > 0.25f || railAt[o] || used[o] != 0 || field[o] - wl > most) continue;
                            float slope = wl + 0.35f + 1.35f * Mathf.Max(0f, d - 0.5f); if (field[o] > slope) { field[o] = slope; laid++; }
                        }
                }
            report.Add("  steep banks laid back along the rivers and the lake: " + laid + " m2 or so");
        }

        /// <summary>A high bank under a bridge's end never stands through its planks.</summary>
        static void ClearDecks()
        {
            int cut = 0;
            foreach (var b in bridgeLog)
            {
                if (CityBridge(b.road)) continue;
                float len = Vector2.Distance(b.a, b.b), half = b.width * 0.5f; var d = (b.b - b.a) / len; var side = new Vector2(-d.y, d.x); var done = new HashSet<int>();
                for (float s = 0; s <= len; s += 0.5f) for (float l = -half - 2.5f; l <= half + 2.5f; l += 0.5f)
                    {
                        var q = b.a + d * s + side * l; int k = Cell(q.x, q.y); if (!done.Add(k)) continue;
                        float most = b.Deck(s / len) - Mathf.Min(0.35f, 0.06f + 0.1f * Mathf.Min(s, len - s)) + Mathf.Max(0f, Mathf.Abs(l) - half) * 1.1f;
                        if (field[k] > most) { field[k] = most; cut++; }
                    }
            }
            report.Add("  ground cut back from under the country bridges' decks: " + cut + " m2");
        }

        /// <summary>The mean height round a point, for finding a knoll.</summary>
        static float Around(Vector2 p, float r) { float s = 0; for (int i = 0; i < 12; i++) { var q = p + FwdOf(i * 30f) * r; s += Hat(q.x, q.y); } return s / 12f; }

        /// <summary>1 where the terrace breaks away within r, 0 on the open level.</summary>
        static float EdgeNear(Vector2 p, float r) { for (int i = 0; i < 12; i++) { var q = p + FwdOf(i * 30f) * r; if (Hat(q.x, q.y) < Hat(p.x, p.y) - 5f) return 1f; } return 0f; }

        /// <summary>A round of level ground, easing out into the slope about it.</summary>
        static void Level(Vector2 c, float r, float ease)
        {
            float y = Around(c, r * 0.5f);
            for (float x = -r - ease; x <= r + ease; x++) for (float z = -r - ease; z <= r + ease; z++)
                {
                    float m = new Vector2(x, z).magnitude; int k = Cell(c.x + x, c.y + z); if (m > r + ease || !float.IsNaN(waterAt[k]) || roadAt[k] > 0.2f || used[k] != 0) continue;
                    field[k] = Mathf.Lerp(y, field[k], Mathf.SmoothStep(0, 1, (m - r) / ease));
                }
        }

        /// <summary>Nobody's yard, field or house within r.</summary>
        static bool Open(Vector2 c, float r) { for (float x = -r; x <= r; x += 3f) for (float z = -r; z <= r; z += 3f) if (x * x + z * z < r * r && used[Cell(c.x + x, c.y + z)] != 0) return false; return true; }

        /// <summary>Trodden ground kept free of the wild round a place.</summary>
        static void Open(Vector2 c, float r, float soil)
        {
            for (float x = -r; x <= r; x++) for (float z = -r; z <= r; z++)
                {
                    float m = new Vector2(x, z).magnitude; if (m > r) continue; int k = Cell(c.x + x, c.y + z); if (!float.IsNaN(waterAt[k])) continue;
                    used[k] = 1; soilAt[k] = Mathf.Max(soilAt[k], soil * (1f - Mathf.SmoothStep(0, 1, (m - r * 0.45f) / (r * 0.55f))));
                }
        }

        // ------------------------------------------------------------------ stairs in the rock

        static void StairSpan(string name, string kind, Vector2 a, Vector2 b, float ya, float yb, float width, float land, int per)
        {
            float span = Vector2.Distance(a, b); int steps = Mathf.CeilToInt((yb - ya) / StepUp); var dir = (b - a) / span;
            float tread = (span - steps / Flight * land) / steps, x = 0, y = ya, each = (yb - ya) / steps;
            for (int k = 0, part = 0; k < steps; part++)
            {
                int n = Mathf.Min(Flight * per, steps - k); if (steps - k - n < Flight * 2) n = steps - k;
                float len = n * tread + n / Flight * land;
                var s = new SectSpan { name = name + part, kind = kind, a = U(a + dir * x), b = U(a + dir * (x + len)), width = width, ya = y, yb = y + each * n, steps = n, land = land };
                sectSpans.Add(s); StairBeams(s); RailBeams(s);
                x += len; y += each * n; k += n;
            }
            report.Add("    " + steps + " steps, " + span.ToString("0") + " m, " + ((yb - ya) / span * 100f).ToString("0") + "%");
        }

        /// <summary>The way up to the abandoned hall: a path from the Frostpeak road, then a hanging stair to the spur.</summary>
        static void CloudSteps()
        {
            Vector2 a = new Vector2(603, 1309), b = new Vector2(496, 1327.7f); var d = (b - a).normalized; var foot = U(a - d * 4f); var head = U(b + d * 4f);
            float ya = Hat(foot.x, foot.y), yb = Hat(head.x, head.y);
            report.Add("  the Cloud-Washing Steps: from " + ya.ToString("0") + " m to " + yb.ToString("0") + " m");
            if (yb - ya < 30f || yb - ya > 65f) { report.Add("    left out: the ground has changed"); return; }
            StairSpan("placeStair_cloud_", "stair", a, b, ya, yb, 3f, 1.6f, 5); // laid first, so that the path keeps out from under it
            Smooth(a - d * 11f, a, ya, 2.6f, 9f); PathTo("cloudSteps", "the Cloud-Washing Steps", U(a - d * 9f), 1200f, 2f, "frostpeak", "sectRoad");
            Smooth(a - d * 8f, a, ya, 2.2f, 9f); Smooth(b, b + d * 8f, yb, 2.6f, 9f); Sink(a, b, ya, yb, 1.5f);
            Walked("the Cloud-Washing Steps", U(a - d * 5f), U(b + d * 5f));
            places.Add(new Place { id = "cloudSteps", name = "the Cloud-Washing Steps", c = U(a), front = U(-d), r = 4f });
        }

        /// <summary>The narrow stair cut up the cliff east of Twin Falls.</summary>
        static void CliffStair()
        {
            Vector2 a = new Vector2(816, 662), b = new Vector2(783, 739); float len = Vector2.Distance(a, b); var d = (b - a) / len; var foot = U(a - d * 3f); var head = U(b + d * 4f);
            float ya = Hat(foot.x, foot.y), yb = Hat(head.x, head.y);
            report.Add("  the Cliff Stair: from " + ya.ToString("0") + " m to " + yb.ToString("0") + " m");
            if (yb - ya < 22f || yb - ya > 48f) { report.Add("    left out: the ground has changed"); return; }
            pathGrade = 0.25f; PathTo("cliffStair", "the Cliff Stair", U(a - d * 5f), 500f, 2f); pathGrade = 0.28f; // the way to a landmark people are sent up: no steeper than a trail ya = Hat(foot.x, foot.y);
            StairBed(a - d * 5f, d, len + 10f, 5f, len + 5f, ya, yb, 2.6f);
            StairSpan("placeStair_cliff_", "cliff", a, b, ya, yb, 3f, 1.8f, 5); Pave(a, b, 4f);
            Walked("the Cliff Stair", U(a - d * 5f), U(b + d * 6f));
            places.Add(new Place { id = "cliffStair", name = "the Cliff Stair", c = U(a), front = U(-d), r = 4f });
        }

        /// <summary>No ground through a hanging stair: cut under its line where the land stands higher.</summary>
        static void Sink(Vector2 a, Vector2 b, float ya, float yb, float half)
        {
            float len = Vector2.Distance(a, b); var d = (b - a) / len; var side = new Vector2(-d.y, d.x);
            for (float s = 0; s <= len; s += 0.5f) for (float l = -half - 3f; l <= half + 3f; l += 0.5f)
                {
                    var u = U(a + d * s + side * l); int k = Cell(u.x, u.y); if (!float.IsNaN(waterAt[k])) continue;
                    float deck = Mathf.Lerp(ya, yb, s / len) - Mathf.Min(1.2f, 0.12f + Mathf.Min(s, len - s) * 0.35f) + Mathf.Max(0f, Mathf.Abs(l) - half) * 1.6f;
                    field[k] = Mathf.Min(field[k], deck);
                }
        }

        // ------------------------------------------------------------------ by the water

        /// <summary>A pavilion on the lake's island, and a low stone walk of nine bends to it from the shore.</summary>
        static void LakePavilion()
        {
            // The island: dry ground inside the lake.
            var near = U(new Vector2(-905, 1273)); var c = Vector2.zero; int n = 0;
            for (float x = -32; x <= 32; x++) for (float z = -32; z <= 32; z++) { var q = near + new Vector2(x, z); if (!WaterHere(q.x, q.y) && Surrounded(q)) { c += q; n++; } }
            if (n < 150) { report.Add("    no island on Jade Mirror Lake"); return; }
            OverTheWater("lakePavilion", "the Jade Mirror Pavilion", "sectPavilionGreen", 6f, c / n);
        }

        /// <summary>A landing or a walk over the water already there.</summary>
        static bool OnStage(Vector2 p, float within) { return beams.Exists(b => b.deck && Vector2.Distance(new Vector2(b.c.x, b.c.z), p) < within); }

        /// <summary>A building on an island in a lake, and the stone walk of many bends that goes out to it from the nearest shore.</summary>
        static void OverTheWater(string id, string name, string model, float size, Vector2 c)
        {
            stillLevel = float.NaN; float wl = float.NaN, best = float.MaxValue; Vector2 to = Vector2.up, shore = c, edge = c;
            for (int a = 0; a < 72; a++)
            {
                var d = FwdOf(a * 5f); float out_ = 0, over = 0; while (out_ < 34f && !Standing(c.x + d.x * out_, c.y + d.y * out_)) out_ += 0.5f;
                over = out_; while (over < 120f && Standing(c.x + d.x * over, c.y + d.y * over)) over += 0.5f;
                var s = c + d * (over + 2f); if (over - out_ < 8f || over >= 120f || Rise(s, 3f) > 2f || OnStage(s, 12f)) continue;
                float wide = over - out_ + Mathf.Abs(Hat(s.x, s.y) - Hat(c.x, c.y)) * 3f; if (wide < best) { best = wide; to = d; shore = c + d * (over + 0.8f); edge = c + d * (out_ - 0.8f); var w = c + d * (out_ + 4f); wl = waterAt[Cell(w.x, w.y)]; }
            }
            if (float.IsNaN(wl)) { report.Add("    no shore to reach the island from"); return; }
            var foot = new Foot { c = c, yaw = Mathf.Atan2(-to.y, to.x) * Mathf.Rad2Deg, w = size, d = size, height = 3.2f, roof = 2.2f, cat = "shrine", face = 1, model = Drawn + model };
            feet.Add(foot); Put(id, name, foot, to);
            // Square corners, as such walks are built: legs straight out over the water joined by short legs across, a square stone where two meet, so every slab and kerb runs true.
            const float RestLen = 2.7f, SlabLen = 2.5f; float len = Vector2.Distance(edge, shore), y = wl + 0.55f; var across = new Vector2(-to.y, to.x);
            int legs = Mathf.Clamp(Mathf.RoundToInt((len / 11f - 1f) * 0.5f), 0, 6) * 2 + 1; float off = RestLen + SlabLen; var pts = new List<Vector2> { edge }; System.Func<int, float> aside = leg => leg % 2 == 0 ? 0f : leg % 4 == 1 ? off : -off;
            for (int i = 1; i < legs; i++) { var m = edge + to * (len * i / legs); pts.Add(m + across * aside(i - 1)); pts.Add(m + across * aside(i)); }
            pts.Add(shore); int bends = pts.Count - 2;
            float ye = Mathf.Max(y, Hat(edge.x, edge.y) + 0.06f), ys = Mathf.Max(y, Hat(shore.x, shore.y) + 0.06f);
            int first = beams.Count; var curbs = new List<Beam>();
            for (int i = 0; i + 1 < pts.Count; i++)
            {
                float ya = i == 0 ? ye : y, yb = i + 2 == pts.Count ? ys : y; var p = pts[i]; var q = pts[i + 1]; var v = new Vector3(q.x - p.x, yb - ya, q.y - p.y); var rot = Quaternion.LookRotation(v, Vector3.up);
                float whole = v.magnitude, a = i == 0 ? 0f : RestLen * 0.5f, b = i + 2 == pts.Count ? whole : whole - RestLen * 0.5f; // the leg's own stones lie between its two square ones
                beams.Add(new Beam { c = new Vector3((p.x + q.x) * 0.5f, (ya + yb) * 0.5f - 0.14f, (p.y + q.y) * 0.5f), rot = rot, size = new Vector3(2.1f, 0.28f, whole), mat = "stone", deck = true });
                float mid = (a + b) * 0.5f / whole; foreach (int s in new[] { -1, 1 }) beams.Add(new Beam { c = Vector3.Lerp(new Vector3(p.x, ya, p.y), new Vector3(q.x, yb, q.y), mid) + Vector3.up * 0.1f + rot * Vector3.right * s * 0.97f, rot = rot, size = new Vector3(0.16f, 0.24f, b - a), mat = "stone" });
                int stones = Mathf.Max(1, Mathf.RoundToInt((b - a) / SlabLen));
                for (int k = 0; k < stones; k++) { float u = Mathf.Lerp(a, b, (k + 0.5f) / stones) / whole; slabs.Add(new Slab { what = "slabWalkKerb", p = Vector2.Lerp(p, q, u), y = Mathf.Lerp(ya, yb, u), yaw = YawAlong((q - p).normalized) }); }
                if (i == 0) continue;
                slabs.Add(new Slab { what = "slabRest", p = p, y = y, yaw = YawAlong(to) });
                beams.Add(new Beam { c = new Vector3(p.x, y - 0.12f, p.y), rot = Quaternion.LookRotation(new Vector3(to.x, 0, to.y), Vector3.up), size = new Vector3(RestLen, 0.3f, RestLen), mat = "stone", deck = true });
                float bed = Hat(p.x, p.y) - 0.4f; beams.Add(new Beam { c = new Vector3(p.x, (bed + y - 0.2f) * 0.5f, p.y), rot = Quaternion.identity, size = new Vector3(0.9f, Mathf.Max(0.3f, y - 0.2f - bed), 0.9f), mat = "stone" });
                Vector2 back = (pts[i - 1] - p).normalized, on = (q - p).normalized; // a kerb on the sides of the square stone where no leg joins it
                foreach (var side in new[] { to, -to, across, -across })
                {
                    if (Vector2.Dot(side, back) > 0.7f || Vector2.Dot(side, on) > 0.7f) continue; var k = p + side * (RestLen * 0.5f - 0.1f);
                    curbs.Add(new Beam { c = new Vector3(k.x, y + 0.12f, k.y), rot = Quaternion.LookRotation(new Vector3(-side.y, 0, side.x), Vector3.up), size = new Vector3(0.2f, 0.22f, RestLen), mat = "stone" });
                }
            }
            for (int i = first; i < beams.Count; i++) beams[i].bridge = "placeWalk";
            beams.AddRange(curbs); // drawn as they are: the kit has no corner with a kerb
            Pave(U(foot.c + to * size * 0.5f), U(edge), 2f, 0.7f); Open(foot.c, size * 0.5f + 3f, 0.2f); Tally("stone walks over the water");
            var walk = new List<Vector2>(pts); walk.Insert(0, foot.c + to * (size * 0.5f + 2f)); walk.Add(shore + to * 3f); Walked("the lake walk", walk.ToArray());
            report.Add("    a stone walk of " + bends + " bends, " + len.ToString("0") + " m, from " + (-shore.x).ToString("0") + " E, " + (-shore.y).ToString("0") + " N");
            stillLevel = wl; PathTo("lake", "the lake walk", shore + to * 3f, 1200f, 2f);
        }

        /// <summary>Inside a ring of water: an island, not the shore.</summary>
        static bool Surrounded(Vector2 p) { for (int i = 0; i < 12; i++) { bool wet = false; for (float r = 6f; r <= 40f && !wet; r += 3f) { var q = p + FwdOf(i * 30f) * r; wet = Standing(q.x, q.y); } if (!wet) return false; } return true; }

        static void Ferry(System.Random rnd)
        {
            // The Azure River north of the riverside town, where it is wide and no road crosses.
            var held = land.plan["ferryAt"]; float best = float.MinValue; Vector2 mid = Vector2.zero, over = Vector2.up; float reach = 0;
            for (int t = 0; t < 4000; t++)
            {
                var en = new Vector2(Rand(rnd, -720f, -380f), Rand(rnd, 90f, 420f)); if (held != null) en = EN(held) + new Vector2((en.x + 550f) / 170f, (en.y - 255f) / 165f) * 1.5f; var p = U(en); if (!Standing(p.x, p.y)) continue; // "ferryAt": where it lies today; the dice fall as ever
                bool near = false; foreach (var b in bridgeLog) if (Vector2.Distance((b.a + b.b) * 0.5f, p) < 90f) near = true; if (near) continue;
                for (int a = 0; a < 12; a++)
                {
                    var d = FwdOf(a * 15f); float e = 0, w = 0; while (e < 60f && Standing(p.x + d.x * e, p.y + d.y * e)) e++; while (w < 60f && Standing(p.x - d.x * w, p.y - d.y * w)) w++;
                    if (e >= 60 || w >= 60 || e + w < 34f || Mathf.Abs(e - w) > 4f) continue; // the river's middle, and water enough for both stages and a boat
                    Vector2 l = p + d * (e + 5f), r = p - d * (w + 5f); if (!Clear(l, 2f) || !Clear(r, 2f)) continue;
                    bool land = true; for (float i = 4f; i <= 24f && land; i += 4f) if (WaterHere(p.x + d.x * (e + i), p.y + d.y * (e + i)) || WaterHere(p.x - d.x * (w + i), p.y - d.y * (w + i))) land = false; if (!land) continue; // a bank to walk up, both sides
                    float s = -(e + w) * 0.25f - Rise(l, 5f) * 3f - Rise(r, 5f) * 3f - (Rise(l + d * 8f, 7f) + Rise(r - d * 8f, 7f)) * 2f; if (s > best) { best = s; mid = p; over = d; reach = (e + w) * 0.5f; }
                }
            }
            if (best == float.MinValue) { report.Add("    no room for a ferry"); return; }
            bool a1 = Jetty(mid, over), a2 = Jetty(mid, -over); if (!a1 || !a2) report.Add("    the ferry: a stage has no shore");
            foreach (int s in new[] { -1, 1 }) { var way = over * s; float bank = 0; while (bank < 60f && Standing(mid.x + way.x * bank, mid.y + way.y * bank)) bank++; Walked("out on the ferry's stage", mid + way * (bank + 12f), mid + way * (bank - 8f)); }
            var pl = new Place { id = "ferry", name = "the ferry", c = mid, front = over, r = reach }; places.Add(pl); Told(pl);
            PathTo("ferryA", "the ferry's one bank", mid + over * (reach + 12f), 700f, 2f); PathTo("ferryB", "the ferry's other bank", mid - over * (reach + 12f), 700f, 2f);
        }

        // ------------------------------------------------------------------ camps

        const float CampR = 12.5f;

        /// <summary>A palisade off a road where the robbers it is known for lie up: far enough in not to be seen from it, near enough to reach it.</summary>
        static void Bandits(string id, System.Random rnd)
        {
            var r = RoadBy(id); if (r == null) { report.Add("    no road " + id); return; }
            float best = float.MinValue; Vector2 at = Vector2.zero, front = Vector2.up;
            for (int t = 0; t < 900; t++)
            {
                int i = rnd.Next(Mathf.RoundToInt(r.pts.Count * 0.25f), Mathf.RoundToInt(r.pts.Count * 0.9f)); var p = r.pts[i] + FwdOf(Rand(rnd, 0, 360)) * Rand(rnd, 45f, 120f);
                if (EdgeFade(p.x, p.y, 96f) < 0.99f) continue;
                bool ok = !InCity(p); foreach (var v in villages) if (Vector2.Distance(v.c, p) < v.rad * 1.6f + 60f) ok = false; foreach (var s in steads) if (Vector2.Distance(s.c, p) < 70f) ok = false;
                float rise = ok ? Rise(p, CampR) : 99f; if (rise > 4.5f) continue;
                for (int k = 0; k < 24 && ok; k++) ok = Clear(p + FwdOf(k * 15f) * CampR, 1.5f) && Clear(p + FwdOf(k * 15f) * CampR * 0.5f, 1.5f);
                float score = -rise * 2f + (float)rnd.NextDouble(); if (!ok || score <= best) continue;
                best = score; at = p; front = (r.pts[i] - p).normalized;
            }
            if (best == float.MinValue) { report.Add("    no room for a camp by the " + r.name); return; }
            Open(at, CampR + 1.5f, 0.75f);
            var tower = at - front * 7f + new Vector2(-front.y, front.x) * 5.4f;
            feet.Add(new Foot { c = tower, yaw = Mathf.Atan2(-front.y, front.x) * Mathf.Rad2Deg, w = 4.4f, d = 4.4f, height = 7f, cat = "farm", face = 1, model = Drawn + "watchTower" });
            Walked("into the robbers' camp", at + front * (CampR + 5f), at + front * 3f);
            var pl = new Place { id = "bandits", name = "the robbers' camp off " + r.name, c = at, front = front, r = CampR }; places.Add(pl); Told(pl);
        }

        // ------------------------------------------------------------------ the landing by the east gate

        sealed class GateQuay { public Vector2 shore, into; public float y, reach = 11f; public Vector2 net, fish, baskets; }
        static readonly List<GateQuay> quays = new List<GateQuay>();

        /// <summary>The Cloud Stream under the city's east wall is worked water: a landing on the far bank, in sight of the east gate's bridge, where the
        /// bank is lowest and no bridge stands over it; a boat tied up beside it and a footpath down from the road. What stands on the bank is QuayDress,
        /// who works there QuayFolk.</summary>
        static void CityLanding()
        {
            quays.Clear();
            var br = bridgeLog.Find(b => b.road == "avenueEW"); if (br == null) { report.Add("  the landing by the east gate: the avenue has no bridge"); return; }
            var mid0 = U(Vector2.zero); Vector2 inner = (br.a - mid0).sqrMagnitude < (br.b - mid0).sqrMagnitude ? br.a : br.b, outer = inner == br.a ? br.b : br.a;
            var across = (outer - inner).normalized; var along = new Vector2(-across.y, across.x); float best = float.MaxValue, far = 0, high = 0; var at = Vector2.zero; var no = new int[7];
            foreach (int s in new[] { 1, -1 })
                for (float d = 24f; d <= 170f; d += 3f)
                {
                    // From well out on the far side, in towards the wall, to the first water: the stream wanders, so its bank is looked for at every step.
                    var o0 = outer + along * s * d + across * 45f; float t = 0; while (t < 150f && !Standing(o0.x - across.x * t, o0.y - across.y * t)) t++; if (t >= 150f || t < 7f) { no[5]++; continue; }
                    var edge = o0 - across * t; var p = edge + across * 6f; // on the far bank, back from its edge
                    if (WaterHere(p.x, p.y)) { no[0]++; continue; } if (InLot(p, 7f) || InLot(edge, 3f)) { no[1]++; continue; } if (NearBridge(p, 18f)) { no[2]++; continue; } if (roadAt[Cell(p.x, p.y)] > 0.1f) { no[3]++; continue; } if (feet.Exists(f => InFoot(f, p, 8f))) { no[4]++; continue; }
                    bool wet = true; // water under the stage, and nothing built over it
                    for (float o = 1f; o <= 9f && wet; o += 2f) { var q = edge - across * o; if (!Standing(q.x, q.y) || NearBridge(q, 10f)) wet = false; }
                    if (!wet) { no[6]++; continue; }
                    float h = Hat(p.x, p.y) - waterAt[Cell(edge.x - across.x * 3f, edge.y - across.y * 3f)], sc = Mathf.Abs(h - 1.2f) * 5f + d * 0.08f; // a low bank, not far from the bridge
                    float street = 40f; for (float o = 2f; o < 40f && street == 40f; o += 2f) if (roadAt[Cell(p.x + across.x * o, p.y + across.y * o)] > 0.1f) street = o; sc += street * 0.5f; // and a street or road at its back to come down from
                    if (sc < best) { best = sc; at = p; far = d; high = h; }
                }
            int n = stages.Count;
            if (best == float.MaxValue || !Jetty(at, -across, 11f, true) || stages.Count == n) { report.Add("  the landing by the east gate: no bank for it within 170 m of the bridge (of the places tried: " + no[0] + " in water, " + no[1] + " in a yard, " + no[2] + " by a bridge, " + no[3] + " on a road, " + no[4] + " by a building, " + no[5] + " with no water to be found, " + no[6] + " with too little water or a bridge over it; the bridge's far end " + (-outer.x).ToString("0") + " E, " + (-outer.y).ToString("0") + " N)"); return; }
            var st = stages[n]; var q0 = new GateQuay { into = -across, shore = new Vector2(st.x, st.z) + across * 5.5f, y = st.y }; quays.Add(q0);
            bool boat = false;
            foreach (int s in new[] { 1, -1 })
            {
                var b = q0.shore - across * 8f + along * s * 3.6f; bool afloat = true; for (int k = 0; k < 8 && afloat; k++) { var q = b + FwdOf(k * 45f) * 2.4f; afloat = Standing(q.x, q.y); }
                if (afloat && !boat) { boatAt.Add(new KeyValuePair<Vector2, float>(b, YawOfDir(across) + 6f * s)); boat = true; }
            }
            Open(q0.shore + across * 6f, 8f, 0.4f);
            Walked("out on the landing by the east gate", q0.shore + across * 8f, q0.shore - across * 9f);
            if (!InCity(q0.shore)) PathTo("cityLanding", "the landing by the east gate", q0.shore + across * 9f, 300f, 2f); // inside the wall the street is at its back
            report.Add("  the landing by the east gate: " + (-q0.shore.x).ToString("0") + " E, " + (-q0.shore.y).ToString("0") + " N, " + far.ToString("0") + " m from the bridge, its bank " + high.ToString("0.0") + " m over the water" + (boat ? ", a boat tied up beside it" : ", no room for a boat"));
        }

        /// <summary>Nets and fish drying on the bank, baskets and barrels by the planks, reeds at the water's edge either side.</summary>
        static void QuayDress(GateQuay q, System.Random rnd)
        {
            Vector2 back = -q.into, side = new Vector2(-q.into.y, q.into.x);
            System.Func<string, Vector2, float, bool> set = (what, p, yaw) => { if (!float.IsNaN(waterAt[Cell(p.x, p.y)]) || Blocked(p, 0.3f, null) || Rise(p, 1.2f) > 0.7f) return false; Stand(what, p, yaw); return true; };
            q.net = q.shore + back * 5.5f + side * 5.2f; q.fish = q.shore + back * 5.5f - side * 5.2f; q.baskets = q.shore + back * 2.6f + side * 2.8f;
            // Each thing where it is wanted, or the nearest of a few places beside it that are free; the report says what found room.
            System.Func<string, float, Vector2[], Vector2> first = (what, yaw, at) => { foreach (var p in at) if (set(what, p, yaw)) return p; return Vector2.zero; };
            var has = new List<string>();
            q.net = first("netRack", YawOfDir(back), new[] { q.net, q.shore + back * 7.5f + side * 4.2f, q.shore + back * 4f + side * 7.6f, q.shore + back * 8.5f + side * 7f }); if (q.net != Vector2.zero) has.Add("a net rack");
            q.fish = first("fishRack", YawOfDir(back), new[] { q.fish, q.shore + back * 7.5f - side * 4.2f, q.shore + back * 4f - side * 7.6f, q.shore + back * 8.5f - side * 7f, q.shore + back * 9.5f + side * 1f }); if (q.fish != Vector2.zero) has.Add("a fish rack");
            q.baskets = first("goodsBaskets", Rand(rnd, 0, 360), new[] { q.baskets, q.shore + back * 3.4f + side * 1.6f }); if (q.baskets != Vector2.zero) has.Add("baskets");
            if (first("barrels", Rand(rnd, 0, 360), new[] { q.shore + back * 3f - side * 3f, q.shore + back * 4.2f - side * 1.8f }) != Vector2.zero) has.Add("barrels");
            if (first("postLanternRed", ArmYaw(side), new[] { q.shore + back * 1.2f - side * 2.2f, q.shore + back * 1.2f + side * 2.2f }) != Vector2.zero) has.Add("a lantern");
            int reeds = 0;
            foreach (int s in new[] { 1, -1 })
                for (float a = 4.5f; a <= 20f; a += Rand(rnd, 1.1f, 2.1f))
                {
                    var p = q.shore + side * s * a + back * 3f; float t = 0; while (t < 12f && float.IsNaN(waterAt[Cell(p.x + q.into.x * t, p.y + q.into.y * t)])) t += 0.4f; if (t >= 12f) continue;
                    var e = p + q.into * (t + Rand(rnd, 0.2f, 1.3f)); if (boatAt.Exists(b => Vector2.Distance(b.Key, e) < 3.5f)) continue;
                    AddPlant("nature/reedClump", e, Rand(rnd, 1.1f, 1.7f), rnd); reeds++;
                }
            if (land.id != "azureFoothills")
            {
                // A town's landing: flat stones at the water's edge to wash on, a lamp at the other side of the planks, jars by them.
                int stones = 0;
                for (int k = 0; k < 5; k++)
                {
                    var w = q.shore - side * (4.2f + k * 1.3f) + back * 3f; float t = 0; while (t < 10f && float.IsNaN(waterAt[Cell(w.x + q.into.x * t, w.y + q.into.y * t)])) t += 0.3f; if (t >= 10f) continue;
                    AddPlant("nature/mossyBoulder", w + q.into * (t - 0.2f), Rand(rnd, 0.45f, 0.7f), rnd); stones++;
                }
                if (stones > 0) has.Add(stones + " washing stones");
                if (first("postLanternCream", ArmYaw(-side), new[] { q.shore + back * 1.2f + side * 2.2f, q.shore + back * 1.2f - side * 2.2f, q.shore + back * 3f + side * 4f }) != Vector2.zero) has.Add("a second lantern");
                if (first("goodsJars", Rand(rnd, 0, 360), new[] { q.shore + back * 5f + side * 1.2f, q.shore + back * 6.4f - side * 1.4f }) != Vector2.zero) has.Add("jars");
            }
            report.Add("  the landing by the east gate: " + (has.Count > 0 ? string.Join(", ", has.ToArray()) + ", " : "") + reeds + " reeds at its edge");
        }

        /// <summary>Who has a reason to be at the landing: two at the racks, one on the planks looking at the water, one at the baskets, one washing at the edge.</summary>
        static void QuayFolk()
        {
            var rnd = new System.Random(5519); int was = folk.Count;
            foreach (var q in quays)
            {
                Vector2 back = -q.into, side = new Vector2(-q.into.y, q.into.x);
                if (q.net != Vector2.zero) AddPerson("fisherman", Crowd.Act.Keep, rnd, YawOfDir(-back), Rand(rnd, 6f, 7f), Rand(rnd, 17f, 19f), false, OnGround(q.net + back * 1.1f));
                if (q.fish != Vector2.zero) AddPerson("fisherman", Crowd.Act.Keep, rnd, YawOfDir(-back), Rand(rnd, 7f, 9f), Rand(rnd, 15f, 18f), false, OnGround(q.fish + back * 1.1f));
                if (q.baskets != Vector2.zero) AddPerson("porter", Crowd.Act.Lift, rnd, YawOfDir(-side), Rand(rnd, 7f, 9f), Rand(rnd, 14f, 17f), false, OnGround(q.baskets + side * 1.2f));
                var tip = q.shore + q.into * (q.reach - 1.5f); // near the end of its planks, however long
                AddPerson("fisherman", Crowd.Act.Wait, rnd, YawOfDir(q.into), Rand(rnd, 5f, 6.5f), Rand(rnd, 18f, 20f), false, new Vector3(tip.x, q.y + 0.18f, tip.y));
                leaving[folk.Count - 1] = new[] { new Vector3(q.shore.x + q.into.x * 1.5f, q.y + 0.18f, q.shore.y + q.into.y * 1.5f), OnGround(q.shore + back * 2.5f) }; // back along the planks to the bank: there is no open ground out over the water to set off from
                var w = q.shore - side * 5.5f + back * 3f; float t = 0; while (t < 10f && float.IsNaN(waterAt[Cell(w.x + q.into.x * t, w.y + q.into.y * t)])) t += 0.3f;
                if (t < 10f) { var p = w + q.into * (t - 0.7f); AddPerson("washerwoman", Crowd.Act.Crouch, rnd, YawOfDir(q.into), Rand(rnd, 6f, 8f), Rand(rnd, 11f, 15f), false, OnGround(p)); }
            }
            if (quays.Count > 0) report.Add("  at the landing by the east gate: " + (folk.Count - was) + " people (fishers at the racks and on the planks, a porter, a washerwoman)");
        }

        // ------------------------------------------------------------------ what stands about them

        static void PlaceDress()
        {
            if (places.Count == 0) return;
            if (PropVariant("slabRest") == null) { report.Add("    the lone places: their pieces are not in the kit (run art/blender/steamkit/build.py)"); return; }
            var rnd = new System.Random(9342);
            foreach (var b in beams) if (b.bridge == "placeStage" || b.bridge == "placeWalk") b.drawn = false; // the kit's own are drawn instead
            foreach (var s in slabs) Stand(s.what, s.p, s.yaw, s.y);
            foreach (var s in stages) Stand("landingStage", new Vector2(s.x, s.z), s.w, s.y);
            foreach (var q in quays) QuayDress(q, rnd);
            foreach (var p in places)
            {
                var side = new Vector2(-p.front.y, p.front.x); System.Func<float, float, Vector2> at = (a, b) => p.c + side * a + p.front * b; // to the side, and out in front
                System.Action<string, float, float, float> set = (what, a, b, yaw) => { var q = at(a, b); if (float.IsNaN(waterAt[Cell(q.x, q.y)]) && !Blocked(q, 0.3f, p.foot)) Stand(what, q, yaw); };
                float face = YawOfDir(p.front);
                switch (p.id)
                {
                    case "patriarchPine": Grow("trees/huangshanPine", p.c, 15.5f, rnd, 0.35f); break;
                    case "knollPine": Grow("trees/huangshanPine", p.c, 12f, rnd, 0.35f); set("stoneTable", 6.2f, 1f, face); break;
                    case "altar":
                        foreach (int s in new[] { -1, 1 }) foreach (int e in new[] { -1, 1 }) { Grow("trees/huangshanPine", at(s * 14.5f, e * 14.5f), Rand(rnd, 8f, 10f), rnd); set("stoneLantern", s * 2.6f, e * 15.5f, face); }
                        break;
                    case "hermit":
                        set("stoneTable", -3.2f, 5.4f, face); set("herbRackOutdoor", 4.6f, 3.6f, face + Rand(rnd, -12, 12)); set("woodPile", 5.2f, -0.5f, YawAlong(p.front)); set("vegBed", -5.4f, 0.5f, YawAlong(p.front)); set("vegBed", -7.2f, 0.5f, YawAlong(p.front));
                        set("waterVat", 2.4f, 3.4f, face); set("beehives", 6.8f, 5.2f, face);
                        Grow("trees/plumBlossom", at(-6.4f, 5.2f), 5.2f, rnd); for (int i = 0; i < 9; i++) { var q = at(Rand(rnd, -7f, 7f), Rand(rnd, -8.5f, -5f)); if (!Blocked(q, 0.8f)) Grow("trees/bamboo", q, Rand(rnd, 5.5f, 8.5f), rnd); }
                        break;
                    case "hermitCave": set("stoneTable", 4.6f, 7.4f, face); Grow("trees/plumBlossom", at(-6.4f, 6.8f), 5f, rnd); Grow("trees/huangshanPine", at(7.8f, 5f), 7f, rnd);
                        // A concealed cave: a stand of bamboo across its front and down both flanks, open only where the footpath comes in, so the mouth is not seen until one is nearly at it.
                        { int grown = 0; System.Action<float, float> cane = (a, b) => { var q = at(a + Rand(rnd, -0.5f, 0.5f), b + Rand(rnd, -0.5f, 0.5f)); bool way = false; for (int dz = -3; dz <= 3 && !way; dz++) for (int dx = -3; dx <= 3; dx++) if (roadAt[Cell(q.x + dx, q.y + dz)] >= 0.05f) { way = true; break; } /* a 3 m gap where the footpath comes through */ if (float.IsNaN(waterAt[Cell(q.x, q.y)]) && !way && !Blocked(q, 0.8f)) { Grow("trees/bamboo", q, Rand(rnd, 6f, 9f), rnd); grown++; } };
                          // Stood well back from the terrace, so that neither the walker nor the eye that follows 5 m behind is ever inside the canes.
                          for (float a = -15f; a <= 15f; a += 1.5f) { cane(a, 17f); cane(a + 0.7f, 19.2f); }
                          foreach (int s in new[] { -1, 1 }) for (float b = 3f; b <= 16f; b += 1.6f) cane(s * 15f, b);
                          report.Add("  the Hermit's Empty Cave: " + grown + " bamboo screening its mouth"); }
                        break;
                    case "springCave": set("stoneLantern", -2.9f, 6.6f, face); set("stoneBench", 3.4f, 7.2f, YawAlong(side)); break;
                    case "den": Grow("trees/deadTree", at(-6.8f, 6f), 6f, rnd); Grow("trees/deadTree", at(7.6f, 3.6f), 4.6f, rnd);
                        set("secretBones", 3.4f, 9.5f, face + 70f); set("secretBones", -3f, 14.5f, face - 40f); set("secretBones", 5.6f, 17f, face + 160f);
                        Grow("trees/deadTree", at(-11f, 11f), 5.2f, rnd); Grow("trees/deadTree", at(11f, 10f), 5.6f, rnd); Grow("trees/deadTree", at(-8.5f, 18f), 4.2f, rnd); // a dead wood round it, not a lawn
                        set("campTentB", -6.5f, 21f, face + 25f); set("crates", -4f, 19f, face + 60f); set("secretBones", -5f, 23f, face + 10f); // what it dragged home, along the way in
                        // The approach is rough ground, not a lawn: scrub, fern, stones and dead or dark trees thickening away from the worn way in.
                        // Its own dice, so that no place dressed after this one is changed by it.
                        { var wild = new System.Random(4127); int cover = 0;
                          for (int i = 0; i < 90; i++)
                          {
                              float a = Rand(wild, -30f, 30f), b = Rand(wild, 3f, 38f); var q = at(a, b); int c = Cell(q.x, q.y); double pick = wild.NextDouble(); float size = (float)wild.NextDouble();
                              if (Mathf.Abs(a) < 3.5f && b < 20f || !float.IsNaN(waterAt[c]) || roadAt[c] > 0.05f || Blocked(q, 1f)) continue;
                              if (pick < 0.3) Grow("nature/bushWild", q, Mathf.Lerp(0.9f, 1.7f, size), wild, -0.06f);
                              else if (pick < 0.5) Grow("nature/fern", q, Mathf.Lerp(0.6f, 1f, size), wild, -0.04f);
                              else if (pick < 0.68) Grow(pick < 0.56 ? "nature/rock1" : pick < 0.62 ? "nature/rock2" : "nature/rock3", q, Mathf.Lerp(0.5f, 1.3f, size), wild, -0.1f);
                              else if (pick < 0.75) Grow("nature/mossyBoulder", q, Mathf.Lerp(1f, 1.9f, size), wild, -0.15f);
                              else if (Mathf.Abs(a) > 7f || b > 22f) Grow(pick < 0.87 ? "trees/deadTree" : "trees/greenPineDark", q, pick < 0.87 ? Mathf.Lerp(3.5f, 6f, size) : Mathf.Lerp(6f, 9.5f, size), wild);
                              else continue;
                              cover++;
                          }
                          report.Add("  the Wolf's Den: " + cover + " of scrub, fern, stone and tree on its approach"); }
                        break;
                    case "sealedDoor": Grow("trees/huangshanPine", at(-7.8f, 5.4f), 8.5f, rnd); Grow("trees/deadTree", at(7.4f, 6.6f), 6f, rnd); break;
                    case "lakePavilion": Grow("trees/huangshanPine", at(6.4f, -5f), 8f, rnd); Grow("trees/plumBlossom", at(-6.6f, -2.5f), 4.8f, rnd); set("stoneLantern", 2.2f, 5.2f, face); set("stoneLantern", -2.2f, 5.2f, face); break;
                    case "cloudSteps": set("stoneLantern", 2.6f, 3f, face); set("stoneLantern", -2.6f, 3f, face); break;
                    case "cliffStair": set("stoneLantern", 2.9f, 2.6f, face); set("stoneLantern", -2.9f, 2.6f, face); break;
                    case "ferry":
                        float wl = waterAt[Cell(p.c.x, p.c.y)]; Stand("ferryBoat", p.c + p.front * Mathf.Max(0f, p.r - 16f), YawAlong(p.front), wl - 0.12f);
                        foreach (int s in new[] { -1, 1 }) { var q = p.c + p.front * s * (p.r + 4.5f) + side * 3f; if (Clear(q, 0.6f, null, false)) Stand("waystone", q, YawOfDir(-side)); q = p.c + p.front * s * (p.r + 3.5f) - side * 2.4f; if (Clear(q, 0.4f, null, false)) Stand("postLanternRed", q, ArmYaw(side)); }
                        break;
                    case "bandits": Robbers(p, side, rnd); break;
                    default: DressPlanned(p, side, rnd); break;
                }
            }
            // A light at each end of every country road's bridge, so the way can be followed at night.
            int lit = 0;
            foreach (var b in bridgeLog)
            {
                var r = RoadBy(b.road); if (r == null || r.kind == "trail" || b.road.StartsWith("place") || Unmarked(land.plan, b.road)) continue;
                var d = (b.b - b.a).normalized; var sd = new Vector2(-d.y, d.x);
                foreach (int e in new[] { -1, 1 }) { var end = e < 0 ? b.a - d * 2.5f : b.b + d * 2.5f; if (InCity(end)) continue; var q = end + sd * e * (b.width * 0.5f + 1.3f); if (float.IsNaN(waterAt[Cell(q.x, q.y)]) && !Blocked(q, 0.4f) && Rise(q, 1.2f) < 0.9f) { Stand("postLanternRed", q, ArmYaw(-sd * e)); lit++; } }
            }
            if (lit > 0) report.Add("  lanterns at the ends of the roads' bridges: " + lit);
            // The country roads are not a bare strip: every 45 m or so, to one side, a few stones and flowers, a clump of scrub, a bench
            // under a tree, a woodpile, a cart left by its owner or a waystone. Its own dice, and after every place is put, so nothing else moves.
            if (Foothills || land.plan != null && land.plan["wayside"] != null) // Azure, and any land whose plan asks ("wayside": true)
            {
                var wr = new System.Random(9173); int wayside = 0; bool dryWay = !Foothills && land.plan["wayside"].String == "dry"; var seen = new List<string>(); // a few, with the road point beside them, for a picture from the road
                foreach (var r in roads)
                {
                    if (r.id == null || r.kind == "trail" || r.kind == "street" || r.id.StartsWith("place") || r.id.StartsWith("city") || r.id.StartsWith("sect") || r.pts.Count < 30 || Unmarked(land.plan, r.id)) continue;
                    for (int i = 12 + wr.Next(10); i < r.pts.Count - 6; i += 18 + wr.Next(10))
                    {
                        var d = (r.pts[i + 1] - r.pts[i - 1]).normalized; var sd = new Vector2(-d.y, d.x) * (wr.NextDouble() < 0.5 ? 1f : -1f); double pick = wr.NextDouble();
                        var q = r.pts[i] + sd * (r.width * 0.5f + 1.5f + Rand(wr, 0f, 1.2f)); int c = Cell(q.x, q.y);
                        if (InCity(q) || !float.IsNaN(waterAt[c]) || roadAt[c] > 0.05f || used[c] != 0 || Blocked(q, 1.6f) || Rise(q, 1.5f) > 0.8f || !Clear(q, 1.2f, null, false) || NearBridge(q, 9f)) continue;
                        if (dryWay)
                        {
                            // A dry land's roadside ("wayside": "dry"): stones, a dead tree, a red maple over a bench, water jars left for whoever comes next. No flowers or fern.
                            if (pick < 0.3) { Grow(wr.NextDouble() < 0.5 ? "nature/rock2" : "nature/rock1", q, Rand(wr, 0.5f, 1.1f), wr, -0.08f); Grow("nature/rock3", q + sd * 0.9f + d * 0.6f, Rand(wr, 0.4f, 0.7f), wr, -0.06f); }
                            else if (pick < 0.55) { Grow("trees/deadTree", q + sd * 0.8f, Rand(wr, 3.5f, 5.5f), wr); Grow("nature/rock3", q - d * 1.2f, Rand(wr, 0.4f, 0.8f), wr, -0.06f); }
                            else if (pick < 0.7) { Stand("stoneBench", q, YawAlong(d)); Shade("trees/redTwisted", q + sd * 2.6f, Rand(wr, 5f, 7f), wr); }
                            else if (pick < 0.82) { Stand("goodsJars", q + sd * 0.5f, YawAlong(d)); }
                            else if (pick < 0.92) Stand("handCart", q + sd * 0.6f, YawAlong(d) + Rand(wr, -25f, 25f));
                            else Stand("waystone", q, YawOfDir(-sd));
                        }
                        else if (pick < 0.3) { Grow(wr.NextDouble() < 0.5 ? "nature/rock2" : "nature/rock1", q, Rand(wr, 0.5f, 1f), wr, -0.08f); Grow("nature/flowers", q + sd * 0.9f + d * 0.6f, Rand(wr, 0.5f, 0.8f), wr); Grow("nature/flowersTall", q - d * 1f + sd * 0.4f, Rand(wr, 0.7f, 1f), wr); }
                        else if (pick < 0.55) { Grow("nature/bushWild", q + sd * 0.6f, Rand(wr, 1f, 1.5f), wr, -0.05f); Grow("nature/fern", q + d * 1.1f, Rand(wr, 0.6f, 0.9f), wr); Grow("nature/rock3", q - d * 1.2f, Rand(wr, 0.4f, 0.7f), wr, -0.06f); }
                        else if (pick < 0.7) { Stand("stoneBench", q, YawAlong(d)); Shade("trees/roundLeaf", q + sd * 2.6f, Rand(wr, 5.5f, 7.5f), wr); }
                        else if (pick < 0.82) Stand("woodPile", q + sd * 0.5f, YawAlong(d));
                        else if (pick < 0.92) Stand("handCart", q + sd * 0.6f, YawAlong(d) + Rand(wr, -25f, 25f));
                        else Stand("waystone", q, YawOfDir(-sd));
                        if (pick >= 0.55 && seen.Count < 6 && (pick >= 0.92 || pick < 0.7)) seen.Add((pick >= 0.92 ? "waystone" : "bench") + " at " + (-q.x).ToString("0.0") + " E, " + (-q.y).ToString("0.0") + " N, road point " + (-r.pts[i].x).ToString("0.0") + " E, " + (-r.pts[i].y).ToString("0.0") + " N on " + r.id);
                        wayside++;
                    }
                }
                report.Add("  wayside things along the country roads: " + wayside); foreach (var l in seen) report.Add("    " + l);
                // A stone where the path to a planned place leaves the road: many a place lies over a bank or behind trees from there.
                int marks = 0; var asked = land.plan == null ? null : land.plan["places"];
                if (asked != null) foreach (var j in asked.Items)
                {
                    var r = j["id"] == null ? null : RoadBy("place" + j["id"].AsString()); if (r == null || r.pts.Count < 16) continue; bool stood = false; var sides = j["waystone"] == null ? new[] { 1, -1 } : new[] { (int)Num(j, "waystone", 0) }; if (sides[0] == 0) continue; /* the place says which side, or none: LandStands.cs */
                    for (int i = 2; i < 8 && !stood; i++) foreach (int s in sides)
                    {
                        var d = (r.pts[i + 1] - r.pts[i - 1]).normalized; var q = r.pts[i] + new Vector2(-d.y, d.x) * s * (r.width * 0.5f + 1.4f); int c = Cell(q.x, q.y);
                        if (InCity(q) || !float.IsNaN(waterAt[c]) || roadAt[c] > 0.05f || used[c] != 0 || Blocked(q, 1.2f) || Rise(q, 1.2f) > 0.8f || !Clear(q, 0.9f, null, false) || NearBridge(q, 6f)) continue;
                        Stand("waystone", q, YawOfDir(-d)); marks++; stood = true; break;
                    }
                }
                report.Add("    stones where a path to a place leaves the road: " + marks);
            }
            // Caravans that have stopped for the night short of the bridge, and by the desert road.
            var halts = land.plan["caravans"]; if (halts != null) foreach (var id in halts.Items) { var r = RoadBy(id.AsString()); if (r != null) Camp(new Village { id = "merchant", kind = "merchant", c = r.pts[Mathf.RoundToInt(r.pts.Count * 0.55f)], rad = 45f }, rnd); }
        }

        /// <summary>The tree over a roadside bench. Within 40 m of an arch over the road it is a low bare one, or its leaves hide the arch from whoever comes up the road. The same place and dice either way.</summary>
        static void Shade(string model, Vector2 p, float height, System.Random rnd)
        {
            bool arch = gateways.Exists(g => Vector2.Distance(new Vector2(g.at.x, g.at.z), p) < 40f);
            Grow(arch ? "trees/deadTree" : model, p, arch ? 3.2f : height, rnd);
        }

        static void Robbers(Place p, Vector2 side, System.Random rnd)
        {
            int n = Mathf.RoundToInt(2f * Mathf.PI * CampR / 3.85f);
            for (int k = 0; k < n; k++)
            {
                float a = 360f * k / n; var d = side * Mathf.Sin(a * Mathf.Deg2Rad) + p.front * Mathf.Cos(a * Mathf.Deg2Rad); if (k == 0) continue; // the way in
                Stand("palisade", p.c + d * CampR, YawAlong(new Vector2(-d.y, d.x)));
            }
            Stand("campFire", p.c, Rand(rnd, 0, 360));
            System.Func<float, float, Vector2> at = (a, b) => p.c + side * a + p.front * b;
            Stand("campTentB", at(-6.2f, -4.6f), YawAlong((p.c - at(-6.2f, -4.6f)).normalized)); Stand("campTentA", at(-7.6f, 1.2f), YawAlong(side)); Stand("campTentB", at(7.4f, 0.6f), YawAlong(-side)); Stand("campTentA", at(0.2f, -8.2f), YawAlong(p.front));
            Stand("outdoorWeaponRack", at(4.6f, 7.2f), YawOfDir(-p.front)); Stand("goodsCrates", at(-4.4f, 7.6f), Rand(rnd, 0, 360)); Stand("goodsBarrels", at(-5.8f, 6.4f), Rand(rnd, 0, 360)); Stand("goodsCartSacks", at(-8.8f, 5.4f), YawOfDir(side));
            foreach (int s in new[] { -1, 1 }) Stand("bannerRed", at(s * 2.5f, CampR + 0.4f), ArmYaw(side * s));
        }
    }
}
