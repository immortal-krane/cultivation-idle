// Three of the first five works of the hand: a seam of ore, a log, a plant (the line in the water and hot iron are in HandWater.cs and
// HandForge.cs). Each says what its strokes go to and what is seen and heard of them; the order of them is HandRound.cs, and what falls is
// the engine's (HandWork.cs).
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>Ore: strike the seam till it cracks, break it loose, pick up what fell.</summary>
    public sealed class SeamScene : HandScene
    {
        Vector3 at, off; float low, crack, shake, clear; Transform seam, star; Color rock, ore, glow; Mesh lump;
        bool Takes { get { return sec >= 5f; } }
        public override string Pose { get { return Stoop(w.Next == HandRound.Phase.Take); } }
        public override bool Free { get { return Down; } }
        public override HandRound Round() { return new HandRound(0, sec < 3f ? 1 : sec < 6f ? 2 : 3, true, Takes, 0.35f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Take ? "Pick it up" : p == HandRound.Phase.Finish ? "Break it loose" : "Strike the seam"; }

        static void Crack(HandMesh h)
        {
            var c = Ink(Dark);
            for (int i = 0; i < 7; i++)
            {
                float a = i * 0.9f + (i & 1) * 0.35f, r = 0.2f + 0.13f * (i * 5 % 3), turn = (i & 1) * 2 - 1; Vector3 d = new Vector3(Mathf.Cos(a), Mathf.Sin(a), 0f), s = new Vector3(-d.y, d.x, 0f), elbow = d * (r * 0.55f) + s * (0.02f * turn);
                h.Quad(d * 0.05f - s * 0.014f, elbow - s * 0.008f, elbow + s * 0.008f, d * 0.05f + s * 0.014f, c); h.Tri(elbow - s * 0.008f, d * r, elbow + s * 0.008f, c);
            }
        }

        static void Pick(HandMesh h)
        {
            h.Rod(new Vector3(0, -0.14f, 0), new Vector3(0, 0.78f, 0), 0.017f, 0.02f, Ink(Haft)).Box(new Vector3(0, 0.74f, 0), new Vector3(0.05f, 0.07f, 0.09f), Ink(Iron));
            h.Rod(new Vector3(0, 0.74f, 0.03f), new Vector3(0, 0.69f, 0.29f), 0.026f, 0.003f, Ink(Iron), Ink(Edge), 5).Rod(new Vector3(0, 0.74f, -0.03f), new Vector3(0, 0.70f, -0.24f), 0.026f, 0.008f, Ink(Iron), Ink(Edge), 4);
        }

        public override void Build()
        {
            string[] c; if (!HandColours.Of.TryGetValue(act, out c)) c = new[] { "ore", "#8a8680", "#b8683a", "" };
            bool sharp = c[0] == "crystal", shines = c[3].Length > 0; rock = Ink(c[1]); ore = Ink(c[2]); glow = shines ? Ink(c[3]) : None; low = Body.position.y;
            at = From(1f, 0f, 0.5f); off = -Body.forward; var node = GatherNode.By(site.at); var eye = From(0f, 0f, 1f);
            if (node != null)
            {
                var t = node.transform; bool front = t.InverseTransformPoint(Body.position).z > 0.5f; RaycastHit hit;
                var aim = front ? t.TransformPoint(new Vector3(-0.1f, 0.52f, 0.4f)) : t.position + Vector3.up * (0.45f * t.localScale.y);
                bool met = Physics.Raycast(eye, aim - eye, out hit, 2.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && !(hit.collider is CharacterController) && hit.point.y > low + 0.1f;
                at = met ? hit.point : aim; if (met) off = hit.normal;
            }
            else if (Underground.Now != null || LentWork.Is(site)) // the seam in a mine's wall (Acts.Seam), or rock at a new place (LentWork.cs)
            {
                RaycastHit hit; bool met = Physics.Raycast(eye, site.at - eye, out hit, 2.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && !(hit.collider is CharacterController) && hit.point.y > low + 0.1f;
                at = met ? hit.point : site.at; if (met) off = hit.normal;
            }
            var lit = ore; lit.a = shines ? 0.5f : 0f;
            lump = HandMesh.Get("lump " + act, h => h.Lump(Vector3.zero, sharp ? new Vector3(0.1f, 0.2f, 0.1f) : new Vector3(0.16f, 0.12f, 0.14f), lit, 5, sharp));
            seam = w.Put("Seam", HandMesh.Get("seam " + act, h =>
            {
                for (int i = 0; i < 5; i++) { float a = i * 2.4f, r = i > 0 ? 0.1f : 0f; h.Lump(new Vector3(Mathf.Cos(a) * r, Mathf.Sin(a) * r, 0f), (sharp ? new Vector3(0.08f, 0.2f, 0.08f) : new Vector3(0.15f, 0.12f, 0.09f)) * (1f - 0.08f * i), lit, 11 + i, sharp); }
            }));
            seam.SetPositionAndRotation(at - off * 0.03f, Quaternion.LookRotation(off, Vector3.up)); if (shines) Glow(seam, glow * 0.5f);
            star = w.Put("Cracks", HandMesh.Get("cracks", Crack)); star.SetPositionAndRotation(at + off * 0.012f, Quaternion.LookRotation(off, Vector3.up)); star.localScale = Vector3.zero;
            var pick = w.Put("Pick", HandMesh.Get("pick", Pick)); w.arms.right.tool = pick; w.toolLength = 0.7f; w.toolJut = 0.28f; InHand(pick);
            HandSound.Ready(HandSound.Of.Rock, HandSound.Of.Crack, HandSound.Of.Rustle);
        }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Take) return new HandWork.Stroke { act = Act.PickUp, left = true, to = new Vector3(at.x, low + 0.06f, at.z) + off * 0.35f };
            return new HandWork.Stroke { act = Act.Mine, tool = true, to = at + Vector3.up * Random.Range(-0.05f, 0.05f) + Body.right * Random.Range(-0.07f, 0.07f) };
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Take) { w.loose.Clear(w.arms.left); HandSound.Play(HandSound.Of.Rustle, 0.25f, 1.2f); return; }
            shake = 1f; bool breaks = n > 0; Vector3 way = off * 1.7f + Vector3.up * 1.3f, from = w.stroke.to + off * 0.03f;
            w.bits.Throw(HandBits.Sort.Chips, from, way, 0.75f, breaks ? 0.9f : sure ? 0.55f : 0.35f, 0.022f, 0.95f, rock, ore, low + 0.01f);
            w.bits.Throw(HandBits.Sort.Sparks, from, way * 1.4f, 0.8f, sure || breaks ? 0.3f : 0.12f, 0.011f, 0.3f, Hot("#ffd9a0", 2.4f), Hot("#ffb060", 2f), low);
            HandSound.Play(HandSound.Of.Rock, sure ? 0.5f : 0.4f, sure ? 1.06f : 1f);
            if (!breaks) { crack = Mathf.Clamp01(Mathf.Max(crack + 0.08f, 0.25f + 0.75f * w.Part)); return; }
            HandSound.Play(HandSound.Of.Crack, 0.5f); crack = 0f; seam.localScale = Vector3.one * 0.35f;
            for (int i = 0, k = Mathf.Clamp(w.Fell, 1, 5); i < k; i++)
                w.loose.Drop(lump, at + off * 0.08f + Random.insideUnitSphere * 0.08f, Random.rotation, off * Random.Range(0.7f, 1.4f) + Vector3.up * Random.Range(0.6f, 1.5f) + Body.right * Random.Range(-0.7f, 0.7f), low + 0.05f, Random.Range(0.75f, 1.05f));
            if (!Takes) clear = 0.75f;
        }

        public override void Frame(float dt)
        {
            shake = Mathf.MoveTowards(shake, 0f, dt * 6f); star.localScale = Vector3.one * Mathf.MoveTowards(star.localScale.x, crack, dt * 5f);
            seam.localScale = Vector3.one * Mathf.MoveTowards(seam.localScale.x, 1f, dt * 0.5f / Mathf.Max(0.5f, sec * 0.3f));
            seam.position = at - off * (0.03f - 0.05f * crack) + Random.insideUnitSphere * (0.006f * shake);
            if (clear > 0f && (clear -= dt) <= 0f) w.loose.Clear(w.arms.left);
        }

        public override void Keep() { Ready(w.stroke.live && w.stroke.act == Act.PickUp); }
    }

    /// <summary>Wood: set a length on the stump, split it, gather the halves.</summary>
    public sealed class TrunkScene : HandScene
    {
        Vector3 top; float low, crack, clear; Transform log, gap; readonly Transform[] stack = new Transform[9]; float piling; int piled; Color heart; Mesh half; bool onStump;
        bool Takes { get { return sec >= 5f; } }
        public override string Pose { get { return Stoop(w.Next == HandRound.Phase.Take); } }
        public override bool Free { get { return Down; } }
        public override HandRound Round() { return new HandRound(1, sec < 4f ? 1 : sec < 8f ? 2 : 3, true, Takes, 0.35f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Set a log on the stump" : p == HandRound.Phase.Take ? "Gather the wood" : p == HandRound.Phase.Finish ? "Split it" : "Swing the axe"; }

        static void Half(HandMesh h, Color bark, Color heart)
        {
            const int N = 5; const float R = 0.12f; var u = Vector3.up * 0.2f;
            for (int i = 0; i < N; i++)
            {
                float a = Mathf.PI * i / N, b = Mathf.PI * (i + 1) / N; Vector3 p = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * R, q = new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b)) * R;
                h.Quad(p - u, p + u, q + u, q - u, bark); h.Tri(u, q + u, p + u, heart); h.Tri(-u, p - u, q - u, heart);
            }
            h.Quad(new Vector3(-R, -0.2f, 0), new Vector3(-R, 0.2f, 0), new Vector3(R, 0.2f, 0), new Vector3(R, -0.2f, 0), heart);
        }

        static void Axe(HandMesh h)
        {
            h.Rod(new Vector3(0, -0.14f, 0), new Vector3(0, 0.76f, 0), 0.017f, 0.02f, Ink(Haft)).Box(new Vector3(0, 0.7f, 0f), new Vector3(0.05f, 0.09f, 0.1f), Ink(Iron));
            h.Quad(new Vector3(0.02f, 0.75f, 0.04f), new Vector3(0.002f, 0.8f, 0.17f), new Vector3(0.002f, 0.6f, 0.17f), new Vector3(0.02f, 0.65f, 0.04f), Ink(Edge));
            h.Quad(new Vector3(-0.02f, 0.65f, 0.04f), new Vector3(-0.002f, 0.6f, 0.17f), new Vector3(-0.002f, 0.8f, 0.17f), new Vector3(-0.02f, 0.75f, 0.04f), Ink(Edge));
        }

        public override void Build()
        {
            string[] c; if (!HandColours.Of.TryGetValue(act, out c)) c = new[] { "felled", "#6f5a42", "#d8b98a", "" };
            var bark = Ink(c[1]); heart = Ink(c[2], c[3].Length > 0 ? 0.25f : 0f); low = Body.position.y;
            var node = GatherNode.By(site.at); var mid = node != null ? node.transform.position : From(1f, 0f, 0f); Vector3 f; top = HandWork.Floor(mid, out f, 1f, 1f) ? new Vector3(mid.x, f.y, mid.z) : mid + Vector3.up * 0.45f;
            log = w.Put("Log", HandMesh.Get("log " + act, h => h.Rod(Vector3.zero, Vector3.up * 0.4f, 0.125f, 0.115f, bark, heart, 9)));
            half = HandMesh.Get("half log " + act, h => Half(h, bark, heart));
            gap = w.Put("Split", HandMesh.Get("split", h => h.Box(new Vector3(0, -0.5f, 0), new Vector3(0.012f, 1f, 0.2f), Ink(Dark), Quaternion.identity, 2.2f)), log); gap.localPosition = new Vector3(0, 0.405f, 0); gap.localScale = Vector3.zero;
            log.gameObject.SetActive(false); Vector3 by = From(0.1f, -0.85f, 0f); if (HandWork.Floor(by, out f, 0.8f, 1.2f)) by = f;
            for (int i = 0; i < stack.Length; i++) { int up = i < 4 ? 0 : i < 7 ? 1 : 2; stack[i] = w.Put("Stacked", half); stack[i].SetPositionAndRotation(by + Body.right * (0.25f * (i - (up == 0 ? 1.5f : up == 1 ? 5f : 7.5f))) + Vector3.up * (0.01f + 0.115f * up), Body.rotation * Quaternion.Euler(-90f, 0, 0)); stack[i].gameObject.SetActive(false); }
            var axe = w.Put("Axe", HandMesh.Get("axe", Axe)); w.arms.right.tool = axe; w.toolLength = 0.7f; w.toolJut = 0.16f; InHand(axe);
            HandSound.Ready(HandSound.Of.Wood, HandSound.Of.Split, HandSound.Of.Rustle, HandSound.Of.Tap);
        }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Take) return new HandWork.Stroke { act = Act.PickUp, left = true, to = new Vector3(top.x, low + 0.1f, top.z) - Body.right * 0.35f - Body.forward * 0.25f };
            if (p == HandRound.Phase.Ready) { log.gameObject.SetActive(true); onStump = false; crack = 0f; gap.localScale = Vector3.zero; return new HandWork.Stroke { act = Act.SetLog, left = true, to = top + Vector3.up * 0.36f - Body.forward * 0.18f }; }
            return new HandWork.Stroke { act = Act.Chop, tool = true, to = top + Vector3.up * (0.4f - 0.07f * crack), edge = Vector3.down };
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Take) { w.loose.Clear(w.arms.left); piling = 0.5f; HandSound.Play(HandSound.Of.Tap, 0.3f, 0.7f); return; }
            if (p == HandRound.Phase.Ready) { onStump = true; HandSound.Play(HandSound.Of.Tap, 0.4f, 0.6f); return; }
            w.bits.Throw(HandBits.Sort.Chips, top + Vector3.up * 0.42f, Vector3.up * 1.8f, 0.8f, n > 0 ? 0.8f : sure ? 0.5f : 0.3f, 0.024f, 1f, heart, Dim(heart, 0.75f), low + 0.01f);
            if (n == 0) { crack = Mathf.Clamp01(Mathf.Max(crack + 0.1f, 0.3f + 0.7f * w.Part)); HandSound.Play(HandSound.Of.Wood, sure ? 0.6f : 0.5f, sure ? 1.05f : 0.97f); return; }
            HandSound.Play(HandSound.Of.Split, 0.65f); log.gameObject.SetActive(false); var r = Body.right; float yaw = Body.eulerAngles.y;
            for (int i = 0, k = Mathf.Clamp(w.Fell, 2, 6); i < k; i++)
            {
                float s = (i & 1) * 2 - 1;
                w.loose.Drop(half, top + Vector3.up * (0.22f + 0.02f * i) + r * (0.06f * s), Quaternion.Euler(0, yaw + (s > 0 ? 90f : -90f), 0), r * (s * Random.Range(0.8f, 1.5f)) + Vector3.up * Random.Range(0.6f, 1.2f) - Body.forward * Random.Range(0f, 0.5f), low + 0.08f, i < 2 ? 1f : 0.7f);
            }
            if (!Takes) clear = 0.8f;
        }

        public override void Frame(float dt)
        {
            float g = Mathf.MoveTowards(gap.localScale.y, crack * 0.3f, dt * 2f); gap.localScale = new Vector3(Mathf.Clamp01(g * 4f), g, 1f);
            if (clear > 0f && (clear -= dt) <= 0f) { w.loose.Clear(w.arms.left); piling = 0.5f; }
            if (piling > 0f && (piling -= dt) <= 0f && piled < stack.Length) { stack[piled++].gameObject.SetActive(true); HandSound.Play(HandSound.Of.Tap, 0.25f, 0.6f); }
        }

        public override void Keep() { Ready(w.stroke.live && (w.stroke.act == Act.PickUp || w.stroke.act == Act.SetLog)); }

        // Up from beside the stump, in the crook of the hand, and down onto it.
        public override Vector3 Along(Vector3 to, float t, float hit, float lasts) { return w.stroke.act == Act.SetLog && t < hit ? to - Body.right * (0.3f * (1f - t / hit)) + Vector3.up * (0.18f * Mathf.Sin(Mathf.PI * t / hit)) : to; }

        public override void Late()
        {
            if (!log.gameObject.activeSelf) return; var rest = Quaternion.Euler(0, 20f, 0);
            if (onStump || !w.stroke.live) { log.SetPositionAndRotation(top, rest); return; }
            float k = Mathf.Clamp01(w.stroke.t / Mathf.Max(0.01f, w.stroke.hit)); log.SetPositionAndRotation(Vector3.Lerp(w.arms.left.Grip - Vector3.up * 0.36f + Body.forward * 0.18f, top, k * k * k), Quaternion.Slerp(Body.rotation * Quaternion.Euler(0, 0, 70f), rest, k));
        }
    }

    /// <summary>Herbs: on the knees, part the leaves, loosen the root, cut, and into the basket.</summary>
    public class PatchScene : HandScene
    {
        Transform[] stalk; readonly Transform[] laid = new Transform[6]; float[] grown;
        /// <summary>Which herb it is (HandColours.cs), how many stand there and where each, and whether what is cut comes up again.</summary>
        protected virtual string Herb { get { return act; } }
        protected virtual int Many { get { return 4; } }
        protected virtual Vector3 Spread(int i) { float a = i * 1.9f; return new Vector3(Mathf.Sin(a) * 0.13f, 0f, Mathf.Cos(a) * 0.1f); }
        protected virtual bool Regrows { get { return true; } }
        /// <summary>How high over the floor they stand: the soil of a bed.</summary>
        protected virtual float Lift { get { return 0f; } }

        /// <summary>The six of a bed (Fields.cs), two rows of three.</summary>
        public const int InRow = 6;
        public static Vector3 RowSpot(int i) { return new Vector3((i % 3 - 1) * 0.3f, 0f, (i / 3 - 0.5f) * 0.22f); }
        static string[] Looks(string herb) { string[] c; return HandColours.Of.TryGetValue(herb, out c) ? c : new[] { "grass", "#7f9a4a", "#dcc071", "" }; }
        /// <summary>A bed's whole crop in one piece.</summary>
        public static Mesh Row(string herb) { return HandMesh.Get("row " + herb, h => { var c = Looks(herb); var heart = c[3].Length > 0 ? Ink(c[3], 0.4f) : Ink(c[2]); for (int i = 0; i < InRow; i++) { int n = h.Count; Plant(h, c[0], Ink(c[1]), Ink(c[2]), heart); h.Move(n, RowSpot(i), i * 77f, 1f); } }); }
        Vector3 ground; Transform basket, inHand; int now, pile; float carry = -1f, sway, bend; Color leaf, flower; bool wet;
        const float Carried = 0.5f;

        public override string Pose { get { return "Kneel"; } }
        public override HandRound Round() { return new HandRound(1, sec < 4f ? 0 : sec < 8f ? 1 : 2, true, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Part the leaves" : p == HandRound.Phase.Finish ? "Cut the stem" : wet ? "Free the stem" : "Loosen the root"; }

        static void Basket(HandMesh h)
        {
            var straw = Ink("#b99a62"); h.Turned(Vector3.zero, straw, 10, new Vector2(0, 0.005f), new Vector2(0.13f, 0f), new Vector2(0.17f, 0.15f), new Vector2(0.18f, 0.16f), new Vector2(0.165f, 0.15f), new Vector2(0.12f, 0.03f), new Vector2(0f, 0.03f));
            for (int i = 0; i < 8; i++) { float a = Mathf.PI * i / 8, b = Mathf.PI * (i + 1) / 8; h.Rod(new Vector3(Mathf.Cos(a) * 0.17f, 0.15f + Mathf.Sin(a) * 0.17f, 0), new Vector3(Mathf.Cos(b) * 0.17f, 0.15f + Mathf.Sin(b) * 0.17f, 0), 0.009f, 0.009f, Dim(straw, 0.85f)); }
        }
        public static Mesh BasketMesh { get { return HandMesh.Get("basket", Basket); } }

        static void Sickle(HandMesh h)
        {
            h.Rod(new Vector3(0, -0.07f, 0), new Vector3(0, 0.08f, 0), 0.014f, 0.016f, Ink(Haft)); var p = new Vector3(0, 0.08f, 0); const int N = 7;
            for (int i = 1; i <= N; i++)
            {
                float a = i * 0.36f, b = 0.012f * (1f - i / (float)N) + 0.001f, was = 0.012f * (1f - (i - 1) / (float)N) + 0.001f; var q = new Vector3(0, 0.1f + 0.11f * Mathf.Sin(a), 0.11f * (1f - Mathf.Cos(a)));
                var u = Vector3.Cross((q - p).normalized, Vector3.right); h.Quad(p - u * was, q - u * b, q + u * b, p + u * was, Ink(i % 2 == 0 ? Edge : Iron)); p = q;
            }
        }

        public override void Build()
        {
            var herb = Herb; var c = Looks(herb); stalk = new Transform[Many]; grown = new float[Many]; leaf = Ink(c[1]); flower = Ink(c[2]); bool shines = c[3].Length > 0;
            ground = From(0.68f, -0.04f, 0f); Vector3 f; bool molten; if (HandWork.Floor(ground, out f, 0.8f, 1.2f)) ground = f;
            float over = Waters.Over(ground, out molten); wet = !molten && over > ground.y && over < Body.position.y + 0.6f; if (wet) ground.y = over; else ground.y += Lift;
            var heart = shines ? Ink(c[3], 0.4f) : flower; var plant = HandMesh.Get("plant " + herb, h => Plant(h, c[0], leaf, flower, heart));
            for (int i = 0; i < stalk.Length; i++)
            {
                stalk[i] = w.Put("Stalk", plant); grown[i] = 1f; stalk[i].SetPositionAndRotation(ground + Body.rotation * Spread(i), Quaternion.Euler(0, i * 77f, 0)); if (shines) Glow(stalk[i], Ink(c[3]) * 0.8f);
            }
            basket = w.Put("Basket", BasketMesh); var at = From(0.4f, -0.46f, 0f); if (HandWork.Floor(at, out f, 0.8f, 1.2f)) at = f; basket.SetPositionAndRotation(at, Quaternion.Euler(0, Body.eulerAngles.y + 60f, 0));
            for (int i = 0; i < laid.Length; i++) { laid[i] = w.Put("Cut", plant, basket); laid[i].localPosition = new Vector3(0.05f * Mathf.Sin(i * 2f), 0.05f, 0.05f * Mathf.Cos(i * 2f)); laid[i].localScale = Vector3.one * 0.7f; laid[i].gameObject.SetActive(false); }
            inHand = w.Put("Cut stem", plant); inHand.gameObject.SetActive(false);
            var sickle = w.Put("Sickle", HandMesh.Get("sickle", Sickle)); w.arms.right.tool = sickle; w.toolLength = 0.19f; w.toolJut = 0.13f; InHand(sickle);
            HandSound.Ready(HandSound.Of.Rustle, HandSound.Of.Snip, HandSound.Of.Plop);
        }

        /// <summary>One plant, by its form in the kit's table, some 0.3 m high.</summary>
        static void Plant(HandMesh h, string form, Color leaf, Color flower, Color heart)
        {
            switch (form)
            {
                case "grass": case "vine":
                    for (int i = 0; i < 9; i++)
                    {
                        float a = i * 2.4f; h.Leaf(Vector3.zero, Vector3.up, new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * (0.35f + 0.08f * (i % 4)), 0.3f - 0.018f * i, 0.022f, leaf, flower);
                        if (i % 3 == 0) h.Lump(new Vector3(Mathf.Cos(a) * 0.05f, 0.26f - 0.02f * i, Mathf.Sin(a) * 0.05f), Vector3.one * 0.022f, heart, i);
                    }
                    return;
                case "lotus":
                    for (int i = 0; i < 7; i++) { float a = i * 0.9f; h.Tri(new Vector3(0, 0.01f, 0), new Vector3(Mathf.Cos(a + 0.45f) * 0.15f, 0.015f, Mathf.Sin(a + 0.45f) * 0.15f), new Vector3(Mathf.Cos(a - 0.45f) * 0.15f, 0.015f, Mathf.Sin(a - 0.45f) * 0.15f), leaf); }
                    h.Rod(new Vector3(0, -0.05f, 0), new Vector3(0, 0.1f, 0), 0.008f, 0.008f, leaf);
                    for (int k = 0; k < 2; k++) for (int i = 0; i < 7; i++) { float a = i * 0.9f + k * 0.45f; h.Leaf(new Vector3(0, 0.09f, 0), Vector3.up, new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * (1f - 0.5f * k), 0.1f, 0.045f, flower, Dim(flower, 0.9f), 3); }
                    h.Lump(new Vector3(0, 0.12f, 0), new Vector3(0.03f, 0.025f, 0.03f), heart, 3); return;
                case "shelf":
                    h.Rod(Vector3.zero, new Vector3(0, 0.14f, 0), 0.014f, 0.018f, Dim(leaf, 0.7f));
                    for (int i = 0; i < 3; i++) h.Turned(new Vector3(0.035f * (i - 1), 0.09f + 0.045f * i, 0.02f * (i & 1)), i == 1 ? flower : leaf, 9, new Vector2(0, 0f), new Vector2(0.075f - 0.01f * i, 0.012f), new Vector2(0.05f, 0.032f), new Vector2(0, 0.036f));
                    return;
                case "root": case "struck":
                    h.Rod(new Vector3(0, -0.06f, 0), new Vector3(0.02f, 0.1f, 0), 0.018f, 0.032f, leaf, flower).Rod(new Vector3(0.02f, 0.1f, 0), new Vector3(0.05f, 0.24f, 0.02f), 0.032f, 0.012f, leaf, flower);
                    h.Rod(new Vector3(0.02f, 0.11f, 0), new Vector3(-0.07f, 0.19f, 0.03f), 0.018f, 0.006f, leaf, flower).Lump(new Vector3(0.02f, 0.11f, 0.026f), new Vector3(0.02f, 0.09f, 0.02f), heart, 4); return;
                case "sapling":
                    h.Rod(Vector3.zero, new Vector3(0.01f, 0.28f, 0), 0.01f, 0.005f, leaf);
                    for (int i = 0; i < 9; i++) { float a = i * 2.2f; var p = new Vector3(Mathf.Cos(a) * 0.08f, 0.14f + 0.017f * i, Mathf.Sin(a) * 0.08f); h.Rod(new Vector3(0, p.y - 0.03f, 0), p, 0.004f, 0.002f, leaf).Lump(p, Vector3.one * 0.038f, i % 3 == 0 ? heart : flower, i); }
                    return;
                default: // a root with leaves, and a flower or berries over them
                    h.Rod(new Vector3(0, -0.04f, 0), new Vector3(0, 0.22f, 0), 0.008f, 0.005f, Dim(leaf, 0.85f));
                    for (int i = 0; i < 7; i++) { float a = i * 2.4f; h.Leaf(new Vector3(0, 0.03f + 0.018f * i, 0), Vector3.up, new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)), 0.13f - 0.008f * i, 0.04f, leaf, Dim(leaf, 1.15f), 3); }
                    for (int i = 0; i < 6; i++)
                    {
                        float a = i * 1.05f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a));
                        if (form == "ginseng" || form == "clover") h.Lump(d * 0.022f + Vector3.up * (0.23f + 0.008f * (i & 1)), Vector3.one * 0.02f, flower, i); else h.Leaf(new Vector3(0, 0.22f, 0), Vector3.up * 0.6f, d, 0.09f, 0.035f, flower, Dim(flower, 1.1f), 3);
                    }
                    h.Lump(new Vector3(0, 0.235f, 0), Vector3.one * 0.024f, heart, 9); return;
            }
        }

        Vector3 Foot { get { return stalk[now].position; } }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) return new HandWork.Stroke { act = Act.Part, left = true, to = Foot + Vector3.up * 0.14f - Body.right * 0.08f };
            return new HandWork.Stroke { act = w.Next == HandRound.Phase.Finish ? Act.CutHerb : Act.Loosen, tool = true, to = Foot + Vector3.up * 0.03f, point = (Body.forward * 0.75f - Body.right * 0.5f - Vector3.up * 0.15f).normalized, edge = -Body.right + Body.forward * 0.3f };
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            sway = 1f; float low = ground.y + 0.005f;
            if (p == HandRound.Phase.Ready) { bend = 1f; HandSound.Play(HandSound.Of.Rustle, 0.35f); return; }
            if (n == 0)
            {
                HandSound.Play(wet ? HandSound.Of.Plop : HandSound.Of.Rustle, 0.3f, 0.8f);
                if (wet) w.bits.Throw(HandBits.Sort.Rings, Foot, Vector3.up, 0f, 1f, 0.3f, 0.9f, Ink("#dfeef0"), Ink("#dfeef0"), low);
                else w.bits.Throw(HandBits.Sort.Chips, Foot, Vector3.up * 1.1f, 0.7f, sure ? 0.4f : 0.25f, 0.013f, 0.6f, Ink("#5a4632"), Ink("#7a624a"), low);
                return;
            }
            HandSound.Play(HandSound.Of.Snip, 0.5f, sure ? 1.08f : 1f); w.bits.Throw(HandBits.Sort.Chips, Foot + Vector3.up * 0.08f, Vector3.up * 0.9f, 0.8f, sure ? 0.35f : 0.2f, 0.014f, 0.9f, leaf, flower, low);
            stalk[now].localScale = Vector3.zero; grown[now] = 0f; inHand.gameObject.SetActive(true); carry = 0f; bend = 0f;
        }

        public override void Frame(float dt)
        {
            sway = Mathf.MoveTowards(sway, 0f, dt * 2f);
            for (int i = 0; i < stalk.Length; i++)
            {
                if (grown[i] < 1f && Regrows) { grown[i] = Mathf.Min(1f, grown[i] + dt / Mathf.Max(4f, sec * 1.5f)); stalk[i].localScale = Vector3.one * Mathf.SmoothStep(0f, 1f, grown[i]); }
                float part = i == now ? 0f : bend; stalk[i].rotation = Quaternion.Euler(sway * 9f * Mathf.Sin(Time.time * 17f + i) + part * 14f * Mathf.Sin(i * 2f), 0f, part * 18f * Mathf.Cos(i * 2f)) * Quaternion.Euler(0, i * 77f, 0);
            }
            if (carry < 0f) return; carry += dt / Carried; if (carry < 1f) return;
            carry = -1f; inHand.gameObject.SetActive(false); laid[pile].gameObject.SetActive(true); laid[pile].localRotation = Quaternion.Euler(Random.Range(-65f, -35f), Random.Range(0f, 360f), 0); pile = (pile + 1) % laid.Length; HandSound.Play(HandSound.Of.Rustle, 0.2f, 1.3f);
            int best = now; for (int i = 0; i < stalk.Length; i++) if (grown[i] > grown[best]) best = i; now = best; // the one longest left to grow
        }

        public override void Keep()
        {
            var hold = Foot + Vector3.up * 0.15f; var over = basket.position + Vector3.up * 0.24f; float k = carry < 0f ? 0f : Mathf.SmoothStep(0f, 1f, carry);
            w.restLeft = new HandWork.Rest { at = carry >= 0f ? Vector3.Lerp(hold, over, k) + Vector3.up * (0.12f * Mathf.Sin(k * Mathf.PI)) : bend > 0f ? hold : From(0.46f, -0.2f, 0.42f), much = 1f };
            w.restRight = new HandWork.Rest { at = From(0.44f, 0.2f, 0.42f), point = (Body.forward * 0.7f - Body.right * 0.35f + Vector3.up * 0.3f).normalized, edge = -Body.right, much = 1f };
        }

        public override void Late() { if (inHand.gameObject.activeSelf) inHand.SetPositionAndRotation(w.arms.left.Grip - Vector3.up * 0.12f, Quaternion.Euler(0, 40f, Mathf.Max(0f, carry) * 50f)); }
    }
}
