// Customers. Those of the town whose round goes past the stalls stop at one now and then as they always did; some of them now ask the price.
// Whoever keeps the stall answers, and it ends as such things end: they pay, or walk off, or walk off slowly enough to be called back. They
// are people of the crowd as before, nobody is added. Whose turn it is stands in Core/Bargain.cs; what is heard of it is SoundFolk.cs, which
// listens for whoever is seen to talk. The game has no stall of the player's own; if one is ever kept, StreetThings lists it like any other.
//
// Compiled, and its sums tested, outside Unity; not seen there yet (docs/world-plan/improve/PEOPLE.md).
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Crowd
    {
        /// <summary>At the start of a stop, `at` the table: a stall there, and somebody at it who is free. Looked for once, not each frame.</summary>
        bool Asks(Live l, Vector3 at)
        {
            l.deal = 0f; int salt = Mathf.FloorToInt(Time.time); if (Chance(l.id, salt + 211) > 0.6f) return false;
            StreetThings.One stall; if (!StreetThings.Near(at, out stall) || !stall.words.StartsWith("stall", StringComparison.Ordinal)) return false;
            Live keeper = null; float best = 3.4f * 3.4f;
            foreach (var o in live) { if (o == l || people[o.id].act != Act.Keep || way[o.id].stage != Stage.Work || Time.time < o.serves || Heeding(o)) continue; var d = o.body.go.transform.position - stall.at; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < best) { best = d.sqrMagnitude; keeper = o; } }
            if (keeper == null) return false; float c = Chance(l.id, salt + 37); l.ends = Bargain.Of(Chance(l.id, salt + 101)); l.lasts = Bargain.Lasts(c, l.ends);
            l.deal = Time.time; l.until = Time.time + l.lasts; l.keeper = keeper; l.paid = false; keeper.serves = l.until; keeper.served = l.body.go.transform; keeper.answers = false; return true;
        }

        /// <summary>One frame before the table. True while they stand turned to it; false when they are turning away.</summary>
        bool Haggles(Live l, bool there)
        {
            var now = Bargain.At((Time.time - l.deal) / l.lasts, l.ends); var k = l.keeper; if (k != null && k.served != l.body.go.transform) k = null; if (k != null) k.answers = now == Bargain.Now.Answered;
            if (now == Bargain.Now.Goes) { if (there) Do(l, "Stroll", 0.3f); return false; }
            if (now == Bargain.Now.Pays && !l.paid) { l.paid = true; l.body.figure.Once("Use", 0.25f); }
            if (there) Do(l, now == Bargain.Now.Asks ? "Talk" : "Wait", 0.3f); return true; // on the way to the table and from it, Walk has their legs
        }

        /// <summary>Whoever keeps the stall, while somebody bargains with them.</summary>
        bool Serves(Live l, Vector3 at, ref float want)
        {
            if (Time.time >= l.serves || l.served == null || !l.served.gameObject.activeInHierarchy) { l.served = null; l.serves = 0f; return false; }
            var d = l.served.position - at; if (d.sqrMagnitude > 25f) { l.served = null; l.serves = 0f; return false; } want = YawTo(at, l.served.position, l.yaw); Do(l, l.answers ? "Talk" : "Wait", 0.3f); return true;
        }
    }
}
