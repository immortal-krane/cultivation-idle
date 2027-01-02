// The living things of the new places that are no persons and belong to nobody: one that keeps watch, such as Old Sunken-Eye on his bank or
// the leopardess in one of her three doors, and those that are only there, such as the dogs of the Left Wing. The layout names them
// ("eyes" and "beasts" in a place's run; docs/world-plan/improve/LAYOUT-FIXES.md, order 11). Here too: who stands about on a day when
// something is on ("gather"), and when somebody or something is there only after, or only until, a lasting change ("after", "before").
//
// Each has its own body from Resources/Monsters, brought in only near its place and let go when it is far. They hurt nobody and cannot be
// struck: the herds of the hunting grounds are another thing (Herd.cs). One that keeps watch goes by the same rules as people do
// (Core/Watch.cs, School.Eyes.cs). It looks round at whatever it has half seen and gets its head up, and only then it is sure.
//
// Compiled outside Unity; not seen there yet (docs/world-plan/improve/CLIENT.md).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One of them. `nth`: which of several; `least` and `most`: how many there are on a day.</summary>
        internal sealed class Wild
        { public Vector3 aside; public float turned; /* where it is among the others, and how far it is turned */
            public string id = "", body = ""; public bool eyes; public float tall, longs; public int nth, least = 1, most = 1; public uint seed; public readonly List<Turn> day = new List<Turn>(); public Turn now;
            public GameObject go; public Beast beast; public ResourceRequest coming; public CapsuleCollider solid; public Renderer[] skins; public bool none, rose, hidden;
            public Vector3 at, stood; public float yaw, bears, y, low, height, speed, tried, outBy = 1f; public int step = -1, door;
            /* of a flock that is driven: it has been set going, the task it was for is over, how far along the line it is, and how far beside it */ public bool driven, over; public float along, off; /* how brightly it shines (School.Moths.cs) */ public float shone;
        }

        const float WildSeen = 150f, WildGone = 180f, Goes = 1.3f; static readonly string[] WildLists = { "eyes", "beasts" };
        static uint SeedOf(string s) { uint h = 2166136261u; unchecked { foreach (char c in s) h = (h ^ c) * 16777619u; } return h; }

        // ------------------------------------------------------------ the plan

        static readonly string[] Common = { "townsman", "townswoman", "oldWoman", "porter", "youthFemale", "oldMan", "childBoy", "youthMale", "farmer", "childGirl" };

        static void Creatures(Place p, JsonValue v)
        {
            foreach (string list in WildLists) if (v.Has(list)) foreach (var j in v[list].Items)
                {
                    string id = Hunts.S(j, "id"), how = Hunts.S(j, "how"); int least = 1, most = 1; if (j.Has("n")) { var n = j["n"]; least = (int)(n.IsArray ? n.Items[0].Number : n.Number); most = Mathf.Clamp((int)(n.IsArray ? n.Items[1].Number : n.Number), least, 12); }
                    uint seed = SeedOf(p.name + id); float apart = F(j, "apart", 1.8f);
                    for (int i = 0; i < most; i++)
                    {
                        var w = new Wild { id = id, body = Hunts.S(j, "beast"), eyes = list == "eyes", tall = Hunts.F(j, "tall"), longs = Hunts.F(j, "long"), nth = i, least = least, most = most, seed = seed + (uint)i };
                        if (j.Has("day")) foreach (var d in j["day"].Items) w.day.Add(TurnOf(d)); else w.day.Add(TurnOf(j)); foreach (var t in w.day) t.inside = Whole(p, t.inside);
                        if (most > 1) foreach (var t in w.day)
                            {
                                float right, ahead, turn; Watch.Place(how, i, most, apart, seed, out right, out ahead, out turn); var off = Quaternion.Euler(0, t.yaw, 0) * new Vector3(right, 0, ahead); t.at += off; t.yaw += turn; w.aside = new Vector3(right, 0, ahead); w.turned = turn;
                                if (t.walk != null) for (int k = 0; k < t.walk.Length; k++) t.walk[k] += off;
                            }
                        p.wilds.Add(w);
                    }
                }
            if (v.Has("gather")) foreach (var j in v["gather"].Items) Gather(p, j);
        }

        /// <summary>
        /// Who has come because something is on: nameless, standing round it and looking in. `n` of them, 7 unless it says otherwise, for half a street is
        /// dearer to draw than it is to look at; `around`: how far off the nearest stand. Where a wall or water is, nobody does. With a `way` they do not
        /// stand: they go along it together, two and two, from the first of the `hours` on.
        /// </summary>
        static void Gather(Place p, JsonValue j)
        {
            if (j.Has("way")) { Going(p, j); return; } if (!j.Has("at")) return; int n = Mathf.Clamp((int)F(j, "n", 7f), 1, 14); float around = F(j, "around", 2.4f); uint seed = SeedOf(p.name + Hunts.S(j, "after") + "gather"); var said = j.Has("looks") ? j["looks"].Items : null;
            for (int i = 0; i < n; i++)
            {
                var t = TurnOf(j); if (!j.Has("hours")) { t.from = 8f; t.until = 20f; } float right, ahead, turn; Watch.Place("ring", i, n, 1.1f, seed, out right, out ahead, out turn);
                var off = new Vector3(right, 0, ahead); off = off.normalized * (Mathf.Max(off.magnitude, around) + (i % 3 == 2 ? 1.1f : 0f)); t.at += off; t.yaw = Mathf.Atan2(-off.x, -off.z) * Mathf.Rad2Deg + (i % 4 == 3 ? 40f : 0f); // one in four is talking to the next
                var one = new One { id = "", look = said != null && said.Count > 0 ? said[i % said.Count].AsString() : Common[(int)((seed + (uint)i * 3u) % (uint)Common.Length)], guest = true }; one.day.Add(t); p.people.Add(one);
            }
        }

        /// <summary>A procession: `n` of them, up to twenty, two and two and one pair behind the other, `pace` metres a second. When the first are there it is over for them, and they go as soon as nobody looks.</summary>
        static void Going(Place p, JsonValue j)
        {
            var way = j["way"].Items.ConvertAll(EN).ToArray(); if (way.Length < 2 || Here == null) return; int n = Mathf.Clamp((int)F(j, "n", 12f), 1, 20); uint seed = SeedOf(p.name + Hunts.S(j, "after") + "way"); var said = j.Has("looks") ? j["looks"].Items : null;
            float length = 0f; for (int k = 1; k < way.Length; k++) length += Vector3.Distance(way[k - 1], way[k]); if (length < 1f) return; float metre = 1f / (Mathf.Clamp(F(j, "pace", 1.1f), 0.4f, 2f) * Mathf.Max(0.01f, Here.keeper.clock.HourSeconds)); // of the clock, in hours
            var ahead = (way[way.Length - 1] - way[0]).normalized; if (ahead == Vector3.zero) ahead = (way[1] - way[0]).normalized; var side = new Vector3(ahead.z, 0f, -ahead.x);
            for (int i = 0; i < n; i++)
            {
                var t = TurnOf(j); if (!j.Has("hours")) t.from = 19f; float own = ((seed + (uint)i * 37u) % 10u) * 0.05f; t.from = Mathf.Repeat(t.from + (i / 2 * 1.7f + own) * metre, 24f); t.until = Mathf.Repeat(t.from + Mathf.Min(length * metre, 22f), 24f); t.length = length; t.walk = new Vector3[way.Length];
                for (int k = 0; k < way.Length; k++) t.walk[k] = way[k] + side * ((i % 2 == 0 ? -0.55f : 0.55f) + own * 0.4f); t.at = t.walk[0];
                var one = new One { id = "", look = said != null && said.Count > 0 ? said[i % said.Count].AsString() : Common[(int)((seed + (uint)i * 3u) % (uint)Common.Length)], guest = true, stood = true }; one.day.Add(t); p.people.Add(one);
            }
        }

        /// <summary>A free piece of floor for one of them, looked for once when they are first near: a step to the side at a time, and after six tries they have stayed at home.</summary>
        static bool FindsRoom(One p, Vector3 you)
        {
            if (p.stood) return true; var t = p.now; if (Time.time < p.next || Flat(t.at, you) > 140f) return false; p.next = Time.time + 0.4f; Vector3 on; if (!About(t.at, t.up, out on)) return false; bool hot;
            if (Waters.Over(on, out hot) - on.y < 0.05f && !Physics.CheckCapsule(on + Vector3.up * 0.5f, on + Vector3.up * 1.4f, 0.26f, Solid, QueryTriggerInteraction.Ignore)) return p.stood = true;
            if (++p.tries > 6) p.absent = true; else t.at += Quaternion.Euler(0, t.yaw + (p.tries % 2 == 0 ? 90f : -90f), 0) * Vector3.forward * (0.8f * p.tries); return false;
        }

        /// <summary>Whether a part of a day counts now: only after a lasting change has come true, or only until it has. While nobody has said, neither does.</summary>
        static bool Holds(Place p, string after, string before) { return (after.Length == 0 || p.there.Contains(after)) && (before.Length == 0 || p.last != null && !p.there.Contains(before)); }

        // ------------------------------------------------------------ where they are

        static Vector3 OnWay(Vector3[] way, float s, out Vector3 ahead)
        {
            int i = 1; while (i < way.Length - 1 && s > Vector3.Distance(way[i - 1], way[i])) { s -= Vector3.Distance(way[i - 1], way[i]); i++; }
            ahead = way[i] - way[i - 1]; return Vector3.MoveTowards(way[i - 1], way[i], s);
        }

        /// <summary>Where it should be by the clock, and the way it faces there.</summary>
        void Where(Wild w, float h, out Vector3 at, out float yaw)
        {
            var t = w.now; at = t.at; yaw = t.yaw; w.outBy = 1f; float second = keeper.clock.HourSeconds, since = Mathf.Repeat(h - t.from, 24f) * second;
            if (t.doors != null)
            {
                float stay = Mathf.Max(12f, t.stays * second); int step = (int)(since / stay); if (step != w.step) { w.step = step; w.door = Watch.Door(t.doors.Length, step, w.seed); }
                float into = since - step * stay; w.outBy = Watch.Out(into, stay, 3f, 4f); yaw = t.faces[w.door]; at = t.doors[w.door] - Quaternion.Euler(0, yaw, 0) * Vector3.forward * (t.behind * (1f - w.outBy)); if (into > stay * 0.5f && w.outBy < 1f) yaw += 180f; return;
            }
            if (t.walk == null || t.walk.Length < 2) return; Vector3 ahead; bool back = false;
            float s = t.pace > 0f ? Watch.ToAndFro(since * t.pace, t.length, out back) : Mathf.Repeat(h - t.from, 24f) / Mathf.Max(0.01f, Mathf.Repeat(t.until - t.from - 0.001f, 24f)) * t.length;
            at = OnWay(t.walk, Mathf.Min(s, t.length), out ahead); if (back) ahead = -ahead; yaw = Mathf.Atan2(ahead.x, ahead.z) * Mathf.Rad2Deg;
        }

        /// <summary>The ground under it; for one that flies, so far over the land, and for one on a wall, so far over the wall's foot.</summary>
        bool Floor(Turn t, Vector3 at, out float y)
        {
            if (t.does == "clings" && t.up > 0f) { Vector3 foot; bool held = About(at, 0f, out foot); y = foot.y + t.up; return held; } // on a wall: so far over the ground at its foot
            if (t.does == "flies") { y = rig.streamer != null ? rig.streamer.CoarseHeight(at.x, at.z) + t.up : 0f; return rig.streamer != null; }
            Vector3 on; bool ok = About(at, t.up, out on); y = on.y; return ok;
        }

        static void Gone(Wild w) { if (w.go != null) Destroy(w.go); w.go = null; w.beast = null; w.solid = null; w.skins = null; w.coming = null; w.tried = 0f; w.hidden = w.rose = w.driven = w.over = false; w.step = -1; w.shone = 0f; }

        /// <summary>Everybody of this kind at a place. True while any of them is still drawn.</summary>
        bool Wilds(Place p, Vector3 you, float h, bool far)
        {
            bool any = false;
            for (int i = 0; i < p.wilds.Count; i++)
            {
                var w = p.wilds[i]; w.now = null; if (!far && !w.none && (Underground.Now == null || Under == w.day[0].inside) && (w.most == w.least || w.nth < Watch.Many(w.least, w.most, TownNews.Day, w.seed - (uint)w.nth))) for (int k = 0; k < w.day.Count; k++) { var t = w.day[k]; if (!DayClock.Within(h, t.from, t.until) || !Holds(p, t.after, t.before)) continue; w.now = t; break; }
                if (!far && rams) Herded(p, w, you);
                if (w.day[0].inside.Length > 0) Below(p, w, you); else Live(w, you, h, far); any |= w.go != null;
            }
            return any;
        }

        /// <summary>One in a cavern: at its own spot there, for as long as they are down there. It stays where it lies and turns its head to whoever comes near.</summary>
        void Below(Place p, Wild w, Vector3 you)
        {
            var t = w.now; if (t == null || Under != t.inside) { if (w.go != null) Gone(w); return; }
            if (w.go == null)
            {
                if (w.coming == null) w.coming = Resources.LoadAsync<GameObject>("Monsters/" + w.body); if (!w.coming.isDone || Time.unscaledTime < w.tried) return; w.tried = Time.unscaledTime + 2f;
                var made = w.coming.asset as GameObject; if (made == null || made.GetComponent<Beast>() == null) { w.none = true; Debug.LogWarning("[School] " + w.id + ": this pack has no body called " + w.body); return; }
                // Several have a spot each (python1, python2), or one between them (crabs): then they are about it, as they would be under the sky.
                Vector3 at; float yaw; string act, own = w.most > 1 ? w.id + (w.nth + 1) : w.id; var plan = Underground.Now.Plan; bool about = plan != null && own != w.id && plan.Named(own) < 0 && plan.Named(w.id) >= 0;
                if (!Spot(about ? w.id : own, out at, out yaw, out act)) return;
                if (about) { var off = Quaternion.Euler(0, yaw, 0) * w.aside; RaycastHit h; if (!Physics.Raycast(at + Vector3.up * 0.6f, off.normalized, off.magnitude + 0.3f, Solid, QueryTriggerInteraction.Ignore) && Physics.Raycast(at + off + Vector3.up * 0.9f, Vector3.down, out h, 1.6f, Solid, QueryTriggerInteraction.Ignore)) at = h.point; yaw += w.turned; }
                w.at = w.stood = at; w.y = at.y; w.yaw = w.bears = yaw;
                w.go = Instantiate(made, at, Quaternion.Euler(0, yaw, 0)); w.go.name = w.body; w.beast = w.go.GetComponent<Beast>(); foreach (var c in w.go.GetComponentsInChildren<Collider>()) c.enabled = false; w.skins = w.go.GetComponentsInChildren<Renderer>();
                float scale = Mathf.Clamp(w.tall > 0f ? w.tall / Mathf.Max(0.05f, w.beast.tall) : w.longs > 0f ? w.longs / Mathf.Max(0.05f, w.beast.deep) : 1f, 0.05f, 4f); w.go.transform.localScale *= scale; w.height = w.beast.tall * scale; w.low = Lies(t) ? Sunk(w) : 0f; return;
            }
            var to = you - w.at; float side = to.sqrMagnitude < 36f ? Mathf.Clamp(Watch.Side(w.bears, to.x, to.z), -50f, 50f) : 0f; w.yaw = Mathf.MoveTowardsAngle(w.yaw, w.bears + side, 40f / w.beast.Weight * Mathf.Min(Time.deltaTime, 0.1f));
            w.go.transform.SetPositionAndRotation(w.at + Vector3.down * w.low, Quaternion.Euler(0, w.yaw, 0)); w.beast.Travel(0f, false);
        }

        void Live(Wild w, Vector3 you, float h, bool far)
        {
            var folk = Folk.Here; Vector3 want = w.at; float yaw = w.bears; var t = w.now; if (t != null) Where(w, h, out want, out yaw);
            if (w.go == null)
            {
                if (t == null || w.outBy < 0.05f) return; float near = Flat(want, you); if (near > WildGone) return; if (w.coming == null) w.coming = Resources.LoadAsync<GameObject>("Monsters/" + w.body); if (near > WildSeen || !w.coming.isDone || Time.unscaledTime < w.tried) return; w.tried = Time.unscaledTime + 0.7f;
                var made = w.coming.asset as GameObject; if (made == null || made.GetComponent<Beast>() == null) { w.none = true; Debug.LogWarning("[School] " + w.id + ": this pack has no body called " + w.body); return; }
                if (near < 25f && t.doors == null && !folk.JustCame && !folk.OutOfSight(want, you)) return; float y; if (!Floor(t, want, out y)) return; // nobody comes out of the air, and the ground may not be in yet
                want.y = y; w.go = Instantiate(made, want, Quaternion.Euler(0, yaw, 0)); w.go.name = w.body; w.beast = w.go.GetComponent<Beast>(); foreach (var c in w.go.GetComponentsInChildren<Collider>()) c.enabled = false; w.skins = w.go.GetComponentsInChildren<Renderer>();
                float scale = w.tall > 0f ? w.tall / Mathf.Max(0.05f, w.beast.tall) : w.longs > 0f ? w.longs / Mathf.Max(0.05f, w.beast.deep) : 1f; scale = Mathf.Clamp(scale, 0.05f, 4f); w.go.transform.localScale *= scale; w.height = w.beast.tall * scale;
                w.at = w.stood = want; w.y = y; w.yaw = w.bears = yaw; w.low = Lies(t) ? Sunk(w) : 0f; w.speed = 0f;
                if (w.height > 0.7f && t.does != "flies") { var on = new GameObject("Solid"); on.layer = 2; on.transform.SetParent(w.go.transform, false); w.solid = on.AddComponent<CapsuleCollider>(); w.solid.direction = 2; w.solid.radius = Mathf.Max(0.1f, Mathf.Min(w.beast.half * 0.8f, w.beast.tall * 0.45f)); w.solid.height = w.beast.deep * 0.85f; w.solid.center = Vector3.up * w.beast.tall * 0.45f; } // nobody walks through it; no eye and no ray minds it
                return;
            }
            if (w.body == Moth) Glows(w, h); float d = Flat(w.at, you); if (far || d > WildGone || Underground.Now != null || t == null && (d > 60f || folk.OutOfSight(w.at, you))) { Gone(w); return; }
            float dt = Mathf.Min(Time.deltaTime, 0.1f); if (dt <= 0f) return; bool doors = t != null && t.doors != null;
            if (w.driven) { Drove(w, you, dt); return; }
            // To where it should be by its own feet, unless that is far or nobody is near enough to mind.
            var from = w.at; want.y = from.y; float gap = Flat(want, from); if (doors || d > 90f || gap > 25f) w.at = want; else w.at = Vector3.MoveTowards(from, want, Mathf.Max(Goes, t != null ? t.pace * 1.3f : 0f) * Mathf.Max(1f, keeper.clock.Rate) * dt);
            var step = w.at - from; step.y = 0f; float going = gap > 25f || doors && gap > 1f ? 0f : step.magnitude / dt; w.speed = Mathf.Lerp(w.speed, going, 1f - Mathf.Exp(-6f * dt));
            if (Flat(w.at, w.stood) > 0.06f) { float y; if (Floor(t ?? w.day[0], w.at, out y)) w.y = y; w.stood = w.at; } w.at.y = Mathf.Abs(w.y - w.at.y) > 3f ? w.y : Mathf.MoveTowards(w.at.y, w.y, 3f * dt);
            if (going > 0.15f && !doors) w.bears = Mathf.Atan2(step.x, step.z) * Mathf.Rad2Deg; else w.bears = yaw;
            // Its head goes round to whatever it has half seen, and up, before it is sure.
            float head = 0f; if (seer == w && heed > 0f) { var to = you - w.at; head = Mathf.Clamp(Watch.Side(w.bears, to.x, to.z), -75f, 75f) * Watch.Turned(heed); if (heed > 0.35f && !w.rose) { w.rose = true; w.beast.Alert(); SoundBook.At("monster." + w.body + ".warn", w.at + Vector3.up * w.height * 0.7f, SoundBook.Rank.Beast, 0.5f); } } else { w.rose = false; if (t != null && t.does == "looks" && d < 8f && d > 0.5f) { var to = you - w.at; head = Mathf.Clamp(Watch.Side(w.bears, to.x, to.z), -80f, 80f); } }
            w.yaw = Mathf.MoveTowardsAngle(w.yaw, w.bears + head, (doors ? 260f : 110f) / w.beast.Weight * dt); w.low = Mathf.MoveTowards(w.low, t != null && Lies(t) && w.speed < 0.1f ? Sunk(w) : 0f, 0.6f * w.height * dt);
            if (d > 60f && w.beast.Seen == false && !doors) { w.go.transform.position = w.at; return; }
            w.go.transform.SetPositionAndRotation(w.at + Vector3.down * w.low, t != null && t.does == "clings" ? Quaternion.LookRotation(Vector3.up, Quaternion.Euler(0, w.yaw, 0) * Vector3.forward) : Quaternion.Euler(Nods(w), w.yaw, 0));
            w.beast.Travel(w.speed, t != null && t.does == "grazes" && w.speed < 0.1f); if (w.solid != null) w.solid.enabled = w.speed < 0.05f && w.outBy >= 1f;
            bool hide = w.outBy < 0.04f; if (hide != w.hidden) { w.hidden = hide; foreach (var r in w.skins) if (r != null) r.enabled = !hide; }
        }

        static bool Lies(Turn t) { return t.does == "lies" || t.does == "sleeps"; }
        /// <summary>None of them can fold its legs: one that lies goes down into the ground by about their length. What crawls or lies flat already stays as it is.</summary>
        static float Sunk(Wild w) { return w.body == Croc && !crocsUp ? w.height * 0.15f : w.beast.plan == Beast.Plan.Legs && w.beast.way != Beast.Way.Swims ? w.height * 0.36f : 0f; }
        /// <summary>The crocodile's belly is near the ground as it stands, but it was made with its head up: asleep, its feet go under and its chin comes down to the bank. `-crocsup`: as it was.</summary>
        const string Croc = "blackwaterCrocKing"; static readonly bool crocsUp = Route.Flag("-crocsup");
        static float Nods(Wild w) { return w.low > 0f && w.body == Croc && !crocsUp ? 9f * Mathf.Clamp01(w.low / (w.height * 0.15f)) : 0f; }
        /// <summary>For the checks: the first of those at a place that is out, and how far down it lies, as a share of its height.</summary>
        internal static Transform Lying(string place, string id, out float low)
        {
            low = 0f; if (Here != null) foreach (var p in Here.places) if (p.name == place) foreach (var w in p.wilds) if (w.id == id && w.go != null && w.height > 0f) { low = w.low / w.height; return w.go.transform; } return null;
        }

        // ------------------------------------------------------------ the flock that is driven (Hornfold, "Home before the mist")

        // While that is in hand the rams of the top field are not where the clock has them: each walks off ahead of whoever comes up behind it, along
        // the line of the task's own marks, and stands when nobody is near. Nothing of it is kept, and nobody is hurt. `-norams` leaves them as they were.
        const string RamsTask = "kunlun:townHornfold.home", RamsPlace = "kunlun:townHornfold"; const float GiveWay = 8f;
        static readonly bool rams = !Route.Flag("-norams"); static readonly string[] RamsLine = { "topField", "behindLast", "narrow", "gate" };
        static readonly Vector3[] herdLine = new Vector3[4]; static float herdLength;
        static bool Droving { get { return Errand.Here != null && Errand.Here.Id == RamsTask; } }
        static readonly System.Predicate<Wild> IsDriven = o => o.driven;

        /// <summary>Before one of them is moved: whether it is one of the flock just now. While it is, the field's rams stay out past their hour, and those in the fold are not there as well.</summary>
        void Herded(Place p, Wild w, Vector3 you)
        {
            if (p.name != RamsPlace) return; bool drive = Droving;
            if (w.id == "inTheFold") { if (drive || p.wilds.Exists(IsDriven)) w.now = null; return; }
            if (w.id != "onTheField") return;
            if (drive && w.over && Flat(w.at, you) > 25f) Gone(w); // taken up anew: they are on the field again
            if (!drive && w.driven) w.over = true;
            if (drive && !w.driven && w.go != null)
            {
                herdLength = 0f;
                for (int i = 0; i < RamsLine.Length; i++) { Mark m; if (!p.marks.TryGetValue(RamsLine[i], out m)) return; herdLine[i] = new Vector3(m.at.x, 0f, m.at.z); if (i > 0) herdLength += Vector3.Distance(herdLine[i - 1], herdLine[i]); }
                var first = herdLine[1] - herdLine[0]; var from = w.at - herdLine[0]; from.y = 0f; w.along = Mathf.Clamp(Vector3.Dot(from, first.normalized), 0f, first.magnitude);
                w.off = (w.nth % 4 - 1.5f) * 1.2f; w.driven = true;
            }
            if (drive || w.driven) w.now = w.day[0];
        }

        void Drove(Wild w, Vector3 you, float dt)
        {
            bool drive = Droving; var to = you - w.at; to.y = 0f; float d = to.magnitude; if (!drive && d > 60f) { w.driven = false; return; } // by the clock again, once nobody is by
            Vector3 way; var on = OnWay(herdLine, w.along, out way); way.y = 0f; way.Normalize(); var aim = on + new Vector3(way.z, 0f, -way.x) * w.off; aim.y = w.at.y;
            float end = herdLength - w.nth / 4 * 1.8f, speed = 0f; // those of the second row stand a length short
            if (drive && d < GiveWay && Vector3.Dot(to, way) < 1.5f && (w.along < end || Flat(aim, w.at) > 0.3f)) // nobody walks on towards whoever stands before it
            {
                speed = Mathf.Lerp(1.2f, 2.7f, Mathf.InverseLerp(GiveWay, 2f, d)); var from = w.at; w.at = Vector3.MoveTowards(from, aim, speed * dt);
                if (Flat(w.at, aim) < 0.6f) w.along = Mathf.Min(end, w.along + speed * dt);
                var step = w.at - from; step.y = 0f; if (step.sqrMagnitude > 1e-6f) w.bears = Mathf.Atan2(step.x, step.z) * Mathf.Rad2Deg; else speed = 0f;
            }
            if (Flat(w.at, w.stood) > 0.06f) { float y; if (Floor(w.day[0], w.at, out y)) w.y = y; w.stood = w.at; } w.at.y = Mathf.Abs(w.y - w.at.y) > 3f ? w.y : Mathf.MoveTowards(w.at.y, w.y, 3f * dt);
            w.speed = speed; w.yaw = Mathf.MoveTowardsAngle(w.yaw, w.bears, 140f / w.beast.Weight * dt); w.low = Mathf.MoveTowards(w.low, 0f, 0.6f * w.height * dt);
            w.go.transform.SetPositionAndRotation(w.at + Vector3.down * w.low, Quaternion.Euler(0, w.yaw, 0)); w.beast.Travel(speed, false); if (w.solid != null) w.solid.enabled = speed < 0.05f;
            if (w.hidden) { w.hidden = false; foreach (var r in w.skins) if (r != null) r.enabled = true; }
        }

        // ------------------------------------------------------------ keeping watch

        /// <summary>Which of them has half seen something; null: a person, or nobody.</summary>
        Wild seer;
        /// <summary>It is an animal that has half seen them, and no person.</summary>
        internal static bool HeedsBeast { get { return Here != null && Here.seer != null; } }

        bool Sees(Wild w, Vector3 you)
        {
            var t = w.now; if (!w.eyes || t == null || t.sees <= 0f || t.does == "sleeps" || w.go == null || w.outBy < 0.9f) return false; var to = you - w.at; if (Mathf.Abs(to.y) > 9f) return false; to.y = 0f;
            if (!Watch.Sees(to.magnitude, Watch.Side(w.bears, to.x, to.z), walker.Speed, t.sees, t.wide, t.looks, keeper.clock != null ? DayClock.Evening(keeper.clock.hour) : 0f)) return false; // by the way it lies, and not by where its head is now
            return Open(w.at + Quaternion.Euler(0, w.bears, 0) * Vector3.forward * (w.beast.deep * w.height / Mathf.Max(0.05f, w.beast.tall) * 0.35f) + Vector3.up * Mathf.Max(0.35f, w.height * 0.8f - w.low), you);
        }
        /// <summary>Nothing stands between an eye and their head, or their middle.</summary>
        static bool Open(Vector3 eye, Vector3 you) { return !Physics.Linecast(eye, you + Vector3.up * 1.3f, Solid, QueryTriggerInteraction.Ignore) || !Physics.Linecast(eye, you + Vector3.up * 0.7f, Solid, QueryTriggerInteraction.Ignore); }
    }
}
