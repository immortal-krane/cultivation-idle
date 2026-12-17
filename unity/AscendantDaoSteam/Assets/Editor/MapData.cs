// What the map is drawn from, read from the rough world and the regions' own builds. No Unity in it (MapDraft.cs says why).
using System;
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static class MapData
    {
        /// <summary>heights.bytes, water.json and roads.json of the rough world (MortalWorld.cs), turned to run from the south up.</summary>
        public static MapDraft Read(byte[] file, JsonValue water, JsonValue roads)
        {
            var d = new MapDraft(); d.W = BitConverter.ToInt32(file, 0); d.H = BitConverter.ToInt32(file, 4); d.step = BitConverter.ToSingle(file, 8);
            float ox = BitConverter.ToSingle(file, 12), oy = BitConverter.ToSingle(file, 16); int n = d.W * d.H, at = 20;
            d.east0 = -ox * d.step; d.north0 = (oy - (d.H - 1)) * d.step; d.height = new float[n]; d.region = new byte[n];
            for (int j = 0; j < d.H; j++)
                for (int i = 0; i < d.W; i++) { int k = j * d.W + i, to = (d.H - 1 - j) * d.W + i; d.height[to] = BitConverter.ToSingle(file, at + k * 4); d.region[to] = file[at + n * 6 + k]; }
            foreach (var r in water["rivers"].Items) d.rivers.Add(Steps(r["points"], ox, oy, d.step, true));
            foreach (var r in water["lakes"].Items) d.lakes.Add(Steps(r["poly"], ox, oy, d.step, false));
            foreach (var r in roads["roads"].Items)
            {
                var p = r["points"].Items; var e = new float[p.Count]; var o = new float[p.Count]; var boat = new bool[p.Count];
                for (int i = 0; i < p.Count; i++) { e[i] = (float)p[i].Items[0].Number; o[i] = (float)p[i].Items[1].Number; }
                // A long stretch over water is a boat's way, and is drawn in dashes.
                for (int i = 0; i < p.Count; i++) { int b = i; while (b < p.Count && p[b].Items[3].Number > 0) b++; for (int k = i; k < b; k++) boat[k] = b - i > 20; i = Math.Max(i, b); }
                MapDraft.Smooth(e, 5); MapDraft.Smooth(o, 5);
                int from = 0; // each run of points that is drawn
                for (int i = 0; i <= e.Length; i++)
                {
                    if (i < e.Length && !(boat[i] && i % 10 >= 5)) continue;
                    Add(d.roads, e, o, from, i, false); from = i + 1;
                }
            }
            return d;
        }

        /// <summary>A line given in the painting's own steps.</summary>
        static MapDraft.Line Steps(JsonValue points, float ox, float oy, float step, bool width)
        {
            var p = points.Items; var l = new MapDraft.Line { e = new float[p.Count], n = new float[p.Count], half = width ? new float[p.Count] : null };
            for (int i = 0; i < p.Count; i++)
            {
                l.e[i] = ((float)p[i].Items[0].Number - ox) * step; l.n[i] = (oy - (float)p[i].Items[1].Number) * step;
                if (width) l.half[i] = Math.Max(5f, (float)p[i].Items[2].Number * step); // a brook narrower than the drawing can hold would come out as beads
            }
            return l;
        }

        static void Add(List<MapDraft.Line> to, float[] e, float[] n, int from, int until, bool path)
        {
            if (until - from < 2) return;
            var l = new MapDraft.Line { e = new float[until - from], n = new float[until - from], path = path };
            Array.Copy(e, from, l.e, 0, until - from); Array.Copy(n, from, l.n, 0, until - from); to.Add(l);
        }

        // A city's back lanes would only smudge a map of the world; its streets, and the ways to single places, are for seeing from near.
        static bool Smudge(string id) { return id.StartsWith("cityAlley") || id.StartsWith("cityLane") || id.StartsWith("cityCross"); }
        static bool Path(string id) { return id.StartsWith("place") || id.Contains("Street") || id.Contains("Trail") || id.StartsWith("city") || id.Contains("Path") || id.StartsWith("avenue"); }

        /// <summary>A built region's own roads (unity/out/, its roads.txt) in place of the rough ones over its ground.</summary>
        public static void Roads(MapDraft d, string[] file, int region)
        {
            Func<float, float, bool> mine = (e, n) =>
            {
                int i = (int)Math.Round((e - d.east0) / d.step), j = (int)Math.Round((n - d.north0) / d.step);
                return i >= 0 && j >= 0 && i < d.W && j < d.H && d.region[j * d.W + i] == region;
            };
            var kept = new List<MapDraft.Line>();
            foreach (var l in d.roads)
            {
                if (l.path) { kept.Add(l); continue; }
                int from = -1;
                for (int i = 0; i <= l.e.Length; i++)
                {
                    if (i < l.e.Length && !mine(l.e[i], l.n[i])) { if (from < 0) from = Math.Max(0, i - 1); continue; }
                    if (from >= 0) Add(kept, l.e, l.n, from, Math.Min(l.e.Length, i + 1), false);
                    from = -1;
                }
            }
            d.roads.Clear(); d.roads.AddRange(kept);
            foreach (var line in file)
            {
                int bar = line.IndexOf('|'); if (bar < 0) continue;
                string id = line.Substring(0, bar); var pts = line.Substring(bar + 1).Split(';'); if (Smudge(id) || pts.Length < 2) continue;
                var l = new MapDraft.Line { e = new float[pts.Length], n = new float[pts.Length], path = Path(id) };
                for (int i = 0; i < pts.Length; i++) { var q = pts[i].Split(','); l.e[i] = float.Parse(q[0], CultureInfo.InvariantCulture); l.n[i] = float.Parse(q[1], CultureInfo.InvariantCulture); }
                d.roads.Add(l);
            }
        }

        /// <summary>
        /// Scenery among a region's placed things: "a broken arch", or one of nineteen black needles. Nobody writes these on a
        /// map, and nobody wants to be told they have found one. The Foothills' own list was chosen by hand and stays as it is.
        /// </summary>
        public static bool Scenery(string id, string title, int same, string region)
        {
            if (region == "azureFoothills" || id == "arrival" || id.StartsWith("town:")) return false;
            return same > 1 || title.StartsWith("A ") || title.StartsWith("An ") || title.StartsWith("a ") || title.StartsWith("an ");
        }

        /// <summary>How often each name is used in one region.</summary>
        public static Dictionary<string, int> Count(IEnumerable<string> titles)
        {
            var count = new Dictionary<string, int>(); foreach (var t in titles) { int c; count.TryGetValue(t, out c); count[t] = c + 1; }
            return count;
        }

        /// <summary>What each of a region's named places is on the map, and whether it is kept quiet until found. `plan`: the region's own json.</summary>
        public static List<MapMark> Sort(List<MapMark> all, JsonValue plan)
        {
            var keeps = new Dictionary<string, string>(); var places = plan != null ? plan["places"] : null;
            if (places != null && places.Kind == JsonKind.Array) foreach (var p in places.Items) if (p["keeps"] != null && p["keeps"].AsString() != null) keeps[p["id"].AsString()] = p["keeps"].AsString();
            var list = new List<MapMark>(); var town = all.Find(m => m.id == "arrival"); var titles = new List<string>(); foreach (var m in all) titles.Add(m.title); var count = Count(titles);
            foreach (var m in all)
            {
                string k; keeps.TryGetValue(m.id, out k);
                if (m.id.StartsWith("town:"))
                {
                    if (town != null && (m.title == town.title || Math.Abs(m.east - town.east) + Math.Abs(m.north - town.north) < 60)) continue; // the town again, by its other name
                    m.kind = MarkKind.Village;
                }
                else if (m == town) m.kind = MarkKind.Town;
                else if (m.kind != MarkKind.Under && Scenery(m.id, m.title, count[m.title], m.region)) continue;
                else if (m.id.StartsWith("sect:")) m.kind = m.id == "sect:entrance" ? MarkKind.Sect : MarkKind.Hall;
                m.secret = k != null && (k.StartsWith("hp") || k.StartsWith("terror_")) || m.id.StartsWith("hermit") || m.id.StartsWith("bandits") || m.region == "azureFoothills" && (m.id == "den" || m.id == "sealedDoor" || m.id == "sect:abandoned");
                list.Add(m);
            }
            return list;
        }
    }
}
