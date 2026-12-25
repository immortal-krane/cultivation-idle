// The sounds that belong to one place each (Assets/Scripts/Core/SoundVoice.cs), measured: none is cut off at the top, those that go on meet
// their own beginning, bells can be told apart, and a row nobody is near makes nothing. And the rows the layouts have. Whether any of it
// sounds like what it is meant for, only an ear can say. Run by Program.cs with the rest.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class SoundTests
{
    static double Rms(float[] d, int from, int n) { double s = 0; for (int i = 0; i < n; i++) { float x = d[(from + i + d.Length) % d.Length]; s += x * x; } return Math.Sqrt(s / n); }

    /// <summary>As a source plays it at a pitch: read faster or slower.</summary>
    static float[] At(float[] d, float pitch, int n) { var o = new float[n]; for (int i = 0; i < n; i++) { double x = i * (double)pitch; int k = (int)x; if (k + 1 < d.Length) o[i] = (float)(d[k] + (d[k + 1] - d[k]) * (x - k)); } return o; }

    /// <summary>The strongest pitch between two, in Hz.</summary>
    static double Strongest(float[] d, double from, double to, double step)
    {
        double best = 0, at = 0; for (double hz = from; hz <= to; hz += step) { double c = 2 * Math.Cos(2 * Math.PI * hz / SoundVoice.Rate), a = 0, b = 0; foreach (float x in d) { double t = x + c * a - b; b = a; a = t; } double p = a * a + b * b - c * a * b; if (p > best) { best = p; at = hz; } } return at;
    }

    /// <summary>Seconds until it is a tenth as loud as at first.</summary>
    static double Lasts(float[] d) { int n = SoundVoice.Rate / 20; double first = Rms(d, 0, n); for (int i = n; i + n < d.Length; i += n) if (Rms(d, i, n) < first / 10) return i / (double)SoundVoice.Rate; return d.Length / (double)SoundVoice.Rate; }

    public static void Run(Action<string, string, string> check, string shared)
    {
        var made = new Dictionary<string, float[]>(); var loud = new List<string>(); var seams = new List<string>(); var ends = new List<string>(); int goes = 0;
        foreach (var v in SoundVoice.All)
        {
            var d = made[v.name] = v.Make(); float most = 0f; bool sound = true; foreach (float x in d) { most = Math.Max(most, Math.Abs(x)); sound &= !float.IsNaN(x) && !float.IsInfinity(x); } if (!sound || most > 0.9001f || most < 0.89f) loud.Add(v.name + " " + most);
            if (!v.goes) { if (Math.Abs(d[0]) > 0.02f || Math.Abs(d[d.Length - 1]) > 0.02f) ends.Add(v.name); continue; }
            // From the last sample to the first no larger a step than there is anywhere inside, no sharper a bend, and as loud on both sides of it as it is elsewhere.
            goes++; int n = d.Length; float step = 0f, bend = 0f; for (int i = 1; i + 1 < n; i++) { step = Math.Max(step, Math.Abs(d[i] - d[i - 1])); bend = Math.Max(bend, Math.Abs(d[i + 1] - 2 * d[i] + d[i - 1])); }
            float s = Math.Abs(d[0] - d[n - 1]), b = Math.Max(Math.Abs(d[1] - 2 * d[0] + d[n - 1]), Math.Abs(d[0] - 2 * d[n - 1] + d[n - 2])); if (s > step || b > bend) seams.Add(v.name + " " + s + " of " + step);
        }
        check("sounds: loud as they should be, and none cut off", string.Join(", ", loud), ""); check("sounds: what goes on meets its own beginning (" + goes + ")", string.Join(", ", seams), ""); check("sounds: what is struck begins and ends in silence", string.Join(", ", ends), "");
        // The steady ones have no hole or swell at the seam either: a tenth of a second across it against the same length on both sides.
        foreach (string name in new[] { "hum", "fall", "blade" }) { var d = made[name]; int n = SoundVoice.Rate / 10; double across = Rms(d, -n / 2, n), by = (Rms(d, -n * 3 / 2, n) + Rms(d, n / 2, n)) / 2; check("sounds: no hole where the " + name + " comes round", (across / by > 0.6 && across / by < 1.6).ToString(), "True"); }
        check("sounds: the same each time", SoundVoice.Of("wren").Make().SequenceEqual(made["wren"]).ToString(), "True"); check("sounds: a word nobody knows", (SoundVoice.Of("trumpet") == null).ToString(), "True"); check("sounds: every bird there is", SoundVoice.Birds.All(x => SoundVoice.Of(x) != null && SoundVoice.Of(x).shy).ToString(), "True");

        // Eight bells of one founder, as the layout gives them pitches.
        float[] eight = { 0.5f, 0.63f, 0.75f, 0.84f, 1f, 1.26f, 1.5f, 1.68f }; double before = 0; bool right = true, apart = true; foreach (float p in eight) { double hz = Strongest(At(made["bell"], p, SoundVoice.Rate / 2), 120, 560, 2); if (Math.Abs(hz / (294 * p) - 1) > 0.02) right = false; if (hz < before * 1.06) apart = false; before = hz; }
        check("sounds: eight bells at their pitches", right.ToString(), "True"); check("sounds: each a half tone or more over the last", apart.ToString(), "True");
        double good = Lasts(made["bell"]), crack = Lasts(made["bellCrack"]), tin = Lasts(made["bellTin"]), iron = Lasts(made["bellIron"]); check("sounds: good bronze outlasts a crack, a crack too much tin, and iron says tonk", (good > 1.5 * crack && crack > 1.2 * tin && tin > 1.2 * iron) + "", "True");

        // Rows. Far off a row sleeps: no clip is made for it, and asking costs nothing.
        var bell = new VoiceRow { of = SoundVoice.Of("bell"), near = 10f, reach = 100f, least = 20f, most = 40f }; int had = SoundVoice.Made; bell.Look(0f, 500f, true, false, 0.5f); long was = GC.GetAllocatedBytesForCurrentThread(); int woke = 0;
        for (int i = 0; i < 100000; i++) { if (bell.Look(i, 101f + i % 300, true, false, 0.5f) != VoiceRow.Does.Sleep) woke++; if (bell.Look(i, 5f, false, false, 0.5f) != VoiceRow.Does.Sleep) woke++; }
        long cost = GC.GetAllocatedBytesForCurrentThread() - was; check("sounds: out of reach or out of its hours it sleeps, and costs nothing", woke + " " + cost + " " + (SoundVoice.Made - had), "0 0 0");
        bell = new VoiceRow { of = SoundVoice.Of("bell"), reach = 100f, least = 20f, most = 40f }; int strokes = 0; float last = -99f, least = 999f; for (float t = 0f; t < 3600f; t += 0.5f) if (bell.Look(t, 30f, true, false, t * 0.37f % 1f) == VoiceRow.Does.Begin) { if (strokes++ > 0) least = Math.Min(least, t - last); last = t; }
        check("sounds: a bell rings now and then, never sooner than it may", (strokes > 75 && strokes < 140 && least >= 27f) + "", "True");
        var hand = new VoiceRow { of = SoundVoice.Of("chain"), reach = 50f, hand = true, least = 20f, most = 40f }; bool alone = false; for (int t = 0; t < 1000; t++) alone |= hand.Look(t, 1f, true, false, 0.1f) != VoiceRow.Does.Sleep; check("sounds: what waits for a hand never sounds by itself", alone.ToString(), "False");
        var hum = new VoiceRow { of = SoundVoice.Of("hum"), reach = 30f }; check("sounds: a hum goes on, also when something is after them", hum.Look(1f, 5f, true, true, 0f) + " " + hum.Look(2f, 31f, true, false, 0f), "Goes Sleep");
        var bird = new VoiceRow { of = SoundVoice.Of("robin"), reach = 30f, least = 5f, most = 9f }; bool sang = false; for (int t = 0; t < 200; t++) sang |= bird.Look(t, 5f, true, true, 0f) != VoiceRow.Does.Sleep; check("sounds: no bird sings while something is after them", sang.ToString(), "False");
        check("sounds: how still it is, in the middle, at the edge and outside", VoiceRow.Still(0f, 40f) + " " + (VoiceRow.Still(37f, 40f) > 0.05f && VoiceRow.Still(37f, 40f) < 0.95f) + " " + VoiceRow.Still(41f, 40f), "1 True 0"); check("sounds: a roof dulls it, but not under the same roof, and the ground does more", (VoiceRow.Cut(false, true, false, 5f) < VoiceRow.Cut(false, false, true, 20f) && VoiceRow.Cut(false, false, true, 3f) == 22000f) + "", "True");

        // What the layouts ask for. With no such row anywhere there is nothing to be wrong.
        var wrong = new List<string>(); int rows = 0; string spots = Path.Combine(shared, "world", "spots");
        if (Directory.Exists(spots)) foreach (string file in Directory.GetFiles(spots, "*.json"))
        {
            string text = File.ReadAllText(file); if (text.IndexOf("\"voices\"", StringComparison.Ordinal) < 0) continue; var places = JsonValue.Parse(text)["places"];
            foreach (string k in places.Keys) { var run = places[k]["run"]; if (run == null || !run.IsObject || !run.Has("voices")) continue; foreach (var j in run["voices"].Items) { rows++; string e = Fault(run, j); if (e.Length > 0) wrong.Add(k + ": " + e); } }
        }
        check("sounds: the layouts' rows can all be read (" + rows + ")", string.Join(", ", wrong), "");
    }

    static string Fault(JsonValue run, JsonValue j)
    {
        string of = j.Has("of") ? j["of"].AsString() : "", spot = j.Has("spot") ? j["spot"].AsString() : ""; if (of == "still") return j.Has("r") ? "" : "still without r"; if (of != "birds" && SoundVoice.Of(of) == null) return "no such voice " + of;
        Func<string, bool> known = x => run.Has("things") && run["things"].Has(x) || run.Has("marks") && run["marks"].Has(x); if (!j.Has("at") && !j.Has("inside") && !known(spot)) return of + " is nowhere"; if (j.Has("inside") && spot.Length == 0) return of + " inside without a spot";
        if (j.Has("on")) foreach (var x in j["on"].IsArray ? j["on"].Items : new List<JsonValue> { j["on"] }) if (!x.AsString().StartsWith("say:", StringComparison.Ordinal) && !known(x.AsString())) return of + " on " + x.AsString() + ", which is not there"; return "";
    }
}
