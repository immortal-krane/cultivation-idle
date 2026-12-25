// The other benches, each with a few plain movements of its own: a cauldron or a pan, a sheet, a disc or a jade on the table, a puppet to
// put together, dough in a bowl, sticks thrown on a star chart. Where the place has a range or a desk the work lies on it; where it has
// none, something to work on is brought along.
using UnityEngine;

namespace AscendantDao.Game
{
    public abstract class BenchScene : HandScene
    {
        /// <summary>The height of what stands before them to work on; a small table is put there if nothing does.</summary>
        protected Vector3 Table(float ahead, float least = 0.55f, float most = 1.15f)
        {
            brought = false;
            Vector3 f, p = From(ahead, 0f, 0f); if (HandWork.Floor(p, out f, 1.45f, 1f)) { float high = f.y - Body.position.y; if (high > least && high < most) return f; p = high < 0.4f ? f : p; }
            brought = true; var t = w.Put("Table", HandMesh.Get("bench table", h => { var c = Ink(Haft); h.Box(new Vector3(0, 0.71f, 0), new Vector3(0.9f, 0.045f, 0.5f), c); for (int i = 0; i < 4; i++) h.Rod(new Vector3(((i & 1) * 2 - 1) * 0.39f, 0, ((i >> 1) * 2 - 1) * 0.19f), new Vector3(((i & 1) * 2 - 1) * 0.37f, 0.7f, ((i >> 1) * 2 - 1) * 0.18f), 0.022f, 0.026f, Dim(c, 0.85f)); }));
            t.SetPositionAndRotation(p, Quaternion.Euler(0, Body.eulerAngles.y, 0)); return p + Vector3.up * 0.735f;
        }

        /// <summary>The table is the small one brought along (0.9 by 0.5).</summary>
        protected bool brought;
        /// <summary>Whether the table reaches this far aside of its middle, so that something may lie there.</summary>
        protected bool Reaches(Vector3 top, float right) { Vector3 f; return brought || HandWork.Floor(top + Body.right * right, out f, 0.3f, 0.3f) && Mathf.Abs(f.y - top.y) < 0.03f; }
        /// <summary>For the checks: what of the work cannot be seen past the one who does it; nothing when it can.</summary>
        public virtual string Lacks { get { return ""; } }
        /// <summary>It stands out beside whoever is at work, seen from behind them.</summary>
        protected bool Beside(Transform t) { return t != null && t.gameObject.activeInHierarchy && Mathf.Abs(Vector3.Dot(t.position - Body.position, Body.right)) > 0.24f; }

        protected Vector3 Ground(float ahead, float right) { Vector3 f, p = From(ahead, right, 0f); return HandWork.Floor(p, out f, 0.8f, 1.2f) ? f : p; }
        protected Quaternion Facing { get { return Quaternion.Euler(0, Body.eulerAngles.y, 0); } }

        /// <summary>Something finished, gone to the hand: how long ago, or less than nothing.</summary>
        protected float since = -1f;
        protected void Motes(Vector3 at, string hex, bool sure) { w.bits.Throw(HandBits.Sort.Light, at, Vector3.up * 0.45f, 1f, sure ? 0.7f : 0.45f, 0.013f, 1.1f, Hot(hex, 1.8f), Hot("#fff2d0", 1.6f), at.y - 1f); }
        protected void Smoke(Vector3 at) { w.bits.Throw(HandBits.Sort.Steam, at, Vector3.up * 0.6f, 0.4f, 0.6f, 0.13f, 2.2f, Ink("#3a3634"), Ink("#57504c"), at.y - 1f); HandSound.Play(HandSound.Of.Tap, 0.4f, 0.55f); }
        /// <summary>Both hands at rest over the work.</summary>
        protected void Over(Vector3 mid, float up, float wide) { var r = Body.right; w.restRight = new HandWork.Rest { at = mid + Vector3.up * up + r * wide, much = 1f }; w.restLeft = new HandWork.Rest { at = mid + Vector3.up * (up * 0.8f) - r * wide, much = 1f }; }
    }

