// The cave abode's furniture, arranged from the Steam client (roadmap stage 62): the website's own
// placing rules (src/data/abodeRooms.ts standBlocker, cutOff, placeProblem; src/engine/systems/furniture.ts
// roomPieces and moveFurniture), word for word, so a piece the website refuses is refused here too.
// The numbers come from shared/layout/abode.json; shared/vectors/abode-place.json holds the website's
// answers, which steam/abode/Tests checks this against.
//
// Plain C# 9 with no Unity, like the Steam client's Assets/Scripts/Core: it belongs there beside
// Crossplay.cs once the Unity project takes it (it uses that folder's JsonValue and CloudSum).
//
// Coordinates: the save keeps the website's (x east, z towards the back wall, rot radians about the
// vertical, 0 facing the door). Unity's room is the same room seen through a mirror on x (Abode.cs):
// local (-x, 0, z), turned -rot. ToUnity and FromUnity are the one place that is done.
using System;
using System.Collections.Generic;

namespace AscendantDao.Crossplay
{
    public sealed class Furnishing
    {
        public string Kind;
        public double X, Z, Rot;
        public bool Own;

        public static Furnishing From(JsonValue p)
        {
            var own = p["own"];
            return new Furnishing { Kind = p["kind"].AsString(), X = p["x"].Number, Z = p["z"].Number, Rot = p["rot"].Number, Own = own != null && own.Kind == JsonKind.Bool && own.Bool };
        }

        public JsonValue ToJson()
        {
            var o = JsonValue.NewObject();
            o["kind"] = JsonValue.Of(Kind);
            o["x"] = JsonValue.Of(X);
            o["z"] = JsonValue.Of(Z);
            o["rot"] = JsonValue.Of(Rot);
            if (Own) o["own"] = JsonValue.Of(true);
            return o;
        }

        public Furnishing With(double x, double z, double rot) { return new Furnishing { Kind = Kind, X = x, Z = z, Rot = rot, Own = Own }; }
    }

    public sealed class AbodeEdit
    {
        struct Foot { public double X, Z, Hw, Hd, Rot; }
        struct Def { public string Name; public double W, D; public bool Solid; public string ItemId; }

        readonly JsonValue shared;
        readonly Dictionary<string, Def> defs = new Dictionary<string, Def>();
        readonly HashSet<string> reached = new HashSet<string>();
        readonly double roomW, roomD, entryX, entryZ, body, arm, cell, door;
        readonly int nx, nz;

        public AbodeEdit(JsonValue sharedAbode)
        {
            shared = sharedAbode;
            var room = shared["room"];
            roomW = room["w"].Number;
            roomD = room["d"].Number;
            entryX = room["entry"]["x"].Number;
            entryZ = room["entry"]["z"].Number;
            var rules = shared["rules"];
            body = rules["body"].Number;
            arm = rules["arm"].Number;
            cell = rules["cell"].Number;
            door = rules["door"].Number;
            foreach (var k in rules["reached"].Items) reached.Add(k.AsString());
            nx = (int)Math.Round(roomW / cell);
            nz = (int)Math.Round(roomD / cell);
            var f = shared["furniture"];
            foreach (var kind in f.Keys)
            {
                var d = f[kind];
                defs[kind] = new Def { Name = d["name"].AsString(), W = d["w"].Number, D = d["d"].Number, Solid = d["solid"].Bool, ItemId = d["itemId"]?.AsString() };
            }
        }

        // ── Coordinates ─────────────────────────────────────────────────────────────────────────────

        /// <summary>A web point and turn, as the Unity room's local position (x, z) and yaw in degrees.</summary>
        public static void ToUnity(double x, double z, double rot, out double localX, out double localZ, out double yawDeg)
        {
            localX = -x;
            localZ = z;
            yawDeg = -rot * 180.0 / Math.PI;
        }

        /// <summary>The Unity room's local position and yaw, back as the web's, the turn kept in [0, 2π).</summary>
        public static void FromUnity(double localX, double localZ, double yawDeg, out double x, out double z, out double rot)
        {
            // Unity keeps floats: a piece the web set on its quarter-metre grid comes back on it.
            x = Math.Round(-localX * 4) / 4;
            z = Math.Round(localZ * 4) / 4;
            rot = -yawDeg * Math.PI / 180.0;
            rot %= Math.PI * 2;
            if (rot < 0) rot += Math.PI * 2;
            // Quarter turns, as the website turns them, come back exact (Math.PI / 2, not 1.5707963...).
            for (int q = 0; q < 4; q++) if (Math.Abs(rot - q * Math.PI / 2) < 1e-4) rot = q * (Math.PI / 2);
        }

        // ── What stands in a room ───────────────────────────────────────────────────────────────────

        public List<Furnishing> Built(string room)
        {
            var list = new List<Furnishing>();
            var r = shared["rooms"]?[room];
            if (r != null) foreach (var p in r["pieces"].Items) list.Add(Furnishing.From(p));
            return list;
        }

