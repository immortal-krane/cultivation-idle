// The PC settings: text size, look sensitivity, how loud everything and how loud wind and water are, window mode, drawing preset.
// Kept on this PC (PlayerPrefs), never in the cultivator's save: they belong to the machine, not the
// character, and two PCs may want them different.
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Settings
    {
        public static float TextScale { get { return PlayerPrefs.GetFloat("textScale", 1f); } set { PlayerPrefs.SetFloat("textScale", Mathf.Clamp(value, 0.8f, 1.6f)); } }
        public static float LookSensitivity { get { return PlayerPrefs.GetFloat("look", 1f); } set { PlayerPrefs.SetFloat("look", Mathf.Clamp(value, 0.2f, 3f)); } }
        public static bool InvertY { get { return PlayerPrefs.GetInt("invertY", 0) == 1; } set { PlayerPrefs.SetInt("invertY", value ? 1 : 0); } }
        /// <summary>The camera keeps its width and its place in flight, and does not go round to whoever speaks, for those whom a moving view makes ill.</summary>
        static bool calmForTest;
        /// <summary>For the checks: as if the player had chosen it, and nothing is kept.</summary>
        public static void CalmForTest() { calmForTest = true; }
        public static bool CalmCamera { get { return calmForTest || PlayerPrefs.GetInt("calmCamera", 0) == 1; } set { PlayerPrefs.SetInt("calmCamera", value ? 1 : 0); } }
        /// <summary>The work at a forge, a seam or a bank goes on without a key being pressed. It comes to the same either way.</summary>
        public static bool WorkByItself { get { return PlayerPrefs.GetInt("workByItself", 0) == 1; } set { PlayerPrefs.SetInt("workByItself", value ? 1 : 0); } }
        /// <summary>The small dial in the corner (Compass.cs).</summary>
        public static bool Compass { get { return PlayerPrefs.GetInt("compass", 1) == 1; } set { PlayerPrefs.SetInt("compass", value ? 1 : 0); } }
        /// <summary>How loud what goes on by itself is: wind, rain, rivers, birds, a street's murmur. There was a slider for music here; there is no music.</summary>
        public static float Around { get { return PlayerPrefs.GetFloat("around", 1f); } set { PlayerPrefs.SetFloat("around", Mathf.Clamp01(value)); SoundLoop.All = Around; } }
        public static float Effects { get { return PlayerPrefs.GetFloat("effects", 0.8f); } set { PlayerPrefs.SetFloat("effects", Mathf.Clamp01(value)); } }
        public static bool Fullscreen { get { return PlayerPrefs.GetInt("fullscreen", 0) == 1; } set { PlayerPrefs.SetInt("fullscreen", value ? 1 : 0); } }
        /// <summary>0: fuller drawing, 1: lighter (QualitySettings levels "High" and "Lighter").</summary>
        public static int Preset { get { return forTest ?? PlayerPrefs.GetInt("preset", FirstPreset); } set { if (forTest.HasValue) forTest = Mathf.Clamp(value, 0, 1); else PlayerPrefs.SetInt("preset", Mathf.Clamp(value, 0, 1)); } }
        static int? forTest, first;
        /// <summary>Until the player picks one: High on a strong enough card, Lighter on the rest.</summary>
        static int FirstPreset { get { if (!first.HasValue) first = FirstDrawing.Lighter(SystemInfo.graphicsDeviceName, SystemInfo.graphicsMemorySize) ? 1 : 0; return first.Value; } }
        /// <summary>A test's own preset, which leaves the player's choice as it was.</summary>
        public static void PresetForTest(int preset) { forTest = preset; ApplyPreset(); }

        public static void ApplyWindow()
        {
            if (Fullscreen) Screen.SetResolution(Display.main.systemWidth, Display.main.systemHeight, FullScreenMode.FullScreenWindow);
            else Screen.fullScreenMode = FullScreenMode.Windowed;
        }

        /// <summary>The player's preset from the first frame, whichever scene the game opens in.</summary>
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSplashScreen)]
        static void AtStart()
        {
            ApplyPreset(); AudioListener.volume = Effects;
            Debug.Log("[Settings] drawing " + QualitySettings.names[QualitySettings.GetQualityLevel()] + (PlayerPrefs.HasKey("preset") ? ", the player's choice" : ", first start") + ", on " + SystemInfo.graphicsDeviceName);
        }

        public static void ApplyPreset()
        {
            Shade.Apply();
            var names = QualitySettings.names;
            for (int i = 0; i < names.Length; i++)
                if (names[i] == (Preset == 0 ? "High" : "Lighter")) { QualitySettings.SetQualityLevel(i, true); break; }
            // The small picture Unity draws far ground from knows nothing of a land's own colours.
            QualitySettings.terrainQualityOverrides = TerrainQualityOverrides.BasemapDistance; QualitySettings.terrainBasemapDistance = 1200f;
            Shader.SetGlobalFloat("_WaterMirror", Preset == 0 ? 1f : 0f); // the banks are seen in the water (Water.shader)
            Shader.SetGlobalFloat("_SurfOnShelves", Route.Flag("-oldsurf") ? 1f : 0f); // surf over a level bed as well, to look at one view with and without the rule
        }
    }
}
