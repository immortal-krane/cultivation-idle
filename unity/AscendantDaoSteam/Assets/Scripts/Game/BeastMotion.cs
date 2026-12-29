using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>
    /// A beast whose model has no bones moves as the web walk moves it (src/world3d/beastMotion.ts,
    /// the "roam" pose): it breathes, and its stride bobs and rocks it, faster for quicker feet and
    /// slower for a bigger beast. The one you ride also trails its tail through a turn, settles its wings and looks about
    /// (Follow). Put on the model under the beast's root; the root is what travels.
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
        int[] loose; Vector3[] give; // the points of tail, wings and head, and how far each goes with its part (x tail, y wings, z head)
        float sunk; // how far down its paws were last reckoned for
        Renderer skin; float facing, turn, glance, look, unit;
        internal bool HasStride => gait != null;
        /// <summary>How far it has let itself down to wait, 0 to 1 (Mount.cs): the body sinks between its legs and the head goes low. Its paws stay where they are. Only for one whose legs can bend.</summary>
        [System.NonSerialized] public float settled;
        /// <summary>How far its nose is down to the grass, 0 to 1; how much it minds something near, 0 to 1, and which way that is from where it looks, degrees to the right (Mount.cs). The head and the wings do it, so only one whose parts are known.</summary>
        [System.NonSerialized] public float noses, minds, minded;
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
            // Tail, wings and head, by where they are in the animal, measured in its own heights.
            skin = filter.GetComponent<Renderer>(); unit = box.size.y; var l = new System.Collections.Generic.List<int>(); var w = new System.Collections.Generic.List<Vector3>(); var root = new Vector3(0.1f, 0.65f, 0.05f);
            for (int i = 0; i < bind.Length; i++)
            {
                var u = (bind[i] - box.center) / unit; u.y += 0.5f; float tail = 0, wing = 0, head = 0;
                if (bend[i] <= 0) tail = Ease(0.36f, 0.80f, -u.z) * (1 - Ease(0.35f, 0.50f, u.y));
                if (u.z < 0.1f && u.y > 0.58f) wing = Ease(0.10f, 0.70f, Vector3.Distance(new Vector3(Mathf.Abs(u.x), u.y, u.z), root));
                head = Ease(0.35f, 0.62f, u.z) * Ease(0.50f, 0.66f, u.y);
                if (tail + wing + head > 0.001f) { l.Add(i); w.Add(new Vector3(tail, wing, head)); }
            }
            loose = l.ToArray(); give = w.ToArray(); facing = transform.eulerAngles.y;
        }

        /// <summary>How much of a point of the tail stays where it was when the body sinks: by its height, as the legs do (PrepareStride), and from the hind legs on.</summary>
        float Tail(Vector3 p) { var box = gait.bounds; return Ease(0.36f, 0.46f, (box.center.z - p.z) / unit) * Mathf.SmoothStep(1f, 0f, ((p.y - box.min.y) / unit * height - 0.09f) / 0.54f); }

        static float Ease(float from, float to, float x) { return Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(from, to, x)); }

        /// <summary>What hangs or looks for itself: the tail swings wide of a turn, the wings lift and fold with speed, the head leads, and at rest looks about.</summary>
        void Follow()
        {
            float dt = Time.deltaTime, yaw = transform.eulerAngles.y, run = Mathf.SmoothStep(0f, 1f, speed / 7f);
            turn = Mathf.Lerp(turn, Mathf.Clamp(Mathf.DeltaAngle(facing, yaw) / dt / 120f, -1f, 1f), 1 - Mathf.Exp(-5f * dt)); facing = yaw;
            float want = speed > 0.3f ? 0f : (Mathf.PerlinNoise(t * 0.16f, height * 7f) - 0.5f) * 2.2f; glance = Mathf.Lerp(glance, want, 1 - Mathf.Exp(-2.2f * dt));
            look = Mathf.Lerp(look, Mathf.Clamp(Mathf.Lerp(glance * 0.55f * (1f - 0.7f * noses), Mathf.Clamp(minded, -45f, 45f) * Mathf.Deg2Rad, minds) + turn * 0.5f, -0.8f, 0.8f), 1 - Mathf.Exp(-6f * dt));
            for (int j = 0; j < loose.Length; j++)
            {
                int i = loose[j]; var g = give[j]; var p = bend[i] > 0 ? bind[i] + paw[limb[i]] * bend[i] : bind[i]; // never from where it was put a frame ago: with the legs at rest it would creep
                if (g.x > 0)
                {
                    float k = g.x * g.x; p.x += k * unit * (Mathf.Sin(t * (1.1f + 3f * run) - 2.4f * g.x) * (0.10f - 0.03f * run) + turn * 0.34f); p.y += k * unit * (0.04f * Mathf.Sin(t * 0.7f - 1.5f * g.x) + 0.20f * run);
                }
                if (g.x > 0 && settled > 0) p.y += settled * 0.13f * unit * Tail(bind[i]); // the body sinks to wait; what hangs low behind it does not go into the ground with it
                if (g.y > 0)
                {
                    p.y += g.y * unit * (0.09f * minds + 0.022f * Mathf.Sin(t * 1.5f) + run * (0.05f * Mathf.Sin(phase * 2f) - 0.03f)); p.z -= g.y * unit * 0.12f * run; p.x *= 1f - 0.16f * run * g.y;
                }
                if (g.z > 0)
                {
                    float a = look * g.z, c = Mathf.Cos(a), s = Mathf.Sin(a), neck = gait.bounds.center.z + 0.38f * unit, x = p.x, z = p.z - neck;
                    p.x = x * c + z * s; p.z = neck - x * s + z * c; p.y += g.z * unit * (0.012f * Mathf.Sin(t * 2.2f) - 0.07f * settled + 0.03f * minds);
                    if (noses > 0f) { float b = 0.85f * noses * g.z, cb = Mathf.Cos(b), sb = Mathf.Sin(b), low = gait.bounds.min.y + 0.62f * unit, y = p.y - low, far = p.z - neck; p.y = low + y * cb - far * sb - noses * g.z * unit * (0.14f + 0.012f * Mathf.Sin(t * 5.3f)); p.z = neck + far * cb + y * sb; } // from the neck down, and a little tearing at it
                }
                moved[i] = p;
            }
            gait.vertices = moved;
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
            if (gait) bob += basePos.y * (squash - 1) - settled * 0.13f * h;
            transform.localPosition = basePos + Vector3.up * (bob / Mathf.Max(0.0001f, transform.parent != null ? transform.parent.lossyScale.y : 1));
            transform.localRotation = Quaternion.Euler(pitch * Mathf.Rad2Deg, 0, roll * Mathf.Rad2Deg) * baseRot;
            float side = 1 / Mathf.Sqrt(squash);
            transform.localScale = new Vector3(baseScale.x * side, baseScale.y * squash, baseScale.z * side);
            if (gait && (speed > .001f || travel != 0 || settled != sunk))
            {
                Stride(bob - basePos.y * (squash - 1));
                if (speed <= .001f) travel = 0; sunk = settled; // at rest, up or down, they stay as they are
            }
            if (gait && loose.Length > 0 && skin.isVisible) Follow();
        }
    }
}
