// The cultivator, the camera and a mount in a place built without the town's route (the test tile, the
// streamed Foothills): gives them controls, holds the cultivator until the ground under them is in,
// mounts and dismounts with the use key, sets the rider down before doors and stairs, and brings the
// camera in under a roof.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-50)]
    public sealed class Rig : MonoBehaviour
    {
        public Walker walker;
        public FollowCamera follow;
        public Mount mount;
        public TileStreamer streamer;
        public Controls controls;
        /// <summary>The last thing the rig did that a player would notice ("dismounted: a door").</summary>
        public string note = "";
        /// <summary>Tells the player something on the screen (SaveKeeper).</summary>
        [System.NonSerialized] public System.Action<string> tell;
        void Tell(string words) { if (tell != null && !Walker.Plain) tell(words); }
        public bool Holding { get; private set; }
        bool flew;
        readonly Collider[] near = new Collider[16];

        /// <summary>A place to stand: its own height counts, so a cave, a bridge or an upper floor is come back to.</summary>
        public struct Footing
        {
            public Vector3 at; public float facing;
            /// <summary>The rig's own, for what it tries when nothing it was given can be stood on: 1 round the place they were going, 2 where they last stood firm, 3 where the scene starts.</summary>
            public int loose;
        }
        readonly Queue<Footing> returning = new Queue<Footing>();
        Vector3 spawn;
        float spawnFacing;
        bool spawnKept;
        int tries, given;
        /// <summary>When the footing now tried was turned to, and when the ground round it was first in (0: not yet).</summary>
        float since, ready;
        /// <summary>The last few places they stood on firm ground, a walk apart, oldest first.</summary>
        readonly List<Footing> firm = new List<Footing>();
        float firmNext;
        CharacterController body;
        const float GroundWait = 45f, Again = 0.5f, Walk = 25f;
        /// <summary>They were not set down where they were going, nor near it: back where they last stood, or at the start.</summary>
        public bool Astray { get; private set; }
        /// <summary>How the cultivator was last set down, in words (SaveCheck).</summary>
        public string Landed { get; private set; }
        // People are on layer 2: somebody standing there is no reason to send the cultivator elsewhere.
        const int Ground = FollowCamera.Solid & ~(1 << 2);

        /// <summary>As Return, for somewhere whose height is only roughly known (the checks).</summary>
        public void ReturnNear(Vector3 at, float facing)
        {
            var to = new List<Footing>(); for (int k = 0; k <= 14; k++) to.Add(new Footing { at = at + Vector3.up * ((k % 2 == 0 ? 1 : -1) * ((k + 1) / 2) * 1.8f), facing = facing });
            Return(to);
        }

        /// <summary>
        /// Stand at the first of these that can be stood on; if the world has changed and none can, where
        /// the scene starts. Held until the ground there and all round it is in.
        /// </summary>
        /// <param name="away">Places they stood nearer than this to where they are now are not gone back to (driven off, they do not wake in the fight).</param>
        public void Return(List<Footing> to, float away = 0f)
        {
            KeepSpawn();
            if (walker.riding != null) walker.riding.Leave();
            returning.Clear(); tries = 0; given = to.Count;
            foreach (var f in to) returning.Enqueue(new Footing { at = f.at, facing = f.facing });
            if (returning.Count == 0) return;
            // What is tried if none of those can be stood on, each on ground that has been looked at: round the first of
            // them, then back where they last stood firm, and only then where the scene starts.
            returning.Enqueue(new Footing { at = to[0].at, facing = to[0].facing, loose = 1 });
            var from = walker.transform.position;
            for (int i = firm.Count - 1; i >= 0; i--) if (away <= 0f || Flat(firm[i].at, from) >= away) returning.Enqueue(new Footing { at = firm[i].at, facing = firm[i].facing, loose = 2 });
            returning.Enqueue(new Footing { at = spawn, facing = spawnFacing, loose = 3 });
            Holding = true;
            walker.enabled = false;
            Turn();
        }

        /// <summary>Where the scene starts: kept before anything has moved them, never where a journey happened to begin.</summary>
        void KeepSpawn() { if (!spawnKept) { spawnKept = true; spawn = walker.transform.position; spawnFacing = walker.transform.eulerAngles.y; } }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>To the footing now first in the line.</summary>
        void Turn() { since = Time.unscaledTime; ready = 0f; Face(returning.Peek().at, returning.Peek().facing); }

        void Face(Vector3 at, float facing)
        {
            walker.Teleport(at, facing);
            if (follow != null) follow.yaw = facing;
        }

        /// <summary>The floor at this height, with room for a body over it.</summary>
        bool Stand(Vector3 at, out Vector3 floor)
        {
            floor = at;
            RaycastHit hit;
            if (!Physics.Raycast(at + Vector3.up * 1f, Vector3.down, out hit, 2.2f, Ground, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.7f) return false;
            floor = hit.point + Vector3.up * 0.05f;
            return !Physics.CheckCapsule(floor + Vector3.up * 0.6f, floor + Vector3.up * 1.4f, 0.28f, Ground, QueryTriggerInteraction.Ignore);
        }

        static readonly bool underBoats = System.Array.IndexOf(System.Environment.GetCommandLineArgs(), "-underboats") >= 0; // as before: a boat overhead counts as a roof
        /// <summary>A floor under more water than one can wade, or by molten rock: the sea's bed is no place to be set down. A cavern under a lake is: it has a roof between. A raft or a boat just under the surface is no such roof.</summary>
        static bool Drowned(Vector3 floor)
        {
            bool hot; float deep = Waters.Over(floor, out hot) - floor.y; if (deep <= (hot ? -0.05f : Waters.Wade)) return false;
            return hot && deep < 1.5f || !Physics.Raycast(floor + Vector3.up * 1f, Vector3.up, underBoats ? deep - 1f : Mathf.Max(0f, deep - 3f), Ground, QueryTriggerInteraction.Ignore);
        }

        /// <summary>Firm ground near a place whose own spot cannot be stood on: rings out to 40 m, each spot found from just above and stood on as any other, and not under deep water.</summary>
        bool Round(Footing f, out Vector3 floor)
        {
            floor = f.at; RaycastHit hit; bool hot;
            // First at about its own height (a floor, a cave, a bridge deck); then whatever lies under it, however far
            // (a floor that is gone); then the top of whatever now lies over it (ground that has risen).
            for (int pass = 0; pass < 3; pass++)
                for (int ring = 0; ring <= 8; ring++)
                    for (int k = 0; k < (ring == 0 ? 1 : 8); k++)
                    {
                        var p = f.at + Quaternion.Euler(0, f.facing + k * 45f + (ring % 2) * 22.5f, 0) * Vector3.back * (ring * 5f);
                        if (!Physics.Raycast(p + Vector3.up * (pass == 2 ? 60f : 2.5f), Vector3.down, out hit, pass == 0 ? 9f : pass == 1 ? 120f : 57f, Ground, QueryTriggerInteraction.Ignore)) continue;
                        // Never a roof: something built and well clear of the ground is stood on only at about the height they
                        // were going to, and only where it is level (an upper floor, a bridge's deck).
                        if ((pass > 0 || hit.normal.y < 0.97f) && Aloft(hit)) continue;
                        if (!Stand(hit.point, out floor)) continue;
                        if (Waters.Over(floor, out hot) > floor.y + 0.6f) continue;
                        return true;
                    }
            return false;
        }

        static readonly RaycastHit[] under = new RaycastHit[12];
        /// <summary>Built, and more than a storey over the ground beneath it: a roof, a wall's top, a tower's deck. Not a cavern's floor, which has no ground under it.</summary>
        static bool Aloft(RaycastHit hit)
        {
            if (hit.collider is TerrainCollider) return false;
            int n = Physics.RaycastNonAlloc(hit.point + Vector3.up * 0.1f, Vector3.down, under, 300f, Ground, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (under[i].collider is TerrainCollider) return hit.point.y - under[i].point.y > 2.5f;
            return false;
        }

        /// <summary>One try a frame. True once the cultivator stands.</summary>
        bool SetDown()
        {
            var f = returning.Peek();
            // A bridge or a hall can belong to the next tile along: wait for those too. Ground that never comes in is given up on.
            if (!streamer.ReadyRound(f.at, 120f))
            {
                if (Time.unscaledTime - since < GroundWait) return false;
                Debug.LogWarning("[Rig] the ground at " + f.at.ToString("0") + " did not come in: trying the next place");
                returning.Dequeue(); if (f.loose == 0) tries++;
                if (returning.Count > 0) Turn(); else Face(spawn, spawnFacing);
                return false;
            }
            if (ready == 0f) ready = Time.unscaledTime;
            var capsule = walker.GetComponent<CharacterController>();
            capsule.enabled = false;
            var beast = mount != null ? mount.gameObject : null;
            if (beast != null) beast.SetActive(false);
            Vector3 floor;
            bool good = f.loose == 0 ? Stand(f.at, out floor) && !Drowned(floor) : Round(f, out floor);
            for (int k = 0; k < 16 && !good && f.loose == 0; k++)
            {
                var beside = f.at + Quaternion.Euler(0, f.facing + k * 45f, 0) * Vector3.back * (k < 8 ? 1.2f : 2.4f);
                good = !Physics.Linecast(f.at + Vector3.up * 1.1f, beside + Vector3.up * 1.1f, Ground, QueryTriggerInteraction.Ignore) && Stand(beside, out floor) && !Drowned(floor);
            }
            if (good && beast != null)
            {
                Vector3 side;
                if (!mount.Park(floor, f.facing)) foreach (var s in new[] { 2.4f, -2.4f }) if (Stand(floor + Quaternion.Euler(0, f.facing, 0) * new Vector3(s, 0, 0.5f), out side) && !Mount.Indoors(side)) { mount.ReturnTo(side, Quaternion.Euler(0, f.facing, 0)); break; }
            }
            if (beast != null) beast.SetActive(true);
            capsule.enabled = true;
            // A place they were sent to is tried again for a moment: a floor can come in a frame after its tile says it is ready. (A sweep of heights is many places: once each.)
            if (!good && f.loose == 0 && given <= 3 && Time.unscaledTime - ready < Again) return false;
            returning.Dequeue(); if (f.loose == 0) tries++;
            if (good)
            {
                returning.Clear(); Face(floor, f.facing); Astray = f.loose >= 2;
                Landed = f.loose == 1 ? "near where they were going" : f.loose == 2 ? "where they last stood firm" : f.loose == 3 ? "at the start" : tries == 1 ? "where they left off" : "at the nearest named place";
                if (f.loose > 0) Debug.Log("[Rig] no place given could be stood on: set down " + Landed + ", " + Flat(floor, f.at).ToString("0.0") + " m off");
                return true;
            }
            if (returning.Count > 0) Turn();
            else Face(spawn, spawnFacing); // the plain landing below takes it from here
            return false;
        }

        void Start()
        {
            if (walker.controls == null)
            {
                controls = new Controls();
                controls.Enable();
                walker.controls = controls;
                if (follow != null) { follow.controls = controls; follow.sensitivity = Settings.LookSensitivity; follow.invertY = Settings.InvertY; follow.calm = Settings.CalmCamera; }
                if (!Bench.Active) { Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false; }
            }
            if (mount != null) { mount.master = walker; mount.tell = Tell; mount.pressed = () => Hunts.Here != null && Hunts.Here.Threatened; Breeze.Walks(mount.transform, 1.5f); }
            body = walker.GetComponent<CharacterController>();
            KeepSpawn();
            if (streamer != null)
            {
                streamer.focus = walker.transform;
                walker.world = streamer;
                Holding = true;
                walker.enabled = false;
            }
        }

        void Update()
        {
            if (Holding && returning.Count > 0)
            {
                if (SetDown()) { walker.enabled = true; Holding = false; }
            }
            else if (Holding && streamer.Ready)
            {
                // The ground is in: stand the cultivator on it.
                Landed = "at the start"; Astray = spawnKept && given > 0;
                var p = walker.transform.position;
                RaycastHit hit;
                // The vertical ray used to land on the top of our own capsule.
                var capsule = walker.GetComponent<CharacterController>();
                bool enabledBefore = capsule.enabled;
                capsule.enabled = false;
                // After a journey that found nowhere, once more round the start: from straight above it could be a roof or the sea's bed.
                Vector3 firmly;
                if (given > 0 && Round(new Footing { at = p, facing = walker.transform.eulerAngles.y }, out firmly)) walker.Teleport(firmly, walker.transform.eulerAngles.y);
                else if (Physics.Raycast(new Vector3(p.x, 2000f, p.z), Vector3.down, out hit, 4000f, FollowCamera.Solid, QueryTriggerInteraction.Ignore))
                    walker.Teleport(hit.point + Vector3.up * 0.05f, walker.transform.eulerAngles.y);
                capsule.enabled = enabledBefore;
                if (mount != null && !mount.Ridden)
                {
                    var m = mount.transform.position;
                    if (Physics.Raycast(new Vector3(m.x, 2000f, m.z), Vector3.down, out hit, 4000f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) mount.transform.position = hit.point;
                }
                walker.enabled = true;
                Holding = false;
            }
            // Where they stand firm is kept, a walk apart: somewhere real to go back to if a journey's end cannot be stood on.
            if (!Holding && walker.enabled && Time.unscaledTime >= firmNext && body != null && body.isGrounded && !walker.Flying && walker.riding == null && Underground.Now == null)
            {
                firmNext = Time.unscaledTime + 1f; var p = walker.transform.position; RaycastHit under; bool hot;
                if ((firm.Count == 0 || Flat(firm[firm.Count - 1].at, p) > Walk) && Physics.Raycast(p + Vector3.up * 1f, Vector3.down, out under, 2.2f, Ground, QueryTriggerInteraction.Ignore) && under.normal.y >= 0.7f && Waters.Over(p, out hot) < p.y + 0.6f)
                {
                    firm.Add(new Footing { at = under.point + Vector3.up * (0.05f - Breathing.Lift(under.collider)), facing = walker.transform.eulerAngles.y }); if (firm.Count > 4) firm.RemoveAt(0);
                }
            }
            if (controls != null && controls.World.enabled && controls.Interact.WasPressedThisFrame()) { if (OwnBoat.Press() || Flute.Out) { } else if (Ferry.Near != null && !Acts.Working && !Stories.Speaking) Ferry.Board(); else if (!Curtain.Closing && !AbodeHome.Press() && !Ferry.Sailing && !Hunts.Press() && !Rides.Press() && !Errand.Press() && !Stories.Answers() && !Acts.Press() && !Stories.Before() && !Wonders.Press() && !Folk.Press() && !Rest.Press() && !Peek.Press() && !YardHand.Press()) ToggleMount(); }
            if (controls != null && controls.World.enabled && controls.Strike.WasPressedThisFrame() && !Hunts.Strike() && !Errand.Strike()
                && walker.enabled && !walker.frozen && walker.Drawn && walker.figure && !walker.figure.Busy)
            {
                if (!walker.figure.Once("SwordCut1")) walker.figure.Once("Attack");
            }
            // The beast meets them where they come down: left behind, it would be a long walk back.
            if (flew && !walker.Flying && mount != null && !mount.Ridden)
            {
                Vector3 side;
                if (!mount.Park(walker.transform.position, walker.transform.eulerAngles.y)) foreach (var s in new[] { 2.4f, -2.4f })
                    if (Stand(walker.transform.position + walker.transform.rotation * new Vector3(s, 0, 0.5f), out side) && !Mount.Indoors(side)) { mount.ReturnTo(side, walker.transform.rotation); break; }
            }
            flew = walker.Flying;
            string why;
            if (walker.riding != null && NoRideNear(walker.transform.position + walker.transform.forward * 1.2f, 1.3f, out why))
            {
                walker.riding.Leave();
                note = "dismounted: " + why;
            }
            if (follow != null)
            {
                // Under a roof: the camera comes in close and keeps inside the walls.
                follow.indoors = Underground.Now != null || Doorway.Hall != null || Roofed(); if (mount != null) mount.roofed = follow.indoors;
            }
        }

        readonly bool[] bare = new bool[4]; int looks, changed; float changing; bool roofed;

        /// <summary>
        /// A roof, and not only a beam or a branch: over them, and at most to one side open to the sky a step away. A side with
        /// a wall before it counts as covered. One side is looked at each frame, and it must hold for a moment before the camera follows.
        /// </summary>
        bool Roofed()
        {
            var head = walker.transform.position + Vector3.up * 1.2f; bool over = Physics.Raycast(head, Vector3.up, 6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore); if (Walker.Plain) return over;
            looks = (looks + 1) & 3; var side = Quaternion.Euler(0, looks * 90f, 0) * Vector3.forward;
            bare[looks] = over && !Physics.Raycast(head, side, 1.1f, Ground, QueryTriggerInteraction.Ignore) && !Physics.Raycast(head + side, Vector3.up, 6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            int open = 0; foreach (var b in bare) if (b) open++;
            if ((over && open < 2) == roofed) { changing = 0f; changed = 0; return roofed; }
            changing += Time.deltaTime; if (++changed >= 5 && changing >= 0.15f) { roofed = !roofed; changing = 0f; changed = 0; }
            return roofed;
        }

        /// <summary>What the use key does when nothing stands before them to be used, in a word or two; "" when it does nothing.</summary>
        public string UseSays
        {
            get
            {
                if (mount == null || walker.Flying || Ferry.Sailing) return ""; if (walker.riding != null) return "get off"; if (Rest.Seated) return "get up";
                if (follow != null && follow.indoors || Underground.Now != null || mount.Coming) return "";
                if (Vector3.Distance(mount.transform.position, walker.transform.position) <= 4f) return "ride";
                return Walker.Plain || Hunts.Pressed ? "" : "call your mount";
            }
        }

        /// <summary>On or off the mount. Refused where no one rides, or when the beast is not close.</summary>
        public bool ToggleMount()
        {
            if (mount == null || walker.Flying) return false;
            if (walker.riding != null) { walker.riding.Leave(); note = "dismounted"; return true; }
            string why;
            // Refused where the rider would be set down again at once: here, or just ahead. "Here" is what the beast's own body needs
            // (0.7 m, and a little): with more, nobody could mount in a village lane with doors on both sides.
            if (NoRideNear(walker.transform.position, Walker.Plain ? 1.5f : 0.9f, out why) || NoRideNear(walker.transform.position + walker.transform.forward * 1.2f, 1.3f, out why)) { note = "cannot ride here: " + why; Tell("You cannot ride so close to " + why + "."); return false; }
            if (Vector3.Distance(mount.transform.position, walker.transform.position) > 4f)
            {
                note = "the mount is too far away"; if (Walker.Plain) return false;
                if (follow != null && follow.indoors) { Tell("There is no room for your mount in here."); return false; }
                // Not in the middle of a fight, as with the flying sword: it would be a way out of one that was not there before.
                if (Hunts.Pinned()) return false;
                if (!mount.Coming) { mount.Call(); note = "called the mount"; Tell("You call your mount."); }
                return false;
            }
            mount.Ride(walker);
            note = "mounted";
            return true;
        }

        bool NoRideNear(Vector3 at, float r, out string why)
        {
            why = null;
            int n = Physics.OverlapSphereNonAlloc(at + Vector3.up, r, near, FollowCamera.Solid, QueryTriggerInteraction.Collide);
            for (int i = 0; i < n; i++)
            {
                var z = near[i].GetComponent<NoRide>();
                if (z != null) { why = z.why; return true; }
            }
            return false;
        }
    }
}
