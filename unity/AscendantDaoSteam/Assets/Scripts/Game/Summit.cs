// The top of the Long Stair (Cloudpiercer). Whoever climbs it on their own feet, from the first step to the last, has a moment there: the
// sky opens, the monks' bell sounds three times and, a second after the third, one line is said. Whoever flies, rides or is set down on the way has not climbed it.
//
// Nothing is given and nothing is saved: it is once in a sitting. It starts itself; away from the stair it looks once a second.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Summit : MonoBehaviour
    {
        const string Peaks = "cloudpiercer", Line = "By the third toll, you can hear your own breathing again.";
        /// <summary>The stair's foot, its bends and its top, as the land's plan has them: east, up, north.</summary>
        static readonly Vector3[] Bends = { new Vector3(8485, 110, 3035), new Vector3(8572, 140, 3078), new Vector3(8486, 170, 3120), new Vector3(8574, 200, 3162), new Vector3(8490, 230, 3204), new Vector3(8560, 260, 3252) };
        static readonly Vector3 BellAt = new Vector3(-8560, 278, -3300);
        const float Opens = 5f, Stays = 45f, Closes = 25f;

        Rig rig; AudioSource bell; float next, since = -1f; int jumped = -200, rung; bool said, owned;

        public static Summit Here { get; private set; }
        /// <summary>For the checks: how many of the bends they have walked past, and whether the moment has come.</summary>
        public int Climbed { get; private set; }
        public bool Reached { get; private set; }
        public int Rung { get { return rung; } }
        /// <summary>For the checks: the foot of the stair, a bend or the top, in the world.</summary>
        public static int Many { get { return Bends.Length; } }
        public static Vector3 Bend(int i) { return new Vector3(-Bends[i].x, Bends[i].y, -Bends[i].z); }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Summit"); DontDestroyOnLoad(go); Here = go.AddComponent<Summit>();
        }

        void OnDestroy() { if (owned && Weather.Here != null) Weather.Here.opens = 0f; if (Here == this) Here = null; }

        void Update()
        {
            if (since >= 0f) Moment();
            if (Reached || Time.unscaledTime < next) return; next = Time.unscaledTime + (TileStreamer.HereId == Peaks ? 0.2f : 1f);
            if (TileStreamer.HereId != Peaks || Underground.Now != null) { Climbed = 0; return; }
            if (rig == null) rig = FindAnyObjectByType<Rig>(); var w = rig != null ? rig.walker : null; if (w == null || rig.Holding) return;
            if (w.Flying || w.riding != null || w.Jumped != jumped) { jumped = w.Jumped; Climbed = 0; if (w.Flying || w.riding != null) return; }
            var p = w.transform.position;
            if (Climbed > 0 && !On(p)) { Climbed = 0; return; } // down off it, or up by another way
            if (Climbed == Bends.Length) return; var b = Bend(Climbed); float wide = Climbed == 0 ? 14f : 10f;
            if (Mathf.Abs(p.y - b.y) > 9f || new Vector2(p.x - b.x, p.z - b.z).sqrMagnitude > wide * wide) return;
            if (Climbed + 1 < Bends.Length) { Climbed++; return; }
            if (Hunts.Here != null && Hunts.Here.Threatened) return; // not with the Stair-Breaker behind them
            Climbed = Bends.Length; Reached = true; since = 0f;
        }

        /// <summary>On the flight between the last bend passed and the next, with room to step aside on the landings.</summary>
        bool On(Vector3 p)
        {
            Vector3 a = Bend(Climbed - 1), b = Bend(Mathf.Min(Climbed, Bends.Length - 1)); var way = b - a; float t = Mathf.Clamp01(Vector3.Dot(p - a, way) / Mathf.Max(1f, way.sqrMagnitude)); return (p - (a + way * t)).sqrMagnitude < 45f * 45f;
        }

        void Moment()
        {
            since += Time.deltaTime; var sky = Weather.Here; if (sky != null) { sky.opens = Mathf.SmoothStep(0f, 1f, since / Opens) * (1f - Mathf.SmoothStep(0f, 1f, (since - Opens - Stays) / Closes)); owned = sky.opens > 0f; }
            if (rung < 3 && since > 1.5f + rung * 6.5f)
            {
                if (bell == null) { bell = gameObject.AddComponent<AudioSource>(); bell.playOnAwake = false; bell.spatialBlend = 1f; bell.dopplerLevel = 0f; bell.rolloffMode = AudioRolloffMode.Linear; bell.minDistance = 40f; bell.maxDistance = 900f; bell.clip = Tone.Bell("summit-bell", 11f, 98f, 0.6f); }
                transform.position = BellAt; rung++; bell.PlayOneShot(bell.clip, 0.8f);
            }
            var folk = Folk.Here; var hud = folk != null && folk.keeper != null ? folk.keeper.Hud : null;
            if (!said && rung == 3 && since > 15.5f && hud != null && !hud.MenuOpen && hud.Toasted.Length == 0 && (Stories.Here == null || !Stories.Here.Busy_)) { said = true; hud.Toast(Line, 8f); }
            if (since > Opens + Stays + Closes) { since = -1f; owned = false; if (sky != null) sky.opens = 0f; }
        }
    }
}
