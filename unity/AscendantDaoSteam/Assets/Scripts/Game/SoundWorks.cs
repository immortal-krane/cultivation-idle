// Where in the world a sound comes from, for those who place one (LandSound.cs, SoundPlaces.cs): by the water, on the sea, among people.
// And the two that belong to a thing: a hammer rings only at a forge, and only while somebody stands at work there, on its own anvil; an
// open fire crackles where it burns. The forges and fires are found by their names as a tile comes in, a few hundred things a picture.
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed class SoundWorks : MonoBehaviour
    {
        /// <summary>Where a call may come from: anywhere, or only where there is water, the open sea, or somebody.</summary>
        public enum By { Anywhere, Water, Sea, People }

        const float Hears = 60f, FireHears = 13f; const int Names = 200;
        /// <summary>The kit's names for a forge (ember.py, sectcraft.py) and for a fire in the open (country.py, goods.py). A forge: how far from its middle its people stand; a fire: how high it burns.</summary>
        static readonly Dictionary<string, float> Forges = new Dictionary<string, float> { { "artifactForge", 4.5f }, { "smelter", 11f } }, Fires = new Dictionary<string, float> { { "campFire", 0.3f }, { "beastFireBasket", 1f }, { "campBrazier", 0.9f }, { "postCresset", 2f } };

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || here != null) return; var go = new GameObject("Sounds of works"); DontDestroyOnLoad(go); here = go.AddComponent<SoundWorks>(); }
        static SoundWorks here;

        sealed class Work { public Transform of; public float size, due; }
        readonly List<Work> forges = new List<Work>(), fires = new List<Work>(); readonly Queue<GameObject> tiles = new Queue<GameObject>(); readonly List<LODGroup> found = new List<LODGroup>(); readonly List<GameObject> roots = new List<GameObject>(); int upTo;
        Rig rig; SoundLoop fire; Vector3 at_; float look;

        /// <summary>For the checks: how many forges and fires are known.</summary>
        public static int Known { get { return here == null ? 0 : here.forges.Count + here.fires.Count; } }

        void Awake() { SceneManager.sceneLoaded += Came; for (int i = 0; i < SceneManager.sceneCount; i++) { var s = SceneManager.GetSceneAt(i); if (s.isLoaded) Came(s, LoadSceneMode.Additive); } }
        void OnDestroy() { SceneManager.sceneLoaded -= Came; if (here == this) here = null; }

        void Came(Scene s, LoadSceneMode how)
        {
            if (s.path == null || s.path.IndexOf("/Tiles/", StringComparison.Ordinal) < 0) return; // a land's own piece; nothing else has any
            roots.Clear(); s.GetRootGameObjects(roots); foreach (var r in roots) tiles.Enqueue(r); roots.Clear();
        }

        void Seek()
        {
            if (found.Count == 0) { if (tiles.Count == 0) return; var r = tiles.Dequeue(); upTo = 0; if (r != null) r.GetComponentsInChildren(true, found); return; }
            for (int n = 0; n < Names && upTo < found.Count; n++, upTo++)
            {
                var g = found[upTo]; if (g == null) continue; float size; string name = g.name;
                if (Forges.TryGetValue(name, out size)) forges.Add(new Work { of = g.transform, size = size }); else if (Fires.TryGetValue(name, out size)) fires.Add(new Work { of = g.transform, size = size });
            }
            if (upTo >= found.Count) { found.Clear(); forges.RemoveAll(w => w.of == null); fires.RemoveAll(w => w.of == null); }
        }

        void Update()
        {
            Seek(); if (fire != null && !fire.Gone) fire.Run(Mathf.Min(Time.unscaledDeltaTime, 0.1f));
            if (Time.unscaledTime < look) return; look = Time.unscaledTime + 0.3f;
            if (rig == null || rig.walker == null) { rig = FindAnyObjectByType<Rig>(); return; }
            var you = rig.walker.transform.position; bool below = Underground.Now != null; Hammer(you, below); Fire(you, below);
        }

        // ------------------------------------------------------------ the hammer

        void OnEnable() { WorkPost.Struck += Stroke; }
        void OnDisable() { WorkPost.Struck -= Stroke; }
        /// <summary>A stroke is seen at a forge out of doors (Crowd.cs): the hammer that was to ring in the next seconds rings with it, and no oftener.</summary>
        void Stroke(Transform who, PostKind at)
        {
            if (at != PostKind.Forge || rig == null || (rig.walker.transform.position - who.position).sqrMagnitude > Hears * Hears || Underground.Now != null) return;
            foreach (var w in forges) if (w.of != null && w.due < Time.time + 9f && (w.of.position - who.position).sqrMagnitude < w.size * w.size) { if (SoundBook.At("work.forge", who.position + who.forward * 0.6f + Vector3.up * 0.9f, SoundBook.Rank.Place)) w.due = Time.time + UnityEngine.Random.Range(5f, 16f); return; }
        }

        void Hammer(Vector3 you, bool below)
        {
            if (below || Acts.Working && Acts.Here != null && Acts.Here.At != null && Acts.Here.At.look == "forging") return; // their own hammer is heard then
            foreach (var w in forges)
            {
                if (w.of == null || Time.time < w.due || (w.of.position - you).sqrMagnitude > Hears * Hears) continue;
                Vector3 at; if (!Manned(w.of.position, w.size, out at)) { w.due = Time.time + 2f; continue; }
                SoundBook.Ready("work.forge"); w.due = Time.time + (SoundBook.At("work.forge", at + Vector3.up * 0.9f, SoundBook.Rank.Place) ? UnityEngine.Random.Range(5f, 16f) : 1.5f);
            }
        }

        /// <summary>Somebody at a forge, at their work and not only passing: of the town or of a school. `at`: before them, where the iron lies.</summary>
        static bool Manned(Vector3 forge, float within, out Vector3 at)
        {
            at = forge; var land = Land.At(forge); var c = land != null ? land.crowd : null;
            if (c != null && c.isActiveAndEnabled && c.people != null)
            {
                int i = c.Beside(forge + Vector3.up * 0.4f, within); // whoever stands or sits there, never one who walks by
                if (i >= 0 && (c.Acting(i) == Crowd.Act.Keep || c.Acting(i) == Crowd.Act.Crouch || c.Acting(i) == Crowd.Act.Lift)) { var t = c.Shown(i); if (t != null) { at = t.position + t.forward * 0.6f; return true; } }
            }
            var s = School.Here; if (s == null) return false;
            foreach (var p in s.All) foreach (var one in p.people)
            {
                var b = one.body; if (b == null || b.go == null || one.now == null || one.now.walk != null || (b.go.transform.position - forge).sqrMagnitude > within * within) continue;
                at = b.go.transform.position + b.go.transform.forward * 0.6f; return true;
            }
            return false;
        }

        // ------------------------------------------------------------ the fire

        void Fire(Vector3 you, bool below)
        {
            Work near = null; float best = FireHears * FireHears; if (!below) foreach (var w in fires) { if (w.of == null || !w.of.gameObject.activeInHierarchy) continue; float d = (w.of.position - you).sqrMagnitude; if (d < best) { best = d; near = w; } }
            if (near == null) { if (fire != null) fire.want = 0f; return; }
            if (fire == null || fire.Gone) { var c = Soundscape.Here != null ? Soundscape.Here.Clip("amb-fire") : null; if (c == null) return; fire = new SoundLoop(c, "Open fire", transform, 1f) { pace = 0.6f }; fire.Reach(1.5f, FireHears, 40f); }
            var sky = Weather.Here; float wet = sky != null ? sky.Soaking : 0f; var place = near.of.position + Vector3.up * near.size;
            if (fire.Loud > 0.02f && (at_ - place).sqrMagnitude > 1f) { fire.want = 0f; return; } // another fire: this one is faded first
            fire.At = at_ = place; fire.want = 0.5f * (1f - 0.7f * wet);
        }

        // ------------------------------------------------------------ places for the calls of a land

        /// <summary>One call at a time over the whole land, whoever makes it.</summary>
        public static float Next;

        /// <summary>A place `least` to `most` metres off for a call of this sort, on the ground or the water there and `up` over it; false when there is none to be found now.</summary>
        public static bool Place(By by, Vector3 you, TileStreamer world, float least, float most, float up, out Vector3 at)
        {
            at = you; if (by == By.People) return Somebody(you, most, up, out at);
            for (int n = 0; n < (by == By.Anywhere ? 1 : 8); n++)
            {
                float a = UnityEngine.Random.value * Mathf.PI * 2f, far = UnityEngine.Random.Range(least, most); var p = you + new Vector3(Mathf.Sin(a) * far, 0f, Mathf.Cos(a) * far);
                float ground = world != null ? world.CoarseHeight(p.x, p.z) : you.y, level; bool hot; level = Waters.Over(p, out hot); bool wet = !hot && level > ground - 0.05f;
                if (by == By.Water && !wet || by == By.Sea && !(wet && level > -0.4f && level < 0.6f)) continue; // the world's one sea lies just under 0.05 (FoothillsGround.cs)
                p.y = Mathf.Max(ground, wet ? level : ground) + up; at = p; return true;
            }
            return false;
        }

        /// <summary>One of those who are out and drawn, by chance: a beast, a cart or a creaking pole is where people are.</summary>
        static bool Somebody(Vector3 you, float most, float up, out Vector3 at)
        {
            at = you; var c = Land.Now != null ? Land.Now.crowd : null; if (c == null || !c.isActiveAndEnabled || c.people == null) return false; int many = 0;
            for (int i = 0; i < c.people.Length; i++) { var t = c.Shown(i); if (t == null) continue; float d = (t.position - you).sqrMagnitude; if (d < 64f || d > most * most) continue; if (UnityEngine.Random.Range(0, ++many) == 0) at = t.position + Vector3.up * up; }
            return many > 0;
        }
    }
}
