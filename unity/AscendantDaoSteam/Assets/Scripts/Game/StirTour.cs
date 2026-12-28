// Whether the water tells of the terrors that live by it, in the packaged game (StirredWater.cs):
//
//   AscendantDao.exe -savecheck stir -account <dir> -out <dir> [-shots] [-only <land>]
//
// Four to eight minutes. savecheck-stir.txt, for each of the four lairs by the water: PASS or FAIL that there is deep water near it, that
// it draws back as far as it should, comes back and lies still again, that nobody wades deeper or shallower for it, and TIME for the
// frames with and without. That it begins by itself needs a save on which the terror is at home: a LOOK line says when it is not.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class StirTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>(); float middle;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static string N(float x) { return x.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "stir-" + what + ".png")); yield return new WaitForSeconds(0.3f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1.5f); }
        IEnumerator Frames(float seconds) { var ms = new List<float>(); float end = Time.realtimeSinceStartup + seconds; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }

        float stirAt, seenAt; bool watching;
        /// <summary>When the water first stirred, and when its terror was first in plain view.</summary>
        IEnumerator Order(StirredWater water)
        {
            while (watching)
            {
                yield return null; if (k.rig.Holding) continue; // behind the curtain nothing is seen
                if (stirAt < 0f && water.Stirring) stirAt = Time.time; var h = Hunts.Here; if (seenAt >= 0f || h == null || h.Herd == null) continue; var q = h.Herd.all.Find(o => o.breed.king && o.beast != null && !o.beast.Gone); var eye = Camera.main; if (q == null || eye == null) continue;
                var v = eye.WorldToViewportPoint(q.At + Vector3.up); if (v.z > 0f && v.x > 0f && v.x < 1f && v.y > 0f && v.y < 1f && !Physics.Linecast(eye.transform.position, q.At + Vector3.up * 1.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) seenAt = Time.time;
            }
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0; string only = Route.Arg("-only");
            var water = StirredWater.Here; k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear");
            Say(water != null, "the water that stirs is in this world"); if (water == null) { End(file); yield break; }
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1;
            var lands = new[] { "willowmere", "blackwindMarsh", "leviathanCoast", "thousandIsles" }; if (only != null && Array.IndexOf(lands, only) < 0) Say(false, "no water stirs in " + only + "; it does in " + string.Join(", ", lands));
            foreach (var land in lands)
            {
                if (only != null && only != land) continue; var to = Array.Find(k.places, q => q.region == land); if (to == null) { Say(false, land + " has a place to arrive at"); continue; }
                yield return Put(to.at, to.facing); yield return Until(() => { var l = Land.Of(land); return l != null && l.sites != null; }, 30f);
                var its = Land.Of(land); var lair = its != null && its.sites != null ? its.sites.Find("terror_" + land) : null; if (lair == null) { Say(false, land + ": its terror's lair has a place"); continue; }
                // Come to it on foot from some way off, as a player does, with nothing told: what moves first, the water or its terror?
                stirAt = seenAt = -1f; watching = true; StartCoroutine(Order(water)); yield return Put(lair.stand - Quaternion.Euler(0f, lair.yaw, 0f) * Vector3.forward * 45f, lair.yaw); float by = Time.realtimeSinceStartup + 25f;
                while (Flat(w.transform.position, lair.stand) > 3f && Time.realtimeSinceStartup < by) { w.steerTo = lair.stand; k.rig.follow.yaw = lair.yaw; yield return null; } w.steerTo = null;
                if (Flat(w.transform.position, lair.stand) > 6f) yield return Put(lair.stand, lair.yaw); yield return new WaitForSeconds(4f); // the water of the tiles round it comes in too
                float wide, back; Vector3 at; bool known = StirredWater.Knows(lair.id, out wide, out back);

                // By itself first, where its terror is at home: it may have begun already as they were set down.
                var hunts = Hunts.Here; yield return Until(() => water.Stirring || hunts != null && hunts.Herd != null && hunts.Herd.all.Exists(q => q.breed.king), 25f); bool home = hunts != null && hunts.Herd != null && hunts.Herd.all.Exists(q => q.breed.king);
                bool found = water.Find(lair, out at); Say(known && found, land + ": deep water by the lair" + (found ? ", " + Flat(at, lair.stand).ToString("0") + " m from where one stands" : ": none within 52 m")); if (!found) continue;
                var way = lair.stand - at; way.y = 0f; float yaw = Quaternion.LookRotation(-way.normalized).eulerAngles.y;
                if (!home && !water.Stirring) said.Add("LOOK " + land + ": its terror is not at home on this save" + (hunts != null && hunts.Refused.Length > 0 ? " (" + hunts.Refused + ")" : "") + ", so nobody sees it begin by itself");
                else { k.rig.follow.yaw = yaw; yield return Until(() => water.Stirring || hunts.Threatened, 20f); if (!water.Stirring && hunts.Threatened) said.Add("LOOK " + land + ": its terror was at them before they had looked at the water"); else Say(water.Stirring, land + ": with its terror at home the water stirs by itself"); }
                yield return Until(() => !water.Stirring, StirredWater.Lasts + 5f); watching = false;
                if (home && seenAt >= 0f) Say(stirAt >= 0f && stirAt <= seenAt, land + ": the water stirs before its terror is seen" + (stirAt < 0f ? ": it did not stir" : ", " + N(seenAt - stirAt) + " s before")); else if (home) said.Add("LOOK " + land + ": its terror was at home and never in plain view, so which came first was not seen");

                bool hot; float was = Waters.Over(at, out hot); yield return Put(lair.stand, yaw); k.rig.follow.yaw = yaw; yield return Shot(land + "-0-before"); yield return Frames(3f); float without = middle;
                bool began = water.Begin(at, wide, back), twice = water.Begin(at, wide, back); Say(began && !twice, land + ": it begins when it is told to, and a second does not begin over it"); if (!began) continue;
                float most = 0f, least = 0f, t0 = Time.time; bool same = true; int shot = 0;
                while (water.Stirring && Time.time - t0 < StirredWater.Lasts + 5f)
                {
                    most = Mathf.Max(most, water.Drawn); least = Mathf.Min(least, water.Drawn); same &= Mathf.Abs(Waters.Over(at, out hot) - was) < 0.001f; k.rig.follow.yaw = yaw; float t = Time.time - t0;
                    if (shot == 0 && t > 2.5f) { shot++; yield return Shot(land + "-1-rings"); } else if (shot == 1 && t > 6.6f) { shot++; yield return Shot(land + "-2-drawn-back"); }
                    else if (shot == 2 && t > 8.6f) { shot++; yield return Shot(land + "-3-boils"); } else if (shot == 3 && t > 11.2f) { shot++; yield return Shot(land + "-4-comes-back"); }
                    yield return null;
                }
                float took = Time.time - t0; var left = Shader.GetGlobalVector("_Stirred"); yield return Shot(land + "-5-after");
                Say(most > back * 0.9f && least < -back * 0.1f && took < StirredWater.Lasts + 1f && left == Vector4.zero, land + ": drawn back " + N(most) + " m of " + N(back) + ", then " + N(-least) + " m too high, and still again after " + took.ToString("0") + " s");
                Say(same, land + ": the water one wades in stays as it was all the while");
                water.Begin(at, wide, back); yield return new WaitForSeconds(6f); yield return Frames(3f); said.Add("TIME " + land + ": middle frame " + N(without) + " ms with still water, " + N(middle) + " ms while it stirs"); yield return Until(() => !water.Stirring, StirredWater.Lasts);
            }
            End(file);
        }

        void End(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }
    }
}
