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

        void Start() { gameObject.AddComponent<DoorSky>(); }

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

        // ---- At home in the streamed world (AbodeHome.cs): what stands here is what the engine says, piece for piece.

        readonly List<BoxCollider> open = new List<BoxCollider>();

        /// <summary>Stand the room's pieces, in the engine's own order. A piece put back where somebody now stands holds nobody until they have stepped out of it.</summary>
        public void Stand(JsonValue pieces, Vector3 who)
        {
            foreach (var g in stood) if (g != null) Destroy(g);
            stood.Clear();
            open.Clear();
            foreach (var p in pieces.Items)
            {
                var go = Shape(p["kind"].AsString());
                stood.Add(go); // a kind this build does not know keeps its place in the line
                if (go == null) continue;
                Put(go.transform, p["x"].Number, p["z"].Number, p["rot"].Number, 0f);
                open.AddRange(go.GetComponents<BoxCollider>());
            }
            Pieces = stood.Count;
            Shut(who);
        }

        GameObject shelf;

        /// <summary>A board on the side wall with what they put there (the engine's "shelf", names only), oldest first: at most eight. It stops nobody. -noshelf leaves it out.</summary>
        public void Shelf(JsonValue names, float wide)
        {
            if (shelf != null) Destroy(shelf); shelf = null;
            if (names == null || !names.IsArray || names.Items.Count == 0 || Route.Flag("-noshelf")) return;
            shelf = new GameObject("Shelf"); shelf.transform.SetParent(room, false);
            // The web's wall at +x is -x here; the board lies along z, clear of the bed's wall and the lanterns.
            shelf.transform.localPosition = new Vector3(0.18f - wide * 0.5f, 1.55f, 1.9f);
            Hung("shelf board", Vector3.zero, h => h.Box(Vector3.zero, new Vector3(0.28f, 0.05f, 1.8f), HandMesh.Ink("#5a3b24")).Box(new Vector3(-0.1f, -0.11f, -0.7f), new Vector3(0.06f, 0.18f, 0.06f), HandMesh.Ink("#4a301d")).Box(new Vector3(-0.1f, -0.11f, 0.7f), new Vector3(0.06f, 0.18f, 0.06f), HandMesh.Ink("#4a301d")));
            int i = 0;
            foreach (var n in names.Items)
            {
                if (i >= 8) break; var on = new Vector3(0f, 0.025f, -0.735f + 0.21f * i); Small(n.AsString() ?? "", i, on); i++;
            }
        }

        static bool Called(string name, params string[] words) { foreach (var w in words) if (name.IndexOf(w, System.StringComparison.OrdinalIgnoreCase) >= 0) return true; return false; }

        /// <summary>A cup, a box, a roll or a jar, by what it is called, else by its turn; a stone for the rest.</summary>
        void Small(string name, int turn, Vector3 on)
        {
            int kind = Called(name, "cup", "bowl") ? 0 : Called(name, "box", "case", "chest") ? 1 : Called(name, "ribbon", "letter", "drawing", "picture", "map", "scroll", "paper", "slip") ? 2 : 3 + turn % 2;
            if (kind == 0) Hung("shelf cup", on, h => h.Rod(Vector3.zero, Vector3.up * 0.075f, 0.028f, 0.048f, HandMesh.Ink("#22242a"), HandMesh.Ink("#6b4a2c")));
            else if (kind == 1) Hung("shelf box", on, h => h.Box(Vector3.up * 0.04f, new Vector3(0.13f, 0.08f, 0.15f), HandMesh.Ink("#7a3b2a")).Box(Vector3.up * 0.09f, new Vector3(0.14f, 0.02f, 0.16f), HandMesh.Ink("#b08a4a")));
            else if (kind == 2) Hung("shelf roll", on, h => h.Rod(new Vector3(-0.09f, 0.03f, 0f), new Vector3(0.09f, 0.03f, 0f), 0.03f, 0.03f, HandMesh.Ink("#d8ccb0"), HandMesh.Ink("#8a7a5c")));
            else if (kind == 3) Hung("shelf jar", on, h => h.Rod(Vector3.zero, Vector3.up * 0.09f, 0.04f, 0.055f, HandMesh.Ink("#4d7a6a")).Rod(Vector3.up * 0.09f, Vector3.up * 0.14f, 0.055f, 0.022f, HandMesh.Ink("#4d7a6a")));
            else Hung("shelf stone", on, h => h.Box(Vector3.up * 0.035f, new Vector3(0.09f, 0.07f, 0.11f), HandMesh.Ink("#7f8288"), Quaternion.Euler(0, 25f, 0), 0.6f, 0.6f));
        }

        void Hung(string name, Vector3 at, System.Action<HandMesh> how)
        {
            var go = new GameObject(name, typeof(MeshFilter), typeof(MeshRenderer)); go.transform.SetParent(shelf.transform, false); go.transform.localPosition = at;
            go.GetComponent<MeshFilter>().sharedMesh = HandMesh.Get(name, how); go.GetComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        /// <summary>Every piece nobody stands in stops them again.</summary>
        public void Shut(Vector3 who)
        {
            const float Body = 0.45f;
            for (int i = open.Count - 1; i >= 0; i--)
            {
                var c = open[i];
                if (c != null)
                {
                    var at = c.transform.InverseTransformPoint(who) - c.center;
                    if (Mathf.Abs(at.x) < c.size.x * 0.5f + Body && Mathf.Abs(at.z) < c.size.z * 0.5f + Body) continue;
                    c.enabled = true;
                }
                open.RemoveAt(i);
            }
        }

        /// <summary>One of a kind, in nobody's way yet. Null for a kind this build does not know.</summary>
        public GameObject Shape(string kind)
        {
            int i = System.Array.IndexOf(kinds, kind);
            if (i < 0 || templates[i] == null) return null;
            var go = Instantiate(templates[i], room);
            go.name = kind;
            foreach (var c in go.GetComponentsInChildren<Collider>(true)) c.enabled = false;
            foreach (var r in go.GetComponentsInChildren<Renderer>(true)) r.enabled = true; // RoomPlan.Show may have put its pattern out
            go.SetActive(true);
            return go;
        }

        /// <summary>A web point and turn, seen through the mirror on x.</summary>
        public static void Put(Transform t, double x, double z, double rot, float up)
        {
            t.localPosition = new Vector3((float)-x, up, (float)z);
            t.localRotation = Quaternion.Euler(0, (float)(-rot * Mathf.Rad2Deg), 0);
        }

        /// <summary>The piece is in hand: it is not standing there meanwhile.</summary>
        public void Hide(int index) { if (index < stood.Count && stood[index] != null) stood[index].SetActive(false); }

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
