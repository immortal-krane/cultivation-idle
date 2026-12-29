// The game started without its shared files: no save, no screen of words, no engine, and it can still be walked in (commit 59ad7f27: calling the mount there
// asked the missing screen to say so).
//
//   AscendantDao.exe -savecheck noshared -shared <a folder that is not there> -out <dir>
//
// savecheck-noshared.txt: PASS, FAIL or LOOK a line; exit 1 on a FAIL. Under a minute. No account is opened or written.
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class NoSharedTour : MonoBehaviour
    {
        static readonly List<string> thrown = new List<string>();

        /// <summary>Listened for from before the scene, so that what is thrown at the start is counted too.</summary>
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Listen() { if (Route.Arg("-savecheck") == "noshared") Application.logMessageReceived += Heard; }
        static void Heard(string words, string trace, LogType type) { if (type == LogType.Exception || type == LogType.Error && words.Contains("Exception")) thrown.Add(words + " " + trace.Split('\n')[0]); }

        readonly List<string> said = new List<string>(); int counted;
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        /// <summary>What has been thrown since the last asking.</summary>
        void Nothing(string what) { Say(thrown.Count == counted, "noshared: " + what + " throws nothing" + (thrown.Count == counted ? "" : ": " + (thrown.Count - counted) + " thrown, the first " + thrown[counted])); counted = thrown.Count; }
        static IEnumerator Tap(Key key) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSecondsRealtime(0.1f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSecondsRealtime(1.5f); }
        static IEnumerator Until(System.Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }

        void Done(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }

        public IEnumerator Run(SaveKeeper k, string file)
        {
            var shared = Route.Arg("-shared"); if (shared == null || Directory.Exists(shared)) { Say(false, "noshared: it has to be started with -shared and a folder that is not there"); Done(file); yield break; }
            if (k == null) { Say(false, "noshared: no save keeper in this scene"); Done(file); yield break; }
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>();
            var w = k.rig.walker; if (k.rig.follow != null) k.rig.follow.handsOff = true;
            yield return Until(() => !k.rig.Holding && w.enabled, 90f); yield return new WaitForSecondsRealtime(3f);
            Say(!k.enabled && k.Session == null && k.Engine == null && k.Hud == null, "noshared: the save keeper is off: " + (k.enabled ? "it is on" : k.Session != null ? "a save is open" : k.Engine != null ? "an engine runs" : k.Hud != null ? "there is a screen of words" : "no save, no screen, no engine"));
            Nothing("starting");
            var from = w.transform.position; w.steerTo = from + w.transform.forward * 4f; yield return new WaitForSecondsRealtime(3f); w.steerTo = null; var went = w.transform.position - from; went.y = 0f;
            Say(!k.rig.Holding && went.magnitude > 1f, "noshared: the cultivator can walk (" + went.magnitude.ToString("0.0") + " m in three seconds)"); Nothing("walking");
            if (Walker.Plain) said.Add("LOOK noshared: run without -plainmoves; with it the mount says nothing, which is what this is about");
            var m = k.rig.mount;
            if (m == null) said.Add("LOOK noshared: there is no mount in this scene, so calling it was not tried");
            else
            {
                if (w.riding != null) w.riding.Leave();
                // Far enough off that it has to be called, which is what is said on the screen that is not there.
                m.transform.position = w.transform.position - w.transform.forward * 14f; yield return null;
                bool up = k.rig.ToggleMount(); string note = k.rig.note;
                if (up || note != "called the mount" && !note.StartsWith("cannot ride here")) said.Add("LOOK noshared: asking for the mount said nothing to the player (\"" + note + "\"), so the fault was not reached");
                Nothing("calling the mount (" + note + ")");
                yield return Until(() => !m.Coming, 30f); if (Vector3.Distance(m.transform.position, w.transform.position) > 4f) { m.transform.position = w.transform.position - w.transform.forward * 2.5f; yield return null; }
                yield return Tap(Key.E); bool rode = w.riding != null; Nothing("the use key by the mount (" + (rode ? "they mounted" : "not mounted: " + k.rig.note) + ")");
                if (!rode) said.Add("LOOK noshared: riding was not seen: " + k.rig.note);
                if (w.riding != null) { w.steerTo = w.transform.position + w.transform.forward * 4f; yield return new WaitForSecondsRealtime(1.5f); w.steerTo = null; w.riding.Leave(); Nothing("riding and getting off"); }
                yield return new WaitForSecondsRealtime(1f);
            }
            bool drawn = w.Drawn; yield return Tap(Key.Q); bool moved = w.Drawn != drawn; if (moved) yield return Tap(Key.Q); Nothing("the sword key" + (moved ? "" : " (the sword did not move)"));
            yield return Tap(Key.F); bool flew = w.Flying; if (flew) { yield return Tap(Key.F); yield return Until(() => !w.Flying, 30f); } Nothing("the fly key" + (flew ? " (up and down again)" : " (they did not fly)"));
            Done(file);
        }
    }
}
