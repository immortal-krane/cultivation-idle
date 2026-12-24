using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>The beast at your side: keeps a little behind and to one side, and turns to where it goes.</summary>
    public sealed class Companion : MonoBehaviour
    {
        public Transform owner;
        public Figure figure;
        /// <summary>Instead of a figure: one's own animal, which has the body the wild ones have (Pet.cs).</summary>
        public Beast beast;
        public Vector3 offset = new Vector3(1.6f, 0, -1.4f);
        public float groundProbe = 30f;

        /// <summary>It lies back out of the way, behind whoever sits (a story asks this: Stories.cs).</summary>
        public static bool Waits;

        Walker walker;

        void OnEnable() { Breeze.Walks(transform, 1.5f); }
        void OnDisable() { Breeze.Leaves(transform); }

        void LateUpdate()
        {
            if (owner == null) return;
            var want = owner.TransformPoint(offset);
            if (walker == null) walker = owner.GetComponentInParent<Walker>();
            var eye = Camera.main;
            if (Waits) want = owner.position - owner.forward * 14f + owner.right * 3f; // behind the eye too, which stands about 6 m back
            else if (walker != null && walker.handsFull && eye != null)
            {
                // While they work it keeps out of the picture's middle: off to whichever side it already is.
                var right = eye.transform.right; right.y = 0f; right.Normalize(); want = owner.position + right * (Vector3.Dot(transform.position - owner.position, right) < 0f ? -2.9f : 2.9f);
            }
            var pos = transform.position;
            var to = want - pos;
            to.y = 0;
            float dist = to.magnitude;
            float speed = dist > 6 ? 9f : dist > 0.5f ? 4.5f : 0;
            var step = Vector3.ClampMagnitude(to, speed * Time.deltaTime);
            pos += step;
            RaycastHit hit;
            if (Physics.Raycast(pos + Vector3.up * groundProbe * 0.5f, Vector3.down, out hit, groundProbe, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && !hit.transform.IsChildOf(owner))
                pos.y = hit.point.y;
            if (dist > 25) pos = want;
            transform.position = pos;
            if (step.sqrMagnitude > 0.00001f) transform.rotation = Quaternion.Slerp(transform.rotation, Quaternion.LookRotation(step.normalized), 1 - Mathf.Exp(-8 * Time.deltaTime));
            if (beast != null) beast.Travel(speed, false);
            if (figure != null) figure.Loop(speed > 5 ? "Running" : speed > 0 ? "Walking" : "Idle");
        }
    }
}
