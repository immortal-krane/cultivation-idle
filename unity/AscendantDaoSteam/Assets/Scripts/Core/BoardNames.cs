// What stands on a building's board. A board of the kit is blank wood; it carries the name of a place that has one ("The Iron Hall"), the trade a house was
// dealt (HouseTrades.cs), or nothing: a house that is only "a house" or "the hall" in the plan keeps its board bare. Editor/LandSigns.cs asks, Scripts/Game/Boards.cs writes.
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class BoardNames
    {
        // the engine's word for a house, and what its keeper has painted up
        static readonly Dictionary<string, string> trades = new Dictionary<string, string>
        {
            { "cloth", "Cloth" }, { "tailorShop", "Tailor" }, { "pharmacy", "Herbs" }, { "doctor", "Physician" }, { "pillShop", "Pills" }, { "beastSeller", "Beasts" }, { "pottery", "Pottery" }, { "wineShop", "Wine" },
            { "antiqueShop", "Antiques" }, { "furnitureShop", "Furniture" }, { "mixed", "Dry Goods" }, { "paperMaker", "Paper" }, { "weapons", "Weapons" }, { "talismanSeller", "Talismans" }, { "moneychanger", "Silver Changed" },
            { "jewellery", "Jewellery" }, { "fishmonger", "Fish" }, { "pawnshop", "Pledges" }, { "appraisal", "Appraisals" }, { "arrayShop", "Formations" }, { "artifacts", "Artifacts" }, { "swordShop", "Swords" }, { "storage", "Storage" },
            { "forge", "Smith" }, { "joiner", "Joiner" }, { "carpenter", "Carpenter" }, { "potteryWorkshop", "Kilns" }, { "dyer", "Dyer" }, { "lanternMaker", "Lanterns" }, { "armourShop", "Armour" }, { "paperMill", "Paper Mill" },
            { "artifactWorkshop", "Artifacts" }, { "netShop", "Nets" }, { "bath", "Baths" }, { "books", "Books" }, { "teahouse", "Teahouse" }, { "inn", "Inn" }, { "restaurant", "Eatery" }, { "auctionHouse", "Auction House" }, { "drumTower", "Drum Tower" }
        };

        /// <summary>A trade as a chain ("weapons mixed") or a model's own name, or null: nothing is painted up for it.</summary>
        public static string Trade(string deal)
        {
            if (string.IsNullOrEmpty(deal)) return null; int at = deal.IndexOf(' '); string s; return trades.TryGetValue(at < 0 ? deal : deal.Substring(0, at), out s) ? s : null;
        }

        static readonly string[] small = { "of", "the", "and", "at", "on", "over", "under", "in", "to", "off", "by", "a", "an", "for", "with", "above" };

        /// <summary>A place's name as a sign painter writes it: "the hall of Hundred Pills Valley" gives "Hall of Hundred Pills Valley". Null where it is no name ("the hall", "a shop").</summary>
        public static string Place(string name)
        {
            if (string.IsNullOrEmpty(name)) return null; var words = new List<string>(name.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries)); if (words.Count == 0) return null;
            string first = words[0].ToLowerInvariant(); if (words.Count > 1 && (first == "the" || first == "a" || first == "an")) words.RemoveAt(0);
            bool proper = false; foreach (var w in words) if (char.IsUpper(w[0])) proper = true; if (!proper) return null;
            for (int i = 0; i < words.Count; i++) if (i == 0 || Array.IndexOf(small, words[i]) < 0) words[i] = char.ToUpperInvariant(words[i][0]) + words[i].Substring(1);
            return string.Join(" ", words.ToArray());
        }

        /// <summary>For a board that hangs upright: one letter under the other. Null where the name is too long to be read so.</summary>
        public static string Down(string name)
        {
            if (string.IsNullOrEmpty(name) || name.Length > 9 || name.IndexOf(' ') >= 0) return null; var s = name.ToUpperInvariant(); var o = new System.Text.StringBuilder(); for (int i = 0; i < s.Length; i++) { if (i > 0) o.Append('\n'); o.Append(s[i]); } return o.ToString();
        }
    }
}
