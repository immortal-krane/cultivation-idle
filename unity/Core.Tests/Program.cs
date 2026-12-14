// Runs the Steam client's crossplay core against the shared vectors the website wrote
// (scripts/export-shared.test.ts). Exit code 0 when every vector agrees.
//   dotnet run --project unity/Core.Tests -- shared
using System;
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;

static class Program
{
    static int failed, passed;

    static void Check(string what, string got, string want)
    {
        if (got == want) { passed++; return; }
        failed++;
        Console.WriteLine("FAIL " + what);
        Console.WriteLine("  want " + Trim(want));
        Console.WriteLine("  got  " + Trim(got));
    }

    static string Trim(string s) { return s == null ? "null" : s.Length > 300 ? s.Substring(0, 300) + "..." : s; }

    static JsonValue Read(string dir, string name) { return JsonValue.Parse(File.ReadAllText(Path.Combine(dir, name))); }

    static int Main(string[] args)
    {
        string shared = args.Length > 0 ? args[0] : "shared";
        string vectors = Path.Combine(shared, "vectors");
        var ids = Read(Path.Combine(shared, "content"), "ids.json");
        int knownVersion = (int)ids["saveVersion"].Number;
        var realmReq = new Dictionary<string, double>();
        foreach (var r in ids["regions"].Items) realmReq[r["id"].AsString()] = r["realmReq"].Number;

        foreach (var v in Read(vectors, "numbers.json").Items)
        {
            var hex = v["bits"].AsString();
            var bytes = new byte[8];
            for (int i = 0; i < 8; i++) bytes[i] = Convert.ToByte(hex.Substring(i * 2, 2), 16);
            double d = BitConverter.ToDouble(bytes, 0);
            string json = v["json"].AsString();
            Check("format " + json, JsNumber.Format(d), json);
            double back = JsNumber.Parse(json);
            // -0 is written "0" and reads back as +0, as in JavaScript.
            Check("parse " + json, BitConverter.DoubleToInt64Bits(back).ToString(), BitConverter.DoubleToInt64Bits(d == 0 ? 0.0 : d).ToString());
        }

        foreach (var v in Read(vectors, "cloudsum.json").Items)
        {
            var value = JsonValue.Parse(v["json"].AsString());
            Check("round trip " + v["name"].AsString(), value.Stringify(), v["json"].AsString());
            Check("cloudSum " + v["name"].AsString(), CloudSum.Of(value), v["sum"].AsString());
        }

        foreach (var v in Read(vectors, "handoff.json").Items)
            Check("handoff", Handoff.Of(JsonValue.Parse(v["save"].AsString())).Key(), v["key"].AsString());

        foreach (var v in Read(vectors, "steamPatch.json").Items)
        {
            var p = v["place"];
            var place = new SteamPlace
            {
                RegionId = p["regionId"].AsString(), Spot = p["spot"].AsString(), X = p["x"].Number, Z = p["z"].Number,
                Life = p["life"].Number, RealmReq = p["realmReq"].Number, At = p["at"].Number,
            };
            List<string> found = null;
            if (v["found"] != null) { found = new List<string>(); foreach (var f in v["found"].Items) found.Add(f.AsString()); }
            Check("steamPatch " + v["name"].AsString(), SteamWrite.ResultText(JsonValue.Parse(v["row"].AsString()), place, (int)v["knownVersion"].Number, found), v["out"].AsString());
        }

        foreach (var v in Read(vectors, "returnSpot.json").Items)
            Check("returnSpot", Places.Return(JsonValue.Parse(v["save"].AsString()), realmReq).ToJsonText(), v["expect"].Stringify());

        foreach (var v in Read(vectors, "opening.json").Items)
        {
            var l = v["local"]; var b = v["base"]; var c = v["cloud"];
            bool hasBase = b.Kind != JsonKind.Null;
            string stamp = hasBase ? b["stamp"].AsString() : null;
            string got = SyncRules.ResolveOpening(l["playSec"].Number, l["lastUpdate"].Number, hasBase, stamp, stamp == "unknown", hasBase && b["touched"].Bool,
                c["playSec"].Number, c["updatedAt"].Number, c["stamp"].AsString());
            Check("opening " + v.Stringify().Substring(0, 60), got, v["expect"].AsString());
        }

        foreach (var v in Read(vectors, "linkStep.json").Items)
        {
            var acct = new List<KeyValuePair<double, int>>();
            foreach (var a in v["account"].Items) acct.Add(new KeyValuePair<double, int>(a.Items[0].Number, (int)a.Items[1].Number));
            int slot;
            string kind = Linking.Step(v["pc"].Number, acct, (int)v["max"].Number, out slot);
            var o = JsonValue.NewObject();
            o["kind"] = JsonValue.Of(kind);
            if (kind != "full") o["slot"] = JsonValue.Of(slot);
            Check("linkStep", o.Stringify(), v["expect"].Stringify());
        }

        // The large late-game amount: read back from its JSON text to the very same double.
        foreach (var v in Read(vectors, "engine.json").Items)
            if (v["name"].AsString() == "large currency")
                Check("large currency text", JsNumber.Format(JsNumber.Parse(v["expect"]["json"].AsString())), v["expect"]["json"].AsString());

        // The Steam world's ground: the web walk's land, carried on past its edge, as the website draws it.
        foreach (var r in Read(vectors, "walkLand.json").Items)
        {
            var land = new WalkLand { seed = (int)r["seed"].Number, amp = r["amp"].Number, scale = r["scale"].Number, terrace = r["terrace"].Number };
            foreach (var p in r["points"].Items)
            {
                double x = p["x"].Number, z = p["z"].Number;
                double hill = land.Hill(x, z), terraced = land.Terraced(x, z);
                bool same = Math.Abs(hill - p["hill"].Number) < 1e-9 && Math.Abs(terraced - p["terraced"].Number) < 1e-9;
                Check("walkLand " + r["id"].AsString() + " " + x + "," + z, same ? "same" : hill + " " + terraced, same ? "same" : p["hill"].Number + " " + p["terraced"].Number);
            }
        }

        Console.WriteLine(passed + " passed, " + failed + " failed");
        return failed == 0 ? 0 : 1;
    }
}
