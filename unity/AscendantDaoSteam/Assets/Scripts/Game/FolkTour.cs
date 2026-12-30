// The people, landmarks and secrets in the packaged game, by key presses:
//
//   AscendantDao.exe -savecheck folk -account <dir> -out <dir> [-shots]
//
// unity/out/handover/folk/folk-check.py makes the save (a young cultivator in the Foothills) and reads the file this writes.
// savecheck-folk.txt: PASS or FAIL for each thing a walker would notice; LOOK where only a picture can say.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed class FolkTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Folk f; string dir; bool shots; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key, float after = 0.5f)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "folk-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }

        /// <summary>How near a spot is to the straight ways between somebody's places.</summary>
        static float Near(Folk.Person who, Vector3 at)
        {
            float best = float.MaxValue; var own = Folk.OwnPlace(who); if (who.day == null) return Flat(at - own).magnitude;
            for (int i = 0; i < who.day.at.Length; i++) { if (!who.day.has[i]) continue; var way = Flat(who.day.at[i] - own); var to = Flat(at - own); float t = way.sqrMagnitude > 0.01f ? Mathf.Clamp01(Vector3.Dot(to, way) / way.sqrMagnitude) : 0f; best = Mathf.Min(best, (to - way * t).magnitude); }
            return best;
        }

        /// <summary>Eight metres off, on the side farthest from every way they go.</summary>
        static Vector3 Aside(Folk.Person who)
        {
            var own = Folk.OwnPlace(who); var best = own; float most = -1f;
            for (int i = 0; i < 12; i++) { var p = own + Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward * 8f; float n = Near(who, p); if (n > most + 0.05f) { most = n; best = p; } }
            return best + Vector3.up * 0.3f;
        }

        /// <summary>The named people through a day: by day at their own place; at five in the afternoon they walk a few steps on, in reach and on the ground, and at ten they are back.</summary>
        IEnumerator Days()
        {
            int went = 0, asked = 0; float was = k.clock.hour;
            foreach (var l in Folk.Lands.Where(l => k.Spot(l, SaveKeeper.Arrival) != null))
                foreach (var p in Folk.Places(l).ToArray())
                {
                    k.clock.hour = 10f; yield return Put(p.Value + new Vector3(6f, 0.3f, 6f), 225f); yield return Until(() => f.Land_ == l && f.People.Any(q => q.id == p.Key && q.go != null), 45f);
                    var who = f.People.FirstOrDefault(q => q.id == p.Key); if (who == null || who.go == null || who.kind != "cast") continue; asked++; float off = Flat(who.at - p.Value).magnitude;
                    if (Folk.PlacesOf(who) < 2) { said.Add("LOOK " + p.Key + " has no other place to go to in " + l); continue; }
                    if (off > 6f) { Say(false, p.Key + " is not at their own place at ten"); continue; }
                    if (Flat(w.transform.position - who.at).magnitude < 5f) yield return Put(who.at + new Vector3(-6f, 0.3f, 6f), 135f);
                    if (Near(who, w.transform.position) < 5f) { var aside = Aside(who); yield return Put(aside, Yaw(Flat(Folk.OwnPlace(who) - aside))); } // who stands in their way stops them
                    var own = Folk.OwnPlace(who); bool legs = false; float end = Time.realtimeSinceStartup + 25f; k.clock.hour = 8f; yield return null; yield return null; bool early = Folk.Walks(who) || Flat(who.at - own).magnitude > 2f; if (!early) k.clock.hour = 17f; yield return null;
                    while (Time.realtimeSinceStartup < end) { yield return null; if (Folk.Walks(who) && who.go.GetComponentInChildren<Figure>().TargetClip == "Walk") legs = true; if (!Folk.Walks(who) && Flat(who.at - own).magnitude > 1.5f) break; }
                    float far = Flat(who.at - own).magnitude; RaycastHit hit; bool on = Physics.Raycast(who.at + Vector3.up * 1.2f, Vector3.down, out hit, 3f, FollowCamera.Solid & ~(1 << 2)) && Mathf.Abs(hit.point.y - who.at.y) < 0.15f; yield return Shot("day-" + p.Key);
                    k.clock.hour = 10f; yield return null; yield return Until(() => !Folk.Walks(who), 25f); float back = Flat(who.at - own).magnitude; bool good = far > 1.5f && far < 6f && on && back < 0.3f; if (good) went++;
                    Say(good, p.Key + " in " + l + " goes " + far.ToString("0.0") + " m from their own place" + (legs ? " on foot" : " unseen") + (on ? "" : ", not on the ground") + ", and by ten is " + back.ToString("0.0") + " m from it");
                }
            k.clock.hour = was; if (asked > 0) Say(went * 2 >= asked, "at least half of the named people have a day: " + went + " of " + asked);
        }

        /// <summary>The picture, and whether leaves or a wall hide the player in it. What a page covers does not count.</summary>
        IEnumerator Shows(string what)
        {
            if (Seen.Can) { bool good = false; string told = ""; yield return Seen.Both(w.figure.transform, 0.4f, null, 1f, 2f, (g, t) => { good = g; told = t; }); Say(good, "the picture \"" + what + "\" is not filled by what stands before the eye: " + told); }
            yield return Shot(what);
        }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = at, facing = yaw } }); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f);
        }

        /// <summary>On their own feet up to a point.</summary>
        IEnumerator Up(Func<Vector3> to, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (Flat(to() - w.transform.position).magnitude > gap && Time.realtimeSinceStartup < end) { w.steerTo = to(); k.rig.follow.yaw = Yaw(Flat(to() - w.transform.position)); yield return null; }
            w.steerTo = null; yield return new WaitForSeconds(1.2f);
            // Somebody who says nothing here is looked at from one side, as a player would: straight behind, the picture shows only the
            // cultivator's back. For those who speak the game itself does it (FollowCamera.StepAside), and is judged at the end.
            if (f.Near_.StartsWith("cast|"))
            {
                float line = Yaw(Flat(to() - w.transform.position)), best = 0f, room = 0f; var cam = k.rig.follow;
                foreach (float side in new[] { 36f, -36f }) { float free = FollowCamera.Clear(w.transform.position + Vector3.up * cam.height, Quaternion.Euler(cam.pitch, line + side, 0) * Vector3.back, cam.distance, cam.target); if (free > room + 0.3f) { room = free; best = side; } }
                cam.yaw = line + best; yield return new WaitForSeconds(0.4f);
            }
        }

        Button Find(string name) { return FindObjectsByType<Button>(FindObjectsSortMode.None).FirstOrDefault(b => b.name == name); }
        bool handTried; int elderPages;
        /// <summary>Spoken to once more, with a slow hand on the mouse, 100 counts a second: the view must be left to it at once, not only when it is quick.</summary>
        IEnumerator SlowHand(Func<Vector3> to)
        {
            var view = k.rig.follow; yield return Until(() => f.Speaker == null, 25f); float line = Yaw(Flat(to() - w.transform.position)); view.yaw = line; yield return new WaitForSeconds(0.7f);
            StartCoroutine(Tap(Key.E, 0f)); yield return Until(() => view.Turning, 3f); if (!view.Turning) yield break; // no room to go round here: the next elder
            handTried = true; bool was = view.handsOff; view.handsOff = false; float began = Time.realtimeSinceStartup, from = view.yaw, counts = 0.99f;
            while (view.Turning && Time.realtimeSinceStartup - began < 3f)
            {
                counts += 100f * Time.unscaledDeltaTime; int now = Mathf.Min((int)counts, 3); counts -= (int)counts; // never quick: under the 4 a frame that the first draft let pass
                InputSystem.QueueStateEvent(Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState { position = Mouse.current.position.ReadValue(), delta = new Vector2(now, 0f) }); yield return null;
            }
            float took = Time.realtimeSinceStartup - began, gone = Mathf.Abs(Mathf.DeltaAngle(from, view.yaw)); InputSystem.QueueStateEvent(Mouse.current, new UnityEngine.InputSystem.LowLevel.MouseState { position = Mouse.current.position.ReadValue() }); view.handsOff = was;
            Say(took < 0.5f && Mathf.Abs(Mathf.DeltaAngle(line, view.yaw)) < 30f, "a slow hand on the mouse stops the view going round: after " + took.ToString("0.00") + " s and " + gone.ToString("0") + " degrees");
        }

        IEnumerator Press(string name) { var b = Find(name); if (b != null && b.interactable) b.onClick.Invoke(); else Say(false, "there is a button " + name); yield return new WaitForSeconds(1.2f); }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; f = Folk.Here;
            if (f == null || !k.Engine.Folk) { Done(file, "FAIL this build's engine does not know the folk: applyfolkengine.py was not run before it was packed"); yield break; }
            var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null && f.Land_ == "azureFoothills" && f.People.Count > 0, 90f);
            var land = Land.Of("azureFoothills"); if (land == null || land.sites == null) { Done(file, "FAIL the Foothills are not in this build"); yield break; }
            Say(f.People.Count == 8, "eight with a name in the Foothills: " + string.Join(", ", f.People.Select(p => p.id)));

            // The day's traveller first: their day is four minutes long.
            yield return Until(() => f.Traveller != null && !f.Traveller.leaving, 260f); var t = f.Traveller;
            if (t == null) said.Add("LOOK no traveller came by in four minutes");
            else
            {
                yield return Put(t.at + Quaternion.Euler(0, t.yaw, 0) * Vector3.forward * 5f, t.yaw + 180f); yield return Until(() => t.go != null, 30f); Say(t.go != null, "a traveller waits by the road (" + t.id + ")"); yield return Up(() => t.at, 1.7f, 10f);
                Say(f.Line == "Speak with the traveller", "the foot of the screen says so: " + f.Line); yield return Shot("traveller"); yield return Tap(Key.E, 1.5f); Say(f.PageOpen, "the use key puts their matter before you"); yield return Shot("traveller-page");
                yield return Press("leave"); yield return new WaitForSeconds(1f); Say(!f.PageOpen && t.go != null && !t.leaving, "walk on, and they wait"); yield return Tap(Key.E, 1.5f); var free = FindObjectsByType<Button>(FindObjectsSortMode.None).LastOrDefault(b => b.name != "leave" && b.interactable && k.Hud.MenuOpen);
                bool could = free != null; if (could) { free.onClick.Invoke(); yield return Until(() => !f.PageOpen && f.Line.Length == 0, 6f); } Say(could && !f.PageOpen && f.Line.Length == 0, "answered, they have no more to say" + (f.Line.Length > 0 ? ": " + f.Line : "") + (f.PageOpen ? " (the page is still open)" : "")); yield return Shot("traveller-answered"); k.Hud.CloseAll();
            }

            // A landmark: found by walking up to it, then read again.
            int named = k.Hud.Discoveries;
            var mark = land.sites.Find("swordTestingStone"); if (mark == null) Say(false, "the Sword-Testing Stone has its place");
            else { yield return Put(mark.stand, mark.yaw); yield return Until(() => f.Found == mark.id, 15f); Say(f.Found == mark.id, "walking up to the Sword-Testing Stone finds it"); yield return Until(() => k.Hud.DiscoveryUp, 2f); Say(k.Hud.Discoveries == named + 1 && k.Hud.DiscoveryUp && k.Hud.Discovery == mark.name, "and its name is shown across the screen, once: " + k.Hud.Discovery + " (" + (k.Hud.Discoveries - named) + ")"); named = k.Hud.Discoveries; yield return new WaitForSeconds(1.2f); yield return Shot("landmark"); yield return new WaitForSeconds(1f); Say(f.Near_ == "landmark|" + mark.id, "and it can be read again: " + f.Near_); yield return Tap(Key.E, 1.2f); Say(f.PageOpen, "the use key opens what is known of it"); yield return Shot("landmark-page"); k.Hud.CloseAll();
                // Away and back again: a place is discovered once.
                yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(6f); yield return Put(mark.stand, mark.yaw); yield return new WaitForSeconds(14f); Say(k.Hud.Discoveries == named && !k.Hud.DiscoveryUp, "come back to, it is not discovered again: " + (k.Hud.Discoveries - named) + " more named"); named = k.Hud.Discoveries; }

            // A secret: searched once.
            var cairn = land.sites.Find("azureCairn"); if (cairn == null) Say(false, "the first secret has its place");
            else { yield return Put(cairn.stand, cairn.yaw); yield return new WaitForSeconds(1.5f); Say(f.Line == "Search the cairn", "beside the cairn: " + f.Line); yield return Shot("secret"); if (SecondAct.Line("secret|" + cairn.id).Length > 0) yield return Tap(Key.E, 2f); yield return Tap(Key.E, 1.5f); Say(f.Found == cairn.id, "the use key searches it"); Say(k.Hud.Discoveries == named + 1 && k.Hud.Discovery == cairn.name, "and what was found is named across the screen: " + k.Hud.Discovery); yield return new WaitForSeconds(0.8f); yield return Shot("secret-found"); yield return new WaitForSeconds(1.5f); string shown = ""; float till = Time.realtimeSinceStartup + 4f; while (Time.realtimeSinceStartup < till) { if (f.Line.Length > 0) shown = f.Line; yield return null; } // what the player sees, over longer than Folk keeps quiet about a thing done
                Say(shown == "", "and there is nothing more to find in it" + (shown != "" ? ": it still says " + shown + " (" + f.Near_ + ")" : "")); }

            // The lair.
            var den = land.sites.Find("terror_azureFoothills"); if (den == null) Say(false, "the terror's lair has its place");
            else { yield return Put(den.stand, den.yaw); yield return new WaitForSeconds(1.5f); Say(f.Near_ == "lair|" + den.id, "at the lair: " + f.Line); yield return Tap(Key.E, 1.2f); Say(f.PageOpen, "the use key tells of its terror"); yield return Shot("lair"); k.Hud.CloseAll();
                // Its terror is never seen to appear: with them standing in the lair it comes home on its own feet from out of sight.
                var hunts = Hunts.Here; Quarry terror = null; float end = Time.realtimeSinceStartup + 40f;
                while (terror == null && Time.realtimeSinceStartup < end) { if (hunts != null && hunts.Herd != null) terror = hunts.Herd.all.Find(q => q.breed.king); yield return null; }
                if (terror == null && hunts != null && hunts.Refused.Length > 0) Say(true, "no terror at the lair, as the rules have it on this save: " + hunts.Refused);
                else if (terror == null) said.Add("LOOK no terror came to the lair in forty seconds (" + (hunts != null && hunts.Herd != null ? "its ground is awake" : "its ground did not wake") + ")");
                else { float from = Flat(terror.At - w.transform.position).magnitude; var v = Camera.main.WorldToViewportPoint(terror.At + Vector3.up); bool before = v.z > 0f && v.x > 0f && v.x < 1f && v.y > 0f && v.y < 1f && !Physics.Linecast(Camera.main.transform.position, terror.At + Vector3.up * 1.5f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
                    Say(from >= 28f && !before, "the terror comes home from out of sight: " + terror.breed.name + " first stood " + from.ToString("0") + " m off" + (before ? ", in plain view" : "")); yield return Shot("terror-comes"); } }

            // Somebody of the town, with a word about the land.
            yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(3f); var crowd = land.crowd; int by = -1; float most = 400f;
            for (int i = 0; i < crowd.people.Length; i++) { if (crowd.Shown(i) == null || crowd.Beside(crowd.Where(i), 0.5f) != i) continue; float d = Flat(crowd.Where(i) - w.transform.position).magnitude; if (d < most) { most = d; by = i; } }
            if (by < 0) said.Add("LOOK nobody of the crowd stood still by the gate");
            else { yield return Up(() => crowd.Where(by), 1.6f, 60f); bool near = f.Near_.StartsWith("towns|"); yield return Tap(Key.E, 1f); yield return Until(() => f.Spoke.Length > 0 || f.PageOpen, 4f); /* a land's first talk can wait on the engine */ if (near) { Say(f.Spoke.Length > 4 || f.PageOpen, "a word or a page from somebody of the town: " + (f.PageOpen ? "a page" : f.Spoke)); yield return Shot("town"); if (f.PageOpen) { k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f); } } else said.Add("LOOK could not walk up to somebody of the crowd (" + f.Near_ + ")"); }

            // A wanderer: met, then a line of their own.
            var hua = f.People.FirstOrDefault(p => p.id == "huaLian");
            if (hua != null)
            {
                yield return Put(hua.at + Quaternion.Euler(0, hua.yaw, 0) * Vector3.forward * 4f, hua.yaw + 180f); yield return Until(() => hua.go != null, 30f); yield return Up(() => hua.at, 1.7f, 10f);
                Say(f.Near_ == "cast|huaLian" && !f.Line.Contains("Hua"), "a stranger first: " + f.Line); yield return Tap(Key.E, 1.5f); yield return Shows("meet"); yield return Press("introduce"); yield return Shot("met"); Say(f.PageOpen && Find("introduce") == null, "introduced, and they have something to say"); k.Hud.CloseAll(); yield return new WaitForSeconds(1.2f); Say(f.Line.Contains("Hua Lian"), "and a name after that: " + f.Line);
            }

            // Over the border on foot: a landmark there is found too, where their realm lets them go, and the land the save counts them in stays as it was.
            {
                string counts = k.Engine.View["map"]["here"].AsString(); double realm = k.Session.Data["player"]["realm"].Number; int tried = 0;
                foreach (var l in Folk.Lands.Where(l => l != counts && k.Spot(l, SaveKeeper.Arrival) != null).OrderBy(l => k.Shared.RealmReq[l]).Take(2).ToArray())
                {
                    var come = k.Spot(l, SaveKeeper.Arrival); yield return Put(come.at, come.facing); yield return Until(() => Land.Of(l) != null && Land.Of(l).sites != null, 60f);
                    var sites = Land.Of(l) != null ? Land.Of(l).sites : null; var there = sites != null ? sites.sites.FirstOrDefault(s => s.kind == "landmark") : null; if (there == null) { said.Add("LOOK no landmark to walk to in " + l); continue; }
                    bool open = realm >= k.Shared.RealmReq[l]; yield return Put(there.stand, there.yaw); yield return Until(() => f.Found == there.id, 15f); tried++;
                    Say(f.Found == there.id == open, "over the border, " + there.name + " in " + l + (f.Found == there.id ? " is found" : " is not found") + (open ? "" : " (their realm does not open that land)"));
                    yield return new WaitForSeconds(0.6f); Say(k.Engine.View["map"]["here"].AsString() == counts, "and the save still counts them in " + counts);
                }
                if (tried == 0) said.Add("LOOK no other land in this build has a landmark to walk to"); yield return Shot("over-the-border");
            }

            // Everybody, in every land: there, on the ground, with room round them and facing whoever comes.
            foreach (var l in Folk.Lands.Where(l => k.Spot(l, SaveKeeper.Arrival) != null)) // the lands in this build
                foreach (var p in Folk.Places(l).ToArray())
                {
                    for (int side = 0; side < 4; side++) // one side of them may be a wall
                    { var off0 = Quaternion.Euler(0, side * 90f, 0) * new Vector3(2.2f, 0.3f, 2.2f); yield return Put(p.Value + off0, 225f + side * 90f); if (Flat(w.transform.position - p.Value).magnitude < 12f) break; }
                    yield return Until(() => f.Land_ == l && f.People.Any(q => q.id == p.Key && q.go != null), 45f);
                    var who = f.People.FirstOrDefault(q => q.id == p.Key); if (who == null || who.go == null) { Say(false, p.Key + " is not at their place in " + l + " (underfoot: " + f.Land_ + ")"); yield return Shot(p.Key); continue; }
                    // Nothing within an arm of them, at the height of their body: Du Zhanhun stood between the legs of a fish rack.
                    var about = Physics.OverlapCapsule(who.at + Vector3.up * 0.8f, who.at + Vector3.up * 1.5f, 0.6f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore).Where(c => !(c is TerrainCollider) && !(c is CharacterController) && !c.transform.IsChildOf(who.go.transform)).Select(c => (c.transform.parent != null ? c.transform.parent.name + "/" : "") + c.name).ToArray();
                    if (p.Key == "duZhanhun") Say(about.Length == 0, "(new) duZhanhun stands clear" + (about.Length > 0 ? ", but no: " + string.Join(", ", about) : "")); else if (about.Length > 0) said.Add("LOOK " + p.Key + " stands close to " + string.Join(", ", about));
                    RaycastHit hit; bool on = Physics.Raycast(who.at + Vector3.up * 1.2f, Vector3.down, out hit, 3f, FollowCamera.Solid & ~(1 << 2)) && Mathf.Abs(hit.point.y - who.at.y) < 0.15f; float off = Flat(who.at - p.Value).magnitude;
                    // Up to them on their own feet, as a player would: Folk speaks only to somebody within 2.7 m, and the check used to stand 3.1 m off and hear nothing.
                    yield return Up(() => who.at, 1.7f, 8f); float gap = Flat(who.at - w.transform.position).magnitude; string line = f.Line, word = "";
                    // A rail or a tree may stand between: come at them from the other sides, as a player walks round, before saying they cannot be reached.
                    for (int side = 1; side < 8 && gap > 2.5f; side++)
                    { var from = Quaternion.Euler(0, side * 45f, 0) * new Vector3(2.2f, 0.3f, 2.2f); yield return Put(who.at + from, Yaw(-from)); if (Flat(w.transform.position - who.at).magnitude > 12f) continue; yield return Up(() => who.at, 1.7f, 8f); gap = Flat(who.at - w.transform.position).magnitude; line = f.Line; }
                    if (gap > 2.5f) said.Add("LOOK could not walk up to " + p.Key + " in " + l + ": " + gap.ToString("0.0") + " m off");
                    else if (who.kind == "elder" && line.Length > 0) { yield return Tap(Key.E, 1.2f); word = f.Spoke; bool page = f.PageOf == "elder|" + p.Key; Say(word.Length > 4 || page, p.Key + " has a word to say: " + (page ? "a page" : word)); if (page) { elderPages++; word = ""; k.Hud.CloseAll(); yield return new WaitForSeconds(0.5f); } }
                    Say(on && off < 6f && (gap > 2.5f || line.Length > 0), p.Key + " in " + l + ", " + off.ToString("0.0") + " m from the place worked out" + (on ? "" : ", not on the ground") + "; told: " + line); yield return Shows(p.Key);
                    if (!handTried && word.Length > 0) yield return SlowHand(() => who.at);
                }
            yield return Days();
            if (Route.Flag("-pages")) Say(elderPages > 0, "with a cultivator the sects will hear, elders open a page: " + elderPages); // else this run proves no more than the mortal's
            if (handTried || elderPages == 0) Say(handTried, "a slow hand on the mouse was tried while the view went round"); else said.Add("LOOK every elder in reach opened a page, so the slow hand on the mouse was not tried: the mortal's run does it");
            // The Bell of Frostpeak, rung by hand: offered under it, one stroke a press, and no second while the first still sounds.
            if (k.Spot("frostpeak", SaveKeeper.Arrival) != null)
            {
                var under = new Vector3(-4150.3f, 179.3f, -2959.9f); k.clock.hour = 10f; yield return Put(under, 0f); yield return Until(() => Wonders.Here != null && Wonders.Here.Offered.Length > 0, 60f);
                bool offered = Wonders.Here.Offered.Length > 0; int was = Wonders.Here.Strikes; yield return Tap(Key.E, 0.5f); int one = Wonders.Here.Strikes - was; yield return Tap(Key.E, 0.5f); int two = Wonders.Here.Strikes - was;
                Say(offered && one == 1 && two == 1 && w.riding == null, "the Bell of Frostpeak: " + (offered ? "offered" : "not offered, " + (w.transform.position - under).magnitude.ToString("0.0") + " m off") + ", " + one + " stroke for a press, " + (two - one) + " more for a second one at once");
                yield return Shot("frostpeak-bell"); yield return Until(() => Wonders.Here.Offered.Length > 0, 9f); Say(Wonders.Here.Offered.Length > 0, "the bell is offered again when its note has gone");
            }
            // The Sword-Planted Cliff: a sword can be pulled at, one pull a press, and it pays nothing.
            if (k.Spot("kunlun", SaveKeeper.Arrival) != null)
            {
                var foot = new Vector3(-7650.4f, 194.6f, -1016.6f); k.clock.hour = 10f; yield return Put(foot, 180f); yield return Until(() => Wonders.Here != null && Wonders.Here.Offered == "Pull at a sword", 60f);
                bool offered = Wonders.Here.Offered == "Pull at a sword"; int was = Wonders.Here.Strikes; yield return Tap(Key.E, 0.5f); int one = Wonders.Here.Strikes - was; yield return Tap(Key.E, 0.5f); int two = Wonders.Here.Strikes - was;
                Say(offered && one == 1 && two == 1 && w.riding == null && !k.Hud.MenuOpen, "a sword of the cliff: " + (offered ? "offered" : "not offered, " + (w.transform.position - foot).magnitude.ToString("0.0") + " m off, " + (f.Says ? "the words are " + f.Near_ : "no words")) + ", " + one + " pull for a press, " + (two - one) + " more for a second one at once");
                yield return Shot("kunlun-sword");
            }
            var view = k.rig.follow; Say(view.talks > 0 && view.hid == 0, "whoever speaks is not hidden behind the player: " + view.talks + " words had, " + view.hid + " behind their back, " + view.noRoom + " with no room to step aside");
            yield return Put(gate.at, gate.facing); yield return Frames("in the town afterwards");
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Done(file, null);
        }

        IEnumerator Frames(string where)
        {
            var t = new List<float>(); float end = Time.realtimeSinceStartup + 6f; while (Time.realtimeSinceStartup < end) { t.Add(Time.unscaledDeltaTime * 1000f); yield return null; }
            said.Add(Mount.Told());
            t.Sort(); said.Add("TIME " + where + ": middle " + t[t.Count / 2].ToString("0.0") + " ms, 99th " + t[(int)(t.Count * 0.99f)].ToString("0.0") + " ms, longest " + t[t.Count - 1].ToString("0.0") + " ms");
        }

        void Done(string file, string instead) { if (instead != null) said.Add(instead); File.WriteAllLines(file, said); Debug.Log("[Folk] " + string.Join("\n", said)); Application.Quit(); }
    }
}
