// What a hidden find's own words ask for before it can be searched: to dig it out, to lift what lies on it, to work a stone loose, or to
// stand still and listen. The first press does that, with a motion the player has; the second is the search, as it always was. Eleven of the
// forty-eight have one: those whose words say so and whose model shows it (art/blender/steamkit/finds.py). The sea chest that gives on the
// third try has its own (Stories.cs, hold).
//
// Nothing is paid, kept or asked of the engine here. Walk off in the middle and it is to be done again. -onepress leaves it out.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SecondAct : MonoBehaviour
    {
        enum Do { Dig, Lift, Loosen, Listen }
        sealed class Asks { public Do what; public string line; }
        static Asks A(Do what, string line) { return new Asks { what = what, line = line }; }

        // The words beside the key, by the secret (prep/faults/second-act.words.md).
        static readonly Dictionary<string, Asks> All = new Dictionary<string, Asks>
        {
            { "secret|azureUrn", A(Do.Dig, "Dig among the roots") },
            { "secret|frostUrn", A(Do.Dig, "Dig in the snow") },
            { "secret|coastUrn", A(Do.Dig, "Dig under the tooth") },
            { "secret|sandUrn", A(Do.Dig, "Dig in the sand") },
            { "secret|willowChest", A(Do.Dig, "Dig in the mud") },
            { "secret|azureCairn", A(Do.Lift, "Lift the top stone") },
            { "secret|willowCairn", A(Do.Lift, "Lift the river stones") },
            { "secret|emberChest", A(Do.Lift, "Lift off the bricks") },
            { "secret|customsChest", A(Do.Lift, "Pull at the ring in the floor") },
            { "secret|kunlunHollow", A(Do.Loosen, "Work the loose stone free") },
            { "secret|soulCairn", A(Do.Listen, "Stand still and listen") },
        };

        const float DigSec = 2.6f, LiftSec = 0.9f, LoosenSec = 2f, ListenSec = 4f, Strays = 0.35f;
        static bool Off { get { return off ?? (off = Route.Flag("-onepress")).Value; } } static bool? off;
        static SecondAct here;

        /// <summary>For the checks: how many have one, and the line of one that has not been done yet, or "".</summary>
        public static int Count { get { return All.Count; } }
        public static string Line(string key) { Asks a; return !Off && All.TryGetValue(key, out a) && (here == null || !here.done.Contains(key)) ? a.line : ""; }
        public static bool Busy { get { return here != null && here.at != null; } }

        readonly HashSet<string> done = new HashSet<string>(); SaveKeeper keeper; Walker walker; Asks at; string key = ""; Vector3 from, thing; float began, told, stroke; int strokes; bool posed; HandBits bits;

        /// <summary>From Folk, each frame it has something to say of what is near: true when this has said it instead.</summary>
        public static bool Tells(string key, JsonValue v, SaveKeeper keeper)
        {
            Asks a; if (Off || !All.TryGetValue(key, out a) || !Hunts.B(v, "key")) return false;
            if (here == null) here = new GameObject("Second act").AddComponent<SecondAct>();
            if (here.done.Contains(key)) return false; here.keeper = keeper; here.told = Time.time;
            // Listening needs no key: it begins as they come to stand.
            if (a.what == Do.Listen && here.at == null) here.Begin(key, a);
            keeper.Hud.Say(a.line, "", a.what != Do.Listen && here.at == null); return true;
        }

        /// <summary>From Folk, for the use key there: true when it went to this.</summary>
        public static bool Takes(string key)
        {
            Asks a; if (Off || here == null || here.keeper == null || !All.TryGetValue(key, out a) || here.done.Contains(key)) return false;
            if (here.at == null) here.Begin(key, a); return true;
        }

        void Begin(string of, Asks a)
        {
            walker = keeper.rig.walker; var site = Sites.Here != null ? Sites.Here.Find(of.Substring(7)) : null; key = of; at = a; from = walker.transform.position; thing = site != null ? site.at : from + walker.transform.forward; began = Time.time; stroke = 0.45f; strokes = 0; posed = false;
            if (a.what == Do.Lift) { if (walker.figure != null) walker.figure.Once("Lift", 0.15f, 0.9f); }
            else if (a.what != Do.Listen && !walker.Drawn && walker.pose == null) { walker.pose = "Kneel"; posed = true; }
        }

        void Leave() { if (posed && walker != null && walker.pose == "Kneel") walker.pose = null; posed = false; at = null; }

        void Update()
        {
            if (at == null) return; if (walker == null || keeper == null) { at = null; return; }
            // They walked off, or something else has their eye now: it is as if it had not been begun.
            var you = walker.transform.position; if (Beings.Flat(you, from) > Strays) { if (at.what == Do.Listen && Time.time < told + 0.3f) { from = you; began = Time.time; return; } Leave(); return; }
            if (Time.time > told + 0.6f || keeper.Hud.MenuOpen) { Leave(); return; }
            float t = Time.time - began, whole = at.what == Do.Dig ? DigSec : at.what == Do.Lift ? LiftSec : at.what == Do.Loosen ? LoosenSec : ListenSec;
            if (at.what != Do.Listen)
            {
                var to = thing - you; to.y = 0f; if (to.sqrMagnitude > 0.04f) walker.transform.rotation = Quaternion.RotateTowards(walker.transform.rotation, Quaternion.LookRotation(to), 240f * Time.deltaTime);
                if (t >= stroke) { Stroke(to.sqrMagnitude > 0.04f ? you + to.normalized * Mathf.Min(0.6f, to.magnitude) : thing); stroke += at.what == Do.Lift ? 9f : 0.55f; }
            }
            if (t < whole) return; done.Add(key); Leave();
        }

        void Stroke(Vector3 where)
        {
            strokes++; RaycastHit hit; if (Physics.Raycast(where + Vector3.up * 1.2f, Vector3.down, out hit, 2f, Beings.Solid, QueryTriggerInteraction.Ignore)) where = hit.point;
            if (at.what == Do.Dig) HandSound.Play(HandSound.Of.Rustle, 0.35f, 0.7f); else HandSound.Play(HandSound.Of.Rock, 0.28f, at.what == Do.Lift ? 0.7f : 0.9f + 0.1f * strokes);
            if (bits == null) bits = new HandBits(); bits.Throw(HandBits.Sort.Chips, where + Vector3.up * 0.05f, Vector3.up * 1.1f, 0.6f, at.what == Do.Dig ? 0.5f : 0.2f, 0.016f, 0.8f, Bits(false), Bits(true), where.y);
        }

        /// <summary>What flies up: snow, sand, mud, or the grey of stone.</summary>
        Color Bits(bool pale)
        {
            if (at.what != Do.Dig) return pale ? new Color(0.55f, 0.53f, 0.5f) : new Color(0.4f, 0.39f, 0.37f); float k = pale ? 1.2f : 1f;
            return key == "secret|frostUrn" ? new Color(0.85f, 0.9f, 0.96f) : (key == "secret|sandUrn" ? new Color(0.72f, 0.58f, 0.36f) : key == "secret|coastUrn" ? new Color(0.2f, 0.2f, 0.21f) : new Color(0.27f, 0.2f, 0.14f)) * k;
        }

        void LateUpdate() { if (bits != null) bits.Draw(0); }
        void OnDestroy() { Leave(); if (bits != null) bits.Forget(); if (here == this) here = null; }
    }
}
