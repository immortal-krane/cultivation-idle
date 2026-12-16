// Stands at every kept place in the packaged game (docs/STEAM-BUILDING-KITS.md, "Kept places"):
//
//   AscendantDao.exe -savecheck sites -account <dir> -out <dir> [-only <part of an id>] [-shots]
//
// savecheck-sites.txt has a PASS or FAIL for each: firm ground where the list says one stands, dry, with room for the
// body, and the list itself finding it again from there.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SiteTour : MonoBehaviour
    {
        static string N(float v) { return v.ToString("0.0", CultureInfo.InvariantCulture); }

        public IEnumerator Run(SaveKeeper k, string file)
        {
            string dir = Path.GetDirectoryName(file), only = Route.Arg("-only"); bool shots = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-shots") >= 0; var said = new List<string>(); int bad = 0;
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; var w = k.rig.walker; var here = Sites.Here;
            if (here == null) { File.WriteAllText(file, "1 wrong\nFAIL no kept places in this world\n"); Application.Quit(); yield break; }
            foreach (var s in here.sites)
            {
                if (only != null && !s.id.Contains(only)) continue;
                var face = Quaternion.Euler(0, s.yaw, 0) * Vector3.forward; bool sits = s.kind == "seat" || s.kind == "fish";
                var at = sits ? s.stand - face * 1.4f : s.stand; // behind the seat, not on it
                k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = s.yaw } }); yield return null;
                float end = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < end) yield return null;
                w.enabled = true; k.rig.follow.yaw = s.yaw; yield return new WaitForSeconds(shots ? 2.5f : 1f);
                var p = w.transform.position; var fault = ""; float off = Vector2.Distance(new Vector2(p.x, p.z), new Vector2(at.x, at.z));
                if (off > 1.5f) fault += " moved " + N(off) + " m aside;"; if (Mathf.Abs(p.y - at.y) > 1.2f) fault += " stands " + N(p.y - at.y) + " m from the ground written down;";
                if (here.Nearest(s.kind, s.stand, 2f) != s) fault += " another of its kind is nearer;";
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "site-" + s.id + ".png")); yield return new WaitForSeconds(0.4f); }
                if (fault != "") bad++; said.Add((fault == "" ? "PASS " : "FAIL ") + s.kind + " " + s.id + fault);
            }
            File.WriteAllText(file, bad + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }
    }
}
