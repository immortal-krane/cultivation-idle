// The lumps of one seam in a mine's wall (MineOre.cs). Once the vein has been worked they stand back into the rock, so that little more than the dark
// holes they came out of is seen, and they come out again when the vein is whole: the same three days, and the same word of the engine's, as an outcrop
// above (GatherNode.cs). Nothing is kept for it: the save has always known which veins were picked. A seam a miner stands at is never the player's, and
// stays as it is. -fullseams: no seam ever changes, as it was.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SeamNode : MonoBehaviour
    {
        const float Pace = 0.8f; // as fast as an outcrop sinks
        Underground mine; RoomPlan.Place place; Vector3 back; string id; float spent = -1f, next;

        /// <summary>Lets the lumps of a place's seam go `deep` metres into the rock behind it once it has been worked.</summary>
        public static void On(GameObject lumps, RoomPlan plan, RoomPlan.Place place, float deep)
        {
            if (Route.Flag("-fullseams")) return; var mine = plan.GetComponentInParent<Underground>(); if (mine == null) return;
            var n = lumps.AddComponent<SeamNode>(); n.mine = mine; n.place = place; n.back = place.facing.normalized * deep;
        }

        void Update()
        {
            // Whose vein it is waits for the land's kept places to be in.
            if (id == null) { if (Time.time < next || mine.Plan == null) return; next = Time.time + 0.5f; id = Acts.Vein(mine, place); if (id == null) return; }
            float want = Acts.Bare(id) ? 1f : 0f; if (spent == want) return;
            spent = spent < 0f ? want : Mathf.MoveTowards(spent, want, Time.deltaTime * Pace); // as one comes in it already is as it is
            transform.localPosition = back * Mathf.SmoothStep(0f, 1f, spent);
        }
    }
}
