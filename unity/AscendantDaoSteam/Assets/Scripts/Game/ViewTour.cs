// The same views again and again in the packaged game, to set two builds side by side:
//
//   AscendantDao.exe -savecheck views -views <file> -account <dir> -out <dir> [-only <part of a name>]
//
// A line of the file is one view:  name how east north up yaw pitch far [hour=10] [weather=clear] [burst=1] [every=0.25] [fov=0] [floor=158.7] [wind=0.9]
//   how   stand: the cultivator there (up is above the ground, 0), the follow camera behind them at that yaw, pitch and distance
//         eye:   the camera itself there, that far above the ground; the cultivator waits below it
//         walk / run: from there on, along the yaw, `far` the camera's distance
//         fly:   in the air there, up metres over the ground, flying fast along the yaw
// wind holds the wind that all that grows feels, 0 to 1, whatever the weather: a gale without its rain, to see what sways.
// burst takes so many pictures, `every` seconds apart, to see what moves. Compass: yaw 0 looks north, 90 east.
// floor: the height of the ground there, for a spot under a roof: looking down from above finds the roof.
// savecheck-views.txt lists each picture and the frame times of the three seconds before it.
// -shadowcost: after its picture each view is timed four times over by turns, with its shadows and without, and the difference is written.
// -paintcost ruts,stone: the same with and without a paint (Paint.cs). -paint test: how much of the picture each paint changes.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class ViewTour : MonoBehaviour
    {
        static float Number(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }

        /// <summary>What the shadows of this view cost: with and without by turns, so that a computer growing busier is not taken for them. A view that moves is no place for it.</summary>
        static IEnumerator Shadows(string name, List<string> said, List<float> costs)
        {
            var urp = UnityEngine.Rendering.GraphicsSettings.currentRenderPipeline as UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset; if (urp == null) { said.Add(name + ": no drawing of ours to take shadows from"); yield break; }
            float far = urp.shadowDistance; var with = new List<float>(); var without = new List<float>();
            for (int turn = 0; turn < 8; turn++)
            {
                urp.shadowDistance = turn % 2 == 0 ? far : 0f; float settle = Time.realtimeSinceStartup + 0.3f; while (Time.realtimeSinceStartup < settle) yield return null;
                var into = turn % 2 == 0 ? with : without; float end = Time.realtimeSinceStartup + 1.2f; while (Time.realtimeSinceStartup < end) { yield return null; into.Add(Time.unscaledDeltaTime * 1000f); }
            }
            urp.shadowDistance = far; with.Sort(); without.Sort(); float a = with[with.Count / 2], b = without[without.Count / 2]; costs.Add(a - b);
            said.Add(name + ": " + string.Format(CultureInfo.InvariantCulture, "shadows cost {0:0.00} ms: {1:0.00} with them to {2:0} m, {3:0.00} without", a - b, a, far, b));
        }

        public IEnumerator Run(SaveKeeper k, string file)
        {
            string dir = Path.GetDirectoryName(file), only = Route.Arg("-only"), list = Route.Arg("-views"); var said = new List<string>();
            if (list == null || !File.Exists(list)) { File.WriteAllText(file, "no -views file\n"); Application.Quit(1); yield break; }
            bool shade = Route.Flag("-shadowcost"); var costs = new List<float>(); k.Hud.CloseAll(); QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; k.clock.running = false; var w = k.rig.walker; var follow = k.rig.follow; float usual = follow.distance; var lens = follow.GetComponent<Camera>(); float wide = lens.fieldOfView;
            said.Add("screen " + Screen.width + "x" + Screen.height + ", preset " + QualitySettings.names[QualitySettings.GetQualityLevel()] + ", " + SystemInfo.graphicsDeviceName);
            int seen = 0;
            foreach (var line in File.ReadAllLines(list))
            {
                var t = line.Split(new[] { ' ', '\t' }, System.StringSplitOptions.RemoveEmptyEntries); if (t.Length < 8 || line.StartsWith("#") || only != null && !t[0].Contains(only)) continue; seen++;
                var more = new Dictionary<string, string>(); for (int i = 8; i < t.Length; i++) { int e = t[i].IndexOf('='); if (e > 0) more[t[i].Substring(0, e)] = t[i].Substring(e + 1); }
                string how = t[1], s; float east = Number(t[2]), north = Number(t[3]), up = Number(t[4]), compass = Number(t[5]), pitch = Number(t[6]), far = Number(t[7]), yaw = compass + 180f; // Unity's z runs south
                k.clock.hour = more.TryGetValue("hour", out s) ? Number(s) : 10f; if (Weather.Here != null) Weather.Here.Hold(more.TryGetValue("weather", out s) ? s : "clear");
                Breeze.Held = more.TryGetValue("wind", out s) ? Number(s) : -1f;
                int burst = more.TryGetValue("burst", out s) ? (int)Number(s) : 1; float every = more.TryGetValue("every", out s) ? Number(s) : 0.25f;

                // The ground there first: its tiles must be in before anyone can stand on them.
                w.steerTo = null; follow.enabled = true; follow.distance = usual; lens.fieldOfView = wide;
                var at = new Vector3(-east, w.world.CoarseHeight(-east, -north) + 3f, -north); k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
                float end = Time.realtimeSinceStartup + 60f; while (k.rig.Holding && Time.realtimeSinceStartup < end) yield return null;
                w.enabled = false; w.Teleport(at, yaw); yield return null; end = Time.realtimeSinceStartup + 40f; while (!w.world.ReadyRound(at, 120f) && Time.realtimeSinceStartup < end) yield return null; yield return null;
                foreach (var c in Object.FindObjectsByType<Crowd>(FindObjectsSortMode.None)) c.SettleAll(); // the hour was set by hand: everybody where that hour has them, not still walking in from the hour before
                RaycastHit h; if (Physics.Raycast(new Vector3(-east, at.y + 300f, -north), Vector3.down, out h, 700f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = h.point; if (more.TryGetValue("floor", out s)) at.y = Number(s);
                var ahead = Quaternion.Euler(0, yaw, 0) * Vector3.forward; w.enabled = true;
                if (how == "eye")
                {
                    w.Teleport(at + Vector3.up * 0.05f, yaw); follow.enabled = false; follow.transform.SetPositionAndRotation(at + Vector3.up * up, Quaternion.Euler(pitch, yaw, 0));
                    if (more.TryGetValue("fov", out s)) lens.fieldOfView = Number(s);
                }
                else
                {
                    w.Teleport(at + Vector3.up * (0.05f + up), yaw); follow.yaw = yaw; follow.pitch = pitch; follow.distance = far;
                    if (how == "fly") { w.Fly(); w.steerRun = true; w.steerTo = at + ahead * 5000f; }
                    else if (how == "walk" || how == "run") { w.steerRun = how == "run"; w.steerTo = at + ahead * 5000f; }
                }
                float settle = how == "stand" || how == "eye" ? 2.5f : 1.2f; yield return new WaitForSeconds(settle); float until = Time.realtimeSinceStartup + 10f; while (how == "eye" && !w.world.ReadyRound(at, 300f) && Time.realtimeSinceStartup < until) yield return null;
                if (how == "eye") // an eye in a tree's crown sees only leaves: step it back along the view until it stands clear
                {
                    var woods = Object.FindObjectsByType<Wilds>(FindObjectsSortMode.None); var cam = follow.transform; float back = 0f;
                    var planted = new List<Bounds>(); foreach (var r in Object.FindObjectsByType<MeshRenderer>(FindObjectsSortMode.None)) { var holder = r.transform.parent; while (holder != null && holder.name != "Plants") holder = holder.parent; if (holder != null && r.bounds.size.y > 3f) planted.Add(r.bounds); }
                    System.Func<Vector3, bool> inside = p => { foreach (var x in woods) if (x.InCrown(p)) return true; foreach (var b in planted) if (b.Contains(p)) return true; return false; };
                    while (back < 40f && inside(cam.position)) { back += 2f; var p = cam.position - ahead * 2f; float g = w.world.CoarseHeight(p.x, p.z); if (p.y < g + up) p.y = g + up; cam.position = p; }
                    if (back > 0f) said.Add(t[0] + ": the eye stood in something; stepped back " + back.ToString("0") + " m");
                }
                var ms = new List<float>(); float over = Time.realtimeSinceStartup + 3f; while (Time.realtimeSinceStartup < over) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); }
                if (more.TryGetValue("steam", out s)) { int steam = Hearths.Here != null ? Hearths.Here.Steaming : 0; said.Add(t[0] + ": " + (steam >= (int)Number(s) ? "PASS" : "FAIL") + " steam from " + steam + " places of a hot spring, at least " + s + " asked"); }
                for (int i = 0; i < burst; i++)
                {
                    string shot = t[0] + (burst > 1 ? "-" + i.ToString("00") : "") + ".png"; float next = Time.realtimeSinceStartup + every; ScreenCapture.CaptureScreenshot(Path.Combine(dir, shot)); yield return null; yield return null;
                    while (Time.realtimeSinceStartup < next) yield return null;
                }
                if (shade && (how == "stand" || how == "eye")) yield return Shadows(t[0], said, costs);
                if (how == "stand" || how == "eye") yield return Paint.Cost(t[0], said);
                yield return new WaitForSeconds(0.4f); w.steerTo = null; ms.Sort(); var eye = follow.transform.position;
                said.Add(t[0] + ": " + string.Format(CultureInfo.InvariantCulture, "median {0:0.0} ms, 99% under {1:0.0}, worst {2:0.0}; eye {3:0.0} E {4:0.0} N {5:0.0} m up", ms[ms.Count / 2], ms[(int)(ms.Count * 0.99f)], ms[ms.Count - 1], -eye.x, -eye.z, eye.y) + Turf.Said() + GroundHow.Said(lens) + Paint.Said(lens));
            }
            if (costs.Count > 0) { costs.Sort(); said.Add(string.Format(CultureInfo.InvariantCulture, "shadows over {0} views: the middle one {1:0.00} ms, the dearest {2:0.00} ms", costs.Count, costs[costs.Count / 2], costs[costs.Count - 1])); }
            if (seen == 0) said.Add("FAIL no view was tried" + (only != null ? ": none in " + list + " has \"" + only + "\" in its name" : ": there is none in " + list));
            File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(seen == 0 ? 1 : 0);
        }
    }
}
