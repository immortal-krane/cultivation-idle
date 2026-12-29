// A beast of the Southern Wilds that knows it is followed. Its tracks cross a road near the Elder of All Trees; farther on they cross it again, going the other
// way; the third time they come back along the road to where one began. Whoever has looked at all three and goes back finds it standing off the road by the first,
// watching them. It has gone round them. When they come near it, or draw, it turns and goes, and that day it is not seen again.
//
// It is no quarry: it is on no hunting ground, never comes nearer and cannot be struck, and nothing is paid or told. Which road is the land's own
// (Resources/ShelterRoads.txt); the ground is tried before it. Tracks are drawn with the marks everybody leaves (Marks.cs), so on Lighter there are none. -noclever leaves it out.
using System;
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class CleverBeast : MonoBehaviour
    {
        const string Land = "southernWilds", Kind = "shadowTiger"; const int Prints = 9; const float Comes = 95f, Lays = 38f, Reads = 5f, Shy = 13f, Leaves = 130f;
        static readonly string[] Roads = { "shelter_southernWilds_12", "shelter_southernWilds_19", "shelter_southernWilds_13", "shelter_southernWilds_1" }; static readonly int[] Shifts = { 0, -8, 8 };
        readonly List<Vector3[]> roads = new List<Vector3[]>(); int which, shift; int Mid { get { return Mathf.Clamp(road.Length / 2 + Shifts[shift], 13, road.Length - 13); } }
        Vector3[] road; readonly Vector3[] at = new Vector3[3], way = new Vector3[3]; readonly int[][] marks = { new int[Prints], new int[Prints], new int[Prints] }; readonly bool[] read = new bool[3], laid = new bool[3]; Vector3 post, off; bool ready, failed, gone, watched; int tried; readonly int[] no = new int[5]; float next, yaw, speed, still; ResourceRequest coming; Beast beast; Walker walker;

        public static CleverBeast Here { get; private set; }
        /// <summary>For the checks and for measuring.</summary>
        [NonSerialized] public bool none, patient;
        internal void Hide(bool so) { enabled = !so; if (beast != null) beast.gameObject.SetActive(!so); }
        public bool Ready { get { return ready; } }
        public Vector3 Track(int i) { return at[i]; }
        public Vector3 Heading(int i) { return way[i]; }
        public bool Read(int i) { return read[i]; }
        public int Laid(int i) { int n = 0; foreach (int m in marks[i]) if (Marks.Lies(m)) n++; return n; }
        public Vector3 Post { get { return post; } }
        public Beast Body { get { return beast; } }
        public bool Gone { get { return gone; } }
        internal bool Start_(out Vector3 p) { p = Vector3.zero; if (road == null) Take(); if (road == null) return false; p = road[Mid]; return true; }
        /// <summary>For the checks: which stretch of which road it is trying.</summary>
        internal int Stretch { get { return which * Shifts.Length + shift; } }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noclever")) return;
            var go = new GameObject("Clever beast"); DontDestroyOnLoad(go); Here = go.AddComponent<CleverBeast>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        void Away() { if (beast != null) Destroy(beast.gameObject); beast = null; coming = null; speed = 0f; }
        void Afresh() { Away(); ready = gone = watched = false; tried = 0; for (int i = 0; i < 3; i++) read[i] = laid[i] = false; }

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 0.4f; Vector3 you; if (none || TileStreamer.HereId != Land || !Beings.You(out you)) { if (ready || beast != null) Afresh(); if (TileStreamer.HereId != Land) failed = false; return; } if (failed) return;
                if (road == null) { Take(); if (road == null) { failed = true; return; } } if (!ready) { if (Beings.Flat(road[Mid], you) < Comes) Seek(); return; }
                for (int i = 0; i < 3; i++) { float d = Beings.Flat(at[i], you); if (d < Lays) Print(i); if (!read[i] && d < Reads && (i == 0 || read[i - 1])) read[i] = true; }
                if (read[2] && !gone && beast == null) Bring(you);
            }
            if (beast != null) Live();
        }

        /// <summary>The road by one of the shelters, a point every four metres.</summary>
        void Take()
        {
            var text = Resources.Load<TextAsset>("ShelterRoads"); if (text == null) return; var c = CultureInfo.InvariantCulture; var lines = text.text.Split('\n'); roads.Clear(); which = shift = 0;
            foreach (var id in Roads) foreach (var line in lines)
                {
                    if (!line.StartsWith(id + "|", StringComparison.Ordinal)) continue; var part = line.Trim().Split('|'); if (part.Length < 3) continue; var p = new List<Vector3>();
                    foreach (var en in part[2].Split(' ')) { var x = en.Split(','); float e, n; if (x.Length == 2 && float.TryParse(x[0], NumberStyles.Float, c, out e) && float.TryParse(x[1], NumberStyles.Float, c, out n)) p.Add(new Vector3(-e, 0f, -n)); }
                    if (p.Count > 40) roads.Add(p.ToArray());
                }
            if (roads.Count > 0) road = roads[0];
        }

        /// <summary>This stretch will not do: the next of this road, then the next road. After the last there is no such beast until one has been out of the land.</summary>
        void Another(string why)
        {
            Debug.Log("[Clever beast] road " + (which + 1) + ", stretch " + (shift + 1) + ": " + why); tried = 0; if (++shift < Shifts.Length) return; shift = 0; if (++which < roads.Count) { road = roads[which]; return; } road = null; failed = true;
        }

        /// <summary>The three places on the road, the second some 50 m from the first and the third 90, and a spot off it from where the first is in plain sight. One spot a look.</summary>
        void Seek()
        {
            var world = TileStreamer.World; int mid = Mid; if (world != null && !world.ReadyRound(Down(road[mid]), 90f)) return;
            if (tried == 0)
            {
                Array.Clear(no, 0, no.Length);
                int[] where = { mid - 12, mid + 1, mid + 11 }; for (int i = 0; i < 3; i++)
                {
                    int k = where[i]; var along = road[k + 1] - road[k - 1]; along.y = 0f; along.Normalize(); var across = new Vector3(along.z, 0f, -along.x); if (!Beings.Ground(Down(road[k]), 1f, 1f, true, out at[i])) { Another("no open road at its " + (i + 1) + ". track"); return; }
                    way[i] = i == 0 ? (across + along * 0.7f).normalized : i == 1 ? (along * 0.5f - across).normalized : (across * 0.25f - along).normalized;
                }
            }
            for (int n = 0; n < 3; n++)
            {
                if (tried >= 120) { Another("no spot off it from where it could watch: " + no[0] + " no open ground, " + no[1] + " water or a slope, " + no[2] + " no room, " + no[3] + " ground or a wall between, " + no[4] + " trunks between"); return; } int i = tried++; var along = road[mid - 11] - road[mid - 13]; along.y = 0f; along.Normalize(); float side = i % 2 == 0 ? 1f : -1f;
                var p = at[0] + new Vector3(along.z, 0f, -along.x) * (side * (i < 60 ? 20f + 2f * (i / 10) : 15f + 0.8f * ((i - 60) / 10))) + along * (4f * (i / 2 % 5) - 8f); Vector3 g; bool hot; if (!Beings.Ground(Down(p), 1f, 1f, true, out g)) { no[0]++; continue; } if (Mathf.Abs(g.y - at[0].y) > 6f || Waters.Over(g, out hot) > g.y) { no[1]++; continue; } if (!Beings.Room(g, 0.5f) /* never wider than 0.6: it would touch the ground itself */ || Wilds.Grown(g, g, 1f, 0.5f)) { no[2]++; continue; }
                if (Physics.Linecast(g + Vector3.up * 1.1f, at[0] + Vector3.up * 1.5f, Beings.Solid, QueryTriggerInteraction.Ignore)) { no[3]++; continue; } if (Wilds.Grown(g, at[0], 0.3f, 1.2f)) { no[4]++; continue; } post = g; off = g - at[0]; off.y = 0f; off.Normalize(); ready = true; return;
            }
        }
        /// <summary>That place, on the land under it.</summary>
        static Vector3 Down(Vector3 p) { foreach (var t in Terrain.activeTerrains) { var o = p - t.transform.position; var s = t.terrainData.size; if (o.x >= 0f && o.z >= 0f && o.x <= s.x && o.z <= s.z) { p.y = t.SampleHeight(p) + t.transform.position.y; return p; } } return p; }

        /// <summary>Nine prints in a line across the place, a near and a far paw in turn; each laid again when it has been written over, but not where there was no ground for it.</summary>
        void Print(int i)
        {
            var right = new Vector3(way[i].z, 0f, -way[i].x); bool again = laid[i]; laid[i] = true;
            for (int k = 0; k < Prints; k++) if (!again || marks[i][k] >= 0 && !Marks.Lies(marks[i][k])) marks[i][k] = Marks.Track(at[i] + way[i] * ((k - Prints / 2) * 0.62f) + right * (k % 2 == 0 ? 0.15f : -0.15f), way[i], k % 2 == 0, 0.15f, 300f);
        }

        void Bring(Vector3 you)
        {
            if (coming == null) coming = Resources.LoadAsync<GameObject>("Monsters/" + Kind); if (!coming.isDone) return; var made = coming.asset as GameObject; if (made == null) { gone = true; return; }
            float d = Beings.Flat(post, you); if (d < 26f || d > Leaves || !Beings.Unseen(post, 70f)) return; var go = Instantiate(made, post, Quaternion.identity, transform); go.name = Kind; foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false; beast = go.GetComponent<Beast>(); yaw = Beings.Yaw(you - post); go.transform.rotation = Quaternion.Euler(0f, yaw, 0f); still = 0f;
        }

        /// <summary>It stands and has its eyes on them. Then it goes, without haste at first, away from the road, and is let go where nobody sees.</summary>
        void Live()
        {
            Vector3 you; if (!Beings.You(out you)) { Away(); return; } var t = beast.transform; float d = Beings.Flat(t.position, you); if (d > Leaves) { if (watched) gone = true; Away(); return; } if (walker == null) walker = FindAnyObjectByType<Walker>();
            if (!gone)
            {
                if (d < 45f && !Beings.Unseen(t.position, 60f)) { watched = true; still = patient ? 0f : still + Time.deltaTime; } yaw = Mathf.MoveTowardsAngle(yaw, Beings.Yaw(you - t.position), 60f * Time.deltaTime); beast.Travel(0f, false);
                if (d < Shy || still > 25f || d < 40f && watched && walker != null && walker.Drawn) { gone = true; still = 0f; }
            }
            else
            {
                still += Time.deltaTime; if (Beings.Unseen(t.position, 60f) && still > 1f || still > 40f) { Away(); return; } var from = t.position - you; from.y = 0f; float want = Beings.Yaw((off * 1.5f + from.normalized).normalized);
                speed = Mathf.MoveTowards(speed, d < 18f ? 7f : 2.6f, 5f * Time.deltaTime); Vector3 g = t.position; bool found = false; // round what stands in its way, by whichever side is nearer
                for (int k = 0; k < 7 && !found; k++) { float a = want + (k % 2 == 0 ? 1f : -1f) * 25f * ((k + 1) / 2); var step = Quaternion.Euler(0f, a, 0f) * Vector3.forward; bool hot; if (!Beings.Ground(t.position + step * 1.2f, 1.2f, 1.6f, true, out g) || Waters.Over(g, out hot) > g.y + 0.3f || !Beings.Room(g, 0.5f)) continue; want = a; found = true; }
                yaw = Mathf.MoveTowardsAngle(yaw, want, 170f * Time.deltaTime); if (!found) { beast.Travel(0f, false); speed = 0f; }
                else { float slow = Mathf.Clamp01(1.2f - Mathf.Abs(Mathf.DeltaAngle(yaw, want)) / 90f); var p = t.position + Quaternion.Euler(0f, yaw, 0f) * Vector3.forward * (speed * slow * Mathf.Min(Time.deltaTime, 0.1f)); if (Beings.Ground(p, 1.2f, 1.6f, true, out g) && Beings.Room(g, 0.35f)) { p.y = Mathf.Lerp(t.position.y, g.y, 1f - Mathf.Exp(-12f * Time.deltaTime)); t.position = p; } beast.Travel(speed * slow, false); }
            }
            t.rotation = Quaternion.Euler(0f, yaw, 0f);
        }
    }
}