        /// <summary>roomPieces: as built until first changed, then the save's, with pieces an update gave the room since.</summary>
        public List<Furnishing> Pieces(JsonValue save, string room)
        {
            var kept = save?["abode"]?["placed"]?[room];
            if (kept == null || !kept.IsArray) return Built(room);
            var list = new List<Furnishing>();
            foreach (var p in kept.Items) list.Add(Furnishing.From(p));
            list.AddRange(NewSinceKept(list, room));
            return list;
        }

        List<Furnishing> NewSinceKept(List<Furnishing> kept, string room)
        {
            var have = new Dictionary<string, int>();
            foreach (var p in kept) if (!p.Own) have[p.Kind] = (have.TryGetValue(p.Kind, out var n) ? n : 0) + 1;
            var seen = new Dictionary<string, int>();
            var outList = new List<Furnishing>();
            foreach (var p in Built(room))
            {
                int k = (seen.TryGetValue(p.Kind, out var s) ? s : 0) + 1;
                seen[p.Kind] = k;
                if (k > (have.TryGetValue(p.Kind, out var h) ? h : 0)) outList.Add(p);
            }
            return outList;
        }

        public string Name(string kind) { return defs.TryGetValue(kind, out var d) ? d.Name : kind; }

        /// <summary>How many of a furniture kind wait in the Storage Ring (the save's bank).</summary>
        public int Stored(JsonValue save, string kind)
        {
            if (!defs.TryGetValue(kind, out var d) || d.ItemId == null) return 0;
            var n = save?["bank"]?[d.ItemId]?.AsNumber();
            return n.HasValue ? (int)n.Value : 0;
        }

        // ── The rules ───────────────────────────────────────────────────────────────────────────────

        Foot FootOf(Furnishing p) { var d = defs[p.Kind]; return new Foot { X = p.X, Z = p.Z, Hw = d.W / 2, Hd = d.D / 2, Rot = p.Rot }; }

        static IEnumerable<(double x, double z)> Corners(Foot p)
        {
            double c = Math.Cos(p.Rot), s = Math.Sin(p.Rot);
            int[,] signs = { { -1, -1 }, { 1, -1 }, { 1, 1 }, { -1, 1 } };
            for (int i = 0; i < 4; i++)
            {
                int a = signs[i, 0], b = signs[i, 1];
                yield return (p.X + a * p.Hw * c + b * p.Hd * s, p.Z - a * p.Hw * s + b * p.Hd * c);
            }
        }

        static bool Within(double x, double z, Foot p, double pad)
        {
            double c = Math.Cos(p.Rot), s = Math.Sin(p.Rot);
            double lx = (x - p.X) * c - (z - p.Z) * s;
            double lz = (x - p.X) * s + (z - p.Z) * c;
            return Math.Abs(lx) <= p.Hw + pad && Math.Abs(lz) <= p.Hd + pad;
        }

        static bool Overlaps(Foot a, Foot b)
        {
            foreach (var c in Corners(a)) if (Within(c.x, c.z, b, 0)) return true;
            foreach (var c in Corners(b)) if (Within(c.x, c.z, a, 0)) return true;
            return Within(a.X, a.Z, b, 0);
        }

        /// <summary>standBlocker.</summary>
        public string StandBlocker(List<Furnishing> layout, Furnishing piece, int ignore = -1)
        {
            var fp = FootOf(piece);
            foreach (var c in Corners(fp)) if (Math.Abs(c.x) > roomW / 2 || Math.Abs(c.z) > roomD / 2) return "It would go through a wall.";
            if (Within(entryX, entryZ, fp, door)) return "It would block the doorway.";
            if (!defs[piece.Kind].Solid) return null;
            for (int i = 0; i < layout.Count; i++)
            {
                if (i == ignore || !defs[layout[i].Kind].Solid) continue;
                if (Overlaps(fp, FootOf(layout[i]))) return "It would stand in the " + defs[layout[i].Kind].Name.ToLowerInvariant() + ".";
            }
            return null;
        }

        byte[] Walkable(List<Furnishing> layout)
        {
            var solids = new List<Foot>();
            foreach (var p in layout) if (defs[p.Kind].Solid) solids.Add(FootOf(p));
            bool Free(int i, int j)
            {
                double x = -roomW / 2 + (i + 0.5) * cell;
                double z = -roomD / 2 + (j + 0.5) * cell;
                if (Math.Abs(x) > roomW / 2 - body || Math.Abs(z) > roomD / 2 - body) return false;
                foreach (var s in solids) if (Within(x, z, s, body)) return false;
                return true;
            }
            var seen = new byte[nx * nz];
            int si = (int)Math.Floor((entryX + roomW / 2) / cell);
            int sj = (int)Math.Floor((entryZ + roomD / 2) / cell);
            if (!Free(si, sj)) return seen;
            var stack = new Stack<int>();
            stack.Push(si + sj * nx);
            seen[si + sj * nx] = 1;
            while (stack.Count > 0)
            {
                int c = stack.Pop();
                int i = c % nx, j = c / nx;
                foreach (var (a, b) in new[] { (i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1) })
                {
                    if (a < 0 || b < 0 || a >= nx || b >= nz || seen[a + b * nx] == 1 || !Free(a, b)) continue;
                    seen[a + b * nx] = 1;
                    stack.Push(a + b * nx);
                }
            }
            return seen;
        }

