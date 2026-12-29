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
            var a = Divers.Here; if (a == null) { Say(false, "divers: there are none"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 9f; var door = a.HouseAt(); door.y = Divers.Deck;
            yield return Put(door + new Vector3(0f, 0f, 7f), 0f); if (Low(w.transform.position - door).magnitude > 11f) { Say(false, "divers: the check could not stand on the deck"); yield break; } yield return Until(() => a.Many == 2, 25f); Say(a.Many == 2 && a.OnDeck, "divers: " + a.Many + " in the water, " + (a.OnDeck ? "one" : "nobody") + " on the deck"); if (a.Many == 0) yield break;
            // From the deck, down onto them: by the gap in the rail on their side, beside the one who waits there.
            var out_ = Low(a.Off - door).normalized; yield return Put(door + out_ * 6.8f + new Vector3(out_.z, 0f, -out_.x) * 1.4f, Beings.Yaw(out_)); yield return Until(() => a.Many == 2, 15f);
            k.rig.follow.yaw = Beings.Yaw(a.Off - w.transform.position); k.rig.follow.pitch = 24f; float low = 99f, high = -99f, end = Time.realtimeSinceStartup + 80f; int was = a.Dives; float turns = 0f, faced = 999f; bool up = false, over = false, down = false;
            // A picture takes half a second, in which they turn on: what was seen before it does not count as the frame before.
            while (Time.realtimeSinceStartup < end) { var t = a.Body(0); if (t == null) break; float chest = t.TransformPoint(0f, 1.15f, 0f).y - a.Level; low = Mathf.Min(low, chest); high = Mathf.Max(high, chest); if (t.up.y > 0.95f) { if (faced < 900f) turns = Mathf.Max(turns, Mathf.Abs(Mathf.DeltaAngle(faced, t.eulerAngles.y)) - 90f * Time.deltaTime); faced = t.eulerAngles.y; } else faced = 999f; if (!up && chest > -0.5f) { up = true; yield return Shot("divers-breath"); faced = 999f; } if (!over && t.up.y < 0.2f && chest > -1.2f) { over = true; yield return Shot("divers-over"); faced = 999f; } if (!down && over && chest < -1.2f) { down = true; yield return Shot("divers-below"); faced = 999f; } yield return null; }
            Say(turns < 2f, "divers: upright, they turn slowly: at the most " + turns.ToString("0.0") + " degrees too far in one frame"); Say(a.Dives - was >= 2 && low < -1.2f && high > -0.6f && high < 0.2f, "divers: " + (a.Dives - was) + " dives in eighty seconds, from " + (-high).ToString("0.0") + " to " + (-low).ToString("0.0") + " m under"); yield return Cost("divers", no => a.none = no, new Vector3(door.x, a.Level + 9f, door.z), a.Off);
            k.clock.hour = 23f; yield return Put(door - out_ * 7f, Beings.Yaw(-out_)); yield return Until(() => a.Many == 0, 40f); Say(a.Many == 0, "divers: " + a.Many + " at eleven at night"); // they go when nobody looks
        }
    }
}
