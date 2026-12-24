using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>
    /// An open door leaf has no shape to stop the camera, and in a small house it swings to just where the camera stands: it hid the
    /// cultivator from the hair down. A leaf that is in the line of sight is not drawn, and comes back once it is out of it. It still
    /// casts its shadow. `-leaves` leaves them all drawn, for the check.
    /// </summary>
    public static class DoorLeaves
    {
        class Leaf { public Doorway of; public Transform at; public Renderer[] drawn; public MeshFilter[] shapes; public bool off; public float back; }
        static readonly Dictionary<Transform, Leaf> known = new Dictionary<Transform, Leaf>();
        static readonly List<Transform> gone = new List<Transform>();
        static bool asked, off;

        /// <summary>The camera has moved (FollowCamera.cs).</summary>
        public static void Tick(Vector3 eye, Vector3 feet)
        {
            if (!asked) { asked = true; off = Route.Flag("-leaves"); }
            if (off) return;
            foreach (var d in Doorway.All) if (d != null && (d.transform.position - feet).sqrMagnitude < 1600f) { Look(d, d.leaves, eye, feet); foreach (var w in d.ways) Look(d, w.leaves, eye, feet); }
            foreach (var kv in known)
            {
                var l = kv.Value; if (l.at == null) { gone.Add(kv.Key); continue; }
                if (l.off && Time.time > l.back) Draw(l, true);
            }
            foreach (var g in gone) known.Remove(g); gone.Clear();
        }

        static void Look(Doorway d, Transform[] leaves, Vector3 eye, Vector3 feet)
        {
            foreach (var t in leaves)
            {
                if (t == null || (t.position - feet).sqrMagnitude > 49f) continue;
                Leaf l; if (!known.TryGetValue(t, out l)) known[t] = l = new Leaf { of = d, at = t, drawn = t.GetComponentsInChildren<Renderer>(true), shapes = t.GetComponentsInChildren<MeshFilter>(true) };
                if (!Between(l, eye, feet)) continue;
                l.back = Time.time + 0.3f; if (!l.off) Draw(l, false);
            }
        }

        static void Draw(Leaf l, bool on) { l.off = !on; foreach (var r in l.drawn) if (r != null) r.shadowCastingMode = on ? UnityEngine.Rendering.ShadowCastingMode.On : UnityEngine.Rendering.ShadowCastingMode.ShadowsOnly; }

        /// <summary>It covers the head, the chest or the knees.</summary>
        static bool Between(Leaf l, Vector3 eye, Vector3 feet)
        {
            foreach (var m in l.shapes)
            {
                if (m == null || m.sharedMesh == null) continue;
                var b = m.sharedMesh.bounds; b.Expand(0.06f); var from = m.transform.InverseTransformPoint(eye);
                for (int i = 0; i < 3; i++)
                {
                    var to = m.transform.InverseTransformPoint(feet + Vector3.up * (0.5f + 0.55f * i)); var way = to - from; float at;
                    if (b.Contains(from) || b.IntersectRay(new Ray(from, way), out at) && at < way.magnitude) return true;
                }
            }
            return false;
        }

        /// <summary>For the check: a leaf that is drawn stands between the eye and the cultivator.</summary>
        public static bool Hides(Vector3 eye, Vector3 feet)
        {
            foreach (var d in Doorway.All) if (d != null && (d.transform.position - feet).sqrMagnitude < 1600f) { if (Any(d.leaves, eye, feet)) return true; foreach (var w in d.ways) if (Any(w.leaves, eye, feet)) return true; }
            return false;
        }

        static bool Any(Transform[] leaves, Vector3 eye, Vector3 feet)
        {
            foreach (var t in leaves) if (t != null && (t.position - feet).sqrMagnitude < 49f)
                foreach (var r in t.GetComponentsInChildren<Renderer>()) if (r.enabled && r.shadowCastingMode != UnityEngine.Rendering.ShadowCastingMode.ShadowsOnly)
                    return Between(new Leaf { at = t, shapes = t.GetComponentsInChildren<MeshFilter>() }, eye, feet);
            return false;
        }
    }
}
