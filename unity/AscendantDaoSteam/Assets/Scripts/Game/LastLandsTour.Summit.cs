// The top of the Long Stair (Summit.cs): walked from the foot, every flight, it has its moment; set down at the top, it has none.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        partial void Summit() { Add("summit", SummitRun); }

        IEnumerator SummitRun()
        {
            var s = Game.Summit.Here; if (s == null) { Say(false, "summit: nothing watches the stair"); yield break; }
            int last = Game.Summit.Many - 1; k.clock.hour = 9f; Weather.Here.Hold("mist"); yield return Put(Game.Summit.Bend(last), 0f); yield return new WaitForSeconds(6f); Say(!s.Reached, "summit: set down at the top, nothing happens");
            yield return Put(Game.Summit.Bend(0), 0f); w.steerRun = true; float began = Time.realtimeSinceStartup;
            for (int i = 0; i <= last; i++)
            {
                var to = Game.Summit.Bend(i); float end = Time.realtimeSinceStartup + 60f;
                while (Time.realtimeSinceStartup < end && new Vector2(w.transform.position.x - to.x, w.transform.position.z - to.z).magnitude > 1.5f) { w.steerTo = to; var way = to - w.transform.position; k.rig.follow.yaw = Quaternion.LookRotation(new Vector3(way.x, 0f, way.z + 0.001f)).eulerAngles.y; yield return null; }
            }
            w.steerTo = null; yield return new WaitForSeconds(1f); var p = w.transform.position;
            Say(s.Reached, "summit: climbed on foot in " + (Time.realtimeSinceStartup - began).ToString("0") + " s, " + s.Climbed + " of " + (last + 1) + " bends, ending " + p.y.ToString("0") + " m up"); if (!s.Reached) yield break;
            string line = ""; float upto = Time.realtimeSinceStartup + 37f; while (Time.realtimeSinceStartup < upto && line.Length == 0) { if (k.Hud.Toasted.StartsWith("By the third toll")) line = k.Hud.Toasted; yield return null; }
            int tolls = s.Rung; yield return Shot("summit"); Say(tolls == 3, "summit: the bell had sounded " + tolls + " times when the line came"); Say(!line.Contains("cloud"), "summit: the line names nothing that cannot be seen from there (a meadow under pines): " + line); Say(line.Length > 0 && Weather.Here.opens > 0.9f && Weather.Here.SeenCloud < 0.15f, "summit: the line is said, and the sky is open (" + Weather.Here.opens.ToString("0.00") + ", cloud seen " + Weather.Here.SeenCloud.ToString("0.00") + ")");
            yield return new WaitForSeconds(85f); Say(s.Rung == 3 && Weather.Here.opens == 0f, "summit: the bell sounded " + s.Rung + " times, and the sky is its own again");
        }
    }
}
