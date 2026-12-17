// The bridges from the kit (art/blender/steamkit/bridges.py). The layout finds where a road crosses water and lays a
// plain deck there (RiverBridge); a bridge whose model fits that line is drawn by the model instead, and the deck stays
// as what you stand on. The world build measures every bridge into bridges.json, which the kit build reads.
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class BridgePick { public BridgeRec b; public KitStreet.Variant v; public Vector2 c; }
        static readonly List<BridgePick> bridgePicks = new List<BridgePick>();

        static float ArchOf(float span) { return Mathf.Min(1.6f, span * 0.05f); }
        /// <summary>A bridge's model goes by its road, and by its region outside the Foothills (two regions may both have a "lakeRoad").</summary>
        static string BridgeName(Road r) { return Foothills ? "bridge_" + r.id : "bridge_" + Region + "_" + r.id; }
        static bool CityBridge(string road) { return road != null && (road.StartsWith("city") || road == "avenueEW" || road == "avenueNS"); }

        /// <summary>Records a crossing and lays its deck. A street that meets an avenue's bridge over the water climbs to it and stops at either side, so the two cross on one level.</summary>
        static int Crossing(Road r, int a, int b)
        {
            // A bank that curves under one corner of the road: a city bridge goes on until both its corners are over dry ground.
            if (CityBridge(r.id))
            {
                for (int k = 0; k < 4 && b < r.pts.Count - 2 && WetCorner(r, b); k++) b++;
                for (int k = 0; k < 4 && a > 1 && WetCorner(r, a); k++) a--;
            }
            Vector2 pa = r.pts[a], pb = r.pts[b]; float w = r.width + 1f, ya = r.prof[a], yb = r.prof[b];
            int ia = Mathf.Max(1, a - 1), ib = Mathf.Min(r.pts.Count - 2, b + 1);
            if (r.id.StartsWith("city"))
                foreach (var o in bridgeLog)
                {
                    Vector2 d = pb - pa, e = o.b - o.a; float den = d.x * e.y - d.y * e.x;
                    if (!CityBridge(o.road) || Mathf.Abs(den) < 0.7f * d.magnitude * e.magnitude) continue;
                    var f = o.a - pa; float t = (f.x * e.y - f.y * e.x) / den, s = (f.x * d.y - f.y * d.x) / den;
                    if (t <= 0.1f || t >= 0.9f || s <= 0.1f || s >= 0.9f) continue;
                    float yc = o.Deck(s), half = (o.width * 0.5f - 0.1f) / d.magnitude;
                    Lay(new BridgeRec { road = r.id, name = BridgeName(r) + "a", a = pa, b = pa + d * (t - half), ia = ia, ib = ib, width = w, ya = ya, yb = yc });
                    Lay(new BridgeRec { road = r.id, name = BridgeName(r) + "b", a = pa + d * (t + half), b = pb, ia = ia, ib = ib, width = w, ya = yc, yb = yb });
                    report.Add("  " + r.id + " meets the bridge on " + o.road + " at (" + (-(pa + d * t).x).ToString("0") + " E, " + (-(pa + d * t).y).ToString("0") + " N), height " + yc.ToString("0.0"));
                    DownTheMiddle(r, a, b); return 2;
                }
            Lay(new BridgeRec { road = r.id, name = BridgeName(r), a = pa, b = pb, ia = ia, ib = ib, width = w, ya = ya, yb = yb, rise = ArchOf(Vector2.Distance(pa, pb)) });
            DownTheMiddle(r, a, b); return 1;
        }

        /// <summary>Over a bridge the road runs straight down its middle, however it bent on its way to the water: its bed, and whoever follows it, stay between the rails.</summary>
        static void DownTheMiddle(Road r, int a, int b) { Vector2 pa = r.pts[a], pb = r.pts[b]; for (int i = a + 1; i < b; i++) r.pts[i] = Vector2.Lerp(pa, pb, (i - a) / (float)(b - a)); }

        static bool WetCorner(Road r, int i)
        {
            var d = (r.pts[i + 1] - r.pts[i - 1]).normalized; var side = new Vector2(-d.y, d.x) * (r.width * 0.5f);
            return WaterHere(r.pts[i].x + side.x, r.pts[i].y + side.y) || WaterHere(r.pts[i].x - side.x, r.pts[i].y - side.y);
        }

        static void Lay(BridgeRec b)
        {
            if (bridgeLog.Exists(o => o.name == b.name)) { int n = 2; while (bridgeLog.Exists(o => o.name == b.name + n)) n++; b.name += n; } // a road that crosses twice
            int from = beams.Count;
            RiverBridge(new Vector3(b.a.x, b.ya, b.a.y), new Vector3(b.b.x, b.yb, b.b.y), b.width, b.rise);
            for (int i = from; i < beams.Count; i++) beams[i].bridge = b.name;
            bridgeLog.Add(b);
        }

        /// <summary>A house or shop beside a bridge stands back from its rail, so nothing upstairs hangs over the deck: the side towards the bridge is drawn in.</summary>
        static void BackFromBridges()
        {
            const float room = 1.4f; int n = 0;
            foreach (var f in feet)
            {
                if (f.cat != "home" && f.cat != "shop" || !InCity(f.c)) continue;
                foreach (var b in bridgeLog)
                {
                    var d = b.b - b.a; float len = d.magnitude, t = Vector2.Dot(f.c - b.a, d) / (len * len);
                    if (!CityBridge(b.road) || t < 0f || t > 1f) continue;
                    var away = f.c - (b.a + d * t); float off = away.magnitude; if (off < 0.1f) continue; away /= off;
                    bool deep = Mathf.Abs(Vector2.Dot(Ax(f.yaw), away)) > 0.9f, wide = Mathf.Abs(Vector2.Dot(Az(f.yaw), away)) > 0.9f;
                    if (!deep && !wide) continue;
                    float size = deep ? f.d : f.w, cut = room - (off - size * 0.5f - b.width * 0.5f);
                    if (cut <= 0f || cut > 2f || size - cut < 5f) continue;
                    if (deep) f.d -= cut; else f.w -= cut;
                    f.c += away * (cut * 0.5f); n++;
                }
            }
            if (n > 0) report.Add("  " + n + " houses and shops drawn back from a bridge's rail");
        }

        /// <summary>Measures the bridges for the kit build, and gives each its model where one fits.</summary>
        static void BridgePicks()
        {
            bridgePicks.Clear();
            var ci = CultureInfo.InvariantCulture; var rows = new List<string>(); int plain = 0;
            string built = land.plan["bridges"] != null ? ", \"style\": \"" + land.plan["bridges"].AsString() + "\"" : "";
            foreach (var b in bridgeLog)
            {
                string style = b.width > 3f ? built : "";
                float span = Vector2.Distance(b.a, b.b), bed = float.MaxValue, water = float.MinValue;
                for (float s = 0; s <= span; s += 1f)
                {
                    var p = Vector2.Lerp(b.a, b.b, s / span); float wy = waterAt[Cell(p.x, p.y)];
                    bed = Mathf.Min(bed, Hat(p.x, p.y)); if (!float.IsNaN(wy)) water = Mathf.Max(water, wy);
                }
                if (water == float.MinValue) water = bed;
                rows.Add(string.Format(ci, " {{\"name\": \"{0}\", \"span\": {1:0.###}, \"width\": {2:0.###}, \"ya\": {3:0.###}, \"yb\": {4:0.###}, \"rise\": {5:0.###}, \"bed\": {6:0.#}, \"water\": {7:0.#}{8}}}", b.name, span, b.width, b.ya, b.yb, b.rise, bed, water, style));
                var v = kitVars.Find(x => x.name == b.name);
                bool fits = v != null && Mathf.Abs(v.w - span) < 0.1f && Mathf.Abs(v.d - b.width) < 0.05f && Mathf.Abs(v.eave - (b.yb - b.ya)) < 0.06f; // a bridge's eave: how much higher its second end is
                if (!fits) { plain++; report.Add("    " + b.name + (v == null ? ": no model" : ": its model no longer fits") + " (run art/blender/steamkit/build.py, then build the world again)"); continue; }
                bridgePicks.Add(new BridgePick { b = b, v = v, c = (b.a + b.b) * 0.5f });
                beams.RemoveAll(x => x.bridge == b.name && !x.deck);
                foreach (var x in beams) if (x.bridge == b.name) x.drawn = false;
            }
            KitList("bridges.json", "bridges", rows);
            report.Add("  bridges from the kit: " + bridgePicks.Count + (plain > 0 ? ", " + plain + " still plain" : ""));
        }

        /// <summary>Writes this region's long pieces for the kit build, and leaves every other region's as they were.</summary>
        static void KitList(string file, string key, List<string> rows)
        {
            string path = Path.GetFullPath(Path.Combine(Application.dataPath, "../../../art/blender/steamkit/" + file)); if (!Directory.Exists(Path.GetDirectoryName(path))) return;
            var all = new List<string>(); string mine = "\"region\": \"" + Region + "\"", was = File.Exists(path) ? File.ReadAllText(path) : "";
            foreach (var line in was.Split('\n')) { var l = line.Trim().TrimEnd(','); if (l.StartsWith("{\"name\"") && !l.Contains(mine)) all.Add(" " + l); }
            foreach (var r in rows) all.Add(r.TrimEnd('}') + ", " + mine + "}");
            string json = "{\"" + key + "\": [\n" + string.Join(",\n", all.ToArray()) + "\n]}\n";
            if (was != json) File.WriteAllText(path, json);
        }

        static void BridgeTile(int a, int b)
        {
            GameObject root = null;
            foreach (var p in bridgePicks)
            {
                if (!InTile(p.c, a, b)) continue;
                if (root == null) { root = new GameObject("Kit bridges"); root.isStatic = true; }
                // The model's first end (Blender -x) is Unity +x.
                var d = p.b.a - p.b.b; float yaw = Mathf.Atan2(-d.y, d.x) * Mathf.Rad2Deg;
                var go = KitStreet.Place(root.transform, p.v, kitMat, new Vector3(p.c.x, (p.b.ya + p.b.yb) * 0.5f, p.c.y), yaw, false);
                CameraShape(go.transform, p.v);
            }
        }
    }
}
