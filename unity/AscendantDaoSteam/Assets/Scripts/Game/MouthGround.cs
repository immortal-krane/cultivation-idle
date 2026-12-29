// The ground has no holes, so a mouth stands before its hill and the dark that takes one in lies a few metres behind it. Where the hill comes
// down into the mouth, one stands against the earth before one is in that dark, and nothing happens. There the dark is moved forward to where the
// ground begins to rise, and with it the spot where one comes out. -deepmouths: as before.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class MouthGround
    {
        const float High = 0.45f, Room = 0.6f; // so high the ground may stand in the way; so far before it the dark begins
        static readonly bool off = Array.IndexOf(Environment.GetCommandLineArgs(), "-deepmouths") >= 0;
        static readonly RaycastHit[] hits = new RaycastHit[24];

        /// <summary>Looks at the ground once and moves the way in if it has to. False while the ground is not there yet.</summary>
        public static bool Fit(Underground u)
        {
            float front = u.entry.max.z, y; if (off || front > -0.5f) return true; // a door or a hatch: one stands on it, or before it
            if (!Ground(u.transform, 1f, out y)) return false;
            for (float z = 1f; z > front - 0.35f; z -= 0.25f)
            {
                if (!Ground(u.transform, z, out y) || y <= High) continue;
                float by = z + Room - front; u.entry.center += Vector3.forward * by; u.outside.z += by; Debug.Log("[Underground] the hill stands in " + u.title + ": the way in is " + by.ToString("0.0") + " m further out"); break;
            }
            return true;
        }

        /// <summary>For the checks: so far before a mouth one can be set down, or no further than where one comes out, if there is nothing to stand on (a door in a ship's side).</summary>
        public static float Before(Underground u, float far)
        {
            if (u.entry.max.z < -0.5f) return far; RaycastHit h; bool firm = Physics.Raycast(u.transform.TransformPoint(new Vector3(0f, 1.5f, far)), Vector3.down, out h, 2.7f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore); return firm ? far : u.outside.z;
        }

        /// <summary>How high the land itself lies in the middle of the way in, in the mouth's own frame: no floor, no rock and no beast.</summary>
        static bool Ground(Transform mouth, float z, out float y)
        {
            y = 0f; int n = Physics.RaycastNonAlloc(mouth.TransformPoint(new Vector3(0f, 15f, z)), Vector3.down, hits, 40f, FollowCamera.Solid, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (hits[i].collider is TerrainCollider) { y = mouth.InverseTransformPoint(hits[i].point).y; return true; }
            return false;
        }
    }
}
