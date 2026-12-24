// How the towns of the land underfoot are today, as the engine tells it with who is there (src/steam/folk.ts, "townsToday"; Folk.cs hears it
// every few seconds): a festival, an enemy before the land's settlement, or that one fallen; the towns whose families know the
// cultivator; and which day it is. The crowd (Crowd.Day.cs), the doors (Doorway.cs) and the stalls (Closing.cs) go by it.
// Only one settlement of a land is ever struck: the one that goes by the land's own name. Its villages have their days as ever.
//
// Compiled outside Unity; not seen there yet (docs/world-plan/improve/PEOPLE.md).
using System;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class TownNews
    {
        /// <summary>The land it is told of, or "" while nothing is.</summary>
        public static string Land { get; private set; } = "";
        /// <summary>The festival of today by its id, or "": the same in every land.</summary>
        public static string Feast { get; private set; } = "";
        public static bool Siege { get; private set; }
        public static bool Fallen { get; private set; }
        /// <summary>The engine's day, or -1.</summary>
        public static int Day { get; private set; } = -1;
        static readonly HashSet<string> known = new HashSet<string>(); static SaveKeeper keeper;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void Forget() { Land = Feast = ""; Siege = Fallen = false; Day = -1; known.Clear(); keeper = null; }

        /// <summary>From the engine's word on a land's people. An older engine says nothing of it, and then nothing is known.</summary>
        internal static void Told(string land, JsonValue v, SaveKeeper from)
        {
            Land = land; keeper = from; Feast = Hunts.S(v, "feast"); Siege = Hunts.B(v, "siege"); Fallen = Hunts.B(v, "fallen"); Day = v.Has("day") ? (int)Hunts.F(v, "day") : -1;
            known.Clear(); if (v.Has("known") && v["known"].IsArray) foreach (var t in v["known"].Items) known.Add(land + "/" + t.AsString());
        }

        /// <summary>"land/town": the nearest town or village to a place, the land's own by the land's name, as RoomThings names a town to the engine; or "" where no places are told of.</summary>
        internal static string TownOf(Vector3 at)
        {
            NamedPlace best = null; float most = float.MaxValue; if (keeper == null || keeper.places == null) return "";
            foreach (var p in keeper.places)
            {
                if (p.id != SaveKeeper.Arrival && !p.id.StartsWith("town:", StringComparison.Ordinal)) continue;
                var d = p.centre - at; d.y = 0f; if (d.sqrMagnitude < most) { most = d.sqrMagnitude; best = p; }
            }
            return best == null ? "" : best.region + "/" + (best.id == SaveKeeper.Arrival ? best.region : best.id.Substring(5));
        }

        /// <summary>Whether a town ("land/town") is the one that is struck when its land is.</summary>
        internal static bool Main(string town) { int cut = town.IndexOf('/'); return cut > 0 && town.Length == 2 * cut + 1 && string.CompareOrdinal(town, 0, town, cut + 1, cut) == 0; }
        internal static bool Under(string town) { return (Siege || Fallen) && Of(town) && Main(town); }
        internal static bool Down(string town) { return Fallen && Of(town) && Main(town); }
        internal static bool Knows(string town) { return known.Contains(town); }
        static bool Of(string town) { return Land.Length > 0 && town.Length > Land.Length && town[Land.Length] == '/' && town.StartsWith(Land, StringComparison.Ordinal); }

        /// <summary>For a house or a stall, which stay where they are: `town` is theirs to keep, null at first.</summary>
        internal static bool Down(Vector3 at, ref string town) { if (!Fallen) return false; if (string.IsNullOrEmpty(town)) town = TownOf(at); return Down(town); }
    }
}
