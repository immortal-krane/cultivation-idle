// Hot iron: feed the fire till the billet glows, carry it to the anvil, beat it to its shape, and quench it. At the sect's own forge the
// fire and the anvil are the forge's, and they step from one to the other; anywhere else a small hearth and a block are brought along.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class ForgeScene : HandScene
    {
        HandSpots.Forge at; Transform billet, made, tongs; Mesh scrap; int feeds, fed; float heat, beaten, seen = -1f, tell, hop; Vector3 block; bool dipped, ready;
        enum Where { Fire, Anvil, Tub } Where now;
        const float Pinch = 0.46f; // from the hand to what the tongs hold

        public override HandRound Round() { feeds = sec < 4f ? 1 : sec < 9f ? 2 : 3; return new HandRound(feeds + 1, sec < 4f ? 1 : sec < 8f ? 2 : 4, false, false, 0.35f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? (fed < feeds ? "Feed the fire" : "Take it to the anvil") : p == HandRound.Phase.Finish ? "Quench it" : "Beat the iron"; }
        // The step between the fire and the anvil.
        public override bool Free { get { return hop < 0.3f; } }
        public override string Pose { get { return hop > 0.15f ? "Walk" : null; } }

        static string Form(string shape)
        {
            switch (shape)
            {
                case "robe": return "plate"; case "tool": return "head"; case "treasure": return "ring"; case "material": case "furniture": case "currency": case "": return "bar";
                case "jian": case "dao": case "qiang": case "sword": return "blade"; case "fist": return "plate";
                default: return "rod"; // a staff, a whip, a bow, a brush, a fan, strings: the iron of it is a banded rod
            }
        }

        static void Made(HandMesh h, string form)
        {
            Color i = Ink(Iron), e = Ink(Edge), g = Ink("#c9a24a"); i.a = e.a = g.a = 1f; // all of it can glow
            switch (form)
            {
                case "blade": h.Box(new Vector3(0, 0, -0.13f), new Vector3(0.03f, 0.016f, 0.09f), i).Box(new Vector3(0, 0, -0.08f), new Vector3(0.09f, 0.02f, 0.018f), g).Quad(new Vector3(-0.022f, 0, -0.07f), new Vector3(0, 0.007f, -0.07f), new Vector3(0, 0.005f, 0.3f), new Vector3(-0.017f, 0, 0.3f), e).Quad(new Vector3(0, 0.007f, -0.07f), new Vector3(0.022f, 0, -0.07f), new Vector3(0.017f, 0, 0.3f), new Vector3(0, 0.005f, 0.3f), i).Quad(new Vector3(0.022f, 0, -0.07f), new Vector3(0, -0.007f, -0.07f), new Vector3(0, -0.005f, 0.3f), new Vector3(0.017f, 0, 0.3f), e).Quad(new Vector3(0, -0.007f, -0.07f), new Vector3(-0.022f, 0, -0.07f), new Vector3(-0.017f, 0, 0.3f), new Vector3(0, -0.005f, 0.3f), i).Tri(new Vector3(-0.017f, 0, 0.3f), new Vector3(0, 0.005f, 0.3f), new Vector3(0, 0, 0.36f), e).Tri(new Vector3(0, 0.005f, 0.3f), new Vector3(0.017f, 0, 0.3f), new Vector3(0, 0, 0.36f), e); return;
                case "rod": h.Rod(new Vector3(0, 0, -0.17f), new Vector3(0, 0, 0.34f), 0.013f, 0.011f, i, e, 8); for (int k = 0; k < 4; k++) h.Rod(new Vector3(0, 0, -0.12f + 0.14f * k), new Vector3(0, 0, -0.095f + 0.14f * k), 0.018f, 0.018f, g, g, 8); return;
                case "plate": for (int k = 0; k < 4; k++) h.Box(new Vector3(0, 0.006f * (k & 1), -0.075f + 0.05f * k), new Vector3(0.15f - 0.012f * k, 0.012f, 0.058f), k % 2 == 0 ? i : e); h.Lump(new Vector3(0, 0.016f, 0), Vector3.one * 0.028f, g, 4); return;
                case "head": h.Box(Vector3.zero, new Vector3(0.06f, 0.06f, 0.15f), i).Box(new Vector3(0, 0, 0.085f), new Vector3(0.072f, 0.072f, 0.03f), e).Box(new Vector3(0, 0, -0.1f), new Vector3(0.06f, 0.05f, 0.06f), e, Quaternion.Euler(-90f, 0, 0), 1f, 0.15f); return;
                case "ring": for (int k = 0; k < 14; k++) { float a = k * Mathf.PI / 7f, b = (k + 1) * Mathf.PI / 7f; h.Rod(new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)) * 0.065f, new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b)) * 0.065f, 0.012f, 0.012f, k % 7 == 0 ? g : e, i, 5); } return;
                default: h.Box(Vector3.zero, new Vector3(0.075f, 0.036f, 0.17f), e, Quaternion.identity, 0.8f, 0.9f).Box(new Vector3(0, 0.021f, 0), new Vector3(0.03f, 0.008f, 0.07f), g); return;
            }
        }

        internal static void Hammer(HandMesh h) { h.Rod(new Vector3(0, -0.1f, 0), new Vector3(0, 0.34f, 0), 0.014f, 0.016f, Ink(Haft)).Box(new Vector3(0, 0.33f, 0.01f), new Vector3(0.055f, 0.055f, 0.14f), Ink(Iron)).Box(new Vector3(0, 0.33f, 0.085f), new Vector3(0.062f, 0.062f, 0.02f), Ink(Edge)); }
        static void Tongs(HandMesh h) { var i = Ink(Iron); foreach (float s in new[] { 1f, -1f }) h.Rod(new Vector3(0.022f * s, -0.12f, 0), new Vector3(0.004f * s, 0.26f, 0), 0.007f, 0.008f, i).Rod(new Vector3(0.004f * s, 0.26f, 0), new Vector3(-0.026f * s, 0.36f, 0), 0.008f, 0.008f, i).Rod(new Vector3(-0.026f * s, 0.36f, 0), new Vector3(-0.012f * s, Pinch, 0), 0.008f, 0.006f, i); }

        public override void Build()
        {
            if (site.look == "forging") at = HandSpots.ForgeOf(site);
            if (!at.real)
            {
                // No forge of the world's to use from here: a hearth, and a block with a small anvil on it.
                at.atFire = at.atAnvil = Body.position; Vector3 f; var hearth = From(0.72f, 0.62f, 0f); if (HandWork.Floor(hearth, out f, 0.8f, 1.2f)) hearth = f; var stump = From(0.82f, -0.12f, 0f); if (HandWork.Floor(stump, out f, 0.8f, 1.2f)) stump = f;
                var brought = w.Put("Hearth", HandMesh.Get("hearth", h => { var clay = Ink(Clay); h.Turned(Vector3.zero, clay, 9, new Vector2(0.26f, 0), new Vector2(0.22f, 0.1f), new Vector2(0.24f, 0.5f), new Vector2(0.3f, 0.66f), new Vector2(0.25f, 0.66f), new Vector2(0.2f, 0.54f), new Vector2(0, 0.54f)); for (int i = 0; i < 9; i++) h.Lump(new Vector3(Mathf.Cos(i * 2.4f) * 0.016f * i, 0.57f, Mathf.Sin(i * 2.4f) * 0.016f * i), Vector3.one * 0.085f, Ink("#3a2a24", 0.8f), i); })); brought.position = hearth; Glow(brought, Hot("#ff6a20", 1.6f));
                w.Put("Anvil", HandMesh.Get("anvil", h => h.Rod(Vector3.zero, new Vector3(0, 0.5f, 0), 0.2f, 0.19f, Ink(Haft), Ink("#c9a878"), 10).Box(new Vector3(0, 0.55f, 0), new Vector3(0.14f, 0.1f, 0.24f), Ink(Iron), Quaternion.identity, 0.7f, 0.8f).Box(new Vector3(0, 0.65f, 0), new Vector3(0.13f, 0.1f, 0.34f), Ink(Iron)).Rod(new Vector3(0, 0.66f, 0.17f), new Vector3(0, 0.685f, 0.36f), 0.045f, 0.008f, Ink(Iron), Ink(Edge), 6).Box(new Vector3(0, 0.702f, 0), new Vector3(0.12f, 0.008f, 0.33f), Ink(Edge)))).SetPositionAndRotation(stump, Quaternion.Euler(0, Body.eulerAngles.y + 90f, 0));
                at.mouth = hearth + Vector3.up * 0.64f; at.anvil = stump + Vector3.up * 0.706f; at.tub = From(0.3f, -0.6f, 0f); if (HandWork.Floor(at.tub, out f, 0.8f, 1.2f)) at.tub = f;
            }
            // On the near side of the anvil's face.
            block = at.anvil + Vector3.up * 0.02f;
            var tub = w.Put("Tub", HandMesh.Get("tub", h => { var wood = Ink(Haft); h.Turned(Vector3.zero, wood, 12, new Vector2(0, 0.01f), new Vector2(0.22f, 0), new Vector2(0.27f, 0.46f), new Vector2(0.24f, 0.46f), new Vector2(0.235f, 0.4f)).Turned(Vector3.zero, Ink("#2f4a52"), 12, new Vector2(0.24f, 0.4f), new Vector2(0, 0.4f)); foreach (float y in new[] { 0.1f, 0.36f }) h.Turned(Vector3.zero, Ink(Iron), 12, new Vector2(0.228f + 0.108f * y, y), new Vector2(0.233f + 0.108f * y, y + 0.03f)); })); tub.position = at.tub;
            var ore = Ink("#8c8a86", 1f); billet = w.Put("Billet", HandMesh.Get("billet", h => h.Box(Vector3.zero, Vector3.one, ore, Quaternion.identity, 0.94f, 0.94f))); var form = Form(shape);
            made = w.Put("Made", HandMesh.Get("made " + form, h => Made(h, form))); made.gameObject.SetActive(false); scrap = HandMesh.Get("scrap", h => h.Lump(Vector3.zero, new Vector3(0.07f, 0.035f, 0.05f), Ink(Dark), 8));
            tongs = w.Put("Tongs", HandMesh.Get("tongs", Tongs)); var hammer = w.Put("Hammer", HandMesh.Get("hammer", Hammer)); w.arms.left.tool = tongs; w.arms.right.tool = hammer; w.toolLength = 0.33f; w.toolJut = 0.095f; InHand(tongs, hammer, billet);
            Again(); HandSound.Ready(HandSound.Of.Ring, HandSound.Of.Hiss, HandSound.Of.Blow, HandSound.Of.Tap);
        }

        void Again() { fed = 0; heat = 0.12f; beaten = 0f; dipped = false; ready = false; now = Where.Fire; billet.gameObject.SetActive(true); billet.localScale = new Vector3(0.06f, 0.055f, 0.11f); }

        Vector3 Where_ { get { return now == Where.Fire ? at.mouth : now == Where.Anvil ? block : at.tub + Vector3.up * 0.5f; } }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (ready) Again();
            if (p == HandRound.Phase.Ready) { if (fed < feeds) return new HandWork.Stroke { act = Act.FeedFire, to = Vector3.Lerp(From(0.2f, 0.15f, 1.15f), at.mouth, 0.42f) + Vector3.up * 0.05f }; now = Where.Anvil; return new HandWork.Stroke { act = Act.TakeMetal, left = true, to = Grip(block) }; }
            if (p == HandRound.Phase.Finish) { now = Where.Tub; return new HandWork.Stroke { act = Act.Quench, left = true, to = Grip(at.tub + Vector3.up * 0.38f) }; }
            return new HandWork.Stroke { act = Act.Hammer, tool = true, to = block + Vector3.up * 0.03f + Random.insideUnitSphere * 0.015f, point = (Flat(block - w.arms.right.Shoulder) - Vector3.up * 0.28f).normalized, edge = Vector3.down };
        }

        static Vector3 Flat(Vector3 v) { v.y = 0f; return v.normalized; }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready)
            {
                if (fed < feeds) { fed++; heat = Mathf.Max(heat, 0.25f + 0.75f * fed / feeds); HandSound.Play(HandSound.Of.Blow, sure ? 0.6f : 0.45f); w.bits.Throw(HandBits.Sort.Embers, at.mouth, Vector3.up * 1.1f, 0.55f, sure ? 0.9f : 0.6f, 0.014f, 1.5f, Hot("#ffb050", 2.6f), Hot("#ff6a20", 2.2f), at.mouth.y - 1f); }
                else { fed++; HandSound.Play(HandSound.Of.Tap, 0.5f, 0.7f); }
                return;
            }
            if (n > 0)
            {
                HandSound.Play(HandSound.Of.Hiss, 0.55f); var top = at.tub + Vector3.up * 0.45f; w.bits.Throw(HandBits.Sort.Steam, top, Vector3.up * 0.75f, 0.4f, 0.7f, 0.16f, 2.2f, Ink("#f0efe9"), Ink("#dfe2e0"), top.y - 1f); w.bits.Throw(HandBits.Sort.Drops, top, Vector3.up * 1.4f, 0.6f, 0.3f, 0.012f, 0.6f, Ink("#b9ccd0"), Ink("#b9ccd0"), at.tub.y);
                dipped = true; billet.gameObject.SetActive(false); seen = 0f; tell = w.Fell; return;
            }
            heat = Mathf.Max(0.35f, heat - 0.05f); beaten = Mathf.Min(1f, beaten + (1f - beaten) * 0.34f); HandSound.Play(HandSound.Of.Ring, sure ? 0.5f : 0.4f, sure ? 1.04f : 0.98f);
            w.bits.Throw(HandBits.Sort.Sparks, block + Vector3.up * 0.04f, Vector3.up * 1.5f + Body.forward * 0.5f, 0.95f, sure ? 0.9f : 0.5f, 0.012f, sure ? 0.7f : 0.5f, Hot("#ffd07a", 3f), Hot("#ff8a30", 2.4f), at.atAnvil.y);
        }

        /// <summary>Where the left hand is when the tongs hold the piece here.</summary>
        Vector3 Grip(Vector3 piece) { return piece - Along(piece) * Pinch; }
        Vector3 Along(Vector3 piece) { var s = w.arms.left.Shoulder - Vector3.up * 0.25f; return (piece - s).normalized; }

        public override void Frame(float dt)
        {
            // Round to what is worked at, and the step across to it.
            var stand = now == Where.Fire ? at.atFire : at.atAnvil; var gap = stand - Body.position; gap.y = 0f; hop = gap.magnitude; var to = Where_ - Body.position; to.y = 0f; var face = hop > 0.15f ? gap : to;
            var turn = face.sqrMagnitude > 0.01f ? Quaternion.RotateTowards(Body.rotation, Quaternion.LookRotation(face), 420f * dt) : Body.rotation;
            if (hop > 0.02f) { var p = Vector3.MoveTowards(Body.position, new Vector3(stand.x, Body.position.y, stand.z), 2.2f * dt); Vector3 f; if (HandWork.Floor(p, out f, 0.6f, 0.9f)) p.y = f.y + 0.03f; w.Walker.Teleport(p, turn.eulerAngles.y); } else Body.rotation = turn;
            if (now == Where.Fire && fed > 0) heat = Mathf.MoveTowards(heat, 1f, dt * 0.05f);
            if (dipped) { seen += dt; if (seen > 0.55f && !ready) { ready = true; made.gameObject.SetActive(tell > 0); if (tell <= 0f) { HandSound.Play(HandSound.Of.Tap, 0.5f, 0.6f); for (int i = 0; i < 3; i++) w.loose.Drop(scrap, at.tub + Vector3.up * 0.5f, Random.rotation, Random.insideUnitSphere + Vector3.up, at.tub.y + 0.03f, 1f); } } }
            if (made.gameObject.activeSelf && (seen > 2.6f || !dipped)) made.gameObject.SetActive(false);
            if (dipped && seen > 1.5f) { now = Where.Fire; if (seen > 1.9f && w.Next == HandRound.Phase.Ready && !made.gameObject.activeSelf) Again(); }
            var size = Vector3.Lerp(new Vector3(0.06f, 0.055f, 0.11f), new Vector3(0.052f, 0.018f, 0.3f), beaten); billet.localScale = Vector3.Lerp(billet.localScale, size, 1f - Mathf.Exp(-18f * dt));
            Glow(billet, Hot("#ff5a14", 0.1f + 3.4f * heat * heat)); if (made.gameObject.activeSelf) Glow(made, Hot("#ff5a14", Mathf.Max(0f, 0.5f - seen)));
        }

        public override void Keep()
        {
            var piece = now == Where.Fire ? at.mouth : now == Where.Anvil ? block : at.tub + Vector3.up * (dipped ? 0.72f : 0.5f); if (hop > 0.5f) piece = From(0.75f, -0.1f, 0.95f);
            var way = Along(piece); w.restLeft = new HandWork.Rest { at = piece - way * Pinch, point = way, edge = Body.up, much = 1f };
            w.restRight = new HandWork.Rest { at = From(0.3f, 0.3f, 1.02f), point = (Body.forward * 0.6f + Vector3.up * 0.7f).normalized, edge = Body.forward, much = 0.9f };
        }

        public override bool LeftStays { get { return true; } }
        public override void Late()
        {
            var end = tongs.position + tongs.up * Pinch; var lie = Quaternion.LookRotation(tongs.up, tongs.forward); if (billet.gameObject.activeSelf) billet.SetPositionAndRotation(end, lie);
            if (made.gameObject.activeSelf) made.SetPositionAndRotation(end, lie);
        }
    }
}
