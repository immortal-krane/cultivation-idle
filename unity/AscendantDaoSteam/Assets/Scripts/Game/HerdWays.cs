// How each kind of beast fights. The engine still says how often one strikes (its `every`) and rolls what a blow takes; this
// says how a blow is told, whom it meets, and what the beast does until the next. From the start of one blow to the start of
// the next is `every` seconds whatever the way, so one who stands and takes it is struck as often as before.
//
// Two shapes of blow, both drawn on the ground (BlowRings.cs) for as long as the beast draws back:
//   a ring   as far round it as the blow lands: go out of it
//   a lane   along a line laid at you when it begins and never moved after: go to one side
// -oneway on the command line: every kind fights the old way (FightTour.cs).
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public enum Between { Stands, Circles }

    public sealed class FightWay
    {
        public string name;
        /// <summary>Seconds drawn back; how far from its side a ring lands, or how far before its nose a snap does.</summary>
        public float wind = 0.55f, lands = 1.7f;
        /// <summary>A lane is begun from no nearer than this, and it goes off that far first; and from this far (metres from its side to them). 0 far: no lane, a ring.</summary>
        public float from, far;
        /// <summary>A lane it runs along: metres a second, and how far on past them. 0: it stays where it is and snaps.</summary>
        public float run, past;
        /// <summary>It stops at whoever it meets, instead of going through.</summary>
        public bool stops;
        public Between between; public float pace;
        public bool Lane { get { return far > 0f; } }
    }

    public static class FightWays
    {
        // Read by prep's damage.mjs too: one way to a line, numbers written out.
        public static readonly FightWay
            Plain = new FightWay { name = "plain", wind = 0.55f, lands = 1.7f },
            Charge = new FightWay { name = "charge", wind = 0.65f, from = 2.2f, far = 7f, run = 11f, past = 3.5f, stops = true },
            Circle = new FightWay { name = "circle", wind = 0.55f, lands = 1.7f, between = Between.Circles, pace = 2.2f },
            Quick = new FightWay { name = "quick", wind = 0.42f, lands = 1.3f },
            Snap = new FightWay { name = "snap", wind = 0.7f, lands = 2.8f, far = 2f },
            Heavy = new FightWay { name = "heavy", wind = 0.85f, lands = 2.3f },
            Pass = new FightWay { name = "pass", wind = 0.65f, far = 3.5f, run = 8f, past = 2.2f },
            Swoop = new FightWay { name = "swoop", wind = 0.6f, from = 1.5f, far = 6f, run = 10f, past = 2.5f },
            Duel = new FightWay { name = "duel", wind = 0.55f, lands = 1.7f, between = Between.Circles, pace = 1.1f };

        static readonly Dictionary<string, FightWay> Kinds = Sorted();
        static Dictionary<string, FightWay> Sorted()
        {
            var d = new Dictionary<string, FightWay>(); void Are(FightWay w, string ids) { foreach (var id in ids.Split(' ')) d[id] = w; }
            Are(Charge, "ironbackBoar waterBuffalo stonehornRam ancientTusker whiteStag reefShark terror_southernWilds");
            Are(Circle, "greyWolf moonshadowWolfKing frostWolf dustJackal mirageFox snowLeopard shadowTiger willowGoose paddyCrab coralCrab corpseSpider canopyWeaver terror_azureFoothills");
            Are(Quick, "spiritRabbit greenSerpent blackwindPython sandViper guCentipede tideSerpent mireLeech");
            Are(Snap, "marshToad venomFrog blackwaterCrocKing emberScorpion glassScorpion salamanderKing goldenCarpKing isleTurtle venomMother abyssalLeviathan frostWyrm duneWurm terror_willowmere terror_blackwindMarsh terror_emberWastes terror_frostpeak terror_leviathanCoast terror_venomJungle terror_thousandIsles");
            Are(Heavy, "walkingScarecrow scorchGolem yetiElder hollowArmor revenantSoldier fallenGeneral godCorpse tollKing ruinSentinel tombGuardian bogCorpse cliffApe walkingElder stairGatekeeper terror_redDust terror_fallenBattlefield terror_cloudpiercer");
            Are(Pass, "flameWisp iceWraith wailingGhost ghostKing godbloodWraith fenLight terror_soulValley");
            Are(Swoop, "thunderEagle soulMoth highlandVulture cloudCrane");
            Are(Duel, "rogueCultivator bloodMoonDisciple ashenCultivator demonicElder jungleShaman roadBandit counterfeitImmortal banditCaptain unquietDisciple brokenSwordPatriarch sandQueen pearlDiver islePirate paleBride lanternKeeper failedAscendant terror_kunlun terror_mirageSands terror_ghostlightFens");
            return d;
        }

        /// <summary>A terror's second way: every third blow of its fight.</summary>
        static readonly Dictionary<string, FightWay> Thirds = new Dictionary<string, FightWay>
        {
            { "terror_azureFoothills", Charge }, { "terror_willowmere", Heavy }, { "terror_blackwindMarsh", Charge }, { "terror_redDust", Quick },
            { "terror_emberWastes", Heavy }, { "terror_frostpeak", Heavy }, { "terror_kunlun", Charge }, { "terror_mirageSands", Pass },
            { "terror_leviathanCoast", Heavy }, { "terror_soulValley", Heavy }, { "terror_venomJungle", Quick }, { "terror_thousandIsles", Heavy },
            { "terror_ghostlightFens", Pass }, { "terror_fallenBattlefield", Charge }, { "terror_cloudpiercer", Charge }, { "terror_southernWilds", Heavy },
        };

        /// <summary>What the table says of a kind, with the flag or without it: for the check.</summary>
        internal static FightWay Meant(string id) { FightWay w; return Kinds.TryGetValue(id, out w) ? w : Plain; }

        static bool asked, one;
        public static bool OneWay { get { if (!asked) { asked = true; one = Route.Flag("-oneway"); } return one; } }

        /// <summary>How this one fights: its `blow`th blow, from 0.</summary>
        public static FightWay Of(string id, int blow)
        {
            if (OneWay) return Plain; FightWay w; if (blow % 3 == 2 && Thirds.TryGetValue(id, out w)) return w;
            return Kinds.TryGetValue(id, out w) ? w : Plain;
        }
    }

    public sealed partial class Herd
    {
        /// <summary>At most this many of a ground's herd draw back at once: the others wait their turn, and are paid the wait back.</summary>
        const int Together = 2;
        /// <summary>Half as wide as a lane is: the beast and a little over, and never so wide that one cannot leave it.</summary>
        static float LaneHalf(Beast b) { return Mathf.Min(b.half * 0.5f + 0.8f, 1.3f); }
        /// <summary>From its middle to its nose.</summary>
        static float Nose(Beast b) { return Mathf.Max(b.half, b.deep * 0.5f); }

        bool TurnTaken(Quarry q)
        {
            if (q.breed.king || FightWays.OneWay) return false; int n = 0;
            foreach (var o in all) if (o != q && !o.breed.king && o.mode == Quarry.Mode.Wind) n++; return n >= Together;
        }

        /// <summary>Nothing between them to run into, and ground to run on the whole way to them.</summary>
        static bool Clear(Beast b, Vector3 from, Vector3 to)
        {
            var d = to - from; d.y = 0f; float far = d.magnitude; if (far < 0.1f) return true; d /= far; var p = from; Vector3 up;
            for (float on = 1f; on < far; on += 1f) { p += d; if (!Foot(b, ref p, out up)) return false; }
            p = to; if (!Foot(b, ref p, out up) || Mathf.Abs(p.y - to.y) > 1.3f) return false; // they are up on something
            return !Bars(b, from, d, Mathf.Max(0f, far - b.half - 0.8f));
        }

        /// <summary>As Stand, but whoever stands there is not a roof.</summary>
        static bool Foot(Beast b, ref Vector3 p, out Vector3 up)
        {
            RaycastHit hit; if (!under && Physics.Raycast(new Vector3(p.x, p.y + 4f, p.z), Vector3.down, out hit, 12f, Solid, QueryTriggerInteraction.Ignore) && hit.collider is CharacterController) p.y = hit.point.y - 4.05f; // from inside them
            return Stand(b, ref p, out up);
        }

        /// <summary>As Wall, but whoever it runs at is not a wall.</summary>
        static bool Bars(Beast b, Vector3 from, Vector3 way, float step)
        {
            float r = Mathf.Min(b.half, 0.6f); int n = Physics.SphereCastNonAlloc(from + Vector3.up * Mathf.Max(0.8f, r + 0.35f), r * 0.8f, way, hits, step + b.half, Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (!(hits[i].collider is TerrainCollider) && !(hits[i].collider is CharacterController) && !Floored(hits[i])) return true;
            return false;
        }

        /// <summary>From where it stands, whether it begins a blow now, and if so begins it.</summary>
        bool Draws(Quarry q, Vector3 yours, float toYou, float dt)
        {
            var w = FightWays.Of(q.breed.id, q.blows); float gap = toYou - Bodies; bool lane = w.Lane && gap >= w.from && gap <= w.far && Time.time >= q.lookAt;
            if (lane && !Clear(q.beast, q.At, yours)) { lane = false; q.lookAt = Time.time + 0.3f; } // it comes on round what is in the way, and looks again
            if (!lane && toYou > rules.foeReach - 0.3f) return false;
            Fresh(q);
            if (Mathf.Abs(Mathf.DeltaAngle(q.yaw, Yaw(yours - q.At))) > 50f) { Face(q, yours, dt); return true; } // it turns to you first
            if (TurnTaken(q)) { Face(q, yours, dt); q.owed = Mathf.Min(q.owed + dt, q.breed.every); return true; } // never owed more than one blow's time: held up long, it does not pay it back in a row of quick ones
            q.way = w; q.lane = lane; q.winds = lane || !w.Lane ? w.wind : rules.windup; q.lands = lane || !w.Lane ? w.lands : Lands; // too near for its lane: the old blow
            if (FightWays.OneWay) { q.winds = rules.windup; q.lands = Lands; }
            q.spent = 0f; q.told = false; q.blows++;
            if (lane)
            {
                var d = yours - q.At; d.y = 0f; float far = d.magnitude; q.laneFrom = q.At; q.laneWay = far > 0.05f ? d / far : q.beast.transform.forward; q.ran = 0f;
                q.laneLong = w.run > 0f ? far + w.past : Nose(q.beast) + w.lands; q.laneHalf = LaneHalf(q.beast);
            }
            q.mode = Quarry.Mode.Wind; q.timer = q.winds; q.beast.Wind(q.winds, w == FightWays.Heavy || q.breed.king && (FightWays.OneWay || q.blows % 3 != 0)); return true; // its great blow; a terror's other one is the lesser
        }

        /// <summary>Whether somebody standing there is in the way of the blow it has told: what the shape on the ground shows.</summary>
        public bool InBlow(Quarry q, Vector3 p)
        {
            if (Mathf.Abs(p.y - q.At.y) > 6f + q.beast.tall) return false; if (!q.lane) return q.Edge(p) <= q.lands;
            var d = p - q.laneFrom; d.y = 0f; float on = Vector3.Dot(d, q.laneWay); return on >= -q.beast.half && on <= q.laneLong && (d - q.laneWay * on).magnitude <= q.laneHalf;
        }

        /// <summary>The blow comes down, or it sets off along its lane.</summary>
        void Falls(Quarry q, Vector3? you)
        {
            q.beast.Strike(); q.mode = Quarry.Mode.Recover; q.spent = q.winds;
            if (q.lane && q.way.run > 0f) { q.runs = true; q.timer = 99f; Body(q, false); return; }
            Rests(q); Blow?.Invoke(q, you.HasValue && InBlow(q, you.Value));
        }

        /// <summary>What is left of its time until the next blow, less what waiting for its turn cost it.</summary>
        void Rests(Quarry q)
        {
            float rest = q.breed.every / q.hastes - q.spent, pays = Mathf.Clamp(rest - 0.3f, 0f, q.owed); q.owed -= pays; q.timer = Mathf.Max(0.3f, rest - pays);
        }

        /// <summary>A stride along its lane. Whoever stands in it is struck once, as it gets to them.</summary>
        void Runs(Quarry q, float dt, Vector3? you)
        {
            q.spent += dt; float step = Mathf.Min(q.way.run * dt, q.laneLong - q.ran), nose = Nose(q.beast); bool met = false;
            if (!q.told && you.HasValue && Mathf.Abs(you.Value.y - q.At.y) <= 6f + q.beast.tall)
            {
                var d = you.Value - q.laneFrom; d.y = 0f; float on = Vector3.Dot(d, q.laneWay);
                if ((d - q.laneWay * on).magnitude <= q.laneHalf && on >= q.ran - nose && on <= q.ran + step + nose + 0.3f)
                { met = true; if (q.way.stops) step = Mathf.Clamp(on - nose - 0.3f - q.ran, 0f, step); }
            }
            var p = q.At + q.laneWay * step; Vector3 up; bool on_ = Foot(q.beast, ref p, out up) && !Bars(q.beast, q.At, q.laneWay, step);
            if (on_) { Put(q, p, Yaw(q.laneWay), up, dt); q.beast.Travel(q.way.run, false); q.ran += step; }
            bool over = !on_ || q.ran >= q.laneLong - 0.01f || met && q.way.stops;
            if (over) { q.runs = false; q.beast.Travel(0f, false); Rests(q); }
            if (met) { q.told = true; Blow?.Invoke(q, true); } else if (over && !q.told) { q.told = true; Blow?.Invoke(q, false); }
        }

        /// <summary>What it does until its next blow. Circling, it stays where a blade reaches it; it is before you again when its time comes.</summary>
        void Waits(Quarry q, float dt, Vector3? you, float toYou)
        {
            float turning = Mathf.Max(0.6f, 0.2f + 180f * q.beast.Weight / 420f); // a great beast needs longer to come round to you
            float gap = toYou - Bodies; bool stands = q.stunned || !you.HasValue || q.way == null || gap > 6f;
            // One that went off, circled or ran through is back where its next blow begins by the time that blow is due, or it would strike less often than the engine says.
            var next = stands ? null : FightWays.Of(q.breed.id, q.blows); bool lane = next != null && next.Lane && gap >= next.from && gap <= next.far;
            if (!stands && !lane && gap > 0.9f && gap < 3.5f && (q.way.between != Between.Stands || q.way.run > 0f || next.from > 0f) && q.timer < 0.15f + (gap - 0.9f) / Chase + (q.way.run > 0f ? turning : 0f) && Step(q, you.Value, Chase * (q.breed.king ? KingPace : 1f), dt) > 0f) return;
            // Far enough that its nose is still that far from them once it has turned about: a long body swings round.
            if (!stands && next.from > 0f && q.timer >= turning && Flat(q.At, you.Value) - Nose(q.beast) < next.from + 0.5f && Off(q, you.Value, dt)) return;
            if (!stands && next.from <= 0f && q.timer >= 0.4f && q.way.between == Between.Circles && Round_(q, you.Value, gap, dt)) return;
            q.beast.Travel(0f, false); if (you.HasValue && (q.timer < turning || !stands && next.from > 0f)) Face(q, you.Value, dt);
        }

        bool Off(Quarry q, Vector3 you, float dt)
        {
            var d = q.At - you; d.y = 0f; if (d.sqrMagnitude < 0.01f) d = -q.beast.transform.forward; if (Flat(q.At, q.home) > rules.radius + Beyond - 4f) return false;
            return Step(q, q.At + d.normalized * 3f, Chase * (q.breed.king ? KingPace : 1f), dt) > 0f;
        }

        bool Round_(Quarry q, Vector3 you, float gap, float dt)
        {
            if (q.turns == 0) q.turns = UnityEngine.Random.value < 0.5f ? 1 : -1; var d = you - q.At; d.y = 0f; if (d.sqrMagnitude < 0.01f) return false; d.Normalize();
            var way = (new Vector3(d.z, 0f, -d.x) * q.turns + d * Mathf.Clamp((gap - 1.35f) * 2f, -1f, 1f)).normalized; var p = q.At + way * (q.way.pace * dt); Vector3 up;
            if (!Stand(q.beast, ref p, out up) || Bars(q.beast, q.At, way, q.way.pace * dt)) { q.turns = -q.turns; return false; }
            foreach (var o in all) if (o != q && o.Fights && Flat(p, o.At) < q.beast.half + o.beast.half + 0.3f && Flat(p, o.At) < Flat(q.At, o.At)) { q.turns = -q.turns; return false; } // not into another of them
            // Its head to you, its body half along the way it goes; a person faces you squarely.
            float yaw = Yaw(d) + (q.beast.plan == Beast.Plan.Bones ? 0f : 40f * q.turns); Put(q, p, yaw, up, dt); q.beast.Travel(q.way.pace, false); return true;
        }

        /// <summary>Whatever it was in the middle of is over: struck senseless, going home, or fallen.</summary>
        void Breaks(Quarry q) { q.runs = q.lane = q.stunned = false; q.owed = 0f; }

        /// <summary>Running through somebody, its body is nothing to stand on or be pushed by; it is solid again once it is clear of them.</summary>
        static void Body(Quarry q, bool solid) { if (q.thin == !solid) return; q.thin = !solid; var c = q.beast.GetComponent<Collider>(); if (c != null) c.enabled = solid; }
    }
}
