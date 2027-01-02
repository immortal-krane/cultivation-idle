// The pieces of a place that move by themselves ("motions" in its plan): rings and drums that turn, a bridge that sways, lights that wander,
// rows that have shifted when one looks again, a trench that gets deeper, a house that grows by the hour of its day. A row names a thing
// that comes and goes (Changed.cs) or has a piece of its own, which the land's build puts down the same way (Editor/LandSpots.cs, Motioned).
// How far and how fast is Core/PieceMoves.cs's to say. Machines that hang on a ride are another thing (Moving.cs).
//
// What nobody sees and nobody stands by is asleep: it is asked twice a second, and has no cost of its own in between.
// Compiled, and its sums tested, outside Unity; not seen there yet (docs/world-plan/improve/CLIENT.md).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One motion: when it goes on, whether it waits until nobody looks, and how far it is in it. `gone`: the seconds it has moved.</summary>
        internal sealed class Motion { public PieceMove m; public string[] ids; public bool unseen, tread; public float on, look; public double gone; public bool due, begun; public int step; public Moved at; public Light beam; }
        /// <summary>One piece with all its motions. `frame`: which way it faces as it was put down; `pivot`: how high over its foot it hangs or has its axle.</summary>
        internal sealed class Stirred { public string id; public uint seed; public float pivot, next, away; /* out until then, for somebody came too near (School.Shown.Things.cs) */ public Changed piece; public Vector3 at; public Quaternion turned, frame; public Renderer[] skins; public bool near, seen, veiled; public readonly List<Motion> all = new List<Motion>(); }

        const float StirSeen = 170f, StirBy = 14f; internal const string Always = "motion:";

        static void Motions(Place p, JsonValue v)
        {
            if (!v.Has("motions")) return; foreach (var j in v["motions"].Items)
            {
                PieceMove.How how; string piece = Hunts.S(j, "piece"), word = Hunts.S(j, "how"); if (piece.Length == 0 || !PieceMove.Known(word, out how)) { Debug.LogWarning("[School] " + p.name + ": no such motion: " + piece + " " + word); continue; }
                string id = j.Has("model") || j.Has("kind") ? Always + piece : piece, axis = Hunts.S(j, "axis"), when = Hunts.S(j, "while"); var s = p.stirs.Find(o => o.id == id || o.id == Always + piece); if (s == null) p.stirs.Add(s = new Stirred { id = id, seed = SeedOf(p.name + piece) }); if (j.Has("pivot")) s.pivot = Hunts.F(j, "pivot");
                var m = new PieceMove { how = how, axis = axis == "x" ? 0 : axis == "z" ? 2 : axis == "y" || how != PieceMove.How.Swing && how != PieceMove.How.Sway ? 1 : 0, by = F(j, "by", PieceMove.UsualBy(how)), every = Mathf.Max(0.1f, F(j, "every", PieceMove.UsualEvery(how))), own = (s.seed & 255) / 256f };
                if (how == PieceMove.How.Shift && !j.Has("axis")) m.axis = 0; if (how == PieceMove.How.Slide) m.own = 0f;
                if (j.Has("hours")) { m.from = (float)j["hours"].Items[0].Number; m.until = (float)j["hours"].Items[1].Number; }
                if (j.Has("days")) { var d = j["days"]; m.days = (int)(d.IsArray ? d.Items[0].Number : d.Number); m.day = d.IsArray && d.Items.Count > 1 ? (int)d.Items[1].Number : 0; }
                s.all.Add(new Motion { m = m, ids = when.Length > 0 ? when.Split('+') : null, unseen = how == PieceMove.How.Shift || Hunts.B(j, "unseen"), tread = Hunts.B(j, "tread") });
            }
        }

        /// <summary>A mark of a task was told to the engine: `counted`, it is done, and what the layout keeps for it ("did:pole10") comes true; `lost`, all of it is to be done anew.</summary>
        internal static void Did(string task, string mark, bool lost, bool counted)
        {
            if (Here == null || !lost && !counted) return; int dot = task.LastIndexOf('.'); if (dot < 0) return; string order = OrderOf(task);
            foreach (var p in Here.places) if (p.Spot && (order.Length > 0 ? HasOrder(p, order, task) : p.name.Length == dot && string.CompareOrdinal(p.name, 0, task, 0, dot) == 0))
                { if (lost) { p.did.Clear(); return; } string id = "did:" + mark; if (!p.did.Add(id)) { p.did.Clear(); p.did.Add(id); } return; } // done a second time: a new round has begun
        }

        /// <summary>Whether all that a motion waits for is so. While nobody has said, it is not.</summary>
        static bool So(Place p, string[] ids)
        {
            if (ids == null) return true; foreach (string one in ids) { bool not = one.StartsWith("not:", System.StringComparison.Ordinal); string bare = not ? one.Substring(4) : one; if (bare.StartsWith("did:", System.StringComparison.Ordinal)) { if (p.did.Contains(bare) == not) return false; continue; } if (p.last == null || p.there.Contains(bare) == not) return false; } return true;
        }

        void Stir(Place p, Vector3 you, float h, bool far)
        {
            float now = Time.time, dt = Mathf.Min(Time.deltaTime, 0.1f);
            for (int i = 0; i < p.stirs.Count; i++)
            {
                var s = p.stirs[i];
                if (now >= s.next)
                {
                    s.next = now + 0.5f; if (s.piece == null && !Bind(p, s, h)) continue; float d = (s.at - you).sqrMagnitude; s.near = !far && d < StirSeen * StirSeen; if (!s.near) continue;
                    bool hidden = now < s.away, gate = false; Look(s); for (int k = 0; k < s.all.Count; k++)
                    {
                        var o = s.all[k]; o.due = o.m.Due(TownNews.Day, h) && So(p, o.ids); if (o.m.how == PieceMove.How.Show || o.m.how == PieceMove.How.Hide) { gate |= o.unseen; hidden |= o.due == (o.m.how == PieceMove.How.Hide); }
                        if (!o.begun) { o.begun = true; o.on = o.due ? 1f : 0f; o.gone = h * keeper.clock.HourSeconds; if (o.m.how == PieceMove.How.Shift && o.due) { o.step = o.m.Step(TownNews.Day, h); o.at = o.m.Place(o.step, s.seed); } }
                    }
                    if (hidden != s.veiled && (!gate || !s.seen)) { s.veiled = hidden; s.piece.Veil(hidden); }
                }
                if (!s.near || s.piece == null) continue; float off = (s.at - you).sqrMagnitude; bool waits = Waits(s); if (waits) Look(s); if (!s.seen && !waits && off > StirBy * StirBy) continue; Step(s, you, h, dt, off);
            }
        }

        /// <summary>One of its motions waits until nobody looks, or throws its light where they do look: then it goes on out of sight as well.</summary>
        static bool Waits(Stirred s) { for (int k = 0; k < s.all.Count; k++) if (s.all[k].unseen || s.all[k].beam != null) return true; return false; }
        static void Look(Stirred s) { s.seen = false; for (int k = 0; k < s.skins.Length && !s.seen; k++) s.seen = s.skins[k] != null && s.skins[k].isVisible; }

        bool Bind(Place p, Stirred s, float h)
        {
            foreach (var c in Changed.All)
            {
                if (c.place != p.name || c.id != s.id) continue; var t = c.transform; s.piece = c; s.at = t.position; s.turned = t.rotation; s.frame = c.kind.Length == 0 && t.childCount > 0 ? t.GetChild(0).rotation : t.rotation; s.skins = c.GetComponentsInChildren<Renderer>(true); s.veiled = false;
                if (System.Array.Exists(s.skins, r => r.name.IndexOf("Pennant", System.StringComparison.Ordinal) >= 0 || r.transform.parent != null && r.transform.parent.name.IndexOf("Pennant", System.StringComparison.Ordinal) >= 0) && Sway.Flutter(t)) s.all.RemoveAll(o => o.m.how == PieceMove.How.Sway); // the pole stands, and its ribbon alone goes with the wind (Sway.cs)
                bool solid = c.GetComponentInChildren<Collider>(true) != null; float reach = 1f; foreach (var r in s.skins) reach = Mathf.Max(reach, Flat(r.bounds.center, s.at) + Mathf.Max(r.bounds.extents.x, r.bounds.extents.z));
                bool goes = false; foreach (var o in s.all) { o.begun = false; o.beam = null; o.look = 0f; o.at = default(Moved); if (o.tread) o.m.Steady(reach); if (o.m.how == PieceMove.How.Glow) c.Lamp(s.pivot); else if (o.m.how == PieceMove.How.Beam) o.beam = c.Beam(s.pivot); else goes |= o.m.how != PieceMove.How.Show && o.m.how != PieceMove.How.Hide; }
                if (solid && goes && c.GetComponent<Rigidbody>() == null) { var b = c.gameObject.AddComponent<Rigidbody>(); b.isKinematic = true; b.useGravity = false; } // its walls go with it, and the still world is not sorted anew each time
                return true;
            }
            return false;
        }

        void Step(Stirred s, Vector3 you, float h, float dt, float off)
        {
            var go = Vector3.zero; var turn = Quaternion.identity; float dim = 1f; bool goes = false, dims = false, loose = false;
            for (int k = 0; k < s.all.Count; k++)
            {
                var o = s.all[k]; var m = o.m; if (m.how == PieceMove.How.Show || m.how == PieceMove.How.Hide) continue; bool may = !o.unseen || !s.seen;
                if (may) { o.on = Mathf.MoveTowards(o.on, o.due ? 1f : 0f, m.Eases * dt); if (o.due || m.how != PieceMove.How.Turn && m.how != PieceMove.How.Beam) o.gone += dt * (m.how == PieceMove.How.Turn ? o.on : 1f); }
                switch (m.how)
                {
                    case PieceMove.How.Glow: dim *= m.Light(o.gone, o.on); dims = true; continue;
                    case PieceMove.How.Beam: if (o.beam != null) { o.beam.transform.rotation = s.frame * Quaternion.Euler(4f, (float)(o.gone / m.every % 1.0) * m.by, 0f); o.beam.intensity = 60f * o.on * DayClock.Evening(h); } continue;
                    case PieceMove.How.Shift: { int step = m.Step(TownNews.Day, h); if (may && o.due && step != o.step && off > (m.by + 3f) * (m.by + 3f)) { o.step = step; o.at = m.Place(step, s.seed); } loose = true; break; } // never on to somebody's feet
                    case PieceMove.How.Watch:
                        if (may) { var to = you - s.at; var front = s.frame * Vector3.forward; o.look = m.Look(o.look, Watch.Side(Mathf.Atan2(front.x, front.z) * Mathf.Rad2Deg, to.x, to.z), o.due && off < 20f * 20f, o.unseen ? 10f : dt); } o.at.ry = o.look; break; // while nobody looks it is round at once
                    default: if (may) o.at = m.At(o.gone, o.on); loose |= m.how == PieceMove.How.Wander; break;
                }
                goes = true; go += new Vector3(o.at.x, o.at.y, o.at.z); turn *= Quaternion.Euler(o.at.rx, o.at.ry, o.at.rz);
            }
            if (dims) s.piece.Dim(dim); if (!goes) return;
            var by = s.frame * turn * Quaternion.Inverse(s.frame); var axle = Vector3.up * s.pivot; var at = s.at + s.frame * go + axle - by * axle;
            if (loose && Underground.Now == null && rig.streamer != null) at.y += rig.streamer.CoarseHeight(at.x, at.z) - rig.streamer.CoarseHeight(s.at.x, s.at.z); // over the ground where it has gone
            s.piece.transform.SetPositionAndRotation(at, by * s.turned);
        }
    }
}
