// The small stories (Stories.SmallA.cs, Stories.SmallB.cs): what they need besides the beats of Stories.cs. A small thing is
// set down where the story says while its hour is, a person of today's models stands at a place for it, a night or a noon has
// to pass between two steps, one step shuts another, a beast of a kind has to have fallen.
//
// All of it is made here as the player comes near, from the kit's own pieces (Resources/Pieces, HouseDeal.cs), and let go when
// they are away: no land is built again for it. A thing whose model the kit has not got yet stands nowhere, and whatever is
// asked at it stays shut; the build says which. Nothing is paid, nothing is asked for, and nothing goes into the save: which
// way somebody chose, and how many nights have passed, lasts until the game is closed.
using System;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        /// <summary>When something is: the conditions a beat, a thing and a person have in common. One left at its default is not asked.</summary>
        public abstract class Moment
        {
            /// <summary>Hours of the day it holds (DayClock.Within), and a second stretch of the day; -1 for any hour.</summary>
            public float from = -1f, until = -1f, from2 = -1f, until2 = -1f;
            /// <summary>"kind|id" the engine says is done (landmark or hidden found, secret searched, cast met, lair laid down). `unless`: past it, it is not.</summary>
            public string needs = "", unless = "";
            /// <summary>Beats shown earlier in this sitting, all of them, with commas between: of the same story by name, of another as "story/beat".</summary>
            public string after = "";
            /// <summary>So many of `after` are enough; 0 for all of them.</summary>
            public int least;
            /// <summary>Beats of which any one shuts it. Two that bar each other are a choice.</summary>
            public string bar = "";
            /// <summary>How many midnights, or noons, have to have passed since the last of `after`.</summary>
            public int nights, noons;
            /// <summary>`bar` shuts it only once this many midnights, or noons, have passed: who sat there is gone the next morning, not before one's eyes.</summary>
            public int barNights, barNoons;
            /// <summary>The id of a kind of beast: one of them has to have fallen in this sitting.</summary>
            public string beaten = "";
            internal string story = ""; internal string[] afters = None, bars = None;
        }

        /// <summary>A small thing set down for a story. `en` east and north as the plans write them, or `room` and `cave`: in that cavern, in its own frame (`InCave`).</summary>
        public sealed class Prop : Moment
        {
            /// <summary>Its story and its name, "story/thing"; the kit's piece it is.</summary>
            public string id = "", land = "", model = "", room = ""; public Vector2 en; internal Vector3 cave;
            /// <summary>Which way its front looks, as the plans write it (0 north, 90 east); in a cavern, turned in the cavern's own frame.</summary>
            public float face;
            /// <summary>`floor`: how high over the ground the floor is that it stands on. `high`: how high over the sea instead, for a stair in the air. `up`: how high over that it hangs.</summary>
            public float floor, high = float.NaN, up;
            /// <summary>It comes or goes by the player's own hand, so it may before their eyes.</summary>
            public bool hand;
            /// <summary>One walks over it or through it: a track, prints, a ring of stones. The kit's pieces have one box round each, and this one's is left off.</summary>
            public bool through;
            internal GameObject go; internal ResourceRequest coming; internal bool gone; internal float again;
            internal bool Made { get { return coming != null && coming.isDone && coming.asset != null; } }
        }

        /// <summary>Somebody who stands somewhere for a story. Several may have one id: the same person at another hour.</summary>
        public sealed class Body : Moment
        {
            public string id = "", land = "", look = ""; public Vector2 en; public float face, floor;
            /// <summary>Instead of `en`: before this kept place, so many metres on from where one stands towards it and to the side, and looking at it.</summary>
            public string site = ""; public float ahead, side;
            /// <summary>The clip they rest in ("Sit", "Crouch"; "" for standing). `drills`: a cut of the sword over and over. `still`: they do not turn to whoever comes. `bound`: a cloth round the right hand.</summary>
            public string rest = ""; public bool drills, still, bound;
            internal Folk.Person who; internal float next, again;
        }

        /// <summary>For the checks: while this story is played, the other small ones keep still.</summary>
        internal static string Alone = "";
        bool told; // somebody spoken to has told something already: the next small story is for the next talk
        /// <summary>Which of the small stories somebody tells first: what came of a thing, then what only this village can say, then the rest as they stand in the book.</summary>
        static int Presses(Beat b) { return (b.afters.Length > 0 || b.needs.Length > 0 ? 2 : 0) + (b.point ? 1 : 0); }

        static readonly string[] None = new string[0];

        // Each half of the small stories fills its own lists in its own file. One that is not there yet adds nothing.
        static partial void SmallA(List<Story> stories, List<Prop> things, List<Body> people);
        static partial void SmallB(List<Story> stories, List<Prop> things, List<Body> people);
        static partial void SmallC(List<Story> stories); // Stories.FirstLands.cs

        static Story[] book; static Prop[] allProps; static Body[] allBodies;
        /// <summary>Every side story: the tales of Stories.Book.cs, and the small ones after them.</summary>
        internal static Story[] Book { get { Gather(); return book; } }
        /// <summary>Every small thing there is for them, for the checks.</summary>
        internal static Prop[] Props_ { get { Gather(); return allProps; } }
        internal static Body[] Bodies_ { get { Gather(); return allBodies; } }
        /// <summary>The kit's pieces they are made of, for the build (HouseDeal.cs).</summary>
        public static IEnumerable<string> Models { get { return Props_.Select(p => p.model).Concat(new[] { "litterLeaves" }).Distinct(); } } // the leaves on the Cloud-Washing Steps (Stories.FirstLands.cs)

        static void Gather()
        {
            if (book != null) return;
            var stories = new List<Story>(First); var things = new List<Prop>(); var people = new List<Body>();
            SmallA(stories, things, people); SmallB(stories, things, people); SmallC(stories);
            allProps = things.ToArray(); allBodies = people.ToArray(); book = stories.ToArray();
        }

        /// <summary>A point of a cavern's plan (art/blender/steamkit) as the game has it: as See in Stories.Below.cs.</summary>
        internal static Vector3 InCave(float x, float y, float z) { return new Vector3(-x, z, -y); }

        // ------------------------------------------------------------ what is so now

        readonly Dictionary<string, int> atNight = new Dictionary<string, int>(), atNoon = new Dictionary<string, int>();
        readonly Dictionary<string, float> stood = new Dictionary<string, float>();
        readonly HashSet<string> beasts = new HashSet<string>();
        readonly List<Prop> props = new List<Prop>(); readonly List<Body> bodies = new List<Body>();
        int midnights, middays, felled = -1; float lastHour = -1f, setAt; string seatId = "";

        static string[] Names(string list, string story)
        {
            if (list.Length == 0) return None;
            return list.Split(',').Select(n => n.Trim()).Where(n => n.Length > 0).Select(n => n.IndexOf('/') >= 0 ? n : story + "/" + n).ToArray();
        }

        static void Tie(Moment m) { m.afters = Names(m.after, m.story); m.bars = Names(m.bar, m.story); }

        static void TieThings()
        {
            foreach (var p in Props_) { p.story = Of(p.id); Tie(p); } foreach (var p in Bodies_) { p.story = Of(p.id); Tie(p); }
        }
        static string Of(string id) { int cut = id.IndexOf('/'); return cut < 0 ? id : id.Substring(0, cut); }

        /// <summary>Midnights and noons gone by. The clock only ever goes back when a day has passed (a night slept through, hours waited).</summary>
        void Days(float hour)
        {
            if (lastHour >= 0f)
            {
                if (hour < lastHour - 0.5f) { midnights++; if (lastHour < 12f || hour >= 12f) middays++; }
                else if (lastHour < 12f && hour >= 12f) middays++;
            }
            lastHour = hour;
            var h = Hunts.Here; if (h == null) return; if (felled >= 0 && h.Felled > felled && h.FelledLast.Length > 0) beasts.Add(h.FelledLast); felled = h.Felled;
        }

        static int Last(Dictionary<string, int> when, string[] keys) { int most = 0, at; foreach (var k in keys) if (when.TryGetValue(k, out at) && at > most) most = at; return most; }

        /// <summary>Everything that is asked of the time, the engine and what was shown before.</summary>
        bool Fits(Moment m, float hour)
        {
            if (m.unless.Length > 0 && Done(m.unless) || m.needs.Length > 0 && !Done(m.needs)) return false;
            if (m.afters.Length > 0) { int had = 0; foreach (var a in m.afters) if (shown.Contains(a)) had++; if (had < (m.least > 0 ? m.least : m.afters.Length)) return false; }
            if (m.nights > 0 && midnights - Last(atNight, m.afters) < m.nights || m.noons > 0 && middays - Last(atNoon, m.afters) < m.noons) return false;
            foreach (var b in m.bars)
            {
                if (!shown.Contains(b)) continue; int night, noon; atNight.TryGetValue(b, out night); atNoon.TryGetValue(b, out noon);
                if (midnights - night >= m.barNights && middays - noon >= m.barNoons) return false;
            }
            if (m.beaten.Length > 0 && !beasts.Contains(m.beaten)) return false;
            return m.from < 0f || DayClock.Within(hour, m.from, m.until) || m.from2 >= 0f && DayClock.Within(hour, m.from2, m.until2);
        }

        /// <summary>A story that hangs together only with all its things waits for them.</summary>
        bool Shut(Beat b)
        {
            Story s; if (!byId.TryGetValue(b.story, out s) || s.things.Length == 0) return false;
            foreach (var id in Names(s.things, s.id)) if (!props.Exists(p => Same(p.id, id) && p.Made)) return true;
            return false;
        }
        /// <summary>A thing of a story by its name in that story, or by a name of its own without a story before it.</summary>
        static bool Same(string id, string asked) { return id == asked || asked.EndsWith("/" + id); }

        /// <summary>Asked at a thing, a person or a point of a cavern: then it has to be on their own floor as well.</summary>
        static bool Set(Beat b) { return b.prop.Length > 0 || b.body.Length > 0 || b.room.Length > 0; }

        bool Stands(string id, out Vector3 at)
        {
            at = Vector3.zero;
            foreach (var p in props) if (p.id == id && p.go != null) { at = p.go.transform.position; at.y -= p.up; return true; }
            return false;
        }

        bool Present(string id, out Vector3 at)
        {
            at = Vector3.zero;
            foreach (var p in bodies) if (p.id == id && p.who != null && p.who.go != null && !p.who.leaving) { at = p.who.go.transform.position; return true; }
            return false;
        }

        /// <summary>A beat has just been shown: when that was, who said it, and what the cultivator does with it.</summary>
        void Marked(Beat b)
        {
            atNight[b.key] = midnights; atNoon[b.key] = middays; setAt = 0f;
            if (b.body.Length > 0) foreach (var p in bodies) if (p.id == b.body && p.who != null) p.who.talks = Time.unscaledTime + (Hurry ? 1.2f : Reading(b.line));
            var folk = Folk.Here; var rig = folk != null && folk.keeper != null ? folk.keeper.rig : null; var figure = rig != null && rig.walker != null ? rig.walker.figure : null;
            if (b.act.Length > 0 && figure != null && figure.Has(b.act)) figure.Once(b.act, 0.2f);
        }

        // ------------------------------------------------------------ the things and the people

        const float Sees = 90f, Leaves = 120f, Close = 40f;

        void SetThings()
        {
            foreach (var p in Props_) if (p.land == land) { props.Add(p); p.gone = false; p.again = 0f; if (p.coming == null) p.coming = Resources.LoadAsync<GameObject>("Pieces/" + p.model); }
            foreach (var p in Bodies_) if (p.land == land) bodies.Add(p);
        }

        void LetThings()
        {
            foreach (var p in props) { if (p.go != null) Destroy(p.go); p.go = null; p.coming = null; } props.Clear();
            foreach (var p in bodies) { if (p.who != null) Folk.Away(p.who); p.who = null; } bodies.Clear(); stood.Clear();
        }

        void Things(Folk folk, SaveKeeper keeper, float hour)
        {
            if (props.Count == 0 && bodies.Count == 0) return; var rig = keeper.rig; if (rig == null || rig.walker == null) return; var you = rig.walker.transform.position;
            foreach (var b in bodies) if (b.who != null) Lives(folk, b, you);
            if (Time.unscaledTime < setAt) return; setAt = Time.unscaledTime + 0.25f;
            foreach (var p in props) Put(folk, p, you, hour);
            foreach (var b in bodies) Come(folk, b, you, hour);
        }

        void Put(Folk folk, Prop p, Vector3 you, float hour)
        {
            if (p.go == null && !ReferenceEquals(p.go, null)) p.go = null; // it went with the cavern it lay in
            bool fits = Fits(p, hour), cave = p.room.Length > 0; var under = Underground.Now; bool there = under != null && under.Loaded && under.Room == p.room;
            var plan = cave ? you : Unity(p.en); float far = cave ? there ? 0f : float.MaxValue : Flat(plan, you);
            if (p.go != null)
            {
                if (cave ? !there : far > Leaves) { Destroy(p.go); p.go = null; p.gone = false; }
                else if (!fits && (p.hand || far > Close || folk.OutOfSight(p.go.transform.position, you))) { Destroy(p.go); p.go = null; p.gone = true; }
                return;
            }
            if (far > Sees) { p.gone = false; return; } if (!fits) { p.gone = true; return; }
            if (!p.Made || Time.unscaledTime < p.again) return;
            // Nothing appears before one's eyes, unless one did it oneself or has only just come here.
            if (p.gone && !p.hand && !folk.JustCame && far < Close && !folk.OutOfSight(plan + Vector3.up * (you.y - plan.y), you)) return;
            p.again = Time.unscaledTime + 0.7f; Vector3 at; Quaternion turn; Transform into = transform;
            if (cave) { into = under.Plan.transform; at = into.TransformPoint(p.cave); turn = into.rotation * Quaternion.Euler(0f, p.face, 0f); }
            else { if (!Ground(plan, p.floor, p.high, out at)) return; turn = Quaternion.Euler(0f, p.face + 180f, 0f); }
            p.go = Instantiate((GameObject)p.coming.asset, at + Vector3.up * p.up, turn, into); p.go.name = "Story thing " + p.id;
            if (p.through) foreach (var c in p.go.GetComponentsInChildren<Collider>(true)) c.enabled = false;
            if (!cave && !p.through) foreach (var r in p.go.GetComponentsInChildren<Renderer>(true)) r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.On; // the pieces are made for rooms, without a shadow
            if (Loud) Debug.Log("[Stories] set down " + p.id + " at " + (-at.x).ToString("0.0") + " E, " + (-at.z).ToString("0.0") + " N, " + at.y.ToString("0.0") + " m");
        }

        /// <summary>The floor there, once its ground is in.</summary>
        static bool Ground(Vector3 plan, float floor, float high, out Vector3 at)
        {
            at = plan; var world = TileStreamer.World; if (world != null && !world.ReadyRound(plan, 6f)) return false;
            if (float.IsNaN(high)) return School.About(plan, floor, out at);
            RaycastHit hit; if (!Physics.Raycast(new Vector3(plan.x, high + 1.6f, plan.z), Vector3.down, out hit, 5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) return false;
            at.y = hit.point.y; return true;
        }

        void Come(Folk folk, Body b, Vector3 you, float hour)
        {
            bool fits = Fits(b, hour); var plan = Unity(b.en); float yaw = b.face + 180f;
            if (b.site.Length > 0)
            {
                var s = Sites.Here != null ? Sites.Here.Find(b.site) : null; if (s == null) return; var on = s.at - s.stand; on.y = 0f; on = on.sqrMagnitude > 0.01f ? on.normalized : Vector3.forward;
                plan = s.stand + on * b.ahead + new Vector3(on.z, 0f, -on.x) * b.side; plan.y = 0f; yaw = Mathf.Atan2(on.x, on.z) * Mathf.Rad2Deg;
            }
            float far = Flat(plan, you);
            if (b.who == null && fits && !OldTales)
            {
                // The same person at the same place, at something else from this hour on: they go over to it where they are. Else whoever stays to watch them has somebody before them who is
                // leaving and cannot be spoken to, for as long as they look (nobody goes, and nobody comes, before one's eyes).
                var o = bodies.Find(q => q != b && q.id == b.id && q.look == b.look && q.bound == b.bound && q.who != null && q.who.go != null && !Fits(q, hour) && Flat(q.who.at, plan) < 0.5f);
                if (o != null) { b.who = o.who; o.who = null; b.who.leaving = false; b.who.yaw = yaw; b.who.rest = b.rest.Length > 0 ? b.rest : null; b.who.still = b.still || b.drills; b.next = Time.time + 1f; return; }
            }
            if (b.who != null) { b.who.leaving = !fits || far > Leaves; if (b.who.leaving && b.who.go == null) b.who = null; return; }
            if (!fits || far > Leaves || Time.unscaledTime < b.again || bodies.Exists(o => o != b && o.id == b.id && o.who != null)) return; // the same person is still elsewhere
            b.again = Time.unscaledTime + 0.7f; Vector3 at; if (!Ground(plan, b.floor, float.NaN, out at)) return;
            b.who = new Folk.Person { kind = "story", id = "story." + b.id, look = b.look, at = at, yaw = yaw, rest = b.rest.Length > 0 ? b.rest : null, still = b.still || b.drills, exact = true };
        }

        void Lives(Folk folk, Body b, Vector3 you)
        {
            bool was = b.who.go != null; folk.Draw(b.who, you); if (b.who.go == null) return;
            if (!was && b.bound) Bound.Give(b.who.go);
            if (!b.drills || b.who.figure == null || Time.unscaledTime < b.who.talks || Time.time < b.next || b.who.leaving) return;
            b.next = Time.time + 2.1f; if (b.who.figure.Has("SwordCut1")) b.who.figure.Once("SwordCut1", 0.25f);
        }

        /// <summary>A strip of cloth wound round the right hand.</summary>
        sealed class Bound : MonoBehaviour
        {
            Transform hand, cloth;
            internal static void Give(GameObject to)
            {
                var hand = Figure.Find(to.transform, "RightHand"); if (hand == null) return;
                var b = to.AddComponent<Bound>(); b.hand = hand; var go = new GameObject("Bound hand"); go.transform.SetParent(to.transform, false); b.cloth = go.transform;
                go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("story-bound-hand", h =>
                {
                    var linen = HandMesh.Ink("#d9cdb4"); var worn = HandMesh.Ink("#b9a98a");
                    for (int i = 0; i < 4; i++) h.Turned(new Vector3(0f, 0.012f + 0.022f * i, 0f), (i & 1) == 0 ? linen : worn, 10, new Vector2(0.046f, 0f), new Vector2(0.05f, 0.011f), new Vector2(0.046f, 0.022f));
                });
                go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
            }
            void LateUpdate() { if (hand != null) cloth.SetPositionAndRotation(hand.position, hand.rotation); }
        }

        // ------------------------------------------------------------ for the checks

        /// <summary>Which of the things a beat needs the build has not got, or "": asked with the land in and a moment to load.</summary>
        internal string Lacks_(Beat b)
        {
            Story s; var want = new List<string>(); if (b.prop.Length > 0) want.Add(b.prop); if (byId.TryGetValue(b.story, out s)) want.AddRange(Names(s.things, s.id));
            return string.Join(", ", want.Where(id => !props.Exists(p => Same(p.id, id) && p.Made)).Select(id => { var p = Props_.FirstOrDefault(q => Same(q.id, id)); return p != null ? p.model : id + " (no such thing)"; }).Distinct().ToArray());
        }
        internal bool Loading_ { get { return props.Exists(p => p.coming != null && !p.coming.isDone); } }
        internal bool Stands_(string id, out Vector3 at) { return Stands(id, out at); }
        internal bool Present_(string id, out Vector3 at) { return Present(id, out at); }
        /// <summary>Only with -stories: a beast of this kind counts as fallen. That a real one does is the hunt check's to show.</summary>
        internal void Fell_(string kind) { if (Loud) beasts.Add(kind); }
    }
}
