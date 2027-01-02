using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>
    /// Third person, behind and above. Mouse or right stick turns it; the wheel brings it closer.
    /// It never sits behind or inside a wall, a roof, a stall's cloth or its wares: those that nobody walks
    /// into have shapes of their own for the camera alone (layer OnlyLayer, made by the world builder).
    /// It comes in at once and eases back out, and once it is nearly touching the cultivator they are not drawn.
    /// </summary>
    public sealed class FollowCamera : MonoBehaviour
    {
        /// <summary>Roofs, canopies and wares: solid to the camera and to nothing else.</summary>
        public const int OnlyLayer = 6;
        /// <summary>The true outlines of stalls, shops and houses: the lens may not touch them, but a post among them does not bring the camera in.</summary>
        public const int OutlineLayer = 8;
        /// <summary>What feet and other rays hit: everything but the camera's own shapes.</summary>
        public const int Solid = ~(1 << OnlyLayer | 1 << OutlineLayer);
        const int Sees = ~(1 << 2 | 1 << 7 | 1 << OutlineLayer); // people do not count; layer 7 is the editor's camera check
        const float Radius = 0.25f, Lens = 0.2f;

        public Transform target;
        public float distance = 6.5f, height = 1.6f, minDistance = 2.5f, maxDistance = 12f;
        public float yaw, pitch = 16f;
        [HideInInspector] public Controls controls;
        [HideInInspector] public float sensitivity = 1f;
        [HideInInspector] public bool invertY;
        /// <summary>Set by the autotest to turn the camera at a steady rate, degrees a second.</summary>
        [HideInInspector] public float autoTurn;
        /// <summary>A measuring run steers the camera itself: a knocked mouse must not change what is measured.</summary>
        [System.NonSerialized] public bool handsOff;
        /// <summary>For measuring (RoomTour.cs, -lookcost): in a room it looks past a jamb each 0.06 s, as outside, and not at every picture. Nothing else changes.</summary>
        [System.NonSerialized] public bool seldom;
        /// <summary>In a room: the camera comes in close and looks down a little, so it stays inside the walls.</summary>
        [HideInInspector] public bool indoors;
        /// <summary>For those whom a moving view makes ill: in flight the picture keeps its width and does not lead, and it does not go round to whoever speaks.</summary>
        [HideInInspector] public bool calm;
        float inside, held = -1f, aloft, raised, wide;
        Vector3 ahead;
        Walker flier;
        Camera lens;
        bool hidden;
        /// <summary>How often they have gone from the picture because the view was too near (for the checks).</summary>
        public int Vanished { get; private set; }
        Vector3 nudge;
        /// <summary>A blow felt in the picture: it gives a few centimetres that way and is back in a fifth of a second. Not in the calm setting.</summary>
        public void Nudge(Vector3 push) { if (!calm) nudge = Vector3.ClampMagnitude(nudge + push, 0.12f); }
        /// <summary>How far the picture is pushed now (for the checks).</summary>
        public float Nudged { get { return nudge.magnitude; } }
        readonly List<Renderer> skins = new List<Renderer>();
        static readonly RaycastHit[] hits = new RaycastHit[32];

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void OnlyForTheCamera() { for (int i = 0; i < 32; i++) { Physics.IgnoreLayerCollision(OnlyLayer, i, true); Physics.IgnoreLayerCollision(OutlineLayer, i, true); } }

        /// <summary>How far back from `focus` the camera can go, up to `want`, before something is in the way.</summary>
        public static float Clear(Vector3 focus, Vector3 back, float want, Transform target)
        {
            // Roofs and cloth are single sheets: their undersides stop the camera too.
            bool was = Physics.queriesHitBackfaces; Physics.queriesHitBackfaces = true;
            float free = want;
            int n = Physics.SphereCastNonAlloc(focus, Radius, back, hits, want, Sees, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++)
                if (hits[i].distance > 0f && Counts(hits[i].collider, target)) free = Mathf.Min(free, hits[i].distance);
            // What the sphere already touches at the start it does not report: a thin line finds it.
            n = Physics.RaycastNonAlloc(focus, back, hits, want, Sees, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++)
                if (Counts(hits[i].collider, target)) free = Mathf.Min(free, hits[i].distance - Radius);
            Physics.queriesHitBackfaces = was;
            free = Mathf.Max(0.05f, free - 0.03f);
            if (!wallView) free = OffWall(focus, back, free, target);
            // A post far from the camera is a line in the picture; one right in front of it is half the picture. Step past it.
            // And never with the lens against a hanging cloth, a sign or the end of an eave.
            // In a room the stub of wall by a doorway is such a post, and stepping past it put the view into their hair: where that would come nearer than TooNear, the post stays.
            float past = 0f; bool posts = true;
            for (float d = free; d > 0.6f; d -= 0.15f)
            {
                if (posts && d > 1.1f && PostAhead(focus + back * d, back, target)) { if (roomy && d - 0.15f < TooNear) { posts = false; d = free + 0.15f; } continue; }
                if (past == 0f && d > 1.1f) past = d;
                if (!Physics.CheckSphere(focus + back * d, Lens, 1 << OutlineLayer, QueryTriggerInteraction.Ignore)) return d;
            }
            return past > 0f ? past : free;
        }

        static readonly bool wallView = Route.Flag("-wallview");
        /// <summary>On a narrow stair the wall beside them already touches the sphere where it starts, and runs so nearly along the view that the thin line misses it too: the picture was taken from inside it. Come in to where no wall is at the lens; where there is no such place, as before.</summary>
        static float OffWall(Vector3 focus, Vector3 back, float free, Transform target)
        {
            for (float d = free; d > 0.6f; d -= 0.1f) if (!AtLens(focus + back * d, target)) return d;
            return free;
        }

        static bool AtLens(Vector3 eye, Transform target)
        {
            int n = Physics.OverlapSphereNonAlloc(eye, 0.12f, close, Sees, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (Counts(close[i], target)) return true;
            return false;
        }

        static bool roomy; // in a room, and not `-lateview`: a post stays in the picture sooner than it takes the cultivator out of it
        static readonly Collider[] close = new Collider[16];
        static bool PostAhead(Vector3 cam, Vector3 back, Transform target)
        {
            int n = Physics.OverlapSphereNonAlloc(cam, 0.9f, close, Sees, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++)
            {
                var c = close[i];
                if (c is MeshCollider || target != null && c.transform.IsChildOf(target) || Counts(c, target)) continue;
                if (Vector3.Dot(c.ClosestPoint(cam) - cam, back) < 0.1f) return true;
            }
            return false;
        }

        /// <summary>A post or a pole may cross the picture: coming in for each one would jolt the view down every street.</summary>
        static bool Counts(Collider c, Transform target)
        {
            if (target != null && c.transform.IsChildOf(target)) return false;
            var s = c.bounds.size;
            return s.x > 0.5f || s.z > 0.5f;
        }

        /// <summary>What the hand asks of the view in this picture. A mouse says how far it has come since the last; a stick how far over it is held, which is worth more the longer the picture took: as much as ever at 60 a second.</summary>
        public static Vector2 Held(Vector2 read, bool stick, float seconds) { return stick ? read * (60f * Mathf.Min(seconds, 0.05f)) : read; }

        void LateUpdate()
        {
            if (target == null) return;
            if (controls != null && controls.World.enabled && !handsOff)
            {
                var by = controls.Look.activeControl; var hand = Held(controls.Look.ReadValue<Vector2>(), by != null && by.device is UnityEngine.InputSystem.Gamepad, Time.unscaledDeltaTime); var look = hand * sensitivity; if (aside > 0f && hold.Moves(hand)) aside = judge = 0f;
                yaw += look.x;
                pitch = Mathf.Clamp(pitch + (invertY ? look.y : -look.y), -10f, 70f);
                distance = Mathf.Clamp(distance - controls.Zoom.ReadValue<float>() * 2f - (Flute.Out ? 0f : controls.ZoomHold.ReadValue<float>()) * 6f * Time.unscaledDeltaTime, minDistance, maxDistance);
            }
            yaw += autoTurn * Time.deltaTime;
            roomy = indoors && !late; StepAside();
            inside = Mathf.MoveTowards(inside, indoors ? 1f : 0f, Time.deltaTime * 3f);
            float dist = Mathf.Lerp(distance, Mathf.Min(distance, 3.4f), inside);
            var focus = target.position + Vector3.up * height; float tilt = Mathf.Lerp(pitch, Mathf.Max(pitch, 24f), inside);
            StandOff(ref dist); InFlight(ref focus, ref dist, ref tilt); tilt -= Mathf.Min(Stoop(focus, dist, tilt), Mathf.Max(0f, tilt - Lowest)); // what is left of a stoop never adds to a view that has come down by itself
            float round = Turned = Round(focus, dist, tilt);
            if (nudge != Vector3.zero) { focus += nudge; nudge *= Mathf.Exp(-16f * Time.deltaTime); if (calm || nudge.sqrMagnitude < 0.000001f) nudge = Vector3.zero; }
            var rot = Quaternion.Euler(tilt, yaw + round, 0);
            var back = rot * Vector3.back;
            float free = Clear(focus, back, dist, target);
            // In at once, so nothing is ever seen from inside; back out gently, so a row of stalls does not pump the view.
            held = held < 0f || free < held ? free : Mathf.Lerp(held, free, 1f - Mathf.Exp(-3.5f * Time.deltaTime));
            if (!late && held < free && held < TooNear) held = Mathf.Min(Mathf.Min(free, TooNear), held + (calm ? 2f : 4f) * Time.deltaTime); // out of their hair at once: the last of so slow an ease left them undrawn long after there was room
            transform.SetPositionAndRotation(focus + back * held, rot);
            Hide(held < (hidden ? 1.05f : 0.9f));
            Window(); DoorLeaves.Tick(transform.position, target.position);
        }

        // ------------------------------------------------------------ through a low door

        /// <summary>Nearer than this the cultivator fills the picture, and a little nearer still they are not drawn.</summary>
        const float TooNear = 1.3f, Lowest = -16f;
        float low, lowTo, lowAgain, lowLook; Vector3 stoodAt; bool askedStoop, upright, late;
        /// <summary>How far the view has come down to look in through a door, degrees (for the checks).</summary>
        public float Stooped { get { return low; } }

        /// <summary>
        /// Looking down over the shoulder, the view meets the lintel of a low door, or a tent's own roof, while they go through under
        /// it: it was pushed up against them, and they were not drawn. By a door and in a house it comes down as far as it must to
        /// look through the opening, and a step before they are there. Where that does not help it stays as it was. `-upright` leaves it
        /// out, for the check; `-lateview` looks ahead as before: not up a stair, not at a shop's door, and slowly back out.
        /// </summary>
        float Stoop(Vector3 focus, float dist, float tilt)
        {
            if (!askedStoop) { askedStoop = true; upright = Route.Flag("-upright"); late = Route.Flag("-lateview"); }
            float dt = Time.deltaTime; if (upright || dt <= 0f) return low;
            if (Time.time >= lowLook)
            {
                float since = Mathf.Max(dt, Time.time - lowLook + 0.06f); lowLook = Time.time + 0.06f;
                var on = (target.position - stoodAt) / since; stoodAt = target.position; float climb = Climb(since); on.y = late || climb > 1.2f * new Vector2(on.x, on.z).magnitude ? 0f : climb; /* up steps to a door they are soon higher, right under its eaves; steeper than any stair is no walk */ on = on.sqrMagnitude > 400f ? Vector3.zero : Vector3.ClampMagnitude(on * 0.4f, 1f); going = on;
                float want = 0f;
                if ((flier == null || !flier.Flying) && Doorway.By(target.position, !late))
                {
                    float best = Least(focus, on, tilt, dist), first = best;
                    for (float t = tilt - 4f; best < TooNear; t -= 4f)
                    {
                        t = Mathf.Max(t, Lowest); float free = Least(focus, on, t, dist); if (free > best + 0.05f) { best = free; want = tilt - t; }
                        if (t <= Lowest) break;
                    }
                    if (best < TooNear && best < first + 0.4f) want = 0f; // a wall at their back: no tilt helps
                }
                if (want >= lowTo) { lowTo = want; lowAgain = Time.time + 0.25f; } else if (Time.time >= lowAgain) lowTo = want;
            }
            low = lowTo > low ? Mathf.MoveTowards(low, lowTo, 70f * dt) : Mathf.Lerp(low, lowTo, 1f - Mathf.Exp(-3f * dt)); if (low < 0.01f && lowTo <= 0f) low = 0f;
            return low;
        }

        float side, sideTo, sideAgain, sideLook; bool askedSide, straight, lateTurn; Vector3 going; // where the stoop's last look saw them in 0.4 s
        /// <summary>How far the view looks past the jamb of a door, degrees to either side (for the checks).</summary>
        public float Rounded { get { return side; } }
        /// <summary>The same for the walker, who goes by the way the picture looks: it is taken off again there, so that their way is not bent.</summary>
        public static float Turned { get; private set; }

        /// <summary>
        /// Where a door is so low, or a stair so steep, that no stoop gives room, the view looks past the jamb instead: a little to the side that
        /// has more room, and back again behind them once there is some. It turns the picture alone: the hand's own turn stays as it is,
        /// and the walker takes this off (Turned), so their way is not bent. Not in the calm setting. `-straight` leaves it out.
        /// </summary>
        float Round(Vector3 focus, float dist, float tilt)
        {
            if (!askedSide) { askedSide = true; straight = Route.Flag("-straight"); lateTurn = Route.Flag("-lateturn"); }
            float dt = Time.deltaTime; if (straight || dt <= 0f) return side; if (calm) { sideTo = 0f; }
            else if (Time.time >= sideLook)
            {
                sideLook = Time.time + (indoors && !late && !seldom ? 0f : 0.06f); float want = 0f; // in a room at every picture: in a house built narrow the jamb is on the view before the next look
                if ((flier == null || !flier.Flying) && Doorway.By(target.position, !late))
                {
                    // In a house it looks where they will be in a moment too, as the stoop does, or the turn comes when the view is in their hair already. `-lateturn`: as it was.
                    var soon = indoors && !late && !lateTurn ? Ahead(focus) : Vector3.zero; float best = 0f, first = Beyond(focus, soon, tilt, yaw, dist); if (first < TooNear)
                    for (int i = 1; i <= 3 && best < TooNear; i++) for (int s = -1; s <= 1; s += 2)
                    {
                        float free = Beyond(focus, soon, tilt, yaw + s * i * 14f, dist) + (s * sideTo > 0f ? 0.15f : 0f); // it does not go from one side to the other for a finger's breadth
                        if (free > best + 0.05f) { best = free; want = s * i * 14f; }
                    }
                    if (first >= TooNear || best < first + 0.3f) want = 0f; // room enough, or no better there
                }
                if (want != 0f) { sideTo = want; sideAgain = Time.time + 0.35f; } else if (Time.time >= sideAgain) sideTo = 0f;
            }
            side = sideTo != 0f ? Mathf.MoveTowards(side, sideTo, 160f * dt) : Mathf.Lerp(side, 0f, 1f - Mathf.Exp(-3f * dt)); if (Mathf.Abs(side) < 0.02f && sideTo == 0f) side = 0f;
            return side;
        }

        /// <summary>How far they go in a moment, stopped short of a wall: from beyond it the look back would meet that wall, and the view would turn for everyone who walks up to one.</summary>
        Vector3 Ahead(Vector3 focus)
        {
            float far = going.magnitude; RaycastHit h; if (far < 0.05f) return Vector3.zero;
            return Physics.Raycast(focus, going / far, out h, far + 0.4f, Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) ? going / far * Mathf.Max(0f, h.distance - 0.4f) : going;
        }

        /// <summary>The room for the view the way `turn` looks, here and where they will be in a moment, whichever is less.</summary>
        float Beyond(Vector3 focus, Vector3 soon, float tilt, float turn, float dist)
        {
            var back = Quaternion.Euler(tilt, turn, 0f) * Vector3.back; float free = Clear(focus, back, dist, target);
            return soon == Vector3.zero || free < TooNear ? free : Mathf.Min(free, Clear(focus + soon, back, dist, target));
        }

        float stoodY, climbed;
        /// <summary>How fast they climb, metres a second: only where this look and the last both went up, and then the lesser. A doorstep is taken in one look and is no stair: the view would bow at every door.</summary>
        float Climb(float since)
        {
            float now = (target.position.y - stoodY) / since, was = climbed; stoodY = target.position.y; climbed = now;
            return now > 0f && was > 0f ? Mathf.Min(now, was) : 0f;
        }

        /// <summary>The room for the view at that tilt, here and where they will be in a moment, whichever is less.</summary>
        float Least(Vector3 focus, Vector3 on, float tilt, float dist)
        {
            var back = Quaternion.Euler(tilt, yaw, 0) * Vector3.back; float free = Clear(focus, back, dist, target);
            return on == Vector3.zero || free < TooNear ? free : Mathf.Min(free, Clear(focus + on, back, dist, target));
        }

        // ------------------------------------------------------------ the window through leaves (Shaders/Through.hlsl)

        static readonly int ThroughEye = Shader.PropertyToID("_ThroughEye"), ThroughTo = Shader.PropertyToID("_ThroughTo"), ThroughLow = Shader.PropertyToID("_ThroughLow");
        readonly Vector4[] windows = new Vector4[2];
        Vector4 lows;
        float opened, wideAt;
        static bool walled, askedWalled;

        void OnDisable() { Turned = 0f; roomy = false; Shader.SetGlobalVector(ThroughEye, Vector4.zero); }

        /// <summary>Leaves have no shape to stop the camera, and a crown is too wide to step out of: they are cut open instead, towards the cultivator and the nearest beast that is on them.</summary>
        void Window()
        {
            foe = Nearest(target.position); // before the way out: the view stands back by it too (StandOff)
            if (!askedWalled) { askedWalled = true; walled = Route.Flag("-nowindow"); Shader.SetGlobalFloat("_CutBark", Route.Flag("-cutbark") ? 1f : 0f); Shader.SetGlobalFloat("_CutBush", Route.Flag("-cutbush") ? 1f : 0f); }
            if (walled) return;
            var feet = target.position; windows[0] = new Vector4(feet.x, feet.y + 1.2f, feet.z, 2.2f); lows.x = feet.y + 0.9f;
            opened = Mathf.MoveTowards(opened, foe != null ? 1f : 0f, Time.deltaTime * 2.5f);
            if (foe != null) { var at = foe.At; float tall = foe.beast.tall; windows[1] = new Vector4(at.x, at.y + tall * 0.5f, at.z, 0f); lows.y = at.y + Mathf.Min(0.6f, tall * 0.4f); wideAt = Mathf.Clamp(foe.beast.half + tall * 0.5f + 0.4f, 1.2f, 3f); }
            windows[1].w = opened * wideAt;
            var eye = transform.position; Shader.SetGlobalVectorArray(ThroughTo, windows); Shader.SetGlobalVector(ThroughLow, lows); Shader.SetGlobalVector(ThroughEye, new Vector4(eye.x, eye.y, eye.z, 1f));
        }

        float off; Quarry foe, greatest;
        /// <summary>For the checks: beasts to be seen as if they were on them, the nearest first.</summary>
        [System.NonSerialized] public Quarry[] pretend;
        /// <summary>How much further back the view stands now for a great beast, metres.</summary>
        public float StoodOff { get { return off; } }

        /// <summary>Before a beast much greater than they are the view stands back until it can be seen whole, 3 m at the most. Never for a common one, in a room, or in the calm setting.</summary>
        void StandOff(ref float dist)
        {
            float want = 0f;
            if (greatest != null && greatest.beast != null && !calm && !indoors && !Walker.Plain)
            {
                var b = greatest.beast; float great = Mathf.InverseLerp(1.6f, 2.4f, Size(b));
                want = great * Mathf.Clamp(3.2f + 1.6f * b.tall + b.half - dist, 0f, 3f);
            }
            off = Mathf.Lerp(off, want, 1f - Mathf.Exp(-1.8f * Time.deltaTime)); if (off < 0.005f && want <= 0f) off = 0f; dist += off;
        }

        static float Size(Beast b) { return Mathf.Max(b.tall, b.deep * 0.5f); }

        /// <summary>The nearest beast that is on them, within 12 m; and the greatest of those (`greatest`), so that the view does not go in and out as a pack and its king take turns at being nearest.</summary>
        Quarry Nearest(Vector3 feet)
        {
            greatest = null;
            if (pretend != null) { foreach (var q in pretend) if (greatest == null || Size(q.beast) > Size(greatest.beast)) greatest = q; return pretend[0]; }
            Quarry one = null; float near = 12f; var herd = Hunts.Here != null ? Hunts.Here.Herd : null;
            if (herd != null) foreach (var q in herd.all) if (q.Fights) { float d = q.Edge(feet); if (d < 12f && (greatest == null || Size(q.beast) > Size(greatest.beast))) greatest = q; if (d < near) { near = d; one = q; } }
            return one;
        }

        /// <summary>
        /// In the air: further back and wider as they go faster, a little ahead of them, and lifted over ground that rises
        /// behind. The horizon stays level, and every change takes its time.
        /// </summary>
        void InFlight(ref Vector3 focus, ref float dist, ref float tilt)
        {
            if (flier == null) { flier = target.GetComponent<Walker>(); lens = GetComponent<Camera>(); if (flier == null) return; if (lens != null) wide = lens.fieldOfView; }
            float dt = Time.deltaTime; bool up = flier.Flying; if (!up && aloft <= 0f) return;
            var v = flier.Flight; float fast = Mathf.Clamp01(v.magnitude / Mathf.Max(1f, flier.flyFast));
            aloft = Mathf.MoveTowards(aloft, up ? 1f : 0f, dt * 0.9f); float ease = aloft * aloft * (3f - 2f * aloft);
            ahead = Vector3.Lerp(ahead, calm ? Vector3.zero : Vector3.ClampMagnitude(v * 0.07f, 2.1f), 1f - Mathf.Exp(-1.6f * dt));
            focus += ahead * ease; dist += (0.8f + (calm ? 0f : 2.4f * fast)) * ease;
            if (flier.world != null)
            {
                var at = focus + Quaternion.Euler(tilt, yaw, 0) * Vector3.back * dist; float need = flier.world.CoarseHeight(at.x, at.z) + 2f - focus.y;
                float want = need > dist * Mathf.Sin(tilt * Mathf.Deg2Rad) ? Mathf.Min(60f, Mathf.Asin(Mathf.Clamp01(need / dist)) * Mathf.Rad2Deg) - tilt : 0f;
                raised = Mathf.MoveTowards(Mathf.Lerp(raised, Mathf.Max(0f, want), 1f - Mathf.Exp(-4f * dt)), Mathf.Max(0f, want), dt * 2f); tilt += raised * ease;
            }
            if (lens != null) lens.fieldOfView = Mathf.Lerp(lens.fieldOfView, wide + (calm || !up ? 0f : 9f * fast), 1f - Mathf.Exp(-2f * dt));
            if (aloft <= 0f) { ahead = Vector3.zero; raised = 0f; if (lens != null) lens.fieldOfView = wide; }
        }

        // ------------------------------------------------------------ whoever they speak with

        const float Beside = 36f;
        Transform speaker; Vector3 stood; float asideTo, aside, turn, judge; readonly Hold hold = new Hold();
        /// <summary>The view is going round to somebody just now.</summary>
        public bool Turning { get { return aside > 0f; } }

        /// <summary>
        /// Whether the hand wants the view: how far it has come from where it was when the turn began, before the sensitivity
        /// and however many frames that took. 0.6 is 12 counts of the mouse, half a millimetre or less: a slow hand is there in a
        /// moment, and a knock that shakes it by a few counts is not. The stick is there with its first push.
        /// </summary>
        public sealed class Hold
        {
            Vector2 moved;
            public void Begin() { moved = Vector2.zero; }
            public bool Moves(Vector2 by) { moved += by; return moved.sqrMagnitude >= 0.36f; }
        }

        /// <summary>For the checks: words had with somebody, and how many of them with the cultivator's back before their face although there was room to see past it.</summary>
        [System.NonSerialized] public int talks, hid, noRoom;

        /// <summary>
        /// Walked straight up to, somebody stands right behind the cultivator's back. When they speak the view goes round, once,
        /// to the side with more room, until both can be seen. A hand on the mouse or the stick stops it, however slow, and so do a step and a beast that attacks, and it stays where it is afterwards.
        /// </summary>
        void StepAside()
        {
            var who = Folk.Here != null ? Folk.Here.Speaker : null; bool fight = (who != speaker || aside > 0f || judge > 0f) && Hunts.Here != null && Hunts.Here.Threatened;
            if (fight) aside = judge = 0f; // the view is theirs while a beast is on them
            if (who != speaker)
            {
                speaker = who; aside = 0f; judge = 0f; if (who == null || calm || fight) return;
                talks++; judge = Time.unscaledTime + 1.1f; float off = Off(); if (Mathf.Abs(off) >= Beside - 4f) return;
                var focus = target.position + Vector3.up * height; float line = yaw - off, want = indoors ? Mathf.Min(distance, 3.4f) : distance;
                float right = Clear(focus, Quaternion.Euler(pitch, line + Beside, 0) * Vector3.back, want, target) + (off > 0f ? 0.8f : 0f), left = Clear(focus, Quaternion.Euler(pitch, line - Beside, 0) * Vector3.back, want, target) + (off < 0f ? 0.8f : 0f);
                if (Mathf.Max(right, left) < 1.8f) { noRoom++; judge = 0f; return; } // against a wall on both sides: better behind them than in their hair
                asideTo = line + (right >= left ? Beside : -Beside); aside = 1f; turn = 0f; hold.Begin(); stood = target.position;
            }
            if (aside > 0f && speaker != null)
            {
                if ((target.position - stood).sqrMagnitude > 0.16f) { aside = judge = 0f; return; } // they walk on: their way is not bent
                yaw = Mathf.SmoothDampAngle(yaw, asideTo, ref turn, 0.28f, 200f, Time.unscaledDeltaTime); // a page may hold the clock
                if (Mathf.Abs(Mathf.DeltaAngle(yaw, asideTo)) < 0.2f) aside = 0f;
            }
            if (judge > 0f && Time.unscaledTime > judge) { judge = 0f; if (speaker != null && (speaker.position - target.position).sqrMagnitude < 16f && Mathf.Abs(Off()) < 25f) hid++; }
        }

        /// <summary>How far the view is off the line from them to whoever speaks, degrees.</summary>
        float Off() { var d = speaker.position - target.position; return Mathf.DeltaAngle(Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg, yaw); }

        void Hide(bool on)
        {
            if (on == hidden) return;
            hidden = on; if (on) Vanished++;
            if (on) target.GetComponentsInChildren(true, skins); // shown again are those that were hidden: a mount they have left since is no longer under them
            foreach (var r in skins) if (r != null) r.forceRenderingOff = on;
        }
    }
}
