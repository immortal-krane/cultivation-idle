// Three trading junks of the Thousand Isles that go to sea and come back (L2474): the red one of Pearlhaven to the roads under Goldsteps, Goldsteps' own down to the Lotus Ring, and the one by the cove to the roads off Pearlhaven. Each leaves
// its mooring in the morning, lies some hours where it was bound, and is home before dark. The other seven stay where they are.
//
// As with the fishing boats, where each is follows from the hour alone: nothing is kept, nothing is asked of the engine. They are to be seen, not to be used: no way aboard and nothing solid. The land's plan no longer builds these three
// (Regions/thousandIsles.json, "afloat"); in a world that still has them, built and solid, none sails. The ways were laid on the land's measured sea bed with 2.6 m of water or more, 14 m to each side. -nojunks leaves them out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class TradeJunks : MonoBehaviour
    {
        sealed class Junk
        {
            public readonly string model; public readonly float facing, leaves, turns; public readonly Vector2[] way; public readonly float[] gone; public readonly float length;
            public Transform t; public ResourceRequest coming; public readonly GameObject[] crew = new GameObject[2]; public readonly ResourceRequest[] hands = new ResourceRequest[2]; public bool built, asked, lacks;
            /// <summary>The way in east and north, as it is measured; kept in the world's own metres.</summary>
            public Junk(string model, float facing, float leaves, float turns, params float[] en)
            {
                this.model = model; this.facing = facing; this.leaves = leaves; this.turns = turns; way = new Vector2[en.Length / 2]; gone = new float[way.Length];
                for (int i = 0; i < way.Length; i++) { way[i] = new Vector2(-en[i * 2], -en[i * 2 + 1]); if (i > 0) gone[i] = gone[i - 1] + Vector2.Distance(way[i - 1], way[i]); } length = gone[gone.Length - 1];
            }
        }
        readonly Junk[] all =
        {
            new Junk("junkRed", 200f, 6.5f, 13f, 9178, -2222, 9290, -2390, 9338, -2430, 9426, -2446, 9778, -2454, 9882, -2422),
            new Junk("junk", 200f, 8f, 14f, 9840, -2200, 9960, -2928, 9904, -3000),
            new Junk("junk", 60f, 9.5f, 15.5f, 8685, -2383, 9021, -2399),
        };
        /// <summary>The kit's models the build keeps ready for them (HouseDeal.cs).</summary>
        public static readonly string[] Models = { "junk", "junkRed" };

        const string Isles = "thousandIsles"; const float Pace = 3.2f, Round = 0.45f, Bend = 14f, Seen = 950f, Near = 120f; // metres a second; hours it takes to come about; how long a bend is; from how far one sees them, and who is aboard
        static readonly Vector3[] Stands = { new Vector3(1.5f, 3.55f, -9f), new Vector3(-1.6f, 1.35f, 5.4f) }; static readonly string[] Who = { "porter", "farmer" };
        Rig rig; float look, level = float.NaN; bool here;

        public static TradeJunks Here { get; private set; }
        public int Many { get { return all.Length; } }
        /// <summary>For the check: where one is drawn now, or nothing; where its mooring is; whether the land has it built and solid there; and whether its model is missing.</summary>
        public Transform Drawn(int i) { return all[i].t != null && all[i].t.gameObject.activeSelf ? all[i].t : null; }
        public Vector3 Mooring(int i) { return new Vector3(all[i].way[0].x, 0f, all[i].way[0].y); }
        public bool Built(int i) { return all[i].built; }
        public bool Lacks(int i) { return all[i].lacks; }
        public float Length(int i) { return all[i].length; }
        public Vector3 Point(int i, float s) { var p = At(all[i], s); return new Vector3(p.x, 0f, p.y); }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nojunks")) return;
            var go = new GameObject("Trading junks"); DontDestroyOnLoad(go); Here = go.AddComponent<TradeJunks>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        static Vector2 At(Junk j, float s)
        {
            s = Mathf.Clamp(s, 0f, j.length); int i = 1; while (i < j.way.Length - 1 && s > j.gone[i]) i++; return Vector2.Lerp(j.way[i - 1], j.way[i], (s - j.gone[i - 1]) / (j.gone[i] - j.gone[i - 1]));
        }

        /// <summary>Which way the line runs there, a bend taken over some metres.</summary>
        static float Runs(Junk j, float s) { var d = At(j, Mathf.Min(s + Bend, j.length)) - At(j, Mathf.Max(s - Bend, 0f)); return Mathf.Atan2(d.x, d.y) * Mathf.Rad2Deg; }

        /// <summary>It gathers way and loses it.</summary>
        static float Ease(float u) { return Mathf.Lerp(u, u * u * (3f - 2f * u), 0.5f); }

        /// <summary>How far out it is at an hour, and how it lies: at its mooring as it was built, and about before it goes either way.</summary>
        static void Lies(Junk j, float hour, float hourSeconds, out float s, out float yaw)
        {
            float takes = Mathf.Clamp(j.length / Pace / Mathf.Max(1f, hourSeconds), 0.2f, 4.7f), h = Mathf.Repeat(hour - j.leaves + Round, 24f) - Round, home = j.turns - j.leaves, rest = j.facing + 180f, first = Runs(j, 0f), last = Runs(j, j.length);
            if (h < 0f) { s = 0f; yaw = Mathf.LerpAngle(rest, first, Mathf.SmoothStep(0f, 1f, 1f + h / Round)); }
            else if (h < takes) { s = Ease(h / takes) * j.length; yaw = Runs(j, s); }
            else if (h < home) { s = j.length; yaw = last + 180f * Mathf.SmoothStep(0f, 1f, 1f + (h - home) / Round); }
            else if (h < home + takes) { s = (1f - Ease((h - home) / takes)) * j.length; yaw = Runs(j, s) + 180f; }
            else { s = 0f; yaw = Mathf.LerpAngle(first + 180f, rest, Mathf.SmoothStep(0f, 1f, (h - home - takes) / Round)); }
        }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 1f; bool now = TileStreamer.HereId == Isles && Underground.Now == null; if (now != here) { here = now; if (!here) Hide(); } if (here) Moorings_(); }
            if (!here) return; // in every other land this is all it costs
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; } var clock = DayClock.Now; if (clock == null || float.IsNaN(level)) return; var you = rig.walker.transform.position;
            for (int i = 0; i < all.Length; i++)
            {
                var j = all[i]; if (j.built || j.lacks || !j.asked) continue; float s, yaw; Lies(j, clock.hour, clock.HourSeconds, out s, out yaw); var p = At(j, s); float off = Vector2.Distance(p, new Vector2(you.x, you.z)); bool show = off < Seen;
                if (show && j.t == null) { if (j.coming == null) j.coming = Resources.LoadAsync<GameObject>("Pieces/" + j.model); if (!j.coming.isDone) continue; Make(j); if (j.t == null) continue; }
                if (j.t == null) continue; if (j.t.gameObject.activeSelf != show) j.t.gameObject.SetActive(show); if (!show) { Man(j, false); continue; }
                float t = Time.time + i * 7f; j.t.SetPositionAndRotation(new Vector3(p.x, level + 0.08f * Mathf.Sin(t * 0.7f), p.y), Quaternion.Euler(0f, yaw, 0f) * Quaternion.Euler(0.7f * Mathf.Sin(t * 0.55f), 0f, 1.1f * Mathf.Sin(t * 0.45f + 1f)));
                Man(j, off < Near && s > 0.5f);
            }
        }

        /// <summary>Once, as the land round each mooring comes in: how high the water lies, and whether the land still has that junk built there.</summary>
        void Moorings_()
        {
            var world = TileStreamer.World; if (world == null) return;
            foreach (var j in all)
            {
                var p = new Vector3(j.way[0].x, 0f, j.way[0].y);
                if (!world.ReadyRound(p, 14f)) { if (float.IsNaN(level) || j.asked || rig == null || (rig.walker.transform.position - p).sqrMagnitude < 250000f) continue; j.asked = true; continue; } // half a kilometre off, one may be at sea whose mooring is not in
                bool hot; if (float.IsNaN(level)) { float w = Waters.Over(p, out hot); level = w > -5f && w < 5f ? w : 0f; }
                bool was = j.built; j.built = Physics.CheckBox(p + Vector3.up * (level + 1f), new Vector3(2f, 0.5f, 2f), Quaternion.identity, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); j.asked = true;
                if (j.built && !was) { Debug.LogWarning("[Trading junks] the land still has the " + j.model + " at " + (-p.x).ToString("0") + " E, " + (-p.z).ToString("0") + " N built: it does not sail"); if (j.t != null) { Man(j, false); Destroy(j.t.gameObject); j.t = null; } }
            }
        }

        void Make(Junk j)
        {
            var made = j.coming.asset as GameObject; if (made == null) { j.lacks = true; Debug.LogError("[Trading junks] no Pieces/" + j.model + ": the land's build makes it (HouseDeal.cs)"); return; }
            j.t = Instantiate(made, transform).transform; j.t.name = "Trading " + j.model; foreach (var c in j.t.GetComponentsInChildren<Collider>(true)) { c.enabled = false; Destroy(c); } foreach (var r in j.t.GetComponentsInChildren<MeshRenderer>(true)) r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On;
        }

        /// <summary>One at the stern and one by the foremast, while one is near enough to see them and it is under way.</summary>
        void Man(Junk j, bool there)
        {
            for (int k = 0; k < Who.Length; k++)
            {
                if (!there) { if (j.crew[k] != null) Destroy(j.crew[k]); j.crew[k] = null; continue; } if (j.crew[k] != null) continue;
                if (j.hands[k] == null) j.hands[k] = Resources.LoadAsync<GameObject>("Cast/" + Who[k]); if (!j.hands[k].isDone || j.hands[k].asset == null) continue;
                var man = j.crew[k] = Instantiate((GameObject)j.hands[k].asset, j.t); man.transform.localPosition = Stands[k]; man.transform.localRotation = Quaternion.identity; foreach (var c in man.GetComponentsInChildren<Collider>()) c.enabled = false;
                var f = man.GetComponentInChildren<Figure>(); if (f != null) f.BeginLoop(f.Has("Wait") ? "Wait" : "Idle", k * 0.4f);
            }
        }

        void Hide() { foreach (var j in all) { Man(j, false); if (j.t != null) Destroy(j.t.gameObject); j.t = null; j.coming = null; j.asked = false; } }
    }
}
