// A land's own houses, out of its plan (Assets/World/Regions/<land>.json). The sets are made in Blender by art/blender/landhomes and
// put in the kit by its install.py; each is thirteen buildings of the same sizes under one prefix, so one way of asking serves them all:
//   a town:       "layout": { "towns": [ { ..., "style": "homesFrost" } ] }   the set's own name: its models are hmFrost*
//   the country:  "layout": { "farmsteads": "homesFrost" }                    the farmhouses, barns and sheds away from the towns
// A town's own "things" and "trees" (lists of kit pieces and of trees/) say what stands on its open ground; "dust" or "mud" (0 to 1)
// bares that ground as in the other styles, and "keep": "market" leaves its stalls and about half its shops and rich houses as they are.
// No land but the one that asks draws a piece of a set, and nothing here throws a die that another land would have thrown.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        const string HomesWord = "homes", HomesModel = "hm", KitSource = "../../art/models/steam/kit/";
        /// <summary>The houses every set has, each with its Open twin; and the two farm buildings, which nobody goes into.</summary>
        static readonly string[] HomesHouses = { "HouseA", "HouseB", "HouseD", "HouseF", "Cottage", "LongHouse", "DeepHouse", "TallHouse", "Hall", "ShopLow", "ShopTall" }, HomesFarm = { "Barn", "Shed" };
        /// <summary>The country sizes of the sets (landhomes/homes.py): width and depth. The other houses stand on a town's plots by size (Fit).</summary>
        static readonly Dictionary<string, Vector2> HomesSize = new Dictionary<string, Vector2>
        {
            { "HouseA", new Vector2(8.4f, 5.6f) }, { "HouseB", new Vector2(10.4f, 6f) }, { "HouseD", new Vector2(6.4f, 5f) }, { "HouseF", new Vector2(6.4f, 5f) }, { "Cottage", new Vector2(9.4f, 5.8f) }, { "LongHouse", new Vector2(12f, 6.5f) }
        };
        /// <summary>The houses with a porch standing out in front, as each set's land.py has them ("porch=True").</summary>
        static readonly HashSet<string> HomesPorch = new HashSet<string>
        {
            "hmFrostHouseB", "hmCoastHouseB", "hmSoulHouseB", "hmJungleHouseB", "hmJungleCottage", "hmIslesHouseB", "hmFensHouseB", "hmFensCottage",
            "hmFieldHouseB", "hmFieldCottage", "hmFieldLongHouse", "hmCloudHouseB", "hmWildsHouseB"
        };

        /// <summary>Each styled town's own lines of the plan, by its middle and radius (as styleName).</summary>
        static readonly Dictionary<Vector3, JsonValue> townPlan = new Dictionary<Vector3, JsonValue>();

        /// <summary>The prefix of the models a style's set has ("homesFrost": "hmFrost"), or null for a style that is no house set.</summary>
        static string HomesOf(string style) { return style != null && style.Length > HomesWord.Length && style.StartsWith(HomesWord) && char.IsUpper(style[HomesWord.Length]) ? HomesModel + style.Substring(HomesWord.Length) : null; }
        static string HomesAt(Vector3 town) { string s; return styleName.TryGetValue(town, out s) ? HomesOf(s) : null; }
        static string HomesIn(Village v) { foreach (var t in styleName) if ((new Vector2(t.Key.x, t.Key.y) - v.c).sqrMagnitude < 1f) return HomesOf(t.Value); return null; }
        static string HomesCountry() { var lay = land == null || land.plan == null ? null : land.plan["layout"]; return lay == null || lay["farmsteads"] == null ? null : HomesOf(lay["farmsteads"].AsString()); }
        /// <summary>A style whose streets are all its own houses, shop fronts and inn among them.</summary>
        static bool OwnStreets(string style) { return style == "dustVillage" || HomesOf(style) != null; }
        /// <summary>A model of any land's set. "hm" and a capital: nothing else in the kit is called so.</summary>
        static bool IsHomes(string kitName) { return kitName.Length > 2 && kitName.StartsWith(HomesModel) && char.IsUpper(kitName[2]); }
        /// <summary>A house or shop of this one set: what may stand on a plot of its town.</summary>
        static bool HomesHouse(KitStreet.Variant v, string prefix) { return prefix != null && (v.kit == "res" || v.kit == "shop") && v.name.StartsWith(prefix) && IsHomes(v.name); }

        /// <summary>A country house as a land's own set has it: the same size, so on the same plot. The smallest is one of two.</summary>
        static string OfHomes(Foot f, string model, string prefix)
        {
            switch (model)
            {
                case "farmHouseA": case "cabinA": case "minerA": return prefix + "HouseA";
                case "farmHouseB": case "cabinC": case "minerC": return prefix + "HouseB";
                case "farmHouseC": return prefix + "LongHouse";
                case "farmHouseD": case "cabinB": case "minerB": return prefix + (Hash01(f.c, 61) < 0.55f ? "HouseD" : "HouseF");
                case "farmHouseE": return prefix + "Cottage";
                default: return model;
            }
        }
        /// <summary>A barn or shed of the set, in place of the farms' own of the same size; anything else as it was.</summary>
        static string OfHomesFarm(string model, string prefix) { return prefix == null ? model : model == "countryBarn" ? prefix + "Barn" : model == "countryShed" ? prefix + "Shed" : model; }

        /// <summary>
        /// Before a land's old build is cleared away: every set its plan names is in the kit, whole. A set that is missing, or was only half
        /// built, would leave plots empty all over the land, so the build stops here and says what to run.
        /// </summary>
        static void HomesSets(string id)
        {
            var lay = land.plan["layout"]; if (lay == null) return;
            var asked = new HashSet<string>();
            if (lay["towns"] != null) foreach (var t in lay["towns"].Items) if (t["style"] != null && HomesOf(t["style"].AsString()) != null) asked.Add(t["style"].AsString());
            if (HomesCountry() != null) asked.Add(lay["farmsteads"].AsString());
            if (asked.Count == 0) return;
            string kit = File.Exists(KitSource + "kit.json") ? File.ReadAllText(KitSource + "kit.json") : "";
            foreach (var set in asked)
            {
                string prefix = HomesOf(set); var gone = new List<string>();
                if (!File.Exists(KitSource + "sets/" + set + ".json")) gone.Add("sets/" + set + ".json"); if (!File.Exists(KitSource + "steamKit_" + set + ".png")) gone.Add("steamKit_" + set + ".png");
                System.Action<string> need = m => { if (!File.Exists(KitSource + m + ".glb") || !kit.Contains("\"" + m + "\"")) gone.Add(m); };
                foreach (var h in HomesHouses) { need(prefix + h); need(prefix + h + "Open"); }
                foreach (var h in HomesFarm) need(prefix + h);
                if (gone.Count > 0) throw new System.Exception(id + " asks for the house set " + set + ", which is not whole in the kit (missing " + string.Join(", ", gone) + "): run python art/blender/landhomes/install.py " + id);
                foreach (var s in HomesSize) RuralSize[prefix + s.Key] = new Vector3(s.Value.x, s.Value.y, HomesPorch.Contains(prefix + s.Key) ? 1 : 0);
            }
        }

        static readonly string[] HomesThings = { "woodPile", "waterVat", "goodsJars", "firewood", "goodsBaskets", "handCart", "hayStack", "chopBlock", "goodsBarrels", "woodPile" };

        /// <summary>
        /// The open ground of a town in a land's own houses: the plan's "things" (kit pieces) by the houses, its "trees" further from them, and a well or two.
        /// Squared to the nearest house and clear of roads, water, yards and doors, as a dust village's is.
        /// </summary>
        static void HomesGreens(Vector3 town, System.Random rnd)
        {
            JsonValue tj; townPlan.TryGetValue(town, out tj); var c = new Vector2(town.x, town.y); float R = town.z;
            System.Func<string, string[], string[]> names = (key, usual) => { if (tj == null || tj[key] == null) return usual; var l = new List<string>(); foreach (var n in tj[key].Items) l.Add(n.AsString()); return l.ToArray(); };
            var about = names("things", HomesThings); var kinds = names("trees", new string[0]); int trees = 0, things = 0, wells = 0;
            for (float x = -R - 6f; x <= R + 6f; x += 4f)
                for (float z = -R - 6f; z <= R + 6f; z += 4f)
                {
                    var p = c + new Vector2(x + Rand(rnd, -1.6f, 1.6f), z + Rand(rnd, -1.6f, 1.6f)); float pick = (float)rnd.NextDouble(), yaw = Rand(rnd, 0, 360), tall = Rand(rnd, 0f, 1f), out_ = (p - c).magnitude;
                    if (out_ > R + 6f || !Clear(p, 1.8f) || Blocked(p, 1.4f) || ByPlant(p, 2f) || Rise(p, 2.2f) > 0.5f) continue;
                    bool before = false; Foot near = null; float nd = 14f;
                    foreach (var f in feet)
                    {
                        if ((f.c - p).sqrMagnitude > 900f) continue;
                        float W, D; var n = Front(f, out W, out D); var o = p - f.c; float fwd = Vector2.Dot(o, n) - D * 0.5f, lat = Mathf.Abs(Vector2.Dot(o, new Vector2(-n.y, n.x)));
                        if (fwd > -0.5f && fwd < 5f && lat < W * 0.5f + 1.2f) { before = true; break; } // the way to a door stays open
                        float d = FootDist(f, p); if (d < nd) { nd = d; near = f; }
                    }
                    if (before) continue;
                    if (near != null) { float W, D; var n = Front(near, out W, out D); yaw = YawOfDir(n); }
                    if (pick < 0.08f) { if (kinds.Length > 0 && trees < 18 && nd > 3.5f) { Grow(kinds[rnd.Next(kinds.Length)], p, 4.5f + tall * 2.6f, rnd); trees++; } }
                    else if (pick < 0.105f) { if (wells < 2 && out_ < R * 0.7f) { Stand("villageWell", p, yaw); wells++; } }
                    else if (pick < 0.56f && things < 120 && nd < 12f && about.Length > 0) { Stand(about[rnd.Next(about.Length)], p, yaw); things++; }
                }
            report.Add("  the open ground among the land's own houses: " + things + " stores, racks and jars, " + trees + " trees, " + wells + " wells");
        }
    }
}
