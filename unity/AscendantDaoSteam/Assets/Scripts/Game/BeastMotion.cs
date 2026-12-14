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
        float t, speed, phase;
        bool ready;
        Mesh gait;
        Vector3[] bind, moved;
        float[] bend;
        int[] limb;
        readonly Vector3[] paw = new Vector3[4];
        float travel;
        internal bool HasStride => gait != null;
        internal float Rise(float seat)
        {
            if (!ready) return 0;
            return transform.localPosition.y - basePos.y +
                (seat - basePos.y) * (transform.localScale.y / baseScale.y - 1);
        }

        void Start()
        {
            basePos = transform.localPosition;
            baseScale = transform.localScale;
            baseRot = transform.localRotation;
            last = transform.parent != null ? transform.parent.position : transform.position;
            if (GetComponentInParent<Mount>()) PrepareStride();
            t = Random.value * 10f;
            ready = true;
        }

        // The Foothills Qiongqi is one static mesh. Below the belly the
        // legs and tail are separate islands. Keep the claws with each paw.
        void PrepareStride()
        {
            var filter = GetComponentInChildren<MeshFilter>();
            if (!filter || !filter.sharedMesh.isReadable) return;
            gait = filter.mesh;
            gait.MarkDynamic();
            bind = gait.vertices;
            moved = gait.vertices;
            limb = new int[bind.Length];
            bend = new float[bind.Length];
            var box = gait.bounds;
            float scale = height / box.size.y;
            int[] group = new int[bind.Length];
            int Find(int i)
            {
                while (i != group[i]) { group[i] = group[group[i]]; i = group[i]; }
                return i;
            }
            for (int i = 0; i < bind.Length; i++)
            {
                group[i] = i;
                float above = (bind[i].y - box.min.y) * scale;
                bend[i] = Mathf.SmoothStep(1, 0, (above - .09f) / .54f);
            }
            var indices = gait.triangles;
            for (int i = 0; i < indices.Length; i++)
            {
                int a = indices[i], b = indices[i % 3 == 2 ? i - 2 : i + 1];
                if (bend[a] > 0 && bend[b] > 0) group[Find(a)] = Find(b);
            }
            var centre = new Vector3[bind.Length];
            var count = new int[bind.Length];
            for (int i = 0; i < bind.Length; i++)
            {
                int k = Find(i);
                centre[k] += (bind[i] - box.center) * scale;
                count[k]++;
            }
            for (int i = 0; i < bind.Length; i++)
            {
                int k = Find(i);
                var p = centre[k] / count[k];
                if (p.z < -.59f) bend[i] = 0; // tail
                limb[i] = (p.z > .4f ? 2 : 0) + (p.x > 0 ? 1 : 0);
                bend[i] /= scale;
            }
        }

        void OnDestroy() { if (gait) Destroy(gait); }

        void Stride(float bob)
        {
            float reach = Mathf.Clamp01(speed / 4);
            float gallop = Mathf.SmoothStep(0, 1, (speed - 5) / 5);
            travel = Mathf.Repeat(travel + Time.deltaTime * Mathf.Lerp(1.2f, 3.1f, speed / 11), 1);
            for (int i = 0; i < 4; i++)
            {
                float offset = i == 0 || i == 3 ? 0 : .5f;
                if (i == 1) offset -= .32f * gallop;
                if (i == 3) offset += .32f * gallop;
                float cycle = Mathf.Repeat(travel + offset, 1);
                float swing = Mathf.Max(0, -Mathf.Sin(2 * Mathf.PI * cycle));
                float z = Mathf.Cos(2 * Mathf.PI * cycle) * (.18f + .09f * gallop);
                // The imported pose has one rear paw tucked forward.
                float bias = i == 0 ? -.26f : i == 1 ? .09f : -.18f;
                paw[i] = new Vector3(0, swing * (.14f + .06f * gallop) * reach - bob, (z + bias) * reach);
            }
            for (int i = 0; i < bind.Length; i++)
                if (bend[i] > 0) moved[i] = bind[i] + paw[limb[i]] * bend[i];
            gait.vertices = moved;
            gait.RecalculateNormals();
        }

        void LateUpdate()
        {
            if (!ready || Time.deltaTime <= 0) return;
            var at = transform.parent != null ? transform.parent.position : transform.position;
            var d = at - last;
            d.y = 0;
            last = at;
            // Speed eased a little, so one long frame does not jolt the stride.
            float rate = d.sqrMagnitude > 1 ? 0 : d.magnitude / Time.deltaTime;
            speed = Mathf.Lerp(speed, rate, 1 - Mathf.Exp(-10 * Time.deltaTime));
            t += Time.deltaTime;
            float h = height;
            float bob = 0, pitch = 0, roll = 0;
            float squash = 1 + 0.025f * Mathf.Sin(t * 2.2f);
            if (speed > 0.3f)
            {
                float stride = (4 + speed * 1.2f) / Mathf.Max(1, h / 2);
                // Integrate speed so changing gait cannot jump to a different point of the stride.
                phase = Mathf.Repeat(phase + Time.deltaTime * stride, Mathf.PI * 2);
                float s = Mathf.Sin(phase) * Mathf.SmoothStep(0, 1, (speed - .3f) / 1.8f);
                bob = Mathf.Abs(s) * 0.05f * h;
                roll = s * 0.05f;
            }
            if (gait) bob += basePos.y * (squash - 1);
            transform.localPosition = basePos + Vector3.up * (bob / Mathf.Max(0.0001f, transform.parent != null ? transform.parent.lossyScale.y : 1));
            transform.localRotation = Quaternion.Euler(pitch * Mathf.Rad2Deg, 0, roll * Mathf.Rad2Deg) * baseRot;
            float side = 1 / Mathf.Sqrt(squash);
            transform.localScale = new Vector3(baseScale.x * side, baseScale.y * squash, baseScale.z * side);
            if (gait && (speed > .001f || travel != 0))
            {
                Stride(bob - basePos.y * (squash - 1));
                if (speed <= .001f) travel = 0;
            }
        }
    }
}
