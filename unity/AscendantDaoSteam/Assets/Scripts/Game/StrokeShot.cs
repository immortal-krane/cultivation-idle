// For the checks: one picture of a pair of hands at work at the moment the stroke lands, from beside them (ActsTour.cs, CavernTour.cs).
// The game's own camera hangs behind the cultivator, whose back then hides what their hands do.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    internal static class StrokeShot
    {
        internal static IEnumerator Take(Rig rig, HandWork hands, string file)
        {
            var follow = rig.follow; var w = rig.walker; if (follow == null || !follow.enabled || !hands.On) yield break;
            var chest = w.transform.position + Vector3.up * 1.15f; var best = w.transform.right; float room = 0f;
            foreach (float side in new[] { 80f, -80f, 115f, -115f, 50f, -50f }) { var way = Quaternion.Euler(-12f, w.transform.eulerAngles.y + side, 0f) * Vector3.forward; float free = FollowCamera.Clear(chest, way, 2.6f, w.transform); if (free > room + 0.2f) { room = free; best = way; } }
            follow.enabled = false; var eye = follow.transform; eye.position = chest + best * Mathf.Max(0.8f, room); eye.rotation = Quaternion.LookRotation(chest + w.transform.forward * 0.4f - eye.position);
            float end = Time.realtimeSinceStartup + 12f; while (hands.On && !(hands.stroke.live && hands.stroke.t < hands.stroke.hit - 0.05f) && Time.realtimeSinceStartup < end) yield return null; // the beginning of one
            while (hands.On && hands.stroke.live && hands.stroke.t < hands.stroke.hit - 0.02f && Time.realtimeSinceStartup < end) yield return null;
            ScreenCapture.CaptureScreenshot(file); yield return new WaitForSecondsRealtime(0.3f); follow.enabled = true;
        }
    }
}
