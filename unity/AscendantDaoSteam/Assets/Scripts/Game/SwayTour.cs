// Whether what hangs in the streets swings, in the packaged game (Sway.cs):
//
//   AscendantDao.exe -savecheck sway -account <dir> -out <dir> [-shots] [-only <land>]
//
// Two to four minutes. savecheck-sway.txt: PASS or FAIL that strung lanterns, post lanterns and banners near the player swing and the far ones
// do not, that only their hanging parts were changed, that the paper glows as the rest does by evening, that everything gets its own
// material back, and that a second turn makes no new copies; TIME for the frames with and without. How it looks is for the pictures: each is taken twice, 0.7 s apart.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SwayTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>(); float middle;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        static string N(float x) { return x.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "sway-" + what + ".png")); yield return new WaitForSeconds(0.7f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1.5f); }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }

        static int Kind(Sway.Piece p) { return p.how.w < 0f ? 2 : p.drawn.name == "Lanterns and rope" ? 0 : 1; }

        IEnumerator Near(Sway.Piece p, string what)
        {
            if (!shots) yield break; var follow = k.rig.follow; var to = p.at; int mask = FollowCamera.Solid & ~(1 << 2);
            for (int c = 0; c < 8; c++)
            {
                var eye = to + Quaternion.Euler(0f, c * 45f, 0f) * Vector3.forward * 4.5f + Vector3.down * 0.6f; if (Physics.Linecast(to, eye, mask, QueryTriggerInteraction.Ignore) || Physics.CheckSphere(eye, 0.3f, mask, QueryTriggerInteraction.Ignore)) continue;
                follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); yield return new WaitForSeconds(0.6f); yield return Shot(what + "-1"); yield return Shot(what + "-2"); follow.enabled = true; yield break;
            }
            said.Add("LOOK no clear view of " + what);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; string land = Route.Arg("-only") ?? "azureFoothills";
            var sway = Sway.Here; k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 11f; if (Weather.Here != null) Weather.Here.Hold("clear");
            Say(sway != null && sway.enabled, "what hangs can swing in this world, and its shader runs on this machine"); if (sway == null || !sway.enabled) { End(file); yield break; }

            // Where strung lanterns, a post and a banner hang near each other: the pieces of the land say so themselves.
            var to = Array.Find(k.places, q => q.region == land); if (to == null) { Say(false, land + " has a place to arrive at"); End(file); yield break; }
            yield return Put(to.at, to.facing); yield return Until(() => sway.all.Count > 0, 20f); Sway.Piece best = null; int most = 0;
            foreach (var p in sway.all) { if (p.drawn == null) continue; int kinds = 0, many = 0; foreach (var q in sway.all) if (q.drawn != null && (q.at - p.at).sqrMagnitude < 400f) { kinds |= 1 << Kind(q); many++; } int worth = (kinds & 1) * 100 + (kinds >> 1 & 1) * 100 + (kinds >> 2 & 1) * 100 + many; if (worth > most) { most = worth; best = p; } }
            if (best == null) { Say(false, land + ": something hangs in its streets, " + sway.all.Count + " pieces found"); End(file); yield break; }
            yield return Put(best.at + Vector3.down * 2.5f, 0f); yield return new WaitForSeconds(6f);

            var eye = Camera.main.transform.position; int near = 0, still = 0, far = 0, wrong = 0, unlit = 0; var each = new int[3]; var seen = new Sway.Piece[3];
            Action look = () =>
            {
                near = still = far = wrong = unlit = 0; each[0] = each[1] = each[2] = 0; eye = Camera.main.transform.position;
                foreach (var p in sway.all)
                {
                    if (p.drawn == null) continue; float d = Vector3.Distance(p.at, eye); var now = p.drawn.sharedMaterials;
                    if (p.on) { near++; each[Kind(p)]++; if (seen[Kind(p)] == null || d < Vector3.Distance(seen[Kind(p)].at, eye)) seen[Kind(p)] = p; if (d > 39f) far++; } else if (d < 34f) still++;
                    for (int i = 0; i < now.Length; i++)
                    {
                        bool ours = now[i].shader.name == "AscendantDao/Sway"; if (ours != (p.on && p.hangs[i]) || !ours && now[i] != p.Own(i)) wrong++;
                        if (ours && p.Own(i).IsKeywordEnabled("_EMISSION")) { Color a = now[i].GetColor("_EmissionColor"), b = p.Own(i).GetColor("_EmissionColor"); if (Mathf.Abs(a.r - b.r) + Mathf.Abs(a.g - b.g) + Mathf.Abs(a.b - b.b) > 0.02f) unlit++; }
                    }
                }
            };
            look(); Say(near > 0 && (still == 0 || near >= 40) && far == 0, land + ": " + near + " pieces swing (" + each[0] + " strings, " + each[1] + " post lanterns, " + each[2] + " banners), " + still + " near ones hang still, " + far + " swing far off");
            Say(wrong == 0, "only what hangs was changed: " + wrong + " parts wear the wrong thing");
            if (each[0] == 0 || each[1] == 0 || each[2] == 0) said.Add("LOOK not all three kinds hang near this place");
            string[] names = { "string", "post", "banner" }; for (int i = 0; i < 3; i++) if (seen[i] != null) yield return Near(seen[i], "1-" + names[i] + "-calm");
            if (Weather.Here != null) { Weather.Here.Hold("storm"); yield return new WaitForSeconds(12f); for (int i = 0; i < 3; i++) if (seen[i] != null) yield return Near(seen[i], "2-" + names[i] + "-storm"); Weather.Here.Hold("clear"); yield return new WaitForSeconds(6f); }
            k.clock.hour = 20.5f; yield return new WaitForSeconds(4f); look(); Say(near > 0 && unlit == 0, "at half past eight the swinging paper glows as the rest does: " + unlit + " parts do not"); yield return Shot("3-evening"); k.clock.hour = 11f; yield return new WaitForSeconds(3f);

            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; yield return Frames(); float with = middle; int copies = sway.Copies;
            sway.none = true; yield return Until(() => sway.Swinging == 0, 5f); yield return new WaitForSeconds(0.5f); look(); Say(sway.Swinging == 0 && wrong == 0, "let go, everything has its own material back: " + wrong + " parts do not"); yield return Shot("4-without"); yield return Frames(); float without = middle;
            sway.none = false; yield return new WaitForSeconds(5f); look(); Say(near > 0 && sway.Copies <= copies + 2, "taken up again: " + near + " swing, " + (sway.Copies - copies) + " new copies made"); yield return Frames();
            said.Add("TIME middle frame " + N(with) + " ms with them swinging, " + N(without) + " ms without, " + N(middle) + " ms with them again");
            End(file);
        }

        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
    }
}
