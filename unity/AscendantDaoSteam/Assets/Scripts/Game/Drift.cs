// A thing that lies now here, now there (the floating barrow of the Fens), by what the cultivator chose. The land's build puts a whole one down at each of its
// moorings, with its door and its cavern (Editor/LandDrift.cs), and here all but one of them are put out of sight. Which one, and when it may change, is
// Core/Moorings.cs's to say: never while they are on it, inside it or near. What the place's plan has upon it goes along by the same way.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Drift : MonoBehaviour
    {
        /// <summary>The new place it belongs to, and the names of its moorings but the first, as the engine has them (School.Shows).</summary>
        public string place = ""; public string[] when = new string[0];
        /// <summary>Which of its moorings this one lies at; 0 is where it was laid out.</summary>
        public int which;
        /// <summary>Of each mooring: where, how far it is turned, and how deep the water is.</summary>
        public Vector3[] at = new Vector3[0]; public float[] yaw = new float[0], deep = new float[0];
        /// <summary>How wide it is, and how long.</summary>
        public Vector2 size;
        /// <summary>The people, things and marks of the place that are upon it.</summary>
        public string[] carried = new string[0];

        sealed class Lying { public Moorings m; public School.Place of; public int shifted, copies; public float nears; public int[] now; public Drift lies; }
        static readonly Dictionary<string, Lying> all = new Dictionary<string, Lying>();
        const float Unheard = 15f; // so long a hull that is not to be seen yet still bears whoever was set down on it

        Renderer[] skins; Collider[] solids; Light[] lamps; Underground[] doors; Rig rig; float next, began; int shown = -1; Lying mine;

        void Awake() { skins = Own<Renderer>(); solids = Own<Collider>(); lamps = Own<Light>(); doors = Own<Underground>(); }
        /// <summary>All of it but what comes and goes by itself (Changed.cs), which knows best whether it is there.</summary>
        T[] Own<T>() where T : Component { return System.Array.FindAll(GetComponentsInChildren<T>(true), c => c.GetComponentInParent<Changed>(true) == null); }

        void OnEnable()
        {
            if (!all.TryGetValue(place, out mine)) all[place] = mine = new Lying { m = new Moorings(when.Length), now = new int[when.Length] }; mine.copies++; began = Time.time; next = 0f; shown = -1; Show(mine.m.Lies ? mine.m.At == which : which == 0, true);
        }
        void OnDisable() { if (mine != null && --mine.copies == 0) mine.m.Left(); }

        void Update()
        {
            if (Time.time < next) return; next = Time.time + 0.5f; if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            var m = mine.m; for (int i = 0; i < when.Length; i++) mine.now[i] = School.Shows(place, when[i]); m.Hear(mine.now);
            var you = rig.walker.transform.position; m.Go(Underground.Now != null && Underground.Now.place == place, Mathf.Min(Off(m.At, you), Off(m.Wanted, you)));
            bool here = m.Lies ? m.At == which : which == 0; if (here) mine.lies = this; Show(here, here || !m.Lies && Time.time - began < Unheard); if (m.Lies) Along();
        }

        /// <summary>True on board of one, or inside it: `firm` is then the place ashore that its plan names for whoever is lost there. It may lie elsewhere when they come back, and they would wake over open water.</summary>
        public static bool Ashore(Vector3 you, ref Vector3 firm)
        {
            foreach (var one in all)
            {
                var d = one.Value.lies; if (d == null || !one.Value.m.Lies || !(Underground.Now != null && Underground.Now.place == one.Key) && d.Off(one.Value.m.At, you) > 1f) continue;
                var p = School.Named(one.Key); Vector3 to; if (p == null || !p.outs.TryGetValue("lost", out to) && !p.outs.TryGetValue("", out to)) return false;
                if (to.y == 0f && d.rig != null && d.rig.streamer != null) to.y = d.rig.streamer.CoarseHeight(to.x, to.z) + 0.5f; firm = to; return true;
            }
            return false;
        }

        float Off(int k, Vector3 you) { return Moorings.OffSide(at[k].x, at[k].z, yaw[k], size.x, size.y, you.x, you.z); }

        void Show(bool seen, bool solid)
        {
            int now = (seen ? 1 : 0) + (solid ? 2 : 0); if (now == shown) return; shown = now;
            foreach (var r in skins) if (r != null) r.enabled = seen; foreach (var c in solids) if (c != null) c.enabled = solid; foreach (var l in lamps) if (l != null) l.enabled = seen; foreach (var d in doors) if (d != null) d.enabled = seen;
        }

        // ------------------------------------------------------------ what is upon it

        /// <summary>The place's own list of where everything is, put where the barrow lies: once for each time it is set down, and again if the land's places are read anew.</summary>
        void Along()
        {
            var p = School.Named(place); if (p == null || p.run != null) return; if (mine.of != p) { mine.of = p; mine.shifted = 0; mine.nears = p.nears; }
            int from = mine.shifted, to = mine.m.At; if (from == to) return; mine.shifted = to; p.nears = mine.nears + Vector3.Distance(at[0], at[to]); // its people and marks are served as far as it has gone
            float turn = yaw[to] - yaw[from], up = deep[to] - deep[from];
            foreach (string id in carried)
            {
                School.Mark m; if (p.marks.TryGetValue(id, out m) && m.inside.Length == 0) { m.at = To(from, to, m.at); m.yaw += turn; m.up += up; m.tried = 0f; } // a facing that is not given is NaN, and stays so
                foreach (var t in p.things) if (t.id == id && t.room.Length == 0 && t.inside.Length == 0) { t.at = To(from, to, t.at); t.yaw += turn; t.up += up; t.found = false; }
                foreach (var one in p.people) if (one.id == id) foreach (var t in one.day)
                        {
                            if (t.room.Length > 0 || t.inside.Length > 0) continue; t.yaw += turn; t.up += up; if (t.walk == null) { t.at = To(from, to, t.at); continue; }
                            for (int i = 0; i < t.walk.Length; i++) t.walk[i] = To(from, to, t.walk[i]); t.at = t.walk[0];
                        }
            }
        }

        /// <summary>The floor under it is looked for again, so its height is let go.</summary>
        Vector3 To(int from, int to, Vector3 v) { float x = v.x, z = v.z; Moorings.Shift(at[from].x, at[from].z, yaw[from], at[to].x, at[to].z, yaw[to], ref x, ref z); return new Vector3(x, 0f, z); }
    }
}
