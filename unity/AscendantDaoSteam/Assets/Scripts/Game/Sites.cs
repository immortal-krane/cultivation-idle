// The places kept for something: quiet seats, what grows and lies in the ground, fishing banks, hunting grounds,
// lairs, caches, workbenches, clearings for a chance meeting and land for a home of one's own. The world builder
// finds room for each and writes it down (Editor/FoothillsSites.cs); what is done there, when it opens and what it
// pays is the shared engine's. Ids are the website's own where it has one, and never change: saves point at them.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Sites : MonoBehaviour
    {
        [Serializable]
        public sealed class Site
        {
            /// <summary>seat, herb, ore, wood, fish, bench, hunt, king, lair, secret, landmark, hidden, meeting, land.</summary>
            public string id, kind, name;
            /// <summary>What is done or met here: an action's id, a bench's craft, or a ground's creatures with commas between.</summary>
            public string look;
            /// <summary>The thing itself, and where one stands or sits to use it.</summary>
            public Vector3 at, stand;
            /// <summary>Which way one faces there.</summary>
            public float yaw;
            /// <summary>Metres round it that belong to it.</summary>
            public float room;
            /// <summary>The way on foot from the nearest road, or empty where it is by one already.</summary>
            public Vector3[] way;
        }

        public string region;
        public Site[] sites = new Site[0];

        /// <summary>The kept places of the land the player is in.</summary>
        public static Sites Here { get { var l = Land.Now; return l != null ? l.sites : null; } }

        public Site Find(string id) { foreach (var s in sites) if (s.id == id) return s; return null; }

        /// <summary>The nearest of a kind that is within reach of a point, or null.</summary>
        public Site Nearest(string kind, Vector3 p, float within)
        {
            Site best = null; float near = within * within;
            foreach (var s in sites)
            {
                if (s.kind != kind) continue;
                float d = (s.stand - p).sqrMagnitude; if (d < near) { near = d; best = s; }
            }
            return best;
        }
    }
}
