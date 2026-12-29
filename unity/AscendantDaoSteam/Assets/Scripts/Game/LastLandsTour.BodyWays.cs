// The body where nobody tried it (-only bodyways -shots): turning on the spot and at a run, standing across and along a slope, sliding along a
// steep bank, and the look at a stair, a porch and a trunk. Numbers for what can be measured; the rest are pictures to judge.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BodyWaysPart() { More["bodyways"] = t => t.BodyWaysRun(); }

        IEnumerator BodyWaysRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "bodyways: no arrival"); yield break; } yield return Put(gate.at, gate.facing);
            Vector3 from, to; if (!GaitTour.Level(w.transform.position, 14f, out from, out to)) { Say(false, "bodyways: no level way near the gate"); yield break; } var way = (to - from).normalized; float yaw = Quaternion.LookRotation(way).eulerAngles.y;
            // On the spot: asked to go the other way, how far do they swing out, and how long until they go there?
            yield return Put(from + way * 6f + Vector3.up * 0.05f, yaw); var at = w.transform.position; w.steerTo = at - way * 5f; float began = Time.time, faced = -1f, out_ = 0f; var side = Vector3.Cross(Vector3.up, way);
            while (Time.time - began < 2f) { yield return null; var d = w.transform.position - at; out_ = Mathf.Max(out_, Mathf.Abs(Vector3.Dot(d, side))); if (faced < 0f && Mathf.Abs(Mathf.DeltaAngle(w.transform.eulerAngles.y, yaw + 180f)) < 12f) faced = Time.time - began; } w.steerTo = null;
            Say(faced >= 0f && faced < 0.8f && out_ < 0.7f, "bodyways: turned right about in " + faced.ToString("0.00") + " s, " + out_.ToString("0.00") + " m out of the line");
            // At a run, to and fro three times: they never go anywhere but where they are led.
            yield return Put(from + Vector3.up * 0.05f, yaw); w.steerRun = true; float astray = 0f, slow = 0f; for (int i = 0; i < 6; i++) { var end = i % 2 == 0 ? from + way * 9f : from + way * 1f; w.steerTo = end; float t = Time.time; yield return Until(() => { var d = w.transform.position - end; d.y = 0f; return d.magnitude < 0.8f; }, 5f); slow = Mathf.Max(slow, Time.time - t); astray = Mathf.Max(astray, Mathf.Abs(Vector3.Dot(w.transform.position - from, side))); if (i == 2) yield return Shot("bodyways-turn-run"); }
            w.steerTo = null; w.steerRun = false; Say(astray < 1.2f && slow < 4f, "bodyways: six turns at a run, " + astray.ToString("0.0") + " m astray at the most, the slowest length " + slow.ToString("0.0") + " s"); yield return new WaitForSeconds(0.6f);
            // On a slope: both feet near the ground, standing across it and up it.
            RaycastHit hit; if (!Leaning(w.transform.position, 18f, 28f, out hit)) said.Add("LOOK bodyways: no slope of 18 to 28 degrees near the gate"); else
            {
                float up = Quaternion.LookRotation(Vector3.ProjectOnPlane(-hit.normal, Vector3.up)).eulerAngles.y; var spot = hit.point; var land = hit.collider; float lean = Vector3.Angle(hit.normal, Vector3.up); var toes = new[] { Figure.Find(w.figure.transform, "LeftToeBase"), Figure.Find(w.figure.transform, "RightToeBase") };
                foreach (var turn in new[] { ("across", 90f), ("up", 0f) })
                {
                    yield return Put(spot + Vector3.up * 0.1f, up + turn.Item2); var began2 = w.transform.position; yield return new WaitForSeconds(1.5f); float slid = Vector3.Distance(began2, w.transform.position), high = -9f, low = 9f; foreach (var toe in toes) if (toe != null && land.Raycast(new Ray(toe.position + Vector3.up * 2f, Vector3.down), out hit, 6f)) { high = Mathf.Max(high, toe.position.y - hit.point.y); low = Mathf.Min(low, toe.position.y - hit.point.y); }
                    Say(slid < 0.05f, "bodyways: standing " + turn.Item1 + " a slope of " + lean.ToString("0") + " degrees they slide " + slid.ToString("0.00") + " m"); said.Add("LOOK bodyways: " + turn.Item1 + " the slope their toes are " + low.ToString("0.00") + " and " + high.ToString("0.00") + " m over the ground"); k.rig.follow.yaw = up + 90f; k.rig.follow.pitch = 6f; yield return new WaitForSeconds(0.8f); yield return Shot("bodyways-slope-" + turn.Item1);
                }
            }
            // Slantwise against a bank too steep to climb: they go along it and are not held.
            if (!Leaning(w.transform.position, 52f, 75f, out hit)) said.Add("LOOK bodyways: no steep bank near by"); else
            {
                var into = Vector3.ProjectOnPlane(-hit.normal, Vector3.up).normalized; var foot = hit.point - into * 3f; RaycastHit g; if (Under(foot, out g)) foot = g.point; yield return Put(foot + Vector3.up * 0.2f, Quaternion.LookRotation(into).eulerAngles.y); at = w.transform.position; var slant = Quaternion.Euler(0f, 55f, 0f) * into; float t = Time.time; float still = 0f; var last = at;
                while (Time.time - t < 4f) { w.steerTo = w.transform.position + slant * 6f; yield return null; if ((w.transform.position - last).magnitude < 0.2f * Time.deltaTime) still += Time.deltaTime; last = w.transform.position; } w.steerTo = null; Say(still < 1.5f, "bodyways: slantwise along a steep bank they went " + Vector3.Distance(at, w.transform.position).ToString("0.0") + " m in 4 s and were held for " + still.ToString("0.0") + " s"); yield return Shot("bodyways-bank");
            }
        }
    }
}
