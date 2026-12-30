// The colours of a region's ground, rock and water, and of its air, out of its own plan (Assets/World/Regions/<region>.json):
//
//   "look" { grass, earth, rock, water (hex), blades (how much grass stands, 1 the Foothills'),
//            snow (the height in metres it begins to lie at), haze (hex), hazeBy (how much of it), near, far (how the haze's distances change, 1 the Foothills') }
//
// Painted as pictures of the whole world, 16 m a point, and softened over about 60 m, so where two regions meet one colour
// turns into the other under your feet. The near ground, the far land and the water all read the same pictures.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static readonly string[] TintNames = { "grass", "earth", "rock", "water", "snow" };
        static Vector4[][] tints; // one for each name: linear colour and how much, the rough world's grid, north first

        static Color Hex(string hex) { Color c; ColorUtility.TryParseHtmlString("#" + hex, out c); return c; }

        static void PaintTints()
        {
            var w = Lands.World; int n = w.W * w.H; tints = new Vector4[TintNames.Length][]; for (int t = 0; t < tints.Length; t++) tints[t] = new Vector4[n];
            var looks = new Vector4[w.ids.Length][]; var over = new List<Patch>[w.ids.Length];
            for (int i = 0; i < w.ids.Length; i++)
            {
                string file = "Assets/World/Regions/" + w.ids[i] + ".json"; if (!System.IO.File.Exists(file)) continue;
                var look = JsonValue.Parse(System.IO.File.ReadAllText(file))["look"]; if (look == null || look["grass"] == null) continue;
                looks[i] = new Vector4[TintNames.Length]; over[i] = ReadPatches(look); // LandPatches.cs
                for (int t = 0; t < TintNames.Length; t++) { var h = look[TintNames[t]]; if (h == null) continue; if (t == 4) { looks[i][t] = new Vector4((float)h.Number / 512f, 0, 0, 1); continue; } var c = Hex(h.AsString()).linear; looks[i][t] = new Vector4(c.r, c.g, c.b, 1); }
            }
            for (int j = 0; j < w.H; j++)
                for (int i = 0; i < w.W; i++)
                {
                    // Where two lands meet along a whole row of tiles, the line between their colours wanders up to about 100 m
                    // either side of it, so from the air it is not drawn with a ruler.
                    float wi = i + (Mathf.PerlinNoise(i * 0.04f + 17.3f, j * 0.04f) - 0.5f) * 12f, wj = j + (Mathf.PerlinNoise(i * 0.04f, j * 0.04f + 41.7f) - 0.5f) * 12f;
                    int k = j * w.W + i, land = w.Owner(Mathf.FloorToInt((w.ox - wi) * w.step / Size), Mathf.FloorToInt((wj - w.oy) * w.step / Size)); if (land < 0) land = w.Owner(Mathf.FloorToInt((w.ox - i) * w.step / Size), Mathf.FloorToInt((j - w.oy) * w.step / Size)); if (land < 0) land = w.region[k];
                    if (land < looks.Length && looks[land] != null) for (int t = 0; t < tints.Length; t++) tints[t][k] = Patched(looks[land][t], over[land], t, new Vector2((i - w.ox) * w.step, (w.oy - j) * w.step));
                }
            EaseBorders(w, looks, over); // LandBorder.cs: only for lands whose plans ask
            foreach (var t in tints) for (int pass = 0; pass < 2; pass++) { Soften(t, w.W, w.H, 1, w.W, 2); Soften(t, w.H, w.W, w.W, 1, 2); }
            PaintSands(looks);
            for (int t = 0; t < tints.Length; t++) for (int k = 0; k < n; k++) { var v = tints[t][k]; if (v.w > 0.0001f) tints[t][k] = new Vector4(v.x / v.w, v.y / v.w, v.z / v.w, v.w); }
        }

        /// <summary>Every point the mean of its neighbours along one way.</summary>
        static void Soften(Vector4[] v, int length, int lines, int next, int line, int r)
        {
            var was = new Vector4[length];
            for (int l = 0; l < lines; l++)
            {
                for (int i = 0; i < length; i++) was[i] = v[l * line + i * next];
                var sum = Vector4.zero; for (int i = -r; i <= r; i++) sum += was[Mathf.Clamp(i, 0, length - 1)];
                for (int i = 0; i < length; i++) { v[l * line + i * next] = sum / (2 * r + 1); sum += was[Mathf.Min(length - 1, i + r + 1)] - was[Mathf.Max(0, i - r)]; }
            }
        }

        /// <summary>A shared colour as it looks at a place: turned toward what the region there lends it.</summary>
        static Color Lent(int what, Color shared, float x, float z, float bright = 1f)
        {
            if (tints == null) PaintTints(); var w = Lands.World;
            float i = Mathf.Clamp(w.ox - x / w.step, 0, w.W - 1.001f), j = Mathf.Clamp(w.oy + z / w.step, 0, w.H - 1.001f); int a = (int)i, b = (int)j, k = b * w.W + a; float u = i - a, v = j - b;
            var t = Vector4.Lerp(Vector4.Lerp(tints[what][k], tints[what][k + 1], u), Vector4.Lerp(tints[what][k + w.W], tints[what][k + w.W + 1], u), v); if (t.w < 0.004f) return shared;
            var c = Color.Lerp(shared.linear, new Color(Mathf.Min(1, t.x * bright), Mathf.Min(1, t.y * bright), Mathf.Min(1, t.z * bright)), t.w).gamma; c.a = shared.a; return c;
        }

        /// <summary>The pictures, and what hands them to the shaders, in the world's own scene.</summary>
        static void PutTints(Transform root)
        {
            PaintTints(); var w = Lands.World; var made = new Texture2D[tints.Length];
            for (int t = 0; t < tints.Length; t++)
            {
                // Unity's x runs west, the map's columns east: each row is written backwards.
                var tex = new Texture2D(w.W, w.H, TextureFormat.RGBA32, false, t == 4) { name = "Land " + TintNames[t], wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear }; var px = new Color[w.W * w.H];
                for (int j = 0; j < w.H; j++) for (int i = 0; i < w.W; i++) { var v = tints[t][j * w.W + (w.W - 1 - i)]; var c = t == 4 ? new Color(v.x, 0, 0) : new Color(v.x, v.y, v.z).gamma; c.a = v.w; px[j * w.W + i] = c; }
                tex.SetPixels(px); tex.Apply(false, t != 4); AssetDatabase.CreateAsset(tex, WorldDir + "Land " + TintNames[t] + ".asset"); made[t] = tex;
            }
            var go = new GameObject("Land colours"); go.transform.SetParent(root, false); go.SetActive(false); var lc = go.AddComponent<LandColours>();
            lc.grass = made[0]; lc.earth = made[1]; lc.rock = made[2]; lc.water = made[3]; lc.snow = made[4]; lc.low = MistFloor();
            float wide = w.W * w.step, deep = w.H * w.step; // a point's colour lies at the middle of its square
            lc.map = new Vector4((w.ox - (w.W - 1) - 0.5f) * w.step, (-w.oy - 0.5f) * w.step, 1f / wide, 1f / deep); go.SetActive(true);
        }

        /// <summary>
        /// A strip of ground hanging under each edge where another region's tile begins: their heights are kept to different
        /// roundings, and a hair's gap between two terrains would show as a dark line across the grass.
        /// </summary>
        static void SeamTile(int a, int b)
        {
            var v = new List<Vector3>(); var n = new List<Vector3>(); var c = new List<Color>(); var rock = new List<Vector2>(); var tris = new List<int>(); int gx0 = a * Size - (int)X0, gz0 = b * Size - (int)Z0;
            System.Action<int, int, int, int> edge = (gx, gz, dx, dz) =>
            {
                for (int i = 0; i <= Size; i++)
                {
                    int x = gx + dx * i, z = gz + dz * i; float y = F(x, z), px = X0 + x, pz = Z0 + z; var w = Paint(Mathf.Clamp(x, 0, FW - 1), Mathf.Clamp(z, 0, FH - 1)); var col = Color.clear;
                    for (int l = 0; l < 4; l++) { Color one; ColorUtility.TryParseHtmlString(LayerColours[l], out one); col += Lent(l == 3 ? 1 : l == 2 ? 2 : 0, one, px, pz, l == 1 ? 1.12f : 1f) * w[l]; }
                    col.a = 0f; // no woods on it
                    foreach (float down in new[] { 0f, 0.6f }) { v.Add(new Vector3(px, y - down, pz)); n.Add(Vector3.up); c.Add(col); rock.Add(new Vector2(3000f, -1f)); } // under nought: FarLand.shader draws it a little further off, so it fills a gap and never stands out of the grass
                    if (i > 0) { int k = v.Count - 4; tris.AddRange(new[] { k, k + 1, k + 2, k + 2, k + 1, k + 3, k, k + 2, k + 1, k + 2, k + 3, k + 1 }); } // seen from either side
                }
            };
            if (!Owns(a - 1, b)) edge(gx0, gz0, 0, 1); if (!Owns(a + 1, b)) edge(gx0 + Size, gz0, 0, 1);
            if (!Owns(a, b - 1)) edge(gx0, gz0, 1, 0); if (!Owns(a, b + 1)) edge(gx0, gz0 + Size, 1, 0);
            if (tris.Count == 0) return;
            var mesh = new Mesh { name = "Seam " + a + "_" + b, indexFormat = UnityEngine.Rendering.IndexFormat.UInt32, vertices = v.ToArray(), normals = n.ToArray(), colors = c.ToArray(), uv = rock.ToArray(), triangles = tris.ToArray() }; mesh.RecalculateBounds();
            AssetDatabase.CreateAsset(mesh, Out + "Tiles/Seam" + a + "_" + b + ".asset");
            var go = new GameObject("Seam", typeof(MeshFilter), typeof(MeshRenderer)) { isStatic = true }; go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = FarMaterial(); r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
        }

        /// <summary>How the air looks over this region.</summary>
        static DayLight.Air AirOf()
        {
            var look = land.plan["look"]; var air = new DayLight.Air { near = 1f, far = 1f }; if (look == null) return air;
            if (look["haze"] != null) { air.haze = Hex(look["haze"].AsString()); air.haze.a = Num(look, "hazeBy", 0.6f); } else air.haze = Color.clear;
            air.near = Num(look, "near", 1f); air.far = Num(look, "far", 1f); return air;
        }
    }
}
