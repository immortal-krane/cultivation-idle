// Goes on foot into the caves that -savecheck under leaves out, because they are no place with a name of their own (-only sidecaves -shots): the cave behind the great
// fall, the cellar under the silent mill, the cold furnace, the cells under the discipline house, the round room under the Circle (after its find has been met). Each: walked at from before its mouth, taken in, its floor, its echo, its frame times, the camera, and out.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SideCavesPart() { More["sidecaves"] = t => t.SideCavesRun(); }

        sealed class SideCave { public string land, room, name, find; public Vector2 at, from; } // east and north as the map says them; the world lies turned about
        static readonly SideCave[] sideCaves =
        {
            new SideCave { land = "azureFoothills", room = "cavernFall", name = "the cave behind the fall", at = new Vector2(709f, 664f), from = new Vector2(698f, 652f) },
            new SideCave { land = "willowmere", room = "cavernMillCellar", name = "the cellar of the silent mill", at = new Vector2(-1616f, -993f), from = new Vector2(-1611f, -996f) },
            new SideCave { land = "emberWastes", room = "cavernColdFurnace", name = "the cold furnace", at = new Vector2(6185f, -779f), from = new Vector2(6185f, -785f) },
            new SideCave { land = "redDust", room = "cavernCells", name = "the cells under the discipline house", at = new Vector2(2537f, -1071f), from = new Vector2(2541f, -1077f) },
            new SideCave { land = "soulValley", room = "cavernCircle", name = "the round room under the Circle", find = "soulStones", at = new Vector2(-2791f, 2166f), from = new Vector2(-2793f, 2156f) }
        };

        static Underground SideCaveMouth(SideCave c) { return Underground.All.FirstOrDefault(u => u != null && u.room.EndsWith(c.room, StringComparison.Ordinal) && new Vector2(u.transform.position.x + c.at.x, u.transform.position.z + c.at.y).magnitude < 15f); }

        /// <summary>What opens only after a find: before it nothing may stand there, then the find is met as a player meets it, at its own spot and with the use key (as CavernTour.Root does it).</summary>
        IEnumerator SideCaveFind(SideCave c, string head)
        {
            bool back = false, met = false; string why = ""; Action ask = () => { back = false; k.Engine.Beside("secret", c.find, v => { back = true; met = v != null && Hunts.B(v, "done"); why = v != null && v["under"] != null ? v["under"].AsString() : ""; }); };
            ask(); yield return Until(() => back, 10f); if (!back) { Say(false, head + ": the engine says nothing of its find"); yield break; }
            if (met) { said.Add("LOOK " + head + ": its find was met on an earlier day"); yield break; }
            yield return new WaitForSeconds(2f); Say(SideCaveMouth(c) == null, head + ": before its find " + (SideCaveMouth(c) == null ? "no way in is there" : "a way in stands open")); yield return Shot("sidecaves-" + c.room + "-before");
            var here = Land.Of(c.land); var s = here != null && here.sites != null ? here.sites.Find(c.find) : null; if (s == null) { Say(false, head + ": its find has no place"); yield break; }
            yield return Put(s.stand, s.yaw);
            for (int i = 0; i < 4 && !met; i++) { yield return Until(() => Folk.Here.Says && Folk.Here.Near_ == "secret|" + c.find, 4f); if (Folk.Here.Near_ == "secret|" + c.find && !Stories.Before()) Folk.Press(); yield return new WaitForSeconds(1.5f); ask(); yield return Until(() => back, 5f); }
            Say(met, head + ": its find " + (met ? "is met" : "cannot be met (asked: " + Folk.Here.Near_ + "; the engine: " + why + ")")); k.Hud.CloseAll();
        }

        IEnumerator SideCavesRun()
        {
            float wasHour = k.clock.hour; bool wasRunning = k.clock.running; k.clock.running = false; k.clock.hour = 10f; int went = 0;
            foreach (var c in sideCaves)
            {
                string head = "sidecaves: " + c.name; k.Hud.CloseAll(); var gate = k.Spot(c.land, SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK " + head + ": this build has no such land"); continue; }
                yield return Put(gate.at, gate.facing); var near = new Vector3(-c.from.x, 0f, -c.from.y); if (w.world != null) near.y = w.world.CoarseHeight(near.x, near.z); // as the road check stands at a point without a height
                yield return Put(near, 0f); if (c.find != null) { yield return SideCaveFind(c, head); yield return Put(near, 0f); } yield return Until(() => SideCaveMouth(c) != null, 60f);
                var u = SideCaveMouth(c); if (u == null) { Say(false, head + ": no way in stands at " + c.at.x + " E, " + c.at.y + " N"); continue; }
                float yaw = u.transform.eulerAngles.y + 180f; w.Teleport(u.transform.TransformPoint(new Vector3(0f, 0.3f, Mathf.Max(2.5f, u.entry.max.z + 1.5f))), yaw); k.rig.follow.yaw = yaw; yield return Until(() => u == null || u.Loaded, 20f);
                if (u == null || !u.Loaded) { Say(false, head + ": its inside does not come"); continue; }
                yield return new WaitForSeconds(1.5f); yield return Shot("sidecaves-" + c.room + "-mouth");
                w.enabled = true; w.steerTo = u.transform.TransformPoint(new Vector3(u.entry.center.x, 0f, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, 30f); w.steerTo = null; yield return new WaitForSeconds(1.5f);
                if (Underground.Now != u) { Say(false, head + ": walked to " + u.transform.InverseTransformPoint(w.transform.position).ToString("0.0") + " of its mouth, and was not taken in"); continue; }
                Say(k.rig.follow.indoors, head + ": one walks in, and the camera knows that it is under the ground"); int n = 0; float least = 99f, most = 0f; string floors = ""; var ms = new List<float>();
                foreach (var place in u.Plan.places)
                {
                    if (place.act == "leave") continue; var at = u.Plan.transform.TransformPoint(place.at); float face = Quaternion.LookRotation(u.Plan.transform.TransformDirection(place.facing)).eulerAngles.y;
                    w.Teleport(at + Vector3.up * 0.2f, face); k.rig.follow.yaw = face; yield return new WaitForSeconds(1.2f); if (Mathf.Abs(w.transform.position.y - at.y) > 0.7f) floors += " " + place.act + " " + place.look + ";";
                    for (float end = Time.realtimeSinceStartup + 1f; Time.realtimeSinceStartup < end;) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); }
                    var rings = Echoes.Here; if (rings != null && rings.Rings >= 0.2f) { least = Mathf.Min(least, rings.Seconds); most = Mathf.Max(most, rings.Seconds); }
                    yield return Shot("sidecaves-" + c.room + "-" + n + "-" + place.act); n++;
                }
                if (ms.Count == 0) { Say(false, head + ": it has no place to stand at"); continue; }
                ms.Sort(); Say(floors == "", head + ": a floor under each of its " + n + " places" + (floors == "" ? "" : ", but not at" + floors)); Say(most > 0f, head + ": it rings" + (most > 0f ? ", " + least.ToString("0.0") + " to " + most.ToString("0.0") + " s" : " nowhere"));
                said.Add("LOOK " + head + ": a frame below " + ms[ms.Count / 2].ToString("0.0") + " ms, the longest " + ms[ms.Count - 1].ToString("0.0"));
                RoomPlan.Place inn = default(RoomPlan.Place), outt = default(RoomPlan.Place); foreach (var p in u.Plan.places) { if (p.act == "arrive") inn = p; if (p.act == "leave") outt = p; }
                w.Teleport(u.Plan.transform.TransformPoint(inn.at) + Vector3.up * 0.2f, 0f); yield return new WaitForSeconds(0.6f); w.steerTo = u.Plan.transform.TransformPoint(outt.at + Vector3.forward * 1.2f); yield return Until(() => Underground.Now == null, 40f); w.steerTo = null; yield return new WaitForSeconds(1.5f);
                bool free = Underground.Now == null; float off = Vector3.Distance(w.transform.position, u.Mouth); Say(free && off < 2.5f, head + ": " + (free ? "one walks out again, " + off.ToString("0.0") + " m from where one should stand" : "one cannot walk out")); yield return Shot("sidecaves-" + c.room + "-out"); went++;
            }
            Say(went == sideCaves.Length, "sidecaves: " + went + " of " + sideCaves.Length + " gone into and come out of"); k.clock.hour = wasHour; k.clock.running = wasRunning;
        }
    }
}
