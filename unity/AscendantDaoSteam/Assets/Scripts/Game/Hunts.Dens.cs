// Beasts under the ground (L3005, L3023.5 and .6; the owner's yes of 25 December): what lives in a cavern, and is fought in it. The engine knows nothing of caverns, and need not: those in a den are of one of the land's own
// hunting grounds, each as strong and worth as much as up there, and a hunter they drive off comes to where they arrived. Herd.Under.cs is how they stand and walk there. -noden leaves the caverns empty.
//
// One den for now, the Wolf's Den in the Foothills: caverns.py has marked three places in it for wolves since it was made. Another is a line in `dens`, for a cavern with such places ("lair", look "wolf").
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Hunts
    {
        struct Home { public string land, room, ground, breed; public Home(string land, string room, string ground, string breed) { this.land = land; this.room = room; this.ground = ground; this.breed = breed; } }
        static readonly Home[] dens = { new Home("azureFoothills", "cavernDen", "lowerTerraces", "greyWolf") };
        static readonly bool noDen = Route.Flag("-noden");

        /// <summary>They are down where the herd that is awake lives.</summary>
        bool InDen { get { return herd != null && ground != null && ground.kind == Herd.Den && denOf == Underground.Now; } }

        /// <summary>The ground the engine is asked about: a den's own beasts are those of a ground of its land.</summary>
        static string Told(Sites.Site s) { if (s.kind == Herd.Den) foreach (var d in dens) if (s.id == Herd.Den + ":" + d.room) return d.ground; return s.id; }

        Underground denOf; Sites.Site den;
        /// <summary>That cavern as a ground, or null where nothing lives in it.</summary>
        Sites.Site DenOf(Underground u)
        {
            if (noDen || u == null || u.Plan == null) return null; if (denOf == u && den != null) return den;
            var land = Game.Land.At(u.transform.position); if (land == null) return null; int n = System.Array.FindIndex(dens, q => q.land == land.id && q.room == u.Room); if (n < 0) return null;
            var lie = new List<Vector3>(); var middle = Vector3.zero; foreach (var p in u.Plan.places) if (p.act == "lair" && p.look == "wolf") { var at = u.Plan.transform.TransformPoint(p.at); lie.Add(at); middle += at; } if (lie.Count == 0) return null; middle /= lie.Count;
            denOf = u; return den = new Sites.Site { id = Herd.Den + ":" + dens[n].room, kind = Herd.Den, name = u.title, look = dens[n].breed, at = middle, stand = middle, room = Herd.Hollow, way = lie.ToArray() };
        }
    }
}
