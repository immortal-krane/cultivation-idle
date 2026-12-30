// Some jars, barrels and baskets of a street can be looked into (-only jars): asked by one that is, a line for a press, not asked again, and the beast is not called.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void JarsPart() { More["jars"] = t => t.JarsRun(); }

        IEnumerator JarsRun()
        {
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); yield return new WaitForSeconds(3f); var h = Peek.Here; if (h == null) { Say(false, "jars: nobody looks for them"); yield break; }
            int tried = 0, asked = 0; string bad = ""; var skip = new System.Collections.Generic.HashSet<Collider>(); var folk = Folk.Here;
            foreach (var p in k.places.Where(q => q.region == "azureFoothills" && !q.underground).OrderBy(q => Low(q.at - gate.at).sqrMagnitude).Take(8))
            {
                if (tried >= 3) break; if (p != gate) yield return Put(p.at, p.facing); int which; var jar = h.Nearest(w.transform.position, 60f, out which); if (jar == null || !skip.Add(jar)) continue;
                Vector3 floor = default(Vector3); bool room = false; for (int i = 0; i < 12 && !room; i++) { var side = Quaternion.Euler(0f, i * 30f, 0f) * Vector3.forward; var at = jar.ClosestPoint(jar.bounds.center + side * 4f) + side * 0.55f; at.y = jar.bounds.min.y; room = HandWork.Floor(at, out floor) && HandWork.Room(floor); } if (!room) continue;
                yield return Put(floor, 0f); w.transform.rotation = Quaternion.LookRotation(Low(jar.bounds.center - w.transform.position)); yield return Until(() => Peek.Says, 5f); if (!Peek.Says) { if (Rest.Says || folk.Says || Acts.Here.Says) { said.Add("LOOK jars: something else is asked beside " + jar.name + " near " + p.title); continue; } tried++; bad += " not asked near " + p.title + ";"; continue; }
                tried++; asked++; int was = h.Looked; yield return Shot("jars-" + tried); yield return Press(Key.E, 0.5f); if (h.Looked != was + 1 || k.Hud.Toasted.Length < 5) bad += " no line near " + p.title + ";"; if (k.rig.mount != null && k.rig.mount.Coming) bad += " the beast was called;"; said.Add("LOOK jars: " + k.Hud.Toasted); yield return Press(Key.E, 0.3f); if (k.rig.mount != null && (k.rig.mount.Coming || k.rig.mount.Ridden)) bad += " a second press called the beast;"; yield return new WaitForSeconds(0.3f); int again; if (h.Nearest(w.transform.position, 0.9f, out again) == jar) bad += " asked again;";
            }
            Say(tried > 0 && asked == tried && bad == "", "jars: " + asked + " of " + tried + " asked and answered" + (bad == "" ? "" : ":" + bad));
        }
    }
}
