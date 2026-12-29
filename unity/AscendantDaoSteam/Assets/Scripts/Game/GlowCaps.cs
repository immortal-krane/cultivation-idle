// Fungus that shines at night round the four venom pools of the frog-catchers' trail (Myriad Venom Jungle). Small caps stand in clumps in
// the grass outside each rim, pale by day; from dusk they give off a blue-green light and the pool itself lies in it, up and down as slowly
// as breath. They only stand there: nothing is gathered, asked, given or saved.
//
// It starts itself. One clump is set down a frame; -noglowcaps leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class GlowCaps : MonoBehaviour
    {
        const string Jungle = "venomJungle"; const int Clumps = 9; const float Wakes = 190f, Sleeps = 220f, Floor = 62f; // the hollow the pools lie in is level, at this height
        // as the land's plan has them (its east is -x, its north -z), and how far out the grass begins
        static readonly Vector4[] Pools = { new Vector4(-3740f, Floor, 5620f, 11.6f), new Vector4(-3700f, Floor, 5668f, 11.6f), new Vector4(-3768f, Floor, 5662f, 7.2f), new Vector4(-3674f, Floor, 5628f, 7.2f) };

        struct One { public Transform t; public MeshRenderer r; public float own; public bool there; public int tries; }
        readonly One[] all = new One[4 * Clumps]; readonly Light[] shine = new Light[4]; Transform root; MaterialPropertyBlock block; int turn; float was = -1f;

        public static GlowCaps Here { get; private set; }
        /// <summary>For the checks: how many clumps stand, how bright they are now, and a way to have none.</summary>
        public int Standing { get; private set; }
        public float Bright { get { return root != null && root.gameObject.activeSelf ? Mathf.Max(0f, was) : 0f; } }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Glow caps"); DontDestroyOnLoad(go); Here = go.AddComponent<GlowCaps>(); Here.none = Route.Flag("-noglowcaps");
        }

        void OnDestroy() { if (Here == this) Here = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        static void Cap(HandMesh h, Vector3 foot, float tall, float wide, Color cap)
        {
            Color stalk = HandMesh.Ink("#b9c9b8", 0.22f), under = HandMesh.Ink("#a8f0dc", 1f);
            h.Turned(foot, stalk, 6, new Vector2(wide * 0.34f, -0.12f), new Vector2(wide * 0.2f, tall * 0.8f));
            h.Turned(foot, under, 8, new Vector2(wide * 0.2f, tall * 0.8f), new Vector2(wide, tall * 0.74f)); // the gills shine most
            h.Turned(foot, cap, 8, new Vector2(wide, tall * 0.74f), new Vector2(wide * 0.8f, tall * 0.92f), new Vector2(wide * 0.36f, tall), new Vector2(0f, tall * 1.03f));
        }

        void Make()
        {
            root = new GameObject("caps").transform; root.SetParent(transform, false); block = new MaterialPropertyBlock(); var kinds = new Mesh[3];
            for (int k = 0; k < 3; k++)
            {
                int kind = k;
                kinds[k] = HandMesh.Get("glow-caps-" + k, h =>
                {
                    var rnd = new System.Random(41 + kind); Color cap = HandMesh.Ink(kind == 1 ? "#5a86a8" : "#4f9c8c", 0.5f);
                    for (int i = 0; i < 4 + kind; i++)
                    {
                        float a = i * 2.39996f, r = i == 0 ? 0f : 0.2f + 0.1f * i, tall = (i == 0 ? 0.52f : 0.2f) + 0.2f * (float)rnd.NextDouble();
                        Cap(h, new Vector3(Mathf.Cos(a) * r, 0f, Mathf.Sin(a) * r), tall, tall * 0.42f, cap);
                    }
                });
            }
            for (int i = 0; i < all.Length; i++)
            {
                var go = new GameObject("clump " + i, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.GetComponent<MeshFilter>().sharedMesh = kinds[i % 3];
                var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; go.SetActive(false); all[i] = new One { t = go.transform, r = r, own = i * 1.7f };
            }
            for (int p = 0; p < 4; p++)
            {
                var go = new GameObject("shine " + p); go.transform.SetParent(root, false); go.transform.localPosition = (Vector3)Pools[p] + Vector3.up * 2.6f; var l = shine[p] = go.AddComponent<Light>();
                l.type = LightType.Point; l.color = new Color(0.42f, 1f, 0.8f); l.range = Pools[p].w + 6f; l.shadows = LightShadows.None; l.enabled = false;
            }
        }

        void Update()
        {
            bool stands = root != null && root.gameObject.activeSelf; if (!stands && (none || TileStreamer.HereId != Jungle)) return; // in every other land this is all it costs
            var cam = Camera.main; if (cam == null) return; var follow = cam.GetComponent<FollowCamera>(); var you = follow != null && follow.target != null ? follow.target.position : cam.transform.position;
            bool near = !none && TileStreamer.HereId == Jungle && Underground.Now == null && Flat(you, new Vector3(-3720f, 0f, 5640f)) < (stands ? Sleeps : Wakes);
            if (near != stands) { if (root == null) Make(); root.gameObject.SetActive(near); was = -1f; } if (!near) return;
            if (Standing < all.Length) Seek();

            float dark = DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f; if (dark <= 0f && was == 0f) return; was = dark;
            for (int i = 0; i < all.Length; i++)
            {
                if (!all[i].there) continue; block.SetColor(HandMesh.Glow, new Color(0.2f, 0.95f, 0.72f) * (1.5f * dark * (0.82f + 0.18f * Mathf.Sin(Time.time * 0.7f + all[i].own)))); all[i].r.SetPropertyBlock(block);
            }
            for (int p = 0; p < 4; p++) { shine[p].enabled = dark > 0.02f; shine[p].intensity = 1.7f * dark * (0.88f + 0.12f * Mathf.Sin(Time.time * 0.7f + p * 2f)); }
        }

        /// <summary>One clump a frame: level ground outside the rim, further out with each try. A clump for which there is none is let be.</summary>
        void Seek()
        {
            for (int k = 0; k < all.Length; k++)
            {
                int i = (turn + k) % all.Length; if (all[i].there || all[i].tries >= 24) continue; turn = i + 1; int n = all[i].tries, c = i % Clumps; var p = Pools[i / Clumps];
                float a = c * Mathf.PI * 2f / Clumps + 0.35f * Mathf.Sin(i * 3.1f) + n * 0.21f, r = p.w + 0.6f * Mathf.Abs(Mathf.Sin(i * 5.3f)) + n * 0.15f; RaycastHit hit;
                if (!Physics.Raycast(new Vector3(p.x + Mathf.Sin(a) * r, Floor + 14f, p.z + Mathf.Cos(a) * r), Vector3.down, out hit, 20f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return; // not loaded yet: the same again later
                all[i].tries++;
                if (hit.normal.y < 0.9f || Mathf.Abs(hit.point.y - Floor) > 0.9f) return; // a tree, a rock or one of the tall caps
                all[i].t.SetPositionAndRotation(hit.point, Quaternion.Euler(0f, i * 137.5f, 0f)); all[i].t.gameObject.SetActive(true); all[i].there = true; Standing++; was = -1f; return;
            }
        }
    }
}
