// After dark pale scraps, like burnt paper, rise slowly round the old stones of the Valley of Wailing Souls: the Inward Circle, the Weeping Stele and
// the Last Word. Only beside them. It starts itself; nothing is saved. -noscraps leaves it out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoulScraps : MonoBehaviour
    {
        const string Valley = "soulValley"; const float Far = 70f; static readonly string[] Stones = { "inwardCircle", "weepingStele", "hpLastWord" };
        HandBits bits; Sites.Site near; float look, next; Walker walker;

        public static SoulScraps Here { get; private set; }
        /// <summary>For the checks: how many times some were let go, and a way to have none.</summary>
        public int Rose { get; private set; }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Soul scraps"); DontDestroyOnLoad(go); Here = go.AddComponent<SoulScraps>(); Here.none = Route.Flag("-noscraps");
        }

        void OnDestroy() { if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        void Update()
        {
            if (Time.time >= look) { look = Time.time + 1f; near = Look(); }
            if (near == null || Time.time < next) return; next = Time.time + 2.6f; if (bits == null) bits = new HandBits(); Rose++;
            float turn = UnityEngine.Random.value * 6.283f; var at = near.at + new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * Mathf.Min(near.room * 0.4f, 6f);
            bits.Throw(HandBits.Sort.Petals, at + Vector3.up * 0.6f, new Vector3(0.05f, 0.34f, 0.03f), Mathf.Clamp(near.room * 0.5f, 3f, 8f), 0.16f, 0.035f, 11f, new Color(0.62f, 0.66f, 0.72f, 0.6f), new Color(0.5f, 0.46f, 0.62f, 0.5f), at.y - 1f);
        }

        void LateUpdate() { if (bits != null) bits.Draw(0); }

        Sites.Site Look()
        {
            if (none || TileStreamer.HereId != Valley || Underground.Now != null || DayClock.Now == null || DayClock.Evening(DayClock.Now.hour) < 0.6f) return null; var sky = Weather.Here; if (sky != null && sky.Falling > 0.2f && sky.Now.falls == Weather.Falls.Rain) return null;
            if (walker == null) { walker = FindAnyObjectByType<Walker>(); if (walker == null) return null; } var here = Sites.Here; if (here == null) return null; Sites.Site best = null; float d = Far * Far;
            foreach (var id in Stones) { var s = here.Find(id); if (s == null) continue; float o = (s.at - walker.transform.position).sqrMagnitude; if (o < d) { d = o; best = s; } } return best;
        }
    }
}
