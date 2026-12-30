// A hunt before and after being brought down, the same fight each time, and every blow of it written down (-only huntagain, the account `hunter` of
// test-lives.cjs): one of the Lower Terraces' own at whole vitality; then a king brings them down; then the same again as soon as a little vitality is
// back; then once more whole. So a fight that is lost for want of vitality is told apart from one in which the blade no longer bites.
using System;
using System.Collections;
using System.Text;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void HuntAgainPart() { More["huntagain"] = t => t.HuntAgainRun(); }

        bool boutWon, boutNone; string boutEnd;
        IEnumerator Bout(Hunts h, Sites.Site near, string name, float life)
        {
            boutWon = boutNone = false; boutEnd = ""; yield return Put(near.stand, near.yaw); float began = Time.realtimeSinceStartup;
            // Hurt as they are, the ground's own may bring them down again while they rest there: said, and gone back to after a minute at the arrival.
            for (int turn = 0; turn < 4; turn++) { int downs = h.DrivenOff; yield return Until(() => Life_(k) >= life || h.DrivenOff != downs, 200f); if (h.DrivenOff == downs) break; said.Add("LOOK huntagain, " + name + ": brought down again while they rested on the ground"); yield return new WaitForSeconds(60f); yield return Until(() => !k.rig.Holding, 60f); yield return Put(near.stand, near.yaw); }
            said.Add("LOOK huntagain, " + name + ": vitality " + Life_(k).ToString("0.00") + " after " + (Time.realtimeSinceStartup - began).ToString("0") + " s of rest");
            Quarry foe = null; yield return Fighter(h, 90f, q => foe = q); if (foe == null) { boutNone = h.Herd != null && h.Herd.all.Count > 0 && h.Herd.all.TrueForAll(q => q.breed.shy); boutEnd = (boutNone ? "only shy ones came, by the dice of the ground: " : "") + "nothing that fights came in 90 s; " + (h.Herd == null ? "no herd" : h.Herd.all.Count + " there: " + string.Join(", ", h.Herd.all.ConvertAll(q => q.breed.name).ToArray())); yield break; }
            yield return UpTo(foe, 6f, 20f); yield return BladeOut(); var log = new StringBuilder(); int gave = 0, took = 0, clicks = 0, off = h.DrivenOff, fell = h.Felled; float part = foe.part, hp = Life_(k), start = Time.realtimeSinceStartup, start0 = hp; bool over = false; var mode = foe.mode; float next = 0f;
            Action look = () =>
            {
                float at = Time.realtimeSinceStartup - start; string t = at.ToString("0.0") + "s ";
                if (Mathf.Abs(foe.part - part) > 0.0001f) { log.Append(t + "beast " + part.ToString("0.000") + ">" + foe.part.ToString("0.000") + "; "); if (foe.part < part) gave++; part = foe.part; }
                float now = Life_(k); if (now >= 0f && Mathf.Abs(now - hp) > 0.004f) { if (now < hp) { took++; log.Append(t + "they " + hp.ToString("0.00") + ">" + now.ToString("0.00") + "; "); } hp = now; }
                if (foe.mode != mode) { if (foe.mode == Quarry.Mode.Home || foe.mode == Quarry.Mode.Flee || foe.mode == Quarry.Mode.Dead) log.Append(t + "it goes " + foe.mode + "; "); mode = foe.mode; }
                if (at > next) { next = at + 10f; log.Append(t + "[" + foe.mode + ", " + (foe.beast != null ? foe.Edge(w.transform.position).ToString("0.0") + " m" : "gone") + ", blade " + (w.Drawn ? "out" : "AWAY") + (w.frozen ? ", FROZEN" : "") + (h.Refused.Length > 0 ? ", REFUSED: " + h.Refused : "") + "]; "); }
            };
            StartCoroutine(Watching(() => over, look));
            while (foe.Alive && h.Herd != null && h.DrivenOff == off && Time.realtimeSinceStartup - start < 150f)
            {
                if (foe.Edge(w.transform.position) > 1.6f) yield return UpTo(foe, 1.2f, 4f); if (!foe.Alive) break; if (foe.Edge(w.transform.position) > 40f) { boutEnd = "it got away; "; break; }
                k.rig.follow.yaw = Turn_(Level_(foe.At - w.transform.position)); clicks++; yield return Hit(UnityEngine.InputSystem.LowLevel.MouseButton.Left); yield return new WaitForSeconds(0.35f);
            }
            yield return new WaitForSeconds(0.3f); over = true; boutWon = h.Felled > fell; string why = boutWon ? "it falls" : h.DrivenOff > off ? "THEY are brought down again" : h.Herd == null ? "the ground went to sleep under them" : !foe.Alive ? "it is gone without falling" : Time.realtimeSinceStartup - start >= 150f ? "150 s are over" : "it got away";
            boutEnd += "a " + foe.breed.name + " (" + foe.breed.rank + ", " + foe.breed.strength + "), " + (Time.realtimeSinceStartup - start).ToString("0") + " s, " + clicks + " presses, " + gave + " blows landed, " + took + " taken, vitality " + start0.ToString("0.00") + " to " + hp.ToString("0.00") + ", the beast at " + part.ToString("0.00") + ": " + why;
            said.Add("LOOK huntagain, " + name + ", blow by blow: " + log); Snap("huntagain-" + name.Substring(0, 1));
        }
        /// <summary>A ground where only shy ones came proves nothing either way: it is said to be not tried, and never a pass.</summary>
        void Told_(string what) { if (boutNone) said.Add("LOOK " + what + "NOT TRIED: " + boutEnd); else Say(boutWon, what + boutEnd); }
        static IEnumerator Watching(Func<bool> over, Action look) { while (!over()) { look(); yield return null; } }

        IEnumerator HuntAgainRun()
        {
            if (!Throwaway("huntagain")) yield break; Hands_(); var h = Hunts.Here; if (h == null || !k.Engine.Hunts) { Say(false, "huntagain: no hunts in this build"); yield break; }
            Weather.Here.Hold("clear"); k.clock.hour = 10f; const string Home = "azureFoothills"; var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "huntagain: no arrival in the Foothills"); yield break; }
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).sites != null, 60f); var sites = Land.Of(Home) != null ? Land.Of(Home).sites : null; var near = sites != null ? sites.Find("lowerTerraces") : null;
            var far = sites != null ? sites.Find("moonshadowRidge") : null; var lair = sites != null ? sites.Find("moonshadowRidgeKing") : null; if (near == null || far == null || lair == null) { Say(false, "huntagain: the Lower Terraces, the ridge or its king's lair are not in this build"); yield break; }
            yield return Bout(h, near, "1 before", 0.95f); Told_("huntagain: before any fall: ");

            yield return Put(far.stand, far.yaw); yield return Until(() => h.Herd != null && h.Herd.all.Exists(q => q.breed.king), 30f); yield return Put(lair.stand, lair.yaw); Quarry king = null; yield return Until(() => { king = h.Herd == null ? null : h.Herd.all.Find(q => q.breed.king && q.Alive); return king != null; }, 40f);
            if (king == null) { Say(false, "huntagain: no king came to the lair on the ridge"); yield break; }
            int off = h.DrivenOff; yield return BladeOut(); for (float end = Time.realtimeSinceStartup + 180f; h.DrivenOff == off && Time.realtimeSinceStartup < end;) { if (king.Alive && king.Edge(w.transform.position) > 1.4f && !k.rig.Holding) yield return UpTo(king, 1f, 3f); yield return null; }
            Say(h.DrivenOff > off, "huntagain: " + king.breed.name + " brings them down"); if (h.DrivenOff == off) yield break; yield return new WaitForSeconds(1f); yield return Until(() => !k.rig.Holding, 60f); yield return new WaitForSeconds(2.5f);

            yield return Bout(h, near, "2 after, at 0.6", 0.6f); said.Add("LOOK huntagain: after the fall, at the vitality of the old check: " + boutEnd);
            yield return new WaitForSeconds(3f); yield return Until(() => !k.rig.Holding, 60f); yield return Bout(h, near, "3 after, whole", 0.95f); Told_("huntagain: after the fall and a rest: ");
        }
    }
}
