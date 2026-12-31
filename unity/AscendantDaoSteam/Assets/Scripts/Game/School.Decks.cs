// The boards of the Eel Lantern Market where it lies on open water. At Eelgrass they are built with the land; at its other three stops the land has
// its boats and lamps and nothing between them, and everybody of it stood on the bed of the lake, two metres under. So the game lays them itself: a
// lane between the two rows of boats, level with their decks, a passage through the far row to the boards behind it, and a gangway to where one can
// wade. Whoever and whatever belongs to the market stands on them. They come and go with the market. -noboards: as it was.
//
// -eelstop stakes|eelgrass|landing|boot: the market lies there whatever day it is, to look at it. The engine is not told, so what is said of the
// place where it lies may be another's.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        internal const string Eels = "blackwindMarsh:eelLanternMarket";
        internal static string EelStop = Route.Arg("-eelstop");
        static readonly bool noBoards = Route.Flag("-noboards");

        /// <summary>The lake's level, the same at all three stops, and the boards' top over it: a little under the boats' decks (0.5 m), so a bow lies over the edge.</summary>
        const float Lake = 0.04f, BoardsUp = 0.4f;
        const float BoardsSeen = 260f, BoardsKept = 45f, Lengthwise = 138f, Comes = 28.8f; // metres; which way the lane runs at home; how far along it one is set down

        // Along the lane from the middle of the market, and to the right of it: from, to, from, to. docs/world-plan/finish/eel-boards.mjs reads these and measures them.
        static readonly float[][] Strips =
        {
            new[] { -22f, 31f, -3.95f, 1.7f }, // the lane
            new[] { -1.3f, 0.9f, 1.7f, 9.6f }, // the passage, where the traveller stands
            new[] { -22f, -19.7f, 1.7f, 10f }, // beside the last boat
            new[] { -4.6f, 7.9f, 9.6f, 12f },  // behind the boats, for two of the lamps
        };
        /// <summary>Boats whose oar lies over the edge of the lane, and goes down through it: a plank is short there.</summary>
        static readonly float[][] Oars = { new[] { -17.9f, 5.5f }, new[] { -14f, 5.5f }, new[] { -7f, 5.6f }, new[] { -2.9f, 5.4f }, new[] { 2.5f, 5.7f }, new[] { 6.4f, 5.5f }, new[] { 10.3f, 6.1f }, new[] { 15f, 5.6f }, new[] { 18.9f, 6.1f }, new[] { 27.6f, 5.1f } };
        /// <summary>The gangway of a stop: where it leaves the lane (along, right), which way (0 along, 90 right), how far it is level, how long it is, and how high it ends.</summary>
        static readonly Dictionary<string, float[]> Gangways = new Dictionary<string, float[]>
        {
            { "stakes", new[] { 27f, -3.4f, 300f, 13.5f, 17.5f, -0.27f } },
            { "landing", new[] { 30.5f, -1f, 350f, 4f, 7f, 0.17f } },
            { "boot", new[] { 30.5f, -1f, 0f, 1.5f, 3.5f, 0.42f } },
        };
        const float GangHalf = 1.1f;

        List<Place> boardsOf; Place eels; Transform boards; string boardsAt = "";
        /// <summary>The stop whose boards are laid, or nothing (the check asks).</summary>
        internal static string BoardsAt { get { return Here != null ? Here.boardsAt : ""; } }

        static string StopOf(Place p, string said) { return EelStop != null && p.name == Eels ? EelStop : said; }

        /// <summary>Lays them where the market lies and takes them up when it has gone. Whoever still stands on them keeps them under their feet.</summary>
        void LayBoards(Vector3 you)
        {
            if (noBoards) return;
            if (boardsOf != places) { boardsOf = places; eels = null; foreach (var p in places) if (p.name == Eels) eels = p; }
            string want = eels != null && Gangways.ContainsKey(eels.stop) && eels.stops.ContainsKey(eels.stop) && Flat(you, eels.at) < BoardsSeen ? eels.stop : "";
            if (want == boardsAt) return;
            if (boards != null) { if (eels != null && Flat(you, boards.position) < BoardsKept) return; Destroy(boards.gameObject); boards = null; }
            boardsAt = want; if (want.Length > 0) boards = Boarding(eels, want);
        }

        /// <summary>The middle of the market at that stop, on the water, and the way its lane runs there.</summary>
        static void Berth(Place p, string stop, out Vector3 at, out Quaternion turned)
        {
            var s = p.stops[stop]; at = To(p, s, p.pivot); at.y = Lake; turned = Quaternion.Euler(0f, Lengthwise + 180f + s.turn, 0f);
        }

        Transform Boarding(Place p, string stop)
        {
            Vector3 at; Quaternion turned; Berth(p, stop, out at, out turned); var go = new GameObject("Eel market boards"); go.transform.SetPositionAndRotation(at, turned); go.transform.SetParent(transform, true);
            foreach (var s in Strips) Slab(go, new Vector3((s[2] + s[3]) * 0.5f, BoardsUp - 0.1f, (s[0] + s[1]) * 0.5f), new Vector3(s[3] - s[2], 0.2f, s[1] - s[0]));
            var g = Gangways[stop]; Vector3 a, b, c; Gang(g, out a, out b, out c); Leaning(go.transform, a, b); Leaning(go.transform, b, c);
            go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("eel market boards " + stop, h => Planked(h, g)); go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
            Physics.SyncTransforms(); return go.transform;
        }
        static void Slab(GameObject on, Vector3 mid, Vector3 size) { var b = on.AddComponent<BoxCollider>(); b.center = mid; b.size = size; }
        /// <summary>Where a gangway begins, where it starts to slope and where it ends: the middle of its top, as the market has it.</summary>
        static void Gang(float[] g, out Vector3 a, out Vector3 b, out Vector3 c)
        {
            var way = Quaternion.Euler(0f, g[2], 0f) * Vector3.forward; a = new Vector3(g[1], BoardsUp, g[0]); b = a + way * g[3]; c = a + way * g[4]; c.y = g[5] - Lake;
        }
        /// <summary>Something solid under one stretch of it.</summary>
        static void Leaning(Transform on, Vector3 a, Vector3 b)
        {
            var go = new GameObject("Gangway"); var way = Quaternion.LookRotation(b - a); go.transform.SetParent(on, false); go.transform.localPosition = (a + b) * 0.5f - way * Vector3.up * 0.1f; go.transform.localRotation = way; Slab(go, Vector3.zero, new Vector3(GangHalf * 2f, 0.2f, Vector3.Distance(a, b)));
        }

        // ------------------------------------------------------------ what they look like

        const float Plank = 0.36f, Gap = 0.018f, Thick = 0.07f;
        static readonly string[] Woods = { "#6a5140", "#5f4839", "#735a46", "#665040" };

        static void Planked(HandMesh h, float[] g)
        {
            Color beam = HandMesh.Ink("#3d2f26"); int n = 0;
            for (int k = 0; k < Strips.Length; k++)
            {
                var s = Strips[k]; float mid = (s[2] + s[3]) * 0.5f;
                for (float u = s[0] + Plank * 0.5f; u < s[1]; u += Plank, n++)
                {
                    float end = s[3]; if (k == 0) foreach (var o in Oars) if (Mathf.Abs(u - (o[0] - 0.48f)) < Plank * 0.5f + 0.04f) end = Mathf.Min(end, o[1] - 5.35f);
                    float wide = Mathf.Min(Plank, (s[1] - u) * 2f) - Gap; if (wide < 0.05f) continue; var wood = HandMesh.Ink(Woods[(n * 7 + n / 3) % Woods.Length]);
                    if (k > 0) { Deal(h, s[2], end, u, wide, wood); continue; }
                    float joint = mid + (n % 2 == 0 ? -0.9f : -0.2f); Deal(h, s[2], joint - Gap * 0.5f, u, wide, wood); Deal(h, joint + Gap * 0.5f, end, u, wide, HandMesh.Ink(Woods[(n * 5 + 1) % Woods.Length]));
                }
                bool along = s[1] - s[0] > s[3] - s[2]; float lng = along ? s[1] - s[0] : s[3] - s[2], from = along ? s[0] : s[2];
                for (int side = 0; side < 2; side++)
                {
                    float off = along ? (side == 0 ? s[2] + 0.3f : s[3] - (k == 0 ? 1.7f : 0.3f)) : side == 0 ? s[0] + 0.25f : s[1] - 0.25f; float m = from + lng * 0.5f, y = BoardsUp - Thick - 0.08f;
                    h.Box(along ? new Vector3(off, y, m) : new Vector3(m, y, off), along ? new Vector3(0.14f, 0.16f, lng) : new Vector3(lng, 0.16f, 0.14f), beam);
                    for (float d = 0.5f; d < lng; d += 4.2f) Pile(h, along ? off : from + d, along ? from + d : off, BoardsUp - Thick, beam);
                }
            }
            Vector3 a, b, c; Gang(g, out a, out b, out c); Gangboards(h, a, b, ref n); Gangboards(h, b, c, ref n); var flat = Quaternion.Euler(0f, g[2], 0f);
            for (float d = 2.5f; d <= g[3]; d += 3.5f) for (int side = -1; side <= 1; side += 2) { var q = a + flat * new Vector3(side * (GangHalf - 0.2f), 0f, d); Pile(h, q.x, q.z, BoardsUp - Thick, beam); }
        }
        static void Deal(HandMesh h, float from, float to, float u, float wide, Color wood) { if (to - from > 0.1f) h.Box(new Vector3((from + to) * 0.5f, BoardsUp - Thick * 0.5f, u), new Vector3(to - from, Thick, wide), wood); }
        static void Pile(HandMesh h, float x, float z, float top, Color wood) { h.Rod(new Vector3(x, -2.7f, z), new Vector3(x, top, z), 0.1f, 0.09f, wood, wood, 5); }
        static void Gangboards(HandMesh h, Vector3 a, Vector3 b, ref int n)
        {
            float lng = Vector3.Distance(a, b); var way = Quaternion.LookRotation(b - a); int many = Mathf.Max(1, Mathf.RoundToInt(lng / Plank)); float each = lng / many;
            for (int i = 0; i < many; i++, n++) h.Box(a + way * new Vector3(0f, -Thick * 0.5f, (i + 0.5f) * each), new Vector3(GangHalf * 2f, Thick, each - Gap), HandMesh.Ink(Woods[(n * 7 + n / 3) % Woods.Length]), way);
            for (int side = -1; side <= 1; side += 2) h.Box((a + b) * 0.5f + way * new Vector3(side * (GangHalf - 0.2f), -Thick - 0.06f, 0f), new Vector3(0.12f, 0.12f, lng), HandMesh.Ink("#3d2f26"), way);
        }

        // ------------------------------------------------------------ who stands on them

        /// <summary>How far over the bed what belongs to the market has its floor: the boards' height, wherever they are laid. A height the plan gives itself stays.</summary>
        static float Boarded(Vector3 want, float ground, float up)
        {
            var h = Here; if (h.boards == null || up > 0.3f) return up; var q = h.boards.InverseTransformPoint(want);
            if (q.z < -22.5f || q.z > 31.5f || q.x < -12.5f || q.x > 12.5f) return up; float lift = Lake + BoardsUp - ground; return lift > 0f ? lift + up : up;
        }

        /// <summary>Where one is set down on coming to the market while it lies on the water: the end of the lane, looking along it. Null when it has no boards there.</summary>
        static Rig.Footing? OnBoards(Place p)
        {
            if (noBoards || p.name != Eels || !Gangways.ContainsKey(p.stop) || !p.stops.ContainsKey(p.stop)) return null; Vector3 at; Quaternion turned; Berth(p, p.stop, out at, out turned);
            return new Rig.Footing { at = at + turned * new Vector3(0f, 0f, Comes) + Vector3.up * (BoardsUp + 0.3f), facing = turned.eulerAngles.y + 180f };
        }

        /// <summary>The gangway in the world, for the check: from its first board to its last.</summary>
        internal static bool GangwayNow(out Vector3 from, out Vector3 to)
        {
            from = to = Vector3.zero; var h = Here; if (h == null || h.boards == null) return false; Vector3 a, b, c; Gang(Gangways[h.boardsAt], out a, out b, out c); from = h.boards.TransformPoint(a); to = h.boards.TransformPoint(c); return true;
        }
    }
}
