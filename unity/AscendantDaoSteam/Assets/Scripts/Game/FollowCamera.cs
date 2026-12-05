using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>Third person, behind and above. Mouse or right stick turns it; the wheel brings it closer.</summary>
    public sealed class FollowCamera : MonoBehaviour
    {
        public Transform target;
        public float distance = 6.5f, height = 1.6f, minDistance = 2.5f, maxDistance = 12f;
        public float yaw, pitch = 16f;
        [HideInInspector] public Controls controls;
        [HideInInspector] public float sensitivity = 1f;
        [HideInInspector] public bool invertY;
        /// <summary>Set by the autotest to turn the camera at a steady rate, degrees a second.</summary>
        [HideInInspector] public float autoTurn;
        /// <summary>In a room: the camera comes in close and looks down a little, so it stays inside the walls.</summary>
        [HideInInspector] public bool indoors;
        float inside;

        void LateUpdate()
        {
            if (target == null) return;
            if (controls != null && controls.World.enabled)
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
            var want = focus - rot * Vector3.forward * dist;
            // Keep the cultivator in sight: come in front of a wall rather than behind it.
            RaycastHit hit;
            if (Physics.SphereCast(focus, 0.25f, (want - focus).normalized, out hit, dist, ~0, QueryTriggerInteraction.Ignore) && hit.transform != target)
                want = focus + (want - focus).normalized * Mathf.Max(minDistance * 0.5f, hit.distance - 0.2f);
            transform.SetPositionAndRotation(want, rot);
        }
    }
}
