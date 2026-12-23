// The edge of the world, as the player meets it. Walker.cs brings them gently to rest there, on foot, on a mount and in flight;
// this says why, once in a while, and fetches back anyone who has got past the last of the ground after all.
// It starts itself and keeps nothing.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Outskirts : MonoBehaviour
    {
        const float Pressing = 1.2f, Quiet = 90f; // how long they push against it before it is said, and how long before it is said again
        Rig rig; SaveKeeper keeper; CharacterController body; float pushed, said = -999f, look; Vector3 firm; float facing; bool has;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { var go = new GameObject("Outskirts"); DontDestroyOnLoad(go); go.AddComponent<Outskirts>(); }

        void Update()
        {
            if (rig == null || rig.walker == null || rig.streamer == null)
            {
                if (Time.unscaledTime < look) return; look = Time.unscaledTime + 1f; has = false;
                rig = FindAnyObjectByType<Rig>(); keeper = FindAnyObjectByType<SaveKeeper>(); body = rig != null && rig.walker != null ? rig.walker.GetComponent<CharacterController>() : null; return;
            }
            var w = rig.walker; if (!w.enabled || rig.Holding || Ferry.Sailing || MapScreen.Carried || Underground.Now != null) { pushed = 0f; return; }
            var p = w.transform.position; var world = rig.streamer;
            pushed = w.Turned > 0.7f ? pushed + Time.deltaTime : 0f;
            if (pushed > Pressing && Time.unscaledTime - said > Quiet && keeper != null && keeper.Hud != null)
            {
                said = Time.unscaledTime; pushed = 0f;
                keeper.Hud.Toast(world.CoarseHeight(p.x, p.z) > 0.3f && Dry(world, p) ? "No path leads on from here. Beyond is wild land." : "There is only open water that way.", 5f);
            }
            if (world.Has(p)) { if (body != null && body.isGrounded && !w.Flying) { firm = p; facing = w.transform.eulerAngles.y; has = true; } return; }
            if (!has || !w.Flying && p.y > world.CoarseHeight(p.x, p.z) - 12f) return; // in flight at once: nothing out there would stop them
            has = false; Debug.LogWarning("[Outskirts] past the last of the ground at " + p.ToString("0") + ": set back at " + firm.ToString("0"));
            rig.Return(new List<Rig.Footing> { new Rig.Footing { at = firm, facing = facing + 180f } });
        }

        /// <summary>Whether what lies past the nearest missing tile is land.</summary>
        static bool Dry(TileStreamer world, Vector3 p)
        {
            for (int k = 0; k < 4; k++)
            {
                var d = Quaternion.Euler(0f, k * 90f, 0f) * Vector3.forward; if (world.Has(p + d * 116f)) continue;
                var q = p + d * 170f; float x1 = world.coarseX0 + (world.coarseW - 1) * world.coarseStep;
                if (q.x > x1 - 80f || q.z < world.coarseZ0 + 80f) return true; // the map's own edge, north and west
                if (world.CoarseHeight(q.x, q.z) < 0f) return false;
            }
            return true;
        }
    }
}
