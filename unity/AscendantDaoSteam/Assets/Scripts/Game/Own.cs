// What is one's own and goes along: the animal that follows (Pet.cs) and the boat that lies at every landing (OwnBoat.cs). Whether they
// have either is the engine's to say, by the same question as everything one stands beside: kind "own", id "beast" or "boat". `key` is
// yes, `line` its name, and `under` for the animal the name of its body (Resources/Monsters). An engine that knows nothing of it answers
// with an empty line, and then there is neither.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Own : MonoBehaviour
    {
        public SaveKeeper keeper; static bool soon;
        /// <summary>The name of the boat, or empty; the name of the animal's body and what it is called, or empty.</summary>
        public static string Boat { get; private set; } = "";
        public static string Beast { get; private set; } = "";
        public static string BeastName { get; private set; } = "";
        internal static void Soon() { soon = true; }
        float next;

        void Awake() { Boat = Beast = BeastName = ""; }
        void OnDestroy() { Boat = Beast = BeastName = ""; }
        void Start() { gameObject.AddComponent<Pet>().keeper = keeper; gameObject.AddComponent<OwnBoat>().keeper = keeper; }

        void Update()
        {
            if (!keeper.Living || !keeper.Engine.Folk || !soon && Time.unscaledTime < next) return; soon = false; next = Time.unscaledTime + 60f;
            keeper.Engine.Beside("own", "boat", v => Boat = v != null && Hunts.B(v, "key") ? Hunts.S(v, "line") : "");
            keeper.Engine.Beside("own", "beast", v => { bool has = v != null && Hunts.B(v, "key"); BeastName = has ? Hunts.S(v, "line") : ""; Beast = has ? Hunts.S(v, "under") : ""; });
        }
    }
}
