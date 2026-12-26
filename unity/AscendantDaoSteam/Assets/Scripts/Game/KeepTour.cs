// What closing the game in the middle of things leaves, in the packaged game. Each step is one start of the game on the same
// throwaway save (unity/out/handover/keep/keep-check.py runs them in turn and reads the save between them):
//
//   -savecheck keep -step fight -region <land>    into the terror's lair, a fight begun, and closed in the middle of it
//   -savecheck keep -step again -region <land>    opened again: they stand free where they were, it is whole; fought down, and closed at once
//   -savecheck keep -step after -region <land>    opened once more: it is gone for good
//   -savecheck keep -step leave -region <land>    set down in that land on their feet, and closed
//   -savecheck keep -step back  -region <land>    opened again: the same land and the same spot
//
// savecheck-<name>.txt: PASS, FAIL or LOOK for each thing, and NOTE for what the runner compares.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class KeepTour : MonoBehaviour
    {
        /// <summary>The fight is left once less than this is left of the terror.</summary>
        const float Left = 0.8f;
        SaveKeeper k; Walker w; Hunts h; string file, region; readonly List<string> said = new List<string>();

        readonly PageWatch pages = new PageWatch();
        static string N(float v, string f = "0.0") { return v.ToString(f, CultureInfo.InvariantCulture); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }
        static IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        static IEnumerator Tap(Key key, float after)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }
        static IEnumerator Click()
        {
            InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(MouseButton.Left)); yield return new WaitForSeconds(0.06f);
            InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSeconds(0.06f);
        }

        // Written as it goes: what was found stays if the rest never comes.
        void Note(string line) { said.Add(line); File.WriteAllText(file, string.Join("\n", said) + "\n"); }
        void Say(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); }

        /// <summary>Their vitality as the engine tells it at a lair, 0 to 1, or below 0 when it says nothing.</summary>
        float Vitality() { var v = k.Engine.View?["hunt"]?["hp"]; return v != null && v.IsObject ? Hunts.F(v, "part") : -1f; }
        Quarry Terror() { return h.Herd == null ? null : h.Herd.all.Find(q => q.breed.king && q.Alive && q.breed.id == "terror_" + region); }

        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f);
            w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f);
        }

        /// <summary>Whatever still has hold of them, in words; empty when they are their own.</summary>
        string Held()
        {
            var bad = ""; if (w.frozen) bad += " frozen;"; if (!w.enabled) bad += " no feet;"; if (k.rig.Holding) bad += " held for the ground;"; if (w.pose != null) bad += " in the pose " + w.pose + ";"; if (w.handsFull) bad += " hands full;";
            if (!k.rig.controls.World.enabled && !k.Hud.MenuOpen) bad += " the keys are off;"; if (!k.Living) bad += " the engine has stopped;"; return bad;
        }

        public IEnumerator Run(SaveKeeper keeper, string to)
        {
            k = keeper; w = k.rig.walker; file = to; region = Route.Arg("-region"); var step = Route.Arg("-step"); var opened = w.transform.position;
            // Read before anything here is written again: where the save itself says they were.
            var place = k.Session.Data != null ? k.Session.Data["steam"]?["place"] : null; bool spoken = place != null && place.IsObject && place["x"] != null && place["y"] != null && place["z"] != null;
            var kept = spoken ? new Vector3(-(float)place["x"].Number, (float)place["y"].Number, (float)place["z"].Number) : Vector3.zero;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f); if (!k.Living) { Note("FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); Application.Quit(); yield break; }
            k.Hud.CloseAll(); k.Engine.DismissAway(); yield return Until(() => Hunts.Here != null, 10f); h = Hunts.Here; StartCoroutine(pages.Run(k, Note));
            var gate = k.Spot(region ?? "", SaveKeeper.Arrival); if (gate == null || h == null) { Note("FAIL " + (h == null ? "no hunts in this build" : "no land called " + region + " in this build")); Application.Quit(); yield break; }

            if (step == "again" || step == "back")
            {
                Say(spoken, "the save says where they were"); float off = Vector3.Distance(opened, kept);
                Say(spoken && off < 3f && TileStreamer.HereId == region, "they stand where they were: " + N(off) + " m from it, in " + TileStreamer.HereId + " (" + k.rig.Landed + ")");
                var held = Held(); Say(held == "", "nothing holds them" + (held == "" ? "" : ":" + held)); var from = w.transform.position; w.steerTo = from + w.transform.forward * 3f; yield return new WaitForSeconds(2f); w.steerTo = null;
                if (Flat(w.transform.position - from).magnitude < 0.8f) { w.steerTo = from - w.transform.forward * 3f; yield return new WaitForSeconds(2f); w.steerTo = null; }
                Say(Flat(w.transform.position - from).magnitude > 0.8f, "and their feet carry them: " + N(Flat(w.transform.position - from).magnitude) + " m");
            }
            if (step == "back") { yield return Close(false); yield break; }
            if (step == "leave")
            {
                // A few steps from the arrival: a save that lost the spot and fell back to the arrival must not pass for one that kept it.
                yield return Put(gate.at + Quaternion.Euler(0, gate.facing, 0) * Vector3.forward * 7f, gate.facing + 90f); yield return Until(() => Land.Of(region) != null, 90f); yield return new WaitForSeconds(2f);
                float far = Flat(w.transform.position - gate.at).magnitude; if (far < 4f) Note("LOOK they stand only " + N(far) + " m from the arrival: a spot lost and a spot kept look nearly the same");
                Say(TileStreamer.HereId == region && Held() == "", "set down in " + TileStreamer.HereId + "; the engine counts them in " + (k.Engine.View?["map"]?["here"]?.AsString() ?? "nowhere")); yield return Close(true); yield break;
            }

            // To the lair, on their feet, from whichever side has room.
            if (step != "again") { yield return Put(gate.at, gate.facing); }
            yield return Until(() => Land.Of(region) != null && Land.Of(region).sites != null, 90f); var land = Land.Of(region); var den = land != null && land.sites != null ? land.sites.Find("terror_" + region) : null;
            if (den == null) { Note("FAIL the terror's lair is not in this build"); Application.Quit(); yield break; }
            if (step != "again") yield return Lair(den);

            if (step == "after")
            {
                yield return Until(() => h.Herd != null && h.Herd.ground.id == den.id, 30f); yield return new WaitForSeconds(20f);
                Say(h.Herd == null || !h.Herd.all.Exists(q => q.breed.king && q.breed.id == "terror_" + region), "it does not come back" + (h.Refused.Length > 0 ? ": " + h.Refused : "")); yield return Close(false); yield break;
            }

            yield return HuntsTour.Await(k, () => Terror() != null && Terror().mode != Quarry.Mode.Home, 120f); var terror = Terror();
            if (terror == null) { Say(false, "no terror at its lair in two minutes" + (h.Refused.Length > 0 ? ": " + h.Refused : "") + (h.Herd != null ? "; " + h.Herd.Sought : "")); yield return Close(false); yield break; }
            if (step == "again")
            {
                Say(h.DrivenOff == 0, "and nobody was driven off by the closing");
                // Its lair wants half their vitality again: they are let mend, away from it, as a player would.
                if (h.Refused.Length > 0) { Note("NOTE refused at first: " + h.Refused); yield return Until(() => h.Refused.Length == 0, 600f); if (h.Refused.Length > 0) { Say(false, "after ten minutes they still may not go in: " + h.Refused); yield return Close(false); yield break; } }
            }
            int off0 = h.DrivenOff, fell0 = h.Felled, presses = 0; float began = Time.realtimeSinceStartup; if (!w.Drawn) yield return Tap(Key.Q, 1.6f);
            float give = began + (step == "fight" ? 600f : 900f), low = 1f; bool first = step == "again";
            while (terror.Alive && h.DrivenOff == off0 && h.Herd != null && Time.realtimeSinceStartup < give)
            {
                float hp = Vitality(); if (hp >= 0f) low = hp; // as they are now: a wound mends, and one that has mended is not in the save
                // How much of it is left is the engine's word, and comes with the first blow that meets: until then the game only supposes it whole.
                if (first && terror.part < 1f) { first = false; Say(terror.part > Left, terror.breed.name + " is whole again: " + N(terror.part, "0.00") + " of it left after the first blow, where the last fight had it under " + N(Left, "0.00")); }
                // In the middle of it: both are hurt, and it is still on them.
                if (step == "fight" && terror.part < Left && low < 1f && terror.Fights) break;
                // It is hurt enough for this: no more blows, so that a weak one does not fall before it has struck.
                if (step == "fight" && terror.part < 0.5f) { w.steerTo = null; yield return null; continue; }
                if (terror.Edge(w.transform.position) > 1.6f) { w.steerTo = terror.At; w.steerRun = terror.Edge(w.transform.position) > 6f; yield return null; continue; }
                w.steerTo = null; w.steerRun = false; k.rig.follow.yaw = Yaw(Flat(terror.At - w.transform.position)); yield return Click(); presses++; yield return new WaitForSeconds(0.35f);
            }
            w.steerTo = null; w.steerRun = false; string so = presses + " strikes, " + N(Time.realtimeSinceStartup - began, "0") + " s";
            if (h.DrivenOff > off0) { Note("LOOK " + terror.breed.name + " drove them off (" + so + "): the step was not proved"); yield return Close(false); yield break; }
            if (step == "fight")
            {
                bool middle = terror.Alive && terror.Fights && terror.part < Left && low < 1f; Say(middle, "in the middle of the fight with " + terror.breed.name + ": it stands at " + N(terror.part, "0.00") + ", they at " + N(low, "0.000") + " (" + so + ")");
                Note("NOTE left at " + SaveCheck.At(w.transform.position)); yield return Close(true); yield break;
            }
            Say(!terror.Alive && h.Felled == fell0 + 1, terror.breed.name + " falls: " + h.LastGot + " (" + so + ")"); yield return Close(true);
        }

        IEnumerator Lair(Sites.Site den)
        {
            var fwd = Quaternion.Euler(0, den.yaw, 0) * Vector3.forward;
            foreach (var off in new[] { -fwd, fwd, Quaternion.Euler(0, 90f, 0) * fwd, Quaternion.Euler(0, -90f, 0) * fwd })
            { yield return Put(den.stand + off * 14f, Yaw(-off)); float d = Flat(w.transform.position - den.stand).magnitude; if (d > 6f && d < 19.5f) break; }
        }

        /// <summary>Closed as a player closes it: the game writes its own last save on the way out. `now`: in the same moment, with nothing waited for.</summary>
        IEnumerator Close(bool now) { if (!now) yield return new WaitForSeconds(1.5f); if (pages.Clean != null) Note(pages.Clean); Note("NOTE closed"); Application.Quit(); }
    }
}
