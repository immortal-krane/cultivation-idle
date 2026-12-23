// Each land's own ore in its mine. The lands share one mine's shape (Underground.cs), made with the Foothills' copper, iron and jade
// in its walls: here every seam, and what lies in the carts, becomes an ore its land really gives (src/data/explore.ts), in the
// colours that ore has everywhere else (HandColours.cs). So that it is told from the rock by more than its colour, a seam lies in
// a bed of pale or dark stone, whichever stands out better from both (dark where the ore shines of itself), with a few faces that catch the light;
// what grows as crystals stands out in points. Nothing is built for it: it is done as the cavern comes in.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class MineOre
    {
        /// <summary>What a land's mine holds: the ore it is named for in the first gallery, another in the second, a third in the deep one.</summary>
        static readonly Dictionary<string, string[]> gives = new Dictionary<string, string[]>
        {
            { "azureFoothills", new[] { "mine_copper", "mine_iron", "mine_spirit_jade" } },
            { "redDust", new[] { "mine_cinnabar", "mine_iron", "mine_spirit_jade" } },
            { "emberWastes", new[] { "mine_scorch_iron", "mine_earth_marrow", "mine_black_iron" } },
            { "mirageSands", new[] { "mine_sun_gold", "mine_cinnabar", "mine_scorch_iron" } },
            { "frostpeak", new[] { "mine_frost_jade", "mine_thunder_crystal", "mine_eternal_frost_iron" } },
            { "cloudpiercer", new[] { "mine_starsilver_ore", "mine_eternal_frost_iron", "mine_thunder_crystal" } },
            { "leviathanCoast", new[] { "mine_dragonvein_jade", "mine_golden_essence", "mine_spirit_vein" } },
            // These three have a mine of their own shape, with one ore; the rest is for the shared one, until theirs is in the pack.
            { "kunlun", new[] { "mine_black_iron", "mine_violet_gold_ore", "mine_starsilver_ore" } },
            { "soulValley", new[] { "mine_spirit_jade", "mine_earth_marrow", "mine_spirit_jade" } },
            { "fallenBattlefield", new[] { "mine_black_iron", "mine_golden_essence", "mine_starfall_iron" } }
        };

        const string Pale = "#e2d6bd", Dark = "#26221f";
        const float Shine = 0.35f; // how much of its own light an ore that has any gives off
        const int Tris = 56, Corners = 30; // a lump of rock as the kit makes one (country.py _rock): seven sides, four rings and two tips. By its faces alone an old shield's rim would pass for one
        const float Near = 2.5f; // how far from where one stands to work a seam its lumps lie

        /// <summary>A cavern's mesh without its lumps of ore, and the lumps, in the cavern's own frame.</summary>
        sealed class Split { public Mesh rest; public readonly List<Vector3[]> lumps = new List<Vector3[]>(); }
        static readonly Dictionary<string, Split> splits = new Dictionary<string, Split>();

        /// <summary>The ore of a place in a cavern, by what the kit called its seam; null for what is no ore (Kunlun's quarry stone).</summary>
        static string Of(string[] own, RoomPlan.Place p)
        {
            if (p.act != "ore") return null;
            switch (p.look) { case "copper": return own[0]; case "iron": return own[1]; case "jade": return own[2]; case "blackIron": return "mine_black_iron"; default: return null; }
        }

        /// <summary>Whether a land's mine has seams to be made its own.</summary>
        public static bool Asked(RoomPlan plan, string land) { string[] own; return gives.TryGetValue(land, out own) && System.Array.Exists(plan.places, p => Of(own, p) != null); }

        /// <summary>Before the cavern is first hidden (RoomPlan.Show keeps a list of its parts). Says which ores are in it now, for the checks; nothing where none was found.</summary>
        public static string Dress(RoomPlan plan, string land, string cavern, Color wall, Color lamp)
        {
            if (!Asked(plan, land)) return "";
            var own = gives[land]; string first = null; foreach (var p in plan.places) if (first == null) first = Of(own, p);
            Split s = null; foreach (var f in plan.GetComponentsInChildren<MeshFilter>(true)) { s = Parted(plan, f, cavern); if (s != null) { f.sharedMesh = s.rest; break; } }
            if (s == null) return "";
            var inWall = new Dictionary<string, List<KeyValuePair<Vector3[], Vector3>>>(); // by ore: each lump, and the way into the wall behind it
            foreach (var lump in s.lumps)
            {
                var c = Middle(lump); string act = null; var into = Vector3.zero; float best = Near;
                foreach (var p in plan.places)
                {
                    string ore = Of(own, p); float up = c.y - p.at.y, far = new Vector2(c.x - p.at.x, c.z - p.at.z).magnitude;
                    if (ore != null && far < best && up > 0.4f && up < 2.7f) { best = far; act = ore; into = p.facing; }
                }
                if (act == null) act = first; // in a cart or a heap: what the mine is named for
                List<KeyValuePair<Vector3[], Vector3>> l; if (!inWall.TryGetValue(act, out l)) inWall[act] = l = new List<KeyValuePair<Vector3[], Vector3>>();
                l.Add(new KeyValuePair<Vector3[], Vector3>(lump, into));
            }
            var said = new List<string>(); var block = new MaterialPropertyBlock();
            foreach (var kv in inWall)
            {
                string act = kv.Key; var lumps = kv.Value; var c = HandColours.Of[act]; bool shines = c[3].Length > 0; string bed = shines ? Dark : Bed(c[2], wall, lamp);
                var go = new GameObject("Ore " + act); go.transform.SetParent(plan.transform, false);
                go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("ore " + cavern + " " + land + " " + act, h => Seam(h, lumps, c[0] == "crystal", HandMesh.Ink(c[2], shines ? 0.5f : 0f), HandMesh.Ink(bed)));
                var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                if (shines) { block.Clear(); block.SetColor(HandMesh.Glow, HandMesh.Ink(c[3]) * Shine); r.SetPropertyBlock(block); }
                said.Add(act.Substring(5).Replace('_', ' '));
            }
            return string.Join(", ", said.ToArray());
        }

        // ------------------------------------------------------------ telling the lumps from the rest

        /// <summary>The part of a cavern the lumps are in, taken apart once and kept; null when this mesh has none, or cannot be read.</summary>
        static Split Parted(RoomPlan plan, MeshFilter f, string cavern)
        {
            var mesh = f.sharedMesh; var r = f.GetComponent<MeshRenderer>(); if (mesh == null || r == null) return null;
            Split s; string key = cavern + "/" + f.name; if (splits.TryGetValue(key, out s) && s.rest != null) return s;
            if (!mesh.isReadable) return null;
            var at = mesh.vertices; var own = r.sharedMaterials; var to = plan.transform.worldToLocalMatrix * f.transform.localToWorldMatrix;
            for (int part = 0; part < mesh.subMeshCount && part < own.Length; part++)
            {
                if (own[part] == null || own[part].HasProperty("_Floor")) continue; // the loose rock lies in lumps too
                var tri = mesh.GetTriangles(part); var starts = Lumps(at, tri); if (starts.Count == 0) continue;
                s = new Split(); var rest = new List<int>(tri.Length); int next = 0;
                for (int i = 0; i < tri.Length; i += 3)
                {
                    if (next < starts.Count && i == starts[next] + Tris * 3) next++;
                    if (next >= starts.Count || i < starts[next]) { rest.Add(tri[i]); rest.Add(tri[i + 1]); rest.Add(tri[i + 2]); }
                }
                foreach (int from in starts) { var lump = new Vector3[Tris * 3]; for (int i = 0; i < lump.Length; i++) lump[i] = to.MultiplyPoint3x4(at[tri[from + i]]); s.lumps.Add(lump); }
                s.rest = Object.Instantiate(mesh); s.rest.name = mesh.name + " without its ore"; s.rest.SetTriangles(rest, part, false); s.rest.UploadMeshData(true);
                splits[key] = s; return s;
            }
            return null;
        }

        /// <summary>Where each lump begins among the corners: a piece that hangs together, of as many faces and corners as a lump has, one after another.</summary>
        static List<int> Lumps(Vector3[] at, int[] tri)
        {
            var root = new int[at.Length]; for (int i = 0; i < root.Length; i++) root[i] = i;
            var same = new Dictionary<Vector3, int>(tri.Length);
            for (int i = 0; i < tri.Length; i++) { int v = tri[i], o; if (same.TryGetValue(at[v], out o)) Join(root, v, o); else same[at[v]] = v; }
            for (int i = 0; i < tri.Length; i += 3) { Join(root, tri[i], tri[i + 1]); Join(root, tri[i + 1], tri[i + 2]); }
            var starts = new List<int>(); var corners = new HashSet<Vector3>(); int run = 0;
            for (int i = 0; i < tri.Length; i += 3)
            {
                bool last = i + 3 >= tri.Length || Root(root, tri[i + 3]) != Root(root, tri[i]); run++; for (int k = 0; k < 3; k++) corners.Add(at[tri[i + k]]);
                if (last) { if (run == Tris && corners.Count == Corners) starts.Add(i + 3 - Tris * 3); run = 0; corners.Clear(); }
            }
            return starts;
        }
        static int Root(int[] root, int a) { while (root[a] != a) { root[a] = root[root[a]]; a = root[a]; } return a; }
        static void Join(int[] root, int a, int b) { root[Root(root, a)] = Root(root, b); }

        static Vector3 Middle(Vector3[] lump) { var b = new Bounds(lump[0], Vector3.zero); foreach (var p in lump) b.Encapsulate(p); return b.center; }

        // ------------------------------------------------------------ what is put there instead

        static void Seam(HandMesh h, List<KeyValuePair<Vector3[], Vector3>> lumps, bool sharp, Color ore, Color bed)
        {
            var rnd = new System.Random(5); var light = Color.Lerp(ore, Color.white, 0.35f); light.a = ore.a;
            foreach (var one in lumps)
            {
                var lump = one.Key; var c = Middle(lump); var into = one.Value; bool set = into != Vector3.zero; float deep = 0f;
                foreach (var p in lump) deep = Mathf.Max(deep, set ? Mathf.Abs(Vector3.Dot(p - c, into)) : p.y - c.y);
                // The bed: the same lump wider and not so thick, so that it shows all round and the ore stands out of it.
                if (set) for (int i = 0; i < lump.Length; i += 3) h.Tri(Flat(lump[i], c, into), Flat(lump[i + 1], c, into), Flat(lump[i + 2], c, into), bed * (0.88f + 0.24f * (float)rnd.NextDouble()));
                for (int i = 0; i < lump.Length; i += 3)
                {
                    var shade = rnd.Next(7) == 0 ? light : ore * (0.88f + 0.24f * (float)rnd.NextDouble()); shade.a = ore.a;
                    h.Tri(lump[i], lump[i + 1], lump[i + 2], shade);
                }
                if (sharp) for (int k = 0; k < 3; k++) Point(h, rnd, c, set ? -into : Vector3.up, deep, ore, light);
            }
        }

        static Vector3 Flat(Vector3 p, Vector3 c, Vector3 into) { var q = p - c; float a = Vector3.Dot(q, into); return c + into * (a * 0.6f) + (q - into * a) * 1.65f; }

        /// <summary>A crystal standing out of a lump: five sides and a tip.</summary>
        static void Point(HandMesh h, System.Random rnd, Vector3 from, Vector3 way, float size, Color ore, Color light)
        {
            var lean = new Vector3((float)rnd.NextDouble() - 0.5f, (float)rnd.NextDouble() * 0.9f - 0.2f, (float)rnd.NextDouble() - 0.5f); var up = (way + lean * 1.1f).normalized;
            Vector3 u = Vector3.Cross(up, Mathf.Abs(up.y) < 0.9f ? Vector3.up : Vector3.right).normalized, v = Vector3.Cross(up, u); float r = size * 0.3f, tall = size * (1.15f + 0.45f * (float)rnd.NextDouble());
            for (int i = 0; i < 5; i++)
            {
                float s = i * Mathf.PI * 0.4f, t = s + Mathf.PI * 0.4f; Vector3 a = (u * Mathf.Cos(s) + v * Mathf.Sin(s)) * r, b = (u * Mathf.Cos(t) + v * Mathf.Sin(t)) * r; var side = i == 1 ? light : ore * (0.85f + 0.3f * (float)rnd.NextDouble()); side.a = ore.a;
                h.Quad(from + a, from + b, from + b + up * tall, from + a + up * tall, side); h.Tri(from + a + up * tall, from + b + up * tall, from + up * (tall + r * 1.5f), side);
            }
        }

        /// <summary>The stone a seam lies in, where the ore has no light of its own (that lies in the dark one): of the pale and the dark, the one that stands out more both from the ore and from the rock, by this mine's lamps.</summary>
        static string Bed(string ore, Color wall, Color lamp)
        {
            float o = Bright(HandMesh.Ink(ore), lamp), w = Bright(wall.linear, lamp), p = Bright(HandMesh.Ink(Pale), lamp), d = Bright(HandMesh.Ink(Dark), lamp);
            return Mathf.Min(Apart(p, o), Apart(p, w)) >= Mathf.Min(Apart(d, o), Apart(d, w)) ? Pale : Dark;
        }
        static float Bright(Color c, Color lamp) { lamp = lamp.linear; return 0.2126f * c.r * lamp.r + 0.7152f * c.g * lamp.g + 0.0722f * c.b * lamp.b; }
        static float Apart(float a, float b) { return (Mathf.Max(a, b) + 0.05f) / (Mathf.Min(a, b) + 0.05f); }
    }
}
