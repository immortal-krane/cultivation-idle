// The cave abode (roadmap stage 62): the same rooms, furniture kinds and layout ids the website
// uses (shared/layout/abode.json, written from src/data/abodeRooms.ts by `npm run abode-layout`), so the
// same cultivator finds the same home here.
//
// What stands in the room is the save's own (abode.placed[room]: every piece, yours marked own)
// when the cultivator has ever arranged it, and the room as built when they have not. Read only:
// arranging is still the website's to do.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Abode : MonoBehaviour
    {
        /// <summary>The room drawn (a room key of abode.json: "hall" is the main hall).</summary>
        public string roomKey = "hall";
        /// <summary>The room's middle on the floor. A web point (x, z) stands at local (-x, 0, z).</summary>
        public Transform room;
        /// <summary>One template a furniture kind, switched off, at its real size (SceneBuilder).</summary>
        public string[] kinds = new string[0];
        public GameObject[] templates = new GameObject[0];

        /// <summary>"save" when the pieces are the cultivator's own arrangement, "as built" when not.</summary>
        public string Source { get; private set; }
        public int Pieces { get; private set; }
        readonly List<string> own = new List<string>();
        readonly List<string> layouts = new List<string>();
        readonly List<GameObject> stood = new List<GameObject>();
        string roomName = "Main Hall";

        public void Furnish(JsonValue save, string sharedDir)
        {
            foreach (var g in stood) if (g != null) Destroy(g);
            stood.Clear();
            own.Clear();
            layouts.Clear();
            var file = Path.Combine(sharedDir, "layout", "abode.json");
            if (!File.Exists(file)) { Source = "missing"; return; }
            var shared = JsonValue.Parse(File.ReadAllText(file));
            var built = shared["rooms"]?[roomKey];
            if (built == null) { Source = "missing"; return; }
            roomName = built["name"].AsString();
            var abode = save?["abode"];
            var placed = abode?["placed"]?[roomKey];
            bool fromSave = placed != null && placed.IsArray;
            Source = fromSave ? "save" : "as built";
            foreach (var p in (fromSave ? placed : built["pieces"]).Items)
            {
                string kind = p["kind"].AsString();
                bool mine = p["own"] != null && p["own"].Kind == JsonKind.Bool && p["own"].Bool;
                if (mine) own.Add(shared["furniture"]?[kind]?["name"]?.AsString() ?? kind);
                int i = System.Array.IndexOf(kinds, kind);
                if (i < 0 || templates[i] == null) continue;
                var go = Instantiate(templates[i], room);
                go.name = kind + (mine ? " (yours)" : "");
                go.transform.localPosition = new Vector3((float)-p["x"].Number, 0, (float)p["z"].Number);
                go.transform.localRotation = Quaternion.Euler(0, (float)(-p["rot"].Number * Mathf.Rad2Deg), 0);
                go.SetActive(true);
                stood.Add(go);
            }
            Pieces = stood.Count;
            var kept = abode?["layouts"]?[roomKey];
            if (kept != null && kept.IsArray) foreach (var l in kept.Items) layouts.Add(l["name"]?.AsString() ?? "a layout");
        }

        /// <summary>What the room holds, in a line or two: said when you look it over.</summary>
        public string Summary()
        {
            if (Source == "missing") return "Your cave abode could not be read.";
            string s = roomName + ": " + Pieces + " pieces, " + (Source == "save" ? "as you arranged them" : "as it was built") + ".";
            if (own.Count > 0) s += " Yours: " + string.Join(", ", own) + ".";
            if (layouts.Count > 0) s += " Layouts kept: " + string.Join(", ", layouts) + ".";
            return s + " Arranging is done on the website for now.";
        }
    }
}
