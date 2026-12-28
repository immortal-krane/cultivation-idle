// How each kind of beast without bones shows what it is about to do: a snake rears, a boar lowers its head, a cat crouches, a
// bird rises, a spirit swells, a scorpion lifts itself, a crocodile sinks back. Looks alone: when a blow comes and how far it
// reaches is Herd.cs's, the same for all of them, and none of it is read from here. Beast.cs lays the pose on the body.
//
// Kept apart from everything that moves, so the numbers can be tried on paper (prep/fights-and-movement/check.py).
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public enum Manner { Plain, Crouch, Lower, Rear, Rise, Swell, Lift, Gape, Stamp }

    public static class BeastManner
    {
        /// <summary>A lean of the whole body: degrees nose down, metres forward and up, and its height beside its own.</summary>
        public struct Pose { public float pitch, fore, up, high; }

        static readonly Dictionary<string, Manner> Kinds = new Dictionary<string, Manner>
        {
            { "greyWolf", Manner.Crouch }, { "moonshadowWolfKing", Manner.Crouch }, { "frostWolf", Manner.Crouch }, { "dustJackal", Manner.Crouch }, { "mirageFox", Manner.Crouch }, { "snowLeopard", Manner.Crouch }, { "shadowTiger", Manner.Crouch }, { "spiritRabbit", Manner.Crouch },
            { "ironbackBoar", Manner.Lower }, { "waterBuffalo", Manner.Lower }, { "stonehornRam", Manner.Lower }, { "ancientTusker", Manner.Lower }, { "whiteStag", Manner.Lower }, { "willowGoose", Manner.Lower },
            { "greenSerpent", Manner.Rear }, { "blackwindPython", Manner.Rear }, { "frostWyrm", Manner.Rear }, { "tideSerpent", Manner.Rear }, { "guCentipede", Manner.Rear }, { "sandViper", Manner.Rear }, { "duneWurm", Manner.Rear }, { "mireLeech", Manner.Rear },
            { "thunderEagle", Manner.Rise }, { "soulMoth", Manner.Rise }, { "highlandVulture", Manner.Rise }, { "cloudCrane", Manner.Rise },
            { "flameWisp", Manner.Swell }, { "iceWraith", Manner.Swell }, { "wailingGhost", Manner.Swell }, { "ghostKing", Manner.Swell }, { "godbloodWraith", Manner.Swell }, { "fenLight", Manner.Swell },
            { "paddyCrab", Manner.Lift }, { "corpseSpider", Manner.Lift }, { "emberScorpion", Manner.Lift }, { "venomMother", Manner.Lift }, { "glassScorpion", Manner.Lift }, { "coralCrab", Manner.Lift }, { "canopyWeaver", Manner.Lift },
            { "goldenCarpKing", Manner.Gape }, { "marshToad", Manner.Gape }, { "blackwaterCrocKing", Manner.Gape }, { "salamanderKing", Manner.Gape }, { "abyssalLeviathan", Manner.Gape }, { "venomFrog", Manner.Gape }, { "reefShark", Manner.Gape }, { "isleTurtle", Manner.Gape },
            { "fallenGeneral", Manner.Stamp }, { "cliffApe", Manner.Stamp }, { "walkingElder", Manner.Stamp },
            // The terrors, each grown from its land's lord (Editor/Monsters.cs). Those not here have bones, and clips of their own.
            { "terror_azureFoothills", Manner.Crouch }, { "terror_willowmere", Manner.Gape }, { "terror_blackwindMarsh", Manner.Gape }, { "terror_emberWastes", Manner.Gape }, { "terror_frostpeak", Manner.Rear }, { "terror_leviathanCoast", Manner.Gape },
            { "terror_soulValley", Manner.Swell }, { "terror_venomJungle", Manner.Lift }, { "terror_thousandIsles", Manner.Gape }, { "terror_fallenBattlefield", Manner.Stamp }, { "terror_southernWilds", Manner.Lower },
        };

        public static IEnumerable<string> Known { get { return Kinds.Keys; } }

        /// <summary>By the name of its prefab, as it stands in the world: "greyWolf(Clone)".</summary>
        public static Manner Of(string name)
        {
            int cut = name.IndexOf('('); if (cut > 0) name = name.Substring(0, cut);
            Manner m; return Kinds.TryGetValue(name.Trim(), out m) ? m : Manner.Plain;
        }

        /// <summary>Drawing back, `a` from 0 to 1. `reach`: a share of its length, no more than a great beast's (Beast.Lean).</summary>
        public static Pose Wind(Manner m, float a, float tall, float reach)
        {
            switch (m)
            {
                case Manner.Crouch: return P(6f * a, -0.14f * reach * a, 0f, 1f - 0.14f * a);
                case Manner.Lower: return P(11f * a, -0.18f * reach * a, 0f, 1f);
                case Manner.Rear: return P(-20f * a, -0.32f * reach * a, 0f, 1f + 0.34f * a); // a long body tips little (Tip): it stands up taller instead
                case Manner.Rise: return P(-12f * a, -0.10f * reach * a, 0.25f * tall * a, 1f);
                case Manner.Swell: return P(0f, -0.12f * reach * a, 0f, 1f + 0.22f * a);
                case Manner.Lift: return P(-8f * a, -0.24f * reach * a, 0.05f * tall * a, 1f + 0.24f * a);
                case Manner.Gape: return P(-10f * a, -0.34f * reach * a, 0f, 1f - 0.22f * a); // flat and far back, its head up
                case Manner.Stamp: return P(-12f * a, -0.24f * reach * a, 0f, 1f + 0.18f * a);
                default: return P(-15f * a, -0.16f * reach * a, 0f, 1f);
            }
        }

        /// <summary>The blow itself, out and back: `a` from 0 to 1 and to 0 again.</summary>
        public static Pose Lunge(Manner m, float a, float tall, float reach)
        {
            switch (m)
            {
                case Manner.Crouch: return P(-8f * a, 0.34f * reach * a, 0.14f * tall * a, 1f + 0.05f * a);
                case Manner.Lower: return P(-12f * a, 0.32f * reach * a, 0f, 1f);
                case Manner.Rear: return P(14f * a, 0.36f * reach * a, 0f, 1f - 0.06f * a);
                case Manner.Rise: return P(16f * a, 0.34f * reach * a, 0f, 1f);
                case Manner.Swell: return P(0f, 0.36f * reach * a, 0f, 1f - 0.10f * a);
                case Manner.Lift: return P(8f * a, 0.28f * reach * a, 0f, 1f - 0.08f * a);
                case Manner.Gape: return P(-5f * a, 0.40f * reach * a, 0f, 1f + 0.05f * a);
                case Manner.Stamp: return P(14f * a, 0.22f * reach * a, 0f, 1f - 0.05f * a);
                default: return P(11f * a, 0.30f * reach * a, 0f, 1f);
            }
        }

        /// <summary>
        /// How far it may tip, and how far it is raised for it: turned about its middle, a long beast put its tail a metre into the
        /// ground. It tips no more than lifts its end by a third of its height, and stands on the end that is down. One that stands
        /// upright has its feet under its middle, and is hardly raised: it would float.
        /// </summary>
        public static float Tip(Manner m, float pitch, float tall, float deep, out float up)
        {
            float half = deep * 0.5f, most = Mathf.Asin(Mathf.Clamp01((0.35f * tall + 0.05f) / Mathf.Max(0.1f, half))) * Mathf.Rad2Deg;
            pitch = Mathf.Clamp(pitch, -most, most); up = Mathf.Sin(Mathf.Abs(pitch) * Mathf.Deg2Rad) * half * (m == Manner.Stamp ? 0.2f : 0.9f); return pitch;
        }

        static Pose P(float pitch, float fore, float up, float high) { return new Pose { pitch = pitch, fore = fore, up = up, high = high }; }
    }
}
