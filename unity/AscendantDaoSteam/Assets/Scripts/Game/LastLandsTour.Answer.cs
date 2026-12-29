// How long the use key takes to be answered (-only answer): at a bench, at a find, at a counter and before somebody in the street, by day and
// again in the evening's full street; and how long a door takes to open for one who walks up to it, for a door asks for no key. Times are from the
// frame the key goes down to the first frame in which something has begun, in frames and in milliseconds. More than 250 ms is a FAIL,
// but where it came within three frames the game was not slow to answer, the computer was slow to draw: that is a LOOK. The usual frame stands beside it.
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void AnswerPart() { More["answer"] = t => t.AnswerRun(); }

        const float Soon = 250f;

        static bool Answers(SaveKeeper k) { return k.Hud.MenuOpen || Acts.Working || Stories.Speaking || Folk.Here != null && (Folk.Here.PageOpen || Folk.Here.Spoke != ""); }

        /// <summary>One press, timed to its answer. Nothing may be begun already, and the thing has to be offered.</summary>
        IEnumerator Timed(string what, Func<bool> offered)
        {
            yield return Until(() => offered() && !Answers(k), 8f); if (!offered() || Answers(k)) { said.Add("LOOK answer: " + what + ": nothing was offered there" + (Answers(k) ? ", or something had begun already" : "")); yield break; }
            int f0 = Time.frameCount; float t0 = Time.realtimeSinceStartup; yield return new WaitForSecondsRealtime(0.6f); float usual = (Time.realtimeSinceStartup - t0) * 1000f / Mathf.Max(1, Time.frameCount - f0), pressed = Time.realtimeSinceStartup; int frame = Time.frameCount; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.E)); bool let = false;
            while (!Answers(k) && Time.realtimeSinceStartup < pressed + 4f) { yield return null; if (!let && Time.realtimeSinceStartup > pressed + 0.08f) { let = true; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); } }
            float ms = (Time.realtimeSinceStartup - pressed) * 1000f; int frames = Time.frameCount - frame; bool came = Answers(k); if (!let) InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState());
            string line = "answer: " + what + ": " + (came ? ms.ToString("0") + " ms, " + frames + " frames" : "none in four seconds") + ", a usual frame " + usual.ToString("0") + " ms"; if (came && ms > Soon && frames <= 3) said.Add("LOOK " + line); else Say(came && ms <= Soon, line); yield return new WaitForSecondsRealtime(0.5f);
            k.Hud.CloseAll(); if (Acts.Working) { w.steerTo = w.transform.position - w.transform.forward * 4f; yield return Until(() => !Acts.Working, 6f); w.steerTo = null; } yield return Until(() => !Answers(k), 12f);
        }

        IEnumerator Opens(Doorway d, string when)
        {
            var out_ = d.Outward; out_.y = 0f; out_.Normalize(); var sill = d.DoorAt; yield return Put(sill + out_ * 6f + Vector3.up * 0.3f, Quaternion.LookRotation(-out_).eulerAngles.y); yield return Until(() => d == null || d.Ready && d.Ajar < 0.05f, 15f);
            if (d == null || !d.Ready || d.Ajar >= 0.05f) { said.Add("LOOK answer: a door " + when + ": its room did not come, or it stood open"); yield break; }
            float near = -1f, ajar = -1f, end = Time.realtimeSinceStartup + 12f, left = 0f; w.steerTo = sill - out_ * 1f;
            while (Time.realtimeSinceStartup < end && ajar < 0f) { yield return null; var to = w.transform.position - sill; to.y = 0f; if (near < 0f && to.magnitude < 2.5f) near = Time.realtimeSinceStartup; if (d.Ajar > 0.6f) { ajar = Time.realtimeSinceStartup; left = Vector3.Dot(to, out_); } }
            w.steerTo = null; if (ajar < 0f) { said.Add("LOOK answer: a door " + when + " did not open in 12 s (locked at this hour, or somebody in the way)"); yield break; }
            Say(left > 0.3f, "answer: a door " + when + " stood open while they were still " + left.ToString("0.0") + " m before it" + (near > 0f ? ", " + ((ajar - near) * 1000f).ToString("0") + " ms after they came within 2.5 m" : ""));
        }

        IEnumerator AnswerRun()
        {
            Keys(); const string land = "azureFoothills"; var gate = Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 10f;
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Land.Of(land).crowd != null && Land.Of(land).sites != null, 60f); var here = Land.Of(land); if (here == null || here.sites == null || here.crowd == null) { Say(false, "answer: the Foothills are not in"); yield break; }
            foreach (float hour in new[] { 10f, 18f })
            {
                k.clock.hour = hour; here.crowd.SettleAll(); string when = hour < 12f ? "by day" : "in the evening's full street";
                foreach (var kind in new[] { "bench", "herb" })
                {
                    Sites.Site s = null; foreach (var q in here.sites.sites) if (q.kind == kind) { s = q; break; } if (s == null) { said.Add("LOOK answer: no " + kind + " in the Foothills"); continue; }
                    yield return Put(s.stand, s.yaw); yield return Timed((kind == "herb" ? "a find " : "a bench ") + when, () => Acts.Here != null && Acts.Here.Says && Acts.Here.Beside != null);
                }
                // Whoever stands behind a counter in the open street, and somebody who only stands there. The view and they themselves face them, so that it is they who are meant.
                foreach (bool sells in new[] { true, false })
                {
                    var c = here.crowd; int who = -1; float least = float.MaxValue;
                    for (int i = 0; i < c.people.Length; i++) { var p = c.people[i]; if ((p.act == Crowd.Act.Keep) != sells || !sells && p.act != Crowd.Act.Chat || c.Doing(i) != "Work") continue; float d = Low(c.Where(i) - gate.at).sqrMagnitude; if (d < least) { least = d; who = i; } }
                    string what = (sells ? "a stall " : "somebody in the street ") + when; if (who < 0) { said.Add("LOOK answer: " + what + ": nobody at work there"); continue; }
                    bool offered = false;
                    for (int turn = 0; turn < 8 && !offered; turn++)
                    {
                        var at = c.Where(who); var stand = at + Quaternion.Euler(0f, turn * 45f, 0f) * Vector3.forward * 1.9f; if (Physics.CheckCapsule(stand + Vector3.up * 0.6f, stand + Vector3.up * 1.5f, 0.3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) continue;
                        yield return Put(stand + Vector3.up * 0.2f, Quaternion.LookRotation(Low(at - stand)).eulerAngles.y); yield return Until(() => Folk.Here != null && Folk.Here.Says, 3f); offered = Folk.Here != null && Folk.Here.Says;
                    }
                    yield return Timed(what, () => Folk.Here != null && Folk.Here.Says); yield return Shot("answer-" + (sells ? "stall-" : "street-") + hour.ToString("0"));
                }
                Doorway door = null; float close = float.MaxValue; foreach (var d in Doorway.All) { if (d == null || d.Great || !d.Trading || d.kind == Doorway.Kind.Home) continue; float m = Low(d.DoorAt - gate.at).sqrMagnitude; if (m < close) { close = m; door = d; } }
                if (door == null) said.Add("LOOK answer: no shop's door near the gate"); else yield return Opens(door, when);
            }
        }
    }
}
