// A place they have found before looks a little different when they come back to it: a few flat stones stand on one another
// beside it, as whoever passes a second time might have left them. Nothing is said, paid or saved: whether a hidden place or
// a secret is found is the engine's own word (Engine.Beside's `done`), asked once when they come within reach of it. What
// is found on this very visit gets its stones on the next, once they have been further off than Gone. Off with -noreturns.
// A secret not found yet has a second clue on the ground, for whoever has come near by the first: three flat stones in a line, the
// largest first and the smallest last, some way before the place on the side one comes from. They point at it. Off with -noclues.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Returns : MonoBehaviour
    {
        const float Comes = 90f, Gone = 115f; const int Solid = FollowCamera.Solid & ~(1 << 2);
        public static Returns Here { get; private set; }

        sealed class Visit { public Sites.Site site; public bool known, told; public float asked; public int tries, turns; public GameObject stones, clue; }
        readonly Dictionary<string, Visit> near = new Dictionary<string, Visit>(); readonly List<string> off = new List<string>(); string land = ""; float next;

        /// <summary>For the checks: the stones beside this place, or null.</summary>
        public GameObject Stones(string id) { Visit v; return near.TryGetValue(id, out v) ? v.stones : null; }
        public GameObject Clue(string id) { Visit v; return near.TryGetValue(id, out v) ? v.clue : null; }
        static readonly bool Clues = !Route.Flag("-noclues"); const float Before = 12f;
        public bool Near(string id) { return near.ContainsKey(id); }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-noreturns")) return;
            var go = new GameObject("Returns"); DontDestroyOnLoad(go); Here = go.AddComponent<Returns>();
        }

        void OnDestroy() { Clear(); if (Here == this) Here = null; }
        void Clear() { foreach (var v in near.Values) Drop(v); near.Clear(); }
        static void Drop(Visit v) { if (v.stones != null) Destroy(v.stones); if (v.clue != null) Destroy(v.clue); }

        void Update()
        {
            if (Time.unscaledTime < next) return; next = Time.unscaledTime + 1f;
            var folk = Folk.Here; var k = folk != null ? folk.keeper : null; if (k == null || !k.Living || !k.Engine.Folk) { Clear(); return; }
            if (k.rig == null || k.rig.walker == null || k.rig.Holding || Underground.Now != null) return; // below, the place above is still being visited
            var now = Land.Now; string id = now != null ? now.id : ""; if (id != land) { Clear(); land = id; } var sites = Sites.Here; if (sites == null || id.Length == 0) return;
            var you = k.rig.walker.transform.position;
            off.Clear(); foreach (var v in near) if (Flat(v.Value.site.stand, you) > Gone) off.Add(v.Key);
            foreach (var o in off) { Drop(near[o]); near.Remove(o); }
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
                if (Clues && v.told && !v.known && s.kind == "secret" && v.clue == null && v.turns < 40) { v.turns++; Point(v); }
            }
        }

        static void Ask(Visit v, SaveKeeper k) { v.asked = Time.unscaledTime; k.Engine.Beside(v.site.kind, v.site.id, a => { if (a == null) return; v.told = true; v.known = Hunts.B(a, "done"); }); }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        /// <summary>Three stones in a line, twelve metres out from where one stands before the place, on open, dry ground no higher or lower than one walks. They stop nobody.</summary>
        void Point(Visit v)
        {
            var s = v.site; var out_ = s.stand - s.at; out_.y = 0f; out_ = out_.sqrMagnitude > 0.04f ? out_.normalized : Quaternion.Euler(0f, s.yaw + 180f, 0f) * Vector3.forward;
            for (int i = 0; i < 9; i++)
            {
                var side = Quaternion.Euler(0f, (i % 2 == 0 ? 1f : -1f) * ((i + 1) / 2) * 20f, 0f) * out_; var p = s.stand + side * Before; RaycastHit hit; bool hot;
                if (!Physics.Raycast(p + Vector3.up * 5f, Vector3.down, out hit, 9f, Solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.88f || Waters.Over(hit.point, out hot) - hit.point.y > 0.02f) continue;
                if (Wilds.Grown(hit.point, hit.point, 0.7f) || Physics.CheckSphere(hit.point + Vector3.up * 0.95f, 0.8f, Solid, QueryTriggerInteraction.Ignore)) continue;
                var go = v.clue = new GameObject("Clue " + s.id); go.transform.SetParent(transform, false); var way = s.at - hit.point; way.y = 0f; way = Vector3.ProjectOnPlane(way, hit.normal); go.transform.SetPositionAndRotation(hit.point - hit.normal * 0.02f, Quaternion.LookRotation(way, hit.normal));
                go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("pointing stones", h => h.Lump(new Vector3(0f, 0.06f, -0.5f), new Vector3(0.4f, 0.16f, 0.36f), HandMesh.Ink("#7d7a72"), 4).Lump(new Vector3(0f, 0.045f, 0f), new Vector3(0.28f, 0.12f, 0.26f), HandMesh.Ink("#8f8a7e"), 6).Lump(new Vector3(0f, 0.03f, 0.4f), new Vector3(0.17f, 0.08f, 0.16f), HandMesh.Ink("#a09a8b"), 9));
                go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; return;
            }
        }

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
