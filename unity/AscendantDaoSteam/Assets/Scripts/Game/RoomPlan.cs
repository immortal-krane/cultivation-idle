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
            foreach (var l in lamps) l.intensity = underground ? 3.4f : Mathf.Lerp(1.4f, 4.5f, evening);
            foreach (var l in skylights) { l.intensity = Mathf.Lerp(7f, 1.1f, evening); l.color = Color.Lerp(new Color(0.80f, 0.90f, 1f), new Color(0.42f, 0.52f, 0.86f), evening); }
        }
    }
}
