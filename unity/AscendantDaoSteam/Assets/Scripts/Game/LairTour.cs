// Goes into Whitefang's ice cave and into the noon tomb and comes out again, twice each, with a journey to another land between:
//
//   AscendantDao.exe -savecheck lairs -account <dir> -out <dir> [-shots]
//
// savecheck-lairs.txt: let in at the mouth, the floor inside, the four things read, a save made there kept at the mouth, out again and not
// taken in anew. The tomb is tried at 11:00 and at 13:30 first, when it is shut; one goes in at noon and comes out at 13:30. The terrors
// are sent home for it: that they keep one out of the cave is the hunts' check (-savecheck hunts -lair frostpeak, and mirageSands).
// That the other mouths of the same two models have no such room is looked at in the world's own list, wherever this comes by.
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class CavernTour
    {
        public IEnumerator RunLairs(SaveKeeper k, string file)
        {
            string dir = Path.GetDirectoryName(file); bool shots = Route.Flag("-shots"); var said = new List<string>(); int bad = 0; float began = Time.realtimeSinceStartup;
            k.Hud.CloseAll(); k.clock.running = false; k.clock.hour = 10f; var off = System.Array.Find(k.places, q => q.region == "azureFoothills" && !q.underground);
            foreach (var l in Lairs.All)
                for (int round = 1; round <= 2; round++)
                {
                    var fault = ""; yield return Lair(k, l, round, off, shots ? Path.Combine(dir, "lair-" + l.room + "-" + round) : null, f => fault += f); if (fault != "") bad++;
                    said.Add((fault == "" ? "PASS " : "FAIL ") + l.title + ", time " + round + ":" + (fault == "" ? (l.open != null ? " shut at 11:00 and 13:30, in at noon," : " in,") + " " + l.reads + " things read, and out" + (l.open != null ? " after the door had shut" : "") : fault));
                    File.WriteAllLines(Path.Combine(dir, "savecheck-lairs-sofar.txt"), said);
                }
            if (Hunts.Here != null) Hunts.Here.Quiet_(false);
            File.WriteAllText(file, bad + " wrong, " + (Time.realtimeSinceStartup - began).ToString("0") + " s\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }

        IEnumerator Lair(SaveKeeper k, Lairs.Lair l, int round, NamedPlace off, string shot, System.Action<string> wrong)
        {
            var w = k.rig.walker; var to = System.Array.Find(k.places, q => q.region == l.land); if (to == null || off == null) { wrong(" no place in " + (to == null ? l.land : "the Foothills") + ";"); yield break; }
            k.clock.hour = 10f; if (Hunts.Here != null) Hunts.Here.Quiet_(true);
            yield return Put(k, to.at, to.facing); yield return Until(() => Land.Of(l.land) != null && Land.Of(l.land).sites != null, 30f);
            var land = Land.Of(l.land); var s = land != null && land.sites != null ? land.sites.Find(l.site) : null; if (s == null) { wrong(" its terror has no lair;"); yield break; }
            yield return Put(k, s.stand, s.yaw); yield return Until(() => l.way != null && l.way.Loaded, 40f); var u = l.way;
            if (u == null || !u.Loaded) { wrong(u == null ? " no way in;" : " its rooms do not come in;"); yield break; }
            if (u.Room != l.room) { wrong(" behind it lies " + u.Room + ";"); yield break; }
            foreach (var o in Underground.All) if (o != u && o.room == u.room) wrong(" another mouth leads there too, at " + o.transform.position.ToString("0") + ";");
            if (l.open != null) { yield return Shut(k, u, 11f, wrong); yield return Shut(k, u, 13.5f, wrong); k.clock.hour = 12f; }

            float yaw = u.transform.eulerAngles.y + 180f; w.enabled = true; w.Teleport(u.transform.TransformPoint(new Vector3(0, 0.3f, 7f)), yaw); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1.5f);
            if (shot != null) { ScreenCapture.CaptureScreenshot(shot + "-mouth.png"); yield return new WaitForSeconds(0.5f); }
            yield return Toward(w, u, 60f); if (Underground.Now != u) { wrong(" walked to " + u.transform.InverseTransformPoint(w.transform.position).ToString("0.0") + " of its mouth and was not taken in;"); yield break; }
            yield return new WaitForSeconds(1.5f); if (!k.rig.follow.indoors) wrong(" the camera does not know it is underground;"); if (w.Fly()) { wrong(" could fly;"); w.Teleport(w.transform.position, 0f); }
            RoomPlan.Place inn = default(RoomPlan.Place), outt = default(RoomPlan.Place); foreach (var p in u.Plan.places) { if (p.act == "arrive") inn = p; if (p.act == "leave") outt = p; }
            var at = u.Plan.transform.TransformPoint(inn.at); if (Mathf.Abs(w.transform.position.y - at.y) > 0.7f) wrong(" no floor where one comes in (" + N(w.transform.position.y - at.y) + " m);");
            if (shot != null) { ScreenCapture.CaptureScreenshot(shot + "-inside.png"); yield return new WaitForSeconds(0.5f); }

            Stories.Beat[] things; if (!k.Living) wrong(" the account has nobody living, so nothing can be read;");
            else if ((Stories.Sights(u, out things) ? things.Length : 0) != l.reads) wrong(" not " + l.reads + " things to look at;");
            else if (l.reads == 0) { }
            else yield return Reads(k, u, shot != null ? shot + "-read-" : null, wrong);
            var line = k.Where; if (Vector3.Distance(line, u.Mouth) > 1f) wrong(" a save here would stand " + N(Vector3.Distance(line, u.Mouth)) + " m from the mouth;");

            if (l.open != null) k.clock.hour = 13.5f; // the sand is back over the door: out one comes all the same
            w.Teleport(at + Vector3.up * 0.2f, 0f); yield return new WaitForSeconds(0.6f); w.steerTo = u.Plan.transform.TransformPoint(outt.at + Vector3.forward * 1.2f); yield return Until(() => Underground.Now == null, 40f); w.steerTo = null;
            if (Underground.Now != null) { wrong(" could not walk out;"); yield break; }
            yield return new WaitForSeconds(1.2f); float from = Vector3.Distance(w.transform.position, u.Mouth); if (from > 2.5f) wrong(" came out " + N(from) + " m from the mouth;");
            yield return new WaitForSeconds(1.5f); if (Underground.Now != null) wrong(" was taken in again;");

            // To another land, until its ground is gone: the way in has to come back with it.
            k.clock.hour = 10f; yield return Put(k, off.at, off.facing); yield return Until(() => l.way == null, 60f); if (l.way != null) wrong(" it still stands while one is in the Foothills, so coming back proves nothing;");
        }

        /// <summary>The tomb by the clock: at this hour one stands in its doorway and is not taken in. It has to be the hour that keeps them out: the rooms are there, and nothing is on them.</summary>
        IEnumerator Shut(SaveKeeper k, Underground u, float hour, System.Action<string> wrong)
        {
            var w = k.rig.walker; k.clock.hour = hour; float yaw = u.transform.eulerAngles.y + 180f; string when = N(hour) + " h"; w.enabled = true;
            w.Teleport(u.transform.TransformPoint(new Vector3(0, 0.3f, 7f)), yaw); k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1.5f);
            float stood = 0f, end = Time.realtimeSinceStartup + 30f; w.steerTo = u.transform.TransformPoint(new Vector3(0, 0, Mathf.Min(-9f, u.entry.min.z)));
            while (stood < 1.5f && Underground.Now == null && Time.realtimeSinceStartup < end)
            {
                if (u.Loaded && !w.Flying && u.entry.Contains(u.transform.InverseTransformPoint(w.transform.position + Vector3.up * 0.5f))) stood += Time.deltaTime;
                yield return null;
            }
            w.steerTo = null; yield return new WaitForSeconds(1f); var h = Hunts.Here;
            if (Underground.Now != null)
            {
                wrong(" at " + when + " it is shut, and it took them in;"); var leave = System.Array.Find(u.Plan.places, o => o.act == "leave"); // and out again, for what comes after
                w.steerTo = u.Plan.transform.TransformPoint(leave.at + Vector3.forward * 1.2f); yield return Until(() => Underground.Now == null, 20f); w.steerTo = null; yield return new WaitForSeconds(1.2f);
            }
            else if (stood < 1.5f) wrong(" at " + when + " they never stood in its doorway (" + N(stood) + " s), so it was not tried;");
            else if (h != null && h.Threatened) wrong(" at " + when + " a beast was on them, so the hour was not tried;");
        }
    }
}
