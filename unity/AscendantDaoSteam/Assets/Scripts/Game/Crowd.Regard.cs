// The town's people take notice of the cultivator who comes by: whoever they have spoken with looks up and says a word, a drawn
// sword is looked at, those who were in danger thank whoever ended it. How seldom is Core/Regard.cs. There is no bow or wave among the townspeople's
// clips yet: they turn, and speak.
//
// Compiled, and its sums tested, outside Unity; not seen there yet (docs/world-plan/improve/PEOPLE.md).
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd
    {
        /// <summary>Somebody greets the cultivator, or thanks them ("greet", "thank"): their crowd and their number in it, for whoever gives them a voice (SoundFolk.cs).</summary>
        public static event Action<Crowd, int, string> Speaks;

        Regard regard; readonly HashSet<int> met = new HashSet<int>(); Transform spokenWith; bool dangerous, rushing;

        /// <summary>The cultivator has done something for those who live here: one or two of whoever stands near the place thank them for it.</summary>
        public static void Thank(Vector3 at)
        {
            var land = Land.Now; var c = land != null ? land.crowd : null; if (c != null && c.regard != null && Flat(at - c.me) < 40f) c.regard.Helped(Time.time);
        }

        /// <summary>At each look round.</summary>
        void Regards(float since)
        {
            if (regard == null) regard = new Regard(people.Length); float speed = since > 0.05f ? Flat(me - meWas) / since : 0f; rushing = speed > 4.5f && speed < 20f;
            var with = Folk.Here != null ? Folk.Here.Speaker : null; if (with != null && with != spokenWith) foreach (var l in live) if (l.body.go.transform == with) met.Add(l.id); spokenWith = with;
            bool danger = Hunts.Here != null && Hunts.Here.Threatened; if (dangerous && !danger) foreach (var l in live) if (Within(l, 24f)) { regard.Helped(Time.time + 1.5f); break; } dangerous = danger;
            if (walker == null || danger || with != null || walker.Flying || Time.time - began < 4f || Time.time < alarm) return;
            foreach (var l in live)
            {
                int i = l.id; if (far[i] > Regard.Thanks * Regard.Thanks || !AtPlace(i) || Off(i) || Acting(i) == Act.Play || !Turns(i) || Time.time < l.heed || Hurried(i)) continue;
                var d = me - l.body.go.transform.position; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; float m = d.magnitude; if (rushing && !walker.Drawn) continue; // nobody calls after a runner
                if (Vector3.Dot(d, l.body.go.transform.forward) < -0.2f * m) continue; // behind their back
                var how = regard.Of(i, Time.time, m, met.Contains(i) ? 2 : TownNews.Knows(Town(i)) ? 1 : 0, walker.Drawn, DayPlan.Dice(Seed(i), 300 + dayKey)); if (how == Regard.How.Nothing) continue;
                l.heedFrom = Time.time + 0.1f + 0.3f * Chance(i, 401); l.heed = l.heedFrom + (how == Regard.How.Look ? 1.8f + 1.5f * Chance(i, 577) : how == Regard.How.Thank ? 3.2f : 2.2f);
                if (how == Regard.How.Look) continue; l.speaks = l.heed - 0.7f; Speaks?.Invoke(this, i, how == Regard.How.Thank ? "thank" : "greet");
            }
        }
    }
}
