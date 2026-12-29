// Small things that are to be seen at the new places and that no plan has to name: red snow, prints in the raked sand, a vent that spits, a
// kite on its string, the town that lies in the water. Each lies by a mark or a thing that the plan has already, so the land need not be
// built again for them. What there is stands in School.Shown.Things.cs; here is when it is there, where it is put, and that it goes again.
//
// They are there only near their place, and nothing of them is kept. `-noshown` leaves all of them out.
// Written outside Unity, and neither compiled nor seen there yet.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>What it stands on: the ground, or water.</summary>
        enum On { Ground, Water }

        /// <summary>One thing that is shown. `by` is the mark or the thing it is put at (or `e`, `n` where there is neither), `right` and `ahead` how far beside and before it, by the way it faces.</summary>
        sealed class Show
        {
            public string by = "", name = "shown"; public float e, n, right, ahead, up, deck, face = float.NaN, from, until, seen = 90f; public On on;
            /// <summary>What has to be so, in the words of the layout's `while` ("did:cut1", "peatCut", "not:dry", joined by +): one of these is enough. None: always.</summary>
            public string[][] any; public Func<bool> only;
            /// <summary>In the place's inside, at the spot of that name there.</summary>
            public bool under;
            /// <summary>Its shape: the same everywhere, or laid over the ground as it is just there. Neither: nothing but what `moves` does.</summary>
            public Action<HandMesh> mesh; public Func<Vector3, float, Mesh> laid; public Color glow = Color.clear; public Vector3 solid;
            public Action<School, Place, Shaped, Vector3, float, float> moves; public Action<Shaped> gone;
        }

        /// <summary>One of them as it stands there now. `a`, `b` and `step` are for whatever moves it.</summary>
        sealed class Shaped
        {
            public Show how; public Transform go; public Vector3 at; public float yaw, tried, a, b; public int step; public Mesh own; public Renderer skin; public Transform[] parts; public object more;
        }

        static readonly Dictionary<string, Shaped[]> shapes = new Dictionary<string, Shaped[]>(); static readonly bool shows = !Route.Flag("-noshown");

        /// <summary>Several ways for it to be there: each is a `while` of the layout.</summary>
        static string[][] If(params string[] any) { return Array.ConvertAll(any, one => one.Split('+')); }

        void Present(Place p, Vector3 you, float h, bool far)
        {
            if (!shows) return; Shaped[] all; if (!shapes.TryGetValue(p.name, out all)) { Show[] of; if (!Shown.TryGetValue(p.name, out of)) return; shapes[p.name] = all = Array.ConvertAll(of, w => new Shaped { how = w }); }
            float dt = Mathf.Min(Time.deltaTime, 0.1f);
            for (int i = 0; i < all.Length; i++)
            {
                var o = all[i]; var w = o.how; bool there = !far && (w.under ? Under == p.name : Underground.Now == null) && DayClock.Within(h, w.from, w.until) && (w.only == null || w.only()) && Any(p, w.any);
                if (there && !w.under) there = Flat(o.go != null ? o.at : Wanted(p, w), you) < w.seen * (o.go != null ? 1.1f : 1f);
                if (!there) { Take(o); continue; }
                if (o.go == null && !Put(p, o)) continue;
                if (w.moves != null) w.moves(this, p, o, you, h, dt);
            }
        }

        static bool Any(Place p, string[][] any) { if (any == null) return true; for (int i = 0; i < any.Length; i++) if (So(p, any[i])) return true; return false; }

        /// <summary>All of it is let go.</summary>
        static void Unshow(Place p) { Shaped[] all; if (shapes.TryGetValue(p.name, out all)) foreach (var o in all) Take(o); }
        static void Take(Shaped o)
        {
            if (o.go == null) return; if (o.how.gone != null) o.how.gone(o); Destroy(o.go.gameObject); if (o.own != null) Destroy(o.own);
            o.go = null; o.own = null; o.skin = null; o.parts = null; o.more = null; o.a = o.b = 0f; o.step = 0;
        }

        static Vector3 Wanted(Place p, Show w) { Vector3 at; float yaw; Wanted(p, w, out at, out yaw); return at; }
        static void Wanted(Place p, Show w, out Vector3 at, out float yaw)
        {
            at = new Vector3(-w.e, 0f, -w.n); yaw = 0f; Mark m; if (w.by.Length > 0) { if (p.marks.TryGetValue(w.by, out m)) { at = m.at; if (!float.IsNaN(m.yaw)) yaw = m.yaw; } else foreach (var t in p.things) if (t.id == w.by) { at = t.at; if (!float.IsNaN(t.yaw)) yaw = t.yaw; break; } }
            if (!float.IsNaN(w.face)) yaw = w.face + 180f; // the plans' north is Unity's south
            at += Quaternion.Euler(0f, yaw, 0f) * new Vector3(w.right, 0f, w.ahead); at.y = 0f;
        }

        /// <summary>Puts it there. False while the ground or the water is not in yet; it is asked again twice in a second.</summary>
        static bool Put(Place p, Shaped o)
        {
            if (Time.time < o.tried) return false; o.tried = Time.time + 0.5f; var w = o.how; Vector3 at; float yaw;
            if (w.under)
            {
                string act; if (!Spot(w.by, out at, out yaw, out act)) return false; if (!float.IsNaN(w.face)) yaw += w.face; // in there `face` is how far it is turned from the spot's own way
                at += Quaternion.Euler(0f, yaw, 0f) * new Vector3(w.right, 0f, w.ahead); RaycastHit on; if (Physics.Raycast(at + Vector3.up * 1.2f, Vector3.down, out on, 3f, Solid, QueryTriggerInteraction.Ignore)) at.y = on.point.y;
            }
            else
            {
                Wanted(p, w, out at, out yaw);
                if (w.on == On.Water) { at.y = Here.rig.streamer != null ? Here.rig.streamer.CoarseHeight(at.x, at.z) : 0f; bool hot; float top = Waters.Over(at, out hot); if (top < -1e6f || hot) return false; at.y = top; }
                else { Vector3 on; if (!Level(at, w.deck, out on)) return false; at = on; }
            }
            at.y += w.up; Mesh shape = null; if (w.laid != null) { shape = w.laid(at, yaw); if (shape == null) return false; }
            o.parts = null; o.more = null; o.a = o.b = 0f; o.step = 0; var go = new GameObject("Shown " + w.name); go.transform.SetPositionAndRotation(at, w.laid != null ? Quaternion.identity : Quaternion.Euler(0f, yaw, 0f)); o.at = at; o.yaw = yaw; o.own = shape; o.go = go.transform;
            if (shape == null && w.mesh != null) shape = HandMesh.Get("shown " + w.name, w.mesh); if (shape != null) o.skin = Skin(go, shape, w.glow);
            if (w.solid != Vector3.zero) { var s = go.AddComponent<BoxCollider>(); s.size = w.solid; s.center = new Vector3(0f, w.solid.y * 0.5f, 0f); }
            return true;
        }

        static Renderer Skin(GameObject go, Mesh shape, Color glow)
        {
            go.AddComponent<MeshFilter>().sharedMesh = shape; var r = go.AddComponent<MeshRenderer>(); r.sharedMaterial = HandMesh.Paint; r.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; Shines(r, glow); return r;
        }
        static MaterialPropertyBlock shining;
        /// <summary>What of it shines (the colours that have a light of their own), and how.</summary>
        static void Shines(Renderer r, Color glow) { if (r == null) return; if (shining == null) shining = new MaterialPropertyBlock(); shining.SetColor(HandMesh.Glow, glow); r.SetPropertyBlock(shining); }

        /// <summary>A part of it that moves on its own.</summary>
        static Transform Part(Shaped o, string name, Action<HandMesh> how, Color glow)
        {
            var go = new GameObject(name); go.transform.SetParent(o.go, false); Skin(go, HandMesh.Get("shown " + name, how), glow); return go.transform;
        }

        // ------------------------------------------------------------ what the rest of the game asks

        static string InHand { get { return Errand.Here != null ? Errand.Here.Id : ""; } }
        static bool Next(string mark) { var e = Errand.Here; if (e == null) return false; for (int i = 0; i < e.Open.Count; i++) if (e.Open[i] == mark) return true; return false; }

        /// <summary>Whether the west door of Kunlun is being held shut just now: then no air moves within three hundred metres of it (Breeze.cs).</summary>
        internal static bool AirHeld
        {
            get
            {
                if (!shows || Here == null) return false; string id = InHand; if (!id.StartsWith("kunlun:westDoor.", StringComparison.Ordinal) || !(Next("grass") || Next("bells") || Next("out") || Next("still"))) return false;
                foreach (var p in Here.places) if (p.name == "kunlun:westDoor") return Flat(p.middle, Here.walker.transform.position) < 300f; return false;
            }
        }

        // The Reed Walkers' line: the mist is thickest in the middle of it, and one is out of it again at the last flag.
        static readonly string[] Flags = { "flag1", "flag2", "flag3", "flag4", "flag5", "flag6", "flag7", "flag8" };
        /// <summary>How thick the mist of a line of marks is where they stand, 0 to 1.</summary>
        static float Mist()
        {
            if (!shows || Here == null || Underground.Now != null) return 0f; foreach (var p in Here.places)
            {
                if (!p.awake || p.name != "ghostlightFens:reedWalkersLine") continue; var you = Here.walker.transform.position; float best = 0f;
                for (int i = 0; i < Flags.Length; i++) { Mark m; if (!p.marks.TryGetValue(Flags[i], out m)) continue; float along = Mathf.Sin(Mathf.PI * (i + 0.5f) / Flags.Length), off = 1f - Mathf.InverseLerp(8f, 26f, Flat(m.at, you)); best = Mathf.Max(best, along * off); }
                return best;
            }
            return 0f;
        }
    }
}
