// The voices of townsfolk and of the people with names: a sound of greeting, a laugh, an old one's cough, an "oh" at a drawn sword. No words are
// spoken. They are few and quiet, with long rests: one voice at a time, some seconds between any two, and the better part of a minute
// before the same person is heard again. Somebody with a name always has the same voice, and it is nobody else's. Many of the town share a
// recording, so nobody says of their own accord what somebody was just heard to say; one who is spoken to always answers.
// It only looks at the crowd and at Folk.cs, and changes nothing of either.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundFolk : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || SoundBook.Under("folk.").Count == 0) return; var go = new GameObject("Sounds of folk"); DontDestroyOnLoad(go); go.AddComponent<SoundFolk>(); }

        const float Rest = 50f, Hears = 13f, Meets = 4.5f, Parts = 14f;
        Rig rig; float look, next, seek; string spoke = ""; bool drawn; Crowd crowd;
        readonly Dictionary<int, float> rested = new Dictionary<int, float>(); readonly Dictionary<string, float> met = new Dictionary<string, float>(); readonly HashSet<string> beside = new HashSet<string>(); readonly Dictionary<Transform, Figure> figures = new Dictionary<Transform, Figure>();

        void OnEnable() { Crowd.Speaks += Greets; }
        void OnDisable() { Crowd.Speaks -= Greets; }
        /// <summary>Somebody of the town looks up and greets them, or thanks them (Crowd.Regard.cs). There is one recording for both.</summary>
        void Greets(Crowd of, int i, string what) { if (of != crowd || crowd == null) return; rested.Remove(i); if (Say(i, "greet", what == "thank" ? 1.2f : 1.05f)) next = Time.time + 6f; }

        void Update()
        {
            if (Time.time < look) return; look = Time.time + 0.2f;
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null || rig.walker == null) { rig = null; look = Time.time + 1f; return; } SoundBook.Ready("folk.man.greet", "folk.woman.greet", "folk.oldman.greet", "folk.oldwoman.greet", "folk.child.greet"); }
            var you = rig.walker.transform.position; var c = Land.Now != null ? Land.Now.crowd : null; if (c != crowd) { crowd = c; rested.Clear(); figures.Clear(); afraid = null; }
            Spoken(); Named(you); bool now = rig.walker.Drawn; if (now && !drawn) Startle(you); drawn = now; Fright(you);
            if (Time.time >= next && Time.time >= seek && (Hunts.Here == null || !Hunts.Here.Threatened) && !rig.walker.Flying) { seek = Time.time + 0.8f; Street(you); }
        }

        /// <summary>Whose voice a figure of the towns has.</summary>
        static string Voice(string look)
        {
            if (look.StartsWith("child")) return "child"; if (look == "oldWoman") return "oldwoman"; if (look == "oldMan" || look == "sectElder" || look == "teaMaster") return "oldman";
            return look.EndsWith("oman") || look.EndsWith("Female") || look == "host" ? "woman" : "man"; // townswoman, washerwoman, discipleFemale, youthFemale
        }

        /// <summary>Each one's own height of voice, the same every time.</summary>
        static float Own(int i) { return 0.91f + 0.18f * Mathf.Repeat(i * 0.618f, 1f); }

        bool Say(int i, string what, float loud = 1f, bool again = true)
        {
            var t = crowd.Shown(i); if (t == null) return false; float until; if (rested.TryGetValue(i, out until) && Time.time < until) return false;
            string name = crowd.looks[crowd.people[i].look].name, who = Voice(name); if (name.StartsWith("youth")) loud *= 0.9f;
            if (!SoundBook.At("folk." + who + "." + what, t.position + Vector3.up * 1.5f, SoundBook.Rank.Folk, loud, Own(i) * (name.StartsWith("youth") ? 1.08f : 1f), t, false, again)) return false;
            rested[i] = Time.time + Rest * Random.Range(0.8f, 1.6f); return true;
        }

        /// <summary>One of those near by, now and then: mostly somebody who is talking.</summary>
        void Street(Vector3 you)
        {
            if (crowd == null || !crowd.isActiveAndEnabled || crowd.people == null || crowd.LiveCount == 0) return;
            int one = -1, many = 0; float until;
            for (int i = 0; i < crowd.people.Length; i++)
            {
                var t = crowd.Shown(i); if (t == null || (t.position - you).sqrMagnitude > Hears * Hears || rested.TryGetValue(i, out until) && Time.time < until) continue;
                var p = crowd.people[i]; if (p.act >= Crowd.Act.Drill || p.act == Crowd.Act.Guard) continue; // at their forms, on watch: silent
                bool talks = Talks(t); string who = Voice(crowd.looks[p.look].name); if (!talks && who != "oldman" && !(who == "child" && p.act == Crowd.Act.Play)) continue;
                if (Random.Range(0, ++many) == 0) one = i;
            }
            if (one < 0) return; var o = crowd.people[one]; string kind = Voice(crowd.looks[o.look].name); float r = Random.value;
            string what = kind == "child" ? (r < 0.6f ? "laugh" : "greet") : kind == "oldman" && !Talks(crowd.Shown(one)) ? "cough" : r < 0.72f ? "greet" : r < 0.94f ? "laugh" : kind == "man" ? "cough" : "greet";
            next = Time.time + (Say(one, what, 1f, false) ? Random.Range(5f, 13f) : 1f);
        }

        bool Talks(Transform t) { Figure f; if (!figures.TryGetValue(t, out f) || f == null) { if (figures.Count > 300) figures.Clear(); figures[t] = f = t.GetComponentInChildren<Figure>(); } return f != null && (f.TargetClip == "Talk" || f.TargetClip == "SitTalk"); }

        /// <summary>A sword drawn in the street: one or two who are close say so.</summary>
        void Startle(Vector3 you)
        {
            if (crowd == null || crowd.people == null || Hunts.Here != null && Hunts.Here.Herd != null) return; int said = 0;
            for (int i = 0; i < crowd.people.Length && said < 2; i++) { var t = crowd.Shown(i); if (t == null || (t.position - you).sqrMagnitude > 49f || crowd.people[i].act >= Crowd.Act.Drill || crowd.people[i].act == Crowd.Act.Guard) continue; rested.Remove(i); if (Say(i, "oh")) said++; }
            if (said > 0) next = Time.time + 5f;
        }

        bool[] afraid; float cried;

        /// <summary>Those who have just taken fright (Crowd.Frightened): a street starts as one, so two at most cry out, and then nobody for a while.</summary>
        void Fright(Vector3 you)
        {
            if (crowd == null || crowd.people == null) return; int n = crowd.people.Length, said = 0; bool first = afraid == null || afraid.Length != n; if (first) afraid = new bool[n];
            for (int i = 0; i < n; i++)
            {
                bool now = crowd.Frightened(i), was = afraid[i]; afraid[i] = now; if (!now || was || first || said >= 2 || Time.time < cried) continue;
                var t = crowd.Shown(i); if (t == null || (t.position - you).sqrMagnitude > 400f) continue; rested.Remove(i); if (Say(i, "oh", 1.2f)) said++;
            }
            if (said > 0) { cried = Time.time + 8f; next = Time.time + 8f; }
        }

        /// <summary>Somebody has just been spoken to (the line at the foot of the screen): they are heard as it comes.</summary>
        void Spoken()
        {
            var f = Folk.Here; string now = f != null ? f.Spoke : ""; if (now == spoke) return; bool begins = now.Length > 0; spoke = now; if (!begins) return;
            var key = f.Near_.Split('|'); if (key.Length < 2) return;
            if (key[0] == "towns") { int i; if (crowd != null && key.Length > 3 && int.TryParse(key[3], out i) && i >= 0 && i < crowd.people.Length) { rested.Remove(i); if (Say(i, "greet", 1.3f)) next = Time.time + 6f; } return; }
            if (key[0] == "school" || key[0] == "spot") { Place(); return; }
            foreach (var p in f.People) if (p.id == key[1]) { Cast(p, "greet", 1.2f); return; }
            var t = f.Traveller; if (key[0] == "traveller" && t != null && t.go != null) SoundBook.At("folk." + Voice(t.look) + ".greet", t.go.transform.position + Vector3.up * 1.5f, SoundBook.Rank.Folk, 1.2f, 1f, t.go.transform);
        }

        /// <summary>One of a school's or a new place's people: a voice by their look, and always the same height of it. Their things have none.</summary>
        void Place()
        {
            var s = School.Here; if (s == null) return; string kind, id; Folk.Person who; Transform body; if (!School.Beside(rig.walker.transform.position, out kind, out id, out who, out body) || body == null) return;
            string look = who != null ? who.look : null; int dot = id.LastIndexOf('.'), end = id.IndexOf('@'); string name = end > dot ? id.Substring(dot + 1, end - dot - 1) : id;
            if (look == null) foreach (var p in s.All) foreach (var one in p.people) if (one.id == name) look = one.look; if (string.IsNullOrEmpty(look)) return;
            int own = 17; foreach (char c in name) own = (own * 31 + c) & 0xffff; if (SoundBook.At("folk." + Voice(look) + ".greet", body.position + Vector3.up * 1.5f, SoundBook.Rank.Folk, 1.25f, Own(own), body)) next = Time.time + 6f;
        }

        /// <summary>How one with a name speaks: how high, against the list's own figure, and how fast. The same for as long as the list is (VoicePace.cs).</summary>
        sealed class Manner { public float greet = 1f, laugh = 1f, greetLong = 1f, laughLong = 1f; public bool ready; }
        static Dictionary<string, Manner> manners;
        static Manner Of(string id)
        {
            if (manners == null)
            {
                manners = new Dictionary<string, Manner>(); var share = new Dictionary<string, int>();
                foreach (var e in SoundBook.Under("cast.")) if (e.name.EndsWith(".greet", System.StringComparison.Ordinal))
                    {
                        string who = e.name.Substring(5, e.name.Length - 11); int k; share.TryGetValue(e.takes[0], out k); share[e.takes[0]] = k + 1; var m = new Manner(); manners[who] = m; float pace = VoicePace.Pace(k), high = VoicePace.Height(e.pitch); m.greet = high / e.pitch; m.greetLong = VoicePace.Longer(high, pace);
                        var l = SoundBook.Line("cast." + who + ".laugh"); if (l != null) { high = VoicePace.Height(l.pitch); m.laugh = high / l.pitch; m.laughLong = VoicePace.Longer(high, pace); }
                    }
            }
            Manner found; return manners.TryGetValue(id, out found) ? found : null;
        }

        void Cast(Folk.Person p, string what, float loud)
        {
            if (p.go == null) return; met[p.id] = Time.time; next = Time.time + 7f; string name = "cast." + p.id + "." + what; var at = p.go.transform.position + Vector3.up * 1.55f;
            var m = Of(p.id); bool laughs = what == "laugh"; if (SoundBook.Has(name)) SoundBook.At(name, at, SoundBook.Rank.Folk, loud, m == null ? 1f : laughs ? m.laugh : m.greet, p.go.transform, false, true, m == null ? 1f : laughs ? m.laughLong : m.greetLong, 0.012f); else SoundBook.At("folk." + Voice(p.look) + "." + what, at, SoundBook.Rank.Folk, loud, 1f, p.go.transform);
        }

        /// <summary>Coming up to somebody with a name: a greeting, or now and then a laugh. Not again until they have been left, nor within two minutes.</summary>
        void Named(Vector3 you)
        {
            var f = Folk.Here; if (f == null || Hunts.Here != null && Hunts.Here.Threatened) return;
            foreach (var p in f.People)
            {
                if (p.go == null) { beside.Remove(p.id); continue; } float d = (p.go.transform.position - you).sqrMagnitude;
                if (d < 900f && !met.ContainsKey(p.id)) { met[p.id] = -1000f; SoundBook.Ready("cast." + p.id + ".greet", "cast." + p.id + ".laugh"); }
                if (d < 900f) { var m = Of(p.id); if (m != null && !m.ready) m.ready = SoundBook.ReadyAt("cast." + p.id + ".greet", m.greetLong) && SoundBook.ReadyAt("cast." + p.id + ".laugh", m.laughLong); }
                if (d > Parts * Parts) beside.Remove(p.id); else if (d < Meets * Meets && beside.Add(p.id)) { float last; if (!met.TryGetValue(p.id, out last) || Time.time > last + 120f) Cast(p, Random.value < 0.75f ? "greet" : "laugh", 1f); }
            }
        }
    }
}
