// The General Who Would Not Lie Down does not stand alone: behind him, from nightfall to morning and in his fight at any hour, are the ranks of his dead, eight in two rows or more. They rise out of the ground
// and go back into it. They look where he looks; when somebody fights him they look at them, and cry out once. When he falls they fall, one after another.
//
// They are to be seen and nothing else: nobody can strike them or is struck by them, they stand in nobody's way, and they change nothing in his fight (the owner's yes of 25 December, L2679). The body is one the
// game has (revenantSoldier). While he is dead there are none. Nothing is saved. -noranks leaves them out.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class GhostRanks : MonoBehaviour
    {
        const string Land_ = "fallenBattlefield", General = "terror_fallenBattlefield", Body = "revenantSoldier"; const int Most = 8; const float Near = 75f, Lets = 95f, Deep = 2.3f, Rises = 1.1f;
        sealed class Dead { public Transform t; public Beast beast; public Vector3 at; public float up, late, yaw; public bool cried; }
        readonly List<Dead> all = new List<Dead>(); readonly List<Vector3> places = new List<Vector3>(); ResourceRequest coming; float look, still, fell = -1f; bool want, none; Sites.Site hill; Vector3 home, fore; Quarry he; MaterialPropertyBlock pale;
        static readonly int Glow = Shader.PropertyToID("_Glow");

        public static GhostRanks Here { get; private set; }
        /// <summary>For the check: how many stand there, and how many of them wholly.</summary>
        public int Many { get { return all.Count; } }
        public int Up { get { int n = 0; foreach (var d in all) if (d.up >= 1f) n++; return n; } }
        public Vector3 Middle { get { var m = Vector3.zero; foreach (var d in all) m += d.at; return all.Count > 0 ? m / all.Count : home; } }
        public Vector3 Fore { get { return fore; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noranks")) return; var go = new GameObject("Ghost ranks"); DontDestroyOnLoad(go); Here = go.AddComponent<GhostRanks>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        void Clear() { foreach (var d in all) if (d.t != null) Destroy(d.t.gameObject); all.Clear(); places.Clear(); coming = null; he = null; fell = -1f; none = false; }

        void Update()
        {
            if (Time.time >= look) { look = Time.time + 0.5f; Look(); } if (all.Count == 0) return; float dt = Mathf.Min(Time.deltaTime, 0.1f); Vector3 you; bool there = Beings.You(out you), fights = he != null && he.Fights;
            if (he != null && he.mode == Quarry.Mode.Dead && fell < 0f) fell = Time.time; bool left = false;
            for (int i = 0; i < all.Count; i++)
            {
                var d = all[i]; if (d.t == null) continue;
                if (fell >= 0f) { if (!d.beast.Dying && Time.time > fell + 0.6f + d.late) d.beast.Die(); if (d.beast.Gone) { Destroy(d.t.gameObject); d.t = null; continue; } left = true; continue; }
                d.late -= dt; if (d.late > 0f && want) { left = true; continue; } d.up = Mathf.MoveTowards(d.up, want ? 1f : 0f, dt / Rises / 2f); if (d.up <= 0f && !want) { Destroy(d.t.gameObject); d.t = null; continue; } left = true;
                float yaw = Beings.Yaw(fights && there ? you - d.at : fore); d.yaw = Mathf.MoveTowardsAngle(d.yaw, yaw, 70f * dt); d.t.SetPositionAndRotation(d.at + Vector3.down * (Deep * (1f - Mathf.SmoothStep(0f, 1f, d.up))), Quaternion.Euler(0f, d.yaw, 0f));
                if (fights && !d.cried && d.up >= 1f) { d.cried = true; d.beast.Alert(); } else if (!fights) d.cried = false;
            }
            if (!left) { bool dead = fell >= 0f; Clear(); if (dead) still = Time.time + 40f; } // till the engine has said that he is dead
        }

        /// <summary>Twice a second: whether they ought to be there.</summary>
        void Look()
        {
            want = false; Vector3 you; var l = Land.Now; if (l == null || l.id != Land_ || l.sites == null || Underground.Now != null || !Beings.You(out you)) { if (all.Count > 0) Clear(); hill = null; return; }
            if (hill == null) { hill = l.sites.Find(General); none = false; } if (hill == null) return; float off = Beings.Flat(hill.at, you); if (off > Lets) { if (all.Count > 0 || none) Clear(); return; }
            var hunts = Hunts.Here; var herd = hunts != null ? hunts.Herd : null; if (he != null && he.beast == null) he = null; if (he == null && herd != null) foreach (var q in herd.all) if (q.breed.id == General && q.Alive) { he = q; break; }
            if (fell >= 0f || Time.time < still) return; var k = LairKeeper.Here; bool lives = k != null && k.Known && !k.Dead, night = DayClock.Now != null && DayClock.Within(DayClock.Now.hour, 19.5f, 5f); want = lives && off < Near && (night || he != null && he.Fights);
            if (!want || all.Count > 0 || none) return; if (coming == null) coming = Resources.LoadAsync<GameObject>("Monsters/" + Body); if (!coming.isDone) return; var made = coming.asset as GameObject; if (made == null || made.GetComponent<Beast>() == null) { none = true; Debug.LogWarning("[GhostRanks] this pack has no body called " + Body); return; }
            if (places.Count == 0 && !Form()) { none = true; Debug.Log("[GhostRanks] no room behind him"); return; }
            if (pale == null) { pale = new MaterialPropertyBlock(); pale.SetColor(Glow, new Color(0.22f, 0.34f, 0.42f, 0f)); }
            for (int i = 0; i < places.Count; i++)
            {
                var d = new Dead { at = places[i], yaw = Beings.Yaw(fore), late = 0.35f * i }; var go = Instantiate(made, d.at + Vector3.down * Deep, Quaternion.Euler(0f, d.yaw, 0f)); go.name = "Of the ranks"; go.transform.SetParent(transform, true); d.t = go.transform; d.beast = go.GetComponent<Beast>();
                foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false; foreach (var r in go.GetComponentsInChildren<Renderer>()) if (r.sharedMaterial != null && r.sharedMaterial.HasProperty(Glow)) r.SetPropertyBlock(pale); all.Add(d);
            }
        }

        /// <summary>Behind him, as one comes to him: row by row, five abreast, wherever there is ground and room.</summary>
        bool Form()
        {
            home = he != null ? he.home : hill.at; fore = hill.stand - home; fore.y = 0f; fore = fore.sqrMagnitude > 1f ? fore.normalized : Quaternion.Euler(0f, hill.yaw + 180f, 0f) * Vector3.forward; var side = new Vector3(fore.z, 0f, -fore.x); bool hot;
            for (int row = 0; row < 7 && places.Count < Most; row++) for (int k = 0; k < 5 && places.Count < Most; k++)
                {
                    float x = ((k + 1) / 2) * (k % 2 == 0 ? 2.1f : -2.1f) + (row % 2 == 0 ? 0f : 0.9f); var p = home - fore * (5.5f + 2.3f * row) + side * x; p.y = home.y; Vector3 on; if (!Beings.Ground(p, 5f, 7f, false, out on) || Waters.Over(on, out hot) > on.y || !Beings.Room(on, 0.4f)) continue; places.Add(on);
                }
            return places.Count >= 3;
        }
    }
}
