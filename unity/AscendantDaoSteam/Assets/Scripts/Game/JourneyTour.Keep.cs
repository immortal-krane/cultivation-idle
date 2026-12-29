// The save closed and opened again by whole starts of the program, and the same save handed to the website and back:
//
//   node unity/tools/keep-round.mjs            makes a throwaway save, starts the game again and again, and has the website's own code
//                                              between two starts (scripts/keep-round-web.test.ts)
//
//   -keepround     one start of a round through the lands: what the start before left is looked at (the land, the place to a hand's breadth,
//                  the way they faced, what was found, nothing paid again), then on by the map into the next land, to a place away from its
//                  gate, saved there and closed. TIME for every start: to their own feet, to their life, to the first step.
//   -once          one find, one beast, one journey, and what the save has of each.
//   -once-again    the same save after the website had it: the same counts, and the find cannot be searched a second time.
//   -next-life     a save the website has taken into its next life: they stand where that one begins, and the last life's terror lives.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class JourneyTour
    {
        const string OnLeft = "where they left off"; // Rig.Landed
        static bool Keeps { get { return Route.Flag("-keepround") || Route.Flag("-once") || Route.Flag("-once-again") || Route.Flag("-next-life"); } }

        // ------------------------------------------------------------ the first step

        static float step = -1f; static bool stood; static Vector3 stoodAt; static float stoodYaw; static string stoodHow = "";

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void KeepBoot() { if (Route.Arg("-savecheck") == "journey" && Keeps) new GameObject("First step").AddComponent<FirstStep>(); }

        /// <summary>Where the program put them, written down before anything moves them; then W is held from that very picture until they have gone half a metre.</summary>
        sealed class FirstStep : MonoBehaviour
        {
            SaveKeeper k; float end;
            void Update()
            {
                if (k == null) k = FindAnyObjectByType<SaveKeeper>(); if (k == null || k.rig == null || k.Session == null || k.rig.Holding || string.IsNullOrEmpty(k.rig.Landed)) return; var t = k.rig.walker.transform;
                if (!stood)
                {
                    stood = true; stoodAt = t.position; stoodYaw = t.eulerAngles.y; stoodHow = k.rig.Landed; end = Time.realtimeSinceStartup + 25f;
                    InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
                }
                bool gone = Flat(t.position - stoodAt).magnitude > 0.5f; if (gone) step = SinceStart(); if (gone || Time.realtimeSinceStartup > end) { Hold(); Destroy(gameObject); } else Hold(Key.W);
            }
        }

        // ------------------------------------------------------------ what is written down between two starts

        /// <summary>Beside the save, so that the website's half finds it too.</summary>
        string Paper(string name) { return Path.Combine(Route.Arg("-account") ?? dir, name); }
        static JsonValue Read(string path) { return File.Exists(path) ? JsonValue.Parse(File.ReadAllText(path)) : null; }
        static double Num(JsonValue v, params string[] way) { foreach (var key in way) { if (v == null || !v.IsObject) return 0; v = v[key]; } return v != null && v.Kind == JsonKind.Number ? v.Number : 0; }
        static bool Has(JsonValue list, string id) { return list != null && list.IsArray && list.Items.Exists(x => x.AsString() == id); }

        /// <summary>The hour of the ledger last written in, and what travelling had cost from that hour on. A purse cannot tell it: stones come in as well.</summary>
        static void Purse(JsonValue save, JsonValue to) { double last, spare; Travel(save, 0, out last); if (last < 0) last = 0; to["hour"] = JsonValue.Of(last); to["travel"] = JsonValue.Of(Travel(save, last, out spare)); }

        /// <summary>Nothing more was paid for travelling since that paper was written; or that it cannot be told any more.</summary>
        void NotAgain(JsonValue left, JsonValue save, string what)
        {
            double from = Num(left, "hour"), was = Num(left, "travel"), spare; var ledger = save["ledger"]; bool there = ledger != null && ledger.IsArray && ledger.Items.Exists(h => Num(h, "hour") == from);
            if (!there) { Note("LOOK " + what + ": the hour it was paid in is no longer in the ledger, so whether anything was paid again cannot be told"); return; }
            double now = Travel(save, from, out spare); Say(Math.Abs(now - was) < 1, what + ": nothing was paid for travelling again: " + N(now - was, "#,0") + " stones more");
        }

        /// <summary>Whether the start put them where the last one left them.</summary>
        void Same(JsonValue left, string what)
        {
            var at = new Vector3((float)Num(left, "x"), (float)Num(left, "y"), (float)Num(left, "z")); float off = Vector3.Distance(at, stoodAt), turned = Mathf.Abs(Mathf.DeltaAngle(stoodYaw, (float)Num(left, "yaw"))); string land = left["land"].AsString(), counts = left["counts"].AsString(), bad = "";
            if (!stood) bad += " they never stood;"; if (off > 0.3f) bad += " " + N(off, "0.00") + " m from it;"; if (turned > 10f) bad += " turned by " + N(turned, "0") + " degrees;"; if (stoodHow != OnLeft) bad += " set down " + stoodHow + ";";
            if (TileStreamer.HereId != land) bad += " standing in " + TileStreamer.HereId + ";"; if (OnMap("here") != counts) bad += " counted in " + OnMap("here") + ", not " + counts + ";"; if (OnMap("to") != "") bad += " on the road to " + OnMap("to") + ";";
            var found = k.Session.FoundInSave(); int lost = left["found"].Items.Count(f => !found.Contains(f.AsString())); if (lost > 0) bad += " " + lost + " found places are gone;";
            Say(bad == "", what + (bad == "" ? ": they stand where they were left, " + N(off, "0.00") + " m off, and " + found.Count + " found places are kept" : ":" + bad));
        }

        /// <summary>Saved as a player's leaving does it, and what the save has of the place, held against where they stand.</summary>
        JsonValue Leave(string what)
        {
            var save = Kept(); var p = w.transform.position; var place = save["steam"]?["place"]; var to = JsonValue.NewObject();
            var kept = new Vector3(-(float)Num(place, "x"), (float)Num(place, "y"), (float)Num(place, "z")); Say(place != null && Vector3.Distance(kept, p) < 0.3f, what + ": saved " + N(Vector3.Distance(kept, p), "0.00") + " m from where they stand");
            to["land"] = JsonValue.Of(TileStreamer.HereId); to["counts"] = JsonValue.Of(OnMap("here")); to["x"] = JsonValue.Of(p.x); to["y"] = JsonValue.Of(p.y); to["z"] = JsonValue.Of(p.z); to["yaw"] = JsonValue.Of(w.transform.eulerAngles.y);
            var found = JsonValue.NewArray(); foreach (var f in k.Session.FoundInSave()) found.Items.Add(JsonValue.Of(f)); to["found"] = found; Purse(save, to); return to;
        }

        // ------------------------------------------------------------ the parts

        IEnumerator Keep()
        {
            Note("TIME in " + TileStreamer.HereId + " from the start of the program: their own feet " + N(feet) + " s, their life " + N(living) + " s, the first step " + (step < 0f ? "never" : N(step) + " s")); if (step < 0f) Note("LOOK the first step: W held for 25 s moved them nowhere from " + SaveCheck.At(stoodAt) + ": a wall before them, or keys that are off");
            if (Route.Flag("-keepround")) yield return Round(); else if (Route.Flag("-once")) yield return Once(); else if (Route.Flag("-once-again")) yield return OnceAgain(); else yield return NextLife();
        }

        IEnumerator Round()
        {
            var left = Read(Paper("keep-left.json")); var been = JsonValue.NewArray();
            if (left != null) { been = left["been"]; string was = left["land"].AsString(); yield return Until(() => Land.Of(was) != null, 60f); Same(left, was + " opened again"); NotAgain(left, Kept(), was + " opened again"); }

            var names = Route.Names("-lands"); var at = w.transform.position; var next = k.places.Where(p => p.id == SaveKeeper.Arrival && !Has(been, p.region) && (names.Length == 0 || Array.IndexOf(names, p.region) >= 0)).OrderBy(p => p.region == TileStreamer.HereId ? -1f : Flat(p.at - at).sqrMagnitude).FirstOrDefault();
            if (next == null) { Note("ROUND done " + been.Items.Count); yield break; } been.Items.Add(JsonValue.Of(next.region)); // tried once, whatever comes of it: a land that cannot be reached must not hold up the rest for ever
            if (OnMap("here") != next.region) yield return Go(next, Stones(), new List<float>());
            if (TileStreamer.HereId == next.region)
            {
                // Away from the gate, where nobody is put by default: the farthest bed, vein or tree within 400 m.
                yield return Until(() => Land.Of(next.region) != null, 60f); var land = Land.Of(next.region); var spot = land == null || land.sites == null ? null : land.sites.sites.Where(s => (s.kind == "herb" || s.kind == "ore" || s.kind == "wood") && Flat(s.stand - next.at).magnitude < 400f && Flat(s.stand - next.at).magnitude > 30f).OrderByDescending(s => Flat(s.stand - next.at).sqrMagnitude).FirstOrDefault();
                if (spot == null) Note("LOOK " + next.region + ": no bed, vein or tree between 30 and 400 m from its gate, so they are left at the gate"); else yield return Put(spot.stand, spot.yaw + 90f);
            }
            yield return new WaitForSecondsRealtime(3f); var to = Leave(TileStreamer.HereId + (TileStreamer.HereId == next.region ? "" : " (on the way to " + next.region + ")")); to["been"] = been; File.WriteAllText(Paper("keep-left.json"), to.Stringify());
        }

        /// <summary>Whether the engine has this land's terror as dead. -1 when it does not answer.</summary>
        IEnumerator Terror(string land, Action<int> then) { int says = -1; bool came = false; k.Engine.Beside("lair", "terror_" + land, v => { came = true; if (v != null) says = v["done"].Kind == JsonKind.Bool && v["done"].Bool ? 1 : 0; }); yield return Until(() => came, 10f); then(says); }

        /// <summary>Before a find: the line of it is up, or not within so many seconds.</summary>
        IEnumerator BeforeFind(Sites.Site s, float seconds) { yield return Put(s.stand, s.yaw); yield return Until(() => Folk.Here.Line.Length > 0 && Folk.Here.Near_ == "secret|" + s.id, seconds); }

        IEnumerator Once()
        {
            var to = JsonValue.NewObject(); yield return Until(() => Land.Of(Home) != null, 60f); var land = Land.Of(Home); if (land == null || land.sites == null) { Say(false, "the Foothills never came in"); yield break; }
            int dead = -1; yield return Terror(Home, x => dead = x); Say(dead == 1, "the terror of the Foothills is dead on this save, as it was made: " + dead);

            // A find.
            var before = Kept(); var secret = land.sites.sites.FirstOrDefault(s => s.kind == "secret" && !Has(before["walk"]["secrets"], s.id)); if (secret == null) { Say(false, "find: nothing is left to find in the Foothills"); yield break; }
            yield return BeforeFind(secret, 8f); string line = Folk.Here.Line; if (SecondAct.Line("secret|" + secret.id).Length > 0) { yield return Tap(Key.E); yield return new WaitForSecondsRealtime(1.6f); } yield return Tap(Key.E); yield return new WaitForSecondsRealtime(2f); var now = Kept();
            Say(Has(now["walk"]["secrets"], secret.id) && Num(now, "stats", "secretsFound") == Num(before, "stats", "secretsFound") + 1, "find: " + secret.id + " (" + line + "): the save has it, and one find more");
            for (int i = 0; i < 4; i++) { yield return Tap(Key.E); yield return new WaitForSecondsRealtime(0.6f); } k.Hud.CloseAll(); Say(Num(Kept(), "stats", "secretsFound") == Num(now, "stats", "secretsFound"), "find: the use key four times more finds nothing more"); to["find"] = JsonValue.Of(secret.id);

            // A beast. Struck with the mouse until it lies; one blow is enough for this cultivator, but it is given a minute.
            var h = Hunts.Here; var ground = land.sites.sites.FirstOrDefault(s => s.kind == "hunt"); if (ground == null) { Say(false, "hunt: no hunting ground"); yield break; } if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Put(ground.stand, ground.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.Alive && !q.breed.king), 30f); before = Kept(); int felled = h.Felled; float end = Time.realtimeSinceStartup + 60f; if (h.Herd == null) Note("LOOK hunt: the ground did not wake: " + h.Refused); Quarry prey = null; if (!w.Drawn) { yield return Tap(Key.Q); yield return new WaitForSecondsRealtime(1.2f); }
            while (h.Herd != null && h.Felled == felled && Time.realtimeSinceStartup < end)
            {
                if (prey == null || !prey.Alive) prey = h.Herd.all.Where(q => q.Alive && !q.breed.king).OrderBy(q => q.Edge(w.transform.position)).FirstOrDefault(); if (prey == null) { yield return null; continue; }
                float till = Time.realtimeSinceStartup + 6f; while (prey.Alive && prey.Edge(w.transform.position) > 1.2f && Time.realtimeSinceStartup < till) { w.steerTo = prey.At; w.steerRun = true; yield return null; } w.steerTo = null; w.steerRun = false; if (!prey.Alive) continue;
                var d = Flat(prey.At - w.transform.position); k.rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(MouseButton.Left)); yield return new WaitForSecondsRealtime(0.06f); InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSecondsRealtime(0.5f);
            }
            yield return new WaitForSecondsRealtime(1.5f); if (w.Drawn) yield return Tap(Key.Q); now = Kept(); int down = h.Felled - felled; double counted = Num(now, "stats", "huntKills") - Num(before, "stats", "huntKills");
            Say(down > 0 && counted == down, "hunt: " + down + " brought down by hand, and the save counts " + N(counted, "0") + " more" + (down > 0 ? ": " + h.LastGot : ""));

            // A journey, paid once (Go), and closed in the land they came to.
            var there = k.Spot(There, SaveKeeper.Arrival); yield return Go(there, Stones(), new List<float>()); yield return new WaitForSecondsRealtime(3f); var left = Leave("journey"); foreach (var key in left.Keys) to[key] = left[key]; now = Kept();
            foreach (var stat in Counted_) to[stat] = JsonValue.Of(Num(now, "stats", stat)); File.WriteAllText(Paper("once-told.json"), to.Stringify()); Note("NOTE closed in " + TileStreamer.HereId + ", counted in " + OnMap("here"));
        }

        static readonly string[] Counted_ = { "secretsFound", "huntKills", "kills" };

        IEnumerator OnceAgain()
        {
            var told = Read(Paper("once-told.json")); var web = Read(Paper("web-told.json")); if (told == null || web == null) { Say(false, "once-again: " + (told == null ? "-once has not been run before it" : "the website has not had it in between")); yield break; }
            Same(told, "back from the website"); var now = Kept(); foreach (var stat in Counted_) Say(Num(now, "stats", stat) == Num(told, stat), "back from the website: " + stat + " " + N(Num(now, "stats", stat), "0") + ", and " + N(Num(told, stat), "0") + " when it left"); NotAgain(told, now, "back from the website");
            string grass = web["gathered"].AsString(); double had = Num(web, "had"), has = Num(now, "bank", grass); Say(has >= had && had > Num(web, "before"), "back from the website: what was gathered there is in the bag: " + N(had, "#,0") + " " + grass + " there, " + N(has, "#,0") + " here"); Say(!now.Has("edited") || !now["edited"].Bool, "back from the website: not taken for a save changed by hand");

            // Home by the map, and before the find once more.
            string id = told["find"].AsString(); yield return Go(k.Spot(Home, SaveKeeper.Arrival), Stones(), new List<float>()); yield return Until(() => Land.Of(Home) != null, 60f); var land = Land.Of(Home); var secret = land != null && land.sites != null ? land.sites.Find(id) : null; if (secret == null || TileStreamer.HereId != Home) { Say(false, "find again: they did not come before it"); yield break; }
            yield return BeforeFind(secret, 8f); string line = Folk.Here.Near_ == "secret|" + id ? Folk.Here.Line : ""; for (int i = 0; i < 4; i++) { yield return Tap(Key.E); yield return new WaitForSecondsRealtime(0.6f); } k.Hud.CloseAll(); double finds = Num(Kept(), "stats", "secretsFound");
            Say(line == "" && finds == Num(told, "secretsFound"), "find again: " + id + (line == "" ? " says nothing" : " still says " + line) + ", and there are " + N(finds, "0") + " finds as before"); int dead = -1; yield return Terror(Home, x => dead = x); Say(dead == 1, "the terror of the Foothills is still dead: " + dead);
        }

        IEnumerator NextLife()
        {
            var told = Read(Paper("life-told.json")); if (told == null) { Say(false, "next life: the website has not begun one"); yield break; } var gate = k.Spot(OnMap("here"), SaveKeeper.Arrival); string bad = ""; float off = gate == null ? 999f : Vector3.Distance(stoodAt, gate.at);
            if (gate == null || TileStreamer.HereId != OnMap("here")) bad += " they stand in " + TileStreamer.HereId + " and are counted in " + OnMap("here") + ";"; if (off > 15f) bad += " " + N(off, "0") + " m from where one arrives;"; if (told["kept"].Bool && (k.Told == null || !k.Told.Contains("A new life begins"))) bad += " told \"" + (k.Told ?? "nothing") + "\";";
            Say(bad == "", "next life: it begins where one arrives in " + OnMap("here") + (bad == "" ? "" : ":" + bad)); var save = Kept(); Say(Num(save, "legacy", "lives") == Num(told, "lives"), "next life: the save counts " + N(Num(save, "legacy", "lives"), "0") + " lives before this one");
            var known = k.places.Where(p => p.id != SaveKeeper.Arrival && k.Found(p) && Flat(p.at - stoodAt).magnitude > 80f).Select(p => p.region + ":" + p.id).ToList(); Say(known.Count == 0, "next life: no place far from where it begins is known yet" + (known.Count == 0 ? "" : ", but " + string.Join(", ", known.Take(8)))); int dead = -1; yield return Terror(Home, x => dead = x); Say(dead == 0, "next life: the terror of the Foothills lives again: " + dead);
            yield return Until(() => TownWalkers.Here != null && Land.Now != null, 20f); yield return new WaitForSecondsRealtime(22f); // the roads ask only every twenty seconds
            if (TownWalkers.Here == null || TileStreamer.HereId != Home) Note("LOOK next life: born in " + TileStreamer.HereId + ", so the Foothills' roads were not looked at"); else Say(!TownWalkers.Here.Slain, "next life: and the roads are empty again, as before it was slain");
            Leave("next life");
        }
    }
}
