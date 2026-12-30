// Six small faults found by reading (prep/reviews/movement.md), each made to happen here and looked at. Part of `-savecheck moves`.
// Before their mends the lines marked (mend) say FAIL.
using System;
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class MoveTour
    {
        IEnumerator Mends() { yield return Stick(); yield return Pool(); yield return Unseen(); yield return Dark(); }

        /// <summary>The right stick held full over, at three speeds of picture: the view turns as fast at each.</summary>
        IEnumerator Stick()
        {
            yield return Stand(); int sync = QualitySettings.vSyncCount, cap = Application.targetFrameRate; QualitySettings.vSyncCount = 0; var pad = InputSystem.AddDevice<Gamepad>(); string each = ""; float least = 9999f, most = 0f; eye.handsOff = false;
            foreach (int rate in new[] { 30, 60, 120 })
            {
                Application.targetFrameRate = rate; InputSystem.QueueStateEvent(pad, new GamepadState { rightStick = Vector2.right }); yield return new WaitForSecondsRealtime(0.4f);
                float at = eye.yaw, began = Time.unscaledTime; int frames = Time.frameCount; yield return new WaitForSecondsRealtime(1.5f); float took = Time.unscaledTime - began, turned = (eye.yaw - at) / took / Mathf.Max(0.01f, eye.sensitivity);
                least = Mathf.Min(least, turned); most = Mathf.Max(most, turned); each += (each == "" ? "" : ", ") + N(turned, "0") + " at " + N((Time.frameCount - frames) / took, "0");
            }
            InputSystem.QueueStateEvent(pad, new GamepadState()); yield return null; yield return null; InputSystem.RemoveDevice(pad); eye.handsOff = true; QualitySettings.vSyncCount = sync; Application.targetFrameRate = cap;
            Say(least > 118f && most < 146f, "(mend) a stick held over turns the view as fast on any PC, degrees a second at pictures a second: " + each); yield return Stand();
        }

        /// <summary>Water laid over the level way, so deep at its beginning.</summary>
        Waters Flood(float deep)
        {
            var go = new GameObject("Check water"); go.SetActive(false); var w2 = go.AddComponent<Waters>(); w2.corner = new Vector2(from.x - 128f, from.z - 128f); w2.level = new ushort[Waters.N * Waters.N];
            for (int i = 0; i < w2.level.Length; i++) w2.level[i] = Waters.Code(from.y + deep); go.SetActive(true); return w2;
        }

        IEnumerator Pool()
        {
            // Deeper than the chest, as one stands who got off a mount there.
            yield return Stand(); var pool = Flood(1.35f); var at = w.transform.position; Press(Key.W); yield return new WaitForSeconds(1.5f); float one = Flat(w.transform.position - at); Press(); yield return new WaitForSeconds(0.3f);
            at = w.transform.position; eye.yaw = yaw + 180f; Press(Key.W); yield return new WaitForSeconds(1.5f); float other = Flat(w.transform.position - at); Press(); Destroy(pool.gameObject);
            Say(Mathf.Max(one, other) > 1.5f, "(mend) in water deeper than the chest, on a level bed, they can walk: " + N(one, "0.0") + " m one way, " + N(other, "0.0") + " back");
            // The flying key twice, quickly, in the shallows.
            yield return Stand(); pool = Flood(0.9f); yield return null; w.Fly(); yield return new WaitForSeconds(0.1f); w.Fly(); yield return new WaitForSeconds(1f); bool still = w.Flying; if (w.Flying) w.Teleport(from + Vector3.up * 0.05f, yaw); Destroy(pool.gameObject);
            Say(!still, "(mend) F twice in shallow water: " + (still ? "STILL FLYING on the bed" : "they stand")); yield return Stand();
            w.Fly(); yield return new WaitForSeconds(0.8f); bool up = w.Flying && w.transform.position.y > from.y + 0.8f; w.Fly(); yield return Until(() => !w.Flying, 8f); Say(up && !w.Flying, "F once still lifts them, and again sets them down"); yield return Stand();
        }

        IEnumerator Unseen()
        {
            var m = k.rig.mount; if (m == null) { Look("there is no mount here: getting off out of sight was not tried"); yield break; }
            yield return Stand(); var way = Quaternion.Euler(0, yaw, 0) * Vector3.forward; m.Beside(w.transform.position, yaw); yield return null; m.Ride(w); yield return new WaitForSeconds(0.8f);
            var wall = Slab(w.transform.position - way * 1.05f + Vector3.up * 2f, new Vector3(8f, 10f, 0.3f), Quaternion.Euler(0, yaw, 0)); Func<bool> gone = () => { foreach (var r in m.GetComponentsInChildren<Renderer>(true)) if (r.forceRenderingOff) return true; return false; };
            yield return Until(gone, 3f); bool hid = gone(); if (w.riding != null) w.riding.Leave(); yield return null; Destroy(wall); yield return new WaitForSeconds(3f); bool lost = gone();
            if (!hid) Look("the view did not come close enough to hide the mount: getting off out of sight was not tried"); else Say(!lost, "(mend) got off while the view was too close to show it, the mount is " + (lost ? "STILL UNSEEN" : "seen again"));
            foreach (var r in m.GetComponentsInChildren<Renderer>(true)) r.forceRenderingOff = false; yield return Stand();
        }

        IEnumerator Dark()
        {
            var m = k.rig.mount; if (m == null) yield break;
            yield return Stand(); m.Beside(w.transform.position, yaw); yield return null; StartCoroutine(Curtain.Draw(1f, 0.6f)); yield return null; yield return Use(); yield return new WaitForSeconds(0.2f); bool rode = w.riding != null; if (rode) { w.riding.Leave(); yield return new WaitForSeconds(0.6f); }
            yield return Curtain.Draw(0f, 0.2f); Say(!rode, "(mend) the use key while the picture goes dark " + (rode ? "MOUNTS" : "does nothing"));
            yield return Stand(); m.Beside(w.transform.position, yaw); yield return null; yield return Use(); yield return new WaitForSeconds(0.6f); rode = w.riding != null; if (rode) { w.riding.Leave(); yield return new WaitForSeconds(0.8f); } Say(rode, "and mounts again once it is light"); yield return Stand();
        }
    }
}
