// Whether the feet of somebody of a new place go as fast as they do (-only feetwalk -shots): a film of ten pictures, a fifth of a second apart, from one spot,
// and the foot that is down measured against the ground. Walking on the spot, that foot slides back under them. Ah Duan under the arch in Red Dust, or
// -who land:place:person, several with commas between. The clock runs by itself.
using System.Collections;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void FeetWalkPart() { More["feetwalk"] = t => t.FeetWalkRun(); }

        /// <summary>What was measured last: seconds with the feet walking, metres gone in them, seconds of them on the spot, and how fast the foot that was down slid, metres a second.</summary>
        float feetFor_, feetWent_, feetSpot_, feetSlid_;
        /// <summary>How fast the foot that is down goes back under the body, metres a second: the pace at which it would not slide at all.</summary>
        float feetOwn_;

        IEnumerator FeetWalkRun()
        {
            var whom = Route.Names("-who"); if (whom.Length == 0) whom = new[] { "redDust:underArchMarket:duan" }; Weather.Here.Hold("clear"); bool ran = k.clock.running; float hourWas = k.clock.hour;
            foreach (var name in whom)
            {
                var part = name.Split(':'); if (part.Length != 3) { Say(false, "feetwalk: " + name + " is not land:place:person"); continue; }
                k.clock.running = false; k.clock.hour = 10f; var gate = k.Spot(part[0], SaveKeeper.Arrival); if (gate == null) { Say(false, "feetwalk: no way into " + part[0]); continue; }
                yield return Put(gate.at, gate.facing); yield return Until(() => School.Here != null && School.Here.Land_ == part[0], 90f);
                School.Place place = null; if (School.Here != null) foreach (var q in School.Here.All) if (q.name == part[1] || q.name == part[0] + ":" + part[1]) place = q; if (place == null) { Say(false, "feetwalk: no place " + part[1] + " in " + part[0]); continue; }
                // Near the place first, for its plan is read only then; then eight metres to the side of them, so that they do not stop for company.
                var near = place.at != Vector3.zero ? place.at : place.middle; near.y = w.world != null ? w.world.CoarseHeight(near.x, near.z) + 0.5f : gate.at.y; yield return Put(near, 0f); School.One one = null; yield return Until(() => { foreach (var p in place.people) if (p.id == part[2]) one = p; return one != null && one.now != null; }, 20f);
                if (one == null || one.now == null || one.now.walk == null) { Say(false, "feetwalk: " + name + " has no walk at ten o'clock, or is not here today"); continue; }
                var turn = one.now; var way = turn.walk[turn.walk.Length - 1] - turn.walk[0]; if (turn.walk.Length > 2 && way.sqrMagnitude < 1f) way = turn.walk[1] - turn.walk[0]; way.y = 0f; way.Normalize(); var side = new Vector3(way.z, 0f, -way.x);
                yield return Until(() => one.body != null && one.body.go != null, 20f); if (one.body == null || one.body.go == null) { yield return Put(near + side * 12f, 0f); yield return Until(() => one.body != null && one.body.go != null, 20f); }
                if (one.body == null || one.body.go == null) { Say(false, "feetwalk: " + name + " was not drawn"); continue; }
                var at = one.body.go.transform.position; yield return Put(at + side * 8f + Vector3.up * 0.5f, Heads_(-side)); yield return Until(() => one.body != null && one.body.go != null, 20f); if (one.body == null || one.body.go == null) { Say(false, "feetwalk: " + name + " was not drawn again"); continue; }
                k.clock.running = true; yield return new WaitForSeconds(2f); float off = Flat_(one.body.go.transform.position - w.transform.position).magnitude; if (off < 2.6f) said.Add("LOOK feetwalk: you stand " + off.ToString("0.0") + " m from " + name + ", who may have stopped for you");
                yield return Feet_(one, 12f, side); float day = Mathf.Repeat(turn.until - turn.from, 24f) * k.clock.HourSeconds;
                said.Add("LOOK feetwalk: " + name + ", " + turn.length.ToString("0.0") + " m in " + day.ToString("0") + " s of the day; in twelve seconds " + feetFor_.ToString("0.0") + " s with walking feet, " + feetWent_.ToString("0.00") + " m gone, the foot that is down slides " + feetSlid_.ToString("0.00") + " m a second");
                Say(feetSpot_ < 1f, "feetwalk: " + name + " does not walk on the spot" + (feetSpot_ < 1f ? "" : ": for " + feetSpot_.ToString("0.0") + " s of 12 the feet walk and they stay where they are")); yield return Film_(one, side, "feetwalk-" + part[2]);
                // And the next time they go: from just before it, on their feet and at a walk. With -noturns it must say FAIL.
                float pace = turn.length / day; if (pace >= Watch.Least) continue; bool goes = false; float hour = k.clock.hour, step = 0.2f / k.clock.HourSeconds; for (float h = Mathf.Repeat(turn.from + 0.05f, 24f), n = 0f; n < day * 5f; n++) { h = Mathf.Repeat(turn.from + n * step, 24f); Watch.ByTurns(n * step * k.clock.HourSeconds * pace, turn.length, pace, out goes, Watch.Goes(one.look)); if (goes) { hour = h; break; } }
                one.slip = 0f; k.clock.hour = Mathf.Repeat(hour - 3f / k.clock.HourSeconds, 24f); yield return new WaitForSeconds(1.5f); if (one.body == null || one.body.go == null) { Say(false, "feetwalk: " + name + " was gone when they were to walk"); continue; }
                yield return Feet_(one, 8f, side); said.Add("LOOK feetwalk: " + name + " on their way: " + (feetFor_ > 0f ? feetWent_ / feetFor_ : 0f).ToString("0.00") + " m a second, and the foot that is down goes back under them at " + feetOwn_.ToString("0.00")); Say(feetWent_ > 1.5f && feetWent_ > feetFor_ * 0.75f, "feetwalk: " + name + " goes " + feetWent_.ToString("0.0") + " m in " + feetFor_.ToString("0.0") + " s of walking, and stands the rest of 8 s"); float share_ = feetFor_ > 0f ? feetOwn_ * feetFor_ / Mathf.Max(0.01f, feetWent_) : 0f;
                // By the models' own feet, reckoned: 0.20 to 0.35 where the pace is right (the ankle rolls over the foot that stands), 0.45 to 0.6 on the spot or at the old rate. And under them it goes at nine tenths of their pace; it was two thirds.
                if (feetOwn_ <= 0f) Say(false, "feetwalk: the feet of " + name + " could not be measured: they were not in the picture, and a figure nobody sees does not move"); else Say(feetSlid_ < 0.4f && share_ > 0.78f && share_ < 1.1f, "feetwalk: and the foot that is down stays down: it slides " + feetSlid_.ToString("0.00") + " m a second, and goes back under them at " + share_.ToString("0.00") + " of their pace");
                k.clock.hour = Mathf.Repeat(hour - 3f / k.clock.HourSeconds, 24f); one.slip = 0f; yield return null; yield return null; var ahead = Along_(turn, Mathf.Repeat(hour + 1.4f / k.clock.HourSeconds - turn.from, 24f) * k.clock.HourSeconds * pace); if (one.body != null && one.body.go != null) ahead.y = one.body.go.transform.position.y; yield return Film_(one, side, "feetwalk-" + part[2] + "-goes", ahead);
                // At once in their place when the hours are slept through, at five hours of the day; and drawn anew in the middle of a walk, as after a save is opened.
                k.clock.running = false; float most = 0f; int seen = 0; string worst = ""; for (int i = 0; i < 5; i++)
                {
                    float share = 0.05f + 0.225f * i; one.slip = 0f; k.clock.hour = Mathf.Repeat(turn.from + share * day / k.clock.HourSeconds, 24f); yield return null; yield return null; if (one.now != turn || one.body == null || one.body.go == null) continue; seen++; float far = Flat_(one.body.go.transform.position - Along_(turn, share * turn.length)).magnitude; if (far >= most) { most = far; worst = k.clock.hour.ToString("0.0"); }
                }
                Say(seen == 5 && most < 3.2f, "feetwalk: " + name + " is where the hour has them, at " + seen + " hours of 5 set one after another: at the most " + most.ToString("0.0") + " m off, at " + worst);
                one.slip = 0f; k.clock.hour = hour + 0.5f / k.clock.HourSeconds; yield return null; yield return null; bool there = one.body != null && one.body.go != null; var left = there ? one.body.go.transform.position : at;
                yield return Put(gate.at, gate.facing); yield return Until(() => one.body == null || one.body.go == null, 20f); bool gone = one.body == null || one.body.go == null; one.slip = 0f;
                // Drawn again with you eight metres off, for beside them they would wait for you. Then you go to them, a stride and a half away: they stop, and look at you.
                yield return Put(left + side * 8f + Vector3.up * 0.5f, Heads_(-side)); yield return Until(() => one.body != null && one.body.go != null, 20f); there &= one.body != null && one.body.go != null; float moved = there ? Flat_(one.body.go.transform.position - left).magnitude : 99f;
                if (!gone) said.Add("LOOK feetwalk: " + name + " was not put away in between, so this says nothing of a save opened again"); Say(there && moved < 0.3f, "feetwalk: " + name + ", drawn anew in the middle of a walk, is " + moved.ToString("0.00") + " m from where they were"); if (!there) continue;
                yield return Put(left + side * 1.7f + Vector3.up * 0.3f, Heads_(-side)); yield return Until(() => one.body != null && one.body.go != null, 20f); if (one.body == null || one.body.go == null) { Say(false, "feetwalk: " + name + " was gone when you came to them"); continue; }
                float by = Flat_(one.body.go.transform.position - w.transform.position).magnitude; k.clock.running = true; yield return new WaitForSeconds(1.5f); yield return Feet_(one, 3f, side); if (one.body == null || one.body.go == null) continue; float turned = Mathf.Abs(Mathf.DeltaAngle(one.body.go.transform.eulerAngles.y, Heads_(Flat_(w.transform.position - one.body.go.transform.position))));
                if (by >= 2.4f) said.Add("LOOK feetwalk: you came to stand " + by.ToString("0.0") + " m from " + name + ", too far for them to stop"); else Say(feetFor_ < 0.1f && turned < 25f, "feetwalk: " + name + " stops for you and looks at you: " + feetFor_.ToString("0.0") + " s of walking in 3, " + turned.ToString("0") + " degrees off"); yield return Shot("feetwalk-" + part[2] + "-with-you");
            }
            k.clock.running = ran; k.clock.hour = hourWas;
        }

        /// <summary>So many metres along a way.</summary>
        static Vector3 Along_(School.Turn t, float s) { int i = 1; while (i < t.walk.Length - 1 && s > Vector3.Distance(t.walk[i - 1], t.walk[i])) { s -= Vector3.Distance(t.walk[i - 1], t.walk[i]); i++; } return Vector3.MoveTowards(t.walk[i - 1], t.walk[i], s); }

        /// <summary>Watches somebody's feet, looked at when the picture is done, so that the body and its bones are of one moment.</summary>
        IEnumerator Feet_(School.One one, float seconds, Vector3 side)
        {
            const float Sets = 0.5f; // seconds from standing to a whole step, not counted: two motions are laid over each other
            var follow = k.rig.follow;
            feetFor_ = feetWent_ = feetSpot_ = feetSlid_ = feetOwn_ = 0f; if (one.body == null || one.body.go == null || one.body.figure == null) yield break; var t = one.body.go.transform; var f = one.body.figure; Transform left = Figure.Find(t, "LeftFoot"), right = Figure.Find(t, "RightFoot");
            var end = new WaitForEndOfFrame(); yield return end; Vector3 was = t.position, l = left != null ? left.position : was, r = right != null ? right.position : was, begin = was; float slid = 0f, own = 0f, down = 0f, half = 0f, stood = 0f, since = 0f; follow.enabled = false; // the eye goes with them: a figure nobody sees does not move its feet
            for (float till = Time.time + seconds; Time.time < till;)
            {
                if (t == null) break; var eye = t.position + side * 5f + Vector3.up * 1.6f; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(t.position + Vector3.up * 0.8f - eye)); yield return end; if (t == null) break; float dt = Time.deltaTime; bool walks = f.TargetClip == "Walk"; Vector3 now = t.position, a = left != null ? left.position : now, b = right != null ? right.position : now;
                since = walks ? since + dt : 0f; if (walks) { feetFor_ += dt; feetWent_ += Flat_(now - was).magnitude; half += dt; stood += Flat_(now - was).magnitude; if (since > Sets && left != null && right != null && Mathf.Abs(a.y - b.y) > 0.02f) { var foot = a.y < b.y ? a - l : b - r; slid += Flat_(foot).magnitude; own += Flat_(foot - (now - was)).magnitude; down += dt; } }
                if (half >= 0.5f) { if (stood < 0.15f) feetSpot_ += half; half = stood = 0f; } // half a second of steps, and less than a hand's breadth of way
                was = now; l = a; r = b;
            }
            follow.enabled = true; feetSlid_ = down > 0f ? slid / down : 0f; feetOwn_ = down > 0f ? own / down : 0f;
        }

        IEnumerator Film_(School.One one, Vector3 side, string what, Vector3? of = null)
        {
            if (!shots || one.body == null || one.body.go == null) yield break; var at = (of ?? one.body.go.transform.position) + Vector3.up * 0.8f; var eye = Clear(at + side * (of != null ? 5f : 4f) + Vector3.up * 0.5f, at, what); var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(at - eye)); yield return new WaitForSeconds(2f);
            for (int i = 1; i <= 12; i++) { ScreenCapture.CaptureScreenshot(Path.Combine(dir, "lastlands-" + what + "-" + i.ToString("00") + ".png")); yield return new WaitForSeconds(0.2f); } yield return new WaitForSeconds(0.5f); follow.enabled = true; yield return null;
        }
    }
}
