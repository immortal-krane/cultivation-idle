// The storm, the end of a life and the next one, each on a throwaway cultivator made by test-lives.cjs (one start of the game for each):
//   -only storm -account <..>/storm-stands      heaven's lightning at the door of Core Formation, stood through
//   -only storm -account <..>/storm-breaks      the same, and struck down
//   -only lifeend -account <..>/oldage          their years are spent: what is said, and what they can still do after it
//   -only nextlife -account <..>/next           the same cultivator after the website's wheel: born again here
// It proves what is said and what can be pressed; the pictures (-shots) tell what the eye is given.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LifeWheelPart() { More["storm"] = t => t.StormRun(); More["lifeend"] = t => t.LifeEndRun(); More["nextlife"] = t => t.NextLifeRun(); }

        /// <summary>A button to be pressed now, by its name or by how its words begin.</summary>
        static Button Pressable(string name) { foreach (var b in FindObjectsByType<Button>(FindObjectsSortMode.None)) { if (!b.isActiveAndEnabled || !b.interactable) continue; var t = b.GetComponentInChildren<Text>(); if (b.name == name || t != null && t.text.StartsWith(name, StringComparison.Ordinal)) return b; } return null; }
        /// <summary>All the words on the screen's open pages.</summary>
        static string Written() { var s = new List<string>(); foreach (var t in FindObjectsByType<Text>(FindObjectsSortMode.None)) if (t.isActiveAndEnabled && t.text.Length > 0) s.Add(t.text); return string.Join(" | ", s); }

        IEnumerator StormRun()
        {
            if (!Throwaway("storm")) yield break; var way = k.Engine.View["breakthrough"]; if (way == null || !way.IsObject || !Hunts.B(way, "ready")) { said.Add("LOOK storm: this cultivator has no breakthrough ready, so there was no storm (accounts storm-stands and storm-breaks have)"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 16f; k.Hud.CloseAll(); string was = k.Engine.View["stage"].AsString(); var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate != null) yield return Put(gate.at, gate.facing);
            k.Cultivation.OpenPage("breakthrough"); yield return Until(() => Pressable("go") != null, 10f); string page = Written(); Say(page.Contains("heavenly lightning"), "storm: the page says what is coming before anybody stakes anything on it"); yield return Shot("storm-1-page"); var go = Pressable("go"); if (go == null) { Say(false, "storm: the try cannot be pressed"); yield break; }
            go.onClick.Invoke(); yield return Until(() => Pressable("Attempt it anyway") != null || k.Cultivation.Showing == "through" || k.Cultivation.Showing == "failed", 4f); var anyway = Pressable("Attempt it anyway"); if (anyway != null) { yield return Shot("storm-2-warned"); anyway.onClick.Invoke(); }
            yield return Until(() => k.Cultivation.Showing == "through" || k.Cultivation.Showing == "failed", 15f); string showing = k.Cultivation.Showing; page = Written(); yield return Shot("storm-3-came"); bool through = showing == "through"; if (showing != "through" && showing != "failed") { Say(false, "storm: nothing came of the try in 15 s (" + showing + ")"); yield break; }
            Say(page.Contains("Lightning Tribulation"), "storm: the storm is told, " + (through ? "stood through" : "and that it struck them down") + (page.Contains("Lightning Tribulation") ? "" : ": NOT, the page says: " + page)); string now = k.Engine.View["stage"].AsString(); Say(through ? now != was : now == was || now.Length > 0, "storm: they were at " + was + " and are at " + now);
            // What the world shows of it: the page is shut and the eye left where a player's is.
            k.Hud.CloseAll(); for (int i = 0; i < 4; i++) { yield return Shot("storm-4-world-" + i); yield return new WaitForSeconds(0.6f); } said.Add("LOOK storm: look at storm-4-world-0 to -3: whether anything of the lightning is there for the eye, or only for the reader"); Say(w.enabled && !w.frozen && !k.Hud.MenuOpen, "storm: and they can walk on");
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
        }

        IEnumerator LifeEndRun()
        {
            if (!Throwaway("lifeend")) yield break; float began = Time.realtimeSinceStartup; bool said_ = false; string words = ""; Func<bool> ended = () => { var e = k.Engine.View?["ended"]; return e != null && e.Kind == JsonKind.Bool && e.Bool; };
            for (float end = Time.realtimeSinceStartup + 60f; !ended() && Time.realtimeSinceStartup < end;) { if (k.Hud.Toasted.Contains("passes away")) { said_ = true; words = k.Hud.Toasted; } yield return null; }
            if (!ended()) { said.Add("LOOK lifeend: this cultivator did not come to the end of their years in a minute (the account oldage does)"); yield break; }
            for (float end = Time.realtimeSinceStartup + 8f; !said_ && Time.realtimeSinceStartup < end;) { if (k.Hud.Toasted.Contains("passes away")) { said_ = true; words = k.Hud.Toasted; } yield return null; } yield return Shot("lifeend-1-said");
            string log = ""; foreach (var l in k.Engine.View["log"].Items) { var t = l["text"].AsString(); if (t.Contains("passes away")) log = t; }
            // It may come while the land is still being laid out, under the dark: then nobody reads it.
            Say(said_, "lifeend: the end of their life is said where they can read it" + (said_ ? ": \"" + words + "\"" : ": NOT, it stands in the Chronicle alone: \"" + log + "\""));
            yield return new WaitForSeconds(9f); yield return Shot("lifeend-2-after"); k.Hud.CloseAll(); k.Cultivation.Open(null); yield return new WaitForSeconds(1f); string menu = Written(); yield return Shot("lifeend-3-menu"); bool told = menu.Contains("website") || menu.Contains("next life") || menu.Contains("reincarnat");
            Say(told, "lifeend: nine seconds later their own page says that this life is over and where the next begins" + (told ? "" : ": NOT, it says: " + menu.Replace("\n", " ")));
            var sit = Pressable("Cultivate"); if (sit != null) { sit.onClick.Invoke(); yield return new WaitForSeconds(1.5f); var on = k.Engine.View["cultivating"]; bool sits = on != null && on.Kind == JsonKind.Bool && on.Bool; Say(!sits, "lifeend: one whose life is over does not go on cultivating" + (sits ? ": they DO, by one press" : "")); } else Say(true, "lifeend: one whose life is over is not offered to go on cultivating"); k.Hud.CloseAll();
        }

        IEnumerator NextLifeRun()
        {
            if (!Throwaway("nextlife")) yield break; int broke = 0; string first = ""; Application.LogCallback heard = (what, where, type) => { if (type == LogType.Exception) { broke++; if (first.Length == 0) first = what; } }; Application.logMessageReceived += heard; yield return new WaitForSeconds(5f); Application.logMessageReceived -= heard;
            var made = k.Engine.View?["created"]; bool unborn = k.Engine.State == EngineState.Birth || made != null && made.Kind == JsonKind.Bool && !made.Bool; if (!unborn) { said.Add("LOOK nextlife: this cultivator is born already (the account next is not)"); yield break; }
            yield return Shot("nextlife-1"); string page = k.Cultivation != null ? k.Cultivation.Showing : "nothing"; bool birth = page.StartsWith("creation", StringComparison.Ordinal);
            Say(birth, "nextlife: one who comes from the wheel is born here, page by page" + (birth ? "" : ": NOT, the screen shows " + page + " and the engine is " + k.Engine.State)); Say(broke == 0, "nextlife: and nothing breaks while they wait to be born" + (broke == 0 ? "" : ": " + broke + " errors in 5 s, the first: " + first));
            if (!birth) yield break; k.Cultivation.ChooseForTest("Check", "female"); k.Cultivation.BeginForTest(); yield return Until(() => k.Living && k.Engine.View?["name"] != null, 30f); Say(k.Living, "nextlife: they are born and stand in the world"); yield return Shot("nextlife-2"); k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
        }
    }
}
