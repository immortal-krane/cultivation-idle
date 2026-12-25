// Sitting down on any stool or bench, only to sit: at a tea table, on a stone bench in a garden, in a refectory, in a road shelter.
// It asks the engine nothing and tells it nothing: whatever they were doing goes on, and it pays nothing. A quiet seat to cultivate at
// stays a kept place (Acts.cs).
//
// The builder wrote down no list of seats and needs none: every stool and bench is solid, in a box of its own size, and nothing else in
// the kit has those sizes (furniture.py, sectpieces.py, kits.py, streetlife.py, places.py). The body stays on its feet beside the seat; only
// the figure goes to it and sits, its legs bent by its own bones as in the saddle (Mount.cs), for the players have no sitting clip.
//
// To compare without it: -noseats.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(56)] // after Rig (-50) has asked for the key, and after the walker has set the figure on the ground; before what follows the hands (60)
    public sealed class Rest : MonoBehaviour
    {
        /// <summary>One place to sit. `at`: the middle of it, on top; `face`: which way one looks; `floor`: where the feet go; `kind`: stool, bench, stone, tea or shelter.</summary>
        public struct Seat { public string kind; public Vector3 at, face; public float floor; }

        public static Rest Here { get; private set; }
        /// <summary>They are sitting, or on the way down.</summary>
        public static bool Seated { get { return Here != null && Here.down; } }
        /// <summary>The foot of the screen is this one's to write.</summary>
        public static bool Says { get { return Here != null && Here.told; } }
        /// <summary>For the checks: how far they are down, 0 to 1, and on what.</summary>
        public float Down { get { return amount; } }
        public Seat On { get { return on; } }
        public bool Offers { get { return told && !down; } }

        const float Reach = 1.05f, Look = 0.25f, Still = 0.3f, Sitting = 0.8f, Rising = 0.45f, Told = 4f;
        const float Hip = 0.1f, Ankle = 0.112f, Forward = 0.42f; // of the players' own model, at its own size: the hip joint over the seat, the ankle over the sole, how far out the feet stand

        SaveKeeper keeper; Walker walker;
        Seat near, on; bool has, down, told, stepping; float amount, look, still, since; Vector3 stood;
        Figure worn; Transform hips; readonly Transform[] legs = new Transform[6]; readonly HandArms arms = new HandArms();
        static Collider[] found = new Collider[128];

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noseats")) return;
            var go = new GameObject("Rest"); DontDestroyOnLoad(go); Here = go.AddComponent<Rest>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        // ------------------------------------------------------------ finding a seat

        static bool Is(float a, float b) { return Mathf.Abs(a - b) < 0.015f; }
        static Vector3 Level(Vector3 v) { v.y = 0f; return v; }

        /// <summary>The nearest seat to somebody standing at `feet` that nobody has and no wall is before, or false. `kind`: only of that one (the checks).</summary>
        public static bool Near(Vector3 feet, float reach, out Seat best, string kind = null)
        {
            if (reach > 5f && found.Length < 8192) found = new Collider[8192]; // the checks look round a whole street
            best = default(Seat); float most = reach; int n = Physics.OverlapSphereNonAlloc(feet + Vector3.up * 0.4f, reach + 0.4f, found, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++)
            {
                var b = found[i] as BoxCollider; if (b == null) continue; var t = b.transform; if (t.up.y < 0.98f) continue;
                Vector3 s = b.size, x = t.TransformVector(new Vector3(s.x * 0.5f, 0f, 0f)), z = t.TransformVector(new Vector3(0f, 0f, s.z * 0.5f)), foot = t.TransformPoint(b.center - new Vector3(0f, s.y * 0.5f, 0f)); float up = Mathf.Abs(t.lossyScale.y);
                bool wide = s.x >= s.z; float lng = wide ? s.x : s.z, deep = wide ? s.z : s.x; Vector3 along = Level(wide ? x : z), across = Level(wide ? z : x); float half = along.magnitude; along /= half; across.Normalize();
                if (Is(s.x, 0.34f) && Is(s.z, 0.34f) && Is(s.y, 0.5f)) { if (kind == null || kind == "stool") Stool(feet, n, foot, up, "stool", ref most, ref best); }
                else if (Is(s.x, 0.84f) && Is(s.z, 0.84f) && Is(s.y, 0.71f))
                {
                    if (kind != null && kind != "tea") continue; // the four stools of a tea table out of doors are not solid
                    for (int k = 0; k < 4; k++) { var out_ = k == 0 ? along : k == 1 ? -along : k == 2 ? across : -across; Take(feet, "tea", foot + out_ * 0.76f * up, 0.5f * up, -out_, ref most, ref best); }
                }
                else if (lng >= 1f && Is(deep, 0.3f) && Is(s.y, 0.46f)) { if (kind == null || kind == "bench") Bench(feet, n, foot, along, across, half - 0.3f, 0.46f * up, "bench", ref most, ref best); }
                else if (Is(lng, 1.7f) && Is(deep, 0.44f) && Is(s.y, 0.5f)) { if (kind == null || kind == "stone") Bench(feet, n, foot, along, across, half - 0.35f, 0.5f * up, "stone", ref most, ref best); }
                else if (Is(s.y, 0.89f) && (Is(lng, 4.1f) && Is(deep, 0.5f) || Is(lng, 2.3f) && Is(deep, 0.47f)))
                {
                    // A road shelter's bench runs round three sides, its back to the rail: only from within.
                    if (kind != null && kind != "shelter" || t.parent == null) continue; var in_ = Vector3.Dot(t.parent.position - foot, across) > 0f ? across : -across; if (Vector3.Dot(feet - foot, in_) <= 0f) continue;
                    float end = half - (lng > 3f ? 0.95f : 0.35f); Take(feet, "shelter", foot + along * Mathf.Clamp(Vector3.Dot(feet - foot, along), -end, end), 0.45f * up, in_, ref most, ref best);
                }
            }
            return most < reach;
        }

        /// <summary>A stool looks at the table it stands by, or else to where one comes from.</summary>
        static void Stool(Vector3 feet, int n, Vector3 foot, float up, string kind, ref float most, ref Seat best)
        {
            Vector3 face; if (!Table(n, foot, 0.62f, out face)) face = Level(feet - foot); if (face.sqrMagnitude < 0.0001f) return;
            Take(feet, kind, foot, 0.5f * up, face.normalized, ref most, ref best);
        }

        /// <summary>A bench: the part of it nearest to them, or beside whoever sits there; to the table where it has one, else to the side they stand on.</summary>
        static void Bench(Vector3 feet, int n, Vector3 foot, Vector3 along, Vector3 across, float end, float high, string kind, ref float most, ref Seat best)
        {
            float off = Mathf.Clamp(Vector3.Dot(feet - foot, along), -end, end); var side = Vector3.Dot(feet - foot, across) >= 0f ? across : -across; Vector3 table;
            for (int k = 0; k < 3; k++)
            {
                float a = k == 0 ? off : off + (k == 1 ? 0.7f : -0.7f); if (Mathf.Abs(a) > end) continue; var at = foot + along * a;
                if (Table(n, at, 0.75f, out table)) side = Vector3.Dot(table, across) >= 0f ? across : -across;
                if (Take(feet, kind, at, high, side, ref most, ref best)) return;
            }
        }

        static bool Table(int n, Vector3 seat, float within, out Vector3 way)
        {
            way = Vector3.zero; float least = within;
            for (int i = 0; i < n; i++)
            {
                var b = found[i] as BoxCollider; if (b == null) continue; float high = b.size.y * Mathf.Abs(b.transform.lossyScale.y); if (high < 0.6f || high > 1.25f) continue;
                var to = b.ClosestPoint(seat + Vector3.up * 0.55f) - seat; if (to.y < 0.4f || to.y > 0.7f) continue; to.y = 0f; float far = to.magnitude; if (far < 0.05f || far >= least) continue; least = far; way = to;
            }
            return least < within;
        }

        static bool Take(Vector3 feet, string kind, Vector3 foot, float high, Vector3 face, ref float most, ref Seat best)
        {
            float far = Level(foot - feet).magnitude; if (far >= most || Mathf.Abs(foot.y - feet.y) > 0.5f) return false; var top = foot + Vector3.up * high;
            if (Physics.Linecast(feet + Vector3.up, foot + Vector3.up, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || Taken(top)) return false;
            most = far; best = new Seat { kind = kind, at = top, face = face, floor = foot.y }; return true;
        }

        /// <summary>Somebody is on it: of the street, of the house, or one of those with a name.</summary>
        static bool Taken(Vector3 at)
        {
            var land = Land.Now; if (land != null && land.crowd != null && land.crowd.isActiveAndEnabled && land.crowd.Anyone(at, 0.55f) || Doorway.Anyone(at, 0.55f)) return true;
            var folk = Folk.Here; if (folk == null) return false;
            for (int i = 0; i < folk.People.Count; i++) { var p = folk.People[i]; if (p.go != null && p.go.activeInHierarchy && Mathf.Abs(p.at.y - at.y) < 1.5f && Level(p.at - at).sqrMagnitude < 0.3f) return true; }
            return false;
        }

        // ------------------------------------------------------------ the use key

        /// <summary>The use key, pressed in the world, when nobody and nothing else wanted it (Rig.cs). Down, or up again.</summary>
        public static bool Press()
        {
            var h = Here; if (h == null) return false; if (h.down) { h.Up(); return true; } if (h.amount > 0f) return true; // still getting up: a second press does not call the beast
            if (!h.told || !h.has || !Near(h.walker.transform.position, Reach, out h.near)) return false; // looked at again: somebody may have sat down there
            h.on = h.near; h.down = true; h.since = Time.time; h.stood = h.walker.transform.position; return true;
        }

        void Up() { down = false; look = 0f; still = 0f; if (stepping) { stepping = false; if (!Acts.Working) walker.pose = null; } }

        /// <summary>On their own feet, with nothing in hand and at no work.</summary>
        bool Able { get { return walker.enabled && !keeper.rig.Holding && !walker.Flying && walker.riding == null && !walker.Drawn && !Ferry.Sailing && !Acts.Working && !(walker.figure != null && walker.figure.Busy); } }

        bool Moves { get { var c = keeper.rig.controls; return walker.steerTo.HasValue || c != null && c.World.enabled && c.Move.ReadValue<Vector2>().sqrMagnitude > 0.1f; } }

        void Update()
        {
            if (keeper == null) keeper = Folk.Here != null ? Folk.Here.keeper : null; if (keeper == null || keeper.rig == null || keeper.rig.walker == null) return; walker = keeper.rig.walker;
            if (down)
            {
                bool other = false; if (Time.time >= look) { look = Time.time + 0.5f; other = Taken(on.at); } // whoever has this place of an evening gets it
                if (other || Moves || !Able || (walker.transform.position - stood).sqrMagnitude > 0.25f) { Up(); return; }
                walker.transform.rotation = Quaternion.RotateTowards(walker.transform.rotation, Quaternion.LookRotation(on.face), 420f * Time.deltaTime);
                bool steps = amount < 0.5f && Level(on.at - stood).sqrMagnitude > 0.09f; if (steps != stepping) { stepping = steps; walker.pose = steps ? "Walk" : null; }
                return;
            }
            still = walker.Speed < 0.3f && !Moves ? still + Time.deltaTime : 0f; // asked only of somebody who has stopped by it, not at every stool they pass
            if (still < Still) { has = false; return; }
            if (Time.time >= look) { look = Time.time + Look; has = Free() && Near(walker.transform.position, Reach, out near); }
        }

        bool Free()
        {
            var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here;
            return Able && !AbodeHome.Inside && !keeper.Hud.MenuOpen && Ferry.Near == null && !Stories.Speaking && (acts == null || !acts.Says) && (hunts == null || !hunts.Says && !hunts.Threatened) && (folk == null || !folk.Says)
                && (Wonders.Here == null || Wonders.Here.Offered.Length == 0);
        }

        // ------------------------------------------------------------ what is seen and read

        void LateUpdate()
        {
            if (walker == null) return;
            if (down || amount > 0f)
            {
                amount = Mathf.MoveTowards(amount, down ? 1f : 0f, Time.deltaTime / (down ? Sitting : Rising));
                if (walker.riding != null || walker.Flying || keeper.rig.Holding || Level(on.at - walker.transform.position).sqrMagnitude > 6f) amount = 0f; // carried off, or gone by themselves
                if (amount > 0f) Sit();
            }
            Tell();
        }

        void Tell()
        {
            bool offer = !down && amount <= 0f && has && Free(), say = offer || down && Time.time - since < Told && Free();
            if (say) { told = true; keeper.Hud.Say(offer ? "Sit down" : "Walk on to get up", null, offer); return; }
            if (!told) return; told = false; var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here;
            if ((acts == null || !acts.Says) && (hunts == null || !hunts.Says) && (folk == null || !folk.Says) && !Stories.Speaking && (Wonders.Here == null || Wonders.Here.Offered.Length == 0)) keeper.Hud.Say(null, null, false); // or the line is theirs now
        }

        // ------------------------------------------------------------ the figure

        bool Wear()
        {
            var f = walker.figure; if (f == null) return false; arms.Wear(walker); if (worn == f) return hips != null; worn = f; hips = Figure.Find(f.transform, "Hips"); int i = 0;
            foreach (var side in new[] { "Left", "Right" }) foreach (var joint in new[] { "UpLeg", "Leg", "Foot" }) if ((legs[i++] = Figure.Find(f.transform, side + joint)) == null) hips = null;
            return hips != null;
        }

        /// <summary>First across to the seat on their feet, then down: the hips to the seat, the feet flat on the floor before it, the hands on the thighs.</summary>
        void Sit()
        {
            if (!Wear() || walker.Visual == null) return; float size = worn.transform.lossyScale.y, go = Mathf.SmoothStep(0f, 1f, amount / 0.6f), fit = Mathf.SmoothStep(0f, 1f, (amount - 0.4f) / 0.6f);
            var before = on.at + on.face * 0.12f; before.y = on.floor; var from = walker.transform.position; from.y += walker.GroundOffset; walker.Visual.position += (before - from) * go;
            if (fit <= 0f) return; Vector3 left = legs[2].position, right = legs[5].position; Quaternion bootL = legs[2].rotation, bootR = legs[5].rotation;
            hips.position += (on.at + Vector3.up * Hip * size - (legs[0].position + legs[3].position) * 0.5f) * fit;
            var kneeL = Leg(0, left, bootL, size, fit); var kneeR = Leg(3, right, bootR, size, fit);
            float free = fit * (worn.Has("Talk") ? 1f - worn.Contribution("Talk") : 1f); // speaking, their hands go with it
            Hand(arms.left, legs[0].position, kneeL, size, free); Hand(arms.right, legs[3].position, kneeR, size, free); arms.Place();
        }

        static void Hand(HandArms.Arm arm, Vector3 hip, Vector3 knee, float size, float weight) { arm.goal = Vector3.Lerp(hip, knee, 0.62f) + Vector3.up * 0.1f * size; arm.weight = weight; }

        /// <summary>One leg, from where the clip had its foot to flat before the seat. Says where the knee is.</summary>
        Vector3 Leg(int i, Vector3 was, Quaternion boot, float size, float fit)
        {
            var thigh = legs[i]; var shin = legs[i + 1]; var foot = legs[i + 2]; Vector3 h = thigh.position, goal = h + on.face * Forward * size; goal.y = on.floor + Ankle * size; goal = Vector3.Lerp(was, goal, fit);
            float up = Vector3.Distance(h, shin.position), low = Vector3.Distance(shin.position, foot.position), far = Mathf.Clamp(Vector3.Distance(h, goal), Mathf.Abs(up - low) + 0.01f, up + low - 0.005f);
            var way = (goal - h).normalized; goal = h + way * far; float along = (up * up - low * low + far * far) / (2f * far), out_ = Mathf.Sqrt(Mathf.Max(0f, up * up - along * along)), ease = Mathf.Clamp01(fit * 4f);
            var knee = h + way * along + Vector3.ProjectOnPlane(on.face + Vector3.up * 0.3f, way).normalized * out_;
            thigh.rotation = Quaternion.Slerp(Quaternion.identity, Quaternion.FromToRotation(shin.position - h, knee - h), ease) * thigh.rotation;
            shin.rotation = Quaternion.Slerp(Quaternion.identity, Quaternion.FromToRotation(foot.position - shin.position, goal - shin.position), ease) * shin.rotation;
            foot.rotation = boot; return shin.position;
        }
    }
}
