// The people, landmarks and secrets of each land, as the website already tells them. The wanderers, the rivals and the elders
// stand at their places (Stands, worked out by unity/out/handover/folk/pick.py), the day's traveller waits in a clearing by the
// road, and the townsfolk have a word to say. Coming near tells what is there at the foot of the screen; the use key does what
// the website does there. Coming right up to a landmark is what finds it.
//
// Who is about, what they say, what a find pays and how often is all the engine's (src/steam/folk.ts). Nothing here is kept in
// the save. The figures are the website's own (Editor/Cast.cs makes them, one prefab each under Resources).
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-53)] // after Acts (-55) and Hunts (-54), before Rig (-50), which asks all three what a key is for
    public sealed partial class Folk : MonoBehaviour
    {
        public static Folk Here { get; private set; }

        struct Stand { public string land; public Vector3 at; public float yaw; public Stand(string land, float x, float y, float z, float yaw) { this.land = land; at = new Vector3(x, y, z); this.yaw = yaw; } }

        /// <summary>Where each of them stands: level, dry, off the road, clear of houses and of every place kept for something. A tree may still be there: see Footing.</summary>
        static readonly Dictionary<string, Stand> Stands = new Dictionary<string, Stand>
        {
            { "yunQingxuan", new Stand("azureFoothills", 640.1f, 55.63f, -1041.3f, 0) },
            { "huaLian", new Stand("azureFoothills", 820.9f, 49.8f, -519.3f, 0) },
            { "muChengfeng", new Stand("blackwindMarsh", 1482.5f, 1.6f, 3841.5f, 195) },
            { "heiYao", new Stand("blackwindMarsh", 421.1f, 9.1f, 2910.2f, 60) },
            { "anQiyue", new Stand("emberWastes", -5802.9f, 122.01f, 558.4f, 220) },
            { "luoQingtian", new Stand("frostpeak", -3294.9f, 219.45f, -2711.4f, 114) },
            { "baiLuoxue", new Stand("frostpeak", -3169.1f, 195.45f, -2643.5f, 0) },
            { "shangYinniang", new Stand("leviathanCoast", -9941.2f, 3.97f, -277.3f, 336) },
            { "duZhanhun", new Stand("leviathanCoast", -9870.3f, 4.41f, -282.9f, 234) },
            { "shenYue", new Stand("soulValley", 2016.2f, 61.36f, -2083.8f, 330) },
            { "gengWuyou", new Stand("soulValley", 2776.8f, 65.0f, -2169.4f, 144) },
            { "tuobaYe", new Stand("venomJungle", -4493.5f, 57.44f, 5394.0f, 232) },
            { "lanRuoxi", new Stand("venomJungle", -6230.9f, 77.9f, 5077.4f, 330) },
            { "fengXiao", new Stand("fallenBattlefield", -1118.1f, 62.0f, 3885.7f, 198) },
            { "weiZhaoyan", new Stand("fallenBattlefield", -1430.3f, 37.55f, 3915.4f, 84) },
            { "qiaoWanqing", new Stand("fallenBattlefield", -1826.0f, 45.5f, 3934.0f, 180) },
            { "linTian", new Stand("azureFoothills", -1102.1f, 182.0f, -1316.1f, 210) },
            { "guWenshu", new Stand("azureFoothills", -866.1f, 127.94f, -1087.2f, 210) },
            { "meiQingshan", new Stand("azureFoothills", -1119.8f, 182.0f, -1306.0f, 90) },
            { "luChangfeng", new Stand("azureFoothills", -912.0f, 240.0f, -1193.0f, 0) },
            { "qiuLan", new Stand("azureFoothills", -1099.9f, 182.0f, -1319.2f, 78) },
            { "fangYuqing", new Stand("azureFoothills", -906.0f, 240.0f, -1202.0f, 0) },
            { "kongJue", new Stand("frostpeak", -4144.7f, 171.99f, -2933.5f, 25) },
            { "jingYuan", new Stand("frostpeak", -4161.3f, 171.99f, -2935.3f, 25) },
            { "moGang", new Stand("frostpeak", -4077.8f, 143.03f, -2922.0f, 0) },
            { "yeWushuang", new Stand("blackwindMarsh", 2495.9f, 2.65f, 3297.8f, 0) },
            { "hongLingxi", new Stand("blackwindMarsh", 2509.5f, 2.65f, 3297.2f, 0) },
            { "zhaoYin", new Stand("blackwindMarsh", 2490.5f, 2.65f, 3297.2f, 0) },
            { "xueWuhen", new Stand("blackwindMarsh", 2504.3f, 2.65f, 3340.7f, 315) },
            { "qinMuyao", new Stand("blackwindMarsh", 2495.7f, 2.65f, 3340.7f, 45) },
            { "wenShuyi", new Stand("emberWastes", -6333.5f, 27.0f, 1630.5f, 0) },
            { "gaoBai", new Stand("emberWastes", -6304.4f, 27.0f, 1627.2f, 90) },
            { "peiRuolan", new Stand("emberWastes", -6349.3f, 27.0f, 1635.6f, 90) },
            { "xuanJi", new Stand("soulValley", 2709.9f, 60.0f, -2302.6f, 0) },
            { "linShou", new Stand("soulValley", 2757.4f, 60.0f, -2292.7f, 162) },
            { "huaMian", new Stand("soulValley", 2670.9f, 57.69f, -2290.6f, 60) },
            { "baTieshan", new Stand("venomJungle", -4631.7f, 61.0f, 5172.8f, 350) },
            { "ningXiu", new Stand("venomJungle", -4660.0f, 61.0f, 5176.2f, 90) },
            { "shanHu", new Stand("venomJungle", -4606.4f, 61.0f, 5175.8f, 90) },
            { "yanHongluan", new Stand("blackwindMarsh", 2504.3f, 2.65f, 3349.3f, 225) },
        };

        /// <summary>The great landmarks: how far from their middle they reach, metres. The rest are under 9.</summary>
        static readonly Dictionary<string, float> Great = new Dictionary<string, float>
        {
            { "glassCrater", 23f }, { "ashColossus", 12f }, { "firstFurnace", 13.5f }, { "hpGlassField", 12f }, { "terror_emberWastes", 12.5f }, { "fallenGod", 74f }, { "swordGrave", 13f },
            { "sunkenShrine", 16f }, { "lanternTree", 15f }, { "poolOfLights", 12f }, { "hpLanternBridge", 15.5f }, { "kunlunGate", 14.5f }, { "swordCliff", 13.5f }, { "westwindBell", 12.5f },
            { "terror_kunlun", 23.5f }, { "tidewatchPier", 21f }, { "leviathanJaw", 13.5f }, { "hpDrownedGate", 10f }, { "terror_leviathanCoast", 11f }, { "halfBuriedGate", 12f }, { "sandQueenStatue", 37f },
            { "deadKingsDial", 12.5f }, { "hpBuriedCaravan", 13.5f }, { "terror_mirageSands", 12f }, { "oldCustomsHouse", 9.5f }, { "inwardCircle", 16f }, { "terror_soulValley", 9.2f }, { "lastRedCord", 15f },
            { "elderOfTrees", 40f }, { "hpWatchersPlatform", 17f }, { "terror_southernWilds", 18f }, { "pearlQuay", 16f }, { "wreckPool", 13f }, { "hpTurtleIsle", 24f }, { "terror_thousandIsles", 18f },
            { "motherTree", 37f }, { "hpHangedGarden", 16f }, { "terror_venomJungle", 17f },
        };

        /// <summary>A traveller's kind, and the figure from the towns that looks most like it.</summary>
        static readonly Dictionary<string, string> Travellers = new Dictionary<string, string>
        {
            { "wanderTeaSeller", "oldWoman" }, { "wanderLostChild", "childBoy" }, { "wanderPainter", "scholar" }, { "wanderDuellist", "porter" }, { "wanderPilgrim", "townswoman" }, { "wanderHerbalist", "farmer" },
        };

        const float Shows = 110f, Hides = 130f, Calls = 170f, InSight = 60f, Talks = 2.7f, Searches = 2.8f, Counter = 2.6f;

        public sealed class Person
        {
            public string kind, id, look; public Vector3 at; public float yaw, from, until;
            public GameObject go; internal Figure figure; internal ResourceRequest coming; internal float turned, talks, tryAgain; internal bool leaving; internal Renderer[] skins; internal bool unseen, kneels; internal Day day;
            // Of a school (School.cs): how high over the ground their floor is, for one whose place the plan has exactly; the clip they rest in; and whether they stay as they are when you come up.
            internal float level = float.NaN; internal string rest; internal bool still; internal object turn; /* just there, on a floor that is known */ internal bool exact;
        }

        sealed class Thing { public string kind, id, title; /* what they are who stand there, in a house that has become something else: "The doctor" */ public Person who; public int one = -1; public Transform body; public Vector3 at; public float yaw; string key; public string Key { get { return key ?? (key = kind + "|" + id); } } }

        public SaveKeeper keeper;
        internal Walker Body { get { return walker; } }
        Rig rig; Walker walker; string land = ""; readonly List<Person> people = new List<Person>(); Person traveller; string due = "";
        Thing near; JsonValue told; string toldOf = ""; float look, poll, ask, spokeUntil; string spoke = "", spokeOf = ""; bool said, busy; float busySince;
        readonly Dictionary<string, float> quiet = new Dictionary<string, float>(), reached = new Dictionary<string, float>();
        Transform page; Camera cam;

        internal EngineHost Engine { get { return keeper.Engine; } }
        public bool Says { get { return said; } }
        /// <summary>For the checks: where somebody is to stand.</summary>
        public static IEnumerable<KeyValuePair<string, Vector3>> Places(string land) { foreach (var s in Stands) if (s.Value.land == land) yield return new KeyValuePair<string, Vector3>(s.Key, s.Value.at); }
        public static IEnumerable<string> Lands { get { var told = new HashSet<string>(); foreach (var s in Stands) if (told.Add(s.Value.land)) yield return s.Value.land; } }
        /// <summary>For the checks.</summary>
        public IReadOnlyList<Person> People { get { return people; } }
        public Person Traveller { get { return traveller; } }
        public string Land_ { get { return land; } }
        public string Line { get { return told != null && near != null && toldOf == near.Key ? S(told, "line") : ""; } }
        public string Near_ { get { return near != null ? near.Key : ""; } }
        public string Spoke { get { return Time.unscaledTime < spokeUntil ? spoke : ""; } }
        public bool PageOpen { get { return page != null; } }
        /// <summary>Whose page is open ("kind|id"; "self|..." is the cultivator's own, from the menu), or "".</summary>
        public string PageOf { get { return page != null ? pageOf : ""; } }
        string pageOf = "";
        /// <summary>
        /// A page is not answered in its first moment. Every answer builds the page anew with a button already under the hand, and a
        /// quick second press of the last one must not give up, sell or choose what nobody has read. Closing it is always heard.
        /// </summary>
        const float Unread = 0.35f;
        float shown; bool fresh; // the moment is counted from the first picture after the page was made, however long that took
        /// <summary>The open page takes an answer now.</summary>
        public bool Listens { get { return page != null && !busy && !fresh && Time.unscaledTime >= shown + Unread; } }
        Transform speaker;
        /// <summary>Whoever is speaking with them just now, or null: the camera steps aside for these (FollowCamera).</summary>
        public Transform Speaker { get { return page != null || Time.unscaledTime < spokeUntil ? speaker : null; } }
        public string Found { get; private set; } = "";

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; Empty(); }

        static string S(JsonValue v, string key) { return Hunts.S(v, key); }
        static float F(JsonValue v, string key) { return Hunts.F(v, key); }
        static bool B(JsonValue v, string key) { return Hunts.B(v, key); }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>In the world and on the ground, on foot or in the saddle.</summary>
        bool Abroad { get { return !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying && Underground.Now == null; } }
        /// <summary>The same, and under the ground too: there only what is there can be spoken to or used.</summary>
        bool About_ { get { return !rig.Holding && !Ferry.Sailing && walker.enabled && !walker.Flying; } }

        void Update()
        {
            if (rig == null) { rig = keeper.rig; walker = rig.walker; }
            if (fresh) { fresh = false; shown = Time.unscaledTime; }
            if (!keeper.Living || !Engine.Folk) { if (land.Length > 0) { Empty(); land = ""; } busy = false; Hush(); return; }
            Engine.Answer();
            if (busy && Time.unscaledTime > busySince + 5f) busy = false; // the engine was changed for another under the question
            var you = walker.transform.position; var now = Land.Now; string id = now != null ? now.id : "";
            if (id != land) { Empty(); land = id; poll = 0f; quiet.Clear(); reached.Clear(); }
            if (land.Length == 0) { Hush(); return; }
            if (Time.unscaledTime >= poll) { poll = Time.unscaledTime + 4f; string of = land; Engine.FolkIn(of, v => { if (v != null && of == land) Learn(v); }); }
            foreach (var p in people) Draw(p, you);
            Wander(you);
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.2f; if (Abroad) Reach(you); near = About_ && !keeper.Hud.MenuOpen && walker.riding == null ? Find(you) : null; }
            Tell();
        }

        // ------------------------------------------------------------ who is about

        void Learn(JsonValue v)
        {
            due = S(v, "traveller"); TownNews.Told(land, v, keeper);
            var here = new HashSet<string>();
            foreach (var j in v["people"].Items)
            {
                string id = S(j, "id"), kind = S(j, "kind"); Stand s; here.Add(id);
                if (people.Exists(p => p.id == id) || !Stands.TryGetValue(id, out s) || s.land != land) continue; // somebody with no place of their own in this world yet
                string looks = kind == "cast" ? id : S(j, "role") == "head" ? (B(j, "woman") ? "oldWoman" : "sectElder") : B(j, "woman") ? "discipleFemale" : "discipleMale"; // as on the website (Residents.tsx)
                people.Add(new Person { kind = kind, id = id, look = looks, at = s.at, yaw = s.yaw, from = F(j, "from"), until = F(j, "until") });
            }
            // Gone for good (a story's end): they leave when nobody sees.
            foreach (var p in people) p.leaving = !here.Contains(p.id);
        }

        void Empty() { foreach (var p in people) Away(p); people.Clear(); if (traveller != null) Away(traveller); traveller = null; near = null; told = null; toldOf = ""; due = ""; }

        internal static void Away(Person p) { if (p.go != null) { Breeze.Leaves(p.go.transform); Destroy(p.go); } p.go = null; p.figure = null; p.skins = null; p.unseen = false; }

        internal bool OutOfSight(Vector3 at, Vector3 you)
        {
            if (cam == null) cam = Camera.main;
            if (cam == null || Flat(at, you) > InSight) return true;
            var v = cam.WorldToViewportPoint(at + Vector3.up); return v.z < -1f || v.x < -0.15f || v.x > 1.15f || v.y < -0.2f || v.y > 1.2f;
        }

        internal void Draw(Person p, Vector3 you)
        {
            float far = Flat(p.at, you); bool here = !p.leaving && DayClock.Within(keeper.clock.hour, p.from, p.until);
            if (p.go == null)
            {
                if (!here || far > Calls) return;
                if (p.coming == null) p.coming = Resources.LoadAsync<GameObject>("Cast/" + p.look);
                if (far > Shows || !p.coming.isDone || p.coming.asset == null || Time.unscaledTime < p.tryAgain) return;
                p.tryAgain = Time.unscaledTime + 0.7f; Vector3 at;
                if (p.exact) at = p.at; else if (float.IsNaN(p.level) ? !Footing(p.at, out at) : !(p.kind == "spot" ? School.About(p.at, p.level, out at) : School.Level(p.at, p.level, out at))) return; // the ground there is not in yet
                if (far < 25f && !OutOfSight(at, you) && Time.unscaledTime > arrived + 6f) return;
                p.at = at; Begin(p); p.turned = p.yaw; p.go = Instantiate((GameObject)p.coming.asset, p.at, Quaternion.Euler(0, p.yaw, 0)); p.figure = p.go.GetComponentInChildren<Figure>(); p.skins = p.go.GetComponentsInChildren<Renderer>();
                if (p.figure != null) p.figure.BeginLoop(Rest(p), Mathf.Repeat(p.at.x * 0.37f, 1f));
                return;
            }
            if (far > Hides || !here && OutOfSight(p.at, you)) { Away(p); return; }
            Keeps(p, you, far); bool walks = Stroll(p, you, far); if (far > 40f && !walks && (p.figure == null || p.figure.TargetClip != "Walk")) return;
            // They look round at whoever comes up to them, and back to what they were at when left.
            var d = you - p.go.transform.position; d.y = 0f; bool faces = !p.still && far < 4f && Mathf.Abs(you.y - p.at.y) < 2.5f; float want = faces && d.sqrMagnitude > 0.04f ? Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg : Facing(p);
            p.turned = Mathf.LerpAngle(p.turned, want, 1f - Mathf.Exp(-3.5f * Time.deltaTime)); p.go.transform.rotation = Quaternion.Euler(0, p.turned, 0);
            if (p.figure != null && !p.figure.Busy) { string clip = walks && p.figure.Has("Walk") ? "Walk" : Time.unscaledTime < p.talks && p.figure.Has("Talk") && !p.still ? "Talk" : Idle(p, far); if (p.figure.TargetClip != clip || clip == "Kneel") p.figure.Loop(clip, 0.35f); }
            if (cam != null) { bool hide = (cam.transform.position - p.go.transform.position - Vector3.up * 1.2f).sqrMagnitude < 0.9f; if (hide != p.unseen) { p.unseen = hide; foreach (var r in p.skins) if (r != null) r.forceRenderingOff = hide; } } // never the inside of a head
        }

        float arrived; string arrivedIn = "", arrivedAt = ""; // the inside of a new place: its people are there as one comes in
        void LateUpdate() { if (arrivedAt != School.Under) { arrivedAt = School.Under; arrived = Time.unscaledTime; } if (arrivedIn != land || rig != null && rig.Holding) { arrivedIn = land; arrived = Time.unscaledTime; } }

        /// <summary>They have only just come here: whoever belongs here is here already.</summary>
        internal bool JustCame { get { return Time.unscaledTime < arrived + 6f; } }

        static string Rest(Person p) { var f = p.figure; return p.rest != null && f.Has(p.rest) ? p.rest : f.Has("Wait") ? "Wait" : "Stand"; }

        // ------------------------------------------------------------ the ground under them

        const int Solid = FollowCamera.Solid & ~(1 << 2);

        /// <summary>The floor at their place, whatever it is made of, with room on it for a body; or the nearest such place round it, where something has grown there.</summary>
        static bool Footing(Vector3 want, out Vector3 at)
        {
            at = want;
            for (int ring = 0; ring < 8; ring++)
                for (int k = 0; k < (ring == 0 ? 1 : 10); k++)
                {
                    float a = k * Mathf.PI * 0.2f + ring * 0.31f, r = ring * 0.8f; var p = want + new Vector3(Mathf.Sin(a) * r, 0, Mathf.Cos(a) * r); RaycastHit hit;
                    if (!Physics.Raycast(p + Vector3.up * 2.2f, Vector3.down, out hit, 7f, Solid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.85f) continue;
                    bool hot; if (Waters.Over(hit.point, out hot) - hit.point.y > 0.05f) continue;
                    if (Physics.CheckCapsule(hit.point + Vector3.up * 0.55f, hit.point + Vector3.up * 1.5f, 0.36f, Solid, QueryTriggerInteraction.Ignore)) continue;
                    at = hit.point; return true;
                }
            return false;
        }

        // ------------------------------------------------------------ the day's traveller

        /// <summary>They wait at the clearing by the road that is nearest to you, set down where you cannot see it happen; gone once they have been answered, or their day is over.</summary>
        void Wander(Vector3 you)
        {
            if (traveller != null)
            {
                traveller.leaving = due.Length == 0 || due != traveller.id; Draw(traveller, you);
                if (traveller.leaving && traveller.go == null || Flat(traveller.at, you) > 900f) { Away(traveller); traveller = null; }
                return;
            }
            string looks; var sites = Sites.Here; if (due.Length == 0 || sites == null || !Abroad || !Travellers.TryGetValue(due, out looks)) return;
            Sites.Site best = null; float most = 900f;
            foreach (var s in sites.sites) { if (s.kind != "meeting") continue; float d = Flat(s.at, you); if (d < most && d > 30f && OutOfSight(s.at, you)) { most = d; best = s; } }
            if (best != null) traveller = new Person { kind = "traveller", id = due, look = looks, at = best.at, yaw = best.yaw };
        }

        // ------------------------------------------------------------ what is near

        static float Wide(Sites.Site s) { float r; return Great.TryGetValue(s.id, out r) ? r : 6f; }

        /// <summary>Right up to a landmark or a hidden place: the first time finds it. Asked for now and then; the engine says nothing when it is found already, not marked on a map, or in a land they have not made the journey to.</summary>
        void Reach(Vector3 you)
        {
            var sites = Sites.Here; if (sites == null) return;
            foreach (var s in sites.sites)
            {
                if (s.kind != "landmark" && s.kind != "hidden") continue;
                float wide = Wide(s), until;
                // The builder's stand is where the way to a place ends (on a bank, at a trail's end): standing there finds it too, though the place
                // itself may lie farther off than the find radius (the Reed Shrine stands 17.5 m out in the water from its stand).
                bool atStand = s.stand != Vector3.zero && Flat(s.stand, you) < 4f && Mathf.Abs(s.stand.y - you.y) < 3f;
                if (!atStand && (Flat(s.at, you) > Mathf.Max(13f, wide + 5f) || Mathf.Abs(s.at.y - you.y) > 14f + wide)) continue;
                if (reached.TryGetValue(s.id, out until) && Time.unscaledTime < until) continue;
                reached[s.id] = Time.unscaledTime + 12f; string kind = s.kind, id = s.id;
                var site = s; Engine.Reach(kind, id, v => { if (v == null) return; Found = id; Show(v, null); if (S(v, "toast").Length > 0) Discovered(site); });
            }
        }

        /// <summary>The thing they mean: somebody to talk to first, then what can be searched, then the place itself, then a word with whoever is by.</summary>
        Thing Find(Vector3 you)
        {
            Person who = null; float best = Talks;
            foreach (var p in people) Nearer(p, you, ref who, ref best);
            if (traveller != null && !traveller.leaving) Nearer(traveller, you, ref who, ref best);
            if (who != null) { var t = new Thing { kind = who.kind, id = who.kind == "traveller" ? land : who.id, who = who }; if (!Quiet(t)) return t; }
            string of, sort; Transform theirs; if (Errand.PageHere(you, out of)) { var t = new Thing { kind = "task", id = of }; if (!Quiet(t)) return t; }
            if (School.Beside(you, out sort, out of, out who, out theirs)) { var t = new Thing { kind = sort, id = of, who = who, body = theirs }; if (!Quiet(t)) return t; }
            if (Underground.Now != null) return Room(you); // the land's own places are far overhead
            var sites = Sites.Here;
            if (sites != null)
            {
                Sites.Site s = null; best = Searches;
                foreach (var q in sites.sites) if (q.kind == "secret") { float d = Mathf.Min(Flat(q.stand, you), Flat(q.at, you)); if (d < best && Mathf.Abs(q.at.y - you.y) < 2.5f && !Quiet(q.kind, q.id)) { best = d; s = q; } }
                if (s != null) return new Thing { kind = s.kind, id = s.id };
                best = 1f;
                foreach (var q in sites.sites)
                {
                    if (q.kind != "landmark" && q.kind != "hidden" && q.kind != "lair" || Mathf.Abs(q.at.y - you.y) > 8f) continue;
                    // Before its face: the place in front of it, or close by on any side of a small one.
                    float wide = Wide(q); var front = q.stand - q.at; front.y = 0f; front = front.sqrMagnitude > 0.01f ? front.normalized : Quaternion.Euler(0, q.yaw + 180f, 0) * Vector3.forward;
                    float d = Flat(q.at + front * (wide + 1.5f), you) / 6f; if (wide < 9f) d = Mathf.Min(d, Flat(q.at, you) / (wide + 2f)); if (d < best && !Quiet(q.kind, q.id)) { best = d; s = q; }
                }
                if (s != null) return new Thing { kind = s.kind, id = s.id };
            }
            var crowd = Land.Now != null ? Land.Now.crowd : null; int i = crowd != null ? crowd.Beside(you, 2.2f) : -1;
            Transform body; int number; string look = Doorway.Keeper(you, Counter, out body, out number);
            // At a counter there is nearly always a buyer who stands nearer than the seller: the one they face is the one they mean.
            if (i >= 0 && crowd.people[i].act != Crowd.Act.Keep)
            {
                float met = Ahead(crowd.Where(i), you); int seller = crowd.Keeping(you, 2.2f);
                if (seller >= 0 && Ahead(crowd.Where(seller), you) > Mathf.Max(0.7f, met)) i = seller; else if (look != null && Ahead(body.position, you) > Mathf.Max(0.7f, met)) i = -1;
            }
            if (i >= 0 && crowd.Acting(i) == Crowd.Act.Keep && RoomThings.Stall(keeper, you)) i = -1; // the stall answers for whoever keeps it
            // Whoever stands behind a counter says so ("|keep"): the engine opens the trade with them, whatever they look like (src/steam/doors.ts).
            if (i >= 0) { var one = new Thing { kind = "towns", id = land + "|" + crowd.looks[crowd.people[i].look].name + "|" + i + (crowd.Acting(i) == Crowd.Act.Keep ? "|keep" : ""), one = i }; return Quiet(one) ? null : one; }
            if (look == null)
            {
                // A sect's hall trades nothing, so nobody there keeps a "town" counter: one they face who stands behind it answers as the counter does. -nohallkeepers leaves it out.
                string hall; if (!Route.Flag("-nohallkeepers") && Doorway.HallKeeper(keeper, you, Counter, out body, out hall) && Ahead(body.position, you) > 0.5f)
                {
                    var to = body.position - you; var post = new Thing { kind = "room", id = hall, at = body.position, yaw = Mathf.Atan2(to.x, to.z) * Mathf.Rad2Deg, body = body, title = Doorway.Work(you, 6f, body, out _) };
                    if (!Quiet(post)) return post;
                }
                return Room(you);
            }
            var keep = new Thing { kind = "towns", id = land + "|" + look + "|" + number + "|keep", body = body, title = Doorway.Work(you, 6f, body, out _) }; return Quiet(keep) ? null : keep;
        }

        /// <summary>A piece of an ordinary room's furniture, when nobody is by.</summary>
        Thing Room(Vector3 you) { string id; Vector3 at; float yaw; if (!RoomThings.Beside(keeper, you, out id, out at, out yaw)) return null; Transform by; var t = new Thing { kind = "room", id = id, at = at, yaw = yaw, title = Doorway.Work(you, 4.5f, null, out by) }; t.body = by; return Quiet(t) ? null : t; }

        /// <summary>How straight ahead of them a place lies: 1 before them, 0 at their side, -1 behind.</summary>
        float Ahead(Vector3 at, Vector3 you) { var d = at - you; d.y = 0f; var f = walker.transform.forward; f.y = 0f; return Vector3.Dot(d.normalized, f.normalized); }

        static void Nearer(Person p, Vector3 you, ref Person who, ref float best)
        {
            if (p.go == null || p.leaving) return; float d = Flat(p.at, you); if (d < best && Mathf.Abs(p.at.y - you.y) < 2f) { best = d; who = p; }
        }

        bool Quiet(Thing t) { return Quiet(t.kind, t.id); }
        bool Quiet(string kind, string id) { float until; return quiet.TryGetValue(kind + "|" + id, out until) && Time.unscaledTime < until; }

        // ------------------------------------------------------------ what is told

        void Tell()
        {
            if (Stories.Speaking) return;
            var acts = Acts.Here; var hunts = Hunts.Here;
            if (near == null || Errand.Says || acts != null && acts.Says || hunts != null && (hunts.Says || hunts.Threatened) || walker.Drawn && Hunts.Here != null && Hunts.Here.Herd != null || Ferry.Near != null || keeper.Hud.MenuOpen || !About_) { Hush(); return; }
            string key = near.Key;
            if (Time.unscaledTime >= ask || toldOf != key && askedOf != key)
            {
                if (askedOf != key) askedAt = Time.unscaledTime; ask = Time.unscaledTime + 0.6f; askedOf = key; Ask(near.kind, near.id, key);
            }
            if (told == null || toldOf != key) { Hush(); return; }
            said = true; if (SecondAct.Tells(key, told, keeper)) return; // its own words ask for something first
            if (Time.unscaledTime < spokeUntil && spokeOf == key) { keeper.Hud.Say(near.title ?? (near.kind == "towns" ? "They say" : Named(S(told, "line"))), spoke, false); return; }
            keeper.Hud.Say(S(told, "line"), near.title == null ? S(told, "under") : Titled(near.title, S(told, "under")), B(told, "key"));
            if (eager.Length > 0) { bool now = eager == key && Time.unscaledTime < askedAt + Waits; eager = ""; if (now) Use(); }
        }
        /// <summary>The first answer about whoever is near is on its way, on foot. Never for long: an engine that is slow does not keep the key.</summary>
        bool Asking { get { return near != null && walker.riding == null && askedOf == near.Key && toldOf != near.Key && Time.unscaledTime < askedAt + Waits; } }
        const float Waits = 1f; float askedAt = -10f; string eager = "";
        /// <summary>What they are, before what the engine has to say. Put together only when one of the two is new.</summary>
        string Titled(string title, string under) { if (title != titleOf || under != underOf) { titleOf = title; underOf = under; titled = title + (under.Length > 0 ? ". " + under : ""); } return titled; }
        string titleOf, underOf, titled = "";
        string askedOf = "";

        void Ask(string kind, string id, string key)
        {
            Engine.Beside(kind, id, v => { if (v == null) return; if (S(v, "line").Length == 0) { quiet[key] = Time.unscaledTime + (kind == "room" ? 30f : 3f); /* a kind of house that is not in the game yet stays so */ if (toldOf == key) told = null; return; } told = v; toldOf = key; });
        }

        static string namedFrom, namedAs;
        static string Named(string line)
        {
            if (line == namedFrom) return namedAs; namedFrom = line;
            return namedAs = line.StartsWith("Speak with ", StringComparison.Ordinal) ? Hunts.Capital(line.Substring(11)) : line;
        }

        void Hush()
        {
            if (!said) return; said = false;
            if (Errand.Says || Acts.Here != null && Acts.Here.Says || Hunts.Here != null && Hunts.Here.Says) return; // the line is theirs now
            keeper.Hud.Say(null, null, false);
        }

        // ------------------------------------------------------------ the use key

        /// <summary>The use key, pressed in the world. True when somebody or something here took it.</summary>
        public static bool Press() { return Here != null && Here.Use(); }

        bool Use()
        {
            // Somebody is right here and the engine is still being asked what to say of them: the press is theirs, and is done when the line comes. It called the beast.
            if (Asking) { eager = near.Key; return true; }
            if (!said || near == null || told == null || toldOf != near.Key) return false;
            if (FriendlyBout.On) return true;
            if (busy || Time.unscaledTime < spokeUntil && spokeOf == near.Key) return true;
            if (!B(told, "key")) return false; if (SecondAct.Takes(near.Key)) return true;
            var t = near; busy = true; busySince = Time.unscaledTime; if (t.who != null) walker.Speaks();
            Engine.Speak(t.kind, t.id, v => { busy = false; if (v == null) return; if (t.kind == "secret" && S(v, "toast").Length > 0 && !Wrong(v)) { Found = t.id; var sites = Sites.Here; var site = sites != null ? sites.Find(t.id) : null; if (site != null) Discovered(site); } Show(v, t, keeper.Hud.MenuOpen); });
            return true;
        }

        /// <summary>A page of the cultivator's own, and nobody's: "bag", "arts", "home" or "read" (src/steam/doors.ts, OWN). Opened from the Cultivation menu.</summary>
        public void Own(string name)
        {
            if (busy || !keeper.Living || !Engine.Folk) return;
            var t = new Thing { kind = "self", id = name }; busy = true; busySince = Time.unscaledTime;
            Engine.Speak(t.kind, t.id, v => { busy = false; if (v != null) Show(v, t, keeper.Hud.MenuOpen); });
        }

        /// <summary>
        /// The first time, and only then (the engine answers a find once in a life): the place's name across the screen,
        /// a note, and a ring of light going out from the place itself. Nothing is paid and nothing kept by this.
        /// </summary>
        void Discovered(Sites.Site s)
        {
            string over = s.kind == "hidden" ? "A hidden place" : s.kind == "secret" ? "Found" : "Discovered";
            keeper.Hud.Discovered(over, s.name); Wonders.Found(s, Wide(s));
            Debug.Log("[Folk] discovered " + s.kind + " " + s.id + " (" + s.name + ")");
        }

        /// <summary>What came of it: words across the screen, words somebody said, or a page. `late`: the page it belongs to was left before the answer came, or another menu has been opened since, so no page is opened for it.</summary>
        void Show(JsonValue v, Thing t, bool late = false)
        {
            string toast = S(v, "toast"), says = S(v, "says"); var p = v["page"]; bool more = !late && p != null && p.IsObject;
            // The engine could not do it (EngineHost.Tried has it in the log). It is said, and a page that is open stays, so that they can try something else or leave.
            if (Wrong(v) && !more) { keeper.Hud.Toast(toast.Length > 0 ? toast : "That could not be done just now.", 5f); shown = Time.unscaledTime; return; }
            // Somebody takes them along: the page goes, and what is said on the way is said there.
            var goes = v["goes"]; bool taken = t != null && goes != null && goes.IsObject; if (taken) more = false;
            if (toast.Length > 0 && !more && !taken) keeper.Hud.Toast(toast, Reading(toast));
            if (toast.IndexOf("spirit stone", StringComparison.Ordinal) >= 0) SoundBook.Play("act.coins");
            if (t == null) return; // found by walking up to it: whatever is open stays open
            string held = !late && t.Key == pageOf ? Held() : ""; if (page != null && !late) { keeper.Hud.Close(); page = null; }
            if (says.Length > 0) { spoke = says; spokeOf = t.Key; spokeUntil = Time.unscaledTime + Reading(says); }
            if (says.Length > 0 || more) speaker = t.body != null ? t.body : t.who != null ? t.who.go != null ? t.who.go.transform : null : t.one >= 0 && Land.Now != null && Land.Now.crowd != null ? Land.Now.crowd.Shown(t.one) : null;
            if (t.who != null && (says.Length > 0 || more)) t.who.talks = Time.unscaledTime + (more ? 5f : Mathf.Min(6f, Reading(says)));
            // A game of chess has a table of its own (BoardTable); the page that comes after it is shown here again.
            if (more && p["board"] != null && BoardTable.Open(keeper, t.kind, t.id, v, x => Show(x, t))) return;
            if (more) foreach (var b in Items(p, "buttons")) if (S(b, "id").IndexOf("say:", StringComparison.Ordinal) >= 0) { School.Lot(S(b, "id")); break; } // what is to be judged by ear is heard (School.Voices.cs)
            if (more) Open(p, t, toast, held); else ask = 0f;
            if (taken) { Crossing.Go(keeper, S(goes, "to"), S(goes, "by"), toast); return; }
            string bench = S(v, "bench"); if (bench.Length == 0 || more) return; Vector3 at = t.at, stand = t.at; float yaw = t.yaw;
            // At a new place one works where one stands, turned to whoever or whatever has the bench.
            if (t.kind != "room") { stand = walker.transform.position; at = Before(t); var d = at - stand; if (d.x * d.x + d.z * d.z < 0.04f) at = stand + walker.transform.forward * 0.9f; d = at - stand; yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
            Acts.Bench(new Sites.Site { id = "room_" + bench + "_" + Mathf.RoundToInt(stand.x) + "_" + Mathf.RoundToInt(stand.z), kind = "bench", look = bench, name = "", at = at, stand = stand, yaw = yaw, room = 1f, way = new Vector3[0] });
        }

        /// <summary>Where whoever or whatever they are at stands: somebody's body, or a thing of a new place.</summary>
        Vector3 Before(Thing t)
        {
            if (t.body != null) return t.body.position; if (t.who != null && t.who.go != null) return t.who.go.transform.position;
            var s = t.kind == "spot" ? School.SeatAt(t.id, walker.transform.position) : null; return s != null ? s.at : walker.transform.position;
        }

        /// <summary>Seated where they stand, or on the stool or mat of a room that they asked at, as on a quiet seat (page.ts, "sits").</summary>
        Sites.Site Seated(Thing t)
        {
            if (t.kind == "room" && RoomThings.Seat(t.id)) return new Sites.Site { id = "seat_room_" + Mathf.RoundToInt(t.at.x) + "_" + Mathf.RoundToInt(t.at.z), kind = "seat", look = "", name = "", at = t.at, stand = t.at, yaw = t.yaw, room = 1f, way = new Vector3[0] };
            var p = walker.transform.position; return new Sites.Site { id = "seat_here_" + Mathf.RoundToInt(p.x) + "_" + Mathf.RoundToInt(p.z), kind = "seat", look = "", name = "", at = p, stand = p, yaw = walker.transform.eulerAngles.y, room = 1f, way = new Vector3[0] };
        }

        /// <summary>A page does not scroll: one with much to read is made wider, so that it is not drawn small to fit (Hud.Fit). Letters are counted, a line of them being a tenth of its width.</summary>
        float Wide(JsonValue p) { int n = 0; foreach (var l in Items(p, "text")) n += (l.AsString() ?? "").Length; float wide = n < 900 ? 900f : n < 1800 ? 1200f : 1500f, room = keeper.Hud.Root != null ? ((RectTransform)keeper.Hud.Root).rect.width - 60f : wide; return room > 600f ? Mathf.Min(wide, room) : wide; } // with large letters the screen holds less

        /// <summary>Long enough to be read twice over.</summary>
        static float Reading(string s) { return Mathf.Clamp(2.5f + s.Length * 0.055f, 4f, 18f); }

        static readonly List<JsonValue> nothing = new List<JsonValue>();
        static List<JsonValue> Items(JsonValue p, string list) { var v = p[list]; return v != null && v.IsArray ? v.Items : nothing; }
        static bool Wrong(JsonValue v) { var e = v["error"]; return e != null && (e.Kind == JsonKind.Bool ? e.Bool : e.Kind == JsonKind.String && e.AsString().Length > 0); }
        /// <summary>The button of the open page that has the focus, by its name, or "".</summary>
        string Held() { var on = page != null && EventSystem.current != null ? EventSystem.current.currentSelectedGameObject : null; return on != null && on.transform.IsChildOf(page) ? on.name : ""; }

        /// <summary>`held`: the button that had the focus on the page before this one. It keeps it if it is still there, so that who buys one thing after another stays on it.</summary>
        void Open(JsonValue p, Thing t, string came, string held)
        {
            var hud = keeper.Hud; string sub = S(p, "sub"); if (t.title != null) sub = t.title + (sub.Length > 0 ? ". " + sub : ""); var sheet = hud.OpenMenu(S(p, "title"), sub.Length > 0 ? sub : null, Wide(p)); page = sheet; pageOf = t.Key; fresh = true; Button same = null; if (S(p, "shows").Length > 0) School.Shows(S(p, "shows")); // what it tells in words is seen there as well
            if (came.Length > 0) hud.Line(sheet, came, Paper.Cinnabar);
            foreach (var l in Items(p, "text")) if (l.AsString().Length > 0) hud.Line(sheet, l.AsString());
            foreach (var l in Items(p, "notes")) hud.Aside(sheet, l.AsString());
            bool back = false;
            foreach (var b in Items(p, "buttons"))
            {
                string id = S(b, "id"), under = S(b, "under"); if (id == "back") back = true; if (t.kind == "spot" && LentWork.Hidden(t.id, id, walker.transform.position)) continue; bool taste = id.StartsWith("give:");
                var go = hud.Button(sheet, S(b, "label") + (taste && under.Length > 0 ? "   " + under : ""), () => Answer(t, id)); go.name = id; go.interactable = B(b, "can"); if (held.Length > 0 && id == held && go.interactable) same = go;
                if (under.Length > 0 && !taste) hud.Aside(sheet, under);
            }
            if (!back) { var leave = hud.Button(sheet, t.kind == "cast" || t.kind == "traveller" ? "Walk on" : "Close", () => { if (fresh || Time.unscaledTime < shown + Unread) return; page = null; hud.Close(); }); leave.name = "leave"; }
            if (same != null) same.Select();
        }

        /// <summary>"Go home", on the page of the cultivator's home (doorHome.ts), come to by itself or through the list of what is theirs. The one press here that is a way to go and not a word to say (AbodeHome.cs).</summary>
        static bool Homeward(Thing t, string button) { return t.kind == "self" && (t.id == "home" && button == "go" || t.id == "all" && button == "home>go"); }

        void Answer(Thing t, string button)
        {
            // The second of two quick presses was meant for the page before, and must not answer this one unread: that can give something up for good.
            if (!Listens) return;
            if (!Listens) return; // the way home too: it is the first button of its page
            if (Homeward(t, button)) { page = null; keeper.Hud.CloseAll(); AbodeHome.Go(); return; }
            if ((t.kind == "spot" || t.kind == "room") && (button.StartsWith("work:", StringComparison.Ordinal) || button.StartsWith("do:", StringComparison.Ordinal)) && Hunts.Here != null && Hunts.Here.Threatened) { keeper.Hud.Toast("Not while something is after you."); return; }
            busy = true; busySince = Time.unscaledTime; if (t.who != null) walker.Speaks(); var on = page;
            Engine.Reply(t.kind, t.id, button, v =>
            {
                bool left = page == null || page != on; busy = false; if (v != null) Show(v, t, left); Errand.Soon(); if (v == null || page != null || v.Has("goes") || Wrong(v) || left && keeper.Hud.MenuOpen) return;
                // A bout is fought here and now; what came of it goes back by the same button, and its page is opened then.
                var bout = v["bout"]; if (bout != null && bout.IsObject) { if (!left) FriendlyBout.Begin(keeper, bout, won => { busy = true; busySince = Time.unscaledTime; Engine.Reply(t.kind, t.id, button + (won ? ":won" : ":lost"), x => { busy = false; if (x != null) Show(x, t, keeper.Hud.MenuOpen); Errand.Soon(); }); }); return; }
                // At a new place: a seat is sat down on, and a bed is slept in till the hour the engine wakes them.
                if (t.kind == "spot" && button == "sit") Acts.Sit(School.SeatAt(t.id, walker.transform.position)); else if (v.Has("wakes")) Bed.Until(keeper, F(v, "wakes")); else if (B(v, "sits")) Acts.Sit(Seated(t));
                // On a stool or a mat of an ordinary room the engine has them cultivating already, and says so.
                else if (t.kind == "room" && button.StartsWith("do:", StringComparison.Ordinal) && S(v, "toast").Length > 0 && S(v, "bench").Length == 0 && RoomThings.Seat(t.id)) Acts.Sit(Seated(t));
            });
        }
    }
}
