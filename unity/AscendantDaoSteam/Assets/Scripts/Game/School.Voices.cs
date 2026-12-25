// The sounds that belong to one place and to nothing else ("voices" in its plan): the hum inside the ring of posts, a fall and its bell, looms
// through a floor, pipes in the wind. And a place where the land itself falls silent ("of": "still"): Soundscape.cs and SoundPlaces.cs ask
// here how still it is where one stands. Without the rows nothing of this is there. What they sound like and when is Core/SoundVoice.cs's to
// say, the clips are SoundVoices.cs's. The volume is the listener's, and for what goes on also the slider for the world around one.
//
// A row out of reach is asked twice a second and has no object in the world. Compiled, and its sums tested, outside Unity; nobody has heard it.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        /// <summary>One row. `on`: the marks, the things and the lots that make it sound when they are pressed. `still`: metres of silence, and no sound at all.</summary>
        internal sealed class Voice
        {
            public string name = "", inside = "", spot = ""; public VoiceRow row; public string[] ids, on; public float from, until, up, still, look, tried; public Vector3 at; public bool laid, known, ready, through, birds, due, struck;
            public VoiceRow.Does does; public AudioSource mouth; public AudioLowPassFilter dull; public float loud, cut = 22000f, swell = 1f;
        }

        /// <summary>How still it is where they stand, 0 to 1.</summary>
        internal static float Still { get { return Here != null ? Here.still : 0f; } }
        float still, stillest; bool telling; string page = "";

        static void Voices(Place p, JsonValue v)
        {
            foreach (var o in p.voices) Hush(o); p.voices.Clear(); if (!v.Has("voices")) return; foreach (var j in v["voices"].Items)
            {
                var o = new Voice { name = Hunts.S(j, "of"), inside = Whole(p, Hunts.S(j, "inside")), spot = Hunts.S(j, "spot"), up = Hunts.F(j, "up"), through = Hunts.B(j, "through"), at = p.middle }; if (!Laid(p, o, j)) { Debug.LogWarning("[School] " + p.name + ": a voice with no place of its own: " + o.name + " " + o.spot); continue; }
                string when = Hunts.S(j, "while"); if (when.Length > 0) o.ids = when.Split('+'); if (j.Has("hours")) { o.from = (float)j["hours"].Items[0].Number; o.until = (float)j["hours"].Items[1].Number; }
                if (o.name == "still") { o.still = Mathf.Max(2f, F(j, "r", 20f)); p.voices.Add(o); continue; }
                o.birds = o.name == "birds"; var of = SoundVoice.Of(o.birds ? SoundVoice.Birds[0] : o.name); if (of == null) { Debug.LogWarning("[School] " + p.name + ": no such voice: " + o.name); continue; }
                var r = o.row = new VoiceRow { of = of, near = F(j, "near", of.near), loud = Mathf.Clamp01(F(j, "loud", of.loud)), least = of.least, most = of.most }; r.reach = Mathf.Max(r.near + 1f, F(j, "reach", of.reach));
                if (j.Has("pitch")) { var q = j["pitch"]; r.low = Mathf.Clamp((float)(q.IsArray ? q.Items[0] : q).Number, 0.25f, 4f); r.high = q.IsArray ? Mathf.Clamp((float)q.Items[1].Number, 0.25f, 4f) : r.low; }
                if (j.Has("every")) { r.every = true; r.least = Mathf.Max(0.5f, (float)j["every"].Items[0].Number); r.most = Mathf.Max(r.least, (float)j["every"].Items[1].Number); }
                if (j.Has("on")) { r.hand = true; var q = j["on"]; o.on = q.IsArray ? q.Items.ConvertAll(x => x.AsString()).ToArray() : new[] { q.AsString() }; }
                p.voices.Add(o);
            }
        }

        /// <summary>Where it is: its own `at`, or the spot of a thing or a mark of the place, or a spot of its inside, which is found once one is in there.</summary>
        static bool Laid(Place p, Voice o, JsonValue j)
        {
            if (o.inside.Length > 0) return o.spot.Length > 0; if (j.Has("at")) { o.at = EN(j["at"]); return true; } if (o.spot.Length == 0) return false;
            var t = p.things.Find(x => x.id == o.spot); Mark m; if (t != null && t.inside.Length == 0) { if (t.room.Length == 0) { o.at = t.at; return true; } var r = p.rooms.Find(x => x.id == t.room); if (r != null) { o.at = r.at; return true; } }
            if (p.marks.TryGetValue(o.spot, out m) && m.inside.Length == 0) { o.at = m.at; return true; } return false;
        }

        static void Hush(Voice o) { if (o.mouth != null) Destroy(o.mouth.gameObject); o.mouth = null; o.dull = null; o.loud = 0f; o.does = VoiceRow.Does.Sleep; }

        /// <summary>Every picture, before the places: what was pressed since the last, and the land's own silence where one stands.</summary>
        void Listen()
        {
            still = Mathf.MoveTowards(still, stillest, Mathf.Min(Time.deltaTime, 0.1f) * 0.5f); stillest = 0f; if (Application.isBatchMode) return;
            var e = Errand.Here; bool now = e != null && e.Telling; if (now && !telling && e.Goal != null) Pressed(e.Goal.id, e.Goal.at); telling = now;
            string open = Folk.Here != null ? Folk.Here.PageOf : ""; if (open != page) { page = open; if (open.Length > 0) Pressed(open, Vector3.zero); }
        }

        /// <summary>Which lot of those to be told apart lies before them: "say:long". For whoever shows that page (Folk.Show); its buttons are "say:long:bronze".</summary>
        internal static void Lot(string button) { int a = button.IndexOf("say:", System.StringComparison.Ordinal), b = a < 0 ? -1 : button.IndexOf(':', a + 4); if (b > 0 && Here != null) Here.Pressed(button.Substring(a, b - a), Vector3.zero); }

        /// <summary>A mark is done (its own id), a thing is opened ("spot|land:place.thing") or a lot is shown: what is laid out for it sounds, once, near them.</summary>
        void Pressed(string what, Vector3 where)
        {
            int bar = what.IndexOf('|'), dot = bar < 0 ? -1 : what.IndexOf('.', bar); string word = dot > 0 ? what.Substring(dot + 1) : what;
            foreach (var p in places)
            {
                if (!p.awake || p.voices.Count == 0 || dot > 0 && (dot != bar + 1 + p.name.Length || string.CompareOrdinal(what, bar + 1, p.name, 0, p.name.Length) != 0)) continue;
                if (where != Vector3.zero) { Mark m; if (!p.marks.TryGetValue(word, out m) || Flat(m.at, where) > 0.5f) continue; }
                foreach (var o in p.voices) if (o.on != null && System.Array.IndexOf(o.on, word) >= 0) { o.struck = true; o.look = 0f; o.tried = Time.time + 4f; } // a clip that is still being made may come this much later
            }
        }

        void Sound(Place p, Vector3 you, float h, bool far)
        {
            if (Application.isBatchMode) return; float now = Time.time; if (far) { for (int i = 0; i < p.voices.Count; i++) Hush(p.voices[i]); return; }
            for (int i = 0; i < p.voices.Count; i++)
            {
                var o = p.voices[i]; if (now >= o.look) { o.look = now + 0.5f; Ask(p, o, you, h, now); } if (o.still > 0f) { if (o.due) stillest = Mathf.Max(stillest, VoiceRow.Still(Flat(o.at, you), o.still)); continue; }
                if (o.mouth == null) continue; float dt = Mathf.Min(Time.deltaTime, 0.1f), want = o.does == VoiceRow.Does.Sleep ? 0f : 1f; bool goes = o.row.of.goes;
                if (goes && o.row.every && o.does != VoiceRow.Does.Sleep) want = Mathf.Clamp01((o.row.until - now) / 2f); // one round of it, and it dies away
                o.loud = Mathf.MoveTowards(o.loud, want, dt * (goes ? 0.5f : want > 0f ? 50f : 1.5f)); o.mouth.volume = o.loud * o.row.loud * o.swell * (goes ? SoundLoop.All : 1f); o.dull.cutoffFrequency = Mathf.Lerp(o.dull.cutoffFrequency, o.cut, 1f - Mathf.Exp(-3f * dt));
                if (o.loud <= 0f && want <= 0f) Hush(o); // it has no object while it is not heard
            }
        }

        /// <summary>Twice a second: is it heard now, from where, and through what.</summary>
        void Ask(Place p, Voice o, Vector3 you, float h, float now)
        {
            if (!o.laid) { o.laid = true; Stop s; if (o.inside.Length == 0 && p.stops.TryGetValue(p.stop, out s)) o.at = To(p, s, o.at); } // of a place that moves: where today's stop has it
            bool below = Underground.Now != null, there = o.inside.Length > 0 ? Under == o.inside : !below || o.still <= 0f; o.due = there && DayClock.Within(h, o.from, o.until) && So(p, o.ids);
            if (o.still > 0f && o.inside.Length == 0) return; if (o.inside.Length > 0 && !there) o.known = false; bool near = o.due && (o.inside.Length > 0 || Flat(o.at, you) <= o.row.reach); if (near && !o.known) Find(o); if (o.still > 0f) return;
            var r = o.row; float d = near ? Vector3.Distance(o.at, you) : float.MaxValue; if (d > r.reach && o.mouth == null) { o.struck = false; o.does = r.Look(now, d, false, false, Random.value); return; } // asleep
            if (r.hand && !o.ready) o.ready = SoundVoices.Clip(r.of) != null; // made as they come near, so that no stroke waits for it
            var sky = Weather.Here; bool quiet = r.of.shy && (Hunts.Here != null && Hunts.Here.Threatened || sky != null && sky.Now.falls == Weather.Falls.Rain && sky.Falling > 0.4f);
            bool roofed = !below && sky != null && sky.Sheltered(you); o.cut = VoiceRow.Cut(o.through, below && o.inside.Length == 0, roofed, d); o.swell = r.of.wind && sky != null ? 0.3f + 0.7f * Mathf.Clamp01(sky.Wind * 1.5f) : 1f;
            if (o.struck)
            {
                if (now > o.tried || d > r.reach) { o.struck = false; } else { o.look = now + 0.1f; if (Begin(o)) { o.struck = false; o.look = now + 0.5f; r.until = now + r.of.seconds / Mathf.Max(0.25f, o.mouth.pitch); r.next = r.until + r.least; o.does = VoiceRow.Does.Begin; } return; }
            }
            o.does = now < r.until && !r.of.goes && d <= r.reach ? VoiceRow.Does.Goes : r.Look(now, d, o.due, quiet, Random.value); if (o.does == VoiceRow.Does.Sleep) return;
            if (o.does == VoiceRow.Does.Begin || o.mouth == null || !o.mouth.isPlaying && r.of.goes)
            {
                if (!r.of.goes && o.does != VoiceRow.Does.Begin) return; // it has rung out
                if (!Begin(o)) { o.does = VoiceRow.Does.Sleep; r.until = 0f; r.next = now; return; } // not made yet: asked again
                if (!r.of.goes) r.until = now + r.of.seconds / Mathf.Max(0.25f, o.mouth.pitch);
            }
        }

        bool Begin(Voice o)
        {
            if (o.birds) o.row.of = SoundVoice.Of(SoundVoice.Birds[Random.Range(0, SoundVoice.Birds.Length)]); var clip = SoundVoices.Clip(o.row.of); if (clip == null) return false;
            if (o.mouth == null) o.mouth = SoundVoices.Mouth(o.name, o.at, o.row.near, o.row.reach, out o.dull); if (o.loud <= 0f) o.dull.cutoffFrequency = o.cut; o.mouth.transform.position = o.at;
            o.mouth.clip = clip; o.mouth.loop = o.row.of.goes; o.mouth.pitch = o.row.Pitch(Random.value); if (o.row.of.goes) o.mouth.time = Random.value * clip.length * 0.95f; else o.loud = 1f; o.mouth.volume = o.row.of.goes ? 0f : o.row.loud * o.swell; o.mouth.Play(); return true;
        }

        /// <summary>Its height, which the plan has not: the floor there, or the ground's own shape until that is in.</summary>
        void Find(Voice o)
        {
            Vector3 on; float yaw; string act; if (o.inside.Length > 0) { if (Spot(o.spot, out on, out yaw, out act)) { o.at = on + Vector3.up * (1.2f + o.up); o.known = true; } return; }
            if (About(o.at, o.up, out on)) { o.at = on + Vector3.up * 1.2f; o.known = true; } else if (rig.streamer != null) o.at.y = rig.streamer.CoarseHeight(o.at.x, o.at.z) + o.up + 1.2f;
            if (o.mouth != null) o.mouth.transform.position = o.at;
        }
    }
}
