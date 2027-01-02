// The crater takes part in the Cinder Widow's fight: four vents round her lair. By turns one of them glows, two seconds and more, with the same ring on the
// ground that tells a beast's blow (BlowRings.cs), and then it bursts. Whoever still stands in the ring is struck as by her.
//
// It takes the place of a blow of hers and comes to none besides: what a vent does is her own next blow, by the engine's figures, and the whole of her
// time between two blows is added to her wait. So nobody is struck more often in a minute, or harder, than before. No vent bursts while she draws back or runs: there is never more than one
// thing to step out of. One who steps aside in time is not touched, and it costs her nothing. Out of her fight the vents are still.
//
// Nothing is saved. It starts itself; in every other fight it costs one look in half a second. -novents leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class CraterVents : MonoBehaviour
    {
        const string Widow = "terror_emberWastes"; const int Many = 4; const float Glows = 2f, Between = 5f, Blows = 1.1f;
        internal const float Reach = 2.4f;
        static readonly float[] Outs = { 7f, 5.5f, 8.5f, 10f };
        sealed class Vent { public Vector3 at; public Transform mouth, fire; public MeshRenderer glow, flame; }
        readonly Vent[] vents = new Vent[Many]; Quarry of; int one = -1, last = -1, set; float heat, burst, wait, look; Light light_; MaterialPropertyBlock block; Transform root;

        public static CraterVents Here { get; private set; }
        /// <summary>For the checks: how many vents there are, how often one burst, how often it caught somebody, for how long the last one had glowed, and where the one is that glows now.</summary>
        public int Set { get { return set; } }
        public int Bursts { get; private set; }
        public int Caught { get; private set; }
        public float Glowed { get; private set; }
        public bool Glowing(out Vector3 at) { at = one >= 0 ? vents[one].at : Vector3.zero; return one >= 0 && burst <= 0f; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-novents")) return; var go = new GameObject("Crater vents"); DontDestroyOnLoad(go); Here = go.AddComponent<CraterVents>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        static void Mouth(HandMesh h)
        {
            Color rock = HandMesh.Ink("#3a302b"), dark = HandMesh.Ink("#2a2320"), hot = HandMesh.Ink("#d8622a", 1f);
            for (int i = 0; i < 9; i++) { float a = i * Mathf.PI * 2f / 9f, r = 0.62f + 0.06f * (i * 5 % 3); h.Lump(new Vector3(Mathf.Cos(a) * r, 0.06f, Mathf.Sin(a) * r), new Vector3(0.42f, 0.24f + 0.05f * (i * 7 % 4), 0.36f), i % 2 == 0 ? rock : dark, 60 + i); }
            h.Turned(new Vector3(0f, 0.04f, 0f), hot, 12, new Vector2(0.58f, 0f), new Vector2(0f, 0.03f));
        }
        static void Fire(HandMesh h)
        {
            h.Turned(Vector3.zero, HandMesh.Ink("#e0752c", 1f), 10, new Vector2(0.5f, 0f), new Vector2(0.62f, 0.25f), new Vector2(0.34f, 0.68f), new Vector2(0f, 1f));
            h.Turned(Vector3.zero, HandMesh.Ink("#ffd489", 1f), 8, new Vector2(0.26f, 0.02f), new Vector2(0.66f * 0.5f, 0.2f), new Vector2(0.16f, 0.6f), new Vector2(0f, 0.86f));
        }

        void Make()
        {
            block = new MaterialPropertyBlock(); root = new GameObject("vents").transform; root.SetParent(transform, false);
            for (int i = 0; i < Many; i++) { var v = vents[i] = new Vent(); v.mouth = Part("vent " + i, "crater vent", Mouth, out v.glow); v.fire = Part("fire " + i, "crater fire", Fire, out v.flame); v.mouth.gameObject.SetActive(false); v.fire.gameObject.SetActive(false); }
            light_ = new GameObject("glow").AddComponent<Light>(); light_.transform.SetParent(root, false); light_.type = LightType.Point; light_.range = 11f; light_.color = new Color(1f, 0.55f, 0.25f); light_.shadows = LightShadows.None; light_.enabled = false;
        }
        Transform Part(string name, string mesh, Action<HandMesh> how, out MeshRenderer r)
        {
            var go = new GameObject(name); go.transform.SetParent(root, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(mesh, how); r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; return go.transform;
        }

        /// <summary>Round her lair, on the land itself: a quarter of the way round from one to the next, nearer or farther where there is no ground for one.</summary>
        void Open(Quarry q)
        {
            if (root == null) Make(); of = q; set = 0; one = last = -1; heat = burst = 0f; wait = Between;
            for (int i = 0; i < Many; i++) foreach (float far in Outs)
                {
                    float a = (i + 0.5f) * Mathf.PI * 0.5f; Vector3 on; if (!Beings.Ground(q.home + new Vector3(Mathf.Cos(a) * far, 0f, Mathf.Sin(a) * far), 9f, 9f, true, out on)) continue;
                    var v = vents[set++]; v.at = on; v.mouth.position = on; v.fire.position = on; v.mouth.gameObject.SetActive(true); Shine(v.glow, 0.12f); break;
                }
        }
        void Shut() { of = null; one = -1; set = 0; heat = burst = 0f; if (root == null) return; light_.enabled = false; foreach (var v in vents) { v.mouth.gameObject.SetActive(false); v.fire.gameObject.SetActive(false); } }
        void Shine(Renderer r, float much) { block.SetColor(HandMesh.Glow, new Color(1f, 0.5f, 0.2f) * (4f * much)); r.SetPropertyBlock(block); }

        /// <summary>How far the one that glows is on its way, for its ring; less than nothing once it has burst.</summary>
        float Told() { return one < 0 || burst > 0f ? -1f : heat / Glows; }

        void Update()
        {
            var hunts = Hunts.Here; var herd = hunts != null ? hunts.Herd : null;
            if (of == null) { if (Time.time < look) return; look = Time.time + 0.5f; if (herd != null) for (int i = 0; i < herd.all.Count; i++) { var q = herd.all[i]; if (q.breed.id == Widow && q.Fights) { Open(q); break; } } return; }
            if (herd == null || !of.Alive || of.mode == Quarry.Mode.Roam || of.mode == Quarry.Mode.Home) { Shut(); return; }
            if (herd.held || set == 0) return; float dt = Time.deltaTime; Vector3 you; if (!Beings.You(out you)) return; // a page is open over the fight: it waits, as she does

            if (one < 0)
            {
                if ((wait -= dt) > 0f || !of.Fights) return; float best = float.MaxValue; // the nearest to them, but never the same one twice
                for (int i = 0; i < set; i++) { float d = Beings.Flat(vents[i].at, you); if (i != last && d < best) { best = d; one = i; } }
                if (one < 0) return; last = one; heat = 0f; burst = 0f; if (BlowRings.Here != null) BlowRings.Here.Tell(vents[one].at, Reach, told ?? (told = Told));
            }
            var now = vents[one]; bool hers = of.mode == Quarry.Mode.Wind || of.runs;
            if (burst <= 0f)
            {
                heat += dt; Shine(now.glow, Mathf.Lerp(0.12f, 1.3f, heat / Glows) * (0.9f + 0.1f * Mathf.Sin(Time.time * 17f))); light_.enabled = true; light_.transform.position = now.at + Vector3.up * 0.8f; light_.intensity = 5f * Mathf.Clamp01(heat / Glows);
                if (heat < Glows || hers) return; // never while there is a blow of hers to step out of
                burst = 0.001f; Bursts++; Glowed = heat; now.fire.gameObject.SetActive(true); if (Soundscape.Here != null) Soundscape.Here.Play("heavy", 0.45f, 0.6f);
                if (Beings.Flat(now.at, you) <= Reach && Mathf.Abs(you.y - now.at.y) < 2.5f && of.Fights && !hunts.Dodging && herd.Blow != null)
                {
                    Caught++; of.mode = Quarry.Mode.Recover; of.timer = Mathf.Max(of.timer, 0f) + of.breed.every / Mathf.Max(0.1f, of.hastes); herd.Blow(of, true); // in the place of her own next one
                }
            }
            burst += dt; float part = burst / Blows, high = Mathf.Sin(Mathf.Clamp01(part) * Mathf.PI); now.fire.localScale = new Vector3(1.5f + 1.2f * part, 0.2f + 5.5f * high, 1.5f + 1.2f * part); Shine(now.flame, 1.1f * (1f - 0.6f * part)); light_.intensity = 9f * high; Shine(now.glow, Mathf.Lerp(1.3f, 0.12f, part));
            Hearths.Column(now.at + Vector3.up * 1.2f, Mathf.Clamp01(high), 0.3f, 9f, 0.37f, Time.time, 1f);
            if (part < 1f) return; now.fire.gameObject.SetActive(false); light_.enabled = false; one = -1; wait = Between;
        }
        Func<float> told;
    }
}
