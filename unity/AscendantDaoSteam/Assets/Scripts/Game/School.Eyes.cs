// Going unseen: the few people of the new places who keep a watch ("does": "watches" in the plan), at a gate or along a round, with a
// lantern after dark. They look one way, so far and so wide; what stands between hides you; whoever walks is seen later than whoever
// runs, and whoever stands still last. They notice only when there is something in hand that they are not to know of (Errand.Slips.cs),
// and it takes them a breath to be sure. At any other time they are people like the rest.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        const string Watching = "watches";
        float glance, glanced, heed;
        /// <summary>How sure somebody is that they have seen something: 0 not at all, 1 altogether.</summary>
        internal static float Heed { get { return Here != null ? Here.heed : 0f; } }

        void Eyes(Vector3 you)
        {
            if (Time.time < glance) return; float dt = Mathf.Min(0.3f, Time.time - glanced); glanced = Time.time; glance = Time.time + 0.1f;
            var e = Errand.Here; var at = e != null && e.Hides ? PlaceOf(e.Id) : null; if (at == null) { heed = 0f; return; }
            bool seen = false; foreach (var p in at.people) if (p.now != null && p.now.does == Watching && p.body != null && p.body.go != null && !p.body.leaving && Sees(p, you)) { seen = true; break; }
            heed = Mathf.MoveTowards(heed, seen ? 1f : 0f, dt / (seen ? 0.8f : 2.5f)); if (heed >= 1f && e.Caught()) { heed = 0f; HandSound.Play(HandSound.Of.Tap, 0.8f, 0.7f); }
        }

        bool Sees(One p, Vector3 you)
        {
            var t = p.body.go.transform; var to = you - t.position; if (Mathf.Abs(to.y) > 7f) return false; to.y = 0f; float d = to.magnitude;
            float pace = walker.Speed, far = p.now.sees * (pace > 3.4f ? 1.3f : pace > 0.3f ? 1f : 0.65f) * Mathf.Lerp(1f, 0.75f, keeper.clock != null ? DayClock.Evening(keeper.clock.hour) : 0f);
            if (d > far || d > (pace > 3.4f ? 5f : 1.6f) && Vector3.Angle(t.forward, to) > p.now.wide * 0.5f) return false; // running steps are heard from behind as well
            var eye = t.position + Vector3.up * 1.55f; return !Physics.Linecast(eye, you + Vector3.up * 1.3f, Solid, QueryTriggerInteraction.Ignore) || !Physics.Linecast(eye, you + Vector3.up * 0.7f, Solid, QueryTriggerInteraction.Ignore);
        }
    }
}
