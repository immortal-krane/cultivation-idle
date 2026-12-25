// A patch of herbs, an outcrop or a marked stump (the kit's node_ props, put down by the world builder). Once it has been
// picked by hand it stands low and thin, and grows back in the days the website gives it (explore.ts, SPOT_REGROW_DAYS).
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class GatherNode : MonoBehaviour
    {
        const float Pace = 0.8f;
        static readonly Vector3 Thin = new Vector3(0.62f, 0.42f, 0.62f), Low = new Vector3(0.94f, 0.55f, 0.94f);
        Vector3 whole; string id; bool herb; float spent, next;

        static readonly List<GatherNode> all = new List<GatherNode>();
        void OnEnable() { all.Add(this); }
        void OnDisable() { all.Remove(this); }

        /// <summary>The rock, stump or patch of a kept place, or null.</summary>
        public static GatherNode By(Vector3 at)
        {
            foreach (var n in all) { var d = n.transform.position - at; if (d.x * d.x + d.z * d.z < 1f && d.y * d.y < 400f) return n; } // not the rock that stands straight over a mine
            return null;
        }

        void Awake() { whole = transform.localScale; next = Random.value; }

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 0.5f;
                if (id == null) Know();
            }
            if (string.IsNullOrEmpty(id)) return;
            float want = Acts.Bare(id) ? 1f : 0f;
            if (spent == want) return;
            spent = Mathf.MoveTowards(spent, want, Time.deltaTime * Pace);
            transform.localScale = Vector3.Scale(whole, Vector3.Lerp(Vector3.one, herb ? Thin : Low, Mathf.SmoothStep(0f, 1f, spent)));
        }

        /// <summary>Which of the land's kept places it is: the one at its foot.</summary>
        void Know()
        {
            var land = Land.At(transform.position); if (land == null || land.sites == null) return;
            foreach (var s in land.sites.sites)
            {
                if (!s.id.StartsWith("spot_")) continue;
                float x = s.at.x - transform.position.x, z = s.at.z - transform.position.z;
                if (x * x + z * z < 1f) { id = s.id; herb = s.kind == "herb"; return; }
            }
            id = ""; // a caravan's firewood, or a place of another list
        }
    }
}
