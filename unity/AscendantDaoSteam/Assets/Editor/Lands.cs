// Who owns which ground (docs/STEAM-WORLD-MASTERPLAN.md 2, "Borders"). The Mortal World is cut into tiles of
// 256 m. Every tile with land in it belongs to exactly one region: the Foothills have their square, and each
// other tile goes to the region most of its land lies in, so borders follow the painting and no tile is built
// twice or left out. Within `edgeKeep` metres of a border the ground keeps the rough world's shape, which is
// what lets two regions built apart meet without a step.
//
// Read from the rough world (Built/Rough/heights.bytes and roads.json, written by MortalWorld.cs).
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    /// <summary>The rough world's grid, and the tiles each region owns.</summary>
    public sealed class Lands
    {
        public const string Rough = "Assets/World/Built/Rough/";
        public const int Size = 256;

        public int W, H; public float step, ox, oy;
        public float[] height; public byte[] flags, rock, region;
        public string[] ids, names;
        readonly Dictionary<Vector2Int, int> owner = new Dictionary<Vector2Int, int>();

        static Lands loaded; static System.DateTime loadedAt;
        /// <summary>The world as last built; read again only when the rough world has been built anew.</summary>
        public static Lands World
        {
            get
            {
                string file = Rough + "heights.bytes";
                if (!File.Exists(file)) MortalWorld.Build();
                var at = File.GetLastWriteTime(file);
                if (loaded == null || at != loadedAt) { loaded = new Lands(file); loadedAt = at; }
                return loaded;
            }
        }

        Lands(string file)
        {
            using (var r = new BinaryReader(File.OpenRead(file)))
            {
                W = r.ReadInt32(); H = r.ReadInt32(); step = r.ReadSingle(); ox = r.ReadSingle(); oy = r.ReadSingle();
                int n = W * H;
                height = new float[n]; for (int k = 0; k < n; k++) height[k] = r.ReadSingle();
                flags = r.ReadBytes(n); rock = r.ReadBytes(n); region = r.ReadBytes(n);
            }
            var d = JsonValue.Parse(File.ReadAllText(MortalWorld.Data));
            ids = d["regions"].Items.Select(p => p["id"].AsString()).ToArray();
            names = d["regions"].Items.Select(p => p["name"].AsString()).ToArray();
            var box = d["foothillsBox"].Items.Select(v => (float)v.Number).ToArray();
            Share(box);
        }

        public int Index(string id) { int k = System.Array.IndexOf(ids, id); if (k < 0) throw new System.Exception("no region called " + id); return k; }

        /// <summary>The region a tile belongs to, or -1 for open sea and past the edge of the world.</summary>
        public int Owner(int a, int b) { return owner.TryGetValue(new Vector2Int(a, b), out int o) ? o : -1; }

        public List<Vector2Int> Tiles(int land) { return owner.Where(kv => kv.Value == land).Select(kv => kv.Key).OrderBy(t => t.y).ThenBy(t => t.x).ToList(); }

        void Share(float[] box)
        {
            int foothills = 0, per = Mathf.RoundToInt(Size / step);
            // Unity x runs west: tile (a, b) covers x from a * 256, which is map column ox - x / step.
            int aMin = Mathf.FloorToInt((ox - (W - 1)) * step / Size), aMax = Mathf.CeilToInt(ox * step / Size) - 1;
            int bMin = Mathf.FloorToInt(-oy * step / Size), bMax = Mathf.CeilToInt((H - 1 - oy) * step / Size) - 1;
            var count = new int[ids.Length];
            for (int b = bMin; b <= bMax; b++)
                for (int a = aMin; a <= aMax; a++)
                {
                    float east = -(a + 0.5f) * Size, north = -(b + 0.5f) * Size;
                    if (east > box[0] && east < box[1] && north < box[2] && north > -box[3]) { owner[new Vector2Int(a, b)] = foothills; continue; }
                    // A tile that runs past the edge of the map is left to the horizon.
                    if (a * Size < (ox - (W - 1)) * step || (a + 1) * Size > ox * step || b * Size < -oy * step || (b + 1) * Size > (H - 1 - oy) * step) continue;
                    System.Array.Clear(count, 0, count.Length); int land = 0;
                    int i1 = Mathf.RoundToInt(ox - a * Size / step), j0 = Mathf.RoundToInt(oy + b * Size / step);
                    for (int j = j0; j <= j0 + per; j++)
                        for (int i = i1 - per; i <= i1; i++)
                        {
                            int k = Mathf.Clamp(j, 0, H - 1) * W + Mathf.Clamp(i, 0, W - 1);
                            if (height[k] < 0f && (flags[k] & 3) == 0) continue;
                            land++; if (region[k] != foothills) count[region[k]]++;
                        }
                    if (land == 0) continue;
                    int best = -1; for (int r = 0; r < count.Length; r++) if (count[r] > 0 && (best < 0 || count[r] > count[best])) best = r;
                    if (best >= 0) owner[new Vector2Int(a, b)] = best; else lost.Add(new Vector2Int(a, b));
                }
            // Ground the painting gives the Foothills outside their square goes to the neighbour it touches.
            for (int turn = 0; turn < 8 && lost.Count > 0; turn++)
            {
                var given = new Dictionary<Vector2Int, int>();
                foreach (var t in lost)
                    foreach (var n in new[] { Vector2Int.left, Vector2Int.right, Vector2Int.up, Vector2Int.down })
                        if (owner.TryGetValue(t + n, out int o) && o != foothills) { given[t] = o; break; }
                foreach (var kv in given) { owner[kv.Key] = kv.Value; lost.Remove(kv.Key); }
            }
            // "seaSquares": [[a, b]] of a region's plan: open sea by the coarse map, but its shore runs out into it and was cut off straight there
            // (docs/world-plan/improve/tools/shore-cuts.mjs finds them). Only within the land's own rectangle, so its field stays the size it was.
            for (int r = 0; r < ids.Length; r++)
            {
                string plan = "Assets/World/Regions/" + ids[r] + ".json"; if (!File.Exists(plan)) continue; string text = File.ReadAllText(plan); if (!text.Contains("\"seaSquares\"")) continue; var own = Tiles(r); if (own.Count == 0) continue;
                foreach (var q in JsonValue.Parse(text)["seaSquares"].Items)
                {
                    var t = new Vector2Int((int)q.Items[0].Number, (int)q.Items[1].Number); if (owner.ContainsKey(t) || t.x < own.Min(o => o.x) || t.x > own.Max(o => o.x) || t.y < own.Min(o => o.y) || t.y > own.Max(o => o.y)) continue; owner[t] = r;
                }
            }
        }
        readonly List<Vector2Int> lost = new List<Vector2Int>();

        /// <summary>Each region's tiles, for the report.</summary>
        public string Report()
        {
            var sb = new System.Text.StringBuilder("Tiles of " + Size + " m each region owns:\n");
            for (int r = 0; r < ids.Length; r++)
            {
                var t = Tiles(r); if (t.Count == 0) { sb.Append("  " + names[r] + ": none\n"); continue; }
                int a0 = t.Min(q => q.x), a1 = t.Max(q => q.x), b0 = t.Min(q => q.y), b1 = t.Max(q => q.y);
                sb.Append("  " + names[r] + ": " + t.Count + " tiles, " + (a1 - a0 + 1) + " by " + (b1 - b0 + 1) + " across, " + (-(a1 + 1) * Size) + " to " + (-a0 * Size) + " east, " + (-(b1 + 1) * Size) + " to " + (-b0 * Size) + " north\n");
            }
            sb.Append("  in all " + owner.Count + (lost.Count > 0 ? "; nobody's: " + lost.Count : "") + "\n");
            return sb.ToString();
        }
    }
}
