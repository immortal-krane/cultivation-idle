// The cultivator on the flying sword: it leaves the hip, grows under their feet, banks with them, and leaves a tail of
// light that lengthens with speed and realm. Only looks: where they go is Walker.cs. The pose is the standing one, turned
// side on to the blade with its knees soft; a riding clip made for it can take its place.
using AscendantDao.Crossplay;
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
        /// <summary>Their root's purest element, by the website's name, which the light is tinted by; null leaves it as it was. -notrailtint.</summary>
        [System.NonSerialized] public string element;
        static readonly bool oneTint = Route.Flag("-notrailtint");
        static readonly int ColourId = Shader.PropertyToID("_Colour"); // SwordTrail.shader's
        static readonly bool faint = Route.Flag("-fainttrail"); static readonly int StrongId = Shader.PropertyToID("_Strong");
        Material painted; string tinted;
        /// <summary>For the checks: the colour the light is drawn in now, clear (no alpha) before there is one.</summary>
        public Color Hue { get { return tail != null && tail.sharedMaterial != null ? tail.sharedMaterial.GetColor(ColourId) : Color.clear; } }

        /// <summary>The website's colour of an element (src/data/palette.ts, ELEMENT_COLOR).</summary>
        static string Of(string element)
        {
            switch (element)
            {
                case "metal": return "#cfd8d4"; case "wood": return "#8fd3b8"; case "water": return "#5aa9e6"; case "fire": return "#e77a75";
                case "earth": return "#d8b44a"; case "lightning": return "#b58cff"; case "ice": return "#9fe3f5"; case "wind": return "#4fbf9f";
                default: return null;
            }
        }

        /// <summary>The element their root is purest in, as the save tells it.</summary>
        public static string Purest(JsonValue player)
        {
            var root = player != null ? player["root"] : null; var all = root != null ? root["elements"] : null; if (all == null || all.Items == null) return null;
            string best = null; double most = -1;
            foreach (var e in all.Items) { var purity = e["purity"]; var name = e["element"]; if (name != null && purity != null && purity.Number > most) { most = purity.Number; best = name.AsString(); } }
            return best;
        }

        /// <summary>The light takes that colour, paled, and as bright as it always was.</summary>
        void Tint()
        {
            if (element == tinted || tail == null || light == null) return; tinted = element; var hex = oneTint ? null : Of(element); Color c;
            if (hex == null || !ColorUtility.TryParseHtmlString(hex, out c)) { if (faint) { tail.sharedMaterial = light; return; } c = light.GetColor(ColourId); c = new Color(Mathf.Clamp01(c.r), Mathf.Clamp01(c.g), Mathf.Clamp01(c.b)); }
            if (painted == null) painted = new Material(light) { name = "Sword light, tinted" };
            var was = light.GetColor(ColourId); c = Color.Lerp(c, Color.white, faint ? 0.35f : 0.1f); c *= (faint ? 1f : 1.7f) * was.maxColorComponent / Mathf.Max(0.01f, c.maxColorComponent); c.a = was.a;
            painted.SetFloat(StrongId, faint ? 1f : 1.6f); painted.SetColor(ColourId, c); tail.sharedMaterial = painted;
        }

        const float Stance = 62f; // how far side on they stand, degrees
        Walker walker;
        Transform blade, pose;
        TrailRenderer tail;
        Quaternion poseRest;
        Renderer[] worn = new Renderer[0];
        Transform spine, neck, head, hips, front, rear;
        readonly Transform[] legs = new Transform[6], toes = new Transform[2];
        const float Knees = 0.075f; // how far they sink into them, metres
        float under, bank, lean, turned, lastYaw;
        Vector3 size, top;
        Vector3 hung; // where the sword was worn as it left, and where it goes back to
        HandBits puffs; int downs = -1;
        /// <summary>For the checks: how many bursts of dust or water a landing has thrown, and whether the light is being drawn.</summary>
        public int Puffs { get; private set; }
        public bool Lit { get { return tail != null && tail.emitting; } }
        Quaternion board; // how the blade lies, without the spin it rises with

        void Start() { walker = GetComponent<Walker>(); lastYaw = transform.eulerAngles.y; }

        /// <summary>The sword at the hip again, shown big and flat under the feet.</summary>
        void Make()
        {
            if (blade != null || walker.sword == null) return;
            blade = new GameObject("Flying sword").transform; blade.SetParent(transform, false);
            var copy = Instantiate(walker.sword.gameObject, blade).transform; copy.localPosition = Vector3.zero; copy.localRotation = Quaternion.identity; copy.localScale = Vector3.one;
            foreach (var c in copy.GetComponentsInChildren<Collider>(true)) Destroy(c);
            Bounds b = new Bounds(); bool first = true; float longest = 0f, flat = -1f;
            foreach (var f in copy.GetComponentsInChildren<MeshFilter>(true))
            {
                var m = copy.worldToLocalMatrix * f.transform.localToWorldMatrix; var e = f.sharedMesh.bounds;
                // The blade is the longest part, and far flatter than the hilt.
                for (int i = 0; i < f.sharedMesh.subMeshCount; i++) { var part = f.sharedMesh.GetSubMesh(i).bounds.size; if (part.z > longest) { longest = part.z; flat = Mathf.Min(part.x, part.y); } }
                for (int i = 0; i < 8; i++)
                {
                    var p = m.MultiplyPoint3x4(e.center + Vector3.Scale(e.extents, new Vector3((i & 1) * 2 - 1, (i >> 1 & 1) * 2 - 1, (i >> 2) * 2 - 1)));
                    if (first) { b = new Bounds(p, Vector3.zero); first = false; } else b.Encapsulate(p);
                }
            }
            // The mesh runs along -Z, point last: point forward, its flat side up, the middle of it under the feet, and the top of the blade itself, not of the hilt, where they stand.
            float s = length / Mathf.Max(0.01f, b.size.z); var turn = Quaternion.Euler(0, 0, b.size.x < b.size.y ? 90f : 0f) * Quaternion.Euler(0, 180f, 0);
            copy.localScale = Vector3.one * s; copy.localRotation = turn; size = new Vector3(Mathf.Max(b.size.x, b.size.y), Mathf.Min(b.size.x, b.size.y), b.size.z) * s;
            copy.localPosition = -(turn * b.center * s) + new Vector3(0, flat >= 0f ? -flat * s * 0.5f : -size.y * 0.5f, 0.12f);
            tail = new GameObject("Light").AddComponent<TrailRenderer>(); tail.transform.SetParent(blade, false); tail.transform.localPosition = new Vector3(0, -0.02f, -length * 0.46f);
            tail.sharedMaterial = light; tail.minVertexDistance = 0.35f; tail.numCapVertices = 0; tail.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; tail.receiveShadows = false;
            tail.widthCurve = new AnimationCurve(new Keyframe(0, 0.35f), new Keyframe(0.08f, 1f), new Keyframe(1, 0.05f)); tail.emitting = false;
            var g = new Gradient(); g.SetKeys(new[] { new GradientColorKey(Color.white, 0), new GradientColorKey(new Color(0.75f, 0.9f, 1f), 1) }, new[] { new GradientAlphaKey(faint ? 0.85f : 1f, 0), new GradientAlphaKey(faint ? 0.4f : 0.62f, 0.35f), new GradientAlphaKey(0, 1) });
            tail.colorGradient = g; blade.gameObject.SetActive(false);
        }

        void LateUpdate()
        {
            bool up = walker.Flying; float dt = Time.deltaTime; Ground();
            float yaw = transform.eulerAngles.y, rate = dt > 0 ? Mathf.DeltaAngle(lastYaw, yaw) / dt : 0; lastYaw = yaw;
            if (!up && under <= 0f) return;
            if (up && blade == null) Make();
            if (pose != walker.Visual) { if (pose != null) pose.localRotation = poseRest; Take(walker.Visual); }
            if (under <= 0f) { Wear(false); if (blade != null) { blade.gameObject.SetActive(true); tail.Clear(); } bank = lean = turned = 0; }
            // There before it lifts them (Walker.Drawing).
            under = Mathf.MoveTowards(under, up ? 1f : 0f, dt * (up ? Walker.Plain ? 2.6f : 1.05f / Walker.Drawing : 4f));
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
                var rest = new Vector3(0, 0.015f, 0); bool sweeps = !Walker.Plain && under < 1f;
                if (sweeps)
                {
                    // From where it is worn, out to that side and down in a curve; and back the same way as they land.
                    if (walker.sword != null) hung = transform.InverseTransformPoint(walker.sword.position);
                    blade.localPosition = Vector3.Lerp(hung, rest, ease) + new Vector3(hung.x < 0f ? -0.55f : 0.55f, 0.1f, 0.25f) * Mathf.Sin(ease * Mathf.PI);
                }
                else blade.localPosition = Walker.Plain ? new Vector3(0, Mathf.Lerp(0.5f, 0.015f, ease), 0) : rest;
                blade.localRotation = Quaternion.Euler(lean * 0.8f, (1f - ease) * 200f, bank) * sway;
                blade.localScale = Vector3.one * Mathf.Lerp(0.3f, 1f, ease);
                Tint();
                tail.emitting = up && new Vector2(v.x, v.z).magnitude > 5f && light != null; float grown = Mathf.Clamp01(realm / 9f);
                tail.time = Mathf.Lerp(0.25f, 0.75f + 0.75f * grown, fast); tail.widthMultiplier = Mathf.Lerp(0.1f, 0.34f + 0.3f * grown, fast); tail.minVertexDistance = sweeps ? 0.06f : 0.35f;
                // The sweep has its own light, gone before they are off the ground.
                if (sweeps && up && light != null) { tail.emitting = true; tail.time = 0.3f; tail.widthMultiplier = 0.22f + 0.2f * grown; }
            }
            if (pose == null) return;
            board = transform.rotation * Quaternion.Euler(lean * 0.8f, 0, bank) * sway; top = transform.TransformPoint(0, 0.015f, 0); // where the blade comes to rest, so that no foot goes up to meet it on its way
            pose.localRotation = Quaternion.Euler(lean, 0, bank) * sway * Quaternion.Euler(0, turned, 0) * poseRest;
            // The body stands side on; the shoulders come half way round and the eyes go where the sword goes.
            Bend(ease, fast, still, t);
            float back = -turned * ease; Turn(spine, back * 0.35f); Turn(neck, back * 0.25f); Turn(head, back * 0.3f);
        }

        /// <summary>What they come down on answers: dust from the ground, snow from snow, rings and drops where water stands. The harder they land, the more.</summary>
        void Ground()
        {
            if (downs < 0) downs = walker.Touchdowns;
            if (downs != walker.Touchdowns)
            {
                downs = walker.Touchdowns; if (Walker.Plain) return;
                if (puffs == null) puffs = new HandBits();
                var at = transform.position; bool hot; float water = Waters.Over(at, out hot), hard = Mathf.InverseLerp(2f, 9f, walker.TouchedAt); Puffs++;
                if (water > at.y + 0.03f && !hot)
                {
                    var foam = HandMesh.Ink("#dfeef0"); var top = new Vector3(at.x, water, at.z);
                    puffs.Throw(HandBits.Sort.Rings, top, Vector3.up, 0f, 1f, 1.6f + hard, 1.3f, foam, foam, water); puffs.Throw(HandBits.Sort.Drops, top, Vector3.up * (1.4f + hard), 0.7f, 0.3f + 0.4f * hard, 0.014f, 0.7f, foam, foam, water);
                }
                else
                {
                    bool snow = LandColours.Snowy(at); Color a = HandMesh.Ink(snow ? "#f2f5f7" : "#9a8a70"), b = HandMesh.Ink(snow ? "#dfe8ee" : "#7d705c");
                    // Low and outwards, all round: a slow burst for each quarter, so that it opens as a ring and not as a cloud.
                    for (int i = 0; i < 4; i++) puffs.Throw(HandBits.Sort.Steam, at + Vector3.up * 0.12f, Quaternion.Euler(0, i * 90f + 45f, 0) * Vector3.forward * (1.5f + 1.3f * hard) + Vector3.up * 0.15f, 0.55f, 0.35f + 0.3f * hard, 0.26f, 1.1f, a, b, at.y);
                }
            }
            if (puffs != null) puffs.Draw(gameObject.layer);
        }

        void OnDestroy() { if (puffs != null) puffs.Forget(); if (painted != null) Destroy(painted); }

        void Turn(Transform bone, float by) { if (bone != null) bone.rotation = Quaternion.AngleAxis(by, pose.up) * bone.rotation; }

        /// <summary>Soft knees and the arms a little out, as one stands on something that moves: the feet stay on the blade and the body rides over them.</summary>
        void Bend(float ease, float fast, float still, float t)
        {
            if (hips == null) return;
            float size = walker.figure.transform.lossyScale.y, sink = (Knees + 0.035f * fast + 0.012f * still * Mathf.Sin(t * 1.7f)) * size * ease;
            var was = new Vector3[2]; var sole = new Quaternion[2];
            for (int i = 0; i < 2; i++) if (legs[i * 3 + 2] != null) { was[i] = legs[i * 3 + 2].position; sole[i] = legs[i * 3 + 2].rotation; }
            // Each boot down onto the blade, its middle over the blade's: the standing clip has them well apart, and one beside it.
            // The hips go with them. Measured on both bodies: the ankle is 10.7 cm over the sole, the ball of the foot 3.2.
            var moved = Vector3.zero; var level = Quaternion.Inverse(board);
            for (int i = 0; i < 2 && blade != null; i++)
            {
                if (legs[i * 3 + 2] == null || toes[i] == null) continue;
                Vector3 ankle = level * (was[i] - top), ball = level * (toes[i].position - top);
                var go = board * new Vector3(-(ankle.x + ball.x) * 0.5f, -Mathf.Min(ankle.y - 0.107f * size, ball.y - 0.032f * size), 0) * ease;
                was[i] += go; moved += go * 0.5f;
            }
            hips.position += moved - pose.up * sink;
            for (int i = 0; i < 2; i++)
            {
                Transform thigh = legs[i * 3], shin = legs[i * 3 + 1], foot = legs[i * 3 + 2]; if (thigh == null || shin == null || foot == null) continue;
                float a = Vector3.Distance(thigh.position, shin.position), b = Vector3.Distance(shin.position, foot.position);
                var way = was[i] - thigh.position; float far = Mathf.Min(way.magnitude, (a + b) * 0.999f); way.Normalize();
                float along = (a * a - b * b + far * far) / (2f * far), outward = Mathf.Sqrt(Mathf.Max(0f, a * a - along * along));
                var knee = Vector3.ProjectOnPlane(pose.forward + pose.right * (i == 0 ? -0.35f : 0.35f), way).normalized;
                thigh.rotation = Quaternion.FromToRotation(shin.position - thigh.position, way * along + knee * outward) * thigh.rotation;
                shin.rotation = Quaternion.FromToRotation(foot.position - shin.position, was[i] - shin.position) * shin.rotation;
                foot.rotation = sole[i];
            }
            // Side on, the left arm leads and the right one trails.
            if (front != null) front.rotation = Quaternion.AngleAxis(-(10f + 8f * fast) * ease, pose.forward) * front.rotation;
            if (rear != null) rear.rotation = Quaternion.AngleAxis((16f + 20f * fast) * ease, pose.forward) * rear.rotation;
        }

        void Take(Transform visual)
        {
            pose = visual; if (pose == null) return;
            poseRest = pose.localRotation; var root = walker.figure.transform;
            spine = Figure.Find(root, "Spine2") ?? Figure.Find(root, "Spine1") ?? Figure.Find(root, "Spine"); neck = Figure.Find(root, "Neck"); head = Figure.Find(root, "Head");
            hips = Figure.Find(root, "Hips"); front = Figure.Find(root, "LeftArm"); rear = Figure.Find(root, "RightArm"); string[] names = { "LeftUpLeg", "LeftLeg", "LeftFoot", "RightUpLeg", "RightLeg", "RightFoot" };
            for (int i = 0; i < 6; i++) legs[i] = Figure.Find(root, names[i]);
            toes[0] = Figure.Find(root, "LeftToeBase"); toes[1] = Figure.Find(root, "RightToeBase");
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
