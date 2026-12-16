// The wild land: every tree, bush, reed and stone outside the settlements, kept as a list (no objects). Far off,
// and for their shadows, they are flat pictures in one mesh a tile (WildFar.shader). This draws the real models
// near the camera, many in one call, and puts trunks and stones to bump into round the cultivator.
// Made by Editor/FoothillsWilds.cs.
using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;

namespace AscendantDao.Game
{
    [ExecuteAlways, DefaultExecutionOrder(1000)]
    public sealed class Wilds : MonoBehaviour
    {
        [Serializable]
        public sealed class Piece { public Mesh mesh; public Matrix4x4 place; public Material[] mats; }

        [Serializable]
        public sealed class Kind
        {
            public string name;
            public float reach;     // half the size of its picture when 1 m tall
            public float near, far; // metres: the real model to here, its picture to here
            public float trunk;     // the radius of what is bumped into, as a share of its height
            public bool stone;
            public Piece[] pieces;
        }

        [Serializable] public sealed class View { public string name; public Vector3 at; public float yaw; }

        public Kind[] kinds;
        public TextAsset data;
        /// <summary>The pictures of small things, a tile each, shown only near by.</summary>
        public Renderer[] small;
        public float smallFar = 190f;
        /// <summary>Places worth a look, for the bench.</summary>
        public View[] views;
        public Transform focus;

        struct Item { public Vector3 at; public float height, yaw; public int kind; }
        Item[] items;
        int[] starts;
        int cols, rows;
        float x0, z0, cell, maxNear, nearScale = 1f;
        Matrix4x4[][] batch;
        int[] count;
        static readonly Matrix4x4[] part = new Matrix4x4[500];
        readonly Plane[] planes = new Plane[6];
        CapsuleCollider[] trunks;
        Vector3 trunksAt = new Vector3(0, -9999, 0);
        int preset = -1;
        readonly List<KeyValuePair<float, int>> around = new List<KeyValuePair<float, int>>();

        public int Count { get { return items == null ? 0 : items.Length; } }
        /// <summary>How many real models the last picture had.</summary>
        public int Drawn { get; private set; }
        /// <summary>The bench's census: how many real models of each kind the last picture had.</summary>
        public int DrawnOf(int k) { return count == null || k < 0 || k >= count.Length ? 0 : count[k]; }
        /// <summary>The bench's parade of models: which one now (-1: none).</summary>
        [NonSerialized] public int Show = -1;

        void OnEnable()
        {
            preset = -1; Reach(); LeaveNeighbours();
            if (!Application.isPlaying || data == null) return;
            using (var r = new BinaryReader(new MemoryStream(data.bytes)))
            {
                cols = r.ReadInt32(); rows = r.ReadInt32(); x0 = r.ReadSingle(); z0 = r.ReadSingle(); cell = r.ReadSingle(); items = new Item[r.ReadInt32()];
                starts = new int[cols * rows + 1];
                for (int i = 0; i < starts.Length; i++) starts[i] = r.ReadInt32();
                for (int i = 0; i < items.Length; i++) items[i] = new Item { at = new Vector3(r.ReadSingle(), r.ReadSingle(), r.ReadSingle()), height = r.ReadSingle(), yaw = r.ReadSingle(), kind = r.ReadByte() };
            }
            if (theirs.Count > 0)
            {
                var mine = new List<Item>(items.Length); int from = 0;
                for (int c = 0; c < starts.Length - 1; c++)
                {
                    int to = starts[c + 1]; var t = new Vector2Int(Mathf.FloorToInt((x0 + (c % cols + 0.5f) * cell) / TileSize), Mathf.FloorToInt((z0 + (c / cols + 0.5f) * cell) / TileSize));
                    if (!theirs.Contains(t)) for (int i = from; i < to; i++) mine.Add(items[i]);
                    from = to; starts[c + 1] = mine.Count;
                }
                items = mine.ToArray();
            }
            batch = new Matrix4x4[kinds.Length][]; count = new int[kinds.Length]; maxNear = 0;
            for (int k = 0; k < kinds.Length; k++) { batch[k] = new Matrix4x4[256]; maxNear = Mathf.Max(maxNear, kinds[k].near); }
            trunks = new CapsuleCollider[48];
            for (int i = 0; i < trunks.Length; i++)
            {
                var g = new GameObject("Trunk"); g.transform.SetParent(transform, false); trunks[i] = g.AddComponent<CapsuleCollider>(); g.SetActive(false);
            }
        }

