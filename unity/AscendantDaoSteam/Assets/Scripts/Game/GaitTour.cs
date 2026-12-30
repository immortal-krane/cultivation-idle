// How the cultivator moves, in numbers and in strips of pictures, in the packaged game:
//
//   AscendantDao.exe -savecheck gaits -testcultivator -account <dir> -out <dir> [-shots]
//
// savecheck-gaits.txt: PASS or FAIL for the man and the woman: how far a planted foot slides over the ground in the walk
// and the run, which clip plays while they fall, land, speak and rest after a cut, and that the knees give on the flying sword.
// With -shots, gaits-<who>-<what>-<n>.png: seen from the side, eight in each strip, the world slowed so that none is missed.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed class GaitTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir, who; bool shots; readonly List<string> said = new List<string>();

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + who + ": " + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }

        /// <summary>Eight pictures over so many seconds of the game, which runs slowly meanwhile.</summary>
        IEnumerator Strip(string what, float seconds)
        {
            if (!shots) yield break;
            Time.timeScale = 0.1f;
            for (int i = 0; i < 8; i++) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "gaits-" + who + "-" + what + "-" + i + ".png")); yield return new WaitForSeconds(seconds / 8f); }
            Time.timeScale = 1f;
        }

        static bool Ground(Vector3 p, out Vector3 on)
        {
            RaycastHit hit; bool got = Physics.Raycast(p + Vector3.up * 1.5f, Vector3.down, out hit, 4f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); on = hit.point; return got && hit.normal.y > 0.99f;
        }

        /// <summary>A level way of so many metres with nothing in it, as near as there is one.</summary>
        internal static bool Level(Vector3 near, float far, out Vector3 from, out Vector3 to)
        {
            for (float r = 0f; r <= 90f; r += 6f)
                for (int a = 0; a < (r == 0f ? 1 : 12); a++)
                {
                    if (!Ground(near + Quaternion.Euler(0, a * 30f, 0) * Vector3.forward * r, out from)) continue;
                    for (int h = 0; h < 24; h++)
                    {
                        var way = Quaternion.Euler(0, h * 15f, 0) * Vector3.forward; var last = from; bool good = true;
                        for (float d = 0.5f; d <= far && good; d += 0.5f)
                        {
                            Vector3 on; good = Ground(new Vector3(from.x, last.y, from.z) + way * d, out on) && Mathf.Abs(on.y - last.y) < 0.03f && !Physics.CheckCapsule(on + Vector3.up * 0.6f, on + Vector3.up * 1.6f, 0.45f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); last = on;
                        }
                        if (good) { to = last; return true; }
                    }
                }
            from = to = near; return false;
        }

        /// <summary>Metres a second that the ball of a foot moves over the ground while it is down.</summary>
        IEnumerator Gait(Vector3 from, Vector3 to, bool run, float most)
        {
            string what = run ? "run" : "walk"; float yaw = Quaternion.LookRotation(to - from).eulerAngles.y; w.Teleport(from + Vector3.up * 0.05f, yaw); k.rig.follow.yaw = yaw + 90f; yield return new WaitForSeconds(0.4f);
            var toes = new[] { Figure.Find(w.figure.transform, "LeftToeBase"), Figure.Find(w.figure.transform, "RightToeBase") };
            w.steerTo = to; w.steerRun = run; yield return new WaitForSeconds(0.7f);
            var seen = new List<Vector4>[] { new List<Vector4>(), new List<Vector4>() }; float end = Time.time + (run ? 2.4f : 5f), began = Time.time; var start = w.transform.position; bool right = true;
            var late = new WaitForEndOfFrame();
            while (Time.time < end)
            {
                yield return late; right &= w.figure.TargetClip == (run ? "Run" : "Walk");
                for (int i = 0; i < 2; i++) { var p = toes[i].position; seen[i].Add(new Vector4(p.x, p.y - w.transform.position.y, p.z, Time.time)); }
            }
            float speed = new Vector2(w.transform.position.x - start.x, w.transform.position.z - start.z).magnitude / Mathf.Max(0.01f, Time.time - began), slid = 0f, down = 0f;
            foreach (var s in seen)
            {
                float low = 1e9f; foreach (var p in s) low = Mathf.Min(low, p.y);
                for (int i = 1; i < s.Count; i++)
                    if (s[i].y < low + 0.025f && s[i - 1].y < low + 0.025f) { slid += new Vector2(s[i].x - s[i - 1].x, s[i].z - s[i - 1].z).magnitude; down += s[i].w - s[i - 1].w; }
            }
            float slide = down > 0f ? slid / down : 99f;
            Say(right && slide < most, "a planted foot slides " + slide.ToString("0.00") + " m/s in the " + what + " at " + speed.ToString("0.0") + " m/s, down " + down.ToString("0.0") + " s (at most " + most.ToString("0.0") + ")" + (right ? "" : "; another clip played"));
            w.Teleport(from + Vector3.up * 0.05f, yaw); yield return new WaitForSeconds(0.8f); yield return Strip(what, run ? 0.8f : 0.7f); w.steerTo = null; w.steerRun = false; yield return new WaitForSeconds(0.6f);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            yield return Until(() => k.Living && !k.rig.Holding, 120f); yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; w.enabled = true;
            Vector3 from, to; who = "both"; bool level = Level(w.transform.position, 24f, out from, out to);
            if (!level) { Say(false, "no level way of 24 m within 90 m of " + w.transform.position.ToString("0")); File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(1); yield break; }
            float yaw = Quaternion.LookRotation(to - from).eulerAngles.y;
            foreach (var body in w.GetComponentsInChildren<Figure>(true))
            {
                if (body.transform.parent == null || body.transform.parent.parent != w.transform) continue;
                who = body.transform.parent.name.ToLowerInvariant(); if (who != "male" && who != "female") continue;
                w.figure.transform.parent.gameObject.SetActive(false); body.transform.parent.gameObject.SetActive(true); w.SetFigure(body); yield return new WaitForSeconds(0.5f);
                yield return Gait(from, to, false, 0.4f); yield return Gait(from, to, true, 1.0f);

                // Five metres down, and up again from the landing.
                w.Teleport(from + Vector3.up * 5f, yaw); bool fell = false, landed = false; float end = Time.time + 2.5f; bool taken = false;
                while (Time.time < end)
                {
                    fell |= w.figure.TargetClip == "JumpAir"; landed |= fell && w.figure.TargetClip == "JumpLand"; if (fell && !taken) { taken = true; yield return Strip("fall", 0.5f); }
                    yield return null;
                }
                Say(fell && landed && w.figure.TargetClip == "Idle", "a fall of 5 m: " + (fell ? "falls" : "does NOT fall") + ", " + (landed ? "lands" : "does NOT land") + ", then " + w.figure.TargetClip);

                w.Speaks(); yield return new WaitForSeconds(0.9f); string while_ = w.figure.TargetClip; if (shots) ScreenCapture.CaptureScreenshot(Path.Combine(dir, "gaits-" + who + "-speaks.png")); yield return new WaitForSeconds(1.6f);
                Say(while_ == "Talk" && w.figure.TargetClip == "Idle", "speaking plays " + while_ + ", then " + w.figure.TargetClip);

                // A cut's way back: free all the while, and gone the moment they walk.
                w.ToggleSword(); yield return Until(() => w.Drawn && !w.figure.Busy, 5f);
                for (int n = 0; n < 2; n++)
                {
                    w.figure.Once("SwordCut1", 0.07f, 1.24f); w.figure.Then("SwordRecover1", 0.3f, 1.24f); yield return Until(() => w.figure.TargetClip == "SwordRecover1", 1.5f);
                    bool back = w.figure.TargetClip == "SwordRecover1" && !w.figure.Busy;
                    if (n == 0) { yield return Strip("way-back", 0.8f); yield return new WaitForSeconds(1f); Say(back && w.figure.TargetClip == "Idle", "after a cut left alone: " + (back ? "the way back, free to act" : "NO way back") + ", then " + w.figure.TargetClip); }
                    else { w.steerTo = to; yield return new WaitForSeconds(0.1f); Say(back && w.figure.TargetClip == "Walk", "a step breaks the way back off: " + w.figure.TargetClip); w.steerTo = null; }
                }
                yield return new WaitForSeconds(0.5f); w.ToggleSword(); yield return Until(() => !w.Drawn && !w.figure.Busy, 5f);

                // On the sword: the knees give, and the feet stay on it.
                w.Teleport(from + Vector3.up * 0.05f, yaw); yield return new WaitForSeconds(0.5f); w.Fly(); yield return new WaitForSeconds(2f); yield return new WaitForEndOfFrame();
                Transform hip = Figure.Find(w.figure.transform, "LeftUpLeg"), knee = Figure.Find(w.figure.transform, "LeftLeg"), foot = Figure.Find(w.figure.transform, "LeftFoot");
                float bend = Vector3.Angle(knee.position - hip.position, foot.position - knee.position), over = foot.position.y - w.transform.position.y;
                Say(w.Flying && bend > 25f && bend < 80f && over > 0f && over < 0.25f, "on the sword the knee is bent " + bend.ToString("0") + " degrees, the ankle " + over.ToString("0.00") + " m over the blade");
                var plank = w.transform.Find("Flying sword"); float size = w.figure.transform.lossyScale.y, gap = plank != null ? 0 : 9f, beside = gap;
                foreach (var side in new[] { "Left", "Right" })
                {
                    if (plank == null) break; Vector3 ankle = plank.InverseTransformPoint(Figure.Find(w.figure.transform, side + "Foot").position), ball = plank.InverseTransformPoint(Figure.Find(w.figure.transform, side + "ToeBase").position);
                    gap = Mathf.Max(gap, Mathf.Abs(Mathf.Min(ankle.y - 0.107f * size, ball.y - 0.032f * size))); beside = Mathf.Max(beside, Mathf.Abs(ankle.x + ball.x) * 0.5f);
                }
                Say(gap < 0.02f && beside < 0.03f, "both feet on the blade: at most " + (gap * 100f).ToString("0.0") + " cm over or in it, " + (beside * 100f).ToString("0.0") + " cm beside its middle"); yield return Strip("flight", 2f);
                w.Fly(); yield return Until(() => !w.Flying, 20f); yield return new WaitForSeconds(0.5f);
            }
            File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }
    }
}
