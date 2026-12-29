// A mine from its mouth, for what the cave check (CavernTour.cs) never does (-only below): come to it riding, open the map down there and
// travel away, and leave a save made below. `-only below-again` is a second start on that save: at the mouth, and down again.
using System;
using System.Collections;
using System.Globalization;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BelowPart() { More["below"] = t => t.BelowRun(); More["below-again"] = t => t.BelowAgain(); }

        static bool belowLeft; string BelowNote { get { return Path.Combine(dir, "below-left.txt"); } }
        static IEnumerator Press(Key key, float after) { InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState(key)); yield return new WaitForSecondsRealtime(0.1f); InputSystem.QueueStateEvent(Keyboard.current, new KeyboardState()); yield return new WaitForSecondsRealtime(after); }
        void Keys() { InputSystem.settings.backgroundBehavior = InputSettings.BackgroundBehavior.IgnoreFocus; if (Keyboard.current == null) InputSystem.AddDevice<Keyboard>(); }

        static Underground Nearest(Vector3 at) { Underground best = null; foreach (var u in Underground.All) if (best == null || Vector3.Distance(u.transform.position, at) < Vector3.Distance(best.transform.position, at)) best = u; return best; }
        /// <summary>Before the mouth, seven metres out, and the way in walked for so long.</summary>
        IEnumerator Before(Underground u) { yield return Put(u.transform.TransformPoint(new Vector3(0f, 0.3f, 7f)), u.transform.eulerAngles.y + 180f); yield return Until(() => u == null || u.Loaded, 20f); }
        IEnumerator WalkIn(Underground u, float seconds) { w.steerTo = u.transform.TransformPoint(new Vector3(0f, 0f, Mathf.Min(-9f, u.entry.min.z))); yield return Until(() => Underground.Now == u, seconds); w.steerTo = null; yield return Until(() => !u.Moving, 3f); yield return new WaitForSeconds(0.8f); }
        bool Floor() { RaycastHit h; return Physics.Raycast(w.transform.position + Vector3.up, Vector3.down, out h, 2f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && Mathf.Abs(h.point.y - w.transform.position.y) < 0.4f; }

        IEnumerator BelowRun()
        {
            Keys(); k.clock.hour = 10f; var mine = Array.Find(k.places, q => q.underground && q.region == "azureFoothills") ?? Array.Find(k.places, q => q.underground); if (mine == null) { Say(false, "below: no mine in this build"); yield break; }
            yield return Put(mine.at, mine.facing); var u = Nearest(mine.centre); if (u == null) { Say(false, "below: " + mine.title + " has no way in"); yield break; }

            // Riding: not taken in, and what the screen says then.
            yield return Before(u); var beast = Mount.Here; if (beast == null) said.Add("LOOK below: no mount on this save, so nobody came riding");
            else
            {
                beast.Ride(w); yield return new WaitForSeconds(1f); bool rode = w.riding != null; float near = 99f, by = Time.realtimeSinceStartup + 12f; w.steerTo = u.transform.TransformPoint(new Vector3(0f, 0f, Mathf.Min(-9f, u.entry.min.z)));
                while (Underground.Now == null && Time.realtimeSinceStartup < by) { near = Mathf.Min(near, Vector3.Distance(w.transform.position, u.Mouth)); yield return null; } w.steerTo = null; yield return new WaitForSeconds(0.8f); bool kept = Underground.Now == null; string words = "";
                foreach (var t in FindObjectsByType<Text>(FindObjectsSortMode.None)) if (t.isActiveAndEnabled && t.text.Length > 3 && t.color.a > 0.1f && words.Length < 300) words += (words == "" ? "" : " / ") + t.text.Replace('\n', ' ');
                if (rode && kept && near > 2f) said.Add("LOOK below: riding they came no nearer to the mouth than " + near.ToString("0.0") + " m, so whether they are taken in was not tried"); else Say(rode && kept, "below: whoever rides is not taken in, " + near.ToString("0.0") + " m from the mouth" + (rode ? "" : ": they were not in the saddle")); said.Add("LOOK below: on the screen as they stand riding in the mouth: " + (words == "" ? "nothing" : words)); yield return Shot("below-riding"); if (w.riding != null) beast.Leave(); yield return new WaitForSeconds(1f);
            }

            // The map below: they are on it at the mouth, and it takes them away into the light.
            yield return Before(u); yield return Until(() => Underground.Now == null, 5f); yield return null; float far = Camera.main.farClipPlane; /* how far one sees outside */ if (far < 100f) Say(false, "below: up in the open they still see only " + far.ToString("0") + " m far"); yield return WalkIn(u, 30f); if (Underground.Now != u) { Say(false, "below: they were not taken in on foot"); yield break; }
            var map = k.GetComponent<MapScreen>(); yield return Press(Key.M, 0.3f); yield return Until(() => map.Showing || k.Hud.MenuOpen, 4f); if (!map.Showing && !k.Hud.MenuOpen) { said.Add("LOOK below: the first press of M did nothing, so it was pressed again"); yield return Press(Key.M, 0.3f); } yield return Until(() => map.Showing, 15f); Say(map.Showing && Vector3.Distance(MapScreen.Standing(k.rig), u.Mouth) < 1f, "below: the map opens down there, and has them at the mouth"); yield return Shot("below-map");
            if (map.Showing)
            {
                yield return new WaitForSecondsRealtime(1f); var to = k.Spot("willowmere", SaveKeeper.Arrival) ?? k.Spot(mine.region, SaveKeeper.Arrival); var mark = map.Find(to.region, to.id); if (mark != null) map.To(mark); yield return Until(() => map.Offers, 6f); string told = map.Words;
                if (!map.Offers) { said.Add("LOOK below: the map offers no way to " + to.title + ": " + told); k.Hud.CloseAll(); yield return Until(() => !map.Showing, 5f); }
                else
                {
                    yield return new WaitForSecondsRealtime(0.3f); // a card that has just opened takes no Enter for 0.2 s
                    yield return Press(Key.Enter, 0.5f); yield return Until(() => !map.Showing && !MapScreen.Carried && !k.rig.Holding, 90f); yield return new WaitForSeconds(2f); var sky = DayClock.Now != null ? DayClock.Now.light : null; string bad = "";
                    if (Vector3.Distance(w.transform.position, to.at) > 15f) bad += " " + Vector3.Distance(w.transform.position, to.at).ToString("0") + " m from where one arrives;"; if (Underground.Now != null) bad += " still counted as below;"; if (sky != null && sky.deep > 0.01f) bad += " the sun is still out;"; if (Mathf.Abs(Camera.main.farClipPlane - far) > 1f) bad += " sees only " + Camera.main.farClipPlane.ToString("0") + " m far;"; if (k.rig.follow.indoors) bad += " the camera thinks it is indoors;"; if (!Floor()) bad += " no ground underfoot;";
                    Say(bad == "", "below: from the mine to " + to.title + " by the map" + (bad == "" ? ", in the light and on the ground" : ":" + bad)); yield return Shot("below-gone");
                }
                k.Hud.CloseAll(); // a map that took them nowhere lay open over all that came after
            }

            // Saved below, and left so.
            yield return Put(mine.at, mine.facing); u = Nearest(mine.centre); yield return Before(u); yield return WalkIn(u, 30f); bool down = Underground.Now == u; bool kept_ = k.Save(); yield return new WaitForSeconds(1f); k.Session.Flush();
            Say(down && kept_, "below: saved down in " + mine.title); var m = u.Mouth; File.WriteAllLines(BelowNote, new[] { mine.region, mine.id, m.x.ToString("R", CultureInfo.InvariantCulture), m.y.ToString("R", CultureInfo.InvariantCulture), m.z.ToString("R", CultureInfo.InvariantCulture) }); belowLeft = true;
        }

        IEnumerator BelowAgain()
        {
            if (belowLeft) { said.Add("LOOK below-again: it needs a start of its own, after -only below"); yield break; } if (!File.Exists(BelowNote)) { said.Add("LOOK below-again: -only below has not been run before it"); yield break; }
            Keys(); var l = File.ReadAllLines(BelowNote); Func<int, float> n = i => float.Parse(l[i], CultureInfo.InvariantCulture); var mouth = new Vector3(n(2), n(3), n(4)); float off = Vector3.Distance(w.transform.position, mouth);
            Say(off < 3f && Underground.Now == null && Floor(), "below-again: opened again they stand " + off.ToString("0.0") + " m from the mouth" + (Underground.Now != null ? ", and are counted as below" : "") + (Floor() ? "" : ", with no ground underfoot")); yield return Shot("below-again");
            var u = Nearest(mouth); yield return Before(u); yield return WalkIn(u, 30f); Say(Underground.Now == u && Floor() && k.rig.follow.indoors, "below-again: and they can go down again"); w.steerTo = null;
        }
    }
}
