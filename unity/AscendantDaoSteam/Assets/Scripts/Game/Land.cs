// One region of the world while it is near: its people, its woods, its kept places and its own water. Each region's
// build writes a heart scene holding these (Editor/LandBuilder.cs); TileStreamer brings the heart in before the ground
// round the player reaches that region, and lets it go when they are well away. The sun, the clock, the weather and
// the player belong to the world and are always there: a land takes hold of them when it arrives.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-60)] // before its crowd and its woods wake
    public sealed class Land : MonoBehaviour
    {
        /// <summary>The website's id for the region, and what it is called.</summary>
        public string id, title;
        public Crowd crowd;
        public Wilds wilds;
        public Sites sites;
        /// <summary>Who is where by the hour in its school, and the marks of what is asked there (the plan's "run", as text; School.cs), or "".</summary>
        public string school = "";
        /// <summary>One of the new places that is switched on in this land: its id in places.json, its middle, how near one must come for its people to be about, and who is where in it, as text, in the same shape (shared/world/spots, Editor/LandSpots.cs).</summary>
        [System.Serializable] public sealed class Spot { public string id = ""; public Vector3 at; public float nears, wide; /* where the plan has it, and how near that is to have come there */ public Vector3 stands; public float reach; [TextArea] public string run = ""; }
        public Spot[] spots = new Spot[0];
        public bool HasPlaces { get { return !string.IsNullOrEmpty(school) || spots.Length > 0; } }
        /// <summary>The land's own landings, for whoever has a boat of their own (OwnBoat.cs).</summary>
        [System.Serializable] public sealed class Landing { public string id = "", name = ""; public Vector3 at; public float facing; /* nobody is told of it before they have been there */ public bool hidden; }
        public Landing[] landings = new Landing[0];
        /// <summary>What shines by its own colour here and nowhere else (its water), for DayLight.</summary>
        public DayLight.Swatch[] swatches = new DayLight.Swatch[0];
        /// <summary>How the air looks here.</summary>
        public DayLight.Air air;

        /// <summary>Every land that is in.</summary>
        public static readonly List<Land> All = new List<Land>();
        /// <summary>The land the player stands in, or null at sea or while it is on its way.</summary>
        public static Land Now { get { return Of(TileStreamer.HereId); } }
        public static Land Of(string id) { foreach (var l in All) if (l.id == id) return l; return null; }

        /// <summary>The land a place belongs to, if it is in.</summary>
        public static Land At(Vector3 p)
        {
            var w = TileStreamer.World;
            return w == null ? (All.Count > 0 ? All[0] : null) : Of(w.LandAt(p));
        }

        DayLight light;

        void Awake()
        {
            var rig = FindAnyObjectByType<Rig>(); light = FindAnyObjectByType<DayLight>();
            var you = rig != null ? rig.walker.transform : null;
            if (crowd != null) { crowd.clock = DayClock.Now != null ? DayClock.Now : FindAnyObjectByType<DayClock>(); crowd.focus = you; }
            if (wilds != null) wilds.focus = you;
        }

        void OnEnable() { if (!All.Contains(this)) All.Add(this); if (light != null) light.Take(swatches); }
        void OnDisable() { All.Remove(this); if (light != null) light.Drop(swatches); }
    }
}