        const float TileSize = 256f;
        readonly HashSet<Vector2Int> theirs = new HashSet<Vector2Int>();

        /// <summary>A region's woods go on past its border for as long as nothing is built there. Where a neighbour now stands, it grows its own.</summary>
        void LeaveNeighbours()
        {
            theirs.Clear();
            var world = TileStreamer.World != null ? TileStreamer.World : FindAnyObjectByType<TileStreamer>(); var land = GetComponentInParent<Land>(true);
            if (world == null || land == null) return;
            foreach (var t in world.tiles) if (world.lands[t.land].id != land.id) theirs.Add(new Vector2Int(t.a, t.b));
            foreach (var r in GetComponentsInChildren<MeshRenderer>(true))
            {
                var part = r.name.Split(' '); if (part.Length != 2) continue; // "Trees a_b", "Small a_b"
                var ab = part[1].Split('_'); int a, b;
                if (ab.Length != 2 || !int.TryParse(ab[0], out a) || !int.TryParse(ab[1], out b) || !theirs.Contains(new Vector2Int(a, b))) continue;
                r.gameObject.SetActive(false);
            }
        }

        void OnDisable()
        {
            if (trunks != null) foreach (var t in trunks) if (t != null) Destroy(t.gameObject);
            trunks = null; trunksAt = new Vector3(0, -9999, 0);
        }

        /// <summary>Tells the pictures where the real models begin. Out of play there are only pictures.</summary>
        void Reach()
        {
            int p = Application.isPlaying ? Settings.Preset : 2;
            if (p == preset || kinds == null) return;
            preset = p;
            var v = new Vector4[32];
            for (int k = 0; k < kinds.Length && k < 32; k++) v[k] = new Vector4(kinds[k].reach, kinds[k].near, kinds[k].far, 0);
            Shader.SetGlobalVectorArray("_WildKinds", v);
            nearScale = p == 2 ? 0f : p == 1 ? 0.6f : 1f;
            Shader.SetGlobalVector("_WildSight", new Vector4(nearScale, p == 1 ? 0.65f : 1.1f, 0, 0));
        }

        /// <summary>The run of the list that covers one row of squares round a point.</summary>
        bool Row(int b, float x, float r, out int from, out int to)
        {
            int a0 = Mathf.Max(0, Mathf.FloorToInt((x - r - x0) / cell)), a1 = Mathf.Min(cols - 1, Mathf.FloorToInt((x + r - x0) / cell));
            from = to = 0;
            if (a0 > a1 || b < 0 || b >= rows) return false;
            from = starts[b * cols + a0]; to = starts[b * cols + a1 + 1];
            return true;
        }

