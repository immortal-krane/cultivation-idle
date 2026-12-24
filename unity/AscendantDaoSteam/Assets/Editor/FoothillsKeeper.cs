// The places the save knows by name in the Foothills, and the keeper that opens and writes it (SaveKeeper.cs).
// An id here is written into players' saves: never change one, or give it to another place.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>What the mine of the land being built is called.</summary>
        static string MineTitle { get { return land.plan["mineName"] != null ? land.plan["mineName"].AsString() : "the Foothills mine"; } }

        /// <summary>A place's id in the save. The Foothills' came first and stand as they are; what other lands have as well takes the land's name.</summary>
        static string SaveId(string id) { return land.id == "azureFoothills" ? id : land.id + ":" + id; }

        /// <summary>The save's keeper, knowing every built region's places.</summary>
        static void Keeper(Rig rig, DayClock clock, List<NamedPlace> all)
        {
            var keep = rig.gameObject.AddComponent<SaveKeeper>();
            keep.rig = rig;
            keep.clock = clock;
            foreach (Transform t in rig.walker.transform) { if (t.name == "Male") keep.male = t.gameObject; if (t.name == "Female") keep.female = t.gameObject; }
            keep.places = all.ToArray();
            report.Add("The save's named places: " + keep.places.Length + (keep.male == null || keep.female == null ? " (a player figure is missing)" : ""));
            var ids = new HashSet<string>();
            foreach (var p in keep.places) if (!ids.Add(SaveKeeper.Known(p))) Debug.LogError("[World] two places share the save id " + p.id);
        }

        static List<NamedPlace> NamedPlaces(Vector3 spawn)
        {
            var list = new List<NamedPlace>();
            System.Action<string, string, Vector2, float, float, Vector2, float> add = (id, title, centre, y, reach, stand, standY) =>
            {
                var look = centre - stand; float facing = look.sqrMagnitude < 0.01f ? 0 : Mathf.Atan2(look.x, look.y) * Mathf.Rad2Deg;
                list.Add(new NamedPlace { region = land.id, id = id, title = char.ToUpperInvariant(title[0]) + title.Substring(1), centre = new Vector3(centre.x, y, centre.y), reach = reach, at = new Vector3(stand.x, standY, stand.y), facing = facing });
            };
            // The whole city within its walls is where every cultivator starts, so it is never "found".
            var town = U(land.town);
            add(SaveKeeper.Arrival, land.townName, town, Hat(town.x, town.y), land.townReach, new Vector2(spawn.x, spawn.z), spawn.y - 0.45f);
            // The website's own ids for the two houses on the square.
            foreach (var f in feet)
                if (f.model == "restaurant" || f.model == "teahouse")
                {
                    Vector2 best = f.c; float d = float.MaxValue;
                    foreach (var s in new[] { Ax(f.yaw), -Ax(f.yaw) }) { var q = f.c + s * (f.d * 0.5f + 3f); if (q.sqrMagnitude < d) { d = q.sqrMagnitude; best = q; } } // the side towards the square
                    add(SaveId(f.model + ":door"), (land.id == "azureFoothills" ? "Cloudrest" : land.townName) + "'s " + f.model, f.c, f.y, Mathf.Max(f.w, f.d) * 0.5f + 5f, best, Hat(best.x, best.y));
                }
            foreach (var v in villages) { var s = OnWay(roads, v.c); add("town:" + v.id, v.name, v.c, Hat(v.c.x, v.c.y), v.rad, s, Hat(s.x, s.y)); }
            if (sectData != null) foreach (var kind in new[] { "tiers", "peaks" })
                foreach (var t in sectData[kind].Items)
                {
                    var c = U(EN(t["at"])); bool peak = kind == "peaks"; var s = OnWay(sectWays, c); if (Vector2.Distance(s, c) > 40f) s = c; // the abandoned spur has no paved way of its own
                    add("sect:" + t["id"].AsString(), t["name"].AsString(), c, Num(t, peak ? "terrace" : "height", 100), peak ? Num(t, "radius", 40) : Num(t, "along", 40), s, Hat(s.x, s.y));
                }
            var count = new Dictionary<string, int>();
            foreach (var p in places)
            {
                string id = p.id; if (SpotAt(p.foot) != null && Short(SpotAt(p.foot)) != id) continue; /* a house of a new place is no place of its own: nobody finds "the res rich a" (LandInsides.cs) */ int n; count.TryGetValue(id, out n); count[id] = n + 1;
                if (id == "hermit" || id == "bandits") id += (n + 1);
                var s = p.c + p.front.normalized * (p.r + 2.5f);
                add(id, p.name, p.c, Hat(p.c.x, p.c.y), p.r + 5f, s, Hat(s.x, s.y)); list[list.Count - 1].underground = p.foot != null && p.foot.model != null && Leads(p.foot.model.Replace(Drawn, ""));
            }
            if (mineFoot != null)
            {
                var s = mineFoot.c + FrontOf(mineFoot) * 9f; add(SaveId("mine"), MineTitle, mineFoot.c, Hat(mineFoot.c.x, mineFoot.c.y), 11f, s, Hat(s.x, s.y)); list[list.Count - 1].underground = true;
            }
            foreach (var m in moreMines) // a second mining village's mouth: a kept place of its own, after the first so no other place's order moves
            {
                var s = m.Key.c + FrontOf(m.Key) * 9f; string vid = m.Value.id; add(SaveId("mine" + char.ToUpperInvariant(vid[0]) + vid.Substring(1)), MoreMineTitle(m.Value), m.Key.c, Hat(m.Key.c.x, m.Key.c.y), 11f, s, Hat(s.x, s.y)); list[list.Count - 1].underground = true;
            }
            return list;
        }

        /// <summary>The nearest point of these roads: open ground to stand on.</summary>
        static Vector2 OnWay(List<Road> ways, Vector2 c)
        {
            var best = c; float d = float.MaxValue;
            foreach (var r in ways) foreach (var p in r.pts) { float e = (p - c).sqrMagnitude; if (e < d) { d = e; best = p; } }
            return best;
        }
    }
}
