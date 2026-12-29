// Runs along a road in the packaged game, there and back, as a player would: over a border between two regions, say.
//
//   AscendantDao.exe -savecheck road -route <file of "name|east,north;..."> -only <name> [-from <i>] [-until <i>] -account <dir> -out <dir>
//       [-every <metres>: a picture each so many] [-hour <h>] [-afoot: at a walk] [-oneway]
//
// savecheck-road.txt says where it stuck, fell or stood waiting for the ground, which regions it went through, and the
// slowest pictures on the way.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RoadTour : MonoBehaviour
    {
        static string N(float v) { return v.ToString("0.0", CultureInfo.InvariantCulture); }
        static readonly RaycastHit[] over = new RaycastHit[32];
        static float F(string s) { return float.Parse(s, CultureInfo.InvariantCulture); }

        public IEnumerator Run(SaveKeeper k, string file)
        {
            string only = Route.Arg("-only"), dir = Path.GetDirectoryName(file); var said = new List<string>(); var pts = new List<Vector3>(); var world = TileStreamer.World;
            foreach (var line in File.ReadAllLines(Route.Arg("-route")))
            {
                var halves = line.Split('|'); if (halves[0] != only) continue;
                foreach (var p in halves[1].Split(';')) { var n = p.Split(','); pts.Add(new Vector3(-F(n[0]), 0, -F(n[1]))); }
            }
            if (pts.Count < 2) { File.WriteAllText(file, "FAIL no such road\n"); Application.Quit(); yield break; }
            int from = Route.Arg("-from") == null ? 0 : int.Parse(Route.Arg("-from")), to = Route.Arg("-until") == null ? pts.Count - 1 : Mathf.Min(pts.Count - 1, int.Parse(Route.Arg("-until"))); pts = pts.GetRange(from, to - from + 1);
            k.Hud.CloseAll(); k.clock.running = false; float every = Route.Arg("-every") == null ? 0f : F(Route.Arg("-every")); k.clock.hour = Route.Arg("-hour") == null ? 10f : F(Route.Arg("-hour")); var w = k.rig.walker; int shot = 0;
            for (int way = 0; way < (Route.Flag("-oneway") ? 1 : 2); way++)
            {
                int under = 0, looks = 0, film = 0; float deepest = 0f; var where = Vector3.zero;
                if (way == 1) pts.Reverse();
                var first = pts[0]; first.y = world.CoarseHeight(first.x, first.z); k.rig.ReturnNear(first, Quaternion.LookRotation(pts[1] - pts[0]).eulerAngles.y); yield return null;
                float end = Time.realtimeSinceStartup + 90f; while ((k.rig.Holding || Land.Now == null) && Time.realtimeSinceStartup < end) yield return null;
                yield return new WaitForSeconds(3f); w.enabled = true; w.steerRun = !Route.Flag("-afoot");
                string land = null; float run = 0, held = 0, slow = 0, began = Time.realtimeSinceStartup; int stuck = 0; var frames = new List<float>(); var last = w.transform.position;
                for (int i = 1; i < pts.Count; i++)
                {
                    float limit = Time.time + Vector3.Distance(pts[i], pts[i - 1]) / (w.steerRun ? 2f : 1f) + 4f;
                    while (Time.time < limit)
                    {
                        var p = w.transform.position; if (new Vector2(p.x - pts[i].x, p.z - pts[i].z).magnitude < 1.6f) break;
                        w.steerTo = new Vector3(pts[i].x, p.y, pts[i].z); k.rig.follow.yaw = Quaternion.LookRotation(new Vector3(pts[i].x - p.x, 0, pts[i].z - p.z)).eulerAngles.y;
                        yield return null; float dt = Time.unscaledDeltaTime;
                        if (Time.frameCount % 5 == 0 && Underground.Now == null && Camera.main != null)
                        {
                            // The camera against the ground right over or under it: only the land's own ground counts, not a roof or a bridge.
                            var eye = Camera.main.transform.position; looks++; int found = Physics.RaycastNonAlloc(eye + Vector3.up * 80f, Vector3.down, over, 80f, FollowCamera.Solid, QueryTriggerInteraction.Ignore); // without garbage: this run measures frames too
                            for (int n = 0; n < found; n++) if (over[n].collider is TerrainCollider) { under++; if (over[n].point.y - eye.y > deepest) { deepest = over[n].point.y - eye.y; where = eye; } break; }
                        } frames.Add(dt); slow = Mathf.Max(slow, dt); if (k.rig.Holding || !world.Ready) held += dt; run += Vector3.Distance(w.transform.position, last); last = w.transform.position;
                        if (every > 0f && run >= film * every) ScreenCapture.CaptureScreenshot(Path.Combine(dir, "road-" + only + "-" + way + "-" + (film++ * every).ToString("0000", CultureInfo.InvariantCulture) + "m.png"));
                        if (Land.Now != null && Land.Now.id != land)
                        {
                            land = Land.Now.id; said.Add("into " + land + " at " + N(-last.x) + " E, " + N(-last.z) + " N, " + N(last.y) + " m");
                            ScreenCapture.CaptureScreenshot(Path.Combine(dir, "road-" + way + "-" + shot++ + ".png"));
                        }
                    }
                    var q = w.transform.position; if (new Vector2(q.x - pts[i].x, q.z - pts[i].z).magnitude < 2.5f) continue;
                    stuck++; said.Add("FAIL stuck at " + N(-q.x) + " E, " + N(-q.z) + " N, " + N(q.y) + " m, " + N(new Vector2(q.x - pts[i].x, q.z - pts[i].z).magnitude) + " m from where it was going");
                    var on = pts[i]; on.y = world.CoarseHeight(on.x, on.z); k.rig.ReturnNear(on, 0); yield return null; while (k.rig.Holding) yield return null; w.enabled = true; last = w.transform.position;
                }
                w.steerTo = null; frames.Sort(); float seconds = Time.realtimeSinceStartup - began;
                said.Add((stuck == 0 && held < 0.5f ? "PASS " : "FAIL ") + (way == 0 ? "there" : "back") + ": " + N(run) + " m in " + N(seconds) + " s, stuck " + stuck + " times, waited " + N(held) + " s for the ground; pictures: middle " + N(frames[frames.Count / 2] * 1000f) + " ms, 99 in 100 under "
                    + N(frames[(int)(frames.Count * 0.99f)] * 1000f) + " ms, slowest " + N(slow * 1000f) + " ms");
                said.Add((under == 0 ? "PASS " : "FAIL ") + (way == 0 ? "there" : "back") + ": the camera is never under the ground, in " + looks + " looks" + (under == 0 ? "" : ": " + under + " times, by " + N(deepest) + " m at the most, at " + N(-where.x) + " E, " + N(-where.z) + " N"));
                File.WriteAllText(file, string.Join("\n", said) + "\n"); // each way as it ends
            }
            Application.Quit();
        }
    }
}
