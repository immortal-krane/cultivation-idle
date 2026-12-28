// How a kept place is found (FoothillsSites.cs): many points are tried against its rule, the best few are tested for a
// way on foot from the nearest road, and the first that has one is taken. The way and a seat's view are kept clear of
// trunks and boulders (`kept`, which FoothillsWilds.cs asks before it plants).
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public static partial class FoothillsBuilder
    {
        /// <summary>What a place must be like: higher is better, nothing or less is no good. Looked for round a point, or over the whole square.</summary>
        sealed class Rule
        {
            public Vector2 near; public float within = 4000f, reach = 320f; public int tries = 5000;
            public System.Func<Vector2, int, float> score; public System.Func<Vector2, Vector2> front;
        }

        static readonly List<Vector3> fallsAt = new List<Vector3>(); // x, z, how far the water falls (FoothillsGround.cs)
        static bool[] kept;
        static float steepest; // the most the ground may climb under a foot, over 80 cm (Steep)
        static float[] fromRoad, fromWater, fromBuilt; // metres, while the places are being found
        static float highLand, hills;                       // what counts as high here: the top twentieth of the ground one can stand on, and the top quarter

        static void HighLand()
        {
            var all = new List<float>();
            for (float x = X0 + 50; x < X0 + FW - 50; x += 9f) for (float z = Z0 + 50; z < Z0 + FH - 50; z += 9f) { var p = new Vector2(x, z); if (!InCity(p) && !SectBounds(p) && !WaterHere(x, z) && Rise(p, 2f) < 2f && (land.plan == null || Num(land.plan, "afoot", 0) <= 0 || Owns(p))) all.Add(Hat(x, z)); }
            all.Sort(); highLand = all[(int)(all.Count * 0.95f)]; hills = all[(int)(all.Count * 0.75f)];
        }

        /// <summary>Clear of every other place, further from its own kind, and nothing hostile near a quiet seat.</summary>
        static bool Apart(Vector2 p, float room, string kind)
        {
            float own = kind == "seat" ? 180f : kind == "meeting" ? 260f : kind == "hunt" ? 200f : kind == "fish" ? 220f : 55f;
            System.Func<string, bool> fierce = k => k == "hunt" || k == "king" || k == "lair";
            foreach (var s in keptPlaces)
            {
                float d = Vector2.Distance(s.at, p), both = s.room + room;
                if (d < both + 4f || s.kind == kind && d < own) return false;
                if ((s.kind == "seat" && fierce(kind) || kind == "seat" && fierce(s.kind)) && d < both + 90f) return false;
            }
            return true;
        }

        /// <summary>The land's own ground all round it: whoever stands before a thing must not be standing over the border.</summary>
        static bool OwnsRound(Vector2 p, float r) { return Owns(p + new Vector2(r, r)) && Owns(p + new Vector2(r, -r)) && Owns(p + new Vector2(-r, r)) && Owns(p + new Vector2(-r, -r)); }

        static Reserved Reserve(System.Random rnd, string kind, string id, string name, string look, float room, Rule rule, int again = 3)
        {
            if (again == 3) { var old = AsToday(kind, id, name, look, room, rule); if (old != null) return old; }
            var got = new List<KeyValuePair<float, Vector2>>(); const float In = 50f;
            for (int t = 0; t < rule.tries; t++)
            {
                Vector2 p;
                if (rule.within < 3000f) { float a = Rand(rnd, 0, Mathf.PI * 2f), r = rule.within * Mathf.Sqrt((float)rnd.NextDouble()); p = rule.near + new Vector2(Mathf.Cos(a), Mathf.Sin(a)) * r; }
                else p = new Vector2(Rand(rnd, X0 + In, X0 + FW - In), Rand(rnd, Z0 + In, Z0 + FH - In));
                if (p.x < X0 + In || p.y < Z0 + In || p.x > X0 + FW - In || p.y > Z0 + FH - In || InCity(p) || !OwnsRound(p, room + 5f)) continue;
                int k = Cell(p.x, p.y); if (!float.IsNaN(waterAt[k]) || fromBuilt[k] < room + 1.5f || fromRoad[k] < room + 1f || shun[k] && kind != "fish" && look != "gather_dew_lotus" && !(afoot != null && kind == "secret") || Kept(p, room + 0.8f)) continue; // nor on the way to another, nor in its view
                if (afoot != null && FootNear(p, room + 4f) > rule.reach * 1.6f) continue;
                float s = rule.score(p, k); if (s > 0f && Apart(p, room, kind) && FreeOfToday(p, room)) got.Add(new KeyValuePair<float, Vector2>(s + Hash01(p, 91) * 0.15f, p));
            }
            got.Sort((a, b) => b.Key.CompareTo(a.Key));
            var tried = new List<Vector2>(); string whyNot = "";
            for (int pass = 0; pass < 3; pass++) // an easy way to any of them first, then a stiffer one, then whichever lie nearest a road
            {
                steepest = pass == 0 ? 0.56f : 0.62f; tried.Clear(); whyNot = "";
                if (pass == 2) got.Sort((a, b) => fromRoad[Cell(a.Value.x, a.Value.y)].CompareTo(fromRoad[Cell(b.Value.x, b.Value.y)]));
                foreach (var g in got)
                {
                    if (tried.Count > 40) break;
                    if (tried.Exists(q => Vector2.Distance(q, g.Value) < (rule.within < 150f ? 7f : 24f))) continue; // the same ground again
                    if (kind == "land" && feet.Exists(f => f.cat != "lot" && InFoot(f, g.Value, room + 1.5f))) continue; // a plot is nobody's back yard: the houses along a road outside a town's wall are not in fromBuilt
                    tried.Add(g.Value);
                    var site = new Reserved { id = id, kind = kind, name = name, look = look, room = room, at = g.Value, front = rule.front(g.Value).normalized, stand = StandOff(kind, room) };
                    site.way = WayTo(site, rule.reach); if (site.way == null) { if (tried.Count <= 3) whyNot += " [" + (-g.Value.x).ToString("0") + " E, " + (-g.Value.y).ToString("0") + " N: " + wayWhy + "]"; continue; }
                    Keep(site); return site;
                }
            }
            if (again == 2 && kind == "hunt") { rule.reach *= 1.7f; if (rule.within < 1000f) rule.within *= 1.5f; } // a hunting ground must be somewhere: a longer way to it, or one further off
            if (again > 0) return Reserve(rnd, kind, id, name, look, room, rule, again - 1); // an unlucky draw: what one build has, the next must have too
            report.Add("  no room for " + name + " (" + id + "): " + got.Count + " places would do, " + tried.Count + " tried for a way there" + (whyNot.Length > 0 ? "; the first of them:" + whyNot : ""));
            return null;
        }

        const string TodayFile = "../../shared/world/kept-today.json"; // unity/tools/kept-from-main.mjs
        static JsonValue todayAll; static System.DateTime todayRead;

        /// <summary>Where the kept places of today's game stand in this land: { id: [east, north, the way it faces] }; null where the land has no new places, and all is looked for as ever.</summary>
        static JsonValue TodaysSpots()
        {
            if (land.plan == null || !HasSpots || !File.Exists(TodayFile)) return null; var at = File.GetLastWriteTimeUtc(TodayFile);
            if (todayAll == null || at != todayRead) { todayAll = JsonValue.Parse(File.ReadAllText(TodayFile)); todayRead = at; } return todayAll[Region];
        }

        /// <summary>
        /// New places take ground, and the search by chance then found other ground for everything after the first it hit: half the ore, herbs, clearings and shelters of the marsh
        /// stood a mile from where players know them. So in a land with new places each is put back on its spot of today, and only looked for anew where that spot is truly gone.
        /// </summary>
        static Reserved AsToday(string kind, string id, string name, string look, float room, Rule rule)
        {
            var all = TodaysSpots(); var j = all == null ? null : all[id]; if (j == null) return null;
            var p = U(EN(j)); int k = Cell(p.x, p.y); var ahead = FwdOf((float)j.Items[2].Number); string why = null;
            if (!OwnsRound(p, 1f)) why = "it is over the border"; else if (!float.IsNaN(waterAt[k])) why = "it is under water"; else if (fromBuilt[k] < room + 0.5f) why = "something is built " + fromBuilt[k].ToString("0.0") + " m off"; else if (fromRoad[k] < room * 0.6f) why = "a road runs " + fromRoad[k].ToString("0.0") + " m off";
            var near = keptPlaces.Find(s => Vector2.Distance(s.at, p) < s.room + room && s.kind != "hunt" && kind != "hunt"); if (why == null && near != null) why = near.name + " lies there";
            if (why == null)
            {
                var site = new Reserved { id = id, kind = kind, name = name, look = look, room = room, at = p, stand = StandOff(kind, room) }; site.front = site.Sat ? ahead : -ahead;
                string wasShut = "is not known";
                // Today's own way first, where it still starts on a road and a foot still holds all along it.
                if (j.Items.Count > 3)
                {
                    steepest = 0.75f; var was = new List<Vector2>(); var flat = j.Items[3].Items; for (int i = 0; i + 1 < flat.Count; i += 2) was.Add(U(new Vector2((float)flat[i].Number, (float)flat[i + 1].Number)));
                    if (was.Count > 1 && (fromRoad[Cell(was[0].x, was[0].y)] < 3f || afoot != null)) { walkedToday = true; bool holds = Holds(was, site, 0f); walkedToday = false; if (holds) { site.way = was; Keep(site); return site; } wasShut = holdsWhy; }
                    else wasShut = "starts " + fromRoad[Cell(was[0].x, was[0].y)].ToString("0.0") + " m from any road, at " + (-was[0].x).ToString("0") + " E, " + (-was[0].y).ToString("0") + " N";
                }
                if (j.Items.Count > 3)
                {
                    setOffAt = U(EN(j.Items[3])); foreach (float climb in new[] { 0.56f, 0.62f, 0.75f }) { steepest = climb; site.way = WayTo(site, 900f); if (site.way != null) break; } setOffAt = Vector2.zero;
                    if (site.way != null) { report.Add("  today's way to " + name + " (" + id + ") goes round: it " + wasShut); Keep(site); return site; }
                }
                foreach (float climb in new[] { 0.56f, 0.62f, 0.75f }) { steepest = climb; site.way = WayTo(site, Mathf.Max(rule.reach * 1.7f, 700f)); if (site.way != null) { Keep(site); return site; } }
                why = "no way there: " + wayWhy + "; today's own " + wasShut;
            }
            report.Add("  NOT AS TODAY: " + name + " (" + id + ") at " + (-p.x).ToString("0") + " E, " + (-p.y).ToString("0") + " N: " + why); return null;
        }

        /// <summary>What is looked for anew leaves the spots alone that those after it are still to be put back on.</summary>
        static bool FreeOfToday(Vector2 p, float room)
        {
            var all = TodaysSpots(); if (all == null) return true;
            foreach (string id in all.Keys) if ((U(EN(all[id])) - p).sqrMagnitude < (room + 14f) * (room + 14f)) return false; return true;
        }

        /// <summary>How far in front of a thing one stands to use it: an outcrop is broad, a seat is sat on.</summary>
        static float StandOff(string kind, float room)
        {
            switch (kind) { case "ore": return 2.5f; case "wood": return 2.2f; case "herb": return 1.9f; case "secret": return 1.5f; case "seat": case "fish": return 1.2f; default: return room * 0.85f; }
        }

        static void Keep(Reserved s)
        {
            keptPlaces.Add(s); Open(s.at, s.room, s.kind == "hunt" ? 0f : 0.22f);
            var c = s.at + s.Near * (s.stand + 3f); if (s.kind != "hunt" && s.room < 10f) for (float x = -6f; x <= 6f; x += 0.8f) for (float z = -6f; z <= 6f; z += 0.8f) if (x * x + z * z < 36f) kept[Cell(c.x + x, c.y + z)] = true; // no leaves in front of the camera
            foreach (var p in s.way) for (float x = -1.6f; x <= 1.6f; x += 0.8f) for (float z = -1.6f; z <= 1.6f; z += 0.8f) kept[Cell(p.x + x, p.y + z)] = true;
            if (s.way.Count > 2) Walked("the way to " + s.name, s.way.ToArray());
        }

        /// <summary>A way on foot from the nearest road or path: dry, nowhere steeper than a foot holds, round every wall and yard; or null.</summary>
        static string wayWhy = "", holdsWhy = ""; // why the last way tried did not hold, for the report
        static Vector2 setOffAt; // where today's way leaves its road, for one that has to go round something new
        static List<Vector2> WayTo(Reserved s, float within)
        {
            Vector2 stand = s.at + s.Near * s.stand, to = stand + s.Near * 3f; // not through the thing itself
            var from = Vector2.zero; float best = within;
            foreach (var r in roads)
                for (int i = 0; i < r.pts.Count; i += 3)
                {
                    var p = r.pts[i]; float d = Vector2.Distance(p, to); if (d >= best || InCity(p) || fromWater[Cell(p.x, p.y)] < 8f) continue; // not from a bridge's end
                    d += WetLine(p, to) * 6f; if (d < best && !feet.Exists(f => f.cat != "wall" && f.cat != "lot" && InFoot(f, p, 1f))) { best = d; from = p; } // nor from under a roof: a lane that runs up to a workshop ends inside it
                }
            if (setOffAt != Vector2.zero) from = setOffAt;
            if (from == Vector2.zero && afoot == null) { wayWhy = "no road within " + within.ToString("0") + " m"; return null; }
            if (from == Vector2.zero) from = to;
            var held = new List<int>(); // either end may be somebody's verge
            foreach (var p in new[] { from, to }) for (int x = -3; x <= 3; x++) for (int z = -3; z <= 3; z++) { int k = Cell(p.x + x, p.y + z); if (shun[k]) { shun[k] = false; held.Add(k); } }
            var strip = new List<int>(); // going round a building (TurnShut): its own ground stays shut, the strip beside its walls is let go, or round it costs as much as through
            if (round != null)
            {
                for (int i = held.Count - 1; i >= 0; i--) { var q = new Vector2(X0 + held[i] % FW, Z0 + held[i] / FW); if (InFoot(round, q, 0.9f)) { shun[held[i]] = true; held.RemoveAt(i); } }
                for (int x = -9; x <= 9; x++) for (int z = -9; z <= 9; z++) { var q = round.c + new Vector2(x, z); int k = Cell(q.x, q.y); if (shun[k] && used[k] == 0 && InFoot(round, q, 3.2f) && !feet.Exists(f => f.cat != "wall" && f.cat != "lot" && InFoot(f, q, 1.4f))) { shun[k] = false; strip.Add(k); } }
            }
            var line = Route(from, to, 0.4f, false); line.Add(stand); var way = Resample(Chaikin(line, 2), 2f); float body = s.kind == "seat" || s.kind == "fish" || s.kind == "hunt" ? 0f : Mathf.Min(s.stand, 3f) - 0.35f;
            foreach (int k in held) shun[k] = true;
            bool holds = Holds(way, s, body); foreach (int k in strip) shun[k] = true;
            if (holds && (afoot == null || from != to)) return way; if (afoot == null) { wayWhy = "from the road at " + (-from.x).ToString("0") + " E, " + (-from.y).ToString("0") + " N the way " + holdsWhy; return null; }
            way = Walk(to, within * 1.6f); if (way == null) return null; way.Add(stand); way = Resample(Chaikin(way, 1), 2f); return Holds(way, s, body) ? way : null;
        }

        static Foot round; // the building a way is to go round, while TurnShut asks for one

        /// <summary>
        /// A clearing that looks to its road through a building (a lookout's pavilion five metres off holds the very spot one stands on) turns to the
        /// nearest open side and gets a way there round the walls. After every place is chosen, so that none of them moves for it.
        /// </summary>
        static void TurnShut()
        {
            foreach (var s in keptPlaces)
            {
                if (s.kind != "meeting" || s.way == null) continue; System.Func<Vector2, Foot> into = d => { for (float m = s.stand - 1f; m <= s.stand + 3f; m += 1f) { var q = s.at + d * m; var hit = feet.Find(f => f.cat != "wall" && f.cat != "lot" && InFoot(f, q, 0.8f)); if (hit != null) return hit; } return null; };
                round = into(s.front); if (round == null) continue; var was = s.front; float yaw = YawOfDir(was), had = steepest; steepest = 0.62f; List<Vector2> way = null; string why = "every side is shut"; int turned = 0;
                for (int i = 1; i < 24 && way == null; i++) { turned = (i % 2 == 0 ? -1 : 1) * ((i + 1) / 2) * 15; s.front = FwdOf(yaw + turned); if (into(s.front) != null) continue; way = WayTo(s, 90f); if (way != null && way.Exists(p => InFoot(round, p, 0.5f))) { way = null; wayWhy = "it still goes through"; } if (way == null) why = wayWhy; }
                steepest = had; string at = (-s.at.x).ToString("0") + " E, " + (-s.at.y).ToString("0") + " N"; round = null;
                if (way == null) { s.front = was; report.Add("    " + s.name + " at " + at + " looks into a building and could not be turned: " + why); continue; }
                int old = walkedWays.FindIndex(w => w.Value.Length == s.way.Count && Vector2.Distance(w.Value[0], s.way[0]) < 0.1f && Vector2.Distance(w.Value[w.Value.Length - 1], s.way[s.way.Count - 1]) < 0.1f);
                if (old >= 0) { int said = placeWays.IndexOf(WayLine(walkedWays[old].Key, walkedWays[old].Value)); walkedWays[old] = new KeyValuePair<string, Vector2[]>(walkedWays[old].Key, way.ToArray()); if (said >= 0) placeWays[said] = WayLine(walkedWays[old].Key, walkedWays[old].Value); } s.way = way;
                foreach (var p in way) for (float x = -1.6f; x <= 1.6f; x += 0.8f) for (float z = -1.6f; z <= 1.6f; z += 0.8f) kept[Cell(p.x + x, p.y + z)] = true;
                report.Add("    " + s.name + " at " + at + " turned " + turned + " degrees, to come to it round a building");
            }
        }

        /// <summary>Whether a foot holds all along a way: dry, not too steep, through nobody's yard.</summary>
        static bool walkedToday; // a way players walk today: only a thing built right in it shuts it, not the strip kept free beside a wall
        static bool Holds(List<Vector2> way, Reserved s, float body)
        {
            for (int i = 0; i < way.Count; i++)
            {
                System.Func<string, bool> no = what => { holdsWhy = what + " at " + (-way[i].x).ToString("0") + " E, " + (-way[i].y).ToString("0") + " N (" + (i * 2) + " m of " + (way.Count * 2) + ")"; return false; };
                if (WaterHere(way[i].x, way[i].y)) return no("is in water"); if (Vector2.Distance(way[i], s.at) < body) return no("runs into the thing itself");
                for (int n = 0; i > 0 && n < 4; n++) if (Steep(Vector2.Lerp(way[i - 1], way[i], n / 4f), (way[i] - way[i - 1]).normalized)) return no("is too steep" + (Gorge(way[i].x, way[i].y) ? ", on a gorge's or a fall's wall" : ""));
                if (i > 2 && i < way.Count - 3 && (walkedToday ? feet.Exists(f => f.cat != "wall" && f.cat != "lot" && InFoot(f, way[i], 0.4f)) : shun[Cell(way[i].x, way[i].y)])) return no("crosses ground that is kept off");
            }
            return true;
        }

        /// <summary>Whether a foot would slip here: the ground under it, or just to either side, climbs too fast.</summary>
        static bool Steep(Vector2 p, Vector2 along)
        {
            var side = new Vector2(-along.y, along.x);
            for (int i = -1; i <= 1; i++) { var q = p + side * i * 0.4f; float x = Hat(q.x + 0.4f, q.y) - Hat(q.x - 0.4f, q.y), z = Hat(q.x, q.y + 0.4f) - Hat(q.x, q.y - 0.4f); if (x * x + z * z > steepest * steepest) return true; }
            return false;
        }

        static Vector2 ToRoad(Vector2 p) { Vector2 at, dir; return NearRoad(p, 200f, out at, out dir) ? at - p : Down(p); }

        // ------------------------------------------------------------------ what is seen from there

        /// <summary>How far a seated eye sees one way before the land or a building closes it off.</summary>
        static float Sight(Vector2 p, Vector2 d)
        {
            float eye = Hat(p.x, p.y) + 1f; const float Most = 420f;
            for (float t = 5f; t < Most; t += t < 60f ? 3f : 10f)
            {
                var q = p + d * t; if (q.x < X0 || q.y < Z0 || q.x > X0 + FW - 1 || q.y > Z0 + FH - 1) return t;
                float trees = t > 55f && WoodNoise(q) > 0.5f && !WaterHere(q.x, q.y) ? 11f : 0f; // beyond what a seat's view is kept clear of
                if (Hat(q.x, q.y) + trees > eye + t * 0.05f || t < 80f && used[Cell(q.x, q.y)] != 0 && feet.Exists(f => (f.c - q).sqrMagnitude < 900f && InFoot(f, q, 0.5f))) return t;
            }
            return Most;
        }

        /// <summary>The mean of five looks across the way one faces.</summary>
        static float Outlook(Vector2 p, Vector2 d) { float yaw = YawOfDir(d), s = 0; for (int i = -2; i <= 2; i++) s += Sight(p, FwdOf(yaw + i * 14f)); return s / 5f; }

        static Vector2 BestOutlook(Vector2 p) { var best = Vector2.up; float most = -1; for (int a = 0; a < 12; a++) { var d = FwdOf(a * 30f); float s = Outlook(p, d); if (s > most) { most = s; best = d; } } return best; }

        /// <summary>The way to the nearest water within r, or downhill where there is none.</summary>
        static Vector2 ToWater(Vector2 p, float r)
        {
            for (float t = 1f; t <= r; t += 0.7f) for (int a = 0; a < 24; a++) { var d = FwdOf(a * 15f); if (WaterHere(p.x + d.x * t, p.y + d.y * t)) return d; }
            return Down(p);
        }

        static float Uphill(Vector2 p, float r) { var u = -Down(p); return (Hat(p.x + u.x * r, p.y + u.y * r) - Hat(p.x, p.y)) / r; }

        /// <summary>No trunks in what a seat looks out over: a wedge, wider as it goes.</summary>
        static void ClearView(Vector2 p, Vector2 d, float length)
        {
            var side = new Vector2(-d.y, d.x);
            for (float t = 1f; t < length; t += 0.8f) { float half = 2f + t * 0.36f; for (float a = -half; a <= half; a += 0.8f) { var q = p + d * t + side * a; kept[Cell(q.x, q.y)] = true; } }
        }

        /// <summary>Ground that a trunk or a boulder of this radius must leave alone.</summary>
        static bool Kept(Vector2 p, float r = 0f)
        {
            if (kept == null) return false;
            if (r >= 1f) for (int a = 0; a < 8; a++) if (kept[Cell(p.x + Mathf.Cos(a * 0.785f) * r, p.y + Mathf.Sin(a * 0.785f) * r)]) return true;
            return kept[Cell(p.x, p.y)];
        }
    }
}
