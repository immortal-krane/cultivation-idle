// Everything one does by hand, and a border crossed in the middle of each, in the packaged game by key presses:
//
//   python unity/out/handover/proof/proof-check.py [-shots] [-only work|hunt|folk|map]
//
// Each kind of work is done by hand until something comes of it, then they are taken from it to the edge of the land and walk over.
// The same out of a hunt (a ground hunted empty first, its king too), out of a word with somebody who has a name, and with the map.
// After each: nothing holds them, the last land's work, animals and words are gone, and the keys move them.
//
// savecheck-proof.txt: one line each, "ok" or "failed", and "note" for what is only measured. It runs on a new throwaway save only (Fresh).
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class ProofTour : MonoBehaviour
    {
        const string Home = "azureFoothills", Mark = "throwaway";
        SaveKeeper k; Walker w; string dir, file; bool shots; readonly List<string> said = new List<string>(), thrown = new List<string>(); int errors;
        Vector3 near, far; string other, stuck = ""; float ran;

        /// <summary>The save lies in a folder made for this one run; the mark is taken away, so that it cannot run there twice.</summary>
        public static bool Fresh()
        {
            var at = Route.Arg("-account"); if (string.IsNullOrEmpty(at)) return false; var mark = Path.Combine(at, Mark); if (!File.Exists(mark)) return false;
            string full = Path.GetFullPath(at), real = Path.GetFullPath(Application.persistentDataPath); if (full.StartsWith(real, StringComparison.OrdinalIgnoreCase)) return false;
            File.Delete(mark); return true;
        }

        // ------------------------------------------------------------ hands

        static void Hold(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }
        static IEnumerator Tap(Key key, float after = 0.5f) { Hold(key); yield return new WaitForSecondsRealtime(0.1f); Hold(); yield return new WaitForSecondsRealtime(after); }
        static IEnumerator Click(MouseButton b) { InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(b)); yield return new WaitForSecondsRealtime(0.06f); InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSecondsRealtime(0.06f); }
        static IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "proof-" + what + ".png")); yield return new WaitForSecondsRealtime(0.5f); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
        static string N(float v) { return v.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture); }
        string Place(string key) { var v = k.Engine.View?["place"]?[key]; return v?.AsString() ?? ""; }
        static Vector3 Ahead(float yaw) { return Quaternion.Euler(0, yaw, 0) * Vector3.forward; }

        /// <summary>Said, and written at once: what was found stays if the rest never comes.</summary>
        void Say(bool good, string what) { Note((good ? "ok      " : "failed  ") + what); }
        void Note(string line) { said.Add(line); File.WriteAllText(file, said.Count(x => x.StartsWith("failed")) + " failed, " + said.Count(x => x.StartsWith("ok")) + " ok" + (line == "end" ? "" : " (not at the end yet)") + "\n" + string.Join("\n", said) + "\n"); }
        void Heard(string text, string stack, LogType type) { if (type != LogType.Exception && type != LogType.Assert) return; errors++; if (thrown.Count < 8) thrown.Add(text.Split('\n')[0] + " / " + (stack ?? "").Split('\n')[0]); }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); k.rig.follow.yaw = yaw; yield return new WaitForSecondsRealtime(0.8f);
        }

        static Button Find(string named) { return FindObjectsByType<Button>(FindObjectsSortMode.None).FirstOrDefault(b => b.name == named); }
        IEnumerator Choose(string named)
        {
            yield return Until(() => Find(named) != null, 3f); var b = Find(named); if (b == null) yield break;
            EventSystem.current.SetSelectedGameObject(b.gameObject); yield return null; yield return Tap(Key.Enter); yield return new WaitForSecondsRealtime(0.5f);
        }

        // ------------------------------------------------------------ the border

        static long At(int a, int b) { return ((long)a << 32) ^ (uint)b; }

        /// <summary>An edge of the home land with level, dry, open ground on both sides, as near to the gate as there is one.</summary>
        IEnumerator Border(Vector3 gate)
        {
            var s = TileStreamer.World; int home = Array.FindIndex(s.lands, l => l.id == Home); var lands = new Dictionary<long, int>(); foreach (var t in s.tiles) lands[At(t.a, t.b)] = t.land;
            var all = new List<KeyValuePair<float, Vector3[]>>(); const float Off = 16f;
            foreach (var t in s.tiles)
            {
                if (t.land != home) continue;
                for (int side = 0; side < 4; side++)
                {
                    int da = side == 0 ? 1 : side == 1 ? -1 : 0, db = side == 2 ? 1 : side == 3 ? -1 : 0, to; if (!lands.TryGetValue(At(t.a + da, t.b + db), out to) || to == home) continue;
                    var over = new Vector3(da, 0, db); var along = new Vector3(db, 0, da); var mid = new Vector3((t.a + 0.5f + da * 0.5f) * s.size, 0, (t.b + 0.5f + db * 0.5f) * s.size);
                    for (float u = -96f; u <= 96f; u += 24f)
                    {
                        Vector3 p = mid + along * u - over * Off, q = mid + along * u + over * Off; p.y = s.CoarseHeight(p.x, p.z); q.y = s.CoarseHeight(q.x, q.z); float most = p.y, least = p.y;
                        for (int i = 1; i <= 4; i++) { var m = Vector3.Lerp(p, q, i / 4f); float h = s.CoarseHeight(m.x, m.z); most = Mathf.Max(most, h); least = Mathf.Min(least, h); }
                        if (most - least > 5f || least < 2f) continue; all.Add(new KeyValuePair<float, Vector3[]>(Flat(p - gate).magnitude + (s.lands[to].id == "willowmere" ? 0f : 4000f) + (most - least) * 40f, new[] { p, q }));
                    }
                }
            }
            int tried = 0;
            foreach (var c in all.OrderBy(x => x.Key).Take(14).ToList())
            {
                // The height there is known only roughly: from a little above, until a foothold is found.
                tried++; float yaw = Yaw(c.Value[1] - c.Value[0]); var to = new List<Rig.Footing>(); foreach (var up in new[] { 0f, 1.5f, -1.5f, 3f, -3f, 4.5f }) to.Add(new Rig.Footing { at = c.Value[0] + Vector3.up * up, facing = yaw });
                k.rig.Return(to); yield return null; yield return Until(() => !k.rig.Holding, 90f); yield return new WaitForSecondsRealtime(0.8f); if (Flat(w.transform.position - c.Value[0]).magnitude > 3f) continue;
                bool hot; if (Waters.Over(w.transform.position, out hot) > w.transform.position.y) continue;
                near = w.transform.position; far = c.Value[1]; yield return Walk(far, 16f); if (Flat(w.transform.position - far).magnitude > 2.5f) continue;
                yield return Until(() => Land.Now != null, 30f); far = w.transform.position; var there = TileStreamer.HereId; if (there == Home) continue;
                yield return Walk(near, 16f); if (Flat(w.transform.position - near).magnitude > 2.5f || TileStreamer.HereId != Home) continue;
                other = there; Say(true, "the border into " + other + " is walked over and back, " + N(-near.x) + " E, " + N(-near.z) + " N"); yield break;
            }
            Say(false, "no open ground to cross the border on, of " + all.Count + " places (" + tried + " tried): what follows is done without crossing it");
        }

        IEnumerator Walk(Vector3 to, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds; w.steerRun = false;
            while (Flat(to - w.transform.position).magnitude > 1.2f && Time.realtimeSinceStartup < end) { w.steerTo = new Vector3(to.x, w.transform.position.y, to.z); k.rig.follow.yaw = Yaw(Flat(to - w.transform.position)); yield return null; }
            w.steerTo = null; yield return null;
        }

        /// <summary>Taken as they are to the border, over it on foot, and asked whether anything still has hold of them.</summary>
        IEnumerator Over(string from)
        {
            if (other == null) yield break;
            yield return Put(near, Yaw(far - near)); float slow = 0f, end = Time.realtimeSinceStartup + 16f; bool set = !k.rig.Holding;
            while (Flat(far - w.transform.position).magnitude > 1.2f && Time.realtimeSinceStartup < end) { w.steerTo = new Vector3(far.x, w.transform.position.y, far.z); yield return null; slow = Mathf.Max(slow, Time.unscaledDeltaTime); }
            w.steerTo = null; yield return Until(() => TileStreamer.HereId == other && Land.Now != null, 20f); yield return new WaitForSecondsRealtime(0.6f);
            var bad = set ? "" : " never set down;"; if (TileStreamer.HereId != other) bad += " not over it, still in " + TileStreamer.HereId + ";"; if (Land.Now == null) bad += " the land's people and places are not in;";
            bad += Held(); yield return Moves(); bad += stuck; Say(bad == "", "over the border out of " + from + ", slowest picture " + N(slow * 1000f) + " ms" + (bad == "" ? "" : ":" + bad)); if (bad != "") yield return Shot("held-" + said.Count);
            k.Hud.CloseAll(); yield return Walk(near, 16f); yield return Until(() => TileStreamer.HereId == Home && Land.Now != null, 20f);
        }

        /// <summary>Whatever still has hold of them, in words; empty when they are their own.</summary>
        string Held()
        {
            var bad = ""; var acts = Acts.Here; var h = Hunts.Here; var eye = Camera.main;
            if (w.frozen) bad += " frozen;"; if (!w.enabled) bad += " no feet;"; if (k.rig.Holding) bad += " still held for the ground;"; if (w.pose != null) bad += " still in the pose " + w.pose + ";"; if (w.handsFull) bad += " hands still full;";
            if (Mathf.Abs(w.runSpeed - ran) > 0.01f) bad += " runs at " + N(w.runSpeed) + ";"; if (acts != null && (acts.At != null || acts.Hands.On)) bad += " still at work;"; if (Place("at").Length > 0) bad += " the engine thinks them at " + Place("at") + ";";
            if (h != null && h.Dodging) bad += " still stepping aside;"; if (!k.rig.controls.World.enabled && !k.Hud.MenuOpen) bad += " the keys are off;"; if (k.Hud.MenuOpen) bad += " a page is open;";
            if (eye == null || eye.cullingMask == 0) bad += " nothing is drawn;"; if (MapScreen.Carried) bad += " still being carried;"; var cloth = GameObject.Find("Curtain"); if (cloth != null && cloth.GetComponent<CanvasGroup>().alpha > 0.02f) bad += " the dark is still down;";
            if (!k.Living) bad += " the engine has stopped (" + k.Engine.Failure + ");"; return bad;
        }

        IEnumerator Moves()
        {
            float most = 0f; foreach (var key in new[] { Key.W, Key.S, Key.A, Key.D }) { var p = w.transform.position; Hold(key); yield return new WaitForSecondsRealtime(0.9f); Hold(); yield return null; most = Mathf.Max(most, Flat(w.transform.position - p).magnitude); if (most > 0.8f) break; }
            stuck = most > 0.8f ? "" : " the keys do not move them (" + N(most) + " m);";
        }

        // ------------------------------------------------------------ the run

        public IEnumerator Run(SaveKeeper keeper, string to)
        {
            k = keeper; w = k.rig.walker; file = to; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots"); var only = Route.Arg("-only"); ran = w.runSpeed; Application.logMessageReceived += Heard;
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = 60; InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f); if (!k.Living) { Say(false, "the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); End(); yield break; }
            yield return new WaitForSecondsRealtime(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f;
            Say(k.Engine.Places && k.Engine.Maps && k.Engine.Hunts && k.Engine.Folk, "the engine knows the places, the map, the hunts and the folk");
            var gate = k.Spot(Home, SaveKeeper.Arrival); if (gate == null) { Say(false, "the Foothills are not in this build"); End(); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null, 90f); var land = Land.Of(Home); if (land == null || land.sites == null) { Say(false, "the Foothills never came in"); End(); yield break; }
            yield return Garbage("standing at the gate"); Memory("at the start"); yield return Border(gate.at);
            if (only != null && Array.IndexOf(new[] { "work", "hunt", "folk", "map", "journey" }, only) < 0) Say(false, "no part is called " + only + "; there are work, hunt, folk, map, journey");
            if (only == null || only == "work") yield return Work();
            if (only == null || only == "hunt") yield return Hunt();
            if (only == null || only == "folk") yield return Talk(gate);
            if (only == null || only == "map") yield return Map();
            if (only == "journey") yield return Journey();
            Memory("at the end"); Note("note    what nobody used was let go " + TileStreamer.World.Tidied + " times, after " + TileStreamer.World.Unloads + " tiles had gone");
            k.Save(); yield return new WaitForSecondsRealtime(1f); k.Session.Flush(); End();
        }

        void End()
        {
            Application.logMessageReceived -= Heard; Say(errors == 0, errors == 0 ? "nothing was thrown all the while" : errors + " errors thrown"); foreach (var t in thrown) Note("note    " + t);
            Note("end"); Debug.Log("[Proof] " + string.Join("\n", said)); Application.Quit();
        }

        // ------------------------------------------------------------ work

        IEnumerator Work()
        {
            var acts = Acts.Here;
            foreach (var e in new[] { new[] { "seatKnoll", "" }, new[] { "spot_azureFoothills_0", "" }, new[] { "spot_azureFoothills_1", "" }, new[] { "spot_azureFoothills_2", "" }, new[] { "fish_azureFoothills_3", "fish_stream_bait_worms" }, new[] { "bench_alchemy", "brew_minor_healing" },
                new[] { "bench_forging", "forge_refining_stone" }, new[] { "bench_puppetry", "pup_joint" }, new[] { "bench_beastTaming", "mix_beast_feed" }, new[] { "bench_divination", "div_azure_dragon" } })
            {
                yield return Until(() => Land.Of(Home) != null, 60f); var land = Land.Of(Home); var s = land != null && land.sites != null ? land.sites.Find(e[0]) : null; if (s == null) { Say(false, e[0] + " is not in this build"); continue; }
                var what = s.kind == "bench" ? s.look : s.kind; bool sits = s.kind == "seat" || s.kind == "fish"; yield return Put(sits ? s.stand - Ahead(s.yaw) * 1.2f : s.stand, s.yaw);
                yield return Until(() => acts.Says && acts.Beside != null && acts.Beside.id == s.id, 6f); if (acts.Beside == null || acts.Beside.id != s.id) { Say(false, what + ": " + s.id + " is not offered"); continue; }
                yield return Tap(Key.E); if (e[1].Length > 0) { yield return Until(() => k.Hud.MenuOpen, 4f); yield return Choose(e[1]); yield return Choose("go"); k.Hud.CloseAll(); }
                yield return Until(() => Place("at") == s.id, 5f); if (Place("at") != s.id) { Say(false, what + ": did not begin"); continue; }
                var hands = acts.Hands;
                if (s.kind == "seat") { yield return new WaitForSecondsRealtime(3f); Say(k.Engine.View["cultivating"].Bool, "seat: they cultivate there"); }
                else
                {
                    yield return Until(() => hands.On, 9f); float end = Time.realtimeSinceStartup + 75f;
                    while (hands.On && hands.LetGo == 0 && Time.realtimeSinceStartup < end)
                    {
                        if (!hands.Asks) { yield return null; continue; } bool aims = hands.Line != null && hands.Line.Now == HandLine.Stage.Aim;
                        Hold(Key.E); yield return new WaitForSecondsRealtime(aims ? 0.7f : 0.08f); Hold(); yield return new WaitForSecondsRealtime(0.25f);
                    }
                    Say(hands.On && hands.LetGo > 0 && Place("got").Length > 0, what + ": " + hands.Landed + " strokes by hand, " + (Place("got").Length > 0 ? Place("got") : "nothing came of it")); yield return Shot(what);
                    if (s.kind == "ore") yield return Garbage("at work");
                }
                if (!Acts.Working) { Say(false, what + ": no longer at work when the border is to be crossed"); continue; }
                var doing = Place("doing"); yield return Over("work (" + what + ")");
                if (other != null && Place("paused") != doing) Say(false, what + ": the work is not laid down but " + (Place("paused").Length > 0 ? Place("paused") : "gone"));
            }
        }

        // ------------------------------------------------------------ a hunt

        IEnumerator Up(Quarry q, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds; while (q.Alive && q.Edge(w.transform.position) > gap && Time.realtimeSinceStartup < end) { w.steerTo = q.At; w.steerRun = q.Edge(w.transform.position) > 6f; yield return null; }
            w.steerTo = null; w.steerRun = false;
        }

        /// <summary>Strike until it lies still, set down beside it again if it has gone where one cannot follow.</summary>
        IEnumerator Fell(Quarry q, Vector3 middle, float seconds, int[] blows)
        {
            var h = Hunts.Here; float end = Time.realtimeSinceStartup + seconds, closer = 0f; if (!w.Drawn) yield return Tap(Key.Q, 1.4f);
            while (q.Alive && h.Herd != null && Time.realtimeSinceStartup < end)
            {
                if (Flat(q.At - w.transform.position).magnitude > 14f && Time.realtimeSinceStartup > closer) { closer = Time.realtimeSinceStartup + 20f; yield return Put(q.At + (Flat(middle - q.At).sqrMagnitude > 1f ? Flat(middle - q.At).normalized : Vector3.forward) * 6f, Yaw(Flat(q.At - middle))); }
                if (q.Alive && q.Edge(w.transform.position) > 1.6f) yield return Up(q, 1.2f, 4f); if (!q.Alive) break; if (!w.Drawn) yield return Tap(Key.Q, 1.4f); if (!q.Alive) break;
                k.rig.follow.yaw = Yaw(Flat(q.At - w.transform.position)); yield return Click(MouseButton.Left); blows[0]++; yield return new WaitForSecondsRealtime(0.35f);
            }
        }

        IEnumerator Hunt()
        {
            yield return Until(() => Land.Of(Home) != null, 60f); var h = Hunts.Here; var sites = Land.Of(Home).sites; Sites.Site ground = null, lair = null;
            foreach (var s in sites.sites) if (s.kind == "hunt") { var den = sites.Find(s.id + "King"); if (ground == null || lair == null && den != null) { ground = s; lair = den; } }
            if (ground == null) { Say(false, "no hunting ground in this build"); yield break; }
            yield return Put(ground.stand, ground.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Count(q => !q.breed.king) >= h.Herd.rules.herd, 30f); if (h.Herd == null || h.Herd.all.Count == 0) { Say(false, ground.id + ": no animals (" + h.Refused + ")"); yield break; }
            var all = h.Herd.all.Where(q => q.Alive && !q.breed.king).ToList(); int felled = h.Felled, off = h.DrivenOff; var blows = new int[1]; float began = Time.realtimeSinceStartup;
            foreach (var q in all) yield return Fell(q, ground.stand, 80f, blows);
            Say(h.Felled - felled >= all.Count && h.DrivenOff == off, ground.id + " hunted empty: " + (h.Felled - felled) + " of " + all.Count + " down in " + N(Time.realtimeSinceStartup - began) + " s and " + blows[0] + " blows; the last left " + (h.LastGot.Length > 0 ? h.LastGot : "nothing")); yield return Shot("hunted");
            if (lair != null)
            {
                yield return Put(lair.stand, lair.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king && q.Alive), 20f); var king = h.Herd != null ? h.Herd.all.Find(q => q.breed.king && q.Alive) : null;
                if (king == null) Say(false, "no king in " + lair.id); else { felled = h.Felled; blows[0] = 0; yield return Fell(king, lair.stand, 150f, blows); Say(h.Felled > felled, king.breed.name + " brought down with " + blows[0] + " blows: " + h.LastGot); }
            }
            // Out of the middle of one: beside those that came again, the sword out, a step aside under way, and gone.
            yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.Alive), 90f); var next = h.Herd != null ? h.Herd.all.Where(q => q.Alive).OrderBy(q => Flat(q.At - w.transform.position).sqrMagnitude).FirstOrDefault() : null;
            if (next == null) { Say(false, "none came again at " + ground.id); yield break; }
            var way = Flat(ground.stand - next.At); yield return Put(next.At + (way.sqrMagnitude > 1f ? way.normalized : Vector3.forward) * 6f, Yaw(-way)); if (!w.Drawn) yield return Tap(Key.Q, 1.4f); yield return Until(() => h.Threatened, 8f); bool fights = h.Threatened; if (fights) yield return Garbage("in a fight");
            Hold(Key.Space); yield return new WaitForSecondsRealtime(0.1f); Hold(); Note("note    " + (fights ? "a fight was on" : "none of them stood up to one so strong") + (h.Dodging ? ", a step aside under way" : "")); yield return Over("a hunt"); if (w.Drawn) yield return Tap(Key.Q, 1.4f);
            if (other == null) yield break; yield return Until(() => h.Herd == null || h.Herd.ground.id != ground.id, 3f); Say(h.Herd == null || h.Herd.ground.id != ground.id, "and the ground sleeps behind them");
        }

        // ------------------------------------------------------------ a word

        IEnumerator Talk(NamedPlace gate)
        {
            var f = Folk.Here; yield return Put(gate.at, gate.facing); yield return Until(() => f.Land_ == Home && f.People.Count > 0, 60f); if (f.People.Count == 0) { Say(false, "nobody with a name in the Foothills"); yield break; }
            var who = f.People.OrderBy(p => Flat(p.at - gate.at).sqrMagnitude).First(); string id = who.id; Vector3 at = who.at, front = Ahead(who.yaw); float yaw = who.yaw + 180f;
            Func<bool> here = () => f.People.Any(p => p.id == id && p.go != null); yield return Put(at + front * 4f, yaw); yield return Until(here, 30f); if (!here()) { Say(false, id + " is not at their place"); yield break; }
            yield return Walk(at + front * 0.6f, 8f); yield return Until(() => f.Line.Length > 0, 4f); Say(f.Line.Length > 0 && f.Near_.EndsWith(id), "beside " + id + ": " + f.Line); yield return Garbage("beside somebody");
            yield return Tap(Key.E, 1.5f); bool page = f.PageOpen; Say(page || f.Spoke.Length > 0, "a word with them: " + (page ? "a page" : f.Spoke)); yield return Shot("word");

            // Once with the page still open, which must close by its key there; once while they still speak.
            if (page && other != null) { k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = near, facing = Yaw(far - near) } }); yield return null; yield return Until(() => !k.rig.Holding, 90f); yield return Tap(Key.Escape); if (k.Hud.MenuOpen) { Say(false, "Esc does not close the page"); k.Hud.CloseAll(); } }
            yield return Over("a word" + (page ? " with the page open" : ""));
            yield return Put(at + front * 1.6f, yaw); yield return Until(() => here() && f.Line.Length > 0, 30f); yield return Tap(Key.E, 0.6f); if (f.PageOpen) { k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.3f); }
            yield return Over("somebody's company");

            // And past them without stopping: nothing may hold one up.
            var side = Ahead(who.yaw + 90f); yield return Put(at + front * 1.5f - side * 5f, Yaw(side)); yield return Until(here, 30f); yield return Walk(at + front * 1.5f + side * 5f, 12f);
            var bad = Held(); float left = Flat(w.transform.position - at - front * 1.5f - side * 5f).magnitude; if (left > 2.5f) bad += " " + N(left) + " m short of it;"; Say(bad == "", "past " + id + " without a word" + (bad == "" ? "" : ":" + bad));
        }

        // ------------------------------------------------------------ the map

        IEnumerator Map()
        {
            var map = k.GetComponent<MapScreen>(); if (other == null) yield break; yield return Put(near, Yaw(far - near)); yield return Walk(Vector3.Lerp(near, far, 0.45f), 8f);
            yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); Say(map.Showing && map.Shown > 0, "the map opens on the border, " + (map.Showing ? map.Shown : 0) + " marks"); if (!map.Showing) yield break; yield return new WaitForSecondsRealtime(0.6f); yield return Shot("map");
            var mark = map.Find(other, SaveKeeper.Arrival); if (mark != null) { map.To(mark); yield return new WaitForSecondsRealtime(1f); if (map.compass != null) map.compass.Mark(mark); }
            for (int i = 0; i < 3 && map.Showing; i++) yield return Tap(Key.Escape); yield return Until(() => !map.Loaded, 3f);
            Say(!map.Showing && !map.Loaded && !k.Hud.MenuOpen, "and Esc puts it away"); yield return Over("the map, with a place marked"); if (map.compass != null) map.compass.Mark(null);

            // From the middle of work, by the map, into the next land.
            yield return Until(() => Land.Of(Home) != null, 60f); var seat = Land.Of(Home).sites.Find("seatKnoll"); if (seat != null) { yield return Put(seat.stand - Ahead(seat.yaw) * 1.2f, seat.yaw); yield return Until(() => Acts.Here.Says, 6f); yield return Tap(Key.E); yield return Until(() => Place("at").Length > 0, 5f); }
            bool sat = Acts.Working; yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); mark = map.Find(other, SaveKeeper.Arrival); if (mark == null) { Say(false, other + " is not on the map"); k.Hud.CloseAll(); yield break; }
            map.To(mark); yield return Until(() => map.Offers, 6f); if (!map.Offers) { Say(false, "no way by the map to " + other + ": " + map.Words); for (int i = 0; i < 3 && map.Showing; i++) yield return Tap(Key.Escape); yield break; }
            yield return new WaitForSecondsRealtime(0.5f); /* the card takes no key in its first moment */ string offered = map.Words; yield return Tap(Key.Enter); yield return Until(() => !map.Showing && !MapScreen.Carried && !k.rig.Holding, 120f); yield return Until(() => Land.Now != null, 30f); yield return new WaitForSecondsRealtime(2f);
            var bad = Held(); if (TileStreamer.HereId != other) bad += " stands in " + TileStreamer.HereId + " (offered: " + offered + ");"; yield return Moves(); bad += stuck; Say(bad == "", "by the map from " + (sat ? "a seat" : "the road") + " to " + other + (bad == "" ? "" : ":" + bad)); yield return Shot("arrived");
        }

        // ------------------------------------------------------------ a land walked into (-only journey)

        /// <summary>Walked over the border, the next land's hunting ground names the map; at its town the map offers the journey, at a found
        /// place elsewhere it says how; made by the map, the ground there is theirs to hunt.</summary>
        IEnumerator Journey()
        {
            var map = k.GetComponent<MapScreen>(); if (other == null) { Say(false, "no border was crossed, so no land walked into"); yield break; }
            var town = k.Spot(other, SaveKeeper.Arrival); yield return Put(near, Yaw(far - near)); yield return Walk(far, 16f);
            yield return Until(() => Land.Of(other) != null, 60f); var there = Land.Of(other);
            var ground = there != null && there.sites != null ? there.sites.sites.FirstOrDefault(s => s.kind == "hunt") : null;
            if (town == null || ground == null) { Say(false, other + " has no town or no hunting ground in this build"); yield break; }
            yield return Put(ground.stand, ground.yaw); yield return Until(() => Hunts.Here != null && Hunts.Here.Refused.Length > 0, 20f);
            string refused = Hunts.Here != null ? Hunts.Here.Refused : ""; Say(refused.Contains("map"), "walked into " + other + ", its hunting ground names the map: " + refused); yield return Shot("journey-refused");

            yield return Put(town.at, town.facing); yield return Tap(Key.M); yield return Until(() => map.Showing, 15f); if (!map.Showing) { Say(false, "the map did not open at " + other + "'s town"); yield break; }
            var mark = map.Find(other, SaveKeeper.Arrival); if (mark == null) { Say(false, other + "'s town is not on the map"); k.Hud.CloseAll(); yield break; }
            map.To(mark); yield return new WaitForSecondsRealtime(1.2f); string at = map.Words; yield return Shot("journey-town");
            Say(at.Contains("You are here.") && map.Offers, "standing at " + other + "'s town, its mark says so and offers the journey: " + at);
            var found = map.Find(other, ground.id);
            if (found != null) { map.To(found); yield return new WaitForSecondsRealtime(1.2f); string g = map.Words; Say(g.Contains("To make the journey here"), "a found place elsewhere in it keeps its walk and says how the journey is made: " + g); }
            else Note("note    " + ground.id + " has no mark of its own on the map");

            map.To(mark); yield return Until(() => map.Offers, 6f); yield return new WaitForSecondsRealtime(0.5f); string offered = map.Words; yield return Tap(Key.Enter);
            yield return Until(() => !map.Showing && !MapScreen.Carried && !k.rig.Holding, 120f); for (int i = 0; i < 3 && map.Showing; i++) yield return Tap(Key.Escape); yield return new WaitForSecondsRealtime(2f);
            yield return Put(ground.stand, ground.yaw); yield return Until(() => Hunts.Here != null && Hunts.Here.Herd != null && Hunts.Here.Refused.Length == 0, 30f);
            string now = Hunts.Here != null ? Hunts.Here.Refused : "no hunt"; Say(now.Length == 0 && Hunts.Here != null && Hunts.Here.Herd != null, "after the journey by the map, " + other + "'s ground wakes for them: " + (now.Length == 0 ? "it does" : now) + " (the card offered: " + offered + ")"); yield return Shot("journey-hunt");
            Note("note    not done here (by hand): a save and reopen in the walked-in land, settings during a windup, a burst with too little qi");
        }

        // ------------------------------------------------------------ what is only measured

        IEnumerator Garbage(string where)
        {
            var ms = new List<float>(); long left = 0; int n = 0;
            using (var rec = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "GC Allocated In Frame", 1)) { float end = Time.realtimeSinceStartup + 3f; yield return null; while (Time.realtimeSinceStartup < end) { ms.Add(Time.unscaledDeltaTime * 1000f); if (rec.Valid) { left += rec.LastValue; n++; } yield return null; } }
            ms.Sort(); Note("note    " + where + ": middle " + N(ms[ms.Count / 2]) + " ms, worst " + N(ms[ms.Count - 1]) + " ms (held to 60 a second)" + (n > 0 ? ", " + left / n + " bytes of garbage a picture" : ""));
        }

        void Memory(string when)
        {
            using (var rec = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "Total Used Memory", 1)) Note("note    memory " + when + ": " + (rec.Valid ? rec.CurrentValue / 1048576 + " MB" : "not told by this build") + ", " + TileStreamer.World.InCount + " tiles in");
        }
    }
}
