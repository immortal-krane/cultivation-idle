// Adds the prototype's Unity packages in batch mode, then quits. Run once:
//   Unity.exe -batchmode -projectPath AscendantDaoSteam -executeMethod AscendantDao.EditorTools.PackageSetup.Run
using UnityEditor;
using UnityEditor.PackageManager;
using UnityEditor.PackageManager.Requests;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class PackageSetup
    {
        static readonly string[] Wanted =
        {
            "com.unity.render-pipelines.universal", // URP: one pipeline for the high and the lighter preset
            "com.unity.inputsystem",                // keyboard, mouse and controller through one action map
            "com.unity.cloud.gltfast",              // the game's own .glb files, imported as they ship to the web
            "com.unity.ugui",                       // menus and the HUD
        };

        static AddAndRemoveRequest request;

        public static void Run()
        {
            request = Client.AddAndRemove(Wanted, null);
            EditorApplication.update += Poll;
        }

        static void Poll()
        {
            if (request == null || !request.IsCompleted) return;
            EditorApplication.update -= Poll;
            if (request.Status == StatusCode.Success)
            {
                foreach (var p in request.Result) Debug.Log($"[PackageSetup] {p.name} {p.version}");
                EditorApplication.Exit(0);
            }
            else
            {
                Debug.LogError($"[PackageSetup] {request.Error?.message}");
                EditorApplication.Exit(1);
            }
        }
    }
}
