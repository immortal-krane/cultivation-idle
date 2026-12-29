// The cultivator's beast beside a fight and left waiting, as somebody standing there would see it (-only mountstands -shots): how it stands while they fight a
// few steps from it, that nothing is fought through it, that it does not come when called, and that it lets itself down in a place where nobody's way goes by, so
// that nobody stands before it in the picture. The first half wants a cultivator who can fight at the Lower Terraces (the account `hunter` of test-lives.cjs).
using System;
using System.Collections;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MountStandsPart() { More["mountstands"] = t => t.MountStandsRun(); }

        IEnumerator MountStandsRun()
        {
            var m = Mount.Here; if (m == null) { said.Add("LOOK mountstands: no mount on this save"); yield break; } if (m.Ridden) { m.Leave(); yield return new WaitForSeconds(1f); } var body = m.GetComponentInChildren<BeastMotion>(); Weather.Here.Hold("clear"); k.clock.hour = 10f; const string Home = "azureFoothills";
            var gate = Array.Find(k.places, q => q.region == Home && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "mountstands: no arrival in the Foothills"); yield break; } yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Home) != null && Land.Of(Home).crowd != null, 60f); var land = Land.Of(Home); if (land == null) { Say(false, "mountstands: the Foothills did not come in"); yield break; }

            // Left waiting, where nobody's way or place is within 9 m.
            var crowd = land.crowd; bool alone = false; var at = Vector3.zero; int solid = FollowCamera.Solid & ~(1 << 2);
            for (float r = 30f; r <= 140f && !alone; r += 6f) for (int a = 0; a < 24 && !alone; a++)
            {
                var p = gate.at + Quaternion.Euler(0f, a * 15f, 0f) * Vector3.forward * r; RaycastHit hit; bool hot; if (!Physics.Raycast(p + Vector3.up * 50f, Vector3.down, out hit, 100f, solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.985f || Mathf.Abs(hit.point.y - gate.at.y) > 20f || Waters.Over(hit.point, out hot) > hit.point.y - 0.2f) continue;
                if (Physics.CheckSphere(hit.point + Vector3.up * 2.6f, 2.2f, solid, QueryTriggerInteraction.Ignore) || Wilds.Grown(hit.point, hit.point, 5f) || crowd != null && Passed(crowd, hit.point, 9f)) continue; alone = true; at = hit.point;
            }
            if (!alone) said.Add("LOOK mountstands: no level place within 140 m of the gate that nobody passes, so it was not left waiting"); else
            {
                yield return Put(at + Vector3.up * 0.1f, 0f); yield return PutMount(m, at + Vector3.right * 2.2f, 90f); var stood = m.transform.position; float high = body != null ? body.transform.localPosition.y : 0f; yield return Put(at + Vector3.back * 13f, 0f); m.transform.SetPositionAndRotation(stood, Quaternion.Euler(0f, 90f, 0f)); int near = 0; bool down = false;
                for (float end = Time.realtimeSinceStartup + 100f; Time.realtimeSinceStartup < end && !down;) { if (crowd != null && crowd.Anyone(m.transform.position, 5f)) near++; down = body != null && body.settled > 0.95f; yield return new WaitForSeconds(0.5f); }
                float moved = Level_(m.transform.position - stood).magnitude; Say(down && moved < 0.5f, "mountstands: left alone it lets itself down" + (down ? " by " + (high - body.transform.localPosition.y).ToString("0.00") + " m" : ": NOT in 100 s") + ", " + moved.ToString("0.0") + " m from where it was left"); Say(near == 0, "mountstands: nobody comes within five metres of it all the while" + (near == 0 ? "" : ": somebody did, for " + (near * 0.5f).ToString("0") + " s"));
                var mid = m.transform.position + Vector3.up * 0.9f; yield return From(mid + m.transform.right * 5f + Vector3.up * 0.5f, mid, "mountstands-waits-side"); yield return From(mid + m.transform.forward * 5f + m.transform.right * 1.5f + Vector3.up * 0.5f, mid, "mountstands-waits-front");
                if (Seen.Can) { float share = 0f; var f = k.rig.follow; f.enabled = false; f.transform.position = Clear(mid + m.transform.right * 5f + Vector3.up * 0.5f, mid, "mountstands"); f.transform.rotation = Quaternion.LookRotation(mid - f.transform.position); yield return new WaitForSeconds(1f); yield return Seen.Of(m.transform, v => share = v); f.enabled = true; Say(share > 0.6f, "mountstands: " + (share * 100f).ToString("0") + "% of it stands clear in its picture"); }
            }

            // Beside a fight.
            if (!Throwaway("mountstands")) yield break; Hands_(); var h = Hunts.Here; var site = land.sites != null ? land.sites.Find("lowerTerraces") : null; if (h == null || site == null || !k.Engine.Hunts) { said.Add("LOOK mountstands: no hunt to be had here, so it stood beside none"); yield break; }
            yield return Put(site.stand, site.yaw); Quarry foe = null; yield return Fighter(h, 60f, q => foe = q); if (foe == null) { said.Add("LOOK mountstands: nothing that fights came in a minute, so it stood beside no fight"); yield break; }
            yield return UpTo(foe, 11f, 20f); if (!foe.Alive || h.Herd == null) yield break; var way = Level_(foe.At - w.transform.position).normalized; yield return PutMount(m, w.transform.position + Vector3.Cross(Vector3.up, way) * 3f, Turn_(way)); int starts = m.Starts; var was = m.transform.position; yield return BladeOut(); yield return Until(() => foe.Fights || !foe.Alive, 12f);
            m.Call(); yield return new WaitForSeconds(0.4f); string word = k.Hud.Toasted; Say(!m.Coming && word.Contains("keeps away from the fight"), "mountstands: called in the middle of it, it does not come, and it is said: \"" + word + "\"");
            float through = 99f, minds = 0f, all = 0f; bool shot = false; int off = h.DrivenOff; StartCoroutine(ToTheEnd(h, foe, 45f));
            for (float end = Time.realtimeSinceStartup + 45f; foe.Alive && h.Herd != null && h.DrivenOff == off && Time.realtimeSinceStartup < end;) { all += Time.deltaTime; if (foe.beast != null) through = Mathf.Min(through, foe.Edge(m.transform.position)); if (body != null) minds = Mathf.Max(minds, body.minds); if (!shot && all > 2f && foe.beast != null) { shot = true; var mid = (w.transform.position + m.transform.position) * 0.5f + Vector3.up; yield return From(mid - way * 6f + Vector3.up * 1.2f, mid, "mountstands-fight"); } yield return null; }
            Say(through > 0.3f, "mountstands: in " + all.ToString("0") + " s of a fight beside it the beast they fight comes no nearer to its middle than " + through.ToString("0.0") + " m" + (through > 0.3f ? "" : ": it stood in it")); Say(m.Starts > starts || minds > 0.3f, "mountstands: it minds the fight: its head up " + (minds * 100f).ToString("0") + "%, " + (m.Starts - starts) + " starts"); said.Add("LOOK mountstands: it stands " + Level_(m.transform.position - was).magnitude.ToString("0.0") + " m from where it was as the fight began; whether so near a beast ought to back away is for whoever judges mountstands-fight");
        }

        /// <summary>Whether anybody's round, place or way home comes that near.</summary>
        static bool Passed(Crowd c, Vector3 p, float within)
        {
            if (c.people == null) return false; float r = within * within; foreach (var one in c.people) { if (one.path != null) foreach (var o in one.path) if (Level_(o - p).sqrMagnitude < r) return true; if (one.home != null) foreach (var o in one.home) if (Level_(o - p).sqrMagnitude < r) return true; }
            return false;
        }

        /// <summary>The beast set down on the ground there, with a moment to find its feet.</summary>
        static IEnumerator PutMount(Mount m, Vector3 at, float yaw) { RaycastHit hit; if (Physics.Raycast(at + Vector3.up * 3f, Vector3.down, out hit, 8f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = hit.point; m.transform.SetPositionAndRotation(at, Quaternion.Euler(0f, yaw, 0f)); yield return new WaitForSeconds(0.5f); }
    }
}
