// The cultivator, the camera and a mount in a place built without the town's route (the test tile, the
// streamed Foothills): gives them controls, holds the cultivator until the ground under them is in,
// mounts and dismounts with the use key, sets the rider down before doors and stairs, and brings the
// camera in under a roof.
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
        readonly Collider[] near = new Collider[16];

        void Start()
        {
            if (walker.controls == null)
            {
                controls = new Controls();
                controls.Enable();
                walker.controls = controls;
                if (follow != null) follow.controls = controls;
                if (!Bench.Active) { Cursor.lockState = CursorLockMode.Locked; Cursor.visible = false; }
            }
            if (streamer != null)
            {
                streamer.focus = walker.transform;
                Holding = true;
                walker.enabled = false;
            }
        }

        void Update()
        {
            if (Holding && streamer.Ready)
            {
                // The ground is in: stand the cultivator on it.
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
            if (controls != null && controls.World.enabled && controls.Interact.WasPressedThisFrame()) ToggleMount();
            if (controls != null && controls.World.enabled && controls.Strike.WasPressedThisFrame()
                && walker.enabled && !walker.frozen && walker.Drawn && walker.figure && !walker.figure.Busy)
            {
                if (!walker.figure.Once("SwordCut1")) walker.figure.Once("Attack");
            }
            string why;
            if (walker.riding != null && NoRideNear(walker.transform.position + walker.transform.forward * 1.2f, 1.3f, out why))
            {
                walker.riding.Leave();
                note = "dismounted: " + why;
            }
            if (follow != null)
            {
                // Under a roof: the camera comes in close and keeps inside the walls.
                follow.indoors = Physics.Raycast(walker.transform.position + Vector3.up * 1.2f, Vector3.up, 6f, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            }
        }

        /// <summary>On or off the mount. Refused where no one rides, or when the beast is not close.</summary>
        public bool ToggleMount()
        {
            if (mount == null) return false;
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
