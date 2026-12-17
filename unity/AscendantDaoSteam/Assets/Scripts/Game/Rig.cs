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
        public bool Holding { get; private set; }
        bool flew;
        readonly Collider[] near = new Collider[16];

        /// <summary>A place to stand: its own height counts, so a cave, a bridge or an upper floor is come back to.</summary>
        public struct Footing { public Vector3 at; public float facing; }
        readonly Queue<Footing> returning = new Queue<Footing>();
        Vector3 spawn;
        float spawnFacing;
        bool spawnKept;
        int tries;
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
        public void Return(List<Footing> to)
        {
            if (!spawnKept) { spawnKept = true; spawn = walker.transform.position; spawnFacing = walker.transform.eulerAngles.y; }
            if (walker.riding != null) walker.riding.Leave();
            returning.Clear(); tries = 0;
            foreach (var f in to) returning.Enqueue(f);
            if (returning.Count == 0) return;
            Holding = true;
            walker.enabled = false;
            Face(returning.Peek().at, returning.Peek().facing);
        }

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

        /// <summary>One try a frame. True once the cultivator stands.</summary>
        bool SetDown()
        {
            var f = returning.Peek();
            // A bridge or a hall can belong to the next tile along: wait for those too.
            if (!streamer.ReadyRound(f.at, 120f)) return false;
            var capsule = walker.GetComponent<CharacterController>();
            capsule.enabled = false;
            var beast = mount != null ? mount.gameObject : null;
            if (beast != null) beast.SetActive(false);
            Vector3 floor;
            bool good = Stand(f.at, out floor);
            for (int k = 0; k < 16 && !good; k++)
            {
                var beside = f.at + Quaternion.Euler(0, f.facing + k * 45f, 0) * Vector3.back * (k < 8 ? 1.2f : 2.4f);
                good = !Physics.Linecast(f.at + Vector3.up * 1.1f, beside + Vector3.up * 1.1f, Ground, QueryTriggerInteraction.Ignore) && Stand(beside, out floor);
            }
            if (good && beast != null)
            {
                Vector3 side;
                foreach (var s in new[] { 2.4f, -2.4f }) if (Stand(floor + Quaternion.Euler(0, f.facing, 0) * new Vector3(s, 0, 0.5f), out side)) { mount.transform.SetPositionAndRotation(side, Quaternion.Euler(0, f.facing, 0)); break; }
            }
            if (beast != null) beast.SetActive(true);
            capsule.enabled = true;
            returning.Dequeue(); tries++;
            if (good) { returning.Clear(); Face(floor, f.facing); Landed = tries == 1 ? "where they left off" : "at the nearest named place"; return true; }
            if (returning.Count > 0) Face(returning.Peek().at, returning.Peek().facing);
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
            if (mount != null) Breeze.Walks(mount.transform, 1.5f);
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
                Landed = "at the start";
                var p = walker.transform.position;
                RaycastHit hit;
                // The vertical ray used to land on the top of our own capsule.
                var capsule = walker.GetComponent<CharacterController>();
                bool enabledBefore = capsule.enabled;
                capsule.enabled = false;
                if (Physics.Raycast(new Vector3(p.x, 2000f, p.z), Vector3.down, out hit, 4000f, FollowCamera.Solid, QueryTriggerInteraction.Ignore))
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
            if (controls != null && controls.World.enabled && controls.Interact.WasPressedThisFrame()) { if (Ferry.Near != null && !Acts.Working) Ferry.Board(); else if (!Ferry.Sailing && !Hunts.Press() && !Acts.Press() && !Folk.Press()) ToggleMount(); }
            if (controls != null && controls.World.enabled && controls.Strike.WasPressedThisFrame() && !Hunts.Strike()
                && walker.enabled && !walker.frozen && walker.Drawn && walker.figure && !walker.figure.Busy)
            {
                if (!walker.figure.Once("SwordCut1")) walker.figure.Once("Attack");
            }
            // The beast meets them where they come down: left behind, it would be a long walk back.
            if (flew && !walker.Flying && mount != null && !mount.Ridden)
            {
                Vector3 side;
                foreach (var s in new[] { 2.4f, -2.4f })
                    if (Stand(walker.transform.position + walker.transform.rotation * new Vector3(s, 0, 0.5f), out side)) { mount.transform.SetPositionAndRotation(side, walker.transform.rotation); break; }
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
                follow.indoors = Underground.Now != null || Physics.Raycast(walker.transform.position + Vector3.up * 1.2f, Vector3.up, 6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            }
        }

        /// <summary>On or off the mount. Refused where no one rides, or when the beast is not close.</summary>
        public bool ToggleMount()
        {
            if (mount == null || walker.Flying) return false;
            if (walker.riding != null) { walker.riding.Leave(); note = "dismounted"; return true; }
            string why;
            // Refused where the rider would be set down again at once: here, or just ahead.
            if (NoRideNear(walker.transform.position, 1.5f, out why) || NoRideNear(walker.transform.position + walker.transform.forward * 1.2f, 1.3f, out why)) { note = "cannot ride here: " + why; return false; }
            if (Vector3.Distance(mount.transform.position, walker.transform.position) > 4f) { note = "the mount is too far away"; return false; }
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
