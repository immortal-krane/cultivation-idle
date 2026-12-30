// Three more things of a ground's animals while nobody fights them (Herd.Life.cs): some kinds are about by night and lie down by
// day; a grown one keeps a small one behind it and stands between it and you; and one far weaker than you walks out of your way.
//
// Looks alone. How many can be hunted, from how far off they come for you or run, how fast, what they take and leave: all as
// before. The small one is not among those one can hunt (Herd.all): no blow finds it and none comes from it, it is worth
// nothing, and it runs off when the grown one falls. Off with -plainherd, to compare with and without.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Herd
    {
        const float Small = 0.5f, Minds = 7f, GivesFor = 3.5f, GivesAgain = 25f, GivesPace = 1.2f, Bears = 0.4f;
        /// <summary>The engine's word for one below six tenths of your strength (src/ui/powerTone.ts).</summary>
        internal const string FarWeaker = "far weaker than you";
        static readonly HashSet<string> nightly = new HashSet<string> { "dustJackal", "mirageFox", "corpseSpider", "canopyWeaver", "shadowTiger", "guCentipede", "sandViper", "emberScorpion", "glassScorpion" };
        static readonly HashSet<string> bearers = new HashSet<string> { "ironbackBoar", "stonehornRam", "ancientTusker" };

        static bool Plain { get { if (!plainAsked) { plainAsked = true; plain = Route.Flag("-plainherd"); } return plain || Dull; } }
        static bool plainAsked, plain;
        /// <summary>For the check: the next grown one that may have a small one has it.</summary>
        internal static bool wishYoung;

        Quarry young, grown; bool leads; // the small one, whose it is, and whether it is on its way to its place just now
        internal Quarry Young { get { return young; } }
        internal Quarry Grown { get { return grown; } }

        internal static bool Nightly(Quarry q) { return !Plain && nightly.Contains(q.breed.id); }
        /// <summary>The hours this one lies down in.</summary>
        static bool Abed(Quarry q) { return Nightly(q) ? Hour >= 7f && Hour < 18f : Night; }

        // ------------------------------------------------------------ the small one

        /// <summary>It comes with the grown one, in the same moment and place, which nobody sees (Come).</summary>
        void Bear(Quarry q)
        {
            if (Plain || young != null || q.breed.king || !bearers.Contains(q.breed.id) || !wishYoung && Random.value > Bears) return;
            Vector3 at, up; if (!Within(q.beast, q.At, 4f, out at, out up)) return;
            var y = new Quarry { uid = "", breed = q.breed, home = ground.at, room = q.room, yaw = q.yaw, goal = at }; y.beast = Object.Instantiate(q.breed.Made, at, Quaternion.Euler(0f, q.yaw, 0f), root);
            var b = y.beast; b.name += " small"; b.transform.localScale *= Small; b.tall *= Small; b.half *= Small; b.deep *= Small; Breeze.Walks(b.transform, b.half + 0.3f);
            young = y; grown = q; leads = false;
        }

        void Lose() { if (young == null) return; if (young.beast != null) { Breeze.Leaves(young.beast.transform); Object.Destroy(young.beast.gameObject); } young = grown = null; }

        void Follow(float dt, Vector3? you)
        {
            if (young == null) return; var y = young; if (y.beast == null) { young = grown = null; return; }
            // Alone: away from where it happened, and gone once nobody sees it.
            if (!grown.Alive) { if (!Seen(y.At, y.beast.tall)) { Lose(); return; } Away(y, you ?? last ?? grown.At, dt); return; }
            var g = grown; float beside = g.beast.half + y.beast.half + 0.7f, behind = (g.beast.deep + y.beast.deep) * 0.5f + 0.4f; Vector3 way; bool shelters = false;
            if (you.HasValue && Flat(you.Value, g.At) < rules.aggro + Minds + 8f) { way = g.At - you.Value; way.y = 0f; shelters = way.sqrMagnitude > 0.01f; way = way.normalized; }
            else { var t = g.beast.transform; way = t.right * 0.9f - t.forward * 0.4f; way.y = 0f; way = way.normalized; behind = beside; }
            float far = Flat(y.At, g.At);
            if (far > 18f && !Seen(y.At, y.beast.tall) && !Seen(g.At, g.beast.tall)) { Vector3 at, up; if (Within(y.beast, g.At, 4f, out at, out up)) { y.beast.transform.position = at; return; } } // it lost its way, and nobody looks
            // Round the grown one, not through it.
            var to = g.At + way * behind; var from = y.At - g.At; from.y = 0f; float turn = Vector3.SignedAngle(from, way, Vector3.up); if (Mathf.Abs(turn) > 60f && far < behind + 2.5f) to = g.At + Quaternion.Euler(0f, Mathf.Sign(turn) * 50f, 0f) * from.normalized * Mathf.Max(beside, behind);
            to.y = y.At.y; float left = Flat(y.At, to); if (left > (shelters ? 0.6f : 1.6f)) leads = true; else if (left < 0.25f) leads = false;
            if (leads && Step(y, to, left > 4f ? Chase : shelters ? 2.6f : Roam, dt) > 0f) return;
            leads = false; if (shelters) Face(y, you.Value, dt); else y.beast.Travel(0f, g.feeds); if (g.doing == Doing.Sleeps && !shelters) y.beast.Low(1f); else y.beast.Low(0f);
        }

        // ------------------------------------------------------------ you, not yet near enough for it to come or run

        /// <summary>What it does about you from further off than it fights or flees from. False: nothing.</summary>
        bool Minded(Quarry q, Vector3 you, float toYou, float dt)
        {
            if (Plain || q.breed.king || q.provoked || q.doing == Doing.Bolts) return false; float minds = (q.breed.shy ? 7f : rules.aggro) + Minds;
            if (young != null && q == grown && toYou < minds) { if (q.doing != Doing.Nothing) Rouse(q); Stay(q); Face(q, you, dt); return true; }
            if (q.doing == Doing.Sleeps || q.beast.way == Beast.Way.Keeps || q.beast.plan == Beast.Plan.Bones || q.breed.strength != FarWeaker) return false;
            // Slower than anybody walks, for a moment, and not again for a while: whoever wants it has it as soon as ever.
            if (Time.time >= q.givesTill) { if (toYou >= minds || Time.time < q.givesNext) return false; q.givesTill = Time.time + GivesFor; q.givesNext = Time.time + GivesAgain; if (q.doing != Doing.Nothing) Rouse(q); }
            Stay(q); Away(q, you, dt, GivesPace); return true;
        }

        /// <summary>Whatever it was on its way to, it begins again from here.</summary>
        static void Stay(Quarry q) { q.goal = q.At; q.timer = 2f; q.feeds = false; }
    }
}
