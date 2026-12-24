// Landings: where a boat may be taken over the open sea (Ferry.cs). A region's plan says:
//
//   "ferries"  [{ id, at (on a pier, or on the shore), facing (the way one steps off, a compass bearing), to (the other landing's id),
//                where (its name to a player), over ([east, north], about where it lies) }]
//
// The pier and the boat are the plan's own ("posts", "afloat"); this puts down only the spot one stands on.
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        static void FerryTile(int a, int b)
        {
            var list = land.plan["ferries"]; if (list == null) return;
            foreach (var j in list.Items)
            {
                var c = U(EN(j["at"])); if (!InTile(c, a, b)) continue;
                // On the pier's deck if there is one here, else on the ground.
                Physics.SyncTransforms(); float y = Hat(c.x, c.y); RaycastHit hit;
                if (Physics.Raycast(new Vector3(c.x, y + 30f, c.y), Vector3.down, out hit, 60f, ~0, QueryTriggerInteraction.Ignore)) y = Mathf.Max(y, hit.point.y);
                if (y < SeaLevel) { report.Add("    a landing under water: " + j["id"].AsString()); continue; }
                float to = Num(j, "facing", 0) * Mathf.Deg2Rad; var over = U(EN(j["over"]));
                var f = new GameObject("Landing " + j["id"].AsString()).AddComponent<AscendantDao.Game.Ferry>();
                f.transform.SetPositionAndRotation(new Vector3(c.x, y + 0.05f, c.y), Quaternion.LookRotation(new Vector3(-Mathf.Sin(to), 0, -Mathf.Cos(to))));
                landed[j["id"].AsString()] = f.transform.position; f.id = j["id"].AsString(); f.to = j["to"].AsString(); f.where = j["where"].AsString(); f.over = new Vector3(over.x, 0, over.y);
            }
        }
    }
}
