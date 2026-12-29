// The wild land: every tree, bush, reed and stone outside the settlements, kept as a list (no objects). Far off,
// and for their shadows, they are flat pictures in one mesh a tile (WildFar.shader). This draws the real models
// near the camera, many in one call, and puts trunks and stones to bump into round the cultivator.
// Made by Editor/FoothillsWilds.cs.
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Unity.Collections;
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

        /// <summary>One plant or stone, byte for byte as Editor/FoothillsWildsDraw.cs writes it.</summary>
        [StructLayout(LayoutKind.Sequential, Pack = 1)]
        struct Item { public Vector3 at; public float height, yaw; public byte kind; }
        const int ItemBytes = 21, HeadBytes = 24;
        /// <summary>The list and where each square's run begins, looked at where the file lies in memory: copying half a million held the game up for a tenth of a second.</summary>
        NativeArray<Item> items;
        NativeArray<int> starts;
        /// <summary>The squares on a neighbour's ground, which grows its own.</summary>
        bool[] apart;
        int held;
        int cols, rows;
        float x0, z0, cell, maxNear, nearScale = 1f;
        /// <summary>One plant or stone near enough to be drawn as a model before the eye has gone `Step` metres; `laid`: where its pieces' places begin, -1 until it is first seen.</summary>
        struct Close { public Vector3 at, mid; public float height, yaw, rad, reach; public byte kind; public bool stone; public int laid; }
        /// <summary>The list is gathered anew only when the eye has gone this far. Asking half a wood afresh for every picture was most of what a forest cost here.</summary>
        const float Step = 8f;
        /// <summary>-wildseach: gathered for every picture, as it was before, to compare the times.</summary>
        static readonly bool Each = Array.IndexOf(Environment.GetCommandLineArgs(), "-wildseach") >= 0;
        Close[] close = new Close[4096]; int closes; Matrix4x4[] places = new Matrix4x4[8192]; int laids; Vector3 from = new Vector3(0, -9999, 0); float fromScale;
        int[][] batch; // of each kind, which of `close` this picture has
        int[] count;
        static readonly Matrix4x4[] part = new Matrix4x4[500];
        readonly Plane[] planes = new Plane[6];
        CapsuleCollider[] trunks;
        Vector3 trunksAt = new Vector3(0, -9999, 0);
        int preset = -1;
        readonly List<KeyValuePair<float, int>> around = new List<KeyValuePair<float, int>>();

        public int Count { get { return held; } }

        /// <summary>What nobody but this region uses, for letting go once it has gone (TileStreamer): its list. Never its pictures: a material goes on pointing at the memory they lay in, and its trees would wear whatever comes there next. They go with Unity's own clean-up.</summary>
        public void Own(List<UnityEngine.Object> into)
        {
            if (data != null) into.Add(data);
        }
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
            var raw = data.GetData<byte>();
            cols = raw.ReinterpretLoad<int>(0); rows = raw.ReinterpretLoad<int>(4); x0 = raw.ReinterpretLoad<float>(8); z0 = raw.ReinterpretLoad<float>(12); cell = raw.ReinterpretLoad<float>(16);
            int all = raw.ReinterpretLoad<int>(20), index = (cols * rows + 1) * 4;
            if (UnsafeSize() != ItemBytes || raw.Length < HeadBytes + index + all * ItemBytes) { Debug.LogError("[Wilds] " + data.name + " is not written as it is read"); return; }
            starts = raw.GetSubArray(HeadBytes, index).Reinterpret<int>(1); items = raw.GetSubArray(HeadBytes + index, all * ItemBytes).Reinterpret<Item>(1);
            apart = new bool[cols * rows]; held = 0;
            for (int b = 0; b < rows; b++)
            {
                int tb = Mathf.FloorToInt((z0 + (b + 0.5f) * cell) / TileSize), ta = int.MinValue; bool skip = false;
                for (int a = 0; a < cols; a++)
                {
                    int now = Mathf.FloorToInt((x0 + (a + 0.5f) * cell) / TileSize); if (now != ta) { ta = now; skip = theirs.Contains(new Vector2Int(ta, tb)); }
                    int c = b * cols + a; apart[c] = skip; if (!skip) held += starts[c + 1] - starts[c];
                }
            }
            from.y = -9999f; batch = new int[kinds.Length][]; count = new int[kinds.Length]; maxNear = 0;
            for (int k = 0; k < kinds.Length; k++) { batch[k] = new int[256]; maxNear = Mathf.Max(maxNear, kinds[k].near); }
            trunks = new CapsuleCollider[48];
            for (int i = 0; i < trunks.Length; i++)
            {
                var g = new GameObject("Trunk"); g.transform.SetParent(transform, false); trunks[i] = g.AddComponent<CapsuleCollider>(); g.SetActive(false);
            }
        }

        static int UnsafeSize() { return Unity.Collections.LowLevel.Unsafe.UnsafeUtility.SizeOf<Item>(); }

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
            // Its crags and needles too: they stand beside the woods, not in them, and were left hanging over a neighbour's roofs.
            var rocks = land.transform.Find("Spires"); if (rocks == null) return;
            foreach (Transform s in rocks)
                if (theirs.Contains(new Vector2Int(Mathf.FloorToInt(s.position.x / TileSize), Mathf.FloorToInt(s.position.z / TileSize)))) s.gameObject.SetActive(false);
        }

        void OnDisable()
        {
            if (trunks != null) foreach (var t in trunks) if (t != null) Destroy(t.gameObject);
            trunks = null; trunksAt = new Vector3(0, -9999, 0);
            closes = laids = 0; from.y = -9999f; items = default; starts = default; held = 0; // the file may go from under them now
        }

        /// <summary>How far a kind bends in the wind: its own material says (Stir.hlsl), so that its picture and its shadow go with it.</summary>
        static float Bends(Kind of)
        {
            foreach (var pc in of.pieces) foreach (var m in pc.mats) if (m != null && m.HasProperty(BendsId)) return m.GetTextureOffset(BendsId).x;
            return 0f;
        }
        static readonly int BendsId = Shader.PropertyToID("_DetailAlbedoMap");

        /// <summary>Tells the pictures where the real models begin. Out of play there are only pictures.</summary>
        void Reach()
        {
            int p = Application.isPlaying ? Settings.Preset : 2;
            if (p == preset || kinds == null) return;
            preset = p;
            var v = new Vector4[64];
            for (int k = 0; k < kinds.Length && k < 64; k++) v[k] = new Vector4(kinds[k].reach, kinds[k].near, kinds[k].far, Bends(kinds[k]));
            Shader.SetGlobalVectorArray("_WildKinds", v);
            nearScale = p == 2 ? 0f : p == 1 ? 0.6f : 1f;
            Shader.SetGlobalVector("_WildSight", new Vector4(nearScale, p == 1 ? 0.65f : 1.1f, 0, 0));
        }

        /// <summary>Whether a point lies in the crown of one of these trees (for the view tour: an eye there sees only leaves).</summary>
        public bool InCrown(Vector3 p) { return Crown(p) != null; }

        /// <summary>What tree it is whose crown is there, by its model's name; null where there is none.</summary>
        public string Crown(Vector3 p)
        {
            if (!items.IsCreated || !starts.IsCreated || apart == null) return null; const float R = 20f;
            for (int b = Mathf.FloorToInt((p.z - R - z0) / cell); b <= Mathf.FloorToInt((p.z + R - z0) / cell); b++)
            {
                int s, last; if (!Row(b, p.x, R, out s, out last)) continue;
                for (; s <= last; s++) for (int i = starts[s], end = apart[s] ? i : starts[s + 1]; i < end; i++)
                {
                    var it = items[i]; var kd = kinds[it.kind]; if (kd.stone || it.height < 3f) continue;
                    float r = kd.reach * it.height, dx = p.x - it.at.x, dz = p.z - it.at.z;
                    if (dx * dx + dz * dz < r * r && p.y > it.at.y + it.height * 0.25f && p.y < it.at.y + it.height * 1.05f) return kd.name ?? "";
                }
            }
            return null;
        }

        /// <summary>Whether a bush or a fern in leaf reaches a body standing at `feet`, and where its top is (BrushPast.cs). A dry one has no leaves to give.</summary>
        public bool Bush(Vector3 feet, out Vector3 top)
        {
            top = default; if (!items.IsCreated || !starts.IsCreated || apart == null) return false; const float R = 3f;
            if (leafy == null || leafy.Length != kinds.Length) { leafy = new bool[kinds.Length]; for (int k = 0; k < kinds.Length; k++) { var n = kinds[k].name ?? ""; leafy[k] = n.EndsWith("/bushGreen", StringComparison.Ordinal) || n.EndsWith("/bushWild", StringComparison.Ordinal) || n.EndsWith("/fern", StringComparison.Ordinal); } }
            for (int b = Mathf.FloorToInt((feet.z - R - z0) / cell); b <= Mathf.FloorToInt((feet.z + R - z0) / cell); b++)
            {
                int s, last; if (!Row(b, feet.x, R, out s, out last)) continue;
                for (; s <= last; s++) for (int i = starts[s], end = apart[s] ? i : starts[s + 1]; i < end; i++)
                {
                    var it = items[i]; if (!leafy[it.kind]) continue;
                    float r = kinds[it.kind].reach * it.height * 0.55f + 0.25f, dx = feet.x - it.at.x, dz = feet.z - it.at.z; // the picture's reach is wider than the leaves; 0.25: a body's own width
                    if (dx * dx + dz * dz >= r * r || Mathf.Abs(it.at.y - feet.y) > 1.2f) continue;
                    top = it.at + Vector3.up * (it.height * 0.7f); return true;
                }
            }
            return false;
        }
        bool[] leafy;

        /// <summary>Whether a trunk or a stone of the wilds stands within `room` of a straight way over the ground. Asked of the lists themselves: to a ray they are there only within some metres of the cultivator (Trunks). What is lower than `low` does not count: a knee-high stone hides nobody.</summary>
        public static bool Grown(Vector3 a, Vector3 b, float room, float low = 0f)
        {
            foreach (var l in Land.All) if (l != null && l.wilds != null && l.wilds.Stands(a, b, room, low)) return true;
            return false;
        }

        bool Stands(Vector3 a, Vector3 b, float room, float low = 0f)
        {
            if (!items.IsCreated || !starts.IsCreated || apart == null) return false; var mid = (a + b) * 0.5f; var way = b - a; way.y = 0f; float along = way.sqrMagnitude, r = Mathf.Sqrt(along) * 0.5f + room + 6f; // 6: the widest stone
            for (int k = Mathf.FloorToInt((mid.z - r - z0) / cell); k <= Mathf.FloorToInt((mid.z + r - z0) / cell); k++)
            {
                int s, last; if (!Row(k, mid.x, r, out s, out last)) continue;
                for (; s <= last; s++) for (int i = starts[s], end = apart[s] ? i : starts[s + 1]; i < end; i++)
                {
                    var it = items[i]; float wide = kinds[it.kind].trunk * it.height; if (wide <= 0f || it.height < low || Mathf.Abs(it.at.y - mid.y) > 6f) continue;
                    var to = it.at - a; to.y = 0f; float t = along > 0f ? Mathf.Clamp01(Vector3.Dot(to, way) / along) : 0f; if ((to - way * t).magnitude < wide + room) return true;
                }
            }
            return false;
        }

        /// <summary>The small loose rocks round a place, 0.35 m high at least: the flat of each one's top, where something small can sit, and how high the rock is (w). The flats were measured on the two models.</summary>
        public void Perches(Vector3 p, float within, List<Vector4> into)
        {
            into.Clear(); if (!items.IsCreated || !starts.IsCreated || apart == null) return;
            for (int b = Mathf.FloorToInt((p.z - within - z0) / cell); b <= Mathf.FloorToInt((p.z + within - z0) / cell); b++)
            {
                int s, last; if (!Row(b, p.x, within, out s, out last)) continue;
                for (; s <= last; s++) for (int i = starts[s], end = apart[s] ? i : starts[s + 1]; i < end; i++)
                {
                    var it = items[i]; if (!kinds[it.kind].stone || it.height < 0.35f || it.height > 0.75f) continue; string name = kinds[it.kind].name; bool one = name == "nature/rock1"; if (!one && name != "nature/rock2") continue;
                    float dx = it.at.x - p.x, dz = it.at.z - p.z; if (dx * dx + dz * dz > within * within) continue;
                    var top = it.at + Quaternion.Euler(0f, it.yaw, 0f) * (one ? new Vector3(0f, 0.985f, 0.35f) : new Vector3(0.1f, 0.955f, -0.3f)) * it.height; into.Add(new Vector4(top.x, top.y, top.z, it.height));
                }
            }
        }

        /// <summary>The squares of one row that lie round a point, first and last.</summary>
        bool Row(int b, float x, float r, out int from, out int to)
        {
            int a0 = Mathf.Max(0, Mathf.FloorToInt((x - r - x0) / cell)), a1 = Mathf.Min(cols - 1, Mathf.FloorToInt((x + r - x0) / cell));
            from = b * cols + a0; to = b * cols + a1;
            return a0 <= a1 && b >= 0 && b < rows;
        }

        void LateUpdate()
        {
            Reach();
            if (!items.IsCreated || trunks == null || !SystemInfo.supportsInstancing) return; // nothing is drawn in a run with no graphics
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
            if (Each || fromScale != nearScale || (eye - from).sqrMagnitude > Step * Step) Gather(eye);
            for (int i = 0; i < closes; i++)
            {
                if (!Seen(ref close[i], eye)) continue;
                if (close[i].laid < 0) Lay(ref close[i]);
                int k = close[i].kind; var list = batch[k]; if (count[k] == list.Length) { Array.Resize(ref list, list.Length * 2); batch[k] = list; }
                list[count[k]++] = i; Drawn++;
            }
            if (Proving) Prove(eye, far);
            var all = new Bounds(eye, Vector3.one * (far * 2.5f + 1f));
            for (int k = 0; k < kinds.Length; k++)
            {
                var pieces = kinds[k].pieces;
                for (int q = 0; q < pieces.Length; q++)
                    for (int first = 0; first < count[k]; first += part.Length)
                    {
                        int n = Mathf.Min(part.Length, count[k] - first); var list = batch[k];
                        for (int i = 0; i < n; i++) part[i] = places[close[list[first + i]].laid + q];
                        Draw(pieces[q], n, all, cam);
                    }
            }
            if (Show >= 0 && Show < kinds.Length) // the bench's parade: a row of one kind before the camera
            {
                var f = cam.transform.forward; f.y = 0; f.Normalize(); count[Show] += 7;
                foreach (var pc in kinds[Show].pieces)
                {
                    for (int i = 0; i < 7; i++) part[i] = Matrix4x4.TRS(eye + f * 9f + cam.transform.right * (i - 3) * 2.5f - Vector3.up * 2f, Quaternion.Euler(0, i * 50f, 0), Vector3.one * 3f) * pc.place;
                    Draw(pc, 7, all, cam);
                }
            }
            Trunks();
        }

        static void Draw(Piece pc, int n, Bounds all, Camera cam)
        {
            for (int s = 0; s < pc.mats.Length; s++)
                Graphics.RenderMeshInstanced(new RenderParams(pc.mats[s]) { worldBounds = all, receiveShadows = true, shadowCastingMode = ShadowCastingMode.Off, camera = cam }, pc.mesh, s, part, n);
        }

        /// <summary>All that may be near enough until the eye has gone on by `Step`, whichever way it looks.</summary>
        void Gather(Vector3 eye)
        {
            from = eye; fromScale = nearScale; closes = laids = 0; float more = Each ? 0f : Step, far = maxNear * nearScale + more; if (nearScale <= 0f) return;
            for (int b = Mathf.FloorToInt((eye.z - far - z0) / cell); b <= Mathf.FloorToInt((eye.z + far - z0) / cell); b++)
            {
                int c, last; if (!Row(b, eye.x, far, out c, out last)) continue;
                for (; c <= last; c++) for (int i = starts[c], end = apart[c] ? i : starts[c + 1]; i < end; i++)
                {
                    var it = items[i]; var kd = kinds[it.kind]; float near = kd.near * nearScale, reach = near + more; if ((it.at - eye).sqrMagnitude >= reach * reach) continue;
                    if (closes == close.Length) Array.Resize(ref close, closes * 2);
                    close[closes++] = new Close { at = it.at, mid = new Vector3(it.at.x, it.at.y + it.height * 0.5f, it.at.z), height = it.height, yaw = it.yaw, rad = kd.reach * it.height, reach = near * near, kind = it.kind, stone = kd.stone, laid = -1 };
                }
            }
        }

        /// <summary>Near enough for its model, and in the picture.</summary>
        bool Seen(ref Close it, Vector3 eye)
        {
            float dx = it.at.x - eye.x, dy = it.at.y - eye.y, dz = it.at.z - eye.z; if (dx * dx + dy * dy + dz * dz >= it.reach) return false;
            for (int p = 0; p < 6; p++) if (planes[p].GetDistanceToPoint(it.mid) <= -it.rad) return false;
            // With the camera inside a crown nothing else would be seen: that tree is left out.
            return it.stone || it.height <= 3f || -dy <= it.height * 0.2f || -dy >= it.height || dx * dx + dz * dz >= it.rad * it.rad * 0.16f;
        }

        void Lay(ref Close it)
        {
            var pieces = kinds[it.kind].pieces; while (laids + pieces.Length > places.Length) Array.Resize(ref places, places.Length * 2);
            it.laid = laids; var place = Matrix4x4.TRS(it.at, Quaternion.Euler(0, it.yaw, 0), new Vector3(it.height, it.height, it.height)); foreach (var pc in pieces) places[laids++] = place * pc.place;
        }

        /// <summary>For the checks: every picture's trees are counted once more out of the whole list. How many pictures, how many trees at most, and in how many pictures one was missing or too many.</summary>
        public static bool Proving; public static int Proved, ProvedMost, Wrong;
        void Prove(Vector3 eye, float far)
        {
            int n = 0; float sum = 0f, mine = 0f;
            for (int b = Mathf.FloorToInt((eye.z - far - z0) / cell); b <= Mathf.FloorToInt((eye.z + far - z0) / cell); b++)
            {
                int c, last; if (!Row(b, eye.x, far, out c, out last)) continue;
                for (; c <= last; c++) for (int i = starts[c], end = apart[c] ? i : starts[c + 1]; i < end; i++)
                {
                    var it = items[i]; var kd = kinds[it.kind]; float near = kd.near * nearScale;
                    var one = new Close { at = it.at, mid = new Vector3(it.at.x, it.at.y + it.height * 0.5f, it.at.z), height = it.height, rad = kd.reach * it.height, reach = near * near, stone = kd.stone };
                    if (Seen(ref one, eye)) { n++; sum += it.at.x - eye.x + (it.at.z - eye.z) * 3f + it.height; }
                }
            }
            for (int k = 0; k < kinds.Length; k++) for (int i = 0; i < count[k]; i++) { var it = close[batch[k][i]]; mine += it.at.x - eye.x + (it.at.z - eye.z) * 3f + it.height; }
            Proved++; ProvedMost = Mathf.Max(ProvedMost, n); if (n != Drawn || Mathf.Abs(sum - mine) > 0.5f + n * 0.01f) Wrong++;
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
                int s, last;
                if (!Row(b, p.x, R, out s, out last)) continue;
                for (; s <= last; s++) for (int i = starts[s], end = apart[s] ? i : starts[s + 1]; i < end; i++)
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
