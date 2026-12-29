// Uses each kind of place once in the packaged game, by key presses:
//
//   AscendantDao.exe -savecheck acts -account <dir> -out <dir> [-only <part of an id>] [-shots]
//
// The save must have the crafts open and something to make (unity/out/handover/acts/acts-check.py makes one, and reads the
// file this writes). savecheck-acts.txt: PASS or FAIL for each place: asked for, begun, something came of it, laid down on
// walking away, taken up again on coming back.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class ActsTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.1f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(0.5f);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }

        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "acts-" + what + ".png")); yield return new WaitForSeconds(0.5f); }

        string Place(string key) { var v = k.Engine.View?["place"]?[key]; return v?.AsString() ?? ""; }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(1f);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); var only = Route.Arg("-only"); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f;
            if (!k.Engine.Places) { Done(file, "FAIL this build's engine does not know the places: applyengine.py was not run before it was packed"); yield break; }
            var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 90f);
            var land = Land.Of("azureFoothills"); if (land == null || land.sites == null) { Done(file, "FAIL the Foothills are not in"); yield break; }

            var each = new[] { new[] { "seatKnoll", "" }, new[] { "spot_azureFoothills_0", "" }, new[] { "spot_azureFoothills_1", "" }, new[] { "spot_azureFoothills_2", "" },
                new[] { "fish_azureFoothills_3", "fish_stream_bait_worms" }, new[] { "bench_alchemy", "brew_minor_healing" }, new[] { "bench_forging", "forge_refining_stone" },
                new[] { "bench_puppetry", "pup_joint" }, new[] { "bench_beastTaming", "mix_beast_feed" }, new[] { "bench_divination", "div_azure_dragon" } };
            int before = said.Count;
            foreach (var e in each)
            {
                if (only != null && !e[0].Contains(only)) continue;
                var s = land.sites.Find(e[0]); if (s == null) { said.Add("FAIL " + e[0] + " is not in this build"); continue; }
                yield return Once(s, e[1]);
            }
            if (only == null || "stove".Contains(only)) yield return Stove();
            if (only == null || "rest".Contains(only)) yield return Rests();
            foreach (var e in new[] { new[] { "talismans", "ins_paper" }, new[] { "study", "arr_flag" }, new[] { "armoury", "ench_keen_1" }, new[] { "refectory", "cook_rice" } })
                if (only == null || e[0].Contains(only)) yield return Array.IndexOf(Environment.GetCommandLineArgs(), "-every") >= 0 ? EveryHall(e[0], e[1]) : Hall(land, e[0], e[1]);
            if (only == null || "field".Contains(only)) yield return Field(land);
            // Beyond the Foothills: the same work at places that were built for it.
            foreach (var e in new[] { new[] { "emberWastes", "hpFurnace", "brew_minor_healing" }, new[] { "emberWastes", "smelterSlagfoot", "forge_refining_stone" }, new[] { "venomJungle", "mbYard", "mix_beast_feed" },
                new[] { "soulValley", "nsTerrace", "div_azure_dragon" }, new[] { "frostpeak", "westTerrace", "div_azure_dragon" }, new[] { "frostpeak", "eastTerrace", "div_azure_dragon" } })
                if (only == null || e[1].Contains(only) || "elsewhere".Contains(only)) yield return Station(e[0], e[1], e[2]);
            if (only == null || "starHall".Contains(only) || "elsewhere".Contains(only))
            {
                var hall = k.Spot("soulValley", "nsHall"); if (hall == null) said.Add("FAIL starHall: the Nine Star hall is not in this build");
                else { yield return Put(hall.at, hall.facing); yield return Until(() => Land.Of("soulValley") != null && Doorway.All.Any(o => o.use == "starHall"), 90f); var there = Land.Of("soulValley"); if (there == null) said.Add("FAIL starHall: Soul Valley is not in"); else yield return Hall(there, "starHall", "arr_flag"); }
            }
            if (said.Count == before) said.Add("FAIL no work was tried: none has \"" + only + "\" in its name");
            k.Hud.CloseAll(); yield return Tap(Key.Tab); said.Add((k.Cultivation.Showing == "cultivation" ? "PASS" : "FAIL") + " the cultivation menu still opens: " + k.Cultivation.Showing); k.Hud.CloseAll();
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
            Done(file, null);
        }

        /// <summary>A craft's place in another land (Acts.Stations): on open ground one can stand on, and used as the Foothills' own are.</summary>
        IEnumerator Station(string land, string place, string recipe)
        {
            var p = k.Spot(land, place); if (p == null) { said.Add("FAIL " + place + " is not in this build"); yield break; }
            yield return Put(p.at, p.facing); yield return Until(() => Land.Of(land) != null, 90f);
            var s = Acts.Stations(k, land).FirstOrDefault(o => o.id.EndsWith("_" + place)); if (s == null) { said.Add("FAIL " + place + ": no place to work"); yield break; }
            Vector3 floor; if (!HandWork.Floor(s.stand, out floor)) said.Add("FAIL " + s.id + ": no floor to stand on");
            else if (!HandWork.Room(floor)) said.Add("FAIL " + s.id + ": something stands where one is to work");
            else yield return Once(s, recipe);
        }

        /// <summary>The work place of one of the sect's halls, found by what the hall is for.</summary>
        IEnumerator Hall(Land land, string use, string recipe)
        {
            // The halls come in with their tiles: go up by the sect's own benches until one is near.
            Doorway d = null;
            foreach (var by in new[] { null, "bench_forging", "bench_alchemy", "bench_beastTaming" })
            {
                if (by != null) { var s = land.sites.Find(by); if (s == null) continue; yield return Put(s.stand, s.yaw); }
                d = Doorway.All.Where(o => o.use == use).OrderBy(o => (o.DoorAt - w.transform.position).sqrMagnitude).FirstOrDefault(); if (d != null) break;
            }
            if (d == null) foreach (var p in k.places)
            {
                if (p.region != "azureFoothills") continue; yield return Put(p.at, p.facing);
                d = Doorway.All.FirstOrDefault(o => o.use == use); if (d != null) break;
            }
            if (d == null) { said.Add("FAIL " + use + ": no such hall found in the sect"); yield break; }
            yield return Before(d); yield return Until(() => d.Plan != null, 20f);
            var at = d.Plan != null ? Acts.Workplace(d) : null; if (at == null) { said.Add("FAIL " + use + ": no place to work in " + d.title); yield break; }
            yield return Once(at, recipe);
        }

        /// <summary>With -every: not one hall of each craft but all that stand in the sect, wherever their tiles come in.</summary>
        IEnumerator EveryHall(string use, string recipe)
        {
            var doors = new List<Vector3>();
            foreach (var p in k.places)
            {
                if (p.region != "azureFoothills") continue; yield return Put(p.at, p.facing);
                foreach (var o in Doorway.All) if (o.use == use && !doors.Exists(q => (q - o.DoorAt).sqrMagnitude < 4f)) doors.Add(o.DoorAt);
            }
            if (doors.Count == 0) { said.Add("FAIL " + use + ": no such hall found in the sect"); yield break; }
            var worked = new HashSet<string>(); int again = 0;
            foreach (var at in doors)
            {
                yield return Put(at + Vector3.up * 0.5f, 0f); Doorway d = null; float until = Time.realtimeSinceStartup + 20f;
                while (d == null && Time.realtimeSinceStartup < until) { d = Doorway.All.Find(o => o.use == use && (o.DoorAt - at).sqrMagnitude < 4f); yield return null; }
                string where = use + " at " + (-at.x).ToString("0") + " E, " + (-at.z).ToString("0") + " N"; if (d == null) { said.Add("FAIL " + where + ": its door does not come in"); continue; }
                yield return Before(d); yield return Until(() => d == null || d.Plan != null, 20f); var s = d != null && d.Plan != null ? Acts.Workplace(d) : null;
                if (s == null) said.Add("FAIL " + where + ": no place to work in it"); else if (worked.Add(s.id)) yield return Once(s, recipe); else { said.Add("LOOK " + where + ": another door to " + s.id + ", tried already"); again++; }
            }
            said.Add((worked.Count + again == doors.Count ? "PASS " : "FAIL ") + use + ": " + worked.Count + " places to work behind " + doors.Count + " doors, " + again + " of them second doors");
        }

        /// <summary>The player's own field: the first bed is ripe and is brought in, the second is empty and is sown.</summary>
        IEnumerator Field(Land land)
        {
            var plot = land.sites.Find("land_azureFoothills_0"); if (plot == null) { said.Add("FAIL field: no land kept for a home in this build"); yield break; }
            yield return Put(plot.stand, plot.yaw); yield return Until(() => Fields.Sites.Count >= 2, 10f); if (Fields.Sites.Count < 2) { said.Add("FAIL field: no beds on " + plot.name); yield break; }
            yield return Shot("field"); var acts = Acts.Here; var clear = Shader.GetGlobalVector("_GrassClear");
            foreach (var s in Fields.Sites) if (Vector2.Distance(new Vector2(clear.x, clear.y), new Vector2(s.at.x, s.at.z)) + 0.7f > clear.z) { said.Add("FAIL field: the wild grass stands on " + s.id); break; }
            for (int i = 0; i < 2; i++)
            {
                var s = Fields.Sites[i]; var bad = ""; var was = k.Engine.View["cultivating"].Bool; yield return Put(s.stand, s.yaw); yield return Until(() => acts.Says && acts.Beside != null && acts.Beside.id == s.id, 5f);
                if (acts.Beside == null || acts.Beside.id != s.id) { said.Add("FAIL field: bed " + i + " is not offered"); continue; }
                yield return Shot("field-" + i + "-asked"); yield return Tap(Key.E);
                if (i == 1) { yield return Until(() => k.Hud.MenuOpen, 4f); yield return Shot("field-page"); yield return Choose("spiritRice"); yield return Choose("go"); if (k.Hud.MenuOpen) { bad += " could not be begun from its page;"; k.Hud.CloseAll(); } }
                yield return Until(() => Place("at") == s.id && acts.Hands.On, 12f); var doing = Place("doing"); var hands = acts.Hands; if (!hands.On) { said.Add("FAIL field: bed " + i + " did not begin"); continue; }
                // Held down, one stroke follows another.
                InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.E)); int shown = -1, shot = 0; float end = Time.realtimeSinceStartup + 40f;
                while (hands.On && hands.LetGo == 0 && Time.realtimeSinceStartup < end) { if (hands.Landed != shown && shot < 4) { shown = hands.Landed; yield return Shot("field-" + i + "-hand" + shot++); } yield return null; }
                InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); if (hands.LetGo == 0) bad += " nothing came of holding the key;"; var got = Place("got");
                yield return Until(() => k.rig.mount == null || k.rig.mount.Clear(w.transform.position), 3f); if (k.rig.mount != null && !k.rig.mount.Clear(w.transform.position)) bad += " the mount stands on a bed, in them or in something;";
                yield return Until(() => acts.At == null, 6f); if (acts.At != null) bad += " does not get up when it is done;"; yield return new WaitForSeconds(1f); yield return Shot("field-" + i + "-done");
                if (k.Engine.View["cultivating"].Bool != was) bad += " took the place of what they were doing;"; if ((i == 0) != (got.Length > 0)) bad += " tells of " + got + ";";
                said.Add((bad == "" ? "PASS " : "FAIL ") + "field bed " + i + ": " + doing + (got.Length > 0 ? ", " + got : "") + bad);
            }
        }

        /// <summary>Set down before a door: nobody fits in the doorway itself, and a step or a lantern may be in the way.</summary>
        IEnumerator Before(Doorway d)
        {
            foreach (var out_ in new[] { 3f, 4f, 1.6f, 5.5f })
            {
                var p = d.DoorAt + d.transform.forward * out_; RaycastHit hit;
                if (Physics.Raycast(p + Vector3.up * 1.5f, Vector3.down, out hit, 6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) p.y = hit.point.y + 0.05f;
                yield return Put(p, Quaternion.LookRotation(-d.transform.forward).eulerAngles.y);
                var off = w.transform.position - d.DoorAt; off.y = 0f; if (off.magnitude < 12f) yield break;
            }
        }

        IEnumerator Stove()
        {
            var d = Doorway.All.Where(o => o.kind == Doorway.Kind.Teahouse).OrderBy(o => (o.DoorAt - w.transform.position).sqrMagnitude).FirstOrDefault();
            foreach (var p in k.places)
            {
                if (d != null) break; if (p.region != "azureFoothills") continue;
                yield return Put(p.at, p.facing); d = Doorway.All.FirstOrDefault(o => o.kind == Doorway.Kind.Teahouse);
            }
            if (d == null) { said.Add("FAIL stove: no teahouse found in the Foothills"); yield break; }
            yield return Before(d); yield return Until(() => d.Plan != null, 20f);
            var q = d.Plan != null ? d.Plan.places.FirstOrDefault(o => o.act == "stand" && string.IsNullOrEmpty(o.look)) : default(RoomPlan.Place);
            if (q.act == null) { said.Add("FAIL stove: no range in " + d.title); yield break; }
            var at = d.transform.TransformPoint(q.at);
            // The way out is the household's own to that place, from its end: between a range and a table no way is three metres long.
            wayOut = (q.way ?? new Vector3[0]).Select(p => d.transform.TransformPoint(p)).Reverse().Concat(new[] { d.DoorAt - d.Outward * 1.2f }).ToArray();
            yield return Once(new Sites.Site { id = "stove_", kind = "bench", look = "cuisine", stand = at, at = at, yaw = w.transform.eulerAngles.y }, "cook_rice"); wayOut = null;
        }

        /// <summary>Sitting only to sit (Rest.cs): on a stool of the teahouse and on a stone bench out of doors. Down on it with both feet on the floor, whatever they were doing goes on, and up again.</summary>
        IEnumerator Rests()
        {
            Doorway d = null; foreach (var p in k.places) { if (p.region != "azureFoothills") continue; d = Doorway.All.FirstOrDefault(o => o.kind == Doorway.Kind.Teahouse); if (d != null) break; yield return Put(p.at, p.facing); }
            if (d == null) said.Add("FAIL rest: no teahouse found in the Foothills");
            else { yield return Before(d); yield return Until(() => d.Plan != null, 20f); yield return Put(d.transform.TransformPoint(d.door) - d.Outward * 1.6f, w.transform.eulerAngles.y); yield return SitOn("stool", 9f); }
            Rest.Seat s; bool bench = Rest.Near(w.transform.position, 40f, out s, "stone");
            foreach (var p in k.places) { if (bench) break; if (p.region != "azureFoothills") continue; yield return Put(p.at, p.facing); bench = Rest.Near(w.transform.position, 40f, out s, "stone"); }
            yield return SitOn("stone", 40f);
        }

        IEnumerator SitOn(string kind, float round)
        {
            Rest.Seat s; if (Rest.Here == null || !Rest.Near(w.transform.position, round, out s, kind)) { said.Add("FAIL rest: no free seat (" + kind + ") found round " + SaveCheck.At(w.transform.position)); yield break; }
            bool room = false; Vector3 floor = s.at; for (int i = 0; i < 12 && !room; i++) room = HandWork.Floor(new Vector3(s.at.x, s.floor, s.at.z) + Quaternion.Euler(0f, i * 30f, 0f) * s.face * 0.8f, out floor) && Mathf.Abs(floor.y - s.floor) < 0.3f && HandWork.Room(floor);
            if (!room) { said.Add("FAIL rest: nowhere to stand by the " + kind + " at " + SaveCheck.At(s.at)); yield break; }
            yield return Put(floor, Quaternion.LookRotation(Vector3.ProjectOnPlane(s.at - floor, Vector3.up)).eulerAngles.y); yield return Until(() => Rest.Here.Offers, 4f); if (!Rest.Here.Offers) { said.Add("FAIL rest: the " + kind + " at " + SaveCheck.At(s.at) + " is not offered"); yield break; }
            string bad = "", doing = k.Engine.View?["doing"]?.AsString() ?? ""; yield return Tap(Key.E); yield return Until(() => Rest.Here.Down >= 1f, 3f); yield return new WaitForSeconds(0.3f); yield return new WaitForEndOfFrame();
            s = Rest.Here.On; float size = w.figure.transform.lossyScale.y; Vector3 hip = (Figure.Find(w.figure.transform, "LeftUpLeg").position + Figure.Find(w.figure.transform, "RightUpLeg").position) * 0.5f; var off = hip - s.at; float high = off.y; off.y = 0f;
            if (!Rest.Seated) bad += " did not sit;"; if (off.magnitude > 0.15f || high < 0f || high > 0.2f) bad += " the hips are " + off.magnitude.ToString("0.00") + " m beside it and " + high.ToString("0.00") + " over it;";
            foreach (var foot in new[] { "LeftFoot", "RightFoot" }) { float over = Figure.Find(w.figure.transform, foot).position.y - s.floor - 0.112f * size; if (Mathf.Abs(over) > 0.05f) bad += " the " + foot + " is " + over.ToString("0.00") + " m off the floor;"; }
            { var head = Figure.Find(w.figure.transform, "Head"); float lean = head != null ? Vector3.Angle(head.position - hip, Vector3.up) : 0f; if (lean > 35f) bad += " leans over by " + lean.ToString("0") + " degrees;"; }
            if ((k.Engine.View?["doing"]?.AsString() ?? "") != doing) bad += " what they were doing did not go on;"; if (w.riding != null) bad += " mounted;";
            for (int i = 0; i < 3; i++) { k.rig.follow.yaw = Quaternion.LookRotation(-s.face).eulerAngles.y + (i - 1) * 60f; yield return new WaitForSeconds(0.4f); yield return Shot("rest-" + kind + "-" + i); }
            yield return Tap(Key.E); yield return Until(() => Rest.Here.Down <= 0f, 3f); if (Rest.Seated || Rest.Here.Down > 0f) bad += " did not get up;"; if (w.riding != null) bad += " mounted on getting up;";
            said.Add((bad == "" ? "PASS" : "FAIL") + " rest: a " + kind + " at " + SaveCheck.At(s.at) + (bad == "" ? ": sat, both feet on the floor, went on with what they did, and got up" : ":" + bad));
        }

        bool working; float looked, hidden, stands, astray, knelt; readonly float[] borne = new float[2]; int soles;
        /// <summary>How much of a foot has the floor under it, 0 to 1: seven places from a little behind the ankle to the tip of the toes, each with floor within 6 cm of the sole's height.</summary>
        static float Borne(Transform ankle, Transform toe, float size, Func<Vector3, Vector3, float, float> first)
        {
            if (ankle == null || toe == null) return 0f; int on = 0; float sole = ankle.position.y - 0.112f * size;
            for (int i = 0; i < 7; i++) { var p = Vector3.LerpUnclamped(ankle.position, toe.position, -0.35f + i * 0.3f); float from = sole + 0.4f, floor = from - first(new Vector3(p.x, from, p.z), Vector3.down, 1.5f); if (Mathf.Abs(floor - sole) < 0.06f) on++; }
            return on / 7f;
        }
        /// <summary>While they work by hand: how long something solid stands between the eye and the working hand, and how long the feet are not on the floor they stand on.</summary>
        IEnumerator Watch(bool sits)
        {
            var body = w.figure.transform; Transform hand = Figure.Find(body, "RightHand"); var feet = new[] { Figure.Find(body, "LeftFoot"), Figure.Find(body, "RightFoot") }; float size = body.lossyScale.y; var toes = new[] { Figure.Find(body, "LeftToeBase"), Figure.Find(body, "RightToeBase") }; borne[0] = borne[1] = 0f; soles = 0;
            Func<Vector3, Vector3, float, float> first = (from, way, far) => { float near = far; foreach (var h in Physics.RaycastAll(from, way, far, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) if (!(h.collider is CharacterController)) near = Mathf.Min(near, h.distance); return near; };
            while (working)
            {
                yield return new WaitForSeconds(0.1f); if (Time.timeScale == 0f || hand == null) continue;
                if (k.rig.follow.enabled) { var eye = Camera.main.transform.position; var to = hand.position - eye; float far = to.magnitude - 0.2f; looked += 0.1f; if (far > 0.3f && first(eye, to.normalized, far) < far - 0.01f) hidden += 0.1f; }
                if (sits) continue; float low = 99f; bool inside = false;
                foreach (var foot in feet) { float from = w.transform.position.y + 0.5f, down = first(new Vector3(foot.position.x, from, foot.position.z), Vector3.down, 2f), floor = from - down; low = Mathf.Min(low, foot.position.y - floor - 0.112f * size); if (floor > w.transform.position.y + 0.2f) inside = true; }
                if (w.pose != "Kneel") { soles++; for (int i = 0; i < 2; i++) borne[i] += Borne(feet[i], toes[i], size, first); }
                stands += 0.1f; if (w.pose == "Kneel") knelt += 0.1f; if (inside || low > 0.08f || low < -0.08f) astray += 0.1f; // the lower foot: the other may be lifted
            }
        }

        /// <summary>Come to it, begin, see what comes, walk off, come back and go on.</summary>
        IEnumerator Once(Sites.Site s, string recipe)
        {
            var acts = Acts.Here; var bad = ""; var kind = s.kind + " " + s.id; var face = Quaternion.Euler(0, s.yaw, 0) * Vector3.forward;
            bool sits = s.kind == "seat" || s.kind == "fish"; var stand = sits ? s.stand - face * 1.2f : s.stand;
            yield return Put(stand, s.yaw);
            yield return Until(() => acts.Says && acts.Beside != null && acts.Beside.id.StartsWith(s.id), 5f);
            if (!acts.Says || acts.Beside == null || !acts.Beside.id.StartsWith(s.id)) { said.Add("FAIL " + kind + " is not offered" + (acts.Beside != null ? ", but " + acts.Beside.id : "")); yield break; }
            yield return Shot(s.id + "-asked");
            yield return Tap(Key.E);
            if (recipe.Length > 0)
            {
                yield return Until(() => k.Hud.MenuOpen, 4f); if (!k.Hud.MenuOpen) { said.Add("FAIL " + kind + " opens no page"); yield break; }
                yield return Shot(s.id + "-page");
                yield return Choose(recipe); if (!Find("go")) { said.Add("FAIL " + kind + " has no " + recipe + " on its first page"); k.Hud.CloseAll(); yield break; }
                yield return Shot(s.id + "-recipe");
                yield return Choose("go");
                if (k.Hud.MenuOpen) { bad += " could not be begun from its page;"; k.Hud.CloseAll(); }
            }
            yield return Until(() => Place("at").StartsWith(s.id), 4f);
            if (!Place("at").StartsWith(s.id)) { said.Add("FAIL " + kind + " did not begin"); yield break; }
            var doing = Place("doing");
            var hands = acts.Hands; var how = "";
            if (s.kind == "seat") yield return new WaitForSeconds(4f);
            else
            {
                yield return Until(() => hands.On, 9f); if (!hands.On) bad += " no work for the hands;";
                else
                {
                    // By hand: press whenever a press is asked for, until a batch has been let fall.
                    float end = Time.realtimeSinceStartup + 60f; int shot = 0, shown = -1; bool rod = hands.Line != null; int pulls = 0, pulled = 0, pressed = 0; bool bite = false; if (shots && !rod) StartCoroutine(StrokeShot.Take(k.rig, hands, Path.Combine(dir, "acts-" + s.id + "-stroke.png")));
                    looked = hidden = stands = astray = knelt = 0f; working = true; StartCoroutine(Watch(s.kind == "fish"));
                    while (hands.On && hands.LetGo == 0 && Time.realtimeSinceStartup < end)
                    {
                        if (hands.Line != null) { int now = hands.Line.Pulls; if (now > pulled) pulls += now - pulled; pulled = now; if (!bite && hands.Line.Now == HandLine.Stage.Bite) { bite = true; yield return Shot(s.id + "-bite"); } }
                        if (hands.Landed != shown && shot < 5 && hands.stroke.live) { shown = hands.Landed; yield return Shot(s.id + "-hand" + shot++); }
                        if (hands.Asks) { if (hands.Line != null && hands.Line.Now == HandLine.Stage.Draw) pressed++; bool aims = hands.Line != null && hands.Line.Now == HandLine.Stage.Aim; InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(Key.E)); yield return new WaitForSeconds(aims ? 0.7f : 0.08f); if (aims) yield return Shot(s.id + "-aim"); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(0.25f); }
                        else yield return null;
                        if (hands.ByItself) { bad += " took no notice of the key;"; break; }
                    }
                    working = false; if (hands.Line != null && hands.Line.Pulls > pulled) pulls += hands.Line.Pulls - pulled; // the last pull and the landing fall in one frame
                    if (hands.LetGo == 0) bad += " nothing came of it by hand;"; how = rod ? ", " + pulls + " pulls at the rod (the first of a fish goes by itself), " + pressed + " presses while it pulled" : ", " + hands.Landed + " strokes by hand"; if (rod && pulls == 0) bad += " the rod was never pulled;";
                    if (looked > 1f) { how += ", something between eye and hands for " + (100f * hidden / looked).ToString("0") + "% of it"; if (hidden > 0.5f * looked) bad += " the hands are hidden more than half the time;"; } if (stands > 1f && astray > 0.2f * stands) { var feet = " the feet are off the floor or in something for " + (100f * astray / stands).ToString("0") + "% of it"; if (knelt > 0.5f * stands) said.Add("LOOK " + s.id + ": on their knees," + feet + ", by the height of an ankle that stands: for the eye"); else bad += feet + ";"; }
                    if (soles > 0) how += ", of the left foot " + (100f * borne[0] / soles).ToString("0") + "% on the floor and of the right " + (100f * borne[1] / soles).ToString("0") + "%";
                    var bench = hands.Scene as BenchScene; if (bench != null && bench.Lacks.Length > 0) bad += " " + bench.Lacks + ";";
                    // Left alone: it goes on and comes to as much.
                    int gone = hands.LetGo, struck = hands.Landed; yield return Until(() => hands.LetGo > gone, 75f);
                    if (hands.LetGo <= gone) bad += " does not go on by itself;"; else if (!hands.ByItself) bad += " went on before it was left alone;"; how += ", " + (hands.Landed - struck) + " by itself";
                    if (hands.Owed > 3) bad += " falls behind (" + hands.Owed + " owed);";
                }
                if (Place("got").Length == 0) bad += " nothing came of it;";
            }
            // Somebody may be passing, or it on its way aside: three seconds to be clear.
            yield return Until(() => k.rig.mount == null || k.rig.mount.Clear(w.transform.position), 3f);
            if (k.rig.mount != null && !k.rig.mount.Clear(w.transform.position)) bad += " the mount stands in them or in something, " + Flat(k.rig.mount.transform.position, w.transform.position).ToString("0.0") + " m off;";
            var got = Place("got") + how; yield return Shot(s.id + "-work");
            if (Flat(w.transform.position, acts.Spot) > 2f) bad += " stands " + Flat(w.transform.position, acts.Spot).ToString("0.0") + " m off;"; bool wild = s.id.StartsWith("spot_");

            var back = w.transform.position; yield return WalkOff(); yield return new WaitForSeconds(0.5f); w.steerTo = null;
            if (Place("at").Length > 0) bad += " goes on after they walk away;";
            if (wild) { yield return new WaitForSeconds(0.7f); if (!Acts.Bare(s.id)) bad += " does not look picked;"; }
            if (shots && s.id == "bench_alchemy") { yield return Tap(Key.Tab); yield return Shot("paused-card"); k.Hud.CloseAll(); }
            if (Place("paused") != doing) bad += " is not laid down (" + Place("paused") + ");";
            if (k.Engine.View["cultivating"].Bool || k.Engine.View["gathering"].Bool) bad += " other work began by itself;";
            yield return Put(stand, s.yaw); yield return Until(() => acts.Says, 4f); yield return Tap(Key.E);
            yield return Until(() => Place("at").StartsWith(s.id), 4f);
            if (Place("doing") != doing) bad += " is not taken up again (" + Place("doing") + ");";
            yield return WalkOff(); w.steerTo = null; k.Hud.CloseAll();
            said.Add((bad == "" ? "PASS " : "FAIL ") + kind + ": " + doing + (got.Length > 0 ? ", " + got : "") + bad);
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        Vector3[] wayOut;
        /// <summary>Away from the work until it is laid down: three metres off, or indoors by the way to the door.</summary>
        IEnumerator WalkOff()
        {
            if (wayOut == null) { w.steerTo = Off(w.transform.position); yield return Until(() => Place("at").Length == 0, 5f); yield break; }
            foreach (var p in wayOut) { if (Place("at").Length == 0) yield break; w.steerTo = p; yield return Until(() => Place("at").Length == 0 || Flat(w.transform.position, p) < 0.35f, 5f); }
        }

        /// <summary>Three metres off, whichever way is open.</summary>
        static Vector3 Off(Vector3 p)
        {
            for (int a = 0; a < 360; a += 30) { var d = Quaternion.Euler(0, a, 0) * Vector3.back; if (!Physics.SphereCast(p + Vector3.up * 0.9f, 0.3f, d, out _, 3.2f, FollowCamera.Solid, QueryTriggerInteraction.Ignore) && Physics.Raycast(p + d * 3f + Vector3.up * 1.5f, Vector3.down, 3f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) return p + d * 3f; }
            return p + Vector3.back * 3f;
        }

        static Button Find(string named) { return FindObjectsByType<Button>(FindObjectsSortMode.None).FirstOrDefault(b => b.name == named); }

        /// <summary>Go to a control of the open page and press it by the keyboard.</summary>
        IEnumerator Choose(string named)
        {
            yield return Until(() => Find(named) != null, 3f); var b = Find(named); if (b == null) yield break;
            EventSystem.current.SetSelectedGameObject(b.gameObject); yield return null; yield return Tap(Key.Enter); yield return new WaitForSeconds(0.5f);
        }

        void Done(string file, string fault)
        {
            if (fault != null) said.Add(fault); else said.Add(Mount.Told());
            File.WriteAllText(file, said.Count(x => x.StartsWith("FAIL")) + " wrong of " + said.Count + "\n" + string.Join("\n", said) + "\n"); Application.Quit();
        }
    }
}
