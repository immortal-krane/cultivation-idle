// The bout with staves (Bystanders.cs), and where it is held. It used to be looked for within some fifteen metres straight before a restaurant, and all sixteen lands have one restaurant: the one in
// Cinderforge, whose door looks on two rounds of market stalls with the townsfolk's ways between them. So nobody ever met it. Now
//   it is held before an inn, a caravan yard and a spirit kitchen too, on fewer evenings than before a restaurant, for they are eaten in as well;
//   it is looked for along the street and in the open round about, the nearest first, turned to any of four sides, and with its onlookers closer in where there is less room;
//   under the open sky, in sight from the door, clear of every way the townsfolk walk, and never between two streams of them: that is the middle of a road;
//   the two who fight stand level on their mat as before, whoever looks on may stand a hand's breadth higher or lower.
// -noboutfarther: as it was, before a restaurant only and straight before its door.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders
    {
        const float Wide = 36f, Narrow = 28f, Stream = 7f; static readonly bool AsItWas = Route.Flag("-noboutfarther");
        static Vector2[] about; static int few; readonly List<Vector4> close = new List<Vector4>(); readonly int[] no = new int[5];

        static bool Restaurant(Doorway d) { return d.kind == Doorway.Kind.Teahouse && d.title != null && d.title.StartsWith("restaurant", StringComparison.Ordinal); }
        /// <summary>Nobody fights for coppers before the inn where the dead are mourned.</summary>
        static bool Eats(Doorway d) { return Restaurant(d) || !AsItWas && (d.kind == Doorway.Kind.Inn && (d.title == null || !d.title.StartsWith("mourners", StringComparison.Ordinal)) || d.became == "spiritKitchen"); }
        /// <summary>On how many evenings of ten.</summary>
        static float Evenings(Doorway d) { return Restaurant(d) || d.became == "spiritKitchen" ? 0.7f : 0.35f; }
        /// <summary>How many places are looked at: farther off where there is one such house in a land than where there are ten.</summary>
        static int Tries(Doorway d)
        {
            if (AsItWas) return 42;
            if (about == null)
            {
                var all = new List<Vector2>(); for (float z = 0f; z <= Wide; z += 2f) for (float x = -Wide; x <= Wide; x += 2f) { float off = Mathf.Sqrt(x * x + z * z); if (off >= 4f && off <= Wide) all.Add(new Vector2(x, z)); }
                all.Sort((a, b) => a.sqrMagnitude.CompareTo(b.sqrMagnitude)); few = all.FindIndex(p => p.magnitude > Narrow); about = all.ToArray();
            }
            return d.kind == Doorway.Kind.Inn ? few : about.Length;
        }

        /// <summary>The next places for a bout: up to four a frame that only the ways speak against, or one that the ground has to be asked about.</summary>
        void SeekBout()
        {
            var s = scene; Vector3 g; if (s.tried == 0) { Array.Clear(no, 0, no.Length); s.look = Beings.Ground(s.want + s.fore * 3.5f, 1.8f, 4.2f, false, out g) ? g : s.want + Vector3.down * 0.6f; } // the ground before the door: an inn's sill may be three metres over it
            for (int n = 0; n < 4; n++)
            {
                if (s.tried >= s.tries) { none_.Add(s.key); Debug.Log("[Bystanders] no place for the bout at " + s.key + " in " + here + ": " + no[0] + " on somebody's way, " + no[1] + " in the middle of a road, " + no[2] + " no level, free ground, " + no[3] + " under a roof, " + no[4] + " out of sight of the door"); Drop(); return; }
                var o = about[s.tried++]; var p = s.want + s.fore * o.y + s.right * o.x; int why = Between(p); if (why >= 0) { no[why]++; continue; }
                p.y = s.look.y; Vector3 mid; if (!Beings.Ground(p, 3f, 3f, false, out mid)) { no[2]++; return; }
                if (Physics.Raycast(mid + Vector3.up * 2f, Vector3.up, 20f, Beings.Solid, QueryTriggerInteraction.Ignore)) { no[3]++; return; }
                if (Physics.Linecast(s.look + Vector3.up * 1.6f, mid + Vector3.up * 1.5f, Beings.Solid, QueryTriggerInteraction.Ignore)) { no[4]++; return; }
                float yaw = Beings.Yaw(s.fore);
                for (int i = 0; i < 8; i++) { if (i == 4) Closer(s); if (Holds(s, mid, yaw + 90f * (i % 4))) return; }
                Farther(s); no[2]++; return;
            }
        }

        static void Farther(Scene s) { s.parts[2].at = new Vector2(-2.7f, 1.7f); s.parts[3].at = new Vector2(2.6f, 1.9f); s.parts[4].at = new Vector2(1.5f, 2.6f); } // as Lay sets them
        static void Closer(Scene s) { s.parts[2].at = new Vector2(-1.5f, 1.75f); s.parts[3].at = new Vector2(1.55f, 1.7f); s.parts[4].at = new Vector2(0.55f, 2f); }

        /// <summary>Whether all of it finds its ground there, turned so; then it is held there.</summary>
        bool Holds(Scene s, Vector3 mid, float yaw)
        {
            var q = Quaternion.Euler(0f, yaw, 0f); foreach (var a in s.parts) if (!Fits(s, mid + q * new Vector3(a.at.x, 0f, a.at.y), mid.y, 0.34f, out a.spot, a.does == Does.Fights ? 0.1f : 0.2f, close)) return false;
            foreach (var o in s.props) { Vector3 at; if (!Fits(s, mid + q * new Vector3(o.at.x, 0f, o.at.y), mid.y, 0.3f, out at, o.at == Vector2.zero ? 0.1f : 0.2f, close)) return false; o.where = Matrix4x4.TRS(at, Quaternion.Euler(0f, yaw + o.turn, 0f), Vector3.one); }
            s.middle = mid; s.yaw = yaw; s.found = true; foreach (var a in s.parts) a.yaw = a.does == Does.Watches ? Beings.Yaw(mid - a.spot) : yaw + a.turn; return true;
        }

        /// <summary>-1: free of the townsfolk's ways. 0: on one. 1: they pass on both sides of it, as on the middle of a road. The ways near by are kept for the rest of the look.</summary>
        int Between(Vector3 p)
        {
            close.Clear(); ulong round = 0; foreach (var w in ways)
            {
                if (Mathf.Min(w.x, w.z) > p.x + Stream || Mathf.Max(w.x, w.z) < p.x - Stream || Mathf.Min(w.y, w.w) > p.z + Stream || Mathf.Max(w.y, w.w) < p.z - Stream) continue;
                float x = w.z - w.x, z = w.w - w.y, l = x * x + z * z, t = l > 0.001f ? Mathf.Clamp01(((p.x - w.x) * x + (p.z - w.y) * z) / l) : 0f; x = w.x + x * t - p.x; z = w.y + z * t - p.z; float off = Mathf.Sqrt(x * x + z * z); if (off < 0.85f) return 0; if (off >= Stream) continue;
                close.Add(w); round |= 1UL << Mathf.Clamp(Mathf.FloorToInt((Mathf.Atan2(x, z) + Mathf.PI) * (18f / Mathf.PI)), 0, 35);
            }
            for (int i = 0; i < 36; i++) if ((round >> i & 1UL) != 0) for (int k = 12; k <= 18; k++) if ((round >> (i + k) % 36 & 1UL) != 0) return 1; // thirty-six parts of the round: two ways a third of it apart, or more
            return -1;
        }

        /// <summary>For the check: how near the nearest way of the townsfolk comes to any of those here.</summary>
        internal float Apart { get { float least = 99f; if (scene != null && scene.found) foreach (var a in scene.parts) foreach (var w in ways) least = Mathf.Min(least, Beside(w, a.spot)); return least; } }
        internal bool Middling { get { return scene != null && scene.found && Between(scene.middle) == 1; } }
        internal bool Roofed { get { return scene != null && scene.found && Physics.Raycast(scene.middle + Vector3.up * 2f, Vector3.up, 20f, Beings.Solid, QueryTriggerInteraction.Ignore); } }
    }
}
