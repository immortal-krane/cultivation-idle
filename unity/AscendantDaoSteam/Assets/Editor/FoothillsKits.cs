// The Blender kit buildings in one Cloudrest district (foothills.json, layout.city.kitDistrict): every shop,
// inn, workshop, house and stall footprint there is drawn with the kit model that fits it best, facing the
// street it stands on, in place of its temporary box. The layout itself does not change: the kit only takes
// the footprint the layout already chose. Other districts keep their boxes until this one is the standard.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        sealed class KitPick { public Foot f; public KitStreet.Variant v; public Vector3 at; public float yaw, sx, sz; public bool mirror; public GameObject model; public Bounds local; }
        const string ModelDir = "Assets/Models/buildings/";

        static readonly List<KitPick> kitPicks = new List<KitPick>();
        static readonly HashSet<Foot> kitted = new HashSet<Foot>();
        static Material kitMat;

        static void AssignKits(JsonValue city)
        {
            kitPicks.Clear(); kitted.Clear(); dress.Clear(); lanternStrings.Clear();
            var kd = city != null ? city["kitDistrict"] : null;
            if (kd == null) return;
            Vector2 a = EN(kd["from"]), b = EN(kd["to"]);
            var area = Rect.MinMaxRect(Mathf.Min(a.x, b.x), Mathf.Min(a.y, b.y), Mathf.Max(a.x, b.x), Mathf.Max(a.y, b.y));
            var log = new List<string>();
            KitStreet.CopyKit(log);
            var vars = KitStreet.LoadVariants(log);
            if (vars.Count == 0) { report.Add("  kit district: no kit models (run art/blender/steamkit/build.py)"); return; }
            kitVars = vars; kitAreaEN = area;
            bool all = kd["buildings"] != null; // the whole map's buildings from the kits; people and street dressing stay in the district
            kitMat = KitStreet.SharedMaterial();

            if (all) Terraces();
            BackFromBridges();
            var used = new SortedDictionary<string, int>(); var missed = new SortedDictionary<string, int>();
            int seen = 0;
            foreach (var f in feet)
            {
                var en = new Vector2(-f.c.x, -f.c.y);
                if (!all && !area.Contains(en) || f.round && f.model == null) continue;
                if (f.model != null) seen++;
                if (f.model != null && f.model.StartsWith("kit:"))
                {
                    // A kit model the layout names (the drum tower's gateway): as it is, where the layout put it.
                    if (f.model == Drawn) { kitted.Add(f); continue; } // part of another landmark's model
                    var kv = vars.Find(v => v.name == f.model.Substring(4));
                    if (kv != null)
                    {
                        kitPicks.Add(NamedPick(f, kv));
                        kitted.Add(f); int u1; used.TryGetValue(kv.name, out u1); used[kv.name] = u1 + 1;
                    }
                    else report.Add("    missing kit model " + f.model.Substring(4));
                    continue;
                }
                if (f.model != null)
                {
                    var mp = ModelFit(f, f.model);
                    if (mp != null) { kitPicks.Add(mp); kitted.Add(f); int u0; used.TryGetValue(f.model, out u0); used[f.model] = u0 + 1; }
                    continue;
                }
                // The city's landmarks that have a model of their own: gateway arches, wayside shrines, and the pagoda (one model for all its storeys).
                if (all && InCity(f.c) && (f.cat == "cultivation" || f.cat == "shrine"))
                {
                    float thin = Mathf.Min(f.w, f.d), wide = Mathf.Max(f.w, f.d); string own = null;
                    if (thin <= 2.5f && wide >= 4.5f && f.height > 4f) own = "memorialArch";
                    else if (f.cat == "shrine" && f.lift <= 0.01f && f.height > 3f) own = "shrine";
                    else if (f.cat == "cultivation" && f.lift > 0.01f && Mathf.Abs(f.w - f.d) < 0.1f && f.height < 4f) own = wide > 9.5f ? "greatPagoda" : "";
                    if (own == "") { kitted.Add(f); continue; } // an upper storey
                    var lm = own != null ? ModelFit(f, own) : null;
                    if (lm != null) { seen++; kitPicks.Add(lm); kitted.Add(f); int ul; used.TryGetValue(own, out ul); used[own] = ul + 1; continue; }
                }
                bool hall = f.cat == "cultivation" && f.height >= 4f && Mathf.Min(f.w, f.d) >= 4f || f.cat == "government" && terraced.Contains(f) || f.cat == "government" && f.height >= 5f && f.height <= 7f;
                if (f.lift > 0.01f && !(hall && f.height > 8f)) continue;
                bool stall = (f.w <= 3.6f || f.face != 0) && f.d <= 2.8f && f.height <= 2.6f;
                string[] pools;
                if (stall) pools = new[] { "stall" };
                else if (f.cat == "shop" || f.cat == "inn" || f.cat == "craft") pools = new[] { "shop", "res" };
                else if (hall || f.cat == "guard" || f.cat == "home" || f.cat == "noble" || f.cat == "farm") pools = new[] { "res", "shop" };
                else if (f.cat == "gate") pools = new[] { "gate" };
                else { string plainKey = "plain " + f.cat; int pn; missed.TryGetValue(plainKey, out pn); missed[plainKey] = pn + 1; continue; }
                seen++;
                int wealth = f.cat == "inn" || f.cat == "noble" || hall ? 2 : f.cat == "craft" || f.cat == "farm" ? 0 : 1;
                if (f.cat == "gate" && Mathf.Abs(Mathf.Sin(f.c.x * 7.13f + f.c.y * 3.71f)) < 0.25f) wealth = 2; // one gate in four lacquered red
                int storeys = f.height > 5f ? 2 : 1;

                var pick = Fit(f, stall, pools, vars, wealth, storeys);
                if (pick == null && !stall) pick = Fit(f, false, pools, vars, wealth, storeys, 0.62f, 1.6f); // halls and odd plots: nearer the plot than the model
                string key = stall ? "stall" : f.cat;
                if (pick == null && f.cat == "inn") pick = ModelFit(f, "inn"); // an inn too big for the kits: the inn model
                if (pick == null) { int n; missed.TryGetValue(key, out n); missed[key] = n + 1; continue; }
                kitPicks.Add(pick); kitted.Add(f);
                string uk = pick.v != null ? pick.v.name : pick.model.name; int u; used.TryGetValue(uk, out u); used[uk] = u + 1;
            }
            WallPicks();
            BridgePicks();
            SectSpanPicks();
            foreach (var f in feet) if (!kitted.Contains(f) && InCity(f.c)) report.Add("    plain in the city: " + f.cat + " " + f.w.ToString("0.0") + " x " + f.d.ToString("0.0") + " h " + f.height.ToString("0.0") + " at (" + (-f.c.x).ToString("0") + " E, " + (-f.c.y).ToString("0") + " N)" + (f.round ? " round" : "") + (f.lift > 0.01f ? " raised" : ""));
            report.Add("  kit district (" + area.xMin.ToString("0") + " to " + area.xMax.ToString("0") + " E, " + area.yMin.ToString("0") + " to " + area.yMax.ToString("0") + " N): " + kitPicks.Count + " of " + seen + " shop, inn, workshop, house, stall and named footprints drawn from the kits and models");
            LoadMaterials();
            var sb = new System.Text.StringBuilder("    models used:");
            foreach (var kv in used) sb.Append(" " + kv.Key + " " + kv.Value);
            report.Add(sb.ToString());
            if (missed.Count > 0)
            {
                sb = new System.Text.StringBuilder("    no kit model fits (kept as boxes):");
                foreach (var kv in missed) sb.Append(" " + kv.Key + " " + kv.Value);
                report.Add(sb.ToString());
            }
            Tally("kit district: buildings from the kits", kitPicks.Count);
            MarketDress();
            StreetDress();
            Gardens();
        }

        static readonly HashSet<Foot> terraced = new HashSet<Foot>();

        /// <summary>Barracks, long workshops and the government's wings are far longer than any one building: each becomes a row of them.</summary>
        static void Terraces()
        {
            terraced.Clear();
            for (int i = feet.Count - 1; i >= 0; i--)
            {
                var f = feet[i]; float len = Mathf.Max(f.w, f.d), deep = Mathf.Min(f.w, f.d);
                if (f.round || f.model != null || f.lift > 0.01f || deep < 4f || len < 17.9f || len / deep < 2.1f || !(f.cat == "guard" || f.cat == "craft" || f.cat == "government")) continue;
                int n = Mathf.Max(2, Mathf.RoundToInt(len / 11.5f)); float yr = f.yaw * Mathf.Deg2Rad;
                var along = f.w >= f.d ? new Vector2(Mathf.Sin(yr), Mathf.Cos(yr)) : new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr));
                feet.RemoveAt(i);
                for (int k = 0; k < n; k++)
                {
                    var g = new Foot { c = f.c + along * (len * ((k + 0.5f) / n - 0.5f)), yaw = f.yaw, w = f.w >= f.d ? len / n : f.w, d = f.w >= f.d ? f.d : len / n, y = f.y, height = Mathf.Min(f.height, 6.9f), roof = f.roof, cat = f.cat, lot = f.lot, fixedY = f.fixedY, path = f.path && k == n / 2, door = f.door, doorTo = f.doorTo, face = f.face };
                    feet.Add(g); terraced.Add(g);
                }
            }
            report.Add("  long buildings made into rows: " + terraced.Count + " houses");
        }

        /// <summary>The side of a footprint facing a street (the most road just outside it): its outward normal, and the footprint's width along it and depth back from it.</summary>
        static Vector2 Front(Foot f, out float W, out float D)
        {
            float yr = f.yaw * Mathf.Deg2Rad;
            var lz = new Vector2(Mathf.Sin(yr), Mathf.Cos(yr)); // the footprint's w runs along local z
            var lx = new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr)); // and its d along local x
            Vector2 bestN = lx; float bestRoad = -1f; W = f.w; D = f.d;
            if (f.face != 0) return lx * f.face; // the layout named the facing (market stalls onto their aisle)
            foreach (var n in new[] { lx, -lx, lz, -lz })
            {
                bool acrossX = Mathf.Abs(Vector2.Dot(n, lx)) > 0.5f;
                float halfDepth = (acrossX ? f.d : f.w) * 0.5f, halfWidth = (acrossX ? f.w : f.d) * 0.5f;
                var side = new Vector2(-n.y, n.x); float road = 0; int k = 0;
                for (float t = -halfWidth; t <= halfWidth; t += 1f, k++)
                {
                    var q = f.c + n * (halfDepth + 2.5f) + side * t;
                    road += roadAt[Cell(q.x, q.y)];
                }
                road /= Mathf.Max(1, k);
                if (!acrossX) road -= 0.05f; // ties keep the layout's own frontage
                if (road > bestRoad) { bestRoad = road; bestN = n; W = acrossX ? f.w : f.d; D = acrossX ? f.d : f.w; }
            }

            return bestN;
        }

        /// <summary>A whole model (the web game's buildings) on a footprint: facing the street, scaled evenly to fill it.</summary>
        static KitPick ModelFit(Foot f, string name)
        {
            var asset = UnityEditor.AssetDatabase.LoadAssetAtPath<GameObject>(ModelDir + name + ".gltf");
            if (asset == null) { report.Add("    missing model " + name); return null; }
            var rs = asset.GetComponentsInChildren<Renderer>(true);
            if (rs.Length == 0) return null;
            var bb = rs[0].bounds; foreach (var r in rs) bb.Encapsulate(r.bounds);
            float W, D; Vector2 n;
            if (name == "marketTower") { W = f.w; D = f.d; n = new Vector2(Mathf.Sin(f.yaw * Mathf.Deg2Rad), Mathf.Cos(f.yaw * Mathf.Deg2Rad)); } // astride the crossing: any side will do
            else if (name == "memorialArch")
            {
                float yr = f.yaw * Mathf.Deg2Rad; bool byW = f.w >= f.d; W = byW ? f.w : f.d; D = 99f; // it spans the long side
                n = byW ? new Vector2(Mathf.Cos(yr), -Mathf.Sin(yr)) : new Vector2(Mathf.Sin(yr), Mathf.Cos(yr));
            }
            else n = Front(f, out W, out D);
            float s = Mathf.Clamp(Mathf.Min(W / bb.size.x, D / bb.size.z), name == "memorialArch" ? 0.5f : 0.7f, 1.6f);
            return new KitPick { f = f, model = asset, local = bb, sx = s, sz = s, at = new Vector3(f.c.x, f.y + f.lift, f.c.y), yaw = Mathf.Atan2(n.x, n.y) * Mathf.Rad2Deg };
        }

        /// <summary>
        /// The side of the footprint that faces a street (the most road just outside it), then the kit model whose
        /// width along that side and depth back from it are nearest the footprint's, stretched at most a fifth.
        /// </summary>
        static KitPick Fit(Foot f, bool stall, string[] pools, List<KitStreet.Variant> vars, int wealth, int storeys, float least = 0.8f, float most = 1.25f)
        {
            float W, D; var bestN = Front(f, out W, out D);

            KitStreet.Variant best = null; float bestScore = float.MaxValue, bsx = 1, bsz = 1;
            for (int pi = 0; pi < pools.Length; pi++)
                foreach (var v in vars)
                {
                    if (v.kit != pools[pi] || Rural(v.name) || KitStreet.Opens(v)) continue; // the country's houses are placed by name
                    float sx = W / v.w, sz = D / v.d;
                    if (sx < least || sx > most || sz < least || sz > most) continue;
                    float score = Mathf.Abs(Mathf.Log(sx)) + Mathf.Abs(Mathf.Log(sz)) + pi * 0.3f;
                    if (!stall) score += Mathf.Abs(v.wealth - wealth) * 0.12f + (v.storeys != storeys ? 0.15f : 0f);
                    // A little variety between neighbours of the same size.
                    float jitter = Mathf.Abs(Mathf.Sin(f.c.x * 12.9898f + f.c.y * 78.233f + NameSeed(v.name)));
                    score += jitter * (stall ? 0.8f : 0.08f); // stalls of a size are all alike, so pick among them freely
                    if (score < bestScore) { bestScore = score; best = v; bsx = sx; bsz = sz; }
                }
            if (best == null) return null;
            if (stall)
            {
                // Stalls of a size are all alike to the street, so every stall model that fits takes an even share,
                // chosen by where the stall stands (the same stall every build).
                var fits = vars.FindAll(v => v.kit == "stall" && W / v.w >= 0.9f && W / v.w <= 1.1f && D / v.d >= 0.9f && D / v.d <= 1.12f);
                if (fits.Count == 0) fits = vars.FindAll(v => v.kit == "stall" && W / v.w >= 0.8f && W / v.w <= 1.25f && D / v.d >= 0.8f && D / v.d <= 1.25f);
                uint k = (uint)(Mathf.RoundToInt(f.c.x * 4f) * 73856093) ^ (uint)(Mathf.RoundToInt(f.c.y * 4f) * 19349663);
                best = fits[(int)(k % (uint)fits.Count)]; bsx = W / best.w; bsz = D / best.d;
            }
            int h = Mathf.Abs(Mathf.RoundToInt(f.c.x * 7.3f + f.c.y * 3.7f));
            return new KitPick
            {
                f = f, v = best, sx = bsx, sz = bsz, mirror = h % 2 == 0,
                at = new Vector3(f.c.x, f.y + f.lift, f.c.y),
                yaw = Mathf.Atan2(bestN.x, bestN.y) * Mathf.Rad2Deg, // the kit's front is its +z
            };
        }

        static float NameSeed(string s) { uint h = 2166136261; foreach (char ch in s) { h ^= ch; h *= 16777619; } return (h % 1000) * 0.7371f; } // not a fraction of 2 pi, or names share phases

        // -- The Material Maker materials ----------------------------------------------------------------------
        // Every kit building's near model (art/blender/steamkit/build.py material_target) names its parts' materials:
        // mm_<material> wears the Material Maker export in art/steam-materials/<material>/ (Unity/URP export), and
        // mm_<material>_<hex> a copy tinted by that colour over the texture's own. A material not exported yet shows
        // as a plain colour. The city's roads wear the paving (PavingTile).
        const string KitModels = "Assets/Models/steam/kit/";
        const string MMDir = "Assets/World/Materials/MaterialMaker/";
        static readonly string[] MMNames = { "plaster", "darkTimber", "roofTiles", "redLacquer", "stoneFoundation", "avenuePaving", "alleyPaving", "dirtRoad", "doorsShutters", "canopyFabric" };
        static readonly Dictionary<string, Material> mmMats = new Dictionary<string, Material>();
        // The colour each texture was made in: a tinted copy multiplies the texture by (its colour / this).
        static readonly Dictionary<string, string> TintRef = new Dictionary<string, string> {
            { "plaster", "e6dfcd" }, { "darkTimber", "6f4827" }, { "redLacquer", "9c3027" }, { "roofTiles", "48525e" }, { "stoneFoundation", "8d8a80" } };

        static void LoadMaterials()
        {
            mmMats.Clear();
            var plain = new Dictionary<string, Color> {
                { "plaster", new Color(0.89f, 0.86f, 0.79f) }, { "darkTimber", new Color(0.27f, 0.19f, 0.12f) }, { "roofTiles", new Color(0.28f, 0.3f, 0.33f) },
                { "redLacquer", new Color(0.55f, 0.2f, 0.16f) }, { "stoneFoundation", new Color(0.55f, 0.53f, 0.49f) }, { "avenuePaving", new Color(0.6f, 0.58f, 0.54f) },
                { "alleyPaving", new Color(0.49f, 0.47f, 0.43f) }, { "dirtRoad", new Color(0.57f, 0.49f, 0.38f) }, { "doorsShutters", new Color(0.42f, 0.31f, 0.22f) },
                { "canopyFabric", new Color(0.92f, 0.9f, 0.86f) } };
            foreach (var n in MMNames) mmMats["mm_" + n] = MMMaterial(n, plain[n]);
            KitStreet.Resolve = KitMaterial;
        }

        /// <summary>The material for a kit part's material name: mm_name, a tinted mm_name_hex, or null (the atlas).</summary>
        static Material KitMaterial(string name)
        {
            Material m;
            if (name.StartsWith("glow_")) return mmMats.TryGetValue(name, out m) ? m : GlowMaterial(name);
            if (name.StartsWith("own_")) return mmMats.TryGetValue(name, out m) ? m : OwnMaterial(name);
            if (!name.StartsWith("mm_")) return null;
            if (mmMats.TryGetValue(name, out m)) return m;
            int cut = name.LastIndexOf('_');
            if (cut <= 3) return null;
            string bas = name.Substring(0, cut), hex = name.Substring(cut + 1);
            Material baseMat;
            if (!mmMats.TryGetValue(bas, out baseMat)) return null;
            Color c;
            if (!ColorUtility.TryParseHtmlString("#" + hex, out c)) return baseMat;
            bool textured = baseMat.GetTexture("_BaseMap") != null;
            string material = bas.Substring(3), refHex;
            Color tint;
            if (material == "canopyFabric") tint = textured ? Color.Lerp(c, Color.white, 0.12f) : c; // pale linen: the stall colour lifted a little
            else if (TintRef.TryGetValue(material, out refHex) && textured)
            {
                Color r; ColorUtility.TryParseHtmlString("#" + refHex, out r);
                float most = material == "roofTiles" ? 3f : 1.6f; // gold glaze over grey-blue tiles asks for more red than the texture has
                tint = new Color(Mathf.Min(most, c.r / Mathf.Max(0.05f, r.r)), Mathf.Min(most, c.g / Mathf.Max(0.05f, r.g)), Mathf.Min(most, c.b / Mathf.Max(0.05f, r.b)), 1f);
            }
            else tint = c;
            string path = MMDir + material + "/" + material + "_" + hex + ".mat";
            m = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(path);
            if (m == null) { m = new Material(baseMat); UnityEditor.AssetDatabase.CreateAsset(m, path); }
            else m.CopyPropertiesFromMaterial(baseMat);
            m.SetColor("_BaseColor", tint);
            UnityEditor.EditorUtility.SetDirty(m);
            mmMats[name] = m;
            return m;
        }

        /// <summary>A URP Lit material from a Material Maker Unity/URP export (art/steam-materials/name/name_*.png), copied into
        /// the project and imported as 2048 masters: albedo (sRGB), normal map, metal and smoothness, occlusion.</summary>
        static Material MMMaterial(string name, Color plain)
        {
            string src = System.IO.Path.GetFullPath("../../art/steam-materials/" + name), dst = MMDir + name + "/";
            System.IO.Directory.CreateDirectory(dst);
            var maps = new Dictionary<string, Texture2D>();
            foreach (var part in new[] { "albedo", "normal", "metal_smoothness", "occlusion", "height" })
            {
                string from = System.IO.Path.Combine(src, name + "_" + part + ".png"), to = dst + name + "_" + part + ".png";
                if (!System.IO.File.Exists(from)) continue;
                if (!System.IO.File.Exists(to) || System.IO.File.GetLastWriteTimeUtc(to) < System.IO.File.GetLastWriteTimeUtc(from)) System.IO.File.Copy(from, to, true);
                UnityEditor.AssetDatabase.ImportAsset(to);
                var ti = (UnityEditor.TextureImporter)UnityEditor.AssetImporter.GetAtPath(to);
                bool normal = part == "normal", colour = part == "albedo";
                var want = normal ? UnityEditor.TextureImporterType.NormalMap : UnityEditor.TextureImporterType.Default;
                if (ti.textureType != want || ti.sRGBTexture != colour || ti.maxTextureSize != 2048 || ti.anisoLevel != 8)
                {
                    ti.textureType = want; ti.sRGBTexture = colour; ti.maxTextureSize = 2048; ti.anisoLevel = 8; ti.mipmapEnabled = true;
                    ti.wrapMode = TextureWrapMode.Repeat;
                    ti.textureCompression = UnityEditor.TextureImporterCompression.CompressedHQ;
                    ti.SaveAndReimport();
                }
                maps[part] = UnityEditor.AssetDatabase.LoadAssetAtPath<Texture2D>(to);
            }
            string matPath = dst + name + ".mat";
            var mat = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(matPath);
            if (mat == null) { mat = new Material(Shader.Find("Universal Render Pipeline/Lit")); UnityEditor.AssetDatabase.CreateAsset(mat, matPath); }
            Texture2D t;
            mat.SetColor("_BaseColor", maps.ContainsKey("albedo") ? Color.white : plain);
            mat.SetTexture("_BaseMap", maps.TryGetValue("albedo", out t) ? t : null);
            mat.SetTexture("_BumpMap", maps.TryGetValue("normal", out t) ? t : null);
            mat.SetFloat("_BumpScale", name == "canopyFabric" ? 0.25f : 1f); // linen is woven, not tiled
            if (t != null) mat.EnableKeyword("_NORMALMAP"); else mat.DisableKeyword("_NORMALMAP");
            mat.SetTexture("_MetallicGlossMap", maps.TryGetValue("metal_smoothness", out t) ? t : null);
            if (t != null) mat.EnableKeyword("_METALLICSPECGLOSSMAP"); else mat.DisableKeyword("_METALLICSPECGLOSSMAP");
            mat.SetFloat("_Metallic", 0f);
            // With the map, smoothness is the map's alpha times this. Fired clay reads as metal at full gloss on the
            // big plain roof slopes (bright stripes down every tile row), so the roof keeps a third of it.
            mat.SetFloat("_Smoothness", t != null ? (name == "roofTiles" ? 0.35f : 1f) : 0.15f);
            mat.SetFloat("_SmoothnessTextureChannel", 0f);
            mat.SetTexture("_OcclusionMap", maps.TryGetValue("occlusion", out t) ? t : null);
            mat.SetFloat("_OcclusionStrength", name == "canopyFabric" ? 0.3f : 1f);
            if (t != null) mat.EnableKeyword("_OCCLUSIONMAP"); else mat.DisableKeyword("_OCCLUSIONMAP");
            mat.enableInstancing = false; // SRP Batcher
            UnityEditor.EditorUtility.SetDirty(mat);
            report.Add("  material: " + name + (maps.Count == 0 ? ": not exported yet (art/steam-materials/" + name + "/), shown as a plain colour" : ": " + string.Join(", ", new List<string>(maps.Keys).ToArray())));
            return mat;
        }

        /// <summary>The city's paving, laid over the ground along each city road, 4 cm above it with world-space UVs at
        /// the texture's own size: the streets in large avenue slabs, the lanes and alleys in small uneven setts. Lanes
        /// sit a little lower than streets, so where they meet the street's slabs win. The other roads, the market
        /// square and the banks wear the packed dirt through the ground's earth layer (FoothillsBuilder.Layers).</summary>
        static void PavingTile(int a, int b)
        {
            Material avenue, alley;
            if (!mmMats.TryGetValue("mm_avenuePaving", out avenue) || !mmMats.TryGetValue("mm_alleyPaving", out alley)) return;
            GameObject root = null; int pieces = 0;
            var paved = new List<Road>(roads); paved.AddRange(sectWays); // and the sect's ways (FoothillsSect.cs)
            foreach (var r in paved)
            {
                if (r.id == null || !r.id.StartsWith("city") && !r.id.StartsWith("sectWay") && r.kind != "avenue") continue;
                bool street = r.kind == "street" || r.kind == "avenue"; // the avenues from the gates to the market square, which keeps its packed earth
                var mat = street ? avenue : alley; float size = street ? 4f : 2f, lift = street ? 0.045f : 0.035f;
                // The road resampled every 2 m, in runs that start inside this tile.
                var pts = new List<Vector2>();
                for (int i = 0; i < r.pts.Count - 1; i++)
                {
                    float len = Vector2.Distance(r.pts[i], r.pts[i + 1]); int n = Mathf.Max(1, Mathf.CeilToInt(len / 2f));
                    for (int k = 0; k < n; k++) pts.Add(Vector2.Lerp(r.pts[i], r.pts[i + 1], k / (float)n));
                }
                pts.Add(r.pts[r.pts.Count - 1]);
                var run = new List<Vector2>();
                System.Action flush = () =>
                {
                    if (run.Count >= 2)
                    {
                        if (root == null) { root = new GameObject("Paving"); root.isStatic = true; }
                        Ribbon(root.transform, r.id + " " + a + "," + b + " " + pieces, run, r.width * 0.5f, lift, size, mat); pieces++;
                    }
                    run = new List<Vector2>();
                };
                for (int i = 0; i < pts.Count; i++)
                {
                    bool inside = InTile(pts[i], a, b) && !OnBridge(pts[i]) && !(r.kind == "avenue" && squareRect.Contains(new Vector2(-pts[i].x, -pts[i].y)));
                    if (inside || (run.Count > 0)) run.Add(pts[i]);
                    if (!inside && run.Count > 0) flush();
                }
                flush();
            }
        }

        static void Ribbon(Transform root, string name, List<Vector2> pts, float hw, float lift, float size, Material mat)
        {
            const int across = 5;
            var verts = new List<Vector3>(); var uvs = new List<Vector2>(); var tris = new List<int>();
            for (int i = 0; i < pts.Count; i++)
            {
                var dir = (pts[Mathf.Min(i + 1, pts.Count - 1)] - pts[Mathf.Max(i - 1, 0)]).normalized;
                var side = new Vector2(-dir.y, dir.x);
                for (int k = 0; k < across; k++)
                {
                    var q = pts[i] + side * hw * (2f * k / (across - 1) - 1f);
                    verts.Add(new Vector3(q.x, Hat(q.x, q.y) + lift, q.y));
                    uvs.Add(new Vector2(q.x / size, q.y / size));
                }
                if (i == 0) continue;
                int b0 = (i - 1) * across, b1 = i * across;
                for (int k = 0; k < across - 1; k++)
                    tris.AddRange(new[] { b0 + k, b1 + k, b0 + k + 1, b0 + k + 1, b1 + k, b1 + k + 1 });
            }
            var mesh = new Mesh { name = "Paving " + name };
            mesh.SetVertices(verts); mesh.SetUVs(0, uvs); mesh.SetTriangles(tris, 0);
            mesh.RecalculateNormals();
            // Wind the faces up whichever way the road runs.
            var nm = mesh.normals; if (nm.Length > 0 && nm[0].y < 0) { var t = mesh.triangles; for (int i = 0; i < t.Length; i += 3) { int x = t[i]; t[i] = t[i + 1]; t[i + 1] = x; } mesh.triangles = t; mesh.RecalculateNormals(); }
            mesh.RecalculateTangents(); mesh.RecalculateBounds();
            UnityEditor.AssetDatabase.CreateAsset(mesh, Out + "Tiles/Paving " + name + ".asset");
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer));
            go.transform.SetParent(root, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh;
            var mr = go.GetComponent<MeshRenderer>(); mr.sharedMaterial = mat; mr.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            go.isStatic = true;
        }

        /// <summary>A shape only the camera minds (FollowCamera.OnlyLayer), on a child of its own.</summary>
        static GameObject ForCamera(Transform at, Mesh mesh)
        {
            var go = new GameObject("Camera shape") { layer = FollowCamera.OnlyLayer, isStatic = true };
            go.transform.SetParent(at, false);
            if (mesh != null) go.AddComponent<MeshCollider>().sharedMesh = mesh;
            return go;
        }

        /// <summary>What a kit building's walls leave out: a house's eaves and roof (its far model), a shop's awning, a stall's cloth and wares.</summary>
        static void CameraShape(Transform go, KitStreet.Variant v)
        {
            MeshFilter near = null, far = null, gate = null;
            foreach (var f in go.GetComponentsInChildren<MeshFilter>())
            {
                if (f.name.EndsWith("_LOD0")) near = f; else if (f.name.EndsWith("_LOD1")) gate = f; else if (f.name.EndsWith("_LOD2")) far = f;
            }
            // What the simple shapes below leave out (a hanging cloth, a sign, an eave's end): the camera keeps its lens off the true outline.
            if (near != null) ForCamera(near.transform, near.sharedMesh).layer = FollowCamera.OutlineLayer;
            if (v.kit == "stall")
            {
                if (near == null) return;
                var b = near.sharedMesh.bounds; // the front is +z
                bool sloped = v.form != "tent" && v.form != "parasol";
                float top = v.eave > 0f ? v.eave + 0.46f : b.max.y, back = -v.d * 0.5f, front = b.max.z, drop = 0.55f;
                var cloth = ForCamera(go, null).AddComponent<BoxCollider>();
                if (sloped)
                {
                    cloth.transform.localPosition = new Vector3(0, top - 0.1f - drop * 0.5f, (front + back) * 0.5f);
                    cloth.transform.localRotation = Quaternion.Euler(Mathf.Atan2(drop, front - back) * Mathf.Rad2Deg, 0, 0);
                    cloth.size = new Vector3(b.size.x, 0.16f, front - back + 0.1f);
                }
                else
                {
                    cloth.center = new Vector3(0, v.eave + 0.12f, b.center.z); cloth.size = new Vector3(b.size.x, 0.6f, b.size.z);
                    var crown = ForCamera(go, null).AddComponent<BoxCollider>();
                    crown.center = new Vector3(0, v.eave + 0.6f, b.center.z); crown.size = new Vector3(b.size.x * 0.45f, 0.5f, b.size.z * 0.45f);
                }
                var wares = ForCamera(go, null).AddComponent<BoxCollider>();
                wares.center = new Vector3(0, 1.05f, v.d * 0.5f - 0.55f); wares.size = new Vector3(v.w - 0.3f, 0.55f, 0.85f);
                if (v.form != "parasol") foreach (float x in new[] { -1f, 1f }) foreach (float z in new[] { -1f, 1f })
                    {
                        var post = ForCamera(go, null).AddComponent<BoxCollider>();
                        post.center = new Vector3(x * (v.w * 0.5f - 0.1f), top * 0.5f, z * (v.d * 0.5f - 0.1f)); post.size = new Vector3(0.1f, top, 0.1f);
                    }
                return;
            }
            if (v.kit == "gate" || KitStreet.Opens(v) && v.kit != "shop") { if (gate != null) ForCamera(gate.transform, gate.sharedMesh); return; }
            if (KitStreet.Opens(v)) { if (gate != null) ForCamera(gate.transform, gate.sharedMesh); }
            else if (far != null) ForCamera(far.transform, far.sharedMesh);
            if (v.kit == "shop")
            {
                var awning = ForCamera(go, null).AddComponent<BoxCollider>();
                awning.transform.localPosition = new Vector3(0, v.floor + 2.5f, v.d * 0.5f + 0.65f);
                awning.transform.localRotation = Quaternion.Euler(23f, 0, 0);
                awning.size = new Vector3(v.w + 0.2f, 0.16f, 1.5f);
                // The shutters folded back at both sides, and the hanging sign of the better-off (the side away from the way in).
                foreach (float s in new[] { -1f, 1f })
                {
                    if (KitStreet.Opens(v) && s * -v.sockets.doors[0].x > 0f) continue; // nothing stands in an open shop's way in
                    var shutter = ForCamera(go, null).AddComponent<BoxCollider>();
                    shutter.center = new Vector3(s * (v.w * 0.5f - 0.35f), v.floor + 1.3f, v.d * 0.5f + 0.3f); shutter.size = new Vector3(0.56f, 2.6f, 0.66f);
                }
                if (v.wealth >= 1)
                {
                    var sign = ForCamera(go, null).AddComponent<BoxCollider>();
                    sign.center = new Vector3(Mathf.Sign(v.doorX) * (v.w * 0.5f - 0.5f), v.floor + 1.5f, v.d * 0.5f + 1.3f); sign.size = new Vector3(0.2f, 1.9f, 0.6f);
                }
            }
        }

        /// <summary>The kit buildings standing in one tile, into the tile's scene.</summary>
        static void KitTile(int a, int b)
        {
            GameObject root = null;
            foreach (var p in kitPicks)
            {
                if (!InTile(p.f.c, a, b)) continue;
                if (root == null) { root = new GameObject("Kit buildings"); root.isStatic = true; }
                if (OpenBuilding(root.transform, p)) continue;
                if (p.model != null)
                {
                    var m = (GameObject)UnityEditor.PrefabUtility.InstantiatePrefab(p.model, root.transform);
                    UnityEditor.PrefabUtility.UnpackPrefabInstance(m, UnityEditor.PrefabUnpackMode.Completely, UnityEditor.InteractionMode.AutomatedAction);
                    m.transform.SetPositionAndRotation(p.at, Quaternion.Euler(0, p.yaw, 0));
                    m.transform.localScale = Vector3.one * p.sx;
                    foreach (var t in m.GetComponentsInChildren<Transform>(true)) t.gameObject.isStatic = true;
                    if (p.model.name == "memorialArch") { foreach (var f in m.GetComponentsInChildren<MeshFilter>()) f.gameObject.AddComponent<MeshCollider>().sharedMesh = f.sharedMesh; continue; } // you walk through it
                    // One box to stand against: the model's walls, not its eaves.
                    var col = new GameObject("Collider"); col.transform.SetParent(m.transform, false); col.isStatic = true;
                    var bc = col.AddComponent<BoxCollider>();
                    bc.center = p.local.center;
                    bc.size = new Vector3(p.local.size.x * 0.82f, p.local.size.y, p.local.size.z * 0.82f);
                    foreach (var f in m.GetComponentsInChildren<MeshFilter>()) ForCamera(f.transform, f.sharedMesh); // its eaves
                    continue;
                }
                var go = KitStreet.Place(root.transform, p.v, kitMat, p.at, p.yaw, false);
                // Heights vary a little from house to house (0.95-1.08), so a row's eaves and ridges do not line up as one.
                float sy = p.v.kit == "stall" || p.v.kit == "land" || p.v.kit == "base" ? 1f : 0.95f + 0.13f * Mathf.Abs(Mathf.Sin(p.f.c.x * 3.17f + p.f.c.y * 1.91f));
                go.transform.localScale = new Vector3(p.mirror ? -p.sx : p.sx, sy, p.sz);
                var g = go.GetComponent<LODGroup>();
                if (g != null) g.RecalculateBounds();
                CameraShape(go.transform, p.v);
            }
            if (root != null) CutNeighbours(root.transform, a, b);
        }
    }
}