        void LateUpdate()
        {
            Reach();
            if (items == null || !SystemInfo.supportsInstancing) return; // nothing is drawn in a run with no graphics
            var cam = Camera.main;
            if (cam == null) return;
            var eye = cam.transform.position;
            GeometryUtility.CalculateFrustumPlanes(cam, planes);
            foreach (var r in small)
            {
                if (r == null) continue;
                bool on = r.bounds.SqrDistance(eye) < smallFar * smallFar;
                if (r.enabled != on) r.enabled = on;
            }
            for (int k = 0; k < count.Length; k++) count[k] = 0;
            float far = maxNear * nearScale; Drawn = 0;
            for (int b = Mathf.FloorToInt((eye.z - far - z0) / cell); b <= Mathf.FloorToInt((eye.z + far - z0) / cell); b++)
            {
                int i, end;
                if (!Row(b, eye.x, far, out i, out end)) continue;
                for (; i < end; i++)
                {
                    var it = items[i]; var kd = kinds[it.kind];
                    float dx = it.at.x - eye.x, dy = it.at.y - eye.y, dz = it.at.z - eye.z, near = kd.near * nearScale;
                    if (dx * dx + dy * dy + dz * dz >= near * near) continue;
                    var mid = new Vector3(it.at.x, it.at.y + it.height * 0.5f, it.at.z); float rad = kd.reach * it.height; bool seen = true;
                    for (int p = 0; p < 6 && seen; p++) seen = planes[p].GetDistanceToPoint(mid) > -rad;
                    if (!seen) continue;
                    // With the camera inside a crown nothing else would be seen: that tree is left out.
                    if (!kd.stone && it.height > 3f && -dy > it.height * 0.2f && -dy < it.height && dx * dx + dz * dz < rad * rad * 0.16f) continue;
                    var arr = batch[it.kind];
                    if (count[it.kind] == arr.Length) { Array.Resize(ref arr, arr.Length * 2); batch[it.kind] = arr; }
                    arr[count[it.kind]++] = Matrix4x4.TRS(it.at, Quaternion.Euler(0, it.yaw, 0), new Vector3(it.height, it.height, it.height));
                    Drawn++;
                }
            }
            if (Show >= 0 && Show < kinds.Length) // the bench's parade: a row of one kind before the camera
                for (int i = 0; i < 7; i++)
                {
                    var f = cam.transform.forward; f.y = 0; f.Normalize(); var at = eye + f * 9f + cam.transform.right * (i - 3) * 2.5f - Vector3.up * 2f;
                    batch[Show][count[Show]++] = Matrix4x4.TRS(at, Quaternion.Euler(0, i * 50f, 0), Vector3.one * 3f);
                }
            var all = new Bounds(eye, Vector3.one * (far * 2.5f + 1f));
            for (int k = 0; k < kinds.Length; k++)
                foreach (var pc in kinds[k].pieces)
                    for (int from = 0; from < count[k]; from += part.Length)
                    {
                        int n = Mathf.Min(part.Length, count[k] - from);
                        for (int i = 0; i < n; i++) part[i] = batch[k][from + i] * pc.place;
                        for (int s = 0; s < pc.mats.Length; s++)
                            Graphics.RenderMeshInstanced(new RenderParams(pc.mats[s]) { worldBounds = all, receiveShadows = true, shadowCastingMode = ShadowCastingMode.Off, camera = cam }, pc.mesh, s, part, n);
                    }
            Trunks();
        }

        /// <summary>The nearest trunks and stones, made solid, as the cultivator moves.</summary>
        void Trunks()
        {
            if (focus == null) return;
            var p = focus.position;
            if ((p - trunksAt).sqrMagnitude < 4f) return;
            trunksAt = p; around.Clear();
            const float R = 14f;
            for (int b = Mathf.FloorToInt((p.z - R - z0) / cell); b <= Mathf.FloorToInt((p.z + R - z0) / cell); b++)
            {
                int i, end;
                if (!Row(b, p.x, R, out i, out end)) continue;
                for (; i < end; i++)
                {
                    if (kinds[items[i].kind].trunk <= 0f) continue;
                    float d = (items[i].at - p).sqrMagnitude;
                    if (d < R * R) around.Add(new KeyValuePair<float, int>(d, i));
                }
            }
            around.Sort((l, r) => l.Key.CompareTo(r.Key));
            for (int t = 0; t < trunks.Length; t++)
            {
                bool on = t < around.Count; var c = trunks[t];
                if (on)
                {
                    var it = items[around[t].Value]; var kd = kinds[it.kind];
                    c.transform.position = it.at;
                    c.radius = kd.trunk * it.height; c.height = kd.stone ? it.height : Mathf.Min(it.height, 3f); c.center = new Vector3(0, c.height * 0.5f, 0);
                }
                if (c.gameObject.activeSelf != on) c.gameObject.SetActive(on);
            }
        }
    }
}
