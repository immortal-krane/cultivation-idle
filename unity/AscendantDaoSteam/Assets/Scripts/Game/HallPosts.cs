// The eight posts of Willow Staff Hall (School.cs has where they stand, Errand.cs what is in hand). With a staff they are struck, one
// after another, in the order the pattern has them; with nothing they are walked on, from top to top. Which is next, how long there is
// and whether it counted is the engine's (src/steam/schools): here are only the stroke, the leap and the fall.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HallPosts
    {
        /// <summary>A stroke's length and where in it the staff lands; a leap's length and its height; how long one keeps one's feet on a post.</summary>
        const float Stroke = 0.6f, Lands = 0.27f, Leap = 0.55f, High = 0.75f, Stands = 3f, Near = 1.4f, Facing = 75f, Aimed = 32f;
        /// <summary>From the ground to the first post; from one post to the next.</summary>
        const float Spring = 1.9f;

        float hit = -1f; bool landed; int strokes; string struck = "";       // a stroke under way
        bool up; float air = -1f, stood; Vector3 from, to; string onto = ""; // up on the posts: -1 when standing on one

        static bool Is(Errand e, string kind) { return !e.AtSpot && e.Open.Count > 0 && e.Open[0].StartsWith(kind, StringComparison.Ordinal); }
        /// <summary>The posts are what the thing in hand is about.</summary>
        internal static bool Asked(Errand e) { return Is(e, "post") || Is(e, "top") || e.Up; }
        internal bool Up { get { return up; } }
        internal bool Busy { get { return up || hit >= 0f; } }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
        static Vector3 Top(School.Mark m) { return m.at + Vector3.up * (m.up + 0.02f); }

        bool Free(Errand e) { var w = e.Walker; return !e.Rig.Holding && w.enabled && !w.Flying && w.riding == null && !w.Drawn && (!w.frozen || up); }

        /// <summary>The post that is next, if they stand before it and look at it.</summary>
        School.Mark Before(Errand e)
        {
            var m = e.Goal; var w = e.Walker; if (m == null || !Is(e, "post") || !Free(e) || Flat(m.at, w.transform.position) > Near) return null;
            return Mathf.Abs(Mathf.DeltaAngle(w.transform.eulerAngles.y, Yaw(m.at - w.transform.position))) < Facing ? m : null;
        }

        /// <summary>Each picture. True while the posts have the body, and nothing else of the errand is to move it.</summary>
        internal bool Tick(Errand e)
        {
            if (hit >= 0f)
            {
                hit += Time.deltaTime;
                if (!landed && hit >= Lands) { landed = true; HandSound.Play(HandSound.Of.Wood, 0.8f, 0.92f + 0.04f * (strokes % 5)); e.Tell(struck); }
                if (hit >= Stroke) { hit = -1f; e.Walker.frozen = false; }
                return true;
            }
            if (up) Aloft(e);
            else if (Is(e, "top") && e.Did > 0 && !e.Telling) e.Tell("fell"); // half way round, and on the ground: the game was closed, or they were driven off
            return up || Is(e, "post") || Is(e, "top");
        }

        /// <summary>The use key, or the strike key with the staff. True when it was meant for the posts.</summary>
        internal bool Press(Errand e)
        {
            if (hit >= 0f) return true;
            if (up) { if (air < 0f && !e.Telling) Next(e); return true; }
            if (Is(e, "post"))
            {
                var m = Before(e); if (m == null || e.Telling) return false; var w = e.Walker; struck = m.id; hit = 0f; landed = false; w.frozen = true;
                w.Teleport(w.transform.position, Yaw(m.at - w.transform.position)); w.figure.Stroke("SwordCut" + (1 + strokes++ % 4), 0.08f, 1.25f); HandSound.Play(HandSound.Of.Blow, 0.25f, 1.3f); return true;
            }
            var first = e.Goal; if (first == null || !Is(e, "top") || !Free(e) || e.Telling || Flat(first.at, e.Walker.transform.position) > Spring) return false;
            up = true; e.Walker.frozen = true; Go(e, first); return true;
        }

        internal void Say(out string line, out string under)
        {
            line = under = null; var e = Errand.Here; if (e == null || hit >= 0f) return;
            if (up) { if (air < 0f && !e.Telling && e.Goal != null) { line = "Leap to the next post"; under = "Look at it first, and do not wait long."; } return; }
            if (Is(e, "post")) { if (Before(e) != null) line = "Strike the post"; return; }
            if (Is(e, "top") && e.Goal != null && Free(e) && Flat(e.Goal.at, e.Walker.transform.position) <= Spring) line = "Spring up onto the first post";
        }

        // ------------------------------------------------------------ on the tops

        void Go(Errand e, School.Mark m) { from = e.Walker.transform.position; to = Top(m); onto = m.id; air = 0f; e.Walker.pose = "JumpAir"; HandSound.Play(HandSound.Of.Blow, 0.2f, 1.5f); }

        void Next(Errand e)
        {
            var m = e.Goal; var w = e.Walker; if (m == null) return; float way = Yaw(Top(m) - w.transform.position);
            if (Mathf.Abs(Mathf.DeltaAngle(e.Rig.follow.yaw, way)) > Aimed) Fall(e); else Go(e, m); // where they look is where they leap
        }

        void Aloft(Errand e)
        {
            var w = e.Walker;
            if (air >= 0f)
            {
                air += Time.deltaTime; float k = Mathf.Clamp01(air / Leap); var at = Vector3.Lerp(from, to, k) + Vector3.up * (4f * High * k * (1f - k)); var d = to - from; d.y = 0f;
                w.Teleport(at, d.sqrMagnitude > 0.01f ? Mathf.LerpAngle(w.transform.eulerAngles.y, Yaw(d), 0.35f) : w.transform.eulerAngles.y); if (k < 1f) return;
                air = -1f; stood = 0f; w.pose = null; HandSound.Play(HandSound.Of.Tap, 0.5f, 0.7f); if (w.figure != null) w.figure.Settle("JumpLand", 0.06f, 0.3f, 1.8f); e.Tell(onto); return;
            }
            // They turn with the look, and stay where they stand: the top of a post is no floor to walk on.
            w.Teleport(to, Mathf.LerpAngle(w.transform.eulerAngles.y, e.Rig.follow.yaw, 1f - Mathf.Exp(-10f * Time.deltaTime)));
            if (e.Telling) return;
            if (!Is(e, "top")) { Down(e); return; } // the eighth: it is done, and they step down
            stood += Time.deltaTime; if (stood > Stands) Fall(e);
        }

        /// <summary>A beast is at them, or they are being set down somewhere else.</summary>
        internal void Break(Errand e) { bool high = up; Down(e); if (high) e.Tell("fell"); }

        void Fall(Errand e) { Down(e); e.Tell("fell"); }

        /// <summary>A page is open: they keep their feet while it is read.</summary>
        internal void Rest(Errand e) { if (up && air < 0f) e.Walker.Teleport(to, e.Walker.transform.eulerAngles.y); }

        /// <summary>Whatever it was, it is over: the body is their own again, and falls if it is in the air.</summary>
        internal void Down(Errand e)
        {
            bool had = Busy, high = up; up = false; air = hit = -1f; if (!had || e.Walker == null) return;
            var w = e.Walker; w.frozen = false; w.pose = null; if (!high || e.Rig.Holding) return; var off = Quaternion.Euler(0, w.transform.eulerAngles.y, 0) * Vector3.forward * 0.55f; w.Teleport(w.transform.position + off, w.transform.eulerAngles.y); // clear of the post, and down beside it
        }
    }
}
