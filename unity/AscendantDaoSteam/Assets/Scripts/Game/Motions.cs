// Every movement of the work, in one table: the owner's clip for it, and what stands in for it until that clip is in the
// player's model. Every clip of the .glb is known to the figure by its name, so putting a clip of the name on the left into
// art/models/player-male.glb and player-female.glb is all it takes: nothing here need change but its blow, if that falls elsewhere.
//
// Until then the body plays the clip on the right, if there is one, and the arms are led to the work by code (HandArms.cs).
// Once the owner's clip is there the arms are left to it.
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public enum Act { Mine, Chop, SetLog, PickUp, Part, Loosen, CutHerb, Cast, HoldRod, StrikeFish, PullLine, LandFish, FeedFire, TakeMetal, Hammer, Quench, AddTo, Stir, Fan, LiftLid, Write, Press, Carve, Fit, Wind, Knead, Throw, Read, Give, AddLow, PressLow }

    public struct Motion
    {
        /// <summary>The owner's clip, and the second its blow lands, its hand closes or its throw lets go.</summary>
        public string clip; public float hit, lasts;
        /// <summary>What is played until there is one (null: only the arms), from which the same is counted.</summary>
        public string until; public float untilHit, untilLasts, speed;
    }

    public static class Motions
    {
        static Motion M(string clip, float hit, float lasts, string until, float untilHit, float untilLasts, float speed = 1f) { return new Motion { clip = clip, hit = hit, lasts = lasts, until = until, untilHit = untilHit, untilLasts = untilLasts, speed = speed }; }

        public static readonly Dictionary<Act, Motion> Table = new Dictionary<Act, Motion>
        {
            //                        the owner's clip      hit    lasts    until then   hit    lasts   speed
            { Act.Mine,       M("MineSwing",       0.60f, 1.20f,   "Heavy",     0.47f, 1.05f) },
            { Act.Chop,       M("ChopSwing",       0.60f, 1.20f,   "Heavy",     0.47f, 1.05f) },
            { Act.SetLog,     M("SetLog",          0.70f, 1.10f,   null,        0.55f, 0.95f) },
            { Act.PickUp,     M("PickUp",          0.60f, 1.20f,   null,        0.50f, 0.95f) },
            { Act.Part,       M("HerbPart",        0.50f, 1.00f,   null,        0.40f, 0.80f) },
            { Act.Loosen,     M("HerbLoosen",      0.45f, 0.90f,   null,        0.40f, 0.75f) },
            { Act.CutHerb,    M("HerbCut",         0.50f, 1.30f,   null,        0.45f, 1.10f) },
            { Act.Cast,       M("FishCast",        0.75f, 1.40f,   null,        0.28f, 1.10f) }, // Heavy goes down too low for a cast
            { Act.HoldRod,    M("FishHold",        0.00f, 3.00f,   null,        0.00f, 0.00f) },
            { Act.StrikeFish, M("FishStrike",      0.20f, 0.60f,   null,        0.15f, 0.45f) },
            { Act.PullLine,   M("FishPull",        0.30f, 0.60f,   null,        0.30f, 0.60f) },
            { Act.LandFish,   M("FishLand",        0.45f, 1.00f,   null,        0.45f, 1.00f) },
            { Act.FeedFire,   M("ForgeFire",       0.45f, 1.00f,   null,        0.40f, 0.85f) },
            { Act.TakeMetal,  M("ForgeTake",       0.60f, 1.20f,   null,        0.55f, 1.00f) },
            { Act.Hammer,     M("HammerBlow",      0.45f, 0.90f,   "Heavy",     0.35f, 0.80f, 1.35f) },
            { Act.Quench,     M("ForgeQuench",     0.60f, 1.60f,   null,        0.55f, 1.50f) },
            { Act.AddTo,      M("CraftAdd",        0.60f, 1.10f,   null,        0.50f, 0.90f) },
            { Act.Stir,       M("CraftStir",       0.60f, 1.20f,   null,        0.45f, 0.90f) },
            { Act.Fan,        M("CraftFan",        0.40f, 0.90f,   null,        0.35f, 0.75f) },
            { Act.LiftLid,    M("CraftLid",        0.60f, 1.50f,   null,        0.50f, 1.30f) },
            { Act.Write,      M("DeskWrite",       0.50f, 1.00f,   null,        0.45f, 0.90f) },
            { Act.Press,      M("DeskPress",       0.50f, 1.10f,   null,        0.50f, 1.00f) },
            { Act.Carve,      M("DeskCarve",       0.45f, 0.90f,   null,        0.40f, 0.80f) },
            { Act.Fit,        M("CraftFit",        0.60f, 1.10f,   null,        0.50f, 0.95f) },
            { Act.Wind,       M("CraftWind",       0.60f, 1.20f,   null,        0.50f, 1.00f) },
            { Act.Knead,      M("CraftKnead",      0.50f, 1.00f,   null,        0.45f, 0.85f) },
            { Act.Throw,      M("StarThrow",       0.60f, 1.20f,   null,        0.50f, 1.00f) },
            { Act.Read,       M("StarRead",        0.80f, 1.60f,   null,        0.60f, 1.20f) },
            { Act.Give,       M("CraftGive",       0.60f, 1.20f,   null,        0.55f, 1.05f) },
            { Act.AddLow,     M("KneelAdd",        0.60f, 1.10f,   null,        0.50f, 0.90f) }, // on the knees: meal, bait, seed
            { Act.PressLow,   M("KneelPress",      0.50f, 1.10f,   null,        0.50f, 1.00f) },
        };

        /// <summary>Begin it. How long until its blow lands and until the hands are free; `own`: the owner's clip is playing, and the arms are its to move.</summary>
        public static void Begin(Figure f, Act act, out float hit, out float lasts, out bool own)
        {
            var m = Table[act]; own = f != null && f.Has(m.clip);
            if (own) { f.Stroke(m.clip); hit = m.hit; lasts = m.lasts; return; }
            if (f != null && m.until != null) f.Stroke(m.until, 0.12f, m.speed);
            hit = m.untilHit; lasts = m.untilLasts;
        }

        static HashSet<string> strokes;
        /// <summary>Whether a clip is struck again and again: the figure keeps two of it, so that one runs into the next without a jump (Figure.Stroke).</summary>
        public static bool Repeats(string clip)
        {
            if (strokes == null) { strokes = new HashSet<string>(); foreach (var m in Table.Values) { strokes.Add(m.clip); if (m.until != null) strokes.Add(m.until); } }
            return strokes.Contains(clip);
        }

        /// <summary>Whether the owner has made the clip a pose needs.</summary>
        public static bool Own(Figure f, Act act) { return f != null && f.Has(Table[act].clip); }
    }
}
