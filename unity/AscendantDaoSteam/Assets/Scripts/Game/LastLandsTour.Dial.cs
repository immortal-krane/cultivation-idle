// The dial in the corner and the map's silence (-only dial): the pin of a marked place points to it whichever way one looks, and a hidden
// place is not on the map before it is found, is after, and finding it gives no other away.
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void DialPart() { More["dial"] = t => t.DialRun(); }

        IEnumerator DialRun()
        {
            Keys(); k.clock.hour = 10f; var gate = k.Spot("azureFoothills", SaveKeeper.Arrival); yield return Put(gate.at, gate.facing); var map = k.GetComponent<MapScreen>(); var dial = map.compass; var before = dial.Goal;
            if (!Settings.Compass) said.Add("LOOK dial: the dial is put away in the settings of this save");
            else
            {
                var to = k.places.Where(p => p.region == "azureFoothills" && !p.underground && Low(p.centre - w.transform.position).magnitude > 200f).OrderBy(p => Low(p.centre - w.transform.position).sqrMagnitude).First();
                dial.Mark(new MapMark { region = to.region, id = to.id, title = to.title, east = -to.centre.x, north = -to.centre.z }); yield return new WaitForSecondsRealtime(0.6f);
                var all = k.Hud.Root.Find("Compass"); var face = all != null ? all.Find("Dial") : null; var pin = face != null ? face.Find("Way") : null; if (pin == null) Say(false, "dial: it has no pin");
                else
                {
                    float worst = 0f; var way = Low(to.centre - w.transform.position); string words = string.Join(" ", all.GetComponentsInChildren<Text>().Select(t => t.text));
                    for (int i = 0; i < 6; i++)
                    {
                        k.rig.follow.yaw = gate.facing + i * 60f; yield return new WaitForSecondsRealtime(0.8f); float right = Vector3.SignedAngle(Low(Camera.main.transform.forward), way, Vector3.up), shown = -(face.localEulerAngles.z + pin.localEulerAngles.z); worst = Mathf.Max(worst, Mathf.Abs(Mathf.DeltaAngle(right, shown)));
                        if (i < 3) yield return Shot("dial-" + i);
                    }
                    Say(worst < 6f, "dial: turned round once, the pin of " + to.title + " is never more than " + worst.ToString("0.0") + " degrees off the way to it"); Say(words.Contains(to.title), "dial: it says what is marked and how far: " + words);
                }
                dial.Mark(before);
            }

            // What is kept quiet stays quiet: one hidden place is walked to, and only it comes onto the map.
            var state = new Dictionary<string, MarkState>(); yield return Quiet(map, state); int unknown = state.Count(s => s.Value == MarkState.Unknown), told = 0;
            foreach (var s in state) { var i = s.Key.IndexOf(':'); var p = k.Spot(s.Key.Substring(0, i), s.Key.Substring(i + 1)); if (s.Value != MarkState.Unknown && (p == null || !k.Found(p))) told++; }
            Say(state.Count > 0 && told == 0, "dial: of " + state.Count + " places kept quiet, " + told + " are on the map unfound"); NamedPlace one = null;
            foreach (var p in k.places) if (one == null || Low(p.at - w.transform.position).sqrMagnitude < Low(one.at - w.transform.position).sqrMagnitude) { MarkState st; if (state.TryGetValue(p.region + ":" + p.id, out st) && st == MarkState.Unknown && p.region == "azureFoothills") one = p; }
            if (one == null) { said.Add("LOOK dial: this save has found every hidden place of the Foothills"); yield break; }
            yield return Put(one.at, one.facing); yield return Until(() => k.Found(one), 15f); if (!k.Found(one)) { Say(false, "dial: standing at " + one.title + " does not find it"); yield break; }
            var after = new Dictionary<string, MarkState>(); yield return Quiet(map, after); var changed = after.Where(a => state.ContainsKey(a.Key) && state[a.Key] != a.Value).Select(a => a.Key).ToArray();
            Say(changed.Length == 1 && changed[0] == one.region + ":" + one.id && after[changed[0]] == MarkState.Found, "dial: " + one.title + " found, " + after.Count(s => s.Value == MarkState.Unknown) + " of " + unknown + " are still unknown; changed on the map: " + (changed.Length == 0 ? "nothing" : string.Join(", ", changed)));
        }

        /// <summary>Every place the map keeps quiet, as it stands now.</summary>
        IEnumerator Quiet(MapScreen map, Dictionary<string, MarkState> into)
        {
            k.Hud.CloseAll(); yield return Press(Key.M, 0.3f); yield return Until(() => map.Showing, 15f); yield return new WaitForSecondsRealtime(1f);
            foreach (var p in k.places) { var m = map.Find(p.region, p.id); if (m != null && m.secret) into[p.region + ":" + p.id] = m.state; }
            k.Hud.CloseAll(); yield return Until(() => !map.Showing, 5f); yield return new WaitForSecondsRealtime(0.5f);
        }
    }
}
