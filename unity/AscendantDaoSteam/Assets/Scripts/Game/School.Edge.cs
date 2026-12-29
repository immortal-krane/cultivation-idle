// A border runs by whole squares of ground (256 m), a place does not: some of them go on over it. While one is inside such a place,
// its own land's places stay, or its people and marks on the far side would be gone the moment one steps over. -noedges: as before.
using System;

namespace AscendantDao.Game
{
    public sealed partial class School
    {
        static readonly bool noEdges = Array.IndexOf(Environment.GetCommandLineArgs(), "-noedges") >= 0;

        /// <summary>The land one was in, for as long as one is still inside one of its places; or null.</summary>
        Land StillHere()
        {
            if (noEdges || land.Length == 0 || land == TileStreamer.HereId || string.IsNullOrEmpty(TileStreamer.HereId)) return null;
            var you = walker.transform.position; foreach (var p in places) if (p.Spot && Flat(you, p.middle) <= p.reach) return Land.Of(land);
            return null;
        }
    }
}
