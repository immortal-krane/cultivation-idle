// A beast the cultivator rides (docs/STEAM-WORLD-MASTERPLAN.md, foundations 4 and 6): mounted on roads
// and open ground, off at doors and stairs. While ridden the beast travels under the cultivator and the
// cultivator's body grows to the pair's size, so doors and narrow ways stop it as they would.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(50)]
    public sealed class Mount : MonoBehaviour
    {
        /// <summary>Where the rider sits, metres above the ground.</summary>
        public float seat = 1.1f;
        /// <summary>The body of beast and rider together.</summary>
        public float radius = 0.7f, height = 2.9f;
        Walker rider;
        Transform pelvis;
        BeastMotion back;
        readonly Transform[] legs = new Transform[6];
        readonly Transform[] arms = new Transform[6];
        Vector3 approach, landing;
        Quaternion facing;
        float amount;
        Walker posing;
        float oldRadius, oldHeight;
        Vector3 oldCentre;

        public bool Ridden { get { return rider != null; } }
        /// <summary>The cultivator's own, or null: people walk round it as it stands there (Crowd.cs).</summary>
        public static Mount Here { get; private set; }
        void OnEnable() { Here = this; }
        void OnDisable() { if (Here == this) Here = null; }

        public void Ride(Walker w)
        {
            if (rider != null || w == null || w.riding != null) return;
            float wide = Room(w);
            rider = w; coming = false;
            w.riding = this;
            posing = w;
            transform.SetParent(w.transform, true);
            approach = transform.localPosition;
            facing = transform.localRotation;
            back = GetComponentInChildren<BeastMotion>();
            if (w.figure != null)
            {
                pelvis = Figure.Find(w.figure.transform, "Hips");
                int i = 0;
                foreach (var side in new[] { "Left", "Right" })
                    foreach (var joint in new[] { "UpLeg", "Leg", "Foot" })
                        legs[i++] = Figure.Find(w.figure.transform, side + joint);
                i = 0;
                foreach (var side in new[] { "Left", "Right" })
                    foreach (var joint in new[] { "Arm", "ForeArm", "Hand" })
                        arms[i++] = Figure.Find(w.figure.transform, side + joint);
            }
            var body = w.GetComponent<CharacterController>();
            oldRadius = body.radius; oldHeight = body.height; oldCentre = body.center;
            body.radius = wide; body.height = height; body.center = new Vector3(0, height / 2, 0); narrow = wide < radius;
        }

        // ------------------------------------------------------------ in a narrow lane

        static readonly bool tightAsWas = Route.Flag("-tightmount"); bool narrow; float widen;
        /// <summary>For the checks: it goes narrower than it is, between two walls.</summary>
        public bool Narrow { get { return narrow; } }

        /// <summary>Whether a wall or a thing stands in a rider of that breadth there. The ground, what one steps over and people do not count.</summary>
        bool Tight(Walker w, Vector3 feet, float r)
        {
            int n = Physics.OverlapCapsuleNonAlloc(feet + Vector3.up * (0.45f + r), feet + Vector3.up * Mathf.Max(0.5f + r, height - r), r, touched, Fixed, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) { var t = touched[i].transform; if (!(touched[i] is TerrainCollider) && !(touched[i] is CharacterController) && !t.IsChildOf(transform) && !t.IsChildOf(w.transform)) return true; }
            return false;
        }

        /// <summary>How broad the two can be as they mount. Against a wall they first move off it by up to 0.6 m; where there is no room on any side they stay narrow until there is, or they would sit in the wall.</summary>
        float Room(Walker w)
        {
            if (tightAsWas || w.Flying || w.Swimming) return radius; var body = w.GetComponent<CharacterController>(); var feet = w.transform.position; if (!Tight(w, feet, radius)) return radius;
            for (float far = 0.15f; far < 0.65f; far += 0.15f) for (int k = 0; k < 8; k++)
                {
                    var way = Quaternion.Euler(0f, w.transform.eulerAngles.y + k * 45f, 0f) * Vector3.forward * far; float y;
                    if (!Open(feet, feet + way) || !Floor(feet + way, out y) || Mathf.Abs(y - feet.y) > 0.3f || Tight(w, new Vector3(feet.x + way.x, y, feet.z + way.z), radius)) continue;
                    body.Move(way); return Tight(w, w.transform.position, radius) ? body.radius : radius;
                }
            for (float r = radius - 0.1f; r > body.radius; r -= 0.1f) if (!Tight(w, feet, r)) return r;
            return body.radius;
        }

        /// <summary>Out of the lane they are as broad as ever again.</summary>
        void Widen()
        {
            if (Time.time < widen) return; widen = Time.time + 0.2f; if (Tight(rider, rider.transform.position, radius)) return;
            narrow = false; rider.GetComponent<CharacterController>().radius = radius;
        }

        /// <summary>Where it stands beside them when there is no room for the whole of it: on no wall's other side and in no house, or null.</summary>
        Vector3? Beside(Walker w)
        {
            var feet = w.transform.position; Vector3 right = w.transform.right, ahead = w.transform.forward;
            foreach (float far in new[] { 1.8f, 1.2f }) foreach (var way in new[] { right, -right, -ahead, ahead }) { var at = feet + way * far; float y; if (Open(feet, at) && Floor(at, out y) && House(at) == null) return at; }
            return null;
        }

        /// <summary>Off the beast; it stands at the cultivator's right.</summary>
        public void Leave(Vector3? parkAt = null)
        {
            if (rider == null) return;
            var w = rider;
            rider = null;
            w.riding = null;
            var body = w.GetComponent<CharacterController>();
            body.radius = oldRadius; body.height = oldHeight; body.center = oldCentre; narrow = false;
            transform.SetParent(w.transform.parent, true);
            Vector3 clear; bool room = Find(w.transform.position, w.transform.eulerAngles.y, false, out clear, out _);
            bool found = room && parkAt == null; var at = parkAt ?? (room ? clear : w.transform.position + w.transform.right * 1.8f);
            if (!room && parkAt == null && House(at) != null) { var left = w.transform.position - w.transform.right * 1.8f; if (House(left) == null) at = left; }
            if (!room && parkAt == null && !tightAsWas) at = Beside(w) ?? at;
            RaycastHit hit;
            if (!found && Physics.Raycast(at + Vector3.up * 3f, Vector3.down, out hit, 10f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) at.y = hit.point.y;
            landing = at;
            approach = transform.position;
        }

        internal void ReturnTo(Vector3 at, Quaternion rotation)
        {
            if (rider) Leave();
            posing = null;
            amount = 0;
            transform.SetPositionAndRotation(at, rotation);
        }

        // ------------------------------------------------------------ where it stands when nobody rides it

        /// <summary>Whose beast it is (Rig): it keeps out of them, and near enough to be mounted (4 m, Rig.ToggleMount).</summary>
        [System.NonSerialized] public Walker master;
        // Its model at 1.7 m tall is 2.6 m long, and 2 m broad over the wings, which are carried a metre up.
        const float Body = 0.55f, HalfLong = 1.3f, Wing = 1f, Pace = 1.8f, Look = 0.25f;
        const int Fixed = FollowCamera.Solid & ~(1 << 2);
        /// <summary>From the cultivator, metres to the right and ahead, best first. None further than the mount key reaches.</summary>
        static readonly Vector2[] Spots = { new Vector2(2.4f, 0.5f), new Vector2(-2.4f, 0.5f), new Vector2(1.8f, 0f), new Vector2(-1.8f, 0f), new Vector2(2.6f, -1.2f), new Vector2(-2.6f, -1.2f), new Vector2(3f, 1.4f), new Vector2(-3f, 1.4f), new Vector2(1.2f, -3f), new Vector2(-1.2f, -3f), new Vector2(0f, -3.3f), new Vector2(3.4f, 0f), new Vector2(-3.4f, 0f) };
        static readonly Collider[] touched = new Collider[24];
        static readonly RaycastHit[] met = new RaycastHit[8];
        Vector3 goal; bool going, nowhere, stepped; float look, gaveUp, rested, began, lastBusy = -99f; readonly Standing standing = new Standing();
        /// <summary>For the checks: how often it stood in somebody or something for three seconds in all, and how often there was nowhere else by them.</summary>
        public static int Stuck, NoRoom;

        /// <summary>
        /// How long it has stood in somebody or something. A walk does not set it back, only five seconds clear of everybody:
        /// walking from one person into the next, for ever, counts too. Someone who only brushes by (one look) does not, nor
        /// the time in which there is nowhere else for it (NoRoom).
        /// </summary>
        public sealed class Standing
        {
            float stood, clear; bool said; int row;
            public void Forget() { stood = clear = 0f; said = false; row = 0; }
            /// <summary>One look: how many in a row it has been in somebody, and whether this is the one to report.</summary>
            public int Look(bool inside, bool nowhere, float dt, out bool stuck)
            {
                stuck = false;
                if (!inside) { row = 0; clear += dt; if (clear >= 5f) { stood = 0f; said = false; } return 0; }
                clear = 0f; row++;
                if (row > 1 && !nowhere) stood += dt;
                if (stood >= 3f && !said) { said = true; stuck = true; }
                return row;
            }
        }

        /// <summary>One line for a check's list.</summary>
        public static string Told() { return (Stuck == 0 ? "PASS " : "FAIL ") + "the beast does not stay standing in people, walls or them: " + Stuck + " times, and " + NoRoom + " times there was nowhere else for it"; }

        /// <summary>Stands it by them, where there is room for all of it. False, and it is not moved, where there is none.</summary>
        public bool Beside(Vector3 you, float yaw)
        {
            Vector3 at; float turned; if (!Find(you, yaw, true, out at, out turned)) return false;
            // Set down here while they were still getting off: the rest of that walk would take it back to where they got off.
            posing = null; amount = 0f;
            transform.SetPositionAndRotation(at, Quaternion.Euler(0, turned, 0)); going = false; standing.Forget(); return true;
        }

        bool Find(Vector3 you, float yaw, bool anyWay, out Vector3 at, out float turned)
        {
            for (int t = 0; t < (anyWay ? 2 : 1); t++)
                foreach (var s in Spots)
                {
                    turned = yaw + t * 90f; var p = you + Quaternion.Euler(0, yaw, 0) * new Vector3(s.x, 0, s.y);
                    if (Fits(p, turned, you, out at) && Open(you, at) && House(at) == null) return true; // by a door, "beside them" may be through it
                }
            at = you; turned = yaw; return false;
        }

        /// <summary>Whether that is inside a small house.</summary>
        public static bool Indoors(Vector3 at) { return House(at) != null; }

        /// <summary>From a house's door, metres along the wall and out from it: beside the way in, never on it.</summary>
        static readonly Vector2[] AtDoor = { new Vector2(2.6f, 2.2f), new Vector2(-2.6f, 2.2f), new Vector2(3.4f, 3.6f), new Vector2(-3.4f, 3.6f), new Vector2(4.6f, 2.4f), new Vector2(-4.6f, 2.4f), new Vector2(1.8f, 5f), new Vector2(-1.8f, 5f), new Vector2(0f, 6.5f) };

        /// <summary>The small house somebody is in, or null: a great hall has room for a beast, a teahouse has not.</summary>
        static Doorway House(Vector3 at) { foreach (var d in Doorway.All) if (!d.Great && (d.transform.position - at).sqrMagnitude < 3600f && d.Inside(at)) return d; return null; }

        /// <summary>
        /// Stands it by them wherever they are put down: beside them if there is room, before the door if they are in a small house, and else at
        /// the nearest clear place round about. False only where there is none within twelve metres.
        /// </summary>
        public bool Park(Vector3 you, float yaw)
        {
            var house = House(you); if (house == null && Beside(you, yaw)) { posing = null; amount = 0f; return true; }
            if (house != null)
            {
                var forth = house.Outward; forth.y = 0f; forth.Normalize(); var wall = new Vector3(forth.z, 0, -forth.x);
                foreach (var s in AtDoor) if (Put(house.DoorAt + wall * s.x + forth * s.y, Mathf.Atan2(forth.x, forth.z) * Mathf.Rad2Deg, you)) return true;
            }
            foreach (float far in new[] { 4.5f, 6.5f, 9f, 12f }) for (int k = 0; k < 12; k++) if (Put(you + Quaternion.Euler(0, yaw + 90f + k * 30f, 0) * Vector3.forward * far, yaw, you)) return true;
            return false;
        }

        bool Put(Vector3 p, float turned, Vector3 you)
        {
            Vector3 at; if (!Fits(p, turned, you, out at) && !Fits(p + Vector3.down * 1.8f, turned, you, out at) || House(at) != null || Barred(at + Vector3.right * 99f, at)) return false;
            transform.SetPositionAndRotation(at, Quaternion.Euler(0, turned, 0)); going = false; standing.Forget(); posing = null; amount = 0f; return true;
        }

        /// <summary>For the checks: it stands in nothing, on no bed of the field, in no small house, and wholly clear of them, tail and wings too.</summary>
        public bool Clear(Vector3 you)
        {
            var along = transform.forward; along.y = 0f; along.Normalize(); var across = new Vector3(along.z, 0, -along.x);
            return House(transform.position) == null && !Inside(transform.position, along, across, you, 0.6f) && !Reaches(you - transform.position, along, across);
        }

        /// <summary>Whether its tail or its wings, which are swept back, come to somebody there.</summary>
        static bool Reaches(Vector3 d, Vector3 along, Vector3 across)
        {
            float ahead = Vector3.Dot(d, along), aside = Mathf.Abs(Vector3.Dot(d, across));
            return Mathf.Abs(d.y) < 2f && (aside < 0.9f && ahead > -2.5f && ahead < 1.7f || aside < 1.35f && ahead > -1.5f && ahead < 0.5f);
        }

        /// <summary>On a bed of their field: it has no body of its own to be touched.</summary>
        static bool OnBed(Vector3 floor, Vector3 along)
        {
            foreach (var s in Fields.Sites) for (int k = -1; k <= 1; k++) { var d = floor + along * (k * 0.9f) - s.at; d.y = 0f; if (d.sqrMagnitude < 1.1f * 1.1f) return true; }
            return false;
        }

        /// <summary>No wall between them and it.</summary>
        static bool Open(Vector3 you, Vector3 at) { return !Physics.Linecast(you + Vector3.up * 1.2f, at + Vector3.up * 1.2f, Fixed, QueryTriggerInteraction.Ignore); }

        /// <summary>Room for the whole beast: a floor under both ends, no deep water, nobody and nothing in its body or its wings, and the cultivator clear of it.</summary>
        bool Fits(Vector3 p, float yaw, Vector3 you, out Vector3 floor)
        {
            floor = p; float y, a, b; var along = Quaternion.Euler(0, yaw, 0) * Vector3.forward; var across = new Vector3(along.z, 0, -along.x);
            if (!Floor(p, out y) || !Floor(p + along * 1.1f, out a) || !Floor(p - along * 1.1f, out b) || Mathf.Abs(a - y) > 0.6f || Mathf.Abs(b - y) > 0.6f) return false;
            floor.y = y; bool hot; float deep = Waters.Over(floor, out hot) - y; if (deep > (hot ? -0.05f : 0.8f)) return false;
            return !Inside(floor, along, across, you, 1f) && !Reaches(you - floor, along, across);
        }

        /// <summary>Whether anybody or anything is in it there; `part` 1 for the whole of it, less for its middle only. The ground and low steps do not count.</summary>
        bool Inside(Vector3 floor, Vector3 along, Vector3 across, Vector3 you, float part)
        {
            var d = you - floor; if (Mathf.Abs(d.y) < 2f) { float ahead = Vector3.Dot(d, along), aside = Vector3.Dot(d, across); ahead -= Mathf.Clamp(ahead, -(HalfLong - Body) * part, (HalfLong - Body) * part); if (ahead * ahead + aside * aside < (Body + 0.35f) * (Body + 0.35f) * part * part) return true; }
            if (OnBed(floor, along)) return true;
            var mid = floor + Vector3.up * 0.95f; var ends = along * (HalfLong - Body) * part; if (Touches(mid - ends, mid + ends, Body * part)) return true;
            mid = floor + Vector3.up * 1.35f; ends = across * (Wing - 0.3f); return part >= 1f && Touches(mid - ends, mid + ends, 0.3f);
        }

        bool Touches(Vector3 a, Vector3 b, float r)
        {
            int n = Physics.OverlapCapsuleNonAlloc(a, b, r, touched, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) { var t = touched[i].transform; if (!(touched[i] is TerrainCollider) && !t.IsChildOf(transform) && (master == null || !t.IsChildOf(master.transform))) return true; }
            return false;
        }

        static bool Floor(Vector3 p, out float y)
        {
            RaycastHit hit; y = p.y; if (!Physics.Raycast(p + Vector3.up * 1.2f, Vector3.down, out hit, 2.6f, Fixed, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.75f) return false;
            y = hit.point.y; return true;
        }

        /// <summary>They work with their hands, or somebody speaks with them.</summary>
        bool Busy { get { var f = Folk.Here; return master.handsFull || Stories.Speaking || f != null && (f.PageOpen || f.Spoke.Length > 0); } }

        /// <summary>
        /// Left standing, it stays where it is, as long as it is in nobody's way. When somebody has walked into it, or they
        /// begin a craft or a talk with it in the middle of the picture, it walks a few steps to a clear place by them.
        /// </summary>
        void Update()
        {
            if (narrow && rider != null) Widen();
            if (back == null) back = GetComponentInChildren<BeastMotion>();
            if (master == null || rider != null || posing != null || !master.enabled && !master.handsFull || master.Flying) { going = coming = false; standing.Forget(); Rest(false); return; }
            var you = master.transform.position;
            if (coming) { Rest(false); Come(you); return; }
            Rest(!going);
            if (going) Go(you);
            if (Time.time < look) return; look = Time.time + Look;
            var at = transform.position; var off = at - you; off.y = 0f; if (off.magnitude > 6f) { standing.Forget(); return; }
            var along = transform.forward; along.y = 0f; along.Normalize(); bool inside = Inside(at, along, new Vector3(along.z, 0, -along.x), you, 0.6f);
            bool stuck; int crowded = standing.Look(inside, nowhere, Look, out stuck); if (stuck) Stuck++;
            var eye = Camera.main; bool busy = eye != null && Busy; var right = busy ? eye.transform.right : master.transform.right; right.y = 0f; right.Normalize(); var ahead = Vector3.Cross(right, Vector3.up);
            // Asked only as a craft or a talk begins, and one walk for each: looking round afterwards does not send it to and fro.
            if (busy) { if (Time.time - lastBusy > 2f) { began = Time.time; stepped = false; } lastBusy = Time.time; }
            // While they work or speak it keeps its tail and wings off them as well; walking up to mount, they may come as near as they like.
            if (busy && !going && Reaches(-off, along, new Vector3(along.z, 0, -along.x))) { inside = true; crowded = Mathf.Max(crowded, 2); }
            if (going) return;
            bool inTheWay = busy && !stepped && Time.time - began < 3f && Mathf.Abs(Vector3.Dot(off, right)) < 1.7f && Vector3.Dot(off, ahead) < 3f;
            if (!inside && !inTheWay) nowhere = false; if (crowded < 2 && !inTheWay || Time.time < rested) return;
            if (inTheWay) stepped = true;
            // The nearest clear place with nothing on the way there; when busy, only those to the side of the picture.
            float best = float.MaxValue; bool found = false;
            foreach (var s in Spots)
            {
                if (busy && Mathf.Abs(s.x) < 2.3f) continue; var p = you + right * s.x + ahead * s.y; var d = p - at; d.y = 0f; float far = d.magnitude;
                if (far < 0.4f || far >= best) continue; Vector3 floor; if (!Fits(p, Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg, you, out floor) || !Open(you, floor) || !Way(at, floor, you) || House(floor) != null) continue;
                best = far; goal = floor; found = true;
            }
            if (found) { going = true; nowhere = false; gaveUp = Time.time + 6f; } else { if (!nowhere) NoRoom++; nowhere = true; rested = Time.time + 3f; }
        }

        // ------------------------------------------------------------ called

        const float Near = 3.7f, Far = 24f, Patience = 25f; // Rig mounts within 4 m
        bool coming, fetched; float calledAt, better, headway, most, tried, theirs, under; int round = 1; float waited; Vector3 waitedAt, youWere;
        /// <summary>They are under a roof (Rig, each frame): it stays outside.</summary>
        [System.NonSerialized] public bool roofed;
        /// <summary>A beast is on them (Rig).</summary>
        [System.NonSerialized] public System.Func<bool> pressed;
        /// <summary>On its way to them.</summary>
        public bool Coming { get { return coming; } }
        /// <summary>For the checks: how often it was set down behind them.</summary>
        public int Fetched { get; private set; }
        /// <summary>What to tell them when it cannot come (Rig).</summary>
        [System.NonSerialized] public System.Action<string> tell;

        /// <summary>Come here. It walks if it can; if the way is long or shut it is behind them as soon as nobody sees it go.</summary>
        public void Call()
        {
            if (rider != null || master == null) return; if (coming) return;
            coming = true; going = fetched = false; calledAt = better = Time.time; headway = most = tried = theirs = under = 0f; youWere = master.transform.position;
        }

        void Off(string why) { coming = false; standing.Forget(); if (tell != null) tell(why); }

        /// <summary>Whether the camera has any of it in the picture, standing there: asked in the middle, at both ends and at both sides, as one trunk hides the middle and nothing else. With nothing solid before it. Leaves have no shape: behind them it counts as seen.</summary>
        static bool Seen(Vector3 at, float yaw)
        {
            var eye = Camera.main; if (eye == null) return false; bool any = false; var turned = Quaternion.Euler(0, yaw, 0);
            foreach (var part in Parts)
            {
                var p = at + turned * part; var v = eye.WorldToViewportPoint(p); if (v.z < 0f || v.z > 160f || v.x < -0.12f || v.x > 1.12f || v.y < -0.12f || v.y > 1.12f) continue;
                RaycastHit hit; any |= !Physics.Linecast(eye.transform.position, p, out hit, Fixed, QueryTriggerInteraction.Ignore) || (hit.point - p).sqrMagnitude < 2.2f;
            }
            return any;
        }
        static readonly Vector3[] Parts = { new Vector3(0, 0.3f, 0), new Vector3(0, 1.5f, 0), new Vector3(0, 0.3f, 1.2f), new Vector3(0, 1.5f, 1.2f), new Vector3(0, 0.3f, -1.2f), new Vector3(0, 1.3f, -1.2f), new Vector3(0.8f, 0.5f, 0), new Vector3(0.8f, 1.5f, 0), new Vector3(-0.8f, 0.5f, 0), new Vector3(-0.8f, 1.5f, 0) };

        void Come(Vector3 you)
        {
            var moved = you - youWere; youWere = you; moved.y = 0f; if (Time.deltaTime > 0f && moved.sqrMagnitude < 9f) theirs = Mathf.Lerp(theirs, moved.magnitude / Time.deltaTime, 1f - Mathf.Exp(-6f * Time.deltaTime));
            // Called before a fight it would be a way out of the fight; and a house or a mine is no place for it. A gate they only walk through does not end the call.
            if (pressed != null && pressed()) { Off("Your mount keeps away from the fight."); return; }
            if (roofed) { under += Time.deltaTime; better += Time.deltaTime; if (Underground.Now != null || Doorway.Hall != null || under > 2.5f) Off("There is no room for your mount in here."); return; }
            under = 0f;
            var at = transform.position; var d = you - at; float up = Mathf.Abs(d.y); d.y = 0f; float far = d.magnitude;
            if (Vector3.Distance(you, at) < Near && up < 1.8f && Open(you, at)) { coming = false; look = 0f; standing.Forget(); return; } // the last steps to a clear place are its own (Update)
            if (Time.time - calledAt > Patience) { Off("Your mount can find no way to you here."); return; }
            if (headway > most + 0.5f) { most = headway; better = Time.time; } // by its own steps towards them: they may be walking away
            bool stuck = Time.time - better > 1.6f;
            // Too far, or no way on: set down behind them. Again only if it is stuck there too.
            if ((stuck || far > Far) && (!fetched || stuck) && Time.time >= tried && !Seen(at, transform.eulerAngles.y))
            {
                tried = Time.time + 0.4f; Vector3 to; float yaw;
                if (Behind(you, out to, out yaw)) { transform.SetPositionAndRotation(to, Quaternion.Euler(0, yaw, 0)); fetched = true; Fetched++; headway = most = 0f; better = Time.time; return; }
            }
            if (up > 6f || far < 0.01f) return;
            // Always a little faster than they go themselves, or it would never be there.
            Trot(d / far, Mathf.Max(far > 10f ? 7f : far > 6f ? 4.5f : 2.4f, Mathf.Min(theirs, 7f) + 1.5f)); headway += Vector3.Dot(transform.position - at, d / far);
        }

        static readonly float[] Bends = { 0f, 30f, 60f, 90f, 115f };
        /// <summary>A step that way, or round what stands before it, by one side as long as that goes on.</summary>
        void Trot(Vector3 way, float pace)
        {
            var at = transform.position; float step = pace * Mathf.Min(Time.deltaTime, 0.05f);
            foreach (float bend in Bends)
                for (int k = 0; k < (bend == 0f ? 1 : 2); k++)
                {
                    int side = k == 0 ? round : -round; var go = Quaternion.Euler(0, side * bend, 0) * way; float y;
                    var ahead = at + go * 1.2f; bool hot; if (!Floor(ahead, out y) || Mathf.Abs(y - at.y) > 1f || Waters.Over(new Vector3(ahead.x, y, ahead.z), out hot) - y > (hot ? -0.05f : 0.8f) || Shut(at, go) || Barred(at, ahead)) continue;
                    var to = at + go * step; if (!Floor(to, out y)) continue; to.y = y; if (bend > 0f) round = side;
                    transform.SetPositionAndRotation(to, Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(go), 1f - Mathf.Exp(-6f * Time.deltaTime))); return;
                }
        }

        /// <summary>Somebody, or something built or grown, right before it. The ground is Floor's to judge.</summary>
        bool Shut(Vector3 at, Vector3 go)
        {
            int n = Physics.SphereCastNonAlloc(at + Vector3.up * 1f, Body * 0.8f, go, met, HalfLong + 0.3f, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) { var t = met[i].collider.transform; if (met[i].distance > 0f && !(met[i].collider is TerrainCollider) && !t.IsChildOf(transform) && !t.IsChildOf(master.transform)) return true; }
            return false;
        }

        /// <summary>Whether a step there goes into a place where nobody rides, a door or a stair. One it was left standing in it may walk out of.</summary>
        static bool Barred(Vector3 at, Vector3 to)
        {
            int n = Physics.OverlapSphereNonAlloc(to + Vector3.up, 1f, touched, FollowCamera.Solid, QueryTriggerInteraction.Collide);
            for (int i = 0; i < n; i++)
            {
                if (!touched[i].isTrigger || touched[i].GetComponent<NoRide>() == null) continue; var middle = touched[i].bounds.center; var then = to - middle; var now = at - middle; then.y = now.y = 0f;
                if (then.sqrMagnitude < now.sqrMagnitude) return true;
            }
            return false;
        }

        static readonly float[] Afar = { 15f, 11f, 8f }, Nearer = { 6f, 5f, 8f, 11f }; static readonly bool farOff = Route.Flag("-farmount");
        /// <summary>A place behind them, out of the picture, with room for it and no wall between.</summary>
        bool Behind(Vector3 you, out Vector3 to, out float yaw)
        {
            var eye = Camera.main; float back = (eye != null ? eye.transform.eulerAngles.y : master.transform.eulerAngles.y) + 180f;
            foreach (float r in fetched && !farOff ? Nearer : Afar) // set down once already and stuck there, as at the foot of a bridge: nearer, so that one can get on
                foreach (float a in new[] { 40f, -40f, 60f, -60f, 25f, -25f, 80f, -80f }) // never straight behind: it would walk through the lens
                {
                    var p = you + Quaternion.Euler(0, back + a, 0) * Vector3.forward * r; yaw = back + a + 180f;
                    RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 4f, Vector3.down, out hit, 9f, Fixed, QueryTriggerInteraction.Ignore)) continue; p.y = hit.point.y;
                    if (Fits(p, yaw, you, out to) && Mathf.Abs(to.y - you.y) < 4f && Open(you, to) && !Barred(to + Vector3.right * 99f, to) && House(to) == null && !Seen(to, yaw)) return true;
                }
            to = you; yaw = 0f; return false;
        }

        /// <summary>Left standing a good while, it lets itself down to wait; it is up again before it takes a step or a rider.</summary>
        void Rest(bool still)
        {
            if (back == null) return; if ((transform.position - waitedAt).sqrMagnitude > 0.0004f) { waitedAt = transform.position; still = false; }
            bool wary = still && !Plain && !Walker.Plain && Wary(), grazes = false; if (wary) waited = 0f; else waited = still ? waited + Time.deltaTime : 0f;
            if (!still) grass = null; else if (!Plain && !wary && waited > 4f && waited < Down) { if (!grass.HasValue) grass = Grass(transform.position + transform.forward * 1.2f); grazes = grass.Value && (waited - 4f) % 13f < 9f; } // some mouthfuls, then a look about
            back.noses = Mathf.MoveTowards(back.noses, grazes && !Walker.Plain ? 1f : 0f, Time.deltaTime * (wary ? 4f : 0.8f)); back.minds = Mathf.MoveTowards(back.minds, wary ? Time.time < startled ? 1f : 0.6f : 0f, Time.deltaTime * (wary ? 6f : 0.8f));
            float after = grass == true ? Down : 20f; back.settled = Mathf.MoveTowards(back.settled, waited > after && !Walker.Plain ? 1f : 0f, Time.deltaTime * (waited > after ? 0.4f : 3f));
        }

        // ------------------------------------------------------------ what it does of itself while it waits (-nograzing: it only lets itself down, as before)

        const float Down = 70f, Wind = 16f; bool? grass; float startled, sniffs; bool minding;
        static readonly bool Plain = Route.Flag("-nograzing");
        /// <summary>For the checks: how often it has started at a beast, and whether its nose is in the grass.</summary>
        public int Starts { get; private set; }
        public bool Grazes { get { return back != null && back.noses > 0.9f; } }

        /// <summary>A beast that hunts is near, awake, and not hidden: its head comes up and its wings lift, and it keeps its eyes on it as long as it is there.</summary>
        bool Wary()
        {
            if (Time.time < sniffs) return minding; sniffs = Time.time + 0.2f; var herd = Hunts.Here != null ? Hunts.Here.Herd : null; Quarry worst = null; float near = Wind;
            if (herd != null) foreach (var q in herd.all) { if (!q.Alive || q.Hushed || q.breed.shy) continue; float d = Vector3.Distance(q.At, transform.position); if (d < near) { near = d; worst = q; } }
            if (worst != null) { var o = worst.At - transform.position; back.minded = Mathf.DeltaAngle(transform.eulerAngles.y, Mathf.Atan2(o.x, o.z) * Mathf.Rad2Deg); if (!minding) { Starts++; startled = Time.time + 2.5f; } }
            return minding = worst != null;
        }

        /// <summary>Whether anything grows on the ground there. Asked once each time it is left standing.</summary>
        static bool Grass(Vector3 p)
        {
            RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 1.2f, Vector3.down, out hit, 2.6f, Fixed, QueryTriggerInteraction.Ignore)) return false; var ground = hit.collider as TerrainCollider; if (ground == null) return false; var d = ground.terrainData; var o = hit.point - ground.transform.position;
            int wide = d.detailWidth, high = d.detailHeight, x = Mathf.Clamp((int)(o.x / d.size.x * wide), 1, wide - 2), y = Mathf.Clamp((int)(o.z / d.size.z * high), 1, high - 2); if (wide < 3 || high < 3) return false;
            for (int k = 0; k < d.detailPrototypes.Length; k++) foreach (int n in d.GetDetailLayer(x - 1, y - 1, 3, 3, k)) if (n > 0) return true; return false;
        }

        /// <summary>Whether it can walk straight there: no wall, and not over the cultivator, unless it is in them already.</summary>
        bool Way(Vector3 from, Vector3 to, Vector3 you)
        {
            var d = to - from; float far = d.magnitude; d /= Mathf.Max(far, 0.01f); var up = Vector3.up * 1f;
            int n = Physics.SphereCastNonAlloc(from + up, Body * 0.8f, d, met, far, Fixed, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (met[i].distance > 0f && !(met[i].collider is TerrainCollider)) return false; // what it stands in already is not in the way out
            var o = you - from; o.y = 0f; if (o.magnitude < 0.9f) return true;
            float along = Mathf.Clamp(Vector3.Dot(o, d), 0f, far); var near = o - d * along; near.y = 0f; return near.magnitude > 0.85f;
        }

        void Go(Vector3 you)
        {
            var at = transform.position; var d = goal - at; d.y = 0f; float far = d.magnitude;
            if (far < 0.08f || Time.time > gaveUp || (you - goal).sqrMagnitude > 36f) { going = false; rested = Time.time + 1f; return; }
            var way = d / far; at += way * Mathf.Min(far, Pace * Time.deltaTime); float y; if (Floor(at, out y)) at.y = y;
            transform.SetPositionAndRotation(at, Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(way), 1f - Mathf.Exp(-6f * Time.deltaTime)));
        }

        // After the animator and beast have moved. Follow the back instead of
        // repeating a kneeling clip, leaving the upper body free to act.
        void LateUpdate()
        {
            if (!posing) return;
            amount = Mathf.MoveTowards(amount, rider ? 1 : 0, Time.deltaTime / .46f);
            float fit = Mathf.SmoothStep(0, 1, amount);
            float approachWeight = Mathf.SmoothStep(0, 1, (amount - .24f) / .58f);
            if (rider)
            {
                transform.localPosition = Vector3.Lerp(approach, Vector3.up * rider.GroundOffset, approachWeight);
                transform.localRotation = Quaternion.Slerp(facing, Quaternion.identity, fit);
            }
            else
            {
                transform.position = Vector3.Lerp(landing, approach, approachWeight);
                if (amount <= 0) { posing = null; return; }
            }
            if (!pelvis) return;
            var root = posing.transform;
            float lift = Mathf.SmoothStep(0, 1, amount * 1.55f);
            // The wing roots flank the saddle. Seat the pelvis just in front
            // of them and account for the animated back's rise and fall.
            float y = seat + .33f;
            if (back) y += back.Rise(y);
            var saddle = root.TransformPoint(0, y + posing.GroundOffset + .12f * Mathf.Sin(amount * Mathf.PI), .16f);
            pelvis.position = Vector3.Lerp(pelvis.position, saddle, lift);
            float hold = posing.figure.Has("Idle") ? fit * posing.figure.Contribution("Idle") : 0;
            float speed = Mathf.Clamp01(posing.Speed / posing.rideSpeed);
            pelvis.rotation = Quaternion.AngleAxis((5 + 9 * speed) * hold, root.right) * pelvis.rotation;
            for (int i = 0; i < legs.Length; i += 3)
            {
                var thigh = legs[i]; var shin = legs[i + 1]; var foot = legs[i + 2];
                if (!thigh || !shin || !foot) continue;
                float side = i == 0 ? -1 : 1;
                var boot = foot.rotation;
                var knee = root.TransformDirection(side * .30f, -.20f, .24f);
                var ankle = root.TransformDirection(side * .045f, -.41f, -.105f);
                thigh.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(shin.position - thigh.position, knee), fit) * thigh.rotation;
                shin.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(foot.position - shin.position, ankle), fit) * shin.rotation;
                foot.rotation = boot;
                // Bring the resting hands forward, fading out as the player
                // starts an action so the authored gesture has full control.
                var arm = arms[i]; var elbow = arms[i + 1]; var hand = arms[i + 2];
                if (!arm || !elbow || !hand || hold <= 0) continue;
                var reach = root.TransformDirection(side * .06f, -.21f, .06f);
                var rest = root.TransformDirection(-side * .08f, -.15f, .22f);
                arm.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(elbow.position - arm.position, reach), hold) * arm.rotation;
                elbow.rotation = Quaternion.Slerp(Quaternion.identity,
                    Quaternion.FromToRotation(hand.position - elbow.position, rest), hold) * elbow.rotation;
            }
        }
    }
}
