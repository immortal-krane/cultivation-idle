// Somebody with a lantern on a height far off, now in one land and now in another: they stand and look, and when one comes nearer
// the light goes out and nobody is there. Seen at dusk and before dawn, in clear air, and not often. Nothing is said of them
// anywhere, and nothing is asked, given or saved.
//
// It starts itself, and out of its hours it asks for the hour and no more. -nofarlantern leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FarLantern : MonoBehaviour
    {
        const float Least = 120f, Most = 210f, Goes = 75f, Stays = 240f, Above = 9f;

        public static FarLantern Here { get; private set; }
        /// <summary>For the checks: whether they stand there now, how bright the lantern is, where, and a way to have none.</summary>
        public bool Stands { get { return stands; } }
        public float Lit { get; private set; }
        public Vector3 At { get { return root != null ? root.position : Vector3.zero; } }
        [NonSerialized] public bool none;
        /// <summary>Look for a place at once, whatever the time since the last.</summary>
        public void Soon() { next = 0f; Anew(); }

        // Why nobody stands there yet, counted since the looking began in this land; said once in the log after a minute of it.
        const int NotIn = 0, Low = 1, NoTop = 2, NoGround = 3, Built = 4, Steep = 5, Wet = 6, Between = 7, Trees = 8, Nobody = 9; readonly int[] no = new int[10]; int looks; float top; bool told; string sought;
        void Anew() { Array.Clear(no, 0, no.Length); looks = 0; top = -999f; told = false; sought = TileStreamer.HereId; }
        /// <summary>For the log and the checks.</summary>
        public string Told { get { return (Hour() ? "" : "not the hour or the weather for it now; ") + looks + " places looked at, the highest " + (looks > 0 ? top.ToString("0.0") : "?") + " m over their eye (" + Above.ToString("0") + " asked): " + no[Low] + " too low, " + no[NoTop] + " with the skyline too near, " + no[NoGround] + " with no ground there, " + no[Built] + " with something standing there, " + no[Steep] + " too steep, " + no[Wet] + " in water or another land, " + no[Between] + " with something in between, " + no[Trees] + " behind trees, " + no[Nobody] + " with nobody to stand there; " + no[NotIn] + " times the land was not in yet"; } }

        Transform root; Renderer lamp; Light glow; MaterialPropertyBlock block; string land; bool stands; float next, since; int turn; Walker walker;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Far lantern"); DontDestroyOnLoad(go); Here = go.AddComponent<FarLantern>(); Here.none = Route.Flag("-nofarlantern"); Here.next = 240f;
        }

        void OnDestroy() { if (Here == this) Here = null; }

        static bool Hour()
        {
            var clock = DayClock.Now; if (clock == null || Underground.Now != null || !(DayClock.Within(clock.hour, 18.8f, 22.5f) || DayClock.Within(clock.hour, 4.2f, 5.9f))) return false;
            var sky = Weather.Here; return sky == null || sky.Falling < 0.15f && sky.Mist < 0.5f;
        }

        void Update()
        {
            if (!stands && Lit <= 0f) { if (none || Time.time < next || !Hour()) return; next = Time.time + 1f / 6f; if (sought != TileStreamer.HereId) Anew(); Seek(); if (!stands && !told && looks + no[NotIn] >= 360) { told = true; Debug.Log("[Far lantern] nobody yet in " + sought + ": " + Told); } return; }
            if (root == null) { stands = false; Lit = 0f; return; }
            if (stands && (none || !Hour() || land != TileStreamer.HereId || Time.time - since > Stays || Near() < Goes)) { stands = false; next = Time.time + UnityEngine.Random.Range(420f, 1100f); sought = null; }
            Lit = Mathf.MoveTowards(Lit, stands ? 1f : 0f, Time.deltaTime / 1.6f);
            if (Lit <= 0f) { Destroy(root.gameObject); root = null; return; } // the light first; then there is nobody
            block.SetColor(HandMesh.Glow, new Color(1f, 0.68f, 0.32f) * (4.5f * Lit * (0.93f + 0.07f * Mathf.Sin(Time.time * 4.7f)))); lamp.SetPropertyBlock(block); glow.intensity = 5f * Lit;
        }

        float Near() { var d = walker != null ? walker.transform.position - root.position : Vector3.one * 999f; return d.magnitude; }

        /// <summary>Six ways looked a second, one at a time: the skyline there, far enough off, higher than they are, firm, and in plain sight.</summary>
        void Seek()
        {
            if (walker == null) walker = FindAnyObjectByType<Walker>(); var world = TileStreamer.World; var cam = Camera.main; var here = Land.Now; if (walker == null || world == null || cam == null || here == null || here.crowd == null || here.crowd.looks == null) { no[NotIn]++; return; }
            var from = walker.transform.position + Vector3.up * 1.7f;
            // The skyline that way: the steepest of the ground from near to far. Nothing nearer hides it, so only what stands on the ground still can.
            float a = turn++ * 2.39996f, far = 0f, high = 0f, steep = float.MinValue; var way = new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)); looks++;
            for (float d = 20f; d <= Most; d += 10f) { float h = world.CoarseHeight(from.x + way.x * d, from.z + way.z * d), up = (h - from.y) / d; if (up > steep) { steep = up; far = d; high = h; } }
            top = Mathf.Max(top, high - from.y); if (far < Least) { no[NoTop]++; return; } if (high < from.y + Above) { no[Low]++; return; } var p = from + way * far;
            RaycastHit hit; if (!Physics.Raycast(new Vector3(p.x, high + 60f, p.z), Vector3.down, out hit, 120f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { no[NoGround]++; return; } if (!(hit.collider is TerrainCollider)) { no[Built]++; return; } if (hit.normal.y < 0.8f) { no[Steep]++; return; }
            bool hot; if (Waters.Over(hit.point, out hot) > hit.point.y - 0.2f || world.LandAt(hit.point) != TileStreamer.HereId) { no[Wet]++; return; }
            if (Physics.Linecast(from, hit.point + Vector3.up * 1.9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) { no[Between]++; return; }
            if (Hidden(from, hit.point)) { no[Trees]++; return; }
            if (!Make(here.crowd, hit.point, from)) { no[Nobody]++; next = Time.time + 60f; return; }
            land = TileStreamer.HereId; since = Time.time; stands = true; return;
        }

        /// <summary>Whether a tree stands at the lantern or in the way to it. The woods are solid only close round the cultivator, so no ray meets them: the lists of trees are asked instead.</summary>
        public static bool Hidden(Vector3 from, Vector3 at)
        {
            var to = at + Vector3.up * 1.8f; int n = Mathf.CeilToInt(Vector3.Distance(from, to) / 2.5f);
            foreach (var l in Land.All)
            {
                if (l == null || l.wilds == null) continue; if (l.wilds.InCrown(at + Vector3.up * 1.2f)) return true;
                for (int i = n; i > 0; i--) if (l.wilds.InCrown(Vector3.Lerp(from, to, (float)i / n))) return true;
            }
            return false;
        }

        bool Make(Crowd crowd, Vector3 at, Vector3 you)
        {
            int look = Array.FindIndex(crowd.looks, l => l.prefab != null && !l.name.StartsWith("child", StringComparison.Ordinal)); if (look < 0) return false; if (block == null) block = new MaterialPropertyBlock();
            root = new GameObject("somebody far off").transform; root.SetParent(transform, false); var face = you - at; face.y = 0f; root.SetPositionAndRotation(at, Quaternion.LookRotation(face));
            var body = Instantiate(crowd.looks[look].prefab, root); body.transform.localPosition = Vector3.zero; body.transform.localRotation = Quaternion.identity; foreach (var c in body.GetComponentsInChildren<Collider>(true)) Destroy(c);
            foreach (var g in body.GetComponentsInChildren<LODGroup>(true)) g.ForceLOD(g.lodCount - 1); foreach (var r in body.GetComponentsInChildren<Renderer>(true)) r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var figure = body.GetComponentInChildren<Figure>(true); if (figure != null) figure.BeginLoop("Stand", 0.4f);
            // The lantern on a staff in the ground beside them: no hand has to hold it.
            var go = new GameObject("lantern", typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(root, false); go.transform.localPosition = new Vector3(0.55f, 0f, 0.2f);
            go.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get("far-lantern", h =>
            {
                Color wood = HandMesh.Ink("#4f3a28"), paper = HandMesh.Ink("#ffd79a", 1f);
                h.Box(new Vector3(0f, 1.1f, 0f), new Vector3(0.05f, 2.2f, 0.05f), wood); h.Box(new Vector3(0.14f, 2.16f, 0f), new Vector3(0.34f, 0.04f, 0.04f), wood); h.Box(new Vector3(0.28f, 1.88f, 0f), new Vector3(0.3f, 0.42f, 0.3f), paper); h.Box(new Vector3(0.28f, 2.11f, 0f), new Vector3(0.34f, 0.04f, 0.34f), wood);
            });
            lamp = go.GetComponent<MeshRenderer>(); lamp.sharedMaterial = HandMesh.Paint; lamp.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            var l2 = new GameObject("glow"); l2.transform.SetParent(go.transform, false); l2.transform.localPosition = new Vector3(0.28f, 1.88f, 0.4f); glow = l2.AddComponent<Light>(); glow.type = LightType.Point; glow.color = new Color(1f, 0.74f, 0.42f); glow.range = 7f; glow.intensity = 0f; glow.shadows = LightShadows.None;
            return true;
        }
    }
}
