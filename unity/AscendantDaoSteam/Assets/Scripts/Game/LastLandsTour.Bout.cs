// The bout with staves in the six lands that have a house one eats in (Bystanders.Bout.cs; -only bouts): a place for it is found, clear of the townsfolk's ways, not in the middle of a road and under
// the open sky, all five come, and a picture of each. The first is the restaurant in Cinderforge, where none was found before. With -noboutfarther it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BoutsPart() { More["bouts"] = t => t.BoutsRun(); }

        // the land, and before the house's door: east, north and height
        static readonly (string land, string house, Vector3 at)[] Bouts =
        {
            ("emberWastes", "the restaurant in Cinderforge", new Vector3(-6121.4f, 118.5f, 531.8f)), ("azureFoothills", "an inn on Cloudrest's avenue", new Vector3(203.8f, 42.5f, -8.4f)), ("redDust", "an inn in Red Dust City", new Vector3(-2409.7f, 34.4f, 1194.8f)),
            ("mirageSands", "a caravan yard", new Vector3(-7773.3f, 17f, 2391.4f)), ("willowmere", "the spirit kitchen", new Vector3(1831.4f, 7.5f, 1219.1f)), ("leviathanCoast", "the spirit kitchen", new Vector3(-9877.7f, 5f, -327.5f)),
        };

        /// <summary>Till it is so, looking another way every moment: nobody comes or goes while the camera has them in sight, and it may stand right before some of them.</summary>
        IEnumerator LookRound(System.Func<bool> so, float seconds)
        {
            var f = k.rig.follow; float was = f.yaw, end = Time.realtimeSinceStartup + seconds; for (int i = 1; !so() && Time.realtimeSinceStartup < end; i++) { yield return Until(so, 1.6f); if (!so()) f.yaw = was + 40f * i; } f.yaw = was; yield return null;
        }
        /// <summary>A place to take a picture of it from: as far off as asked or nearer, a little to the side if need be, with no wall between.</summary>
        static Vector3 EyeOn(Vector3 mid, float yaw, float far, float high)
        {
            foreach (float part in new[] { 1f, 0.8f, 0.65f, 0.5f }) foreach (float turn in new[] { 0f, 30f, -30f, 60f, -60f })
                { var eye = mid + Quaternion.Euler(0f, yaw + turn, 0f) * Vector3.forward * (far * part) + Vector3.up * Mathf.Max(1.5f, high * part); if (!Physics.Linecast(mid + Vector3.up * 1.2f, eye, Beings.Solid, QueryTriggerInteraction.Ignore) && !Physics.CheckSphere(eye, 0.45f, Beings.Solid, QueryTriggerInteraction.Ignore)) return eye; }
            return mid + Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * far + Vector3.up * high;
        }

        IEnumerator BoutsRun()
        {
            var a = Bystanders.Here; if (a == null) { Say(false, "bouts: there are no bystanders"); yield break; } Weather.Here.Hold("clear"); float wasHour = k.clock.hour;
            foreach (var one in Bouts)
            {
                string at = "bouts: " + one.land + ", " + one.house; k.clock.hour = 17f; a.only = "nothing"; yield return Put(one.at, 0f); yield return Until(() => Land.Of(one.land) != null, 60f); if (Land.Of(one.land) == null) { Say(false, at + ": the land did not come in"); continue; }
                a.only = "show"; yield return Until(() => a.Kind == "show" && a.Found, 15f); if (!a.Found) { Say(false, at + ": no place for it (the log says why)"); continue; }
                Say(true, at + ": a place " + Beings.Flat(a.Middle, one.at).ToString("0") + " m from the door, " + (-a.Middle.x).ToString("0") + " E, " + (-a.Middle.z).ToString("0") + " N"); Say(a.Apart >= 0.85f && !a.Middling, at + ": the nearest way of the townsfolk is " + a.Apart.ToString("0.0") + " m off" + (a.Middling ? ", and they pass on both sides" : "")); Say(!a.Roofed, at + ": under the open sky");
                var front = Quaternion.Euler(0f, a.Yaw, 0f) * Vector3.forward; yield return Put(a.Middle + front * 5f, a.Yaw); /* with their back to them */ k.rig.follow.yaw = a.Yaw; yield return LookRound(() => a.Many == a.Most, 40f); Say(a.Most > 0 && a.Many == a.Most, at + ": " + a.Many + " of " + a.Most + " have come"); if (a.Many == 0) continue;
                int was = a.Blows, off = 0; for (int i = 0; i < a.Most; i++) { var t = a.Body(i); Vector3 g; if (t == null || !Beings.Ground(t.position, 0.4f, 0.4f, false, out g) || Mathf.Abs(g.y - t.position.y) > 0.06f) off++; } Say(off == 0, at + ": " + off + " not on the ground");
                yield return From(EyeOn(a.Middle, a.Yaw, 8f, 3.2f), a.Middle + Vector3.up * 0.9f, "bout-" + one.land); yield return Until(() => a.Blows > was, 30f); Say(a.Blows > was, at + ": they fight");
            }
            a.only = null; k.clock.hour = wasHour;
        }
    }
}
