// "The old fishermen bow to one island as they pass." Two of them stand at the end of Pearl Quay before sunrise, look over the sea to the Island That Breathes
// and go down low before it, get up, and stay a while (ordinary folk have no bow and no kneeling of their own: it is the crouch). Nobody says why (the story islandBreathes, Stories.Book.cs). By seven they are gone.
//
// Where they stand is looked for on the quay as it is built. No key and no words. -nobow leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class DawnBow : MonoBehaviour
    {
        const string Land = "thousandIsles"; const float From = 4.8f, Until = 6.8f, Shows = 90f, Hides = 105f, Round = 17f;
        static readonly Vector3 Quay = new Vector3(-9205f, 1.3f, 2136f), Isle = new Vector3(-9774f, 0f, 3294f);
        readonly Beings.Body[] all = { new Beings.Body("farmer"), new Beings.Body("porter") }; readonly Vector3[] stands = new Vector3[2]; float next, yaw; int found; bool looked; SaveKeeper keeper;

        public static DawnBow Here { get; private set; }
        /// <summary>For the checks and for measuring.</summary>
        [NonSerialized] public bool none;
        public int Many { get { int n = 0; foreach (var b in all) if (b.Here) n++; return n; } }
        public int Found { get { return found; } }
        public bool Bows { get; private set; }
        public Vector3 Stand { get { return stands[0]; } }
        public Transform Body(int i) { return all[i].t; }
        public float Yaw { get { return yaw; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nobow")) return;
            var go = new GameObject("Dawn bow"); DontDestroyOnLoad(go); Here = go.AddComponent<DawnBow>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        internal Vector3 At(string id, Vector3 told) { if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>(); var p = keeper != null ? keeper.Spot(Land, id) : null; return p != null ? p.centre : told; }

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 0.5f; Vector3 you = Vector3.zero; bool near = !none && TileStreamer.HereId == Land && Beings.You(out you) && Beings.Flat(you, At("pearlQuay", Quay)) < (Many > 0 ? Hides : Shows); if (!near) { foreach (var b in all) b.Go(); looked = false; return; }
                bool hour = DayClock.Now != null && DayClock.Within(DayClock.Now.hour, From, Until); if (!looked) { if (!hour) return; var world = TileStreamer.World; if (world == null || !world.ReadyRound(At("pearlQuay", Quay), 24f)) return; looked = true; Look(); }
                for (int i = 0; i < found; i++) { if (hour && !all[i].Here) { if (Beings.Unseen(stands[i], 40f)) all[i].Come(transform, stands[i], yaw); } else if (!hour && all[i].Here && Beings.Unseen(stands[i], 40f)) all[i].Go(); }
            }
            if (Many == 0) { Bows = false; return; }
            for (int i = 0; i < all.Length; i++)
            {
                // Down together, all but a breath; up again when they are done.
                if (!all[i].Here) continue; float s = Mathf.Repeat(Time.time - i * 0.6f, Round); bool down = s < 7.5f; if (i == 0) Bows = down; if (down) all[i].Own("Bow", "Crouch", 0.8f); else all[i].Do("Stand", 0.8f);
            }
        }

        /// <summary>The two free spots of the quay that lie furthest towards the island, side by side.</summary>
        void Look()
        {
            found = 0; var quay = At("pearlQuay", Quay); quay.y = Mathf.Max(quay.y, Quay.y); /* a kept place has the land's height, here the sea bed's: looked for from there, the deck was overhead */ var to = At("hpTurtleIsle", Isle) - quay; to.y = 0f; yaw = Beings.Yaw(to); to.Normalize(); Vector3 a = default, b = default; float best = 0f;
            for (int x = -5; x <= 5; x++) for (int z = -16; z <= 16; z++)
            {
                var p = quay + new Vector3(x, 0f, z); float far = Vector3.Dot(p - quay, to); if (far <= best) continue; Vector3 g, h; var right = new Vector3(to.z, 0f, -to.x) * 1.3f;
                if (!Free(p, out g) || !Free(p + right, out h) || Mathf.Abs(g.y - h.y) > 0.1f) continue; best = far; a = g; b = h;
            }
            if (best <= 0f) { Debug.Log("[Dawn bow] no free spot on Pearl Quay"); return; } stands[0] = a; stands[1] = b; found = 2;
        }

        /// <summary>On the deck, not in the water, with room for somebody bent low.</summary>
        static bool Free(Vector3 p, out Vector3 at) { bool hot; return Beings.Ground(p, 2.2f, 2.2f, false, out at) && at.y > Waters.Over(at, out hot) + 0.4f && Beings.Room(at, 0.5f); }
    }
}
