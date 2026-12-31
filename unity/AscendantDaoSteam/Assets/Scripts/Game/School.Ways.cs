// Ways of people of the new places that went through a stair, a wall, a tree or down a cliff, led round it (docs/world-plan/finish/ways-mend.mjs).
// Where somebody walks is written on the Land when a land is built (Editor/LandSpots.cs), and a land takes long to build. So the game brings the
// mended ways along, in Resources/WaysMended.txt, and lays them over a plan that still has the old one: as many points, and as long. A land built
// since then has the mended way itself, and nothing is done to it. And who walks steps up on a low floor. -noways: everything as it was.
//
// A line: place|person|which part of the day|points of the old way|its length|the new way, "east,north east,north ...", or "at east,north facing up"
// for one who cannot be led round and stands there. No person: one of the nameless who go along with a place that moves (School.Roams.cs), known by
// their old way alone. Such a place is mended as it is laid out, before it is put at its stop, and its ways are clear at every stop.
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        static Dictionary<string, List<string[]>> mended;
        /// <summary>How many parts of days were mended since the game began (the check asks).</summary>
        internal static int WaysLaid { get; private set; }

        static void Mend(Place p, One one)
        {
            if (!p.Spot || flat) return; if (mended == null) mended = Mendings();
            List<string[]> rows; if (!mended.TryGetValue(p.name + "|" + one.id, out rows)) return;
            foreach (var r in rows)
            {
                int nth; float points, length; if (!int.TryParse(r[2], NumberStyles.Integer, CultureInfo.InvariantCulture, out nth) || nth < 0 || nth >= one.day.Count || !Number(r[3], out points) || !Number(r[4], out length)) continue;
                var t = one.day[nth]; if (t.walk == null || t.walk.Length != (int)points || Mathf.Abs(t.length - length) > 0.15f) continue; // not the way that was mended
                var part = r[5].Split(' '); Vector3 q;
                if (part[0] == "at")
                {
                    float facing, up; if (part.Length < 4 || !Pair(part[1], out q) || !Number(part[2], out facing) || !Number(part[3], out up)) continue;
                    t.walk = null; t.length = 0f; t.at = q; t.yaw = facing + 180f; t.up = up; t.does = "stands"; WaysLaid++; continue;
                }
                var way = new List<Vector3>(); foreach (var s in part) if (Pair(s, out q)) way.Add(q); if (way.Count != part.Length || way.Count < 2) continue;
                t.walk = way.ToArray(); t.at = t.walk[0]; t.length = 0f; for (int i = 1; i < t.walk.Length; i++) t.length += Vector3.Distance(t.walk[i - 1], t.walk[i]); WaysLaid++;
            }
        }

        /// <summary>What a walker has under their feet: a floor, a step or a board of 0.04 to 0.44 m where there is one, or else the ground. The ground alone let every low step swallow their feet.</summary>
        static bool UnderFoot(Vector3 want, out Vector3 at) { return !flat && Level(want, 0.24f, 0.2f, out at) || Level(want, 0f, out at); }
        static readonly bool flat = Route.Flag("-noways");

        /// <summary>Up a step or down one within a quarter of a second or so, and not in one picture. What is further is where they are now to be.</summary>
        static float Tread(float from, float to) { return flat || Mathf.Abs(to - from) > 0.6f ? to : Mathf.MoveTowards(from, to, Time.deltaTime * 1.6f); }

        static bool Number(string s, out float v) { return float.TryParse(s, NumberStyles.Float, CultureInfo.InvariantCulture, out v); }
        static bool Pair(string s, out Vector3 at) { at = default(Vector3); var x = s.Split(','); float e, n; if (x.Length != 2 || !Number(x[0], out e) || !Number(x[1], out n)) return false; at = new Vector3(-e, 0f, -n); return true; }

        static Dictionary<string, List<string[]>> Mendings()
        {
            var all = new Dictionary<string, List<string[]>>(); var text = Resources.Load<TextAsset>("WaysMended"); if (text == null) return all;
            foreach (var line in text.text.Split('\n')) { var r = line.Trim().Split('|'); if (r.Length != 6) continue; string k = r[0] + "|" + r[1]; List<string[]> l; if (!all.TryGetValue(k, out l)) all[k] = l = new List<string[]>(); l.Add(r); }
            return all;
        }
    }
}
