// The pale steps (Kunlun, behind the First Step; L2067 and L2065). The land is built with them standing (Regions/kunlun.json, "paleSteps"):
// from the print one and a half times round a tall rock, to a ledge over it. Here they are put away when one comes near. Whoever stands in
// the print and looks up sees them come, one after the other, each with a little light. They stay until nobody is about, and then are put
// away again. A step is never taken from under anybody: whoever wakes up there, or flies in, finds them all standing.
// -allsteps leaves them standing, as the land was built.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Wonders
    {
        sealed class PaleSteps
        {
            const float Round = 30f, InPrint = 1.3f, Held = 0.4f, Every = 0.2f, Away = 70f;
            static readonly Collider[] hits = new Collider[1024];
            readonly HandBits bits; readonly Vector3 at, tread; readonly List<Transform> steps = new List<Transform>();
            int shown; float look, up, next; bool coming, whole;

            public PaleSteps(HandBits bits, Vector3 at, Vector3 tread) { this.bits = bits; this.at = at; this.tread = tread; }

            public void Tick(float dt, Vector3 feet)
            {
                if (whole || !Found(feet)) return;
                float off = Flat(feet, tread);
                if (!coming)
                {
                    if (shown > 0) { if (off > Away) Put(0); else if (shown < steps.Count) Put(steps.Count); return; }
                    if (feet.y > tread.y + 1.2f && off < Round) { Put(steps.Count); return; } // somebody is up there, whichever way they came
                    var cam = Camera.main; var eye = cam != null ? cam.GetComponent<FollowCamera>() : null; bool looks = eye != null && eye.pitch < -4f && off < InPrint && Mathf.Abs(feet.y - tread.y) < 1f;
                    up = looks ? up + dt : 0f; if (up < Held && !WakeAll) return; up = 0f; coming = true; next = Time.time; return;
                }
                if (off > Away) { coming = false; Put(0); return; }
                if (Time.time < next) return; next = Time.time + Every; var s = steps[shown]; s.gameObject.SetActive(true); shown++; if (shown == steps.Count) coming = false;
                var top = s.position + Vector3.up * 0.15f; Color gold = new Color(1f, 0.93f, 0.7f, 0.85f), pale = new Color(1f, 0.86f, 0.55f, 0.7f);
                bits.Throw(HandBits.Sort.Rings, top, Vector3.zero, 0f, 1f, 0.9f, 1.4f, gold, pale, top.y); bits.Throw(HandBits.Sort.Light, top, Vector3.up * 0.2f, 0.5f, 0.5f, 0.09f, 1.6f, gold, pale, top.y - 0.2f);
            }

            /// <summary>All of them as the land was built: nobody is near enough to care, or the land goes.</summary>
            public void Stand() { coming = false; foreach (var s in steps) if (s != null) s.gameObject.SetActive(true); steps.Clear(); shown = 0; }

            /// <summary>The steps of the built land. Its tile may still be on its way, or have gone and come again.</summary>
            bool Found(Vector3 feet)
            {
                bool lost = steps.Count == 0; foreach (var s in steps) if (s == null) { lost = true; break; }
                if (!lost) return true; if (Time.time < look) return false; look = Time.time + 1f; Stand(); if (Route.Flag("-allsteps")) { whole = true; return false; }
                int n = Physics.OverlapSphereNonAlloc(at, Round, hits, ~0, QueryTriggerInteraction.Ignore); var had = new HashSet<Transform>();
                for (int i = 0; i < n; i++) { var t = hits[i].transform; for (int k = 0; k < 4 && t != null; k++, t = t.parent) if (t.name.StartsWith("pale", System.StringComparison.Ordinal)) { if (had.Add(t)) steps.Add(t); break; } hits[i] = null; }
                if (steps.Count == 0) return false; steps.Sort((a, b) => a.position.y.CompareTo(b.position.y));
                if (Flat(feet, tread) < Round && feet.y > tread.y + 1.2f) shown = steps.Count; else Put(0); return true;
            }

            void Put(int upTo) { shown = upTo; for (int i = 0; i < steps.Count; i++) steps[i].gameObject.SetActive(i < upTo); }
            static float Flat(Vector3 a, Vector3 b) { a.y = b.y; return Vector3.Distance(a, b); }
        }
    }
}
