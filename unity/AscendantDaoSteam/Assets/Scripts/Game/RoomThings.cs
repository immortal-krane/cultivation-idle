// The things of an ordinary house, a town's shop or a mine: its counter, its stove, a bed, a shelf. What one of them says and does is the
// engine's, by what the building is (src/steam/doorRoom.ts, kind "room"); this only knows which piece of furniture is before you. A room
// has marks for its people already (RoomPlan: where one keeps the counter, sits, sleeps, stands at the stove), and each mark is taken for
// what stands there. A room whose model names its things ("use") goes before that.
//
// The engine answers for the kinds of building that have been let into the game, and with nothing for the rest: then nothing is shown.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    static class RoomThings
    {
        struct One { public string id; public Vector3 at; public float reach; }

        /// <summary>By the engine's kind of building: what a mark of each sort is taken for, in the order they come. The last of a row stands for all that are left; "-" after it: there is no more than one of each.</summary>
        static readonly Dictionary<string, string[][]> Means = new Dictionary<string, string[][]>
        {
            { "home", new[] { Row("sit", "table", "loom"), Row("sleep", "bed"), Row("stand", "stove", "altar", "-") } },
            { "farm", new[] { Row("sit", "table"), Row("stand", "stove", "-") } },
            { "barn", new[] { Row("stand", "sacks", "wheel", "ladder", "-"), Row("sit", "sacks", "-") } },
            { "herbs", new[] { Row("keep", "counter"), Row("stand", "drawers", "scales", "furnace", "-") } },
            { "shop", new[] { Row("keep", "counter"), Row("stand", "shelf", "backroom", "-"), Row("sit", "shelf", "-") } },
            { "workshop", new[] { Row("keep", "counter"), Row("stand", "anvil", "vat", "gluepot", "-"), Row("sit", "bench", "-") } },
            { "inn", new[] { Row("keep", "counter"), Row("sit", "table"), Row("sleep", "bed"), Row("stand", "stove", "guestbook", "-") } },
            { "teahouse", new[] { Row("keep", "counter"), Row("sit", "tea"), Row("stand", "stage", "-") } },
            { "auction", new[] { Row("keep", "catalogue"), Row("stand", "rostrum", "boxes", "-"), Row("sit", "seat") } },
            { "office", new[] { Row("keep", "board", "-"), Row("stand", "board", "map", "rack", "-"), Row("sit", "records", "map", "-") } },
            { "hall", new[] { Row("sit", "desk", "bench", "exam", "shelf", "-"), Row("stand", "bench", "-") } },
            { "shrine", new[] { Row("meditate", "cushion"), Row("sit", "desk", "-"), Row("stand", "bowl", "bell", "-") } },
            { "library", new[] { Row("keep", "desk", "-"), Row("sit", "desk"), Row("stand", "shelf", "stairs", "-"), Row("meditate", "shelf", "-") } },
            { "sect", new[] { Row("keep", "counter", "-"), Row("meditate", "mat"), Row("sleep", "bed"), Row("sit", "bench", "shelf", "-"), Row("stand", "board", "rack", "stove", "-") } },
            { "cavern", new[] { Row("meditate", "mat"), Row("ore", "ore"), Row("stand", "ore", "-") } },
        };
        static string[] Row(params string[] all) { return all; }

        /// <summary>What a building is for in the client's words, by which of the rows above it goes. The engine has the same list, longer (rooms/run.ts, CALLED).</summary>
        static readonly Dictionary<string, string> Goes = new Dictionary<string, string>
        {
            { "", "home" }, { "house", "home" }, { "craft", "workshop" }, { "guard", "office" }, { "archive", "office" }, { "registry", "office" }, { "audience", "office" }, { "temple", "shrine" }, { "pagoda", "shrine" }, { "bellHall", "shrine" },
            { "scriptures", "library" }, { "study", "library" }, { "court", "cavern" }, { "restaurant", "inn" }, { "herbHall", "herbs" },
            { "mission", "sect" }, { "infirmary", "sect" }, { "refectory", "sect" }, { "talismans", "sect" }, { "armoury", "sect" }, { "meditation", "sect" }, { "lecture", "sect" }, { "treasury", "sect" }, { "pills", "sect" }, { "pillHall", "sect" }, { "beastHall", "sect" }, { "starHall", "sect" }, { "quarters", "sect" }, { "council", "sect" }, { "throne", "sect" }, { "dorm", "sect" },
        };

        static readonly Dictionary<Component, One[]> known = new Dictionary<Component, One[]>();

        /// <summary>The word the engine is given for a house.</summary>
        static string Use(Doorway d)
        {
            if (d.kind == Doorway.Kind.Inn) return "inn"; string title = d.title ?? "";
            if (d.kind == Doorway.Kind.Teahouse) return title.StartsWith("restaurant", System.StringComparison.Ordinal) ? "restaurant" : "teahouse";
            if (d.use == "hall" && d.trade != "cultivation") return "elsewhere"; // a bell temple, a gate house: nobody keeps the unions' rolls there
            if (d.use.Length > 0 && d.use != "shop" && d.use != "house") return d.use; if (d.trade == "craft") return "workshop"; if (d.kind == Doorway.Kind.Shop || d.use == "shop") return "shop";
            if (title.Contains("Barn") || title.Contains("Shed") || title.Contains("Mill") || title.StartsWith("countryStore", System.StringComparison.Ordinal)) return "barn";
            return d.trade == "farm" || title.StartsWith("farm", System.StringComparison.Ordinal) ? "farm" : "house";
        }

        /// <summary>What of a room is before them: the id for the engine and where it is, or false.</summary>
        internal static bool Beside(SaveKeeper keeper, Vector3 you, out string id, out Vector3 at, out float yaw)
        {
            id = null; at = Vector3.zero; yaw = 0f; var land = Land.Now; if (land == null || land.spots.Length == 0) return false; /* only where something new is switched on */ var u = Underground.Now;
            if (u != null) return u.Plan != null && u.place.Length == 0 && In(keeper, u, u.Plan, "cavern", u.seed, u.Mouth, you, ref id, ref at, ref yaw);
            foreach (var d in Doorway.All)
            {
                if (d == null || School.Keeps(d.use)) continue;
                if (d.Occupied && d.Plan != null) return In(keeper, d, d.Plan, Use(d), d.seed, d.transform.position, you, ref id, ref at, ref yaw);
                // A home is knocked at from outside: right before its leaves.
                if (d.Great || d.kind != Doorway.Kind.Home || d.use.Length > 0) continue; var to = d.DoorAt - you; if (Mathf.Abs(to.y) > 1.2f) continue; to.y = 0f; if (to.sqrMagnitude > 1.7f * 1.7f) continue;
                at = d.DoorAt; yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; id = Id(keeper, d.transform.position, Use(d), "door", d.seed); return id != null;
            }
            return false;
        }

        static bool In(SaveKeeper keeper, Component house, RoomPlan plan, string use, int seed, Vector3 stands, Vector3 you, ref string id, ref Vector3 at, ref float yaw)
        {
            One[] all; if (!known.TryGetValue(house, out all)) { if (known.Count > 200) known.Clear(); known[house] = all = Of(plan, use); }
            int near = -1; float best = 1f; var p = plan.transform.InverseTransformPoint(you);
            for (int i = 0; i < all.Length; i++) { var w = plan.transform.TransformPoint(all[i].at) - you; if (Mathf.Abs(w.y) > 1.5f) continue; w.y = 0f; float d = w.magnitude / all[i].reach; if (d < best) { best = d; near = i; } }
            if (near < 0) return false; at = plan.transform.TransformPoint(all[near].at); var to = at - you; yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg; id = Id(keeper, stands, use, all[near].id, seed); return id != null;
        }

        static One[] Of(RoomPlan plan, string use)
        {
            var list = new List<One>(); foreach (var q in plan.places) if (q.act == "use" && !string.IsNullOrEmpty(q.look)) list.Add(new One { id = q.look, at = q.at, reach = 1.7f });
            string goes; if (!Goes.TryGetValue(use, out goes)) goes = use; string[][] rows; if (list.Count > 0 || !Means.TryGetValue(goes, out rows)) return list.ToArray();
            foreach (var row in rows)
            {
                int k = 1; bool once = row[row.Length - 1] == "-"; int last = row.Length - (once ? 2 : 1);
                foreach (var q in plan.places)
                {
                    if (q.act != row[0]) continue; if (k > last) { if (once) break; k = last; }
                    list.Add(new One { id = row[k++], at = q.at, reach = q.act == "keep" ? 2.4f : 1.7f }); // the counter's mark is behind it, and one stands before it
                }
            }
            return list.ToArray();
        }

        /// <summary>"land/town/use/thing@hour#seed", or null where no town is.</summary>
        static string Id(SaveKeeper keeper, Vector3 stands, string use, string thing, int seed)
        {
            string land = TileStreamer.HereId, town = Town(keeper, land, stands); return town == null ? null : land + "/" + town + "/" + use + "/" + thing + "@" + School.Hour + "#" + seed;
        }

        /// <summary>One sits down at it: of all it lets one do, nothing else is answered with words alone (doorRoom.ts, "sit").</summary>
        internal static bool Seat(string id)
        {
            int a = id.LastIndexOf('/') + 1, b = id.IndexOf('@'); string thing = b > a ? id.Substring(a, b - a) : ""; return thing == "table" || thing == "tea" || thing == "seat" || thing == "cushion" || thing == "mat" || thing == "desk";
        }

        static string townOf; static Vector3 townAt; static string townIn = "";
        /// <summary>The town or village a house belongs to: the nearest of its land. The land's own town goes by the land's name.</summary>
        static string Town(SaveKeeper keeper, string land, Vector3 at)
        {
            if (land == townIn && (at - townAt).sqrMagnitude < 1f) return townOf; townIn = land; townAt = at; townOf = null; float most = float.MaxValue; if (keeper.places == null) return null;
            foreach (var p in keeper.places)
            {
                if (p.region != land) continue; bool main = p.id == SaveKeeper.Arrival; if (!main && !p.id.StartsWith("town:", System.StringComparison.Ordinal)) continue;
                var d = p.centre - at; d.y = 0f; if (d.sqrMagnitude >= most) continue; most = d.sqrMagnitude; townOf = main ? land : p.id.Substring(5);
            }
            return townOf;
        }
    }
}
