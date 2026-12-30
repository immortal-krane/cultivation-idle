// What the page of a craft is headed with (-only headlook -heads "venomJungle:fish_venomJungle_0,azureFoothills:bench=forging,shore=venomJungle:greenEye.ledge|beside him"
// -shots): at a site of the land by its id, at a bench of the land by its craft, or at the shore a lent bench leads down to. The key, the list, one row of it.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HeadLookPart() { More["headlook"] = t => t.HeadLookRun(); }

        /// <summary>The largest writing of the open page, from the top.</summary>
        string HeadNow()
        {
            var all = k.Hud.Root.GetComponentsInChildren<Text>().Where(q => q.isActiveAndEnabled && q.text.Trim().Length > 0 && q.GetComponentInParent<Button>() == null).ToArray(); if (all.Length == 0) return "nothing";
            int big = all.Max(q => q.fontSize); return string.Join(" / ", all.Where(q => q.fontSize == big).Select(q => q.text.Trim()));
        }

        IEnumerator HeadLookRun()
        {
            Keys(); if (Weather.Here != null) Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 10f; int n = 0;
            foreach (var one in Route.Arg("-heads").Split(','))
            {
                string head = "headlook " + one + ": ", shot = "heads-" + n++; k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f); string id;
                if (one.StartsWith("shore=", StringComparison.Ordinal))
                {
                    var cut = one.Substring(6).Split('|'); yield return LentPage(head, cut[0], shot); if (!lentOpen) continue;
                    var b = k.Hud.Root.GetComponentsInChildren<Button>().FirstOrDefault(q => q.isActiveAndEnabled && q.name.StartsWith("work:", StringComparison.Ordinal) && LentWords(q).IndexOf(cut[1], StringComparison.OrdinalIgnoreCase) >= 0); if (b == null) { Say(false, head + "no such button"); continue; }
                    float was = Time.realtimeSinceStartup, longest = 0f; int frames = Time.frameCount; b.onClick.Invoke(); while (Time.realtimeSinceStartup - was < 2f) { yield return null; longest = Mathf.Max(longest, Time.unscaledDeltaTime); }
                    said.Add("LOOK " + head + "the longest frame in two seconds after the press " + (longest * 1000f).ToString("0") + " ms, " + (Time.frameCount - frames) + " frames"); k.Hud.CloseAll(); if (LentWork.Shore == null) { Say(false, head + "no shore below was found"); continue; }
                    foreach (var step in LentWork.ShoreWay.ToArray()) { w.steerTo = step; yield return Until(() => Beings.Flat(w.transform.position, step) < 0.5f, 4f); } w.steerTo = null; yield return new WaitForSeconds(1f);
                }
                else
                {
                    string land = one.Split(':')[0], want = one.Substring(land.Length + 1); var gate = k.Spot(land, SaveKeeper.Arrival) ?? Array.Find(k.places, q => q.region == land); if (gate == null) { Say(false, head + "no such land"); continue; }
                    yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Sites.Here != null && Sites.Here.sites.Length > 0, 60f); yield return new WaitForSeconds(1f);
                    var site = Sites.Here.sites.FirstOrDefault(q => want.StartsWith("bench=", StringComparison.Ordinal) ? q.kind == "bench" && q.look == want.Substring(6) : q.id == want); if (site == null) { Say(false, head + "the land has no such site"); continue; } id = site.id;
                    yield return Put(site.stand + Vector3.up * 0.2f, site.yaw); yield return Until(() => Acts.Here.Says && Acts.Here.Beside != null && Acts.Here.Beside.id == id, 8f); said.Add("LOOK " + head + "it is " + id + ", \"" + site.name + "\"");
                }
                Snap(shot + "-1-there"); yield return new WaitForSecondsRealtime(0.5f); yield return Press(Key.E, 0.3f); yield return Until(() => k.Hud.MenuOpen, 6f); yield return new WaitForSecondsRealtime(0.8f); if (!k.Hud.MenuOpen) { Say(false, head + "the key opens nothing"); continue; }
                string list = HeadNow(), row = ""; Snap(shot + "-2-list"); yield return new WaitForSecondsRealtime(0.4f); var panel = k.Engine.Panel;
                if (panel != null && panel["recipes"] != null && panel["recipes"].IsArray) foreach (var r in panel["recipes"].Items) { var line = LentNamed(Hunts.S(r, "id")); if (line == null || !line.interactable) continue; line.onClick.Invoke(); yield return new WaitForSecondsRealtime(0.9f); row = HeadNow(); Snap(shot + "-3-one"); yield return new WaitForSecondsRealtime(0.4f); break; }
                bool water = list.IndexOf("Cloudrest Stream", StringComparison.Ordinal) >= 0 || row.IndexOf("Cloudrest Stream", StringComparison.Ordinal) >= 0; Say(list.Length > 0 && !water, head + "the list \"" + list + "\", one of it \"" + row + "\"");
            }
        }
    }
}
