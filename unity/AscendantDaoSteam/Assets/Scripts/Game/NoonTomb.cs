// The tomb in the Mirage Sands that shows at noon. Its doorway lies under sand; as noon comes near the sand runs down and the black door
// stands open to be seen, and an hour after it is covered again.
//
// It keeps nobody from anything but the rooms behind the door (lairs.py), which are there to see and to read: those let one in from half
// past eleven until one (Noon, asked by Lairs.cs), and out again at any hour.
// The sand has no body, so it stops nobody and pushes nobody; and where somebody stands in the doorway it sinks away from them and stays
// down until they have stepped out. The place is found, its terror comes, and it is fought at any hour, as before. The story that asks for
// the tomb "open" asks from half past eleven until one (Stories.Book.cs, noonTomb): the sand is all the way down for the whole of that time.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class NoonTomb : MonoBehaviour
    {
        const string Where = "mirageSands", Id = "terror_mirageSands", Model = "tombMouth";
        const float Near = 170f, Deep = 4.1f, From = 11.5f, Until = 13f, Slow = 0.3f; // Slow: hours the sand takes to run (18 s of ours)

        Vector3 at; Quaternion frame; Transform sand; HandBits dust; float down, look, puff; bool set, told;

        public static NoonTomb Here { get; private set; }
        /// <summary>For the checks: 0 covered, 1 open to be seen.</summary>
        public float Open { get { return down; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Noon tomb"); DontDestroyOnLoad(go); Here = go.AddComponent<NoonTomb>();
        }

        void OnDestroy() { if (dust != null) dust.Forget(); if (Here == this) Here = null; }

        /// <summary>Whether its door lets one in. By the clock and not by the sand, which sinks for whoever stands in the doorway at any hour.</summary>
        public static bool Noon { get { return Hour >= From && Hour <= Until; } }

        /// <summary>1 while it shows; before and after, how far the sand has run.</summary>
        public static float Shows(float hour) { return Mathf.SmoothStep(0f, 1f, (hour - (From - Slow)) / Slow) * (1f - Mathf.SmoothStep(0f, 1f, (hour - Until) / Slow)); }

        void Look()
        {
            var land = Land.Of(Where); var cam = Camera.main; bool here = false;
            if (land != null && land.sites != null && cam != null)
                foreach (var s in land.sites.sites)
                {
                    if (s.id != Id) continue; var w = TileStreamer.World;
                    if ((s.at - cam.transform.position).sqrMagnitude > Near * Near || w == null || !w.ReadyRound(s.at, 20f)) break;
                    if (set) { here = true; break; }
                    var tomb = Mouth(s.at, Model); if (tomb == null) { if (!told) { told = true; Debug.LogWarning("[NoonTomb] no " + Model + " stands at " + s.at.ToString("0.0") + ": no sand over its door"); } break; }
                    at = tomb.position; frame = Quaternion.Euler(0f, tomb.eulerAngles.y, 0f); here = true; break;
                }
            if (here && !set) { down = Shows(Hour); if (sand == null) Heap(); sand.rotation = frame; }
            set = here; if (sand != null && !here) sand.gameObject.SetActive(false);
        }

        /// <summary>The tomb itself, by its walls: it says which way its door faces. Not where one stands before it, which the builder moves aside when something is in the way.</summary>
        internal static Transform Mouth(Vector3 p, string model)
        {
            foreach (var c in Physics.OverlapSphere(p + Vector3.up * 2f, 8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore))
                for (var t = c.transform; t != null; t = t.parent) if (t.name == model) return t;
            return null;
        }

        static float Hour { get { return DayClock.Now != null ? DayClock.Now.hour : 10f; } }

        /// <summary>The sand in the doorway: from the lintel at the door down to the threshold, between the pillars (dunes.py, tomb_mouth: 3.4 m wide, 3.5 m high, the door 0.9 m behind the middle).</summary>
        void Heap()
        {
            var mesh = HandMesh.Get("noon-tomb-sand", h =>
            {
                var c = HandMesh.Ink("#d9b26a"); const int Wide = 6, Long = 7;
                System.Func<int, int, Vector3> p = (i, j) =>
                {
                    float x = -1.75f + 3.5f * i / Wide, t = j / (float)Long, side = Mathf.Abs(x) / 1.75f; // t: 0 at the door, 1 at the foot of the heap
                    float high = j == Long ? -0.3f : 3.55f * Mathf.Pow(1f - t, 1.25f) + 0.05f * Mathf.Sin(x * 3.1f + t * 9f);
                    if (j == Long - 1) high = Mathf.Lerp(high, -0.2f, side * side); // clear of the pillars it runs out to the ground at its sides too
                    return new Vector3(x, high, -0.88f + 3.3f * t * (1f - 0.12f * side));
                };
                for (int i = 0; i < Wide; i++) for (int j = 0; j < Long; j++) h.Quad(p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), c);
            });
            var go = new GameObject("sand over the door", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(transform, false);
            go.GetComponent<MeshFilter>().sharedMesh = mesh; go.GetComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; sand = go.transform; go.SetActive(false); // no collider, ever
        }

        /// <summary>Somebody in the doorway or at its foot, in the frame of the door.</summary>
        bool Stood()
        {
            var cam = Camera.main; var f = cam != null ? cam.GetComponent<FollowCamera>() : null; if (f == null || f.target == null) return false;
            var q = Quaternion.Inverse(frame) * (f.target.position - at); return Mathf.Abs(q.x) < 2.3f && q.z > -1.5f && q.z < 3.4f && Mathf.Abs(q.y) < 5f;
        }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.8f; Look(); }
            if (!set) return;
            float want = Shows(Hour), was = down; bool stood = Stood(); if (stood) want = 1f;
            // With the hour; never quicker than two seconds from one end to the other, whoever steps in or out and however the clock is hurried.
            down = Mathf.MoveTowards(down, want, Time.deltaTime * 0.5f);
            bool show = down < 0.995f; if (sand.gameObject.activeSelf != show) sand.gameObject.SetActive(show);
            if (show) sand.position = at + Vector3.down * (Deep * down);
            if (Mathf.Abs(down - was) > 1e-6f && show && !stood && Time.time >= puff)
            {
                puff = Time.time + 1.6f; if (dust == null) dust = new HandBits(); var c = new Color(0.85f, 0.70f, 0.42f, 0f);
                dust.Throw(HandBits.Sort.Steam, at + frame * new Vector3(Random.Range(-1.2f, 1.2f), 0.3f, 1.4f), Vector3.up * 0.35f, 0.7f, 0.3f, 0.5f, 3f, c, c * 0.85f, at.y);
            }
        }

        void LateUpdate() { if (set && dust != null) dust.Draw(0); }
    }
}
