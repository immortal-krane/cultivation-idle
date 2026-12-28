// Looking into a jar, a barrel or a basket that stands in a street: a line of words and no goods. It asks the engine nothing, tells it
// nothing and keeps nothing. Only one in four may be looked into, always the same ones, only by somebody who has stopped by it, and
// each once until the game is started again: a street must not be full of words. Off with -nojars.
//
// The builder names what it sets down (FoothillsDress.cs), and gives goods a box to stop at: both are read here.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(57)] // after Rest: a seat goes first
    public sealed class Peek : MonoBehaviour
    {
        const float Reach = 0.9f, Look = 0.25f, Still = 0.3f; const int OneIn = 4;
        static readonly string[] Kinds = { "goodsJars", "goodsBarrels", "goodsBaskets" }, Asks = { "Look into the jar", "Look into the barrel", "Look into the basket" };
        static readonly string[][] Lines =
        {
            new[] { "Pickled greens. Your eyes water.", "Rice wine, and a fly that died happy.", "Empty. It still smells of plums.", "Lamp oil, nearly full. You put the lid back with care." },
            new[] { "Rainwater. Your own face looks up, with the sky behind it.", "Salt fish, packed head to tail.", "Dry beans to the brim. Somebody has written a number in them with a finger." },
            new[] { "Straw, and one egg nobody has found yet.", "Onions.", "Straw, pressed flat where a cat sleeps." },
        };

        public static Peek Here { get; private set; }
        public static bool Says { get { return Here != null && Here.told; } }
        /// <summary>For the checks: how many were looked into.</summary>
        public int Looked { get { return done.Count; } }

        SaveKeeper keeper; Walker walker; BoxCollider near; int kind; bool told; float still, look, took = -9f; readonly HashSet<Vector3Int> done = new HashSet<Vector3Int>();
        static Collider[] found = new Collider[64]; readonly Dictionary<Collider, int> known = new Dictionary<Collider, int>();

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null || Route.Flag("-nojars")) return; var go = new GameObject("Peek"); DontDestroyOnLoad(go); Here = go.AddComponent<Peek>(); }
        void OnDestroy() { if (Here == this) Here = null; }

        static Vector3Int Key(Collider c) { return Vector3Int.RoundToInt(c.transform.position * 4f); }
        static uint Own(Collider c) { var p = Key(c); return ((uint)p.x * 73856093u ^ (uint)p.y * 19349663u ^ (uint)p.z * 83492791u) >> 4; }

        /// <summary>Which of the three it is, or -1: also for those that are never asked about. A name is read once for each.</summary>
        int KindOf(Collider c)
        {
            int k; if (known.TryGetValue(c, out k)) return k; if (known.Count > 600) known.Clear(); k = -1;
            if (c is BoxCollider && Own(c) % OneIn == 0) for (var t = c.transform; t != null && k < 0; t = t.parent) { string n = t.name; if (n.StartsWith("goods", System.StringComparison.Ordinal)) for (int i = 0; i < Kinds.Length; i++) if (n.StartsWith(Kinds[i], System.StringComparison.Ordinal)) k = i; }
            return known[c] = k;
        }

        /// <summary>The nearest one, not looked into yet, whose side is within reach of these feet.</summary>
        public BoxCollider Nearest(Vector3 feet, float reach, out int which)
        {
            if (reach > 5f && found.Length < 8192) found = new Collider[8192]; // the checks look round a whole street
            which = -1; BoxCollider best = null; float most = reach; int n = Physics.OverlapSphereNonAlloc(feet + Vector3.up * 0.4f, reach + 0.4f, found, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++)
            {
                var c = found[i]; int k = KindOf(c); if (k < 0 || done.Contains(Key(c))) continue; var to = c.ClosestPoint(feet + Vector3.up * 0.3f) - feet; if (Mathf.Abs(to.y) > 0.8f) continue; to.y = 0f;
                if (to.magnitude >= most) continue; var chest = feet + Vector3.up; var over = c.bounds.center; over.y = chest.y; RaycastHit wall; if (reach <= 5f && Physics.Linecast(chest, over, out wall, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && wall.collider != c) continue; // not through the wall of a house
                most = to.magnitude; best = (BoxCollider)c; which = k;
            }
            return best;
        }

        bool Free()
        {
            var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here; var w = walker;
            return w.enabled && !keeper.rig.Holding && !w.Flying && w.riding == null && !w.Drawn && !Ferry.Sailing && Ferry.Near == null && Underground.Now == null && !AbodeHome.Inside && !Acts.Working && !Stories.Speaking && !keeper.Hud.MenuOpen && !Rest.Seated && !Rest.Says
                && (acts == null || !acts.Says) && (hunts == null || !hunts.Says && !hunts.Threatened) && (folk == null || !folk.Says) && (Wonders.Here == null || Wonders.Here.Offered.Length == 0);
        }

        /// <summary>The use key, when nobody and nothing else wanted it (Rig.cs).</summary>
        public static bool Press()
        {
            var h = Here; if (h == null) return false; if (!h.told || h.near == null || !h.Free()) return Time.time - h.took < 1.5f; // a second press while the line is new does not call the beast
            h.took = Time.time; var lines = Lines[h.kind]; h.done.Add(Key(h.near)); h.keeper.Hud.Toast(lines[Own(h.near) / OneIn % (uint)lines.Length], 5f); h.near = null; return true;
        }

        void Update()
        {
            if (keeper == null) keeper = Folk.Here != null ? Folk.Here.keeper : null; if (keeper == null || keeper.rig == null || keeper.rig.walker == null) return; walker = keeper.rig.walker;
            still = walker.Speed < 0.3f ? still + Time.deltaTime : 0f; if (still < Still) { near = null; return; }
            if (Time.time >= look) { look = Time.time + Look; near = Free() ? Nearest(walker.transform.position, Reach, out kind) : null; }
        }

        void LateUpdate()
        {
            if (walker == null) return; bool offer = near != null && Free(); if (offer) { told = true; keeper.Hud.Say(Asks[kind], null, true); return; }
            if (!told) return; told = false; var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here;
            if ((acts == null || !acts.Says) && (hunts == null || !hunts.Says) && (folk == null || !folk.Says) && !Stories.Speaking && !Rest.Says && (Wonders.Here == null || Wonders.Here.Offered.Length == 0)) keeper.Hud.Say(null, null, false); // or the line is theirs now
        }
    }
}
