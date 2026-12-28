// The pearl divers at work by their house (Divers.cs): two in the water, one on the deck, down to the bed and up for breath, none at night. With -nodivers it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DiversPart() { More["divers"] = t => t.DiversRun(); }

        IEnumerator DiversRun()
        {
            var a = Divers.Here; if (a == null) { Say(false, "divers: there are none"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 9f; var door = a.HouseAt();
            yield return Put(door + new Vector3(0f, 0f, 9f), 0f); yield return Until(() => a.Many == 2, 25f); Say(a.Many == 2 && a.OnDeck, "divers: " + a.Many + " in the water, " + (a.OnDeck ? "one" : "nobody") + " on the deck"); if (a.Many == 0) yield break;
            // From the deck, down onto them.
            k.rig.follow.yaw = Beings.Yaw(a.Off - w.transform.position); k.rig.follow.pitch = 24f; float low = 99f, high = -99f, end = Time.realtimeSinceStartup + 80f; int was = a.Dives; float turns = 0f, faced = 999f; bool up = false, over = false, down = false;
            while (Time.realtimeSinceStartup < end) { var t = a.Body(0); if (t == null) break; float chest = t.TransformPoint(0f, 1.15f, 0f).y - a.Level; low = Mathf.Min(low, chest); high = Mathf.Max(high, chest); if (t.up.y > 0.95f) { if (faced < 900f) turns = Mathf.Max(turns, Mathf.Abs(Mathf.DeltaAngle(faced, t.eulerAngles.y)) - 90f * Time.deltaTime); faced = t.eulerAngles.y; } else faced = 999f; if (!up && chest > -0.5f) { up = true; yield return Shot("divers-breath"); } if (!over && t.up.y < 0.2f && chest > -1.2f) { over = true; yield return Shot("divers-over"); } if (!down && over && chest < -1.2f) { down = true; yield return Shot("divers-below"); } yield return null; }
            Say(turns < 2f, "divers: upright, they turn slowly: at the most " + turns.ToString("0.0") + " degrees too far in one frame"); Say(a.Dives - was >= 2 && low < -1.2f && high > -0.6f && high < 0.2f, "divers: " + (a.Dives - was) + " dives in eighty seconds, from " + (-high).ToString("0.0") + " to " + (-low).ToString("0.0") + " m under"); yield return Cost("divers", no => a.none = no, a.Middle + Vector3.up * 9f, a.Off);
            k.clock.hour = 23f; yield return Put(door + new Vector3(0f, 0f, 70f), 0f); yield return new WaitForSeconds(6f); Say(a.Many == 0, "divers: " + a.Many + " at eleven at night");
        }
    }
}
