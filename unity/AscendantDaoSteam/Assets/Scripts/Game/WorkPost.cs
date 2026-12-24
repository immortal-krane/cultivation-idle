// What each place in a room is for, by the thing it stands at: the plan of a room says only that somebody may stand, sit or lie
// there. A thing named by the kit ("use" marks) says it best; without one it goes by what the building is for and which of its
// places it is, as RoomThings.cs gives the player their buttons, so that the smith stands where the player finds the anvil.
// Who takes which is Core/Posts.cs, and when, Core/DayPlan.cs. A bed nobody can walk up to is found out here, on another thread, and used
// by nobody; the land's report names it (Editor/PeopleReport.cs).
//
// Compiled, and its sums tried on every room of the kit, outside Unity; not seen there yet (docs/world-plan/improve/PEOPLE.md).
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class WorkPost
    {
        /// <summary>Somebody at their post does a stroke of work there: who, and at what. For whoever gives it a sound.</summary>
        public static event Action<Transform, PostKind> Struck;
        internal static void Strike(Transform who, PostKind at) { Struck?.Invoke(who, at); }

        static readonly PostKind[] Home = { PostKind.Stove, PostKind.Altar, PostKind.Stand }, Forge = { PostKind.Forge, PostKind.Stove, PostKind.Stove, PostKind.Stand }, Herbs = { PostKind.Shelf, PostKind.Desk, PostKind.Stove, PostKind.Stand },
            Shop = { PostKind.Shelf, PostKind.Goods, PostKind.Stand }, Library = { PostKind.Shelf, PostKind.Shelf, PostKind.Stand }, Office = { PostKind.Board, PostKind.Desk, PostKind.Shelf, PostKind.Stand }, Inn = { PostKind.Stove, PostKind.Stand }, Plain = { PostKind.Stand };

        /// <summary>What a building is for, in one word: its own use, or its trade.</summary>
        internal static string UseOf(Doorway d, Household.House h)
        {
            if (h.use.Length > 0 && h.use != "shop" && h.use != "house") return h.use; if (h.kind == Doorway.Kind.Inn) return "inn"; if (h.kind == Doorway.Kind.Teahouse) return "teahouse"; string trade = d != null ? d.trade ?? "" : "", title = d != null ? d.title ?? "" : "";
            if (trade == "craft") return "workshop"; if (title.IndexOf("herb", StringComparison.OrdinalIgnoreCase) >= 0 || title.IndexOf("pharmac", StringComparison.OrdinalIgnoreCase) >= 0) return "herbs"; return h.kind == Doorway.Kind.Shop || h.use == "shop" ? "shop" : "home";
        }

        static PostKind[] Standing(string use)
        {
            switch (use)
            {
                case "home": case "farm": return Home; case "workshop": case "forge": return Forge; case "herbs": case "herbHall": case "pills": case "pillHall": return Herbs; case "shop": case "store": return Shop;
                case "library": case "scriptures": case "study": case "archive": return Library; case "office": case "guard": case "registry": case "audience": return Office; case "inn": case "restaurant": return Inn;
            }
            return Plain;
        }
        static PostKind Sitting(string use, int nth)
        {
            switch (use) { case "workshop": case "forge": return PostKind.Bench; case "library": case "scriptures": case "study": case "archive": case "office": case "registry": case "talismans": return PostKind.Desk; }
            return PostKind.Seat;
        }

        /// <summary>A room's posts, each with the number of its place in the plan.</summary>
        internal static Posts Of(RoomPlan plan, string use)
        {
            var all = plan.places; var o = new Posts(all.Length); int stands = 0, sits = 0; var row = Standing(use);
            for (int i = 0; i < all.Length; i++)
            {
                var kind = PostKind.None;
                switch (all[i].act)
                {
                    case "keep": kind = PostKind.Counter; break; case "sleep": kind = PostKind.Bed; break; case "meditate": kind = PostKind.Mat; break;
                    case "sit": kind = Named(all, i, true); if (kind == PostKind.None) kind = Sitting(use, sits); sits++; break;
                    case "stand": kind = Named(all, i, false); if (kind == PostKind.None) kind = row[Mathf.Min(stands, row.Length - 1)]; stands++; break;
                }
                o.Add(kind, kind != PostKind.None);
            }
            return o;
        }

        /// <summary>By the thing with a name nearest to it, within an arm and a stride.</summary>
        static PostKind Named(RoomPlan.Place[] all, int i, bool sits)
        {
            var best = PostKind.None; float most = 1.7f * 1.7f;
            foreach (var u in all)
            {
                if (u.act != "use") continue; var kind = Posts.KindOf(u.look); if (kind == PostKind.None || kind == PostKind.Bed || sits && kind != PostKind.Seat && kind != PostKind.Desk && kind != PostKind.Bench && kind != PostKind.Loom) continue;
                var d = u.at - all[i].at; if (Mathf.Abs(d.y) > 1.2f) continue; d.y = 0f; if (d.sqrMagnitude < most) { most = d.sqrMagnitude; best = kind; }
            }
            return best;
        }

        // ------------------------------------------------------------------ beds

        /// <summary>What of a room stops one, in the building's own frame, mirrored or not.</summary>
        static RoomReach.Box[] Boxes(RoomPlan plan)
        {
            var solid = plan.solid.transform; var from = plan.solid.GetComponents<BoxCollider>(); var o = new RoomReach.Box[from.Length]; Vector3 off = solid.localPosition, by = solid.localScale;
            for (int i = 0; i < from.Length; i++) { var c = Vector3.Scale(from[i].center, by) + off; var s = Vector3.Scale(from[i].size, new Vector3(Mathf.Abs(by.x), Mathf.Abs(by.y), Mathf.Abs(by.z))) * 0.5f; o[i] = new RoomReach.Box { x0 = c.x - s.x, y0 = c.y - s.y, z0 = c.z - s.z, x1 = c.x + s.x, y1 = c.y + s.y, z1 = c.z + s.z }; }
            return o;
        }

        /// <summary>For each place why nobody can get into the bed there, or null. `ground`: the height of the ground floor. Touches nothing of Unity's once it is under way.</summary>
        public static Func<string[]> Beds(RoomPlan plan)
        {
            if (plan.solid == null) return null; var all = plan.places; bool any = false; float ground = float.MaxValue; foreach (var p in all) { if (p.act == "use") continue; any |= p.act == "sleep"; ground = Mathf.Min(ground, p.act == "sleep" ? p.at.y - 0.5f : p.at.y); } if (!any) return null; var boxes = Boxes(plan);
            return () =>
            {
                float x0 = float.MaxValue, z0 = float.MaxValue, x1 = float.MinValue, z1 = float.MinValue; foreach (var p in all) { x0 = Math.Min(x0, p.at.x - 1.5f); x1 = Math.Max(x1, p.at.x + 1.5f); z0 = Math.Min(z0, p.at.z - 1.5f); z1 = Math.Max(z1, p.at.z + 1.5f); }
                var reach = new RoomReach(boxes, x0, z0, x1, z1); var o = new string[all.Length];
                for (int i = 0; i < all.Length; i++) { var p = all[i]; if (p.act != "sleep") continue; int n = p.way != null ? p.way.Length : 0; bool told = n > 1; var last = told ? p.way[n - 1] : Vector3.zero; o[i] = reach.Bed(p.at.x, p.at.y, p.at.z, p.facing.x, p.facing.z, told, last.x, ground, last.z); }
                return o;
            };
        }

        static readonly Dictionary<string, Task<string[]>> looked = new Dictionary<string, Task<string[]>>();
        /// <summary>The same, once for each kind of room, on another thread: null until it is known, or when there is no bed.</summary>
        internal static string[] BedsOf(RoomPlan plan, string room)
        {
            Task<string[]> t; if (!looked.TryGetValue(room, out t)) { var find = Beds(plan); looked[room] = t = find == null ? null : Task.Run(find); }
            return t != null && t.Status == TaskStatus.RanToCompletion ? t.Result : null;
        }

        // ------------------------------------------------------------------ from one place to another

        /// <summary>From one place to another over the floor both have ways on, into `into`; false: their ways have nothing in common, not even the door.</summary>
        internal static bool Between(RoomPlan.Place a, RoomPlan.Place b, List<Vector3> into)
        {
            into.Clear(); if (a.way == null || b.way == null) return false; int shared = 0; while (shared < a.way.Length && shared < b.way.Length && (a.way[shared] - b.way[shared]).sqrMagnitude < 0.0025f) shared++;
            int n = WayBetween.Steps(a.way.Length, b.way.Length, shared); for (int k = 0; k < n; k++) { bool other; int i = WayBetween.Step(k, a.way.Length, shared, out other); into.Add(other ? i < b.way.Length ? b.way[i] : b.at : a.way[i]); }
            return n > 0;
        }
    }
}
