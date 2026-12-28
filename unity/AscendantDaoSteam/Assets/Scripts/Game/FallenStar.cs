// On one clear night in three a star comes down, forty to eighty metres before whoever is out in the open, and a stone lies there glowing until
// morning. It is there to be looked at: nothing is asked, given or saved. Never in or by a town, in cloud, rain or snow, under the ground, over water,
// by a lair or another place, or while they fly, ride hard, fight or read. -nostarfall plays without. It starts itself.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class FallenStar : MonoBehaviour
    {
        const float Down = 1.7f, Chance = 0.34f; const int Ground = FollowCamera.Solid & ~(1 << 2);
        public static FallenStar Here { get; private set; }
        /// <summary>For the checks: what lies there, how often one fell, and a way to ask for one now.</summary>
        public Vector3? Lies { get { return stone != null && stone.gameObject.activeSelf && since >= Down ? spot : (Vector3?)null; } }
        public int Fell { get; private set; }
        /// <summary>For the checks: whether one could fall now, wherever there is ground for it.</summary>
        public bool Fit { get { return DayClock.Now != null && Fair(DayClock.Now.hour); } }
        public void Ask(bool now = true) { due = -1f; asked = now; }

        Transform fall, stone; Light lamp; AudioSource voice; HandBits bits; MaterialPropertyBlock glow; Vector3 spot, from; float since = -1f, due = -1f, look, last = -1f; bool asked, none, landed;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null) return; var go = new GameObject("Fallen star"); DontDestroyOnLoad(go); Here = go.AddComponent<FallenStar>(); Here.none = Route.Flag("-nostarfall"); }
        void OnDestroy() { if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        /// <summary>Hours since six in the evening: a night runs from 0 to 12 without a break.</summary>
        static float Late(float hour) { return Mathf.Repeat(hour - 18f, 24f); }

        void Update()
        {
            if (since >= 0f) Burn();
            if (none || Time.time < look) return; look = Time.time + 0.5f; var clock = DayClock.Now; if (clock == null) return; float late = Late(clock.hour);
            if (last < 0f || last > 12f && late <= 12f) due = UnityEngine.Random.value < Chance ? UnityEngine.Random.Range(3f, 9f) : -1f; // each evening anew, between nine and three
            last = late; if (since >= 0f || !asked && (due < 0f || late < due || late > 10f)) return;
            if (!asked && late > due + 1.5f) { due = -1f; return; } // they were not out in time: none tonight
            Vector3 p; if (Fair(clock.hour) && Before(out p)) { due = -1f; asked = false; Drop(p); }
        }

        /// <summary>A clear dark sky, and somebody out in the wild on foot with nothing else to mind.</summary>
        static bool Fair(float hour)
        {
            var sky = Weather.Here; var folk = Folk.Here; var k = folk != null ? folk.keeper : null; if (k == null || !k.Living || k.rig == null || k.rig.walker == null || k.rig.Holding || k.Hud.MenuOpen) return false; var w = k.rig.walker; var hunts = Hunts.Here;
            if (DayClock.Evening(hour) < 0.95f || Underground.Now != null || sky != null && (sky.SeenCloud > 0.4f || sky.Falling > 0.05f) || !w.enabled || w.Flying || w.Speed > 7f || Ferry.Sailing || Acts.Working || Stories.Speaking || hunts != null && hunts.Threatened) return false;
            var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd != null && crowd.LiveCount >= 6 || LairKeeper.Quiet(w.transform.position)) return false;
            var at = w.transform.position; foreach (var p in k.places) { float dx = p.centre.x - at.x, dz = p.centre.z - at.z, r = p.reach + 20f; if (dx * dx + dz * dz < r * r) return false; } return true; // a town at midnight has nobody in the street, and is a town still
        }

        /// <summary>Open ground before their eyes; one try a look, so it costs one ray.</summary>
        static bool Before(out Vector3 p)
        {
            p = Vector3.zero; var cam = Camera.main; var world = TileStreamer.World; if (cam == null || world == null) return false; var way = cam.transform.forward; way.y = 0f; if (way.sqrMagnitude < 0.01f) return false;
            var q = cam.transform.position + Quaternion.Euler(0f, UnityEngine.Random.Range(-24f, 24f), 0f) * way.normalized * UnityEngine.Random.Range(40f, 80f); if (!world.ReadyRound(q, 10f)) return false;
            RaycastHit hit; if (!Physics.Raycast(q + Vector3.up * 150f, Vector3.down, out hit, 300f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.9f) return false; p = hit.point;
            bool hot; if (Waters.Over(p, out hot) > p.y - 0.1f || Mathf.Abs(p.y - cam.transform.position.y) > 25f) return false; var up = p + Vector3.up; if (Wilds.Grown(p, p, 0.5f) || Wilds.Grown(cam.transform.position, p, 0f) || Physics.Linecast(cam.transform.position, up, Ground, QueryTriggerInteraction.Ignore)) return false; // it must be seen to land
            foreach (var land in Land.All) if (land != null && land.sites != null) foreach (var s in land.sites.sites) { float dx = s.at.x - p.x, dz = s.at.z - p.z, room = s.room + 8f; if (dx * dx + dz * dz < room * room) return false; }
            return true;
        }

        Transform Thing(string name, Mesh mesh, UnityEngine.Rendering.ShadowCastingMode shade)
        {
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(transform, false); go.GetComponent<MeshFilter>().sharedMesh = mesh; var r = go.GetComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = shade; return go.transform;
        }

        void Shine(Transform t, Color c) { glow.SetColor(HandMesh.Glow, c); t.GetComponent<MeshRenderer>().SetPropertyBlock(glow); }

        void Drop(Vector3 p)
        {
            if (glow == null)
            {
                glow = new MaterialPropertyBlock(); bits = new HandBits(); var go = new GameObject("light"); go.transform.SetParent(transform, false); lamp = go.AddComponent<Light>(); lamp.type = LightType.Point; lamp.color = new Color(1f, 0.78f, 0.5f); lamp.shadows = LightShadows.None; lamp.range = 14f;
                voice = go.AddComponent<AudioSource>(); voice.playOnAwake = false; voice.spatialBlend = 1f; voice.dopplerLevel = 0f; voice.rolloffMode = AudioRolloffMode.Linear; voice.minDistance = 12f; voice.maxDistance = 260f;
            }
            if (fall != null) Destroy(fall.gameObject); if (stone != null) Destroy(stone.gameObject); // the shapes may have been let go since the last one
            fall = Thing("falling star", HandMesh.Get("falling-star", h => h.Rod(Vector3.zero, Vector3.back * 30f, 0.34f, 0.01f, HandMesh.Ink("#fff6dc", 1f), HandMesh.Ink("#ffb066", 0.05f)).Lump(Vector3.zero, Vector3.one * 0.8f, HandMesh.Ink("#ffffff", 1f), 2)), UnityEngine.Rendering.ShadowCastingMode.Off);
            stone = Thing("fallen star", HandMesh.Get("fallen-star", Stone), UnityEngine.Rendering.ShadowCastingMode.Off); stone.gameObject.SetActive(false);
            spot = p; var cam = Camera.main.transform; var side = cam.right; side.y = 0f; from = p + side.normalized * (UnityEngine.Random.value < 0.5f ? -130f : 130f) + Vector3.up * 210f; fall.SetPositionAndRotation(from, Quaternion.LookRotation(p - from)); Shine(fall, new Color(3.2f, 2.7f, 1.9f)); lamp.intensity = 0f; lamp.enabled = true; lamp.transform.position = p + Vector3.up * 0.9f; since = 0f; landed = false; Fell++;
        }

        static void Stone(HandMesh h)
        {
            Color black = HandMesh.Ink("#2a2522"), ember = HandMesh.Ink("#ff9a4a", 1f); h.Lump(new Vector3(0f, 0.08f, 0f), new Vector3(0.52f, 0.42f, 0.46f), black, 9);
            for (int i = 0; i < 7; i++) { var d = Quaternion.Euler(-25f - 22f * (i % 3), i * 137f, 0f) * Vector3.forward; h.Lump(new Vector3(0f, 0.08f, 0f) + d * 0.17f, new Vector3(0.17f, 0.13f, 0.17f), (i & 1) == 0 ? ember : black, 30 + i, true); }
            for (int i = 0; i < 9; i++) { float a = i * 0.7f + 0.2f, r = 0.55f + 0.12f * (i % 3); h.Lump(new Vector3(Mathf.Cos(a) * r, 0.01f, Mathf.Sin(a) * r), Vector3.one * (0.09f + 0.03f * (i % 2)), black, 50 + i); } // what it threw up
        }

        void Burn()
        {
            since += Time.deltaTime; if (since < Down) { float t = since / Down; fall.position = Vector3.Lerp(from, spot, t * t * 0.35f + t * 0.65f); return; }
            if (!landed)
            {
                landed = true; fall.gameObject.SetActive(false); stone.gameObject.SetActive(true); stone.SetPositionAndRotation(spot, Quaternion.Euler(0f, spot.x * 40f, 0f)); voice.PlayOneShot(Tone.Drum("fallen-star", 2.2f), 0.7f); voice.PlayOneShot(Tone.Chime("found-small", 3f), 0.25f);
                Color hot = new Color(1f, 0.86f, 0.55f, 0.9f), red = new Color(1f, 0.5f, 0.2f, 0.7f); bits.Throw(HandBits.Sort.Sparks, spot + Vector3.up * 0.3f, Vector3.up * 5f, 3.5f, 1f, 0.07f, 1.6f, hot, red, spot.y);
                bits.Throw(HandBits.Sort.Rings, spot + Vector3.up * 0.08f, Vector3.zero, 0f, 1f, 9f, 2.2f, hot, red, spot.y); bits.Throw(HandBits.Sort.Embers, spot + Vector3.up * 0.4f, Vector3.up * 0.8f, 1.2f, 1f, 0.06f, 6f, hot, red, spot.y);
            }
            float age = since - Down, dark = DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f, warm = (0.55f + 0.45f * Mathf.Exp(-age / 40f)) * (0.88f + 0.12f * Mathf.Sin(age * 1.3f)) * dark;
            lamp.intensity = warm * 5f + 40f * Mathf.Exp(-age * 5f); Shine(stone, new Color(2.4f, 1.15f, 0.45f) * warm); var cam = Camera.main; float far = cam == null ? 0f : (cam.transform.position - spot).sqrMagnitude;
            if (far > 300f * 300f || dark <= 0f && far > 60f * 60f || dark <= 0f && cam != null && Vector3.Dot(cam.transform.forward, spot - cam.transform.position) < 0f) { since = -1f; lamp.enabled = false; stone.gameObject.SetActive(false); } // cold by day, and gone when nobody looks
        }

        void LateUpdate() { if (bits != null && since >= 0f) bits.Draw(0); }
    }
}
