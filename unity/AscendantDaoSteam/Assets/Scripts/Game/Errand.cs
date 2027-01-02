// What the cultivator has in hand out in the world: something somebody asked for that is done with the feet and the hands, and not
// on a page. The engine says what is carried, which marks are open and how long is left (src/steam/tasks/run.ts); this lights the
// marks, puts the thing in their hands, says at the edge of the screen what is asked and which way it lies, and tells the engine
// when a mark is reached or the thing is spoilt. Nothing is decided here, and nothing is kept: the engine is asked again each time.
//
// Where the marks are is the land's own (School.cs). The posts of the staff hall, which are struck and walked on, are HallPosts.cs. What
// spoils a thing done at one of the new places is in Errand.Slips.cs, and the shapes of what is carried are in Held.cs.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(62)] // after the walker has moved, and after the hands at work (HandWork, 60)
    public sealed partial class Errand : MonoBehaviour
    {
        public static Errand Here { get; private set; }
        /// <summary>The whole id of the task that is being done now, or "".</summary>
        internal static string InHand { get { return Here != null ? Here.id ?? "" : ""; } }
        public SaveKeeper keeper;

        // ---- what the engine says of it
        string id = "", title = "", asks = "", holding = ""; int did, of; float ends = -1f; readonly List<string> open = new List<string>();
        public string Id { get { return id; } }
        public string Holding { get { return holding; } }
        public IReadOnlyList<string> Open { get { return open; } }
        public int Did { get { return did; } }

        Rig rig; Walker walker; Hud hud; float poll, taken, telling = -9f; bool said;
        internal bool Up { get { return posts.Up; } }
        internal Walker Walker { get { return walker; } }
        internal Rig Rig { get { return rig; } }
        EngineHost Engine { get { return keeper.Engine; } }
        readonly HallPosts posts = new HallPosts();

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; Let(); Rings(); Lay(); }

        /// <summary>The line at the foot of the screen is this one's.</summary>
        public static bool Says { get { return Here != null && (Here.said || Here.posts.Busy) || Rides.Says || OwnBoat.Says || Flute.Out; } }
        /// <summary>The posts are being struck or walked on, or are about to be. Before the first of them their own page can still be opened, to put it down or take up another.</summary>
        public static bool AtPosts { get { return Here != null && HallPosts.Asked(Here) && (Here.did > 0 || Here.said || Here.posts.Busy); } }
        /// <summary>Something was just pressed that may have changed what is in hand: ask at once.</summary>
        public static void Soon() { if (Here != null) Here.poll = 0f; School.Soon(); Own.Soon(); }

        bool Afoot { get { return !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying && walker.riding == null && (Underground.Now == null || School.Below(spot)); } }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        // ------------------------------------------------------------ asking and telling

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; hud = keeper.Hud; } walker.burden = Burdened(walker.transform.position);
            if (!keeper.Living || !Engine.Hands) { if (id.Length > 0) Take(null); Quiet(); Written(); Rings(); return; }
            if (Time.unscaledTime >= poll) { poll = Time.unscaledTime + (id.Length > 0 ? 0.7f : 2f); Engine.InHand(Take); }
            if (id.Length == 0) { Quiet(); Written(); Rings(); return; }
            var you = walker.transform.position;
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + (Course ? 0.06f : 0.2f); Look(you); } // one may be past a mark of a course in less than that
            Rings();
            if (posts.Busy && (rig.Holding || !walker.enabled || Hunts.Here != null && Hunts.Here.Threatened)) posts.Break(this);
            if (hud.MenuOpen || Stories.Speaking || Hunts.Here != null && Hunts.Here.Threatened) { HoldHand(!hud.MenuOpen && !Stories.Speaking); if (hud.MenuOpen && Folk.Here != null && Folk.Here.PageOpen && Folk.Here.Speaker != null) spoke = did > 0; /* their own bag is nobody spoken to */ if (job != null && !hud.MenuOpen) Let(); posts.Rest(this); Quiet(); Written(); return; }
            if (ByHand) Hands(you); else if (!posts.Tick(this)) { Reach(you); if (spot != null) Slipping(you); else Carry(); }
            Prompt(); Written();
        }

        void Take(JsonValue v)
        {
            string was = id, now = v == null ? "" : Hunts.S(v, "id"), did_ = id + did + string.Join(",", open);
            id = now; title = Hunts.S(v, "title"); asks = Hunts.S(v, "says"); holding = Hunts.S(v, "holding"); Spoils(v); Clocks(v); did = (int)Hunts.F(v, "did"); of = (int)Hunts.F(v, "of");
            open.Clear(); if (v != null) foreach (var m in v["left"].Items) open.Add(m.AsString());
            float left = v == null ? -1f : Hunts.F(v, "seconds"); ends = left < 0f ? -1f : Time.unscaledTime + left;
            bool same = did_ == id + did + string.Join(",", open);
            if (!same) { look = 0f; stood = false; near = goal = null; marks.Clear(); }
            if (id != was) { taken = Time.unscaledTime; last = null; Fresh(); refused.Clear(); StopHand(); began = null; Let(); posts.Down(this); if (id.Length > 0 && walker != null && walker.Drawn) walker.ToggleSword(); }
            Opens(v); if (heldBack.Length == 0) return;
            // What the engine said to a mark is told now that it is known whether it counted. A thing not yet to be done is said once, not for as long as they stand there.
            if (!same || slip || refused.Add(toldOf)) hud.Toast(heldBack, Reading(heldBack)); heldBack = "";
        }
        string heldBack = "", toldOf = ""; readonly HashSet<string> refused = new HashSet<string>();
        static float Reading(string s) { return Mathf.Clamp(2.5f + s.Length * 0.055f, 4f, 18f); }

        /// <summary>A mark reached, or the word for what ended it. One at a time: the next is not known until this one is answered.</summary>
        internal bool Tell(string word) { return Tell(word, false); }
        bool Tell(string word, bool slips)
        {
            if (id.Length == 0 || Time.unscaledTime < telling + 4f) return false; telling = Time.unscaledTime; toldOf = word;
            Engine.Reply("task", id + "@" + School.Hour, "did:" + word, v =>
            {
                heldBack = Hunts.S(v, "toast"); string said = heldBack; if (heldBack.IndexOf("spirit stone", StringComparison.Ordinal) >= 0) SoundBook.Play("act.coins");
                string of = id; Engine.InHand(now => { telling = -9f; slip = slips; Take(now); slip = false; School.Did(of, word, slips || word == "left", id != of || !open.Contains(word)); if (!slips && id != of) NameEcho.Told(of, word); if (!slips && word != "left" && walker != null && (id != of || !open.Contains(word))) StirredWater.Answers(of, word, walker.transform.position); After(word, said, slips); if (!slips && id.Length == 0 && walker != null) Crowd.Thank(walker.transform.position); }); // until it is known what is open next, nothing more is told
            });
            return true;
        }
        internal bool Telling { get { return Time.unscaledTime < telling + 4f; } }

        /// <summary>The next part of it is on a page, and they stand where the last was done: that page's id.</summary>
        internal static bool PageHere(Vector3 you, out string page)
        {
            var h = Here; page = null; if (h == null || h.id.Length == 0 || h.of > 0 || h.last == null || Flat(h.last.at, you) > 6f || School.Away(h.last)) return false;
            page = h.id + "@" + School.Hour; return true;
        }

        // ------------------------------------------------------------ the marks

        School.Mark near, goal, last; float look, retry; string tried = ""; bool stood; readonly List<School.Mark> marks = new List<School.Mark>();
        internal School.Mark Goal { get { return goal; } }

        void Look(Vector3 you)
        {
            marks.Clear(); near = goal = null; float best = float.MaxValue; if (spot == null) AtLast(); // taken up in another land, or in a save: the place is known only now
            foreach (var o in open)
            {
                var m = School.MarkOf(id, o); if (m == null) continue; marks.Add(m); float d = Flat(m.at, you); if (d < best) { best = d; goal = m; }
                Vector3 on; if (d < 60f && m.inside.Length == 0 && Underground.Now == null && (m.floor ? Hung(m, out on) : School.Level(m.at, 0f, out on))) m.at = on;
            }
            if (goal != null && best <= goal.reach && !School.Away(goal) && AtHeight(goal, you)) near = goal; else { refused.Clear(); tried = ""; notYet = false; }
            if (spot != null && !ByHand) Baits(you, near != null ? best : float.MaxValue);
        }

        /// <summary>What is done at a mark that asks for more than coming to it, or null: the words for it, how long, and how they hold themselves.</summary>
        sealed class Job { public string mark, word, pose; public HandSound.Of? sound; public float lasts, t, till = -1f; public bool wrong; }
        Job job;
        Job Work(string mark)
        {
            if (spot != null) return WorkAt(mark); // the words below are the hall's own
            if (holding == "broom" && mark != "middle") return new Job { mark = mark, word = "Sweep here", lasts = 2.8f, sound = HandSound.Of.Rustle };
            if (holding == "yoke") return did == 0 ? new Job { mark = mark, word = "Fill the buckets", lasts = 2.4f, pose = "Kneel" } : new Job { mark = mark, word = "Pour them into the jars", lasts = 1.8f, pose = "Lift" };
            return null;
        }

        void Reach(Vector3 you)
        {
            if (job != null)
            {
                job.t += Time.deltaTime; walker.pose = job.pose;
                if (job.sound.HasValue && job.t > beat) { beat += 0.7f; HandSound.Play(job.sound.Value, 0.3f, 0.8f); if (job.sound.Value == HandSound.Of.Ring) Moving.Rung(you); }
                if (job.t < job.lasts) return;
                if (holding == "yoke") HandSound.Play(HandSound.Of.Splash, 0.5f); string mark = job.mark; bool wrong = job.wrong; Let(); if (!wrong) last = near ?? last; Tell(mark, wrong); return;
            }
            if (goal == null || !Afoot && !Through(goal)) { Away(you); return; }
            if (near != null && Work(near.id) == null && !Telling)
            {
                // Once on coming there. If it was not yet time, again when the half hour has turned, or for the ring in the middle, which counts seconds, a little later: each telling writes a save.
                string now = near.id + School.Hour; if (now != tried || (near.id == "middle" || notYet) && Time.unscaledTime >= retry) { tried = now; retry = Time.unscaledTime + 8f; last = near; Tell(near.id); }
            }
            Away(you);
        }
        float beat;

        /// <summary>Where they must stay, and have gone from. In the saddle or in the air counts as well as on foot.</summary>
        void Away(Vector3 you)
        {
            if (spot != null) return; // Slipping
            School.Mark stays = null; foreach (var m in marks) if (m.leave > 0f) stays = m; if (stays == null) { if (stood && open.Count > 0 && marks.Count == 0) Tell("left"); stood = false; return; } // no such place here: they have left the land itself
            float d = Flat(stays.at, you); if (d <= stays.reach) stood = true; else if (stood && d > stays.leave && Tell("left")) stood = false;
        }

        /// <summary>Full buckets: half a second of running, or of anything faster, and they are on the ground.</summary>
        void Carry()
        {
            if (rig.Holding || !walker.enabled) { running = 0f; return; } // the ground is not in yet: they are not going anywhere
            bool full = holding == "yoke" && did > 0 && job == null; if (!full || walker.Speed < 3.4f && Afoot) { running = 0f; return; }
            running += Time.deltaTime; if (running < 0.5f || !Tell("spilt")) return;
            running = 0f; HandSound.Play(HandSound.Of.Splash, 0.7f, 0.8f);
        }
        float running;

        void Let() { if (job != null) { job = null; if (walker != null) { walker.frozen = false; walker.pose = null; } } }

        // ------------------------------------------------------------ the keys

        /// <summary>The use key, pressed in the world. True when what is in hand took it.</summary>
        public static bool Press() { return Here != null && Here.Use(); }
        /// <summary>The strike key: only at the posts.</summary>
        public static bool Strike() { if (Here != null && Here.Playing) return true; return Here != null && Here.id.Length > 0 && !Here.hud.MenuOpen && Here.holding == "staff" && !Here.walker.Drawn && Here.posts.Press(Here); }

        bool Use()
        {
            if (id.Length == 0 || hud == null || hud.MenuOpen) return false; if (Playing) return true; if (ByHand) { if (!AtHand(walker.transform.position)) return false; BeginHand(); return true; }
            if (HallPosts.Asked(this) && (posts.Busy || Telling)) { posts.Press(this); return true; } if (job != null) return true; if (!said) return false;
            if (HallPosts.Asked(this)) return posts.Press(this);
            if (!Afoot || walker.frozen || Telling) return false; var w = bait != null ? Wrong(bait) : near != null ? Work(near.id) : null; if (w == null) return false;
            if (w.till >= 0f) { Bed.Until(keeper, w.till); return true; }
            job = w; beat = 0.1f; walker.frozen = true; return true;
        }

        void Prompt()
        {
            string line = null, under = null; bool key = true;
            if (HallPosts.Asked(this)) posts.Say(out line, out under);
            else if (ByHand) { if (!Playing && AtHand(walker.transform.position)) { line = did > 0 ? "Go on" : BeginWord; under = best.Length > 0 ? "Your best: " + best : "How far can you get?"; } }
            else if (job != null) { line = job.word; key = false; }
            else if ((near != null || bait != null) && Afoot && !Telling) { var w = bait != null ? Wrong(bait) : Work(near.id); if (w != null) line = w.word; }
            if (line == null) { Quiet(); return; }
            said = true; hud.Say(line, under, key);
        }

        void Quiet() { if (!said) return; said = false; if (hud != null) hud.Say(null, null, false); }

        // ------------------------------------------------------------ at the edge of the screen

        Text words; string shown = ""; float write;

        /// <summary>What is in hand, how far it is, the seconds, and which way the next mark lies. Under the compass, and gone with it all when nothing is in hand.</summary>
        void Written()
        {
            Clock(); bool on = id.Length > 0 && hud != null && !hud.MenuOpen;
            if (words == null)
            {
                if (!on || hud.Root == null) return; words = hud.Written(hud.Root, 19, Paper.Pale, FontStyle.Normal, TextAnchor.UpperRight); words.name = "In hand"; words.transform.SetAsFirstSibling();
                words.horizontalOverflow = HorizontalWrapMode.Wrap; var edge = words.GetComponent<Outline>(); edge.effectColor = new Color(0, 0, 0, 0.85f); edge.effectDistance = new Vector2(1.3f, -1.3f);
                var r = words.rectTransform; r.anchorMin = r.anchorMax = r.pivot = Vector2.one; r.anchoredPosition = new Vector2(-40, -196); r.sizeDelta = new Vector2(360, 240);
            }
            if (words.gameObject.activeSelf != on) words.gameObject.SetActive(on);
            if (!on || Time.unscaledTime < write) return; write = Time.unscaledTime + 0.2f;
            var all = "<b>" + title + "</b>"; if (of > 0 && Time.unscaledTime < taken + 14f && asks.Length > 0 && asks.Length < 160) all += "\n" + asks;
            if (of > 1 && !Course) all += "\n" + did + " of " + of; if (ends >= 0f) all += "\n" + Mathf.Max(0, Mathf.CeilToInt(ends - Time.unscaledTime)) + " seconds";
            if (goal != null) { float d = Flat(goal.at, walker.transform.position); bool off = School.Away(goal); if (off && goal.inside.Length == 0) all += "\nUp and outside"; else if (off || d > Mathf.Max(14f, goal.reach)) all += "\n" + (off ? "The way in: " : "") + Way(goal.at - walker.transform.position, d); }
            if (spot != null) all += Telltale(); if (all != shown) words.text = shown = all;
        }

        static readonly string[] Ways = { "north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west" };
        static string Way(Vector3 to, float far)
        {
            int k = Mathf.RoundToInt(Mathf.Repeat(Mathf.Atan2(-to.x, -to.z) * Mathf.Rad2Deg, 360f) / 45f) % 8; // x runs west and z south
            return (far < 100f ? Mathf.RoundToInt(far) + " m" : far < 1000f ? Mathf.RoundToInt(far / 10f) * 10 + " m" : (far / 1000f).ToString("0.0", System.Globalization.CultureInfo.InvariantCulture) + " km") + " to the " + Ways[k];
        }

        // ------------------------------------------------------------ the rings on the ground

        readonly List<Transform> rings = new List<Transform>(); readonly List<MeshFilter> shapes = new List<MeshFilter>(); MaterialPropertyBlock glow;

        /// <summary>A pale ring lies where each open mark is, on every setting: without it nobody would know where to go.</summary>
        void Rings()
        {
            int n = 0; bool on = id.Length > 0 && walker != null && !(ByHand && (Playing || did > 0)); // by hand its marks are rounds, and only the first is a place to go to
            if (on) foreach (var m in marks)
                {
                    if (Flat(m.at, walker.transform.position) > 120f || m.at.y == 0f) continue; Transform t;
                    if (n < rings.Count && rings[n] != null) t = rings[n];
                    else
                    {
                        var go = new GameObject("Mark"); var f = go.AddComponent<MeshFilter>(); if (n < shapes.Count) shapes[n] = f; else shapes.Add(f); var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
                        if (glow == null) glow = new MaterialPropertyBlock(); glow.SetColor(HandMesh.Glow, Paper.Pale * 0.9f); r.SetPropertyBlock(glow); t = go.transform; if (n < rings.Count) rings[n] = t; else rings.Add(t);
                    }
                    var shape = m.ring ? HandMesh.Get("errand hoop", Hoop) : HandMesh.Get("errand ring", Ring); if (shapes[n].sharedMesh != shape) shapes[n].sharedMesh = shape;
                    if (Course && !m.ring && m.up <= 0.3f && m.inside.Length == 0) { var pole = HandMesh.Get("course post", Post); if (shapes[n].sharedMesh != pole) shapes[n].sharedMesh = pole; t.SetPositionAndRotation(m.at, Quaternion.identity); t.localScale = Vector3.one; if (!t.gameObject.activeSelf) t.gameObject.SetActive(true); n++; continue; }
                    if (m.ring) { t.SetPositionAndRotation(m.at, Quaternion.Euler(0, float.IsNaN(m.yaw) ? 0f : m.yaw, 0)); t.localScale = Vector3.one * Mathf.Clamp(m.reach, 1.4f, 4f); if (!t.gameObject.activeSelf) t.gameObject.SetActive(true); n++; continue; }
                    bool top = !m.floor && m.id.StartsWith("top", StringComparison.Ordinal), post = !m.floor && m.id.StartsWith("post", StringComparison.Ordinal);
                    float wide = top ? 0.26f : post ? 0.55f : Mathf.Clamp(m.reach * 0.6f, 0.8f, 2.4f); wide *= 1f + 0.05f * Mathf.Sin(Time.time * 2.6f);
                    t.SetPositionAndRotation(m.at + Vector3.up * (top ? m.up + 0.03f : 0.05f), Quaternion.identity); t.localScale = new Vector3(wide, 1f, wide); if (!t.gameObject.activeSelf) t.gameObject.SetActive(true); n++;
                }
            for (; n < rings.Count; n++) if (rings[n] != null && rings[n].gameObject.activeSelf) rings[n].gameObject.SetActive(false);
        }

        /// <summary>One to go through, upright, a metre from its middle to its rim.</summary>
        static void Hoop(HandMesh h)
        {
            var c = Paper.Gold.linear; c.a = 1f; const int Sides = 36; Func<int, float, Vector3> on = (i, r) => new Vector3(Mathf.Cos(i * Mathf.PI * 2f / Sides) * r, 1.05f + Mathf.Sin(i * Mathf.PI * 2f / Sides) * r, 0f);
            for (int i = 0; i < Sides; i++) h.Rod(on(i, 1f), on(i + 1, 1f), 0.022f, 0.022f, c, c, 5);
        }

        /// <summary>A band one metre from its middle, and a low rim, so that it is seen from the side and on a slope as well.</summary>
        static void Ring(HandMesh h)
        {
            var c = Paper.Pale.linear; c.a = 1f; const int Sides = 40;
            for (int i = 0; i < Sides; i++)
            {
                float s = i * Mathf.PI * 2f / Sides, t = (i + 1) * Mathf.PI * 2f / Sides; Vector3 a = new Vector3(Mathf.Cos(s), 0, Mathf.Sin(s)), b = new Vector3(Mathf.Cos(t), 0, Mathf.Sin(t));
                h.Quad(a * 0.93f, b * 0.93f, b, a, c); h.Quad(a, b, b + Vector3.up * 0.06f, a + Vector3.up * 0.06f, c);
            }
        }

        // ------------------------------------------------------------ what they carry

        readonly HandArms arms = new HandArms(); Transform held; string heldAs = ""; Light lamp;

        /// <summary>After the clip: the thing in their hands, unless the hands are at something else.</summary>
        void LateUpdate()
        {
            bool full = holding == "yoke" && did > 0, on = id.Length > 0 && holding.Length > 0 && walker != null && walker.figure != null && !walker.Drawn && !walker.handsFull && !walker.Flying && walker.riding == null && !Acts.Working;
            string shape = !on || NotYetTaken ? "" : Held.Shape(holding), want = shape == "yoke" ? full ? "yoke, full" : "yoke" : shape;
            if (want != heldAs) { Lay(); heldAs = want; if (want.Length > 0) held = Make(want); }
            if (held == null) return;
            arms.Wear(walker); arms.right.weight = arms.left.weight = arms.right.aim = arms.left.aim = 0f; arms.right.tool = arms.left.tool = null;
            var body = walker.transform; Vector3 fwd = body.forward, side = body.right; bool struck = walker.figure.Busy;
            if (shape == "yoke")
            {
                // Across both shoulders, a hand on it either side; it dips a little with the step.
                if (!arms.right.Ready || !arms.left.Ready) return; float dip = Mathf.Sin(Time.time * 7f) * 0.02f * Mathf.Clamp01(walker.Speed / 2.4f);
                bool down = job != null; var at = (arms.right.Shoulder + arms.left.Shoulder) * 0.5f + Vector3.up * (0.07f + dip) - fwd * 0.05f; if (down) at.y = Mathf.Min(at.y, body.position.y + 0.82f); if (down) at += fwd * 0.45f;
                arms.right.goal = at + side * 0.42f + Vector3.up * 0.02f; arms.left.goal = at - side * 0.42f + Vector3.up * 0.02f; arms.right.weight = arms.left.weight = 1f; arms.Place(); held.SetPositionAndRotation(at, Quaternion.LookRotation(fwd, Vector3.up)); return;
            }
            if (shape == "stove") { held.SetPositionAndRotation(Held.OnBack(arms, body, walker.Speed), Quaternion.LookRotation(fwd, Vector3.up)); return; }
            if (Held.BothHands(shape)) { Held.Before(shape, arms, held, body, job != null, walker.Speed); return; }
            arms.right.tool = held;
            if (Held.Sweeps(shape) && job != null)
            {
                float swing = Mathf.Sin(job.t * 4.5f); var floor = body.position + fwd * 0.95f + side * (swing * 0.5f); var grip = body.position + Vector3.up * 0.95f + fwd * 0.32f + side * (0.12f + swing * 0.1f);
                arms.right.goal = grip; arms.right.weight = 1f; arms.right.point = (floor - grip).normalized; arms.right.edge = side; arms.right.aim = 1f; arms.left.goal = grip - arms.right.point * 0.34f; arms.left.weight = 1f;
            }
            else if (Held.Small(shape)) { arms.right.goal = body.position + Vector3.up * (job != null ? 0.95f : 1.08f) + fwd * (0.36f + (job != null ? 0.06f * Mathf.Sin(job.t * 6f) : 0f)) + side * 0.18f; arms.right.weight = 0.9f; arms.right.point = (fwd * 0.8f + Vector3.up * (shape == "taper" ? 1.6f : 0.25f)).normalized; arms.right.edge = Vector3.up; arms.right.aim = 1f; }
            else if (shape == "lantern")
            {
                arms.right.goal = body.position + Vector3.up * 1.12f + fwd * 0.34f + side * 0.3f; arms.right.weight = 0.85f; arms.right.point = Vector3.down; arms.right.edge = fwd; arms.right.aim = 1f;
                if (lamp != null) lamp.intensity = 2.6f + 0.25f * Mathf.PerlinNoise(Time.time * 2.3f, 0.5f);
            }
            else if (!struck) { arms.right.point = (Vector3.up + fwd * 0.12f).normalized; arms.right.edge = fwd; arms.right.aim = 1f; } // upright beside them; in a stroke it goes with the hand
            arms.Place();
        }

        void Lay() { if (held != null) Destroy(held.gameObject); held = null; lamp = null; arms.right.tool = arms.left.tool = null; }

        Transform Make(string what)
        {
            var go = new GameObject("Held " + what); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("held " + what, what == "broom" ? Broom : what == "staff" ? Staff : what == "lantern" ? (Action<HandMesh>)Lantern : what == "yoke" ? h => Yoke(h, false) : what == "yoke, full" ? h => Yoke(h, true) : Held.Shapes(what));
            var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint;
            if (what == "lantern")
            {
                var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, Paper.Gold * 1.6f); r.SetPropertyBlock(b);
                var l = new GameObject("Light"); l.transform.SetParent(go.transform, false); l.transform.localPosition = new Vector3(0, 0.36f, 0); lamp = l.AddComponent<Light>(); lamp.type = LightType.Point; lamp.range = 9f; lamp.color = new Color(1f, 0.76f, 0.46f); lamp.shadows = LightShadows.None;
            }
            if (what == "compass")
            {
                var n = new GameObject("needle").transform; n.SetParent(go.transform, false); n.localPosition = new Vector3(0f, 0.022f, 0f); n.gameObject.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
                n.gameObject.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("held needle", h => h.Tri(new Vector3(-0.009f, 0f, 0f), new Vector3(0f, 0f, 0.076f), new Vector3(0.009f, 0f, 0f), HandMesh.Ink("#8f3b2c")).Tri(new Vector3(-0.009f, 0f, 0f), new Vector3(0.009f, 0f, 0f), new Vector3(0f, 0f, -0.076f), HandMesh.Ink("#3a3a3c"))); n.gameObject.AddComponent<Unsettled>();
            }
            return go.transform;
        }

        /// <summary>The needle of the compass that will not settle: it swings about, however one turns, and for as long as it is held still at a place it is asked at, it trembles at one mark.</summary>
        sealed class Unsettled : MonoBehaviour
        {
            float a, at; bool held;
            void LateUpdate()
            {
                float t = Time.time, want = 150f * Mathf.Sin(t * 0.17f) + 60f * Mathf.Sin(t * 0.43f + 1f); bool still = Here != null && Here.job != null; if (still) { if (!held) at = a; want = at + 7f * Mathf.Sin(t * 31f); } held = still;
                a = Mathf.LerpAngle(a, want, 1f - Mathf.Exp(-(still ? 14f : 1.6f) * Time.deltaTime)); transform.rotation = Quaternion.LookRotation(transform.parent.up, Vector3.forward) * Quaternion.identity; transform.localRotation = Quaternion.Euler(0f, a, 0f);
            }
        }

        // Along +Y from the grip, as every tool is (HandMesh.cs).
        static readonly Color Wood = HandMesh.Ink("#8a6a45"), Dark = HandMesh.Ink("#4a3626"), Straw = HandMesh.Ink("#b99a5b"), Cord = HandMesh.Ink("#6e4b32"), Water = HandMesh.Ink("#6f8f95");
        static void Broom(HandMesh h)
        {
            h.Rod(new Vector3(0, -0.5f, 0), new Vector3(0, 0.62f, 0), 0.014f, 0.016f, Wood).Rod(new Vector3(0, 0.58f, 0), new Vector3(0, 0.68f, 0), 0.03f, 0.036f, Cord);
            for (int i = 0; i < 16; i++) { float a = i * 2.399f, r = 0.006f + 0.024f * (i % 4) / 3f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); h.Rod(new Vector3(0, 0.62f, 0) + d * r, new Vector3(0, 1.0f - 0.03f * (i % 3), 0) + new Vector3(d.x * 0.11f, 0, d.z * 0.05f) * (0.4f + r * 20f), 0.008f, 0.004f, Straw, Straw, 4); }
        }
        /// <summary>The pupils carry the same one (Editor/FoothillsSectPeople.cs).</summary>
        public static void Staff(HandMesh h) { h.Rod(new Vector3(0, -0.82f, 0), new Vector3(0, 0.98f, 0), 0.019f, 0.015f, Wood, Straw, 8).Rod(new Vector3(0, -0.07f, 0), new Vector3(0, 0.07f, 0), 0.0215f, 0.0215f, Cord, Cord, 8); }
        /// <summary>Whoever keeps a watch carries one too (WatchLamp.cs).</summary>
        internal static void Lantern(HandMesh h)
        {
            var paper = Paper.Gold.linear; paper.a = 1f; h.Rod(new Vector3(0, -0.02f, 0), new Vector3(0, 0.2f, 0), 0.004f, 0.004f, Dark, Dark, 4).Rod(new Vector3(0, 0.2f, 0), new Vector3(0, 0.23f, 0), 0.06f, 0.06f, Dark, Dark, 10);
            h.Turned(new Vector3(0, 0.23f, 0), paper, 10, new Vector2(0.055f, 0f), new Vector2(0.1f, 0.05f), new Vector2(0.115f, 0.13f), new Vector2(0.1f, 0.21f), new Vector2(0.055f, 0.26f)).Rod(new Vector3(0, 0.49f, 0), new Vector3(0, 0.52f, 0), 0.06f, 0.06f, Dark, Dark, 10);
        }
        /// <summary>The pole lies along x; its middle is on the neck.</summary>
        static void Yoke(HandMesh h, bool full)
        {
            h.Rod(new Vector3(-0.78f, 0.02f, 0), new Vector3(0, 0.05f, 0), 0.016f, 0.024f, Wood).Rod(new Vector3(0, 0.05f, 0), new Vector3(0.78f, 0.02f, 0), 0.024f, 0.016f, Wood);
            foreach (float s in new[] { -1f, 1f })
            {
                var top = new Vector3(s * 0.74f, 0.01f, 0); var foot = new Vector3(s * 0.74f, -0.9f, 0);
                h.Rod(top, foot + new Vector3(0, 0.3f, 0.13f), 0.005f, 0.005f, Cord, Cord, 4).Rod(top, foot + new Vector3(0, 0.3f, -0.13f), 0.005f, 0.005f, Cord, Cord, 4);
                h.Turned(foot, Wood, 12, new Vector2(0.115f, 0f), new Vector2(0.145f, 0.3f), new Vector2(0.13f, 0.3f), new Vector2(0.104f, 0.02f), new Vector2(0f, 0.02f)).Rod(foot + Vector3.up * 0.2f, foot + Vector3.up * 0.225f, 0.14f, 0.142f, Dark, Dark, 12);
                if (full) h.Rod(foot + Vector3.up * 0.1f, foot + Vector3.up * 0.265f, 0.112f, 0.126f, Water, Water, 12);
            }
        }
    }
}
