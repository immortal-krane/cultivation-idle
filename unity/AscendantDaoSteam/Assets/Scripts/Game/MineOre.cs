// Each land's own ore in its mine. The lands share one mine's shape (Underground.cs), made with the Foothills' copper, iron and jade
// in its walls: here every seam, and what lies in the carts, becomes an ore its land really gives (src/data/explore.ts), in the
// colours that ore has everywhere else (HandColours.cs). So that it is told from the rock by more than its colour, a seam lies in
// a bed of pale or dark stone, whichever stands out better from both (dark where the ore shines of itself), with a few faces that catch the light;
// what grows as crystals stands out in points. The bed lies on the face of the rock and follows it, the lumps are let into it, and a dark line
// runs where they come out, as the ink itself draws none for so small a step. Nothing is built for it: it is done as the cavern comes in.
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
        const float Back = 0.13f, BackSharp = 0.26f; // how far a worked seam's lumps stand back into the rock, and those that grow in points (SeamNode.cs)
        const float Near = 2.5f; // how far from where one stands to work a seam its lumps lie

        /// <summary>A cavern's mesh without its lumps of ore, and the lumps, in the cavern's own frame.</summary>
        sealed class Split { public Mesh rest; public readonly List<Vector3[]> lumps = new List<Vector3[]>(); public Face[] faces; }
        static readonly Dictionary<string, Split> splits = new Dictionary<string, Split>();

        const string Line = "#0b0d0e"; // the ink's own colour
        const int Sides = 14, Steps = 10; // how finely a lump's edge is felt out

        /// <summary>The ore of a place in a cavern, by what the kit called its seam; null for what is no ore (Kunlun's quarry stone).</summary>
        static string Of(string[] own, RoomPlan.Place p)
        {
            if (p.act != "ore") return null;
            switch (p.look) { case "copper": return own[0]; case "iron": return own[1]; case "jade": return own[2]; case "blackIron": return "mine_black_iron"; default: return null; }
        }

        /// <summary>The ore of a place in a land's mine, or null (Underground.Ore).</summary>
        public static string At(string land, RoomPlan.Place p) { string[] own; return gives.TryGetValue(land, out own) ? Of(own, p) : null; }

        /// <summary>Whether a land's mine has seams to be made its own.</summary>
        public static bool Asked(RoomPlan plan, string land) { string[] own; return gives.TryGetValue(land, out own) && System.Array.Exists(plan.places, p => Of(own, p) != null); }

        /// <summary>Before the cavern is first hidden (RoomPlan.Show keeps a list of its parts). Says which ores are in it now, for the checks; nothing where none was found.</summary>
        public static string Dress(RoomPlan plan, string land, string cavern, Color wall, Color lamp)
        {
            if (!Asked(plan, land)) return "";
            var own = gives[land]; string first = null; foreach (var p in plan.places) if (first == null) first = Of(own, p);
            Split s = null; foreach (var f in plan.GetComponentsInChildren<MeshFilter>(true)) { s = Parted(plan, f, cavern); if (s != null) { f.sharedMesh = s.rest; break; } }
            if (s == null) return "";
            var inWall = new Dictionary<string, List<KeyValuePair<Vector3[], int>>>(); // by ore: each lump, and which place's seam it is in (-1: none)
            foreach (var lump in s.lumps)
            {
                var c = Middle(lump); string act = null; int seam = -1; float best = Near;
                for (int i = 0; i < plan.places.Length; i++)
                {
                    var p = plan.places[i]; string ore = Of(own, p); float up = c.y - p.at.y, far = new Vector2(c.x - p.at.x, c.z - p.at.z).magnitude;
                    if (ore != null && far < best && up > 0.4f && up < 2.7f) { best = far; act = ore; seam = i; }
                }
                if (act == null) act = first; // in a cart or a heap: what the mine is named for
                List<KeyValuePair<Vector3[], int>> l; if (!inWall.TryGetValue(act, out l)) inWall[act] = l = new List<KeyValuePair<Vector3[], int>>();
                l.Add(new KeyValuePair<Vector3[], int>(lump, seam));
            }
            var said = new List<string>(); var block = new MaterialPropertyBlock();
            foreach (var kv in inWall)
            {
                string act = kv.Key; var lumps = kv.Value; var c = HandColours.Of[act]; bool shines = c[3].Length > 0; string bed = shines ? Dark : Bed(c[2], wall, lamp);
                // In parts, all made in one go: what stays in the wall and in the carts, and for each seam its lumps, which stand back once it has been worked.
                HandMesh[] made = null; bool sharp = c[0] == "crystal"; int count = plan.places.Length;
                System.Func<int, HandMesh> part = n => { if (made == null) { made = new HandMesh[count + 1]; for (int i = 0; i <= count; i++) made[i] = new HandMesh(); Seam(made, lumps, s.faces, wall.linear, sharp, HandMesh.Ink(c[2], shines ? 0.5f : 0f), HandMesh.Ink(bed)); } return made[n]; };
                for (int n = 0; n <= count; n++)
                {
                    int one = n; if (n > 0 && !lumps.Exists(l => l.Value == one - 1)) continue; string which = act + (n > 0 ? " " + (n - 1) : "");
                    var go = new GameObject("Ore " + which); go.transform.SetParent(plan.transform, false);
                    go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("ore " + cavern + " " + land + " " + which, h => h.Add(part(one)));
                    var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                    if (shines) { block.Clear(); block.SetColor(HandMesh.Glow, HandMesh.Ink(c[3]) * Shine); r.SetPropertyBlock(block); }
                    if (n > 0) SeamNode.On(go, plan, plan.places[n - 1], sharp ? BackSharp : Back);
                }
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
                s.faces = Faces(plan, mesh, at, own, to); splits[key] = s; return s;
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

        /// <summary>The first of `to` takes the beds, the lines and what lies loose; each of the others the lumps of the seam of the place before it by number.</summary>
        static void Seam(HandMesh[] to, List<KeyValuePair<Vector3[], int>> lumps, Face[] faces, Color wall, bool sharp, Color ore, Color bed)
        {
            var h = to[0]; var rnd = new System.Random(5); var light = Color.Lerp(ore, Color.white, 0.35f); light.a = ore.a; int nth = 0; var under = Color.Lerp(bed, wall, 0.2f); under.a = bed.a;
            foreach (var one in lumps)
            {
                var own = to[one.Value + 1]; var lump = one.Key; var c = Middle(lump); var face = one.Value < 0 ? null : faces[one.Value]; bool set = face != null; var into = set ? face.into : Vector3.zero; float deep = 0f;
                foreach (var p in lump) deep = Mathf.Max(deep, set ? Mathf.Abs(Vector3.Dot(p - c, into)) : p.y - c.y);
                bool bare = set; if (set) { nth++; var held = Let(h, rnd, face, lump, c, deep, nth, under); if (held != null) { lump = held; c = Middle(lump); bare = false; } }
                // Where no rock was found behind it, the bed is the same lump wider and not so thick.
                if (bare) for (int i = 0; i < lump.Length; i += 3) h.Tri(Flat(lump[i], c, into), Flat(lump[i + 1], c, into), Flat(lump[i + 2], c, into), bed * (0.88f + 0.24f * (float)rnd.NextDouble()));
                for (int i = 0; i < lump.Length; i += 3)
                {
                    var shade = rnd.Next(7) == 0 ? light : ore * (0.88f + 0.24f * (float)rnd.NextDouble()); shade.a = ore.a;
                    own.Tri(lump[i], lump[i + 1], lump[i + 2], shade);
                }
                if (sharp) for (int k = 0; k < 3; k++) Point(own, rnd, c, set ? -into : Vector3.up, deep, ore, light);
            }
        }

        /// <summary>A lump let into the rock so far that only its face stands out, with its bed and its line laid on the rock round it; null where there is no rock.</summary>
        static Vector3[] Let(HandMesh h, System.Random rnd, Face face, Vector3[] lump, Vector3 c, float deep, int nth, Color bed)
        {
            var m = face.Seen(c); float mid; if (!face.Far(m.x, m.y, out mid)) return null;
            float wide = 0f; for (int i = 0; i < lump.Length; i++) { var q = seen[i] = face.Seen(lump[i]); float x = q.x - m.x, y = q.y - m.y; wide = Mathf.Max(wide, x * x + y * y); }
            wide = Mathf.Sqrt(wide);
            float stands = mid - m.z + deep, sink = Mathf.Max(0f, stands - (0.08f + 0.35f * wide)); var now = new Vector3[lump.Length];
            for (int i = 0; i < now.Length; i++) { now[i] = lump[i] + face.into * sink; seen[i].z += sink; }
            if (stands < 0.03f) return now;
            // How far out, each way, it still stands before the rock: from outside in, the first that does.
            float most = 0f;
            for (int i = 0; i < Sides; i++)
            {
                float s = i * Mathf.PI * 2f / Sides, cos = Mathf.Cos(s), sin = Mathf.Sin(s); reach[i] = 0f;
                for (int k = Steps; k > 0; k--)
                {
                    float r = wide * k / Steps, x = m.x + cos * r, y = m.y + sin * r, rock, ore = Front(lump.Length, x, y); if (ore == float.MaxValue) continue;
                    if (!face.Far(x, y, out rock)) rock = mid; if (ore < rock - 0.022f) { reach[i] = r; most = Mathf.Max(most, r); break; }
                }
            }
            if (most == 0f) return now;
            Round(h, rnd, face, m, mid, 0.008f + nth % 32 * 0.0003f, bed); // a hair apart, so that two that meet do not flicker, and all of them under the lines
            return now;
        }
        static readonly Vector3[] seen = new Vector3[Tris * 3]; static readonly float[] reach = new float[Sides]; // the lump in hand, as its face sees it

        /// <summary>How far in the front of the lump in hand lies at a spot; MaxValue beside it.</summary>
        static float Front(int count, float x, float y)
        {
            float best = float.MaxValue;
            for (int i = 0; i < count; i += 3)
            {
                float ax = seen[i].x, ay = seen[i].y, bx = seen[i + 1].x - ax, by = seen[i + 1].y - ay, cx = seen[i + 2].x - ax, cy = seen[i + 2].y - ay, d = bx * cy - by * cx; if (d < 1e-9f && d > -1e-9f) continue;
                float px = x - ax, py = y - ay, g = (px * cy - py * cx) / d; if (g < 0f || g > 1f) continue; float e = (bx * py - by * px) / d; if (e < 0f || g + e > 1f) continue;
                float z = seen[i].z + g * (seen[i + 1].z - seen[i].z) + e * (seen[i + 2].z - seen[i].z); if (z < best) best = z;
            }
            return best;
        }

        /// <summary>What lies on the rock round the lump in hand, following it: the dark line, and from its edge on the bed, whose own edge is turned into the rock.</summary>
        static void Round(HandMesh h, System.Random rnd, Face face, Vector3 m, float mid, float lift, Color bed)
        {
            const float Top = 0.02f; // the lines, over every bed; one ink, so where two meet nothing shows
            for (int i = 0; i < Sides; i++)
            {
                float s = i * Mathf.PI * 2f / Sides, cos = Mathf.Cos(s), sin = Mathf.Sin(s), edge = reach[i] + 0.02f, far = (reach[i] * 1.2f + 0.05f) * (0.84f + 0.32f * (float)rnd.NextDouble());
                for (int k = 0; k < Rings; k++)
                {
                    float r = k == 0 ? edge * 0.5f : k < 3 ? edge : k == 3 ? (edge + far) * 0.5f : k == 4 ? far : far * 1.1f, x = m.x + cos * r, y = m.y + sin * r, f; if (!face.Far(x, y, out f)) f = mid;
                    ring[k, i] = face.There(x, y, Mathf.Clamp(f, mid - 0.3f, mid + 0.3f) - (k < 2 ? Top : lift) + (k == 5 ? 0.03f : 0f));
                }
            }
            var top = face.There(m.x, m.y, mid - Top); var ink = HandMesh.Ink(Line);
            for (int i = 0; i < Sides; i++)
            {
                int n = (i + 1) % Sides; var shade = bed * (0.94f + 0.12f * (float)rnd.NextDouble()); shade.a = bed.a;
                h.Tri(top, ring[0, i], ring[0, n], ink); h.Quad(ring[0, i], ring[1, i], ring[1, n], ring[0, n], ink);
                for (int k = 2; k < Rings - 1; k++) h.Quad(ring[k, i], ring[k + 1, i], ring[k + 1, n], ring[k, n], shade);
            }
        }
        const int Rings = 6; static readonly Vector3[,] ring = new Vector3[Rings, Sides];

        // ------------------------------------------------------------ the face of the rock

        /// <summary>The rock before each place one works at, by the place's number; null for the others. Felt out once for each cavern and kept with it.</summary>
        static Face[] Faces(RoomPlan plan, Mesh mesh, Vector3[] at, Material[] own, Matrix4x4 to)
        {
            var faces = new Face[plan.places.Length]; var back = to.inverse; float size = to.MultiplyVector(Vector3.right).magnitude;
            for (int i = 0; i < faces.Length; i++) if (plan.places[i].act == "ore") faces[i] = new Face(plan.places[i].at, plan.places[i].facing, back, size);
            for (int part = 0; part < mesh.subMeshCount && part < own.Length; part++)
            {
                if (own[part] == null || !own[part].HasProperty("_Floor") || own[part].GetFloat("_Floor") > 0.5f) continue; // the walls alone
                var tri = mesh.GetTriangles(part); foreach (var face in faces) if (face != null) face.Take(at, tri, to);
            }
            return faces;
        }

        /// <summary>How far in the rock lies before one who works a seam, on a net of small squares: right, up and in are x, y and z from where they stand.</summary>
        sealed class Face
        {
            const float Cell = 0.05f, Half = 3.4f, Low = -0.5f, High = 3.9f, Before = -0.3f, Behind = 3f; // to either side, down, up, and how far before and behind them rock counts
            const int Wide = 136, Tall = 88;
            public readonly Vector3 into; readonly Vector3 at, u, v, near; readonly float round; readonly float[] far = new float[Wide * Tall];

            public Face(Vector3 at, Vector3 facing, Matrix4x4 back, float size)
            {
                this.at = at; into = facing.normalized; u = Vector3.Cross(Vector3.up, into).normalized; v = Vector3.Cross(into, u);
                near = back.MultiplyPoint3x4(at + Vector3.up * 1.7f + into); round = 4.6f / Mathf.Max(1e-4f, size); round *= round;
                for (int i = 0; i < far.Length; i++) far[i] = float.MaxValue;
            }

            public Vector3 Seen(Vector3 p) { float x = p.x - at.x, y = p.y - at.y, z = p.z - at.z; return new Vector3(x * u.x + y * u.y + z * u.z, x * v.x + y * v.y + z * v.z, x * into.x + y * into.y + z * into.z); }
            public Vector3 There(float x, float y, float z) { return new Vector3(at.x + u.x * x + v.x * y + into.x * z, at.y + u.y * x + v.y * y + into.y * z, at.z + u.z * x + v.z * y + into.z * z); }

            /// <summary>The rock of one part of the cavern, laid over what is known: the nearest counts.</summary>
            public void Take(Vector3[] all, int[] tri, Matrix4x4 to)
            {
                for (int i = 0; i < tri.Length; i += 3)
                {
                    var p = all[tri[i]]; float x = p.x - near.x, y = p.y - near.y, z = p.z - near.z; if (x * x + y * y + z * z > round) continue;
                    Vector3 a = Seen(to.MultiplyPoint3x4(p)), b = Seen(to.MultiplyPoint3x4(all[tri[i + 1]])), c = Seen(to.MultiplyPoint3x4(all[tri[i + 2]]));
                    if (a.z < Before && b.z < Before && c.z < Before || a.z > Behind && b.z > Behind && c.z > Behind) continue;
                    // In squares; each is asked at its middle.
                    float ax = (a.x + Half) / Cell - 0.5f, ay = (a.y - Low) / Cell - 0.5f, bx = (b.x + Half) / Cell - 0.5f - ax, by = (b.y - Low) / Cell - 0.5f - ay, cx = (c.x + Half) / Cell - 0.5f - ax, cy = (c.y - Low) / Cell - 0.5f - ay, d = bx * cy - by * cx; if (d < 1e-6f && d > -1e-6f) continue;
                    int x0 = Mathf.Max(0, Mathf.CeilToInt(ax + Mathf.Min(0f, Mathf.Min(bx, cx)))), x1 = Mathf.Min(Wide - 1, Mathf.FloorToInt(ax + Mathf.Max(0f, Mathf.Max(bx, cx))));
                    int y0 = Mathf.Max(0, Mathf.CeilToInt(ay + Mathf.Min(0f, Mathf.Min(by, cy)))), y1 = Mathf.Min(Tall - 1, Mathf.FloorToInt(ay + Mathf.Max(0f, Mathf.Max(by, cy))));
                    float gx = cy / d, gy = -cx / d, ex = -by / d, ey = bx / d, bz = b.z - a.z, cz = c.z - a.z;
                    for (int j = y0; j <= y1; j++) for (int k = x0; k <= x1; k++)
                        {
                            float px = k - ax, py = j - ay, g = px * gx + py * gy, e = px * ex + py * ey; if (g < -1e-4f || e < -1e-4f || g + e > 1.0001f) continue;
                            float deep = a.z + g * bz + e * cz; int n = j * Wide + k; if (deep > Before && deep < Behind && deep < far[n]) far[n] = deep;
                        }
                }
            }

            /// <summary>How far in the rock lies at a spot, between the four squares round it; not where one of them met none.</summary>
            public bool Far(float x, float y, out float deep)
            {
                x = (x + Half) / Cell - 0.5f; y = (y - Low) / Cell - 0.5f; deep = 0f; if (x < 0f || y < 0f || x >= Wide - 1 || y >= Tall - 1) return false;
                int i = (int)x, j = (int)y, n = j * Wide + i; x -= i; y -= j; float a = far[n], b = far[n + 1], c = far[n + Wide], d = far[n + Wide + 1];
                if (a == float.MaxValue || b == float.MaxValue || c == float.MaxValue || d == float.MaxValue) return false;
                deep = (a * (1f - x) + b * x) * (1f - y) + (c * (1f - x) + d * x) * y; return true;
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
