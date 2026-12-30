// Three faults that no other check would notice, in the packaged game:
//
//   AscendantDao.exe -savecheck faults -account <dir> -out <dir> [-shots]
//
// unity/out/handover/hunts/faults-check.py makes the save (a young cultivator with no qi). savecheck-faults.txt: PASS or FAIL for
// each: a flyer lands on a pier's planks and never on open sea, a journey never ends on the sea's bed, a burst without qi is refused at once.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed class FaultTour : MonoBehaviour
    {
        SaveKeeper k; Walker w; string dir; bool shots; readonly List<string> said = new List<string>();

        void Say(bool good, string what) { said.Add((good ? "PASS " : "FAIL ") + what); }
        IEnumerator Until(Func<bool> so, float seconds) { float end = Time.realtimeSinceStartup + seconds; while (!so() && Time.realtimeSinceStartup < end) yield return null; }
        IEnumerator Shot(string what) { if (!shots) yield break; ScreenCapture.CaptureScreenshot(Path.Combine(dir, "faults-" + what + ".png")); yield return new WaitForSeconds(0.5f); }
        IEnumerator Put(Vector3 at) { k.rig.ReturnNear(at, 0f); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return Until(() => w.world.ReadyRound(at, 120f), 60f); yield return new WaitForSeconds(1f); }
        void Done(string file) { File.WriteAllText(file, string.Join("\n", said) + "\n"); Application.Quit(said.Exists(s => s.StartsWith("FAIL")) ? 1 : 0); }

        static bool Top(Vector3 p, out Vector3 top)
        {
            RaycastHit hit; bool got = Physics.Raycast(new Vector3(p.x, 200f, p.z), Vector3.down, out hit, 400f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); top = hit.point; return got;
        }

        IEnumerator Down(Vector3 from)
        {
            w.enabled = true; w.Teleport(from, 0f); w.Fly(); yield return new WaitForSeconds(0.4f); w.Fly(); // the fly key again: come down
            yield return Until(() => !w.Flying || !w.Landing, 20f); yield return new WaitForSeconds(0.6f);
        }

        public IEnumerator Run(SaveKeeper keeper, string file)
        {
            k = keeper; w = k.rig.walker; dir = Path.GetDirectoryName(file); shots = Array.IndexOf(Environment.GetCommandLineArgs(), "-shots") >= 0;
            InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus;
            if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); if (Mouse.current == null) InputSystem.AddDevice<Mouse>();
            yield return Until(() => k.Living && !k.rig.Holding, 120f); yield return new WaitForSeconds(1.5f); k.Hud.CloseAll(); k.Engine.DismissAway(); k.clock.running = false; k.clock.hour = 10f;

            // A burst without qi, before the qi can come back.
            var h = Hunts.Here; var gate = Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival);
            k.rig.ReturnNear(gate.at, gate.facing); yield return null; yield return Until(() => !k.rig.Holding && Land.Of("azureFoothills") != null, 90f);
            var near = Land.Of("azureFoothills").sites.Find("lowerTerraces"); k.rig.ReturnNear(near.stand, near.yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true;
            yield return Until(() => h.Herd != null && k.Engine.View?["hunt"]?["burst"] != null, 40f); yield return new WaitForSeconds(1f);
            // Well clear of the herd while it is spent: this one is too weak to stand among wolves for two minutes, and once driven off there is no hunt to ask about.
            var herdAt = near.at; var clear = (near.stand - herdAt); clear.y = 0f; if (clear.sqrMagnitude < 1f) clear = Vector3.forward; k.rig.ReturnNear(herdAt + clear.normalized * 42f, near.yaw); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1f);
            // It comes back as fast as a young one can spend it (1 and 2 in 100 a second; a burst costs 15 in 100, once in five seconds), so the world's time is held while it is spent for real, on whatever lives here, until it is too little.
            Func<bool> spent = () => { var c = k.Engine.View?["hunt"]?["burst"]?["can"]; return c != null && c.Kind == Crossplay.JsonKind.Bool && !c.Bool; };
            if (!w.Drawn) { w.ToggleSword(); yield return Until(() => w.Drawn && !w.figure.Busy, 5f); }
            k.Engine.still = true;
            for (int i = 0; i < 40 && !spent(); i++)
            {
                yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.Alive && !q.breed.king), 30f); var prey = h.Herd == null ? null : h.Herd.all.Find(q => q.Alive && !q.breed.king); if (prey == null) break;
                k.Engine.StrikeFoe(prey.uid, prey.breed.id, true, v => { }); yield return Until(spent, 1.5f); if (!spent()) yield return new WaitForSeconds(4f);
            }
            var burst = k.Engine.View?["hunt"]?["burst"]; var can = burst?["can"];
            if (can == null || can.Kind != Crossplay.JsonKind.Bool || can.Bool) said.Add("FAIL the save has qi enough for a burst, so nothing was tried: " + (can == null ? "no word from the engine" : can.Kind == Crossplay.JsonKind.Bool ? "it can" : "an answer that is no yes or no"));
            else
            {
                if (!w.Drawn) { w.ToggleSword(); yield return Until(() => w.Drawn && !w.figure.Busy, 5f); }
                InputSystem.QueueStateEvent(Mouse.current, new MouseState().WithButton(MouseButton.Right)); yield return new WaitForSeconds(0.06f); InputSystem.QueueStateEvent(Mouse.current, new MouseState());
                bool swung = false; float end = Time.realtimeSinceStartup + 0.8f; bool shot = false;
                while (Time.realtimeSinceStartup < end) { swung |= w.figure.TargetClip == "Heavy"; if (!shot && Time.realtimeSinceStartup > end - 0.5f) { shot = true; if (shots) ScreenCapture.CaptureScreenshot(Path.Combine(dir, "faults-burst.png")); } yield return null; }
                Say(w.Drawn && !swung, "a burst without qi does not swing (sword " + (w.Drawn ? "drawn" : "NOT drawn") + ", clip " + w.figure.TargetClip + ")");
            }

            k.Engine.still = false;
            // The Pearl Quay: planks on posts over the sea.
            var quay = new Vector3(-9205f, w.world.CoarseHeight(-9205f, 2136f) + 3f, 2136f); yield return Put(quay);
            Vector3 plank = Vector3.zero, sea = Vector3.zero; float bestPlank = 1e9f, bestSea = 1e9f;
            for (int x = -40; x <= 40; x++) for (int z = -40; z <= 40; z++)
            {
                Vector3 t; if (!Top(quay + new Vector3(x, 0, z), out t)) continue; bool hot; float water = Waters.Over(t, out hot); if (water < -90f) continue; float d = new Vector2(x, z).magnitude;
                Vector3 e; bool level = Top(t + new Vector3(0.5f, 0, 0), out e) && Mathf.Abs(e.y - t.y) < 0.1f && Top(t - new Vector3(0.5f, 0, 0), out e) && Mathf.Abs(e.y - t.y) < 0.1f && Top(t + new Vector3(0, 0, 0.5f), out e) && Mathf.Abs(e.y - t.y) < 0.1f && Top(t - new Vector3(0, 0, 0.5f), out e) && Mathf.Abs(e.y - t.y) < 0.1f;
                if (level && t.y > water + 0.7f && t.y < water + 1.39f && w.world.CoarseHeight(t.x, t.z) < water - 1f && d < bestPlank) { bestPlank = d; plank = t; }
                if (level && t.y < water - 2f && d < bestSea) { bestSea = d; sea = t; }
            }
            bool molten; if (bestPlank > 1e8f) said.Add("FAIL no planks under 1.4 m over the water were found at the Pearl Quay"); if (bestSea > 1e8f) said.Add("FAIL no open sea was found beside the Pearl Quay");
            if (bestPlank < 1e8f)
            {
                float over = plank.y - Waters.Over(plank, out molten); yield return Down(plank + Vector3.up * 8f);
                Say(!w.Flying && Mathf.Abs(w.transform.position.y - plank.y) < 0.4f, "a flyer lands on planks " + over.ToString("0.00") + " m over the sea: " + (w.Flying ? "still in the air, " : "standing ") + (w.transform.position.y - plank.y).ToString("0.00") + " m from them"); yield return Shot("pier"); if (w.Flying) w.Teleport(plank + Vector3.up * 0.05f, 0f);
            }
            if (bestSea < 1e8f)
            {
                float water = Waters.Over(sea, out molten); yield return Down(new Vector3(sea.x, water + 8f, sea.z));
                Say(w.Flying && w.transform.position.y > water + 1f, "and never on open sea: " + (w.Flying ? "in the air " : "DOWN ") + (w.transform.position.y - water).ToString("0.00") + " m over it"); yield return Shot("sea");
                w.Teleport(plank + Vector3.up * 0.05f, 0f); yield return null;
                k.rig.Return(new List<Rig.Footing> { new Rig.Footing { at = sea + Vector3.up * 0.05f, facing = 0f } }); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(1f);
                var p = w.transform.position; float deep = Waters.Over(p, out molten) - p.y;
                Say(deep < Waters.Wade, "a journey given the sea's bed, " + (water - sea.y).ToString("0.0") + " m down, ends " + (deep > 0f ? deep.ToString("0.0") + " m under water" : "dry") + ", " + new Vector2(p.x - sea.x, p.z - sea.z).magnitude.ToString("0") + " m off (" + k.rig.Landed + ")"); yield return Shot("setdown");
            }
            Done(file);
        }
    }
}
