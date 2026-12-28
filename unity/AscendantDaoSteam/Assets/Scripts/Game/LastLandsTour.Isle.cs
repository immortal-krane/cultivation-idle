// The Island That Breathes shows that it does (-only isle): it rises and sinks far enough to be seen, carries whoever stands on it, and has a sign for those far off.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void IslePart() { More["isle"] = t => t.IsleRun(); }

        IEnumerator IsleRun()
        {
            Keys(); k.Hud.CloseAll(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); var there = EN(9774f, 0f, -3294f);
            var from = k.places.Where(p => p.region == "thousandIsles" && !p.underground && Low(p.at - there).magnitude > 400f && Low(p.at - there).magnitude < 1300f).OrderBy(p => Low(p.at - there).sqrMagnitude).FirstOrDefault(); if (from == null) { Say(false, "isle: no place to look at it from"); yield break; }
            yield return Put(from.at, from.facing); yield return Until(() => Wonders.Here != null && Wonders.Here.Awake_.Any(a => a.EndsWith("hpTurtleIsle")), 20f); Say(Wonders.Here.Awake_.Any(a => a.EndsWith("hpTurtleIsle")), "isle: seen from " + from.title + ", " + Low(from.at - there).magnitude.ToString("0") + " m off, it is awake");
            yield return Until(() => Breathing.Phase > 0.12f && Breathing.Phase < 0.2f, 16f); there.y = 4f; yield return From(w.transform.position + Vector3.up * 6f, there, "isle-afar");
            var kept = k.Spot("thousandIsles", "hpTurtleIsle"); if (kept == null) { Say(false, "isle: it is not a kept place"); yield break; } yield return Put(kept.at, kept.facing); yield return Until(() => FindAnyObjectByType<Breathing>() != null, 20f); var isle = FindAnyObjectByType<Breathing>(); if (isle == null) { Say(false, "isle: nothing breathes there"); yield break; }
            RaycastHit top; var over = isle.transform.position + new Vector3(3.4f, 30f, 3.4f); if (Physics.Raycast(over, Vector3.down, out top, 40f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) yield return Put(top.point + Vector3.up * 0.05f, 0f);
            float low = 1e6f, high = -1e6f, off = 0f, first = w.transform.position.y - isle.transform.position.y; for (float t = 0f; t < Breathing.Breath + 1f; t += Time.deltaTime) { yield return null; float y = isle.transform.position.y; low = Mathf.Min(low, y); high = Mathf.Max(high, y); off = Mathf.Max(off, Mathf.Abs(w.transform.position.y - y - first)); }
            Say(high - low > 1.5f && high - low < 1.7f, "isle: in one breath it goes " + (high - low).ToString("0.00") + " m from low to high"); Say(off < 0.25f, "isle: whoever stands on it is carried, never more than " + off.ToString("0.00") + " m off"); yield return Shot("isle-on");
            if (top.collider == null) { Say(false, "isle: no ground was found on it"); yield break; }
            // Kept at the top and gone back to at the bottom, and the other way round, as a save opened at another moment.
            foreach (bool high_ in new[] { true, false })
            {
                Func<float, IEnumerator> at = phase => Until(() => Mathf.Abs(Mathf.DeltaAngle(Breathing.Phase * 360f, phase * 360f)) < 6f, 16f);
                yield return at(high_ ? 0f : 0.5f); yield return new WaitForSeconds(0.6f); var keeps = k.Where; float lies = keeps.y - isle.transform.position.y; yield return at(high_ ? 0.5f : 0f); k.rig.ReturnNear(keeps, 0f); yield return null; yield return Until(() => !k.rig.Holding, 60f); w.enabled = true; yield return new WaitForSeconds(0.5f);
                float side = Low(w.transform.position - keeps).magnitude; Say(side < 0.6f && k.rig.Landed == "where they left off", "isle: kept at the " + (high_ ? "top" : "bottom") + " of a breath (" + lies.ToString("0.00") + " m over its foot), gone back to at the other end: " + k.rig.Landed + ", " + side.ToString("0.0") + " m aside");
            }
            // Out into the water at the top of a breath, as far as it lets one; then the island sinks under them.
            var outward = new Vector3(0.75f, 0f, 0.66f).normalized; if (Physics.Raycast(isle.transform.position + outward * 11.5f + Vector3.up * 30f, Vector3.down, out top, 40f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore))
            {
                yield return Until(() => Breathing.Phase > 0.8f && Breathing.Phase < 0.85f, 16f); yield return Put(top.point + Vector3.up * 0.05f, 0f); yield return Until(() => Breathing.Phase > 0.86f && Breathing.Phase < 0.92f, 16f); float yaw = Mathf.Atan2(outward.x, outward.z) * Mathf.Rad2Deg; k.rig.follow.yaw = yaw; var began = w.transform.position;
                InputSystem.QueueStateEvent(Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState(Key.W)); float deepest = 0f; for (float t = 0f; t < 3.5f; t += Time.deltaTime) yield return null; InputSystem.QueueStateEvent(Keyboard.current, new UnityEngine.InputSystem.LowLevel.KeyboardState());
                for (float t = 0f; t < Breathing.Breath; t += Time.deltaTime) { yield return null; bool hot; deepest = Mathf.Max(deepest, Waters.Over(w.transform.position, out hot) - w.transform.position.y); } float walked = Low(w.transform.position - began).magnitude;
                Say(walked > 0.3f && deepest < Waters.Wade + 0.2f, "isle: having waded " + walked.ToString("0.0") + " m out at its highest, one stands " + deepest.ToString("0.00") + " m deep at its lowest, " + Waters.Wade.ToString("0.00") + " is what can be waded");
            }
        }
    }
}
