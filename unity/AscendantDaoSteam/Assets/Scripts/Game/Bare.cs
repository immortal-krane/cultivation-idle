// A key that clears the screen of everything written on it, to look at the world or take a picture. All of it comes back with the
// same key, the one that goes back or the use key (whose answer is words), and by itself as soon as there is something to read: a page,
// somebody speaking, work in hand, a beast that has turned on them, a journey, or word of the save. A story's lines wait meanwhile
// (Stories.cs). Never kept: a new start shows everything.
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-20)]
    public sealed class Bare : MonoBehaviour
    {
        public static bool On { get; private set; }
        static Bare here; SaveKeeper keeper;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || here != null) return; On = false; var go = new GameObject("Bare"); DontDestroyOnLoad(go); here = go.AddComponent<Bare>(); }
        void OnDestroy() { if (here == this) { here = null; On = false; } }

        /// <summary>There is a world to look at, and so something to clear.</summary>
        public static bool Can { get { return here != null && here.keeper != null && here.keeper.Living; } }
        static int back = -1;
        /// <summary>The press that brought the screen back was this very frame: it opens no page as well.</summary>
        public static bool JustBack { get { return back == Time.frameCount; } }
        /// <summary>There is something to read: everything is shown.</summary>
        public static void Show() { if (On && here != null) here.Put(false); }
        /// <summary>From the settings page, which has just been closed.</summary>
        public static void Clear() { if (Can && !here.Needed) here.Put(true); }

        bool Needed
        {
            get
            {
                var hunts = Hunts.Here;
                return !keeper.Living || keeper.Hud.MenuOpen || keeper.Hud.Trouble || keeper.rig == null || keeper.rig.Holding || Stories.Speaking || Acts.Working || AbodeHome.InHand || hunts != null && hunts.Threatened;
            }
        }

        void Update()
        {
            if (keeper == null) { On = false; keeper = Folk.Here != null ? Folk.Here.keeper : null; if (keeper == null) return; }
            if (keeper.Hud == null || keeper.Hud.controls == null) return; var c = keeper.Hud.controls;
            if (On) { if (c.Back.WasPressedThisFrame()) { back = Time.frameCount; Put(false); } else if (Needed || c.Bare.WasPressedThisFrame() || c.Interact.WasPressedThisFrame()) Put(false); }
            else if (c.Bare.WasPressedThisFrame() && !Needed) Put(true);
        }

        void Put(bool on) { On = on; keeper.Hud.Shown = !on; }
    }
}
