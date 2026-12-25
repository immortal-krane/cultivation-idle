// Who does the work of a house that has become something else (shared/world/house-kinds.json): the doctor of a clinic, the cook of an eatery, the
// master of an academy. Nobody new comes: it is one of those who live there already, or who are there by day, and they keep their looks, their
// bed and their number. One row for each kind of house; the first of the household who fits has the first work, the next one the second, if there is one.
// Pure, so that it can be tried without Unity (unity/tools/house-kinds.mjs, unity/Core.Tests/PeopleTests.cs); Household.cs gives it out.
//
// A row: the kind: what they are | what they live by (DayPlan.cs) | from | until | the things they work at, best first (HouseKinds.cs) | who fits, best first || the second
using System;
using System.Collections.Generic;
using System.Globalization;

namespace AscendantDao.Game
{
    public static class HouseWork
    {
        public sealed class Role { public string name; public Trade trade; public float from, until; public string[] at, fits; }

        static readonly string[] Rows =
        {
            "clinic: doctor | Pharmacist | 7.5 | 19 | counter cabinet bed | oldMan oldWoman scholar || doctor's helper | Pharmacist | 8 | 18 | bed cabinet counter | townswoman washerwoman",
            "eatery: cook | Host | 8.5 | 21 | stove counter | townswoman washerwoman townsman || waiter | Host | 10 | 21 | table counter guestbook | townsman",
            "academy: master | Elder | 7 | 18 | line floor notice shelf | sectElder oldMan townsman",
            "arena: ring master | Guard | 9 | 20 | ring ranking posts rack | townsman guard oldMan",
            "exam: examiner | Scholar | 8 | 17 | papers list stone | scholar oldMan",
            "guild: guild clerk | Scholar | 8 | 18 | desk map | scholar oldMan townsman || carrier | Porter | 8 | 18 | yard map | townsman",
            "bounty: bounty clerk | Scholar | 7.5 | 19 | counter board shelf | guard scholar townsman",
            "office: clerk | Scholar | 8 | 17 | records map board | scholar oldMan",
            "hall: union clerk | Scholar | 8 | 18 | desk shelf exam | scholar oldMan townsman",
            "bathhouse: bath keeper | Host | 9 | 21 | towels bench | oldWoman townswoman || stoker | Host | 8 | 20 | stove | townsman washerwoman",
            "library: bookkeeper | Librarian | 8 | 18.5 | desk shelf | scholar oldMan",
            "property: land clerk | Scholar | 8 | 17.5 | desk plans model | scholar townsman",
            "strongroom: storekeeper | Shopkeeper | 7 | 19 | desk shelves cage | townsman oldMan",
            "nursery: beast keeper | Farmer | 6.5 | 19 | pen table larder eggs | washerwoman townsman",
            "garden: gardener | Farmer | 6.5 | 18 | beds shed bench | oldWoman oldMan",
            "stable: groom | Farmer | 6 | 19.5 | box tack loft | townsman oldMan",
            "clanhall: keeper of the boards | Elder | 7 | 18 | book boards table | sectElder oldMan",
            "ferryOffice: ticket clerk | Shopkeeper | 6 | 19 | window rope | townswoman townsman",
            "pavilion: host of the talks | Elder | 9 | 20 | post table benches | sectElder scholar oldMan",
            "discipline: warden | Guard | 7 | 20 | rules bench cell | guard townsman",
            "shrine: temple keeper | Monk | 6 | 19.5 | desk bowl sutras bell | monk oldMan oldWoman",
            "chamber: keeper of the quiet rooms | Monk | 6.5 | 20 | desk lever | monk oldMan",
            "antiques: dealer | Shopkeeper | 8.5 | 19 | counter shelf | oldMan townsman",
            "potter: potter | Smith | 7.5 | 18.5 | wheel kiln shelf | townsman oldMan",
            "alchemist: pill seller | Pharmacist | 8 | 19 | counter cabinet | townswoman townsman || pill maker | Pharmacist | 8 | 18 | furnace cabinet counter | oldMan",
            "herbs: herbalist | Pharmacist | 8 | 19 | counter drawers scales | oldMan oldWoman",
            "refinery: refiner | Smith | 7.5 | 18.5 | crucible bench counter | townsman oldMan",
            "smithy: smith | Smith | 7 | 18.5 | anvil bench vat gluepot counter | townsman oldMan",
            "appraiser: appraiser | Scholar | 9 | 18 | table counter shelf | oldMan scholar",
            "courier: postmaster | Shopkeeper | 6.5 | 19 | counter shelf map | townsman oldMan",
            "inn: innkeeper | Host | 7.5 | 21 | counter guestbook table | townswoman townsman || cook | Host | 9 | 20.5 | stove | washerwoman",
            "teahouse: tea maker | Host | 8 | 21 | counter tea | oldMan townswoman",
            "jeweller: jeweller | Smith | 8.5 | 18.5 | counter wheel dishes | oldMan townsman",
            "fishShop: fishmonger | Shopkeeper | 6 | 17 | slab counter wall | washerwoman townsman",
            "paperShop: paper maker | Smith | 7.5 | 18 | vat ropes desk | washerwoman townswoman",
            "bank: money changer | Shopkeeper | 8.5 | 18 | counter board | oldMan townsman",
            "talismanShop: talisman writer | Scholar | 8.5 | 18.5 | desk counter | scholar oldMan",
            "formationShop: formation maker | Scholar | 8.5 | 18.5 | tray counter shelf | scholar oldMan",
            "beastShop: beast seller | Shopkeeper | 7 | 19 | counter pen | townsman",
            "armourer: armourer | Smith | 7.5 | 18.5 | fire counter stand | townsman",
            "weaponShop: weapon seller | Shopkeeper | 8 | 19 | counter stone rack | townsman",
            "brewery: brewer | Shopkeeper | 8 | 19 | counter vats yeast | oldMan townsman",
            "tailor: tailor | Weaver | 8 | 18.5 | counter cloth thread | townswoman oldWoman",
            "joinery: joiner | Smith | 7.5 | 18.5 | bench timber counter | townsman oldMan",
            "shipyard: shipwright | Smith | 7 | 18.5 | counter drawings | townsman oldMan",
        };
        static readonly Dictionary<string, Role[]> roles = new Dictionary<string, Role[]>();
        static readonly Role[] None = new Role[0];
        static HouseWork()
        {
            foreach (var row in Rows)
            {
                int c = row.IndexOf(':'); var two = row.Substring(c + 1).Split(new[] { "||" }, StringSplitOptions.None); var o = new Role[two.Length];
                for (int i = 0; i < o.Length; i++)
                {
                    var p = two[i].Split('|'); o[i] = new Role { name = p[0].Trim(), trade = (Trade)Enum.Parse(typeof(Trade), p[1].Trim()), from = float.Parse(p[2].Trim(), CultureInfo.InvariantCulture), until = float.Parse(p[3].Trim(), CultureInfo.InvariantCulture), at = Of(p, 4), fits = Of(p, 5) };
                }
                roles.Add(row.Substring(0, c), o);
            }
        }
        static string[] Of(string[] p, int i) { return i < p.Length ? p[i].Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries) : new string[0]; }

