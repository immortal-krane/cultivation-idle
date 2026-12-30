// The watcher's drum (Wonders.cs, WatchersPlatform; -only watchdrum): about three seconds before one is at the tree, walking, riding and flying, and not for one who goes
// past forty metres off. With -nodrumlead it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void WatchDrumPart() { More["watchdrum"] = t => t.WatchDrumRun(); }

        IEnumerator WatchDrumRun()
        {
            var tree = k.Spot("southernWilds", "hpWatchersPlatform"); if (tree == null) { Say(false, "watchdrum: the tree has no place"); yield break; } Weather.Here.Hold("clear"); yield return Put(tree.at, tree.facing); yield return new WaitForSeconds(6f); var foot = tree.centre;
            foreach (float pace in new[] { 1.6f, 6f, 14f, 30f, -14f }) // the last goes past
            {
                float speed = Mathf.Abs(pace); bool past = pace < 0f; var from = Low(tree.at - foot); from = from.sqrMagnitude > 1f ? from.normalized : Vector3.forward; var side = new Vector3(from.z, 0f, -from.x) * (past ? 40f : 0f); float far = Mathf.Min(speed * 7f + 14f, 200f);
                k.rig.follow.yaw = Beings.Yaw(-from); w.Teleport(On(foot + from * 215f + side), Beings.Yaw(-from)); yield return new WaitForSeconds(9.5f); float began = Time.time, arrived = -1f; bool was = Game.Wonders.Drummed > 0f;
                for (float d = far; d > (past ? -far : 4.9f); d -= speed * Time.deltaTime) { w.Teleport(On(foot + from * d + side), Beings.Yaw(-from)); if (!past && d <= 5f + speed * Time.deltaTime && arrived < 0f) arrived = Time.time; yield return null; }
                if (arrived < 0f) arrived = Time.time; float lead = arrived - Game.Wonders.Drummed; bool beaten = Game.Wonders.Drummed >= began;
                if (past) Say(!beaten, "watchdrum: " + (beaten ? "it was beaten" : "silence") + " for one who went past forty metres off"); else Say(beaten && lead > 2f && lead < 4f, "watchdrum: at " + speed.ToString("0.0") + " m a second " + (beaten ? lead.ToString("0.0") + " s before the tree" : "it was not beaten"));
            }
            yield return Put(tree.at, tree.facing);
        }

        Vector3 On(Vector3 p) { p.y = w.world.CoarseHeight(p.x, p.z) + 0.3f; return p; }
    }
}
