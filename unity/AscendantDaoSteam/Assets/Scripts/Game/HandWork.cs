// The work itself, done with the hands where one stands: strike the seam, cut the stem, throw the line, beat the iron. Acts.cs brings
// them to the place and tells this what the engine says of it; this takes the presses, moves the body, the tool and what comes loose, and
// says what the next press does.
//
// The engine works at its own pace and is never told of a press. It says how many batches it has finished (places.ts, handsAt); what it has
// given and the hands have not let fall yet is owed, and the next stroke that can finish lets it fall. So nothing falls that is not
// in the ring already, nobody gains or loses by their timing, and one who does nothing has exactly what they would have had.
// Each kind of work is a HandScene (HandScenes.cs, HandBenches.cs); the order of strokes is HandRound.cs.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(60)] // after the walker and the camera have moved
    public sealed class HandWork : MonoBehaviour
    {
        /// <summary>One movement of one hand: what it goes to, and how the tool lies when it gets there.</summary>
        public struct Stroke
        {
            public Act act; public bool left, tool; public Vector3 to, point, edge;
            internal float t, hit, lasts; internal bool live, landed, own;
            /// <summary>How near the hand is to it, 0 to 1.</summary>
            internal float Near(bool swung)
            {
                if (!live || own) return 0f; float after = Mathf.SmoothStep(1f, 0f, Mathf.InverseLerp(hit + (swung ? 0.1f : 0.06f), lasts, t));
                return t <= hit ? Mathf.SmoothStep(0f, 1f, Mathf.InverseLerp(swung ? hit - 0.15f : 0f, hit, t)) : after;
            }
        }

        /// <summary>Where a hand is kept between strokes.</summary>
        public struct Rest { public Vector3 at, point, edge; public float much; }

        Rig rig; Walker walker; Sites.Site site; HandScene scene; HandRound round; HandLine line;
        public readonly HandArms arms = new HandArms();
        public HandBits bits; public HandLoose loose;
        public Transform Root { get; private set; }
        public Stroke stroke; public Rest restRight, restLeft;
        /// <summary>The tool in the right hand: how long from the grip to its head, and how far its edge juts out.</summary>
        public float toolLength, toolJut;
        bool late; float holding; JsonValue told; string act = ""; int made, given; float sec = 1f, done, seen, ease, away, strokes;
        readonly Dictionary<string, int> had = new Dictionary<string, int>();
        static readonly Dictionary<string, int> left = new Dictionary<string, int>();

        /// <summary>What the next press does, or empty; what has been let fall so far, as the engine words it.</summary>
        public string Word { get; private set; }
        public string Got { get; private set; }
        public bool On { get { return site != null && scene != null; } }
        /// <summary>For the checks: strokes that have landed, batches let go and still owed, and whether the hands go on by themselves.</summary>
        public int Landed { get; private set; }
        public int LetGo { get { return given; } }
        public int Owed { get { return Mathf.Max(0, made - given); } }
        public bool ByItself { get { return line != null ? line.ByItself : round != null && round.ByItself; } }
        public HandScene Scene { get { return scene; } }
        public HandLine Line { get { return line; } }
        public Walker Walker { get { return walker; } }
        public Rig Rig { get { return rig; } }
        /// <summary>How far on the engine's batch is, 0 to 1.</summary>
        public float Part { get { return Mathf.Clamp01((done + Time.time - seen) / Mathf.Max(0.1f, sec)); } }
        public float Sec { get { return sec; } }

        public void Begin(Rig r, Sites.Site s)
        {
            End(); rig = r; walker = r.walker; site = s; Word = ""; Got = ""; act = ""; told = null; ease = away = 0f; Landed = 0; stroke = default(Stroke);
        }

        /// <summary>Laid down: the tools are put away. What was owed and not let fall is in the ring all the same.</summary>
        public void End()
        {
            if (site != null && act.Length > 0) left[site.id + "|" + act] = given;
            Drop(); site = null; if (walker != null) { walker.handsFull = false; walker = null; }
        }

        void Drop()
        {
            if (scene != null) scene.Over(); scene = null; round = null; line = null; stroke = default(Stroke); restRight = restLeft = default(Rest); toolLength = toolJut = 0f;
            arms.right.tool = arms.left.tool = null; arms.right.weight = arms.left.weight = 0f; if (Root != null) Destroy(Root.gameObject); Root = null; if (loose != null) loose.Clear(null); had.Clear();
        }

        void OnDestroy() { Drop(); if (bits != null) bits.Forget(); HandMesh.Forget(); }

        /// <summary>What the engine says of the place now. Costs nothing until it says something new.</summary>
        public void Told(JsonValue place)
        {
            if (site == null || place == null || ReferenceEquals(place, told)) return; told = place;
            var h = place["hand"]; if (h == null || h.Kind != JsonKind.Object) return;
            var now = h["act"].AsString(); sec = (float)h["sec"].Number; done = (float)h["done"].Number; made = (int)h["made"].Number; seen = Time.time;
            if (now != act)
            {
                if (act.Length > 0) left[site.id + "|" + act] = given;
                Drop(); act = now; scene = HandScene.For(site, act); if (scene == null) return;
                if (bits == null) { bits = new HandBits(); } if (loose == null) loose = new HandLoose(transform);
                Root = new GameObject("Hand work").transform; scene.w = this; scene.site = site; scene.act = act; scene.shape = h["shape"].AsString() ?? ""; scene.sec = sec;
                int was; given = left.TryGetValue(site.id + "|" + act, out was) ? Mathf.Min(was, made) : 0; Got = given > 0 ? place["got"].AsString() ?? "" : "";
                foreach (var x in h["got"].Items) if (given > 0) had[x["id"].AsString()] = (int)x["n"].Number;
                if (scene.OnLine) line = new HandLine(); else round = scene.Round();
                arms.Wear(walker); scene.Build();
            }
        }

        /// <summary>The player means to walk off, or has moved: the hands wait, the tool hangs.</summary>
        public bool Away { get { return away > 0f; } }

        bool Pressed { get { var c = rig.controls; return c != null && c.World.enabled && (c.Interact.WasPressedThisFrame() || c.Strike.WasPressedThisFrame()); } }
        bool Held { get { var c = rig.controls; return c != null && c.World.enabled && (c.Interact.IsPressed() || c.Strike.IsPressed()); } }

        /// <summary>Called by Acts each frame at work. `moves`: the player is walking.</summary>
        public void Work(bool moves)
        {
            if (!On) return; float dt = Time.deltaTime; arms.Wear(walker); walker.handsFull = true;
            away = moves ? 0.25f : away - dt; // not by how fast the body goes: the smith steps between the fire and the anvil
            if (Away) { walker.pose = null; stroke.live = false; ease = Mathf.MoveTowards(ease, 0f, dt * 6f); scene.Shown(ease > 0.01f); loose.Move(dt); return; }
            ease = Mathf.MoveTowards(ease, 1f, dt * 3f); scene.Shown(true); walker.pose = scene.Pose;
            bool alone = Settings.WorkByItself;
            if (line != null)
            {
                line.alone = alone; var was = line.Now; int gives = line.Step(dt, Pressed, Held, Owed, sec); if (gives > 0) Release(gives, line.Sure);
                if (stroke.live && (stroke.t += dt) >= stroke.lasts) stroke.live = false;
                scene.Line(was, dt); Word = scene.Word(HandRound.Phase.Work);
            }
            else
            {
                round.alone = alone;
                if (stroke.live)
                {
                    stroke.t += dt;
                    if (!stroke.landed && stroke.t >= stroke.hit)
                    {
                        stroke.landed = true; var p = round.Now; int n = round.Landed(Owed); if (n > 0) p = HandRound.Phase.Finish; Landed++; if (n > 0) Release(n, round.Sure); scene.Land(p, n, round.Sure);
                    }
                    if (stroke.t >= stroke.lasts) stroke.live = false;
                }
                bool ask = Pressed || late; late = ask && !scene.Free; holding = Held ? holding + dt : 0f;
                if (ease > 0.6f && scene.Free && round.Step(dt, ask, Owed, holding > 0.4f))
                {
                    var p = round.Begin(Owed); stroke = scene.Do(p); Motions.Begin(walker.figure, stroke.act, out stroke.hit, out stroke.lasts, out stroke.own); stroke.t = 0f; stroke.live = true; stroke.landed = false; round.Began(stroke.lasts);
                }
                Word = scene.Word(round.Next(Owed));
            }
            scene.Frame(dt); loose.Move(dt);
        }

        /// <summary>A movement the line asks for: only the owner's clip moves the body for it; without one the arms already do.</summary>
        public void Perform(Act act) { stroke = new Stroke { act = act }; if (!Motions.Own(walker.figure, act)) return; Motions.Begin(walker.figure, act, out stroke.hit, out stroke.lasts, out stroke.own); stroke.live = true; }
        public bool Performing { get { return stroke.live && stroke.own; } }
        public HandRound.Phase Next { get { return round != null ? round.Next(Owed) : HandRound.Phase.Work; } }
        public bool Asks { get { return On && scene.Asks && !Away; } }

        // ------------------------------------------------------------ what the engine gave

        /// <summary>What came of the batches let go now: each thing, how many. Only for what is seen; it is in the ring already.</summary>
        public readonly List<KeyValuePair<string, int>> fallen = new List<KeyValuePair<string, int>>();
        public int Fell { get; private set; }

        void Release(int n, bool sure)
        {
            given += n; fallen.Clear(); Fell = 0; Got = told["got"].AsString() ?? ""; var h = told["hand"]; if (h == null || h.Kind != JsonKind.Object) return;
            foreach (var x in h["got"].Items) { var id = x["id"].AsString(); int now = (int)x["n"].Number, was; had.TryGetValue(id, out was); if (now > was) { fallen.Add(new KeyValuePair<string, int>(id, now - was)); Fell += now - was; } had[id] = now; }
        }

        // ------------------------------------------------------------ the hands

        void LateUpdate()
        {
            if (!On) { if (bits != null) bits.Draw(0); return; }
            arms.Wear(walker); if (!Away) scene.Keep();
            bool swung = !stroke.own && stroke.live && Motions.Table[stroke.act].until != null; float near = stroke.Near(swung);
            Set(arms.right, restRight, stroke.left ? 0f : near, swung); Set(arms.left, restLeft, stroke.left ? near : 0f, swung && !scene.LeftStays);
            arms.Place(); scene.Late(); bits.Draw(0);
        }

        void Set(HandArms.Arm a, Rest rest, float near, bool swung)
        {
            float much = rest.much * ease; if (swung || stroke.live && stroke.own) much = 0f; near *= ease; Vector3 to = stroke.to, point = stroke.point, edge = stroke.edge;
            if (near > 0f && stroke.tool)
            {
                if (point == Vector3.zero) point = (to - a.Shoulder).normalized; if (edge == Vector3.zero) edge = walker.transform.forward * 0.6f + Vector3.down;
                edge = Vector3.ProjectOnPlane(edge, point).normalized; to -= point * toolLength + edge * toolJut;
            }
            if (near > 0f) to = scene.Along(to, stroke.t, stroke.hit, stroke.lasts);
            a.weight = Mathf.Max(much, near); a.goal = much > 0f ? Vector3.Lerp(rest.at, to, near) : to;
            a.aim = stroke.tool && near > 0f || rest.point != Vector3.zero ? a.weight : 0f;
            if (!stroke.tool || near <= 0f) { point = rest.point; edge = rest.edge; } else if (rest.point != Vector3.zero && much > 0f) { point = Vector3.Slerp(rest.point, point, near); edge = Vector3.Slerp(rest.edge, edge, near); }
            a.point = point == Vector3.zero ? Vector3.up : point; a.edge = edge == Vector3.zero ? walker.transform.forward : edge;
        }

        /// <summary>The next stroke's word as the prompt has it, and the hand that does it, are the scene's. This one is for tools.</summary>
        public Transform Put(string name, Mesh mesh, Transform under = null)
        {
            var go = new GameObject(name); go.transform.SetParent(under != null ? under : Root, false); go.AddComponent<MeshFilter>().sharedMesh = mesh; go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; return go.transform;
        }

        // ------------------------------------------------------------ the place

        static readonly RaycastHit[] hits = new RaycastHit[12];
        static readonly Collider[] inside = new Collider[12];

        /// <summary>The floor under a point, whoever stands there, or false where there is none within reach.</summary>
        public static bool Floor(Vector3 p, out Vector3 floor, float above = 1.2f, float below = 2.5f)
        {
            floor = p; float best = float.MaxValue; int n = Physics.RaycastNonAlloc(p + Vector3.up * above, Vector3.down, hits, above + below, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) { if (hits[i].collider is CharacterController || hits[i].distance >= best) continue; best = hits[i].distance; floor = hits[i].point; }
            return best < float.MaxValue;
        }

        /// <summary>Whether a body has room to stand there.</summary>
        public static bool Room(Vector3 floor)
        {
            int n = Physics.OverlapCapsuleNonAlloc(floor + Vector3.up * 0.55f, floor + Vector3.up * 1.45f, 0.24f, inside, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (!(inside[i] is CharacterController)) return false; return true;
        }
    }

    /// <summary>Things that have come loose: they fall, lie there, and go to a hand. Fourteen at the most.</summary>
    public sealed class HandLoose
    {
        struct One { public Transform t; public MeshFilter mesh; public Vector3 v, spin, from; public float low, age, scale; public int state; public HandArms.Arm to; }
        readonly One[] all = new One[14]; int next;
        /// <summary>How many lie there.</summary>
        public int Lying { get { int n = 0; foreach (var o in all) if (o.state == 1 || o.state == 2) n++; return n; } }

        public HandLoose(Transform under)
        {
            for (int i = 0; i < all.Length; i++)
            {
                var go = new GameObject("Loose " + i); go.transform.SetParent(under, false); all[i].mesh = go.AddComponent<MeshFilter>(); go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; all[i].t = go.transform; go.SetActive(false);
            }
        }

        public void Drop(Mesh mesh, Vector3 at, Quaternion turn, Vector3 v, float low, float scale)
        {
            int i = next; next = (next + 1) % all.Length; var o = all[i]; o.mesh.sharedMesh = mesh; o.t.SetPositionAndRotation(at, turn); o.t.localScale = Vector3.one * scale; o.v = v; o.low = low; o.scale = scale; o.age = 0f; o.state = 1;
            o.spin = UnityEngine.Random.insideUnitSphere * 420f; o.t.gameObject.SetActive(true); all[i] = o;
        }

        /// <summary>All that lies there goes to this hand and is put away. Null: it is gone at once.</summary>
        public void Clear(HandArms.Arm to)
        {
            for (int i = 0; i < all.Length; i++)
            {
                if (all[i].state == 0) continue; if (to == null) { all[i].state = 0; if (all[i].t != null) all[i].t.gameObject.SetActive(false); continue; }
                if (all[i].state == 3) continue; all[i].state = 3; all[i].to = to; all[i].from = all[i].t.position; all[i].age = -0.04f * i;
            }
        }

        public void Move(float dt)
        {
            for (int i = 0; i < all.Length; i++)
            {
                if (all[i].state == 0) continue; var o = all[i]; o.age += dt;
                if (o.state == 1)
                {
                    o.v.y -= 9.8f * dt; var p = o.t.position + o.v * dt; o.t.Rotate(o.spin * dt, Space.World);
                    if (p.y < o.low && o.v.y < 0f) { p.y = o.low; o.v = new Vector3(o.v.x * 0.45f, -o.v.y * 0.28f, o.v.z * 0.45f); o.spin *= 0.4f; if (o.v.y < 0.35f) o.state = 2; }
                    o.t.position = p;
                }
                else if (o.state == 3)
                {
                    float k = Mathf.Clamp01(o.age / 0.28f); k = k * k * (3f - 2f * k); o.t.position = Vector3.Lerp(o.from, o.to.Grip, k) + Vector3.up * (0.12f * Mathf.Sin(k * Mathf.PI)); o.t.localScale = Vector3.one * (o.scale * (1f - 0.45f * k));
                    if (k >= 1f) { o.state = 0; o.t.gameObject.SetActive(false); }
                }
                else if (o.age > 12f) { o.t.localScale = Vector3.one * (o.scale * Mathf.Clamp01(13f - o.age)); if (o.age > 13f) { o.state = 0; o.t.gameObject.SetActive(false); } }
                all[i] = o;
            }
        }
    }

    /// <summary>One kind of work: its tools, its strokes, and what is seen and heard of each.</summary>
    public abstract class HandScene
    {
        public HandWork w; public Sites.Site site; public string act, shape; public float sec;

        public virtual bool OnLine { get { return false; } }
        public virtual HandRound Round() { return new HandRound(1, sec < 5f ? 1 : 2, false, false, 0.4f); }
        /// <summary>What the body does between strokes.</summary>
        public virtual string Pose { get { return null; } }
        public abstract void Build();
        /// <summary>What the key does next, as the prompt says it.</summary>
        public abstract string Word(HandRound.Phase p);
        public virtual HandWork.Stroke Do(HandRound.Phase p) { return default(HandWork.Stroke); }
        /// <summary>The stroke has landed. `n`: batches let go by it.</summary>
        public virtual void Land(HandRound.Phase p, int n, bool sure) { }
        public virtual void Line(HandLine.Stage was, float dt) { }
        public virtual void Frame(float dt) { }
        /// <summary>Where the hands are kept between strokes (w.restRight, w.restLeft).</summary>
        public virtual void Keep() { }
        /// <summary>After the hands are where they are to be.</summary>
        public virtual void Late() { }
        /// <summary>The way of a hand to its goal and back, where it is not straight.</summary>
        public virtual Vector3 Along(Vector3 to, float t, float hit, float lasts) { return to; }
        public virtual void Over() { }

        /// <summary>Whether the key does anything now. While one only waits, it does not.</summary>
        public virtual bool Asks { get { return true; } }
        /// <summary>The body stands where the next stroke is done from. A press before that waits for it.</summary>
        public virtual bool Free { get { return true; } }

        float knelt = -1f;
        /// <summary>Down on a knee for what lies on the ground, until the owner's own clip for it does that; it takes a moment to get there.</summary>
        protected string Stoop(bool down)
        {
            down &= !Motions.Own(w.Walker.figure, Act.PickUp); if (!down) { knelt = -1f; return null; }
            if (knelt < 0f) knelt = Time.time; return "Kneel";
        }
        protected bool Down { get { return knelt < 0f || Time.time - knelt > 0.95f; } }
        /// <summary>The left hand keeps its place while the right one swings.</summary>
        public virtual bool LeftStays { get { return false; } }

        Transform[] held; bool shown = true;
        /// <summary>What is in the hands, which is not there while they walk.</summary>
        protected void InHand(params Transform[] all) { held = all; }
        public void Shown(bool on) { if (on == shown || held == null) return; shown = on; foreach (var t in held) if (t != null) t.gameObject.SetActive(on); }

        protected Transform Body { get { return w.Walker.transform; } }
        /// <summary>A place from where they stand: ahead, to the right, up.</summary>
        protected Vector3 From(float ahead, float right, float up) { var b = Body; return b.position + b.forward * ahead + b.right * right + Vector3.up * up; }
        protected static Color Ink(string hex, float light = 0f) { return HandMesh.Ink(hex, light); }
        protected static readonly Color None = new Color(0, 0, 0, 0);
        protected static Color Dim(Color c, float by) { return new Color(c.r * by, c.g * by, c.b * by, c.a); }
        /// <summary>A light of this colour, as bright as `much`.</summary>
        protected static Color Hot(string hex, float much) { var c = HandMesh.Ink(hex); return new Color(c.r * much, c.g * much, c.b * much, 1f); }
        static MaterialPropertyBlock one;
        protected static void Glow(Transform t, Color c) { if (one == null) one = new MaterialPropertyBlock(); one.SetColor(HandMesh.Glow, c); t.GetComponent<MeshRenderer>().SetPropertyBlock(one); }

        /// <summary>A long tool held across the body in both hands, the left one free when it has something else to do.</summary>
        protected void Ready(bool leftBusy)
        {
            var b = Body; w.restRight = new HandWork.Rest { at = From(0.28f, 0.17f, 1.06f), point = (b.up * 0.78f + b.forward * 0.33f - b.right * 0.43f).normalized, edge = b.forward, much = 0.95f };
            w.restLeft = new HandWork.Rest { at = w.restRight.at + w.restRight.point * 0.3f, much = leftBusy ? 0f : 0.9f };
        }

        /// <summary>Wood, iron and string, as every tool here has them.</summary>
        protected const string Haft = "#8a6a48", Iron = "#6f757c", Edge = "#b9c0c4", Cord = "#c9b58e", Dark = "#3c3a3c", Clay = "#8c6650", Paper = "#efe4c4";

        public static HandScene For(Sites.Site s, string act)
        {
            switch (s.kind) { case "ore": return new SeamScene(); case "wood": return new TrunkScene(); case "herb": return new PatchScene(); case "fish": return act.StartsWith("fish_bait_") ? (HandScene)new BowlScene() : new WaterScene(); }
            switch (s.look)
            {
                case "forging": return new ForgeScene(); case "alchemy": case "cuisine": return new PotScene(); case "talismans": return new PaperScene(); case "formations": return new ArrayScene();
                case "enchanting": return new GlyphScene(); case "puppetry": return new PuppetScene(); case "beastTaming": return new BowlScene(); case "divination": return new StarScene(); case "farming": return act.StartsWith("reap") ? (HandScene)new ReapScene() : new SowScene();
            }
            return null;
        }
    }
}
