// An object of a new place that is there, or is not, by what the cultivator has done: a mended board, a boat that is home again. The world
// builder puts it down (Editor/LandSpots.cs); whether it is there is the engine's to say (School.Shows). Until it has said, it is not.
//
// Some are no thing of the kit at all (`kind`): smoke over a roof, or smoke that stops (smokeOff), a light, a door that stands open a hand's
// breadth, water that has come back, and ground that has been raked. And small things the kit has no piece for: a patch of new thatch,
// a gong in its frame, a painted hand and seven strokes of grass on a wall, a mask on a string, and a shirt that something wears.
// Steam over a hot pool; and a crane, or three calves, that stay from then on (Resting.cs).
//
// What goes away by what was done is told the other way round: `id` "not:maskGone" is there until that has come true. Several can
// be joined with +, and then all of them must hold: "loftOpen+not:gongMoved".
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Changed : MonoBehaviour
    {
        /// <summary>`kind`: "" for a piece of the kit, or one of these.</summary>
        public static readonly string[] Kinds = { "smoke", "smokeOff", "steam", "crane", "calves", "light", "door", "water", "ground", "thatch", "roof", "gong", "hand", "grass", "mask", "shirt" };
        /// <summary>How far over the ground it is.</summary>
        public float up;
        public string place, id, kind = ""; /* a hole that goes down where the ground has none: it is dark inside */ public bool dark; Renderer[] skins; Collider[] solids; Light[] lamps; float next; bool shown = true, smokes, laid; Resting beasts; string[] ids;

        void Awake()
        {
            Mended.Settle(this);
            if (kind == "light") { Make("changed light", Errand.Lantern, true); var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(transform, false); l.transform.localPosition = new Vector3(0f, 0.3f, 0.1f); l.type = LightType.Point; l.range = 9f; l.color = new Color(1f, 0.76f, 0.45f); l.shadows = LightShadows.None; }
            else if (kind == "door") Make("changed door", Leaf, false); else if (kind == "water") { (flatPool ? Make("changed water", Pool, false) : Make("changed water in stones", Rimmed, false)).localPosition = Vector3.down * up; if (up > 0.3f) { var fall = rod ? Make("changed fall", Fall, false) : Make("changed fall in strands", Strands, false); if (!rod) { strands = fall; drops = new HandBits(); } fall.localPosition = Vector3.down * up; fall.localScale = new Vector3(1f, up, 1f); } } else if (kind == "ground") Make("changed ground", Raked, false).localPosition = Vector3.down * up; else if (Roofs) Make("changed thatch", Thatch, false); else if (kind == "gong") Make("changed gong", Gong, false); else if (kind == "hand") Make("changed hand", Hand, false); else if (kind == "grass") Make("changed grass", Grass, false); else if (kind == "mask") Make("changed mask", Mask, false); else if (kind == "shirt") Make("changed shirt", Shirt, false);
            if (id != null && (id.IndexOf('+') >= 0 || id.StartsWith("not:", System.StringComparison.Ordinal))) ids = id.Split('+'); if (dark) Make("changed dark", h => h.Turned(new Vector3(0f, 0.06f, 0f), HandMesh.Ink("#0e0c0b"), 14, new Vector2(0f, 0f), new Vector2(1.15f, 0f)), false);
            if (Resting.Is(kind)) beasts = Resting.On(gameObject, kind);
            skins = GetComponentsInChildren<Renderer>(true); solids = GetComponentsInChildren<Collider>(true); lamps = GetComponentsInChildren<Light>(true); Show(false);
        }

        Transform Make(string name, System.Action<HandMesh> how, bool shines)
        {
            var go = new GameObject(name); go.transform.SetParent(transform, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(name, how); var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; if (!shines) return go.transform;
            var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, new Color(1f, 0.72f, 0.4f) * 1.6f); r.SetPropertyBlock(b); return go.transform;
        }

        /// <summary>A little water on the ground, lighter to its middle; and, a metre high, what falls into it.</summary>
        static void Pool(HandMesh h) { h.Turned(new Vector3(0f, 0.05f, 0f), HandMesh.Ink("#4f7d84"), 16, new Vector2(1.5f, 0f), new Vector2(0.8f, 0.01f)).Turned(new Vector3(0f, 0.05f, 0f), HandMesh.Ink("#7fa8a8"), 16, new Vector2(0.8f, 0.01f), new Vector2(0f, 0.015f)); }
        /// <summary>The same water where it stands on bare ground: wet earth round it, stones on its edge, and its light part comes on by steps. `-flatpool`: as it was.</summary>
        static void Rimmed(HandMesh h)
        {
            var mid = new Vector3(0f, 0.05f, 0f); h.Turned(new Vector3(0f, 0.015f, 0f), HandMesh.Ink("#4a3b30"), 16, new Vector2(1.95f, 0f), new Vector2(1.6f, 0.02f)).Turned(new Vector3(0f, 0.015f, 0f), HandMesh.Ink("#362b24"), 16, new Vector2(1.6f, 0.02f), new Vector2(1.4f, 0.03f));
            string[] deep = { "#3f676e", "#4a757c", "#56838a", "#638f94" }; float[] far = { 1.5f, 1.15f, 0.8f, 0.45f, 0f }; for (int i = 0; i < deep.Length; i++) h.Turned(mid, HandMesh.Ink(deep[i]), 16, new Vector2(far[i], i * 0.002f), new Vector2(far[i + 1], (i + 1) * 0.002f));
            string[] stone = { "#5b5550", "#4a4541", "#6a635b" }; for (int i = 0; i < 17; i++) { float a = (i + 0.3f * (i * 5 % 3 - 1)) * Mathf.PI * 2f / 17f, r = 1.5f + 0.07f * (i * 7 % 3 - 1), wide = 0.42f + 0.07f * (i * 5 % 4); h.Lump(new Vector3(Mathf.Cos(a) * r, 0.05f, Mathf.Sin(a) * r), new Vector3(wide, 0.2f + 0.05f * (i * 3 % 4), wide * 0.85f), HandMesh.Ink(stone[i * 2 % 3]), 40 + i); }
        }
        static readonly bool flatPool = Route.Flag("-flatpool");
        static readonly bool rod = Route.Flag("-rodfall"); Transform strands; HandBits drops; float splash;
        /// <summary>Water falling a metre: strands wound about each other, ragged, thin where it leaves the lip and wider below. Turned, they seem to run down (LateUpdate).</summary>
        static void Strands(HandMesh h)
        {
            string[] ink = { "#8fb4b6", "#a9c8c8", "#c6dddb", "#9bbfc0", "#dcebe8" };
            for (int s = 0; s < 5; s++)
            {
                float turn = s * Mathf.PI * 0.4f, wide = 0.035f + 0.012f * (s * 2 % 3); Vector3 was = Vector3.zero; for (int i = 0; i <= 14; i++)
                {
                    float y = 1f - i / 14f, a = turn + (1f - y) * (5.5f + 0.6f * s), r = 0.03f + 0.075f * (1f - y); var p = new Vector3(Mathf.Cos(a) * r, 0.03f + 0.97f * y, Mathf.Sin(a) * r);
                    if (i > 0 && (i + s * 3) % 9 != 0) h.Rod(was, p, wide * (1f - 0.45f * y), wide * (1f - 0.45f * y), HandMesh.Ink(ink[(s + i) % 5]), HandMesh.Ink(ink[(s + i + 1) % 5]), 5); was = p;
                }
            }
        }

        void LateUpdate()
        {
            if (strands == null || !shown) return; var cam = Camera.main; if (cam == null || (cam.transform.position - transform.position).sqrMagnitude > 3600f) return;
            strands.localRotation = Quaternion.Euler(0f, Time.time * 420f % 360f, 0f);
            if (Time.time >= splash)
            {
                splash = Time.time + 0.16f; var foot = transform.position + Vector3.down * (up - 0.08f); drops.Throw(HandBits.Sort.Drops, foot, Vector3.up * 1.2f, 0.9f, 0.5f, 0.035f, 0.5f, new Color(0.86f, 0.95f, 0.96f, 0.8f), new Color(0.7f, 0.86f, 0.88f, 0.6f), foot.y);
                if (Random.value < 0.25f) drops.Throw(HandBits.Sort.Rings, foot, Vector3.zero, 0f, 0.6f, 0.7f, 1.2f, new Color(0.9f, 0.97f, 0.97f, 0.5f), new Color(0.75f, 0.88f, 0.9f, 0.3f), foot.y);
            }
            drops.Draw(0);
        }

        static void Fall(HandMesh h) { h.Rod(new Vector3(0f, 0.05f, 0f), new Vector3(0f, 1f, 0f), 0.09f, 0.05f, HandMesh.Ink("#a9c8c8")); }
        /// <summary>Earth that a rake has been drawn over: low ridges, side by side.</summary>
        static void Raked(HandMesh h) { for (int i = 0; i < 9; i++) h.Box(new Vector3((i - 4) * 0.24f, 0.01f, 0f), new Vector3(0.17f, 0.08f, 1.7f), HandMesh.Ink(i % 2 == 0 ? "#6b5238" : "#745b40"), Quaternion.identity, 0.45f, 0.95f); }

        /// <summary>One leaf on its hinge, and the dark of the gap behind it. It looks along +Z.</summary>
        static void Leaf(HandMesh h)
        {
            Color wood = HandMesh.Ink("#4f3b2b"), edge = HandMesh.Ink("#3b2c21"), dark = HandMesh.Ink("#0e0c0b"); h.Box(new Vector3(0f, 1.05f, 0.02f), new Vector3(1.06f, 2.1f, 0.02f), dark);
            var turn = Quaternion.Euler(0f, -34f, 0f); var hinge = new Vector3(-0.52f, 0f, 0.05f); h.Box(hinge + turn * new Vector3(0.52f, 1.05f, 0f), new Vector3(1.04f, 2.1f, 0.06f), wood, turn);
            foreach (float y in new[] { 0.35f, 1.75f }) h.Box(hinge + turn * new Vector3(0.52f, y, 0.045f), new Vector3(0.96f, 0.12f, 0.04f), edge, turn);
        }

        // ------------------------------------------------------------ the small things. Each looks along +Z, as it stands or hangs.

        /// <summary>New reed on an old roof, as large as a table and a shade lighter: a bundle beside a bundle, flat, along the way the rain runs. It lies as the roof lies (Lay).</summary>
        static void Thatch(HandMesh h)
        {
            for (int i = 0; i < 11; i++) h.Box(new Vector3((i - 5) * 0.145f, 0.05f, (i * 7 % 5 - 2) * 0.03f), new Vector3(0.15f, 0.09f, 1.35f + (i * 3 % 4) * 0.05f), HandMesh.Ink(i % 3 == 0 ? "#d6bd7d" : i % 3 == 1 ? "#ccb06c" : "#dcc68c"), Quaternion.identity, 0.7f, 0.98f);
            foreach (float z in new[] { -0.42f, 0.42f }) h.Box(new Vector3(0f, 0.1f, z), new Vector3(1.62f, 0.03f, 0.04f), HandMesh.Ink("#8f7440"));
        }
        /// <summary>No larger than a tray, in a frame of two posts, with its stick on a hook.</summary>
        static void Gong(HandMesh h)
        {
            Color wood = HandMesh.Ink("#5a3d29"), bronze = HandMesh.Ink("#a9803c"), light = HandMesh.Ink("#c79c52"), cord = HandMesh.Ink("#7d2f22");
            foreach (float x in new[] { -0.36f, 0.36f }) h.Box(new Vector3(x, 0.55f, 0f), new Vector3(0.06f, 1.1f, 0.06f), wood).Box(new Vector3(x, 0.03f, 0f), new Vector3(0.08f, 0.06f, 0.42f), wood); h.Box(new Vector3(0f, 1.1f, 0f), new Vector3(0.9f, 0.06f, 0.07f), wood);
            h.Rod(new Vector3(0f, 0.72f, -0.02f), new Vector3(0f, 0.72f, 0.03f), 0.23f, 0.21f, bronze, bronze, 18).Rod(new Vector3(0f, 0.72f, 0.03f), new Vector3(0f, 0.72f, 0.05f), 0.08f, 0.05f, light, light, 12);
            foreach (float x in new[] { -0.12f, 0.12f }) h.Rod(new Vector3(x, 0.9f, 0f), new Vector3(x * 1.2f, 1.08f, 0f), 0.008f, 0.008f, cord); h.Rod(new Vector3(0.42f, 0.62f, 0.05f), new Vector3(0.42f, 0.92f, 0.05f), 0.012f, 0.012f, wood).Lump(new Vector3(0.42f, 0.6f, 0.05f), new Vector3(0.07f, 0.08f, 0.07f), cord, 2);
        }
        /// <summary>A hand laid in red clay on a wall and taken away again: the palm, four fingers and a thumb, a finger's breadth thick at most.</summary>
        static void Hand(HandMesh h)
        {
            Color clay = HandMesh.Ink("#9c4a32"); h.Lump(new Vector3(0f, 0f, 0.004f), new Vector3(0.09f, 0.1f, 0.012f), clay, 5); float[] tall = { 0.075f, 0.088f, 0.082f, 0.062f };
            for (int i = 0; i < 4; i++) { float x = (i - 1.5f) * 0.024f; h.Box(new Vector3(x + (i - 1.5f) * 0.005f, 0.045f + tall[i] * 0.5f, 0.004f), new Vector3(0.018f, tall[i], 0.008f), clay, Quaternion.Euler(0f, 0f, (1.5f - i) * 6f), 0.8f, 1f); } h.Box(new Vector3(-0.062f, 0.005f, 0.004f), new Vector3(0.02f, 0.07f, 0.008f), clay, Quaternion.Euler(0f, 0f, 48f), 0.8f, 1f);
        }
        /// <summary>Seven strokes of red, for grass.</summary>
        static void Grass(HandMesh h) { for (int i = 0; i < 7; i++) { float tall = 0.13f + (i * 5 % 4) * 0.028f; h.Box(new Vector3((i - 3) * 0.045f, tall * 0.5f, 0.003f), new Vector3(0.013f, tall, 0.006f), HandMesh.Ink("#a0432c"), Quaternion.Euler(0f, 0f, (3 - i) * 5f + (i % 2) * 4f), 0.35f, 1f); } }
        /// <summary>A face of ash wood on a cord: two holes to look through, and a crack.</summary>
        static void Mask(HandMesh h)
        {
            Color wood = HandMesh.Ink("#b3a893"), dark = HandMesh.Ink("#14110f"), cord = HandMesh.Ink("#6d5b45"); h.Lump(Vector3.zero, new Vector3(0.19f, 0.26f, 0.07f), wood, 9); foreach (float x in new[] { -0.045f, 0.045f }) h.Box(new Vector3(x, 0.03f, 0.036f), new Vector3(0.042f, 0.016f, 0.014f), dark, Quaternion.Euler(0f, 0f, x * 220f));
            h.Box(new Vector3(0f, -0.065f, 0.033f), new Vector3(0.05f, 0.01f, 0.012f), dark).Box(new Vector3(0.022f, 0.085f, 0.033f), new Vector3(0.005f, 0.09f, 0.01f), dark, Quaternion.Euler(0f, 0f, 14f)).Rod(new Vector3(0f, 0.12f, 0f), new Vector3(0f, 0.34f, -0.01f), 0.004f, 0.004f, cord, cord, 4);
        }
        /// <summary>A linen shirt over something that has shoulders and no arms.</summary>
        static void Shirt(HandMesh h)
        {
            Color linen = HandMesh.Ink("#cfc4ab"), fold = HandMesh.Ink("#b9ad92"); h.Box(new Vector3(0f, 0f, 0f), new Vector3(0.62f, 0.78f, 0.4f), linen, Quaternion.identity, 0.78f, 0.8f).Box(new Vector3(0f, -0.3f, 0.02f), new Vector3(0.67f, 0.2f, 0.43f), fold, Quaternion.identity, 0.95f, 0.95f);
            foreach (float x in new[] { -1f, 1f }) h.Box(new Vector3(x * 0.36f, 0.02f, 0f), new Vector3(0.15f, 0.62f, 0.2f), fold, Quaternion.Euler(0f, 0f, x * 9f), 0.9f, 0.9f);
        }

        bool Roofs { get { return kind == "thatch" || kind == "roof"; } }
        /// <summary>Down on to the roof, or whatever is there, and tilted as it is. Once, and only when it is in. What is a patch of roof ("roof") was often laid out beside its house: it looks round for the nearest slope over a man's height, a ring further with each try, and until it has one it is not to be seen.</summary>
        void Lay()
        {
            RaycastHit on = default(RaycastHit); bool got = false; int solid = FollowCamera.Solid & ~(1 << 2);
            if (kind == "thatch") got = Physics.Raycast(transform.position + Vector3.up * 2.5f, Vector3.down, out on, 6f, solid, QueryTriggerInteraction.Ignore) && !(on.collider is TerrainCollider) && on.normal.y >= 0.25f;
            else
            {
                int ring = tries % 8, all = ring == 0 ? 1 : 4 + ring * 2; float foot = transform.position.y - up; for (int i = 0; i < all && !got; i++)
                { float a = i * Mathf.PI * 2f / all; got = Physics.Raycast(transform.position + new Vector3(Mathf.Sin(a) * ring * 1.3f, 14f, Mathf.Cos(a) * ring * 1.3f), Vector3.down, out on, 16f, solid, QueryTriggerInteraction.Ignore) && !(on.collider is TerrainCollider) && on.point.y > foot + 1.9f && on.normal.y > 0.35f && on.normal.y < 0.97f; }
                if (++tries % 8 == 0) next = Time.time + 5f; // all round once and nothing: the house may not be in yet
            }
            if (!got) return; laid = true; transform.SetPositionAndRotation(on.point, Quaternion.FromToRotation(Vector3.up, on.normal) * Quaternion.Euler(0f, Mathf.Atan2(on.normal.x, on.normal.z) * Mathf.Rad2Deg, 0f));
        }

        /// <summary>Whether it is there now: 1, 0, or -1 while nobody has said.</summary>
        int Now()
        {
            if (ids == null) return School.Shows(place, id); for (int i = 0; i < ids.Length; i++)
            {
                bool not = ids[i].StartsWith("not:", System.StringComparison.Ordinal); if (not && bare == null) { bare = new string[ids.Length]; for (int k = 0; k < ids.Length; k++) bare[k] = ids[k].StartsWith("not:", System.StringComparison.Ordinal) ? ids[k].Substring(4) : ids[k]; }
                int s = School.Shows(place, not ? bare[i] : ids[i]); if (s < 0) return -1; if (s == (not ? 1 : 0)) return 0;
            }
            return 1;
        }
        string[] bare; int tries;

        /// <summary>A kiln yard is one place: when its fires are out, no chimney of it smokes, not only the one the plan names. Hearths lights every kiln by what it is, so it has to ask. `-kilnsmoke`: as it was.</summary>
        internal static bool Out(Vector3 chimney)
        {
            if (kilns) return false; for (int i = 0; i < All.Count; i++) { var c = All[i]; if (c.kind == "smokeOff" && (c.shown || c.tried) && Beings.Flat(c.transform.position, chimney) < Yard) return true; } return false;
        }
        const float Yard = 45f; static readonly bool kilns = Route.Flag("-kilnsmoke");
        /// <summary>For the checks: as if it had been done.</summary>
        [System.NonSerialized] internal bool tried;

        /// <summary>Every one of the tiles that are in, for what moves some of them (School.Moves.cs).</summary>
        internal static readonly System.Collections.Generic.List<Changed> All = new System.Collections.Generic.List<Changed>();
        bool veiled, nightly; float dims = 1f; Light beam;
        /// <summary>Out of sight for now, whatever was done: it is not its hour.</summary>
        internal void Veil(bool on) { veiled = on; next = 0f; }
        /// <summary>How bright its lamps are, 1 being as they always are. One that has none gets one, for the dark hours.</summary>
        internal void Dim(float to) { if (to == dims) return; dims = to; foreach (var l in lamps) if (l != null) l.intensity = Lit * dims; }
        internal void Lamp(float up) { if (lamps.Length > 0) return; nightly = true; var l = Shining("Lamp", up, LightType.Point, 9f); l.enabled = shown; lamps = new[] { l }; }
        /// <summary>A light that is thrown far, for somebody to turn.</summary>
        internal Light Beam(float up) { if (beam == null) { beam = Shining("Beam", up, LightType.Spot, 120f); beam.spotAngle = 14f; beam.innerSpotAngle = 8f; beam.intensity = 0f; beam.enabled = shown; } return beam; }
        Light Shining(string name, float up, LightType how, float far) { var l = new GameObject(name).AddComponent<Light>(); l.transform.SetParent(transform, false); l.transform.localPosition = Vector3.up * up; l.type = how; l.range = far; l.color = new Color(1f, 0.76f, 0.45f); l.shadows = LightShadows.None; return l; }
        float Lit { get { return kind == "light" || nightly ? 2.6f * (DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f) : 2f; } }

        /// <summary>Those with glowing paper or a flame of their own that are not to be seen now, and where that paper is: DayLight's few real lights come from a list the builder wrote, in which their lamps stand whether they are there or not. -lampsalways: as it was.</summary>
        static readonly System.Collections.Generic.List<Changed> Unlit = new System.Collections.Generic.List<Changed>(); static readonly bool always = Route.Flag("-lampsalways"); Bounds[] paper;
        void Papers()
        {
            var found = new System.Collections.Generic.List<Bounds>(); foreach (var r in skins) { if (r == null) continue; foreach (var m in r.sharedMaterials) if (m != null && (m.name.StartsWith("glow_", System.StringComparison.Ordinal) || m.name.StartsWith("own_flame", System.StringComparison.Ordinal))) { var b = r.bounds; b.Expand(new Vector3(0.6f, 1.2f, 0.6f)); found.Add(b); break; } }
            paper = found.ToArray();
        }
        /// <summary>Whether the lamp the builder found there belongs to something that is out of sight. Asked only of the lamps close enough to be lit.</summary>
        internal static bool Hides(Vector3 lamp)
        {
            if (always) return false; bool hidden = false; for (int i = 0; i < Unlit.Count && !hidden; i++) hidden = Unlit[i] != null && Unlit[i].Holds(lamp); if (!hidden) return false;
            for (int i = 0; i < All.Count; i++) if (All[i].shown && All[i].Holds(lamp)) return false; return true; // the other one of the two that take turns there is lit
        }
        bool Holds(Vector3 lamp) { if (paper != null) for (int i = 0; i < paper.Length; i++) if (paper[i].Contains(lamp)) return true; return false; }

        void OnEnable() { All.Add(this); next = 0f; if (!shown && paper != null && paper.Length > 0 && !Unlit.Contains(this)) Unlit.Add(this); }
        void OnDisable() { All.Remove(this); Unlit.Remove(this); if (smokes) smokes = !Hearths.Smoke(transform, false); }
        void Update()
        {
            if (Time.time < next) return; next = Time.time + 0.5f; int now = Now(); if (now > 0 && Roofs && !laid) Lay(); if (now >= 0) Show(now > 0 && !veiled && (!Roofs || laid));
            if (beasts != null) beasts.wanted = shown;
            bool burns = kind == "smoke" || kind == "steam" ? shown : kind == "smokeOff" && !shown && !tried; if (smokes != burns && Hearths.Smoke(transform, burns, kind == "steam")) smokes = burns;
            if (shown) foreach (var l in lamps) l.intensity = Lit * dims;
        }
        void Show(bool on) { if (on == shown) return; shown = on; if (paper == null) Papers(); if (paper.Length > 0) { if (on) Unlit.Remove(this); else if (!Unlit.Contains(this)) Unlit.Add(this); } foreach (var r in skins) if (r != null) r.enabled = on; foreach (var c in solids) if (c != null) c.enabled = on; foreach (var l in lamps) if (l != null) l.enabled = on; if (beam != null) beam.enabled = on; }
    }
}
