// The dealing of houses (Assets/Scripts/Core/HouseLook.cs), tried on streets of plots with the kit's own houses: fewer of a kind door by door,
// nothing taken that does not fit, the same land each time, and no land built of another land's houses.
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using AscendantDao.Crossplay;
using AscendantDao.Game;

static class LookTests
{
    struct House { public string name; public float w, d; public int wealth, storeys; public bool shop; }

    /// <summary>The builder's own measure of a fit (FoothillsKits.cs, Fitting), for the houses one land may use.</summary>
    static List<HouseLook.Offer> Fits(List<House> kit, float w, float d, int wealth, int storeys)
    {
        var got = new List<HouseLook.Offer>();
        foreach (var h in kit)
        {
            float sx = w / h.w, sz = d / h.d; if (sx < 0.8f || sx > 1.25f || sz < 0.8f || sz > 1.25f) continue;
            got.Add(new HouseLook.Offer { name = h.name, score = (float)(Math.Abs(Math.Log(sx)) + Math.Abs(Math.Log(sz)) + 2 * Math.Max(0, 0.9 - Math.Min(sx, sz)) + Math.Abs(h.wealth - wealth) * 0.12 + (h.storeys != storeys ? 0.15 : 0) + (h.shop ? 0.3 : 0)) });
        }
        return got;
    }

    /// <summary>Two rows of plots across a street, 11 m apart: how many stand next to their like, and what was taken.</summary>
    static int Street(List<House> kit, bool look, float[][] plots, out List<string> took, out float worst)
    {
        took = new List<string>(); worst = 0f; var at = new List<float[]>(); int twins = 0;
        for (int i = 0; i < 80; i++)
        {
            var p = plots[i * 7 % plots.Length]; float x = i / 2 * 11f, y = i % 2 * 16f; var fits = Fits(kit, p[0], p[1], 1, 1); if (fits.Count == 0) continue;
            var near = new List<HouseLook.Beside>(); for (int k = 0; k < at.Count; k++) near.Add(new HouseLook.Beside { name = took[k], far = (float)Math.Sqrt((at[k][0] - x) * (at[k][0] - x) + (at[k][1] - y) * (at[k][1] - y)) });
            float best = fits.Min(o => o.score); int c = look ? HouseLook.Choose(fits, near) : fits.FindIndex(o => o.score == best); worst = Math.Max(worst, fits[c].score - best);
            foreach (var n in near) if (n.name == fits[c].name && n.far < 12f) twins++;
            took.Add(fits[c].name); at.Add(new[] { x, y });
        }
        return twins;
    }

