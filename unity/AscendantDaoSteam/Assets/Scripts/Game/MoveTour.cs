// How the cultivator starts, stops and is followed, in the packaged game, by a keyboard of its own:
//
//   AscendantDao.exe -savecheck moves -testcultivator -account <dir> -out <dir> [-shots]
//   the same with -plainmoves: everything as it was before. Then the lines marked (new) must say FAIL, or this check sees nothing.
//
// savecheck-moves.txt: PASS, FAIL, or LOOK for what could not be tried here.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class MoveTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; FollowCamera eye; string dir; bool shots; readonly List<string> said = new List<string>(); Vector3 from, to; float yaw;

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        void Look(string what) { said.Add("LOOK " + what); }
        static string N(float f, string how = "0.00") { return f.ToString(how, CultureInfo.InvariantCulture); }
        static float Flat(Vector3 d) { d.y = 0f; return d.magnitude; }
        static void Press(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "moves-" + what + ".png")); yield return new WaitForSeconds(0.4f); }
        IEnumerator Stand() { Press(); w.steerTo = null; w.steerRun = false; w.Teleport(from + Vector3.up * 0.05f, yaw); eye.yaw = yaw; eye.pitch = 16f; yield return new WaitForSeconds(0.6f); }

        static GameObject Slab(Vector3 at, Vector3 size, Quaternion turned) { var go = new GameObject("Check slab"); go.transform.SetPositionAndRotation(at, turned); go.AddComponent<BoxCollider>().size = size; Physics.SyncTransforms(); return go; }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; eye = k.rig.follow; dir = Path.GetDirectoryName(file); shots = Route.Flag("-shots");
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f); yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; w.enabled = true;
            if (!GaitTour.Level(w.transform.position, 24f, out from, out to)) { Say(false, "no level way of 24 m near " + w.transform.position.ToString("0")); End(file); yield break; }
            yaw = Quaternion.LookRotation(to - from).eulerAngles.y; eye.calm = false; eye.handsOff = true;
            yield return Steps(); yield return Roofs(); yield return Great(); yield return Bank(); yield return Aloft(); yield return Called(); yield return Words(); yield return Mends(); yield return Wooded();
            End(file);
        }

        /// <summary>To the Southern Wilds, where trees stand all round: over a town there is nothing for the counting (Wilds.Proving) to get wrong.</summary>
        IEnumerator Wooded()
        {
            Press(); var place = Array.Find(k.places, q => q.region == "southernWilds"); if (place == null) { Say(false, "no place in the Southern Wilds to count trees at"); yield break; }
            k.rig.ReturnNear(place.at, place.facing); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return Until(() => w.world == null || w.world.ReadyRound(place.at, 120f), 60f); yield return new WaitForSeconds(2f);
            int was = Wilds.Proved; for (int i = 0; i < 8; i++) { eye.yaw += 45f; yield return new WaitForSeconds(0.5f); } Say(Wilds.Proved > was, "trees were counted in a forest: " + (Wilds.Proved - was) + " pictures there");
        }

        void End(string file) { Press(); if (Wilds.Proving) Say(Wilds.Proved > 100 && Wilds.ProvedMost > 0 && Wilds.Wrong == 0, "the trees near by are the same as counted afresh: " + Wilds.Proved + " pictures, up to " + Wilds.ProvedMost + " trees and stones, " + Wilds.Wrong + " of them wrong"); Wilds.Proving = false; File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }

        // ------------------------------------------------------------ on foot

        IEnumerator Steps()
        {
            Wilds.Proving = true; yield return Stand(); var at = w.transform.position; float began = Time.time, full = -1f, most = 0f; var last = at; Press(Key.W, Key.LeftShift);
            // The key is heard a frame or so after it is pressed: the time runs from the first movement.
            yield return Until(() => Flat(w.transform.position - at) > 0.002f, 2f); began = Time.time - Time.deltaTime; last = at; bool first = true; float leap = 0f;
            for (float end = Time.time + 1f; Time.time < end;)
            {
                float speed = Flat(w.transform.position - last) / Mathf.Max(0.0001f, Time.deltaTime); last = w.transform.position; if (first) { first = false; leap = speed; }
                most = Mathf.Max(most, speed); if (full < 0f && speed > w.runSpeed * 0.95f) full = Time.time - began; yield return null;
            }
            Say(full > 0.05f && full < 0.25f && leap < w.runSpeed * 0.8f, "(new) a run gathers: " + N(leap, "0.0") + " m/s in its first frame, a full run after " + N(full) + " s");
            Say(Mathf.Abs(most - w.runSpeed) < 0.6f, "and is as fast as ever: " + N(most, "0.0") + " m/s");
            Press(); yield return null; yield return null; at = w.transform.position; began = Time.time; last = at; float still = -1f;
            for (float end = Time.time + 0.8f; Time.time < end;) { yield return null; if (still < 0f && Flat(w.transform.position - last) < 0.001f) still = Time.time - began; last = w.transform.position; }
            Say(still >= 0f && still < 0.25f && Flat(last - at) < 0.6f, "let go, they are at rest after " + N(still) + " s and " + N(Flat(last - at)) + " m");

            // What leads them is not eased: a step in a fight must go as far in its time as before.
            yield return Stand(); at = w.transform.position; w.steerRun = true; w.steerTo = to; yield return null; at = w.transform.position; began = Time.time; yield return new WaitForSeconds(0.2f);
            float led = Flat(w.transform.position - at) / Mathf.Max(0.01f, Time.time - began); w.steerTo = null; Say(led > w.runSpeed * 0.93f, "led, as in a fight, they are at " + N(led, "0.0") + " m/s from the first moment");
            Press(Key.W, Key.LeftShift); yield return new WaitForSeconds(0.6f); w.frozen = true; yield return null; at = w.transform.position; yield return new WaitForSeconds(0.2f); float slid = Flat(w.transform.position - at); w.frozen = false;
            Say(slid < 0.02f, "held still by a blow or a page they do not slide on: " + N(slid) + " m"); yield return Stand();
        }

        /// <summary>The line of keys says what the use key does here, and the card falls silent when nothing in it is new.</summary>
        IEnumerator Words()
        {
            var m = k.rig.mount; if (m == null) Look("no mount here: the line of keys was not tried");
            else
            {
                var way = Quaternion.Euler(0, yaw, 0) * Vector3.forward; string near, on, off, asked;
                yield return Stand(); yield return Until(() => !m.Coming, 26f); m.transform.SetPositionAndRotation(from + way * 2.5f + Quaternion.Euler(0, yaw, 0) * Vector3.right * 1.6f, Quaternion.Euler(0, yaw, 0)); yield return new WaitForSeconds(1.1f); near = k.Hud.Helped;
                k.Hud.Say("Something to use", null, true); asked = k.Hud.Helped; k.Hud.Say(null, null, true); bool again = k.Hud.Helped == near; k.Hud.Say("Something to use", null, true); again &= k.Hud.Helped == asked; k.Hud.Say(null, null, true);
                m.Ride(w); yield return new WaitForSeconds(1.1f); on = k.Hud.Helped; m.Leave(); yield return new WaitForSeconds(1f);
                yield return Stand(); m.transform.position = from + way * 14f + Vector3.up * 0.05f; yield return new WaitForSeconds(1.1f); off = k.Hud.Helped;
                Say(near.Contains(" ride ") && on.Contains(" get off ") && off.Contains(" call your mount "), "the line of keys, beside the mount: " + near + " | on it: " + on + " | far from it: " + off);
                Say(!asked.Contains(" ride ") && again, "with something else to use it leaves the key to the prompt: " + asked);
            }
            Func<int> lines = () => k.Hud.Carded.Split('\n').Length; yield return Stand(); yield return Until(() => lines() == 1, 60f); int few = lines(); yield return Shot("card-rests");
            k.Hud.OpenMenu("Check"); yield return new WaitForSeconds(0.5f); k.Hud.Close(); yield return new WaitForSeconds(1.1f); int many = lines(); yield return Shot("card-full"); Say(few == 1 && many > 1, "the card at rest has " + few + " line under the name, and " + many + " after a page was closed");
        }

        IEnumerator Roofs()
        {
            yield return Stand(); if (eye.indoors) { Look("there is a roof over the level way: beam and roof not tried"); yield break; }
            var up = w.transform.position + Vector3.up * 3.2f; var flat = Quaternion.Euler(0, yaw, 0); bool taken = false;
            var beam = Slab(up, new Vector3(8f, 0.3f, 0.35f), flat); for (float end = Time.time + 1.2f; Time.time < end;) { yield return null; taken |= eye.indoors; }
            Say(!taken, "(new) a beam overhead does not pull the camera in"); yield return Shot("beam"); Destroy(beam); yield return new WaitForSeconds(0.6f);
            var roof = Slab(up, new Vector3(6f, 0.3f, 6f), flat); yield return Until(() => eye.indoors, 1.5f); bool into = eye.indoors; yield return new WaitForSeconds(0.5f); into &= eye.indoors; Destroy(roof);
            yield return null; yield return Until(() => !eye.indoors, 1.5f); Say(into && !eye.indoors, "a real roof does, and it goes out again when the roof is gone: " + into + ", " + !eye.indoors); yield return new WaitForSeconds(0.6f);
        }

        IEnumerator Great()
        {
            yield return Stand(); yield return new WaitForSeconds(1f);
            foreach (var id in new[] { "greyWolf", "terror_frostpeak" })
            {
                var asked = Resources.LoadAsync<GameObject>("Monsters/" + id); yield return asked; if (asked.asset == null) { Look(id + " is not in this pack: the view before it not tried"); continue; }
                var body = Instantiate((GameObject)asked.asset, from + Quaternion.Euler(0, yaw, 0) * Vector3.forward * 6f, Quaternion.Euler(0, yaw + 180f, 0)); var q = new Quarry { beast = body.GetComponent<Beast>() };
                bool great = id != "greyWolf"; eye.pretend = new[] { q }; yield return new WaitForSeconds(3f); float off = eye.StoodOff, far = Vector3.Distance(eye.transform.position, w.transform.position + Vector3.up * eye.height); yield return Shot("before-" + id);
                Say(great ? off > 0.8f && off <= 3.01f : off < 0.05f, (great ? "(new) " : "") + "before " + id + ", " + N(q.beast.tall, "0.0") + " m high, the view stands " + N(off, "0.0") + " m further back, " + N(far, "0.0") + " in all");
                if (great)
                {
                    var small = Resources.Load<GameObject>("Monsters/greyWolf");
                    if (small == null) Look("no grey wolf in this pack: a king with its pack before it not tried");
                    else { var wolf = Instantiate(small, from + Quaternion.Euler(0, yaw, 0) * Vector3.forward * 3f, Quaternion.Euler(0, yaw + 180f, 0)); eye.pretend = new[] { new Quarry { beast = wolf.GetComponent<Beast>() }, q }; yield return new WaitForSeconds(3f); Say(Mathf.Abs(eye.StoodOff - off) < 0.15f && off > 0.8f, "(new) with a wolf nearer than it, the view stays where it was: " + N(eye.StoodOff, "0.0") + " m"); eye.pretend = new[] { q }; Destroy(wolf); }
                    eye.calm = true; yield return new WaitForSeconds(3f); Say(eye.StoodOff < 0.05f, "in the calm setting it does not: " + N(eye.StoodOff, "0.0")); eye.calm = false;
                }
                eye.pretend = null; Destroy(body); yield return new WaitForSeconds(2.5f); Say(eye.StoodOff < 0.05f, "and comes back when it is gone: " + N(eye.StoodOff));
            }
        }

        // ------------------------------------------------------------ in the air

        IEnumerator Level(float seconds, Action<float> speed, params Key[] keys)
        {
            Press(keys); yield return new WaitForSeconds(seconds); var v = w.Flight; speed(new Vector2(v.x, v.z).magnitude);
        }

        IEnumerator Aloft()
        {
            var sword = w.GetComponent<SwordFlight>(); if (sword == null || w.world == null) { Look("nobody flies here"); yield break; }
            // Off the ground: the sword first, with its light, then they.
            yield return Stand(); float low = w.transform.position.y, began = Time.time, left = -1f; bool lit = false; w.Fly();
            for (float end = Time.time + 1.2f; Time.time < end;) { yield return new WaitForEndOfFrame(); if (left < 0f && w.transform.position.y > low + 0.02f) left = Time.time - began; if (left < 0f) lit |= sword.Lit; yield return null; }
            Say(left > 0.2f && left < 0.55f && lit, "(new) the sword leaves the hip in its own light before it lifts them: off the ground after " + N(left) + " s, light " + lit);
            yield return Stand(); w.Fly(); yield return new WaitForSeconds(0.16f); yield return Shot("draws"); w.Fly(); w.Teleport(from + Vector3.up * 0.05f, yaw);

            // Down onto the ground: dust, once.
            yield return Stand(); int puffs = sword.Puffs, downs = w.Touchdowns; w.Teleport(from + Vector3.up * 9f, yaw); w.Fly(); w.Fly(); yield return Until(() => !w.Flying, 12f); yield return new WaitForSeconds(0.12f); yield return Shot("lands");
            Say(!w.Flying && w.Touchdowns == downs + 1 && sword.Puffs == puffs + 1, "(new) the ground answers where they come down: " + (sword.Puffs - puffs) + " burst for " + (w.Touchdowns - downs) + " landing at " + N(w.TouchedAt, "0.0") + " m/s");

            // Speed won and spent, high enough that nothing is below but the land.
            yield return Stand(); w.Fly(); Press(Key.Space, Key.LeftShift); yield return Until(() => w.transform.position.y - w.world.CoarseHeight(w.transform.position.x, w.transform.position.z) > 180f, 25f);
            float level = 0f, dive = 0f, climb = 0f, after = 0f, fast = 0f, plunge = 0f; yield return Level(3f, v => level = v, Key.W); yield return Level(3.5f, v => dive = v, Key.W, Key.C); yield return Level(9f, v => after = v, Key.W); yield return Level(3.5f, v => climb = v, Key.W, Key.Space);
            Say(dive > level * 1.3f && climb < level * 0.85f, "(new) a dive gathers speed and a climb spends it: level " + N(level, "0.0") + ", diving " + N(dive, "0.0") + ", climbing " + N(climb, "0.0") + " m/s");
            Say(Mathf.Abs(after - level) < 1.5f, "going level again it is gone: " + N(after, "0.0") + " m/s"); yield return Level(4f, v => fast = v, Key.W, Key.LeftShift); yield return Level(3f, v => plunge = v, Key.W, Key.C, Key.LeftShift);
            Say(Mathf.Max(fast, plunge) < w.flyFast + 0.3f, "never faster over the land than the fastest there is: " + N(fast, "0.0") + " and " + N(plunge, "0.0") + " of " + N(w.flyFast, "0"));

            // A cliff, made for it, slantwise and head on.
            foreach (float turn in new[] { 40f, 0f })
            {
                Press(); w.Teleport(from + Vector3.up * 160f, yaw); w.Fly(); eye.yaw = yaw; yield return new WaitForSeconds(0.6f); var ahead = Quaternion.Euler(0, yaw, 0) * Vector3.forward; var wall = Quaternion.Euler(0, yaw + turn, 0);
                var cliff = Slab(w.transform.position + ahead * 26f + Vector3.up * 5f, new Vector3(240f, 120f, 2f), wall); var face = wall * Vector3.back; Press(Key.W); yield return new WaitForSeconds(5f);
                float into = -Vector3.Dot(w.Flight, face), along = Mathf.Abs(Vector3.Dot(w.Flight, wall * Vector3.right)), off = Mathf.Min(Mathf.Abs(Mathf.DeltaAngle(w.transform.eulerAngles.y, wall.eulerAngles.y + 90f)), Mathf.Abs(Mathf.DeltaAngle(w.transform.eulerAngles.y, wall.eulerAngles.y - 90f))); yield return Shot(turn > 0f ? "cliff" : "cliff-head-on"); Press(); Destroy(cliff);
                if (turn > 0f) Say(into < 1.5f && along > 5f && off < 20f, "(new) along a cliff the sword turns with it: " + N(into, "0.0") + " m/s still into it, " + N(along, "0.0") + " along, " + N(off, "0") + " degrees off its line"); else Say(into < 1.5f, "(new) head on they hang before it without pushing: " + N(into, "0.0") + " m/s into it");
            }
            var crowd = Land.Now != null ? Land.Now.crowd : null; Look("over a town, " + (crowd != null ? crowd.LiveCount : 0) + " people about here: slowing low over a full street is to be tried by hand");
            Press(); w.Teleport(from + Vector3.up * 0.05f, yaw); yield return new WaitForSeconds(0.5f);
        }

        // ------------------------------------------------------------ the mount

        /// <summary>The use key, with others held down before it and after it.</summary>
        IEnumerator Use(params Key[] held) { var all = new List<Key>(held) { Key.E }; Press(all.ToArray()); yield return new WaitForSeconds(0.1f); Press(held); yield return null; }

        bool shown; Vector3 post; float past;
        /// <summary>Asked of the picture itself and not of Mount: whether any of the animal is within it, walls or no walls.</summary>
        static bool InPicture(Mount m) { var planes = GeometryUtility.CalculateFrustumPlanes(Camera.main); foreach (var r in m.GetComponentsInChildren<MeshRenderer>()) if (GeometryUtility.TestPlanesAABB(planes, r.bounds)) return true; return false; }

        /// <summary>Calls it and follows it until it is there: the furthest it went in one frame while in the picture, and how long it took.</summary>
        IEnumerator Comes(Mount m, float seconds, Action<bool, float, float> done, params Key[] held)
        {
            past = 99f; yield return Use(held); bool called = m.Coming; var last = m.transform.position; float began = Time.time, leap = 0f; int fetched = m.Fetched; bool was = InPicture(m); shown = false; var late = new WaitForEndOfFrame();
            while (Time.time - began < seconds && (m.Coming || Time.time - began < 0.3f)) { yield return late; bool now = InPicture(m); if (m.Fetched != fetched) shown |= was || now; was = now; float went = Flat(m.transform.position - last); last = m.transform.position; past = Mathf.Min(past, Flat(last - post)); if (m.Fetched == fetched) leap = Mathf.Max(leap, went); fetched = m.Fetched; }
            done(called && Vector3.Distance(m.transform.position, w.transform.position) < 4f, leap, Time.time - began);
        }

        IEnumerator Called()
        {
            var m = k.rig.mount; if (m == null) { Look("there is no mount here"); yield break; }
            var way = Quaternion.Euler(0, yaw, 0) * Vector3.forward; bool there = false; float leap = 0f, took = 0f; string told = ""; var before = k.rig.tell; k.rig.tell = s => { told = s; before?.Invoke(s); };
            // In plain sight, 18 m ahead on the level way: it walks.
            yield return Stand(); m.transform.SetPositionAndRotation(from + way * 18f, Quaternion.Euler(0, yaw + 180f, 0)); yield return new WaitForSeconds(0.3f); int fetched = m.Fetched;
            yield return Comes(m, 12f, (a, b, c) => { there = a; leap = b; took = c; }); Say(there && m.Fetched == fetched && leap < 0.6f, "(new) called in plain sight it walks up: there " + there + " after " + N(took, "0.0") + " s, at most " + N(leap) + " m in a frame, set down behind " + (m.Fetched - fetched) + " times; they are told: " + told); yield return Shot("called");
            yield return new WaitForSeconds(2f); yield return Use(); yield return new WaitForSeconds(0.8f); Say(w.riding == m, "(new) and can be mounted: " + k.rig.note); yield return Shot("rides"); if (w.riding != null) { w.riding.Leave(); yield return new WaitForSeconds(1f); }
            // Called on the move it catches up: walking, then running.
            foreach (bool runs in new[] { false, true })
            {
                yield return Stand(); m.transform.SetPositionAndRotation(from + Vector3.up * 0.05f, Quaternion.Euler(0, yaw, 0)); w.Teleport(from + way * (runs ? 5f : 11f) + Vector3.up * 0.05f, yaw); fetched = m.Fetched; yield return new WaitForSeconds(0.3f); var held = runs ? new[] { Key.W, Key.LeftShift } : new[] { Key.W }; Press(held); yield return new WaitForSeconds(0.2f); var start = w.transform.position;
                yield return Comes(m, 9f, (a, b, c) => { there = a; took = c; }, held); float on = Flat(w.transform.position - start); Press();
                Say(there && m.Fetched == fetched && on > 3f, "(new) called while they " + (runs ? "run" : "walk") + " on, it catches up: there " + there + " after " + N(took, "0.0") + " s and " + N(on, "0.0") + " m, set down " + (m.Fetched - fetched) + " times");
            }
            // Behind a post it is still in the picture, and must not vanish.
            yield return Stand(); Vector3 spot; bool free = Floor(from + way * 30f, out spot);
            // Both ends in plain view first: where a house or a rise hides it, to move it is right.
            foreach (float end in new[] { -1.2f, 1.2f }) foreach (float up in new[] { 0.5f, 1.5f }) { RaycastHit hit; free &= !Physics.Linecast(eye.transform.position, spot + Quaternion.Euler(0, yaw + 90f, 0) * Vector3.forward * end + Vector3.up * up, out hit, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || hit.collider.transform.IsChildOf(m.transform); }
            if (!free) Look("no open view of clear ground 30 m ahead: the post before the animal was not tried");
            else
            {
                m.transform.SetPositionAndRotation(spot, Quaternion.Euler(0, yaw + 90f, 0)); var lens = eye.transform.position; var line = spot + Vector3.up * 0.9f - lens; var trunk = Slab(lens + line * (1f - 4f / line.magnitude), new Vector3(0.7f, 9f, 0.7f), Quaternion.LookRotation(new Vector3(line.x, 0, line.z))); yield return null; bool inIt = InPicture(m);
                yield return Comes(m, 5f, (a, b, c) => there = a); Say(inIt && !shown && (m.Coming || there), "(new) behind a post 30 m off it does not vanish: " + (shown ? "GONE while in the picture" : "it walks") + (inIt ? "" : ", but it was not in the picture")); Destroy(trunk);
            }
            // Round somebody in its way, and round a door.
            foreach (bool door in new[] { false, true })
            {
                yield return Stand(); yield return Until(() => !m.Coming, 26f); m.transform.SetPositionAndRotation(from + way * 16f + Vector3.up * 0.05f, Quaternion.Euler(0, yaw + 180f, 0)); post = from + way * 9f; var one = new GameObject("Check somebody"); one.transform.position = post + Vector3.up * 0.9f;
                if (door) { var zone = one.AddComponent<SphereCollider>(); zone.radius = 1.2f; zone.isTrigger = true; one.AddComponent<NoRide>().why = "a door"; } else { one.layer = 2; var body2 = one.AddComponent<CapsuleCollider>(); body2.radius = 0.3f; body2.height = 1.75f; }
                Physics.SyncTransforms(); yield return Comes(m, 15f, (a, b, c) => { there = a; took = c; }); Say(there && past > (door ? 1.2f : 0.6f), "(new) it goes round " + (door ? "a door" : "somebody in its way") + ": there " + there + " after " + N(took, "0.0") + " s, never nearer than " + N(past) + " m"); Destroy(one);
            }
            post = Vector3.one * 9999f;
            // Called, and then a beast is on them; called, and then they go under a roof.
            yield return Stand(); m.transform.position = from + way * 20f + Vector3.up * 0.05f; var asks = m.pressed; Say(asks != null && asks() == (Hunts.Here != null && Hunts.Here.Threatened), "it asks the hunt whether a beast is on them");
            told = ""; yield return Use(); bool came = m.Coming; m.pressed = () => true; yield return null; yield return null; Say(came && !m.Coming && told.Contains("fight"), "(new) a fight ends the call: " + told); m.pressed = asks;
            yield return Stand(); m.transform.position = from + way * 20f + Vector3.up * 0.05f; told = ""; yield return Use(); came = m.Coming; var over = Slab(w.transform.position + Vector3.up * 3.2f, new Vector3(6f, 0.3f, 6f), Quaternion.Euler(0, yaw, 0)); yield return Until(() => eye.indoors, 2f); var stood = m.transform.position; yield return Until(() => !m.Coming, 5f);
            Say(came && !m.Coming && told.Contains("no room") && Flat(m.transform.position - stood) < 0.3f, "(new) and so does a roof they stay under: " + told + " It came " + N(Flat(m.transform.position - stood)) + " m nearer under it"); Destroy(over); yield return new WaitForSeconds(0.6f);
            // A long way off behind them: out of sight it is fetched, never in the picture.
            yield return Stand(); m.transform.position = from - way * 90f + Vector3.up * 0.1f; fetched = m.Fetched; yield return Comes(m, 25f, (a, b, c) => { there = a; leap = b; took = c; });
            Say(there && m.Fetched > fetched && !shown, "(new) from 90 m behind it is there after " + N(took, "0.0") + " s, set down " + (m.Fetched - fetched) + " times, " + (shown ? "IN SIGHT" : "never in sight"));
            // Where one does not ride, and under a roof, they are told why.
            yield return Stand(); m.transform.position = from + way * 12f; var no = new GameObject("Check door"); no.transform.position = w.transform.position + Vector3.up; var ball = no.AddComponent<SphereCollider>(); ball.radius = 1f; ball.isTrigger = true; no.AddComponent<NoRide>().why = "a door"; Physics.SyncTransforms(); told = ""; yield return Use();
            Say(told.Contains("a door") && !m.Coming, "(new) by a door the screen says why: " + told); Destroy(no);
            var roof = Slab(w.transform.position + Vector3.up * 3.2f, new Vector3(6f, 0.3f, 6f), Quaternion.Euler(0, yaw, 0)); yield return new WaitForSeconds(0.8f); told = ""; yield return Use(); Say(told.Length > 0 && !m.Coming, "(new) and under a roof: " + told); Destroy(roof); yield return new WaitForSeconds(0.6f);
            // Shut in all round, it gives up and says so.
            var walls = new List<GameObject>(); for (int i = 0; i < 8; i++) { var turned = Quaternion.Euler(0, yaw + i * 45f, 0); walls.Add(Slab(w.transform.position + turned * Vector3.forward * 5f + Vector3.up, new Vector3(4.6f, 8f, 0.4f), turned)); }
            m.transform.position = from + way * 14f; told = ""; yield return Comes(m, 30f, (a, b, c) => { there = a; took = c; }); Say(!there && !m.Coming && told.Contains("no way"), "(new) shut in all round, it gives up after " + N(took, "0") + " s and says so: " + told); foreach (var g in walls) Destroy(g);
            // Left alone it lets itself down, and its paws stay on the ground.
            var body = m.GetComponentInChildren<BeastMotion>(); m.transform.SetPositionAndRotation(from + way * 5f + Quaternion.Euler(0, yaw, 0) * Vector3.right * 2f, Quaternion.Euler(0, yaw + 90f, 0)); yield return new WaitForSeconds(1f);
            if (body == null || !body.HasStride) Look("this mount's legs do not bend: its rest was not tried");
            else
            {
                var skin = body.GetComponentInChildren<MeshFilter>(); Func<float> low = () => { float least = 999f; foreach (var p in skin.mesh.vertices) least = Mathf.Min(least, skin.transform.TransformPoint(p).y); return least - m.transform.position.y; };
                yield return new WaitForEndOfFrame(); float up = low(), high = body.transform.localPosition.y; yield return new WaitForSeconds(25f); yield return new WaitForEndOfFrame(); float down = low(), sank = high - body.transform.localPosition.y; yield return Shot("waits"); yield return new WaitForSeconds(5f); yield return new WaitForEndOfFrame(); float later = low();
                Say(body.settled > 0.9f && sank > 0.08f && Mathf.Abs(down - up) < 0.05f && Mathf.Abs(later - up) < 0.05f, "(new) left waiting it lets itself down by " + N(sank) + " m, its paws " + N(down - up) + " m from where they were, and " + N(later - up) + " five seconds on");
            }
            // Driven off while riding (Rig.Return): it is set down with them, and is not drawn back to where they got off.
            yield return Stand(); m.transform.SetPositionAndRotation(from + Quaternion.Euler(0, yaw, 0) * Vector3.right * 2f + Vector3.up * 0.05f, Quaternion.Euler(0, yaw, 0)); yield return new WaitForSeconds(0.3f); yield return Use(); yield return new WaitForSeconds(0.8f); bool rode = w.riding == m;
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = from + way * 14f + Vector3.up * 0.05f, facing = yaw } }); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield return new WaitForSeconds(1.2f);
            if (!rode) Look("could not mount (" + k.rig.note + "), so being driven off while riding was not tried"); else Say(Flat(m.transform.position - w.transform.position) < 5f, "(new) driven off while riding, the mount is " + N(Flat(m.transform.position - w.transform.position), "0.0") + " m from them");
            k.rig.tell = before; yield return Stand();
        }

        // ------------------------------------------------------------ along a bank

        static bool Floor(Vector3 p, out Vector3 on)
        {
            RaycastHit hit; bool got = Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 9f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); on = hit.point; return got && hit.collider is TerrainCollider && hit.normal.y > 0.75f;
        }

        /// <summary>Whether a step this way from there goes in too deep, as Walker asks it.</summary>
        static bool Deep(Vector3 at, float way) { Vector3 on; var p = at + Quaternion.Euler(0, way, 0) * Vector3.forward * 0.45f; return Floor(p, out on) && Waters.TooDeep(at, on, Waters.Wade); }

        /// <summary>Whether it would have stopped them before: along the map's own two lines, all that was tried then, it is too deep as well.</summary>
        static bool Stops(Vector3 at, float way) { var d = Quaternion.Euler(0, way, 0) * Vector3.forward; return Deep(at, way) && Deep(at, d.x > 0f ? 90f : -90f) && Deep(at, d.z > 0f ? 0f : 180f); }

        /// <summary>A place in the shallows with the deep on one side, and the way straight in. Looked for round where they are.</summary>
        IEnumerator Shore(Vector3 near, Action<Vector3, float> found)
        {
            for (float r = 6f; r < 230f; r += 5f)
            {
                yield return null; int many = Mathf.CeilToInt(r * 0.9f);
                for (int a = 0; a < many; a++)
                {
                    Vector3 on; bool hot; if (!Floor(near + Quaternion.Euler(0, a * 360f / many, 0) * Vector3.forward * r, out on)) continue; float deep = Waters.Over(on, out hot) - on.y; if (hot || deep < 0.5f || deep > Waters.Wade) continue;
                    // The middle of the ways that are too deep; a third of the round at least, so that it is a bank and not a hole.
                    var sum = Vector3.zero; int wet = 0; for (int h = 0; h < 24; h++) if (Deep(on, h * 15f)) { wet++; sum += Quaternion.Euler(0, h * 15f, 0) * Vector3.forward; }
                    if (wet < 6 || wet > 13 || sum.magnitude < 3f) continue; float inward = Mathf.Atan2(sum.x, sum.z) * Mathf.Rad2Deg; if (!Stops(on, inward + 35f) || !Stops(on, inward - 35f)) continue;
                    found(on, inward); yield break;
                }
            }
        }

        IEnumerator Bank()
        {
            yield return Stand(); Vector3 at = Vector3.zero; float inward = 0f; bool got = false; yield return Shore(from, (p, way) => { at = p; inward = way; got = true; });
            if (!got) { Look("no slanting bank within 230 m of " + from.ToString("0") + ": sliding along one was not tried"); yield break; }
            float worst = 99f; string each = ""; bool drowned = false;
            foreach (float turn in new[] { 35f, -35f })
            {
                w.Teleport(at + Vector3.up * 0.1f, inward + turn); eye.yaw = inward + turn; yield return new WaitForSeconds(0.5f); var start = w.transform.position; Press(Key.W);
                for (float end = Time.time + 2f; Time.time < end;) { yield return null; bool hot; drowned |= Waters.Over(w.transform.position, out hot) - w.transform.position.y > Waters.Wade + 0.35f; }
                Press(); float went = Flat(w.transform.position - start); worst = Mathf.Min(worst, went); each += (each == "" ? "" : " and ") + N(went, "0.0"); yield return Shot("bank" + (turn > 0f ? "-right" : "-left")); yield return new WaitForSeconds(0.3f);
            }
            Say(worst > 0.9f, "(new) walked slantwise at a bank at " + at.ToString("0") + " they go along it: " + each + " m in 2 s"); Say(!drowned, "and never in over the chest"); yield return Stand();
        }
    }
}
