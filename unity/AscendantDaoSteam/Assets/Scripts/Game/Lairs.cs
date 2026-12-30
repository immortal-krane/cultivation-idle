// The places where a terror lives that have rooms behind them: Whitefang's ice cave in Frostpeak, the noon tomb in the Mirage Sands (lairs.py)
// and the hall under the Grandmother's hollow tree in the Venom Jungle (cellars.py). Their mouths have stood shut in the built lands; here each gets its way in as its ground comes in, and loses it with it.
//
// It goes by the terror's own lair and by nothing else: the other mouths that are made after the same two models stay what they are. No
// land is built again for it, nothing in one is moved, and nothing is kept in a save: one made down there is made at the mouth, as in any
// cavern (Underground.cs). The terror is met outside as before, and while it is on them nobody is let in (Hunts.Pinned).
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Lairs : MonoBehaviour
    {
        internal sealed class Lair
        {
            public string land, site, model, room, title;
            /// <summary>In the mouth's own frame: where the dark takes one in, and where one comes out.</summary>
            public float dark, outside;
            /// <summary>How high the cavern lies: clear below the lowest ground and water of its land, where the land's mine lies too.</summary>
            public float level;
            public System.Func<bool> open;
            /// <summary>How many things in it have words of their own (Stories.Below.cs).</summary>
            public int reads = 4;
            internal Underground way; internal bool told;
        }

        internal static readonly Lair[] All =
        {
            new Lair { land = "frostpeak", site = "terror_frostpeak", model = "iceDen", room = "cavernIceDen", title = "the ice cave above the last cairn", dark = -1.6f, outside = 2.2f, level = -37.9f },
            new Lair { land = "mirageSands", site = "terror_mirageSands", model = "tombMouth", room = "cavernNoonTomb", title = "the tomb that shows at noon", dark = -0.2f, outside = 3.4f, level = -70.5f, open = () => NoonTomb.Noon },
            new Lair { land = "venomJungle", site = "terror_venomJungle", model = "hollowTree", room = "cavernHollowTree", title = "the hall in the hollow tree", dark = -5.6f, outside = -2.5f, level = -71f, reads = 0 },
        };

        const float Near = 170f;
        float look;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode) return;
            var go = new GameObject("Lairs"); DontDestroyOnLoad(go); go.AddComponent<Lairs>();
        }

        void Update()
        {
            if (Time.unscaledTime < look) return; look = Time.unscaledTime + 0.8f; var cam = Camera.main; var world = TileStreamer.World; if (cam == null || world == null) return;
            foreach (var l in All)
            {
                if (l.way != null) continue; var land = Land.Of(l.land); var s = land != null && land.sites != null ? land.sites.Find(l.site) : null;
                if (s == null || (s.at - cam.transform.position).sqrMagnitude > Near * Near || !world.ReadyRound(s.at, 20f)) continue;
                var mouth = NoonTomb.Mouth(s.at, l.model); if (mouth != null) Open(l, mouth);
                else if (!l.told) { l.told = true; Debug.LogWarning("[Lairs] no " + l.model + " stands at " + s.at.ToString("0.0") + ": no way in to " + l.title); }
            }
        }

        static void Open(Lair l, Transform mouth)
        {
            var u = mouth.GetComponent<Underground>(); if (u != null) { l.way = u; return; } // the land has one built in
            u = mouth.gameObject.AddComponent<Underground>(); u.room = "Rooms/" + l.room; u.title = l.title; u.open = l.open;
            u.seed = Mathf.Abs(Mathf.RoundToInt(mouth.position.x * 13f + mouth.position.z * 7f));
            u.entry = new Bounds(new Vector3(0f, 1.5f, l.dark), new Vector3(3.4f, 3f, 1.3f)); u.outside = new Vector3(0f, 0.1f, l.outside); u.below = new Vector3(0f, l.level - mouth.position.y, l.dark);
            l.way = u;
        }
    }
}
