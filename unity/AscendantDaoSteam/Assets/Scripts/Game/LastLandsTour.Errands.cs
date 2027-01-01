// What somebody does at a place out of doors, done there and not asked of the engine from afar (-only errands -errands <file> -shots): they stand before the person or the
// thing, the use key opens its page, and each button is clicked in the window, one after the other. A line of the file: row | hour | land:place.who | words of a button | words of
// the next ... Those words are looked for in what is open on the page, in small letters too; "?words" may be missing. Written down: what came up after each click, and what is
// different in the save at the end of the line. A check only: nothing of it is in a player's game.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ErrandsPart() { More["errands"] = t => t.ErrandsRun(); }

        List<Button> ErrandButtons() { return k.Hud.Root.GetComponentsInChildren<Button>().Where(b => b.isActiveAndEnabled && LentWords(b).Trim().Length > 0).ToList(); }
        /// <summary>The words of the page that is open and its buttons, or "".</summary>
        string ErrandPage()
        {
            if (!k.Hud.MenuOpen) return ""; var all = ErrandButtons(); if (all.Count == 0) return ""; var top = all[all.Count - 1].transform; while (top.parent != null && top.parent != k.Hud.Root.transform) top = top.parent;
            var words = top.GetComponentsInChildren<Text>().Where(q => q.text.Trim().Length > 0 && q.GetComponentInParent<Button>() == null).Select(q => q.text.Trim());
            return (string.Join(" | ", words) + " [" + string.Join("; ", all.Select(b => LentWords(b) + (b.interactable ? "" : " -"))) + "]").Replace('\n', ' ');
        }

        IEnumerator ErrandsRun()
        {
            Keys(); if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; string file = Route.Arg("-errands"); if (file == null || !File.Exists(file)) { Say(false, "errands: no such list: " + file); yield break; }
            int n = 0; foreach (string line in File.ReadAllLines(file)) { if (line.Trim().Length == 0 || line.StartsWith("#", StringComparison.Ordinal)) continue; n++; k.Hud.CloseAll(); yield return ErrandOne(line.Split('|').Select(q => q.Trim()).ToArray(), n); k.Hud.CloseAll(); }
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
        }

        IEnumerator ErrandOne(string[] p, int n)
        {
            string who = p[2], head = "errands " + p[0] + " " + who + ": ", shot = "errand-" + n.ToString("00", CultureInfo.InvariantCulture) + "-" + p[0] + "-" + who.Substring(who.LastIndexOf('.') + 1);
            k.clock.hour = float.Parse(p[1], CultureInfo.InvariantCulture); yield return LentPage(head, who, shot); if (!lentOpen) yield break; // why not is said there
            Dictionary<string, string> was = null, now = null; yield return RoomTour.StateOf(k, v => was = v); string way = ""; bool whole = true;
            for (int i = 3; i < p.Length; i++)
            {
                bool may = p[i].StartsWith("?", StringComparison.Ordinal); string words = may ? p[i].Substring(1) : p[i]; yield return Until(() => Folk.Here.Listens, 4f);
                Button one = ErrandButtons().FirstOrDefault(b => LentWords(b).IndexOf(words, StringComparison.OrdinalIgnoreCase) >= 0);
                if (one == null || !one.interactable) { if (may && one == null) continue; Say(false, head + "\"" + words + "\" " + (one == null ? "is not on the page: " : "is shut: ") + ErrandPage()); Snap(shot + "-" + i + "-missing"); yield return new WaitForSeconds(0.5f); whole = false; break; }
                string first = ErrandPage(), spoke = Folk.Here.Spoke, pressed = LentWords(one).Replace('\n', ' '); one.onClick.Invoke(); yield return new WaitForSeconds(0.2f);
                yield return Until(() => ErrandPage() != first || Folk.Here.Spoke != spoke, 6f); yield return new WaitForSeconds(0.5f); string after = ErrandPage(), line = Folk.Here.Spoke != spoke ? Folk.Here.Spoke : ""; bool came = after != first || line.Length > 0;
                way += (way.Length > 0 ? " > " : "") + pressed; Say(came, head + "clicked \"" + pressed + "\": " + (!came ? "NOTHING comes of it in six seconds" : (line.Length > 0 ? "it says: " + line.Replace('\n', ' ') + " " : "") + (after.Length == 0 ? "(no page)" : after == first ? "(the same page)" : after)));
                Snap(shot + "-" + i); yield return new WaitForSeconds(0.5f); if (!came) { whole = false; break; }
            }
            float end = Time.realtimeSinceStartup + 60f; while ((Curtain.Closing || k.rig.Holding) && Time.realtimeSinceStartup < end) yield return null;
            yield return new WaitForSeconds(1f); yield return RoomTour.StateOf(k, v => now = v); string diff = RoomTour.Changed(was, now); said.Add("LOOK " + head + (whole ? "carried through" : "NOT carried through") + ": " + way + " || " + (diff.Length > 0 ? diff : "nothing in the save changed") + (Rest.Seated ? "; they sit" : ""));
            if (Rest.Seated) { w.steerTo = w.transform.position - w.transform.forward * 4f; yield return Until(() => !Rest.Seated, 6f); w.steerTo = null; }
        }
    }
}
