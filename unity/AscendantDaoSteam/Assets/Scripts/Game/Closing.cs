// A tile's stalls and shops when they are shut: cloths tied over the wares and boards across the fronts, one
// mesh for all those that keep the same hours (FoothillsPeople.Hours). Shown while DayClock is outside them.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Closing : MonoBehaviour
    {
        [Serializable] public struct Group { public Renderer covers; public float from, until; }
        public Group[] groups = new Group[0];
        float next; string town;

        void OnEnable() { next = 0f; }

        void Update()
        {
            if (Time.time < next) return;
            next = Time.time + 0.5f;
            var c = DayClock.Now; if (c == null) return;
            bool fallen = TownNews.Down(groups.Length > 0 && groups[0].covers != null ? groups[0].covers.bounds.center : transform.position, ref town); // then they stay covered all day
            // The keeper is there a little before opening and has left by the time it is shut.
            foreach (var g in groups) if (g.covers != null) g.covers.enabled = fallen || !DayClock.Within(c.hour, g.from, g.until);
        }
    }
}
