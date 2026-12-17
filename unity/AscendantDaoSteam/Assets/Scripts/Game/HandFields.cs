// The player's own beds (Fields.cs), on one's knees: what is ripe is cut stem by stem and laid in the basket; an empty bed is opened with a
// small hoe, the seed put in, and covered over. The engine has done it already when the hands begin (src/steam/placeFarm.ts), once for each time.
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>A raised bed of the player's own: two ridges of soil in a wooden frame.</summary>
    public static class FieldBed
    {
        /// <summary>How high the soil stands, and how far before its middle one kneels.</summary>
        public const float High = 0.11f, Reach = 0.68f;

        public static void Soil(HandMesh h)
        {
            Color wood = HandMesh.Ink("#6b5138"), dark = HandMesh.Ink("#57412d"), soil = HandMesh.Ink("#4f3b2a"), ridge = HandMesh.Ink("#5f4833"); const float W = 1.36f, D = 0.74f;
            h.Box(new Vector3(0, 0.04f, 0), new Vector3(W, 0.12f, D), soil);
            for (int i = 0; i < 2; i++) h.Box(new Vector3(0, 0.1f, (i - 0.5f) * 0.28f), new Vector3(W - 0.08f, 0.05f, 0.18f), ridge, Quaternion.identity, 0.98f, 0.45f);
            for (int i = 0; i < 2; i++) { float s = i * 2 - 1; h.Box(new Vector3(0, 0.05f, s * D * 0.5f), new Vector3(W + 0.08f, 0.17f, 0.045f), wood); h.Box(new Vector3(s * W * 0.5f, 0.05f, 0), new Vector3(0.045f, 0.16f, D), dark); }
            for (int i = 0; i < 4; i++) h.Rod(new Vector3(((i & 1) * 2 - 1) * (W * 0.5f + 0.01f), -0.1f, ((i >> 1) * 2 - 1) * (D * 0.5f + 0.01f)), new Vector3(((i & 1) * 2 - 1) * (W * 0.5f + 0.01f), 0.17f, ((i >> 1) * 2 - 1) * (D * 0.5f + 0.01f)), 0.032f, 0.028f, dark);
        }
    }

    /// <summary>Bringing a bed in: the herb patch's own movements, until every stem is cut.</summary>
    public sealed class ReapScene : PatchScene
    {
        protected override string Herb { get { return act.Split('|')[1]; } }
        protected override int Many { get { return InRow; } }
        protected override bool Regrows { get { return false; } }
        protected override float Lift { get { return FieldBed.High; } }
        protected override Vector3 Spread(int i) { return RowSpot(i); }
        bool Done { get { return w.LetGo > 0; } }
        public override bool Asks { get { return !Done; } }
        public override bool Free { get { return !Done; } }
        public override HandRound Round() { return new HandRound(1, InRow, true, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return Done ? "" : p == HandRound.Phase.Ready ? "Part the leaves" : "Cut the stem"; }
        public override HandWork.Stroke Do(HandRound.Phase p) { var s = base.Do(p); if (p != HandRound.Phase.Ready) s.act = Act.CutHerb; return s; }
        public override void Land(HandRound.Phase p, int n, bool sure) { base.Land(p, p == HandRound.Phase.Ready ? 0 : 1, sure); }
    }

    /// <summary>Sowing a bed.</summary>
    public sealed class SowScene : BenchScene
    {
        const int Holes = 3; Vector3 ground; readonly Transform[] hole = new Transform[Holes], hill = new Transform[Holes]; int open, sown; float covered = -1f; Mesh seed; Color earth, pale;
        bool Done { get { return w.LetGo > 0; } }
        public override string Pose { get { return "Kneel"; } }
        public override bool Asks { get { return !Done; } }
        public override bool Free { get { return !Done; } }
        public override HandRound Round() { return new HandRound(Holes, Holes, false, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return Done ? "" : p == HandRound.Phase.Ready ? "Open the soil" : p == HandRound.Phase.Finish ? "Cover it over" : "Put in the seed"; }
        Vector3 Spot(int i) { return ground + Body.right * (0.27f * (Mathf.Clamp(i, 0, Holes - 1) - 1)); }

        static void Hoe(HandMesh h)
        {
            h.Rod(new Vector3(0, -0.09f, 0), new Vector3(0, 0.24f, 0), 0.013f, 0.015f, Ink(Haft)).Rod(new Vector3(0, 0.23f, 0), new Vector3(0, 0.24f, 0.05f), 0.01f, 0.009f, Ink(Iron));
            h.Box(new Vector3(0, 0.225f, 0.09f), new Vector3(0.075f, 0.012f, 0.09f), Ink(Iron), Quaternion.Euler(12f, 0, 0)).Box(new Vector3(0, 0.215f, 0.137f), new Vector3(0.077f, 0.006f, 0.012f), Ink(Edge), Quaternion.Euler(12f, 0, 0));
        }

        public override void Build()
        {
            ground = Ground(FieldBed.Reach, 0f) + Vector3.up * (FieldBed.High + 0.015f); earth = Ink("#3b2b1e"); pale = Ink("#6f563d");
            for (int i = 0; i < Holes; i++)
            {
                hole[i] = w.Put("Hole", HandMesh.Get("seed hole", h => h.Lump(Vector3.zero, new Vector3(0.13f, 0.02f, 0.1f), Ink("#2c2017"), 5))); hole[i].position = Spot(i); hole[i].localScale = Vector3.zero;
                hill[i] = w.Put("Covered", HandMesh.Get("seed hill", h => h.Lump(Vector3.zero, new Vector3(0.17f, 0.05f, 0.13f), Ink("#5f4833"), 8))); hill[i].position = Spot(i); hill[i].localScale = Vector3.zero;
            }
            seed = HandMesh.Get("seed", h => h.Lump(Vector3.zero, new Vector3(0.014f, 0.01f, 0.012f), Ink("#e0cf9a"), 2));
            var hoe = w.Put("Hoe", HandMesh.Get("hand hoe", Hoe)); w.arms.right.tool = hoe; w.toolLength = 0.22f; w.toolJut = 0.13f; InHand(hoe); HandSound.Ready(HandSound.Of.Rustle, HandSound.Of.Plop, HandSound.Of.Tap);
        }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) return new HandWork.Stroke { act = Act.Loosen, tool = true, to = Spot(open) + Vector3.up * 0.01f, point = (Body.forward * 0.8f - Vector3.up * 0.25f).normalized, edge = Vector3.down };
            return new HandWork.Stroke { act = p == HandRound.Phase.Finish ? Act.PressLow : Act.AddLow, left = true, to = p == HandRound.Phase.Finish ? Spot(1) + Vector3.up * 0.04f : Spot(sown) + Vector3.up * 0.09f };
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready)
            {
                w.bits.Throw(HandBits.Sort.Chips, Spot(open) + Vector3.up * 0.02f, Vector3.up * 1f - Body.forward * 0.3f, 0.6f, sure ? 0.5f : 0.35f, 0.015f, 0.7f, earth, pale, ground.y - 0.01f);
                hole[Mathf.Min(open, Holes - 1)].localScale = Vector3.one; open++; HandSound.Play(HandSound.Of.Rustle, 0.4f, sure ? 0.75f : 0.7f); return;
            }
            if (n == 0) { var at = Spot(sown); for (int i = 0; i < 3; i++) w.loose.Drop(seed, at + Vector3.up * 0.07f + Random.insideUnitSphere * 0.02f, Random.rotation, Vector3.zero, at.y + 0.006f, 1f); sown++; HandSound.Play(HandSound.Of.Tap, 0.15f, sure ? 1.7f : 1.5f); return; }
            covered = 0f; w.loose.Clear(null); HandSound.Play(HandSound.Of.Plop, 0.3f, 0.55f); w.bits.Throw(HandBits.Sort.Chips, Spot(1), Vector3.up * 0.5f, 0.8f, 0.4f, 0.012f, 0.6f, earth, pale, ground.y - 0.01f);
        }

        public override void Frame(float dt)
        {
            if (covered < 0f || covered >= 1f) return; covered = Mathf.Min(1f, covered + dt * 3f);
            for (int i = 0; i < Holes; i++) { hole[i].localScale = Vector3.one * (1f - covered); hill[i].localScale = Vector3.one * covered; }
        }

        public override void Keep()
        {
            w.restLeft = new HandWork.Rest { at = From(0.46f, -0.17f, 0.4f), much = 1f };
            w.restRight = new HandWork.Rest { at = From(0.42f, 0.22f, 0.4f), point = (Body.forward * 0.75f + Vector3.up * 0.35f).normalized, edge = Vector3.down, much = 1f };
        }
    }
}
