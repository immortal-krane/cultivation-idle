// An object of a new place that is there, or is not, by what the cultivator has done: a mended board, a boat that is home again. The world
// builder puts it down (Editor/LandSpots.cs); whether it is there is the engine's to say (School.Shows). Until it has said, it is not.
//
// Three of them are no thing of the kit at all (`kind`): smoke over a roof, a light, and a door that stands open a hand's breadth.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Changed : MonoBehaviour
    {
        /// <summary>`kind`: "" for a piece of the kit, "smoke", "light" or "door".</summary>
        public string place, id, kind = ""; /* a hole that goes down where the ground has none: it is dark inside */ public bool dark; Renderer[] skins; Collider[] solids; Light[] lamps; float next; bool shown = true, smokes;

        void Awake()
        {
            if (kind == "light") { Make("changed light", Errand.Lantern, true); var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(transform, false); l.transform.localPosition = new Vector3(0f, 0.3f, 0.1f); l.type = LightType.Point; l.range = 9f; l.color = new Color(1f, 0.76f, 0.45f); l.shadows = LightShadows.None; }
            else if (kind == "door") Make("changed door", Leaf, false); if (dark) Make("changed dark", h => h.Turned(new Vector3(0f, 0.06f, 0f), HandMesh.Ink("#0e0c0b"), 14, new Vector2(0f, 0f), new Vector2(1.15f, 0f)), false);
            skins = GetComponentsInChildren<Renderer>(true); solids = GetComponentsInChildren<Collider>(true); lamps = GetComponentsInChildren<Light>(true); Show(false);
        }

        void Make(string name, System.Action<HandMesh> how, bool shines)
        {
            var go = new GameObject(name); go.transform.SetParent(transform, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(name, how); var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; if (!shines) return;
            var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, new Color(1f, 0.72f, 0.4f) * 1.6f); r.SetPropertyBlock(b);
        }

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
            if (kind == "smoke" && smokes != shown) { if (Hearths.Smoke(transform, shown)) smokes = shown; }
            if (shown) foreach (var l in lamps) l.intensity = kind == "light" ? 2.6f * (DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f) : 2f;
        }
        void Show(bool on) { if (on == shown) return; shown = on; foreach (var r in skins) if (r != null) r.enabled = on; foreach (var c in solids) if (c != null) c.enabled = on; foreach (var l in lamps) if (l != null) l.enabled = on; }
    }
}
