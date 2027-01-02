// Old Xin takes his letter cart away in the evening and brings it in the morning (TownWalkers.Letter.cs; -only lettercart), from whichever of its four stops it is at today. With -lettercartstays it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void LetterCartPart() { More["lettercart"] = t => t.LetterCartRun(); }

        IEnumerator LetterCartRun()
        {
            var a = TownWalkers.Here; if (a == null) { Say(false, "lettercart: nobody walks the roads"); yield break; } const string There = "fallenBattlefield", Place = "fallenBattlefield:letterCart"; Weather.Here.Hold("clear"); float wasHour = k.clock.hour; k.clock.hour = 12f;
            var gate = System.Array.Find(k.places, q => q.region == There && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "lettercart: no arrival"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => School.Named(Place) != null && School.Named(Place).stop.Length > 0, 60f);
            var p = School.Named(Place); if (p == null || p.stop.Length == 0) { Say(false, "lettercart: nobody says where it is today"); yield break; } var by = p.middle; by.y = w.world.CoarseHeight(by.x, by.z) + 2f; yield return Put(by, 0f); yield return new WaitForSeconds(3f); Say(a.LetterStop.Length > 0 && !a.Taken, "lettercart: at noon it stands at " + p.stop);
            foreach (bool evening in new[] { true, false })
            {
                string when = evening ? "in the evening" : "in the morning"; k.clock.hour = evening ? 18.5f : 6.3f; yield return LookRound(() => a.Xin != null && a.Pushes != null, 40f); Say(a.Xin != null && a.Pushes != null, "lettercart: " + when + " he is on his way with it" + (a.Taken ? "" : "; the one at the stop still stands")); if (a.Xin == null || a.Pushes == null) continue;
                var t = a.Xin; var from = t.position; var eye = t.position + t.right * 4.5f + t.forward * 2.5f; eye.y = w.world.CoarseHeight(eye.x, eye.z) + 1.9f; yield return From(eye, t.position + t.forward + Vector3.up * 0.8f, "lettercart-" + (evening ? "evening" : "morning")); k.clock.running = true; yield return new WaitForSeconds(6f); k.clock.running = false;
                t = a.Xin; if (t == null) { said.Add("LOOK lettercart: he was gone too soon to judge"); continue; } Say(Beings.Flat(t.position, from) > 3f, "lettercart: " + when + " he went " + Beings.Flat(t.position, from).ToString("0.0") + " m in six seconds"); var c = a.Pushes; Vector3 g; if (c != null) Say(Beings.Flat(c.position, t.position) < 2.2f && Beings.Ground(c.position, 0.6f, 0.6f, false, out g) && Mathf.Abs(g.y - c.position.y) < 0.2f, "lettercart: it goes on the ground before him");
            }
            k.clock.hour = 12f; yield return LookRound(() => !a.Taken, 20f); Say(!a.Taken && a.Pushes == null, "lettercart: by day it stands there again"); k.clock.hour = wasHour;
        }
    }
}
