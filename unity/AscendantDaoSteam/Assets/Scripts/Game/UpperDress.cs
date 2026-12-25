// What a house has upstairs besides what its room was made with: a loom and thread for a weaver, uncut cloth over a cloth shop, a glass and a gong at
// the top of a tower. The world builder has found the place for each thing on every room (Editor/UpperRooms.cs, Core/UpperFloors.cs) and written it here,
// once for each sort of people the room may get; the house takes its own when its room is brought in. The pieces are those of RoomDress.cs.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class UpperDress : MonoBehaviour
    {
        [Serializable] public struct Thing { public string model; public Vector3 at; public float yaw; }
        /// <summary>`of`: whose house it is for (UpperFloors.Family), or "" for a tower's floor, which is the same for everybody. `variant`: every second house has the other.</summary>
        [Serializable] public struct Set { public string of; public int variant; public Thing[] things; }

        public Set[] sets = new Set[0];
        /// <summary>What the kit's own furniture downstairs says of who lives there.</summary>
        public int looms, books, beds;
        RoomPlan plan; Renderer[] parts; bool shown = true;

        void Start()
        {
            plan = GetComponent<RoomPlan>(); var door = GetComponentInParent<Doorway>(); if (plan == null || door == null) { enabled = false; return; }
            string family = UpperFloors.Family(HouseTrades.Words(door.kind.ToString(), door.use, door.trade, door.title, door.room, door.deal, looms, books, beds), door.room); int variant = Mathf.Abs(door.seed / 7) % 2;
            var made = new List<Renderer>(); bool mirrored = transform.lossyScale.x < 0f;
            foreach (var s in sets)
            {
                if (s.of != "" && s.of != family || s.variant != variant) continue;
                foreach (var t in s.things)
                {
                    var piece = Resources.Load<GameObject>("Pieces/" + t.model); var box = piece != null ? piece.GetComponent<BoxCollider>() : null; if (box == null) continue;
                    var go = Instantiate(piece, transform, false); go.name = t.model; var turn = Quaternion.Euler(0f, t.yaw, 0f); var flip = new Vector3(mirrored ? -1f : 1f, 1f, 1f); // turned the right way round again in a mirrored house
                    var mid = Vector3.Scale(box.center, flip); mid.y = 0f; go.transform.localScale = flip; go.transform.localRotation = turn; go.transform.localPosition = t.at - turn * mid; made.AddRange(go.GetComponentsInChildren<Renderer>(true));
                }
            }
            parts = made.ToArray(); if (parts.Length == 0) enabled = false; else Show();
        }

        void LateUpdate() { if (shown != plan.Shown) Show(); }
        /// <summary>Drawn when the room is: the plan looked for its parts before these were there.</summary>
        void Show() { shown = plan.Shown; foreach (var r in parts) if (r != null) r.enabled = shown; }
    }
}
