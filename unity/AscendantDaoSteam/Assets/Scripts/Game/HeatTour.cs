// Whether the air trembles over the Ember Wastes' lava, in the packaged game (HeatShimmer.cs):
//
//   AscendantDao.exe -savecheck heat -account <dir> -out <dir> [-shots]
//
// Two to three minutes. savecheck-heat.txt: PASS or FAIL that it trembles by the moat, over lava only, that embers rise, that the calm
// camera stills it, that there is none in another land; TIME for the frames with and without. How it looks is for the pictures.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HeatTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>(); float middle;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        static string N(float x) { return x.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "heat-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1.5f); }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }

        /// <summary>Which way the most lava lies from here, and how much of what was looked at was lava.</summary>
        static int Lava(Vector3 from, out float yaw)
        {
            int best = 0; yaw = 0f; bool hot;
            for (int a = 0; a < 360; a += 20) { int n = 0; for (int b = -20; b <= 20; b += 10) for (float d = 8f; d <= 32f; d += 4f) { Waters.Over(from + Quaternion.Euler(0f, a + b, 0f) * Vector3.forward * d, out hot); if (hot) n++; } if (n > best) { best = n; yaw = a; } }
            return best;
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; var heat = HeatShimmer.Here; bool calm = Settings.CalmCamera;
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 11f; if (Weather.Here != null) Weather.Here.Hold("clear");
            Say(heat != null, "the air can tremble in this world"); if (heat == null) { End(file); yield break; } Say(heat.Shown == 0, "none before the Ember Wastes are reached: " + heat.Shown);
            var to = Array.Find(k.places, q => q.region == "emberWastes"); if (to == null) { Say(false, "the Ember Wastes have a place to arrive at"); End(file); yield break; }
            yield return Put(to.at, to.facing); yield return Until(() => TileStreamer.HereId == "emberWastes", 20f);
            // On one of the moat's three bridges, whichever sees the most of it.
            float yaw = 0f, y; int most = 0; Vector3 where = w.transform.position; foreach (var q in new[] { new Vector2(5868f, -504f), new Vector2(6053f, -300f), new Vector2(6075f, -697f) })
            {
                var p = new Vector3(-q.x, 110f, -q.y); yield return Put(p, 0f); RaycastHit deck; if (Physics.Raycast(p + Vector3.up * 60f, Vector3.down, out deck, 90f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) yield return Put(deck.point, 0f); yield return new WaitForSeconds(2f); int n = Lava(w.transform.position, out y); if (n > most) { most = n; yaw = y; where = w.transform.position; } if (n >= 12) break;
            }
            Say(most >= 4, "a bridge with lava round it: " + most + " of 35 spots looked at"); if (most < 4) { End(file); yield break; }
            yield return Put(where, yaw); k.rig.follow.yaw = yaw; yield return Until(() => heat.Shown >= 3, 20f); yield return new WaitForSeconds(2f);
            if (Settings.Preset != 0) said.Add("LOOK this machine plays on Lighter, where nothing trembles: " + heat.Shown);
            else Say(!calm && heat.Shown > 0 && heat.Runs, "by the moat " + heat.Shown + " sheets of air tremble" + (calm ? " (the calm camera is on)" : ""));
            int off = 0; bool hot; Vector3 at; for (int i = 0; i < 6; i++) if (heat.Place(i, out at)) { float top = Waters.Over(at, out hot); if (!hot || Mathf.Abs(top - at.y) > 0.05f) off++; } Say(off == 0, "every one stands on lava: " + off + " do not");
            yield return Shot("1-trembles"); yield return Shot("2-trembles"); int had = heat.Embers; yield return new WaitForSeconds(12f); Say(heat.Embers > had, "embers rise: " + (heat.Embers - had) + " times in 12 s");
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; yield return Frames(); float with = middle; heat.none = true; yield return Until(() => heat.Shown == 0, 5f); Say(heat.Shown == 0, "gone when there should be none"); yield return Shot("3-without"); yield return Frames(); float without = middle;
            heat.none = false; yield return new WaitForSeconds(4f); yield return Frames(); said.Add("TIME middle frame " + N(with) + " ms with, " + N(without) + " ms without, " + N(middle) + " ms with again");
            k.clock.hour = 22f; yield return new WaitForSeconds(3f); yield return Shot("4-night"); Settings.CalmForTest(); yield return new WaitForSeconds(1f); Say(heat.Shown == 0, "with the calm camera nothing trembles: " + heat.Shown);
            End(file);
        }

        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
    }
}
