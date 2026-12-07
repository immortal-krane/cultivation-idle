// The cave abode's placing rules on the Steam side (../AbodeEdit.cs).
//   vectors <shared>                                   every case the website answered, answered the same
//   move <shared> <save in> <room> <index> <x> <z> <rot> <save out>   one piece moved and turned, as the Steam client would
//   show <shared> <save> <room>                        a room as Unity would stand it, and the Storage Ring's furniture
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;

static class Program
{
    static double D(string s) { return double.Parse(s, CultureInfo.InvariantCulture); }
    static JsonValue Read(string file) { return JsonValue.Parse(File.ReadAllText(file)); }

    static int Main(string[] a)
    {
        var edit = new AbodeEdit(Read(Path.Combine(a[1], "layout", "abode.json")));
        switch (a[0])
        {
            case "vectors":
            {
                int pass = 0, fail = 0;
                foreach (var c in Read(Path.Combine(a[1], "vectors", "abode-place.json"))["cases"].Items)
                {
                    var room = new List<Furnishing>();
                    if (c["room"].Kind == JsonKind.String) room = edit.Built(c["room"].AsString());
                    else foreach (var p in c["room"].Items) room.Add(Furnishing.From(p));
                    var me = c["me"];
                    double? mx = me != null && me.IsObject ? me["x"].Number : (double?)null;
                    double? mz = me != null && me.IsObject ? me["z"].Number : (double?)null;
                    var got = edit.PlaceProblem(room, Furnishing.From(c["piece"]), (int)c["ignore"].Number, mx, mz);
                    var want = c["want"].AsString();
                    if (got == want) pass++;
                    else
                    {
                        fail++;
                        if (fail <= 10) Console.WriteLine("FAIL " + c["piece"].Stringify() + " want " + (want ?? "null") + " got " + (got ?? "null"));
                    }
                }
                Console.WriteLine(pass + " agree, " + fail + " differ");
                return fail == 0 ? 0 : 1;
            }
            case "move":
            {
                var save = Read(a[2]);
                // As Unity reads a turn back from a transform: through its yaw in degrees and out again.
                AbodeEdit.ToUnity(D(a[4]), D(a[5]), D(a[6]), out var lx, out var lz, out var yaw);
                AbodeEdit.FromUnity((float)lx, (float)lz, (float)yaw, out var x, out var z, out var rot);
                var next = edit.Move(save, a[3].Split(':')[0], int.Parse(a[3].Split(':')[1]), x, z, rot, out var refused);
                if (next == null) { Console.WriteLine("REFUSED " + refused); return 2; }
                File.WriteAllText(a[7], next.Stringify());
                Console.WriteLine("MOVED to x " + x + " z " + z + " rot " + rot.ToString("R", CultureInfo.InvariantCulture));
                return 0;
            }
            case "show":
            {
                var save = Read(a[2]);
                var outJson = JsonValue.NewArray();
                foreach (var p in edit.Pieces(save, a[3]))
                {
                    AbodeEdit.ToUnity(p.X, p.Z, p.Rot, out var lx, out var lz, out var yaw);
                    var o = p.ToJson();
                    o["unity"] = JsonValue.Of(lx.ToString("0.###", CultureInfo.InvariantCulture) + "," + lz.ToString("0.###", CultureInfo.InvariantCulture) + " yaw " + yaw.ToString("0.#", CultureInfo.InvariantCulture));
                    o["stored"] = JsonValue.Of(edit.Stored(save, p.Kind));
                    outJson.Items.Add(o);
                }
                Console.WriteLine(outJson.Stringify());
                return 0;
            }
        }
        return 64;
    }
}