        /// <summary>The kinds of house somebody works in. Not a home, a farm, a store or a mine; a stall and the sect's halls have their own people.</summary>
        public static ICollection<string> Kinds { get { return roles.Keys; } }
        /// <summary>What there is to do in a house of this word, the most needed first.</summary>
        public static Role[] For(string word) { string kind = string.IsNullOrEmpty(word) ? null : HouseKinds.KindOf(word); Role[] r; return kind != null && roles.TryGetValue(kind, out r) ? r : None; }

        /// <summary>Which of these people does it: by their looks, best first, else the first there is. null: they cannot (a child, somebody with a place of their own). -1: nobody can, and nobody comes.</summary>
        public static int Who(Role r, IList<string> looks)
        {
            foreach (var fit in r.fits) for (int i = 0; i < looks.Count; i++) if (looks[i] == fit) return i;
            for (int i = 0; i < looks.Count; i++) if (looks[i] != null) return i; return -1;
        }

        /// <summary>
        /// The mark of the room they work at: the nearest one to the first of their things that has one beside it, else any where somebody may stand or sit down. On the ground
        /// floor, where people come in. `free`: whether a mark may be taken. -1: there is none, and they do what they find.
        /// </summary>
        public static int Post(Role r, IList<HouseKinds.Found> found, IList<HouseKinds.Mark> marks, float floor, Func<int, bool> free)
        {
            foreach (var thing in r.at)
            {
                int best = -1; float most = 1.6f;
                foreach (var f in found)
                {
                    if (f.thing != thing) continue;
                    for (int i = 0; i < marks.Count; i++)
                    {
                        if (!Works(marks[i], floor) || Math.Abs(marks[i].y - f.y) > 0.8f || !free(i)) continue;
                        float x = Math.Max(0f, Math.Abs(marks[i].x - f.x) - f.hx), z = Math.Max(0f, Math.Abs(marks[i].z - f.z) - f.hz), d = (float)Math.Sqrt(x * x + z * z); if (d < most) { most = d; best = i; }
                    }
                }
                if (best >= 0) return best;
            }
            foreach (var act in new[] { "keep", "stand", "sit" }) for (int i = 0; i < marks.Count; i++) if (marks[i].act == act && Works(marks[i], floor) && free(i)) return i;
            return -1;
        }
        static bool Works(HouseKinds.Mark m, float floor) { return (m.act == "keep" || m.act == "stand" || m.act == "sit") && string.IsNullOrEmpty(m.look) && m.y < floor + 1f; }
    }
}
