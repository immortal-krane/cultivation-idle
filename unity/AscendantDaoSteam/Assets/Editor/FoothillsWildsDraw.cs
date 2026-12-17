// The wild land (FoothillsWilds.cs) into the always-loaded scene: the list the game draws real models from, a flat
// picture of every model from 24 sides, one mesh of pictures a tile, and the stone needles.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static Wilds PlaceWilds(Transform root)
        {
            if (woodAt == null) return null;
            string dir = Out + "Wilds/"; Directory.CreateDirectory(dir); AssetDatabase.Refresh();
            var go = new GameObject("Wilds"); go.SetActive(false); go.transform.SetParent(root, false);
            var w = go.AddComponent<Wilds>(); w.views = wildViews.ToArray();
            w.kinds = WildModels();
            var far = BakeWilds(w.kinds, dir);

            // The list, by 32 m squares.
            const float C = 32f;
            float x0 = X0 - WildRing - C, z0 = Z0 - WildRing - C; int cols = Mathf.CeilToInt((FW + 2 * WildRing) / C) + 3, rows = Mathf.CeilToInt((FH + 2 * WildRing) / C) + 3;
            var cells = new List<Wild>[cols * rows]; var tiles = new Dictionary<string, List<Wild>>(); var little = new HashSet<string>();
            foreach (var i in wilds)
            {
                int c = (int)((i.at.z - z0) / C) * cols + (int)((i.at.x - x0) / C); if (cells[c] == null) cells[c] = new List<Wild>();
                cells[c].Add(i);
                string t = (wildKinds[i.kind].small ? "Small " : "Trees ") + Mathf.FloorToInt(i.at.x / Size) + "_" + Mathf.FloorToInt(i.at.z / Size); List<Wild> l;
                if (!tiles.TryGetValue(t, out l)) tiles[t] = l = new List<Wild>();
                l.Add(i);
            }
            using (var b = new BinaryWriter(File.Create(dir + "Wilds.bytes")))
            {
                b.Write(cols); b.Write(rows); b.Write(x0); b.Write(z0); b.Write(C); b.Write(wilds.Count); int at = 0;
                foreach (var c in cells) { b.Write(at); at += c == null ? 0 : c.Count; }
                b.Write(at);
                foreach (var c in cells) if (c != null) foreach (var i in c) { b.Write(i.at.x); b.Write(i.at.y); b.Write(i.at.z); b.Write(i.height); b.Write(i.yaw); b.Write((byte)i.kind); }
            }
            AssetDatabase.ImportAsset(dir + "Wilds.bytes"); w.data = AssetDatabase.LoadAssetAtPath<TextAsset>(dir + "Wilds.bytes");

            // The pictures: four corners a plant, all at its foot; the shader spreads them.
            var small = new List<Renderer>(); var corner = new[] { new Vector2(-1, -1), new Vector2(-1, 1), new Vector2(1, 1), new Vector2(1, -1) };
            foreach (var kv in tiles)
            {
                var l = kv.Value; var v = new Vector3[l.Count * 4]; var u = new Vector4[v.Length]; var s = new Vector2[v.Length]; var tri = new int[l.Count * 6]; var bounds = new Bounds(l[0].at, Vector3.zero);
                for (int i = 0; i < l.Count; i++)
                {
                    float chance = Hash01(new Vector2(l[i].at.x, l[i].at.z), 77); bounds.Encapsulate(l[i].at); bounds.Encapsulate(l[i].at + Vector3.up * l[i].height);
                    for (int c = 0; c < 4; c++) { v[i * 4 + c] = l[i].at; u[i * 4 + c] = new Vector4(corner[c].x, corner[c].y, l[i].kind, l[i].yaw / 360f); s[i * 4 + c] = new Vector2(l[i].height, chance); }
                    int n = i * 4, q = i * 6; tri[q] = n; tri[q + 1] = n + 1; tri[q + 2] = n + 2; tri[q + 3] = n; tri[q + 4] = n + 2; tri[q + 5] = n + 3;
                }
                bounds.Expand(14f); bool isSmall = kv.Key.StartsWith("Small");
                var mesh = new Mesh { name = kv.Key, indexFormat = IndexFormat.UInt32 }; mesh.SetVertices(v); mesh.SetUVs(0, u); mesh.SetUVs(1, s); mesh.SetTriangles(tri, 0); mesh.bounds = bounds;
                AssetDatabase.CreateAsset(mesh, dir + kv.Key + ".asset");
                var o = new GameObject(kv.Key, typeof(MeshFilter), typeof(MeshRenderer)); o.transform.SetParent(go.transform, false); o.GetComponent<MeshFilter>().sharedMesh = mesh;
                var r = o.GetComponent<MeshRenderer>(); r.sharedMaterial = far; r.shadowCastingMode = isSmall ? ShadowCastingMode.Off : ShadowCastingMode.On; r.lightProbeUsage = LightProbeUsage.Off; r.reflectionProbeUsage = ReflectionProbeUsage.Off;
                if (isSmall) small.Add(r);
            }
            w.small = small.ToArray();

            var stone = new Material(Shader.Find("AscendantDao/Crag")) { name = "Crag", enableInstancing = true }; AssetDatabase.CreateAsset(stone, dir + "Crag.mat");
            var shapes = new Mesh[5]; for (int i = 0; i < 5; i++) { shapes[i] = SpireMesh(i); AssetDatabase.CreateAsset(shapes[i], dir + "Spire " + i + ".asset"); }
            var rocks = new GameObject("Spires").transform; rocks.SetParent(root, false);
            foreach (var s in spires)
            {
                var o = new GameObject("spire", typeof(MeshFilter), typeof(MeshRenderer), typeof(MeshCollider)); o.transform.SetParent(rocks, false);
                o.transform.SetPositionAndRotation(s.at, Quaternion.Euler(0, s.yaw, 0)); o.transform.localScale = new Vector3(s.r, s.h, s.r);
                o.GetComponent<MeshFilter>().sharedMesh = shapes[s.kind]; o.GetComponent<MeshCollider>().sharedMesh = shapes[s.kind]; o.GetComponent<MeshRenderer>().sharedMaterial = stone;
            }
            go.SetActive(true);
            return w;
        }

        /// <summary>The models as the game draws them: 1 m tall, standing on their own foot, ready to be drawn many at a time.</summary>
        static Wilds.Kind[] WildModels()
        {
            var kinds = new Wilds.Kind[wildKinds.Length];
            for (int k = 0; k < kinds.Length; k++)
            {
                var wk = wildKinds[k]; var m = PlantOf(wk.model);
                var kd = kinds[k] = new Wilds.Kind { name = wk.model, near = wk.near, far = wk.far, trunk = wk.trunk, stone = wk.stone, pieces = new Wilds.Piece[0], reach = 0.6f };
                if (m == null) continue;
                float s = 1f / Mathf.Max(0.01f, m.box.size.y), wide = Mathf.Max(Mathf.Max(Mathf.Abs(m.box.min.x), Mathf.Abs(m.box.max.x)), Mathf.Max(Mathf.Abs(m.box.min.z), Mathf.Abs(m.box.max.z))) * s;
                kd.reach = Mathf.Sqrt(0.25f + wide * wide) * 0.98f; kd.pieces = new Wilds.Piece[m.meshes.Count];
                var norm = Matrix4x4.TRS(new Vector3(0, -m.box.min.y * s, 0), Quaternion.identity, Vector3.one * s);
                for (int i = 0; i < kd.pieces.Length; i++)
                {
                    foreach (var mat in m.mats[i]) if (mat != null && !mat.enableInstancing) { mat.enableInstancing = true; EditorUtility.SetDirty(mat); }
                    kd.pieces[i] = new Wilds.Piece { mesh = m.meshes[i], mats = m.mats[i], place = norm * m.places[i].localToWorldMatrix };
                }
            }
            return kinds;
        }

        /// <summary>Each model drawn from 8 sides at 3 heights into one sheet of colour and one of surface directions.</summary>
        static Material BakeWilds(Wilds.Kind[] kinds, string dir)
        {
            const int Small = 128, Over = 3, Big = Small * Over; int rows = Mathf.CeilToInt(kinds.Length / 4f) * 3, wide = 32 * Small, high = rows * Small;
            var sheets = new[] { new Color[wide * high], new Color[wide * high] }; var bake = new Material(Shader.Find("Hidden/AscendantDao/WildBake"));
            var rts = new[] { new RenderTexture(Big, Big, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB), new RenderTexture(Big, Big, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear) };
            var read = new Texture2D(Big, Big, TextureFormat.RGBA32, false); float[] tilt = { 6f, 32f, 60f }; var was = RenderTexture.active;
            for (int k = 0; k < kinds.Length; k++)
                for (int row = 0; row < 3; row++)
                    for (int side = 0; side < 8; side++)
                    {
                        float ya = side * Mathf.PI / 4f, pi = tilt[row] * Mathf.Deg2Rad, half = kinds[k].reach; var mid = new Vector3(0, 0.5f, 0);
                        var back = new Vector3(Mathf.Sin(ya) * Mathf.Cos(pi), Mathf.Sin(pi), Mathf.Cos(ya) * Mathf.Cos(pi)); var right = Vector3.Cross(back, Vector3.up).normalized; var up = Vector3.Cross(right, back);
                        var eye = mid + back * half * 2f; var view = Matrix4x4.identity;
                        view.SetRow(0, new Vector4(right.x, right.y, right.z, -Vector3.Dot(right, eye))); view.SetRow(1, new Vector4(up.x, up.y, up.z, -Vector3.Dot(up, eye))); view.SetRow(2, new Vector4(back.x, back.y, back.z, -Vector3.Dot(back, eye)));
                        for (int pass = 0; pass < 2; pass++)
                        {
                            var cmd = new CommandBuffer(); cmd.SetRenderTarget(rts[pass]); cmd.ClearRenderTarget(true, true, Color.clear); cmd.SetViewProjectionMatrices(view, Matrix4x4.Ortho(-half, half, -half, half, 0.01f, half * 4f));
                            foreach (var pc in kinds[k].pieces)
                                for (int s = 0; s < pc.mats.Length; s++)
                                    if (pc.mats[s] != null) { var look = BakeLook(pc.mats[s]); look.SetVector("_Right", right); look.SetVector("_Up", up); look.SetVector("_Back", back); cmd.DrawMesh(pc.mesh, pc.place, bake, s, pass, look); }
                            Graphics.ExecuteCommandBuffer(cmd); cmd.Release();
                            RenderTexture.active = rts[pass]; read.ReadPixels(new Rect(0, 0, Big, Big), 0, 0);
                            Shrink(read.GetPixels32(), Big, Over, sheets[pass], wide, (k % 4 * 8 + side) * Small, (k / 4 * 3 + row) * Small, Small);
                        }
                    }
            RenderTexture.active = was; foreach (var r in rts) { r.Release(); Object.DestroyImmediate(r); }
            Object.DestroyImmediate(read); Object.DestroyImmediate(bake);
            var m = new Material(Shader.Find("AscendantDao/WildFar")) { name = "Wild far" }; m.SetFloat("_Rows", SheetRows(rows));
            m.SetTexture("_BaseMap", Sheet(sheets[0], wide, high, true, dir + "Pictures.asset")); m.SetTexture("_Normals", Sheet(sheets[1], wide, high, false, dir + "Directions.asset"));
            AssetDatabase.CreateAsset(m, dir + "Wild far.mat"); return m;
        }

        /// <summary>What the baking shader needs of a plant's own material.</summary>
        static MaterialPropertyBlock BakeLook(Material src)
        {
            string tn = src.HasProperty("baseColorTexture") ? "baseColorTexture" : "_BaseMap", cn = src.HasProperty("baseColorFactor") ? "baseColorFactor" : "_BaseColor";
            var tex = src.HasProperty(tn) ? src.GetTexture(tn) : null; var b = new MaterialPropertyBlock();
            Vector2 sc = tex != null ? src.GetTextureScale(tn) : Vector2.one, of = tex != null ? src.GetTextureOffset(tn) : Vector2.zero;
            b.SetTexture("_Tex", tex != null ? tex : Texture2D.whiteTexture); b.SetVector("_Tex_ST", new Vector4(sc.x, sc.y, of.x, of.y)); b.SetColor("_Tint", src.HasProperty(cn) ? src.GetColor(cn) : Color.white);
            bool cut = src.IsKeywordEnabled("_ALPHATEST_ON") || src.renderQueue >= 2450;
            b.SetFloat("_Cut", !cut ? -1f : src.HasProperty("alphaCutoff") ? src.GetFloat("alphaCutoff") : src.HasProperty("_Cutoff") ? src.GetFloat("_Cutoff") : 0.5f);
            return b;
        }

        /// <summary>One drawing, made smaller (so its edges are smooth) and put in its place on the sheet; its colour carried out past its outline, so smaller copies have no dark rim.</summary>
        static void Shrink(Color32[] px, int big, int over, Color[] sheet, int wide, int x0, int y0, int n)
        {
            var sum = Vector3.zero; int count = 0;
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float r = 0, g = 0, b = 0, a = 0;
                    for (int q = 0; q < over * over; q++) { var c = px[(y * over + q / over) * big + x * over + q % over]; if (c.a < 128) continue; r += c.r; g += c.g; b += c.b; a++; }
                    bool rim = x < 2 || y < 2 || x > n - 3 || y > n - 3; var o = Color.clear;
                    if (a > 0) { o = new Color(r / a / 255f, g / a / 255f, b / a / 255f, rim ? 0f : a / (over * over)); sum += new Vector3(o.r, o.g, o.b); count++; }
                    sheet[(y0 + y) * wide + x0 + x] = o;
                }
            if (count == 0) return;
            sum /= count;
            for (int y = 0; y < n; y++) for (int x = 0; x < n; x++) { int k = (y0 + y) * wide + x0 + x; if (sheet[k] == Color.clear) sheet[k] = new Color(sum.x, sum.y, sum.z, 0f); }
        }

        static Texture2D Sheet(Color[] px, int w, int h, bool colour, string path)
        {
            const int Mips = 5; var t = new Texture2D(w, SheetRows(h / PictureSide) * PictureSide, TextureFormat.RGBA32, Mips, !colour) { name = Path.GetFileNameWithoutExtension(path), wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 1 };
            Blank(t);
            for (int m = 0; m < Mips; m++)
            {
                // Smaller copies keep as much leaf as the large one: their cover is raised a little each time.
                var up = new Color[px.Length]; float k = 1f + 0.14f * m; for (int i = 0; i < px.Length; i++) { up[i] = px[i]; up[i].a = colour ? Mathf.Min(1f, px[i].a * k) : 1f; }
                t.SetPixels(0, 0, w, h, up, m); if (m == Mips - 1) break;
                int w2 = w / 2, h2 = h / 2; var next = new Color[w2 * h2];
                for (int y = 0; y < h2; y++)
                    for (int x = 0; x < w2; x++)
                    {
                        Color a = px[y * 2 * w + x * 2], b = px[y * 2 * w + x * 2 + 1], c = px[(y * 2 + 1) * w + x * 2], d = px[(y * 2 + 1) * w + x * 2 + 1]; float s = a.a + b.a + c.a + d.a;
                        var o = s > 0 ? (a * a.a + b * b.a + c * c.a + d * d.a) / s : (a + b + c + d) * 0.25f; o.a = s * 0.25f; next[y * w2 + x] = o;
                    }
                px = next; w = w2; h = h2;
            }
            t.Apply(false); if (colour) File.WriteAllBytes("../out/wild-pictures.png", t.EncodeToPNG());
            Press(t); t.Apply(false, true);
            AssetDatabase.CreateAsset(t, path); return t;
        }

        /// <summary>A weathered needle of rock, 1 m tall and about 1 m in radius at the foot: fluted, with ledges, leaning a little.</summary>
        static Mesh SpireMesh(int seed)
        {
            const int S = 18, H = 17; var rnd = new System.Random(900 + seed); var ring = new Vector3[(H + 1) * S];
            float lean = Rand(rnd, 0, 6.28f), bend = Rand(rnd, 0.05f, 0.3f); int lobes = rnd.Next(4, 7);
            for (int j = 0; j <= H; j++)
            {
                float v = j / (float)H, wide = Mathf.Lerp(1.12f, 0.3f, Mathf.Pow(v, 0.85f)) * (v > 0.9f ? 0.72f : 1f);
                wide *= 1f + 0.1f * Mathf.Sin(v * 21f + seed * 2f) * (1f - v);
                for (int i = 0; i < S; i++)
                {
                    float a = i * Mathf.PI * 2f / S, cx = Mathf.Cos(a), cz = Mathf.Sin(a);
                    float flute = 0.13f * Mathf.Sin(a * lobes + seed + v * 1.2f) + 0.34f * (Mathf.PerlinNoise(cx * 1.6f + 20 + seed * 7, cz * 1.6f + v * 3.4f + 9) - 0.5f);
                    float r = wide * (1f + flute), y = v + (j == 0 || j == H ? 0f : 0.02f * (Mathf.PerlinNoise(i * 0.7f, j * 1.3f + seed) - 0.5f)) + (v > 0.8f ? 0.07f * (Mathf.PerlinNoise(cx + 5, cz + 5 + seed) - 0.5f) : 0f);
                    ring[j * S + i] = new Vector3(cx * r + Mathf.Cos(lean) * bend * v * v, y, cz * r + Mathf.Sin(lean) * bend * v * v);
                }
            }
            var verts = new List<Vector3>(); var tris = new List<int>();
            System.Action<Vector3, Vector3, Vector3> face = (a, b, c) => { int n = verts.Count; verts.Add(a); verts.Add(b); verts.Add(c); tris.Add(n); tris.Add(n + 1); tris.Add(n + 2); };
            for (int j = 0; j < H; j++)
                for (int i = 0; i < S; i++)
                {
                    Vector3 a = ring[j * S + i], b = ring[j * S + (i + 1) % S], c = ring[(j + 1) * S + i], d = ring[(j + 1) * S + (i + 1) % S];
                    if ((i + j) % 2 == 0) { face(a, c, b); face(b, c, d); } else { face(a, c, d); face(a, d, b); }
                }
            var top = Vector3.zero; for (int i = 0; i < S; i++) top += ring[H * S + i] / S;
            top.y += 0.015f;
            for (int i = 0; i < S; i++) face(ring[H * S + i], top, ring[H * S + (i + 1) % S]);
            var m = new Mesh { name = "Spire " + seed }; m.SetVertices(verts); m.SetTriangles(tris, 0); m.RecalculateNormals(); m.RecalculateBounds(); return m;
        }
    }
}
