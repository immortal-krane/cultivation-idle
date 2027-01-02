// More that goes on by the way (Bystanders.cs has the first four, and how a place is found for them and how they come and go):
//   broom    before a shop's door, from six to eight in the morning: somebody sweeps the step, some strokes here, a pace on, some strokes there, and back;
//   tea      by day, where guests sit at a tea table: whoever keeps the tea house brings the pot out to them, pours, and goes back for more. No tea house has its tables before its door, so it is
//            above all by a tea seller's stand in a market that this is seen: somebody who helps there does the same (-noteastands: only from tea houses);
//   flute    before a tea house, from five to nine in the evening: somebody sits on a mat and plays, rests, and plays again. It is heard near by and no further;
//   well     by the Debtors' Well, at eleven at night: two who talk. When one comes near they part, each their own way, and that night they do not come back;
//   camp     by the watchtower on the old salt road, while its master lives: four of his men round a fire. They want no part of a fight and run from one;
//   ribs     under the leviathan's ribs, by day: one at a bone, one at the nets, and an old one who only stands before it;
//   quarrel  on a road of the Red Dust, while that same man lives: a merchant and a porter, and two with staves who will not let them by. When one comes
//            near they all fall silent; a while longer, and the two with the staves think better of it and go.
//
// They too have no words, cannot be used, struck or robbed, and nothing is paid, saved or asked of the engine. The hands are led to what they hold
// (HandArms.cs), for there is no motion for a broom, a pot or a flute. -nomorebystanders leaves these out and keeps the first four.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bystanders
    {
        const string Dust = "redDust"; static readonly bool Few = Route.Flag("-nomorebystanders"), NoStands = Route.Flag("-noteastands");
        MaterialPropertyBlock glow; float smoke; int note, notes; float noteAt; bool quiet;

        /// <summary>For the checks: strokes of the broom, cups poured, notes played, and how many of those here are on their way off.</summary>
        public int Strokes { get; private set; }
        public int Poured { get; private set; }
        public int Played { get { return notes; } }
        public int Leaving { get { int n = 0; if (scene != null) foreach (var p in scene.parts) if (p.off) n++; return n; } }

        // ------------------------------------------------------------ which, and when

        static bool Tea(Doorway d) { return d.kind == Doorway.Kind.Teahouse; }
        static bool TeaHouse(Doorway d) { return Tea(d) && d.title != null && d.title.StartsWith("teahouse", StringComparison.Ordinal); }

        void More(Vector3 you, float hour, ref float near, ref Scene best)
        {
            Strange(you, hour, ref near, ref best); Arms(you, hour, ref near, ref best); if (Few) return;
            bool broom = May("broom") && DayClock.Within(hour, 6f, 7.7f), tea = May("tea") && DayClock.Within(hour, 9.5f, 15.5f), flute = May("flute") && DayClock.Within(hour, 17f, 20.7f);
            if (broom || tea || flute) foreach (var d in Doorway.All)
                {
                    if (d == null || d.Great || !(broom && (d.kind == Doorway.Kind.Shop || Tea(d)) || tea && Tea(d) || flute && TeaHouse(d))) continue; float off = Beings.Flat(d.DoorAt, you); if (off >= near) continue;
                    string kind = broom ? "broom" : tea ? "tea" : "flute", key = kind + Own(d.DoorAt); if (none_.Contains(key) || only == null && Chance(Own(d.DoorAt) + kind.Length, day) > (broom ? 0.4f : tea ? 0.8f : 0.6f)) continue;
                    var table = Vector3.zero; if (tea && !Table(d.DoorAt, hour, out table)) continue;
                    near = off; var o = d.Outward; o.y = 0f; best = new Scene { kind = kind, key = key, want = d.DoorAt, door = d.DoorAt, fore = o.normalized, look = table, tries = 32 };
                }
            Vector3 stand, set; if (tea && !NoStands && Stand(you, hour, near, true, out stand, out set))
            { near = Beings.Flat(stand, you); var o = set - stand; o.y = 0f; best = new Scene { kind = "tea", key = "tea" + Own(stand), want = stand, door = stand, fore = o.normalized, look = set, tries = 32, stall = true }; }
            if (here == Dust)
            {
                var sites = Sites.Here;
                if (sites != null && May("well") && DayClock.Within(hour, 22.7f, 23.6f) && !none_.Contains("well"))
                { var s = sites.Find("hpDebtorsWell"); if (s != null && Beings.Flat(s.at, you) < near) { near = Beings.Flat(s.at, you); best = new Scene { kind = "well", key = "well", site = s, want = s.at, fore = Quaternion.Euler(0f, s.yaw, 0f) * Vector3.forward, tries = 48 }; } }
                if (sites != null && May("camp") && DayClock.Within(hour, 8f, 18f) && LairKeeper.Here != null && LairKeeper.Here.Known && !LairKeeper.Here.Dead && !Hunts.Pressed && !none_.Contains("camp"))
                { var s = sites.Find("terror_" + here); if (s != null) { bool by = s.way == null || s.way.Length == 0; var at = by ? s.stand : s.way[0]; if (Beings.Flat(at, you) < near) { near = Beings.Flat(at, you); var o = at - s.at; o.y = 0f; best = new Scene { kind = "camp", key = "camp", site = s, want = at, fore = o.sqrMagnitude > 0.01f ? o.normalized : Vector3.forward, tries = 60 }; } } }
                var roads = TownWalkers.Here; Vector3 on, along; int which;
                if (May("quarrel") && DayClock.Within(hour, 9f, 15.5f) && roads != null && !roads.Slain && roads.Road(here, you, near, out on, out along, out which) && !none_.Contains("quarrel" + which) && (only != null || Chance(which * 13 + 5, day) < 0.35f))
                { near = Beings.Flat(on, you); best = new Scene { kind = "quarrel", key = "quarrel" + which, want = on, fore = along, tries = 40, open = true }; }
            }
            else if (here == "leviathanCoast" && May("ribs") && DayClock.Within(hour, 8f, 16.5f) && !none_.Contains("ribs") && Beings.Flat(Ribs, you) < near)
            { near = Beings.Flat(Ribs, you); best = new Scene { kind = "ribs", key = "ribs", want = Ribs, fore = Vector3.left, tries = 60, open = true }; }
        }
        /// <summary>The middle of the leviathan's ribs (World/Regions/leviathanCoast.json: 10735 E, 850 N).</summary>
        internal static readonly Vector3 Ribs = new Vector3(-10735f, 0f, -850f);

        /// <summary>The nearest tea seller at work within so far who has guests at a table, and that table. `may`: only where it is held today.</summary>
        internal bool Stand(Vector3 you, float hour, float within, bool may, out Vector3 at, out Vector3 table)
        {
            at = table = Vector3.zero; bool found = false; var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd == null || crowd.people == null) return false; var all = crowd.people;
            for (int i = 0; i < all.Length; i++)
            {
                if (all[i].act != Crowd.Act.Keep || all[i].path == null || all[i].path.Length != 1 || all[i].from > hour - 0.2f || all[i].until < hour + 1f || crowd.looks[all[i].look].name != "teaMaster") continue; var o = all[i].path[0]; float off = Beings.Flat(o, you); if (off >= within) continue;
                if (may && (none_.Contains("tea" + Own(o)) || only == null && Chance(Own(o) + 3, day) > 0.8f)) continue; Vector3 t; if (!Table(o, hour, out t)) continue; within = off; at = o; table = t; found = true;
            }
            return found;
        }

        /// <summary>The nearest table before that door at which somebody sits for a good while yet: its middle.</summary>
        static bool Table(Vector3 door, float hour, out Vector3 at)
        {
            at = Vector3.zero; var crowd = Land.Now != null ? Land.Now.crowd : null; if (crowd == null || crowd.people == null) return false; float best = 15f;
            foreach (var p in crowd.people)
            {
                if (p.act != Crowd.Act.SitTalk || p.path == null || p.path.Length != 1 || p.from > hour - 0.4f || p.until < hour + 1f) continue; var o = p.path[0]; if (Mathf.Abs(o.y - door.y) > 1.5f) continue;
                float off = Beings.Flat(o, door); if (off < 2.5f || off >= best) continue; best = off; at = o + Quaternion.Euler(0f, p.yaw, 0f) * Vector3.forward * 0.66f; // they look across it (Editor/FoothillsPeople.cs, TeaCompany)
            }
            return best < 15f;
        }

        // ------------------------------------------------------------ what each is made of

        bool LayMore(Scene s)
        {
            note = 0; noteAt = 0f; smoke = 0f; if (LayArms(s)) return true;
            switch (s.kind)
            {
                case "broom": s.from = 6f; s.until = 8f; s.parts = new[] { P(Chance(Own(s.door), 3) < 0.5f ? "townswoman" : "oldMan", 0f, 0f, 0f, Does.Stands) }; s.props = Nothing; HandSound.Ready(HandSound.Of.Rustle); return true;
                case "tea": s.from = 9.5f; s.until = 16f; s.parts = new[] { P(s.stall ? "townswoman" : "teaMaster", 0f, 0f, 0f, Does.Stands) }; s.props = Nothing; return true;
                case "flute": s.from = 17f; s.until = 21f; s.parts = new[] { P(Chance(Own(s.door), 7) < 0.5f ? "scholar" : "oldMan", 0f, 0f, 0f, Does.Stands) }; s.props = new[] { O("player's mat", Rush, 0f, 0f) }; HandSound.Ready(HandSound.Of.Flute); return true;
                case "well": s.from = 22.7f; s.until = 23.95f; s.parts = new[] { P("merchant", -0.5f, 0f, 80f, Does.Talks), P("scholar", 0.5f, 0f, -80f, Does.Talks) }; s.props = Nothing; return true;
                case "camp":
                    s.from = 8f; s.until = 19f; s.parts = new[] { P("farmer", 0f, -1.15f, 0f, Does.Stands), P("townsman", -1.3f, 0.25f, 95f, Does.Talks), P("porter", 1.3f, 0.3f, -95f, Does.Talks), P("townsman", 0.7f, 2.4f, 0f, Does.Stands) };
                    s.props = new[] { O("camp fire", Logs, 0f, 0f), O("bundles", Bundles, -2.1f, -1.1f, 40f) }; return true;
                case "ribs":
                    s.from = 8f; s.until = 17f; s.parts = new[] { P("fisherman", -2.4f, -0.7f, 0f, Does.Stands), P("washerwoman", 2.2f, -0.75f, 0f, Does.Stands), P("oldMan", 0f, 1.9f, 0f, Does.Stands) }; s.props = new[] { O("whale bone", Bone, -2.4f, 0.1f, 12f), O("net rack", Net, 2.2f, 0.05f) }; return true;
                case "quarrel":
                    s.from = 9f; s.until = 16f; s.parts = new[] { P("merchant", -0.75f, 0.1f, 90f, Does.Talks), P("porter", -1.7f, -0.7f, 70f, Does.Stands), P("townsman", 0.8f, 0.15f, -90f, Does.Talks), P("farmer", 1.5f, -0.75f, -75f, Does.Stands) };
                    s.props = new[] { O("carrying pole", Load, -2.5f, 0.7f, 80f) }; return true;
                default: return LayStrange(s);
            }
        }

        // ------------------------------------------------------------ a place for it

        static readonly float[] Off = { 2.4f, -2.4f, 3.1f, -3.1f, 3.9f, -3.9f, 4.8f, -4.8f };

        bool NextMore(Scene s, int i, out Vector3 at)
        {
            at = s.want; if (NextArms(s, i, out at)) return true;
            switch (s.kind)
            {
                case "broom": case "tea": at += s.fore * (2f + 0.5f * (i / 8)) + s.right * Off[i % 8]; return true; // beside the door, not in it
                case "flute": at += s.fore * (2.2f + 0.7f * (i / 8)) + s.right * (Off[i % 8] * 1.3f); return true;
                case "quarrel": at += s.fore * (4f * (i / 8)) + s.right * ((i % 2 == 0 ? 1f : -1f) * (3.2f + 0.8f * (i % 8 / 2))); return true; // at the roadside: whoever comes by keeps the road
                case "well": case "camp": case "ribs": float a = (i % 12) * 30f + (i / 12) * 15f, far = s.kind == "well" ? 3.6f : s.kind == "camp" ? 7f : 0.5f; at += Quaternion.Euler(0f, a, 0f) * Vector3.forward * (far + 1.7f * (i / 12)); return true;
                default: return NextStrange(s, i, out at);
            }
        }

        /// <summary>The land's own ground there, whatever stands over it.</summary>
        static bool Below(Vector3 p, out Vector3 at)
        {
            at = p; foreach (var t in Terrain.activeTerrains) { var o = p - t.transform.position; var s = t.terrainData.size; if (o.x < 0f || o.z < 0f || o.x > s.x || o.z > s.z) continue; p.y = t.SampleHeight(p) + t.transform.position.y; return Beings.Ground(p, 0.8f, 0.8f, false, out at); }
            return false;
        }

        /// <summary>What else a scene needs of its place: the ground the broom goes over, and a way for the pot from the door to the table.</summary>
        bool FitsMore(Scene s, Vector3 mid, float yaw)
        {
            if (s.kind == "loads") return FitsLoads(s, mid, yaw);
            if (s.kind == "broom")
            {
                s.line = new Vector3[4]; var side = Quaternion.Euler(0f, yaw, 0f) * Vector3.right; for (int i = 0; i < 4; i++) if (!Fits(s, mid + side * (0.8f * i - 1.2f), mid.y, 0.3f, out s.line[i])) return false;
                return Clear(s.line[0], s.line[3]);
            }
            if (s.kind != "tea") return FitsStrange(s, mid, yaw); var from = s.parts[0].spot; float to = Beings.Yaw(from - s.look);
            foreach (float turn in new[] { 0f, 30f, -30f, 60f, -60f, 90f, -90f, 130f, -130f })
            {
                Vector3 at; var p = s.look + Quaternion.Euler(0f, to + turn, 0f) * Vector3.forward * 1.2f; p.y = mid.y; if (!Beings.Ground(p, 0.8f, 0.8f, false, out at) || !Beings.Room(at, 0.26f) || Sits(at) || !Clear(from, at)) continue; s.line = new[] { from, at }; return true;
            }
            return false;
        }

        /// <summary>Whether somebody has their seat there.</summary>
        static bool Sits(Vector3 p) { var c = Land.Now != null ? Land.Now.crowd : null; if (c == null) return false; foreach (var q in c.people) if ((q.act == Crowd.Act.SitTalk || q.act == Crowd.Act.Sit) && q.path.Length > 0 && Mathf.Abs(q.path[0].x - p.x) < 2f && Beings.Flat(q.path[0], p) < 0.62f) return true; return false; }

        /// <summary>One can walk straight there: dry, no step, and nothing in the way.</summary>
        static bool Clear(Vector3 a, Vector3 b)
        {
            int n = Mathf.Max(1, Mathf.CeilToInt(Beings.Flat(a, b) / 0.4f)); float y = a.y; bool hot;
            for (int i = 1; i <= n; i++) { var p = Vector3.Lerp(a, b, i / (float)n); p.y = y; Vector3 at; if (!Beings.Ground(p, 0.6f, 0.6f, false, out at) || Mathf.Abs(at.y - y) > 0.28f || Waters.Over(at, out hot) > at.y - 0.02f || !Beings.Room(at, 0.24f)) return false; y = at.y; }
            return true;
        }

        // ------------------------------------------------------------ what they hold

        void Equip(Part p, int i)
        {
            p.arms = null; p.stage = 0; p.since = Time.time; p.stroke = 0; p.tilt = 0f; string what = null; Action<HandMesh> how = null;
            if (scene.kind == "broom") { what = "broom"; how = Broom; } else if (scene.kind == "tea") { what = "tea pot"; how = Pot; } else if (scene.kind == "flute") { what = "player's flute"; how = Pipe; }
            else if (scene.kind == "quarrel" && i >= 2 || scene.kind == "camp" && i == 3) { what = "red staff"; how = RedStaff; }
            if (what == null) { EquipStrange(p); return; } p.arms = new HandArms(); p.staff = new GameObject(what); p.staff.transform.SetParent(p.body.t, true); p.staff.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(what, how); p.staff.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        /// <summary>After their clips have been played: the hands go to what they hold, and that to its work.</summary>
        void Hands()
        {
            if (scene == null || !scene.found || HandsStrange()) return;
            foreach (var p in scene.parts)
            {
                if (p.arms == null || !p.body.Here || p.staff == null) continue; var t = p.body.t; p.arms.Wear(p.body.figure, t); HandArms.Arm r = p.arms.right, l = p.arms.left; if (!r.Ready || !l.Ready) { p.staff.SetActive(false); continue; }
                Vector3 at = t.position, f = t.forward, side = t.right, up = Vector3.up; var tool = p.staff.transform; r.aim = l.aim = 0f; r.tool = l.tool = null; r.weight = 1f; l.weight = 0f;
                if (scene.kind == "broom")
                {
                    float s = p.stage % 2 == 0 ? Mathf.Sin((Time.time - p.since) * Sweep) : 0f; Vector3 foot = at + f * 0.75f + side * (0.12f + 0.36f * s) + up * 0.02f, top = at + f * 0.2f + up * 1.26f; tool.SetPositionAndRotation(foot, Quaternion.FromToRotation(up, top - foot)); r.goal = Vector3.Lerp(foot, top, 0.68f); l.goal = Vector3.Lerp(foot, top, 0.93f); l.weight = 1f; p.arms.Place();
                }
                else if (scene.kind == "tea")
                {
                    r.goal = Vector3.Lerp(at + f * 0.28f + side * 0.2f + up * 1f, at + f * 0.46f + side * 0.08f + up * 1.12f, p.tilt); p.arms.Place(); tool.SetPositionAndRotation(r.Grip, t.rotation * Quaternion.Euler(38f * p.tilt, 0f, 0f));
                }
                else if (scene.kind == "loads") Carries(p, tool);
                else if (scene.kind == "flute")
                {
                    var mouth = (r.Shoulder + l.Shoulder) * 0.5f + up * (0.2f + 0.012f * Mathf.Sin(Time.time * 1.7f)) + f * 0.16f; float tap = 0.012f * Mathf.Exp(-6f * Mathf.Max(0f, Time.time - p.since)), rests = p.tilt; // between two tunes it lies in the lap
                    mouth = Vector3.Lerp(mouth, at + f * 0.32f + up * 0.42f - side * 0.2f, rests); tool.SetPositionAndRotation(mouth, Quaternion.LookRotation(f, side)); l.goal = mouth + side * 0.16f + f * 0.02f - up * 0.02f; r.goal = mouth + side * (0.32f + tap) - up * 0.02f; l.weight = 1f; p.arms.Place();
                }
                else { var foot = at + f * 0.24f + side * 0.3f + up * (p.off ? 0.12f : 0f); tool.SetPositionAndRotation(foot, Quaternion.FromToRotation(up, up + f * 0.05f)); r.goal = foot + up * 1.05f; p.arms.Place(); }
            }
        }

        // ------------------------------------------------------------ what they do

        const float Sweep = 4.2f, Pace = 0.85f; // radians a second; metres a second, for a pot that is full

        /// <summary>True where it was one of these kinds, or somebody on their way off.</summary>
        bool LiveMore(Part p, int i, Vector3 you)
        {
            if (!p.body.Here) return true; if (p.off) { Away(p); return true; } float near = Beings.Flat(you, p.body.t.position), stood = Time.time - p.since; int arms = LiveArms(p, i, you); if (arms != 0) return arms > 0;
            switch (scene.kind)
            {
                case "broom":
                    if (p.stage % 2 == 0) // four places in a row and back again: 0 1 2 3 2 1
                    {
                        p.body.Do("Stand", 0.4f); Turn(p, scene.yaw); int n = Mathf.FloorToInt(stood * Sweep / Mathf.PI); if (n != p.stroke) { p.stroke = n; Stroke(p, n % 2 == 0 ? 1f : -1f, near); } if (stood > 7.4f) { p.stage++; p.since = Time.time; }
                    }
                    else { int k = (p.stage / 2 + 1) % 6; if (Goes(p, scene.line[k < 4 ? k : 6 - k], 0.6f, you)) { p.stage++; p.since = Time.time; p.stroke = 0; } }
                    return true;
                case "tea":
                    if (p.stage == 0) { p.body.Do("Wait", 0.4f); Turn(p, scene.yaw); if (stood > 9f) { p.stage = 1; } }
                    else if (p.stage == 1) { if (Goes(p, scene.line[1], Pace, you)) { p.stage = 2; p.since = Time.time; } }
                    else if (p.stage == 2)
                    {
                        bool pours = stood > 1f && stood < 4f || stood > 5f && stood < 7.5f; if (pours) p.body.Own("PourTea", "Stand", 0.4f); else p.body.Do("Stand", 0.4f); Turn(p, Beings.Yaw(scene.look - p.body.t.position)); p.tilt = Mathf.MoveTowards(p.tilt, pours ? 1f : 0f, Time.deltaTime * 1.6f); int cup = stood > 5f ? 2 : stood > 1f ? 1 : 0; if (pours && p.stroke != cup) { p.stroke = cup; Poured++; }
                        if (stood > 8.6f) { p.stage = 3; p.stroke = 0; p.tilt = 0f; }
                    }
                    else if (Goes(p, scene.line[0], Pace, you)) { p.stage = 0; p.since = Time.time; }
                    return true;
                case "flute": if (quiet) p.body.Do("Meditate", 0.4f); else p.body.Own("PlayFlute", "Meditate", 0.4f); p.tilt = Mathf.MoveTowards(p.tilt, quiet ? 1f : 0f, Time.deltaTime * 0.7f); return true;
                case "well":
                    if (near < 11f) { none_.Add(scene.key); foreach (var q in scene.parts) Send(q, you, q == scene.parts[0] ? -70f : 70f, false); return true; }
                    p.body.Do(Mathf.FloorToInt(Time.time / 6f) % 2 == i ? "Talk" : "Wait", 0.5f, 0.85f); return true;
                case "camp":
                    if (Hunts.Pressed) { none_.Add(scene.key); foreach (var q in scene.parts) Send(q, you, Array.IndexOf(scene.parts, q) * 25f - 37f, true); return true; }
                    if (i > 0 && near < 7f) { p.body.Do("Stand"); Turn(p, Beings.Yaw(you - p.body.t.position)); return true; } Turn(p, p.yaw); p.body.Do(i == 0 ? "Crouch" : i == 3 ? "Stand" : Mathf.FloorToInt(Time.time / 7f) % 2 == i % 2 ? "Talk" : "Wait", 0.5f); return true;
                case "ribs": if (near < 2.3f && i != 2) { Turn(p, Beings.Yaw(you - p.body.t.position)); p.body.Do("Wait"); } else { Turn(p, p.yaw); p.body.Do(i == 0 ? "Crouch" : i == 1 ? "Use" : "Stand", 0.5f, i == 1 ? 0.8f : 1f); } return true;
                case "quarrel":
                    bool theirs = i >= 2; if (scene.met <= 0f && Beings.Flat(you, scene.middle) < 8f) scene.met = Time.time;
                    if (scene.met <= 0f) { Turn(p, p.yaw); p.body.Do(p.does == Does.Talks && Mathf.FloorToInt(Time.time / 2.6f) % 2 == i / 2 ? "Talk" : "Stand", 0.25f, 1.3f); return true; }
                    float since = Time.time - scene.met; if (since > 6f && theirs) { none_.Add(scene.key); Send(p, scene.middle + scene.fore * -5f, i == 2 ? 8f : -8f, false); return true; } // down the road, not over the fields
                    if (since < 9f) { Turn(p, Beings.Yaw(you - p.body.t.position)); p.body.Do("Stand", 0.3f); } else { Turn(p, p.yaw + (i == 0 ? 130f : -20f)); p.body.Do(i == 0 && since % 9f < 4f ? "Talk" : "Wait", 0.5f); }
                    return true;
                default: return LiveStrange(p, i, you);
            }
        }

        void Turn(Part p, float want) { if (Mathf.Abs(Mathf.DeltaAngle(p.faces, want)) < 0.3f) return; p.faces = Mathf.LerpAngle(p.faces, want, 1f - Mathf.Exp(-4f * Time.deltaTime)); p.body.t.rotation = Quaternion.Euler(0f, p.faces, 0f); }

        /// <summary>A step on the way there; true once they are. They wait for whoever stands in it.</summary>
        bool Goes(Part p, Vector3 to, float pace, Vector3 you)
        {
            var t = p.body.t; var d = to - t.position; d.y = 0f; float far = d.magnitude; if (far < 0.05f) return true; d /= far; var o = you - t.position; o.y = 0f; if (o.magnitude < 1f && Vector3.Dot(o, d) > 0.2f) { p.body.Do("Wait"); return false; }
            Vector3 at; var next = t.position + d * Mathf.Min(far, pace * Time.deltaTime); if (Beings.Ground(next, 0.6f, 0.6f, false, out at)) next.y = Mathf.Lerp(t.position.y, at.y, 1f - Mathf.Exp(-14f * Time.deltaTime)); t.position = next; Turn(p, Beings.Yaw(d)); p.body.Do("Walk", 0.3f, pace / 1.25f); return false;
        }

        /// <summary>Off, away from `from` and `turn` to the side, or whichever way nearest to that is open.</summary>
        void Send(Part p, Vector3 from, float turn, bool runs)
        {
            if (p.off) return; p.off = true; p.runs = runs; if (!p.body.Here) return; var at = p.body.t.position; float way = Beings.Yaw(at - from) + turn; p.goes = Quaternion.Euler(0f, way, 0f) * Vector3.forward;
            foreach (float more in new[] { 0f, 25f, -25f, 50f, -50f, 80f, -80f }) { var w = Quaternion.Euler(0f, way + more, 0f) * Vector3.forward; if (!Clear(at, at + w * 5f)) continue; p.goes = w; return; }
        }

        /// <summary>Straight on till nobody sees them (Mind); before a wall or the water they stand, till one looks away.</summary>
        void Away(Part p)
        {
            var t = p.body.t; float pace = p.runs ? 3.6f : 1.35f; Vector3 at; bool hot; var next = t.position + p.goes * (pace * Time.deltaTime); Turn(p, Beings.Yaw(p.goes));
            if (!Beings.Ground(next, 0.7f, 0.7f, false, out at) || Waters.Over(at, out hot) > at.y + 0.05f || !Beings.Room(at + p.goes * 0.3f, 0.24f)) { p.body.Do("Wait"); return; } next.y = Mathf.Lerp(t.position.y, at.y, 1f - Mathf.Exp(-14f * Time.deltaTime)); t.position = next; p.body.Do(p.runs ? "Run" : "Walk", 0.25f, p.runs ? 1f : pace / 1.25f);
        }

        static readonly Color Dusty = new Color(0.5f, 0.42f, 0.32f), Grey = new Color(0.42f, 0.41f, 0.4f);

        void Stroke(Part p, float side, float near)
        {
            Strokes++; if (near > 20f) return; var t = p.body.t; if (near < 14f) HandSound.Play(HandSound.Of.Rustle, 0.09f * (1f - near / 14f), 0.8f);
            if (bits == null) bits = new HandBits(); bits.Throw(HandBits.Sort.Steam, t.position + t.forward * 0.8f + t.right * (0.3f * side) + Vector3.up * 0.05f, t.forward * 0.25f - t.right * (0.3f * side) + Vector3.up * 0.12f, 0.3f, 0.22f, 0.15f, 1.3f, Dusty, Dusty * 0.8f, t.position.y);
        }

        // The tune: five notes of the old scale (as Flute.cs has them), and how many beats each is held; -1 is a breath.
        static readonly float[] Pitch = { 0.75f, 0.84375f, 1f, 1.125f, 1.265625f };
        static readonly int[] Tune = { 2, 2, 3, 1, 4, 3, 3, 1, 2, 1, 1, 1, 2, 3, -1, 2, 1, 1, 2, 1, 3, 2, 2, 1, 1, 1, 0, 4, -1, 2, 0, 1, 1, 1, 2, 2, 4, 2, 3, 1, 2, 1, 3, 3, -1, 2, 4, 1, 3, 1, 2, 2, 1, 1, 0, 1, 1, 2, 2, 4, -1, 40 };

        void Tune_(Vector3 you)
        {
            var p = scene.parts[0]; if (Time.time < noteAt) return; int n = Tune[note], beats = Tune[note + 1]; noteAt = Time.time + beats * 0.58f; note = (note + 2) % Tune.Length; quiet = beats > 20; float off = Beings.Flat(you, p.spot);
            if (n < 0) return; notes++; p.since = Time.time; if (Flute.Out || Hunts.Pressed) return; float loud = Mathf.Clamp01(1f - off / 32f); if (loud > 0f) HandSound.Note(Pitch[n], 0.36f * loud * loud); // with one's own at one's lips one does not hear another's
        }

        void DrawMore(Vector3 you)
        {
            if (scene.kind == "flute") { Tune_(you); return; } if (scene.kind != "camp") return; if (glow == null) glow = new MaterialPropertyBlock(); var at = scene.props[0].where; float t = Time.time, burns = 0.8f + 0.14f * Mathf.Sin(t * 9.1f) + 0.1f * Mathf.Sin(t * 14.7f);
            glow.SetColor(HandMesh.Glow, new Color(1f, 0.42f, 0.12f) * (2.6f * burns)); Graphics.DrawMesh(HandMesh.Get("camp flames", Flames), at * Matrix4x4.Scale(new Vector3(1f, 0.85f + 0.25f * burns, 1f)), HandMesh.Paint, 0, null, 0, glow, false, false);
            if (t < smoke || Beings.Flat(you, scene.middle) > 45f) return; smoke = t + 1.6f; if (bits == null) bits = new HandBits(); Vector3 o = at.GetColumn(3); bits.Throw(HandBits.Sort.Steam, o + Vector3.up * 0.5f, Vector3.up * 0.9f, 0.25f, 0.3f, 0.3f, 3.2f, Grey, Grey * 0.7f, o.y);
        }

        // ------------------------------------------------------------ their things

        static readonly Action<HandMesh> Broom = h =>
        {
            h.Rod(new Vector3(0f, 0.34f, 0f), new Vector3(0f, 1.36f, 0f), 0.014f, 0.012f, I("#8a7048")); h.Turned(Vector3.zero, I("#9b7f49"), 9, new Vector2(0.001f, 0f), new Vector2(0.15f, 0.01f), new Vector2(0.1f, 0.2f), new Vector2(0.03f, 0.4f), new Vector2(0.001f, 0.44f)); h.Rod(new Vector3(0f, 0.33f, 0f), new Vector3(0f, 0.37f, 0f), 0.043f, 0.04f, I("#5c4527"));
        };
        // Held by its handle, which is where it begins; the spout to the front.
        static readonly Action<HandMesh> Pot = h =>
        {
            Color clay = I("#6d4230"), dark = I("#4c2d21"); h.Turned(new Vector3(0f, -0.08f, 0.13f), clay, 11, new Vector2(0.045f, 0f), new Vector2(0.085f, 0.05f), new Vector2(0.075f, 0.1f), new Vector2(0.04f, 0.13f), new Vector2(0.001f, 0.135f)); h.Rod(new Vector3(0f, 0.055f, 0.13f), new Vector3(0f, 0.075f, 0.13f), 0.012f, 0.014f, dark);
            h.Rod(new Vector3(0f, -0.03f, 0.2f), new Vector3(0f, 0.045f, 0.28f), 0.018f, 0.01f, clay); h.Rod(new Vector3(0f, -0.045f, 0.06f), new Vector3(0f, -0.03f, 0f), 0.009f, 0.009f, dark); h.Rod(new Vector3(0f, -0.03f, 0f), new Vector3(0f, 0.03f, 0f), 0.01f, 0.01f, dark); h.Rod(new Vector3(0f, 0.03f, 0f), new Vector3(0f, 0.035f, 0.07f), 0.009f, 0.009f, dark);
        };
        static readonly Action<HandMesh> Pipe = h => { Color cane = I("#a98a4e"), cord = I("#4c5a3c"); h.Rod(new Vector3(0f, -0.1f, 0f), new Vector3(0f, 0.52f, 0f), 0.012f, 0.011f, cane); foreach (float y in new[] { -0.06f, 0.1f, 0.46f }) h.Rod(new Vector3(0f, y, 0f), new Vector3(0f, y + 0.018f, 0f), 0.0135f, 0.0135f, cord); };
        static readonly Action<HandMesh> Rush = h => { h.Box(new Vector3(0f, 0.012f, 0.1f), new Vector3(1f, 0.03f, 0.95f), I("#96834f")); foreach (float x in new[] { -0.44f, 0.44f }) h.Box(new Vector3(x, 0.016f, 0.1f), new Vector3(0.05f, 0.03f, 0.96f), I("#5f4a2f")); };
        static readonly Action<HandMesh> RedStaff = h =>
        {
            h.Rod(Vector3.zero, new Vector3(0f, 1.8f, 0f), 0.017f, 0.015f, I("#6e5233")); Color red = I("#8f3a2c"); h.Rod(new Vector3(0f, 1.58f, 0f), new Vector3(0f, 1.66f, 0f), 0.023f, 0.022f, red); h.Quad(new Vector3(0.02f, 1.65f, 0f), new Vector3(0.02f, 1.59f, 0f), new Vector3(0.1f, 1.28f, 0.03f), new Vector3(0.15f, 1.34f, 0.02f), red); h.Quad(new Vector3(0.02f, 1.63f, 0f), new Vector3(0.02f, 1.58f, 0f), new Vector3(0.03f, 1.33f, -0.05f), new Vector3(0.08f, 1.36f, -0.05f), red);
        };
        static readonly Action<HandMesh> Logs = h =>
        {
            for (int i = 0; i < 9; i++) { float a = i * 0.698f; h.Lump(new Vector3(Mathf.Cos(a) * 0.46f, 0.05f, Mathf.Sin(a) * 0.46f), new Vector3(0.2f, 0.16f, 0.17f), I(i % 2 == 0 ? "#7d7468" : "#6b6258"), i + 2); }
            for (int i = 0; i < 5; i++) { float a = i * 1.257f; h.Rod(new Vector3(Mathf.Cos(a) * 0.36f, 0.04f, Mathf.Sin(a) * 0.36f), new Vector3(-Mathf.Cos(a) * 0.05f, 0.26f, -Mathf.Sin(a) * 0.05f), 0.045f, 0.035f, I("#4a382a"), I("#211a16")); }
        };
        static readonly Action<HandMesh> Flames = h => { for (int i = 0; i < 6; i++) { float a = i * 1.05f, r = i == 0 ? 0f : 0.1f; h.Leaf(new Vector3(Mathf.Cos(a) * r, 0.1f, Mathf.Sin(a) * r), Vector3.up, new Vector3(Mathf.Cos(a + 1f), 0f, Mathf.Sin(a + 1f)) * 0.3f, i == 0 ? 0.62f : 0.42f, 0.17f, HandMesh.Ink("#e8832c", 1f), HandMesh.Ink("#f5c04a", 0.7f)); } };
        static readonly Action<HandMesh> Bone = h => { h.Lump(new Vector3(0f, 0.2f, 0f), new Vector3(1.5f, 0.36f, 0.4f), I("#cfc7b2"), 4); h.Lump(new Vector3(-0.7f, 0.24f, 0.02f), new Vector3(0.4f, 0.5f, 0.52f), I("#c4bba4"), 6); for (int i = 0; i < 6; i++) h.Lump(new Vector3(-0.3f + 0.17f * i, 0.02f, -0.3f - 0.05f * (i % 3)), new Vector3(0.09f, 0.04f, 0.07f), I("#ddd6c4"), i + 11); };
        static readonly Action<HandMesh> Net = h =>
        {
            Color wood = I("#6f5a41"), cord = I("#8c8467"); foreach (float x in new[] { -1.05f, 1.05f }) h.Rod(new Vector3(x, 0f, 0f), new Vector3(x, 1.62f, 0f), 0.03f, 0.025f, wood); h.Rod(new Vector3(-1.2f, 1.55f, 0f), new Vector3(1.2f, 1.55f, 0f), 0.022f, 0.022f, wood);
            for (int i = 0; i < 15; i++) { float x = -0.98f + 0.14f * i; h.Rod(new Vector3(x, 1.55f, 0f), new Vector3(x + 0.06f * Mathf.Sin(i * 1.7f), 0.45f, 0.05f), 0.005f, 0.005f, cord, cord, 3); } for (int k = 0; k < 7; k++) { float y = 1.4f - 0.15f * k; h.Rod(new Vector3(-0.98f, y, 0.02f), new Vector3(0f, y - 0.05f, 0.03f), 0.005f, 0.005f, cord, cord, 3); h.Rod(new Vector3(0f, y - 0.05f, 0.03f), new Vector3(0.98f, y, 0.02f), 0.005f, 0.005f, cord, cord, 3); }
            for (int i = 0; i < 4; i++) h.Lump(new Vector3(-0.7f + 0.46f * i, 0.43f, 0.06f), new Vector3(0.09f, 0.08f, 0.09f), I("#a86a3c"), i + 3);
        };
    }
}
