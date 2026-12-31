// What stands on the upper floors (Assets/Scripts/Core/UpperFloors.cs), tried on every room of the kit with the building it is in: each floor gets
// something that belongs there, it stands on the floor and not in the furniture, and every bed, seat and stair is got to as before.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class UpperTests
{
    static Action<string, string, string> check;
    static void Is(string what, object got, object want) { check("upstairs: " + what, Convert.ToString(got, CultureInfo.InvariantCulture), Convert.ToString(want, CultureInfo.InvariantCulture)); }

    public static void Run(Action<string, string, string> with, string kit)
    {
        check = with; Words(); Floor(); OffTheStair(); if (kit != null && File.Exists(kit)) { EveryPage(kit); Kit(kit); }
    }

    static void Words()
    {
        Is("who lives there", string.Join(" ", new[] { UpperFloors.Family("weaver", ""), UpperFloors.Family("weapons mixed", ""), UpperFloors.Family("house", "Rooms/hmCoastTallHouseRoom0"), UpperFloors.Family("scholar", "Rooms/hmCoastTallHouseRoom0"), UpperFloors.Family("house", "resCommonGRoom0"), UpperFloors.Family("nobody knows", ""), UpperFloors.Family(null, null) }), "weaver arms fisher scholar family family family");
        Is("a tower has a purpose for every floor", UpperFloors.Tower("cityGateGrand", 2) + " " + UpperFloors.Tower("cityGateGrand", 4) + " [" + UpperFloors.Tower("cityGateGrand", 5) + "] " + (UpperFloors.Tower("resCommonG", 1) ?? "none"), "armoury lookout [] none");
        string bad = ""; foreach (var t in UpperFloors.Towers) for (int i = 1; i < 6; i++) { string p = UpperFloors.Tower(t, i); if (p != "" && UpperFloors.ModelsOf(p).Length == 0) bad += t + ":" + p + " "; } foreach (var h in UpperFloors.Houses) if (UpperFloors.ModelsOf(h).Length == 0) bad += h + " "; Is("every purpose has its things", bad, "");
        string none = ""; foreach (var w in HouseTrades.Dealt) if (w != "house" && UpperFloors.Family(w, "") == "family") none += w + " "; Is("every trade a house is dealt has its stock upstairs", none, "");
    }

    static HouseKinds.Box B(float x0, float x1, float y0, float y1, float z0, float z1) { return new HouseKinds.Box { x0 = x0, x1 = x1, y0 = y0, y1 = y1, z0 = z0, z1 = z1 }; }
    static void Floor()
    {
        // A floor of 5 by 4 m at 3 m, walls round it, a stair coming up in one corner and a bed in the other.
        var boxes = new List<HouseKinds.Box> { B(3f, 5f, 3f, 3.5f, 0f, 1f), B(1f, 5f, 2.8f, 3f, 0f, 4f), B(0f, 1f, 2.8f, 3f, 2.6f, 4f), B(-.1f, 0f, 3f, 6f, 0f, 4f), B(5f, 5.1f, 3f, 6f, 0f, 4f), B(0f, 5f, 3f, 6f, -.1f, 0f), B(0f, 5f, 3f, 6f, 4f, 4.1f) };
        var ramp = new List<float[]> { new[] { 0f, 0f, 0f, 1f, 0f, 0f, 0f, 3f, 2.6f, 1f, 3f, 2.6f } }; var heads = UpperFloors.Stairs(ramp, 3f, boxes); Is("a stair's head is before its last step", heads.Count + " " + heads[0].x.ToString("0.00") + " " + heads[0].z.ToString("0.00"), "1 0.50 2.95");
        var marks = new[] { new HouseKinds.Mark { act = "sleep", x = 4.8f, y = 3.5f, z = 0.5f } }; var inside = new[] { 0f, 0f, 5f, 4f }; Func<string, HouseKinds.Size?> size = m => m == "sleeveRack" ? new HouseKinds.Size { w = 1.4f, d = 0.4f, h = 1.8f } : m == "sutraChest" ? new HouseKinds.Size { w = 1.2f, d = 0.5f, h = 0.8f } : (HouseKinds.Size?)null;
        var s = new UpperFloors.Storey(boxes.ToArray(), 1, marks, heads, null, 3f, inside); var put = s.Dress("family", 0, size); Is("a rack and a chest find a wall", string.Join(" ", put.Select(p => p.model)), "sleeveRack sutraChest"); Is("the bed is still walked to", s.Whole(), true);
        var again = new UpperFloors.Storey(boxes.ToArray(), 1, marks, heads, null, 3f, inside).Dress("family", 0, size); Is("the same room is dressed the same way twice", string.Join(";", put.Select(p => p.x + "," + p.z + "," + p.yaw)) == string.Join(";", again.Select(p => p.x + "," + p.z + "," + p.yaw)), true);
        boxes.Add(B(2f, 2.1f, 3f, 6f, 0f, 3.2f)); s = new UpperFloors.Storey(boxes.ToArray(), 1, marks, heads, null, 3f, inside); put = s.Dress("family", 0, size); Is("nothing is put in the one way through", put.All(p => p.x + p.hx < 1.7f || p.x - p.hx > 2.4f || p.z + p.hz < 3.2f) && s.Whole(), true);
    }

    /// <summary>What a trade puts in on the ground floor keeps off the stair, which is no box of the room (HouseKinds.Find; the needle house's board stood on its stair).</summary>
    static void OffTheStair()
    {
        var slope = B(-2.9f, 2.2f, 0f, 3.6f, -3f, -1.8f); var on = HouseKinds.Stair(slope, 0f).Value; var marks = new[] { new HouseKinds.Mark { act = "sit", look = "", x = 0f, y = 0f, z = 1f, way = new[] { 0f, 2.6f, 0f, 1f } } }; Func<string, HouseKinds.Size?> size = m => m == "goodsStove" ? new HouseKinds.Size { w = 1.2f, d = 0.8f, h = 1f } : (HouseKinds.Size?)null;
        Func<List<HouseKinds.Box>, HouseKinds.Found> stove = s => HouseKinds.Find("inn", new HouseKinds.Box[0], marks, 0f, -6f, -3f, 6f, 3f, size, null, s).Find(f => f.model == "goodsStove"); Func<HouseKinds.Found, bool> clear = f => f.model != null && (f.x - f.hx >= on.x1 || f.x + f.hx <= on.x0 || f.z - f.hz >= on.z1 || f.z + f.hz <= on.z0);
        Is("without the stair told, a stove is put on it", clear(stove(null)), false); Is("a stove keeps off the stair and its two ends", clear(stove(new List<HouseKinds.Box> { slope })), true);
        Is("a stair of the next floor up is not in the way", HouseKinds.Stair(B(0f, 4f, 3.6f, 7f, 0f, 1f), 0f) == null, true);
    }

    // ------------------------------------------------------------------ the kit

    /// <summary>Every trade in every room of the kit that has a stair: what the room told of before it knew the stair it tells of still, and nothing stands on a flight.</summary>
    static void EveryPage(string path)
    {
        string dir = Path.GetDirectoryName(path); var by = new Dictionary<string, JsonValue>(); foreach (var v in JsonValue.Parse(File.ReadAllText(path))["variants"].Items) by[v["name"].AsString()] = v; int rooms = 0, tried = 0; var gone = new List<string>(); var on = new List<string>(); Func<JsonValue, string, float> f = (j, k) => (float)j[k].Number;
        Func<JsonValue, HouseKinds.Box> box = b => B(-Math.Max(f(b, "x0"), f(b, "x1")), -Math.Min(f(b, "x0"), f(b, "x1")), f(b, "z0"), f(b, "z1"), -Math.Max(f(b, "y0"), f(b, "y1")), -Math.Min(f(b, "y0"), f(b, "y1")));
        Func<string, HouseKinds.Size?> size = m => { JsonValue v; if (!by.TryGetValue(m, out v)) return null; var s = v["sockets"]; float h = s != null && s.IsObject && s.Has("roofTop") ? f(s, "roofTop") : 0f; return new HouseKinds.Size { w = f(v, "w"), d = f(v, "d"), h = h > 0f ? h : 1.6f }; };
        foreach (var v in by.Values)
        {
            string name = v["name"].AsString(); int at = name.LastIndexOf("Room", StringComparison.Ordinal); JsonValue open; if (at < 0 || v["kit"].AsString() != "room" || !by.TryGetValue(name.Substring(0, at) + "Open", out open)) continue; string glb = Path.Combine(dir, name.Substring(0, at) + "Open.glb"); var s = v["sockets"]; if (!File.Exists(glb) || !s.IsObject || !s.Has("boxes") || !s.Has("spots")) continue;
            var ramps = new List<float[]>(); Shell(glb, new List<HouseKinds.Box>(), ramps); if (ramps.Count == 0) continue; var boxes = s["boxes"].Items.Select(box).ToArray();
            var marks = s["spots"].Items.Select(q => new HouseKinds.Mark { act = q["act"].AsString(), look = q["look"].AsString(), x = -f(q, "x"), y = f(q, "z"), z = -f(q, "y"), way = q.Has("way") ? q["way"].Items.Select(n => -(float)n.Number).ToArray() : null }).ToList(); if (s.Has("things")) foreach (var q in s["things"].Items) { var c = q["stand"].Items; marks.Add(new HouseKinds.Mark { act = "use", look = q["id"].AsString(), x = -(float)c[0].Number, y = (float)c[2].Number, z = -(float)c[1].Number, way = new float[0] }); }
            if (marks.All(m => m.act == "use")) continue; rooms++; float floor = marks.Where(m => m.act != "use").Min(m => m.act == "sleep" ? m.y - 0.5f : m.y); var w = B(0.2f - f(v, "w") * 0.5f, f(v, "w") * 0.5f - 0.2f, 0f, 3f, 0.2f - f(v, "d") * 0.5f, f(v, "d") * 0.5f - 0.2f); var inside = open["sockets"].Has("insides") ? open["sockets"]["insides"].Items.FirstOrDefault(i => (int)i["room"].Number == int.Parse(name.Substring(at + 4))) : null; if (inside != null) w = box(inside["within"].Items[0]);
            var slopes = ramps.Select(p => { Func<int, IEnumerable<float>> c = k => p.Where((n, i) => i % 3 == k); return B(c(0).Min(), c(0).Max(), c(1).Min(), c(1).Max(), c(2).Min(), c(2).Max()); }).ToList(); var ground = slopes.Select(b => HouseKinds.Stair(b, floor, true)).Where(b => b != null).Select(b => b.Value).ToList();
            foreach (var word in HouseKinds.Words)
            {
                tried++; var lost = new List<string>(); var was = HouseKinds.Find(word, boxes, marks.ToArray(), floor, w.x0, w.z0, w.x1, w.z1, size); var now = HouseKinds.Find(word, boxes, marks.ToArray(), floor, w.x0, w.z0, w.x1, w.z1, size, null, slopes, lost);
                foreach (var thing in was.Select(q => q.thing).Except(now.Select(q => q.thing)).Union(lost)) gone.Add(name + " as " + word + ": " + thing);
                foreach (var q in now) if (q.model != null && ground.Any(b => q.y + size(q.model).Value.h > b.y0 + 0.01f && q.x - q.hx < b.x1 - 0.01f && q.x + q.hx > b.x0 + 0.01f && q.z - q.hz < b.z1 - 0.01f && q.z + q.hz > b.z0 + 0.01f)) on.Add(name + " as " + word + ": " + q.model);
            }
        }
        Is("the kit has rooms with a stair", rooms > 100 && tried > 20000, true); Is("over every trade and room, no page that was there before is gone", string.Join("; ", gone.Take(8)), ""); Is("over every trade and room, nothing stands on a stair", string.Join("; ", on.Take(8)), "");
    }


    /// <summary>The boxes and the stairs of a building's collision, in the frame of the room prefabs: the glTF's x turned over, as Unity reads it.</summary>
    internal static void Shell(string glb, List<HouseKinds.Box> boxes, List<float[]> ramps)
    {
        var all = File.ReadAllBytes(glb); int n = BitConverter.ToInt32(all, 12), bin = 20 + n + 8; var j = JsonValue.Parse(Encoding.UTF8.GetString(all, 20, n));
        foreach (var node in j["nodes"].Items)
        {
            string name = node["name"] != null ? node["name"].AsString() : ""; if (!name.StartsWith("COL_", StringComparison.Ordinal) || node["mesh"] == null) continue; var a = j["accessors"].Items[(int)j["meshes"].Items[(int)node["mesh"].Number]["primitives"].Items[0]["attributes"]["POSITION"].Number];
            Func<string, int, float> m = (k, i) => (float)a[k].Items[i].Number; if (!name.Contains("RAMP")) { boxes.Add(B(-m("max", 0), -m("min", 0), m("min", 1), m("max", 1), m("min", 2), m("max", 2))); continue; }
            var view = j["bufferViews"].Items[(int)a["bufferView"].Number]; int at = bin + (view["byteOffset"] != null ? (int)view["byteOffset"].Number : 0) + (a["byteOffset"] != null ? (int)a["byteOffset"].Number : 0), step = view["byteStride"] != null ? (int)view["byteStride"].Number : 12, count = (int)a["count"].Number; var p = new float[count * 3];
            for (int i = 0; i < count; i++) { p[i * 3] = -BitConverter.ToSingle(all, at + i * step); p[i * 3 + 1] = BitConverter.ToSingle(all, at + i * step + 4); p[i * 3 + 2] = BitConverter.ToSingle(all, at + i * step + 8); } ramps.Add(p);
        }
    }
    static HouseKinds.Size? SizeOf(string glb)
    {
        if (!File.Exists(glb)) return null; var all = File.ReadAllBytes(glb); var j = JsonValue.Parse(Encoding.UTF8.GetString(all, 20, BitConverter.ToInt32(all, 12))); var lo = new[] { 9f, 9f, 9f }; var hi = new[] { -9f, -9f, -9f };
        foreach (var node in j["nodes"].Items) { string name = node["name"] != null ? node["name"].AsString() : ""; if (node["mesh"] == null || name.StartsWith("COL_", StringComparison.Ordinal) || name.Contains("_LOD") && !name.EndsWith("_LOD0", StringComparison.Ordinal)) continue; foreach (var p in j["meshes"].Items[(int)node["mesh"].Number]["primitives"].Items) { var a = j["accessors"].Items[(int)p["attributes"]["POSITION"].Number]; for (int i = 0; i < 3; i++) { lo[i] = Math.Min(lo[i], (float)a["min"].Items[i].Number); hi[i] = Math.Max(hi[i], (float)a["max"].Items[i].Number); } } }
        return new HouseKinds.Size { w = hi[0] - lo[0], d = hi[2] - lo[2], h = hi[1] };
    }

    static void Kit(string path)
    {
        string dir = Path.GetDirectoryName(path); var sizes = new Dictionary<string, HouseKinds.Size?>(); string lacks = ""; foreach (var m in UpperFloors.Models) if ((sizes[m] = SizeOf(Path.Combine(dir, m + ".glb"))) == null) lacks += m + " "; Is("the kit has every model put upstairs", lacks, "");
        var all = JsonValue.Parse(File.ReadAllText(path))["variants"].Items; var by = new Dictionary<string, JsonValue>(); foreach (var v in all) by[v["name"].AsString()] = v; Func<JsonValue, string, float> f = (j, k) => (float)j[k].Number;
        var tried = new Dictionary<string, string>(); int twins = 0, floors = 0, dressed = 0, made = 0, hems = 0; var bare = new List<string>(); var empty = new List<string>(); var wrong = new List<string>(); var clock = System.Diagnostics.Stopwatch.StartNew();
        foreach (var v in all)
        {
            string name = v["name"].AsString(); int at = name.LastIndexOf("Room", StringComparison.Ordinal); if (at < 0 || v["kit"].AsString() != "room") continue; string of = name.Substring(0, at); JsonValue open; if (!by.TryGetValue(of + "Open", out open) || !open["sockets"].IsObject || !open["sockets"].Has("storeys")) continue; var st = open["sockets"]["storeys"].Items; if (st.Count < 2) continue;
            var s = v["sockets"]; Func<JsonValue, HouseKinds.Box> box = b => B(-Math.Max(f(b, "x0"), f(b, "x1")), -Math.Min(f(b, "x0"), f(b, "x1")), f(b, "z0"), f(b, "z1"), -Math.Max(f(b, "y0"), f(b, "y1")), -Math.Min(f(b, "y0"), f(b, "y1")));
            var boxes = s["boxes"].Items.Select(box).ToList(); int lies = boxes.Count; var ramps = new List<float[]>(); Shell(Path.Combine(dir, of + "Open.glb"), boxes, ramps);
            // The lands' own houses are of one size under different roofs: a room that is the same to the centimetre comes out the same.
            string alike = string.Join(";", boxes.Select(b => (b.x0 + "," + b.x1 + "," + b.y0 + "," + b.y1 + "," + b.z0 + "," + b.z1))) + string.Join(";", ramps.Select(r => string.Join(",", r))) + string.Join(";", s["spots"].Items.Select(q => q["act"].AsString() + f(q, "x") + "," + f(q, "y"))); if (UpperFloors.Tower(of, 1) == null) { if (tried.ContainsKey(alike)) { twins++; continue; } tried[alike] = name; }
            var marks = s["spots"].Items.Select(q => new HouseKinds.Mark { act = q["act"].AsString(), x = -f(q, "x"), y = f(q, "z"), z = -f(q, "y") }).ToArray(); var windows = open["sockets"].Has("windows") ? open["sockets"]["windows"].Items.Select(q => { var a = q.Items.Select(n => (float)n.Number).ToArray(); bool side = Math.Abs(a[5]) == 90f; float hw = a[3] * 0.5f; return B(-a[0] - (side ? 0.5f : hw), -a[0] + (side ? 0.5f : hw), a[2] - a[4] * 0.5f, a[2] + a[4] * 0.5f, -a[1] - (side ? hw : 0.5f), -a[1] + (side ? hw : 0.5f)); }).ToList() : null;
            var inside = open["sockets"].Has("insides") ? open["sockets"]["insides"].Items.FirstOrDefault(i => (int)i["room"].Number == int.Parse(name.Substring(at + 4))) : null;
            for (int k = 1; k < st.Count; k++)
            {
                float y = (float)st[k].Number; var within = new[] { -f(v, "w") * 0.5f, -f(v, "d") * 0.5f, f(v, "w") * 0.5f, f(v, "d") * 0.5f };
                if (inside != null) { var here = inside["within"].Items.Select(box).Where(b => Math.Abs(b.y0 - y) < 0.12f).ToArray(); if (here.Length == 0) continue; within = new[] { here.Min(b => b.x0) - 0.2f, here.Min(b => b.z0) - 0.2f, here.Max(b => b.x1) + 0.2f, here.Max(b => b.z1) + 0.2f }; }
                string tower = UpperFloors.Tower(of, k); floors++; bool any = false; float walk = 0f, has = 0f; if (tower == "") { bare.Add(name + " floor " + k + " (left)"); continue; } string told = "";
                foreach (var purpose in tower != null ? new[] { tower } : UpperFloors.Houses) for (int variant = 0; variant < 2; variant++)
                {
                    var solid = new List<HouseKinds.Box>(boxes); var heads = UpperFloors.Stairs(ramps, y, solid); var storey = new UpperFloors.Storey(solid.ToArray(), lies, marks, heads, windows, y, within); var put = storey.Dress(purpose, variant, m => sizes[m]); made++; walk = storey.Walked; has = storey.Furnished;
                    if (put.Count == 0) { told = heads.Count == 0 ? "no stair" : !storey.Any ? "nowhere to stand at the stair's head" : "no room for " + purpose + " on " + storey.Walked.ToString("0.0") + " sq m"; hems++; continue; } any = true; if (!storey.Whole()) wrong.Add(name + " " + purpose + ": something is shut in");
                    foreach (var p in put) foreach (var b in solid) if (b.y1 > y + 0.07f && b.y0 < y + sizes[p.model].Value.h && p.x - p.hx < b.x1 - 0.01f && p.x + p.hx > b.x0 + 0.01f && p.z - p.hz < b.z1 - 0.01f && p.z + p.hz > b.z0 + 0.01f) { wrong.Add(name + " " + purpose + ": " + p.model + " stands in something"); break; }
                    if (tower != null && variant == 0) Console.WriteLine("upstairs:   " + name + " floor " + k + ", " + purpose + " (" + storey.Walked.ToString("0") + " sq m to walk on, " + storey.Furnished.ToString("0.0") + " of furniture): " + string.Join(", ", put.Select(p => p.model)));
                }
                if (any) { dressed++; if (told != "") bare.Add(name + " floor " + k + " (in part: " + told + ")"); } else { bare.Add(name + " floor " + k + " (" + told + "; " + has.ToString("0.0") + " sq m of its own furniture)"); if (walk > 4f && has < 0.5f) empty.Add(name + " floor " + k); }
            }
        }
        Is("no floor one can walk about on is empty", string.Join(", ", empty), "");
        Is("nothing upstairs stands in a wall or shuts anything in", string.Join("; ", wrong.Take(8)), "");
        Console.WriteLine("upstairs: " + dressed + " of " + floors + " upper floors get something of their own, " + made + " ways of dressing tried (" + twins + " more rooms are the same as one of these) in " + clock.ElapsedMilliseconds + " ms, " + hems + " with no room"); foreach (var b in bare) Console.WriteLine("upstairs:   bare: " + b);
    }
}
