// The cultivator on the flying sword: it leaves the hip, grows under their feet, banks with them, and leaves a tail of
// light that lengthens with speed and realm. Only looks: where they go is Walker.cs. The pose is the standing one, turned
// side on to the blade; a riding clip made for it can take its place.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-90)] // after Walker has set the feet, before the camera looks
    public sealed class SwordFlight : MonoBehaviour
    {
        /// <summary>The trail's material (Shaders/SwordTrail.shader).</summary>
        public Material light;
        /// <summary>The sword's length under the feet, metres.</summary>
        public float length = 2.5f;
        /// <summary>The cultivator's realm, which the light shows.</summary>
        [System.NonSerialized] public int realm;

        const float Stance = 62f; // how far side on they stand, degrees
        Walker walker;
        Transform blade, pose;
        TrailRenderer tail;
        Quaternion poseRest;
        Renderer[] worn = new Renderer[0];
        Transform spine, neck, head;
        float under, bank, lean, turned, lastYaw;
        Vector3 size;

        void Start() { walker = GetComponent<Walker>(); lastYaw = transform.eulerAngles.y; }

        /// <summary>The sword at the hip again, shown big and flat under the feet.</summary>
        void Make()
        {
            if (blade != null || walker.sword == null) return;
            blade = new GameObject("Flying sword").transform; blade.SetParent(transform, false);
            var copy = Instantiate(walker.sword.gameObject, blade).transform; copy.localPosition = Vector3.zero; copy.localRotation = Quaternion.identity; copy.localScale = Vector3.one;
            foreach (var c in copy.GetComponentsInChildren<Collider>(true)) Destroy(c);
            Bounds b = new Bounds(); bool first = true;
            foreach (var f in copy.GetComponentsInChildren<MeshFilter>(true))
            {
                var m = copy.worldToLocalMatrix * f.transform.localToWorldMatrix; var e = f.sharedMesh.bounds;
                for (int i = 0; i < 8; i++)
                {
                    var p = m.MultiplyPoint3x4(e.center + Vector3.Scale(e.extents, new Vector3((i & 1) * 2 - 1, (i >> 1 & 1) * 2 - 1, (i >> 2) * 2 - 1)));
                    if (first) { b = new Bounds(p, Vector3.zero); first = false; } else b.Encapsulate(p);
                }
            }
            // The mesh runs along -Z, point last: point forward, its flat side up, the middle of it under the feet.
            float s = length / Mathf.Max(0.01f, b.size.z); var turn = Quaternion.Euler(0, 0, b.size.x < b.size.y ? 90f : 0f) * Quaternion.Euler(0, 180f, 0);
            copy.localScale = Vector3.one * s; copy.localRotation = turn; size = new Vector3(Mathf.Max(b.size.x, b.size.y), Mathf.Min(b.size.x, b.size.y), b.size.z) * s;
            copy.localPosition = -(turn * b.center * s) + new Vector3(0, -size.y * 0.5f, 0.12f);
            tail = new GameObject("Light").AddComponent<TrailRenderer>(); tail.transform.SetParent(blade, false); tail.transform.localPosition = new Vector3(0, -0.05f, -length * 0.46f);
            tail.sharedMaterial = light; tail.minVertexDistance = 0.35f; tail.numCapVertices = 0; tail.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; tail.receiveShadows = false;
            tail.widthCurve = new AnimationCurve(new Keyframe(0, 0.35f), new Keyframe(0.08f, 1f), new Keyframe(1, 0.05f)); tail.emitting = false;
            var g = new Gradient(); g.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(new Color(0.75f, 0.9f, 1f), 1) }, new[] { new GradientAlphaKey(0.85f, 0), new GradientAlphaKey(0.4f, 0.35f), new GradientAlphaKey(0, 1) });
            tail.colorGradient = g; blade.gameObject.SetActive(false);
        }

        void LateUpdate()
        {
            bool up = walker.Flying; float dt = Time.deltaTime;
            float yaw = transform.eulerAngles.y, rate = dt > 0 ? Mathf.DeltaAngle(lastYaw, yaw) / dt : 0; lastYaw = yaw;
            if (!up && under <= 0f) return;
            if (up && blade == null) Make();
            if (pose != walker.Visual) { if (pose != null) pose.localRotation = poseRest; Take(walker.Visual); }
            if (under <= 0f) { Wear(false); if (blade != null) { blade.gameObject.SetActive(true); tail.Clear(); } bank = lean = turned = 0; }
            under = Mathf.MoveTowards(under, up ? 1f : 0f, dt * (up ? 2.6f : 4f));
            if (under <= 0f) { Wear(true); if (blade != null) { tail.emitting = false; blade.gameObject.SetActive(false); } if (pose != null) pose.localRotation = poseRest; return; }

            var v = walker.Flight; var along = transform.InverseTransformDirection(v); float speed = v.magnitude, fast = Mathf.Clamp01(speed / Mathf.Max(1f, walker.flyFast));
            // Into the turn and into the wind, each with its own weight: nothing snaps.
            bank = Mathf.Lerp(bank, Mathf.Clamp(-rate * 0.16f * (0.3f + fast) - along.x * 1.1f, -24f, 24f), 1f - Mathf.Exp(-3.5f * dt));
            lean = Mathf.Lerp(lean, Mathf.Clamp(along.z * 0.42f - v.y * 0.5f, -12f, 15f), 1f - Mathf.Exp(-3f * dt));
            turned = Mathf.Lerp(turned, up ? Stance : 0f, 1f - Mathf.Exp(-6f * dt));
            float still = 1f - fast, t = Time.time; var sway = Quaternion.Euler(Mathf.Sin(t * 1.1f) * 1.4f * still, 0, Mathf.Sin(t * 0.83f + 1f) * 1.8f * still);
            float ease = under * under * (3f - 2f * under);
            if (blade != null)
            {
                // The light trails forward flight only: rising or sinking in place leaves no column under the feet.
                blade.localPosition = new Vector3(0, Mathf.Lerp(0.5f, 0.015f, ease), 0); blade.localRotation = Quaternion.Euler(lean * 0.8f, (1f - ease) * 200f, bank) * sway;
                blade.localScale = Vector3.one * Mathf.Lerp(0.3f, 1f, ease);
                tail.emitting = up && new Vector2(v.x, v.z).magnitude > 5f && light != null; float grown = Mathf.Clamp01(realm / 9f);
                tail.time = Mathf.Lerp(0.25f, 0.75f + 0.75f * grown, fast); tail.widthMultiplier = Mathf.Lerp(0.1f, 0.34f + 0.3f * grown, fast);
            }
            if (pose == null) return;
            pose.localRotation = Quaternion.Euler(lean, 0, bank) * sway * Quaternion.Euler(0, turned, 0) * poseRest;
            // The body stands side on; the shoulders come half way round and the eyes go where the sword goes.
            float back = -turned * ease; Turn(spine, back * 0.35f); Turn(neck, back * 0.25f); Turn(head, back * 0.3f);
        }

        void Turn(Transform bone, float by) { if (bone != null) bone.rotation = Quaternion.AngleAxis(by, pose.up) * bone.rotation; }

        void Take(Transform visual)
        {
            pose = visual; if (pose == null) return;
            poseRest = pose.localRotation; var root = walker.figure.transform;
            spine = Figure.Find(root, "Spine2") ?? Figure.Find(root, "Spine1") ?? Figure.Find(root, "Spine"); neck = Figure.Find(root, "Neck"); head = Figure.Find(root, "Head");
        }

        /// <summary>The sword at the hip is the one underfoot: it is in one place at a time.</summary>
        void Wear(bool on)
        {
            if (!on) worn = walker.sword != null ? walker.sword.GetComponentsInChildren<Renderer>(true) : new Renderer[0];
            foreach (var r in worn) if (r != null) r.enabled = on;
        }

        void OnDisable() { if (under > 0f) { under = 0f; Wear(true); if (pose != null) pose.localRotation = poseRest; if (blade != null) blade.gameObject.SetActive(false); } }
    }
}
