// Whether the keeper of the lamp in the reeds leaves wet footprints, in the packaged game (Wonders.cs, ReedShrine; Marks.cs):
//
//   AscendantDao.exe -savecheck prints -account <dir> -out <dir> [-shots]
//
// Two to three minutes. savecheck-prints.txt: PASS or FAIL that there are none before three, that eight and a boat's furrow lie there once the
// lamp has been filled, that they lie there at nine for one who only comes then, and that they are gone after noon. How they look is for the pictures.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class PrintsTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>();

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "prints-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1.5f); }
        static string Told(int n, bool keel) { return (n < 0 ? "the shrine sleeps" : n + " prints") + ", " + (keel ? "a furrow" : "no furrow"); }

        /// <summary>From a little way off and above, looking down at it.</summary>
        IEnumerator Look(Vector3 to, Vector3 from, string what)
        {
            if (!shots) yield break; var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(from, Quaternion.LookRotation(to - from)); yield return new WaitForSeconds(0.6f); yield return Shot(what); follow.enabled = true;
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 1.5f; if (Weather.Here != null) Weather.Here.Hold("clear");
            if (Settings.Preset != 0) { said.Add("LOOK this machine plays on Lighter, which leaves no marks on the ground"); End(file); yield break; }
            var to = Array.Find(k.places, q => q.region == "blackwindMarsh"); if (to == null) { Say(false, "the marsh has a place to arrive at"); End(file); yield break; }
            yield return Put(to.at, to.facing); yield return Until(() => { var l = Land.Of("blackwindMarsh"); return l != null && l.sites != null; }, 30f);
            var land = Land.Of("blackwindMarsh"); var site = land != null && land.sites != null ? land.sites.Find("hpReedShrine") : null; if (site == null) { Say(false, "the Shrine in the Reeds has its place"); End(file); yield break; }
            yield return Put(site.stand, site.yaw); bool keel = false; var all = Wonders.Here; yield return Until(() => all.ReedPrints(out keel) >= 0, 30f); yield return new WaitForSeconds(5f);
            int n = all.ReedPrints(out keel); Say(n == 0 && !keel, "at half past one: " + Told(n, keel));

            k.clock.hour = 2.95f; yield return new WaitForSeconds(1f); k.clock.hour = 3.05f; yield return new WaitForSeconds(6f); n = all.ReedPrints(out keel); Say(n == 0 && !keel, "while the lamp is out: " + Told(n, keel));
            yield return new WaitForSeconds(16f); n = all.ReedPrints(out keel); Say(n == 8 && keel, "when it burns again: " + Told(n, keel));

            // Come only at nine: they lie there still.
            k.clock.hour = 9f; yield return Put(to.at, to.facing); yield return Until(() => all.ReedPrints(out keel) < 0, 10f); yield return Put(site.stand, site.yaw); yield return Until(() => all.ReedPrints(out keel) == 8, 30f); n = all.ReedPrints(out keel); Say(n == 8 && keel, "for one who comes at nine: " + Told(n, keel));
            var fore = site.stand - site.at; fore.y = 0f; fore.Normalize(); bool hot; float top = Mathf.Max(site.at.y, Waters.Over(site.at, out hot)); var step = new Vector3(site.at.x, top + 0.6f, site.at.z) + fore * 1.8f;
            yield return Look(step, step + fore * 2.6f + Vector3.up * 1.9f, "1-step-at-nine"); yield return Look(site.stand - fore * 1f, site.stand + fore * 2.5f + Vector3.up * 2.2f, "2-bank-at-nine");
            k.clock.hour = 12.2f; yield return new WaitForSeconds(4f); n = all.ReedPrints(out keel); Say(n == 0 && !keel, "after noon: " + Told(n, keel)); yield return Look(step, step + fore * 2.6f + Vector3.up * 1.9f, "3-step-after-noon");
            End(file);
        }

        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
    }
}
