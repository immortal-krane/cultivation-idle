// What the people and beasts share that belong to no town's crowd and no hunting ground: those on the way from town to town (TownWalkers.cs), the
// divers (Divers.cs), the two who bow to an island (DawnBow.cs) and the beasts in the sects' pens (Pens.cs). None of them can be used, bought from or struck.
// They come and go only where nobody is looking, stop nobody on the way, and are not there at all while one is far off.
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Beings
    {
        public const int Solid = FollowCamera.Solid & ~(1 << 2);
        static Camera eye; static FollowCamera follow;

        /// <summary>Where the cultivator is; false while there is nobody to see anything, or they are below the ground.</summary>
        public static bool You(out Vector3 at)
        {
            at = Vector3.zero; if (Underground.Now != null) return false; if (eye == null) { eye = Camera.main; follow = eye != null ? eye.GetComponent<FollowCamera>() : null; } if (eye == null) return false;
            at = follow != null && follow.target != null ? follow.target.position : eye.transform.position; return true;
        }

        public static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        public static float Yaw(Vector3 d) { return Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; }

        /// <summary>Too far off to be told from a post, or outside the picture: somebody may come or go there.</summary>
        public static bool Unseen(Vector3 p, float far = 48f)
        {
            if (eye == null) return true; if ((p - eye.transform.position).sqrMagnitude > far * far) return true; var v = eye.WorldToViewportPoint(p + Vector3.up);
            return v.z < -1f || v.x < -0.15f || v.x > 1.15f || v.y < -0.25f || v.y > 1.25f;
        }

        /// <summary>The ground there, looked for from `up` above to `down` below. `land`: only the land itself, no roof and no deck.</summary>
        public static bool Ground(Vector3 p, float up, float down, bool land, out Vector3 at)
        {
            RaycastHit hit; at = p; if (!Physics.Raycast(p + Vector3.up * up, Vector3.down, out hit, up + down, Solid, QueryTriggerInteraction.Ignore) || hit.normal.y < 0.7f || land && !(hit.collider is TerrainCollider)) return false;
            at = hit.point; return true;
        }

        public static bool Room(Vector3 p, float wide = 0.28f) { return !Physics.CheckCapsule(p + Vector3.up * 0.65f, p + Vector3.up * 1.5f, wide, Solid, QueryTriggerInteraction.Ignore); }

        /// <summary>One of the people from Resources/Cast, brought in when somebody is near and let go when nobody is.</summary>
        static readonly bool noOwn = Route.Flag("-noownclips");
        /// <summary>Whether a body has been given one of the clips that are still to come: Bow, PourTea, Eat, PlayZither, PlayFlute (docs/world-plan/finish/patches/e5-clip-hooks.md).</summary>
        public static bool OwnClip(Figure f, string clip) { return !noOwn && f != null && f.Has(clip); }

        public sealed class Body
        {
            readonly string who; ResourceRequest coming; string clip = ""; float rate = 1f; public Transform t; public Figure figure;
            public Body(string who) { this.who = who; }
            public bool Here { get { return t != null; } }
            /// <summary>How many of them stand somewhere now, whoever brought them.</summary>
            public static int Out { get; private set; }
            /// <summary>True once they stand there; asked again until they do.</summary>
            public bool Come(Transform under, Vector3 at, float yaw)
            {
                if (t != null) return true; if (coming == null) coming = Resources.LoadAsync<GameObject>("Cast/" + who); if (!coming.isDone || coming.asset == null) return false;
                var go = Object.Instantiate((GameObject)coming.asset, at, Quaternion.Euler(0f, yaw, 0f), under); coming = null; t = go.transform; figure = go.GetComponentInChildren<Figure>(); clip = ""; Out++; foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false; return true;
            }
            public void Go() { if (t != null) { Out--; Object.Destroy(t.gameObject); } t = null; figure = null; coming = null; }
            /// <summary>A clip of the owner's where this body has it, else what was played until now (-noownclips: always that).</summary>
            public void Own(string clip, string until, float blend = 0.35f, float speed = 1f) { Do(OwnClip(figure, clip) ? clip : until, blend, speed); }
            public void Do(string name, float blend = 0.35f, float speed = 1f)
            {
                if (figure == null || clip == name && Mathf.Abs(rate - speed) < 0.05f) return; bool first = clip == ""; clip = name; rate = speed; if (!figure.Has(name)) name = "Stand"; if (first) figure.BeginLoop(name, Random.value); figure.Loop(name, first ? 0f : blend, speed);
            }
        }
    }
}
