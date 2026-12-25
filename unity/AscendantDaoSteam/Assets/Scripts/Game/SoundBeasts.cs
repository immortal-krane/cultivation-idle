// The voices of the hunting grounds: each kind at its ease, when it has seen you, as it draws back to strike, when it is hurt and as it
// falls; and each land's terror with a voice nobody else has. It only looks at the herd (Herd.cs): when a sound is played, or is
// not, no beast moves, strikes or falls any differently.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundBeasts : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || SoundBook.Under("monster.").Count == 0) return; var go = new GameObject("Sounds of beasts"); DontDestroyOnLoad(go); go.AddComponent<SoundBeasts>(); }

        sealed class One { public Quarry.Mode mode; public float part, idle, hurt, own; /* the cry that goes with the blow: when its own clock is down to this */ public float cries = -1f; }
        readonly Dictionary<Quarry, One> known = new Dictionary<Quarry, One>(); readonly List<Quarry> gone = new List<Quarry>(); Herd herd; float idleNext;

        void LateUpdate()
        {
            var h = Hunts.Here != null ? Hunts.Here.Herd : null;
            if (h != herd) { herd = h; known.Clear(); if (h != null) foreach (var b in h.breeds) SoundBook.Ready(Name(b, "idle"), Name(b, "warn"), Name(b, "attack"), Name(b, "hurt"), Name(b, "die")); }
            if (h == null) return;
            foreach (var q in h.all)
            {
                if (q.beast == null) continue; One o;
                if (!known.TryGetValue(q, out o)) { known[q] = new One { mode = q.mode, part = q.part, idle = Time.time + Random.Range(3f, 14f), own = Random.Range(0.97f, 1.03f) }; continue; }
                var was = o.mode; o.mode = q.mode; float before = o.part; o.part = q.part;
                if (q.mode == Quarry.Mode.Dead) { if (was != Quarry.Mode.Dead) Say(q, o, "die", SoundBook.Rank.Fight); continue; }
                if (q.part < before - 0.0001f && Time.time >= o.hurt) { o.hurt = Time.time + 0.7f; Say(q, o, "hurt", SoundBook.Rank.Beast); }
                if (o.cries >= 0f) { if (q.mode != Quarry.Mode.Wind) o.cries = -1f; else if (q.timer <= o.cries) { o.cries = -1f; Say(q, o, "attack", SoundBook.Rank.Fight); } }
                if (q.mode == was) { if (q.mode == Quarry.Mode.Roam && !q.Hushed && Time.time >= o.idle) { o.idle = Time.time + Random.Range(9f, 28f); if (Time.time >= idleNext && Say(q, o, "idle", SoundBook.Rank.Beast)) idleNext = Time.time + 2.5f; } continue; }
                if (q.mode == Quarry.Mode.Wind) o.cries = q.timer - (float)SoundRules.Breath(q.timer); // it growls first (BlowRings.cs), and a breath later it cries out
                else if (q.mode == Quarry.Mode.Chase && (was == Quarry.Mode.Roam || was == Quarry.Mode.Home)) { Say(q, o, "warn", SoundBook.Rank.Fight); if (q.beast.plan == Beast.Plan.Wings && q.beast.Weight > 0.9f) SoundBook.At("wings.beat", q.At, SoundBook.Rank.Beast, 1f, 1f, q.beast.transform); }
                else if (q.mode == Quarry.Mode.Flee) Say(q, o, "warn", SoundBook.Rank.Beast);
            }
            if (known.Count <= h.all.Count) return; gone.Clear(); foreach (var q in known.Keys) if (!h.all.Contains(q)) gone.Add(q); foreach (var q in gone) known.Remove(q);
        }

        static string Name(Breed b, string what) { return "monster." + b.id + "." + what; }
        static bool Say(Quarry q, One o, string what, SoundBook.Rank rank) { return SoundBook.At(Name(q.breed, what), q.At + Vector3.up * q.beast.tall * 0.7f, rank, 1f, o.own, what == "die" ? null : q.beast.transform); }
    }
}
