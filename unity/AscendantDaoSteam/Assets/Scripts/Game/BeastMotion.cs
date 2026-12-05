using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>
    /// A beast whose model has no bones moves as the web walk moves it (src/world3d/beastMotion.ts,
    /// the "roam" pose): it breathes, and its stride bobs and rocks it, faster for quicker feet and
    /// slower for a bigger beast. Put on the model under the beast's root; the root is what travels.
    /// </summary>
    public sealed class BeastMotion : MonoBehaviour
    {
        /// <summary>The beast's height in metres, which every movement is scaled to.</summary>
        public float height = 1f;
        Vector3 basePos, baseScale, last;
        Quaternion baseRot;
        float t, speed;
        bool ready;

        void Start()
        {
            basePos = transform.localPosition;
            baseScale = transform.localScale;
            baseRot = transform.localRotation;
            last = transform.parent != null ? transform.parent.position : transform.position;
            t = Random.value * 10f;
            ready = true;
        }

        void LateUpdate()
        {
            if (!ready || Time.deltaTime <= 0) return;
            var at = transform.parent != null ? transform.parent.position : transform.position;
            var d = at - last;
            d.y = 0;
            last = at;
            // Speed eased a little, so one long frame does not jolt the stride.
            speed = Mathf.Lerp(speed, d.magnitude / Time.deltaTime, 1 - Mathf.Exp(-10 * Time.deltaTime));
            t += Time.deltaTime;
            float h = height;
            float bob = 0, pitch = 0, roll = 0;
            float squash = 1 + 0.025f * Mathf.Sin(t * 2.2f);
            if (speed > 0.3f)
            {
                float stride = (4 + speed * 1.2f) / Mathf.Max(1, h / 2);
                float s = Mathf.Sin(t * stride);
                bob = Mathf.Abs(s) * 0.05f * h;
                roll = s * 0.05f;
            }
            transform.localPosition = basePos + Vector3.up * (bob / Mathf.Max(0.0001f, transform.parent != null ? transform.parent.lossyScale.y : 1));
            transform.localRotation = Quaternion.Euler(pitch * Mathf.Rad2Deg, 0, roll * Mathf.Rad2Deg) * baseRot;
            float side = 1 / Mathf.Sqrt(squash);
            transform.localScale = new Vector3(baseScale.x * side, baseScale.y * squash, baseScale.z * side);
        }
    }
}
