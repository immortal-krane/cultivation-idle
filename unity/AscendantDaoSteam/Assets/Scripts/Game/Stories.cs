// Side stories: a place's old tale made to matter on the ground. Each story is a few beats written as data
// (Stories.Book.cs); a beat waits for something the game already knows (where the player is, the hour, the weather,
// the seat they sit at, who has just spoken to them, what the engine says is found, searched or met) and then shows a
// line, a note in the Discovered style, or asks the use key to read or look. A few places also change with the hour
// (a bowl of rice at dawn, a bowl that fills at dusk, a bell that rings on still nights), made here as wonders are.
//
// Nothing here is kept in the save and nothing is paid. Whether a step is done is asked of the engine (Engine.Beside's
// `done`: a landmark or hidden place found, a secret searched, a person met), so it is the save's own record. What is
// only seen (a line already shown, a press counted at the chest) lasts until the game is closed, and is shown again
// in a later sitting only while the engine still says the story's end is not reached.
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-40)] // after Folk (-53) and Rig (-50): Folk's answers for the frame are in
    public sealed partial class Stories : MonoBehaviour
    {
        /// <summary>One moment of a story. Every condition left at its default is not asked.</summary>
        public sealed class Beat : Moment
        {
            /// <summary>Its name within the story, for `after` and the checks.</summary>
            public string name = "";
            /// <summary>Where: a kept place's id, a named person's id (their stand), or a point (`point` true, `en` east and north as the plans write them).</summary>
            public string site = "", cast = ""; public Vector2 en; public bool point;
            /// <summary>Metres round the place, flat.</summary>
            public float within = 10f;
            /// <summary>"", "wet" (rain or snow falling), "dry" (none falling) or "still" (none falling and little wind).</summary>
            public string sky = "";
            /// <summary>Kneeling at the seat of this name (Acts), for `sat` seconds.</summary>
            public string seat = ""; public float sat = 4f;
            /// <summary>Just spoken with: "towns" (anybody of this land's crowd), "cast|id" or "elder|id". The line follows theirs.</summary>
            public string spoke = "";
            /// <summary>The moment a find is made (Folk.Found turns to this id): once in a life, as the engine answers a find once.</summary>
            public string found = "";
            /// <summary>Asked with the use key: "read", "look" or "ring", and the words beside the key. Only once the place is found.</summary>
            public string verb = "", ask = "";
            /// <summary>A wonder has to have seen something in this sitting (Stories.Sign): a lamp looked at, a stone head turned.</summary>
            public string sign = "";
            /// <summary>Presses of the use key at this secret that are answered with `line` before the search goes through.</summary>
            public int hold;
            /// <summary>`dry`: only with their feet out of the water. `alone`: the beast at their side goes off behind them while they sit there.</summary>
            public bool dry, alone;
            /// <summary>Asked anywhere on the way from where one stands to the place: what it is about lies between the two (the Shrine in the Reeds has 17 m of water before it).</summary>
            public bool way;
            /// <summary>Whose words (a name over the line), and the line. `note`: the small word over the story's name across the screen.</summary>
            public string who = "", line = "", note = "";
            /// <summary>A thing in a cavern (Stories.Below.cs): where, in the cavern's own frame.</summary>
            internal Vector3 cave;
            /// <summary>Of the small stories (Stories.Things.cs): asked at this small thing, and shut while it does not stand; said by this person set down for it (verb "talk"); in this cavern, at `cave`.</summary>
            public string prop = "", body = "", room = "";
            /// <summary>Seconds they have to stand there. `again`: said every time it is asked. `act`: what the cultivator does as they press. `waits`: shut until the owner has decided something about it.</summary>
            public float stay; public bool again, waits; public string act = "";
            internal string key, land; internal int place; internal bool small;
        }

        public sealed class Story { public string id, land, title; /* small things without which none of it is told, by their ids */ public string things = ""; public Beat[] beats; }

        public static Stories Here { get; private set; }
        /// <summary>For the checks (-stories): every beat is written to the log as it shows, and the seat waits are short.</summary>
        public static bool Loud;
        /// <summary>For the checks (-stories without -turns): each line stands only a moment, but still has its turn.</summary>
        public static bool Hurry;
        /// <summary>A story is asking the use key now; Folk leaves the foot of the screen to it (see INTEGRATE.md, Folk.Tell).</summary>
        public static bool Speaking { get { return Here != null && Here.asking != null; } }
        /// <summary>For the checks: the beats shown in this sitting.</summary>
        public IEnumerable<string> Shown_ { get { return shown; } }
        /// <summary>For the checks (kept only with -stories): each line told to its end, in which land and when it began and ended, and how long of the time it asked for it could be read.</summary>
        public sealed class Told { public string key, land; public float began, ended, asked, had; }
        public readonly List<Told> Told_ = new List<Told>();
        public string Telling_ { get { return telling != null ? telling.beat.key : ""; } }
        public bool Busy_ { get { return telling != null || cut.Count > 0 || due.Count > 0; } }
        public bool Waits_(string key) { foreach (var d in due) if (d.Value.key == key) return true; return false; }

        readonly HashSet<string> shown = new HashSet<string>();
        readonly Dictionary<string, bool> done = new Dictionary<string, bool>();
        readonly Dictionary<string, int> held = new Dictionary<string, int>();
        readonly List<KeyValuePair<float, Beat>> due = new List<KeyValuePair<float, Beat>>();
        readonly List<Beat> here = new List<Beat>();
        readonly Dictionary<string, Story> byId = new Dictionary<string, Story>();
        string land = "", lastFound = "", seatAt = "", lastNear = ""; float look, poll, seatSince; Beat asking;

        /// <summary>A line at the head of the screen, and the seconds it must still be seen.</summary>
        sealed class Turn { public Beat beat; public string words; public float asked, left, had, began; }
        Turn telling; readonly List<Turn> cut = new List<Turn>(); // cut short by a line the player asked for: they come back after it

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Stories"); DontDestroyOnLoad(go); Here = go.AddComponent<Stories>();
            Loud = Route.Flag("-stories"); Hurry = Loud && !Route.Flag("-turns");
        }

        void Awake()
        {
            NameCaves();
            foreach (var s in Book)
            {
                byId[s.id] = s;
                for (int i = 0; i < s.beats.Length; i++) { var b = s.beats[i]; b.story = s.id; b.land = s.land; b.key = s.id + "/" + b.name; b.place = i; b.small = Array.IndexOf(First, s) < 0; Tie(b); }
            }
            TieThings();
        }

        void OnDestroy() { Companion.Waits = false; LetSights(); LetThings(); if (Here == this) Here = null; }

        static float Reading(string s) { return Mathf.Clamp(2.5f + s.Length * 0.055f, 4f, 18f); } // as Folk.Reading
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static Vector3 Unity(Vector2 en) { return new Vector3(-en.x, 0f, -en.y); } // the plans' east and north, as the world lies

        void Update()
        {
            var folk = Folk.Here; var keeper = folk != null ? folk.keeper : null;
            if (keeper == null || !keeper.Living || !keeper.Engine.Folk) { Quiet(keeper); return; }
            var now = Land.Now; string id = now != null ? now.id : "";
            if (id != land)
            {
                Quiet(keeper); LetSights(); LetThings(); land = id; poll = 0f; done.Clear(); here.Clear();
                if (id.Length > 0) due.RemoveAll(d => d.Value.land != id && d.Value.found.Length == 0 && d.Value.spoke.Length == 0); // a find and what somebody said are still told; a line about where one stands comes again there
                foreach (var s in Book) if (s.land == land) here.AddRange(s.beats);
                SetThings();
            }
            Pour(keeper);
            if (land.Length == 0) return;
            float hour = keeper.clock != null ? keeper.clock.hour : 10f;
            Sights(hour); Days(hour); Things(folk, keeper, hour);
            if (here.Count == 0 && below.Length == 0 && Underground.Now == null) return;

            if (folk.Found != lastFound) { lastFound = folk.Found; poll = 0f; foreach (var b in here) if (b.found.Length > 0 && b.found == lastFound) Later(b, 6.5f); } // after the engine's own words and the Discovered moment
            if (Time.unscaledTime >= poll) { poll = Time.unscaledTime + 5f; Ask(keeper.Engine); }
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.25f; Look(folk, keeper, hour); }
        }

        void LateUpdate()
        {
            var folk = Folk.Here; if (asking == null || folk == null || folk.keeper == null) return;
            if (folk.keeper.Hud.MenuOpen) return;
            folk.keeper.Hud.Say(asking.ask, null, true); // after Folk's own word for the frame, so this one is what shows
        }

        // ------------------------------------------------------------ what the engine says is done

        void Ask(EngineHost engine)
        {
            foreach (var b in here) { Want(engine, b.needs); Want(engine, b.unless); }
            foreach (var p in props) { Want(engine, p.needs); Want(engine, p.unless); } foreach (var p in bodies) { Want(engine, p.needs); Want(engine, p.unless); }
        }

        void Want(EngineHost engine, string what)
        {
            if (what.Length == 0) return; int bar = what.IndexOf('|'); if (bar < 0) return;
            string kind = what.Substring(0, bar), id = what.Substring(bar + 1), of = land;
            engine.Beside(kind, id, v => { if (v != null && of == land) done[what] = Hunts.B(v, "done"); });
        }

        bool Done(string what) { bool d; return what.Length > 0 && done.TryGetValue(what, out d) && d; }

        // ------------------------------------------------------------ the beats

        void Look(Folk folk, SaveKeeper keeper, float hour)
        {
            var rig = keeper.rig; if (rig == null || rig.walker == null) return;
            var you = rig.walker.transform.position; var sites = Sites.Here;
            var acts = Acts.Here; var sitting = acts != null && acts.At != null && acts.At.kind == "seat" ? acts.At.name ?? "" : ""; seatId = sitting.Length > 0 ? acts.At.id ?? "" : "";
            if (sitting != seatAt) { seatAt = sitting; seatSince = Time.unscaledTime; }
            Companion.Waits = sitting.Length > 0 && here.Exists(b => b.alone && string.Equals(sitting, b.seat, StringComparison.OrdinalIgnoreCase) && (shown.Contains(b.key) || !Done(b.unless)));
            Beat ask = null, tells = null; float least = float.MaxValue; if (folk.Spoke.Length == 0 && !folk.PageOpen) told = false; if (folk.Near_.Length > 0) lastNear = folk.Near_; else if (!folk.PageOpen && folk.Spoke.Length == 0) lastNear = ""; // Folk forgets who is beside while their page is open
            foreach (var b in here)
            {
                if (b.found.Length > 0 || b.hold > 0 || shown.Contains(b.key) && !b.again || Waiting(b)) continue;
                if (b.small && Alone.Length > 0 && b.story != Alone) continue;
                if (b.waits || !Fits(b, hour) || Shut(b)) continue;
                if (!Sky(b.sky) || b.sign.Length > 0 && !signs.Contains(b.sign)) continue;
                if (b.dry && Waters.Over(you, out _) - you.y > 0.1f) continue;
                if (b.seat.Length > 0 && (!string.Equals(seatAt, b.seat, StringComparison.OrdinalIgnoreCase) && seatId != b.seat || Time.unscaledTime - seatSince < (Loud ? 1f : b.sat))) continue;
                bool anywhere = b.seat.Length > 0 || b.spoke.Length > 0 && b.site.Length == 0 && b.cast.Length == 0 && !b.point && b.prop.Length == 0 && b.body.Length == 0 && b.room.Length == 0; // a seat is found by Acts, a talk by Folk: wherever they are
                Vector3 at = you; if (!anywhere && (!Where(b, sites, you, out at) || Flat(at, you) > b.within || Set(b) && Mathf.Abs(at.y - you.y) > 2.6f)) { stood.Remove(b.key); continue; }
                if (b.stay > 0f) { float since; if (!stood.TryGetValue(b.key, out since)) { stood[b.key] = Time.unscaledTime; continue; } if (Time.unscaledTime - since < (Loud ? 1f : b.stay)) continue; }
                if (b.body.Length > 0 && (telling != null && telling.beat.story == b.story || due.Exists(d => d.Value.story == b.story))) continue; // they are still speaking
                if (b.spoke.Length > 0)
                {
                    // Many answer with a page, not a line: a named person, an elder who will hear them, whoever keeps a stall, a gate or an inn. It is theirs, not one's own bag opened beside them.
                    bool page = Theirs(b.spoke, folk.PageOf);
                    if (!page && (folk.Spoke.Length == 0 || !Theirs(b.spoke, folk.Near_.Length > 0 ? folk.Near_ : lastNear))) continue;
                    if (b.small) { if (!told && (tells == null || Presses(b) > Presses(tells))) tells = b; continue; } // of the small stories one at a talk
                    told = true; Later(b, page ? 1f : Reading(folk.Spoke)); continue; // theirs first, then this (Pour waits while the page is open)
                }
                if (b.verb.Length > 0) { float d = Flat(at, you); if (ask == null || d < least - 0.3f) { ask = b; least = d; } continue; } // two things side by side: the nearer one
                Later(b, 0f);
            }
            if (tells != null && !told) { told = true; Later(tells, folk.PageOpen ? 1f : Reading(folk.Spoke)); }
            var seen = Below(rig, you); if (ask == null || ask.room.Length == 0) ask = seen ?? ask; // underground, what is before them there
            if (ask != null && !OldTales && (Acts.Working || ask.again && acts != null && acts.Says)) ask = null; // the key is the seat's or the work's there: nothing is asked that it would not answer
            if (ask != asking) { if (asking != null && ask == null) keeper.Hud.Say(null, null, false); asking = ask; }
        }

        bool Theirs(string spoke, string who) { return spoke == "towns" ? who.StartsWith("towns|" + land + "|", StringComparison.Ordinal) : who == spoke || spoke.StartsWith("spot|", StringComparison.Ordinal) && who.StartsWith(spoke + "@", StringComparison.Ordinal); } // somebody of a new place: its key ends in the hour

        bool Waiting(Beat b) { foreach (var d in due) if (d.Value == b) return true; return false; }

        static bool Sky(string sky)
        {
            if (sky.Length == 0) return true; var w = Weather.Here; if (w == null) return sky != "wet";
            bool falling = w.Falling > 0.05f;
            return sky == "wet" ? falling : sky == "dry" ? !falling : !falling && w.Wind < 0.2f;
        }

        bool Where(Beat b, Sites sites, Vector3 you, out Vector3 at)
        {
            at = Vector3.zero;
            if (b.prop.Length > 0) return Stands(b.prop, out at);
            if (b.body.Length > 0) return Present(b.body, out at);
            if (b.room.Length > 0) { var u = Underground.Now; if (u == null || !u.Loaded || u.Room != b.room) return false; at = u.Plan.transform.TransformPoint(b.cave); return true; }
            if (b.point) { at = Unity(b.en); return true; }
            if (b.cast.Length > 0) { foreach (var p in Folk.Places(land)) if (p.Key == b.cast) { at = p.Value; return true; } return false; }
            if (b.site.Length > 0) { var s = sites != null ? sites.Find(b.site) : null; if (s == null) return false; at = b.verb.Length > 0 ? s.at : s.stand; if (b.way && !OldTales) at = Between(s.stand, s.at, you); return true; }
            return b.seat.Length > 0; // a seat is found by Acts, wherever it is
        }

        /// <summary>The point nearest to them on the way from where one stands to the place itself.</summary>
        static Vector3 Between(Vector3 stand, Vector3 to, Vector3 you)
        {
            var on = to - stand; on.y = 0f; var d = you - stand; d.y = 0f; float far = on.sqrMagnitude;
            return far < 0.01f ? to : stand + (to - stand) * Mathf.Clamp01(Vector3.Dot(d, on) / far);
        }

        void Later(Beat b, float wait) { if (!shown.Contains(b.key) && !Waiting(b)) due.Add(new KeyValuePair<float, Beat>(Time.unscaledTime + wait, b)); }

        /// <summary>One line at a time, each until it could be read. A word of the game's own may cover one (it can be urgent): the line comes back after it.</summary>
        void Pour(SaveKeeper keeper)
        {
            var hud = keeper.Hud; if (hud.MenuOpen || Bare.On) return; // nothing is read behind a page, nor on a cleared screen
            string on = hud.Toasted;
            if (telling != null)
            {
                if (on == telling.words) { telling.left -= Time.unscaledDeltaTime; telling.had += Time.unscaledDeltaTime; if (telling.left <= 0f) Over(keeper); return; }
                if (on.Length > 0) return;
                if (telling.left > 1f) { telling.left = Mathf.Max(telling.left, 3f); hud.Toast(telling.words, telling.left); return; }
                Over(keeper); return;
            }
            if (on.Length > 0) return;
            if (cut.Count > 0) { telling = cut[cut.Count - 1]; cut.RemoveAt(cut.Count - 1); return; }
            int best = -1;
            for (int i = 0; i < due.Count; i++)
                if (Time.unscaledTime >= due[i].Key && !Earlier(due[i].Value) && (best < 0 || Weight(due[i].Value) < Weight(due[best].Value))) best = i;
            if (best < 0) return;
            var b = due[best].Value; due.RemoveAt(best); Show(keeper, b);
        }

        /// <summary>Which of those waiting goes first: a tale's end, then what a find is, then what somebody says, then the rest; of a kind, who waits longest.</summary>
        static int Weight(Beat b) { return b.note.Length > 0 ? 0 : b.found.Length > 0 ? 1 : b.who.Length > 0 ? 2 : 3; }

        /// <summary>A tale is told in its own order: an earlier line of it still waits.</summary>
        bool Earlier(Beat b) { foreach (var d in due) if (d.Value.story == b.story && d.Value.place < b.place) return true; return false; }

        void Show(SaveKeeper keeper, Beat b)
        {
            if (!shown.Add(b.key) && !b.again) return; Marked(b);
            Debug.Log("[Stories] beat " + b.key + (Loud ? " at " + (keeper.clock != null ? keeper.clock.hour.ToString("0.00") : "?") : ""));
            if (b.line.Length == 0) { Named(keeper, b); return; }
            string words = b.who.Length > 0 ? "<b>" + b.who + "</b>\n" + b.line : b.line; float asks = Hurry ? 1.2f : Reading(words);
            telling = new Turn { beat = b, words = words, asked = asks, left = asks, began = Time.unscaledTime }; keeper.Hud.Toast(words, asks);
        }

        /// <summary>A line has been read: the name of its tale, if it was the last, and room for the next.</summary>
        void Over(SaveKeeper keeper)
        {
            var t = telling; if (t.beat.note.Length > 0 && keeper.Hud.DiscoveryUp) return; // one name across the screen at a time as well
            telling = null; Named(keeper, t.beat);
            if (!Loud) return;
            Told_.Add(new Told { key = t.beat.key, land = land, began = t.began, ended = Time.unscaledTime, asked = t.asked, had = t.had });
            Debug.Log("[Stories] read " + t.beat.key + " " + t.had.ToString("0.0") + " of " + t.asked.ToString("0.0") + " s");
        }

        void Named(SaveKeeper keeper, Beat b) { Story s; if (b.note.Length > 0 && byId.TryGetValue(b.story, out s)) keeper.Hud.Discovered(b.note, s.title); }

        void Quiet(SaveKeeper keeper) { Companion.Waits = false; if (asking != null && keeper != null) keeper.Hud.Say(null, null, false); asking = null; }

        // ------------------------------------------------------------ the use key

        /// <summary>The use key, before Folk is asked (Rig.cs): a story's own read or look, or a press held at a secret. True when a story took it.</summary>
        public static bool Before() { return Here != null && Here.Use(); }
        /// <summary>
        /// One rule for the key (Rig.cs): a story's open question first, once; then whichever is nearer, a thing of the room or its place to work (Acts.Find); then the seat.
        /// The line on the screen is the story's own (LateUpdate above), so the key is too: by the hermit's mat it said "Look at the second bowl", and the key sat them down.
        /// What is asked every time (again) would keep the seat from them for good, so it is not asked where a seat or a work has the key (Look).
        /// </summary>
        public static bool Answers() { return KeyIsIts && Here.Use(); }
        /// <summary>A question of a story is on the screen and the key is its own, whatever stands beside it.</summary>
        internal static bool KeyIsIts { get { return !OldTales && Here != null && Here.asking != null && !Here.asking.again && !Acts.Working; } }
        static bool OldTales { get { return oldTales ?? (oldTales = Route.Flag("-oldtales")).Value; } } static bool? oldTales; // the small stories as they were, to see it and the check without

        bool Use()
        {
            var folk = Folk.Here; if (folk == null || folk.keeper == null) return false;
            if (asking != null) { var b = asking; asking = null; folk.keeper.Hud.Say(null, null, false); if (telling != null) { if (telling.beat.story != b.story || telling.beat.verb.Length == 0) cut.Add(telling); telling = null; } Show(folk.keeper, b); return true; } // an answer is given at once
            if (!folk.Says) return false;
            string near = folk.Near_;
            foreach (var b in here)
            {
                if (b.hold <= 0 || "secret|" + b.site != near || Done("secret|" + b.site)) continue;
                int n; held.TryGetValue(b.key, out n); if (n >= b.hold) return false; // this one goes through to the search
                held[b.key] = n + 1; folk.keeper.Hud.Toast(b.line, Reading(b.line));
                if (Loud) Debug.Log("[Stories] held " + b.key + " " + (n + 1) + " of " + b.hold);
                return true;
            }
            return false;
        }

        // ------------------------------------------------------------ places that change with the hour

        /// <summary>By the id of the kept place, as Wonders.ByPlace: made when the player is within its reach, let go when away.</summary>
        static readonly Dictionary<string, Func<Wonders.Wonder>> SightBy = new Dictionary<string, Func<Wonders.Wonder>>
        {
            { "riceMother", () => new RiceBowl() }, { "coiledIdol", () => new VenomBowl() }, { "sunkenShrine", () => new ShrineBell() }, { "deadKingsDial", () => new DialStone() },
            { "cloudWashingSteps", () => new StepLeaves() }, { "serpentStele", () => new NineHeads() }, // Stories.FirstLands.cs
        };

        readonly Dictionary<string, Wonders.Wonder> sights = new Dictionary<string, Wonders.Wonder>();
        readonly List<string> away = new List<string>(); float sightLook;

        void Sights(float hour)
        {
            var cam = Camera.main; if (cam == null) return; var eye = cam.transform.position; var sites = Sites.Here;
            if (Time.unscaledTime >= sightLook && sites != null)
            {
                sightLook = Time.unscaledTime + 0.7f;
                foreach (var pair in SightBy)
                {
                    var s = sites.Find(pair.Key); Wonders.Wonder w; bool has = sights.TryGetValue(pair.Key, out w);
                    float d = s != null ? Vector3.Distance(eye, s.at) : float.MaxValue;
                    if (has) { if (d >= w.Reach * 1.2f && !Wonders.WakeAll) { Let(w); sights.Remove(pair.Key); } continue; }
                    if (s == null) continue; w = pair.Value(); if (d > w.Reach && !Wonders.WakeAll) continue;
                    w.id = s.id; w.at = s.at; w.stand = s.stand; w.top = s.at.y; w.all = Wonders.Here;
                    w.root = new GameObject("Story sight " + s.id).transform; w.root.SetParent(transform, false); w.root.position = s.at;
                    try { w.Begin(); } catch (Exception e) { if (Loud) Debug.LogWarning("[Stories] " + s.id + " not yet: " + e.Message); Destroy(w.root.gameObject); continue; } // tried again in a moment
                    sights[pair.Key] = w;
                }
            }
            foreach (var w in sights.Values) w.Tick(Time.deltaTime, Vector3.Distance(eye, w.at), hour);
        }

        void LetSights() { foreach (var w in sights.Values) Let(w); sights.Clear(); }
        static void Let(Wonders.Wonder w) { try { w.End(); } catch (Exception) { } if (w.root != null) Destroy(w.root.gameObject); }

        /// <summary>Where a small thing is set before a place: `ahead` metres out towards where one stands, on whatever is there.</summary>
        static Vector3 Afore(Wonders.Wonder w, float ahead, float side)
        {
            var f = w.stand - w.at; f.y = 0f; f = f.sqrMagnitude > 0.01f ? f.normalized : Vector3.forward; var right = new Vector3(f.z, 0f, -f.x);
            var p = w.at + f * ahead + right * side; RaycastHit hit;
            if (Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) p.y = hit.point.y; else p.y = w.at.y;
            return p;
        }

        // ---- The stone in the shadow (Mirage Sands): one slab of the sundial's floor is loose. Lifted at noon it stands open, with three marks under it, until one has gone away.
        sealed class DialStone : Wonders.Wonder
        {
            Transform slab; Quaternion flat; float up;
            public override float Reach { get { return 90f; } }
            public override void Begin()
            {
                if (TileStreamer.World == null || !TileStreamer.World.ReadyRound(at, 20f)) throw new Exception("its ground is not in"); // asked again in a moment
                var p = Unity(DialStoneAt); p.y = at.y; p.y = Floor(p, 2.5f); var inward = new Vector3(at.x - p.x, 0f, at.z - p.z).normalized; flat = Quaternion.LookRotation(inward);
                slab = Thing("loose stone", HandMesh.Get("story-dial-stone", h => h.Box(new Vector3(0f, 0.08f, 0.45f), new Vector3(1.2f, 0.08f, 0.9f), HandMesh.Ink("#cbb78f"))), p - inward * 0.45f, new Color(0f, 0f, 0f)); slab.rotation = flat;
                Thing("under the stone", HandMesh.Get("story-dial-marks", Marks), p - inward * 0.45f, new Color(0f, 0f, 0f)).rotation = flat;
            }
            static void Marks(HandMesh h)
            {
                var gold = HandMesh.Ink("#c9973f"); h.Box(new Vector3(0f, 0.025f, 0.45f), new Vector3(1.06f, 0.02f, 0.76f), HandMesh.Ink("#4a3f33"));
                h.Turned(new Vector3(-0.34f, 0.034f, 0.45f), gold, 12, new Vector2(0.09f, 0f), new Vector2(0.09f, 0.006f), new Vector2(0f, 0.006f));
                h.Box(new Vector3(0f, 0.037f, 0.45f), new Vector3(0.36f, 0.006f, 0.03f), gold);
                foreach (float x in new[] { 0.27f, 0.41f }) h.Box(new Vector3(x, 0.037f, 0.45f), new Vector3(0.03f, 0.006f, 0.24f), gold);
                h.Box(new Vector3(0.34f, 0.037f, 0.56f), new Vector3(0.17f, 0.006f, 0.03f), gold);
            }
            public override void Tick(float dt, float near, float hour)
            {
                bool open = Here != null && Here.shown.Contains("noonTomb/stone"); if (up == (open ? 1f : 0f)) return;
                up = Mathf.MoveTowards(up, open ? 1f : 0f, dt * 0.8f); slab.rotation = flat * Quaternion.Euler(-68f * Mathf.SmoothStep(0f, 1f, up), 0f, 0f);
            }
        }

        // ---- The first bowl (Willowmere): at first light a bowl of rice at the Rice Mother's feet; before and after, none.
        sealed class RiceBowl : Wonders.Wonder
        {
            /// <summary>Metres out from her and to the side, measured on the built land by the integrating session.</summary>
            const float Ahead = 1.7f, Side = 0.7f; // on the plinth's front step, beside where the walker stands (judged from the game picture)
            Transform bowl;
            public override float Reach { get { return 160f; } }
            public override void Begin() { bowl = Thing("rice bowl", HandMesh.Get("story-rice-bowl", Bowl), Stories.Afore(this, Ahead, Side), new Color(0f, 0f, 0f)); bowl.gameObject.SetActive(false); }
            static void Bowl(HandMesh h)
            {
                h.Turned(Vector3.zero, HandMesh.Ink("#cdbf9f"), 16, new Vector2(0.07f, 0f), new Vector2(0.15f, 0.05f), new Vector2(0.19f, 0.12f), new Vector2(0.17f, 0.12f));
                h.Turned(new Vector3(0f, 0.06f, 0f), HandMesh.Ink("#f1ead8"), 14, new Vector2(0.17f, 0f), new Vector2(0.12f, 0.08f), new Vector2(0f, 0.11f));
            }
            public override void Tick(float dt, float near, float hour) { bool on = DayClock.Within(hour, 6f, 7f); if (bowl.gameObject.activeSelf != on) bowl.gameObject.SetActive(on); }
        }

        // ---- Where the Venom Goes (Venom Jungle): the idol's bowl is full from dusk to the small hours and empty by dawn.
        sealed class VenomBowl : Wonders.Wonder
        {
            const float Ahead = 4.0f, Side = 1.2f; // on the idol's lowest step, out from under her coils and beside the walker
            Transform bowl, venom;
            public override float Reach { get { return 160f; } }
            public override void Begin()
            {
                var p = Stories.Afore(this, Ahead, Side);
                bowl = Thing("idol bowl", HandMesh.Get("story-idol-bowl", Bowl), p, new Color(0f, 0f, 0f));
                venom = Thing("venom", HandMesh.Get("story-venom", Venom), p + Vector3.up * 0.09f, new Color(0.25f, 0.6f, 0.2f) * 0.6f); venom.gameObject.SetActive(false);
            }
            static void Bowl(HandMesh h) { h.Turned(Vector3.zero, HandMesh.Ink("#4a4036"), 14, new Vector2(0.12f, 0f), new Vector2(0.28f, 0.08f), new Vector2(0.32f, 0.16f), new Vector2(0.29f, 0.16f)); }
            static void Venom(HandMesh h) { h.Turned(Vector3.zero, HandMesh.Ink("#2f5a24"), 14, new Vector2(0.28f, 0f), new Vector2(0.27f, 0.02f), new Vector2(0f, 0.025f)); }
            public override void Tick(float dt, float near, float hour) { bool full = DayClock.Within(hour, 18f, 3f); if (venom.gameObject.activeSelf != full) venom.gameObject.SetActive(full); }
        }

        // ---- The Service Hours (Ghostlight Fens): the sunken shrine's bell rings at nine, midnight and three on still nights; never in rain.
        sealed class ShrineBell : Wonders.Wonder
        {
            static readonly float[] Hours = { 21f, 0f, 3f };
            AudioSource voice; Light glow; float last = -1f, rung = -100f; int left; float strike;
            public override float Reach { get { return 700f; } }
            public override void Begin()
            {
                voice = Voice(Tone.Bell("fen-shrine-bell", 8f, 131f, 0.7f), 20f, 700f, false);
                glow = Lamp(at + Vector3.up * 2.2f, new Color(0.7f, 0.9f, 0.85f), 9f); last = DayClock.Now != null ? DayClock.Now.hour : -1f;
            }
            public override void Tick(float dt, float near, float hour)
            {
                if (last >= 0f && Sky("still"))
                    foreach (var h in Hours) { bool crossed = h == 0f ? last > hour && last - hour > 12f : last < h && hour >= h && hour - last < 1f; if (crossed) { left = 2; strike = Time.time; } }
                last = hour;
                if (left > 0 && Time.time >= strike) { left--; strike = Time.time + 7f; rung = Time.time; voice.PlayOneShot(voice.clip, 1f); if (Loud) Debug.Log("[Stories] the shrine bell rings at " + hour.ToString("0.00")); }
                float since = Time.time - rung; glow.intensity = since < 8f ? 2.4f * Mathf.Exp(-since * 0.5f) : 0f;
            }
        }
    }
}
