// The gate of a walled yard: two leaves one may shut and open by hand. It stands open when one comes to it, and it opens by itself for
// anybody near, as a house's door does: one of the town, somebody with a name, a mount, or the cultivator who comes back or walks up to it.
// So nobody is ever shut in or out. Nothing is saved: a gate whose tile comes in again stands open.
// The world builder hangs the leaves (Editor/LandYardGates.cs), open. -oldyardgates leaves them so.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class YardGate : MonoBehaviour
    {
        /// <summary>Every yard gate of the tiles that are in.</summary>
        public static readonly List<YardGate> All = new List<YardGate>();
        internal static readonly bool Old = Route.Flag("-oldyardgates");

        /// <summary>The leaves, and how far each is turned when it stands open, in degrees.</summary>
        public Transform[] leaves = new Transform[0];
        public float[] folded = new float[0];
        /// <summary>The middle of the opening at the floor, in the gate's own frame (+z to the street), and how wide it is.</summary>
        public Vector3 middle;
        public float wide = 1.8f;
        /// <summary>What one stops at while it is shut.</summary>
        public Collider shut;
        /// <summary>For the checks: 0 open, 1 shut.</summary>
        public float Shut { get; private set; }
        /// <summary>Somebody has shut it, and nobody has come since.</summary>
        public bool Kept { get; private set; }

        // Hand: from so near to so far one may shut it, clear of the leaves as they turn (they reach 0.98 m into the yard).
        const float HandFrom = 1.4f, HandTo = 2.6f, Comes = 3.2f, Gone = 4.5f, Walks = 0.95f, Folks = 3f, Left = 40f;
        static readonly Collider[] found = new Collider[32];
        float next; bool away; Crowd crowd;

        void OnEnable() { All.Add(this); }
        void OnDisable() { All.Remove(this); }

        Vector3 Local(Vector3 at) { return transform.InverseTransformPoint(at) - middle; }
        static bool Level(Vector3 p) { return Mathf.Abs(p.y) < 2.2f; }

        /// <summary>Whether somebody standing here, looking there, has it in reach of a hand.</summary>
        internal bool Before(Vector3 feet, Vector3 looks, out float far)
        {
            var p = Local(feet); far = Mathf.Abs(p.z); if (!Level(p) || Mathf.Abs(p.x) > wide * 0.5f + 0.3f || far < HandFrom || far > HandTo) return false;
            looks = transform.InverseTransformDirection(looks); return looks.z * -Mathf.Sign(p.z) > 0.6f;
        }

        /// <summary>Nobody is in its way or about to be.</summary>
        internal bool Free(Walker walker) { return !Anyone(walker); }

        /// <summary>Shut it, or open it again.</summary>
        internal void Hand() { Kept = !Kept; away = false; next = 0f; }

        void Update()
        {
            if (Old || !Kept && Shut <= 0f) return;
            if (Kept && Time.time >= next)
            {
                next = Time.time + 0.15f; var rig = Folk.Here != null && Folk.Here.keeper != null ? Folk.Here.keeper.rig : null; var walker = rig != null ? rig.walker : null;
                if (walker == null || Came(walker) || Anyone(walker)) Kept = false;
            }
            float to = Kept ? 1f : 0f; if (Shut != to) { Shut = Mathf.MoveTowards(Shut, to, Time.deltaTime * 1.6f); Turn(); }
            if (shut != null) shut.enabled = Kept && Shut > 0.6f; // it holds nobody up once it begins to open
        }

        /// <summary>The cultivator has come back to it, or walks up to it, or is far off: then it stands open as all of them do.</summary>
        bool Came(Walker walker)
        {
            var p = Local(walker.transform.position); float off = new Vector2(p.x, p.z).magnitude; if (off > Left) return true; if (off > Gone) away = true; if (!Level(p)) return false;
            return away && off < Comes + Mathf.Max(0f, walker.Speed) * 0.5f || Mathf.Abs(p.z) < Walks && Mathf.Abs(p.x) < wide * 0.5f + 0.4f;
        }

        bool Anyone(Walker walker)
        {
            var at = transform.TransformPoint(middle); if (crowd == null) { var land = Land.At(at); if (land != null) crowd = land.crowd; }
            if (crowd != null && crowd.isActiveAndEnabled && crowd.AnyoneAt(at, Folks)) return true;
            var folk = Folk.Here; if (folk != null) for (int i = 0; i < folk.People.Count; i++) { var f = folk.People[i]; if (f.go != null && f.go.activeInHierarchy && (f.at - at).sqrMagnitude < Folks * Folks) return true; }
            // And any other body in the way itself: a pupil, a beast, somebody of the house.
            int n = Physics.OverlapSphereNonAlloc(at + Vector3.up * 0.9f, 1.1f, found, ~0, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) { var c = found[i]; if ((c is CapsuleCollider || c is CharacterController) && (walker == null || !c.transform.IsChildOf(walker.transform))) return true; }
            return false;
        }

        void Turn() { float part = Mathf.SmoothStep(0f, 1f, Shut); for (int i = 0; i < leaves.Length; i++) if (leaves[i] != null) leaves[i].localRotation = Quaternion.Euler(0f, folded[i] * (1f - part), 0f); }
    }
}
