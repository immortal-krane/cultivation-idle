// Builds one region of the Mortal World, or joins the regions built so far into the world that is played.
//
//   BuildLand(id)   the region's tiles (Lands.cs says which are its own), each a scene of its own, and its heart: the
//                   scene with its people, woods and kept places. From Assets/World/Regions/<file with that "land">.json
//                   and the rough world. Writes Built/<id>/ and unity/out/<id>-report.txt. Nothing of any other
//                   region is touched, so one can be built again by itself.
//   BuildWorld()    the one scene that is always loaded: the player, the sky, the weather, the sea, the far land, every
//                   built region's places for the save, and the streamer that brings tiles and hearts in and out.
//
// What all regions share (the townspeople, the rooms, the sky) is kept in Built/Common and changed in place, so a
// region built last week still points at it.
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>The region being built: its plan, the ground it owns, and its town.</summary>
        sealed class LandPlan
        {
            public string id, title, townName; public JsonValue plan; public Vector2 town; public float townReach, facing;
            public HashSet<Vector2Int> own;
            /// <summary>Open sea its plan claims for the shore ("seaSquares"): not its own until today's houses, roads and lone places stand (SeaNow).</summary>
            public List<Vector2Int> sea = new List<Vector2Int>();
        }

        internal const string Built = "Assets/World/Built/", SharedDir = Built + "Common/", WorldDir = Built + "World/", WorldScene = WorldDir + "World.unity", TestTileScene = SharedDir + "TestTile.unity";
        const string Plans = "Assets/World/Regions/";

        static LandPlan land;
        static string Out;      // where this land's build goes
        static int A0, A1, B0, B1; // the tiles of the square round it, x then z
        static float X0, Z0;
        static int FW, FH;      // the 1 m field over that square, samples a side
        static bool whole;      // it owns every tile of the square
        static string Region { get { return land.id; } }
        static bool Foothills { get { return land.id == "azureFoothills"; } }

        static bool Owns(int a, int b) { return whole ? a >= A0 && a <= A1 && b >= B0 && b <= B1 : land.own.Contains(new Vector2Int(a, b)); }

        /// <summary>Whether a place is on this region's own ground. Past it, whatever is put down belongs to somebody else.</summary>
        static bool Owns(Vector2 p) { return Owns(Mathf.FloorToInt(p.x / Size), Mathf.FloorToInt(p.y / Size)); }

        static string TileScene(int a, int b) { return Out + "Tiles/T" + a + "_" + b + ".unity"; }
        internal static string HeartScene(string id) { return Built + id + "/Heart.unity"; }

        /// <summary>The plans there are, by region.</summary>
        internal static Dictionary<string, JsonValue> PlansByLand()
        {
            var all = new Dictionary<string, JsonValue>();
            foreach (var f in Directory.GetFiles(Plans, "*.json")) { var d = JsonValue.Parse(File.ReadAllText(f)); if (d["land"] != null) { JoinSpots(d["land"].AsString(), d); all[d["land"].AsString()] = d; } } // LandSpots.cs
            return all;
        }

        static void Take(string id)
        {
            JsonValue plan; if (!PlansByLand().TryGetValue(id, out plan)) throw new System.Exception("no plan for " + id + " in " + Plans);
            var w = Lands.World; var tiles = w.Tiles(w.Index(id)); if (tiles.Count == 0) throw new System.Exception(id + " owns no ground");
            var t = plan["town"];
            land = new LandPlan { id = id, title = w.names[w.Index(id)], plan = plan, own = new HashSet<Vector2Int>(tiles), town = EN(t["at"]), townName = t["name"].AsString(), townReach = Num(t, "reach", 200), facing = Num(t, "facing", 270) };
            Out = Built + id + "/";
            woodThin = 0f; Grove = 0.77f; // the kept places are found before the land's own woods are read (Mixes): never by the woods of the land built before it, or a batch puts them elsewhere than a land built alone
            A0 = tiles.Min(q => q.x); A1 = tiles.Max(q => q.x); B0 = tiles.Min(q => q.y); B1 = tiles.Max(q => q.y);
            X0 = A0 * Size; Z0 = B0 * Size; FW = (A1 - A0 + 1) * Size + 1; FH = (B1 - B0 + 1) * Size + 1;
            whole = tiles.Count == (A1 - A0 + 1) * (B1 - B0 + 1);
            SeaLater(); shoreLater.Clear(); Pinned();
            HomesSets(id); // the land's own houses, where its plan asks for a set (FoothillsHomes.cs): stops here if the kit has not got it
        }

        /// <summary>
        /// Two squares of open sea more, and the rain that wears the Isles' hills down fell elsewhere: 64 of its houses stood on other spots than today. So such a
        /// square is only the land's own once all of today stands; the shore in it is the coarse map's, which nothing before that shapes.
        /// </summary>
        static void SeaLater()
        {
            var sea = land.plan["seaSquares"]; if (sea == null) return;
            foreach (var q in sea.Items) { var t = new Vector2Int((int)q.Items[0].Number, (int)q.Items[1].Number); if (land.own.Remove(t)) land.sea.Add(t); }
            whole = land.own.Count == (A1 - A0 + 1) * (B1 - B0 + 1);
        }

        static void SeaNow()
        {
            if (land.sea.Count == 0) return; foreach (var t in land.sea) land.own.Add(t); land.sea.Clear();
            whole = land.own.Count == (A1 - A0 + 1) * (B1 - B0 + 1);
        }

        /// <summary>An asset kept at a path: one already there takes the new one's contents and stays itself, so whatever points at it still does.</summary>
        static T Keep<T>(T made, string path) where T : Object
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            var was = AssetDatabase.LoadAssetAtPath<T>(path);
            if (was == null) { AssetDatabase.CreateAsset(made, path); return made; }
            string name = was.name; EditorUtility.CopySerialized(made, was); was.name = name; EditorUtility.SetDirty(was);
            if (!AssetDatabase.Contains(made)) Object.DestroyImmediate(made);
            return was;
        }

        public static void BuildLand(string id)
        {
            var t0 = System.DateTime.Now;
            report.Clear(); Pipeline(); Take(id); LoadRough(); tints = null;
            if (Directory.Exists(Out)) AssetDatabase.DeleteAsset(Out.TrimEnd('/'));
            Directory.CreateDirectory(Out + "Tiles"); Directory.CreateDirectory(SharedDir);
            AssetDatabase.Refresh();
            ReadEdges(); Field(); WriteEdges(); Specks();
            float groundBase = GroundBase, groundRange = Mathf.Ceil(hi - groundBase) + 20f;
            report.Add(land.title + ": " + land.own.Count + " tiles of " + Size + " m; ground " + lo.ToString("0.0") + " to " + hi.ToString("0.0") + " m (heights kept from " + groundBase + " over " + groundRange + " m)");

            var layers = Layers();
            waterMat = new Material(Shader.Find("AscendantDao/Water")) { name = land.title + " water" };
            if (land.plan["water"] != null && land.plan["water"]["clear"] != null) waterMat.SetFloat("_Clear", Num(land.plan["water"], "clear", 2.5f)); // how many metres down one sees
            AssetDatabase.CreateAsset(waterMat, Out + "Water.mat");
            iceMat = Keep(new Material(Shader.Find("AscendantDao/Ice")) { name = "Ice" }, SharedDir + "Ice.mat");
            LayoutAssets();
            GrassKinds();
            sharedSheets = true; try { Rooms(); } finally { sharedSheets = false; } // shared by every region: before the region's own colours
            report.AddRange(PeopleReport.Beds()); // which beds nobody can reach
            RegionalColours(); DropSheets(); // a house set's sheet made for the rooms had neither this land's colours nor its snow
            var mat = new Material(Shader.Find("AscendantDao/GroundTerrain")) { name = land.title + " ground" }; mat.EnableKeyword("_TERRAIN_INSTANCED_PERPIXEL_NORMAL"); TurfTrial.Put(mat, id, report);
            AssetDatabase.CreateAsset(mat, Out + "Ground.mat");

            landed.Clear(); RailsOutOfPlaces(); FindsAtTheEdge(); // before the tiles take what stands in them (FoothillsSites.cs)

            // The heart opens first, so each tile can be made beside it and moved into its own scene.
            var heart = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            EditorSceneManager.SaveScene(heart, HeartScene(id)); // an untitled scene cannot have others opened beside it
            var file = ScriptableObject.CreateInstance<LandFile>(); file.id = id; file.title = land.title; file.heart = HeartScene(id);
            var tiles = land.own.OrderBy(q => q.y).ThenBy(q => q.x).ToList(); file.tiles = new LandFile.Tile[tiles.Count];
            float biggest = 0; string biggestName = "";
            for (int i = 0; i < tiles.Count; i++)
            {
                int a = tiles[i].x, b = tiles[i].y;
                var s = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
                SceneManager.SetActiveScene(s);
                var terrain = Tile(a, b, groundBase, groundRange, layers, mat, out float rise);
                GrassTile(terrain, a, b);
                WaterTile(a, b);
                SeamTile(a, b);
                LayoutTile(a, b);
                LanternTile(s);
                if (rise > biggest) { biggest = rise; biggestName = "T" + a + "_" + b; }
                EditorSceneManager.SaveScene(s, TileScene(a, b));
                EditorSceneManager.CloseScene(s, true);
                file.tiles[i] = new LandFile.Tile { a = a, b = b, scene = TileScene(a, b) };
            }
            SceneManager.SetActiveScene(heart);
            report.Add("Steepest-rising tile: " + biggestName + ", " + biggest.ToString("0") + " m from its lowest to its highest point");
            LandFar(file);

            var root = new GameObject(land.title).transform; root.gameObject.SetActive(false); // nothing wakes until it is all there
            var me = root.gameObject.AddComponent<Land>(); me.id = id; me.title = land.title; me.swatches = WaterSwatches(); me.air = AirOf();
            me.school = land.plan["run"] != null ? land.plan["run"].Stringify() : ""; // School.cs reads it while the game runs
            SpotsOn(me); me.crowd = People(root);
            file.arrival = Arrival(); file.arrivalFacing = land.facing;
            file.places = NamedPlaces(file.arrival).ToArray();
            me.wilds = PlaceWilds(root);
            me.sites = PutSites(root);
            if (me.crowd != null) SetFeet(me.crowd);
            root.gameObject.SetActive(true);
            file.glows = Swatches(); file.wets = Wets();
            AssetDatabase.CreateAsset(file, Out + "Land.asset");
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(heart, HeartScene(id));

            MendsLooked(id); // LandMends.cs
            report.Add("Lanterns: " + lanternPapers + " hang here, at " + lanternSpots + " places DayLight can light");
            report.Add("Built in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s");
            WriteReport(id);
            WriteRoads();
            Debug.Log("[Land] built " + land.title + ", " + tiles.Count + " tiles; report in unity/out/" + id + "-report.txt");
        }

        /// <summary>Where a region's written-out ways go (unity/out), by the region's name outside the Foothills.</summary>
        static string OutFile(string name) { return "../out/" + (Foothills ? "" : Region + "-") + name; }

        /// <summary>The roads as they were laid, for the built game to walk (-savecheck walk -route): name|east,north;...</summary>
        static void WriteRoads()
        {
            var c = System.Globalization.CultureInfo.InvariantCulture;
            File.WriteAllLines(OutFile("roads.txt"), roads.ConvertAll(r => r.id + "|" + string.Join(";", r.pts.ConvertAll(p => (-p.x).ToString("0.0", c) + "," + (-p.y).ToString("0.0", c)).ToArray())).ToArray());
            File.WriteAllLines(OutFile("road-ways.txt"), RoadWays()); // what PlaceCheck walks (LandWays.cs)
        }

        static void WriteReport(string name) { Directory.CreateDirectory("../out"); File.WriteAllLines("../out/" + name + "-report.txt", report); }

        /// <summary>Open ground in the town to arrive on: where the plan says, or the nearest clear spot east of it.</summary>
        static Vector3 Arrival()
        {
            var t = land.plan["town"]; var at = t["arrive"] != null ? EN(t["arrive"]) : land.town;
            for (int k = 0; k < 40; k++)
            {
                bool clear = true;
                foreach (var o in feet) if (Vector2.Distance(o.c, U(at)) < Mathf.Max(o.w, o.d) * 0.5f + 3f) { clear = false; break; }
                if (clear) break;
                at.x += 2f;
            }
            var u = U(at);
            report.Add("Arrival: (" + at.x.ToString("0") + " E, " + at.y.ToString("0") + " N)");
            return new Vector3(u.x, F(Mathf.RoundToInt(u.x - X0), Mathf.RoundToInt(u.y - Z0)) + 0.5f, u.y);
        }

        /// <summary>The regions that have been built, the Foothills first, then as the map lists them.</summary>
        internal static List<LandFile> BuiltLands()
        {
            var list = new List<LandFile>();
            foreach (var id in Lands.World.ids) { var f = AssetDatabase.LoadAssetAtPath<LandFile>(Built + id + "/Land.asset"); if (f != null) list.Add(f); }
            return list;
        }

        [MenuItem("Ascendant Dao/World/Join the built regions into the world")]
        public static void BuildWorld()
        {
            var t0 = System.DateTime.Now; report.Clear(); tints = null;
            var lands = BuiltLands(); if (lands.Count == 0 || lands[0].id != "azureFoothills") throw new System.Exception("the Foothills have to be built first: every cultivator begins there");
            if (Directory.Exists(WorldDir)) AssetDatabase.DeleteAsset(WorldDir.TrimEnd('/'));
            Directory.CreateDirectory(WorldDir); AssetDatabase.Refresh();
            var main = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var root = new GameObject("World").transform;
            var streamer = new GameObject("Tile streamer").AddComponent<TileStreamer>(); streamer.transform.SetParent(root, false);
            WorldFar(root, streamer, lands);
            PutTints(root);
            PutClouds(root, lands);
            var glows = new List<DayLight.Swatch>(); foreach (var l in lands) foreach (var g in l.glows) if (g.material != null && !glows.Exists(o => o.material == g.material && o.property == g.property)) glows.Add(g);
            var light = Sky(root, 180f, 4600f, glows.ToArray());
            var clock = new GameObject("Day clock").AddComponent<DayClock>(); clock.transform.SetParent(root, false); clock.light = light;
            var cam = SceneBuilder.MainCamera(root);
            cam.farClipPlane = 8000f;
            var rig = Cultivator(root, cam, lands[0].arrival, lands[0].arrivalFacing, true);
            rig.streamer = streamer; light.focus = cam.transform;
            Keeper(rig, clock, Worth(lands)); PutMap(lands);
            PutWeather(root, light, rig, lands);
            Monsters.Build(report);
            Cast.Build(report);
            MendSeams(lands);
            EditorSceneManager.SaveScene(main, WorldScene);
            report.Add("Regions joined: " + string.Join(", ", lands.Select(l => l.title + " (" + l.tiles.Length + " tiles)")));
            report.Add("Built in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0") + " s");
            WriteReport("mortal-world");
            Debug.Log("[World] joined " + lands.Count + " regions; report in unity/out/mortal-world-report.txt");
        }

        /// <summary>Builds regions one after another; whatever goes wrong is written down, and the rest still go on. For unattended runs.</summary>
        public static void BuildLands(string done, params string[] ids)
        {
            foreach (var id in ids)
                try { BuildLand(id); }
                catch (System.Exception e) { report.Add("STOPPED: " + e); WriteReport(id); Debug.LogError("[Land] " + id + " stopped: " + e); }
            Debug.Log("[Mark] " + done);
        }

        /// <summary>Every scene the world needs in a build, the always-loaded one first.</summary>
        public static List<string> Scenes()
        {
            var list = new List<string> { WorldScene, TestTileScene };
            foreach (var l in BuiltLands()) { list.Add(l.heart); foreach (var t in l.tiles) list.Add(t.scene); }
            return list;
        }

        /// <summary>Opens the world with one region's heart in it, for a check in the editor. Gives back that region's tiles.</summary>
        internal static List<TileStreamer.Tile> OpenWorld(string id = null)
        {
            id = id ?? LandCheck.Id;
            EditorSceneManager.OpenScene(WorldScene);
            EditorSceneManager.OpenScene(HeartScene(id), OpenSceneMode.Additive);
            var light = Object.FindAnyObjectByType<DayLight>(); var here = Object.FindObjectsByType<Land>(FindObjectsSortMode.None).FirstOrDefault(l => l.id == id);
            if (light != null && here != null && here.air.far > 0f) { light.land = here.air; light.Apply(light.evening); }
            var st = Object.FindAnyObjectByType<TileStreamer>(); int which = System.Array.FindIndex(st.lands, l => l.id == id);
            return st.tiles.Where(t => t.land == which).ToList();
        }
    }
}
