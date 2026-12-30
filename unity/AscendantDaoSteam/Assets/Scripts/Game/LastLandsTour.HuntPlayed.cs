// A hunt played through by key presses on a throwaway cultivator (-only huntplayed -shots, the account `hunter` of test-lives.cjs): a blow taken in the
// middle of a step aside, the great blow while a beast draws back, a kill and what it gives the eye and the words, driven off by a king and hunting again
// after it; then a fight on a bridge or a stair and one in the thickest wood of a ground (-only huntplaces); and the crab, a great one and a pale one close by
// night (-only huntnight). It proves what can be counted. Whether it is a good fight is for whoever judges the pictures.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HuntPlayedPart() { More["huntplayed"] = t => t.HuntPlayedRun(); More["huntplaces"] = t => t.HuntPlacesRun(); More["huntnight"] = t => t.HuntNightRun(); }

        /// <summary>Whether this is a cultivator made to be thrown away. Asked for by name it is a fault if not; in a run of everything the part is only passed over.</summary>
        bool Throwaway(string part)
        {
            var folder = Route.Arg("-account"); if (folder != null && File.Exists(Path.Combine(folder, "THROWAWAY.txt"))) return true; string why = part + ": not tried, for this is not a cultivator made by test-lives.cjs (no THROWAWAY.txt in the folder of -account)";
            if (Route.Arg("-only") != null) Say(false, why); else said.Add("LOOK " + why); return false;
        }

        static void Hands_() { InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>(); }
        static IEnumerator Hit(MouseButton b) { InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(b)); yield return new WaitForSeconds(0.06f); InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSeconds(0.06f); }
        static Vector3 Level_(Vector3 v) { v.y = 0f; return v; }
        static float Turn_(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
        void Snap(string what) { if (shots) ScreenCapture.CaptureScreenshot(Path.Combine(dir, "lastlands-" + what + ".png")); }
        static float Life_(SaveKeeper k) { var v = k.Engine.View?["hunt"]?["hp"]; return v != null ? Hunts.F(v, "part") : -1f; }

        IEnumerator UpTo(Quarry q, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds; while (q.Alive && q.Edge(w.transform.position) > gap && Time.realtimeSinceStartup < end) { w.steerTo = q.At; w.steerRun = q.Edge(w.transform.position) > 6f; yield return null; }
            w.steerTo = null; w.steerRun = false; if (q.beast != null) k.rig.follow.yaw = Turn_(Level_(q.At - w.transform.position));
        }
        IEnumerator BladeOut() { if (!w.Drawn) { yield return HuntsTour.Tap(Key.Q, 1.6f); } }
        /// <summary>One of a ground's own that fights, once there is one; null when none came. A ground may hold nothing but shy ones (four rabbits on the Lower Terraces, one visit in sixteen), and does so till one falls or they leave: then its herd is sent home and another let come, as for one who goes and comes back.</summary>
        IEnumerator Fighter(Hunts h, float seconds, Action<Quarry> tell)
        {
            Quarry got = null; float end = Time.realtimeSinceStartup + seconds; int afresh = 0;
            while (got == null && Time.realtimeSinceStartup < end)
            {
                bool shy = false; yield return Until(() => { if (h.Herd == null) return false; got = h.Herd.all.Find(q => q.Alive && !q.breed.shy && !q.breed.king); shy = got == null && h.Herd.all.FindAll(q => q.Alive && !q.breed.king).Count >= h.Herd.rules.herd; return got != null || shy; }, end - Time.realtimeSinceStartup);
                if (!shy || afresh >= 6) break; afresh++; h.Quiet_(true); yield return null; h.Quiet_(false);
            }
            if (afresh > 0) said.Add("LOOK a ground held only shy ones: its herd was let come afresh, " + afresh + " times" + (got == null ? ", and still nothing that fights" : "")); tell(got);
        }
        /// <summary>Strikes until it lies still, they are driven off or the time is over.</summary>
        IEnumerator ToTheEnd(Hunts h, Quarry q, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds; int off = h.DrivenOff;
            while (q.Alive && h.Herd != null && h.DrivenOff == off && Time.realtimeSinceStartup < end) { if (q.Edge(w.transform.position) > 1.6f) yield return UpTo(q, 1.2f, 4f); if (!q.Alive) break; k.rig.follow.yaw = Turn_(Level_(q.At - w.transform.position)); yield return Hit(MouseButton.Left); yield return new WaitForSeconds(0.35f); }
        }

        IEnumerator HuntPlayedRun()
        {
            if (!Throwaway("huntplayed")) yield break; Hands_(); var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, "huntplayed: no hunts in this build"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 10f; const string Home = "azureFoothills"; var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "huntplayed: no arrival in the Foothills"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).sites != null, 60f); var sites = Land.Of(Home) != null ? Land.Of(Home).sites : null; var near = sites != null ? sites.Find("lowerTerraces") : null; if (near == null) { Say(false, "huntplayed: the Lower Terraces are not in this build"); yield break; }
            yield return Put(near.stand, near.yaw); Quarry foe = null; yield return Fighter(h, 60f, q => foe = q); if (foe == null) { Say(false, "huntplayed: nothing that fights came to the Lower Terraces in a minute"); yield break; }
            yield return UpTo(foe, 7f, 20f); yield return BladeOut(); Say(w.Drawn, "huntplayed: the sword is drawn beside a " + foe.breed.name);

            // A wound that comes in the middle of a step: the key is pressed in the frame the blow falls, so the engine's answer finds them already stepping.
            int tried = 0; float least = 99f; bool flinched = false, slid = false;
            for (float end = Time.realtimeSinceStartup + 70f; tried < 3 && Time.realtimeSinceStartup < end;)
            {
                if (!foe.Alive || h.Herd == null) { yield return Fighter(h, 40f, q => foe = q); if (foe == null) break; }
                if (foe.Edge(w.transform.position) > 1.4f) yield return UpTo(foe, 1.1f, 4f); int blows = foe.blows; float had = Life_(k); yield return Until(() => !foe.Alive || foe.blows > blows, 6f); if (!foe.Alive || foe.blows == blows) continue;
                var from = w.transform.position; StartCoroutine(HuntsTour.Tap(Key.Space, 0f)); yield return Until(() => h.Dodging, 0.4f); if (!h.Dodging) continue; if (tried == 0) Snap("huntplayed-wound-in-step"); bool hurt = false, flinch = false;
                while (h.Dodging) { flinch |= w.figure.TargetClip == "Flinch" && w.figure.Busy; hurt |= had >= 0f && Life_(k) < had - 0.0001f; yield return null; }
                // The view is told four times a second: a wound of that blow may be read a moment after the step.
                float till = Time.time + 0.6f; while (Time.time < till) { hurt |= had >= 0f && Life_(k) < had - 0.0001f; yield return null; } if (!hurt) continue;
                tried++; float went = Level_(w.transform.position - from).magnitude; least = Mathf.Min(least, went); flinched |= flinch; slid |= w.frozen; yield return new WaitForSeconds(0.6f);
            }
            if (tried == 0) said.Add("LOOK huntplayed: no blow told in the middle of a step aside in 70 s, so that was not tried"); else Say(!flinched && !slid && least > 1.5f, "huntplayed: struck in the middle of a step aside, " + tried + " times: the step goes on for " + least.ToString("0.0") + " m at the least" + (flinched ? ", but they flinch in it" : ", no flinch breaks it") + (slid ? ", and they stand frozen after it" : ""));

            // The great blow while it draws back for its own.
            yield return Until(() => Life_(k) > 0.6f || h.Herd == null, 1f); if (!foe.Alive) yield return Fighter(h, 60f, q => foe = q);
            if (foe != null)
            {
                // One great blow may miss, and the game says so: then the next one, till one lands. A miss that is not said counts as nothing told.
                int thrown = 0, missed = 0, silent = 0; float from = 1f, to = 1f; bool landed = false; for (float end = Time.realtimeSinceStartup + 90f; thrown < 6 && !landed && foe != null && Time.realtimeSinceStartup < end;)
                {
                    if (!foe.Alive) { yield return Fighter(h, 30f, q => foe = q); if (foe == null) break; } if (foe.Edge(w.transform.position) > 1.4f) yield return UpTo(foe, 1.1f, 10f);
                    yield return Until(() => { var can = k.Engine.View?["hunt"]?["burst"]?["can"]; return !foe.Alive || can == null || can.Kind != AscendantDao.Crossplay.JsonKind.Bool || can.Bool; }, 10f); yield return Until(() => !foe.Alive || foe.mode == Quarry.Mode.Wind, 12f); if (!foe.Alive || foe.mode != Quarry.Mode.Wind || foe.beast == null) continue;
                    float part = foe.part; bool says = false; k.rig.follow.yaw = Turn_(Level_(foe.At - w.transform.position)); yield return Hit(MouseButton.Right); yield return new WaitForSeconds(0.25f); if (thrown == 0) Snap("huntplayed-great-blow"); thrown++;
                    yield return Until(() => { landed = !foe.Alive || foe.part < part; says = Array.Exists(FindObjectsByType<UnityEngine.UI.Text>(FindObjectsSortMode.None), x => x.isActiveAndEnabled && x.text == "missed"); return landed || says; }, 2.5f); if (landed) { from = part; to = foe.Alive ? foe.part : 0f; } else if (says) missed++; else silent++; if (!landed) yield return new WaitForSeconds(1.8f);
                }
                if (thrown == 0) said.Add("LOOK huntplayed: it did not draw back in all that time, so no great blow was thrown into it"); else Say(landed && silent == 0, "huntplayed: the great blow, thrown as it draws back, " + (landed ? "takes it from " + from.ToString("0.00") + " to " + to.ToString("0.00") : "never lands") + "; thrown " + thrown + " times, " + missed + " missed and said so" + (silent > 0 ? ", " + silent + " TOLD NOTHING in 2.5 s" : ""));
            }

            // A kill: what lies there, and what is said.
            if (foe == null || !foe.Alive) yield return Fighter(h, 60f, q => foe = q); if (foe == null) { Say(false, "huntplayed: nothing came that could be brought down"); yield break; }
            if (Life_(k) < 0.6f) { yield return Put(near.stand, near.yaw); yield return Until(() => Life_(k) > 0.6f, 240f); yield return Fighter(h, 60f, q => foe = q); if (foe == null) yield break; yield return UpTo(foe, 6f, 20f); yield return BladeOut(); }
            int felled = h.Felled; StartCoroutine(Falling(foe)); yield return ToTheEnd(h, foe, 150f); string word = k.Hud.Toasted; yield return new WaitForSeconds(1.6f); string lies = Lies_(foe);
            Say(h.Felled > felled, "huntplayed: a " + foe.breed.name + " falls" + (h.Felled > felled ? "" : ": NOT in 150 s")); if (h.Felled > felled) { Say(word.Contains("falls"), "huntplayed: and it is said: \"" + word + "\""); Say(lies.Length > 0, "huntplayed: and seen: " + (lies.Length > 0 ? "its body lies, " + lies : "NOT, its body stands as it stood")); }

            // Driven off, which is all the death there is in the world: carried back, whole again in time, and the hunt goes on.
            var far = sites.Find("moonshadowRidge"); var lair = sites.Find("moonshadowRidgeKing"); if (far == null || lair == null) { Say(false, "huntplayed: the ridge and its king's lair are not in this build"); yield break; }
            yield return Put(far.stand, far.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 30f); yield return Put(lair.stand, lair.yaw); Quarry king = null; yield return Until(() => { king = h.Herd == null ? null : h.Herd.all.Find(q => q.breed.king && q.Alive); return king != null; }, 40f);
            if (king == null) { Say(false, "huntplayed: no king came to the lair on the ridge"); yield break; }
            int off = h.DrivenOff; yield return BladeOut(); for (float end = Time.realtimeSinceStartup + 180f; h.DrivenOff == off && Time.realtimeSinceStartup < end;) { if (king.Alive && king.Edge(w.transform.position) > 1.4f && !k.rig.Holding) yield return UpTo(king, 1f, 3f); yield return null; }
            Say(h.DrivenOff > off, "huntplayed: " + king.breed.name + " brings them down"); if (h.DrivenOff == off) yield break; yield return new WaitForSeconds(0.5f); Snap("huntplayed-down-1"); yield return new WaitForSeconds(0.6f); Snap("huntplayed-down-2"); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(2.5f); Snap("huntplayed-down-3");
            string line = k.Hud.Toasted; float back = Level_(w.transform.position - gate.at).magnitude, low = Life_(k); Say(back < 12f && w.enabled && !w.frozen && !w.Drawn, "huntplayed: they stand " + back.ToString("0") + " m from where one comes into the land, on their own feet, the sword away; said: \"" + line + "\"");
            // A minute at the arrival first, as whoever has been beaten would take: with next to no vitality the first wolf there drove them off again, and then no ground was awake and nothing was told. Driven off all the same, they rest and go back, three times at the most.
            float began = Time.realtimeSinceStartup; int more = 0; bool calm = false; for (int turn = 0; turn < 4; turn++) { yield return new WaitForSeconds(60f); yield return Until(() => !k.rig.Holding, 60f); yield return Put(near.stand, near.yaw); int downs = h.DrivenOff; yield return Until(() => Life_(k) > 0.95f || h.DrivenOff != downs, 200f); if (calm = h.DrivenOff == downs) break; more++; }
            if (more > 0) said.Add("LOOK huntplayed: driven off again " + more + " times while they rested on the ground"); said.Add("LOOK huntplayed: vitality " + (low < 0f ? "not told where no hunt is" : low.ToString("0.00")) + " after it, " + Life_(k).ToString("0.00") + " after " + (Time.realtimeSinceStartup - began).ToString("0") + " s more");
            Quarry again = null; yield return Fighter(h, 60f, q => again = q); felled = h.Felled; off = h.DrivenOff; began = Time.realtimeSinceStartup; if (again != null) { yield return UpTo(again, 6f, 20f); yield return BladeOut(); yield return ToTheEnd(h, again, 150f); }
            if (again == null && calm && (h.Herd == null || !h.Herd.all.Exists(q => q.Alive))) Say(false, "huntplayed: after it, though nothing drove them off again, " + (h.Herd == null ? "no ground wakes for them" : "nothing at all lives on the ground"));
            else if (again == null) said.Add("LOOK huntplayed: after it, NOT TRIED: " + (calm ? "only shy ones came" : "driven off each time before they were whole")); else Say(h.Felled > felled, "huntplayed: and after it they hunt as before" + (h.Felled > felled ? "" : ": NOT, " + (h.DrivenOff > off ? "driven off again by " : h.Herd == null ? "the ground let go of " : "nothing fell, before them ") + again.breed.name + ", after " + (Time.realtimeSinceStartup - began).ToString("0") + " s, vitality " + Life_(k).ToString("0.00")));
        }

        /// <summary>How a fallen beast lies, or nothing if it stands. Not by the box about it, which is as high for a coil laid on its side as for one upright: by its own turn, its clip, or how flat it has gone.</summary>
        static string Lies_(Quarry q)
        {
            if (q.beast == null) return "gone already"; var b = q.beast; if (b.figure != null && b.figure.Has("Die")) return b.figure.TargetClip == "Die" ? "by its own clip for it" : ""; if (b.body == null) return "";
            float turned = Vector3.Angle(b.body.up, Vector3.up); return turned > 45f ? "turned over by " + turned.ToString("0") + " degrees" : b.body.localScale.y < 0.5f ? "sunk to " + b.body.localScale.y.ToString("0.00") + " of its height" : "";
        }
        /// <summary>Four pictures from the player's own eyes as it goes down.</summary>
        IEnumerator Falling(Quarry q) { float end = Time.realtimeSinceStartup + 160f; while (q.Alive && Time.realtimeSinceStartup < end) yield return null; if (q.beast == null) yield break; for (int i = 0; i < 4; i++) { Snap("huntplayed-falls-" + i); yield return new WaitForSeconds(0.4f); } }

        // ------------------------------------------------------------ where a fight is seldom had

        /// <summary>Something built that one walks on, over the land's own ground, wide enough for two: a deck or a stair. `stair` when it climbs.</summary>
        static bool Built_(Vector3 p, out Vector3 top, out bool stair)
        {
            int mask = FollowCamera.Solid & ~(1 << 2); RaycastHit hit; top = p; stair = false; if (!Physics.Raycast(p + Vector3.up * 14f, Vector3.down, out hit, 40f, mask, QueryTriggerInteraction.Ignore) || hit.collider is TerrainCollider || hit.normal.y < 0.7f) return false; top = hit.point;
            if (Physics.CheckSphere(top + Vector3.up * 1.1f, 0.5f, mask, QueryTriggerInteraction.Ignore)) return false; float low = top.y, high = top.y;
            for (int i = 0; i < 8; i++) { RaycastHit side; var o = top + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * 1.3f; if (!Physics.Raycast(o + Vector3.up * 2f, Vector3.down, out side, 4f, mask, QueryTriggerInteraction.Ignore) || side.collider is TerrainCollider) return false; low = Mathf.Min(low, side.point.y); high = Mathf.Max(high, side.point.y); }
            // A roof has nothing under it to come up by: what is walked on lies near the land about it, or over water.
            bool hot; RaycastHit under; stair = high - low > 0.7f; var ground = top; foreach (var a in Physics.RaycastAll(top + Vector3.up, Vector3.down, 30f, mask, QueryTriggerInteraction.Ignore)) if (a.collider is TerrainCollider) ground = a.point; if (high - low > 1.9f) return false;
            return Waters.Over(ground, out hot) > ground.y + 0.1f || stair && Physics.Raycast(top + Vector3.up, Vector3.down, out under, 4f, mask, QueryTriggerInteraction.Ignore) && top.y - ground.y < 3f;
        }

        IEnumerator HuntPlacesRun()
        {
            if (!Throwaway("huntplaces")) yield break; Hands_(); var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, "huntplaces: no hunts in this build"); yield break; } Weather.Here.Hold("clear"); k.clock.hour = 10f; var had = new HashSet<string>();
            foreach (var land in new[] { "azureFoothills", "willowmere" })
            {
                var gate = Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) continue; yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Land.Of(land).sites != null, 60f); var sites = Land.Of(land) != null ? Land.Of(land).sites : null; if (sites == null) continue;
                foreach (var s in sites.sites)
                {
                    if (s.kind != "hunt" || had.Contains("bridge") && had.Contains("stair") && had.Contains("wood")) continue; yield return Put(s.stand, s.yaw); yield return Until(() => h.Herd != null && h.Herd.ground.id == s.id, 15f); if (h.Herd == null || h.Refused.Length > 0) { said.Add("LOOK huntplaces: " + s.id + (h.Herd == null ? " does not wake" : " is not for them: " + h.Refused)); continue; }
                    var spots = new Dictionary<string, Vector3>(); float thick = 5f; float far = h.Herd.rules.radius + 20f; int looks = 0;
                    for (float x = -far; x <= far; x += 3f) for (float z = -far; z <= far; z += 3f)
                    {
                        if (x * x + z * z > far * far) continue; if (++looks % 60 == 0) yield return null; var p = s.at + new Vector3(x, 0f, z); Vector3 top; bool stair; if (Built_(p, out top, out stair)) { var what = stair ? "stair" : "bridge"; if (!had.Contains(what) && !spots.ContainsKey(what)) spots[what] = top; continue; }
                        if (had.Contains("wood") || x * x + z * z > h.Herd.rules.radius * h.Herd.rules.radius) continue; RaycastHit hit; bool hot; if (!Physics.Raycast(p + Vector3.up * 40f, Vector3.down, out hit, 90f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.85f || Waters.Over(hit.point, out hot) > hit.point.y || Wilds.Grown(hit.point, hit.point, 0.9f, 1f)) continue;
                        int trunks = 0; for (int i = 0; i < 12; i++) { var o = hit.point + Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward * (i % 2 == 0 ? 3f : 5.5f); if (Wilds.Grown(o, o, 0.8f, 1f)) trunks++; } if (trunks > thick) { thick = trunks; spots["wood"] = hit.point; }
                    }
                    foreach (var one in spots) { yield return FightAt(h, one.Key, s.id, one.Value); had.Add(one.Key); if (h.Herd == null) break; }
                }
            }
            foreach (var what in new[] { "bridge", "stair", "wood" }) if (!had.Contains(what)) said.Add("LOOK huntplaces: no " + what + " lies in or beside a hunting ground of these two lands, so no fight was had on one");
        }

        /// <summary>One of the ground's own is set down there, five metres from them, and fought for up to a minute.</summary>
        IEnumerator FightAt(Hunts h, string what, string ground, Vector3 at)
        {
            string head = "huntplaces: a fight, " + what + " by " + ground; if (Life_(k) < 0.7f) yield return Until(() => Life_(k) > 0.7f, 240f); Quarry q = null; yield return Fighter(h, 60f, o => q = o); if (q == null) { said.Add("LOOK " + head + ": nothing that fights was there"); yield break; }
            yield return Put(at + Vector3.up * 0.2f, k.rig.follow.yaw); if (h.Herd == null || !q.Alive) { said.Add("LOOK " + head + ": the ground let go of it"); yield break; } int mask = FollowCamera.Solid & ~(1 << 2); RaycastHit hit; var spot = Vector3.zero; bool found = false; float lies = at.y;
            for (int i = 0; i < 24 && !found; i++) { var p = w.transform.position + Quaternion.Euler(0f, i * 15f, 0f) * Vector3.forward * (3.5f + q.beast.half); found = Physics.Raycast(p + Vector3.up * 2.5f, Vector3.down, out hit, 5f, mask, QueryTriggerInteraction.Ignore) && (what == "wood" || !(hit.collider is TerrainCollider)) && !Physics.CheckSphere(hit.point + Vector3.up * 1.2f, 0.6f, mask, QueryTriggerInteraction.Ignore); if (found) spot = hit.point; }
            if (!found) { said.Add("LOOK " + head + ": no room there for a " + q.breed.name); yield break; }
            var home = q.home; q.home = spot; q.goal = spot; q.beast.transform.SetPositionAndRotation(spot, Quaternion.LookRotation(Level_(w.transform.position - spot))); yield return BladeOut(); int blows = q.blows, felled = h.Felled, off = h.DrivenOff; float part = q.part, stood = 0f, hid = 0f, all = 0f, sank = 0f, yours = 0f, theirs = 0f; int seen = 0; bool shot = false; var stands = new Dictionary<string, float>(); Vector3 was = q.At; float next = 0f;
            StartCoroutine(ToTheEnd(h, q, 60f)); for (float end = Time.realtimeSinceStartup + 60f; q.Alive && h.Herd != null && h.DrivenOff == off && Time.realtimeSinceStartup < end;)
            {
                yield return null; if (q.beast == null) break; float dt = Time.deltaTime; all += dt; var you = w.transform.position; if (q.mode == Quarry.Mode.Chase && q.Edge(you) > h.Herd.rules.foeReach && (q.At - was).magnitude < 0.2f * dt) stood += dt; was = q.At; var eye = Camera.main.transform.position; var chest = you + Vector3.up * 1.2f; var before = Between_(eye, chest, mask, q); if (before != null) { hid += dt; string of = before.name; float n; stands.TryGetValue(of, out n); stands[of] = n + dt; }
                RaycastHit foot; if (what != "wood" && Physics.Raycast(q.At + Vector3.up * 2.5f, Vector3.down, out foot, 5f, mask, QueryTriggerInteraction.Ignore)) sank = Mathf.Max(sank, foot.point.y - q.At.y);
                if (all > next && Seen.Can) { next = all + 2f; yield return Seen.Of(w.figure.transform, v => yours += v); yield return Seen.Of(q.beast != null ? q.beast.transform : null, v => theirs += v); seen++; } if (!shot && all > 2.5f && q.Fights) { shot = true; Snap("huntplaces-" + what); }
            }
            Snap("huntplaces-" + what + "-end"); bool both = q.blows > blows && (!q.Alive || q.part < part);
            Say(both, head + " (" + q.breed.name + ", " + all.ToString("0") + " s): it struck " + (q.blows - blows) + " times and " + (q.Alive ? "was brought to " + q.part.ToString("0.00") : "fell") + (h.DrivenOff > off ? "; they were driven off" : "")); Say(sank < 0.35f, head + ": its feet stay on what it stands on, at the most " + sank.ToString("0.00") + " m under it"); Say(stood < 4f, head + ": it stood " + stood.ToString("0.0") + " s without a way to them");
            Say(hid < all * 0.15f, head + ": something solid stood between the eye and them for " + (all > 0f ? hid / all * 100f : 0f).ToString("0") + "% of it" + Most_(stands)); if (seen > 0) Say(yours / seen > 0.35f, head + ": on the average " + (yours / seen * 100f).ToString("0") + "% of them and " + (theirs / seen * 100f).ToString("0") + "% of it was to be seen, trunks, leaves and bushes counted");
            q.home = home; if (q.Alive && h.Herd != null) h.Herd.Calm(); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(1f);
        }

        /// <summary>What is solid between the eye and their chest: not they themselves, whose own body the line ends in, nor the beast they fight.</summary>
        static Collider Between_(Vector3 eye, Vector3 chest, int mask, Quarry q)
        {
            var way = chest - eye; foreach (var hit in Physics.RaycastAll(eye, way.normalized, way.magnitude, mask, QueryTriggerInteraction.Ignore)) if (!(hit.collider is CharacterController) && (q.beast == null || !hit.collider.transform.IsChildOf(q.beast.transform))) return hit.collider; return null;
        }
        static string Most_(Dictionary<string, float> stands) { string most = ""; float best = 0f; foreach (var s in stands) if (s.Value > best) { best = s.Value; most = s.Key; } return most.Length > 0 ? ", the most of it: " + most : ""; }

        // ------------------------------------------------------------ close, by night

        IEnumerator HuntNightRun()
        {
            if (!Throwaway("huntnight")) yield break; Hands_(); var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, "huntnight: no hunts in this build"); yield break; } Weather.Here.Hold("clear");
            foreach (var a in new[] { ("willowmere", "paddyCrab"), ("southernWilds", "ancientTusker"), ("ghostlightFens", "paleBride") })
            {
                k.clock.hour = 10f; var gate = Array.Find(k.places, q => q.region == a.Item1 && q.id == SaveKeeper.Arrival); if (gate == null) { said.Add("LOOK huntnight: no arrival in " + a.Item1); continue; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(a.Item1) != null && Land.Of(a.Item1).sites != null, 60f); var sites = Land.Of(a.Item1) != null ? Land.Of(a.Item1).sites : null; bool met = false;
                if (sites != null) foreach (var s in sites.sites)
                {
                    if (met || s.kind != "hunt" || Array.IndexOf((s.look ?? "").Split(','), a.Item2) < 0) continue; yield return Put(s.stand, s.yaw); Quarry q = null; yield return Until(() => { q = h.Herd == null ? null : h.Herd.all.Find(o => o.Alive && o.breed.id == a.Item2); return q != null; }, 90f); if (q == null) continue; met = true;
                    foreach (float hour in new[] { 10f, 23f })
                    {
                        // Held still for its picture: from in front and from the side, as near as one stands to strike it.
                        k.clock.hour = hour; yield return new WaitForSeconds(2f); if (!q.Alive) break; h.enabled = false; var on = q.beast.transform; float back = Mathf.Max(2.4f, Mathf.Max(q.beast.deep, q.beast.tall) * 1.2f); var mid = on.position + Vector3.up * (q.beast.hover + q.beast.tall * 0.5f); string name = "huntnight-" + a.Item2 + "-" + hour;
                        float share = 0f; if (Seen.Can) { var follow = k.rig.follow; follow.enabled = false; follow.transform.position = Clear(mid + on.forward * back + on.right * back * 0.5f + Vector3.up * 0.4f, mid, name); follow.transform.rotation = Quaternion.LookRotation(mid - follow.transform.position); yield return new WaitForSeconds(1f); yield return Seen.Of(on, v => share = v); yield return Shot(name); follow.enabled = true; }
                        yield return From(mid + on.right * back + Vector3.up * 0.3f, mid, name + "-side"); h.enabled = true; if (Seen.Can) Say(share > 0.3f, "huntnight: a " + q.breed.name + " at " + hour + " o'clock, " + back.ToString("0.0") + " m off: " + (share * 100f).ToString("0") + "% of it stands clear in the picture; how it looks is for whoever judges it");
                    }
                }
                if (!met) said.Add("LOOK huntnight: no " + a.Item2 + " was met in " + a.Item1 + " in a minute and a half at each ground it lives in");
            }
            k.clock.hour = 10f;
        }
    }
}
