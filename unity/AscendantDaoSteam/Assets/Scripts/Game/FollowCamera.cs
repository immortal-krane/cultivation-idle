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
        /// <summary>In a room: the camera comes in close and looks down a little, so it stays inside the walls.</summary>
        [HideInInspector] public bool indoors;
        float inside, held = -1f;
        bool hidden;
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
            // A post far from the camera is a line in the picture; one right in front of it is half the picture. Step past it.
            // And never with the lens against a hanging cloth, a sign or the end of an eave.
            float past = 0f;
            for (float d = free; d > 0.6f; d -= 0.15f)
            {
                if (d > 1.1f && PostAhead(focus + back * d, back, target)) continue;
                if (past == 0f && d > 1.1f) past = d;
                if (!Physics.CheckSphere(focus + back * d, Lens, 1 << OutlineLayer, QueryTriggerInteraction.Ignore)) return d;
            }
            return past > 0f ? past : free;
        }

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

        void LateUpdate()
        {
            if (target == null) return;
            if (controls != null && controls.World.enabled && !handsOff)
            {
                var look = controls.Look.ReadValue<Vector2>() * sensitivity;
                yaw += look.x;
                pitch = Mathf.Clamp(pitch + (invertY ? look.y : -look.y), -10f, 70f);
                distance = Mathf.Clamp(distance - controls.Zoom.ReadValue<float>() * 2f - controls.ZoomHold.ReadValue<float>() * 6f * Time.unscaledDeltaTime, minDistance, maxDistance);
            }
            yaw += autoTurn * Time.deltaTime;
            inside = Mathf.MoveTowards(inside, indoors ? 1f : 0f, Time.deltaTime * 3f);
            float dist = Mathf.Lerp(distance, Mathf.Min(distance, 3.4f), inside);
            var rot = Quaternion.Euler(Mathf.Lerp(pitch, Mathf.Max(pitch, 24f), inside), yaw, 0);
            var focus = target.position + Vector3.up * height;
            var back = rot * Vector3.back;
            float free = Clear(focus, back, dist, target);
            // In at once, so nothing is ever seen from inside; back out gently, so a row of stalls does not pump the view.
            held = held < 0f || free < held ? free : Mathf.Lerp(held, free, 1f - Mathf.Exp(-3.5f * Time.deltaTime));
            transform.SetPositionAndRotation(focus + back * held, rot);
            Hide(held < (hidden ? 1.05f : 0.9f));
        }

        void Hide(bool on)
        {
            if (on == hidden) return;
            hidden = on;
            target.GetComponentsInChildren(true, skins);
            foreach (var r in skins) r.forceRenderingOff = on;
        }
    }
}
