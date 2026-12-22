// The Island That Breathes (Thousand Isles): it rises and sinks a hand's breadth or two with each breath, in time with the rings and the
// sound of it (Wonders.cs). Whoever stands on it is carried, and so is a mount left there. Put on by the region builder (KitTile).
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-60)] // before the rig and the walker take their steps
    public sealed class Breathing : MonoBehaviour
    {
        /// <summary>One breath, in seconds.</summary>
        public const float Breath = 14f;
        /// <summary>0 to 1 through one breath; at 0 it begins to breathe out.</summary>
        public static float Phase { get { return Mathf.Repeat(Time.time / Breath, 1f); } }

        public float swell = 0.4f; // metres up, and as many down
        float rest; bool begun; Rig rig; float look;

        void OnEnable() { if (!begun) { begun = true; rest = transform.position.y; } }

        void Update()
        {
            var at = transform.position; float up = rest + swell * Mathf.Cos(Phase * Mathf.PI * 2f) - at.y;
            if (rig == null && Time.unscaledTime >= look) { look = Time.unscaledTime + 1f; rig = FindAnyObjectByType<Rig>(); }
            // Who is on it is asked before it moves.
            var who = rig != null && !rig.Holding && rig.walker != null && !rig.walker.Flying && Aboard(rig.walker.transform) ? rig.walker.transform : null;
            var beast = rig != null && rig.mount != null && !rig.mount.Ridden && Aboard(rig.mount.transform) ? rig.mount.transform : null;
            transform.position = at + Vector3.up * up;
            if (who == null && beast == null) return; // the colliders follow at the next physics step
            if (who != null) who.position += Vector3.up * up;
            if (beast != null) beast.position += Vector3.up * up; // one that is ridden goes with its rider
            Physics.SyncTransforms(); // now, so the next step is taken on the ground where it is seen
        }

        static readonly RaycastHit[] under = new RaycastHit[8];
        bool Aboard(Transform t)
        {
            var d = t.position - transform.position; if (d.x * d.x + d.z * d.z > 900f) return false;
            // Through the body itself (its own capsule is on it): anything of the island's own under the feet.
            int n = Physics.RaycastNonAlloc(t.position + Vector3.up * 0.5f, Vector3.down, under, 0.8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (under[i].collider.transform.IsChildOf(transform)) return true;
            return false;
        }
    }
}
