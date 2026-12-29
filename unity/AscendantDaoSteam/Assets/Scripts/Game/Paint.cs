// Which of the newer paints of ground, rock and water are on. Each is one number a shader reads, 1 on and 0 as before; where a shader
// does not know a name, nothing happens. All of it is worked out as it is drawn, so no land has to be built again.
//
//   -nopaint ruts,stone     without these (or "all")
//   -paint test             each view (ViewTour.cs) is drawn with and without each paint, and says how much of the picture it changes
//   -paint test:ruts,foam   only these; a view where one of them changes nothing says FAIL
//   -paintcost ruts         each view that stands still is timed with and without it by turns
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Paint
    {
        /// <summary>ruts: wheel tracks on cart roads. stone: rock that is not drawn out. moss: on rock in the shade. banks: the wet edge of rivers, lakes and sea rocks.
        /// mud: a dark belt round marsh water. foam: thinner, broken lines at a shore. coral: seen in its colours through the water. lawns: grass that is not one even green. drifts: ripples in snow.
        /// edge: the sea's wet line without squares in it. cracks: dry ground split into plates, in Ember alone.
        /// wetrock: the wet band on rock at the water, darker and a little glossy.</summary>
        static readonly string[] Names = { "ruts", "stone", "moss", "banks", "mud", "foam", "coral", "lawns", "drifts", "edge", "cracks", "wetrock" };
        static readonly int[] Ids = Array.ConvertAll(Names, n => Shader.PropertyToID("_Paint" + char.ToUpperInvariant(n[0]) + n.Substring(1)));
        static readonly float[] now = new float[Names.Length];
        static string[] tested;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]
        static void Boot()
        {
            var off = Route.Names("-nopaint"); var asked = Route.Arg("-paint"); tested = null;
            if (asked != null && asked.StartsWith("test", StringComparison.Ordinal)) tested = asked.Length > 5 ? asked.Substring(5).Split(',') : Names;
            for (int i = 0; i < Names.Length; i++) Set(i, Array.IndexOf(off, Names[i]) >= 0 || Array.IndexOf(off, "all") >= 0 ? 0f : 1f);
        }

        static void Set(int i, float much) { now[i] = much; Shader.SetGlobalFloat(Ids[i], much); }

        /// <summary>Whether it is on, for whoever makes something ready for it.</summary>
        public static bool On(string name) { int i = Array.IndexOf(Names, name); return i >= 0 && now[i] > 0f; }

        /// <summary>For the views, with -paintcost: what each of these costs, with and without by turns, so that a computer growing busier is not taken for it.</summary>
        public static IEnumerator Cost(string view, List<string> said)
        {
            foreach (var name in Route.Names("-paintcost"))
            {
                int i = Array.IndexOf(Names, name); if (i < 0) { said.Add(view + ": FAIL no paint is called " + name); continue; }
                float was = now[i]; var with = new List<float>(); var without = new List<float>();
                for (int turn = 0; turn < 12; turn++)
                {
                    Shader.SetGlobalFloat(Ids[i], turn % 2 == 0 ? was : 0f); for (int f = 0; f < 6; f++) yield return null;
                    var into = turn % 2 == 0 ? with : without; float end = Time.realtimeSinceStartup + 1f; while (Time.realtimeSinceStartup < end) { yield return null; into.Add(Time.unscaledDeltaTime * 1000f); }
                }
                Shader.SetGlobalFloat(Ids[i], was); with.Sort(); without.Sort(); float a = with[with.Count / 2], b = without[without.Count / 2];
                said.Add(view + ": " + string.Format(CultureInfo.InvariantCulture, "{0} costs {1:0.00} ms: {2:0.00} with it, {3:0.00} without", name, a - b, a, b));
            }
        }

        /// <summary>For the views, when -paint test was asked for: the same moment with and without each. What moves by itself is taken off.</summary>
        public static string Said(Camera lens)
        {
            if (tested == null) return ""; string said = "";
            foreach (var name in tested)
            {
                int i = Array.IndexOf(Names, name); if (i < 0) { said += "; FAIL no paint is called " + name; continue; }
                float was = now[i], other, restless; GroundHow.Compare(lens, () => Shader.SetGlobalFloat(Ids[i], 0f), () => Shader.SetGlobalFloat(Ids[i], was), out other, out restless);
                bool all = tested.Length == Names.Length; // of all of them a view shows only some: then it only tells
                said += string.Format(CultureInfo.InvariantCulture, "; {0}{1} {2:0.0}% ({3:0.0}% by itself)", all ? "" : other >= 0.5f ? "PASS " : "FAIL ", name, other, restless);
            }
            return said;
        }
    }
}
