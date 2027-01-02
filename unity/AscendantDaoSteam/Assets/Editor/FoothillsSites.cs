// The places kept for something (docs/STEAM-MORTAL-BUILD-ORDER.md, 1.3): quiet seats with a view and nobody by, the
// region's twenty-four gathering spots where each thing would grow, fishing banks, hunting grounds and their king's
// clearing, caches, clearings for a chance meeting, and level ground for a home of the player's own.
//
// What the region holds comes from the website's own data (shared/world/world-sites.json, npm run sites). Each
// site is the best of many places by its own rule, that can be walked to: the way there is found with the roads' own
// search, checked for water, steps and walls, and kept clear of trees, but not drawn, so a place is come upon rather
// than signposted. Layout() calls ReserveSites() last, so nothing already standing moves, and before the woods, so
// they grow round what is kept. PlaceCheck walks every way there and back. How each is found: FoothillsSitesFind.cs.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string SiteData = "../../shared/world/world-sites.json";

        sealed class Reserved
        {
            public string id, kind, name, look, prop, tree;
            public Vector2 at, front;
            /// <summary>Metres that belong to it, how far out in front one stands, and how far a seat sees.</summary>
            public float room, stand, sight, treeHeight;
            public List<Vector2> way;
            /// <summary>How high over the water one stands there, or NaN: on the ground.</summary>
            public float floor = float.NaN;
            public bool own; // one stands on the thing itself (a pier's planks, a shrine's step): the plan says how far out front
            public bool round; // a great tree: no side of it is its front
            public bool Sat { get { return kind == "seat" || kind == "fish"; } }
            /// <summary>The side one comes from: the front of a thing, the back of a seat.</summary>
            public Vector2 Near { get { return Sat ? -front : front; } }
            /// <summary>The height of the thing itself where it is not the ground's: a lotus on the water.</summary>
            public float y = float.NaN;
        }

        static readonly List<Reserved> keptPlaces = new List<Reserved>();

        static void ReserveSites()
        {
            keptPlaces.Clear(); kept = new bool[FW * FH];
            if (!File.Exists(SiteData)) { report.Add("The kept places: no " + SiteData + " (npm run sites)"); return; }
            JsonValue region = null; foreach (var r in JsonValue.Parse(File.ReadAllText(SiteData))["regions"].Items) if (r["id"].AsString() == Region) region = r;
            var t0 = System.DateTime.Now; var rnd = new System.Random(5501);
            fromRoad = Away(k => roadAt[k] > 0.15f); fromWater = Away(IsWater); var town = new Rect(cityBox.x - 22f, cityBox.y - 22f, cityBox.width + 44f, cityBox.height + 44f); // its wall, and the ground under it
            fromBuilt = Away(k => used[k] != 0 || town.Contains(new Vector2(-(X0 + k % FW), -(Z0 + k / FW))));
            Shun(); HighLand(); Afoot(); // LandAfoot.cs
            Known(region); Seats(rnd); Hunts(region, rnd); Gathering(region, rnd); Banks(rnd); Secrets(region, rnd); Meetings(rnd); Homesteads(rnd); Benches(); Shelters(); TurnShut();
            SeatsInPlaces(); // last, so that nothing else moves for them
            GroundsByWater(); KingsByWater(); // nor for these: every other place is chosen
            EvenWays(); // LandWays.cs
            foreach (var w in walkedWays) // said, so a way laid through a house is known before anybody walks it
            {
                if (!Trodden(w.Key)) continue;
                foreach (var p in w.Value) { var f = feet.Find(o => o.cat != "wall" && o.cat != "lot" && InFoot(o, p, 0.2f)) ?? walls.Find(o => InFoot(o, p, 0.2f) && !Through(o, p, 0.4f)); if (f == null) continue; report.Add("    " + w.Key + " runs under " + (f.model ?? f.cat) + " at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N"); break; }
            }
            File.WriteAllLines(OutFile("place-ways.txt"), placeWays); // what PlaceCheck walks, with the ways to these
            shun = null; fromRoad = fromWater = fromBuilt = null; afoot = null; afootBy = null;

            var count = new SortedDictionary<string, int>(); foreach (var s in keptPlaces) { int n; count.TryGetValue(s.kind, out n); count[s.kind] = n + 1; }
            var said = new List<string>(); foreach (var c in count) said.Add(c.Value + " " + c.Key);
            report.Add("The kept places: " + string.Join(", ", said) + "; high land is over " + highLand.ToString("0") + " m, hill land over " + hills.ToString("0") + " m (found in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s)");
            foreach (var s in keptPlaces)
                report.Add("  " + s.kind + ": " + s.name + " (" + s.id + ") at " + (-s.at.x).ToString("0") + " E, " + (-s.at.y).ToString("0") + " N, " + Hat(s.at.x, s.at.y).ToString("0") + " m" +
                           (s.way != null ? ", " + (s.way.Count * 2) + " m from a road" : "") + (s.sight > 0 ? ", sees " + s.sight.ToString("0") + " m" : ""));
        }

        /// <summary>
        /// A seat that is part of a thing itself: the plan's place says "seat": { id, name, at [to the model's right, to its back], up }, in the
        /// model's own metres. No stone is put there and no way is trodden to it: what one sits on, and how one gets there, are in the model.
        /// </summary>
        static void SeatsInPlaces()
        {
            var list = land.plan["places"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var s = j["seat"]; var p = s == null ? null : places.Find(q => q.id == j["id"].AsString()); if (p == null || p.foot == null) continue;
                var at = s["at"].Items; var side = new Vector2(-p.front.y, p.front.x);
                keptPlaces.Add(new Reserved { id = s["id"].AsString(), kind = "seat", name = s["name"].AsString(), look = "", at = p.c + side * (float)at[0].Number - p.front * (float)at[1].Number, front = p.front, room = 1.2f, y = p.foot.y + p.foot.lift + Num(s, "up", 0f) });
            }
        }

        /// <summary>The website's landmarks, hidden place and lair, where the world already has them.</summary>
        static void Known(JsonValue region)
        {
            var known = new Dictionary<string, Vector2[]>(); KnownPlanned(known);
            if (land.id == "azureFoothills")
            {
            var stone = feet.Find(f => f.model == Drawn + "swordStone"); if (stone != null) known["swordTestingStone"] = new[] { stone.c, FrontOf(stone) };
            foreach (var pair in new[] { new[] { "patriarchPine", "patriarchPine" }, new[] { "cloudSteps", "cloudWashingSteps" }, new[] { "hermitCave", "hpHermitsCave" }, new[] { "den", "terror_" + Region } })
            { var p = places.Find(q => q.id == pair[0]); if (p != null) known[pair[1]] = new[] { p.c, p.front }; else report.Add("  no place called " + pair[0]); }
            }
            foreach (var part in new[] { new[] { "landmarks", "landmark" }, new[] { "hidden", "hidden" }, new[] { "terrors", "lair" } })
                foreach (var l in region[part[0]].Items)
                {
                    Vector2[] w; string id = l["id"].AsString(); if (!known.TryGetValue(id, out w)) { report.Add("  " + l["name"].AsString() + " has no place in the world yet"); continue; }
                    float on; bool own = standOn.TryGetValue(id, out on);
                    keptPlaces.Add(new Reserved { id = id, kind = part[1], name = l["name"].AsString(), look = "", at = w[0], front = w[1], room = 6f, stand = own ? on : 6f, own = own, round = l["kind"] != null && l["kind"].AsString() == "oldTree", floor = own && floorOn.ContainsKey(id) ? floorOn[id] : float.NaN });
                }
        }

        // ------------------------------------------------------------------ quiet seats

        static void Seats(System.Random rnd)
        {
            // Nobody's road, yard or field within hearing, level to sit on, and something worth looking at.
            System.Func<Vector2, int, float, bool> quiet = (p, k, road) => fromRoad[k] > road && fromBuilt[k] > 24f && Rise(p, 1.6f) < 0.7f;
            System.Action<Reserved, float> seat = (s, view) => { if (s == null) return; s.prop = "seatStone"; s.sight = Outlook(s.at, s.front); ClearView(s.at, s.front, view); };
            const float W = 2.4f;
            if (land.id != "azureFoothills") { SeatsPlanned(rnd, quiet, seat, W); return; }

            var knoll = places.Find(p => p.id == "knollPine");
            if (knoll != null) { var s = new Reserved { id = "seatKnoll", kind = "seat", name = "the seat under the Pine on the Knoll", look = "", at = knoll.c + knoll.front * 8.2f, front = knoll.front, room = 2f }; keptPlaces.Add(s); seat(s, 46f); }
            var old = places.Find(p => p.id == "patriarchPine");
            if (old != null) { var s = new Reserved { id = "seatPatriarch", kind = "seat", name = "the First Patriarch's seat", look = "", at = old.c + old.front * 8.2f, front = old.front, room = 1.5f }; keptPlaces.Add(s); seat(s, 40f); }

            // By Twin Falls: near enough to feel the spray, looking up at the great drop.
            var fall = Vector3.zero; foreach (var f in fallsAt) if (f.z > fall.z && -f.x > 480f && -f.x < 800f && -f.y > 640f && -f.y < 760f) fall = f;
            if (fall != Vector3.zero)
            {
                var at = new Vector2(fall.x, fall.y);
                seat(Reserve(rnd, "seat", "seatTwinFalls", "the seat by Twin Falls", "", W, new Rule { near = at, within = 85f, front = p => at - p, score = (p, k) =>
                {
                    float d = Vector2.Distance(p, at); if (d < 16f || Rise(p, 1.6f) > 0.8f || fromRoad[k] < 9f || fromBuilt[k] < 10f || fromWater[k] < 2.5f) return 0f;
                    return Hat(p.x, p.y) < Hat(at.x, at.y) && Sight(p, (at - p) / d) > d * 0.6f ? 2f - d / 90f + Step01(14f, 4f, fromWater[k]) * 0.5f : 0f;
                } }), 34f);
            }
            var still = places.Find(p => p.id == "lakePavilion");
            if (still != null)
                seat(Reserve(rnd, "seat", "seatLake", "the overlook at Jade Mirror Lake", "", W, new Rule { near = still.c, within = 330f, front = p => still.c - p, score = (p, k) =>
                {
                    float d = Vector2.Distance(p, still.c), over = Hat(p.x, p.y) - stillLevel; if (d < 90f || over < 1.2f || over > 26f || !quiet(p, k, 45f) || fromWater[k] > 45f) return 0f;
                    float see = Outlook(p, (still.c - p) / d); return see < 60f ? 0f : 1f + Mathf.Min(see, 250f) / 250f + Step01(1f, 9f, over);
                } }), 60f);
            seat(Reserve(rnd, "seat", "seatBamboo", "the seat in the bamboo", "", W, new Rule { tries = 16000, front = Down, score = (p, k) =>
            {
                if (Hat(p.x, p.y) > highLand || !quiet(p, k, 14f)) return 0f;
                float g = 1f; for (int a = 0; a < 8; a++) g = Mathf.Min(g, Perlin(p + FwdOf(a * 45f) * 5f, 62f, 203f)); return g < Grove ? 0f : g + 1f;
            } }), 9f);
            seat(Reserve(rnd, "seat", "seatSummit", "the seat above the clouds", "", W, new Rule { tries = 14000, reach = 700f, front = BestOutlook, score = (p, k) =>
            {
                float y = Hat(p.x, p.y); if (y < highLand || SectBounds(p) || !quiet(p, k, 30f) || y - Around(p, 45f) < 1.5f) return 0f; return y / highLand + (y - Around(p, 90f)) / 40f;
            } }), 60f);
            seat(Reserve(rnd, "seat", "seatRiver", "the bend in the Azure River", "", W, new Rule { near = U(new Vector2(-600, 60)), within = 620f, tries = 9000, front = p => ToWater(p, 14f), score = (p, k) =>
            {
                if (fromWater[k] < 3f || fromWater[k] > 9f || Hat(p.x, p.y) > 40f || !quiet(p, k, 40f) || still != null && Vector2.Distance(p, still.c) < 420f) return 0f;
                float see = Outlook(p, ToWater(p, 14f)); return see < 70f ? 0f : 1f + Mathf.Min(see, 260f) / 260f;
            } }), 40f);
            seat(Reserve(rnd, "seat", "seatSpires", "the seat among the stone needles", "", W, new Rule { near = U(new Vector2(-860, 760)), within = 340f, tries = 1600, front = BestOutlook, score = (p, k) =>
                quiet(p, k, 34f) ? 0.6f + Outlook(p, BestOutlook(p)) / 300f + WoodNoise(p) * 0.5f : 0f }), 44f);
            seat(Reserve(rnd, "seat", "seatSouth", "the hill over the southern fields", "", W, new Rule { near = U(new Vector2(-40, -835)), within = 90f, tries = 1500, front = BestOutlook, score = (p, k) =>
            {
                float over = Hat(p.x, p.y) - Around(p, 60f); if (!quiet(p, k, 34f) || over < 1.5f) return 0f; float see = Outlook(p, BestOutlook(p)); return see < 120f ? 0f : see / 200f + over / 12f;
            } }), 60f);
        }

        // ------------------------------------------------------------------ hunting grounds

        static void Hunts(JsonValue region, System.Random rnd)
        {
            foreach (var h in region["hunts"].Items)
            {
                string id = h["id"].AsString(), king = h["king"].AsString(); var list = new List<string>(); foreach (var m in h["monsters"].Items) list.Add(m.AsString());
                // The near ground is under the rice terraces, the far one on the ridge between the city and the river.
                var near = U(EN(land.plan["hunts"][id]));
                var s = Reserve(rnd, "hunt", id, h["name"].AsString(), string.Join(",", list), 1.5f, new Rule { near = near, within = 330f, front = p => -Down(p), score = (p, k) =>
                {
                    if (fromRoad[k] < 45f || fromBuilt[k] < 48f || fromWater[k] < 12f) return 0f; float rise = Rise(p, 20f); if (rise > 11f) return 0f;
                    return 1.4f - Vector2.Distance(p, near) / 400f + WoodNoise(p) * 0.4f - rise * 0.03f;
                } });
                if (s == null) continue;
                s.room = 24f; // its creatures roam inside this; nothing is cleared for them
                if (king.Length == 0) continue;
                var c = s.at; var den = Reserve(rnd, "king", id + "King", "the king's clearing on " + h["name"].AsString(), king, 10f, new Rule { near = c, within = 120f, front = p => c - p, score = (p, k) =>
                    Vector2.Distance(p, c) < 46f || fromRoad[k] < 40f || fromBuilt[k] < 40f || Rise(p, 9f) > 5f ? 0f : 2f - Rise(p, 9f) * 0.2f + Uphill(p, 16f) });
                if (den != null) { den.prop = "secretBones"; Level(den.at, 8f, 7f); }
            }
        }

        /// <summary>The kings that live in water: those of Herd.Fish (Scripts/Game/Herd.cs).</summary>
        static readonly HashSet<string> WaterKings = new HashSet<string> { "goldenCarpKing", "abyssalLeviathan" };

        /// <summary>
        /// Hunts keeps every king 12 m and more from water, and Old Whiskers hung over a meadow: no river within the 60 m that the game looks round his place (Herd.King). Such a king
        /// goes to a dry spot on the bank of the same ground, with water to swim in close by. One that has water within those 60 m already stays. Chosen last and without dice, so no other place moves.
        /// </summary>
        static void KingsByWater()
        {
            foreach (var s in keptPlaces.FindAll(q => q.kind == "king" && WaterKings.Contains(q.look)))
            {
                var made = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>("Assets/World/Built/Common/Resources/Monsters/" + s.look + ".prefab"); var b = made == null ? null : made.GetComponent<Beast>();
                if (b == null) { report.Add("  " + s.name + ": NO BODY of " + s.look + " to measure its water by"); continue; }
                float off, deep; if (SeaBy(s.at, b, 60f, out off, out deep)) { report.Add("  " + s.name + " has water " + off.ToString("0") + " m off, " + deep.ToString("0.0") + " m deep, and stays"); continue; }
                var ground = keptPlaces.Find(q => q.kind == "hunt" && q.id + "King" == s.id); if (ground == null) continue; var c = ground.at; var got = new List<KeyValuePair<float, Vector2>>();
                int place = keptPlaces.IndexOf(s); keptPlaces.RemoveAt(place); // not in its own way
                for (float x = -120f; x <= 120f; x += 3f) for (float z = -120f; z <= 120f; z += 3f)
                    {
                        var p = c + new Vector2(x, z); float d = Vector2.Distance(p, c); if (d < 46f || d > 120f || InCity(p) || p.x < X0 + 50f || p.y < Z0 + 50f || p.x > X0 + FW - 50f || p.y > Z0 + FH - 50f || !OwnsRound(p, s.room + 5f)) continue;
                        int k = Cell(p.x, p.y); if (!float.IsNaN(waterAt[k]) || fromWater[k] < 4f || fromWater[k] > 14f || fromRoad[k] < 40f || fromBuilt[k] < 40f || shun[k] || Kept(p, s.room + 0.8f)) continue;
                        float rise = Rise(p, 3f); var stand = p + (c - p).normalized * s.stand; if (rise > 2f || WaterHere(stand.x, stand.y) || !Apart(p, s.room, "king") || !SeaBy(p, b, 30f, out off, out deep) || deep < b.tall * 0.4f) continue;
                        got.Add(new KeyValuePair<float, Vector2>(2f - off * 0.04f - d / 200f - rise * 0.2f, p));
                    }
                got.Sort((l, r) => r.Key.CompareTo(l.Key)); var tried = new List<Vector2>(); float had = steepest; List<Vector2> way = null, spare = null; Vector2 at = s.at, spareAt = at;
                foreach (float climb in new[] { 0.56f, 0.62f })
                {
                    steepest = climb; tried.Clear();
                    foreach (var g in got)
                    {
                        if (way != null || tried.Count > 40) break; if (tried.Exists(q => Vector2.Distance(q, g.Value) < 7f)) continue; tried.Add(g.Value);
                        at = g.Value; way = WayTo(new Reserved { id = s.id, kind = s.kind, name = s.name, look = s.look, room = s.room, at = at, front = (c - at).normalized, stand = s.stand }, 320f);
                        if (way != null && Crosses(way) != null) { if (spare == null) { spare = way; spareAt = at; } way = null; }
                    }
                }
                if (way == null && spare != null) { way = spare; at = spareAt; report.Add("  " + s.name + ": its way crosses " + Crosses(way).name + ", for there is none round it"); }
                steepest = had; keptPlaces.Insert(place, s); if (way == null) { report.Add("  " + s.name + ": NO BANK with water to swim in and a way to it; " + got.Count + " spots would do"); continue; }
                string was = (-s.at.x).ToString("0") + " E, " + (-s.at.y).ToString("0") + " N"; SeaBy(at, b, 30f, out off, out deep);
                TakeWay(s, way); s.at = at; s.front = (c - at).normalized; Open(s.at, s.room, 0.22f);
                report.Add("  " + s.name + " went from " + was + " to the bank at " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N: water " + off.ToString("0") + " m off, " + deep.ToString("0.0") + " m deep (it swims in " + (b.tall * 0.4f).ToString("0.0") + " m)");
            }
        }

        /// <summary>
        /// The reef shark is no king: the game looks for its water only as far as its hunting ground goes, 20 m from the middle (GROUND_RADIUS in src/data/hunt.ts), and the Coral Shallows lay in a meadow
        /// 40 m from the lagoon. Such a ground moves the least that brings water to swim in within its reach; its middle stays dry, for the others that live there. One that has water already stays.
        /// A boardwalk is marked both as road and as built (Boardwalks), and the bell walk runs through that very lagoon: from its planks 30 m will do, from true roads and houses it is as far as Hunts asks.
        /// Where no spot has water to swim in, the nearest whose water covers the belly is taken, as the game does.
        /// In the Isles of the expansion the lagoon is ringed by lanes, houses and planks. So, one after another and only where the one before gave nothing: as above; its middle nearer the shore (3 m, still dry);
        /// further away, to 320 m; and last of all planks 22 m off, for there the ground's beasts (20 m from its middle, and they come from 10 m) can reach whoever walks the boards. Roads, houses and other places keep their distance in all of them.
        /// </summary>
        static void GroundsByWater()
        {
            const float Reach = 20f, Furthest = 150f, Planks = 30f, Shore = 6f, NearShore = 3f, NearPlanks = 22f, Far = 320f; string[] hows = { "", ", its middle nearer the shore", ", further away", ", NEARER THE PLANKS: whoever walks them can be attacked there" }; float[] fromHouse = null, fromLane = null, fromPlank = null;
            foreach (var s in keptPlaces.FindAll(q => q.kind == "hunt" && System.Array.IndexOf(q.look.Split(','), "reefShark") >= 0))
            {
                var made = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>("Assets/World/Built/Common/Resources/Monsters/reefShark.prefab"); var b = made == null ? null : made.GetComponent<Beast>();
                if (b == null) { report.Add("  " + s.name + ": NO BODY of reefShark to measure its water by"); continue; }
                float off, deep, swims = b.tall * 0.4f; if (SeaBy(s.at, b, Reach, out off, out deep) && deep >= swims) { report.Add("  " + s.name + " has water " + off.ToString("0") + " m off, " + deep.ToString("0.0") + " m deep, and stays"); continue; }
                int place = keptPlaces.IndexOf(s); keptPlaces.RemoveAt(place); var ways = new List<KeyValuePair<float, Vector2>>[4]; for (int i = 0; i < 4; i++) ways[i] = new List<KeyValuePair<float, Vector2>>(); // not in its own way
                if (fromHouse == null) { var plank = PlankCells(); var stands = StandingCells(); fromPlank = Away(k => plank[k]); fromHouse = Away(k => stands[k] && !plank[k]); fromLane = Away(k => roadAt[k] > 0.15f && !plank[k]); }
                int dry = 0, wet = 0; var fell = new SortedDictionary<string, int>(); float most = -1f; string nearly = "";
                for (float x = -Far; x <= Far; x += 3f) for (float z = -Far; z <= Far; z += 3f)
                    {
                        var p = s.at + new Vector2(x, z); float d = Vector2.Distance(p, s.at); if (d > Far || InCity(p) || p.x < X0 + 50f || p.y < Z0 + 50f || p.x > X0 + FW - 50f || p.y > Z0 + FH - 50f || !OwnsRound(p, s.room)) continue;
                        int k = Cell(p.x, p.y); if (!float.IsNaN(waterAt[k])) continue; bool far = d > Furthest; if (!far) dry++; float planks = fromPlank[k];
                        string why = fromWater[k] < NearShore ? "the shore within 3 m" : fromLane[k] < 45f ? "a road within 45 m" : fromHouse[k] < 48f ? "something built within 48 m" : planks < (far ? Planks : NearPlanks) ? "a boardwalk within " + (far ? Planks : NearPlanks).ToString("0") + " m" : shun[k] ? "shut ground" : Kept(p, 2.3f) ? "another place's clearing or way" : Rise(p, 20f) > 11f ? "too steep" : !Apart(p, s.room, "hunt") ? "too near another place" : null;
                        if (far && why != null || !SeaBy(p, b, Reach, out off, out deep)) continue; if (!far) wet++;
                        if (why != null)
                        {
                            int n; fell.TryGetValue(why, out n); fell[why] = n + 1; float least = Mathf.Min(Mathf.Min(fromLane[k], fromHouse[k]), Mathf.Min(planks + 15f, fromWater[k] * 7f)); if (least <= most) continue; most = least; // the one that failed by the least, for whoever reads the report
                            nearly = (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N fell for " + why + ": a road " + fromLane[k].ToString("0") + " m off, a house " + fromHouse[k].ToString("0") + ", planks " + planks.ToString("0") + ", the shore " + fromWater[k].ToString("0"); continue;
                        }
                        ways[far ? 2 : planks < Planks ? 3 : fromWater[k] < Shore ? 1 : 0].Add(new KeyValuePair<float, Vector2>(d + (deep >= swims + 0.08f ? 0f : deep >= swims ? 1000f : 2000f), p)); // a hand's breadth to spare first, then just enough, then what covers its belly
                    }
                var told = new List<string>(); foreach (var f in fell) told.Add(f.Value + " for " + f.Key); report.Add("  " + s.name + ": of " + dry + " dry spots within " + Furthest.ToString("0") + " m, " + wet + " have water a shark can lie in within " + Reach.ToString("0") + " m; of those " + ways[0].Count + " would do, " + ways[1].Count + " more with the middle 3 to 6 m from the shore, " + ways[2].Count + " from 150 to 320 m away, and " + ways[3].Count + " more with planks 22 to 30 m off" + (told.Count > 0 ? ", and fell " + string.Join(", ", told) : ""));
                if (ways[0].Count + ways[1].Count == 0 && most > 0f) report.Add("    the nearest to good: " + nearly); foreach (var w in ways) w.Sort((l, r) => l.Key.CompareTo(r.Key)); string how = "", spareHow = ""; float had = steepest; List<Vector2> way = null, spare = null; Vector2 at = s.at, front = s.front, spareAt = at, spareFront = front; var tried = new List<Vector2>();
                foreach (bool lies in new[] { false, true }) for (int nth = 0; nth < 4; nth++) foreach (float climb in new[] { 0.56f, 0.62f }) // every spot it can swim by, on the steeper way too, before one where it would lie on the bed
                {
                    steepest = climb; tried.Clear();
                    foreach (var g in ways[nth])
                    {
                        if (way != null || tried.Count > 40) break; if (g.Key >= 2000f != lies) continue; if (tried.Exists(q => Vector2.Distance(q, g.Value) < 7f)) continue; tried.Add(g.Value); at = g.Value; front = (-Down(at)).normalized;
                        way = WayTo(new Reserved { id = s.id, kind = s.kind, name = s.name, look = s.look, room = s.room, at = at, front = front, stand = s.stand }, 320f);
                        if (way != null && Crosses(way) != null) { if (spare == null) { spare = way; spareAt = at; spareFront = front; spareHow = hows[nth]; } way = null; } else if (way != null) how = hows[nth];
                    }
                }
                if (way == null && spare != null) { way = spare; at = spareAt; front = spareFront; how = spareHow; report.Add("  " + s.name + ": its way crosses " + Crosses(way).name + ", for there is none round it"); }
                steepest = had; keptPlaces.Insert(place, s); if (way == null) { report.Add("  " + s.name + ": NO GROUND by water to swim in and a way to it; " + (ways[0].Count + ways[1].Count + ways[2].Count + ways[3].Count) + " spots would do"); continue; }
                float gone = Vector2.Distance(at, s.at); SeaBy(at, b, Reach, out off, out deep); TakeWay(s, way); s.at = at; s.front = front;
                report.Add("  " + s.name + " moved " + gone.ToString("0") + " m" + how + ", to " + (-at.x).ToString("0") + " E, " + (-at.y).ToString("0") + " N: water " + off.ToString("0") + " m off, " + deep.ToString("0.00") + " m deep (the shark swims in " + swims.ToString("0.00") + " m" + (deep < swims ? ": it LIES ON THE BED here, for there is no better with a clear way to it" : "") + ")");
            }
        }

        /// <summary>What really stands: houses, walls and fences by their footprints, the city, and the fields (2 and 3 in `used`) with their rails. `used` is 1 also where ground is only cleared, dug or kept free: this ground marks its own middle (Keep), and by the lagoon of the Isles
        /// that refused every spot: 25 of them keep all the distances from what stands there (counted on the land as built, 28 December).</summary>
        static bool[] StandingCells()
        {
            var on = new bool[FW * FH]; for (int k = 0; k < on.Length; k++) on[k] = used[k] == 2 || used[k] == 3 || railAt[k] || InCity(new Vector2(X0 + k % FW, Z0 + k / FW));
            foreach (var list in new[] { feet, walls, fences }) foreach (var f in list)
                {
                    Vector2 ex = Ax(f.yaw), ez = Az(f.yaw); int na = Mathf.Max(1, Mathf.CeilToInt(f.d / 0.7f)), nb = Mathf.Max(1, Mathf.CeilToInt(f.w / 0.7f)); // as Corners lays them
                    for (int i = 0; i <= na; i++) for (int j = 0; j <= nb; j++) { var q = f.c + ex * (f.d * (i / (float)na - 0.5f)) + ez * (f.w * (j / (float)nb - 0.5f)); on[Cell(q.x, q.y)] = true; }
                }
            return on;
        }

        /// <summary>Where the boardwalks lie: the cells that Boardwalks (LandMarsh.cs) marks as road and as built, and a hand's breadth round them.</summary>
        static bool[] PlankCells()
        {
            var on = new bool[FW * FH];
            foreach (var b in boards) for (float t = -0.65f; t <= 0.66f; t += 0.1f) for (float u = -2.4f; u <= 2.4f; u += 0.6f) { var side = new Vector2(-b.way.z, b.way.x).normalized * u; on[Cell(b.at.x + b.way.x * t + side.x, b.at.z + b.way.z * t + side.y)] = true; }
            return on;
        }

        /// <summary>The kept place a new way would run through, or null: ways are found before the places are, so WayTo knows of none, and what stands in a way is taken out. A hunting ground is walked across.</summary>
        static Reserved Crosses(List<Vector2> way) { return keptPlaces.Find(o => o.kind != "hunt" && way.Exists(p => Vector2.Distance(p, o.at) < o.room + 1.6f)); }

        /// <summary>Another way to a place that has moved, in the old one's stead: said, walked by PlaceCheck and kept clear of trees like any other.</summary>
        static void TakeWay(Reserved s, List<Vector2> way)
        {
            int old = s.way == null ? -1 : walkedWays.FindIndex(w => w.Value.Length == s.way.Count && Vector2.Distance(w.Value[0], s.way[0]) < 0.1f && Vector2.Distance(w.Value[w.Value.Length - 1], s.way[s.way.Count - 1]) < 0.1f);
            if (old >= 0) { int said = placeWays.IndexOf(WayLine(walkedWays[old].Key, walkedWays[old].Value)); walkedWays[old] = new KeyValuePair<string, Vector2[]>(walkedWays[old].Key, way.ToArray()); if (said >= 0) placeWays[said] = WayLine(walkedWays[old].Key, walkedWays[old].Value); }
            else if (way.Count > 2) Walked("the way to " + s.name, way.ToArray());
            s.way = way; foreach (var p in way) for (float x = -1.6f; x <= 1.6f; x += 0.8f) for (float z = -1.6f; z <= 1.6f; z += 0.8f) kept[Cell(p.x + x, p.y + z)] = true;
        }

        /// <summary>The game's own search for a swimmer's water (Herd.Water), on the builder's ground: the nearest it can swim in, else the deepest that covers its belly, with somewhere to wade up from and no mere pond.</summary>
        static bool SeaBy(Vector2 middle, Beast b, float reach, out float off, out float deep)
        {
            float swims = b.tall * 0.4f, least = Mathf.Min(0.5f, b.tall * 0.2f); off = 0f; deep = least; bool any = false;
            System.Func<Vector2, float> over = p => // NaN where nobody could stand
            {
                if (p.x < X0 + 2f || p.y < Z0 + 2f || p.x > X0 + FW - 3f || p.y > Z0 + FH - 3f) return float.NaN; float y = Hat(p.x, p.y), dx = (Hat(p.x + 1f, p.y) - Hat(p.x - 1f, p.y)) * 0.5f, dz = (Hat(p.x, p.y + 1f) - Hat(p.x, p.y - 1f)) * 0.5f;
                int k = Cell(p.x, p.y); if (1f / Mathf.Sqrt(1f + dx * dx + dz * dz) < 0.74f || Molten(k)) return float.NaN; return float.IsNaN(waterAt[k]) ? -99f : waterAt[k] - y;
            };
            System.Func<Vector2, float, float, float, int> round8 = (p, r, lo, hi) => { int n = 0; for (int i = 0; i < 8; i++) { float a = i * Mathf.PI * 0.25f, w = over(p + new Vector2(Mathf.Sin(a), Mathf.Cos(a)) * r); if (w >= lo && w <= hi) n++; } return n; };
            for (float r = 6f; r <= reach && deep < swims; r += 3f)
                for (int i = 0; i < 16 && deep < swims; i++)
                {
                    float a = i * Mathf.PI * 0.125f; var p = middle + new Vector2(Mathf.Sin(a), Mathf.Cos(a)) * r; float w = over(p);
                    if (float.IsNaN(w) || w <= deep || round8(p, b.half + 6f, -999f, 1f) == 0 || round8(p, 5f, least, 999f) < 5) continue; deep = w; off = r; any = true;
                }
            return any;
        }

        // ------------------------------------------------------------------ what grows and lies in the ground

        /// <summary>The tree that stands by the stump where a wood is cut, and its height.</summary>
        static readonly Dictionary<string, KeyValuePair<string, float>> Marked = new Dictionary<string, KeyValuePair<string, float>>
        {
            { "cut_spirit_wood", new KeyValuePair<string, float>("twistedTall", 11f) }, { "cut_cloud_pine", new KeyValuePair<string, float>("huangshanPine", 11f) }, { "cut_peach_wood", new KeyValuePair<string, float>("blossom", 6.5f) },
            { "cut_world_tree_heartwood", new KeyValuePair<string, float>("banyan", 19f) }, { "cut_primeval_jianmu_core", new KeyValuePair<string, float>("greenPineTall", 24f) }
        };

        static void Gathering(JsonValue region, System.Random rnd)
        {
            foreach (var g in region["spots"].Items)
            {
                string act = g["action"].AsString(), skill = act.Substring(0, act.IndexOf('_')), kind = skill == "mine" ? "ore" : skill == "cut" ? "wood" : "herb"; int i = (int)g["i"].Number;
                var rule = new Rule { tries = 12000, reach = 700f, score = Grows(act), front = kind == "ore" ? (System.Func<Vector2, Vector2>)Down : act == "gather_dew_lotus" ? p => -ToWater(p, 6f) : (System.Func<Vector2, Vector2>)ToRoad };
                var s = Reserve(rnd, kind, "spot_" + Region + "_" + i, g["name"].AsString(), act, 1.9f, rule); if (s == null) continue;
                s.prop = "node_" + act; if (act == "gather_dew_lotus") Afloat(s);
                KeyValuePair<string, float> tree; if (kind == "wood" && Marked.TryGetValue(act, out tree)) { s.tree = tree.Key; s.treeHeight = tree.Value; }
            }
        }

        /// <summary>Moves a water plant off the bank into the shallows it faces, to float there.</summary>
        static void Afloat(Reserved s)
        {
            for (float t = 0.5f; t < 7f; t += 0.5f)
            {
                var q = s.at - s.front * t; float w = waterAt[Cell(q.x, q.y)];
                if (float.IsNaN(w) || w < Hat(q.x, q.y) + 0.3f) continue;
                s.at = q; s.y = w - 0.02f; s.stand += t; return;
            }
            report.Add("  " + s.name + " (" + s.id + ") found no shallows to float in");
        }

        /// <summary>Where a thing is found: nothing where it would not be, more where it is most at home.</summary>
        static System.Func<Vector2, int, float> Grows(string act)
        {
            System.Func<Vector2, int, float, float, float, bool> no = (p, k, near, far, rise) => fromRoad[k] < near || fromRoad[k] > far || fromBuilt[k] < 14f || Rise(p, 1.9f) > rise;
            switch (act)
            {
                case "gather_spirit_grass": return (p, k) => no(p, k, 8f, 90f, 1.1f) || WoodNoise(p) > 0.3f ? 0f : 1f + 0.5f * Step01(90f, 10f, fromRoad[k]);
                case "gather_dew_lotus": return (p, k) => fromWater[k] > 2.6f || fromWater[k] < 1.2f || no(p, k, 10f, 400f, 1.3f) ? 0f : 1f + (Mathf.Abs(Hat(p.x, p.y) - stillLevel) < 3f ? 1f : 0f);
                case "gather_jade_ginseng": return (p, k) => no(p, k, 30f, 260f, 1.6f) ? 0f : WoodNoise(p) - 0.6f;
                case "gather_immortal_peach_blossom": return (p, k) => no(p, k, 70f, 500f, 1.4f) || Hat(p.x, p.y) < 25f ? 0f : 0.4f + (Around(p, 50f) - Hat(p.x, p.y)) / 10f; // the bottom of a hidden dell
                case "gather_heaven_dao_grass": return (p, k) => no(p, k, 40f, 900f, 1.6f) || SectBounds(p) || Hat(p.x, p.y) < highLand ? 0f : Hat(p.x, p.y) / highLand;
                case "mine_copper": return (p, k) => no(p, k, 8f, 130f, 1.7f) ? 0f : Uphill(p, 9f) - 0.32f;
                case "mine_iron": return (p, k) => no(p, k, 8f, 200f, 1.8f) ? 0f : Uphill(p, 9f) - 0.4f + 0.5f * Step01(600f, 150f, FromMines(p)); // by the mining hamlet
                case "mine_spirit_jade": return (p, k) => no(p, k, 14f, 400f, 1.8f) || fromWater[k] > 26f || fromWater[k] < 3f ? 0f : Uphill(p, 8f) - 0.25f;
                case "mine_sky_mending_stone": return (p, k) => no(p, k, 60f, 900f, 2f) || SectBounds(p) || Hat(p.x, p.y) < highLand ? 0f : Uphill(p, 8f) + Hat(p.x, p.y) / highLand * 0.5f;
                case "cut_spirit_wood": return (p, k) => { if (no(p, k, 10f, 120f, 1.5f)) return 0f; float w = WoodNoise(p); return w * (1f - w) * 4f - 0.3f; }; // the edge of a wood
                case "cut_cloud_pine": return (p, k) => no(p, k, 14f, 400f, 1.7f) || Hat(p.x, p.y) < hills ? 0f : 0.3f + WoodNoise(p) * 0.4f + Hat(p.x, p.y) / highLand * 0.4f;
                case "cut_peach_wood": return (p, k) => no(p, k, 10f, 160f, 1.3f) || Hat(p.x, p.y) > hills ? 0f : 1f - WoodNoise(p) * 0.6f + Step01(60f, 12f, fromWater[k]) * 0.6f;
                default: return (p, k) => no(p, k, 90f, 900f, 2f) || SectBounds(p) ? 0f : WoodNoise(p) - 0.5f + fromRoad[k] / 120f; // the oldest trees stand deepest in
            }
        }

        // ------------------------------------------------------------------ by the water

        static void Banks(System.Random rnd)
        {
            System.Func<Vector2, int, float> bank = (p, k) =>
            {
                if (fromWater[k] < 1.1f || fromWater[k] > 2.6f || fromRoad[k] < 7f || fromRoad[k] > 220f || fromBuilt[k] < 12f || Rise(p, 1.2f) > 1f) return 0f;
                var d = ToWater(p, 3.4f); float deep = 0, wide = 0;
                for (float t = 3f; t < 22f; t += 1f) { var q = p + d * t; int c = Cell(q.x, q.y); if (float.IsNaN(waterAt[c])) break; wide = t; deep = Mathf.Max(deep, waterAt[c] - Hat(q.x, q.y)); }
                var brim = p + d * 3f; float over = Hat(p.x, p.y) - waterAt[Cell(brim.x, brim.y)]; // a cast's width of deep water under a low bank
                return wide < 7f || deep < 0.8f || !(over > 0.1f && over < 1.2f) ? 0f : 0.5f + wide / 40f + deep * 0.2f;
            };
            string[] names; Vector2[] where; Planned("banks", out names, out where);
            for (int i = 0; i < names.Length; i++)
            {
                var s = Reserve(rnd, "fish", "fish_" + Region + "_" + i, names[i], "stream", 0.9f, new Rule { near = U(where[i]), within = 420f, tries = 12000, front = p => ToWater(p, 5f), score = bank }); if (s == null) continue;
                s.prop = "fisherBank"; ClearView(s.at, s.front, 14f);
            }
        }

        // ------------------------------------------------------------------ caches

        /// <summary>Where the search by chance finds no room, a place worked out beforehand, east and north (unity/out/handover/folk/extra.py).</summary>
        static readonly Dictionary<string, Vector2> Found = new Dictionary<string, Vector2> { { "azureChest", new Vector2(-1020, 1324) }, { "willowCairn", new Vector2(-1340, 180) } };

        static void Secrets(JsonValue region, System.Random rnd)
        {
            float climb = land.plan == null ? float.MaxValue : Num(land.plan, "climb", float.MaxValue);
            foreach (var c in region["secrets"].Items)
            {
                string id = c["id"].AsString(), kind = c["kind"].AsString(), where = c["where"].AsString(), name = c["name"].AsString(); Reserved s;
                if (where == "near")
                {
                    var by = keptPlaces.Find(r => r.id == c["near"].AsString()); if (by == null) { report.Add("  nothing to hide " + name + " behind"); continue; }
                    // The thirteenth stone stands OUTSIDE the Inward Circle's ring of twelve (ring 9.6 m out, soul.py), facing out, as its lore says.
                    float outTo = id == "soulStones" ? 13f : 5.5f;
                    var way = Vector2.zero; float least = float.MaxValue; // off to the side or behind, where nobody sits, on the levellest ground
                    for (int a = 60; a <= 300; a += 20) { var d = FwdOf(YawOfDir(by.front) + a); var q = by.at + d * (outTo + 1.5f); float y = Hat(by.at.x, by.at.y), off = Mathf.Abs(Hat(q.x, q.y) - y) + Rise(q, 1f); var spot = by.at + d * outTo; if (HasSpots && walkedWays.Exists(w => Trodden(w.Key) && OnLine(w.Value, spot, 2f))) off += 10f; /* not in the path one comes by */ if (off < least) { least = off; way = d; } }
                    s = new Reserved { id = id, kind = "secret", name = name, look = kind, at = by.at + way * outTo, front = way, room = 1.2f, stand = 1.5f }; keptPlaces.Add(s);
                }
                else
                {
                    var told = land.plan != null && land.plan["finds"] != null ? land.plan["finds"][id] : null; // where a story sends one to look: "finds": { "jungleBones": { "at": [E, N], "within": 60 } }
                    if (told != null && told["at"] == null) told = null; // it names only a walk (AtWalksEnd)
                    s = Reserve(rnd, "secret", id, name, kind, 1.3f, new Rule { near = told != null ? U(EN(told["at"])) : Vector2.zero, within = told != null ? Num(told, "within", 60f) : 4000f, tries = (int)Num(land.plan, "search", 12000), reach = 700f, front = afoot != null && where == "shore" ? (System.Func<Vector2, Vector2>)(p => -ToWater(p, 6f)) : Down, score = (p, k) =>
                    {
                        if (fromRoad[k] < 40f || fromBuilt[k] < 40f || Rise(p, 1.4f) > 1.3f || SectBounds(p)) return 0f;
                        if (where == "shore") return fromWater[k] < 1.5f || fromWater[k] > 4f ? 0f : 1f + Step01(40f, 120f, fromRoad[k]);
                        if (where == "high") return Hat(p.x, p.y) < highLand || fromRoad[k] > climb ? 0f : Hat(p.x, p.y) / highLand + (Hat(p.x, p.y) - Around(p, 30f)) / 15f;
                        return fromRoad[k] / 100f; // far
                    } });
                }
                Vector2 kept; if (s == null && Found.TryGetValue(id, out kept)) { var p = U(kept); s = new Reserved { id = id, kind = "secret", name = name, look = kind, at = p, front = Down(p), room = 1.3f, stand = 1.5f }; keptPlaces.Add(s); }
                if (s != null) { s.prop = PropVariant("find_" + id) != null ? "find_" + id : "secret" + char.ToUpperInvariant(kind[0]) + kind.Substring(1); } // a find of its own (finds.py), else the general one of its kind
            }
        }

        // ------------------------------------------------------------------ meetings, land and benches

        /// <summary>Open ground just off the country roads, out of sight of the villages, where something may happen to a traveller.</summary>
        static void Meetings(System.Random rnd)
        {
            for (int i = 0; i < Mathf.RoundToInt(7f * Mathf.Max(1f, land.own.Count / 100f)); i++)
                Reserve(rnd, "meeting", "meeting_" + Region + "_" + i, "a clearing by the road", "", 5f, new Rule { front = ToRoad, score = (p, k) =>
                    fromRoad[k] < 6.5f || fromRoad[k] > 15f || fromBuilt[k] < 55f || Rise(p, 4.5f) > 1.8f || SectBounds(p) || fromWater[k] < 7f ? 0f : 1f + WoodNoise(p) * 0.6f - Rise(p, 4.5f) * 0.2f });
        }

        /// <summary>Level ground for a house of the player's own one day: near a road, by water. Staked, and nothing built.</summary>
        static void Homesteads(System.Random rnd)
        {
            string[] names; Vector2[] where; Planned("plots", out names, out where);
            for (int i = 0; i < names.Length; i++)
            {
                var s = Reserve(rnd, "land", "land_" + Region + "_" + i, names[i], "", 17f, new Rule { near = U(where[i]), within = 420f, tries = 9000, front = ToRoad, score = (p, k) =>
                {
                    if (fromRoad[k] < 20f || fromRoad[k] > 70f || fromWater[k] < 20f) return 0f; float rise = Rise(p, 15f);
                    return rise > 5f ? 0f : 1.5f - rise * 0.15f + Step01(140f, 30f, fromWater[k]) * 0.6f - WoodNoise(p) * 0.4f;
                } });
                if (s != null) { Level(s.at, 15f, 9f); }
            }
        }

        /// <summary>The halls and yards that already have the bench for a craft.</summary>
        static void Benches()
        {
            if (land.id == "azureFoothills") foreach (var b in new[] { new[] { "alchemyFurnace", "alchemy", "the furnace court" }, new[] { "artifactForge", "forging", "the artifact forge" }, new[] { "beastYard", "beastTaming", "the beast yard" }, new[] { "heavenAltar", "divination", "the Heaven-Worship Altar" } })
            {
                var f = feet.Find(o => o.model == Drawn + b[0]); if (f == null) { report.Add("  no " + b[0] + " for " + b[2]); continue; }
                keptPlaces.Add(new Reserved { id = "bench_" + b[1], kind = "bench", name = b[2], look = b[1], at = f.c, front = FrontOf(f), room = Mathf.Max(f.w, f.d) * 0.5f, stand = f.d * 0.5f + 1.5f });
            }
            if (land.id == "azureFoothills")
            {
                var f = feet.FindLast(o => o.model == Drawn + "artifactForge"); // the benches above take the first
                if (f == null || f == feet.Find(o => o.model == Drawn + "artifactForge")) report.Add("  no second forge for the puppet workshop");
                else keptPlaces.Add(new Reserved { id = "bench_puppetry", kind = "bench", name = "the puppet workshop", look = "puppetry", at = f.c, front = FrontOf(f), room = Mathf.Max(f.w, f.d) * 0.5f, stand = f.d * 0.5f + 1.5f });
            }
        }

        /// <summary>Kept places that are no roof: rocks, coral, trees, pools, stones and walls stand among the footprints with a roof's height like any house, and a shelter was left out beside them.</summary>
        static readonly System.Text.RegularExpressions.Regex NoRoof = new System.Text.RegularExpressions.Regex(@"^(kit:)?(needles|ventCone|ashColossus|glassCrater|glassField|widowCrater|redCrag|sandColumns|redArch|queensWatcher|kingsDial|buriedCaravan|halfBuriedGate|rockWindow|seaStack|seaArch|seaGate|drownedGate|leviathanRibs|greatJaw|tailBones|pier$|tidewatchPier|nineWell|skyWell|pineSeat|upstruckStone|brokenLanding|stairStele|allRoads|caravanBanners|debtorsWell|karst|coral|reefLight|pearlFloats|turtleIsle|grandfatherReef|pearlWreck|lighthouseStele|venomPool|paleArch|coiledIdol|vineGate|inwardCircle|stillPool|slabPool|weepingStele|lastWordStone|starTerrace|pillWay|mangrove|fenLantern|fenArch|fenColumns|fishPens|poolOfLights|fenRing|seawardGate|spearLine|warArch|warWall|siegeBow|fallenGod|godCourt|swordGrave|lastBanner|brokenBanner|generalsMound|stockadeWall|lastRedCord|stoneRing|eldestStump|beastIdol|elderOfTrees|motherTree|hotSpring|frozenBell|blankStele|thunderPine|frozenSage|serpentStele|bloodStage|heavenAltar|alchemyFurnace|beastPen|oathWillow|lanternTree|shipSlip|lanternBridge|sunkenShrine|drownedShrine|pillCourt)");

        /// <summary>Out on the roads, a roof to wait under while it pours: wherever the nearest door, pavilion or other shelter is a long run away.</summary>
        static void Shelters()
        {
            var rnd = new System.Random(5503); int n = 0; var roofs = feet.FindAll(f => f.roof > 0f && Mathf.Min(f.w, f.d) > 2.5f && f.cat != "wall" && f.cat != "yardwall" && f.cat != "stone" && f.cat != "lot");
            System.Predicate<Foot> isBare = f => f.model != null && NoRoof.IsMatch(f.model); System.Action bare = () => roofs.RemoveAll(isBare); int top = HasSpots ? 24 : 16, most = top; // the new places' own lanes are roads too, and today's sixteen shelters stand where they stood
            System.Func<Vector2, float> lonely = p => { float near = 600f; foreach (var f in roofs) near = Mathf.Min(near, Vector2.Distance(f.c, p) - Mathf.Min(f.w, f.d) * 0.5f); foreach (var s in keptPlaces) if (s.kind == "shelter") near = Mathf.Min(near, Vector2.Distance(s.at, p)); return near; };
            for (; n < most; n++)
            {
                // The first twelve as before, so today's stand where they stood; then up to four more in any land, wherever a true roof is over 150 m off: rocks and trees no longer count as one.
                if (n == 12) bare();
                var s = Reserve(rnd, "shelter", "shelter_" + Region + "_" + n, "a rain shelter", "", 3.2f, new Rule { tries = 14000, front = ToRoad, score = (p, k) =>
                {
                    if (fromRoad[k] < 5f || fromRoad[k] > 8.5f || fromWater[k] < 8f || SectBounds(p) || Rise(p, 3.2f) > 1.1f) return 0f; float far = lonely(p); return far < 150f ? 0f : far / 100f - Rise(p, 3.2f) * 0.3f;
                } });
                if (s == null) { if (roofs.Exists(isBare)) { bare(); n--; most = Mathf.Min(top, n + 5); continue; } break; } s.prop = "roadShelter";
                // Reserving the spot marked its ground as taken, and Level leaves taken ground alone: under every shelter it kept its slope, and earth stood up to 0.24 m above the floor of 15 out of 24.
                for (float x = -s.room; x <= s.room; x++) for (float z = -s.room; z <= s.room; z++) if (new Vector2(x, z).magnitude <= s.room) used[Cell(s.at.x + x, s.at.y + z)] = 0;
                Level(s.at, 3.4f, 3f); Open(s.at, s.room, 0.22f);
            }
            float worst = 0f, sum = 0f; int at = 0, far250 = 0; foreach (var r in roads) for (int i = 0; i < r.pts.Count; i += 3) { var p = r.pts[i]; if (InCity(p)) continue; float d = lonely(p); worst = Mathf.Max(worst, d); sum += d; at++; if (d > 250f) far250++; }
            report.Add("  rain shelters: " + n + "; out on the roads a roof is " + (sum / Mathf.Max(1, at)).ToString("0") + " m away on the whole, " + worst.ToString("0") + " m at the most, over 250 m along " + (100f * far250 / Mathf.Max(1, at)).ToString("0") + "% of them");
        }

        // ------------------------------------------------------------------ what stands there, and the list for the game

        static void SiteDress()
        {
            var rnd = new System.Random(5502);
            foreach (var s in keptPlaces)
            {
                var side = new Vector2(-s.front.y, s.front.x);
                if (s.prop != null) Stand(s.prop, s.at, YawOfDir(s.front), s.y);
                if (s.kind == "land") foreach (int x in new[] { -1, 1 }) foreach (int z in new[] { -1, 1 }) Stand("landStake", s.at + side * 13f * x + s.front * 11f * z, YawOfDir(s.front));
                if (s.kind == "seat" && s.way != null && s.way.Count > 12) // who knows the stone knows the way
                { var d = (s.way[6] - s.way[5]).normalized; var q = s.way[5] + new Vector2(-d.y, d.x) * 1.5f; if (Clear(q, 0.3f, null, false)) Stand("wayMark", q, YawOfDir(-d)); }
                if (s.tree == null) continue;
                var root = s.at + side * 2.7f - s.front * 0.6f; Grow("trees/" + s.tree, root, s.treeHeight, rnd, -0.1f);
                Stand("markBand", root, 0f, Hat(root.x, root.y) + 1.35f); dress[dress.Count - 1].scale = wildKinds[WK(s.tree)].trunk * s.treeHeight * 0.95f;
            }
        }

        /// <summary>Where one would stand inside a wall, a little further off: straight out first, then to either side.</summary>
        static void StandClear(Reserved s)
        {
            if (!float.IsNaN(s.y)) return;
            if (s.own) { report.Add("  " + s.name + " is stood on itself, " + s.stand.ToString("0.0") + " m out front (the plan's \"stand\")"); return; }
            System.Func<Vector2, bool> room = p => !NearBlocked(p, 0.4f) && !ByTrunk(p, 0.4f) && !WaterHere(p.x, p.y) && Rise(p, 0.5f) < 0.7f;
            var was = s.at + s.front * s.stand; if (room(was)) return; float y = Hat(s.at.x, s.at.y);
            float reach = s.kind == "secret" || WaterHere(s.at.x, s.at.y) || WaterHere(was.x, was.y) ? 34f : 80f; // 80: a fallen god lies 148 m long. What stands in water looks for its shore below
            for (float r = s.kind == "secret" ? 1.5f : 4f; r <= reach; r += 0.5f)
                for (int a = 0; a <= 180; a += 15) foreach (int side in new[] { 1, -1 })
                    {
                        var d = FwdOf(YawOfDir(s.front) + a * side).normalized; var p = s.at + d * r; if (Mathf.Abs(Hat(p.x, p.y) - y) > 2.5f || !room(p)) continue;
                        if (a > 135 && s.kind != "secret" && !s.round && InFront(s, y, r + 10f, room)) return;
                        report.Add("  " + s.name + " is come to from " + r.ToString("0.0") + " m off, " + a + " degrees round: there is no room nearer"); s.front = d; s.stand = r; return;
                    }
            // Out in the water or ringed by it (a quay, a wreck): come to it from the nearest dry shore, whatever its height.
            if (WaterHere(s.at.x, s.at.y) || WaterHere(was.x, was.y))
                for (float r = 4f; r <= (s.kind == "secret" ? 80f : 160f); r += 1f) // 160: sea stacks stand 86 m out. A secret keeps to 80: further than that it is come to from its landmark, below
                    for (int a = 0; a < 360; a += 10)
                    {
                        var d = FwdOf(YawOfDir(s.front) + a).normalized; var p = s.at + d * r; if (!room(p)) continue;
                        report.Add("  " + s.name + " stands in the water: come to from the shore " + r.ToString("0") + " m off"); s.front = d; s.stand = r; return;
                    }
            // A secret inside a landmark out in the water (the urn in the Sunken Shrine): come to it from where the landmark is come to, its platform.
            if (s.kind == "secret")
                foreach (var o in keptPlaces)
                {
                    if (o == s || o.kind != "landmark" || Vector2.Distance(o.at, s.at) > 12f) continue;
                    var q = o.Sat ? o.at : o.at + o.front * o.stand; var d = q - s.at; if (d.magnitude < 1f) continue;
                    report.Add("  " + s.name + " is come to from where " + o.name + " is, " + d.magnitude.ToString("0.0") + " m off"); s.front = d.normalized; s.stand = d.magnitude; s.floor = o.floor; return;
                }
            report.Add("  " + s.name + ": NOWHERE TO STAND at it");
        }

        /// <summary>The nearest room is behind it: a little further out in front is better, or else at its side. False: neither has any, and it is come to from behind.</summary>
        static bool InFront(Reserved s, float y, float reach, System.Func<Vector2, bool> room)
        {
            foreach (var part in new[] { new[] { 0, 45 }, new[] { 60, 90 } })
                for (float r = 4f; r <= reach; r += 0.5f)
                    for (int a = part[0]; a <= part[1]; a += 15) foreach (int side in new[] { 1, -1 })
                        {
                            var d = FwdOf(YawOfDir(s.front) + a * side).normalized; var p = s.at + d * r; if (Mathf.Abs(Hat(p.x, p.y) - y) > 2.5f || !room(p)) continue;
                            report.Add("  " + s.name + " is come to from " + r.ToString("0.0") + " m off, " + a + " degrees round: what is nearer lies behind it"); s.front = d; s.stand = r; return true;
                        }
            return false;
        }

        /// <summary>A find hidden by a great landmark (the Elder of All Trees, a furnace's base) lies inside it, and is searched from its edge.
        /// The find and where one searches stay as they are: only its model is stood by the searcher's feet, where it can be seen.</summary>
        static void FindsAtTheEdge()
        {
            ForgetSquares(); // the last land built in this Unity left its own behind (PutSites asks after People), and every land but the first of a batch looked among another land's things
            foreach (var s in keptPlaces)
            {
                if (AtWalksEnd(s)) continue; // the plan says so
                if (s.kind == "secret" && s.prop != null && float.IsNaN(s.y) && WaterHere(s.at.x, s.at.y)) // in a landmark out in the water: on its floor by the searcher, not on the lake's bed under it (the reliquary in the Sunken Shrine)
                {
                    StandClear(s); if (float.IsNaN(s.floor)) continue; var sunk = dress.Find(d => d.v.name == s.prop && (new Vector2(d.at.x, d.at.z) - s.at).sqrMagnitude < 0.01f); if (sunk == null) continue;
                    var by = s.at + s.front * (s.stand - 1.45f); float level = waterAt[Cell(by.x, by.y)]; sunk.at = new Vector3(by.x, (float.IsNaN(level) ? SeaLevel : level) + s.floor, by.y); sunk.yaw = YawOfDir(s.front);
                    report.Add("  " + s.name + ": its model stands on the floor over the water, " + (-by.x).ToString("0") + " E, " + (-by.y).ToString("0") + " N, where it is searched"); continue;
                }
                if (s.kind != "secret" || s.prop == null || !float.IsNaN(s.y) || WaterHere(s.at.x, s.at.y)) continue;
                StandClear(s); if (s.stand < 2.5f) continue;
                var pick = dress.Find(d => d.v.name == s.prop && (new Vector2(d.at.x, d.at.z) - s.at).sqrMagnitude < 0.01f); if (pick == null) continue;
                var stand = s.at + s.front * s.stand; if (WaterHere(stand.x, stand.y)) continue;
                var spot = stand - s.front * 1.45f; // the nearest the landmark that is clear of it, else against it
                for (int a = 0; a <= 120; a += 15)
                {
                    var one = stand + FwdOf(YawOfDir(-s.front) + a) * 1.45f; var two = stand + FwdOf(YawOfDir(-s.front) - a) * 1.45f;
                    if (FindFits(one)) { spot = one; break; }
                    if (FindFits(two)) { spot = two; break; }
                }
                pick.at = new Vector3(spot.x, Hat(spot.x, spot.y) - 0.03f, spot.y); pick.yaw = YawOfDir((stand - spot).normalized);
                report.Add("  " + s.name + ": its model stands at the edge, " + (-spot.x).ToString("0") + " E, " + (-spot.y).ToString("0") + " N, where it is searched");
            }
        }

        /// <summary>
        /// A find out in the water whose landmark has a boardwalk to it: "finds": { "marshUrn": { "walk": "the walk's name" } }. Boards are no ground, so the searcher was
        /// sent to the nearest dry shore, 28 m off, and saw open water. The find now stands on the walk's last boards, at the end nearest to it, and one searches it from the
        /// boards before it. Done when all else is placed: nothing else moves.
        /// </summary>
        static bool AtWalksEnd(Reserved s)
        {
            var finds = land.plan["finds"]; var told = finds != null && s.kind == "secret" && s.prop != null ? finds[s.id] : null; if (told == null || told["walk"] == null) return false;
            string name = told["walk"].AsString(); var line = walkedWays.Find(w => w.Key == name).Value; if (line == null || line.Length < 2) { report.Add("  " + s.name + ": NO WALK called " + name); return false; }
            int n = line.Length; bool first = Vector2.Distance(line[0], s.at) < Vector2.Distance(line[n - 1], s.at); Vector2 end = first ? line[0] : line[n - 1], back = ((first ? line[1] : line[n - 2]) - end).normalized;
            var spot = end + back * 0.75f; var stand = spot + back * 1.45f; float under = BoardTop(spot), feetAt = BoardTop(stand), level = waterAt[Cell(stand.x, stand.y)];
            var pick = dress.Find(d => d.v.name == s.prop && (new Vector2(d.at.x, d.at.z) - s.at).sqrMagnitude < 0.01f); if (pick == null || float.IsNaN(under) || float.IsNaN(feetAt)) { report.Add("  " + s.name + ": NO " + (pick == null ? "MODEL" : "BOARDS") + " at the end of " + name); return false; }
            pick.at = new Vector3(spot.x, under, spot.y); pick.yaw = YawOfDir(back); s.at = spot; s.front = back; s.stand = 1.45f; s.own = true; line = (Vector2[])line.Clone(); placeWays.Remove(WayLine(name, walkedWays.Find(w => w.Key == name).Value)); line[first ? 0 : n - 1] = stand; walkedWays.RemoveAll(w => w.Key == name); Walked(name, line); /* the walk is walked to where one stands before it, not into it */ s.floor = feetAt - (float.IsNaN(level) ? SeaLevel : level);
            report.Add("  " + s.name + ": its model stands at the end of " + name + ", " + (-spot.x).ToString("0.0") + " E, " + (-spot.y).ToString("0.0") + " N, " + (under - SeaLevel).ToString("0.00") + " m over the water, and is searched from the boards before it"); return true;
        }

        /// <summary>The top of a boardwalk here (LandMarsh.cs); NaN beside it.</summary>
        static float BoardTop(Vector2 p)
        {
            foreach (var b in boards)
            {
                var way = new Vector2(b.way.x, b.way.z); var off = p - new Vector2(b.at.x, b.at.z); float t = Vector2.Dot(off, way) / Mathf.Max(1e-4f, way.sqrMagnitude);
                if (Mathf.Abs(t) <= 0.51f && (off - way * t).magnitude < 1.3f * b.wide) return b.at.y + b.way.y * t;
            }
            return float.NaN;
        }

        static bool FindFits(Vector2 p) { return !NearBlocked(p, 0.7f) && !ByTrunk(p, 0.7f) && !WaterHere(p.x, p.y) && Rise(p, 0.7f) < 0.8f; }

        static Sites PutSites(Transform root)
        {
            var crowd = root.GetComponentInChildren<Crowd>();
            if (crowd != null) foreach (var s in keptPlaces)
                {
                    if (s.kind != "seat") continue; float near = float.MaxValue; // nobody may come by a quiet seat
                    foreach (var p in crowd.people) foreach (var q in p.path) near = Mathf.Min(near, Vector2.Distance(new Vector2(q.x, q.z), s.at));
                    if (near < 25f) report.Add("  " + s.name + " is not quiet: somebody comes within " + near.ToString("0") + " m");
                }
            var list = new List<Sites.Site>(); System.Converter<Vector2, Vector3> on = p => new Vector3(p.x, Hat(p.x, p.y), p.y);
            foreach (var s in keptPlaces)
            {
                if (s.kind == "landmark" || s.kind == "hidden" || s.kind == "lair" || s.kind == "secret") StandClear(s);
                var foot = on(s.Sat ? s.at : s.at + s.front * s.stand);
                if (!float.IsNaN(s.floor)) { float level = waterAt[Cell(foot.x, foot.z)]; foot.y = (float.IsNaN(level) ? SeaLevel : level) + s.floor; }
                list.Add(new Sites.Site { id = s.id, kind = s.kind, name = s.name, look = s.look, at = !float.IsNaN(s.y) ? new Vector3(s.at.x, s.y, s.at.y) : s.kind == "secret" && !float.IsNaN(s.floor) ? new Vector3(s.at.x, foot.y, s.at.y) : on(s.at), stand = s.kind == "seat" && !float.IsNaN(s.y) ? new Vector3(s.at.x, s.y, s.at.y) : foot, yaw = YawOfDir(s.Sat ? s.front : -s.front), room = s.room, way = s.way == null ? new Vector3[0] : s.way.ConvertAll(on).ToArray() });
            }
            var go = new GameObject("Sites"); go.transform.SetParent(root, false); var c = go.AddComponent<Sites>(); c.region = Region; c.sites = list.ToArray();
            return c;
        }
    }
}
