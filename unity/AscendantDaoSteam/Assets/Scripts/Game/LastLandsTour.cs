// What was added to the Fens, the Battlefield, Cloudpiercer and the Wilds in the first building round, in the packaged game:
//
//   AscendantDao.exe -savecheck lastlands -account <dir> -out <dir> [-only clouds,lamps] [-shots]
//
// savecheck-lastlands.txt: PASS or FAIL a line, TIME for frames with and without a thing. Each thing has a part in a file of its own
// (LastLandsTour.<Thing>.cs), so that one can be left out: a part that is not there is not asked for.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; float middle; readonly List<string> said = new List<string>();
        sealed class Part { public string name; public Func<IEnumerator> run; }
        readonly List<Part> parts = new List<Part>();

        partial void Clouds(); partial void Summit(); partial void Lamps(); partial void Pool(); partial void Wood(); partial void Beasts(); partial void Book(); partial void Lantern(); partial void Flocks(); partial void Swords();
        /// <summary>Parts that come with a thing of their own: each puts itself in here as the game starts, so any of them can be left out without a word here.</summary>
        static readonly SortedDictionary<string, Func<LastLandsTour, IEnumerator>> More = new SortedDictionary<string, Func<LastLandsTour, IEnumerator>>(StringComparer.Ordinal);
        void Add(string name, Func<IEnumerator> run) { parts.Add(new Part { name = name, run = run }); }

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "lastlands-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        IEnumerator Put(Vector3 at, float yaw) { k.rig.ReturnNear(at, yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return Until(() => w.world == null || w.world.ReadyRound(at, 120f), 60f); yield return new WaitForSeconds(1.5f); }
        /// <summary>A picture from a place of its own, east and north as the map says them, looking at another. Whoever plays stays where they are.</summary>
        IEnumerator From(Vector3 eye, Vector3 to, string what)
        {
            if (!shots) yield break; eye = Clear(eye, to, what); var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); yield return new WaitForSeconds(3f); yield return Shot(what); follow.enabled = true; yield return null;
        }
        /// <summary>The place asked for, or the nearest about it and above from where nothing solid and no crown stands before what is to be seen.</summary>
        Vector3 Clear(Vector3 eye, Vector3 to, string what)
        {
            for (int i = 0; i < 31; i++)
            {
                var p = i == 0 ? eye : eye + Quaternion.Euler(0f, i * 60f, 0f) * Vector3.forward * (2f + 2f * ((i - 1) / 6)) + Vector3.up * (1f + 3f * ((i - 1) / 6)); var way = to - p; float far = way.magnitude; way /= Mathf.Max(0.01f, far);
                int mask = FollowCamera.Solid & ~(1 << 2); // no people, and not the cultivator: some pictures begin at their own eyes
                if (Array.Exists(Physics.OverlapSphere(p, 0.4f, mask, QueryTriggerInteraction.Ignore), c => !(c is CharacterController)) || Array.Exists(Physics.RaycastAll(p, way, Mathf.Max(0.1f, far - 5f), mask, QueryTriggerInteraction.Ignore), h => !(h.collider is CharacterController))) continue;
                bool leaves = false; foreach (var l in Land.All) if (l != null && l.wilds != null) for (float d = 0f; d < Mathf.Min(24f, far - 5f) && !leaves; d += 1.5f) leaves = l.wilds.InCrown(p + way * d);
                if (!leaves) return p;
            }
            said.Add("LOOK " + what + ": no clear place was found for the picture"); return eye;
        }

        static Vector3 EN(float east, float up, float north) { return new Vector3(-east, up, -north); }
        IEnumerator Frames() { var ms = new List<float>(); float end = Time.realtimeSinceStartup + 5f; while (Time.realtimeSinceStartup < end) { yield return null; ms.Add(Time.unscaledDeltaTime * 1000f); } ms.Sort(); middle = ms[ms.Count / 2]; }
        /// <summary>With, without, and with again: the machine's own drift shows in the third. The camera stays at `eye`, looking `to` the thing, for all three.</summary>
        IEnumerator Cost(string what, Action<bool> without, Vector3 eye, Vector3 to)
        {
            var follow = k.rig.follow; follow.enabled = false; follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(to - eye)); yield return new WaitForSeconds(3f);
            int sync = QualitySettings.vSyncCount, cap = Application.targetFrameRate; QualitySettings.vSyncCount = 0; Application.targetFrameRate = -1; yield return new WaitForSeconds(1f);
            yield return Frames(); float a = middle; without(true); yield return new WaitForSeconds(1.5f); yield return Frames(); float b = middle; without(false); yield return new WaitForSeconds(1.5f); yield return Frames();
            said.Add("TIME " + what + ": middle frame " + a.ToString("0.00") + " ms with, " + b.ToString("0.00") + " ms without, " + middle.ToString("0.00") + " ms with again"); QualitySettings.vSyncCount = sync; Application.targetFrameRate = cap; follow.enabled = true; yield return null;
        }

        /// <summary>Whether the save counts them in this land: who only stands there has not made the journey, and may search and hunt nothing.</summary>
        bool Counted(string land, string what)
        {
            var here = k.Engine.View?["map"]?["here"]?.AsString(); if (here == land) return true;
            said.Add("LOOK " + what + ": the save counts them in " + (here ?? "no land") + ", not in " + land + ", so nothing was tried there"); return false;
        }

        /// <summary>Between two parts: the sword put away, no page left open, and up out of a mine. The last part's end stays as it is, for a start after it (below-again).</summary>
        IEnumerator Afresh(string before)
        {
            k.Hud.CloseAll();
            if (w.Drawn)
            {
                // With it in the hand no bell and no jar asks, and no qi comes.
                yield return Until(() => !w.figure.Busy, 5f); if (w.Drawn) w.ToggleSword(); yield return Until(() => !w.Drawn && !w.figure.Busy, 5f); if (w.Drawn) Say(false, "the part before, " + before + ", left them with the sword drawn, and it could not be put away"); else said.Add("LOOK the part before, " + before + ", left them with the sword drawn; it was put away");
            }
            var u = Underground.Now; if (u == null) yield break;
            yield return Put(u.Mouth, u.MouthFacing); yield return Until(() => Underground.Now == null, 5f); if (Underground.Now != null) Say(false, "the part before left them down in a mine, and they did not come up");
        }

        /// <summary>A part, held: whatever breaks in it is a FAIL and the end of that part, and the check goes on and closes the game. Before, the game stayed open for ever (30 December, two hours).</summary>
        IEnumerator Held(IEnumerator part, string name)
        {
            var stack = new Stack<IEnumerator>(); stack.Push(part);
            while (stack.Count > 0)
            {
                bool more; try { more = stack.Peek().MoveNext(); } catch (Exception e) { Debug.LogException(e); Say(false, name + " broke off: " + e.GetType().Name + ": " + e.Message + " " + (e.StackTrace ?? "").Split('\n')[0].Trim()); yield break; }
                if (!more) { stack.Pop(); continue; } var inner = stack.Peek().Current as IEnumerator; if (inner != null && !(inner is CustomYieldInstruction)) stack.Push(inner); else yield return stack.Peek().Current;
            }
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            yield return Until(() => k.Living && !k.rig.Holding, 120f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false;
            Clouds(); Summit(); Lamps(); Pool(); Wood(); Beasts(); Book(); Lantern(); Flocks(); Swords();
            foreach (var m in More) { var one = m.Value; Add(m.Key, () => one(this)); }
            // Below makes a real journey by the map, after which the save counts them in another land; and it leaves a save for below-again. So these two go last.
            foreach (string late in new[] { "below", "below-again" }) { var p = parts.Find(q => q.name == late); if (p != null) { parts.Remove(p); parts.Add(p); } }
            var only = Route.Arg("-only"); var wanted = only != null ? Route.Names("-only") : null; int ran = 0; string before = "";
            if (wanted != null) foreach (var n in wanted) if (!parts.Exists(p => p.name == n)) Say(false, "no part is called " + n + "; there are " + string.Join(", ", parts.ConvertAll(p => p.name)));
            foreach (var p in parts) if (wanted == null || Array.IndexOf(wanted, p.name) >= 0) { if (ran > 0) yield return Afresh(before); ran++; before = p.name; said.Add("PART " + p.name); yield return StartCoroutine(Held(p.run(), p.name)); if (Weather.Here != null) Weather.Here.Let(); File.WriteAllText(file + ".sofar", string.Join("\n", said) + "\n"); }
            if (ran == 0) Say(false, "no part ran: " + (only ?? "there is none"));
            File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0);
        }
    }
}
