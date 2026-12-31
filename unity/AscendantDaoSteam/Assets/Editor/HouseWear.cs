// So that a street is not one house over and over: what stands beside a plot already, how each house has weathered, and what a raised house stands
// on by its land's ground. The choosing itself is in Assets/Scripts/Core/HouseLook.cs. No model is made here; no shared dice are thrown.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Game;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>
        /// Whether a land's houses are dealt anew, so that neighbours differ: its plan's "layout" with "mixed": true. No plan says so. The owner knows today's streets, and a house that
        /// stands today keeps its kind, its side and its yard; only its weathering and what it stands on are of here.
        /// </summary>
        static bool Mixed() { var lay = land == null || land.plan == null ? null : land.plan["layout"]; return lay != null && lay["mixed"] != null && lay["mixed"].Bool; }

        /// <summary>A barracks, an office or a hall has rooms made for it in a few models only: it keeps the one that fits best.</summary>
        static bool Office(Foot f) { return f.cat == "guard" || f.cat == "government" || f.cat == "cultivation"; }

        /// <summary>The Foothills' tight corners (Tights, FoothillsKits.cs) were eased by hand for the very houses that stand there and beside them.</summary>
        static bool Held(Foot f)
        {
            if (land.id != "azureFoothills") return false;
            foreach (var t in Tights) if ((f.c + t.at).sqrMagnitude < 400f) return true;
            return false;
        }

        static List<HouseLook.Beside> Neighbours(Foot f)
        {
            var near = new List<HouseLook.Beside>();
            foreach (var k in kitPicks) { if (k.v == null) continue; float d = (k.f.c - f.c).sqrMagnitude; if (d < HouseLook.Near * HouseLook.Near) near.Add(new HouseLook.Beside { name = k.v.name, far = Mathf.Sqrt(d) }); }
            return near;
        }

        /// <summary>The nearest house of the same model within a few doors, or null.</summary>
        static KitPick Twin(Foot f, string name)
        {
            KitPick got = null; float least = 22f * 22f;
            foreach (var k in kitPicks) { if (k.v == null || k.v.name != name) continue; float d = (k.f.c - f.c).sqrMagnitude; if (d < least) { least = d; got = k; } }
            return got;
        }

        // ------------------------------------------------------------------ the country's houses

        /// <summary>The country houses dealt so far: where, and which.</summary>
        static readonly List<KeyValuePair<Vector2, string>> ruralAt = new List<KeyValuePair<Vector2, string>>();

        /// <summary>The house the dice gave this plot, or another of the same people's that fits it, where that one stands next door already. The Foothills' villages stay as they are.</summary>
        static string Unlike(Foot f, string drawn, string[] kinds, System.Func<Foot, string, string> own)
        {
            string first = own(f, drawn); if (Foothills || !Mixed()) return first;
            var offers = new List<HouseLook.Offer> { new HouseLook.Offer { name = first, score = 0f } };
            foreach (var k in kinds)
            {
                string m = own(f, k); if (RuralSize[k].x > f.w + 0.4f || offers.Exists(o => o.name == m)) continue;
                offers.Add(new HouseLook.Offer { name = m, score = 0.1f + 0.1f * HouseLook.Share(-f.c.x, -f.c.y, (uint)offers.Count + 20u) });
            }
            var near = new List<HouseLook.Beside>(); foreach (var r in ruralAt) { float d = Vector2.Distance(r.Key, f.c); if (d < HouseLook.Near) near.Add(new HouseLook.Beside { name = r.Value, far = d }); }
            return offers[HouseLook.Choose(offers, near)].name;
        }

        // ------------------------------------------------------------------ weather on roof and wall

        static readonly Dictionary<string, Material> wornOf = new Dictionary<string, Material>();

        /// <summary>
        /// Weathering on or off in a land that is built already, to look at one street with and without: every worn material takes its own colour, or that of the one it is a copy of. Says how many.
        /// To build a land without it, its plan's "layout" says "weathered": false.
        /// </summary>
        public static int ShowWeather(bool on)
        {
            int n = 0;
            foreach (var guid in AssetDatabase.FindAssets("t:Material", new[] { "Assets" }))
            {
                string path = AssetDatabase.GUIDToAssetPath(guid); var worn = System.Text.RegularExpressions.Regex.Match(path, "^(.*) (Mild|Dry|Wet|Cold|Salt)([12])\\.mat$"); if (!worn.Success) continue;
                Material w = AssetDatabase.LoadAssetAtPath<Material>(path), m = AssetDatabase.LoadAssetAtPath<Material>(worn.Groups[1].Value + ".mat"); if (w == null || m == null) continue;
                var c = (HouseLook.Climate)System.Enum.Parse(typeof(HouseLook.Climate), worn.Groups[2].Value); var t = HouseLook.Tint(c, on ? worn.Groups[3].Value[0] - '0' : 0); var b = m.GetColor("_BaseColor");
                w.SetColor("_BaseColor", new Color(b.r * t[0], b.g * t[1], b.b * t[2], b.a)); EditorUtility.SetDirty(w); n++;
            }
            Debug.Log("[Weather] " + (on ? "on" : "off") + ": " + n + " worn materials"); return n;
        }
        static bool Unworn() { var lay = land.plan["layout"]; return lay != null && lay["weathered"] != null && !lay["weathered"].Bool; }

        /// <summary>A house's roof, plaster and timber as the weather has left them, near and far alike. A house as it was built keeps the shared materials.</summary>
        static void Weathered(GameObject go, KitPick p)
        {
            if (p.v == null || p.v.kit != "res" && p.v.kit != "shop" || Unworn()) return; int wear = HouseLook.Wear(p.v.wealth, -p.f.c.x, -p.f.c.y); if (wear == 0) return;
            foreach (var r in go.GetComponentsInChildren<MeshRenderer>(true))
            {
                var own = r.sharedMaterials; bool any = false;
                for (int i = 0; i < own.Length; i++) { var w = Worn(own[i], wear); if (w != null) { own[i] = w; any = true; } }
                if (any) r.sharedMaterials = own;
            }
            Tally("houses: weathered");
        }

        /// <summary>Villages that people have left. No lamp hangs lit there and no window is bright by night, but at the house of whoever stayed: the room called main.</summary>
        static readonly HashSet<string> Left = new HashSet<string> { "cloudpiercer:oldCloudsaddle" };
        static bool LeftHouse(KitPick p)
        {
            foreach (var run in SpotRuns())
            {
                if (run["spot"] == null || run["rooms"] == null || !Left.Contains(run["spot"].AsString())) continue;
                foreach (string id in run["rooms"].Keys) { if (id == "main") continue; var r = run["rooms"][id]; if ((U(EN(r.IsArray ? r : r["at"])) - p.f.c).sqrMagnitude < 4f) return true; }
            }
            return false;
        }

        /// <summary>Copies of what would light up at dusk, which DayLight does not know. Called left_ and not glow_, so that LanternTile counts no lantern there.</summary>
        static void PutOut(GameObject go, KitPick p)
        {
            if (!LeftHouse(p)) return;
            foreach (var r in go.GetComponentsInChildren<MeshRenderer>(true))
            {
                var own = r.sharedMaterials; bool any = false;
                for (int i = 0; i < own.Length; i++)
                {
                    var m = own[i]; if (m == null || !m.name.StartsWith("glow_") && (!m.HasProperty("_EmissionMap") || m.GetTexture("_EmissionMap") == null)) continue;
                    string file = AssetDatabase.GetAssetPath(m); if (string.IsNullOrEmpty(file)) continue; string path = Path.GetDirectoryName(file).Replace('\\', '/') + "/left_" + Path.GetFileName(file); Material w;
                    if (!wornOf.TryGetValue(path, out w) || w == null)
                    {
                        w = AssetDatabase.LoadAssetAtPath<Material>(path); if (w == null) { w = new Material(m); AssetDatabase.CreateAsset(w, path); } else { w.shader = m.shader; w.CopyPropertiesFromMaterial(m); w.shaderKeywords = m.shaderKeywords; }
                        w.SetColor("_EmissionColor", new Color(0.01f, 0.01f, 0.01f)); EditorUtility.SetDirty(w); wornOf[path] = w;
                    }
                    own[i] = w; any = true;
                }
                if (any) r.sharedMaterials = own;
            }
            Tally("houses: left, and dark by night");
        }

        /// <summary>The worn copy of a material, kept beside it; null for one that does not weather. It stands in mmMats with the rest, so its windows light and its tiles shine in the rain.</summary>
        static Material Worn(Material m, int wear)
        {
            if (m == null) return null; string key = null;
            if (m == kitMat) key = SheetPrefix + "kit";
            else foreach (var kv in mmMats) if (kv.Value == m && kv.Key.IndexOf('~') < 0 && (kv.Key.StartsWith(SheetPrefix) || kv.Key.StartsWith("mm_roofTiles") || kv.Key.StartsWith("mm_plaster") || kv.Key.StartsWith("mm_darkTimber"))) { key = kv.Key; break; }
            if (key == null) return null; var c = HouseLook.Of(land.id); string file = AssetDatabase.GetAssetPath(m); if (string.IsNullOrEmpty(file)) return null;
            string path = file.Substring(0, file.Length - ".mat".Length) + " " + c + wear + ".mat"; Material w; if (wornOf.TryGetValue(path, out w) && w != null) return w;
            w = AssetDatabase.LoadAssetAtPath<Material>(path); if (w == null) { w = new Material(m); AssetDatabase.CreateAsset(w, path); } else { w.shader = m.shader; w.CopyPropertiesFromMaterial(m); w.shaderKeywords = m.shaderKeywords; }
            var t = HouseLook.Tint(c, wear); var b = m.GetColor("_BaseColor"); w.SetColor("_BaseColor", new Color(b.r * t[0], b.g * t[1], b.b * t[2], b.a)); EditorUtility.SetDirty(w);
            wornOf[path] = w; mmMats[key + "_~" + wear] = w; return w;
        }

        // ------------------------------------------------------------------ foundations

        /// <summary>What fills the gap under a house its street has lifted from `was` to `y`: by the ground of the land and by who lives there.</summary>
        static void Underpin(KitPick k, float was, float y, float hw, float hd)
        {
            var rot = Quaternion.Euler(0, k.yaw, 0); float foot = was - 0.4f, high = y - foot; var mid = new Vector3(k.f.c.x, (foot + y) * 0.5f + 0.01f, k.f.c.y); var full = new Vector3(hw * 2f + 0.1f, high, hd * 2f + 0.1f);
            var kind = y - was < 0.3f ? HouseLook.Base.Stone : HouseLook.Under(HouseLook.Of(land.id), k.v != null ? k.v.wealth : 2);
            if (kind == HouseLook.Base.Stone) { beams.Add(new Beam { c = mid, rot = rot, size = full, mat = "stone" }); return; }
            if (kind != HouseLook.Base.Posts)
            {
                var look = land.plan["look"]; string mat = kind == HouseLook.Base.Earth ? "mm_plaster_" + (look != null && look["earth"] != null ? look["earth"].AsString() : "a88a5e") : "stone";
                beams.Add(new Beam { c = mid, rot = rot, size = full, mat = mat });
                beams.Add(new Beam { c = new Vector3(mid.x, foot + (high - 0.18f) * 0.5f, mid.z), rot = rot, size = new Vector3(full.x + 0.36f, high - 0.18f, full.z + 0.36f), mat = mat, solid = false }); return;
            }
            beams.Add(new Beam { c = mid, rot = rot, size = full, mat = "stone", drawn = false }); // what one stands against
            beams.Add(new Beam { c = mid - new Vector3(0, 0.03f, 0), rot = rot, size = new Vector3(full.x - 0.7f, high - 0.06f, full.z - 0.7f), mat = "stone", solid = false });
            foreach (int s in new[] { -1, 1 })
            {
                beams.Add(new Beam { c = new Vector3(mid.x, y - 0.1f, mid.z) + rot * new Vector3(0, 0, s * (hd - 0.09f)), rot = rot, size = new Vector3(full.x, 0.2f, 0.22f), mat = "mm_darkTimber", solid = false });
                beams.Add(new Beam { c = new Vector3(mid.x, y - 0.1f, mid.z) + rot * new Vector3(s * (hw - 0.09f), 0, 0), rot = rot, size = new Vector3(0.22f, 0.2f, full.z - 0.44f), mat = "mm_darkTimber", solid = false });
                int across = Mathf.Max(1, Mathf.RoundToInt(hw * 2f / 2.6f)), back = Mathf.Max(1, Mathf.RoundToInt(hd * 2f / 2.6f));
                for (int i = 0; i <= across; i++) Post(new Vector3(Mathf.Lerp(-hw, hw, i / (float)across) * 0.985f, 0, s * (hd - 0.09f)), mid, rot, high - 0.2f, y);
                for (int i = 1; i < back; i++) Post(new Vector3(s * (hw - 0.09f), 0, Mathf.Lerp(-hd, hd, i / (float)back)), mid, rot, high - 0.2f, y);
            }
        }
        static void Post(Vector3 at, Vector3 mid, Quaternion rot, float high, float y) { var p = rot * at; beams.Add(new Beam { c = new Vector3(mid.x + p.x, y - 0.2f - high * 0.5f, mid.z + p.z), rot = rot, size = new Vector3(0.2f, high, 0.2f), mat = "mm_darkTimber", solid = false }); }
    }
}
