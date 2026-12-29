// The inside of a building (docs/STEAM-BUILDING-KITS.md, "Insides"): a prefab the world builder makes from a room
// model (art/blender/steamkit/rooms.py), with where its people may be and its lamps. Doorway.cs brings it in.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class RoomPlan : MonoBehaviour
    {
        /// <summary>What of the furniture stops you.</summary>
        public GameObject solid;

        /// <summary>Boxes cannot be turned inside out: in a mirrored house they are set the right way round first.</summary>
        public void Solidify()
        {
            if (transform.lossyScale.x < 0f)
            {
                solid.transform.localScale = new Vector3(-1, 1, 1);
                foreach (var b in solid.GetComponents<BoxCollider>()) { var c = b.center; c.x = -c.x; b.center = c; }
            }
            solid.SetActive(true);
        }

        /// <summary>A place somebody may be, in the building's own frame: "sit", "meditate", "sleep" (at: the pillow), "stand" or "keep". `look`: whose it is, where it is kept for one kind of person ("elder", "disciple", "sword").</summary>
        [Serializable] public struct Place { public string act, look; /* under the ground (undergrounds.py): the name the plans of the new places use for it, and "mark", "person", "thing" or "crowd" */ public string id, kind; public Vector3 at, facing; /* from the door to it */ public Vector3[] way; }

        public Place[] places = new Place[0];
        /// <summary>The place of that name, or -1.</summary>
        public int Named(string name) { for (int i = 0; i < places.Length; i++) if (places[i].id == name && !string.IsNullOrEmpty(name)) return i; return -1; }
        /// <summary>Always the same one, where a crowd may stand, for a name that has none; or -1.</summary>
        public int Any(string name)
        {
            int n = 0; foreach (var p in places) if (p.kind == "crowd") n++; if (n == 0) return -1; int k = 0; foreach (char c in name) k = (k * 31 + c) & 0xffff; k %= n;
            for (int i = 0; i < places.Length; i++) if (places[i].kind == "crowd" && k-- == 0) return i; return -1;
        }
        public Light[] lamps = new Light[0];
        /// <summary>Daylight at a cavern's mouth or down a shaft: it goes with the hour.</summary>
        public Light[] skylights = new Light[0];
        Renderer[] parts;
        float[] share; int placed; Vector3[] hung; // of its strength, for a lamp by a wall; how many have been looked at; and where each hangs
        const float Night = 4.5f;
        bool shown = true, lit = true;

        /// <summary>Drawn only while somebody could see it: behind a shut door it costs nothing. Its lamps are lit only when you are near.</summary>
        public void Show(bool on, bool lamplit)
        {
            lamplit &= on; if (lit != lamplit) { lit = lamplit; foreach (var l in lamps) l.enabled = lit; foreach (var l in skylights) l.enabled = lit; }
            if (parts == null) parts = GetComponentsInChildren<Renderer>(true);
            if (shown == on) return;
            shown = on;
            foreach (var r in parts) r.enabled = on;
        }

        public bool Shown { get { return shown; } }

        /// <summary>Daylight comes through the paper too: the lamps do less by day.</summary>
        public void Shine(float evening, bool underground = false)
        {
            if (!underground) OffTheWalls(); // a cavern's lamps are placed by hand (CaveLamps.cs)
            for (int i = 0; i < lamps.Length; i++) lamps[i].intensity = underground ? 3.4f : Mathf.Lerp(1.4f, Night, evening) * share[i];
            foreach (var l in skylights) { l.intensity = Mathf.Lerp(7f, 1.1f, evening); l.color = Color.Lerp(new Color(0.80f, 0.90f, 1f), new Color(0.42f, 0.52f, 0.86f), evening); }
        }

        /// <summary>
        /// A lamp that hangs a hand's breadth from the wall of a small room burned a white patch on it, brighter than the paper round the flame. As with the lanterns
        /// out of doors its light stands up to a metre out from the wall instead, and gives no more than the wall can take (DayLight.cs). Two lamps at a time, once each:
        /// the room comes in before anybody can look into it, and its walls do not move. -lampsbywalls: as it was.
        /// </summary>
        void OffTheWalls()
        {
            if (share == null) { share = new float[lamps.Length]; hung = new Vector3[lamps.Length]; for (int i = 0; i < share.Length; i++) { share[i] = 1f; hung[i] = lamps[i].transform.position; } if (Route.Flag("-lampsbywalls")) placed = share.Length; }
            for (int n = 0; n < 2 && placed < share.Length; n++, placed++) lamps[placed].transform.position = DayLight.OffTheWall(hung[placed], 1f, Night, out share[placed]);
        }

        /// <summary>For the checks: every lamp has been looked at; and the most that a wall of the room gets from one of them, with which and how far it was moved.</summary>
        public bool Placed { get { return share != null && placed >= share.Length; } }
        public float Glare(out string by)
        {
            float most = 0f; by = ""; RaycastHit hit; if (share == null) return 0f;
            for (int i = 0; i < lamps.Length; i++) for (int k = 0; k < 16; k++)
                {
                    if (!DayLight.Wall(lamps[i].transform.position, k * Mathf.PI * 0.125f, 2f, out hit)) continue; float gets = lamps[i].intensity / Mathf.Max(0.0025f, hit.distance * hit.distance); if (gets <= most) continue;
                    most = gets; by = "lamp " + i + ", " + hit.distance.ToString("0.00") + " m from " + hit.collider.name + ", moved " + Vector3.Distance(hung[i], lamps[i].transform.position).ToString("0.00") + " m, part " + share[i].ToString("0.00");
                }
            return most;
        }
    }
}
