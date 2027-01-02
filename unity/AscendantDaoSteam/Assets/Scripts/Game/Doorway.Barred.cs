// A door that is not for everybody: the Blood Moon's great hall on its palace island lets in its own disciples, Outer and higher, and
// nobody else. Whoever is in may always leave. The engine says for whom it stands open (spots/doorAndRoot.ts, `hallOpen`); while it
// has not said, the door is as any other. The hall stands as it was built: it is known by where it is. -nobar leaves it open to all.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Doorway
    {
        const string BarredPlace = "blackwindMarsh:moonIsland", BarredUntil = "hallOpen";
        static readonly Vector2 BarredAt = new Vector2(2500f, 3290f); // 2500 west, 3290 south
        static readonly bool noBar = Route.Flag("-nobar");
        int hall = -1; bool barred; float barNext;

        /// <summary>It is shut to this cultivator.</summary>
        public bool Barred
        {
            get
            {
                if (hall < 0) { var at = transform.position; hall = !noBar && Great && room != null && room.StartsWith("Rooms/bloodHall", System.StringComparison.Ordinal) && (new Vector2(at.x, at.z) - BarredAt).sqrMagnitude < 36f ? 1 : 0; }
                if (hall == 0) return false; if (Time.time >= barNext) { barNext = Time.time + 1f; barred = School.Shows(BarredPlace, BarredUntil) == 0; } return barred;
            }
        }
    }
}
