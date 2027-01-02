// A border runs by whole squares of ground (256 m), a place does not: some of them go on over it. While one is inside such a place,
// its own land's places stay, or its people and marks on the far side would be gone the moment one steps over. -noedges: as before.
using System;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        static readonly bool noEdges = Array.IndexOf(Environment.GetCommandLineArgs(), "-noedges") >= 0;

        /// <summary>The one place a border runs through the middle of, in a land that is not the one it is mostly in: it is there for whoever wakes in it or comes down into it from the air, not only for who walks in from its own side.</summary>
        const string Split = "hollowRock", SplitOf = "thousandIsles";

        /// <summary>The land one was in, for as long as one is still inside one of its places; or null.</summary>
        Land StillHere()
        {
            if (noEdges || string.IsNullOrEmpty(TileStreamer.HereId)) return null; var you = walker.transform.position;
            if (TileStreamer.HereId != SplitOf) { var l = Land.Of(SplitOf); if (l != null) foreach (var s in l.spots) if (s.id == SplitOf + ":" + Split && Flat(you, s.reach > 0f ? s.stands : s.at) <= s.reach) return l; }
            if (land.Length == 0 || land == TileStreamer.HereId) return null;
            foreach (var p in places) if (p.Spot && Flat(you, p.middle) <= p.reach) return Land.Of(land);
            return null;
        }
    }
}
