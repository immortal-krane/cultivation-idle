// The storm, the end of a life and the next one, each on a throwaway cultivator made by test-lives.cjs (one start of the game for each):
//   -only storm -account <..>/storm-stands      heaven's lightning at the door of Core Formation, stood through
//   -only storm -account <..>/storm-breaks      the same, and struck down
//   -only lifeend -account <..>/oldage          their years are spent: what is said, and what they can still do after it
//   -only nextlife -account <..>/next           the same cultivator after the website's wheel, not born yet: nothing breaks, and nothing is written
// It proves what is said and what can be pressed; the pictures (-shots) tell what the eye is given.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LifeWheelPart() { More["storm"] = t => t.StormRun(); More["lifeend"] = t => t.LifeEndRun(); More["nextlife"] = t => t.NextLifeRun(); NextLifeBefore(); }

        /// <summary>A button to be pressed now, by its name or by how its words begin.</summary>
        static Button Pressable(string name) { foreach (var b in FindObjectsByType<Button>(FindObjectsSortMode.None)) { if (!b.isActiveAndEnabled || !b.interactable) continue; var t = b.GetComponentInChildren<Text>(); if (b.name == name || t != null && t.text.StartsWith(name, StringComparison.Ordinal)) return b; } return null; }
        /// <summary>All the words on the screen's open pages.</summary>
        static string Written() { var s = new List<string>(); foreach (var t in FindObjectsByType<Text>(FindObjectsSortMode.None)) if (t.isActiveAndEnabled && t.text.Length > 0) s.Add(t.text); return string.Join(" | ", s); }

        IEnumerator StormRun()
        {
            if (!Throwaway("storm")) yield break; var way = k.Engine.View["breakthrough"]; if (way == null || !way.IsObject || !Hunts.B(way, "ready")) { said.Add("LOOK storm: this cultivator has no breakthrough ready, so there was no storm (accounts storm-stands and storm-breaks have)"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 16f; k.Hud.CloseAll(); string was = k.Engine.View["stage"].AsString(); var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate != null) { yield return Put(gate.at + Quaternion.Euler(0f, gate.facing, 0f) * Vector3.back * 20f, gate.facing + 180f); k.rig.follow.yaw = gate.facing + 180f; } k.rig.follow.pitch = 4f; /* on the road, away from the wall, with sky over it */
            k.Cultivation.OpenPage("breakthrough"); yield return Until(() => Pressable("go") != null, 10f); string page = Written(); Say(page.Contains("heavenly lightning"), "storm: the page says what is coming before anybody stakes anything on it"); yield return Shot("storm-1-page"); var go = Pressable("go"); if (go == null) { Say(false, "storm: the try cannot be pressed"); yield break; }
            go.onClick.Invoke(); yield return Until(() => Pressable("Attempt it anyway") != null || k.Cultivation.Storming || k.Cultivation.Showing == "through" || k.Cultivation.Showing == "failed", 4f); var anyway = Pressable("Attempt it anyway"); if (anyway != null) { yield return Shot("storm-2-warned"); anyway.onClick.Invoke(); }
            yield return StormSeen(was); yield return Until(() => k.Cultivation.Showing == "through" || k.Cultivation.Showing == "failed", 15f); string showing = k.Cultivation.Showing; page = Written(); yield return Shot("storm-3-came"); bool through = showing == "through"; if (showing != "through" && showing != "failed") { Say(false, "storm: nothing came of the try in 15 s (" + showing + ")"); yield break; }
            Say(page.Contains("Lightning Tribulation"), "storm: the storm is told, " + (through ? "stood through" : "and that it struck them down") + (page.Contains("Lightning Tribulation") ? "" : ": NOT, the page says: " + page)); string now = k.Engine.View["stage"].AsString(); Say(through ? now != was : now == was || now.Length > 0, "storm: they were at " + was + " and are at " + now);
            // What the world shows of it: the page is shut and the eye left where a player's is.
            k.Hud.CloseAll(); yield return new WaitForSeconds(4.5f); yield return Shot("storm-4-after"); Say(Weather.Here.heaven == 0f && Weather.Here.light.flash == 0f && Weather.Here.SeenCloud < 0.7f, "storm: the sky is open again after it: cloud " + Weather.Here.SeenCloud.ToString("0.00")); Say(w.enabled && !w.frozen && !k.Hud.MenuOpen, "storm: and they can walk on");
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
            // Twice more for the eye alone, with nothing at stake: with the calm setting, and hurried on by its key.
            int tolds = 0; HeavenStorm.calmForTest = true; Say(HeavenStorm.Begin("All 3 bolts", () => tolds++), "storm: it can be shown again"); yield return Until(() => HeavenStorm.Bolts == 1 && HeavenStorm.Glow > 0.95f, 5f); yield return Shot("storm-5-calm"); yield return Until(() => !HeavenStorm.On, 12f);
            Say(HeavenStorm.Bolts == 3 && HeavenStorm.Lit == 0f && tolds == 1, "storm: with the calm setting 3 bolts and no lighting up: " + HeavenStorm.Bolts + ", " + HeavenStorm.Lit.ToString("0.00")); HeavenStorm.calmForTest = false; yield return new WaitForSeconds(4f);
            tolds = 0; HeavenStorm.Begin("All 5 bolts", () => tolds++); yield return new WaitForSeconds(2.5f); HeavenStorm.End(); Say(!HeavenStorm.On && tolds == 1, "storm: hurried on, it is over at once and tells its end once"); yield return new WaitForSeconds(4.5f); Say(Weather.Here.heaven == 0f && Weather.Here.light.flash == 0f, "storm: and leaves nothing behind");
            if (shots) { var eye = k.rig.follow.transform.position; var to = eye + k.rig.follow.transform.forward * 30f; HeavenStorm.endless = true; HeavenStorm.Begin("All 5 bolts", null); yield return Cost("heaven's storm", none => { if (none) HeavenStorm.Cease(); else HeavenStorm.Begin("All 5 bolts", null); }, eye, to); HeavenStorm.endless = false; HeavenStorm.Cease(); }
        }

        /// <summary>The storm between the try and its page: it darkens, the bolts fall apart from each other, the light stays soft, and nothing tells the end before the end.</summary>
        IEnumerator StormSeen(string was)
        {
            yield return Until(() => HeavenStorm.On, 3f); if (!HeavenStorm.On) { Say(false, "storm: the world shows nothing of it, only the page"); yield break; }
            bool early = false; float darkest = 0f, worst = 0f; int shot = 0; float began = Time.realtimeSinceStartup; StartCoroutine(Shot("storm-2-gathers"));
            while (HeavenStorm.On && Time.realtimeSinceStartup - began < 20f)
            {
                yield return null; early |= k.Hud.MenuOpen; darkest = Mathf.Max(darkest, HeavenStorm.Dark); if (Time.realtimeSinceStartup - began > 1f && shot == 0) worst = Mathf.Max(worst, Time.unscaledDeltaTime * 1000f);
                if (HeavenStorm.Bolts > shot && HeavenStorm.Glow > 0.9f) { shot = HeavenStorm.Bolts; string now = k.Engine.View["stage"].AsString(); early |= now != was && Written().Contains(now); if (shots) ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-storm-2-bolt-" + shot + ".png")); }
            }
            float took = Time.realtimeSinceStartup - began; Say(HeavenStorm.Bolts > 0 && darkest >= 1f, "storm: the sky closes and " + HeavenStorm.Bolts + " bolts come down, in " + took.ToString("0.0") + " s"); Say(!early, "storm: nothing on the screen tells its end before it is over"); Say(took < 11.5f, "storm: and it is not longer than 11 s: " + took.ToString("0.0"));
            Say(HeavenStorm.Closest > 1.3f && HeavenStorm.Lit <= 0.33f && (HeavenStorm.Lit > 0f || Settings.CalmCamera), "storm: the light is soft and never quick: " + HeavenStorm.Lit.ToString("0.00") + " at the most, " + HeavenStorm.Closest.ToString("0.00") + " s between two at the least"); said.Add("LOOK storm: storm-2-gathers and storm-2-bolt-1 to -5: a dark sky, a bolt to be seen, the people and the ground still to be made out; the longest frame as it darkened " + worst.ToString("0.0") + " ms");
        }

        IEnumerator LifeEndRun()
        {
            if (!Throwaway("lifeend")) yield break; float began = Time.realtimeSinceStartup; bool said_ = false; string words = ""; Func<bool> ended = () => { var e = k.Engine.View?["ended"]; return e != null && e.Kind == JsonKind.Bool && e.Bool; };
            for (float end = Time.realtimeSinceStartup + 60f; !ended() && Time.realtimeSinceStartup < end;) { if (k.Hud.Toasted.Contains("passes away")) { said_ = true; words = k.Hud.Toasted; } yield return null; }
            if (!ended()) { said.Add("LOOK lifeend: this cultivator did not come to the end of their years in a minute (the account oldage does)"); yield break; }
            for (float end = Time.realtimeSinceStartup + 8f; !said_ && Time.realtimeSinceStartup < end;) { if (k.Hud.Toasted.Contains("passes away")) { said_ = true; words = k.Hud.Toasted; } yield return null; } if (!said_ && k.BetweenOpen && Written().Contains("passes away")) { said_ = true; words = Written(); } yield return Shot("lifeend-1-said");
            string log = ""; foreach (var l in k.Engine.View["log"].Items) { var t = l["text"].AsString(); if (t.Contains("passes away")) log = t; }
            // It may come while the land is still being laid out, under the dark: then nobody reads it.
            Say(said_, "lifeend: the end of their life is said where they can read it" + (said_ ? ": \"" + words + "\"" : ": NOT, it stands in the Chronicle alone: \"" + log + "\""));
            yield return new WaitForSeconds(9f); yield return Shot("lifeend-2-after"); k.Hud.CloseAll(); yield return HuntsTour.Tap(Key.Tab, 1f); /* the key of their cultivation */ string menu = Written(); yield return Shot("lifeend-3-menu"); bool told = menu.Contains("website") || menu.Contains("next life") || menu.Contains("reincarnat");
            Say(told, "lifeend: nine seconds later their own page says that this life is over and where the next begins" + (told ? "" : ": NOT, it says: " + menu.Replace("\n", " ")));
            var sit = Pressable("Cultivate"); if (sit != null) { sit.onClick.Invoke(); yield return new WaitForSeconds(1.5f); var on = k.Engine.View["cultivating"]; bool sits = on != null && on.Kind == JsonKind.Bool && on.Bool; Say(!sits, "lifeend: one whose life is over does not go on cultivating" + (sits ? ": they DO, by one press" : "")); } else Say(true, "lifeend: one whose life is over is not offered to go on cultivating"); k.Hud.CloseAll();
        }

        // Taken before anything of the game is awake: what the save was, byte for byte, and what breaks from the first frame on.
        static byte[] nextWas; static int nextBroke; static string nextFirst = "";
        static string NextFile { get { var folder = Route.Arg("-account"); return folder == null ? null : Path.Combine(folder, "slot0.json"); } }
        static void NextLifeBefore()
        {
            var only = Route.Arg("-only"); if (only == null || !only.Contains("nextlife") || NextFile == null || !File.Exists(NextFile)) return; nextWas = File.ReadAllBytes(NextFile);
            Application.logMessageReceived += (what, where, type) => { if (type == LogType.Exception) { nextBroke++; if (nextFirst.Length == 0) nextFirst = what; } };
        }
        /// <summary>The save is the one it was, and no copy of it was put aside, which every write does.</summary>
        static string NextSame()
        {
            if (nextWas == null) return "what it was before is not known: start with -only nextlife"; if (!File.Exists(NextFile)) return "it is gone"; foreach (var end in new[] { ".bak", ".tmp", ".damaged" }) if (File.Exists(NextFile + end)) return "slot0.json" + end + " lies beside it";
            var now = File.ReadAllBytes(NextFile); if (now.Length != nextWas.Length) return nextWas.Length + " bytes before, " + now.Length + " now"; for (int i = 0; i < now.Length; i++) if (now[i] != nextWas[i]) return "byte " + i + " is another"; return "";
        }

        IEnumerator NextLifeRun()
        {
            if (!Throwaway("nextlife")) yield break; if (!k.Session.Unborn) { said.Add("LOOK nextlife: this cultivator is born already (the account next is not)"); yield break; }
            Hands_(); Say(k.Engine.State == EngineState.Unborn && !k.Living && k.Engine.View == null, "nextlife: one who is not born yet is not taken for living: the engine is " + k.Engine.State);
            // The tour shuts every page as it begins: the key of their cultivation brings theirs again, and shuts it.
            yield return HuntsTour.Tap(Key.Tab, 0.8f); bool open = k.BetweenOpen, leave = Pressable("Save and leave the game") != null; yield return Shot("nextlife-1"); Say(open && leave, "nextlife: a page says what they are, with a way out of the game" + (open ? leave ? "" : ": NOT, it has no way out" : ": NOT, no page")); yield return HuntsTour.Tap(Key.Tab, 0.5f); Say(!k.Hud.MenuOpen, "nextlife: and it can be shut");
            var from = w.transform.position; w.steerTo = from + w.transform.forward * 12f; yield return new WaitForSeconds(4f); w.steerTo = null; float went = Level_(w.transform.position - from).magnitude; Say(went > 1f, "nextlife: they can walk: " + went.ToString("0.0") + " m"); yield return Shot("nextlife-2");
            foreach (var key in new[] { Key.M, Key.F10, Key.E, Key.Q, Key.Q, Key.Space, Key.Digit1, Key.F, Key.F, Key.Escape, Key.Enter }) { yield return HuntsTour.Tap(key, 0.7f); if (key == Key.F10) yield return Shot("nextlife-3-settings"); k.Hud.CloseAll(); } yield return Hit(MouseButton.Left); yield return Hit(MouseButton.Right);
            // Every way a save is written: asked for, the eye leaving the window, the place alone, the minute's own, and the closing.
            bool wrote = k.Save(); k.SendMessage("OnApplicationFocus", false); wrote |= k.Session.LeaveAt(null); wrote |= k.Session.LeaveAt(new SteamPlace { RegionId = "azureFoothills", Spot = SaveKeeper.Arrival }); Say(!wrote, "nextlife: asked to save, the game does not"); float end = Time.realtimeSinceStartup + k.every + 10f; while (Time.realtimeSinceStartup < end) yield return null;
            k.SendMessage("OnApplicationQuit"); yield return new WaitForSecondsRealtime(1f); string off = NextSame(); Say(off.Length == 0, "nextlife: their save is what it was, byte for byte, after " + (k.every + 10f).ToString("0") + " s, every key and the closing" + (off.Length == 0 ? "" : ": NOT, " + off));
            Say(nextBroke == 0, "nextlife: nothing breaks from the first frame on" + (nextBroke == 0 ? "" : ": " + nextBroke + " errors, the first: " + nextFirst)); said.Add("LOOK nextlife: the real closing comes after this line: node unity/tools/same-save.cjs <the account as made> <the account as played>. To be born here is not in the game; that is the owner's to decide");
        }
    }
}
