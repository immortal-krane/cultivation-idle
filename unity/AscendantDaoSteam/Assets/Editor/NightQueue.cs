// A whole night's building without anybody by: what stands in unity/out/keep/night-queue.txt, one line after another (a land's id, rooms,
// join, borders, or pack <folder>). unity/out/keep/night-log.txt gets a line for each: began, did or FAILED, when, and how long. Unity closes
// itself at the end, at the first failure, and where unity/out/keep/stop-queue lies, which is looked for between two lines.
//   Unity.exe -projectPath <...> -executeMethod AscendantDao.EditorTools.NightQueue.Run
using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class NightQueue
    {
        const string Keep = "../out/keep/", List = Keep + "night-queue.txt", Log = Keep + "night-log.txt", Stop = Keep + "stop-queue";
        static Queue<string> todo; static int ticks, errors, code; static bool over;

        public static void Run()
        {
            todo = new Queue<string>(); foreach (var l in File.ReadAllLines(List)) if (l.Trim() != "") todo.Enqueue(l.Trim());
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene); EditorApplication.update += Step;
        }

        static void Say(string s) { File.AppendAllText(Log, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss ") + s + "\n"); Debug.Log("[Night] " + s); }
        static void Count(string text, string stack, LogType type) { if (type == LogType.Exception || type == LogType.Error) { if (++errors <= 5) File.AppendAllText(Log, "    " + type + ": " + text.Split('\n')[0] + "\n"); } }

        static void Step()
        {
            if (++ticks < 30 || EditorApplication.isCompiling || EditorApplication.isUpdating) return; ticks = 0;
            if (over) { EditorApplication.update -= Step; EditorApplication.Exit(code); return; }
            if (File.Exists(Stop)) { Say("stopped"); over = true; return; }
            if (todo.Count == 0) { Say("list over"); over = true; return; }
            string what = todo.Dequeue(); var t0 = DateTime.Now; errors = 0; bool good = false; Say("began " + what); Application.logMessageReceived += Count;
            try
            {
                if (what == "rooms") FoothillsBuilder.RoomsAgain();
                else if (what == "join") FoothillsBuilder.BuildWorld();
                else if (what == "borders") LandCheck.Borders();
                else if (what.StartsWith("pack ")) BuildPlayer.WorldTo(what.Substring(5));
                else FoothillsBuilder.BuildLand(what);
                AssetDatabase.SaveAssets(); good = true;
            }
            catch (Exception e) { Debug.LogException(e); }
            finally { Application.logMessageReceived -= Count; }
            Say((good ? "did " : "FAILED ") + what + ", " + (DateTime.Now - t0).TotalSeconds.ToString("0") + " s, " + errors + " errors");
            if (!good) { code = 3; over = true; }
        }
    }
}
