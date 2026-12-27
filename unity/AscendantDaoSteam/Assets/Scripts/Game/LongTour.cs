// Two hours of play without closing the game, and whether it grows heavier or slower, in the packaged game:
//
//   AscendantDao.exe -savecheck long [-minutes 120] -account <dir> -out <dir>
//
// Round after round through every land: arrive, run, fly, open the map and the menu, go down into the nearest cave. At the end of each
// stay it is written down what the game holds and how long a picture takes. The first round loads what is kept for good, so the
// same land is held against itself from the second round on: what goes on growing there is never let go.
// savecheck-long.txt: MINUTE each minute, STAY for each land, PASS or FAIL at the end. In quiet, and with nothing else open.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class LongTour : MonoBehaviour
    {
        /// <summary>
        /// What is called a leak: the middle land holding so many megabytes more for every hour between its second stay and its last.
        /// One land alone that has grown by OneGrown is named, not failed. Under Between hours the two stays are too near to judge by.
        /// </summary>
        const float MostAnHour = 100f, OneGrown = 200f, Between = 0.4f, MostSlower = 1.2f;
        sealed class Stay { public string land; public int round; public float held, managed, picture, hour; public long things; }

        SaveKeeper k; Walker w; string file; readonly List<string> said = new List<string>(); readonly List<Stay> stays = new List<Stay>(); readonly List<float> pictures = new List<float>(60000);
        ProfilerRecorder memory, managed, things; float began, nextMinute; int thrown, caves, noCave; string firstThrown = ""; bool timing;

        static string N(float v, string f = "0.0") { return v.ToString(f, CultureInfo.InvariantCulture); }
        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static void Hold(params Key[] keys) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(keys)); }
        static IEnumerator Tap(Key key, float after) { Hold(key); yield return new WaitForSecondsRealtime(0.1f); Hold(); yield return new WaitForSecondsRealtime(after); }
        static IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        // Written as it goes: two hours are not lost if the last minute is.
        void Note(string line) { said.Add(line); File.AppendAllText(file, line + "\n"); }
        void Say(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); }
        void Heard(string text, string stack, LogType type) { if (type != LogType.Exception && type != LogType.Assert) return; thrown++; if (firstThrown == "") firstThrown = text.Split('\n')[0]; }
        static float MB(ProfilerRecorder r) { return r.Valid ? r.LastValue / 1048576f : -1f; }

        void Update()
        {
            if (k == null) return; if (timing) pictures.Add(Time.unscaledDeltaTime * 1000f);
            if (Time.realtimeSinceStartup < nextMinute) return; nextMinute += 60f;
            Note("MINUTE " + N((Time.realtimeSinceStartup - began) / 60f, "0") + ": holds " + N(MB(memory), "0") + " MB, of it managed " + N(MB(managed), "0") + ", things " + (things.Valid ? things.LastValue : -1) + ", in " + TileStreamer.HereId + (Underground.Now != null ? ", below" : ""));
        }

        public IEnumerator Run(SaveKeeper keeper, string to)
        {
            w = keeper.rig.walker; file = to; File.WriteAllText(file, ""); float minutes; if (!float.TryParse(Route.Arg("-minutes"), NumberStyles.Float, CultureInfo.InvariantCulture, out minutes)) minutes = 120f;
            QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            yield return Until(() => keeper.Living && !keeper.rig.Holding, 120f); if (!keeper.Living) { Note("FAIL the engine is not running: " + (keeper.Engine != null ? keeper.Engine.Failure : "none")); Application.Quit(); yield break; }
            keeper.Hud.CloseAll(); keeper.Engine.DismissAway(); Application.logMessageReceived += Heard;
            memory = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "System Used Memory"); managed = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "GC Used Memory"); things = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "Object Count");
            began = nextMinute = Time.realtimeSinceStartup; k = keeper; float end = began + minutes * 60f;

            // The way round, always to the nearest not yet seen: the same in every round.
            var left = k.places.Where(p => p.id == SaveKeeper.Arrival).ToList(); var way = new List<NamedPlace>(); var at = w.transform.position;
            while (left.Count > 0) { var next = left.OrderBy(p => Flat(p.at - at).sqrMagnitude).First(); left.Remove(next); way.Add(next); at = next.at; }
            int round = 0; for (; Time.realtimeSinceStartup < end; round++) foreach (var land in way) { if (Time.realtimeSinceStartup >= end) break; yield return Live(land, round + 1); }
            Judge(); Note("end"); Application.Quit();
        }

        IEnumerator Live(NamedPlace land, int round)
        {
            if (w.Flying) w.Fly(); w.steerTo = null; w.steerRun = false; k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = land.at, facing = land.facing } }); yield return null; yield return Until(() => !k.rig.Holding, 120f);
            if (k.rig.Holding) { Say(false, "round " + round + ", " + land.region + ": they could not be set down in two minutes"); yield break; }
            w.enabled = true; k.Hud.CloseAll(); yield return Until(() => Land.Of(land.region) != null && !k.rig.streamer.Busy, 60f);

            // On foot, then in the air, round the town.
            yield return Round(land.at, 60f, 18f, false); w.Fly(); if (w.Flying) { Hold(Key.Space); yield return new WaitForSeconds(5f); Hold(); yield return Round(land.at, 320f, 30f, true); } else Note("LOOK round " + round + ", " + land.region + ": they did not rise");
            yield return Tap(Key.M, 4f); k.Hud.CloseAll(); yield return Tap(Key.Escape, 0.5f); yield return Tap(Key.Tab, 3f); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f);

            if (!Route.Flag("-noliving")) { yield return House(land); yield return Talk(land); yield return Fight(land); }

            // Down into the nearest cave there is, and out by itself: the next land takes them from wherever they are.
            Underground cave = null; foreach (var u in Underground.All) if (cave == null || Flat(u.transform.position - w.transform.position).sqrMagnitude < Flat(cave.transform.position - w.transform.position).sqrMagnitude) cave = u;
            if (cave != null)
            {
                if (w.Flying) w.Fly(); k.rig.ReturnNear(cave.Mouth, cave.MouthFacing + 180f); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield return Until(() => cave == null || cave.Loaded, 15f);
                if (cave != null) { w.steerTo = cave.transform.TransformPoint(new Vector3(0, 0, -9f)); yield return Until(() => Underground.Now != null, 15f); w.steerTo = null; }
                if (Underground.Now != null) { caves++; yield return new WaitForSecondsRealtime(8f); } else noCave++;
            }

            // Back at the town, everything come in, ten seconds to read by.
            k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = land.at, facing = land.facing } }); yield return null; yield return Until(() => !k.rig.Holding, 120f); w.enabled = true; yield return Until(() => !k.rig.streamer.Busy, 60f); yield return new WaitForSecondsRealtime(4f);
            pictures.Clear(); timing = true; yield return new WaitForSecondsRealtime(10f); timing = false; pictures.Sort();
            var s = new Stay { land = land.region, round = round, hour = (Time.realtimeSinceStartup - began) / 3600f, held = MB(memory), managed = MB(managed), things = things.Valid ? things.LastValue : -1, picture = pictures.Count > 0 ? pictures[pictures.Count / 2] : 0f }; stays.Add(s);
            Note("STAY round " + round + ", " + s.land + ": holds " + N(s.held, "0") + " MB, managed " + N(s.managed, "0") + ", things " + s.things + ", a picture " + N(s.picture, "0.00") + " ms");
        }

        int houses, noHouse, talks, fights, noFight;
        IEnumerator Set(Vector3 at, float yaw) { if (w.Flying) w.Fly(); k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSecondsRealtime(0.5f); }

        /// <summary>Into the nearest house, five seconds there, and out.</summary>
        IEnumerator House(NamedPlace land)
        {
            Doorway d = null; foreach (var o in Doorway.All) if (!o.joined && (d == null || Flat(o.DoorAt - land.at).sqrMagnitude < Flat(d.DoorAt - land.at).sqrMagnitude)) d = o; if (d == null) { noHouse++; yield break; }
            yield return Set(d.DoorAt + d.Outward * 2.5f, Quaternion.LookRotation(-d.Outward).eulerAngles.y); yield return Until(() => d == null || d.Ready, 15f); if (d == null || !d.Ready) { noHouse++; yield break; }
            w.steerTo = d.DoorAt - d.Outward * 2.2f; yield return Until(() => d == null || d.Occupied, 8f); w.steerTo = null; if (d == null || !d.Occupied) { noHouse++; yield break; } houses++; yield return new WaitForSecondsRealtime(5f); if (d != null) { w.steerTo = d.DoorAt + d.Outward * 3f; yield return new WaitForSecondsRealtime(4f); w.steerTo = null; }
        }

        /// <summary>A word with whoever of the town has time for one.</summary>
        IEnumerator Talk(NamedPlace land)
        {
            var l = Land.Of(land.region); var crowd = l != null ? l.crowd : null; if (crowd == null) yield break; int by = -1; for (int i = 0; i < crowd.people.Length; i++) if (crowd.Free(i) && (by < 0 || Flat(crowd.Where(i) - land.at).sqrMagnitude < Flat(crowd.Where(by) - land.at).sqrMagnitude)) by = i; if (by < 0) yield break;
            float yaw = crowd.people[by].yaw; yield return Set(crowd.Where(by) + Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * 1.5f, yaw + 180f); yield return new WaitForSecondsRealtime(1f); if (Folk.Here == null || !Folk.Here.Near_.StartsWith("towns|")) yield break;
            yield return Tap(Key.E, 4f); talks++; k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f);
        }

        /// <summary>Twenty seconds at the nearest hunting ground, sword in hand.</summary>
        IEnumerator Fight(NamedPlace land)
        {
            var l = Land.Of(land.region); if (l == null || l.sites == null) yield break; Sites.Site s = null; foreach (var o in l.sites.sites) if (o.kind == "hunt" && (s == null || Flat(o.stand - land.at).sqrMagnitude < Flat(s.stand - land.at).sqrMagnitude)) s = o; if (s == null) yield break;
            yield return Set(s.stand, s.yaw); var h = Hunts.Here; yield return Until(() => h.Herd != null && h.Herd.all.Count > 0 || h.Refused.Length > 0, 20f); if (h.Herd == null || h.Herd.all.Count == 0 || h.Refused.Length > 0) { noFight++; yield break; }
            if (!w.Drawn) w.ToggleSword(); fights++; float end = Time.realtimeSinceStartup + 20f, next = 0f;
            while (Time.realtimeSinceStartup < end && h.Herd != null && !k.rig.Holding) { var q = h.Herd.Nearest(w.transform.position, 60f); if (q == null) break; w.steerTo = q.Edge(w.transform.position) > 1.3f ? q.At : (Vector3?)null; w.steerRun = true; if (Time.time > next) { next = Time.time + 0.45f; Hunts.Strike(); } yield return null; }
            w.steerTo = null; w.steerRun = false; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; if (w.Drawn) w.ToggleSword();
        }

        /// <summary>Round a place for so long, on their feet or in the air.</summary>
        IEnumerator Round(Vector3 middle, float far, float seconds, bool aloft)
        {
            float end = Time.realtimeSinceStartup + seconds, a = 0f; w.steerRun = true;
            while (Time.realtimeSinceStartup < end)
            {
                var to = middle + Quaternion.Euler(0, a, 0) * Vector3.forward * far; to.y = w.transform.position.y; if (Flat(to - w.transform.position).magnitude < far * 0.3f) a += 40f;
                w.steerTo = to; var d = Flat(to - w.transform.position); if (d.sqrMagnitude > 1f) k.rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; if (!aloft) a += 12f * Time.unscaledDeltaTime; yield return null;
            }
            w.steerTo = null; w.steerRun = false;
        }

        void Judge()
        {
            var grown = new List<KeyValuePair<string, float>>(); var slower = new List<KeyValuePair<string, float>>(); var anHour = new List<float>(); int rounds = 0; float hours = 99f;
            foreach (var g in stays.Where(s => s.round >= 2).GroupBy(s => s.land)) { var first = g.First(); var last = g.Last(); if (first == last || last.hour - first.hour < Between) continue; hours = Mathf.Min(hours, last.hour - first.hour); anHour.Add((last.held - first.held) / (last.hour - first.hour)); rounds = Mathf.Max(rounds, last.round); grown.Add(new KeyValuePair<string, float>(g.Key, last.held - first.held)); slower.Add(new KeyValuePair<string, float>(g.Key, first.picture > 0f ? last.picture / first.picture : 1f)); }
            if (memory.Valid == false) Say(false, "this build does not say how much memory it holds");
            if (grown.Count == 0) Say(false, "too short to judge: no land was seen in a second round and again " + N(Between * 60f, "0") + " minutes later");
            else
            {
                grown.Sort((a, b) => a.Value.CompareTo(b.Value)); slower.Sort((a, b) => a.Value.CompareTo(b.Value)); anHour.Sort(); float rate = anHour[anHour.Count / 2]; var s = slower[slower.Count / 2];
                Say(rate <= MostAnHour, "from the second round to the last (" + rounds + "), " + grown.Count + " lands, " + N(hours * 60f, "0") + " minutes and more apart: the middle one holds " + N(rate, "+0;-0;0") + " MB more an hour");
                foreach (var one in grown) if (one.Value > OneGrown) Note("LOOK " + one.Key + " alone holds " + N(one.Value, "+0;-0;0") + " MB more than in its second stay");
                Say(s.Value < MostSlower, "a picture takes " + N(s.Value, "0.00") + " times as long in the middle one, in the worst " + slower[slower.Count - 1].Key + " " + N(slower[slower.Count - 1].Value, "0.00") + " times");
            }
            Note("NOTE " + stays.Count + " stays; " + caves + " times below, " + noCave + " times the cave's mouth was not reached; " + houses + " times in a house, " + noHouse + " times not; " + talks + " words had; " + fights + " times at a hunting ground, " + noFight + " times it was shut to them");
            Say(thrown == 0, "nothing was thrown" + (thrown == 0 ? "" : ": " + thrown + ", first " + firstThrown));
        }

        void OnDestroy() { Application.logMessageReceived -= Heard; memory.Dispose(); managed.Dispose(); things.Dispose(); }
    }
}
