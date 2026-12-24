// An object of a new place that is there, or is not, by what the cultivator has done: a mended board, a boat that is home again. The world
// builder puts it down (Editor/LandSpots.cs); whether it is there is the engine's to say (School.Shows). Until it has said, it is not.
//
// Some are no thing of the kit at all (`kind`): smoke over a roof, or smoke that stops (smokeOff), a light, a door that stands open a hand's
// breadth, water that has come back, and ground that has been raked.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Changed : MonoBehaviour
    {
        /// <summary>`kind`: "" for a piece of the kit, or one of these.</summary>
        public static readonly string[] Kinds = { "smoke", "smokeOff", "light", "door", "water", "ground" };
        /// <summary>How far over the ground it is.</summary>
        public float up;
        public string place, id, kind = ""; /* a hole that goes down where the ground has none: it is dark inside */ public bool dark; Renderer[] skins; Collider[] solids; Light[] lamps; float next; bool shown = true, smokes;

        void Awake()
        {
            if (kind == "light") { Make("changed light", Errand.Lantern, true); var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(transform, false); l.transform.localPosition = new Vector3(0f, 0.3f, 0.1f); l.type = LightType.Point; l.range = 9f; l.color = new Color(1f, 0.76f, 0.45f); l.shadows = LightShadows.None; }
            else if (kind == "door") Make("changed door", Leaf, false); else if (kind == "water") { Make("changed water", Pool, false).localPosition = Vector3.down * up; if (up > 0.3f) { var fall = Make("changed fall", Fall, false); fall.localPosition = Vector3.down * up; fall.localScale = new Vector3(1f, up, 1f); } } else if (kind == "ground") Make("changed ground", Raked, false).localPosition = Vector3.down * up; if (dark) Make("changed dark", h => h.Turned(new Vector3(0f, 0.06f, 0f), HandMesh.Ink("#0e0c0b"), 14, new Vector2(0f, 0f), new Vector2(1.15f, 0f)), false);
            skins = GetComponentsInChildren<Renderer>(true); solids = GetComponentsInChildren<Collider>(true); lamps = GetComponentsInChildren<Light>(true); Show(false);
        }

        Transform Make(string name, System.Action<HandMesh> how, bool shines)
        {
            var go = new GameObject(name); go.transform.SetParent(transform, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(name, how); var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; if (!shines) return go.transform;
            var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, new Color(1f, 0.72f, 0.4f) * 1.6f); r.SetPropertyBlock(b); return go.transform;
        }

        /// <summary>A little water on the ground, lighter to its middle; and, a metre high, what falls into it.</summary>
        static void Pool(HandMesh h) { h.Turned(new Vector3(0f, 0.05f, 0f), HandMesh.Ink("#4f7d84"), 16, new Vector2(1.5f, 0f), new Vector2(0.8f, 0.01f)).Turned(new Vector3(0f, 0.05f, 0f), HandMesh.Ink("#7fa8a8"), 16, new Vector2(0.8f, 0.01f), new Vector2(0f, 0.015f)); }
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

        void OnEnable() { next = 0f; }
        void OnDisable() { if (smokes) smokes = !Hearths.Smoke(transform, false); }
        void Update()
        {
            if (Time.time < next) return; next = Time.time + 0.5f; int now = School.Shows(place, id); if (now >= 0) Show(now > 0);
            bool burns = kind == "smoke" ? shown : kind == "smokeOff" && !shown; if (smokes != burns && Hearths.Smoke(transform, burns)) smokes = burns;
            if (shown) foreach (var l in lamps) l.intensity = kind == "light" ? 2.6f * (DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f) : 2f;
        }
        void Show(bool on) { if (on == shown) return; shown = on; foreach (var r in skins) if (r != null) r.enabled = on; foreach (var c in solids) if (c != null) c.enabled = on; foreach (var l in lamps) if (l != null) l.enabled = on; }
    }
}
