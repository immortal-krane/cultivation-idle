// An error inside a press on a page is undone, said in words, and cultivation goes on (-only pagefalls; src/steam/engine.ts). The fault is real: it is set off
// inside the packed engine, after the press has done all it does, with spirit stones put into the cultivator by the fault itself to stand for half a press
// (EngineHost.FallNext). Once on the use of a page and once on a button of it. The engine writes a line with "Exception" to the log for each: that is meant.
using System.Collections;
using System.Globalization;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PageFallsPart() { More["pagefalls"] = t => t.PageFallsRun(); }

        /// <summary>What came of the press that was made to fail: the stones as before it, the fault told in words, the engine still going.</summary>
        IEnumerator Fallen(string what)
        {
            yield return Until(() => k.Engine.Fell != null, 6f); yield return new WaitForSecondsRealtime(0.6f);
            var told = k.Engine.Fell == null ? null : k.Engine.Fell.Split(' '); if (told == null || told[2] == "0") { said.Add("LOOK pagefalls: " + what + ": the fault never went off inside the press, so nothing was tried"); yield break; }
            if (told[2] != "2") said.Add("LOOK pagefalls: " + what + ": the fault went off, but did not reach the cultivator's stones, so the undoing of half a press was not tried");
            else Say(told[0] == told[1], "pagefalls: " + what + ": the half press is undone: " + told[0] + " spirit stones before it, " + told[1] + " after (the fault had put 7777 more in)");
            // Two builds of the engine say it in two ways: a toast over the world, or a page of its own with the way out.
            string toast = k.Hud.Toasted, words = k.Hud.MenuOpen ? string.Join(" ", k.Hud.Root.GetComponentsInChildren<Text>().Select(t => t.text)) : "";
            bool byToast = toast.Contains("nothing was changed"), byPage = k.Hud.Page == "The thread is lost" && words.Contains("nothing of it was kept");
            Say(byToast || byPage, "pagefalls: " + what + ": it is told in words: " + (byToast ? "\"" + toast + "\"" : byPage ? "the page \"The thread is lost\"" : "no; the toast is \"" + toast + "\" and the page \"" + k.Hud.Page + "\""));
            Say(k.Engine.State == EngineState.Ready, "pagefalls: " + what + ": the engine still goes (" + k.Engine.State + ")");
            yield return Shot("pagefalls-" + what.Replace(' ', '-')); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.6f);
        }

        IEnumerator PageFallsOwn() { k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.3f); Folk.Here.Own("all"); yield return Until(() => OwnOpen, 6f); yield return new WaitForSecondsRealtime(0.6f); }
        PaperButton PageFallsButton() { return TabButton(b => b.name.StartsWith("part:", System.StringComparison.Ordinal)); }

        IEnumerator PageFallsRun()
        {
            if (!k.Living || Folk.Here == null || !k.Engine.Folk) { Say(false, "pagefalls: there is no cultivator here with pages"); yield break; }
            yield return PageFallsOwn(); if (!OwnOpen) { Say(false, "pagefalls: \"What is yours\" does not open even unharmed"); yield break; }
            k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.6f); said.Add("LOOK pagefalls: the log now gets two lines with \"Exception\" in them on purpose; a count of the log's exceptions will have them");
            k.Engine.FallNext(); Folk.Here.Own("all"); yield return Fallen("opening a page");
            yield return PageFallsOwn(); Say(OwnOpen && k.Hud.Page == "What is yours", "pagefalls: the same press works afterwards (\"" + k.Hud.Page + "\")");
            var part = PageFallsButton();
            if (part == null) said.Add("LOOK pagefalls: \"What is yours\" has no button to a part, so a press on a button was not tried");
            else
            {
                string name = part.name; yield return Until(() => Folk.Here.Listens, 4f); k.Engine.FallNext(); part.onClick.Invoke(); yield return Fallen("a button");
                yield return PageFallsOwn(); part = TabButton(b => b.name == name); if (part != null) { yield return Until(() => Folk.Here.Listens, 4f); part.onClick.Invoke(); yield return Until(() => OwnOpen && k.Hud.Page != "What is yours", 6f); }
                Say(part != null && OwnOpen && k.Hud.Page != "What is yours" && k.Hud.Page != "The thread is lost", "pagefalls: the same button works afterwards (\"" + k.Hud.Page + "\")");
            }
            k.Hud.CloseAll();
            // Cultivation goes on: asked for if they were at something else, and what they were at is put back where this can ask for it.
            var v = k.Engine.View; bool sat = v["cultivating"].Bool, gathered = v["gathering"].Bool; if (!sat) { k.Engine.Cultivate(); yield return new WaitForSecondsRealtime(1f); }
            double from = k.Engine.View["cycles"].Number; float began = Time.realtimeSinceStartup; yield return Until(() => k.Engine.View["cycles"].Number > from, 20f); double to = k.Engine.View["cycles"].Number;
            string lap = k.Engine.View["cultivate"]["gives"].AsString(); float each = 0f; var at = lap.LastIndexOf("one every ", System.StringComparison.Ordinal); if (at >= 0) float.TryParse(lap.Substring(at + 10).Split(' ')[0], NumberStyles.Float, CultureInfo.InvariantCulture, out each);
            if (to <= from && each >= 19f) said.Add("LOOK pagefalls: a cycle takes " + each.ToString("0") + " s for this cultivator, so none had to end in twenty; that they go on was not seen");
            else Say(to > from, "pagefalls: cultivation goes on: " + from.ToString("0") + " cycles, then " + to.ToString("0") + " after " + (Time.realtimeSinceStartup - began).ToString("0") + " s");
            if (!sat) { if (gathered) k.Engine.Gather(); else said.Add("LOOK pagefalls: they were not cultivating before, and are left cultivating"); }
        }
    }
}
