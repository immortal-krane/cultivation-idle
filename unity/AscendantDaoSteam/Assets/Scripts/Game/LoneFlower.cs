// One flower on burnt rock, by the seat over the fire in the Ember Wastes, where nothing else grows. It is shut. Whoever stands still by it for
// a few breaths sees it open; it shuts again when they have gone, and at night it keeps a little light. No word, no key, nothing to pick.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class LoneFlower : Wonders.Wonder
    {
        /// <summary>How near, and how long one stands still before it opens.</summary>
        public const float Near = 3f, Still = 2.5f; const int Petals = 7;
        const int Ground = FollowCamera.Solid & ~(1 << 2);
        public Transform plant; readonly Transform[] petal = new Transform[Petals]; Transform heart; Vector3 was; float stood, shine = -1f; Quaternion upright;
        /// <summary>0 shut, 1 open.</summary>
        public float Open { get; private set; }
        public static LoneFlower Here { get; private set; }
        public override float Reach { get { return 60f; } }

        public override void Begin()
        {
            if (TileStreamer.World == null || !TileStreamer.World.ReadyRound(at, 20f)) throw new Wonders.NotYet();
            Here = this; Vector3 p, n; if (!Rock(out p, out n)) return;
            plant = Thing("flower", HandMesh.Get("lone-flower-stem", Stem), p, new Color(0f, 0f, 0f)); plant.rotation = upright = Quaternion.Slerp(Quaternion.identity, Quaternion.FromToRotation(Vector3.up, n), 0.4f);
            var crown = p + plant.rotation * new Vector3(0.012f, 0.25f, 0f); heart = Thing("heart", HandMesh.Get("lone-flower-heart", h => h.Lump(new Vector3(0f, 0.012f, 0f), new Vector3(0.034f, 0.026f, 0.034f), HandMesh.Ink("#f0c04a", 1f), 3)), crown, new Color(0f, 0f, 0f)); heart.SetParent(plant, true);
            for (int i = 0; i < Petals; i++) { petal[i] = Thing("petal", HandMesh.Get("lone-flower-petal", h => h.Leaf(Vector3.zero, Vector3.up, Vector3.forward * 0.35f, 0.11f, 0.055f, HandMesh.Ink("#e9a7b4", 0.6f), HandMesh.Ink("#fff4ee", 1f), 5)), crown, new Color(0f, 0f, 0f)); petal[i].SetParent(plant, true); }
            Bend();
        }

        static void Stem(HandMesh h)
        {
            Color low = HandMesh.Ink("#56683a"), high = HandMesh.Ink("#7f9450"); h.Rod(new Vector3(0f, -0.04f, 0f), new Vector3(0.018f, 0.13f, 0f), 0.006f, 0.005f, low, high).Rod(new Vector3(0.018f, 0.13f, 0f), new Vector3(0.012f, 0.25f, 0f), 0.005f, 0.0045f, high, high);
            for (int i = 0; i < 4; i++) { float a = i * 1.7f; h.Leaf(Vector3.zero, Vector3.up * 0.5f, new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)), 0.13f + 0.015f * i, 0.03f, low, high); }
        }

        /// <summary>A place beside the seat on the ground itself: seen from it, and not where one walks up to it.</summary>
        bool Rock(out Vector3 p, out Vector3 n)
        {
            var fore = Fore(); p = at; n = Vector3.up;
            for (float r = 2.6f; r <= 6f; r += 0.6f) foreach (float a in new[] { 75f, -75f, 95f, -95f, 120f, -120f })
                {
                    RaycastHit hit; var q = at + Quaternion.Euler(0f, a, 0f) * fore * r; if (!Physics.Raycast(q + Vector3.up * 2.5f, Vector3.down, out hit, 6f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.86f) continue;
                    bool hot; if (Waters.Over(hit.point, out hot) > hit.point.y - 0.1f || Wilds.Grown(hit.point, hit.point, 0.15f)) continue; p = hit.point; n = hit.normal; return true;
                }
            return false;
        }

        void Bend() { for (int i = 0; i < Petals; i++) petal[i].localRotation = Quaternion.Euler(0f, i * 360f / Petals, 0f) * Quaternion.Euler(Mathf.Lerp(-14f, 58f, Mathf.SmoothStep(0f, 1f, Open)), 0f, 0f); }

        public override void Tick(float dt, float near, float hour)
        {
            if (plant == null || dt <= 0f || near > 25f) return; var feet = Feet(); var off = feet - plant.position; bool by = off.sqrMagnitude < Near * Near; bool still = (feet - was).sqrMagnitude < 0.09f * dt * dt; /* 0.3 m a second, whatever the frame */ stood = by && still ? stood + dt : by && Open > 0.5f ? Still : 0f; was = feet; // once open it bears a step or two
            float to = stood >= Still ? 1f : 0f; if (Open != to) { Open = Mathf.MoveTowards(Open, to, dt / (to > Open ? 4f : 6f)); Bend(); }
            float wind = Weather.Here != null ? Weather.Here.FeltWind : 0.2f, t = Time.time; plant.rotation = upright * Quaternion.Euler((2f + 7f * wind) * Mathf.Sin(t * 1.7f), 0f, (1.5f + 6f * wind) * Mathf.Sin(t * 2.3f + 1f));
            float glow = DayClock.Evening(hour) * (0.12f + 0.3f * Open); if (Mathf.Abs(glow - shine) > 0.004f) { shine = glow; var c = new Color(1f, 0.72f, 0.66f) * glow; Shine(heart, c); for (int i = 0; i < Petals; i++) Shine(petal[i], c); }
        }

        public override void End() { if (Here == this) Here = null; }
    }
}
