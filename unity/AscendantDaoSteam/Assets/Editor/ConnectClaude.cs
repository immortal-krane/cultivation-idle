// Starts the local bridge Claude works through. It does not come back by itself when the editor is restarted.
using System;
using System.Reflection;
using System.Threading.Tasks;
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static class ConnectClaude
    {
        [MenuItem("Ascendant Dao/Connect Claude to this editor")]
        public static async void Run()
        {
            var locator = Type.GetType("MCPForUnity.Editor.Services.MCPServiceLocator, MCPForUnity.Editor");
            if (locator == null) { Debug.LogWarning("[Claude] The MCP for Unity package is not installed."); return; }
            const BindingFlags any = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static;
            var server = locator.GetProperty("Server", any).GetValue(null); var bridge = locator.GetProperty("Bridge", any).GetValue(null);
            var up = server.GetType().GetMethod("IsLocalHttpServerReachable"); var start = server.GetType().GetMethod("StartLocalHttpServer");
            if (!(bool)up.Invoke(server, null)) start.Invoke(server, new object[] { true });
            for (int i = 0; i < 120 && !(bool)up.Invoke(server, null); i++) await Task.Delay(500);
            bool ok = await (Task<bool>)bridge.GetType().GetMethod("StartAsync").Invoke(bridge, null);
            Debug.Log("[Claude] " + (ok ? "connected" : "could not connect"));
        }
    }
}