    public static void Run(Action<string, string, string> check, string kitFile, string shared)
    {
        void Is(string what, object got, object want) { check("the dealing of houses: " + what, "" + got, "" + want); }
        var offers = new[] { new HouseLook.Offer { name = "a", score = 0.1f }, new HouseLook.Offer { name = "b", score = 0.3f }, new HouseLook.Offer { name = "c", score = 0.6f } };
        HouseLook.Beside[] by(params object[] o) { var l = new List<HouseLook.Beside>(); for (int i = 0; i < o.Length; i += 2) l.Add(new HouseLook.Beside { name = (string)o[i], far = Convert.ToSingle(o[i + 1]) }); return l.ToArray(); }
        Is("alone, the best fit stands", HouseLook.Choose(offers, by()), 0); Is("next door to its like, the next best", HouseLook.Choose(offers, by("a", 9f)), 1);
        Is("far from its like it stands all the same", HouseLook.Choose(offers, by("a", 44f)), 0); Is("what fits badly is never taken", HouseLook.Choose(offers, by("a", 5f, "b", 5f, "a", 9f, "b", 9f)) == 2, false);
        Is("nothing to choose from", HouseLook.Choose(new HouseLook.Offer[0], by()), -1);

        // Whose houses, how worn, how deep a yard: out of the place alone, and by what the people have.
        int[] worn = new int[3], n = new int[3]; var yards = new int[3]; bool same = true, inside = true;
        for (int i = 0; i < 3000; i++)
        {
            float e = i * 13.7f - 9000f, o = i * 5.3f + 40f; for (int w = 0; w < 3; w++) { int k = HouseLook.Wear(w, e, o); same &= k == HouseLook.Wear(w, e, o); inside &= k >= 0 && k <= 2; if (k > 0) worn[w]++; }
            yards[HouseLook.YardFrom(3, 0, e, o)]++; n[(int)(HouseLook.Share(e, o, 1u) * 3f)]++;
        }
        Is("a house wears the same each time", same && inside, true); Is("the poor's houses are the more worn", worn[0] > worn[1] && worn[1] > worn[2] && worn[2] > 300, true);
        Is("the shares fall evenly", n.All(q => q > 900 && q < 1100) && yards.All(q => q > 900 && q < 1100), true);
        bool breath = true; foreach (HouseLook.Climate c in Enum.GetValues(typeof(HouseLook.Climate))) for (int w = 0; w < 3; w++) foreach (float t in HouseLook.Tint(c, w)) breath &= t > 0.75f && t < 1.1f; Is("weather is a breath of colour, not another paint", breath, true);
        Is("a plain dwelling is always the land's own", HouseLook.OwnShare(true, 1), 1f); Is("in a dry city the poor build of earth and few of the rich do", HouseLook.EarthShare(0) > HouseLook.EarthShare(1) && HouseLook.EarthShare(1) > HouseLook.EarthShare(2), true);
        Is("a rich house stands on stone anywhere", Enum.GetValues(typeof(HouseLook.Climate)).Cast<HouseLook.Climate>().All(c => HouseLook.Under(c, 2) == HouseLook.Base.Stone), true); Is("a poor one in the marsh on posts", HouseLook.Under(HouseLook.Of("blackwindMarsh"), 0), HouseLook.Base.Posts);

        // Each land's plan: its weather is known, and its houses are today's. The owner knows these streets: whoever gives a town another style, or deals a land's houses anew ("mixed"), needs a yes first. Reed Landing may wear the water town's houses: the owner, 25 December, "Yes, try one".
        const string Today = "blackwindMarsh: its farms, willowmere: paddyford, willowmere: dykeEnd, willowmere: millrace, willowmere: goosewater"; // built of the Foothills' houses today
        string regions = Path.Combine(shared, "..", "unity", "AscendantDaoSteam", "Assets", "World", "Regions"); var strange = new List<string>(); int lands = 0;
        foreach (var file in Directory.GetFiles(regions, "*.json").OrderBy(f => f, StringComparer.Ordinal))
        {
            string id = Path.GetFileNameWithoutExtension(file); if (id == "foothills" || id == "azureFoothills") continue; lands++; if (!HouseLook.Lands.Contains(id) && id != "soulValley") strange.Add(id + ": no weather");
            var lay = JsonValue.Parse(File.ReadAllText(file))["layout"]; foreach (var t in lay["towns"].Items) if (t["style"] == null) strange.Add(id + ": " + t["site"].AsString()); if (lay["farmsteads"] == null && id != "willowmere") strange.Add(id + ": its farms"); if (lay["mixed"] != null) strange.Add(id + ": dealt anew");
        }
        Is("every land keeps the houses it has today", string.Join(", ", strange), Today); Is("lands looked at", lands, 15);

        if (kitFile == null || !File.Exists(kitFile)) return;
        var all = new List<House>(); foreach (var v in JsonValue.Parse(File.ReadAllText(kitFile))["variants"].Items)
        {
            string name = v["name"].AsString(), k = v["kit"].AsString(); if (k != "res" && k != "shop" || name.EndsWith("Open")) continue;
            all.Add(new House { name = name, shop = k == "shop", w = (float)v["w"].Number, d = (float)v["d"].Number, wealth = (int)v["wealth"].Number, storeys = (int)v["storeys"].Number });
        }
        var plain = all.Where(h => h.name.StartsWith("res") || h.name.StartsWith("shop")).ToList(); var plots = new[] { new[] { 8.4f, 9f }, new[] { 11f, 6.2f }, new[] { 6.5f, 11.4f }, new[] { 8.6f, 8.8f }, new[] { 10.4f, 6f }, new[] { 6.1f, 11f }, new[] { 12f, 6.8f } };
        List<string> before, after, again; float w0, w1; int was = Street(plain, false, plots, out before, out w0), now = Street(plain, true, plots, out after, out w1); Street(plain, true, plots, out again, out w0);
        Is("a street built twice is the same", after.SequenceEqual(again), true); Is("it has more kinds of house in it", after.Distinct().Count() > before.Distinct().Count(), true); Is("and fewer of a kind next door (" + was + " before, " + now + " now)", now * 2 <= was, true); Is("each still fits its plot", w1 <= HouseLook.Band + 0.0001f, true);
        // One size of plot all along: Ember's and the Red Dust's cities, where one house stood 148 times.
        var row = new[] { new[] { 8.4f, 9f } }; was = Street(plain, false, row, out before, out w0); now = Street(plain, true, row, out after, out w1); Is("on plots all of one size too (" + was + " before, " + now + " now)", now < was && after.Distinct().Count() > 1, true);
        foreach (string dust in new[] { "wtDustDeepHouse", "wtDustTallHouse", "wtDustLongHouse", "wtDustShopLow", "wtDustShopTall", "wtDustHall" }) { var h = all.Find(o => o.name == dust); Is(dust + " stands on a tiled house's plot", h.name != null && plain.Exists(o => Math.Abs(o.w - h.w) < 0.1f && Math.Abs(o.d - h.d) < 0.1f && o.shop == h.shop), true); }
    }
}
