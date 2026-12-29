// The sword where nobody looked (-only swordways -shots): coming down on sand, snow, a marsh's bank and stone, a turn along a cliff, and how
// fast one still is over a town's roofs. The landing is counted; how each ground answers is for whoever judges the pictures.
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void SwordWaysPart() { More["swordways"] = t => t.SwordWaysRun(); }

        static void Held(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }

        IEnumerator SwordWaysRun()
        {
            var sword = w.GetComponent<SwordFlight>(); if (sword == null) { Say(false, "swordways: nobody flies here"); yield break; } Keys(); k.Hud.CloseAll(); Weather.Here.Hold("clear"); k.clock.hour = 10f; k.rig.follow.handsOff = true;
            foreach (var g in new[] { ("sand", EN(5000f, 0f, -2900f)), ("snow", EN(3500f, 0f, 2400f)), ("marsh", EN(-1525f, 0f, -2512f)), ("stone", EN(7985f, 0f, 1010f)) })
            {
                var at = g.Item2; at.y = w.world.CoarseHeight(at.x, at.z) + 1f; yield return Put(at, 0f); at = w.transform.position; int puffs = sword.Puffs, downs = w.Touchdowns; w.Teleport(at + Vector3.up * 9f, 0f); w.Fly(); w.Fly(); yield return Until(() => !w.Flying, 14f); yield return new WaitForSeconds(0.12f); yield return Shot("swordways-" + g.Item1);
                Say(!w.Flying && w.Touchdowns == downs + 1 && sword.Puffs == puffs + 1, "swordways: on " + g.Item1 + " they come down once and the ground answers " + (sword.Puffs - puffs) + " time(s)"); yield return new WaitForSeconds(1f);
            }
            // Along Cloudpiercer's cliff: a turn held for three seconds, a picture each.
            var cliff = EN(7978f, 0f, 2862f); cliff.y = w.world.CoarseHeight(cliff.x, cliff.z) + 1f; yield return Put(cliff, 84f); w.Fly(); Held(Key.Space); yield return Until(() => w.transform.position.y > cliff.y + 45f, 15f); Held(Key.W, Key.LeftShift); yield return new WaitForSeconds(2.5f); float was = w.transform.eulerAngles.y, lean = 0f;
            for (int i = 0; i < 3; i++) { for (float end = Time.time + 0.9f; Time.time < end;) { k.rig.follow.yaw += 45f * Time.deltaTime; if (w.figure != null) lean = Mathf.Max(lean, Mathf.Abs(Mathf.DeltaAngle(0f, w.figure.transform.eulerAngles.z))); yield return null; } if (shots) ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-swordways-bank-" + i + ".png")); }
            Say(w.Flying, "swordways: a turn of " + Mathf.Abs(Mathf.DeltaAngle(was, w.transform.eulerAngles.y)).ToString("0") + " degrees along the cliff at " + w.Flight.magnitude.ToString("0") + " m/s, leaning up to " + lean.ToString("0") + " degrees"); Held(); if (w.Flying) w.Fly(); yield return Until(() => !w.Flying, 25f);
            // Towards Maplecrown from outside its wall, keys held all the way: how fast over the wall and over its middle.
            var out_ = EN(2320f, 0f, -1640f); out_.y = w.world.CoarseHeight(out_.x, out_.z) + 1f; yield return Put(out_, 180f + 180f); w.Fly(); Held(Key.Space); yield return Until(() => w.transform.position.y > out_.y + 40f, 15f); k.rig.follow.yaw = Beings.Yaw(EN(2320f, 0f, -1152f) - w.transform.position); Held(Key.W, Key.LeftShift); float gate = 0f, middle_ = 0f, till = Time.realtimeSinceStartup + 50f;
            while (Time.realtimeSinceStartup < till && w.Flying) { var d = EN(2320f, 0f, -1152f) - w.transform.position; d.y = 0f; if (gate == 0f && d.magnitude < 255f) { gate = w.Flight.magnitude; if (shots) ScreenCapture.CaptureScreenshot(System.IO.Path.Combine(dir, "lastlands-swordways-town.png")); } if (d.magnitude < 20f) { middle_ = w.Flight.magnitude; break; } yield return null; } Held();
            Say(gate > 0f && middle_ > 0f, "swordways: over the city's wall at " + gate.ToString("0") + " m/s and over its middle at " + middle_.ToString("0") + " m/s, the keys held"); if (w.Flying) w.Fly(); yield return Until(() => !w.Flying, 25f); k.rig.follow.handsOff = false;
        }
    }
}
