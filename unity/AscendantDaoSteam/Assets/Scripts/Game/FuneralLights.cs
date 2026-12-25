// The lights on the funeral road. By night pale lights stand on both sides of the road the mourners take through Soul Valley, a dozen
// steps apart, far ahead and far behind. The ones beside you are always out: each fades as you come up to it, and is lit again
// when you have gone by. They mark the way and nothing else: nothing is asked, given or saved.
//
// The road is taken from the list of the roads by the shelters (Resources/ShelterRoads.txt), the four that lie along the road from the
// Azure Foothills towards Lantern Rest. It starts itself; -noroadlights plays without it. The lights of the fens are FenLights.cs.
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FuneralLights : MonoBehaviour
    {
        const string Valley = "soulValley"; static readonly string[] Along = { "shelter_soulValley_6", "shelter_soulValley_1", "shelter_soulValley_10", "shelter_soulValley_11" };
        const float Apart = 13f, Aside = 3.4f, High = 1.35f, Out = 7f, Full = 17f, Sight = 85f, Gone = 105f; // metres: between two, from the road's middle, over the ground; out this near, bright from there; bright to here, dark there

        sealed class One { public Vector3 at; public bool stands, never; public float lit, own; public Transform t; public MeshRenderer r; }
        readonly List<One> all = new List<One>(); Land land; Light glow; MaterialPropertyBlock block; Mesh mesh; float next; int turn;

        public static FuneralLights Here { get; private set; }
        /// <summary>For the checks and for measuring: none are lit.</summary>
        public bool none;
        /// <summary>For the checks: how many are lit, how near the nearest of them is, and how many places there are.</summary>
        public int Lit { get; private set; }
        public float Nearest { get; private set; }
        public int Places { get { return all.Count; } }
        /// <summary>For the checks: one that is lit, the nearest beyond so many metres; and how bright the one at a place is.</summary>
        public bool Bright(Vector3 from, float beyond, out Vector3 at) { at = from; float best = float.MaxValue; foreach (var o in all) { float d = Vector3.Distance(o.at, from); if (o.lit > 0.5f && d > beyond && d < best) { best = d; at = o.at; } } return best < float.MaxValue; }
        public float At(Vector3 p) { foreach (var o in all) if ((o.at - p).sqrMagnitude < 0.01f) return o.lit; return -1f; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noroadlights")) return;
            var go = new GameObject("Funeral lights"); DontDestroyOnLoad(go); Here = go.AddComponent<FuneralLights>();
        }

        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            float dark = !none && TileStreamer.HereId == Valley && DayClock.Now != null && Underground.Now == null ? DayClock.Evening(DayClock.Now.hour) : 0f;
            if (dark < 0.02f && Lit == 0) return; // by day, and in every other land, this is all it costs
            var cam = Camera.main; if (cam == null) return; var follow = cam.GetComponent<FollowCamera>(); var you = follow != null && follow.target != null ? follow.target.position : cam.transform.position;
            if (land == null) { Forget(); if (dark < 0.02f) return; land = Land.Of(Valley); if (land == null) return; Lay(); }
            if (Time.time >= next) { next = Time.time + 0.1f; Stand(you); }

            float dt = Time.deltaTime, now = Time.time, score = 0f, least = float.MaxValue; int lit = 0; One best = null;
            foreach (var o in all)
            {
                if (!o.stands) continue; float d = Vector3.Distance(o.at, you); if (d > Gone && o.lit <= 0f) continue;
                float want = dark * Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(Out, Full, d)) * (1f - Mathf.InverseLerp(Sight, Gone, d));
                o.lit = Mathf.MoveTowards(o.lit, want, dt * (want < o.lit ? 1.2f : 0.4f)); bool show = o.lit > 0.01f; if (!show && want <= 0f) o.lit = 0f;
                if (o.t.gameObject.activeSelf != show) o.t.gameObject.SetActive(show); if (!show) continue; lit++; least = Mathf.Min(least, d);
                o.t.position = o.at + Vector3.up * (0.12f * Mathf.Sin(now * 0.6f + o.own)); o.t.localScale = Vector3.one * (0.65f + 0.3f * o.lit);
                block.SetColor(HandMesh.Glow, new Color(0.78f, 0.86f, 1f) * (3.6f * o.lit * (0.92f + 0.08f * Mathf.Sin(now * 2.1f + o.own * 3f)))); o.r.SetPropertyBlock(block);
                float s = o.lit / (1f + d * 0.05f); if (s > score) { score = s; best = o; }
            }
            Lit = lit; Nearest = lit > 0 ? least : 0f; if (glow == null) return; glow.enabled = best != null; if (best != null) { glow.transform.position = best.t.position; glow.intensity = 2.6f * best.lit; }
        }

        void Forget() { foreach (var o in all) if (o.t != null) Destroy(o.t.gameObject); all.Clear(); Lit = 0; Nearest = 0f; if (glow != null) glow.enabled = false; }

        /// <summary>Where they will stand, by the list alone: one side of the road and the other in turn. How high is found when somebody comes near (Stand).</summary>
        void Lay()
        {
            var text = Resources.Load<TextAsset>("ShelterRoads"); if (text == null || land.sites == null) return; var c = CultureInfo.InvariantCulture; var lines = text.text.Split('\n'); bool left = false;
            foreach (var id in Along)
            {
                var site = land.sites.Find(id); var line = System.Array.Find(lines, l => l.StartsWith(id + "|")); if (site == null || line == null) continue; var part = line.Trim().Split('|'); if (part.Length < 3) continue;
                var road = new List<Vector3>(); foreach (var p in part[2].Split(' ')) { var en = p.Split(','); float e, n; if (en.Length == 2 && float.TryParse(en[0], NumberStyles.Float, c, out e) && float.TryParse(en[1], NumberStyles.Float, c, out n)) road.Add(new Vector3(-e, site.at.y, -n)); }
                float gone = Apart * 0.5f;
                for (int i = 1; i < road.Count; i++)
                {
                    var step = road[i] - road[i - 1]; gone += step.magnitude; if (gone < Apart) continue; gone -= Apart; step.Normalize(); left = !left;
                    var at = road[i] + new Vector3(-step.z, 0f, step.x) * (left ? Aside : -Aside); bool near = false;
                    foreach (var o in all) { float x = o.at.x - at.x, z = o.at.z - at.z; if (x * x + z * z < 81f) near = true; } // two stretches share a piece of the road
                    if (!near) all.Add(new One { at = at, own = all.Count * 1.7f });
                }
            }
            if (all.Count == 0) Debug.LogWarning("[Funeral lights] the list of roads is of another build: none stand");
        }

        /// <summary>One place looked at each time, near the player: on open ground, dry, with nothing standing there.</summary>
        void Stand(Vector3 you)
        {
            for (int k = 0; k < all.Count; k++)
            {
                turn = (turn + 1) % all.Count; var o = all[turn]; if (o.stands || o.never) continue; float x = o.at.x - you.x, z = o.at.z - you.z; if (x * x + z * z > Gone * Gone) continue;
                var world = TileStreamer.World; if (world != null && !world.ReadyRound(o.at, 6f)) continue;
                RaycastHit hit; bool hot; var from = new Vector3(o.at.x, o.at.y + 60f, o.at.z);
                if (!Physics.Raycast(from, Vector3.down, out hit, 120f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.75f || Waters.Over(hit.point, out hot) > hit.point.y - 0.05f
                    || Physics.CheckSphere(hit.point + Vector3.up * High, 0.7f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { o.never = true; return; }
                o.at = hit.point + Vector3.up * High; Make(o); o.stands = true; return;
            }
        }

        void Make(One o)
        {
            if (block == null)
            {
                block = new MaterialPropertyBlock();
                mesh = HandMesh.Get("wonder-ghostlight", h => { var c = HandMesh.Ink("#dff3ff", 1f); h.Turned(new Vector3(0, -0.16f, 0), c, 8, new Vector2(0.001f, 0f), new Vector2(0.11f, 0.05f), new Vector2(0.15f, 0.16f), new Vector2(0.11f, 0.27f), new Vector2(0.001f, 0.32f)); });
                var l = new GameObject("glow"); l.transform.SetParent(transform, false); glow = l.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(0.76f, 0.86f, 1f); glow.range = 8f; glow.intensity = 0f; glow.shadows = LightShadows.None; glow.enabled = false;
            }
            var go = new GameObject("light", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(transform, false); go.transform.position = o.at; go.GetComponent<MeshFilter>().sharedMesh = mesh;
            o.t = go.transform; o.r = go.GetComponent<MeshRenderer>(); o.r.sharedMaterial = HandMesh.Paint; o.r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; go.SetActive(false);
        }
    }
}
