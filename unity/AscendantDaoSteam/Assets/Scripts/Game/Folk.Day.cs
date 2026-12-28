// The named people do not stand in one spot from one day to the next. In the morning they are a few steps to one side, by
// day at their own place, in the late afternoon a few steps to the other, and through the night at their own place again,
// where they kneel and cultivate. They walk from one to the next; where nobody sees, they are simply there.
//
// The two further places are looked for on the ground itself when they come in: level, dry, in plain reach on foot, clear of
// doors, of everything kept for something and of where the townsfolk walk, and never further than Far from their own. So
// whoever comes for them finds them where they always were. Where no such place is, they stay. An elder keeps the hours
// the engine gives them and is not in this; nor is the day's traveller. Off with -nodays.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Folk
    {
        const float Far_ = 5.6f, Strolls = 1.15f;
        static bool Still { get { return still ?? (still = Route.Flag("-nodays")).Value; } } static bool? still;

        /// <summary>One person's day: their own place first, then the morning's and the evening's where there are such.</summary>
        internal sealed class Day { public readonly Vector3[] at = new Vector3[3]; public readonly float[] yaw = new float[3]; public readonly bool[] has = { true, false, false }; public int spot, looked; public bool walks, via; }

        /// <summary>For the checks: how many places somebody has, which of them they are to be at, and whether they are there.</summary>
        public static int PlacesOf(Person p) { int n = 0; if (p.day != null) foreach (var h in p.day.has) if (h) n++; return n; }
        public static bool Walks(Person p) { return p.day != null && p.day.walks; }
        public static Vector3 OwnPlace(Person p) { return p.day != null ? p.day.at[0] : p.at; }

        static int Due(Day d, float hour) { int k = DayClock.Within(hour, 6f, 9.5f) ? 1 : DayClock.Within(hour, 16f, 20f) ? 2 : 0; return d.has[k] ? k : 0; }

        /// <summary>The ground about their own place has come in: their day is laid out, and they are where the hour has them.</summary>
        void Begin(Person p)
        {
            if (Still || p.kind != "cast" || p.from != p.until) return;
            if (p.day == null) { p.day = new Day(); p.day.at[0] = p.at; p.day.yaw[0] = p.yaw; }
            // What was not found is looked for again when they next come in, three times in all; and not while a tile beside them is still on its way: nobody can stand there yet.
            var d = p.day; var world = TileStreamer.World;
            if (d.looked < 3 && !(d.has[1] && d.has[2]) && (world == null || world.ReadyRound(d.at[0], Far_ + 3f)))
            {
                d.looked++; float first = Mathf.Repeat(d.at[0].x * 7.3f + d.at[0].z * 3.1f, 360f);
                for (int k = 1; k < 3; k++)
                    for (int n = 0; n < 36 && !d.has[k]; n++)
                    {
                        float turn = first + (n % 12) * 30f, far = Far_ - 0.9f * (n / 12); if (d.has[3 - k] && Mathf.Abs(Mathf.DeltaAngle(turn, d.yaw[3 - k])) < 70f) continue;
                        Vector3 at; if (!Open(d.at[0], turn, far, out at)) continue;
                        d.has[k] = true; d.at[k] = at; d.yaw[k] = turn; // looking out, away from where they were
                    }
            }
            p.day.spot = Due(p.day, keeper.clock.hour); p.day.walks = false; p.at = p.day.at[p.day.spot]; p.yaw = p.day.yaw[p.day.spot];
        }

        /// <summary>Whether one can walk there from their own place in a straight line, and stand there in nobody's way.</summary>
        static bool Open(Vector3 from, float turn, float far, out Vector3 at)
        {
            var way = Quaternion.Euler(0, turn, 0) * Vector3.forward; at = from; RaycastHit hit; const float Step = 0.7f; int steps = Mathf.CeilToInt((far + 0.5f) / Step);
            for (int i = 1; i <= steps; i++)
            {
                float d = Mathf.Min(i * Step, far); var p = from + way * d; p.y = at.y;
                if (!Physics.Raycast(p + Vector3.up * 1f, Vector3.down, out hit, 2f, Solid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.85f || Mathf.Abs(hit.point.y - at.y) > 0.3f) return false;
                bool hot; if (Waters.Over(hit.point, out hot) - hit.point.y > 0.05f) return false;
                if (Physics.CheckCapsule(hit.point + Vector3.up * 0.6f, hit.point + Vector3.up * 1.5f, 0.42f, Solid, QueryTriggerInteraction.Ignore)) return false;
                at = hit.point;
            }
            if (Mathf.Abs(at.y - from.y) > 0.8f || Wilds.Grown(from, at, 0.45f)) return false;
            var sites = Sites.Here; if (sites != null) foreach (var s in sites.sites) if (s.kind != "landmark" && s.kind != "hidden" && s.kind != "land" && s.kind != "hunt" && (Flat(s.stand, at) < 2.4f || Flat(s.at, at) < 2.4f)) return false;
            foreach (var d in Doorway.All) if (d != null && Flat(d.DoorAt, at) < 3f) return false;
            foreach (var s in Stands) if (Flat(s.Value.at, at) < 1.6f) return false;
            var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd != null) foreach (var q in crowd.people)
                for (int k = 0; k < q.path.Length; k++) if (Beside(q.path[k], q.path[(k + 1) % q.path.Length], at) < 1.3f) return false;
            return true;
        }

        static float Beside(Vector3 a, Vector3 b, Vector3 p)
        {
            a.y = b.y = p.y = 0f; var w = b - a; float t = w.sqrMagnitude > 0.001f ? Mathf.Clamp01(Vector3.Dot(p - a, w) / w.sqrMagnitude) : 0f; return Vector3.Distance(a + w * t, p);
        }

        /// <summary>On to where the hour has them. True while they walk: they look where they go. Whoever comes up to them on the way is waited for.</summary>
        bool Stroll(Person p, Vector3 you, float far)
        {
            var d = p.day; if (d == null || p.go == null || p.leaving) return false; int due = Due(d, keeper.clock.hour);
            if (due != d.spot) { d.spot = due; d.walks = true; d.via = due != 0 && Flat(p.at, d.at[0]) > 0.3f; } // from one outer place to the other by their own: only from there is each known to be in reach
            if (!d.walks || far < 4f && Mathf.Abs(you.y - p.at.y) < 2.5f || Time.unscaledTime < p.talks) return false;
            var to = d.via ? d.at[0] : d.at[d.spot];
            if (OutOfSight(p.at, you) && OutOfSight(to, you)) { p.at = d.at[d.spot]; d.walks = d.via = false; }
            else
            {
                var next = Vector3.MoveTowards(new Vector3(p.at.x, 0, p.at.z), new Vector3(to.x, 0, to.z), Strolls * Time.deltaTime); next.y = p.at.y; RaycastHit hit;
                if (Physics.Raycast(next + Vector3.up * 0.9f, Vector3.down, out hit, 1.8f, Solid, QueryTriggerInteraction.Ignore) && !hit.collider.transform.IsChildOf(p.go.transform)) next.y = Mathf.MoveTowards(p.at.y, hit.point.y, 1.5f * Time.deltaTime);
                p.at = next; if (Flat(next, to) < 0.02f) { if (d.via) d.via = false; else d.walks = false; }
            }
            p.go.transform.position = p.at; p.yaw = d.walks ? Mathf.Atan2(to.x - p.at.x, to.z - p.at.z) * Mathf.Rad2Deg : d.yaw[d.spot]; return d.walks;
        }

        /// <summary>What they are at when nobody is by: at night the named kneel and cultivate.</summary>
        string Idle(Person p, float far)
        {
            if (p.day != null) { if (far > 7f) p.kneels = DayClock.Within(keeper.clock.hour, 21f, 5.5f); else if (far < 5f) p.kneels = false; if (p.kneels && p.day.spot == 0 && p.figure.Has("Kneel")) return "Kneel"; }
            return Own(p) ?? Rest(p.figure);
        }
    }
}
