// The use key at a yard's gate (YardGate.cs): offered only to somebody who has stopped before it and looks at it, and only when nothing
// else wants the line. The word is one the game has already. A shut gate asks nothing: the same key opens it, and so does walking up to it.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(58)] // after Peek: a seat and a jar go first
    public sealed class YardHand : MonoBehaviour
    {
        const float Look = 0.25f, Still = 0.4f; const string Word = "Close";

        public static YardHand Here { get; private set; }
        public static bool Says { get { return Here != null && Here.told; } }

        SaveKeeper keeper; Walker walker; YardGate near; bool told; float still, look, took = -9f;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || Here != null || YardGate.Old) return; var go = new GameObject("Yard gates"); DontDestroyOnLoad(go); Here = go.AddComponent<YardHand>(); }
        void OnDestroy() { if (Here == this) Here = null; }

        bool Others { get { var acts = Acts.Here; var hunts = Hunts.Here; var folk = Folk.Here; return acts != null && acts.Says || hunts != null && hunts.Says || folk != null && folk.Says || Errand.Says || AbodeHome.Says || Stories.Speaking || Rest.Says || Peek.Says || Wonders.Here != null && Wonders.Here.Offered.Length > 0; } }

        bool Free()
        {
            var w = walker; var hunts = Hunts.Here;
            return w.enabled && !keeper.rig.Holding && !w.Flying && w.riding == null && !w.Drawn && !Ferry.Sailing && Ferry.Near == null && Underground.Now == null && !AbodeHome.Inside && !Acts.Working && !keeper.Hud.MenuOpen && !Rest.Seated && (hunts == null || !hunts.Threatened) && !Others;
        }

        /// <summary>The use key, when nobody and nothing else wanted it (Rig.cs).</summary>
        public static bool Press()
        {
            var h = Here; if (h == null) return false; if (h.near == null || !h.Free() || !h.near.Kept && !h.told) return Time.time - h.took < 1.5f; // a second press while it turns does not call the beast
            if (!h.near.Kept && !h.near.Free(h.walker)) return true; // somebody has just come
            h.took = Time.time; h.near.Hand(); h.near = null; h.look = Time.time + 0.7f; return true;
        }

        void Update()
        {
            if (keeper == null) keeper = Folk.Here != null ? Folk.Here.keeper : null; if (keeper == null || keeper.rig == null || keeper.rig.walker == null) return; walker = keeper.rig.walker;
            still = walker.Speed < 0.3f ? still + Time.deltaTime : 0f; if (still < Still) { near = null; return; }
            if (Time.time < look) return; look = Time.time + Look; near = null; if (!Free()) return;
            float most = float.MaxValue; var feet = walker.transform.position; var looks = walker.transform.forward;
            foreach (var g in YardGate.All)
            {
                if ((g.transform.position - feet).sqrMagnitude > 36f) continue; float far; if (!g.Before(feet, looks, out far) || far >= most || !g.Kept && !g.Free(walker)) continue;
                most = far; near = g;
            }
        }

        void LateUpdate()
        {
            if (walker == null) return; if (near != null && !near.Kept && Free()) { told = true; keeper.Hud.Say(Word, null, true); return; }
            if (!told) return; told = false; if (!Others) keeper.Hud.Say(null, null, false); // or the line is theirs now
        }
    }
}
