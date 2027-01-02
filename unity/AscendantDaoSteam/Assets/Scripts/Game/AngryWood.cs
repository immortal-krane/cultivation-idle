// The old wood's anger (the Southern Wilds). While Antler-Crown stands at its stump the wood about it is angry: as one comes near, the sky
// closes, the wind gets up and leaves are torn off. Once the beast is beaten, or one goes away, the wood is quiet again.
//
// Only what is seen and felt (Weather.darkens): the fight is as it was. It starts itself; elsewhere it looks twice a second. -calmwood leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class AngryWood : MonoBehaviour
    {
        const string Wood = "southernWilds", Stump = "terror_southernWilds"; const float From = 115f, Full = 40f, Rises = 5f, Falls = 9f;

        static readonly bool pale = Route.Flag("-palewood"); // the dark of before, which one hardly saw
        float level, want, look, leaf; HandBits leaves;

        public static AngryWood Here { get; private set; }
        /// <summary>For the checks: how angry it is, 0 to 1, and a way to have none.</summary>
        public float Level { get { return level; } }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Angry wood"); DontDestroyOnLoad(go); Here = go.AddComponent<AngryWood>(); Here.none = Route.Flag("-calmwood");
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        void OnDestroy() { if (level > 0f && Weather.Here != null) Weather.Here.darkens = Weather.Here.woods = 0f; if (leaves != null) leaves.Forget(); if (Here == this) Here = null; }

        static Vector3 You() { var cam = Camera.main; if (cam == null) return Vector3.zero; var f = cam.GetComponent<FollowCamera>(); return f != null && f.target != null ? f.target.position : cam.transform.position; }

        float Anger()
        {
            if (none || TileStreamer.HereId != Wood || Underground.Now != null) return 0f; var hunts = Hunts.Here; var herd = hunts != null ? hunts.Herd : null; if (herd == null || herd.ground == null || herd.ground.id != Stump) return 0f;
            bool stands = false; foreach (var q in herd.all) if (q.Alive) stands = true; return stands ? Mathf.SmoothStep(1f, 0f, Mathf.InverseLerp(Full, From, Flat(You(), herd.ground.at))) : 0f;
        }

        void Update()
        {
            if (Time.time >= look) { look = Time.time + 0.5f; want = Anger(); }
            if (want <= 0f && level <= 0f) return;
            level = Mathf.MoveTowards(level, want, Time.deltaTime / (want > level ? Rises : Falls)); if (Weather.Here != null) { Weather.Here.darkens = level; Weather.Here.woods = pale ? 0f : level; }
            if (level < 0.35f || Time.time < leaf || Underground.Now != null) return; leaf = Time.time + Mathf.Lerp(3.2f, 1.3f, level);
            if (leaves == null) leaves = new HandBits(); var you = You(); float turn = UnityEngine.Random.value * 6.283f; var at = you + new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * 7f;
            leaves.Throw(HandBits.Sort.Petals, at + new Vector3(-3.2f, 8f, -2.4f), new Vector3(3.2f, -1.6f, 2.4f), 7f, 0.55f, 0.13f, 6f, new Color(0.42f, 0.3f, 0.14f, 0.9f), new Color(0.3f, 0.34f, 0.14f, 0.9f), you.y);
        }

        void LateUpdate() { if (leaves != null) leaves.Draw(0); }
    }
}
