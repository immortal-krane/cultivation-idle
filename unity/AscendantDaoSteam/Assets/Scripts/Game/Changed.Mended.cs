// Pieces of a new place that stood where nobody could see them: under the ground, inside a rock, in the bank instead of the water
// (docs/world-plan/finish/patches/after-e6-hidden-rewards.md). A piece is put down when its land is built (Editor/LandSpots.cs), and a land takes
// long to build. So the game moves what still stands at the old spot. A land built since then has the right spot from its plan, and is left alone.
//
// A line: place|piece|where it stood, "east,north"|where it belongs|how much higher|its size|how the ground falls there, by a metre along Unity's x and z.
// The last two may be missing. -nomended: everything as it was.
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    static class Mended
    {
        static readonly string[] Lines =
        {
            "ghostlightFens:eelward|did:set1+not:did:draw1|-1435.17,-5613.66|-1411.2,-5625.7|0",
            "ghostlightFens:eelward|did:set2+not:did:draw2|-1458.58,-5583.37|-1472.6,-5561.4|0",
            "ghostlightFens:eelward|did:set3+not:did:draw3|-1444.05,-5547.95|-1460,-5545.9|0",
            "redDust:dryAqueduct|channelWater|1199.08,-1190.23|1199.08,-1190.23|1.35",
            "redDust:templeOfUndeliveredLetters|courierCap|483.44,-1366.5|483.8,-1372.4|1.33",
            "leviathanCoast:driftrow|houseLamp|9475.93,1479.74|9479.2,1477|1.6",
            "soulValley:soulKilns|basketsInARow|-2756.35,3057.53|-2741,3057|-1.43",
            "southernWilds:walkingGrove|stop:flat+ribbonTied|7581.26,-6557.42|7573.41,-6565.11|2.6|1.35",
            "southernWilds:walkingGrove|stop:stream+ribbonTied|8004.86,-6823.8|7994.29,-6820.85|1.96|1.35",
            "southernWilds:walkingGrove|stop:slope+ribbonTied|7486.2,-6456.86|7489.15,-6446.29|4.13|1.35",
            "southernWilds:walkingGrove|stop:crest+ribbonTied|7729.14,-6124.2|7739.71,-6127.15|2.9|1.35",
            "frostpeak:sledOfLittleBells|stop:pond|3947.89,591.37|3947.89,591.37|0.07|1|0.001,-0.062",
            "frostpeak:sledOfLittleBells|stop:pond|3951.71,587.72|3951.71,587.72|0.07|1|-0.058,-0.075",
            "frostpeak:sledOfLittleBells|stop:inn|426.41,1808.22|426.41,1808.22|0.15|1|-0.032,-0.103",
            "frostpeak:sledOfLittleBells|stop:inn|426.53,1802.94|426.53,1802.94|0.15|1|-0.096,0.012",
            "frostpeak:sledOfLittleBells|stop:wood|1713.59,2323.78|1713.59,2323.78|0.07|1|0.103,0.268",
            "frostpeak:sledOfLittleBells|stop:wood|1713.47,2329.06|1713.47,2329.06|0.07|1|0.015,0.153",
            "frostpeak:sledOfLittleBells|stop:steps|-206.66,2056.31|-206.66,2056.31|0.25|1|-0.17,0.08",
            "frostpeak:sledOfLittleBells|stop:steps|-202.15,2059.06|-202.15,2059.06|0.25|1|-0.081,0.124",
        };
        static readonly bool off = Route.Flag("-nomended");

        /// <summary>Before anything else is made of the piece.</summary>
        internal static void Settle(Changed c)
        {
            if (off || string.IsNullOrEmpty(c.place) || c.id == null) return; string key = c.place + "|" + c.id + "|"; var go = c.transform;
            foreach (string line in Lines)
            {
                if (!line.StartsWith(key, System.StringComparison.Ordinal)) continue; var r = line.Split('|'); Vector2 was = Pair(r[2]), now = Pair(r[3]);
                if (new Vector2(go.position.x + was.x, go.position.z + was.y).sqrMagnitude > 0.25f) continue; // east is Unity's -x, north its -z
                go.position = new Vector3(-now.x, go.position.y + Number(r[4]), -now.y); if (r.Length > 5) go.localScale *= Number(r[5]);
                if (r.Length > 6) { Vector2 fall = Pair(r[6]); go.rotation = Quaternion.FromToRotation(Vector3.up, new Vector3(-fall.x, 1f, -fall.y)) * go.rotation; }
                return;
            }
        }

        static float Number(string s) { return float.Parse(s, NumberStyles.Float, CultureInfo.InvariantCulture); }
        static Vector2 Pair(string s) { int i = s.IndexOf(','); return new Vector2(Number(s.Substring(0, i)), Number(s.Substring(i + 1))); }
    }
}
