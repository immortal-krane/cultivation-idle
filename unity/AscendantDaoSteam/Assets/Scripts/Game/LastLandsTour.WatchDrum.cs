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
            var town = System.Array.Find(k.places, q => q.region == "southernWilds"); if (town == null) { Say(false, "watchdrum: no place in the Wilds"); yield break; } yield return Put(town.at, town.facing); // the tree is a kept site of its land (Sites.cs), no named place: it is known once the land is in
            yield return Until(() => Land.Of("southernWilds") != null && Land.Of("southernWilds").sites != null, 60f); var wilds = Land.Of("southernWilds"); var tree = wilds != null && wilds.sites != null ? wilds.sites.Find("hpWatchersPlatform") : null; if (tree == null) { Say(false, "watchdrum: the tree has no place"); yield break; } Weather.Here.Hold("clear"); yield return Put(tree.stand, tree.yaw); yield return new WaitForSeconds(6f); var foot = tree.at;
            // The way is laid straight through the wood. With their own feet on, whoever is set down inside a trunk or a bank is pushed out of it in one frame, and that push is taken for speed: the drum came 4.3 s before the tree at 14 m a second, in every run alike. So their feet are off on the way (`w.enabled`), and the first round, with them on, is only told: how far they were pushed, and where.
            foreach (float pace in new[] { 14.01f, 1.6f, 6f, 14f, 30f, -14f }) // the last goes past
            {
                bool feet = pace == 14.01f; float pushed = 0f, pushedAt = 0f;
                float speed = Mathf.Abs(pace); bool past = pace < 0f; var from = Low(tree.stand - foot); from = from.sqrMagnitude > 1f ? from.normalized : Vector3.forward; var side = new Vector3(from.z, 0f, -from.x) * (past ? 40f : 0f); float far = Mathf.Min(speed * 7f + 14f, 200f);
                k.rig.follow.yaw = Beings.Yaw(-from); w.Teleport(On(foot + from * 215f + side), Beings.Yaw(-from)); yield return new WaitForSeconds(9.5f); float began = Time.time, arrived = -1f; bool was = Game.Wonders.Drummed > 0f;
                Time.captureDeltaTime = 1f / 60f; w.enabled = feet; // every frame as long as the last: a step taken here is measured a frame later
                for (float d = far; d > (past ? -far : 4.9f); d -= speed * Time.deltaTime) { var put = On(foot + from * d + side); w.Teleport(put, Beings.Yaw(-from)); if (!past && d <= 5f + speed * Time.deltaTime && arrived < 0f) arrived = Time.time; yield return null; float push = Low(w.transform.position - put).magnitude; if (push > pushed && (Game.Wonders.Drummed < began || Time.time - Game.Wonders.Drummed < 0.01f)) { pushed = push; pushedAt = d; } }
                Time.captureDeltaTime = 0f; w.enabled = true; if (arrived < 0f) arrived = Time.time; float lead = arrived - Game.Wonders.Drummed; bool beaten = Game.Wonders.Drummed >= began;
                if (feet) { said.Add("LOOK watchdrum: with their own feet on, at 14 m a second " + (beaten ? lead.ToString("0.0") + " s before the tree" : "it was not beaten") + "; pushed aside up to " + pushed.ToString("0.00") + " m in one frame before it was beaten, " + pushedAt.ToString("0") + " m from it"); continue; }
                if (past) Say(!beaten, "watchdrum: " + (beaten ? "it was beaten" : "silence") + " for one who went past forty metres off"); else Say(beaten && lead > 2f && lead < 4f, "watchdrum: at " + speed.ToString("0.0") + " m a second " + (beaten ? lead.ToString("0.0") + " s before the tree" : "it was not beaten") + (pushed > 0.05f ? "; pushed aside " + pushed.ToString("0.00") + " m" : ""));
            }
            yield return Put(tree.stand, tree.yaw);
        }

        Vector3 On(Vector3 p) { p.y = w.world.CoarseHeight(p.x, p.z) + 0.3f; return p; }
    }
}
