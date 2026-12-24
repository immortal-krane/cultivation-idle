// The grass trial: a photo's light and dark laid over the grass round Cloudrest, and nowhere else (GroundTerrain.shader). The owner agreed to
// this trial only (2026-12-22); any other land is a new question. The colour stays the land's own green.
//
// THE SWITCH is Strength: at 0 every bit of ground is what it was. For pictures of both in one pack, start the game with
//   -turf 0          without it
//   -turf 0.8        stronger
//   -turf 0.5,0.3    and with the photo's bumps too, at 0.3 (they are off otherwise)
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Turf
    {
        public const float Strength = 0.5f, Bumps = 0f, Reach = 290f, Ends = 90f; // Cloudrest's reach (Regions/foothills.json, "town"), and the metres over which it ends
        static readonly int How = Shader.PropertyToID("_TurfHow"), Picture = Shader.PropertyToID("_Turf");
        static string asked; static float strength, bumps;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            strength = Strength; bumps = Bumps; asked = Route.Arg("-turf");
            if (asked != null) { var t = asked.Split(','); float v; strength = float.TryParse(t[0], NumberStyles.Float, CultureInfo.InvariantCulture, out v) ? Mathf.Clamp01(v) : 0f; bumps = t.Length > 1 && float.TryParse(t[1], NumberStyles.Float, CultureInfo.InvariantCulture, out v) ? Mathf.Clamp01(v) : 0f; }
            Shader.SetGlobalVector(How, new Vector4(strength, bumps, Reach, Ends));
        }

        /// <summary>For the views (ViewTour.cs), when -turf was asked for: how strong it is, and whether the ground here has the picture at all.</summary>
        public static string Said()
        {
            if (asked == null) return ""; int with = 0, all = 0;
            foreach (var t in Terrain.activeTerrains) { var m = t.materialTemplate; if (m == null || !m.HasProperty(Picture)) continue; all++; if (m.GetTexture(Picture) != null) with++; }
            return "; turf " + strength.ToString("0.##", CultureInfo.InvariantCulture) + ", bumps " + bumps.ToString("0.##", CultureInfo.InvariantCulture) + ", its picture on " + with + " of " + all + " tiles";
        }
    }
}
