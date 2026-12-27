// Stands out in every kind of weather in the packaged game (docs/STEAM-BUILDING-KITS.md, "Weather"):
//
//   AscendantDao.exe -savecheck weather -account <dir> -out <dir> [-shots] [-only <kind>]
//
// savecheck-weather.txt says, for each: that what falls falls, that the open is not sheltered and the teahouse's porch or
// room is, that the stones get wet in rain only, that the engine's own word for the weather arrives, and the frames a second beside the same view when clear.
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WeatherTour : MonoBehaviour
    {
        static readonly string[] Kinds = { "clear", "mist", "violent:mist", "rain", "violent:rain", "storm", "snow", "violent:snow", "ash", "dust", "violent:dust", "motes" };

        public IEnumerator Run(SaveKeeper k, string file)
        {
            string dir = Path.GetDirectoryName(file), only = Route.Arg("-only"); bool shots = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-shots") >= 0; int bad = 0; var said = new List<string>();
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; var w = k.rig.walker; var sky = Weather.Here;
            if (sky == null) { File.WriteAllText(file, "1 wrong\nFAIL no weather in this world\n"); Application.Quit(); yield break; }
            // In the open before the teahouse, then under its roof.
            var door = Doorway.All.Find(d => d != null && d.kind == Doorway.Kind.Teahouse); if (door == null) { File.WriteAllText(file, "1 wrong\nFAIL no teahouse here\n"); Application.Quit(); yield break; }
            var ahead = door.transform.forward; Vector3 open = door.DoorAt + ahead * 4.5f, under = door.DoorAt - ahead * 2.5f; float yaw = Quaternion.LookRotation(-ahead).eulerAngles.y, clear = 0f;
            Sites.Site far = null; if (Sites.Here != null) foreach (var s in Sites.Here.sites) if (s.kind == "seat" && (far == null || s.id == "seatKnoll")) far = s; // where there is something to see, for the mist
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1;
            // First what the engine says it is, at ten and at three: the website's rule has mist on the foothills until noon.
            foreach (float hour in new[] { 10f, 15f })
            {
                k.clock.hour = hour; yield return new WaitForSeconds(3f); string told = sky.Told; bool right = told != null && (told == "mist") == (hour < 12f); if (!right) bad++;
                said.Add((right ? "PASS " : "FAIL ") + "at " + hour.ToString("0") + " the engine says " + (told ?? "nothing") + ", and it is " + sky.Now.kind);
            }
            // Then that idle people go in when it pours, and come out again after.
            var crowd = FindAnyObjectByType<Crowd>(); k.clock.hour = 10f;
            if (crowd != null)
            {
                sky.Hold("clear"); yield return new WaitForSeconds(20f); int dry = crowd.Abroad; sky.Hold("violent:rain"); yield return new WaitForSeconds(90f); int wet = crowd.Abroad; sky.Hold("clear"); yield return new WaitForSeconds(90f); int after = crowd.Abroad;
                bool right = wet < dry * 0.95f && after > wet + (dry - wet) * 0.6f; if (!right) bad++; said.Add((right ? "PASS " : "FAIL ") + "people out: " + dry + " in the dry, " + wet + " in a downpour, " + after + " after it");
            }
            foreach (var kind in Kinds)
            {
                if (only != null && kind != "clear" && !kind.Contains(only)) continue;
                var fault = ""; string told = kind.Replace("violent:", "violent-"); sky.Hold(kind);
                yield return Stand(k, open, yaw + 90f); yield return new WaitForSeconds(1.5f);
                int frames = Time.frameCount; float from = Time.realtimeSinceStartup; yield return new WaitForSeconds(3f); float fps = (Time.frameCount - frames) / (Time.realtimeSinceStartup - from); if (kind == "clear") clear = fps;
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "weather-" + told + ".png")); yield return new WaitForSeconds(0.4f); }
                bool falls = sky.Now.falls != Weather.Falls.Nothing;
                if (falls && sky.Falling < 0.1f) fault += " nothing falls;"; if (falls && sky.Sheltered(w.transform.position)) fault += " the open counts as sheltered;";
                if (sky.Drifting > 0.5f != (sky.Now.falls == Weather.Falls.Dust)) fault += " drifting " + sky.Drifting.ToString("0.00") + ";";
                if (sky.Wet > 0.5f != (sky.Now.falls == Weather.Falls.Rain)) fault += " wet " + sky.Wet.ToString("0.0") + ";";
                if (falls)
                {
                    yield return Stand(k, under, yaw + 180f); yield return new WaitForSeconds(2f); if (!sky.Sheltered(w.transform.position)) fault += " no shelter under the teahouse's roof;";
                    if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "weather-" + told + "-in.png")); yield return new WaitForSeconds(0.4f); }
                }
                if (far != null && shots)
                {
                    yield return Stand(k, far.stand - Quaternion.Euler(0, far.yaw, 0) * Vector3.forward * 1.4f, far.yaw); yield return new WaitForSeconds(2.5f);
                    ScreenCapture.CaptureScreenshot(Path.Combine(dir, "weather-" + told + "-far.png")); yield return new WaitForSeconds(0.4f);
                }
                if (fault != "") bad++; said.Add((fault == "" ? "PASS " : "FAIL ") + kind + ", " + fps.ToString("0") + " frames a second, " + (clear > 0f ? (1000f / fps - 1000f / clear).ToString("0.0") : "?") + " ms more than clear" + fault);
            }
            if (only != null && !System.Array.Exists(Kinds, o => o.Contains(only))) { bad++; said.Add("FAIL no weather has \"" + only + "\" in its name; there are " + string.Join(", ", Kinds)); }
            // Last, that the old weather is left behind by a jump, and only by a jump. By itself it goes softly; the same snow is gone at once in another land.
            var there = k.Spot("redDust", SaveKeeper.Arrival);
            if (only == null && there != null)
            {
                k.clock.hour = 10f; yield return Stand(k, open, yaw + 90f); sky.Hold("violent:snow"); sky.Let(); yield return new WaitForSeconds(2f);
                bool soft = sky.Told != null && sky.Told != "snow" && sky.Falling > 0.8f; if (!soft) bad++; said.Add((soft ? "PASS " : "FAIL ") + "without a jump: the engine says " + (sky.Told ?? "nothing") + ", and " + sky.Falling.ToString("0.00") + " of the snow still falls after 2 s");
                int before = sky.Settled; yield return Stand(k, there.at, there.facing); yield return null; yield return null; // as long as an array's curtain stays shut
                bool gone = TileStreamer.HereId == "redDust" && sky.Settled == before + 1 && sky.Told == sky.Now.kind && sky.Now.falls != Weather.Falls.Snow && Mathf.Abs(sky.Falling - sky.Now.fall) < 0.05f && Mathf.Abs(sky.Cloud - sky.Now.cloud) < 0.05f && Mathf.Abs(sky.Mist - sky.Now.mist) < 0.05f; if (!gone) bad++;
                said.Add((gone ? "PASS " : "FAIL ") + "after a jump to " + (TileStreamer.HereId ?? "nowhere") + ": the engine says " + (sky.Told ?? "nothing") + ", falling " + sky.Falling.ToString("0.00") + " of " + sky.Now.fall.ToString("0.00") + ", cloud " + sky.Cloud.ToString("0.00") + " of " + sky.Now.cloud.ToString("0.00"));
                sky.Hold("clear"); yield return new WaitForSeconds(1f); bool blows = sky.Drifting > 0.1f && sky.Drifting < 0.5f; if (!blows) bad++; said.Add((blows ? "PASS " : "FAIL ") + "on a clear day in Red Dust a little sand is carried along the ground: " + sky.Drifting.ToString("0.00"));
                if (shots) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "weather-jump.png")); yield return new WaitForSeconds(0.4f); }
            }
            File.WriteAllText(file, bad + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }

        static IEnumerator Stand(SaveKeeper k, Vector3 at, float yaw)
        {
            RaycastHit h; if (Physics.Raycast(at + Vector3.up * 2f, Vector3.down, out h, 8f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) at = h.point + Vector3.up * 0.06f;
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            float end = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < end) yield return null;
            k.rig.walker.enabled = true; k.rig.follow.yaw = yaw;
        }
    }
}
