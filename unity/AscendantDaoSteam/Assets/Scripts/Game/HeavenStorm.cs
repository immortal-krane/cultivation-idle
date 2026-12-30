// The Heavenly Lightning Tribulation, for the eye: the sky closes over who breaks through to a great realm, and as many bolts as fell (five at the
// most) come down about them, the last on themselves. Then the page tells what came of it, as before, and the sky opens.
//
// Only what is seen. The engine has decided it all before the first bolt, and it is saved: whoever leaves in the middle of it loses nothing, and the key
// for cultivation goes straight to the page. No sound of its own. Under the ground or in a house there is only the page. -noheavenstorm leaves it out.
//
// The light comes at most once in 1.5 s, one soft rise and fall, less than the weather's own lightning (Thunder.cs), which waits meanwhile. With the calm
// setting the picture never lights up: the sky darkens, and the bolts are pale lines that come and go slowly.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class HeavenStorm : MonoBehaviour
    {
        const int Most = 5, Overhead = ~(1 << 2 | 1 << 7); // as Weather.cs looks for a roof
        const float Gathers = 2f, Apart = 1.5f, Stays = 2.2f, Clears = 3.5f, Bright = 0.32f, High = 60f;
        static readonly Color Pale = new Color(0.86f, 0.92f, 1f, 1f);

        static HeavenStorm here;
        /// <summary>It is going on, and its page waits.</summary>
        public static bool On { get { return here != null && here.enabled && !here.over; } }

        /// <summary>For the checks: the bolts so far, the shortest time between two, the brightest the picture was lit, how dark it is now, the light of the bolt now; as if the calm setting were on; and bolts without end, to measure.</summary>
        internal static int Bolts { get; private set; }
        internal static float Closest { get; private set; }
        internal static float Lit { get; private set; }
        internal static float Dark { get { return here != null && here.enabled ? here.dark : 0f; } }
        internal static float Glow { get { return here != null && here.enabled ? here.glow : 0f; } }
        internal static bool calmForTest, endless;

        float age, next, dark, glow, since, look; int bolts, fallen; bool over, calm, told; Action last; Rig rig; DayLight day; Transform bolt; Light near; Mesh mesh; MaterialPropertyBlock own; MeshRenderer shape;

        /// <summary>Begins it, if there is one to see: `words` as the engine tells the storm ("All 5 bolts stood through", "Struck down by bolt 3 of 5"), whose first number is how many fell. `last` is called once, as the last comes down. False: nothing begins, and nothing is called.</summary>
        public static bool Begin(string words, Action last)
        {
            if (string.IsNullOrEmpty(words) || Route.Flag("-noheavenstorm") || Application.isBatchMode || Weather.Here == null || Underground.Now != null || Housed()) return false;
            var rig = FindAnyObjectByType<Rig>(); if (rig == null || rig.walker == null || rig.Holding) return false;
            if (here == null) here = new GameObject("Heaven's storm").AddComponent<HeavenStorm>(); here.Start_(rig, First(words), last); return true;
        }

        /// <summary>No more of it: the page may come.</summary>
        public static void End() { if (On) here.Over(); }

        /// <summary>For the checks: over, and nothing of it left.</summary>
        internal static void Cease() { End(); if (here == null) return; here.Quiet(); here.dark = 0f; if (Weather.Here != null) Weather.Here.heaven = 0f; }

        static int First(string words) { int n = 0; foreach (char c in words) { if (c >= '0' && c <= '9') n = Mathf.Min(999, n * 10 + (c - '0')); else if (n > 0) break; } return Mathf.Max(1, n); }
        static bool Housed() { foreach (var d in Doorway.All) if (d != null && d.Occupied) return true; return false; }

        void Start_(Rig r, int fell, Action then)
        {
            rig = r; last = then; bolts = Mathf.Min(Most, fell); fallen = 0; age = 0f; next = Gathers; look = 0f; over = told = false; calm = Settings.CalmCamera || calmForTest; Bolts = 0; Closest = 99f; Lit = 0f; day = FindAnyObjectByType<DayLight>(); enabled = true;
            if (Thunder.Here != null) Thunder.Here.Soon(Gathers + bolts * Apart + Stays + 15f); // two storms would be two lights
        }

        void Over() { over = true; if (!told) { told = true; var l = last; last = null; if (l != null) l(); } }

        void OnDestroy() { Quiet(); if (Weather.Here != null) Weather.Here.heaven = 0f; if (bolt != null) Destroy(bolt.gameObject); if (mesh != null) Destroy(mesh); if (here == this) here = null; }

        /// <summary>The bolt and its light are gone.</summary>
        void Quiet() { if (glow > 0f && day != null) day.flash = 0f; glow = 0f; if (bolt != null) bolt.gameObject.SetActive(false); }

        void Update()
        {
            float dt = Time.deltaTime; age += dt; since += dt;
            if (!over && Time.time >= look) { look = Time.time + 0.5f; if (rig == null || rig.walker == null || rig.Holding || Underground.Now != null || Housed()) Over(); } // they went where no sky is
            dark = Mathf.MoveTowards(dark, over ? 0f : 1f, dt / (over ? Clears : Gathers)); if (Weather.Here != null) Weather.Here.heaven = Mathf.SmoothStep(0f, 1f, dark);
            if (!over && age >= next)
            {
                if (fallen < bolts || endless) { bool final = fallen == bolts - 1 && !endless; Strike(final); fallen++; next = age + (final ? Stays : Apart); /* counted from this one: after a frame that took long two never come together */ if (final && !told) { told = true; var l = last; last = null; if (l != null) l(); } }
                else Over();
            }
            if (glow > 0f) Shine();
            if (over && dark <= 0f && glow <= 0f) enabled = false;
        }

        void Shine()
        {
            float rises = calm ? 0.5f : 0.14f, fades = calm ? 0.8f : 1f; if (since >= rises + fades) { Quiet(); return; }
            glow = Mathf.Max(0.001f, since < rises ? Mathf.SmoothStep(0f, 1f, since / rises) : Mathf.Pow(1f - (since - rises) / fades, 2f));
            own.SetColor(HandMesh.Glow, Pale * (glow * (calm ? 0.45f : 2.4f))); shape.SetPropertyBlock(own); bolt.gameObject.SetActive(since < rises || glow > 0.06f);
            if (calm) return; near.intensity = 5f * glow; if (day != null) { day.flash = Bright * glow; Lit = Mathf.Max(Lit, day.flash); }
        }

        void Strike(bool final)
        {
            if (Bolts > 0) Closest = Mathf.Min(Closest, since); Bolts++; if (bolt == null) Make(); var you = rig.walker.transform.position; var cam = Camera.main; float ahead = cam != null ? cam.transform.eulerAngles.y : 0f; var at = you; RaycastHit hit;
            if (final) at = Physics.Raycast(you + Vector3.up * High, Vector3.down, out hit, High - 2.3f, Overhead, QueryTriggerInteraction.Ignore) ? hit.point : you + Vector3.up * 1.95f; // on what is over them, or on themselves
            else
                for (int i = 0; i < 5; i++)
                {
                    // Before the eye, now to the left, now to the right; not on anybody.
                    at = you + Quaternion.Euler(0f, ahead + UnityEngine.Random.Range(12f, 42f) * ((fallen + i & 1) == 0 ? 1f : -1f), 0f) * Vector3.forward * UnityEngine.Random.Range(5f, 11f);
                    if (!Physics.Raycast(at + Vector3.up * High, Vector3.down, out hit, High + 30f, Overhead, QueryTriggerInteraction.Ignore)) break;
                    if (hit.collider is CharacterController || hit.collider is CapsuleCollider && hit.collider.name != "Trunk") { at = you + Vector3.up * 1.95f; continue; }
                    at = hit.point; if (hit.normal.y > 0.8f && Mathf.Abs(at.y - you.y) < 3f) Marks.Scorch(at, 1.3f, 40f); break;
                }
            bolt.SetPositionAndRotation(at, Quaternion.Euler(0f, UnityEngine.Random.value * 360f, 0f)); since = 0f; glow = 0.001f;
        }

        void Make()
        {
            var go = new GameObject("Bolt"); bolt = go.transform; bolt.SetParent(transform, false); var dice = new System.Random(4099); Func<float> off = () => (float)dice.NextDouble() - 0.5f;
            mesh = HandMesh.Asset("Heaven's bolt", h =>
            {
                var from = Vector3.zero;
                for (int i = 1; i <= 16; i++)
                {
                    float up = i * 6.5f; var to = new Vector3(off() * 5f, up, off() * 5f); h.Rod(from, to, 0.055f, 0.065f, Pale, Pale, 4);
                    if (i == 5 || i == 9 || i == 12) { var a = to; float way = off() > 0f ? 1f : -1f; for (int k = 1; k <= 4; k++) { var b = a + new Vector3(way * (2.4f + off() * 2f), -3.6f, off() * 4f); h.Rod(a, b, 0.045f - k * 0.008f, 0.037f - k * 0.008f, Pale, Pale, 3); a = b; } } // a fork, which reaches no ground
                    from = to;
                }
            });
            go.AddComponent<MeshFilter>().sharedMesh = mesh; shape = go.AddComponent<MeshRenderer>(); shape.sharedMaterial = HandMesh.Paint; shape.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; own = new MaterialPropertyBlock();
            near = new GameObject("Light").AddComponent<Light>(); near.transform.SetParent(bolt, false); near.transform.localPosition = Vector3.up * 1.5f; near.type = LightType.Point; near.range = 22f; near.color = Pale; near.shadows = LightShadows.None; near.intensity = 0f; go.SetActive(false);
        }
    }
}
