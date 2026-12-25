// A place they have found before looks a little different when they come back to it: a few flat stones stand on one another
// beside it, as whoever passes a second time might have left them. Nothing is said, paid or saved: whether a hidden place or
// a secret is found is the engine's own word (Engine.Beside's `done`), asked once when they come within reach of it. What
// is found on this very visit gets its stones on the next, once they have been further off than Gone. Off with -noreturns.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Returns : MonoBehaviour
    {
        const float Comes = 90f, Gone = 115f; const int Solid = FollowCamera.Solid & ~(1 << 2);
        public static Returns Here { get; private set; }

        sealed class Visit { public Sites.Site site; public bool known, told; public float asked; public int tries; public GameObject stones; }
        readonly Dictionary<string, Visit> near = new Dictionary<string, Visit>(); readonly List<string> off = new List<string>(); string land = ""; float next;

        /// <summary>For the checks: the stones beside this place, or null.</summary>
        public GameObject Stones(string id) { Visit v; return near.TryGetValue(id, out v) ? v.stones : null; }
        public bool Near(string id) { return near.ContainsKey(id); }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noreturns")) return;
            var go = new GameObject("Returns"); DontDestroyOnLoad(go); Here = go.AddComponent<Returns>();
        }

        void OnDestroy() { Clear(); if (Here == this) Here = null; }
        void Clear() { foreach (var v in near.Values) if (v.stones != null) Destroy(v.stones); near.Clear(); }

        void Update()
        {
            if (Time.unscaledTime < next) return; next = Time.unscaledTime + 1f;
            var folk = Folk.Here; var k = folk != null ? folk.keeper : null; if (k == null || !k.Living || !k.Engine.Folk) { Clear(); return; }
            if (k.rig == null || k.rig.walker == null || k.rig.Holding || Underground.Now != null) return; // below, the place above is still being visited
            var now = Land.Now; string id = now != null ? now.id : ""; if (id != land) { Clear(); land = id; } var sites = Sites.Here; if (sites == null || id.Length == 0) return;
            var you = k.rig.walker.transform.position;
            off.Clear(); foreach (var v in near) if (Flat(v.Value.site.stand, you) > Gone) off.Add(v.Key);
            foreach (var o in off) { if (near[o].stones != null) Destroy(near[o].stones); near.Remove(o); }
            foreach (var s in sites.sites)
            {
                if (s.kind != "hidden" && s.kind != "secret") continue; Visit v;
                if (!near.TryGetValue(s.id, out v))
                {
                    if (s.stand == Vector3.zero || Flat(s.stand, you) > Comes) continue;
                    Ask(near[s.id] = new Visit { site = s }, k); continue;
                }
                if (!v.told && Time.unscaledTime > v.asked + 5f && Flat(s.stand, you) > 20f) Ask(v, k); // no answer yet; never once they are where they could be finding it now
                if (v.known && v.stones == null && v.tries < 40) { v.tries++; Lay(v); } // the ground may still be on its way
            }
        }

        static void Ask(Visit v, SaveKeeper k) { v.asked = Time.unscaledTime; k.Engine.Beside(v.site.kind, v.site.id, a => { if (a == null) return; v.told = true; v.known = Hunts.B(a, "done"); }); }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>To one side of where one stands before the place, on open, level, dry ground. They stop nobody.</summary>
        void Lay(Visit v)
        {
            var s = v.site; uint own = 17; foreach (char c in s.id) own = own * 31 + c; bool left = (own & 1) == 0;
            for (int i = 0; i < 8; i++)
            {
                float turn = s.yaw + (left == ((i & 1) == 0) ? -1f : 1f) * (80f + 25f * (i / 2)); var p = s.stand + Quaternion.Euler(0f, turn, 0f) * Vector3.forward * 1.8f; RaycastHit hit; bool hot;
                if (!Physics.Raycast(p + Vector3.up * 1.2f, Vector3.down, out hit, 2.2f, Solid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.93f || Waters.Over(hit.point, out hot) - hit.point.y > 0.02f) continue;
                if (Wilds.Grown(hit.point, hit.point, 0.35f)) continue; // to the ray and the sphere a tree is not there yet, from so far off
                if (Physics.CheckSphere(hit.point + Vector3.up * 0.45f, 0.3f, Solid, QueryTriggerInteraction.Ignore)) continue;
                var go = v.stones = new GameObject("Stones " + s.id); go.transform.SetParent(transform, false); go.transform.SetPositionAndRotation(hit.point - Vector3.up * 0.02f, Quaternion.Euler(0f, own % 360, 0f));
                go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("found stones", h =>
                {
                    h.Lump(new Vector3(0f, 0.07f, 0f), new Vector3(0.42f, 0.17f, 0.36f), HandMesh.Ink("#7d7a72"), 3).Lump(new Vector3(0.02f, 0.2f, -0.01f), new Vector3(0.31f, 0.13f, 0.27f), HandMesh.Ink("#8f8a7e"), 5)
                     .Lump(new Vector3(-0.015f, 0.3f, 0.01f), new Vector3(0.21f, 0.1f, 0.19f), HandMesh.Ink("#75736d"), 8).Lump(new Vector3(0.01f, 0.375f, 0f), new Vector3(0.12f, 0.08f, 0.11f), HandMesh.Ink("#a09a8b"), 11);
                });
                go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; return;
            }
        }
    }
}
