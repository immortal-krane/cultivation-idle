// The Venom Jungle has voices over one's head and at one's feet, not only round about (SoundPlaces.cs): by day a bird calls from high in the crowns, now and then something rustles in the
// undergrowth a few steps off and is still again, and by the pens of the Myriad Beast yard there is a low growl. Recordings the game has already; each where it is heard from, and seldom.
// Nothing is there to be found, and the hunts know nothing of it. -nojunglevoices leaves them out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class JungleVoices : MonoBehaviour
    {
        const string Jungle = "venomJungle"; float look, above, below, pens; AudioSource foot;

        public static JungleVoices Here { get; private set; }
        /// <summary>For the checks: how many of each were heard, and where the last came from.</summary>
        public int Above { get; private set; }
        public int Below { get; private set; }
        public int Growls { get; private set; }
        public Vector3 Last { get; private set; }
        internal void Soon() { above = below = pens = 0f; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nojunglevoices")) return;
            var go = new GameObject("Jungle voices"); DontDestroyOnLoad(go); Here = go.AddComponent<JungleVoices>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        void Update()
        {
            if (Time.time < look) return; look = Time.time + 0.5f; Vector3 you; if (TileStreamer.HereId != Jungle || !Beings.You(out you)) { look = Time.time + 2f; return; }
            float t = Time.time, hour = DayClock.Now != null ? DayClock.Now.hour : 12f; if (Weather.Here != null && Weather.Here.Soaking > 0.3f || LairKeeper.Quiet(you)) return; bool town = false; foreach (var d in Doorway.All) if (d != null && Beings.Flat(d.transform.position, you) < 30f) { town = true; break; }
            if (!town && t >= above && DayClock.Within(hour, 6f, 18.5f)) { above = t + Random.Range(22f, 60f); Last = Round(you, 6f, 16f) + Vector3.up * Random.Range(13f, 20f); if (SoundBook.At("place.venomJungle.3", Last, SoundBook.Rank.Place, 1.1f, Random.Range(0.9f, 1.12f), null, true)) Above++; else above = t + 5f; }
            if (!town && t >= below) { below = t + Random.Range(28f, 80f); if (Rustle(Round(you, 4f, 8f))) Below++; else below = t + 5f; }
            Vector3 yard; float yaw; if (t >= pens && Pens.Here != null && Pens.Here.Yard(Jungle, out yard, out yaw) && Beings.Flat(yard, you) < 40f) { pens = t + Random.Range(25f, 70f); yard.y = you.y + 0.6f; if (SoundBook.At("place.venomJungle.2", yard, SoundBook.Rank.Place, 0.8f, Random.Range(0.85f, 1f), null, true)) { Growls++; Last = yard; } else pens = t + 5f; }
        }

        static Vector3 Round(Vector3 you, float near, float far) { float a = Random.value * Mathf.PI * 2f, r = Random.Range(near, far); return you + new Vector3(Mathf.Cos(a) * r, 0f, Mathf.Sin(a) * r); }

        /// <summary>At the height of one's feet, on the land's own ground and nowhere else.</summary>
        bool Rustle(Vector3 p)
        {
            bool waits; Vector3 at; if (!Beings.Ground(p, 3f, 4f, true, out at)) return false; bool hot; if (Waters.Over(at, out hot) > at.y) return false; var clip = SoundBook.Take("hand.Rustle", out waits); if (clip == null) return false;
            if (foot == null) { var go = new GameObject("Undergrowth"); go.transform.SetParent(transform, false); foot = go.AddComponent<AudioSource>(); foot.playOnAwake = false; foot.spatialBlend = 1f; foot.dopplerLevel = 0f; foot.rolloffMode = AudioRolloffMode.Linear; foot.minDistance = 2f; foot.maxDistance = 16f; }
            foot.transform.position = Last = at + Vector3.up * 0.15f; foot.pitch = Random.Range(0.8f, 1.05f); foot.volume = 0.5f; foot.clip = clip; foot.Play(); return true;
        }
    }
}
