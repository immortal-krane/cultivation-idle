// Before a terror of the water is seen, its back is: as the water by its lair draws back (StirredWater.cs), something long and dark comes up at one side of
// the place, goes across, and goes down again as the water begins to boil. It is a shape of its own made by code, not the beast, which is where it was; so it
// goes by only while the beast itself is out of sight. Once for each coming, as the water. It touches nothing and nothing can touch it.
//
// Its way is looked for first, one direction a frame: deep water all along and to both sides, so that it goes through no bank, rock or jetty. Across the look of
// whoever stands there if that will do, else aslant; where none is long enough it is left out. -noback leaves it out everywhere.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class DarkBack : MonoBehaviour
    {
        /// <summary>Between which seconds of the stirring it goes by. The boil begins at 5 and is full at 8.</summary>
        internal const float From = 1.6f, Until = 8f;
        /// <summary>Water hides what is this deep in it (Water.shader: full from about 1.1 m).</summary>
        const float Hidden = 1.3f, Step = 3f;
        static readonly float[] Turns = { 0f, 25f, -25f, 50f, -50f, 75f, -75f, 90f };
        static bool Off { get { return off ?? (off = Route.Flag("-noback")).Value; } } static bool? off;
        static DarkBack here; string lair = "", mesh = ""; Vector3 from, to, first; float far, longs, yaw, peak; int tried; bool goes, found; Action<HandMesh> how;

        /// <summary>For the checks: how often it was sent, whether a way was found for it, whether it shows now, the corners of its shape, and where it was drawn.</summary>
        public static int Sent { get; private set; }
        public static bool Found { get { return here != null && here.found; } }
        public static bool Goes { get { return here != null && here.goes; } }
        public static Vector3[] Corners { get { return HandMesh.Corners(here.how); } }
        public static Matrix4x4 Where { get; private set; }

        /// <summary>From StirredWater as it begins by a lair: `you` see it go across from side to side.</summary>
        internal static void Pass(string lair, Vector3 spot, float wide, Vector3 you)
        {
            if (Off) return; if (here == null) here = new GameObject("Dark back").AddComponent<DarkBack>(); var to = spot - you; to.y = 0f; if (to.sqrMagnitude < 1f) to = Vector3.forward; to.Normalize(); Sent++;
            here.lair = lair; here.longs = lair == "terror_leviathanCoast" ? 17f : lair == "terror_thousandIsles" ? 11f : 6f; here.mesh = "dark back " + lair; here.how = lair == "terror_thousandIsles" ? Shell : lair == "terror_blackwindMarsh" ? Ridged : Smooth; here.peak = here.how == Shell ? 1.65f : here.how == Ridged ? 1.05f : 1.3f; /* how high its shape is made */
            here.first = new Vector3(to.z, 0f, -to.x); here.far = Mathf.Min(wide * 0.75f, here.longs * 1.6f); here.tried = 0; here.found = here.goes = false;
        }

        /// <summary>One direction: how far there is deep water from the spot both ways. True if it can go there and back under.</summary>
        bool Free(StirredWater w, Vector3 along)
        {
            float half = longs * 0.5f, side = longs * 0.2f, fore = 0f, back = 0f; var across = new Vector3(along.z, 0f, -along.x) * side;
            for (int s = 1; s >= -1; s -= 2) for (float d = 0f; d <= far + half; d += Step) { var p = w.Spot + along * (s * d); if (!Deep(w, p) || !Deep(w, p + across) || !Deep(w, p - across)) break; if (s > 0) fore = d; else back = d; }
            if (fore + back < longs * 1.9f) return false; from = w.Spot - along * (back - half); to = w.Spot + along * (fore - half); yaw = Beings.Yaw(along); return true;
        }
        static bool Deep(StirredWater w, Vector3 p) { float top; return w.Depth(p, out top) > 0.6f && Mathf.Abs(top - w.Spot.y) < 0.3f; }

        void Update()
        {
            goes = false; if (lair.Length == 0) return; var w = StirredWater.Here; float age = w != null && w.Stirring ? w.Age : -1f; if (age < 0f || age > Until) { lair = ""; return; }
            if (!found) { if (tried >= Turns.Length || age > From + 0.5f) { Debug.Log("[Dark back] no way through deep water by " + lair); lair = ""; return; } found = Free(w, Quaternion.Euler(0f, Turns[tried++], 0f) * first); if (!found) return; }
            if (age < From) return; goes = true;
            // The water's top as Water.shader draws it there: sunk by all of it out to 0.4 of its width, by nothing at its edge.
            float t = Mathf.InverseLerp(From, Until, age), up = Mathf.Sin(t * Mathf.PI), tall = longs * 0.13f, tilt = 5f * Mathf.Cos(t * Mathf.PI); var at = Vector3.Lerp(from, to, t); float top = w.Spot.y - w.Drawn * (1f - Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(0.4f, 1f, Beings.Flat(at, w.Spot) / Mathf.Max(1f, w.Wide))));
            // Up nose first and down again: its highest point from well under the water to 0.7 of its height over it.
            at.y = top + Mathf.Lerp(-Hidden, tall * 0.7f, up) - tall * peak; Where = Matrix4x4.TRS(at, Quaternion.Euler(-tilt, yaw, 0f), new Vector3(longs * 0.2f, tall, longs)); Graphics.DrawMesh(HandMesh.Get(mesh, how), Where, HandMesh.Paint, 0);
        }

        // Each one long, two wide and one high over its middle: made for its beast as it is drawn (the Coast's 17 m long and 6.8 broad).
        static void Hull(HandMesh h, float full, Color back, Color side, Func<float, float> high)
        {
            const int N = 14, M = 6; for (int i = 0; i < N; i++) for (int j = 0; j < M; j++) { Vector3 a = On(i, j, full, high), b = On(i + 1, j, full, high), c = On(i + 1, j + 1, full, high), d = On(i, j + 1, full, high); h.Quad(a, b, c, d, j == 2 || j == 3 ? back : side); }
        }
        static Vector3 On(int i, int j, float full, Func<float, float> high) { float z = i / 14f, a = j / 6f * Mathf.PI, r = Mathf.Pow(Mathf.Sin(Mathf.PI * Mathf.Clamp01(z * 0.96f + 0.02f)), full) * high(z); return new Vector3(-Mathf.Cos(a) * r, Mathf.Sin(a) * r, z - 0.5f); }
        static readonly Action<HandMesh> Smooth = h => { var c = HandMesh.Ink("#1b2226"); Hull(h, 0.6f, c, HandMesh.Ink("#232c30"), z => 1f); for (int s = -1; s <= 1; s += 2) h.Tri(new Vector3(0f, 0.9f, 0.06f), new Vector3(0.04f * s, 0.95f, -0.12f), new Vector3(0f, 1.3f, -0.13f), c); };
        static readonly Action<HandMesh> Ridged = h => { var c = HandMesh.Ink("#20261d"); Hull(h, 0.7f, c, HandMesh.Ink("#2a3226"), z => 0.9f); for (int i = 0; i < 11; i++) for (int s = -1; s <= 1; s += 2) h.Lump(new Vector3(0.22f * s, 0.86f * Mathf.Pow(Mathf.Sin(Mathf.PI * (0.12f + 0.07f * i)), 0.7f), -0.38f + 0.07f * i), new Vector3(0.14f, 0.3f, 0.05f), c, i); };
        static readonly Action<HandMesh> Shell = h => { var c = HandMesh.Ink("#26302a"); Hull(h, 0.45f, c, HandMesh.Ink("#303b33"), z => 1.6f); for (int i = 0; i < 7; i++) h.Lump(new Vector3(0.35f * Mathf.Sin(i * 2.1f), 1.45f, -0.3f + 0.1f * i), new Vector3(0.7f, 0.3f, 0.12f), HandMesh.Ink("#3b4a35"), i); };
    }
}
