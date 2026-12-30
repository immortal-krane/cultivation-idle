// Stands at every kept place in the packaged game (docs/STEAM-BUILDING-KITS.md, "Kept places"):
//
//   AscendantDao.exe -savecheck sites -account <dir> -out <dir> [-land <region>] [-only <part of an id>] [-shots] [-from <m>: walk in from that far back first]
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
                    var gate = System.Array.Find(k.places, q => q.region == l.id && q.id == SaveKeeper.Arrival); if (gate == null) { said.Add("FAIL nowhere to arrive in " + l.id); continue; }
                    k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = gate.at, facing = gate.facing } }); yield return null;
                    float late = Time.realtimeSinceStartup + 90f; while ((k.rig.Holding || Land.Of(l.id) == null) && Time.realtimeSinceStartup < late) yield return null;
                }
                var land = Land.Of(l.id); if (land == null || land.sites == null) { said.Add("FAIL no kept places in " + l.id); continue; }
                yield return Round(k, land.sites, dir, only, shots, said);
            }
            if (!said.Exists(l => l.StartsWith("PASS") || l.StartsWith("FAIL"))) said.Add("FAIL no kept place was tried: " + (asked != null && !System.Array.Exists(world.lands, l => l.id == asked) ? "no land is called " + asked : "none" + (only != null ? " has \"" + only + "\" in its name" : "") + " in " + (asked ?? "any land")));
            foreach (var line in said) if (line.StartsWith("FAIL")) bad++;
            File.WriteAllText(file, bad + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }

        /// <summary>-from N: come to a place as a player does, from N m back along its facing, on foot, looking ahead; says when a beast came up
        /// within 20 m of it (a lair's terror never appears close by or in sight: Herd.Come) and how far off the walker was then.</summary>
        static IEnumerator WalkIn(SaveKeeper k, Sites.Site s, Vector3 at, Vector3 face, float from, string dir, bool shots, List<string> said)
        {
            var w = k.rig.walker; k.rig.ReturnNear(at - face * from, s.yaw); yield return null;
            float end = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < end) yield return null;
            w.enabled = true; System.Func<Vector3, float> flat = p => Vector2.Distance(new Vector2(p.x, p.z), new Vector2(at.x, at.z));
            float start = flat(w.transform.position), cameAt = -1f; string what = ""; end = Time.realtimeSinceStartup + 120f;
            while (flat(w.transform.position) > 2.5f && Time.realtimeSinceStartup < end)
            {
                w.steerTo = at; w.steerRun = false; k.rig.follow.yaw = s.yaw;
                var h = Hunts.Here; if (cameAt < 0f && h != null && h.Herd != null) foreach (var q in h.Herd.all) if (q.Alive && flat(q.At) < 20f) { cameAt = flat(w.transform.position); what = q.breed.name; if (shots) ScreenCapture.CaptureScreenshot(Path.Combine(dir, "site-" + s.id + "-came.png")); break; }
                yield return null;
            }
            w.steerTo = null; yield return new WaitForSeconds(1f);
            if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "site-" + s.id + "-walked.png")); yield return new WaitForSeconds(0.4f); }
            said.Add("LOOK " + s.id + ": walked in from " + N(start) + " m, ended " + N(flat(w.transform.position)) + " m off; " + (cameAt < 0f ? "nothing came up within 20 m of it" : what + " came up when the walker was " + N(cameAt) + " m off"));
        }

        static IEnumerator Round(SaveKeeper k, Sites here, string dir, string only, bool shots, List<string> said)
        {
            var w = k.rig.walker; var signs = new List<string>(); int seats = 0; var qi = w.GetComponent<QiSigns>();
            foreach (var s in here.sites)
            {
                if (only != null && !s.id.Contains(only)) continue;
                var face = Quaternion.Euler(0, s.yaw, 0) * Vector3.forward; bool sits = s.kind == "seat" || s.kind == "fish";
                var at = sits ? s.stand - face * 1.4f : s.stand; // behind the seat, not on it
                float from; if (float.TryParse(Route.Arg("-from"), NumberStyles.Float, CultureInfo.InvariantCulture, out from) && from > 0f) yield return WalkIn(k, s, at, face, from, dir, shots, said);
                k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = s.yaw } }); yield return null;
                float end = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < end) yield return null;
                w.enabled = true; k.rig.follow.yaw = s.yaw; yield return new WaitForSeconds(shots ? 2.5f : 1f);
                var p = w.transform.position; var fault = ""; float off = Vector2.Distance(new Vector2(p.x, p.z), new Vector2(at.x, at.z));
                if (off > 1.5f) fault += " moved " + N(off) + " m aside;"; if (Mathf.Abs(p.y - at.y) > 1.2f) fault += " stands " + N(p.y - at.y) + " m from the ground written down;";
                if (here.Nearest(s.kind, s.stand, 2f) != s) fault += " another of its kind is nearer;";
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "site-" + s.id + ".png")); yield return new WaitForSeconds(0.4f); }
                string note = "";
                if (s.kind == "seat")
                {
                    string ground = QiSigns.Ground(s.stand); seats++; if (!signs.Contains(ground)) signs.Add(ground); note = "; the qi comes as on " + (ground == "" ? "any ground" : ground);
                    if (shots && qi != null) { w.Teleport(s.stand + Vector3.up * 0.05f, s.yaw); qi.Always = true; k.rig.follow.yaw = s.yaw + 150f; yield return new WaitForSeconds(8f); ScreenCapture.CaptureScreenshot(Path.Combine(dir, "site-" + s.id + "-signs.png")); yield return new WaitForSeconds(0.4f); qi.Always = false; }
                }
                said.Add((fault == "" ? "PASS " : "FAIL ") + s.kind + " " + s.id + fault + note);
            }
            // In the Foothills there are a summit, a river and a bamboo wood to sit at: they must not all feel like one.
            if (only == null && here.region == "azureFoothills") said.Add((signs.Count >= 3 ? "PASS " : "FAIL ") + "the " + seats + " seats have " + signs.Count + " kinds of ground: " + string.Join(", ", signs.ConvertAll(g => g == "" ? "any" : g)));
            else if (only == null) said.Add("LOOK the " + seats + " seats have " + signs.Count + " kinds of ground: " + string.Join(", ", signs.ConvertAll(g => g == "" ? "any" : g)));
        }
    }
}