    /// <summary>Pills in a cauldron over embers, and dishes in a pan on the range.</summary>
    public sealed class PotScene : BenchScene
    {
        bool Cooks { get { return site.look == "cuisine"; } }
        Vector3 mouth, fire; Transform lid, stew; readonly Transform[] done = new Transform[5]; float heat = 0.3f, open, stir; int count; Mesh bit; Color broth;
        public override HandRound Round() { return new HandRound(sec < 4f ? 1 : 2, sec < 4f ? 1 : sec < 8f ? 2 : 4, false, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? (Cooks ? "Put it in the pan" : "Add the herbs") : p == HandRound.Phase.Finish ? (Cooks ? "Dish it up" : "Lift the lid") : Cooks ? "Stir the pan" : "Fan the fire"; }

        public override void Build()
        {
            broth = Ink(Cooks ? "#b5713a" : "#4f7a5a"); bit = HandMesh.Get(Cooks ? "morsel" : "herb bit", h => h.Lump(Vector3.zero, new Vector3(0.035f, 0.02f, 0.03f), Ink(Cooks ? "#c98a5a" : "#6fa65a"), 3)); Transform pot;
            if (Cooks)
            {
                var top = Table(0.82f, 0.6f, 1.2f); fire = top - Vector3.up * 0.1f;
                pot = w.Put("Pan", HandMesh.Get("pan", h => h.Turned(Vector3.zero, Ink(Iron), 12, new Vector2(0, 0.005f), new Vector2(0.1f, 0f), new Vector2(0.2f, 0.075f), new Vector2(0.21f, 0.085f), new Vector2(0.19f, 0.08f), new Vector2(0.1f, 0.012f), new Vector2(0, 0.012f)).Rod(new Vector3(0.2f, 0.08f, 0), new Vector3(0.36f, 0.11f, 0), 0.012f, 0.012f, Ink(Haft)))); pot.SetPositionAndRotation(top, Facing * Quaternion.Euler(0, 150f, 0)); mouth = top + Vector3.up * 0.06f;
            }
            else
            {
                var foot = Ground(0.7f, 0f); pot = w.Put("Cauldron", HandMesh.Get("cauldron", h =>
                {
                    var c = Ink("#7d6a3e"); h.Turned(new Vector3(0, 0.34f, 0), c, 14, new Vector2(0, 0f), new Vector2(0.13f, 0.02f), new Vector2(0.23f, 0.13f), new Vector2(0.24f, 0.22f), new Vector2(0.2f, 0.3f), new Vector2(0.22f, 0.33f), new Vector2(0.185f, 0.33f), new Vector2(0.18f, 0.24f), new Vector2(0, 0.24f));
                    for (int i = 0; i < 3; i++) { float a = i * 2.094f + 0.5f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); h.Rod(d * 0.23f, d * 0.17f + Vector3.up * 0.42f, 0.022f, 0.034f, Dim(c, 0.85f)); } for (int i = 0; i < 2; i++) h.Rod(new Vector3(0.21f * (i * 2 - 1), 0.64f, 0), new Vector3(0.24f * (i * 2 - 1), 0.76f, 0), 0.018f, 0.018f, c);
                    h.Turned(Vector3.zero, Ink("#5a4a3c"), 10, new Vector2(0.21f, 0f), new Vector2(0.2f, 0.05f), new Vector2(0.15f, 0.05f), new Vector2(0, 0.03f));
                }));
                pot.SetPositionAndRotation(foot, Facing); mouth = foot + Vector3.up * 0.6f; fire = foot + Vector3.up * 0.1f;
                var coals = w.Put("Coals", HandMesh.Get("coals", h => { for (int i = 0; i < 11; i++) { float a = i * 2.4f; h.Lump(new Vector3(Mathf.Cos(a) * 0.012f * i, 0.07f, Mathf.Sin(a) * 0.012f * i), Vector3.one * 0.06f, Ink("#3a2420", 1f), i); } })); coals.position = foot; stew = coals;
                lid = w.Put("Lid", HandMesh.Get("lid", h => h.Turned(Vector3.zero, Ink("#8c7846"), 14, new Vector2(0.21f, 0), new Vector2(0.19f, 0.03f), new Vector2(0.06f, 0.075f), new Vector2(0, 0.08f)).Lump(new Vector3(0, 0.1f, 0), Vector3.one * 0.05f, Ink("#a08a50"), 2))); lid.position = foot + Vector3.up * 0.67f;
            }
            if (Cooks) { stew = w.Put("Food", HandMesh.Get("food", h => { for (int i = 0; i < 12; i++) { float a = i * 2.4f; h.Lump(new Vector3(Mathf.Cos(a) * 0.011f * i, 0.012f * (i & 1), Mathf.Sin(a) * 0.011f * i), new Vector3(0.05f, 0.03f, 0.045f), i % 3 == 0 ? Ink("#7aa05a") : i % 3 == 1 ? broth : Ink("#e4c890"), i); } }), pot); stew.localPosition = new Vector3(0, 0.02f, 0); stew.localScale = Vector3.zero; }
            for (int i = 0; i < done.Length; i++) { done[i] = w.Put("Made", Cooks ? HandMesh.Get("dish", h => h.Turned(Vector3.zero, Ink("#e8e4d8"), 10, new Vector2(0, 0), new Vector2(0.03f, 0), new Vector2(0.065f, 0.04f), new Vector2(0.058f, 0.038f), new Vector2(0, 0.03f)).Lump(new Vector3(0, 0.038f, 0), new Vector3(0.09f, 0.04f, 0.09f), broth, 6)) : HandMesh.Get("pill", h => h.Lump(Vector3.zero, Vector3.one * 0.035f, Ink("#d8b860", 0.6f), 9))); if (!Cooks) Glow(done[i], Hot("#ffd88a", 0.7f)); done[i].gameObject.SetActive(false); }
            var tool = Cooks ? w.Put("Ladle", HandMesh.Get("ladle", h => h.Rod(new Vector3(0, -0.1f, 0), new Vector3(0, 0.26f, 0), 0.009f, 0.008f, Ink(Haft)).Box(new Vector3(0, 0.3f, 0), new Vector3(0.065f, 0.09f, 0.01f), Ink(Haft))))
                : w.Put("Fan", HandMesh.Get("fan", h => { h.Rod(new Vector3(0, -0.07f, 0), new Vector3(0, 0.1f, 0), 0.009f, 0.007f, Ink(Haft)); for (int i = 0; i < 8; i++) { float a = -1.2f + i * 0.3f, b = a + 0.3f; h.Tri(new Vector3(0, 0.08f, 0), new Vector3(Mathf.Sin(a) * 0.16f, 0.1f + Mathf.Cos(a) * 0.2f, 0), new Vector3(Mathf.Sin(b) * 0.16f, 0.1f + Mathf.Cos(b) * 0.2f, 0), Ink(i % 2 == 0 ? Cord : "#b8a478")); } }));
            w.arms.right.tool = tool; w.toolLength = Cooks ? 0.32f : 0.2f; w.toolJut = 0f; InHand(tool); HandSound.Ready(HandSound.Of.Blow, HandSound.Of.Plop, HandSound.Of.Hiss, HandSound.Of.Chime, HandSound.Of.Tap);
        }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) return new HandWork.Stroke { act = Act.AddTo, left = true, to = mouth + Vector3.up * 0.27f };
            if (p == HandRound.Phase.Finish) return new HandWork.Stroke { act = Act.LiftLid, left = true, to = mouth + Vector3.up * 0.2f - Body.forward * 0.08f };
            return Cooks ? new HandWork.Stroke { act = Act.Stir, tool = true, to = mouth + Vector3.up * 0.02f, point = (Vector3.down + Body.forward * 0.45f).normalized } : new HandWork.Stroke { act = Act.Fan, tool = true, to = Vector3.Lerp(From(0.3f, 0.2f, 0.75f), fire, 0.2f), point = (fire - From(0.1f, 0.25f, 0.9f)).normalized, edge = Body.right };
        }

        // Round and round in the pan; to and fro before the fire.
        public override Vector3 Along(Vector3 to, float t, float hit, float lasts)
        {
            if (w.stroke.act == Act.Stir) { float a = t / lasts * 12.6f; return to + (Body.right * Mathf.Cos(a) + Body.forward * Mathf.Sin(a)) * 0.07f; }
            return w.stroke.act == Act.Fan ? to + Vector3.up * (Mathf.Sin(t / lasts * 18.8f) * 0.09f) : w.stroke.act == Act.LiftLid && t > hit ? to + Vector3.up * (0.22f * Mathf.Clamp01((t - hit) * 4f)) - Body.right * (0.25f * Mathf.Clamp01((t - hit) * 4f)) : to;
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready) { for (int i = 0; i < 3; i++) w.loose.Drop(bit, mouth + Vector3.up * 0.22f + Random.insideUnitSphere * 0.04f, Random.rotation, Random.insideUnitSphere * 0.25f, mouth.y - 0.04f, 1f); since = 0f; stir = Mathf.Min(1f, stir + 0.5f); HandSound.Play(HandSound.Of.Plop, 0.35f, 0.8f); if (Cooks) { HandSound.Play(HandSound.Of.Hiss, 0.18f, 1.2f); w.bits.Throw(HandBits.Sort.Steam, mouth, Vector3.up * 0.5f, 0.4f, 0.3f, 0.08f, 1.4f, Ink("#f0efe9"), Ink("#f0efe9"), mouth.y - 1f); } return; }
            if (n > 0)
            {
                open = 1f; count = Mathf.Clamp(w.Fell, 0, done.Length); stir = 0f; heat = 0.3f; if (count == 0) { Smoke(mouth); return; }
                w.bits.Throw(HandBits.Sort.Steam, mouth, Vector3.up * 0.8f, 0.45f, 0.6f, 0.13f, 2f, Ink("#f0efe9"), Ink("#e4e8dc"), mouth.y - 1f); if (!Cooks) Motes(mouth + Vector3.up * 0.2f, "#ffd88a", sure); HandSound.Play(Cooks ? HandSound.Of.Tap : HandSound.Of.Chime, 0.35f); return;
            }
            heat = Mathf.Min(1f, heat + 0.22f);
            if (Cooks) { HandSound.Play(HandSound.Of.Hiss, sure ? 0.25f : 0.18f, 1.3f); w.bits.Throw(HandBits.Sort.Steam, mouth, Vector3.up * 0.5f, 0.4f, sure ? 0.35f : 0.2f, 0.08f, 1.3f, Ink("#f0efe9"), Ink("#f0efe9"), mouth.y - 1f); }
            else { HandSound.Play(HandSound.Of.Blow, sure ? 0.4f : 0.3f, 1.2f); w.bits.Throw(HandBits.Sort.Embers, fire, Vector3.up * 0.8f, 0.6f, sure ? 0.6f : 0.35f, 0.011f, 1.2f, Hot("#ffb050", 2.4f), Hot("#ff6a20", 2f), fire.y - 1f); }
        }

        public override void Frame(float dt)
        {
            if (since >= 0f && (since += dt) > 0.35f) { since = -1f; w.loose.Clear(null); } heat = Mathf.MoveTowards(heat, 0.3f, dt * 0.06f);
            if (Cooks) stew.localScale = Vector3.one * Mathf.MoveTowards(stew.localScale.x, stir, dt * 3f); else Glow(stew, Hot("#ff5a14", 0.5f + 2.6f * heat));
            if (open > 0f) open -= dt / 1.7f; float up = open > 0f ? Mathf.Sin(Mathf.Clamp01(open * 1.15f) * Mathf.PI) : 0f;
            if (lid != null) { lid.position = mouth + Vector3.up * (0.07f + 0.26f * up) - Body.right * (0.2f * up); lid.rotation = Quaternion.Euler(0, 0, 0) * Quaternion.AngleAxis(35f * up, Body.forward); }
            float k = 1f - Mathf.Clamp01(open); // out of the pot and to the hand, one after another
            for (int i = 0; i < done.Length; i++)
            {
                bool on = open > 0f && i < count; if (done[i].gameObject.activeSelf != on) done[i].gameObject.SetActive(on); if (!on) continue; float q = Mathf.Clamp01(k * 1.5f - i * 0.1f), b = i * 1.26f + k * 2f;
                var high = mouth + Vector3.up * (0.1f + 0.34f * Mathf.Min(1f, q * 2f)) + new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b)) * 0.08f; done[i].position = Vector3.Lerp(high, w.arms.left.Grip, Mathf.SmoothStep(0f, 1f, q * 2f - 1f)); done[i].localScale = Vector3.one * (q < 0.95f ? Mathf.Min(1f, q * 6f) : 0.01f);
            }
        }

        public override void Keep() { Over(mouth, 0.36f, 0.2f); w.restRight.point = Cooks ? (Vector3.down + Body.forward * 0.4f).normalized : (Body.forward * 0.6f + Vector3.up * 0.5f).normalized; w.restRight.edge = Body.forward; }
    }

    /// <summary>A sheet, a disc or a jade on the table: laid out, worked over line by line, and closed with a seal or a touch.</summary>
    public abstract class TableScene : BenchScene
    {
        protected Vector3 top; protected Transform piece; readonly Transform[] lines = new Transform[6]; Transform seal; int shown; float gone = -1f, glow; bool whole; protected string light = "#8fe0c8";
        protected abstract Mesh Piece { get; } protected abstract Mesh Tool { get; } protected abstract float Long { get; }
        protected abstract void Mark(HandMesh h, int i, Color c); protected abstract Act Working { get; }
        protected abstract string LineInk { get; } protected virtual Mesh Seal { get { return null; } }
        protected virtual void Worked(Vector3 at, bool sure) { HandSound.Play(HandSound.Of.Rustle, sure ? 0.28f : 0.2f, 1.5f); }
        public override HandRound Round() { return new HandRound(1, sec < 4f ? 1 : sec < 8f ? 3 : 5, false, false, 0.4f); }

        public override void Build()
        {
            top = Table(0.58f); piece = w.Put("Piece", Piece); piece.SetPositionAndRotation(top, Facing); piece.gameObject.SetActive(false); var c = Ink(LineInk, 1f);
            for (int i = 0; i < lines.Length; i++) { int k = i; lines[i] = w.Put("Line", HandMesh.Get(GetType().Name + " line " + i, h => Mark(h, k, c)), piece); lines[i].gameObject.SetActive(false); }
            if (Seal != null) { seal = w.Put("Seal", Seal, piece); seal.gameObject.SetActive(false); }
            var tool = w.Put("Tool", Tool); w.arms.right.tool = tool; w.toolLength = Long; w.toolJut = 0f; InHand(tool); HandSound.Ready(HandSound.Of.Rustle, HandSound.Of.Tap, HandSound.Of.Chime, HandSound.Of.Rock);
        }

        void Fresh() { shown = 0; gone = -1f; whole = false; piece.gameObject.SetActive(true); piece.SetPositionAndRotation(top, Facing); piece.localScale = Vector3.one; foreach (var l in lines) l.gameObject.SetActive(false); if (seal != null) seal.gameObject.SetActive(false); }
        Vector3 At(int i) { float a = i * 2.2f; return top + Facing * new Vector3(Mathf.Cos(a) * 0.04f, 0.015f, Mathf.Sin(a) * 0.07f); }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) { Fresh(); return new HandWork.Stroke { act = Act.AddTo, left = true, to = top + Vector3.up * 0.05f - Body.forward * 0.05f }; }
            if (p == HandRound.Phase.Finish) return new HandWork.Stroke { act = Act.Press, left = true, to = top + Facing * new Vector3(0.02f, 0.035f, -0.06f) };
            return new HandWork.Stroke { act = Working, tool = true, to = At(shown), point = (Vector3.down * 1.4f + Body.forward * 0.35f - Body.right * 0.25f).normalized };
        }

        // The tip runs along the line as it is drawn.
        public override Vector3 Along(Vector3 to, float t, float hit, float lasts) { return w.stroke.tool ? to + Facing * new Vector3(Mathf.Sin(t * 13f) * 0.018f, 0f, 0.05f - 0.1f * Mathf.Clamp01(t / lasts)) : to; }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready) { HandSound.Play(HandSound.Of.Rustle, 0.3f); return; }
            if (n == 0) { Worked(At(shown), sure); if (shown < lines.Length) lines[shown++].gameObject.SetActive(true); glow = 1f; return; }
            whole = w.Fell > 0; gone = 0f; for (int i = 0; i < lines.Length; i++) lines[i].gameObject.SetActive(whole); if (seal != null) seal.gameObject.SetActive(whole); HandSound.Play(HandSound.Of.Tap, 0.4f);
            if (!whole) { Smoke(top + Vector3.up * 0.05f); return; }
            glow = 3f; Motes(top + Vector3.up * 0.08f, light, sure); HandSound.Play(HandSound.Of.Chime, 0.3f, 1.2f);
        }

        public override void Frame(float dt)
        {
            glow = Mathf.MoveTowards(glow, 0f, dt * 1.6f); foreach (var l in lines) if (l.gameObject.activeSelf) Glow(l, Hot(light, glow)); if (gone < 0f || !piece.gameObject.activeSelf) return; gone += dt; if (gone < 0.7f) return;
            float k = Mathf.SmoothStep(0f, 1f, (gone - 0.7f) / 0.5f); piece.position = Vector3.Lerp(top, From(0.28f, -0.22f, 0.95f), k) + Vector3.up * (0.12f * Mathf.Sin(k * Mathf.PI)); piece.localScale = Vector3.one * (1f - 0.75f * k); if (gone > 1.2f) piece.gameObject.SetActive(false);
        }

        public override void Late() { if (w.stroke.live && w.stroke.act == Act.AddTo) { float k = Mathf.Clamp01(w.stroke.t / Mathf.Max(0.01f, w.stroke.hit)); piece.position = Vector3.Lerp(w.arms.left.Grip, top, k * k); } else if (gone < 0f) piece.position = top; }
        public override void Keep() { Over(top, 0.2f, 0.17f); w.restRight.point = (Vector3.down + Body.forward * 0.3f - Body.right * 0.2f).normalized; w.restRight.edge = Body.forward; }

        protected static void Stroke(HandMesh h, Vector2 a, Vector2 b, float wide, float y, Color c) { Vector3 p = new Vector3(a.x, y, a.y), q = new Vector3(b.x, y, b.y), s = Vector3.Cross(Vector3.up, (q - p).normalized) * wide * 0.5f; h.Quad(p - s, q - s * 0.5f, q + s * 0.5f, p + s, c); }
    }

    /// <summary>Talismans: a yellow slip, red strokes, a seal.</summary>
    public sealed class PaperScene : TableScene
    {
        static readonly float[] Strokes = { -0.03f, 0.1f, 0.035f, 0.1f, 0f, 0.1f, 0f, 0.0f, -0.035f, 0.055f, 0.035f, 0.05f, -0.03f, 0.005f, 0.03f, -0.005f, -0.005f, 0f, -0.035f, -0.07f, 0.005f, -0.01f, 0.035f, -0.075f };
        bool Charm { get { return shape == "talisman"; } }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Lay out the paper" : p == HandRound.Phase.Finish ? (Charm ? "Press the seal" : "Press it flat") : Charm ? "Write a stroke" : "Work the brush"; }
        protected override Act Working { get { return Act.Write; } } protected override float Long { get { return 0.15f; } } protected override string LineInk { get { return "#b3261e"; } }
        protected override Mesh Piece { get { light = "#ff9a6a"; return HandMesh.Get("slip", h => h.Box(new Vector3(0, 0.002f, 0), new Vector3(0.12f, 0.003f, 0.28f), Ink("#e8cf7a"))); } }
        protected override Mesh Tool { get { return HandMesh.Get("brush", h => h.Rod(new Vector3(0, -0.1f, 0), new Vector3(0, 0.11f, 0), 0.006f, 0.006f, Ink("#7a3a2a")).Rod(new Vector3(0, 0.11f, 0), new Vector3(0, 0.15f, 0), 0.008f, 0.001f, Ink("#2a2224"))); } }
        protected override Mesh Seal { get { return HandMesh.Get("seal", h => h.Box(new Vector3(0, 0.0045f, -0.11f), new Vector3(0.034f, 0.001f, 0.034f), Ink("#a01c18"))); } }
        protected override void Mark(HandMesh h, int i, Color c) { Stroke(h, new Vector2(Strokes[i * 4], Strokes[i * 4 + 1]), new Vector2(Strokes[i * 4 + 2], Strokes[i * 4 + 3]), 0.011f, 0.0045f + 0.0002f * i, c); }
    }

    /// <summary>Arrays: a bronze disc, its lines, and the ring that closes them.</summary>
    public sealed class ArrayScene : TableScene
    {
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Set out the disc" : p == HandRound.Phase.Finish ? "Close the array" : "Draw a line"; }
        protected override Act Working { get { return Act.Write; } } protected override float Long { get { return 0.17f; } } protected override string LineInk { get { return "#e8dfb0"; } }
        protected override Mesh Piece { get { light = "#8fd8ff"; return HandMesh.Get("disc", h => { h.Turned(Vector3.zero, Ink("#8a7340"), 16, new Vector2(0, 0.0f), new Vector2(0.14f, 0f), new Vector2(0.145f, 0.012f), new Vector2(0.13f, 0.016f), new Vector2(0, 0.016f)); for (int i = 0; i < 8; i++) { float a = i * Mathf.PI / 4f; h.Lump(new Vector3(Mathf.Cos(a) * 0.12f, 0.019f, Mathf.Sin(a) * 0.12f), Vector3.one * 0.016f, Ink("#c9b27a"), i); } }); } }
        protected override Mesh Tool { get { return HandMesh.Get("stylus", h => h.Rod(new Vector3(0, -0.07f, 0), new Vector3(0, 0.12f, 0), 0.007f, 0.006f, Ink("#5f8f86")).Rod(new Vector3(0, 0.12f, 0), new Vector3(0, 0.17f, 0), 0.006f, 0.001f, Ink(Edge))); } }
        protected override Mesh Seal { get { return HandMesh.Get("array ring", h => { for (int i = 0; i < 24; i++) { float a = i * Mathf.PI / 12f, b = (i + 1) * Mathf.PI / 12f; Vector3 p = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)), q = new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b)), u = Vector3.up * 0.018f; h.Quad(p * 0.098f + u, p * 0.106f + u, q * 0.106f + u, q * 0.098f + u, Ink("#f0e6ba")); } }); } }
        protected override void Mark(HandMesh h, int i, Color c) { float a = i * Mathf.PI / 3f, b = a + Mathf.PI * 2f / 3f; Stroke(h, new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * 0.095f, new Vector2(Mathf.Cos(b), Mathf.Sin(b)) * 0.095f, 0.006f, 0.0175f + 0.0002f * i, c); }
        protected override void Worked(Vector3 at, bool sure) { HandSound.Play(HandSound.Of.Tap, sure ? 0.3f : 0.22f, 1.7f); }
    }

    /// <summary>Glyphs: a jade slip, cut line by line, that lights when it is whole.</summary>
    public sealed class GlyphScene : TableScene
    {
        static readonly float[] Cuts = { -0.03f, 0.07f, 0.03f, 0.07f, -0.03f, 0.07f, -0.03f, 0.01f, 0.03f, 0.07f, 0.03f, -0.02f, -0.03f, 0.01f, 0.012f, 0.01f, 0f, 0.04f, 0f, -0.07f, -0.028f, -0.04f, 0.03f, -0.065f };
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Set the jade" : p == HandRound.Phase.Finish ? "Wake the glyph" : "Cut a line"; }
        protected override Act Working { get { return Act.Carve; } } protected override float Long { get { return 0.15f; } } protected override string LineInk { get { return "#d8f0e2"; } }
        protected override Mesh Piece { get { return HandMesh.Get("jade", h => h.Box(new Vector3(0, 0.012f, 0), new Vector3(0.1f, 0.024f, 0.2f), Ink("#4f9a7c"), Quaternion.identity, 0.92f, 0.95f)); } }
        protected override Mesh Tool { get { return HandMesh.Get("burin", h => h.Rod(new Vector3(0, -0.05f, 0), new Vector3(0, 0.07f, 0), 0.012f, 0.009f, Ink(Haft)).Rod(new Vector3(0, 0.07f, 0), new Vector3(0, 0.15f, 0), 0.005f, 0.001f, Ink(Edge), Ink(Edge), 4)); } }
        protected override void Mark(HandMesh h, int i, Color c) { Stroke(h, new Vector2(Cuts[i * 4], Cuts[i * 4 + 1]), new Vector2(Cuts[i * 4 + 2], Cuts[i * 4 + 3]), 0.007f, 0.0252f + 0.0002f * i, c); }
        protected override void Worked(Vector3 at, bool sure) { HandSound.Play(HandSound.Of.Rock, sure ? 0.2f : 0.14f, 1.8f); w.bits.Throw(HandBits.Sort.Chips, at + Vector3.up * 0.02f, Vector3.up * 0.8f, 0.8f, sure ? 0.3f : 0.18f, 0.006f, 0.6f, Ink("#6fb898"), Ink("#4f9a7c"), top.y); }
    }

    /// <summary>Puppets: a body on the table, its limbs fitted one by one, its thread wound, and it stirs.</summary>
    public sealed class PuppetScene : BenchScene
    {
        static readonly Vector3[] Seats = { new Vector3(0.075f, 0.03f, 0.07f), new Vector3(-0.075f, 0.03f, 0.07f), new Vector3(0.035f, 0.03f, -0.1f), new Vector3(-0.035f, 0.03f, -0.1f), new Vector3(0, 0.035f, 0.145f) };
        Vector3 top; Transform body, propped; readonly Transform[] limb = new Transform[5], laid = new Transform[5]; int fitted; float alive = -1f, pulse;
        public override string Lacks { get { return Beside(propped) ? "" : "no puppet to be seen at the bench"; } }
        public override HandRound Round() { return new HandRound(1, sec < 4f ? 1 : sec < 8f ? 3 : 5, false, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Set out the body" : p == HandRound.Phase.Finish ? "Wind the thread" : fitted < limb.Length ? "Fit a joint" : "Try the joints"; }

        public override void Build()
        {
            top = Table(0.6f); var wood = Ink("#b08a5c"); body = w.Put("Puppet", HandMesh.Get("puppet body", h => h.Box(new Vector3(0, 0.03f, 0.01f), new Vector3(0.11f, 0.055f, 0.15f), wood).Box(new Vector3(0, 0.03f, -0.085f), new Vector3(0.1f, 0.05f, 0.05f), Dim(wood, 0.85f)).Lump(new Vector3(0, 0.062f, 0.03f), Vector3.one * 0.026f, Ink("#8fe0c8", 1f), 2)));
            for (int i = 0; i < limb.Length; i++) { bool head = i == 4; limb[i] = w.Put("Limb", head ? HandMesh.Get("puppet head", h => h.Box(Vector3.zero, new Vector3(0.07f, 0.065f, 0.075f), wood, Quaternion.identity, 0.85f, 0.85f).Lump(new Vector3(0.016f, 0.035f, 0.01f), Vector3.one * 0.012f, Ink(Dark), 1).Lump(new Vector3(-0.016f, 0.035f, 0.01f), Vector3.one * 0.012f, Ink(Dark), 2)) : HandMesh.Get(i < 2 ? "puppet arm" : "puppet leg", h => { float l = i < 2 ? 0.075f : 0.09f; h.Lump(Vector3.zero, Vector3.one * 0.032f, Ink(Iron), 4).Rod(Vector3.zero, new Vector3(0, 0, -l), 0.014f, 0.012f, wood).Lump(new Vector3(0, 0, -l), Vector3.one * 0.026f, Ink(Iron), 5).Rod(new Vector3(0, 0, -l), new Vector3(0, 0, -l * 1.9f), 0.012f, 0.015f, Dim(wood, 0.9f)); }), body); limb[i].localPosition = Seats[i]; }
            // To one side the parts that are still to be fitted, to the other one that is half made, sitting up: these are seen past whoever works.
            if (Reaches(top, -0.36f)) for (int i = 0; i < laid.Length; i++) { laid[i] = w.Put("Part", limb[i].GetComponent<MeshFilter>().sharedMesh); laid[i].SetPositionAndRotation(top + Facing * new Vector3(i == 4 ? -0.3f : -0.41f + 0.045f * i, i == 4 ? 0.035f : 0.018f, i == 4 ? -0.13f : 0.13f), Facing); }
            if (Reaches(top, 0.36f))
            {
                propped = w.Put("Half made", body.GetComponent<MeshFilter>().sharedMesh); propped.SetPositionAndRotation(top + Facing * new Vector3(0.34f, 0.17f, 0.06f), Facing * Quaternion.Euler(-78f, 14f, 0f)); propped.localScale = Vector3.one * 1.5f;
                foreach (int i in new[] { 0, 2, 3, 4 }) { var part = w.Put("Part", limb[i].GetComponent<MeshFilter>().sharedMesh, propped); part.localPosition = Seats[i]; if (i == 2 || i == 3) part.localRotation = Quaternion.Euler(80f, 0f, 0f); } // one arm is not on yet
            }
            var tool = w.Put("Mallet", HandMesh.Get("mallet", h => h.Rod(new Vector3(0, -0.08f, 0), new Vector3(0, 0.16f, 0), 0.009f, 0.009f, Ink(Haft)).Rod(new Vector3(0, 0.17f, -0.035f), new Vector3(0, 0.17f, 0.045f), 0.022f, 0.022f, Ink("#6b4a3c")))); w.arms.right.tool = tool; w.toolLength = 0.17f; w.toolJut = 0.045f; InHand(tool); body.gameObject.SetActive(false); HandSound.Ready(HandSound.Of.Tap, HandSound.Of.Reel, HandSound.Of.Chime);
        }

        void Fresh() { fitted = 0; alive = -1f; body.gameObject.SetActive(true); body.SetPositionAndRotation(top, Facing); body.localScale = Vector3.one; foreach (var l in limb) { l.gameObject.SetActive(false); l.localRotation = Quaternion.identity; } }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) { Fresh(); return new HandWork.Stroke { act = Act.AddTo, left = true, to = top + Vector3.up * 0.07f }; }
            if (p == HandRound.Phase.Finish) return new HandWork.Stroke { act = Act.Wind, left = true, to = top + Vector3.up * 0.09f };
            return new HandWork.Stroke { act = Act.Fit, tool = true, to = top + Facing * (Seats[Mathf.Min(fitted, 4)] + Vector3.up * 0.02f), point = (Body.forward - Vector3.up * 0.5f).normalized, edge = Vector3.down };
        }
        public override Vector3 Along(Vector3 to, float t, float hit, float lasts) { if (w.stroke.act != Act.Wind) return to; float a = t * 16f; return to + (Body.right * Mathf.Cos(a) + Vector3.up * Mathf.Sin(a)) * 0.035f; }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready) { HandSound.Play(HandSound.Of.Tap, 0.35f, 0.7f); return; }
            if (n == 0) { if (fitted < limb.Length) limb[fitted++].gameObject.SetActive(true); pulse = 0.6f; HandSound.Play(HandSound.Of.Tap, sure ? 0.45f : 0.35f, sure ? 1.1f : 1f); w.bits.Throw(HandBits.Sort.Chips, w.stroke.to, Vector3.up * 0.6f, 0.8f, sure ? 0.2f : 0.1f, 0.006f, 0.5f, Ink("#b08a5c"), Ink("#8a6a48"), top.y); return; }
            alive = 0f; HandSound.Play(HandSound.Of.Reel, 0.4f, 1.3f); foreach (var l in limb) l.gameObject.SetActive(true); if (w.Fell <= 0) { Smoke(top + Vector3.up * 0.1f); return; } pulse = 3f; Motes(top + Vector3.up * 0.12f, "#8fe0c8", sure); HandSound.Play(HandSound.Of.Chime, 0.28f);
        }

        public override void Frame(float dt)
        {
            for (int i = 0; i < laid.Length; i++) if (laid[i] != null && laid[i].gameObject.activeSelf != (i >= fitted || alive > 1.9f)) laid[i].gameObject.SetActive(i >= fitted || alive > 1.9f);
            pulse = Mathf.MoveTowards(pulse, 0.15f, dt * 1.5f); Glow(body, Hot("#8fe0c8", pulse)); if (alive < 0f || !body.gameObject.activeSelf) return; alive += dt; bool lives = w.Fell > 0; float k = Mathf.Clamp01(alive / 0.6f);
            // It sits up and moves its limbs, then is put away.
            if (lives) { body.rotation = Facing * Quaternion.Euler(-70f * Mathf.SmoothStep(0f, 1f, k), 0, 0); body.position = top + Vector3.up * (0.1f * k); for (int i = 0; i < 4; i++) limb[i].localRotation = Quaternion.Euler(Mathf.Sin(alive * 9f + i * 2f) * 28f * k, 0, 0); limb[4].localRotation = Quaternion.Euler(0, Mathf.Sin(alive * 6f) * 22f * k, 0); }
            if (alive > 1.5f) { float g = Mathf.Clamp01((alive - 1.5f) / 0.4f); body.localScale = Vector3.one * (1f - g); if (g >= 1f) body.gameObject.SetActive(false); }
        }
        public override void Late() { if (w.stroke.live && w.stroke.act == Act.AddTo) { float k = Mathf.Clamp01(w.stroke.t / Mathf.Max(0.01f, w.stroke.hit)); body.position = Vector3.Lerp(w.arms.left.Grip, top, k * k); } else if (alive < 0f) body.position = top; }
        public override void Keep() { Over(top, 0.22f, 0.19f); w.restRight.point = (Body.forward + Vector3.up * 0.6f - Body.right * 0.2f).normalized; w.restRight.edge = Body.forward; w.restLeft.at = top - Body.right * 0.12f + Vector3.up * 0.07f; }
    }

    /// <summary>Feed for the beasts, and bait for the hook: meal in a bowl, kneaded, and shaped.</summary>
    public sealed class BowlScene : BenchScene
    {
        Vector3 at; Transform dough; readonly Transform[] balls = new Transform[5]; float full, press, out_ = -1f; int count; Mesh grain; bool Bait { get { return site.kind == "fish"; } }
        Transform trough, feed; float filled = 0.35f;
        public override string Lacks { get { return Bait || trough != null && trough.gameObject.activeInHierarchy ? "" : "no trough to be seen at the yard"; } }
        public override string Pose { get { return "Kneel"; } }
        public override HandRound Round() { return new HandRound(sec < 4f ? 1 : 2, sec < 4f ? 1 : sec < 8f ? 2 : 4, false, false, 0.45f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? (Bait ? "Put in the bait" : "Tip in the meal") : p == HandRound.Phase.Finish ? (Bait ? "Roll it up" : "Shape the feed") : "Knead it"; }

        public override void Build()
        {
            at = Ground(0.74f, 0f); w.Put("Bowl", HandMesh.Get("bowl", h => h.Turned(Vector3.zero, Ink(Haft), 12, new Vector2(0, 0.004f), new Vector2(0.11f, 0f), new Vector2(0.2f, 0.11f), new Vector2(0.21f, 0.12f), new Vector2(0.185f, 0.11f), new Vector2(0.1f, 0.02f), new Vector2(0, 0.02f)))).position = at; at += Vector3.up * 0.05f;
            var c = Ink(Bait ? "#8a6248" : "#c2a25e"); dough = w.Put("Dough", HandMesh.Get(Bait ? "bait dough" : "feed dough", h => h.Lump(Vector3.zero, new Vector3(0.25f, 0.11f, 0.25f), c, 6))); dough.position = at + Vector3.up * 0.02f; dough.localScale = Vector3.zero; grain = HandMesh.Get(Bait ? "bait grain" : "feed grain", h => h.Lump(Vector3.zero, new Vector3(0.02f, 0.014f, 0.018f), c, 3));
            for (int i = 0; i < balls.Length; i++) { balls[i] = w.Put("Ball", HandMesh.Get(Bait ? "bait ball" : "feed ball", h => h.Lump(Vector3.zero, Vector3.one * (Bait ? 0.04f : 0.075f), c, 7))); balls[i].gameObject.SetActive(false); } HandSound.Ready(HandSound.Of.Rustle, HandSound.Of.Plop);
            if (!Bait) Trough();
        }

        /// <summary>The beasts' trough beyond the bowl, wide enough to be seen on both sides of whoever kneels there. What is made goes on top of what lies in it.</summary>
        void Trough()
        {
            Vector3 f = From(1.3f, 0f, 0f); if (!HandWork.Floor(f, out f, 0.8f, 1.2f) || Mathf.Abs(f.y - Body.position.y) > 0.3f) f = From(1.3f, 0f, 0f);
            trough = w.Put("Trough", HandMesh.Get("feed trough", h =>
            {
                Color wood = Ink("#7a5c3e"), dark = Ink("#5c452f"); const float W = 1.7f, D = 0.46f;
                h.Box(new Vector3(0, 0.14f, 0), new Vector3(W, 0.05f, D - 0.06f), dark);
                for (int i = 0; i < 2; i++)
                {
                    float s = i * 2 - 1; h.Box(new Vector3(0, 0.27f, s * D * 0.5f), new Vector3(W + 0.06f, 0.26f, 0.045f), wood); h.Box(new Vector3(s * W * 0.5f, 0.25f, 0), new Vector3(0.05f, 0.24f, D - 0.04f), dark);
                    h.Box(new Vector3(s * W * 0.34f, 0.06f, 0), new Vector3(0.1f, 0.12f, D + 0.12f), dark);
                }
            })); trough.SetPositionAndRotation(f, Facing);
            feed = w.Put("Feed", HandMesh.Get("feed in the trough", h => { for (int i = 0; i < 17; i++) h.Lump(new Vector3(-0.72f + 0.09f * i, 0.1f + 0.02f * (i * 7 % 3), 0.09f * (i * 5 % 3 - 1)), new Vector3(0.17f, 0.13f, 0.16f), Ink(i % 4 == 1 ? "#a98a4a" : "#c2a25e"), i); }), trough); Fill();
        }
        void Fill() { feed.localPosition = Vector3.up * (0.1f + 0.1f * filled); }

        public override HandWork.Stroke Do(HandRound.Phase p) { return new HandWork.Stroke { act = p == HandRound.Phase.Ready ? Act.AddLow : p == HandRound.Phase.Finish ? Act.Give : Act.Knead, left = p != HandRound.Phase.Work, to = at + Vector3.up * (p == HandRound.Phase.Ready ? 0.22f : 0.06f) }; }
        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready) { full = Mathf.Min(1f, full + 0.5f); since = 0f; for (int i = 0; i < 6; i++) w.loose.Drop(grain, at + Vector3.up * 0.18f + Random.insideUnitSphere * 0.05f, Random.rotation, Random.insideUnitSphere * 0.2f, at.y, 1f); HandSound.Play(HandSound.Of.Rustle, 0.35f, 0.9f); return; }
            if (n == 0) { press = 1f; HandSound.Play(HandSound.Of.Plop, sure ? 0.28f : 0.2f, 0.6f); return; }
            full = 0f; out_ = 0f; count = Mathf.Clamp(w.Fell, 0, balls.Length); if (feed != null && count > 0) { filled = Mathf.Min(1f, filled + 0.12f); Fill(); } HandSound.Play(HandSound.Of.Rustle, 0.35f, 1.2f); if (count == 0) Smoke(at);
        }
        public override void Frame(float dt)
        {
            if (since >= 0f && (since += dt) > 0.4f) { since = -1f; w.loose.Clear(null); } press = Mathf.MoveTowards(press, 0f, dt * 3f); float s = Mathf.MoveTowards(dough.localScale.x > 0f ? Mathf.Min(1f, dough.localScale.x) : 0f, full, dt * 3f); dough.localScale = new Vector3(s, s * (1f - 0.35f * press), s * (1f + 0.12f * press));
            if (out_ < 0f) return; out_ += dt; for (int i = 0; i < balls.Length; i++) { float k = Mathf.Clamp01((out_ - 0.08f * i) / 0.7f); bool on = i < count && k < 1f; if (balls[i].gameObject.activeSelf != on) balls[i].gameObject.SetActive(on); if (on) { balls[i].position = Vector3.Lerp(at + Vector3.up * 0.05f, w.arms.left.Grip, Mathf.SmoothStep(0f, 1f, k)) + Vector3.up * (0.14f * Mathf.Sin(k * Mathf.PI)) + Body.right * (0.04f * (i - 2)); balls[i].localScale = Vector3.one * Mathf.Min(1f, k * 5f); } } if (out_ > 1.4f) out_ = -1f;
        }
        // Both hands in it, pushing from the shoulders.
        public override void Keep() { bool kneads = w.stroke.live && w.stroke.act == Act.Knead; Over(at, kneads ? 0.07f : 0.17f, 0.1f); if (kneads) w.restLeft.at = at + Vector3.up * (0.06f + 0.05f * (1f - w.stroke.Near(false))) - Body.right * 0.06f; }
        public override Vector3 Along(Vector3 to, float t, float hit, float lasts) { return w.stroke.act == Act.Knead ? to + Body.right * 0.06f + Body.forward * (0.04f * Mathf.Sin(t / lasts * Mathf.PI * 2f)) : to; }
    }

    /// <summary>The stars: sticks thrown on a chart, read one by one, and the sign marked.</summary>
    public sealed class StarScene : BenchScene
    {
        Vector3 at; readonly Transform[] stick = new Transform[6], star = new Transform[7]; readonly Vector3[] lie = new Vector3[6]; readonly float[] turn = new float[6]; float thrown = -1f, glow; int read;
        public override string Pose { get { return "Kneel"; } }
        public override HandRound Round() { return new HandRound(1, sec < 4f ? 1 : sec < 8f ? 2 : 4, false, false, 0.55f); }
        public override string Word(HandRound.Phase p) { return p == HandRound.Phase.Ready ? "Throw the sticks" : p == HandRound.Phase.Finish ? "Mark the sign" : "Read a stick"; }
        static Vector3 Star(int i) { float a = i * 2.4f + 0.6f, r = 0.08f + 0.026f * i; return new Vector3(Mathf.Cos(a) * r * 1.3f, 0.012f, Mathf.Sin(a) * r); }

        public override void Build()
        {
            at = Ground(0.6f, 0f) + Vector3.up * 0.01f; var chart = w.Put("Chart", HandMesh.Get("chart", h => { var c = Ink("#2c3554"); h.Box(new Vector3(0, 0.003f, 0), new Vector3(0.74f, 0.006f, 0.5f), c).Box(new Vector3(0, 0.002f, 0), new Vector3(0.8f, 0.004f, 0.56f), Ink("#b59a5c")); for (int i = 0; i < 6; i++) { Vector3 a = Star(i), b = Star(i + 1), s = Vector3.Cross(Vector3.up, (b - a).normalized) * 0.002f; a.y = b.y = 0.0075f; h.Quad(a - s, b - s, b + s, a + s, Ink("#8f9ac0")); } })); chart.SetPositionAndRotation(at, Facing);
            for (int i = 0; i < star.Length; i++) { star[i] = w.Put("Star", HandMesh.Get("star", h => h.Lump(Vector3.zero, new Vector3(0.02f, 0.008f, 0.02f), Ink("#f0e8c8", 1f), 2)), chart); star[i].localPosition = Star(i); }
            for (int i = 0; i < stick.Length; i++) { stick[i] = w.Put("Stick", HandMesh.Get("stick", h => h.Box(Vector3.zero, new Vector3(0.016f, 0.006f, 0.19f), Ink("#d8bf86")).Box(new Vector3(0, 0.0032f, 0.075f), new Vector3(0.017f, 0.002f, 0.022f), Ink("#b3261e")))); stick[i].gameObject.SetActive(false); } HandSound.Ready(HandSound.Of.Tap, HandSound.Of.Chime);
        }

        public override HandWork.Stroke Do(HandRound.Phase p)
        {
            if (p == HandRound.Phase.Ready) { read = 0; thrown = -1f; return new HandWork.Stroke { act = Act.Throw, to = at + Vector3.up * 0.3f - Body.forward * 0.1f }; }
            return new HandWork.Stroke { act = Act.Read, to = p == HandRound.Phase.Finish ? at + Facing * Star(3) + Vector3.up * 0.03f : lie[read % stick.Length] + Vector3.up * 0.03f };
        }

        public override void Land(HandRound.Phase p, int n, bool sure)
        {
            if (p == HandRound.Phase.Ready) { thrown = 0f; for (int i = 0; i < stick.Length; i++) { lie[i] = at + Facing * new Vector3(-0.25f + 0.1f * i + Random.Range(-0.03f, 0.03f), 0.016f, Random.Range(-0.13f, 0.13f)); turn[i] = Random.Range(0f, 180f); } HandSound.Play(HandSound.Of.Tap, 0.35f, 1.4f); return; }
            if (n == 0) { read++; glow = sure ? 2f : 1.3f; HandSound.Play(HandSound.Of.Tap, 0.25f, 1.6f); return; }
            glow = 4f; read = star.Length; HandSound.Play(HandSound.Of.Chime, 0.35f, 0.8f); Motes(at + Vector3.up * 0.15f, "#c9d4ff", sure);
        }

        public override void Frame(float dt)
        {
            glow = Mathf.MoveTowards(glow, 0.35f, dt * 1.4f); for (int i = 0; i < star.Length; i++) Glow(star[i], Hot("#c9d4ff", i < read ? glow + 0.5f : 0.12f));
            bool fall = thrown >= 0f && thrown < 1f; if (thrown >= 0f) thrown += dt / 0.4f; for (int i = 0; i < stick.Length; i++) { bool on = thrown >= 0f; if (stick[i].gameObject.activeSelf != on) stick[i].gameObject.SetActive(on); if (!on) continue; float k = Mathf.Clamp01(thrown); stick[i].SetPositionAndRotation(Vector3.Lerp(at + Vector3.up * 0.28f, lie[i], k) + Vector3.up * (0.08f * Mathf.Sin(k * Mathf.PI)), Quaternion.Euler(fall ? (1f - k) * 400f : 0f, turn[i], 0)); }
            if (fall && thrown >= 1f) HandSound.Play(HandSound.Of.Tap, 0.4f, 1.1f);
        }
        public override void Keep() { Over(at, 0.24f, 0.2f); }
    }
}
