// Whether the small birds behave, in the packaged game (Birds.cs):
//
//   AscendantDao.exe -savecheck birds -account <dir> -out <dir> [-shots] [-only <land>]
//
// Four to eight minutes. savecheck-birds.txt: PASS or FAIL: they stand on open ground, are off before you reach them, come back, and
// stay away by night and in rain, and come back after a fast flight too; never more than there is room for. TIME: the frames with and without.
// -only goes to a land of that name and takes its pictures there; in the burnt land, where none live, it only looks that there are none.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class BirdTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Birds birds; string dir; bool shots; readonly List<string> said = new List<string>(); float middle; int most;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "birds-" + what + ".png")); yield return null; }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        void Update() { if (birds != null) most = Mathf.Max(most, birds.Awake); }

        /// <summary>The nearest from two metres off. They heed whoever walks, not the camera.</summary>
        IEnumerator Near()
        {
            Vector3 at; float off; if (!shots || Standing(out at, out off) < 1) yield break; var follow = k.rig.follow; int mask = ~(1 << 2); /* awnings too: they have shapes for the camera alone */ var to = at + Vector3.up * 0.15f;
            for (int c = 0; c < 8; c++)
            {
                var eye = to + Quaternion.Euler(0f, c * 45f, 0f) * Vector3.forward * 2f + Vector3.up * 0.8f; if (Physics.Linecast(to, eye, mask, QueryTriggerInteraction.Ignore) || Physics.CheckSphere(eye, 0.3f, mask, QueryTriggerInteraction.Ignore)) continue;
                follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); yield return new WaitForSeconds(0.3f); yield return Shot("2-pecking-near"); yield return new WaitForSeconds(0.5f); follow.enabled = true; yield return new WaitForSeconds(0.5f); yield break;
            }
            said.Add("LOOK no clear view of a bird: no near picture was taken");
        }

        /// <summary>The nearest that stands on the ground, and how many do.</summary>
        int Standing(out Vector3 nearest, out float off)
        {
            int n = 0; nearest = Vector3.zero; off = float.MaxValue; Vector3 at;
            for (int i = 0; i < birds.Room; i++) if (birds.Stands(i, out at)) { n++; float d = Flat(at, w.transform.position); if (d < off) { off = d; nearest = at; } }
            return n;
        }
        int Standing() { Vector3 at; float off; return Standing(out at, out off); }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; birds = Birds.Here; var sky = Weather.Here; string only = Route.Arg("-only");
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; if (birds == null || sky == null) { File.WriteAllText(file, "FAIL no birds or no weather in this world\n"); Application.Quit(1); yield break; }
            sky.Hold("clear"); var gate = Array.Find(k.places, q => only != null ? q.region == only : q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate == null) { File.WriteAllText(file, "FAIL no such land: " + only + "\n"); Application.Quit(1); yield break; }
            k.rig.ReturnNear(gate.at, gate.facing); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true;
            if (Birds.Of(gate.region) == null) { yield return new WaitForSeconds(25f); Say(birds.Awake == 0, "no birds live in " + gate.region + ", by design: " + birds.Awake + " after 25 s"); End(file); yield break; }

            yield return Until(() => Standing() >= 3, 90f); yield return new WaitForSeconds(3f); Vector3 at, there; float off; int down = Standing(out at, out off), bad = 0;
            for (int i = 0; i < birds.Room; i++) { Vector3 b; if (birds.Stands(i, out b) && (!Birds.Ground(b, out there) || Mathf.Abs(there.y - b.y) > 0.06f)) bad++; }
            Say(down >= 3 && bad == 0, "birds in " + TileStreamer.HereId + ": " + down + " stand, " + bad + " of them not on open ground"); said.Add("LOOK " + Birds.Sheets + " pieces of paving and rice water known here: do any stand sunk in stones? (whether the rule finds the paving is proved in the editor: Editor/BirdsPaving.cs)"); if (down < 3) { End(file); yield break; }

            // Up to within eight metres for the picture, then on at a walk until they are off.
            var back = w.transform.position - at; back.y = 0f; back = back.sqrMagnitude > 1f ? back.normalized : Vector3.forward; k.rig.ReturnNear(at + back * 8f, Quaternion.LookRotation(-back).eulerAngles.y); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield return new WaitForSeconds(3f);
            yield return Shot("1-pecking"); yield return new WaitForSeconds(0.6f); yield return Shot("2-pecking"); yield return new WaitForSeconds(0.5f); yield return Near(); Say(birds.Drawn, "their shader is in the game and runs on this machine"); QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; yield return Frames(); float with = middle;
            if (Standing(out at, out off) < 1) { yield return Until(() => Standing() >= 3, 120f); Standing(out at, out off); }
            int before = birds.Bursts; float least = off, end = Time.time + 25f; w.steerRun = false;
            while (birds.Bursts == before && Time.time < end) { if (Standing(out at, out off) == 0) break; least = Mathf.Min(least, off); w.steerTo = at; yield return null; }
            w.steerTo = null; Say(birds.Bursts > before && least > 1.5f, "walked up to: " + (birds.Bursts > before ? "they burst up" : "NOTHING flew") + ", the nearest was " + least.ToString("0.0") + " m off"); var where = birds.BurstAt;
            yield return new WaitForSeconds(0.35f); yield return Shot("3-burst"); yield return new WaitForSeconds(0.6f); yield return Shot("4-burst");
            yield return new WaitForSeconds(5f); bad = 0; for (int i = 0; i < birds.Room; i++) { Vector3 b; if (birds.Stands(i, out b) && Flat(b, where) < 5f) bad++; } Say(bad == 0, "six seconds later " + bad + " are still there");

            birds.none = true; yield return Until(() => birds.Awake == 0, 10f); yield return Frames(); said.Add("TIME middle frame " + with.ToString("0.00") + " ms with them, " + middle.ToString("0.00") + " ms without"); birds.none = false;
            float asked = Time.time; yield return Until(() => Standing() >= 3, 150f); Say(Standing() >= 3, "back again after " + (Time.time - asked).ToString("0") + " s: " + Standing() + " stand");
            // The same view with them and without: if the two are alike, nothing is drawn, whatever the counts say.
            if (Standing(out at, out off) > 0)
            {
                back = w.transform.position - at; back.y = 0f; back = back.sqrMagnitude > 1f ? back.normalized : Vector3.forward; k.rig.ReturnNear(at + back * 8f, Quaternion.LookRotation(-back).eulerAngles.y); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield return new WaitForSeconds(3f);
                yield return Shot("5-with"); yield return new WaitForSeconds(0.5f); birds.none = true; yield return Until(() => birds.Awake == 0, 10f); yield return Shot("6-without"); yield return new WaitForSeconds(0.5f); birds.none = false;
            }
            // Fast through the air until the last is left behind, then down again: they must come as before.
            var start = w.transform.position; var ahead = w.transform.forward; w.Teleport(start + Vector3.up * 40f, w.transform.eulerAngles.y); w.Fly(); w.steerRun = true; w.steerTo = start + ahead * 5000f; yield return Until(() => Flat(start, w.transform.position) > 200f && birds.Awake == 0, 40f);
            float flown = Flat(start, w.transform.position); w.steerTo = null; w.steerRun = false; w.Fly(); yield return Until(() => !w.Flying, 30f); k.rig.ReturnNear(start, 0f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; asked = Time.time; yield return Until(() => Standing() >= 3, 150f);
            Say(flown > 200f && Standing() >= 3, "after a flight of " + flown.ToString("0") + " m: " + Standing() + " stand after " + (Time.time - asked).ToString("0") + " s");
            sky.Hold("violent:rain"); yield return Until(() => birds.Awake == 0, 12f); yield return new WaitForSeconds(5f); Say(birds.Awake == 0, "in a downpour: " + birds.Awake);
            sky.Hold("clear"); yield return Until(() => Standing() >= 3, 150f); int day = Standing(); k.clock.hour = 23f; yield return Until(() => birds.Awake == 0, 12f); yield return new WaitForSeconds(5f); Say(day >= 3 && birds.Awake == 0, "by night: " + birds.Awake + " (" + day + " before)");
            Say(most <= birds.Room, "never more awake than " + most + ", room for " + birds.Room); End(file);
        }

        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
    }
}
