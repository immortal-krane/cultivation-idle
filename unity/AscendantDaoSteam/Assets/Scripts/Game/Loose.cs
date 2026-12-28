// A round stone that is not held by the ground: whoever walks into it rolls it a few steps. No key, no word, nothing for it.
// It lies behind three quiet seats (the stone needles of the Foothills, Kunlun's quarry, the high passes), off the way to them.
// Out of sight it lies where it lay. Not in the save.
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>A stone by a seat, pushed by walking against it.</summary>
    public sealed class LooseStone : Wonders.Wonder
    {
        /// <summary>Half its width; how far from home it goes; how fast it is pushed, metres a second (a walk is 2.4).</summary>
        public const float Half = 0.5f, Most = 4f, Pace = 0.95f;
        static readonly Collider[] by = new Collider[12];
        const int Ground = FollowCamera.Solid & ~(1 << 2);

        public Transform stone; public Vector3 home; Vector3 way; float pace, wide; AudioSource grind; Quaternion turned; CharacterController body;
        public override float Reach { get { return 90f; } }
        /// <summary>For the checks: the one that is awake.</summary>
        public static LooseStone Here { get; private set; }
        public float Gone { get { return stone == null ? 0f : Level(stone.position - home).magnitude; } }

        static Vector3 Level(Vector3 v) { v.y = 0f; return v; }

        public override void Begin()
        {
            if (TileStreamer.World == null || !TileStreamer.World.ReadyRound(at, 20f)) throw new Wonders.NotYet();
            Here = this; if (!Lie(out home)) return; // no open ground by this seat: no stone
            if (Level(Feet() - home).sqrMagnitude < 4f) throw new Wonders.NotYet(); // never into whoever begins right there
            stone = Thing("loose stone", HandMesh.Get("loose-stone", Shape), home, new Color(0f, 0f, 0f)); stone.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On;
            stone.gameObject.layer = 2; // neither the eye behind the player nor a search for ground minds it; feet do
            stone.gameObject.AddComponent<SphereCollider>().radius = Half; stone.rotation = turned = Quaternion.Euler(0f, 40f, 0f);
            grind = stone.gameObject.AddComponent<AudioSource>(); grind.clip = Tone.Grind("loose-stone", 1.6f); grind.loop = true; grind.playOnAwake = false; grind.spatialBlend = 1f; grind.dopplerLevel = 0f; grind.rolloffMode = AudioRolloffMode.Linear; grind.minDistance = 2f; grind.maxDistance = 24f; grind.volume = 0f;
        }

        static void Shape(HandMesh h)
        {
            Color rock = HandMesh.Ink("#8b8578"), pale = HandMesh.Ink("#9c9587"), moss = HandMesh.Ink("#6f7a4c"); h.Lump(Vector3.zero, Vector3.one * 1.0f, rock, 4);
            for (int i = 0; i < 9; i++) { var d = Quaternion.Euler(i * 47f, i * 101f, 0f) * Vector3.forward; h.Lump(d * 0.17f, Vector3.one * (0.66f + 0.03f * (i % 3)), i == 4 ? moss : (i & 1) == 0 ? pale : rock, 20 + i); }
        }

        /// <summary>The way one looks from the seat: `stand` is the seat itself there, so Fore() knows none and says south.</summary>
        Vector3 Ahead()
        {
            foreach (var land in Land.All) { var s = land != null && land.sites != null ? land.sites.Find(id) : null; if (s != null && Level(s.at - at).sqrMagnitude < 1f) return Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward; }
            return Fore();
        }

        /// <summary>Open, level, dry ground beside or behind the seat: never before it, where one looks out and where the way comes in.</summary>
        bool Lie(out Vector3 where)
        {
            var fore = Ahead(); where = at;
            for (float r = 4.5f; r <= 8.5f; r += 1f) for (int i = 0; i < 9; i++)
                {
                    float a = 180f + ((i & 1) == 0 ? 1f : -1f) * 12f * ((i + 1) / 2 * 2); var p = at + Quaternion.Euler(0f, a, 0f) * fore * r; Vector3 on; if (!Sits(p, 0.94f, 0.35f, out on) || Wilds.Grown(on, on, Half + 0.35f)) continue; /* from so far off a tree or a wild stone is not solid yet */ where = on; return true;
                }
            return false;
        }

        /// <summary>Whether it can lie at a place: bare ground, not too steep, no water, and nothing solid within a hand of it.</summary>
        bool Sits(Vector3 p, float level, float room, out Vector3 on)
        {
            on = p; RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 2.5f, Vector3.down, out hit, 6f, Ground, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < level) return false;
            bool hot; if (Waters.Over(hit.point, out hot) > hit.point.y - 0.05f) return false; on = hit.point + Vector3.up * (Half * 0.86f);
            int n = Physics.OverlapSphereNonAlloc(on + Vector3.up * 0.1f, Half + room, by, Ground, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (!(by[i] is TerrainCollider) && !(by[i] is CharacterController)) return false; return true;
        }

        public override void Tick(float dt, float near, float hour)
        {
            if (stone == null || dt <= 0f) return; var folk = Folk.Here; var w = folk != null && folk.keeper != null && folk.keeper.rig != null ? folk.keeper.rig.walker : null; bool pushed = false;
            if (w != null && w.enabled && !w.Flying && w.riding == null)
            {
                if (body == null) { body = w.GetComponent<CharacterController>(); wide = body != null ? body.radius : 0.3f; }
                var to = stone.position - w.transform.position; float up = to.y; to = Level(to); float far = to.magnitude;
                bool walks = w.steerTo.HasValue || w.controls != null && w.controls.World.enabled && w.controls.Move.ReadValue<Vector2>().sqrMagnitude > 0.04f;
                if (walks && far > 0.05f && far < Half + wide + 0.16f && up > -0.4f && up < 1.2f && Vector3.Dot(Level(w.transform.forward).normalized, to / far) > 0.6f) { way = to / far; pushed = true; }
            }
            pace = Mathf.MoveTowards(pace, pushed ? Pace : 0f, dt * (pushed ? 2.2f : 1.6f)); // heavy to start, and rolls on half a step
            if (pace > 0f)
            {
                Vector3 on, next = stone.position + way * (pace * dt); float gone = Level(next - home).magnitude;
                if (gone > Most && gone > Gone || !Sits(next, 0.9f, -0.06f, out on) || on.y - stone.position.y > 0.45f * pace * dt + 0.004f) pace = 0f; // as far as it goes, or too steep, or something in its way
                else { stone.position = on; stone.Rotate(Vector3.Cross(Vector3.up, way), pace * dt / Half * Mathf.Rad2Deg, Space.World); }
            }
            float loud = 0.5f * pace / Pace; if (loud > 0f && !grind.isPlaying) grind.Play(); grind.volume = Mathf.MoveTowards(grind.volume, loud, dt * 3f); if (grind.volume <= 0f && grind.isPlaying) grind.Pause();
            if (near > 30f && !pushed && stone.position != home) { var cam = Camera.main; if (near > 75f || cam != null && Vector3.Dot(cam.transform.forward, stone.position - cam.transform.position) < 0f) { stone.SetPositionAndRotation(home, turned); pace = 0f; } }
        }

        public override void End() { if (Here == this) Here = null; }
    }
}
