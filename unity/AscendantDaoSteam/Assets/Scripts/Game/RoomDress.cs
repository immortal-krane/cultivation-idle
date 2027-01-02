// What a house of a trade has that its furnished room has not: an anvil in a smithy, a whetstone at the weapon seller's. The room models are
// made for five trades and a dwelling; the rest is put in here, one to four pieces of the kit against a free bit of wall, off every way through the
// room (Core/HouseKinds.cs says which and finds the place; Editor/HouseDeal.cs makes the pieces). Nothing is put anywhere until the engine
// says it knows such a house: until the owner lets a kind into the game, every room is as it was.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    sealed class RoomDress : MonoBehaviour
    {
        internal Doorway door; internal RoomPlan plan;
        static SaveKeeper keeper; internal static SaveKeeper Keeper { get { if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>(); return keeper; } } Renderer[] parts; bool shown = true; float next;

        void Update()
        {
            if (parts != null) { if (plan == null) { enabled = false; return; } if (shown != plan.Shown) { shown = plan.Shown; foreach (var r in parts) if (r != null) r.enabled = shown; } return; }
            if (Time.unscaledTime < next) return; next = Time.unscaledTime + 0.25f; if (door == null || plan == null) { enabled = false; return; }
            if (Keeper == null) return;
            bool sure; string word = RoomThings.Word(keeper, door, out sure); if (word == null && !sure) return;
            var things = word == null ? new List<HouseKinds.Found>() : new List<HouseKinds.Found>(RoomThings.Things(door, plan, word, door.within)); things.AddRange(RoomThings.Hung(door, plan, things));
            var made = new List<Renderer>(); bool mirrored = plan.transform.lossyScale.x < 0f;
            foreach (var f in things)
            {
                if (f.model == null) continue; var piece = Piece(f.model); if (piece == null) continue;
                var box = piece.GetComponent<BoxCollider>(); var turn = Quaternion.Euler(0f, f.yaw, 0f); var flip = new Vector3(mirrored ? -1f : 1f, 1f, 1f); // turned the right way round again in a mirrored house
                var mid = Vector3.Scale(box.center, flip); mid.y = 0f; var go = Put(piece, plan.transform, f.thing, new Vector3(f.x, f.y, f.z) - turn * mid, turn, flip); made.AddRange(go.GetComponentsInChildren<Renderer>(true));
            }
            parts = made.ToArray(); if (parts.Length == 0) enabled = false;
        }

        /// <summary>Set down switched off and turned first: a box that wakes inside out in a mirrored house is measured wrong, and says so.</summary>
        internal static GameObject Put(GameObject piece, Transform under, string name, Vector3 at, Quaternion turn, Vector3 flip)
        {
            var wait = new GameObject("Not yet"); wait.SetActive(false); var go = Instantiate(piece, wait.transform, false); go.name = name;
            go.transform.localScale = flip; go.transform.localRotation = turn; go.transform.localPosition = at; go.transform.SetParent(under, false); Destroy(wait); return go;
        }

        // ------------------------------------------------------------------ the pieces

        static readonly Dictionary<string, GameObject> pieces = new Dictionary<string, GameObject>();
        /// <summary>A piece of the kit as the world builder made it for a room, or null: none of that name was made.</summary>
        static GameObject Piece(string model) { GameObject g; if (!pieces.TryGetValue(model, out g) || g == null) pieces[model] = g = Resources.Load<GameObject>("Pieces/" + model); return g; }
        /// <summary>How large it is.</summary>
        internal static HouseKinds.Size? SizeOf(string model)
        {
            var g = Piece(model); var box = g != null ? g.GetComponent<BoxCollider>() : null; return box == null ? (HouseKinds.Size?)null : new HouseKinds.Size { w = box.size.x, d = box.size.z, h = box.center.y + box.size.y * 0.5f };
        }
    }
}
