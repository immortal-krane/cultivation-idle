// Great buildings one can go into: halls, towers, palaces and gates with several ways in, several insides, hallways and
// upper floors. The kit says what a building has in its open model's sockets, `insides` (KitStreet.cs, KitInside); a
// building without that is a house, a shop or a hall of the sect, and FoothillsRooms.cs opens it as it always did.
//
// Each inside is a room model of its own (`<name>Room<n>`) with a Doorway of its own: its own hours, people and lamps. A
// `joined` one has no way in from outside: a hallway of its neighbour leads to it, and the two come in and go together.
using System.Collections.Generic;
using AscendantDao.Game;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        internal static bool Deep(KitStreet.Variant v) { return v != null && v.sockets != null && v.sockets.insides != null && v.sockets.insides.Length > 0; }

        static bool HasDoors(KitStreet.KitInside s) { return s.doors != null && s.doors.Length > 0; }

        /// <summary>Where one comes into an inside: its first door, or for a joined one the hallway's end.</summary>
        static KitStreet.KitWay EntryOf(KitStreet.KitInside s) { return HasDoors(s) ? s.doors[0] : s.entry; }

        /// <summary>What the kit has not got right yet for this building, or null.</summary>
        static string NotReady(string of, KitStreet.Variant v)
        {
            bool any = false;
            foreach (var s in v.sockets.insides)
            {
                string room = of + "Room" + s.room;
                if (!roomsOf.ContainsKey(of) || !kitVars.Exists(o => o.name == room)) return "no " + room;
                if (s.within == null || s.within.Length == 0) return "no `within` for " + room;
                if (!HasDoors(s) && !s.joined) return room + " has no door and is not `joined`";
                if (HasDoors(s) && s.joined) return room + " is `joined` and has a door: it is one or the other";
                if (s.joined && (s.entry == null || s.entry.x == 0f && s.entry.y == 0f && s.entry.z == 0f)) return room + " is `joined` and has no `entry`"; // the reader makes a missing one 0, 0, 0
                if (HasDoors(s)) foreach (var d in s.doors) if (d.w <= 0f || d.h <= 0f) return room + " has a door without `w` or `h`";
                any |= HasDoors(s);
            }
            return any ? null : "no door";
        }

        /// <summary>A great building with its doors and insides; false: draw it closed.</summary>
        static bool GreatBuilding(Transform root, KitPick p, KitStreet.Variant v)
        {
            string of = v.name.Substring(0, v.name.Length - 4), title = of, same; if (SameInside.TryGetValue(of, out same)) of = same;
            string wrong = NotReady(of, v); if (wrong != null) { report.Add("    insides: " + title + " stays shut: " + wrong); return false; }
            var go = KitStreet.Place(root, v, kitMat, p.at, p.yaw, false);
            go.transform.localScale = new Vector3(p.mirror ? -p.sx : p.sx, p.v != null ? HeightOf(p) : 1f, p.sz);
            go.GetComponent<LODGroup>().RecalculateBounds();
            CameraShape(go.transform, v);
            if (p.v != null) Cavern(go.transform, p);

            var insides = v.sockets.insides; var all = new Doorway[insides.Length]; var hung = new List<Renderer>(); int doors = 0; float reach; string cutOff = CutOffOf(p, out reach);
            bool joined = System.Array.Exists(insides, s => s.joined); // wings joined by hallways are one house; huts on a deck, or rooms along a gallery, are not
            int seed = Mathf.Abs(Mathf.RoundToInt(p.f.c.x * 10f) * 31 + Mathf.RoundToInt(p.f.c.y * 10f) * 17);
            for (int i = 0; i < insides.Length; i++)
            {
                var s = insides[i]; var inner = new GameObject("Inside " + i).transform; inner.SetParent(go.transform, false);
                var door = all[i] = inner.gameObject.AddComponent<Doorway>(); var entry = EntryOf(s);
                door.seed = Mathf.Abs(seed + i * 7919); door.room = "Rooms/" + of + "Room" + s.room; door.use = !string.IsNullOrEmpty(s.use) ? s.use : roomsOf[of][s.room]; door.deal = DealOf(p, i); door.became = BecameOf(p, i);
                door.kind = s.kind == "inn" ? Doorway.Kind.Inn : Doorway.Kind.Home;
                door.title = title + " at " + (-p.f.c.x).ToString("0") + " E, " + (-p.f.c.y).ToString("0") + " N" + (insides.Length > 1 ? ", inside " + i : "");
                door.from = s.from; door.until = s.until; // the same hour twice, or none: always open
                door.door = ToUnity(entry.x, entry.y, entry.z); door.joined = s.joined; door.house = joined ? all : new[] { door }; door.about = Mathf.Sqrt(v.w * v.w + v.d * v.d) * 0.5f; door.cutOff = cutOff; door.cutOffReach = reach;
                var boxes = new List<Bounds>(); foreach (var b in s.within) { var box = new Bounds(ToUnity(b.x0, b.y0, b.z0), Vector3.zero); box.Encapsulate(ToUnity(b.x1, b.y1, b.z1)); box.Expand(new Vector3(0.4f, 0f, 0.4f)); /* into its walls, so a doorway between two rooms is in one of them */ boxes.Add(box); }
                door.within = boxes[0]; boxes.RemoveAt(0); door.also = boxes.ToArray();
                NoRiding(inner, door.within); foreach (var b in boxes) NoRiding(inner, b);

                var ways = new List<Doorway.Way>();
                if (HasDoors(s)) foreach (var d in s.doors) { ways.Add(WayIn(inner, d, hung)); doors++; }
                door.ways = ways.ToArray();
            }
            // Far off, where the plain model has no doorway, the leaves go with the rest of the near one.
            var group = go.GetComponent<LODGroup>(); var lods = group.GetLODs();
            for (int i = 0; i < 2 && i < lods.Length; i++) { var rs = new List<Renderer>(lods[i].renderers); rs.AddRange(hung); lods[i].renderers = rs.ToArray(); }
            group.SetLODs(lods);
            opened++; report.Add("  insides: " + title + " at " + (-p.f.c.x).ToString("0") + " E, " + (-p.f.c.y).ToString("0") + " N: " + insides.Length + " insides, " + doors + " ways in");
            return true;
        }

        /// <summary>What leads to a cavern: the caves and mines, and the buried court once the kit has its chambers. Until then it is a face in the rock and no more.</summary>
        static bool Leads(string name, out KeyValuePair<string, Vector2> to)
        {
            if (Behind.TryGetValue(name.StartsWith("mineMouth_") ? "mineMouth" : name, out to)) return true; // a land's own way into its mine (mouths.py)
            to = new KeyValuePair<string, Vector2>("cavernCourt", new Vector2(-11f, -8f));
            return name == "buriedCourt" && kitVars != null && kitVars.Exists(v => v.name == "cavernCourt");
        }

        static bool Leads(string name) { KeyValuePair<string, Vector2> to; return Leads(name, out to); }

        /// <summary>Why nobody can walk away from this one building, where its entry in the land's plan has a `cutOff`; or "". `reach`: how far from its middle one must still get.</summary>
        static string CutOffOf(KitPick p, out float reach)
        {
            reach = 0f; var f = p.f;
            if (walls.Contains(f) && (p.v.name == "cityWallTower" || p.v.name == "cityCornerTower" || p.v.name == "redCornerTower")) { reach = f.w * 0.5f; return "its deck is over the wall, and nothing climbs to it"; } // no place of the plan; a gate in the wall is walked into like any other
            var here = places.Find(o => o.foot == f); if (here == null || land == null || land.plan == null) return "";
            foreach (var list in new[] { land.plan["places"], land.plan["posts"] })
                if (list != null) foreach (var j in list.Items) if (j["id"] != null && j["id"].AsString() == here.id && j["cutOff"] != null) { reach = Num(j, "cutOffReach", 0f); return j["cutOff"].AsString(); }
            return "";
        }

        /// <summary>One way in, in a frame of its own: its sill in the middle, +z out of the building. `leaf`: "" a pair of doors, "single" one, "none" an opening nothing shuts.</summary>
        static Doorway.Way WayIn(Transform on, KitStreet.KitWay d, List<Renderer> hung)
        {
            var at = new GameObject("Way in").transform; at.SetParent(on, false);
            at.localPosition = ToUnity(d.x, d.y, d.z); at.localRotation = Quaternion.Euler(0, -d.face, 0);
            var leaves = new List<Transform>(); BoxCollider stop = null;
            if (d.leaf != "none")
            {
                bool one = d.leaf == "single"; string leaf = one ? "leafSingle" : "leafHall";
                var size = one ? new Vector3(d.w / 1.1f, d.h / 2.3f, 1f) : new Vector3(d.w * 0.5f, d.h / 3f, 1f); // one pattern of leaf, made to each doorway
                var a = Leaf(at, leaf, new Vector3(d.w * 0.5f, 0, -0.1f), 0f); if (a != null) leaves.Add(a);
                var b = one ? null : Leaf(at, leaf, new Vector3(-d.w * 0.5f, 0, -0.1f), 180f); if (b != null) leaves.Add(b);
                foreach (var l in leaves) { l.localScale = size; hung.AddRange(l.GetComponentsInChildren<Renderer>()); }
                // What keeps you out while it is shut.
                stop = new GameObject("Shut").AddComponent<BoxCollider>(); stop.transform.SetParent(at, false);
                stop.center = new Vector3(0, d.h * 0.5f, -0.12f); stop.size = new Vector3(d.w, d.h, 0.16f);
            }
            var no = new GameObject("Off the beast here"); no.transform.SetParent(at, false);
            var zone = no.AddComponent<BoxCollider>(); zone.isTrigger = true; zone.center = new Vector3(0, 1.6f, -0.2f); zone.size = new Vector3(d.w, 3.2f, 1.2f);
            no.AddComponent<NoRide>().why = "a door";
            return new Doorway.Way { at = at, leaves = leaves.ToArray(), shut = stop, step = d.step > 0f ? d.step : 1.8f };
        }

        /// <summary>Nobody rides inside. Kept a metre in from the walls, so whoever rides by outside, or through under a gate, is not set down.</summary>
        static void NoRiding(Transform on, Bounds box)
        {
            var no = new GameObject("Off the beast here"); no.transform.SetParent(on, false);
            var zone = no.AddComponent<BoxCollider>(); zone.isTrigger = true; zone.center = box.center;
            zone.size = new Vector3(Mathf.Max(0.4f, box.size.x - 2f), box.size.y, Mathf.Max(0.4f, box.size.z - 2f));
            no.AddComponent<NoRide>().why = "a door";
        }

        /// <summary>Whether `p` is on the way in to one of a great building's doors: just before a door near the ground, and before the steps and terraces it looks out over. Not across a yard of its own.</summary>
        static bool AtGreatDoor(KitPick k, KitStreet.Variant v, Vector2 p, float r)
        {
            float hw, hd, walk; PickSize(k, out hw, out hd, out walk); var l = PickLocal(k, p); if (k.mirror) l.x = -l.x;
            foreach (var s in v.sockets.insides)
            {
                if (!HasDoors(s)) continue;
                foreach (var d in s.doors)
                {
                    float f = d.face * Mathf.Deg2Rad; var to = new Vector2(-Mathf.Sin(f), Mathf.Cos(f)); var q = l - new Vector2(-d.x * k.sx, -d.y * k.sz);
                    float edge = float.MaxValue, on = Vector2.Dot(q, to), off = Mathf.Abs(q.x * to.y - q.y * to.x);
                    if (Mathf.Abs(to.x) > 0.01f) edge = Mathf.Min(edge, (hw + d.x * k.sx * Mathf.Sign(to.x)) / Mathf.Abs(to.x));
                    if (Mathf.Abs(to.y) > 0.01f) edge = Mathf.Min(edge, (hd + d.y * k.sz * Mathf.Sign(to.y)) / Mathf.Abs(to.y));
                    if (off > d.w * 0.5f + r) continue; edge = Mathf.Max(0f, edge);
                    if (d.z < 2.5f && on > -0.5f && on < (d.step > 0f ? d.step : 1.8f) + 0.8f + r) return true;
                    float half = Mathf.Abs(to.x) > Mathf.Abs(to.y) ? hw : hd; // nearer to that side than the middle is: it looks out, not into a yard
                    if (edge < half && on > edge - 0.5f && on < edge + walk + 1.6f + r) return true;
                }
            }
            return false;
        }

        /// <summary>No ground comes up through the floors of a great building: only there, for sand and rock may lie against the rest of it.</summary>
        static bool GroundUnder(KitPick k, KitStreet.Variant v)
        {
            bool did = false; float hw, hd, walk; PickSize(k, out hw, out hd, out walk);
            foreach (var s in v.sockets.insides)
                foreach (var b in s.within)
                {
                    float x0 = -Mathf.Max(b.x0, b.x1) * k.sx - 0.8f, x1 = -Mathf.Min(b.x0, b.x1) * k.sx + 0.8f, y0 = -Mathf.Max(b.y0, b.y1) * k.sz - 0.8f, y1 = -Mathf.Min(b.y0, b.y1) * k.sz + 0.8f;
                    float most = k.at.y + Mathf.Min(b.z0, b.z1) - 0.05f; int reach = Mathf.CeilToInt(Mathf.Sqrt(hw * hw + hd * hd)) + 2;
                    int cx = Mathf.RoundToInt(k.f.c.x - X0), cz = Mathf.RoundToInt(k.f.c.y - Z0);
                    for (int gz = cz - reach; gz <= cz + reach; gz++)
                        for (int gx = cx - reach; gx <= cx + reach; gx++)
                        {
                            var l = PickLocal(k, new Vector2(X0 + gx, Z0 + gz)); if (k.mirror) l.x = -l.x; if (l.x < x0 || l.x > x1 || l.y < y0 || l.y > y1) continue;
                            if (gz < 0 || gx < 0 || gz >= FH || gx >= FW) continue; int c = gz * FW + gx; if (field[c] > most) { if (field[c] > most + 0.1f) did = true; field[c] = most; }
                        }
                }
            return did;
        }
    }
}
