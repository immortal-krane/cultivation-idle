// Small things that go on by the way, each at its own hours, one at a time and only near you:
//   show    near an eating house, from four to eight in the evening: two at a bout with staves on a mat, a bowl for coins, and three who watch (Bystanders.Bout.cs);
//   shrine  before a land's holy place, on some mornings: two who stand there a while, a bowl of incense before them;
//   road    where the way to a lair leaves the road, once its terror is slain: two with their loads put down, talking, where nobody would have stopped before;
//   pills   before a hall where pills are made, by day: an elder and a disciple. Now and then a puff of the wrong colour comes out over the door, and the disciple hears about it.
//
// They have the motions everybody has and no words, and none of them can be used. Nothing is asked of the engine but whether the terror is dead, which it is asked
// already (LairKeeper.cs). More of them are in Bystanders.More.cs. Where they stand is looked for on the ground itself, one place a frame: level, dry, clear of doors, of kept places and of where the
// townsfolk walk; where there is none, nobody comes. In a town the crowd draws as many fewer (Crowd.Lent). -nobystanders leaves them out.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders : MonoBehaviour
    {
        const float Shows = 62f, Hides = 76f; const int MostOut = 9;
        enum Does { Watches, Talks, Fights, Stands }
        sealed class Part { public string who; public Vector2 at; public float turn; public Does does; public Beings.Body body; public Vector3 spot; public float yaw, faces; public GameObject staff; /* the rest: Bystanders.More.cs */ public HandArms arms; public bool off, runs; public int stage, stroke; public float since, tilt; public Vector3 goes; }
        sealed class Prop { public string name; public Action<HandMesh> how; public Vector2 at; public float turn; public Matrix4x4 where; }
        /// <summary>One of them, as it is laid out: to the right and out, from its middle; `turn` from the way it faces.</summary>
        sealed class Scene { public string kind, key; public Vector3 want, look, right, fore; public Sites.Site site; public float from, until, yaw; public Part[] parts; public Prop[] props; public int tried, tries; public bool found; public Vector3 middle, door; /* on the open land, with no height known */ public bool open; /* the tea is from a seller's stand, not a house */ public bool stall; public Vector3[] line; public float met; }

        /// <summary>The land's landmark one would go to for this: a statue, an idol, an old tree. The other lands have none of the kind.</summary>
        static readonly Dictionary<string, string> Shrines = new Dictionary<string, string>
        {
            { "azureFoothills", "patriarchPine" }, { "willowmere", "riceMother" }, { "blackwindMarsh", "hangingWillow" }, { "frostpeak", "frozenSage" }, { "venomJungle", "coiledIdol" },
            { "ghostlightFens", "lanternTree" }, { "southernWilds", "beastAncestorIdol" },
        };

        Scene scene; readonly HashSet<string> none_ = new HashSet<string>(); readonly List<Vector4> ways = new List<Vector4>(); readonly List<Vector3> doors = new List<Vector3>(); string here = ""; float look, hourWas, puff; int day, beat = -1, blow; HandBits bits; Walker walker;

        public static Bystanders Here { get; private set; }
        /// <summary>For the checks and for measuring: none at all; only this kind, and on every day.</summary>
        [NonSerialized] public bool none;
        [NonSerialized] public string only;
        public string Kind { get { return scene != null ? scene.kind : ""; } }
        public bool Found { get { return scene != null && scene.found; } }
        public Vector3 Middle { get { return scene != null ? scene.middle : Vector3.zero; } }
        public float Yaw { get { return scene != null ? scene.yaw : 0f; } }
        public int Most { get { return scene != null ? scene.parts.Length : 0; } }
        public int Many { get { int n = 0; if (scene != null) foreach (var p in scene.parts) if (p.body.Here) n++; return n; } }
        public Transform Body(int i) { return scene != null && i < scene.parts.Length ? scene.parts[i].body.t : null; }
        public int Puffs { get; private set; }
        public int Blows { get; private set; }
        internal void Hide(bool so) { enabled = !so; if (scene != null) foreach (var p in scene.parts) if (p.body.Here) p.body.t.gameObject.SetActive(!so); }
        internal void PuffNow() { puff = Time.time; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nobystanders")) return;
            var go = new GameObject("Bystanders"); DontDestroyOnLoad(go); Here = go.AddComponent<Bystanders>(); Here.day = UnityEngine.Random.Range(0, 1000);
        }
        void OnDestroy() { Drop(); if (bits != null) bits.Forget(); if (Here == this) Here = null; }

        static float Chance(int a, int b) { uint h = (uint)(a * 374761393 + b * 668265263); h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffff) / 65536f; }
        static int Own(Vector3 p) { return Mathf.RoundToInt(p.x) * 31 + Mathf.RoundToInt(p.z); }

        void Drop()
        {
            if (scene != null) foreach (var p in scene.parts) Leave(p); scene = null; Crowd.Lent = 0; ways.Clear();
        }
        static void Leave(Part p) { if (p.staff != null) Destroy(p.staff); p.staff = null; p.arms = null; p.body.Go(); }

        void Update()
        {
            Vector3 you; string land = !none && Beings.You(out you) ? TileStreamer.HereId ?? "" : ""; if (land.Length == 0) { if (scene != null) Drop(); here = ""; return; } Beings.You(out you);
            if (land != here) { Drop(); here = land; none_.Clear(); } float hour = DayClock.Now != null ? DayClock.Now.hour : 12f; if (hour < hourWas - 12f) { day++; none_.Clear(); } hourWas = hour;
            if (Time.time >= look) { look = Time.time + 0.5f; if (scene == null) Choose(you, hour); else Mind(you, hour); }
            if (scene == null) return; if (!scene.found) { Seek(); return; } if (Many == 0) return;
            foreach (var p in scene.props) Graphics.DrawMesh(HandMesh.Get(p.name, p.how), p.where, HandMesh.Paint, 0);
            if (scene.kind == "show" || Pairs(scene.kind)) Bout(you); else if (scene.kind == "pills") Pills(you); else DrawMore(you); for (int i = 0; i < scene.parts.Length; i++) Live(scene.parts[i], i, you);
        }
        void LateUpdate() { Hands(); if (bits != null) bits.Draw(0); }

        // ------------------------------------------------------------ which, and when

        bool May(string kind) { return only == null || only == kind; }
        /// <summary>Nobody fights for coppers in the rain, nor stands about in it.</summary>
        static bool Wet { get { return Weather.Here != null && Weather.Here.Soaking > 0.25f; } }

        void Choose(Vector3 you, float hour)
        {
            if (Wet || walker != null && walker.Flying) return; if (walker == null) walker = FindAnyObjectByType<Walker>(); var sites = Sites.Here; float near = Shows; Scene best = null;
            bool show = May("show") && DayClock.Within(hour, 16f, 19.6f), pills = May("pills") && DayClock.Within(hour, 9.5f, 16.6f);
            if (show || pills) foreach (var d in Doorway.All)
                {
                    if (d == null || !(show && Eats(d) || pills && d.use == "pills")) continue; var door = d.ways.Length > 0 ? d.ways[0].at.position : d.DoorAt; float off = Beings.Flat(door, you); if (off >= near) continue;
                    string kind = d.use == "pills" ? "pills" : "show", key = kind + Own(door); if (none_.Contains(key) || kind == "show" && only == null && Chance(Own(door), day) > Evenings(d)) continue; near = off; var o = d.Outward; o.y = 0f; best = new Scene { kind = kind, key = key, want = door, door = door, fore = o.normalized, tries = kind == "show" ? Tries(d) : 42 };
                }
            if (sites != null)
            {
                string id; if (May("shrine") && DayClock.Within(hour, 6f, 9f) && Shrines.TryGetValue(here, out id) && !none_.Contains("shrine" + id) && (only != null || Chance(id.Length * 7 + id[0], day) < 0.6f))
                { var s = sites.Find(id); if (s != null && Beings.Flat(s.stand, you) < near) { near = Beings.Flat(s.stand, you); var o = s.at - s.stand; o.y = 0f; best = new Scene { kind = "shrine", key = "shrine" + id, site = s, want = s.stand, look = s.at, fore = o.sqrMagnitude > 0.01f ? o.normalized : Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward, tries = 36 }; } }
                if (May("road") && DayClock.Within(hour, 8f, 17f) && LairKeeper.Here != null && LairKeeper.Here.Dead && !none_.Contains("road"))
                { var s = sites.Find("terror_" + here); if (s != null) { bool by = s.way == null || s.way.Length == 0; var at = by ? s.stand : s.way[0]; if (Beings.Flat(at, you) < near) { near = Beings.Flat(at, you); best = new Scene { kind = "road", key = "road", site = s, want = at, fore = Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward, tries = 48 }; } } }
            }
            More(you, hour, ref near, ref best); if (best == null) return; float wide = best.kind == "show" && !AsItWas ? Wide + 6f : 26f; var world = TileStreamer.World; if (world != null && !world.ReadyRound(best.want, wide - 2f)) return; scene = best; Lay(best); Walked(best.want, wide);
        }

        /// <summary>Kept while you are near and its hours last. Whoever comes or goes does it unseen.</summary>
        void Mind(Vector3 you, float hour)
        {
            if (Beings.Flat(scene.want, you) > Hides) { Drop(); return; } if (!scene.found) return; bool on = !Wet && DayClock.Within(hour, scene.from, scene.until);
            foreach (var p in scene.parts)
            {
                if (on && !p.off && !p.body.Here) { if (Beings.Body.Out < MostOut && Beings.Unseen(p.spot) && (Many > 0 || Beings.Unseen(scene.middle)) && p.body.Come(transform, p.spot, p.yaw)) { p.faces = p.yaw; if (p.does == Does.Fights) Arm(p); Equip(p, Array.IndexOf(scene.parts, p)); if (puff <= 0f || scene.kind != "pills") puff = Time.time + 40f + 40f * UnityEngine.Random.value; } }
                else if ((!on || p.off) && p.body.Here && Beings.Unseen(p.body.t.position) && (Many > 1 || Beings.Unseen(scene.middle))) Leave(p); // what lies there comes with the first and goes with the last
            }
            Crowd.Lent = Many; if (Many == 0 && (!on || Leaving == scene.parts.Length)) Drop();
        }

        // ------------------------------------------------------------ what each is made of

        static Part P(string who, float x, float z, float turn, Does does) { return new Part { who = who, at = new Vector2(x, z), turn = turn, does = does, body = new Beings.Body(who) }; }
        static Prop O(string name, Action<HandMesh> how, float x, float z, float turn = 0f) { return new Prop { name = name, how = how, at = new Vector2(x, z), turn = turn }; }
        static readonly Prop[] Nothing = new Prop[0];

        void Lay(Scene s)
        {
            s.right = new Vector3(s.fore.z, 0f, -s.fore.x); s.yaw = Beings.Yaw(s.fore); puff = 0f; beat = -1; blow = 0; if (LayMore(s)) return;
            switch (s.kind)
            {
                case "show":
                    s.from = 16f; s.until = 20f; HandSound.Ready(HandSound.Of.Wood);
                    s.parts = new[] { P("discipleMale", -0.95f, 0f, 90f, Does.Fights), P("discipleFemale", 0.95f, 0f, -90f, Does.Fights), P("farmer", -2.7f, 1.7f, 0f, Does.Watches), P("townswoman", 2.6f, 1.9f, 0f, Does.Watches), P("childBoy", 1.5f, 2.6f, 0f, Does.Watches) };
                    s.props = new[] { O("show mat", Mat, 0f, 0f), O("coin bowl", Bowl, -0.5f, 1.5f) }; break;
                case "shrine":
                    s.from = 6f; s.until = 9.5f; s.parts = new[] { P("oldWoman", -0.5f, 0f, 0f, Does.Stands), P(Chance(day, 3) < 0.5f ? "farmer" : "townswoman", 0.5f, -0.25f, 0f, Does.Stands) }; s.props = new[] { O("incense bowl", Incense, 0f, 0.8f) }; break;
                case "road":
                    s.from = 8f; s.until = 17.5f; s.parts = new[] { P("porter", -0.6f, 0f, 65f, Does.Talks), P("townswoman", 0.6f, 0.1f, -65f, Does.Talks) }; s.props = new[] { O("carrying pole", Load, 0f, -1.1f, 8f), O("bundles", Bundles, 1.7f, 0.1f, -25f) }; break;
                default:
                    s.from = 9.5f; s.until = 17f; s.parts = new[] { P("sectElder", -0.6f, 0f, 80f, Does.Talks), P("discipleMale", 0.6f, 0f, -80f, Does.Talks) }; s.props = Nothing; break;
            }
        }

        // ------------------------------------------------------------ a place for it

        /// <summary>Where the townsfolk walk and stand near there, and the doors, looked through once.</summary>
        void Walked(Vector3 about, float Far)
        {
            ways.Clear(); doors.Clear(); foreach (var d in Doorway.All) if (d != null) { var at = d.DoorAt; if (Beings.Flat(at, about) < Far + 4f) doors.Add(at); } var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd == null || crowd.people == null) return;
            foreach (var q in crowd.people)
            {
                int n = q.path.Length; if (n == 0 || n < 80 && Beings.Flat(q.path[0], about) > Far + 2f * n) continue;
                for (int k = 0; k < n; k++) { var a = q.path[k]; if (Mathf.Abs(a.x - about.x) > Far || Mathf.Abs(a.z - about.z) > Far) continue; var b = q.path[(k + 1) % n]; ways.Add(new Vector4(a.x, a.z, b.x, b.z)); }
                for (int k = 0; k + 1 < q.home.Length; k++) { var a = q.home[k]; if (Mathf.Abs(a.x - about.x) > Far || Mathf.Abs(a.z - about.z) > Far) continue; var b = q.home[k + 1]; ways.Add(new Vector4(a.x, a.z, b.x, b.z)); }
            }
        }

        static readonly float[] Sides = { 0f, 3f, -3f, 6f, -6f, 9f, -9f };

        /// <summary>The next place that might do; one a frame.</summary>
        Vector3 Next(Scene s)
        {
            int i = s.tried++; Vector3 more; if (NextMore(s, i, out more)) return more;
            if (s.kind == "show") return s.want + s.fore * (6.5f + 2f * (i / 7)) + s.right * Sides[i % 7];
            if (s.kind == "pills") return s.want + s.fore * (2.8f + 0.8f * (i % 6)) + s.right * ((i / 6 % 2 == 0 ? 1f : -1f) * (2f + 0.9f * (i / 12)));
            if (s.kind == "shrine") return s.want - s.fore * (0.9f * (i / 12)) + s.right * ((i % 2 == 0 ? 1f : -1f) * (1.9f + 0.8f * (i % 12 / 2)));
            float a = (i % 12) * 30f + (i / 12) * 15f; return s.want + Quaternion.Euler(0f, a, 0f) * Vector3.forward * (3.5f + 1.6f * (i / 12) + (s.site.way == null || s.site.way.Length == 0 ? 6f : 0f));
        }

        void Seek()
        {
            var s = scene; if (s.kind == "show" && !AsItWas) { SeekBout(); return; } if (s.tried >= s.tries) { none_.Add(s.key); Debug.Log("[Bystanders] no level, free place for " + s.key + " in " + here); Drop(); return; }
            var p = Next(s); Vector3 mid; if (!(s.open ? Below(p, out mid) : Beings.Ground(p, 1.8f, 2.6f, false, out mid))) return; float yaw = s.yaw; if (s.kind == "road") yaw = Beings.Yaw(s.want - mid); else if (s.kind == "shrine") yaw = Beings.Yaw(s.look - mid);
            var q = Quaternion.Euler(0f, yaw, 0f); foreach (var a in s.parts) if (!Fits(s, mid + q * new Vector3(a.at.x, 0f, a.at.y), mid.y, 0.34f, out a.spot)) return;
            foreach (var o in s.props) { Vector3 at; if (!Fits(s, mid + q * new Vector3(o.at.x, 0f, o.at.y), mid.y, 0.3f, out at)) return; o.where = Matrix4x4.TRS(at, Quaternion.Euler(0f, yaw + o.turn, 0f), Vector3.one); }
            if (!FitsMore(s, mid, yaw)) return; s.middle = mid; s.yaw = yaw; s.found = true; foreach (var a in s.parts) a.yaw = a.does == Does.Watches ? Beings.Yaw(mid - a.spot) : yaw + a.turn; // whoever watches looks at the middle
        }

        bool Fits(Scene s, Vector3 p, float level, float wide, out Vector3 at, float slope = 0f, List<Vector4> of = null)
        {
            bool hot; if (!Beings.Ground(p, 1.4f, 1.4f, false, out at) || Mathf.Abs(at.y - level) > (slope > 0f ? slope : s.kind == "show" ? 0.1f : 0.3f) || Waters.Over(at, out hot) > at.y - 0.05f || !Beings.Room(at, wide)) return false;
            foreach (var w in of ?? ways) if (Beside(w, at) < 0.85f) return false;
            foreach (var d in doors) if (Beings.Flat(d, at) < 2.1f && Mathf.Abs(d.y - at.y) < 3f) return false;
            var sites = Sites.Here; if (sites != null) foreach (var o in sites.sites) if (o.kind != "land" && o.kind != "hunt" && Beings.Flat(o.stand, at) < (o == s.site ? 1.3f : 2.2f)) return false;
            if (Folk.Here != null) foreach (var o in Folk.Here.People) if (Beings.Flat(o.at, at) < 1.8f || Beings.Flat(Folk.OwnPlace(o), at) < 1.8f) return false; return !Wilds.Grown(at, at, 0.4f);
        }
        static float Beside(Vector4 w, Vector3 p) { float x = w.z - w.x, z = w.w - w.y, l = x * x + z * z, t = l > 0.001f ? Mathf.Clamp01(((p.x - w.x) * x + (p.z - w.y) * z) / l) : 0f; x = w.x + x * t - p.x; z = w.y + z * t - p.z; return Mathf.Sqrt(x * x + z * z); }

        // ------------------------------------------------------------ what they do

        const float Round = 72f, Fighting = 50f, Beat = 1.7f;
        bool Rests { get { return (scene == null || scene.kind != "wagons") && Mathf.Repeat(Time.time, Round) > Fighting; } }

        void Live(Part p, int i, Vector3 you)
        {
            if (LiveMore(p, i, you) || !p.body.Here) return; float want = p.yaw; bool by = Beings.Flat(you, p.spot) < 2.3f, scolds = scene.kind == "pills" && Time.time > puff && Time.time < puff + 14f;
            if (p.does == Does.Fights && !Rests) p.body.Do("SwordReady", 0.25f);
            else if (scolds) { float t = Time.time - puff; if (t < 3.5f) want = Beings.Yaw(scene.door - p.spot); p.body.Do(i == 0 && t > 3.5f ? "Talk" : t < 3.5f ? "Stand" : "Wait", 0.3f, i == 0 && t > 3.5f ? 1.25f : 1f); }
            else if (by && p.does != Does.Fights) { want = Beings.Yaw(you - p.spot); p.body.Do("Wait"); }
            else if (p.does == Does.Talks) p.body.Do(Mathf.FloorToInt(Time.time / 5f) % 2 == i % 2 ? "Talk" : "Wait", 0.5f);
            else p.body.Do(p.does == Does.Stands || p.who == "childBoy" ? "Stand" : "Wait", 0.5f);
            if (Mathf.Abs(Mathf.DeltaAngle(p.faces, want)) < 0.3f) return; p.faces = Mathf.LerpAngle(p.faces, want, 1f - Mathf.Exp(-3.5f * Time.deltaTime)); p.body.t.rotation = Quaternion.Euler(0f, p.faces, 0f);
        }

        /// <summary>A staff in the hand, where a sword would be. Without one there is no bout to see, and they only stand.</summary>
        void Arm(Part p)
        {
            var hand = Figure.Find(p.body.t, "SwordHand"); if (hand == null) { p.does = Does.Stands; return; } p.staff = new GameObject("Staff"); p.staff.transform.SetParent(hand, false); p.staff.transform.localScale = Vector3.one / Mathf.Max(1e-4f, hand.lossyScale.x);
            p.staff.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("staff", Staff); p.staff.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        static readonly string[] Cuts = { "SwordCut1", "SwordCut2", "SwordCut3", "SwordCut4" };

        /// <summary>Two blows each by turns, the other parries, and wood on wood; then a rest while the bowl goes round.</summary>
        void Bout(Vector3 you)
        {
            Part a = scene.parts[0], b = scene.parts[1]; if (a.staff == null || b.staff == null || a.off || b.off || Rests || !a.body.Here || !b.body.Here) { beat = -1; return; }
            float time = Mathf.Repeat(Time.time, Round) / Beat, into = (time - Mathf.Floor(time)) * Beat; int n = Mathf.FloorToInt(time); if (n % 9 == 8) return; // a breath, and round each other with their eyes
            if (n != beat) { bool late = into > 0.2f; beat = n; blow = late ? 4 : 0; } var by = n / 2 % 2 == 0 ? a : b; var to = by == a ? b : a; int k = (n * 3 + n / 4) % 4;
            if (blow == 0) { by.body.figure.Once(Cuts[k], 0.1f, 0.75f); blow = 1; }
            else if (blow == 1 && into > 0.12f) { to.body.figure.Once("SwordParry", 0.1f, 0.75f); blow = 2; }
            else if (blow == 2 && into > 0.5f) { Blows++; float off = Beings.Flat(you, scene.middle); if (off < 24f) HandSound.Play(HandSound.Of.Wood, 0.2f * (1f - off / 24f), 1.25f + 0.1f * k); blow = 3; }
            else if (blow == 3 && into > 0.62f) { by.body.figure.Once("SwordRecover" + (k + 1), 0.08f, 0.6f); blow = 4; }
        }

        static readonly Color[] Wrong = { new Color(0.42f, 0.62f, 0.3f), new Color(0.55f, 0.36f, 0.62f), new Color(0.72f, 0.5f, 0.22f) };
        int thrown;

        void Pills(Vector3 you)
        {
            if (Many < 2 || Time.time < puff) { thrown = 0; return; } float t = Time.time - puff;
            if (thrown == 0 && Beings.Flat(you, scene.door) > 32f) { puff = Time.time + 5f; return; } // not while nobody is there to see it
            if (thrown < 5 && t > thrown * 0.45f)
            {
                if (bits == null) bits = new HandBits(); var tint = Wrong[Mathf.Abs(Own(scene.door) + Puffs) % 3]; var o = scene.kind == "pills" ? (scene.middle - scene.door) : Vector3.forward; o.y = 0f; float off = Beings.Flat(you, scene.door);
                bits.Throw(HandBits.Sort.Steam, scene.door + Vector3.up * 2.3f + o.normalized * 0.3f, o.normalized * 0.5f + Vector3.up * 0.9f, 0.5f, 0.8f, 0.45f, 4f, tint, tint * 0.7f, scene.door.y); if (thrown == 0) { Puffs++; HandSound.Play(HandSound.Of.Hiss, 0.3f * (1f - off / 40f), 0.7f); } thrown++;
            }
            if (t > 16f) { puff = Time.time + 240f + 180f * UnityEngine.Random.value; thrown = 0; }
        }

        // ------------------------------------------------------------ what lies about

        static Color I(string hex) { return HandMesh.Ink(hex); }
        static readonly Action<HandMesh> Mat = h =>
        {
            h.Box(new Vector3(0f, -0.03f, 0f), new Vector3(3f, 0.12f, 1.7f), I("#8a7146")); h.Box(new Vector3(0f, -0.026f, 0.8f), new Vector3(3.01f, 0.12f, 0.09f), I("#6f3a2c")); h.Box(new Vector3(0f, -0.026f, -0.8f), new Vector3(3.01f, 0.12f, 0.09f), I("#6f3a2c"));
        };
        static readonly Action<HandMesh> Bowl = h =>
        {
            h.Turned(Vector3.zero, I("#5d4a38"), 10, new Vector2(0.06f, 0f), new Vector2(0.13f, 0.06f), new Vector2(0.15f, 0.1f), new Vector2(0.13f, 0.09f), new Vector2(0f, 0.045f)); for (int i = 0; i < 5; i++) h.Turned(new Vector3(0.05f * Mathf.Cos(i * 1.7f), 0.055f + 0.006f * i, 0.05f * Mathf.Sin(i * 1.7f)), I("#a07c3a"), 7, new Vector2(0.02f, 0f), new Vector2(0.02f, 0.005f), new Vector2(0f, 0.005f));
        };
        static readonly Action<HandMesh> Incense = h =>
        {
            h.Turned(Vector3.zero, I("#4d5550"), 10, new Vector2(0.07f, 0f), new Vector2(0.12f, 0.07f), new Vector2(0.1f, 0.13f), new Vector2(0.08f, 0.11f), new Vector2(0f, 0.11f));
            for (int i = 0; i < 3; i++) { var foot = new Vector3((i - 1) * 0.03f, 0.1f, 0f); var tip = foot + new Vector3((i - 1) * 0.02f, 0.2f, 0f); h.Rod(foot, tip, 0.003f, 0.003f, I("#7a4a35"), I("#7a4a35"), 4); h.Rod(tip, tip + Vector3.up * 0.01f, 0.004f, 0.004f, HandMesh.Ink("#d9743a", 0.8f), HandMesh.Ink("#d9743a", 0.8f), 4); }
        };
        static readonly Action<HandMesh> Load = h =>
        {
            for (int s = -1; s <= 1; s += 2) { h.Turned(new Vector3(0.75f * s, 0f, 0f), I("#9a7d4e"), 10, new Vector2(0.17f, 0f), new Vector2(0.25f, 0.2f), new Vector2(0.24f, 0.32f), new Vector2(0.21f, 0.28f), new Vector2(0f, 0.28f)); h.Lump(new Vector3(0.75f * s, 0.32f, 0f), new Vector3(0.36f, 0.16f, 0.34f), I(s < 0 ? "#6c7a45" : "#9c8a6a"), 7 + s); }
            h.Rod(new Vector3(-0.85f, 0.42f, 0.03f), new Vector3(0.85f, 0.42f, -0.02f), 0.02f, 0.02f, I("#7b6034"));
        };
        static readonly Action<HandMesh> Bundles = h => { h.Lump(new Vector3(0f, 0.16f, 0f), new Vector3(0.5f, 0.34f, 0.38f), I("#54607a"), 3); h.Lump(new Vector3(0.32f, 0.12f, 0.16f), new Vector3(0.32f, 0.26f, 0.3f), I("#8b5f45"), 5); h.Rod(new Vector3(-0.2f, 0.33f, 0f), new Vector3(0.2f, 0.33f, 0f), 0.02f, 0.02f, I("#3d4458")); };
        static readonly Action<HandMesh> Staff = h => h.Rod(new Vector3(0f, -0.62f, 0f), new Vector3(0f, 1.05f, 0f), 0.017f, 0.015f, I("#8a6a3e"));
    }
}
