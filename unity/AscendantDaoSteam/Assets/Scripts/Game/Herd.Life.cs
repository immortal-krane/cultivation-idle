// How a ground's animals pass the time while nobody hunts them: they go down to drink, some lie down for the night, a hunter
// creeps up on a grazer, rushes it and gives up, and the others start when one of them is struck. A grazer much bigger than
// the hunter does not run: it turns and stands, and it is the hunter that goes (off with -nostandsto).
//
// All of it happens inside Mode.Roam, after Herd.One has looked whether they see you: a fight begins there and nowhere
// else, from as far off as ever, whatever they were at. No hunter ever gets to what it is after, no beast is wounded here,
// none comes or goes, and none leaves its ground. A king, and those who stand like people, have no part in it.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Herd
    {
        public enum Doing { Nothing, ToWater, Drinks, Creeps, Rushes, Bolts, Looks, Sleeps }

        const float CreepPace = 0.8f, RushFrom = 5.5f, Short = 2.4f, StartsAt = 28f, Low = 0.4f, Settles = 10f, RunsFrom = 1.15f, Dares = 1.6f;
        const int Rays = 16, Walk = 30; // to water: no further than the slowest gets before it would give up
        readonly List<Vector3> banks = new List<Vector3>(), deeps = new List<Vector3>(); int looked, nextBank; float nextCreep, nextDrink;

        /// <summary>For the check: what the next of them to have time does, where it can.</summary>
        internal static Doing wish;
        /// <summary>For the check, to see that it can fail: they only wander and graze, as before (`-dullherd`).</summary>
        static bool Dull { get { if (!asked) { asked = true; dull = Route.Flag("-dullherd"); } return dull; } }
        static bool asked, dull;
        /// <summary>For the check, to see that it can fail: a hunter goes for nothing bigger than itself, as before (`-nostandsto`).</summary>
        static bool Meek { get { if (!meekAsked) { meekAsked = true; meek = Route.Flag("-nostandsto"); } return meek; } }
        static bool meekAsked, meek;
        /// <summary>How many places to drink this ground has (the check asks).</summary>
        internal int Banks { get { return banks.Count; } }
        internal bool Looked { get { return looked >= Rays; } }

        static float Hour { get { return DayClock.Now != null ? DayClock.Now.hour : 12f; } }
        static bool Night { get { float h = Hour; return h >= 21f || h < 5f; } }
        /// <summary>Morning and evening, when beasts go to the water.</summary>
        static bool Thirsty { get { float h = Hour; return h >= 5f && h < 8f || h >= 17f && h < 20f; } }
        static bool LiesDown(Beast b) { return (b.plan == Beast.Plan.Legs || b.plan == Beast.Plan.Slither) && b.way != Beast.Way.Swims && b.way != Beast.Way.Keeps && b.hover <= 0f; }

        /// <summary>One way out from the middle of the ground at a time: where it first comes to water, there is a bank to drink from.</summary>
        void LookForWater()
        {
            if (looked >= Rays || Dull || under) return; var world = TileStreamer.World; if (world != null && !world.ReadyRound(ground.at, rules.radius)) return; // it can wake before its land is in: a look then would meet nothing, and each is taken once
            var way = Quaternion.Euler(0f, 360f / Rays * looked++, 0f) * Vector3.forward; bool dry = false; var bank = ground.at; float y = ground.at.y;
            for (float r = 6f; r <= rules.radius - 1f; r += 1f)
            {
                RaycastHit hit; var p = ground.at + way * r; p.y = y; if (!Physics.Raycast(p + Vector3.up * 6f, Vector3.down, out hit, 14f, Solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider)) { dry = false; continue; }
                y = hit.point.y; bool hot; float deep = Waters.Over(hit.point, out hot) - y; if (hot && deep > -0.5f) return;
                if (deep < 0.02f) { dry = hit.normal.y > 0.85f; bank = hit.point; continue; }
                if (dry && !banks.Exists(b => Flat(b, bank) < 3f)) { banks.Add(bank); deeps.Add(hit.point); } return;
            }
        }

        /// <summary>Up again and at nothing in particular.</summary>
        static void Rouse(Quarry q) { if (q.doing == Doing.ToWater) q.road = null; q.doing = Doing.Nothing; q.after = null; q.beast.Low(0f); }
        static void Idle(Quarry q, float wait) { Rouse(q); q.goal = q.At; q.timer = wait; q.feeds = false; }
        static void Take(Quarry q, Doing what, float time) { q.doing = what; q.timer = time; q.feeds = false; }

        /// <summary>It has come to the end of a walk: something better to do than to stand there? Most times not.</summary>
        bool Begins(Quarry q)
        {
            if (Dull || q.breed.king || q.wary || q.beast.plan == Beast.Plan.Bones || q.beast.way == Beast.Way.Keeps) return false;
            float r = Random.value; bool grazes = q.beast.way == Beast.Way.Grazes, lies = LiesDown(q.beast);
            if (lies && Abed(q) && (wish == Doing.Sleeps || wish == Doing.Nothing && r < (grazes || Nightly(q) ? 0.6f : 0.2f))) { Take(q, Doing.Sleeps, 50f + 80f * Random.value); return true; }
            if (lies && banks.Count > 0 && (wish == Doing.Drinks || Time.time > nextDrink && r < (Thirsty ? 0.5f : 0.15f)))
            {
                // One bank at a time: finding a way there takes many looks at the ground. The next is for whoever wants to drink next.
                int at = nextBank++ % banks.Count; nextDrink = Time.time + 3f;
                if (!all.Exists(o => o != q && o.bank == at && (o.doing == Doing.ToWater || o.doing == Doing.Drinks)) && Flat(q.At, banks[at]) < Walk) // a place each
                {
                    var by = new List<Vector3>(); if (Way(q.beast, q.At, banks[at], 0.9f, 0, Walk, by)) { Take(q, Doing.ToWater, 0f); q.road = by; q.along = 0; q.bank = at; nextDrink = Time.time + 12f; return true; }
                }
            }
            if (q.beast.way == Beast.Way.Prowls && q.beast.hover <= 0f && (wish == Doing.Creeps || Time.time > nextCreep && r > 0.55f))
            {
                Quarry prey = null; float near = 24f; foreach (var o in all) { if (o == q || !Hunted(q, o)) continue; float d = Flat(o.At, q.At); if (d > Shows(q, o) + 1.5f && d < near) { near = d; prey = o; } }
                if (prey != null) { Take(q, Doing.Creeps, 0f); q.after = prey; nextCreep = Time.time + 45f + 45f * Random.value; return true; }
            }
            return false;
        }

        /// <summary>What a hunter would go for: a grazer at its ease, and not so big that it would be folly.</summary>
        internal static bool Hunted(Quarry q, Quarry o) { return o.Alive && o.mode == Quarry.Mode.Roam && !o.breed.king && o.beast.way == Beast.Way.Grazes && o.beast.hover <= 0f && o.doing != Doing.Bolts && o.beast.Weight <= q.beast.Weight * (Meek ? 1.05f : Dares); }
        /// <summary>So much bigger than the hunter that it does not run from it.</summary>
        internal static bool StandsTo(Quarry q, Quarry o) { return o.beast.Weight > q.beast.Weight * RunsFrom; }
        /// <summary>From how near the hunter shows itself, middle to middle: before a big one's head, not under it.</summary>
        static float Shows(Quarry q, Quarry o) { return RushFrom + (StandsTo(q, o) ? o.beast.deep * 0.5f : 0f); }

        /// <summary>A moment of what it is at. False: nothing, and it wanders and grazes as ever.</summary>
        bool Lives(Quarry q, float dt)
        {
            switch (q.doing)
            {
                case Doing.ToWater:
                    while (q.along < q.road.Count && Flat(q.At, q.road[q.along]) < 0.05f) q.along++;
                    if (q.along >= q.road.Count) { q.road = null; Take(q, Doing.Drinks, 5f + 6f * Random.value); return true; }
                    if (Step(q, q.road[q.along], Roam * Amble(q.beast), dt) <= 0f && Flat(q.At, q.road[q.along]) > 0.06f || q.timer < -GiveUp * 1.6f) Idle(q, 1f);
                    return true;
                case Doing.Drinks:
                    if (q.timer <= 0f) { Idle(q, 1f); return true; }
                    Face(q, deeps[q.bank], dt); q.beast.Travel(0f, true); return true;
                case Doing.Creeps:
                    if (q.after == null || !Hunted(q, q.after) || q.timer < -GiveUp) { Idle(q, 2f); return true; }
                    float off = Flat(q.At, q.after.At); q.beast.Low(Low);
                    if (off <= Shows(q, q.after) && StandsTo(q, q.after)) { var big = q.after; Rouse(big); big.goal = big.At; big.from = q.At; Take(big, Doing.Looks, 4f); Bolt(q, big.At, 2.2f); return true; } // seen: the big one turns on it, and it goes
                    if (off <= RushFrom) { Take(q, Doing.Rushes, 1.2f); q.beast.Low(0f); q.from = q.after.At; Bolt(q.after, q.At, 2.6f); return true; }
                    if (Step(q, q.after.At, CreepPace, dt) <= 0f) Idle(q, 2f); return true;
                case Doing.Rushes:
                    // It is always the slower of the two, and it stops short of where the other stood or stands.
                    if (q.after != null && q.after.Alive) q.from = q.after.At;
                    if (q.timer <= 0f || Flat(q.At, q.from) - q.beast.half - (q.after != null && q.after.Alive ? q.after.beast.half : 0f) < Short || Step(q, q.from, Chase, dt) <= 0f) { q.after = null; Take(q, Doing.Looks, 2.5f); }
                    return true;
                case Doing.Bolts:
                    if (q.timer <= 0f) { Take(q, Doing.Looks, 1.5f + Random.value); return true; }
                    Away(q, q.from, dt); return true;
                case Doing.Looks:
                    if (q.timer <= 0f) { Idle(q, 0f); return true; }
                    Face(q, q.from, dt); return true;
                case Doing.Sleeps:
                    if (q.timer <= 0f) { if (Abed(q) && Random.value < 0.85f) q.timer = 50f + 80f * Random.value; else { Idle(q, 1.5f); return true; } }
                    q.beast.Low(1f); q.beast.Travel(0f, false); return true;
            }
            return false;
        }

        /// <summary>Away from a place as fast as it goes, and never off its ground: the same run as from you.</summary>
        void Away(Quarry q, Vector3 from, float dt, float pace = Flee)
        {
            var off = q.At - from; off.y = 0f; if (off.sqrMagnitude < 0.0001f) off = q.beast.transform.forward; var to = q.At + off.normalized * 3f; var out_ = to - q.home; out_.y = 0f; float far = out_.magnitude, most = rules.radius + 6f;
            if (far > most) to = q.home + out_ * (most / far); to.y = q.At.y; Step(q, to, pace, dt);
        }

        static void Bolt(Quarry q, Vector3 from, float time) { Rouse(q); q.from = from; Take(q, Doing.Bolts, time); }

        /// <summary>One of them has been struck. The shy ones run a little way, the others lift their heads and look; what sees you comes for you as ever. Each starts once and then not again for a while, however many blows fall.</summary>
        void Startle(Quarry struck)
        {
            if (Dull) return;
            foreach (var o in all)
            {
                if (o == struck || !o.Alive || o.mode != Quarry.Mode.Roam || o.breed.king || o.doing == Doing.Bolts || Time.time < o.calmTill || Flat(o.At, struck.At) > StartsAt) continue;
                o.calmTill = Time.time + Settles;
                if (o.breed.shy && !o.provoked) Bolt(o, last ?? struck.At, 1.8f + 1.2f * Random.value);
                else if (o.doing != Doing.Looks) { Rouse(o); o.from = struck.At; Take(o, Doing.Looks, 1.5f + 1.5f * Random.value); }
            }
        }
    }
}
