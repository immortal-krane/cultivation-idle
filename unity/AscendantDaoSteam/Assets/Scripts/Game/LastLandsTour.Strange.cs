// The hurt porter at the roadside, the old one who never breaks through, and the fisherman who stands on the water when alone (Bystanders.Strange.cs; -only strange).
// With -nostrangers it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StrangePart() { More["strange"] = t => t.StrangeRun(); }

        /// <summary>Dry ground some way from there, where one can stand and look back.</summary>
        static bool DryBy(Vector3 p, float far, out Vector3 at)
        {
            bool hot; at = p; for (int i = 0; i < 24; i++) { var q = p + Quaternion.Euler(0f, i * 15f, 0f) * Vector3.forward * far; if (Beings.Ground(q, 9f, 9f, true, out at) && Waters.Over(at, out hot) < at.y - 0.3f && Beings.Room(at) && !Physics.Linecast(at + Vector3.up * 1.6f, p + Vector3.up * 1.4f, Beings.Solid, QueryTriggerInteraction.Ignore)) return true; } return false;
        }

        IEnumerator StrangeRun()
        {
            var a = Bystanders.Here; if (a == null) { Say(false, "strange: there are none"); yield break; } Weather.Here.Hold("clear"); k.Hud.CloseAll(); float wasHour = k.clock.hour;
            foreach (var one in new[] { new[] { "hurt", "azureFoothills", "11" }, new[] { "stuck", "azureFoothills", "12" }, new[] { "angler", "willowmere", "17" } })
            {
                string kind = one[0], land = one[1]; k.clock.hour = float.Parse(one[2], System.Globalization.CultureInfo.InvariantCulture); a.only = "nothing"; var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "strange: no place in " + land); continue; }
                yield return Put(gate.at, gate.facing); yield return Until(() => Sites.Here != null && Sites.Here.region == land, 60f); if (Sites.Here == null) { Say(false, "strange: " + land + " did not come in"); continue; } Vector3 to = Vector3.zero, along; int which; bool known = false;
                if (kind == "hurt") known = TownWalkers.Here != null && TownWalkers.Here.Road(land, gate.at, 1e6f, out to, out along, out which); else foreach (var s in Sites.Here.sites) if (kind == "stuck" ? s.id == "seatKnoll" : s.kind == "fish") { to = s.stand; known = true; break; }
                if (!known) { Say(false, "strange: " + kind + ", no such place in " + land); continue; } if (to.y == 0f) foreach (var t in Terrain.activeTerrains) { var o = to - t.transform.position; if (o.x >= 0f && o.z >= 0f && o.x <= t.terrainData.size.x && o.z <= t.terrainData.size.z) to.y = t.SampleHeight(to) + t.transform.position.y; }
                yield return Put(to, 0f); a.only = kind; yield return Until(() => a.Kind == kind && a.Found, 15f); if (!a.Found) { Say(false, "strange: " + kind + ", no free, level place for it (the log says why)"); continue; }
                Vector3 stand; float far = kind == "angler" ? 31f : 8f; if (!DryBy(a.Middle, far, out stand)) { Say(false, "strange: " + kind + ", nowhere to look at it from"); continue; } yield return Put(stand, Beings.Yaw(stand - a.Middle)); yield return Until(() => a.Many == a.Most, 25f); Say(a.Many == a.Most, "strange: " + kind + ", " + a.Many + " of " + a.Most + " have come"); if (a.Many == 0) continue;
                k.rig.follow.yaw = Beings.Yaw(a.Middle - w.transform.position); k.rig.follow.pitch = 9f; yield return new WaitForSeconds(2.5f); var by = w.transform.position - a.Middle; by.y = 0f; by = by.normalized; var body = a.Body(0); Vector3 g; bool hot;
                if (kind == "hurt")
                {
                    Say(body != null && Beings.Ground(body.position, 0.4f, 0.4f, false, out g) && Mathf.Abs(g.y - body.position.y) < 0.08f, "strange: the hurt one sits on the ground"); yield return From(a.Middle + by * 3.4f + Vector3.up * 1.5f, a.Middle + Vector3.up * 0.5f, "strange-hurt"); yield return From(a.Middle + by * 1.5f + Vector3.up * 0.9f, a.Middle + Vector3.up * 0.4f, "strange-hurt-near");
                    var other = a.Body(1); yield return Put(a.Middle + by * 2.8f, Beings.Yaw(-by)); yield return new WaitForSeconds(2f); Say(other != null && Mathf.Abs(Mathf.DeltaAngle(other.eulerAngles.y, Beings.Yaw(w.transform.position - other.position))) < 25f, "strange: the other gets up and looks at whoever comes"); yield return Shot("strange-hurt-met");
                }
                else if (kind == "stuck")
                {
                    int was = a.Failed; yield return new WaitForSeconds(16f); yield return From(a.Middle + by * 4f + Vector3.up * 1.6f, a.Middle + Vector3.up * 0.7f, "strange-stuck-gathers"); yield return Until(() => a.Failed > was, 40f); Say(a.Failed > was, "strange: the old one has failed again"); yield return new WaitForSeconds(0.6f); yield return Shot("strange-stuck-lost");
                    var sat = body != null ? body.position : Vector3.zero; yield return Until(() => body == null || Beings.Flat(body.position, sat) > 1f, 14f); Say(body != null && Beings.Flat(body.position, sat) > 1f, "strange: and goes to the stone"); yield return new WaitForSeconds(5f); if (body != null) yield return From(body.position + (body.position - a.Middle).normalized * -2.4f + Vector3.up * 1.7f, body.position + body.forward * 0.8f + Vector3.up * 0.6f, "strange-stuck-stone");
                    yield return Until(() => body == null || Beings.Flat(body.position, sat) < 0.2f, 20f); Say(body != null && Beings.Flat(body.position, sat) < 0.2f, "strange: and sits down where they sat"); yield return Cost("the old one who sits", a.Hide, a.Middle + by * 6f + Vector3.up * 2f, a.Middle + Vector3.up * 0.7f);
                }
                else
                {
                    yield return Until(() => a.Afloat >= 1f, 30f); yield return new WaitForSeconds(1f); float top = body != null ? Waters.Over(body.position, out hot) : 0f; Say(a.Afloat >= 1f && body != null && Mathf.Abs(body.position.y - top) < 0.12f, "strange: alone, the fisherman stands out on the water"); yield return Shot("strange-angler-far"); if (body != null) yield return From(body.position + by * 7f + Vector3.up * 1.6f, body.position + Vector3.up, "strange-angler-on-water");
                    if (DryBy(a.Middle, 7f, out stand)) yield return Put(stand, Beings.Yaw(a.Middle - stand)); else yield return Put(a.Middle + by * 7f, Beings.Yaw(-by)); yield return Until(() => a.Afloat <= 0f, 14f); yield return new WaitForSeconds(1.5f); Say(a.Afloat <= 0f && body != null && Beings.Ground(body.position, 0.4f, 0.4f, false, out g) && Mathf.Abs(g.y - body.position.y) < 0.1f, "strange: and is on the bank when one comes"); yield return From(a.Middle + by * 4f + Vector3.up * 1.7f, a.Middle + Vector3.up, "strange-angler-bank");
                }
            }
            a.only = null; k.clock.hour = wasHour;
        }
    }
}
