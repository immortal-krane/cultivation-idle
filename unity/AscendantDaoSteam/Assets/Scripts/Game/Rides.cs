// What carries one along a line that never changes: a basket lift up a cliff, a sled down a slope, a car on a rope over a gorge. The line
// is in the plan of a new place ("rides", docs/world-plan/night/UNITY.md). It waits at whichever end one comes to; stand by it, press the
// use key, and it goes, with the cultivator on it. Nobody can step off on the way, and nothing is saved until they have (Ferry.Sailing).
using System.Collections;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>One line, and what goes along it. `up`: how high over the ground each of its points is; `back`: it can be taken from the far end too.</summary>
    internal sealed class Ride
    {
        public string id = "", kind = "lift", name = "", key = ""; public Vector3[] line = new Vector3[0]; public float[] up; public float seconds = 10f; public bool back = true;
        internal bool laid; internal float tried, at, length; internal Transform car, rope; /* its car is one the world builder put down (Moving.cs), not one made here */ internal Moving own;

        internal static Ride Of(JsonValue j, School.Place p)
        {
            var r = new Ride { id = Hunts.S(j, "id"), kind = Hunts.S(j, "kind"), name = Hunts.S(j, "name") }; r.key = p.name + "." + r.id; if (r.kind.Length == 0) r.kind = "lift";
            var line = j["line"].Items; r.line = new Vector3[line.Count]; r.up = new float[line.Count]; var up = j.Has("up") ? j["up"].Items : null;
            for (int i = 0; i < line.Count; i++) { r.line[i] = new Vector3(-(float)line[i].Items[0].Number, 0f, -(float)line[i].Items[1].Number); if (up != null && i < up.Count) r.up[i] = (float)up[i].Number; }
            if (j.Has("seconds")) r.seconds = Mathf.Max(2f, Hunts.F(j, "seconds")); if (j.Has("back")) r.back = Hunts.B(j, "back"); else r.back = r.kind != "sled"; return r;
        }

        /// <summary>The heights, once the ground there is in. An end that should be high up and has no floor there yet is waited for: nobody is set down in the air.</summary>
        internal bool Lay(TileStreamer world)
        {
            if (laid) return true; if (line.Length < 2 || Time.time < tried) return false; tried = Time.time + 0.7f; var got = new Vector3[line.Length];
            for (int i = 0; i < line.Length; i++)
            {
                bool end = i == 0 || i == line.Length - 1; Vector3 on; float coarse = world != null ? world.CoarseHeight(line[i].x, line[i].z) : float.NaN;
                if (end) { if (!School.About(line[i], up[i], out on) || up[i] > 2f && !float.IsNaN(coarse) && on.y < coarse + up[i] * 0.5f) return false; got[i] = on; }
                else { if (!School.Level(line[i], 0f, out on)) { if (float.IsNaN(coarse)) return false; on.y = coarse; } got[i] = on + Vector3.up * up[i]; }
            }
            line = got; length = 0f; for (int i = 1; i < line.Length; i++) length += Vector3.Distance(line[i - 1], line[i]); return laid = length > 0.5f;
        }

        /// <summary>The point so far along it, and which way it goes there.</summary>
        internal Vector3 Point(float far, out Vector3 way)
        {
            int i = 1; while (i < line.Length - 1 && far > Vector3.Distance(line[i - 1], line[i])) { far -= Vector3.Distance(line[i - 1], line[i]); i++; }
            way = line[i] - line[i - 1]; way.y = 0f; if (way.sqrMagnitude < 0.01f) { way = line[line.Length - 1] - line[0]; way.y = 0f; } way = way.sqrMagnitude < 0.01f ? Vector3.forward : way.normalized;
            return Vector3.MoveTowards(line[i - 1], line[i], far);
        }
    }

    [DefaultExecutionOrder(-52)] // before the rig, which asks what the use key is for
    public sealed class Rides : MonoBehaviour
    {
        public static Rides Here { get; private set; }
        public SaveKeeper keeper;
        const float By = 1.9f, Seen = 140f, Deck = 0.12f;
        readonly List<Ride> shown = new List<Ride>(); Ride near; bool from; bool aboard, said; Walker carried;

        /// <summary>On the way: like being on the ferry. Being taken to another place counts as well (Crossing.cs).</summary>
        public static bool Aboard { get { return Here != null && Here.aboard || Crossing.Out; } }
        public static bool Says { get { return Here != null && Here.said; } }

        /// <summary>A ride that is out to be seen, by its key ("place.id"), or null.</summary>
        internal static Ride Of(string key) { if (Here != null) foreach (var r in Here.shown) if (r.key == key) return r; return null; }

        void Awake() { Here = this; }
        void OnDestroy() { if (Here == this) Here = null; Free(); foreach (var r in shown) Gone(r); shown.Clear(); }

        void Update()
        {
            var rig = keeper.rig; if (rig == null) return; var w = rig.walker; if (aboard) return; near = null;
            var school = School.Here; var you = w.transform.position;
            for (int i = shown.Count - 1; i >= 0; i--) if (Far(shown[i], you) > Seen + 20f || school == null || !Known(school, shown[i])) { Gone(shown[i]); shown.RemoveAt(i); }
            if (school != null && keeper.Living) foreach (var p in school.All)
            {
                if (!p.awake) continue;
                foreach (var r in p.rides)
                {
                    if (Far(r, you) > Seen || !r.Lay(rig.streamer)) continue; if (r.car == null) { Gone(r); if (!shown.Contains(r)) { shown.Add(r); r.at = !r.back || Ends(r, you) ? 0f : r.length; } Made(r); } // made anew, too, if the scene it stood in has gone
                    else if (r.own == null && Moving.CarOf(r.key) != null) { Gone(r); Made(r); } // its own has come in with the ground
                    // It comes to whichever end they are at.
                    float want = !r.back || Ends(r, you) ? 0f : r.length; r.at = Mathf.MoveTowards(r.at, want, r.length / r.seconds * Time.deltaTime * 1.5f); Put(r);
                    var end = r.line[want > 0f ? r.line.Length - 1 : 0]; if (Mathf.Abs(r.at - want) < 0.02f && Flat(end, you) < By && Mathf.Abs(end.y - you.y) < 1.6f && Able(rig, w)) { near = r; from = want <= 0f; }
                }
            }
            if (near != null) { said = true; keeper.Hud.Say(near.name.Length > 0 ? near.name : near.kind == "sled" ? "Sit on the sled" : near.kind == "cable" ? "Step into the car" : "Step into the lift", null, true); }
            else if (said) { said = false; keeper.Hud.Say(null, null, false); }
        }

        static bool Known(School s, Ride r) { foreach (var p in s.All) if (p.awake && p.rides.Contains(r)) return true; return false; }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static float Far(Ride r, Vector3 you) { return r.line.Length < 2 ? float.MaxValue : Mathf.Min(Flat(r.line[0], you), Flat(r.line[r.line.Length - 1], you)); }
        /// <summary>Whether they are nearer the first end than the last. Of a lift straight up, both ends are at the same place, and the height says which.</summary>
        static bool Ends(Ride r, Vector3 you) { return (r.line[0] - you).sqrMagnitude <= (r.line[r.line.Length - 1] - you).sqrMagnitude; }
        bool Able(Rig rig, Walker w) { return !keeper.Hud.MenuOpen && !rig.Holding && !Ferry.Sailing && Ferry.Near == null && w.enabled && !w.frozen && !w.Flying && w.riding == null && Underground.Now == null && !Acts.Working && !Stories.Speaking && !(Hunts.Here != null && Hunts.Here.Threatened); }

        public static bool Press() { var h = Here; if (h == null || h.near == null || h.aboard) return false; h.StartCoroutine(h.Go(h.near, h.from)); return true; }

        IEnumerator Go(Ride r, bool forth)
        {
            var w = carried = keeper.rig.walker; aboard = true; near = null; said = false; keeper.Hud.Say(null, null, false);
            if (w.Drawn) w.Sheath(true); var body = w.GetComponent<CharacterController>(); w.enabled = false; if (body != null) body.enabled = false; if (w.figure != null) w.figure.Loop(r.kind == "sled" && w.figure.Has("Sit") ? "Sit" : "Idle", 0.2f);
            float t = 0f; Vector3 way; HandSound.Play(HandSound.Of.Reel, 0.5f, 0.7f); float creak = 2.5f;
            while (t < 1f && r.car != null)
            {
                t += Time.deltaTime / r.seconds; float s = r.kind == "sled" ? t * t * (1.6f - 0.6f * t) : Mathf.SmoothStep(0f, 1f, t); r.at = (forth ? s : 1f - s) * r.length; Put(r);
                var at = r.Point(r.at, out way); w.transform.SetPositionAndRotation(at + Vector3.up * (r.own != null ? 0.02f : Deck), Quaternion.LookRotation(forth ? way : -way)); creak -= Time.deltaTime; if (creak < 0f) { creak = 3.2f; HandSound.Play(HandSound.Of.Reel, 0.25f, 0.6f); }
                yield return null;
            }
            var end = r.line[forth ? r.line.Length - 1 : 0]; r.at = forth ? r.length : 0f; r.Point(r.at, out way); w.Teleport(end + Vector3.up * 0.08f, Quaternion.LookRotation(forth ? way : -way).eulerAngles.y);
            Free();
        }

        /// <summary>Their body is their own again, whatever ended it.</summary>
        void Free() { aboard = false; if (carried == null) return; var body = carried.GetComponent<CharacterController>(); if (body != null) body.enabled = true; carried.enabled = true; carried = null; }

        static void Put(Ride r) { if (r.car == null) return; Vector3 way; var at = r.Point(r.at, out way); if (r.own == null) { r.car.SetPositionAndRotation(at, Quaternion.LookRotation(way)); return; } if (r.kind == "sled") r.car.rotation = Quaternion.LookRotation(way); r.car.position = at - r.car.TransformVector(r.own.stand); }
        static void Gone(Ride r) { if (r.car != null && r.own == null) Destroy(r.car.gameObject); if (r.rope != null) Destroy(r.rope.gameObject); r.car = r.rope = null; r.own = null; }

        static readonly Color Wood = HandMesh.Ink("#8a6a45"), Dark = HandMesh.Ink("#4a3626"), Cord = HandMesh.Ink("#6e4b32");
        static void Made(Ride r)
        {
            r.own = Moving.CarOf(r.key); if (r.own != null) r.car = r.own.transform; else r.car = Body("Ride " + r.key, HandMesh.Get("ride " + r.kind, r.kind == "sled" ? (System.Action<HandMesh>)Sled : r.kind == "cable" ? h => Car(h, 2.3f) : (System.Action<HandMesh>)(h => Car(h, 2.6f)))); if (r.kind == "sled") return;
            // The rope it hangs on: along the line for a car, and straight up from the top for a lift.
            var o = r.line[0]; float over = r.own != null ? r.own.hang.y - r.own.stand.y : r.kind == "cable" ? 2.3f : 2.6f; var line = r.line;
            r.rope = Body("Rope " + r.key, HandMesh.Get("rope " + r.key + (r.own != null ? " own" : ""), h => { for (int i = 1; i < line.Length; i++) h.Rod(line[i - 1] - o + Vector3.up * over, line[i] - o + Vector3.up * over, 0.025f, 0.025f, Cord, Cord, 5); })); r.rope.position = o;
        }
        static Transform Body(string name, Mesh mesh) { var go = new GameObject(name); go.AddComponent<MeshFilter>().sharedMesh = mesh; go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; return go.transform; } // nothing to run into: it moves

        static void Car(HandMesh h, float high)
        {
            for (int i = -3; i <= 3; i++) h.Box(new Vector3(i * 0.2f, 0.07f, 0), new Vector3(0.185f, 0.05f, 1.4f), Wood);
            foreach (int z in new[] { -1, 1 }) h.Box(new Vector3(0, 0.02f, z * 0.5f), new Vector3(1.42f, 0.06f, 0.1f), Dark);
            foreach (int x in new[] { -1, 1 }) { h.Rod(new Vector3(x * 0.68f, 0.55f, -0.68f), new Vector3(x * 0.68f, 0.55f, 0.68f), 0.022f, 0.022f, Dark); foreach (int z in new[] { -1, 1 }) h.Rod(new Vector3(x * 0.68f, 0.05f, z * 0.68f), new Vector3(x * 0.68f, 1f, z * 0.68f), 0.026f, 0.022f, Dark).Rod(new Vector3(x * 0.68f, 1f, z * 0.68f), new Vector3(0, high, 0), 0.013f, 0.013f, Cord, Cord, 5); }
        }
        static void Sled(HandMesh h)
        {
            foreach (int x in new[] { -1, 1 }) h.Rod(new Vector3(x * 0.3f, 0.03f, -0.8f), new Vector3(x * 0.3f, 0.03f, 0.75f), 0.025f, 0.025f, Dark).Rod(new Vector3(x * 0.3f, 0.03f, 0.75f), new Vector3(x * 0.27f, 0.3f, 1.05f), 0.025f, 0.02f, Dark);
            for (int i = 0; i < 6; i++) h.Box(new Vector3(0, 0.1f, -0.65f + i * 0.24f), new Vector3(0.72f, 0.035f, 0.19f), Wood); h.Rod(new Vector3(-0.27f, 0.3f, 1.05f), new Vector3(0.27f, 0.3f, 1.05f), 0.02f, 0.02f, Dark);
        }
    }
}
