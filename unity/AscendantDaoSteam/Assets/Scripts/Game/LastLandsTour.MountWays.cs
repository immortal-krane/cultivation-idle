// The mount where nobody tried it (-only mountways -shots): called over a bridge, ridden over the same bridge, called at a mine's mouth,
// left standing on a slope, and ridden through snow for its prints.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MountWaysPart() { More["mountways"] = t => t.MountWaysRun(); }

        static bool Under(Vector3 p, out RaycastHit hit) { return Physics.Raycast(p + Vector3.up * 2.2f, Vector3.down, out hit, 6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); }
        /// <summary>Steered along these points for so long at the most; how far short of the last one they came.</summary>
        IEnumerator Along(Vector3[] way, bool run, float seconds, System.Action<float> left)
        {
            float end = Time.realtimeSinceStartup + seconds; w.steerRun = run; foreach (var p in way) while (Time.realtimeSinceStartup < end) { var d = p - w.transform.position; d.y = 0f; if (d.magnitude < 1.8f) break; w.steerTo = new Vector3(p.x, w.transform.position.y, p.z); k.rig.follow.yaw = Quaternion.LookRotation(d).eulerAngles.y; yield return null; }
            w.steerTo = null; w.steerRun = false; var o = way[way.Length - 1] - w.transform.position; o.y = 0f; left(o.magnitude);
        }
        /// <summary>Ground of the land itself that leans so many degrees, near a point.</summary>
        static bool Leaning(Vector3 near, float least, float most, out RaycastHit found)
        {
            for (float r = 6f; r <= 150f; r += 6f) for (int a = 0; a < 24; a++) if (Physics.Raycast(near + Quaternion.Euler(0f, a * 15f, 0f) * Vector3.forward * r + Vector3.up * 60f, Vector3.down, out found, 120f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && found.collider is TerrainCollider) { bool hot; float lean = Vector3.Angle(found.normal, Vector3.up); if (lean >= least && lean <= most && Waters.Over(found.point, out hot) < found.point.y - 0.3f) return true; }
            found = default(RaycastHit); return false;
        }

        IEnumerator MountWaysRun()
        {
            var m = Mount.Here; if (m == null) { said.Add("LOOK mountways: no mount on this save"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f; float short_ = 0f;
            // The bridge of the Millrace road in Willowmere, from one bank to the other.
            Vector3[] over = { EN(-1614.2f, 8f, -940.3f), EN(-1609.7f, 8f, -931.4f), EN(-1604.7f, 8f, -925.5f), EN(-1600.6f, 8f, -921.4f), EN(-1591.2f, 8f, -923.6f) }; float on = Quaternion.LookRotation(over[2] - over[0]).eulerAngles.y;
            var home = System.Array.Find(k.places, q => q.region == "willowmere" && !q.underground); if (home != null) yield return Put(home.at, home.facing); yield return Put(over[4], on + 180f); RaycastHit hit; if (m.Ridden) m.Leave(); yield return null;
            if (!Under(over[0], out hit)) Say(false, "mountways: no ground at the far bank"); else
            {
                m.transform.SetPositionAndRotation(hit.point, Quaternion.Euler(0f, on, 0f)); int fetched = m.Fetched; yield return new WaitForSeconds(0.8f); m.Call(); float low = 99f, end = Time.realtimeSinceStartup + 30f, wet = 0f; bool shot = false; k.rig.follow.yaw = on + 180f;
                while (m.Coming && Time.realtimeSinceStartup < end) { bool hot; low = Mathf.Min(low, m.transform.position.y); if (Waters.Over(m.transform.position, out hot) > m.transform.position.y + 0.3f) wet += Time.deltaTime; if (!shot && (m.transform.position - over[2]).magnitude < 5f) { shot = true; if (shots) ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-mountways-bridge-called.png")); } yield return null; }
                float off = Vector3.Distance(m.transform.position, w.transform.position); Say(off < 7f && !m.Coming, "mountways: called over the bridge it came to " + off.ToString("0.0") + " m, " + (m.Fetched > fetched ? "set down behind them" : "on its own feet") + ", in the water " + wet.ToString("0.0") + " s");
                m.transform.position = w.transform.position + Quaternion.Euler(0f, on + 90f, 0f) * Vector3.forward * 1.4f; yield return null; m.Ride(w); yield return Until(() => w.riding != null, 3f); yield return new WaitForSeconds(1.2f); var back = (Vector3[])over.Clone(); System.Array.Reverse(back);
                StartCoroutine(Along(back, false, 40f, f => short_ = f)); yield return new WaitForSeconds(2.2f); yield return Shot("mountways-bridge-ridden"); yield return Until(() => w.steerTo == null, 40f); Say(w.riding != null && short_ < 2.5f, "mountways: ridden back over the bridge, " + short_.ToString("0.0") + " m short of the other bank"); if (m.Ridden) m.Leave(); yield return new WaitForSeconds(1f);
            }
            // A mine's mouth: it comes to the mouth and no farther.
            var mine = System.Array.Find(k.places, q => q.underground && q.region == "azureFoothills"); Underground u = null; if (mine != null) { yield return Put(mine.at, mine.facing); u = Nearest(mine.centre); }
            if (u == null) said.Add("LOOK mountways: no mine to call it at"); else
            {
                yield return Before(u); m.transform.SetPositionAndRotation(u.transform.TransformPoint(new Vector3(3f, 0.1f, 18f)), Quaternion.identity); if (Under(m.transform.position, out hit)) m.transform.position = hit.point; yield return Put(u.transform.TransformPoint(new Vector3(0f, 0.3f, 3.2f)), u.transform.eulerAngles.y); m.Call(); yield return Until(() => !m.Coming, 26f); yield return new WaitForSeconds(1f);
                float inside = u.transform.InverseTransformPoint(m.transform.position).z; Say(!m.Coming && inside > -1f && Underground.Now == null, "mountways: called at a mine's mouth it stands " + inside.ToString("0.0") + " m before it, " + Vector3.Distance(m.transform.position, w.transform.position).ToString("0.0") + " m from them"); k.rig.follow.yaw = Beings.Yaw(m.transform.position - w.transform.position); yield return new WaitForSeconds(0.8f); yield return Shot("mountways-mouth");
            }
            // On a slope: called there, and left there.
            var seat = System.Array.Find(k.places, q => q.region == "frostpeak" && !q.underground); if (seat == null) { said.Add("LOOK mountways: no place in Frostpeak"); yield break; } yield return Put(seat.at, seat.facing);
            if (!Leaning(w.transform.position, 17f, 26f, out hit)) said.Add("LOOK mountways: no slope of 17 to 26 degrees near " + seat.title); else
            {
                yield return Put(hit.point + Vector3.up * 0.1f, 0f); m.transform.position = w.transform.position + hit.normal * 0.1f + Vector3.Cross(hit.normal, Vector3.forward).normalized * 6f; if (Under(m.transform.position, out hit)) m.transform.position = hit.point; m.Call(); yield return Until(() => !m.Coming, 20f); yield return new WaitForSeconds(2f); bool ground = Under(m.transform.position, out hit); float gap = ground ? m.transform.position.y - hit.point.y : 99f;
                Say(ground && Mathf.Abs(gap) < 0.12f, "mountways: on a slope of " + Vector3.Angle(hit.normal, Vector3.up).ToString("0") + " degrees it stands " + gap.ToString("0.00") + " m over the ground"); k.rig.follow.yaw = Beings.Yaw(m.transform.position - w.transform.position); yield return new WaitForSeconds(0.8f); yield return Shot("mountways-slope");
            }
            // Snow far from water: ten metres ridden, then looked back along them.
            Vector3 a, b; var snow = EN(3500f, 0f, 2400f); snow.y = w.world.CoarseHeight(snow.x, snow.z) + 1f; yield return Put(snow, 0f); if (!GaitTour.Level(w.transform.position, 12f, out a, out b)) { a = w.transform.position; b = a + Vector3.forward * 12f; }
            yield return Put(a + Vector3.up * 0.1f, Quaternion.LookRotation(b - a).eulerAngles.y); m.transform.position = w.transform.position + Vector3.Cross(Vector3.up, (b - a).normalized) * 1.4f; yield return null; m.Ride(w); yield return Until(() => w.riding != null, 3f); yield return new WaitForSeconds(1f); yield return Along(new[] { b }, false, 14f, f => short_ = f);
            k.rig.follow.yaw = Beings.Yaw(a - b); k.rig.follow.pitch = 30f; yield return new WaitForSeconds(1f); said.Add("LOOK mountways: ridden " + (Vector3.Distance(a, w.transform.position)).ToString("0") + " m through snow; its prints are in mountways-snow"); yield return Shot("mountways-snow"); if (m.Ridden) m.Leave(); yield return new WaitForSeconds(0.8f);
        }
    }
}
