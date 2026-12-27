// Draws the player's map of the Mortal World when the built regions are joined (BuildWorld), from the rough world's own
// heights, rivers and roads, and from each built region's roads and places. MapDraft.cs draws; MapData.cs reads; this only
// hands them the files and puts away what comes. Also on its own:  Ascendant Dao / World / Draw the map
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string MapDir = WorldDir + "Resources/";

        [MenuItem("Ascendant Dao/World/Draw the map")]
        public static void DrawMap() { report.Clear(); PutMap(BuiltLands()); AssetDatabase.SaveAssets(); Debug.Log("[Map] " + string.Join("; ", report)); }

        /// <summary>A world without its map is still a world: what goes wrong here is said, and the rest goes on.</summary>
        static void PutMap(List<LandFile> lands)
        {
            try { PaintMap(lands); } catch (System.Exception e) { report.Add("NO MAP: " + e.Message); Debug.LogError("[Map] " + e); }
        }

        static void PaintMap(List<LandFile> lands)
        {
            var t0 = System.DateTime.Now; const string Rough = Built + "Rough/";
            foreach (var f in new[] { "heights.bytes", "water.json", "roads.json", "tint.png" })
                if (!File.Exists(Rough + f)) { report.Add("NO MAP: " + Rough + f + " is not there; build the rough world first"); Debug.LogError("[Map] no " + Rough + f); return; }
            var d = MapData.Read(File.ReadAllBytes(Rough + "heights.bytes"), JsonValue.Parse(File.ReadAllText(Rough + "water.json")), JsonValue.Parse(File.ReadAllText(Rough + "roads.json")));

            var paint = new Texture2D(2, 2, TextureFormat.RGB24, false); paint.LoadImage(File.ReadAllBytes(Rough + "tint.png"));
            if (paint.width != d.W || paint.height != d.H) { report.Add("NO MAP: tint.png is not the size of the heights"); Debug.LogError("[Map] tint.png is " + paint.width + " by " + paint.height); return; }
            var px = paint.GetPixels32(); d.tint = new byte[px.Length * 3]; // from the south up, as it is wanted
            for (int i = 0; i < px.Length; i++) { d.tint[i * 3] = px[i].r; d.tint[i * 3 + 1] = px[i].g; d.tint[i * 3 + 2] = px[i].b; }
            Object.DestroyImmediate(paint);

            var regions = JsonValue.Parse(File.ReadAllText(MortalWorld.Data))["regions"].Items; var plans = PlansByLand(); var marks = new List<MapMark>(); int n = regions.Count;
            var names = new MapLand[n];
            for (int r = 0; r < n; r++)
            {
                string id = regions[r]["id"].AsString(); var land = lands.Find(l => l.id == id); JsonValue plan; plans.TryGetValue(id, out plan);
                names[r] = new MapLand { id = id, name = regions[r]["name"].AsString(), built = !ReferenceEquals(land, null) };
                if (ReferenceEquals(land, null)) // Unity may have let go of the asset by now, and then `land == null` is true of a land that is there
                {
                    // Its town is on every map; the rest of it has not been told yet.
                    if (plan != null && plan["town"] != null) { var at = EN(plan["town"]["at"]); marks.Add(new MapMark { id = SaveKeeper.Arrival, region = id, title = plan["town"]["name"].AsString(), kind = MarkKind.Town, east = at.x, north = at.y }); }
                    continue;
                }
                var file = "../out/" + (id == "azureFoothills" ? "" : id + "-") + "roads.txt"; // the first land writes its files without its name (OutFile)
                if (File.Exists(file)) MapData.Roads(d, File.ReadAllLines(file).Where(l => !Unmarked(plan, l.Substring(0, Mathf.Max(0, l.IndexOf('|'))))).ToArray(), r); else report.Add("map: no " + file + ", so " + id + " has the rough world's roads");
                marks.AddRange(MapData.Sort(land.places.Select(p => new MapMark { id = p.id, region = id, title = p.title, kind = p.underground ? MarkKind.Under : MarkKind.Place, east = -p.centre.x, north = -p.centre.z }).ToList(), plan));
            }
            d.Draw(n);
            for (int r = 0; r < n; r++) { names[r].east = d.labelEast[r]; names[r].north = d.labelNorth[r]; names[r].room = d.labelRoom[r]; }

            Directory.CreateDirectory(MapDir); AssetDatabase.Refresh();
            var sheet = ScriptableObject.CreateInstance<MapSheet>();
            sheet.lines = Picture("Lines", d.lines, d.FW, d.FH, TextureFormat.RGBA32, FilterMode.Bilinear);
            sheet.ground = Picture("Ground", d.ground, d.W, d.H, TextureFormat.RGBA32, FilterMode.Bilinear);
            sheet.lands = Picture("Lands", d.lands, d.W, d.H, TextureFormat.R8, FilterMode.Point);
            sheet.shader = Shader.Find("AscendantDao/Map"); if (sheet.shader == null) { report.Add("NO MAP: its shader is missing"); Debug.LogError("[Map] no shader AscendantDao/Map"); return; }
            float half = MapDraft.Fine * 0.5f; sheet.world = new Vector4(d.east0 - half, d.north0 - half, d.FW * MapDraft.Fine, d.FH * MapDraft.Fine);
            sheet.names = names; sheet.marks = marks.ToArray(); sheet.spots = NewPlaces(plans, lands); sheet.whose = d.lands; sheet.whoseW = d.W; sheet.whoseH = d.H;
            AssetDatabase.CreateAsset(sheet, MapDir + MapSheet.Path + ".asset");
            report.Add("The map: " + marks.Count + " marks, " + marks.Count(m => m.secret) + " of them kept quiet until found; drawn in " + (System.DateTime.Now - t0).TotalSeconds.ToString("0.0") + " s");
        }

        /// <summary>A way to a place that is a secret ("unmarked"): one can find it and walk it, but no map shows it, and no waystone, bench or lantern stands on it to give it away.</summary>
        static bool Unmarked(JsonValue plan, string road)
        {
            var list = plan != null && plan["roads"] != null ? plan["roads"]["list"] : null; if (list == null || string.IsNullOrEmpty(road)) return false;
            var j = list.Items.Find(o => o["id"] != null && o["id"].AsString() == road); return j != null && j["unmarked"] != null && j["unmarked"].Bool;
        }

        /// <summary>Where every new place lies that is switched on in a built land, for what the player has only heard of them (MapScreen.Places.cs).</summary>
        static MapMark[] NewPlaces(Dictionary<string, JsonValue> plans, List<LandFile> lands)
        {
            var list = new List<MapMark>();
            foreach (var l in lands) { JsonValue plan; if (plans.TryGetValue(l.id, out plan) && plan != null && plan[Joined] != null) foreach (var p in plan[Joined].Items) if (p["run"] != null) { var at = EN(p["at"]); list.Add(new MapMark { id = Short(p["run"]["spot"].AsString()), region = l.id, title = p["name"] != null ? p["name"].AsString() : "", kind = MarkKind.Place, east = at.x, north = at.y }); } }
            return list.ToArray();
        }

        static Texture2D Picture(string name, byte[] raw, int w, int h, TextureFormat form, FilterMode filter)
        {
            var t = new Texture2D(w, h, form, false, true) { name = name, wrapMode = TextureWrapMode.Clamp, filterMode = filter, anisoLevel = 0 };
            t.LoadRawTextureData(raw); t.Apply(false, true); // not kept readable: only the card needs it
            AssetDatabase.CreateAsset(t, MapDir + name + ".asset"); return t;
        }

        /// <summary>The places worth telling of: without the scenery, which would each be "found" with a message of its own (MapData.Scenery).</summary>
        static List<NamedPlace> Worth(List<LandFile> lands)
        {
            var list = new List<NamedPlace>(); int left = 0;
            foreach (var l in lands)
            {
                var count = MapData.Count(l.places.Select(p => p.title));
                foreach (var p in l.places) if (p.underground || !MapData.Scenery(p.id, p.title, count[p.title], p.region)) list.Add(p); else left++;
            }
            if (left > 0) report.Add("Scenery that is not told of when one comes to it: " + left);
            return list;
        }
    }
}