        bool Touches(byte[] seen, Foot fp, double pad)
        {
            double r = Math.Max(fp.Hw, fp.Hd) + pad;
            int i0 = Math.Max(0, (int)Math.Floor((fp.X - r + roomW / 2) / cell));
            int i1 = Math.Min(nx - 1, (int)Math.Floor((fp.X + r + roomW / 2) / cell));
            int j0 = Math.Max(0, (int)Math.Floor((fp.Z - r + roomD / 2) / cell));
            int j1 = Math.Min(nz - 1, (int)Math.Floor((fp.Z + r + roomD / 2) / cell));
            for (int j = j0; j <= j1; j++)
                for (int i = i0; i <= i1; i++)
                    if (seen[i + j * nx] == 1 && Within(-roomW / 2 + (i + 0.5) * cell, -roomD / 2 + (j + 0.5) * cell, fp, pad)) return true;
            return false;
        }

        /// <summary>cutOff: the pieces walked up to that the doorway no longer reaches, and whether `me` is shut away.</summary>
        public (List<int> pieces, bool me) CutOff(List<Furnishing> layout, double? meX = null, double? meZ = null)
        {
            var seen = Walkable(layout);
            var list = new List<int>();
            for (int i = 0; i < layout.Count; i++)
                if (reached.Contains(layout[i].Kind) && !Touches(seen, FootOf(layout[i]), body + arm)) list.Add(i);
            bool shut = meX.HasValue && !Touches(seen, new Foot { X = meX.Value, Z = meZ.Value }, 0.5);
            return (list, shut);
        }

        static bool None(byte[] a) { foreach (var v in a) if (v != 0) return false; return true; }

        /// <summary>placeProblem: standBlocker, then the way through. Only what this piece newly cuts off counts.</summary>
        public string PlaceProblem(List<Furnishing> layout, Furnishing piece, int ignore = -1, double? meX = null, double? meZ = null)
        {
            var own = StandBlocker(layout, piece, ignore);
            if (own != null) return own;
            if (meX.HasValue && defs[piece.Kind].Solid && Within(meX.Value, meZ.Value, FootOf(piece), body - 0.1)) return "You are standing there.";
            var after = new List<Furnishing>(layout);
            if (ignore >= 0) after[ignore] = piece; else after.Add(piece);
            var was = CutOff(layout, meX, meZ);
            var now = CutOff(after, meX, meZ);
            if (now.me && !was.me) return "It would shut you in, away from the doorway.";
            int at = ignore >= 0 ? ignore : layout.Count;
            var lost = now.pieces.FindAll(i => !was.pieces.Contains(i));
            if (lost.Contains(at)) return "You could not walk up to it there.";
            if (lost.Count > 0) return "It would block the way to the " + defs[after[lost[0]].Kind].Name.ToLowerInvariant() + ".";
            if (None(Walkable(after)) && !None(Walkable(layout))) return "It would block the doorway.";
            return null;
        }

        // ── The one write: a piece moved and turned ──────────────────────────────────────────────────

        /// <summary>
        /// moveFurniture: the save with the piece at `index` of `room` moved to (x, z) and turned to rot, or
        /// null with the reason the website would give. The room becomes the save's own list, as on the web;
        /// the Storage Ring is not touched, so what you own stays what you own. The checksum is made anew.
        /// </summary>
        public JsonValue Move(JsonValue save, string room, int index, double x, double z, double rot, out string refused, double? meX = null, double? meZ = null)
        {
            refused = null;
            if (save == null || !save.IsObject || save["abode"] == null) { refused = "That is not a save."; return null; }
            var rooms = save["abode"]["rooms"];
            if (room != "hall" && (rooms?[room]?.AsNumber() ?? 0) <= 0) { refused = "That room is not built."; return null; }
            var pieces = Pieces(save, room);
            if (index < 0 || index >= pieces.Count) { refused = "There is nothing there."; return null; }
            var moved = pieces[index].With(x, z, rot);
            refused = PlaceProblem(pieces, moved, index, meX, meZ);
            if (refused != null) return null;
            pieces[index] = moved;
            var data = save.DeepCopy();
            // A cloud row's checksum is made anew below; a device save's `sum` (over its text) would no longer match, so it goes.
            data.Remove("csum");
            data.Remove("sum");
            var abode = data["abode"];
            var placed = abode["placed"];
            if (placed == null || !placed.IsObject) { placed = JsonValue.NewObject(); abode["placed"] = placed; }
            var list = JsonValue.NewArray();
            foreach (var p in pieces) list.Items.Add(p.ToJson());
            placed[room] = list;
            data["csum"] = JsonValue.Of(CloudSum.Of(data));
            return data;
        }
    }
}
