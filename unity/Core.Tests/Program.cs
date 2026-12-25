// Runs the Steam client's crossplay core against the shared vectors the website wrote
// (scripts/export-shared.test.ts). Exit code 0 when every vector agrees.
//   dotnet run --project unity/Core.Tests -- shared
using System;
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using AscendantDao.Game;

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

        // The drawing level a PC starts on: card name and memory (MB) as Unity reports them.
        foreach (var (card, mb, lighter) in new[]
        {
            ("AMD Radeon 780M Graphics", 16006, true), ("AMD Radeon(TM) Graphics", 8000, true), ("AMD Radeon RX Vega 10 Graphics", 8000, true),
            ("AMD Custom GPU 0405", 8000, true), ("Intel(R) Iris(R) Xe Graphics", 16000, true), ("Intel(R) Arc(TM) 140V GPU (16GB)", 16000, true),
            ("Intel(R) Arc(TM) Graphics", 16000, true), ("NVIDIA GeForce GTX 1650", 3962, true), ("Something new", 16000, true), (null, 0, true),
            ("AMD Radeon RX 9060 XT", 16304, false), ("Radeon RX Vega 56", 8176, false), ("AMD Radeon RX 7600M XT", 8176, false),
            ("NVIDIA GeForce GTX 1060 6GB", 6052, false), ("NVIDIA GeForce RTX 4060 Laptop GPU", 7957, false), ("Intel(R) Arc(TM) B580 Graphics", 12216, false),
        }) Check("first drawing on " + card, FirstDrawing.Lighter(card, mb) ? "Lighter" : "High", lighter ? "Lighter" : "High");

        HandTests.Run(Check); // the small games of a course done by hand
        BoardTests.Run(Check); // the board of chess
        MovesTests.Run(Check); // the pieces that move by themselves
        MotesTests.Run(Check); // the small lights of a place
        PeopleTests.Run(Check, args.Length > 1 ? args[1] : null); // the townspeople's days, posts and ways; with the kit's kit.json every room in it too
        UpperTests.Run(Check, args.Length > 1 ? args[1] : null); // what stands on the upper floors, in every room of the kit
        LookTests.Run(Check, args.Length > 1 ? args[1] : null, shared); // which house stands beside which, and how worn
        GroundTests.Run(Check, shared); // the ground dug for the new places, their steps, and the barrow that moves
        SoundTests.Run(Check, shared); // the sounds that belong to one place each, and the rows of the layouts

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
                Y = p["y"]?.AsNumber(), Facing = p["facing"]?.AsNumber(), Hour = p["hour"]?.AsNumber(),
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

        Saves(shared, knownVersion);

        Console.WriteLine(passed + " passed, " + failed + " failed");
        return failed == 0 ? 0 : 1;
    }

    // ---- The save on the disk, in a folder of its own that is thrown away afterwards.

    static string Row(string shared, int version)
    {
        var f = Read(Path.Combine(shared, "fixtures"), "late-game-two-lives.json");
        var data = f["data"].DeepCopy();
        data.Remove("csum");
        data["version"] = JsonValue.Of(version);
        data["csum"] = JsonValue.Of(CloudSum.Of(data));
        var row = JsonValue.NewObject();
        row["stamp"] = f["stamp"]; row["slot"] = JsonValue.Of(0); row["data"] = data;
        return row.Stringify();
    }

    static SteamPlace At(string spot, double x) { return new SteamPlace { RegionId = "azureFoothills", Spot = spot, X = x, Z = -3, Y = 12.5, Facing = 90, Hour = 18.5, Life = 1, At = 5 }; }

    static void Saves(string shared, int version)
    {
        var root = Path.Combine(Path.GetTempPath(), "ascendant-save-tests-" + Guid.NewGuid().ToString("N"));
        Func<string, string, SaveSession> open = (name, row) =>
        {
            var account = new FileAccount(Path.Combine(root, name));
            if (row != null) account.Seed(0, row);
            var s = new SaveSession(account, 0, version);
            s.Open();
            return s;
        };
        Func<string, string> file = name => Path.Combine(root, name, "slot0.json");
        try
        {
            // Saved twice, opened again: the second place, the found list, and every earlier value.
            var a = open("round", Row(shared, version));
            var before = a.Data.DeepCopy();
            a.LeaveAt(At("one", 1), new List<string> { "one" }); a.Flush();
            a.LeaveAt(At("two", 2), new List<string> { "one", "two" }); a.Flush();
            Check("save: state after writing", a.State.ToString(), "Synced");
            var b = open("round", null);
            var place = SteamPlace.From(b.Data);
            Check("save: the last place is kept", place.Spot + " " + place.X + " " + place.Y + " " + place.Facing + " " + place.Hour, "two 2 12.5 90 18.5");
            Check("save: the found places are kept", string.Join(",", b.FoundInSave()), "one,two");
            var after = b.Data.DeepCopy();
            foreach (var v in new[] { before, after }) { v.Remove("steam"); v.Remove("csum"); }
            Check("save: nothing else changed", after.StringifySorted(), before.StringifySorted());

            // Places whose ids two lands share (Found.Settle): an old list settled once, by where the save shows they have been.
            var world = new List<KeyValuePair<string, string>>();
            foreach (var p in new[] { "azureFoothills arrival", "azureFoothills teahouse:door", "azureFoothills town:reed", "kunlun arrival", "kunlun cliffPavilion", "kunlun kunlun:mine", "kunlun haltDust",
                "leviathanCoast arrival", "leviathanCoast cliffPavilion", "leviathanCoast town:ferry", "emberWastes haltDust", "emberWastes ashShrine" })
            { var at = p.Split(' '); world.Add(new KeyValuePair<string, string>(at[0], at[1])); }
            Func<string, string, string> settle = (found, save) => string.Join(",", Found.Settle(found.Split(','), world, JsonValue.Parse(save)));
            const string both = "kunlun:cliffPavilion,leviathanCoast:cliffPavilion";
            Check("twins: been to one land", settle("cliffPavilion", "{\"map\":{\"visited\":[\"azureFoothills\",\"kunlun\"]}}"), "kunlun:cliffPavilion");
            Check("twins: been to both", settle("cliffPavilion", "{\"map\":{\"visited\":[\"kunlun\",\"leviathanCoast\"]}}"), both);
            Check("twins: been to neither, so nothing is lost", settle("cliffPavilion", "{\"map\":{\"visited\":[\"azureFoothills\"]}}"), both);
            Check("twins: a save with no map", settle("cliffPavilion", "{}"), both);
            Check("twins: walked in, by what only that land has", settle("town:ferry,cliffPavilion", "{}"), "leviathanCoast:town:ferry,leviathanCoast:cliffPavilion");
            Check("twins: walked in, by its town", settle("cliffPavilion,leviathanCoast:arrival", "{}"), "leviathanCoast:cliffPavilion,leviathanCoast:arrival");
            Check("twins: walked in, by where they stand", settle("cliffPavilion", "{\"map\":{\"visited\":[\"kunlun\"]},\"steam\":{\"place\":{\"regionId\":\"leviathanCoast\"}}}"), both);
            Check("twins: the first land's names, a land's own and unknown ones stand", settle("arrival,teahouse:door,town:reed,kunlun:mine,kunlun:arrival,somewhereNew", "{}"), "arrival,teahouse:door,town:reed,kunlun:mine,kunlun:arrival,somewhereNew");
            Check("twins: a find is told by its land", Found.Name("kunlun", "cliffPavilion") + " " + Found.Name("kunlun", "kunlun:mine") + " " + Found.Name("kunlun", "arrival") + " " + Found.Name("azureFoothills", "arrival"), "kunlun:cliffPavilion kunlun:mine kunlun:arrival arrival");
            // Saved, opened again after the journey to the other land, and settled again: the twin stays unfound.
            var pair = open("twins", "{\"stamp\":\"" + JsonValue.Parse(Row(shared, version))["stamp"].AsString() + "\",\"slot\":0,\"data\":{\"version\":" + version + ",\"map\":{\"visited\":[\"kunlun\"]},\"steam\":{\"found\":[\"cliffPavilion\",\"haltDust\"]}}}");
            var first = Found.Settle(pair.FoundInSave(), world, pair.Data); first.Add(Found.Name("emberWastes", "ashShrine"));
            Check("twins: opened", string.Join(",", first), "kunlun:cliffPavilion,kunlun:haltDust,emberWastes:ashShrine");
            pair.LeaveAt(At("one", 1), first); pair.Flush();
            var reopened = open("twins", null); reopened.Data["map"]["visited"].Items.Add(JsonValue.Of("leviathanCoast"));
            Check("twins: saved, opened again and still right", reopened.State + " " + string.Join(",", Found.Settle(reopened.FoundInSave(), world, reopened.Data)), "Synced kunlun:cliffPavilion,kunlun:haltDust,emberWastes:ashShrine");

            // Cut short in the middle: the copy before it opens, the damaged one is put aside, and saving goes on.
            var whole = File.ReadAllText(file("round"));
            File.WriteAllText(file("round"), whole.Substring(0, whole.Length / 2));
            var c = open("round", null);
            Check("damaged: the one before opens", SteamPlace.From(c.Data).Spot + " " + (c.Note != null), "one True");
            Check("damaged: kept aside", File.Exists(file("round") + ".damaged").ToString(), "True");
            c.LeaveAt(At("three", 3)); c.Flush();
            Check("damaged: saving goes on", SteamPlace.From(open("round", null).Data).Spot, "three");

            // A power cut can leave a file of zeros, or none at all between the two steps of a write.
            File.WriteAllBytes(file("round"), new byte[4096]);
            Check("zeros: the one before opens", (open("round", null).Data != null).ToString(), "True");
            File.Delete(file("round"));
            // With the engine running it hands over the whole save: stored as given, over the stamp read.
            {
                var made = new FileAccount(Path.Combine(root, "made"));
                var s = new SaveSession(made, 0, 167);
                int asked = 0;
                s.Engine = steam => { asked++; return "{\"version\":167,\"player\":{\"name\":\"New\"},\"n\":" + asked + ",\"steam\":" + steam + "}"; };
                Check("engine: nothing is written before the cultivator is made", s.LeaveAt(null) + " " + made.Has(0), "False False");
                s.BeginNew();
                s.LeaveAt(null); s.Flush();
                Check("engine: the first save of a new cultivator", made.Fetch(0)["data"].Stringify() + " " + s.State + " " + s.Hero.Name, "{\"version\":167,\"player\":{\"name\":\"New\"},\"n\":1,\"steam\":{}} Synced New");
                s.LeaveAt(new SteamPlace { RegionId = "r", Spot = "well" }, new List<string> { "well" }); s.Flush();
                Check("engine: the next one is the engine's, with the place", made.Fetch(0)["data"]["n"].Number + " " + made.Fetch(0)["data"]["steam"]["place"]["spot"].AsString() + " " + string.Join(",", s.FoundInSave()), "2 well well");
                var other = new SaveSession(made, 0, 167);
                other.Open();
                other.LeaveAt(new SteamPlace { RegionId = "r", Spot = "gate" }); other.Flush();
                s.LeaveAt(null); s.Flush();
                Check("engine: not over a save written elsewhere since", s.State + " " + made.Fetch(0)["data"]["steam"]["place"]["spot"].AsString(), "Conflict gate");
                var again = new SaveSession(made, 0, 167) { Engine = s.Engine };
                again.BeginNew(); again.LeaveAt(null); again.Flush();
                Check("engine: a new cultivator never takes a slot that is full", again.State + " " + made.Fetch(0)["data"]["steam"]["place"]["spot"].AsString(), "Conflict gate");
                var broken = new SaveSession(made, 0, 167);
                broken.Open();
                var asItWas = made.Fetch(0).Stringify();
                broken.Engine = steam => { throw new InvalidOperationException("stopped"); };
                broken.LeaveAt(null); broken.Flush();
                Check("engine: when it stops, the save is as it was", broken.State + " " + (made.Fetch(0).Stringify() == asItWas), "Offline True");
            }
            Check("missing: the copy counts as a cultivator", new FileAccount(Path.Combine(root, "round")).Has(0).ToString(), "True");
            Check("missing: the copy opens", (open("round", null).Data != null).ToString(), "True");

            // Both damaged: nothing is opened, written or thrown away.
            File.WriteAllText(file("round"), "{"); File.WriteAllText(file("round") + ".bak", "");
            var d = open("round", null);
            Check("both damaged: says so", d.State + " " + d.LeaveAt(At("four", 4)) + " " + File.ReadAllText(file("round")), "Unreadable False {");

            // A save from a newer game: read only, the file the same to the byte.
            var e = open("newer", Row(shared, version + 1));
            var bytes = File.ReadAllBytes(file("newer"));
            Check("newer save: refused", e.State + " " + e.LeaveAt(At("x", 1)), "UpdateRequired False");
            Check("newer save: untouched", Convert.ToBase64String(File.ReadAllBytes(file("newer"))), Convert.ToBase64String(bytes));

            // Two windows on one cultivator: the second to save is told, and writes nothing over the first.
            var one = open("two", Row(shared, version)); var two = open("two", null);
            one.LeaveAt(At("first", 1)); one.Flush(); two.LeaveAt(At("second", 2)); two.Flush();
            Check("played elsewhere: nothing overwritten", two.State + " " + SteamPlace.From(open("two", null).Data).Spot, "Conflict first");

            // Held by another program: not damage, nothing moved. Let go: it opens.
            using (new FileStream(file("two"), FileMode.Open, FileAccess.Read, FileShare.None))
                Check("held: says so", open("two", null).State + " " + File.Exists(file("two") + ".damaged"), "Unreadable False");
            Check("let go: opens", open("two", null).State.ToString(), "Synced");
        }
        finally { if (Directory.Exists(root)) Directory.Delete(root, true); }
    }
}
