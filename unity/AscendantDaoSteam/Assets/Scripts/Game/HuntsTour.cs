// Hunts in the packaged game, by key presses:
//
//   AscendantDao.exe -savecheck hunts -account <dir> -out <dir> [-shots]
//
// unity/out/handover/hunts/hunts-check.py makes the save (a young cultivator in the Foothills) and reads the file this writes.
// savecheck-hunts.txt: PASS or FAIL for each thing a hunter would notice, then the frame times beside a live ground.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class HuntsTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; Hunts h; string dir; bool shots; readonly List<string> said = new List<string>();

        static IEnumerator Tap(Key key, float after = 0.5f)
        {
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSeconds(0.08f);
            InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSeconds(after);
        }

        static IEnumerator Click(MouseButton b)
        {
            InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(b)); yield return new WaitForSeconds(0.06f);
            InputSystem.QueueStateEvent(Mouse.current, new MouseState()); yield return new WaitForSeconds(0.06f);
        }

        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "hunts-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }

        /// <summary>Where Put last stood them, when it could not stand them where it was asked; null when it could.</summary>
        string strayed;

        // The spot is tried up and down (ReturnNear): a point beside a beast on a slope is seldom at the beast's own height,
        // and a lone footing that cannot be stood on sends them back to where the game began.
        IEnumerator Put(Vector3 at, float yaw)
        {
            k.rig.ReturnNear(at, yaw); yield return null;
            yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; k.rig.follow.yaw = yaw; yield return new WaitForSeconds(0.6f);
            float off = Flat(w.transform.position - at).magnitude;
            strayed = off > 8f ? "FAIL the check could not stand them where it meant to: " + off.ToString("0") + " m from it, at " + w.transform.position.ToString("0") + " (" + k.rig.Landed + ")" : null;
        }

        static Vector3 Flat(Vector3 v) { v.y = 0f; return v; }
        static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        /// <summary>Somewhere near a place one can stand: the ground itself, a step to each side if it is taken.</summary>
        static Vector3 Beside(Vector3 at, Vector3 from, float far) { var d = Flat(from - at); if (d.sqrMagnitude < 1f) d = Vector3.forward; return at + d.normalized * far; }

        /// <summary>Walk up to one, on the feet, as a player does.</summary>
        IEnumerator Up(Quarry q, float gap, float seconds)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (q.Alive && q.Edge(w.transform.position) > gap && Time.realtimeSinceStartup < end) { w.steerTo = q.At; w.steerRun = q.Edge(w.transform.position) > 6f || q.mode == Quarry.Mode.Flee; yield return null; } // a runner is run after, as a player would
            w.steerTo = null; w.steerRun = false;
        }

        /// <summary>Strike until it lies still, going after it when it is out of reach. Says how long it took and how many presses.</summary>
        IEnumerator Fight(Quarry q, float seconds, int[] presses)
        {
            float end = Time.realtimeSinceStartup + seconds;
            while (q.Alive && h.Herd != null && Time.realtimeSinceStartup < end)
            {
                if (q.Edge(w.transform.position) > 1.6f) yield return Up(q, 1.2f, 4f);
                var d = Flat(q.At - w.transform.position); k.rig.follow.yaw = Yaw(d); yield return Click(MouseButton.Left); presses[0]++;
                yield return new WaitForSeconds(0.35f);
            }
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f);
            if (!k.Living) { Done(file, "FAIL the engine is not running: " + (k.Engine != null ? k.Engine.Failure : "none")); yield break; }
            yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f; h = Hunts.Here;
            if (h == null || !k.Engine.Hunts) { Done(file, "FAIL this build's engine does not know the hunts: applyhuntsengine.py was not run before it was packed"); yield break; }
            var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of("azureFoothills") != null, 90f);
            var land = Land.Of("azureFoothills"); var near = land != null && land.sites != null ? land.sites.Find("lowerTerraces") : null; var far = near != null ? land.sites.Find("moonshadowRidge") : null; var lair = near != null ? land.sites.Find("moonshadowRidgeKing") : null;
            if (near == null || far == null || lair == null) { Done(file, "FAIL the Foothills' hunting grounds are not in this build"); yield break; }
            Say(h.Herd == null, "no animals away from a ground");

            // The near ground: what lives there, from a fair way off and close to.
            yield return Put(near.stand, near.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Count >= h.Herd.rules.herd, 30f);
            int came = h.Herd != null ? h.Herd.all.Count : 0; Say(came == 4, "the Lower Terraces have their four: " + came + " (" + (h.Herd != null ? string.Join(", ", h.Herd.all.Select(q => q.breed.id)) : "asleep") + ")");
            if (h.Herd == null) { Done(file, null); yield break; }
            foreach (var q in h.Herd.all) { RaycastHit hit; bool on = Physics.Raycast(q.At + Vector3.up * 3f, Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2)) && Mathf.Abs(hit.point.y - q.At.y) < 0.5f; if (!on) said.Add("FAIL " + q.breed.id + " does not stand on the ground"); }
            yield return Shot("terraces"); yield return Frames("beside a live ground");

            var shy = h.Herd.all.Find(q => q.breed.shy); // the rabbit: it runs
            if (shy != null)
            {
                yield return Put(Beside(shy.At, w.transform.position, 12f), Yaw(shy.At - w.transform.position)); if (strayed != null) { Done(file, strayed); yield break; }
                bool ranOff = false; float end = Time.realtimeSinceStartup + 12f;
                while (Time.realtimeSinceStartup < end && !ranOff) { if (shy.beast == null) { ranOff = h.Herd != null; break; } w.steerTo = shy.At; w.steerRun = false; ranOff = shy.mode == Quarry.Mode.Flee; yield return null; }
                w.steerTo = null; Say(ranOff, shy.breed.name + " keeps its distance");
            }
            else said.Add("LOOK no shy one came this time");

            var prey = h.Herd.all.Where(q => q.Alive && !q.breed.shy).OrderBy(q => h.Herd.breeds.IndexOf(q.breed)).FirstOrDefault() ?? h.Herd.all.First(q => q.Alive);
            yield return Put(Beside(prey.At, w.transform.position, 14f), Yaw(prey.At - w.transform.position)); if (strayed != null) { Done(file, strayed); yield break; }
            if (h.Herd == null) { Done(file, "FAIL the ground went to sleep with them " + Flat(w.transform.position - near.at).magnitude.ToString("0") + " m from it"); yield break; }
            yield return Up(prey, 8.2f, 10f); yield return new WaitForSeconds(0.25f);
            bool told = h.Says; yield return Shot("prompt"); Say(told, "the foot of the screen says what it is: " + prey.breed.name + ", " + prey.breed.rank + ", " + prey.breed.strength);
            if (!w.Drawn) yield return Tap(Key.E, 1.6f); Say(w.Drawn, "the use key draws the sword beside an animal");
            yield return Until(() => prey.Fights || !prey.Alive, 6f); Say(prey.Fights || prey.breed.shy, prey.breed.name + " stands up to them");
            yield return Shot("fight"); var presses = new int[1]; float began = Time.realtimeSinceStartup; int felled = h.Felled; yield return Fight(prey, 150f, presses);
            Say(h.Felled > felled, prey.breed.name + " falls after " + presses[0] + " strikes and " + (Time.realtimeSinceStartup - began).ToString("0") + " s: " + h.LastGot); yield return Shot("fallen");

            // The heavy blow and an art, at whatever comes next.
            Say(h.Herd != null, "the ground stays awake while they stand in it, after the first is down");
            // A newborn cultivator comes out of a long first fight nearly spent; the next one would only drive them off. Stand back
            // at the edge of the ground and let the vitality come back, as a hunter would, before the heavy blow.
            System.Func<float> hp = () => { var v = k.Engine.View?["hunt"]?["hp"]; return v != null ? Hunts.F(v, "part") : 1f; };
            if (hp() < 0.6f) { float low = hp(), began2 = Time.realtimeSinceStartup; yield return Put(near.stand, near.yaw); yield return Until(() => hp() > 0.6f, 240f); said.Add("LOOK vitality " + low.ToString("0.00") + " after the first, " + hp().ToString("0.00") + " after " + (Time.realtimeSinceStartup - began2).ToString("0") + " s standing back"); }
            var next = h.Herd == null ? null : h.Herd.all.Where(q => q.Alive && !q.breed.shy).OrderBy(q => h.Herd.breeds.IndexOf(q.breed)).FirstOrDefault();
            if (next != null)
            {
                if (!w.Drawn) yield return Tap(Key.Q, 1.6f); yield return Up(next, 1.1f, 15f); float had = next.part; yield return Click(MouseButton.Right); yield return new WaitForSeconds(0.2f); yield return Shot("burst"); yield return new WaitForSeconds(1.4f);
                var wait = k.Engine.View?["hunt"]?["burst"]; Say(wait != null && Hunts.F(wait, "wait") > 0f, "the heavy blow is paid for and waits its time; it left " + next.breed.name + " at " + next.part.ToString("0.00") + " of " + had.ToString("0.00"));
                yield return Up(next, 1.1f, 8f); yield return Tap(Key.Digit1, 1f); var arts = k.Engine.View?["hunt"]?["arts"]; Say(arts != null && arts.Items.Any(a => Hunts.F(a, "wait") > 0f) || !next.Alive, "the art on the first key is cast, and waits"); yield return Shot("art");
                yield return Fight(next, 120f, presses);
            }

            // A step aside: gone by the time the blow comes down.
            var v0 = w.transform.position; yield return Tap(Key.Space, 0.75f); float moved = Flat(w.transform.position - v0).magnitude; Say(moved > 2.5f && moved < 6f, "a step aside goes " + moved.ToString("0.0") + " m"); Say(!w.frozen && w.steerTo == null, "and they have their own feet again");
            int before = h.Herd != null ? h.Herd.all.Count(q => q.Alive) : 0; yield return Until(() => h.Herd != null && h.Herd.all.Count(q => q.Alive) >= 4, 60f); Say(h.Herd != null && h.Herd.all.Count(q => q.Alive) == 4, "another comes in its place: " + before + " then " + (h.Herd != null ? h.Herd.all.Count(q => q.Alive) : 0));

            // Away from it, and it sleeps.
            yield return Put(gate.at, gate.facing); yield return Until(() => h.Herd == null || h.Herd.ground.id != "lowerTerraces", 10f); Say(h.Herd == null || h.Herd.ground.id != "lowerTerraces", "the ground sleeps when they have gone");

            // The king in its lair, and being driven off by it.
            yield return Put(far.stand, far.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 20f); // it comes while they are still far off, as for one who walks there
            yield return Put(lair.stand, lair.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 30f);
            var king = h.Herd != null ? h.Herd.all.Find(q => q.breed.king) : null; Say(king != null, "the king is in its lair"); yield return Shot("king");
            if (king != null)
            {
                Say(king.beast.tall > 1.8f, king.breed.name + " stands " + king.beast.tall.ToString("0.0") + " m high"); int off = h.DrivenOff; yield return Up(king, 1.2f, 10f); float end = Time.realtimeSinceStartup + 180f; bool struck = false;
                // With it on them there is no way out by air: the F key was a free escape from any fight.
                yield return Until(() => h.Threatened || h.DrivenOff > off, 8f); if (h.Threatened) { yield return Tap(Key.F, 0.4f); Say(!w.Flying, "with " + king.breed.name + " on them, the fly key does not lift them out of the fight"); if (w.Flying) w.Fly(); }
                while (h.DrivenOff == off && Time.realtimeSinceStartup < end) { if (king.Alive && king.Edge(w.transform.position) > 1.4f && !k.rig.Holding) yield return Up(king, 1f, 3f); if (!struck && king.mode == Quarry.Mode.Wind) { struck = true; yield return Shot("wind"); } yield return null; }
                Say(h.DrivenOff > off, king.breed.name + " drives them off"); yield return new WaitForSeconds(2.5f); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(1.5f);
                var d = Flat(w.transform.position - gate.at).magnitude; Say(d < 12f, "and they come to where they arrived: " + d.ToString("0.0") + " m from it"); Say(w.enabled && !w.frozen, "on their own feet"); yield return Shot("driven");
            }
            k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush(); Done(file, null);
        }

        IEnumerator Frames(string where)
        {
            var t = new List<float>(); float end = Time.realtimeSinceStartup + 6f; while (Time.realtimeSinceStartup < end) { t.Add(Time.unscaledDeltaTime * 1000f); yield return null; }
            t.Sort(); said.Add("TIME " + where + ": middle " + t[t.Count / 2].ToString("0.0") + " ms, 99th " + t[(int)(t.Count * 0.99f)].ToString("0.0") + " ms, longest " + t[t.Count - 1].ToString("0.0") + " ms");
        }

        void Done(string file, string instead) { if (instead != null) said.Add(instead); File.WriteAllLines(file, said); Debug.Log("[Hunts] " + string.Join("\n", said)); Application.Quit(); }
    }
}
