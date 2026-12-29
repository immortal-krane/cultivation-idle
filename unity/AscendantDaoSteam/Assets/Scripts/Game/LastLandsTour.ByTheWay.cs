// More that goes on by the way (Bystanders.More.cs): each of the seven at its hours, on level ground; the broom strokes, the pot pours, the tune is played, the two at
// the well part when one comes near, and the quarrel ends. No terror need live for it: the check only says so. With -nomorebystanders it must say FAIL.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void ByTheWayPart() { More["bytheway"] = t => t.ByTheWayRun(); }

        /// <summary>A place on the map, set down on the land.</summary>
        static void Lowered(ref Vector3 p)
        {
            if (p.y == 0f) foreach (var t in Terrain.activeTerrains) { var o = p - t.transform.position; if (o.x >= 0f && o.z >= 0f && o.x <= t.terrainData.size.x && o.z <= t.terrainData.size.z) p.y = t.SampleHeight(p) + t.transform.position.y; }
        }

        IEnumerator ByTheWayRun()
        {
            var a = Bystanders.Here; if (a == null) { Say(false, "bytheway: there are none"); yield break; } Weather.Here.Hold("clear"); if (TownWalkers.Here != null) TownWalkers.Here.safe = false;
            foreach (var one in new[] { new[] { "broom", "azureFoothills", "6.6" }, new[] { "tea", "azureFoothills", "11" }, new[] { "tea", "redDust", "11" }, new[] { "flute", "azureFoothills", "18.5" }, new[] { "well", "redDust", "23" }, new[] { "camp", "redDust", "11" }, new[] { "quarrel", "redDust", "12" }, new[] { "ribs", "leviathanCoast", "10" } })
            {
                string kind = one[0], land = one[1], name = kind == "tea" ? "tea in " + land : kind, shot = kind == "tea" ? "tea-" + land : kind; k.clock.hour = float.Parse(one[2], System.Globalization.CultureInfo.InvariantCulture); a.only = "nothing"; var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "bytheway: no place in " + land); continue; }
                yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(land) != null && Sites.Here != null, 60f); if (Sites.Here == null) { Say(false, "bytheway: " + land + " did not come in"); continue; } Vector3 to = Vector3.zero, along = Vector3.zero; int which = -1; bool known = false; if (LairKeeper.Here != null) LairKeeper.Here.pretend = false;
                if (kind == "well" || kind == "camp") { var s = Sites.Here.Find(kind == "well" ? "hpDebtorsWell" : "terror_" + land); if (s != null) { to = kind == "camp" && s.way != null && s.way.Length > 0 ? s.way[0] : s.stand; known = true; } }
                else if (kind == "quarrel") known = TownWalkers.Here != null && TownWalkers.Here.Road(land, gate.at, 1e6f, out to, out along, out which);
                else if (kind == "ribs") { to = Bystanders.Ribs; known = true; }
                else if (kind == "tea") { Vector3 table; yield return Until(() => Land.Now != null && Land.Now.crowd != null && Land.Now.crowd.people != null, 20f); known = a.Stand(w.transform.position, k.clock.hour, 1e6f, false, out to, out table); if (known) to += (table - to) * 0.5f; }
                else { float best = 400f; var you = w.transform.position; foreach (var d in Doorway.All) { if (d == null || d.Great || d.kind != Doorway.Kind.Teahouse || d.title == null || !d.title.StartsWith("teahouse")) continue; float off = Beings.Flat(d.DoorAt, you); if (off < best) { best = off; to = d.DoorAt + d.Outward * 3f; known = true; } } }
                if (!known) { Say(false, "bytheway: " + kind + ", no such place in " + land); continue; }
                Lowered(ref to);
                var stand = to + (kind == "well" ? new Vector3(20f, 0f, 0f) : Vector3.zero); yield return Put(stand, 0f); a.only = kind; yield return Until(() => a.Kind == kind && a.Found, 15f);
                for (int n = 0; n < 2 && kind == "quarrel" && !a.Found; n++) // not every place on a road has room for it: on to the next
                { said.Add("LOOK bytheway: quarrel, no room at place " + which + " of the road"); int was = which; if (!TownWalkers.Here.Road(land, to + along * 90f, 1e6f, out to, out along, out which) || which == was) break; Lowered(ref to); yield return Put(to, 0f); yield return Until(() => a.Kind == kind && a.Found, 15f); }
                if (!a.Found) { Say(false, "bytheway: " + name + ", no free, level place for it, or nobody to serve (the log says why)"); continue; }
                float far = kind == "well" ? 17f : kind == "quarrel" || kind == "camp" ? 13f : 5.5f; var front = Quaternion.Euler(0f, a.Yaw, 0f) * Vector3.forward; yield return Put(a.Middle + front * far, a.Yaw); /* with their back to them */ yield return LookRound(() => a.Many == a.Most, 40f); Say(a.Many == a.Most, "bytheway: " + name + ", " + a.Many + " of " + a.Most + " have come");
                k.rig.follow.yaw = a.Yaw + 180f; k.rig.follow.pitch = 10f; yield return new WaitForSeconds(2.5f); int off_ = 0; for (int i = 0; i < a.Most; i++) { var t = a.Body(i); Vector3 g; if (t == null || !Beings.Ground(t.position, 0.4f, 0.4f, false, out g) || Mathf.Abs(g.y - t.position.y) > 0.08f) off_++; } Say(off_ == 0, "bytheway: " + name + ", " + off_ + " not on the ground"); bool one_ = a.Most == 1; yield return From(EyeOn(a.Middle, a.Yaw, one_ ? 4f : 6.5f, one_ ? 1.9f : 2.5f), a.Middle + Vector3.up * 0.9f, "bytheway-" + shot); // not from behind the cultivator, who would stand before them
                if (kind == "broom") { int was = a.Strokes; yield return Until(() => a.Strokes >= was + 6, 20f); Say(a.Strokes >= was + 6, "bytheway: " + (a.Strokes - was) + " strokes of the broom"); if (a.Body(0) != null) yield return From(EyeOn(a.Body(0).position, a.Yaw, 3f, 1.7f), a.Body(0).position + Vector3.up * 0.7f, "bytheway-broom-further"); }
                if (kind == "tea") { int was = a.Poured; yield return Until(() => a.Poured > was, 60f); var t = a.Body(0); if (t != null) { var cup = t.position + t.forward * 0.5f; var eye = EyeOn(cup, t.eulerAngles.y + 100f, 2.8f, 1.7f); k.rig.follow.enabled = false; k.rig.follow.transform.SetPositionAndRotation(eye, Quaternion.LookRotation(cup + Vector3.up * 0.9f - eye)); } yield return new WaitForSeconds(1.2f); Say(a.Poured > was, "bytheway: " + name + ", a cup is poured"); yield return Shot("bytheway-" + shot + "-poured"); k.rig.follow.enabled = true; yield return null; yield return Cost("by the way, the tea (the crowd draws as few without them)", a.Hide, a.Middle + front * 7f + Vector3.up * 2.5f, a.Middle + Vector3.up); }
                if (kind == "flute") { int was = a.Played; yield return Until(() => a.Played >= was + 5, 40f); Say(a.Played >= was + 5, "bytheway: " + (a.Played - was) + " notes of the flute"); yield return From(EyeOn(a.Middle, a.Yaw + 40f, 2.8f, 1.5f), a.Middle + Vector3.up * 0.8f, "bytheway-flute-played"); }
                if (kind == "well" || kind == "quarrel")
                {
                    const int go = 2; yield return Put(a.Middle + front * 6.5f, a.Yaw + 180f); yield return Until(() => a.Leaving >= go, 15f); Say(a.Leaving >= go, "bytheway: " + kind + ", " + a.Leaving + " on their way off once one is near"); yield return new WaitForSeconds(1.8f); yield return Shot("bytheway-" + kind + "-part");
                    k.rig.follow.yaw = a.Yaw; int left = a.Most - go; if (kind == "well") k.clock.hour = 23f; yield return LookRound(() => a.Many <= left, 60f); // they walk off in the open, some past whoever came: only out of sight are they gone
                    Say(a.Many <= left, "bytheway: " + kind + ", " + a.Many + " still there, " + left + " may be"); yield return new WaitForSeconds(4f); Say(a.Many <= left, "bytheway: " + kind + ", they do not come back");
                }
                if (LairKeeper.Here != null) LairKeeper.Here.pretend = null;
            }
            a.only = null; if (TownWalkers.Here != null) TownWalkers.Here.safe = null;
        }
    }
}
