// The world expansion is tried in a copy of this project under .claude/worktrees/world-save. Its saves are of a newer kind than the game
// that is played, so nothing of it may ever open the folder where the real cultivators are. While the copy has the game's own name,
// play mode and packing stop here. In any other folder this does nothing.
//
// The name is changed by hand, in ProjectSettings.asset and in ProjectSetup.cs, and never committed: unity/tools/test-name-check.mjs.
using System;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    [InitializeOnLoad]
    public sealed class TestCopyLock : IPreprocessBuildWithReport
    {
        public const string TestName = "Ascendant Dao (expansion test)";
        static readonly string Folder = "/.claude/worktrees/world-save/";

        static TestCopyLock()
        {
            EditorApplication.playModeStateChanged += now =>
            {
                if (now != PlayModeStateChange.ExitingEditMode) return; string why = Why(); if (why == null) return;
                EditorApplication.isPlaying = false; Debug.LogError("[TestCopyLock] Play mode stopped. " + why); if (Application.isBatchMode) EditorApplication.Exit(3);
            };
        }

        /// <summary>Why this copy may not play or pack now, or null.</summary>
        public static string Why() { return Why(Application.dataPath, PlayerSettings.productName, Application.persistentDataPath); }
        public static string Why(string data, string product, string saves)
        {
            if (data.Replace('\\', '/').IndexOf(Folder, StringComparison.OrdinalIgnoreCase) < 0) return null;
            if (product != TestName) return "This copy is still called \"" + product + "\". It has to be \"" + TestName + "\", or it would open the real saves.";
            return saves.Replace('\\', '/').TrimEnd('/').EndsWith("/" + TestName, StringComparison.Ordinal) ? null : "Its saves still go to " + saves + ". Close the editor and open it again.";
        }

        public int callbackOrder { get { return -1000; } }
        public void OnPreprocessBuild(BuildReport report) { string why = Why(); if (why != null) throw new BuildFailedException("[TestCopyLock] " + why); }
    }
}
