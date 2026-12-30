// What a great room gives back: in a cave, a mine or a great hall every sound rings on, longer the wider the room is. The room is
// felt out with nine rays from the body twice a second, so a narrow passage is dull and the cavern behind it is not. Stone gives
// more back than timber. Out of doors, in huts and in shops nothing is changed, and the zone is off.
//
// To compare without it: -noechoes.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Echoes : MonoBehaviour
    {
        public static Echoes Here { get; private set; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null || Route.Flag("-noechoes")) return; var go = new GameObject("Echoes"); DontDestroyOnLoad(go); Here = go.AddComponent<Echoes>(); }
        void OnDestroy() { if (Here == this) Here = null; }

        const float Every = 0.5f, Far = 45f, Narrow = 2.2f, Wide = 16f; // metres: mean way to a wall in a passage, and in the greatest cavern
        const int Quiet = -10000;
        AudioReverbZone zone; Transform ear; Rig rig; float look, want, shown, wide, stone;

        /// <summary>For the checks: how much rings now, 0 to 1; the mean way to a wall, in metres; how long it rings, in seconds.</summary>
        public float Rings { get { return shown; } }
        public float Width { get { return wide; } }
        public float Seconds { get { return zone != null && zone.enabled ? zone.decayTime : 0f; } }

        void Start()
        {
            zone = gameObject.AddComponent<AudioReverbZone>(); zone.enabled = false; zone.minDistance = 40f; zone.maxDistance = 60f; zone.reverbPreset = AudioReverbPreset.User; zone.room = Quiet;
            zone.HFReference = 5000f; zone.LFReference = 250f; zone.diffusion = 90f; zone.density = 100f; zone.roomLF = 0;
        }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + Every; Look(); }
            if (shown <= 0f && want <= 0f) return;
            shown = Mathf.MoveTowards(shown, want, Mathf.Min(Time.unscaledDeltaTime, 0.1f) * 1.2f);
            if (shown <= 0f) { zone.enabled = false; return; }
            if (!zone.enabled) zone.enabled = true; if (ear != null) transform.position = ear.position;
            zone.room = Mathf.Max(Quiet, Mathf.RoundToInt(2000f * Mathf.Log10(shown * Mathf.Lerp(0.3f, 0.55f, stone)))); // hundredths of a decibel
        }

        void Look()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null || rig.walker == null) { rig = null; return; } }
            bool below = Underground.Now != null; want = 0f; if (!below && Doorway.Hall == null) return; if (AbodeHome.Inside) below = false; // their own hall is boards and plaster, not bare rock
            if (ear == null) { var l = FindAnyObjectByType<AudioListener>(); ear = l != null ? l.transform : null; }
            // From the body and not from the ear: the camera stands with its back to a wall as often as not.
            var from = rig.walker.transform.position + Vector3.up * 1.5f; float sum = Way(from, Vector3.up); for (int i = 0; i < 8; i++) { float a = i * Mathf.PI / 4f; sum += Way(from, new Vector3(Mathf.Sin(a), 0.12f, Mathf.Cos(a))); }
            float mean = sum / 9f; wide = shown <= 0f ? mean : Mathf.Lerp(wide, mean, 0.5f); stone = below ? 1f : 0.25f;
            float big = Mathf.InverseLerp(Narrow, Wide, wide); want = Mathf.Lerp(below ? 0.35f : 0.1f, 1f, Mathf.Sqrt(big));
            zone.decayTime = Mathf.Lerp(0.5f, below ? 3.4f : 1.7f, big); zone.decayHFRatio = below ? 0.62f : 0.45f; zone.roomHF = below ? -900 : -1800;
            zone.reflections = below ? -900 : -1500; zone.reflectionsDelay = Mathf.Clamp(wide * 2f / 343f, 0.005f, 0.12f); zone.reverb = below ? -200 : -700; zone.reverbDelay = Mathf.Clamp(wide / 343f, 0.005f, 0.09f);
        }

        static float Way(Vector3 from, Vector3 to) { RaycastHit hit; return Physics.Raycast(from, to, out hit, Far, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? hit.distance : Far; }
    }
}
