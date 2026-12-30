// The way from the road to a land's mine, on foot, written down four times a second and pictured every two seconds (-only mineroad): what is under their
// feet, how far under, how steep, and whether they stand on it. For a place where the check says there was no floor.
using System.Collections;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void MineRoadPart() { More["mineroad"] = t => t.MineRoadRun(); }

        IEnumerator MineRoadRun()
        {
            string land = k.Engine.View?["map"]?["here"]?.AsString() ?? ""; MineWay m; if (!mineWays.TryGetValue(land, out m)) { Say(false, "mineroad: no mine of a land's own in " + land); yield break; }
            var at = System.Array.Find(k.places, q => q.underground && q.region == land && q.id == land + ":mine") ?? System.Array.Find(k.places, q => q.underground && q.region == land && q.id.EndsWith("mine")); if (at == null) { Say(false, "mineroad: no mine is a named place"); yield break; }
            Keys(); k.clock.hour = 10f; if (Weather.Here != null) Weather.Here.Hold("clear"); yield return Put(at.at, at.facing); var u = Nearest(at.centre); if (u == null) { Say(false, "mineroad: no way in"); yield break; }
            var before = u.transform.TransformPoint(new Vector3(0f, 0.3f, 7f)); var road = m.road; string from = Route.Arg("-roadfrom"); if (from != null) { var p = from.Split(','); road = EN(float.Parse(p[0], CultureInfo.InvariantCulture), 0f, float.Parse(p[1], CultureInfo.InvariantCulture)); } said.Add("LOOK mineroad: the mouth " + (-u.Mouth.x).ToString("0.0", CultureInfo.InvariantCulture) + "E " + (-u.Mouth.z).ToString("0.0", CultureInfo.InvariantCulture) + "N h" + u.Mouth.y.ToString("0.0", CultureInfo.InvariantCulture) + ", the point before it " + (-before.x).ToString("0.0", CultureInfo.InvariantCulture) + "E " + (-before.z).ToString("0.0", CultureInfo.InvariantCulture) + "N"); road.y = w.world != null ? w.world.CoarseHeight(road.x, road.z) + 1f : at.at.y; yield return Put(road, Quaternion.LookRotation(new Vector3(before.x - road.x, 0f, before.z - road.z)).eulerAngles.y);
            bool over = false; StartCoroutine(Footing(() => over));
            if (Vector3.Distance(road, at.at) > 12f && Vector3.Distance(at.at, u.Mouth) > 9f) { yield return Leg(at.at, 2f, false); said.Add("LOOK mineroad: to where the way ends: " + (legThere ? "there" : legWrong) + ", drop " + Num(legDrop) + " m, longest without a floor " + Num(legBare) + " s, round " + legRound); }
            yield return Leg(before, 1.5f, false); over = true; Say(legThere, "mineroad: to the mouth: " + (legThere ? "there" : legWrong) + ", drop " + Num(legDrop) + " m, longest without a floor " + Num(legBare) + " s, round " + legRound);
        }
        IEnumerator Footing(System.Func<bool> over)
        {
            var c = CultureInfo.InvariantCulture; float began = Time.realtimeSinceStartup, shot = 0f; int n = 0; var body = w.GetComponent<CharacterController>(); int mask = FollowCamera.Solid & ~(1 << 2);
            while (!over())
            {
                var p = w.transform.position; RaycastHit h; string under = "NOTHING within 40 m"; if (Physics.Raycast(p + Vector3.up, Vector3.down, out h, 40f, mask, QueryTriggerInteraction.Ignore)) under = (p.y - h.point.y).ToString("0.00", c) + " m over " + h.collider.name + ", slope " + Vector3.Angle(h.normal, Vector3.up).ToString("0", c);
                RaycastHit s; string round = Physics.SphereCast(p + Vector3.up * 1.2f, 0.35f, Vector3.down, out s, 6f, mask, QueryTriggerInteraction.Ignore) ? s.collider.name + " " + (p.y - s.point.y).ToString("0.00", c) : "none"; float t = Time.realtimeSinceStartup - began;
                said.Add("LOOK foot " + t.ToString("0.0", c) + "s " + (-p.x).ToString("0.0", c) + "E " + (-p.z).ToString("0.0", c) + "N h" + p.y.ToString("0.0", c) + ": " + under + "; body " + round + (body != null && body.isGrounded ? ", stands" : ", NOT grounded") + (Floor() ? "" : ", NO FLOOR"));
                if (t >= shot) { shot = t + 2f; Snap("mineroad-" + (n++).ToString("00", c)); } yield return new WaitForSeconds(0.25f);
            }
        }
    }
}
