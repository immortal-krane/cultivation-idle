// Dragonflies, moths and frogs (PondLife.cs; -only pondlife): by still water in the Venom Jungle, the Marsh and the Fens, by a lantern at night, and the old frog on its stone in the rain. Where each
// one is, is asked of the water and the ground again, not of the rule that put it there. With -nopondlife it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void PondLifePart() { More["pondlife"] = t => t.PondLifeRun(); }

        static bool ByWater(Vector3 p) { bool hot; for (int i = 0; i < 17; i++) { float y = Waters.Over(p + Quaternion.Euler(0f, i * 45f, 0f) * Vector3.forward * (i == 0 ? 0f : i < 9 ? 2.2f : 4.4f), out hot); if (y > p.y - 3f && y < p.y + 0.1f) return true; } return false; }

        IEnumerator PondLifeRun()
        {
            var p = PondLife.Here; if (p == null) { Say(false, "pondlife: there is none"); yield break; } k.Hud.CloseAll(); float wasHour = k.clock.hour; int preset = Settings.Preset; Settings.PresetForTest(0); Vector3 at, other; bool hot;
            foreach (var land in new[] { "venomJungle", "blackwindMarsh", "ghostlightFens" })
            {
                Weather.Here.Hold("clear"); k.clock.hour = 12f; var gate = System.Array.Find(k.places, q => q.region == land && !q.underground); if (gate == null) { Say(false, "pondlife: no place to stand in " + land); continue; } yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null && Sites.Here.region == land, 60f); if (Sites.Here == null) continue;
                bool flew = false, sat = false, leapt = false, few = false, moths = false; int wrong = 0, tried = 0;
                foreach (var s in Sites.Here.sites)
                {
                    if (s.kind != "fish" || tried++ >= 4 || flew && sat && leapt && few && moths) continue; k.clock.hour = 12f; Weather.Here.Hold("clear"); yield return Put(s.stand, s.yaw); yield return Until(() => p.Dragonflies >= 3 && p.FrogsOut >= 1, 25f);
                    int flies = 0; for (int i = 0; i < 6; i++) if (p.DragonflyAt(i, out at)) { flies++; if (!ByWater(at) || Physics.CheckSphere(at, 0.1f, Beings.Solid, QueryTriggerInteraction.Ignore)) wrong++; }
                    if (flies >= 3 && !flew) { flew = true; for (int i = 0; i < 6; i++) if (p.DragonflyAt(i, out at)) { var off = w.transform.position - at; off.y = 0f; yield return From(at + off.normalized * 1.6f + Vector3.up * 0.5f, at, "pondlife-dragonfly-" + land); break; } }
                    k.clock.hour = 20.5f; yield return Until(() => p.FrogsOut >= 3, 30f); yield return new WaitForSeconds(1.5f); int frogs = 0;
                    for (int i = 0; i < 6; i++) if (p.FrogAt(i, out at, out other)) { frogs++; RaycastHit hit; if (Waters.Over(at, out hot) > at.y + 0.05f || Waters.Over(other, out hot) < -1000f || !Physics.Raycast(at + Vector3.up, Vector3.down, out hit, 2f, Beings.Solid, QueryTriggerInteraction.Ignore) || Mathf.Abs(hit.point.y - at.y) > 0.12f) wrong++; }
                    if (frogs >= 2) sat = true; int one = -1; for (int i = 0; i < 6 && one < 0; i++) if (p.FrogAt(i, out at, out other)) one = i;
                    if (one >= 0 && !leapt)
                    {
                        p.FrogAt(one, out at, out other); var dry = at - other; dry.y = 0f; dry = dry.normalized; k.clock.hour = 18.6f; yield return From(at + (dry + Vector3.Cross(dry, Vector3.up)) * 0.55f + Vector3.up * 0.3f, at + Vector3.up * 0.03f, "pondlife-frog-" + land);
                        int was = p.Leapt; yield return Put(at + dry * 1.8f, Beings.Yaw(-dry)); yield return Until(() => p.Leapt > was, 4f); leapt = p.Leapt > was; yield return Shot("pondlife-leapt-" + land);
                    }
                    k.clock.hour = 21f; yield return new WaitForSeconds(8f); few = p.Dragonflies == 0; if (p.MothsOut > 0) moths = true;
                }
                Say(flew, "pondlife: dragonflies by day in " + land); Say(few, "pondlife: none of them at night"); Say(sat, "pondlife: frogs on the bank in " + land); Say(leapt, "pondlife: a frog leaps in as one comes near"); Say(wrong == 0, "pondlife: " + wrong + " in a wrong place");
                k.clock.hour = 21f; yield return Put(gate.at, gate.facing); yield return Until(() => p.MothsOut >= 3, 20f); int lit = 0, off_ = 0; Vector3 lamp = Vector3.zero; for (int i = 0; i < 9; i++) if (p.MothAt(i, out at, out other)) { lit++; lamp = other; if (Vector3.Distance(at, other) > 2.2f) off_++; }
                Say(lit >= 3 && off_ == 0, "pondlife: " + lit + " moths round the lanterns of " + land + ", " + off_ + " of them away from any"); if (lit > 0) { var by = w.transform.position - lamp; by.y = 0f; yield return From(lamp + by.normalized * 2.4f + Vector3.up * 0.2f, lamp + Vector3.up * 0.2f, "pondlife-moths-" + land); }
                k.clock.hour = 12f; yield return Until(() => p.MothsOut == 0, 6f); Say(p.MothsOut == 0, "pondlife: no moth by day");
                if (lit > 0) { k.clock.hour = 21f; yield return Until(() => p.MothsOut >= 3, 20f); var by = w.transform.position - lamp; by.y = 0f; yield return Cost("moths and frogs at night in " + land, x => p.none = x, lamp + by.normalized * 5f + Vector3.up, lamp); }
            }
            Settings.PresetForTest(1); yield return Until(() => p.FrogsOut + p.MothsOut + p.Dragonflies == 0, 8f); Say(p.FrogsOut + p.MothsOut + p.Dragonflies == 0, "pondlife: none on the lighter setting"); Settings.PresetForTest(0);

            // The old frog: on its stone in the rain, and on the same one again.
            var home = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); k.clock.hour = 12f; Weather.Here.Hold("clear"); yield return Put(home.at, home.facing); yield return Until(() => Sites.Here != null && Sites.Here.region == "azureFoothills", 60f); Sites.Site by_ = null; if (Sites.Here != null) foreach (var s in Sites.Here.sites) if (s.kind == "fish") { by_ = s; break; }
            if (by_ == null) Say(false, "pondlife: no fishing place in the Foothills");
            else
            {
                yield return Put(by_.stand, by_.yaw); yield return Until(() => p.Stone(out at), 25f); Vector3 stone; bool lies = p.Stone(out stone); Say(lies, "pondlife: a stone of the land's for the old frog, by the water" + (lies ? " at " + stone : "")); if (lies)
                {
                    var away = by_.stand - stone; away.y = 0f; if (away.magnitude < 8.5f) yield return Put(stone + away.normalized * 10f, Beings.Yaw(-away)); bool dry = !p.OldFrog; Weather.Here.Hold("rain"); yield return Until(() => p.OldFrog, 12f); Say(dry && p.OldFrog, "pondlife: the old frog sits there in the rain, and not before"); yield return new WaitForSeconds(1f);
                    var eye = away.normalized; yield return From(stone + (eye + Vector3.Cross(eye, Vector3.up) * 0.7f) * 1.2f + Vector3.up * 0.7f, stone + Vector3.up * 0.03f, "pondlife-old-frog"); Weather.Here.Hold("clear"); yield return Until(() => !p.OldFrog, 8f); Say(!p.OldFrog, "pondlife: gone when the rain is over");
                    yield return Put(home.at, home.facing); yield return new WaitForSeconds(26f); Weather.Here.Hold("rain"); yield return Put(stone + away.normalized * 10f, Beings.Yaw(-away)); yield return Until(() => p.OldFrog, 15f); Vector3 again; Say(p.OldFrog && p.Stone(out again) && Vector3.Distance(again, stone) < 0.05f, "pondlife: in the next rain on the same stone");
                }
            }
            Weather.Here.Hold("clear"); k.clock.hour = wasHour; Settings.PresetForTest(preset);
        }
    }
}
