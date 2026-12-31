// The Eel Lantern Market on the water (School.Decks.cs; -only eelboards): at each of the three stops without boards of the land's own, whoever comes is set
// down on them, nobody of the market stands under water, somebody answers the key, and one walks down the gangway and up again. Any account will do, on any
// day: the check puts the market at the stop itself. The seven with a name come together one night in four (`comes`, `with: judge`). On the other nights the
// check has them come all the same, to see where they stand; to speak with them it takes one of their nights. With -noboards every stop fails.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void EelBoardsPart() { More["eelboards"] = t => t.EelBoardsRun(); }

        IEnumerator EelBoardsRun()
        {
            const string land = "blackwindMarsh"; string was = School.EelStop; Keys(); Weather.Here.Hold("clear"); k.clock.running = false; k.clock.hour = 21f;
            var gate = k.Spot(land, SaveKeeper.Arrival) ?? System.Array.Find(k.places, q => q.region == land); if (gate == null) { Say(false, "eelboards: no way into the Marsh"); yield break; }
            foreach (string stop in new[] { "stakes", "landing", "boot" })
            {
                string head = "eelboards " + stop + ": "; bool hot; School.EelStop = stop; yield return Put(gate.at, gate.facing); yield return Until(() => School.Here != null && School.Here.Land_ == land, 90f);
                School.Place p = null; School.Soon(); yield return Until(() => (p = School.Named(School.Eels)) != null && p.want == stop, 40f); if (p == null || p.want != stop) { Say(false, head + "the market does not go there"); continue; }
                var ways = School.WaysInto(School.Eels); k.rig.Return(ways); yield return null; yield return Until(() => !k.rig.Holding, 90f); w.enabled = true; yield return new WaitForSeconds(3f);
                float over = w.transform.position.y - Waters.Over(w.transform.position, out hot); Say(over > 0.2f && over < 0.8f && Flat_(w.transform.position - p.at).magnitude < 34f, head + "one is set down on the boards: " + over.ToString("0.00") + " m over the water, " + Flat_(w.transform.position - p.at).magnitude.ToString("0") + " m from the middle");

                // Everybody who is out at this hour: where are their feet?
                bool theirs = false; foreach (var one in p.people) theirs |= one.id.Length > 0 && !one.absent; // as the engine has it tonight
                yield return Until(() => { foreach (var one in p.people) one.absent = false; foreach (var one in p.people) if (one.now != null && (one.body == null || one.body.go == null)) return false; return true; }, 25f);
                foreach (var one in p.people) one.absent = false; int seen = 0, out_ = 0, named = 0; var under = new List<string>(); School.One talk = null;
                foreach (var one in p.people)
                {
                    if (one.absent || one.now == null) continue; out_++; if (one.body == null || one.body.go == null) { under.Add((one.id.Length > 0 ? one.id : "one of the crowd") + " not to be seen"); continue; }
                    seen++; if (one.id.Length > 0) named++; var at = one.body.go.transform.position; float dry = at.y - Waters.Over(at, out hot); if (dry < 0.2f || dry > 0.8f) under.Add((one.id.Length > 0 ? one.id : "one of the crowd") + " " + dry.ToString("0.00")); else if (talk == null && one.id.Length > 0 && one.now.walk == null) talk = one;
                }
                Say(named > 0 && under.Count == 0, head + seen + " of " + out_ + " people stand on boards (" + named + " with a name)" + (under.Count == 0 ? "" : ": NOT " + string.Join(", ", under)));
                Snap("eel-" + stop + "-lane"); yield return new WaitForSecondsRealtime(0.5f);

                if (!theirs) { School.Soon(); said.Add("LOOK " + head + "not one of their nights for the seven with a name, so nobody to speak to"); }
                else if (talk == null) Say(false, head + "nobody with a name to speak to");
                else
                {
                    TurnsStand(talk, 1.5f, 0f); yield return new WaitForSeconds(1.2f); string near = School.Eels + "."; yield return Until(() => Folk.Here.Says && Folk.Here.Near_.Contains(near), 3f);
                    if (!Folk.Here.Says || !Folk.Here.Near_.Contains(near)) Say(false, head + "nobody beside " + talk.id + " offers themself; near is \"" + Folk.Here.Near_ + "\"");
                    else { yield return Press(Key.E, 0.3f); yield return Until(() => Folk.Here.PageOpen || Folk.Here.Spoke.Length > 0, 5f); Say(Folk.Here.PageOpen || Folk.Here.Spoke.Length > 0, head + "beside " + talk.id + " somebody answers the key: " + Folk.Here.Near_); Snap("eel-" + stop + "-speaks"); yield return new WaitForSecondsRealtime(0.5f); k.Hud.CloseAll(); yield return new WaitForSecondsRealtime(0.5f); }
                }

                // Down the gangway, and up again.
                Vector3 a, b; if (!School.GangwayNow(out a, out b)) { Say(false, head + "no gangway"); continue; }
                w.Teleport(a + Vector3.up * 0.1f, Heads_(Flat_(b - a))); k.rig.follow.yaw = Heads_(Flat_(b - a)); yield return new WaitForSeconds(0.5f);
                for (int turn = 0; turn < 2; turn++)
                {
                    var to = turn == 0 ? b + Flat_(b - a).normalized : a; float deep = float.MinValue; w.steerTo = to; w.steerRun = false;
                    yield return Until(() => { deep = Mathf.Max(deep, Waters.Over(w.transform.position, out hot) - w.transform.position.y); return Flat_(w.transform.position - to).magnitude < 0.6f; }, 25f); w.steerTo = null; float left = Flat_(w.transform.position - to).magnitude;
                    Say(left < 0.7f && deep < Waters.Wade, head + (turn == 0 ? "down the gangway and off it" : "and up again") + (left < 0.7f ? "" : ": STUCK " + left.ToString("0.0") + " m before the end") + ", never deeper than " + Mathf.Max(0f, deep).ToString("0.00") + " m"); if (turn == 0) { Snap("eel-" + stop + "-gangway"); yield return new WaitForSecondsRealtime(0.5f); }
                }
            }
            School.EelStop = was; School.Soon(); k.Hud.CloseAll();
        }
    }
}
