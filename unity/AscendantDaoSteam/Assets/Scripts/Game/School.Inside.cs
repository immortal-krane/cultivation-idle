// What of a new place is behind its door and under the ground: a cellar, a tomb, a sunken street. The plan writes `inside: "<place>"` for
// it in place of metres, and the cavern (Underground.cs) has a named spot for each: one stands there, comes to a mark there, uses a thing
// there. Nobody is down there until the cultivator is. From outside, a mark within lies at the way in, which has to be gone through first.
//
// Here too: the word to the engine that they have walked into a place (LIVING.md, 2), once each time.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>The place whose inside the cultivator is in, or "".</summary>
        internal static string Under { get { var u = Underground.Now; return u != null ? u.place : ""; } }
        internal static bool Below(Place p) { return p != null && p.name.Length > 0 && Underground.Now != null && Underground.Now.place == p.name; }
        bool Close(Place p, Vector3 you) { return Below(p) || Flat(you, p.middle) <= p.nears; }

        /// <summary>The plan has the place's own short name there; the way in has the whole one.</summary>
        static string Whole(Place p, string inside) { return inside.Length == 0 || inside.IndexOf(':') >= 0 ? inside : p.name.Substring(0, p.name.IndexOf(':') + 1) + inside; }

        static readonly HashSet<string> missed = new HashSet<string>();

        /// <summary>Where somebody or something of that name is in the inside they are in. What it has no spot for is put where a crowd may stand, and said once in the log.</summary>
        static bool Spot(string name, out Vector3 at, out float yaw, out string act)
        {
            at = Vector3.zero; yaw = 0f; act = "stand"; var u = Underground.Now; if (u == null || u.Plan == null) return false;
            int k = u.Plan.Named(name); if (k < 0) { if (missed.Add(u.place + "." + name)) Debug.LogWarning("[School] the inside of " + u.place + " has no spot called " + name); k = u.Plan.Any(name); if (k < 0) return false; }
            var q = u.Plan.places[k]; var f = u.Plan.transform; at = f.TransformPoint(q.at); act = q.act;
            var d = f.TransformDirection(Vector3.Scale(q.facing, new Vector3(Mathf.Sign(f.lossyScale.x), 1, 1))); yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; // a mirrored mouth has a mirrored inside
            RaycastHit h; if (act != "sit" && act != "sleep" && Physics.Raycast(at + Vector3.up * 0.9f, Vector3.down, out h, 2.2f, Solid, QueryTriggerInteraction.Ignore)) at.y = h.point.y;
            return true;
        }

        /// <summary>Somebody whose hours are spent in there: there while the cultivator is, and gone behind the curtain with them.</summary>
        void Within(Place place, One p)
        {
            bool here = !p.absent && p.now != null && p.now.inside.Length > 0 && Under == p.now.inside;
            if (!here) { if (p.body != null) Folk.Away(p.body); p.body = null; return; }
            var you = walker.transform.position;
            if (p.body == null)
            {
                Vector3 at; float yaw; string act; if (!Spot(p.id.Length > 0 ? p.id : p.spot, out at, out yaw, out act)) return; p.slip = 0f; p.next = Time.time + 3f;
                string rest = act == "sit" ? "Sit" : act == "meditate" ? "Meditate" : Clip(p.now.does);
                p.body = new Folk.Person { kind = place.kind, id = p.id, look = p.look, at = at, yaw = yaw, rest = rest, still = rest != null, turn = p.now, exact = true };
            }
            Folk.Here.Draw(p.body, you); if (p.body.go != null) Busy(p, you);
        }

        /// <summary>Whether a mark lies on the other side of a door from where they are.</summary>
        internal static bool Away(Mark m) { return m != null && (m.inside.Length > 0 ? Under != m.inside : Underground.Now != null); }

        /// <summary>Puts a mark of an inside where it is now: at its spot, or for somebody outside at the way in.</summary>
        static void Within(Mark m)
        {
            if (m.inside.Length == 0) return;
            if (Under == m.inside) { if (m.within) return; float yaw; string act; Vector3 at; if (!Spot(m.id, out at, out yaw, out act)) return; m.at = at; if (float.IsNaN(m.yaw)) m.yaw = yaw; m.within = true; return; }
            m.within = false; foreach (var u in Underground.All) if (u.place == m.inside && !u.second) { m.at = u.Mouth; return; }
        }

        internal static void Put(Mark m) { Within(m); }

        // ------------------------------------------------------------ walking in

        const float High = 30f; float steps; string stoodIn = "";

        /// <summary>Told once each time they come within a place's reach: on foot, in the saddle or low overhead, and not from inside somebody else's house.</summary>
        void Arrivals(Vector3 you)
        {
            if (Time.unscaledTime < steps) return; steps = Time.unscaledTime + 0.5f; if (!keeper.Engine.Folk || rig.Holding || MapScreen.Carried) return;
            Place of = null; float most = float.MaxValue; foreach (var p in places) { if (!p.Spot || p.reach <= 0f) continue; float d = Below(p) ? 0f : Flat(p.at, you) / p.reach; if (d < most) { most = d; of = p; } }
            if (of != null && stoodIn == of.name) { if (most > 1.15f) stoodIn = ""; return; } // a step over the edge and back is not a second visit
            if (of == null || most > 1f || Underground.Now != null && !Below(of)) return;
            if (walker.Flying && rig.streamer != null && you.y - rig.streamer.CoarseHeight(you.x, you.z) > High) return;
            foreach (var d in Doorway.All) if (d != null && d.Occupied) { bool own = false; foreach (var r in of.rooms) own |= Flat(r.at, d.transform.position) < HouseWide; if (!own && of.rooms.Count > 0) return; break; }
            stoodIn = of.name; keeper.Engine.Reach("spot", of.name, v => { string says = Hunts.S(v, "toast"); if (says.Length > 0) keeper.Hud.Toast(says, Mathf.Clamp(2.5f + says.Length * 0.055f, 4f, 18f)); });
        }
    }
}
