// Which house stands on a plot, and how worn it is. The world builder (Editor/FoothillsKits.cs, FoothillsVillages.cs) knows which models fit a
// plot; here is chosen between those that fit about equally well, so that the same one does not stand door by door, and how roof and walls have
// weathered by what the people have and by the land's weather. Everything comes from where the house stands, so a land built twice is the same.
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class HouseLook
    {
        /// <summary>A model that would do for the plot. The lower the score, the better it fits.</summary>
        public struct Offer { public string name; public float score; }
        /// <summary>A house that stands already, and how far off.</summary>
        public struct Beside { public string name; public float far; }

        /// <summary>How much worse than the best one a model may fit and still be taken for the sake of variety.</summary>
        public const float Band = 0.38f;
        /// <summary>Beyond this no two houses are neighbours any more, in metres.</summary>
        public const float Near = 45f;

        /// <summary>What it costs to stand by its like: the most door by door, nothing at 45 m; a street full of one kind weighs more than one house does.</summary>
        public static float Alike(string name, IEnumerable<Beside> near)
        {
            float sum = 0f; foreach (var b in near) if (b.name == name && b.far < Near) sum += 0.4f * (1f - b.far / Near);
            return sum > 0.8f ? 0.8f : sum;
        }

        /// <summary>Which of the offers: the best fit, less what stands beside it already. -1 where there is none.</summary>
        public static int Choose(IList<Offer> offers, IList<Beside> near)
        {
            float best = float.MaxValue; foreach (var o in offers) best = Math.Min(best, o.score);
            int got = -1; float least = float.MaxValue;
            for (int i = 0; i < offers.Count; i++)
            {
                if (offers[i].score > best + Band) continue; float cost = offers[i].score + Alike(offers[i].name, near);
                if (cost < least) { least = cost; got = i; }
            }
            return got;
        }

        // ------------------------------------------------------------------ whose houses

        /// <summary>
        /// Of the houses of a town or city that keeps its market, which are the land's own: a plain dwelling always is, since people build their homes of
        /// what the land gives. A shop, an inn or a rich house is built of tile brought from elsewhere about as often as not. 0 to 1.
        /// </summary>
        public static float OwnShare(bool dwelling, int wealth) { return dwelling && wealth < 2 ? 1f : wealth >= 2 ? 0.35f : 0.5f; }
        /// <summary>In a dry land's walled city: rammed earth for most, tile for those who could pay the carter.</summary>
        public static float EarthShare(int wealth) { return wealth >= 2 ? 0.2f : wealth == 1 ? 0.55f : 0.8f; }

        // ------------------------------------------------------------------ weather

        public enum Climate { Mild, Dry, Wet, Cold, Salt }

        static readonly Dictionary<string, Climate> climates = new Dictionary<string, Climate>
        {
            { "redDust", Climate.Dry }, { "mirageSands", Climate.Dry }, { "emberWastes", Climate.Dry }, { "fallenBattlefield", Climate.Dry },
            { "willowmere", Climate.Wet }, { "blackwindMarsh", Climate.Wet }, { "ghostlightFens", Climate.Wet }, { "venomJungle", Climate.Wet }, { "southernWilds", Climate.Wet },
            { "frostpeak", Climate.Cold }, { "kunlun", Climate.Cold }, { "cloudpiercer", Climate.Cold },
            { "thousandIsles", Climate.Salt }, { "leviathanCoast", Climate.Salt }
        };
        public static Climate Of(string land) { Climate c; return land != null && climates.TryGetValue(land, out c) ? c : Climate.Mild; }
        public static ICollection<string> Lands { get { return climates.Keys; } }

        /// <summary>How a house has weathered: 0 as it was built, 1 bleached or rubbed, 2 dark with damp, smoke or dust. Few of the rich, most of the poor.</summary>
        public static int Wear(int wealth, float east, float north)
        {
            float h = Share(east, north, 3u), worn = wealth >= 2 ? 0.2f : wealth == 1 ? 0.5f : 0.7f;
            return h >= worn ? 0 : h < worn * 0.5f ? 1 : 2;
        }

        /// <summary>What a worn roof's or wall's own colour is multiplied by: a breath, so that it is the same house still. r, g, b.</summary>
        public static float[] Tint(Climate c, int wear)
        {
            if (wear <= 0) return new[] { 1f, 1f, 1f };
            switch (c)
            {
                case Climate.Dry: return wear == 1 ? new[] { 1.08f, 1.03f, 0.95f } : new[] { 0.94f, 0.86f, 0.79f };
                case Climate.Wet: return wear == 1 ? new[] { 0.97f, 1.01f, 0.95f } : new[] { 0.80f, 0.86f, 0.80f };
                case Climate.Cold: return wear == 1 ? new[] { 1.05f, 1.06f, 1.08f } : new[] { 0.86f, 0.87f, 0.90f };
                case Climate.Salt: return wear == 1 ? new[] { 1.08f, 1.08f, 1.06f } : new[] { 0.87f, 0.90f, 0.90f };
                default: return wear == 1 ? new[] { 1.05f, 1.04f, 1.01f } : new[] { 0.87f, 0.86f, 0.83f };
            }
        }

        // ------------------------------------------------------------------ what a raised house stands on

        /// <summary>By the ground: a low wall of stone; rammed earth, wider at the foot; posts and a beam before a dark core, where it is wet; stone with a step at the foot, against frost.</summary>
        public enum Base { Stone, Earth, Posts, Stepped }
        public static Base Under(Climate c, int wealth) { return wealth >= 2 ? Base.Stone : c == Climate.Dry ? Base.Earth : c == Climate.Wet ? Base.Posts : c == Climate.Cold ? Base.Stepped : Base.Stone; }

        // ------------------------------------------------------------------ yards

        /// <summary>Which depth of yard is tried first of `n`, the deepest first: the poor's are small and the well-off's deep, as a rule.</summary>
        public static int YardFrom(int n, int wealth, float east, float north) { float h = Share(east, north, 7u); int k = (int)((wealth >= 1 ? h * h : h) * n); return k < n ? k : n - 1; }

        /// <summary>0 to 1 out of a place to the half metre, and the same on every machine.</summary>
        public static float Share(float east, float north, uint salt)
        {
            unchecked
            {
                uint a = (uint)(int)Math.Round(east * 2.0) * 73856093u ^ (uint)(int)Math.Round(north * 2.0) * 19349663u ^ salt * 83492791u;
                a ^= a >> 13; a *= 0x5bd1e995u; a ^= a >> 15; a *= 0x27d4eb2du; a ^= a >> 15; return (a & 0xffffffu) / 16777216f;
            }
        }
    }
}
