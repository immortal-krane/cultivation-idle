// A cavern's second mouth, out in the land (Underground.cs, `into`). In a land's plan:
//   "backways" [{ "cavern": its prefab under Rooms ("cavernDen"), "at": [east, north], "facing": degrees, "model": the mouth it is seen by,
//                 "title": what the first mouth is called, "place": the new place it is the inside of, if it is one }]
// The cavern has a point "mouth2", a step inside its second opening and looking in. The first mouth stays as it is. In at one and out at the
// other; the two must stand within 600 m, so that the ground at the far one is in.
// With "first": true it is the cavern's first mouth, for a cavern no mouth of the kit leads to by itself (cavernSmugglers, cavernHerbGarden).
using UnityEditor;
using UnityEngine;
using AscendantDao.Game;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>A mouth that leads in, or the plain cave mouth, which elsewhere waits for its place's own cavern.</summary>
        static bool Mouthed(string model, out System.Collections.Generic.KeyValuePair<string, Vector2> to)
        {
            if (Leads(model, out to)) return true; to = new System.Collections.Generic.KeyValuePair<string, Vector2>("", new Vector2(-1.7f, 1.6f)); return model == "caveMouth";
        }

        static void BackWays(System.Func<Vector3, bool> inside)
        {
            var list = land.plan["backways"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                string room = j["cavern"].AsString(), model = j["model"].AsString(); var c = U(EN(j["at"])); var at = OnGround(c); if (!inside(at)) continue;
                var made = AssetDatabase.LoadAssetAtPath<GameObject>(RoomDir + room + ".prefab"); var plan = made != null ? made.GetComponent<RoomPlan>() : null;
                bool first = j["first"] != null; if (plan == null || !first && plan.Named("mouth2") < 0) { report.Add("    NO SECOND MOUTH in " + room + ": it has no point mouth2"); continue; }
                var v = AnyVariant(model); System.Collections.Generic.KeyValuePair<string, Vector2> to; if (v == null || !Mouthed(model, out to)) { report.Add("    a second mouth of " + room + ": " + model + (v == null ? " is not in the kit" : " is no mouth")); continue; }
                float yaw = Num(j, "facing", 0f) + 180f; var root = new GameObject("Back way " + room); root.transform.SetPositionAndRotation(at, Quaternion.Euler(0, yaw, 0)); CameraShape(KitStreet.Place(root.transform, v, kitMat, at, yaw, false).transform, v);
                var u = root.AddComponent<Underground>(); u.room = "Rooms/" + room; u.into = first ? "" : "mouth2"; u.second = !first; u.title = j["title"] != null ? j["title"].AsString() : room; u.seed = Mathf.Abs(Mathf.RoundToInt(at.x * 13f + at.z * 7f));
                u.entry = Dark(model, to.Value.x); u.outside = new Vector3(0, 0.1f, to.Value.y); u.below = new Vector3(0, lo - at.y - 30f, to.Value.x); if (j["place"] != null) { u.place = j["place"].AsString(); Below(u); }
                report.Add((first ? "  the mouth of " : "  a second mouth of ") + room + " at " + (-at.x).ToString("0") + " E, " + (-at.z).ToString("0") + " N");
            }
        }
    }
}
