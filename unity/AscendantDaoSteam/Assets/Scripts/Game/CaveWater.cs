// The water in a cavern (caverns.py, `water`) wears the ponds' material, which mirrors the day's sky: in the dark it shone pale blue, like
// a hole into daylight. As a cavern comes in, its water alone gets a dark one of its own (Resources/CaveWater.shader). The sky is not
// turned off for all that lies underground: carts, rails and timber out of the lamps' reach are seen by that little sheen.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class CaveWater
    {
        const string Pond = "own_pondWater"; // FoothillsPlants.cs, OwnMaterial
        static Material still;
        static readonly int Flows = Shader.PropertyToID("_CaveRun"); static bool? dead;

        /// <summary>Whether the water down there is seen to move along (CaveWater.shader): not with the calm camera. `-deadwater` stops it too.</summary>
        public static void Run() { if (dead == null) dead = Route.Flag("-deadwater"); Shader.SetGlobalFloat(Flows, dead.Value || Settings.CalmCamera ? 0f : 1f); }

        /// <summary>Gives a cavern's water its own look. `-skywater` leaves it as it was, to see that the check can fail.</summary>
        public static void Dress(RoomPlan plan)
        {
            if (Route.Flag("-skywater")) return;
            foreach (var r in plan.GetComponentsInChildren<Renderer>(true))
            {
                var own = r.sharedMaterials; bool wet = false;
                for (int i = 0; i < own.Length; i++) if (Mirrors(own[i])) { if (still == null && !Make(own[i])) return; own[i] = still; wet = true; }
                if (wet) r.sharedMaterials = own;
            }
        }

        /// <summary>For the checks: water in a cavern that still mirrors the sky.</summary>
        public static bool Amiss(RoomPlan plan) { foreach (var r in plan.GetComponentsInChildren<Renderer>(true)) foreach (var m in r.sharedMaterials) if (Mirrors(m)) return true; return false; }

        static bool Mirrors(Material m) { return m != null && m.name.StartsWith(Pond); }

        /// <summary>The same for water that rises down there (School.Waters.cs), or null where its shader is not in this pack.</summary>
        public static Material Own { get { if (still == null) { var s = Resources.Load<Shader>("CaveWater"); if (s != null && s.isSupported) return own != null ? own : own = new Material(s) { name = "Water that rises underground" }; } return still; } }
        static Material own;

        static bool Make(Material pond)
        {
            var shader = Resources.Load<Shader>("CaveWater"); if (shader == null || !shader.isSupported) { Debug.LogError("[CaveWater] its shader is not in this pack"); return false; }
            still = new Material(shader) { name = "Water underground" }; still.SetColor("_BaseColor", pond.GetColor("_BaseColor")); return true;
        }
    }
}
