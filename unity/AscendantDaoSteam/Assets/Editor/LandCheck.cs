// Runs a region's checks: its people and gatehouses (VillageCheck), the town's walks (WayCheck), the ways to its lone
// places (PlaceCheck) and the camera in its town (CameraCheck). Each writes unity/out/<region>-<name>-check.txt; the
// Foothills keep the plain names they have always had.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class LandCheck
    {
        public const string First = "azureFoothills";
        /// <summary>The region the checks open.</summary>
        public static string Id = First;

        public static string Out(string name) { return "../out/" + (Id == First ? "" : Id + "-") + name; }

        static JsonValue Plan { get { return JsonValue.Parse(File.ReadAllText("Assets/World/Regions/" + Id + ".json")); } }
        static Vector2 At(JsonValue j) { return new Vector2(-(float)j.Items[0].Number, -(float)j.Items[1].Number); }

        /// <summary>Whether a tile is near enough to the town to be opened for a check of it.</summary>
        public static bool InTown(TileStreamer.Tile t, int reach)
        {
            if (Id == First) return t.a >= -reach && t.a < reach && t.b >= -reach && t.b < reach;
            var c = At(Plan["town"]["at"]); return Mathf.Abs((t.a + 0.5f) * 256f - c.x) < reach * 256f && Mathf.Abs((t.b + 0.5f) * 256f - c.y) < reach * 256f;
        }

        /// <summary>Whether a place is in the streets the camera is tried in.</summary>
        public static bool AmongHouses(Vector3 p) { if (Id != First && !camera.HasValue) camera = At(Plan["town"]["at"]); var c = Id == First ? Vector2.zero : camera.Value; return Mathf.Abs(p.x - c.x) < 135f && Mathf.Abs(p.z - c.y) < 115f; }
        static Vector2? camera;

        /// <summary>Every settlement of a region but the first: name, middle and radius.</summary>
        public static List<KeyValuePair<string, Vector3>> Settlements()
        {
            var all = new List<KeyValuePair<string, Vector3>>();
            foreach (var s in Plan["sites"].Items) { var c = At(s["at"]); all.Add(new KeyValuePair<string, Vector3>(s["name"].AsString(), new Vector3(-c.x, -c.y, (float)s["radius"].Number * 1.45f))); }
            return all;
        }

        /// <summary>All of a region's checks, one after another; what stops one is written down and the next still runs.</summary>
        public static void All(string id, string done)
        {
            Id = id; camera = null;
            foreach (var one in new Dictionary<string, System.Action> { { "village", VillageCheck.Run }, { "way", WayCheck.Run }, { "place", PlaceCheck.Run }, { "road", PlaceCheck.Roads }, { "camera", CameraCheck.Run } })
                try { one.Value(); } catch (System.Exception e) { File.WriteAllText(Out(one.Key + "-check.txt"), "STOPPED: " + e); }
            Id = First; Debug.Log("[Mark] " + done);
        }

        /// <summary>Where two regions meet: how far the ground of one stands from the other's along every tile edge they share.</summary>
        [MenuItem("Ascendant Dao/World/Check the borders")]
        public static void Borders()
        {
            Id = First; FoothillsBuilder.OpenWorld(); var world = Object.FindAnyObjectByType<TileStreamer>(); var by = new Dictionary<Vector2Int, TileStreamer.Tile>(); var lands = world.lands; float size = world.size;
            foreach (var t in world.tiles) by[new Vector2Int(t.a, t.b)] = t;
            var said = new List<string>(); int edges = 0; float worst = 0;
            foreach (var t in world.tiles)
                foreach (bool up in new[] { false, true })
                {
                    TileStreamer.Tile o; if (!by.TryGetValue(new Vector2Int(t.a + (up ? 0 : 1), t.b + (up ? 1 : 0)), out o) || o.land == t.land) continue;
                    var one = Terrain(t); var two = Terrain(o); if (one == null || two == null) { said.Add("no ground for " + t.scene); continue; }
                    int n = one.terrainData.heightmapResolution; var h1 = up ? one.terrainData.GetHeights(0, n - 1, n, 1) : one.terrainData.GetHeights(n - 1, 0, 1, n); var h2 = up ? two.terrainData.GetHeights(0, 0, n, 1) : two.terrainData.GetHeights(0, 0, 1, n);
                    float most = 0; int where = 0; for (int i = 0; i < n; i++) { float a = h1[up ? 0 : i, up ? i : 0] * one.terrainData.size.y + one.transform.position.y, b = h2[up ? 0 : i, up ? i : 0] * two.terrainData.size.y + two.transform.position.y; if (Mathf.Abs(a - b) > most) { most = Mathf.Abs(a - b); where = i; } }
                    edges++; worst = Mathf.Max(worst, most); if (most <= 0.02f) continue;
                    var p = up ? new Vector2(t.a * size + where * size / (n - 1), (t.b + 1) * size) : new Vector2((t.a + 1) * size, t.b * size + where * size / (n - 1));
                    said.Add(lands[t.land].id + " and " + lands[o.land].id + ": " + (most * 100f).ToString("0") + " cm at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N");
                }
            said.Insert(0, "Borders: " + edges + " tile edges shared by two regions, " + said.Count + " with a step over 2 cm, the worst " + (worst * 100f).ToString("0.0") + " cm");
            File.WriteAllLines("../out/border-check.txt", said); Debug.Log("[Mark] " + said[0]); UnityEditor.SceneManagement.EditorSceneManager.NewScene(UnityEditor.SceneManagement.NewSceneSetup.EmptyScene);
        }

        static readonly Dictionary<string, Terrain> opened = new Dictionary<string, Terrain>();

        static Terrain Terrain(TileStreamer.Tile t)
        {
            Terrain got; if (opened.TryGetValue(t.scene, out got) && got != null) return got;
            var s = UnityEditor.SceneManagement.EditorSceneManager.OpenScene(t.scene, UnityEditor.SceneManagement.OpenSceneMode.Additive);
            foreach (var r in s.GetRootGameObjects()) { got = r.GetComponentInChildren<Terrain>(true); if (got != null) break; }
            return opened[t.scene] = got;
        }

        /// <summary>A region's kept places and the rooms of its buildings are toured in the built game: -savecheck sites, rooms.</summary>
        [MenuItem("Ascendant Dao/World/Check Willowmere")]
        static void Willowmere() { All("willowmere", "Willowmere checked"); }
    }
}
