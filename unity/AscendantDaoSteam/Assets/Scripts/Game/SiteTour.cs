// Stands at every kept place in the packaged game (docs/STEAM-BUILDING-KITS.md, "Kept places"):
//
//   AscendantDao.exe -savecheck sites -account <dir> -out <dir> [-land <region>] [-only <part of an id>] [-shots]
// Every built region in turn, or the one asked for.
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
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; var w = k.rig.walker; var world = TileStreamer.World; string asked = Route.Arg("-land");
            foreach (var l in world.lands)
            {
                if (asked != null && l.id != asked) continue;
                if (Land.Now == null || Land.Now.id != l.id)
                {
                    int mine = System.Array.IndexOf(world.lands, l); var t = System.Array.Find(world.tiles, q => q.land == mine); var to = new Vector3(t.a * world.size + world.size * 0.5f, 0, t.b * world.size + world.size * 0.5f); to.y = world.CoarseHeight(to.x, to.z);
                    k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = to } }); yield return null;
                    float late = Time.realtimeSinceStartup + 90f; while ((k.rig.Holding || Land.Of(l.id) == null) && Time.realtimeSinceStartup < late) yield return null;
                }
                var land = Land.Of(l.id); if (land == null || land.sites == null) { said.Add("FAIL no kept places in " + l.id); continue; }
                yield return Round(k, land.sites, dir, only, shots, said);
            }
            foreach (var line in said) if (line.StartsWith("FAIL")) bad++;
            File.WriteAllText(file, bad + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }

        static IEnumerator Round(SaveKeeper k, Sites here, string dir, string only, bool shots, List<string> said)
        {
            var w = k.rig.walker;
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
                said.Add((fault == "" ? "PASS " : "FAIL ") + s.kind + " " + s.id + fault);
            }
        }
    }
}
