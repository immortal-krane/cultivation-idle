// The settings and the keys: whole on the screen in letters of every size, and large letters are large there too (Menus.cs). With -onelist it must say FAIL.
// The player's own text size is neither changed nor kept: only the page's measure is.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SettingsPart() { More["settings"] = t => t.SettingsRun(); }

        IEnumerator SettingsRun()
        {
            var scaler = k.Hud.GetComponentInChildren<CanvasScaler>(); var was = scaler.referenceResolution;
            foreach (string page in new[] { "settings", "settings-leave", "keys" })
            {
                float usual = 0f;
                foreach (float letters in new[] { 1f, 1.25f, 1.6f })
                {
                    k.Hud.CloseAll(); yield return null; scaler.referenceResolution = new Vector2(1920, 1080) / letters; yield return null;
                    if (page == "settings-leave") Menus.SettingsMenu(k.Hud, k.rig.controls, k.rig.follow, () => { }); else Menus.SettingsMenu(k.Hud, k.rig.controls, k.rig.follow);
                    if (page == "keys") foreach (var b in k.Hud.GetComponentsInChildren<Button>()) if (b.name == "Keys") { yield return null; b.onClick.Invoke(); break; }
                    yield return new WaitForSecondsRealtime(0.5f); int n; float least, gap; string bad = Words(out n, out least, out gap); if (k.Hud.Page != (page == "keys" ? "Keys" : "Settings")) bad += " the page is " + k.Hud.Page + ";";
                    float drawn = least * letters; if (letters == 1f) usual = drawn; else if (letters > 1.5f && drawn < usual * 1.2f) bad += " large letters are only " + (drawn / Mathf.Max(0.1f, usual) * 100f).ToString("0") + "% of the usual ones here;";
                    // By keys alone: down from the first one gets to the last, and by all four ways to every one there is.
                    var at = EventSystem.current.currentSelectedGameObject; var first = at != null ? at.GetComponent<Selectable>() : null; int down = 0;
                    var reached = new List<Selectable>(); if (first != null) reached.Add(first);
                    for (int i = 0; i < reached.Count; i++) foreach (var to in new[] { reached[i].FindSelectableOnUp(), reached[i].FindSelectableOnDown(), reached[i].FindSelectableOnLeft(), reached[i].FindSelectableOnRight() }) if (to != null && !reached.Contains(to)) reached.Add(to);
                    int all = 0; foreach (var one in k.Hud.GetComponentsInChildren<Selectable>()) if (one.IsInteractable()) { all++; if (!reached.Contains(one)) bad += " no key leads to " + one.name + ";"; } if (all < 8) bad += " only " + all + " things to choose were found;"; while (first != null && down < 40) { var next = first.FindSelectableOnDown(); if (next == null) break; first = next; down++; }
                    string last = page == "keys" ? "Back to settings" : "Close"; if (first == null || first.name != last) bad += " going down one ends at " + (first != null ? first.name : "nothing") + ", not at " + last + ";";
                    Say(bad.Length == 0, "settings: " + page + " at " + (letters * 100f).ToString("0") + "%, " + n + " buttons, page " + k.Hud.MenuSize + ", letters " + (drawn * 0.6667f).ToString("0.0") + " dots on a screen of 1280 by 720" + (bad.Length > 0 ? ":" + bad : "")); yield return Shot(page + "-" + (letters * 100f).ToString("0"));
                }
            }
            k.Hud.CloseAll(); scaler.referenceResolution = was;
        }
    }
}
