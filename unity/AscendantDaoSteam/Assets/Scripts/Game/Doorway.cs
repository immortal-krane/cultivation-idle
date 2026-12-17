// The door of a building one can go into, and the room behind it (docs/STEAM-BUILDING-KITS.md, "Insides"). The walls,
// floors and stairs are the building's and are there with its tile. The furnished room comes in as you walk up and goes
// again when you are well away, so a town of open houses costs only the few beside you; the door stays shut until its
// room is in, which is why there is nothing to wait for and nothing to see appear.
//
// A home takes visitors by day and is shut at night; a shop keeps its trading hours behind boards. Whoever is inside
// when it shuts can always get out.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Doorway : MonoBehaviour
    {
        /// <summary>Every doorway of the tiles that are in (the checks and the tour go through them).</summary>
        public static readonly List<Doorway> All = new List<Doorway>();

        /// <summary>For measuring (RoomTour.cs): -1 no rooms at all, 1 every door with its room in stands open.</summary>
        public static int Force;

        public string title;
        /// <summary>The room's prefab, under a Resources folder.</summary>
        public string room;
        public enum Kind { Home, Shop, Teahouse, Inn }
        public Kind kind;
        /// <summary>"guard", "hall" or "office" where the building is not a home, and a sect hall's purpose ("refectory", "dorm"...): who is in it.</summary>
        public string use = "";
        /// <summary>The hours it is open.</summary>
        public float from = 6.5f, until = 20.5f;
        /// <summary>In the building's own frame: the middle of the opening at the floor, and the inside of the walls.</summary>
        public Vector3 door;
        public Bounds within;
        public Transform[] leaves = new Transform[0];
        public Renderer boards;
        public Collider shut;
        public int seed;

        public bool Loaded { get { return plan != null; } }
        public RoomPlan Plan { get { return plan; } }
        /// <summary>How far open the door is, 0 to 1.</summary>
        public float Ajar { get; private set; }
        public bool Occupied { get; private set; }
        /// <summary>How many of its people are in.</summary>
        public int People { get { return family != null ? family.Count : 0; } }

        ResourceRequest coming;
        RoomPlan plan;
        Household family;
        Quaternion[] closed;
        Crowd crowd; // of its own land: two can be there at once at a border
        static Rig rig;
        static float hills;
        float next, holdOpen, away = 1000f;
        bool near, asleep;
        static int lastIn;

        void OnEnable() { All.Add(this); }
        void OnDisable()
        {
            All.Remove(this); if (family != null) family.Gone();
            if (Occupied && hills > 0f && rig != null && rig.walker != null) { var body = rig.walker.GetComponent<CharacterController>(); if (body != null) body.slopeLimit = hills; }
            Occupied = false;
        }

        void Awake()
        {
            closed = new Quaternion[leaves.Length];
            for (int i = 0; i < leaves.Length; i++) closed[i] = leaves[i].localRotation;
        }

        public Vector3 DoorAt { get { return transform.TransformPoint(door); } }

        public bool Inside(Vector3 at) { return within.Contains(transform.InverseTransformPoint(at + Vector3.up * 0.4f)); }

        public bool Trading { get { var c = DayClock.Now; return c == null || DayClock.Within(c.hour, from, until); } }

        void Update()
        {
            if (asleep && Time.time < next) return; // a town has hundreds of doors: one far off looks round once a second
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            if (crowd == null) { var l = Land.At(transform.position); if (l != null) crowd = l.crowd; }
            var you = rig.walker.transform.position;
            if (Time.time >= next)
            {
                next = Time.time + 0.2f;
                bool was = Occupied; Occupied = Inside(you);
                // A house squeezed onto a narrow plot has a steeper stair than the hillsides one may walk up.
                if (was != Occupied) { var body = rig.walker.GetComponent<CharacterController>(); if (body != null) { if (hills <= 0f) hills = body.slopeLimit; body.slopeLimit = Occupied ? 50f : hills; } }
                float far = Occupied ? 0f : Vector3.Distance(you, DoorAt), reach = kind == Kind.Home ? 18f : 34f; // a shop's front is open: its room must be there before you can look in
                if (Force < 0) far = 1000f;
                away = far;
                if (plan == null && coming == null && far < reach) coming = Resources.LoadAsync<GameObject>(room);
                else if (plan != null && far > reach + 10f) Leave();
                // Somebody going in or out: one of the household, or of the crowd, at the sill.
                near = Trading && far < 3.2f || Occupied && far < 4f && (you - DoorAt).sqrMagnitude < 9f || Force > 0;
                asleep = plan == null && coming == null && far > 60f && Ajar <= 0f; if (asleep) next = Time.time + 1f + seed % 10 * 0.03f;
                if (leaves.Length > 0 && far < 40f && crowd != null && crowd.AnyoneAt(DoorAt, 1.5f)) holdOpen = Time.time + 1f;
                if (plan != null) plan.Shine(DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f);
            }
            if (coming != null && coming.isDone && Time.frameCount > lastIn + 2) { lastIn = Time.frameCount; Arrive(); } // one at a time, down a street of them

            bool open = plan != null && (kind == Kind.Shop ? Trading || Occupied : near || Time.time < holdOpen);
            Ajar = Mathf.MoveTowards(Ajar, open ? 1f : 0f, Time.deltaTime * 1.6f);
            float swing = Mathf.SmoothStep(0f, 84f, Ajar);
            for (int i = 0; i < leaves.Length; i++) leaves[i].localRotation = closed[i] * Quaternion.Euler(0, i == 0 ? -swing : swing, 0);
            if (boards != null) boards.enabled = !(Trading || Occupied);
            // Nobody walks through a leaf that is still shut, and the door never closes on anybody in it.
            if (shut != null) shut.enabled = kind == Kind.Shop ? !open : Ajar < 0.45f;
            if (plan != null)
            {
                // Seen from in there, or from before the front: from behind or beside, the walls hide it.
                var eye = Camera.main; bool before = eye == null || transform.InverseTransformPoint(eye.transform.position).z > door.z - 0.6f;
                plan.Show(Occupied || Ajar > 0f && before, Occupied || away < 14f);
            }
            if (family != null && (kind == Kind.Shop || away < 12f || family.Count > 0)) family.Tick(Occupied, plan.Shown); // nobody is called up behind a door you pass by
        }

        void Arrive()
        {
            var prefab = coming.asset as GameObject; coming = null;
            if (prefab == null) { Debug.LogError("[Doorway] no room " + room); enabled = false; return; }
            var go = Instantiate(prefab, transform, false);
            go.name = "Room";
            plan = go.GetComponent<RoomPlan>(); plan.Solidify();
            plan.Show(false, false);
            if (crowd != null) family = new Household(new Household.House { frame = transform, kind = kind, use = use, from = from, until = until, door = door, seed = seed, inside = Inside }, plan, crowd);
        }

        void Leave()
        {
            if (family != null) { family.Gone(); family = null; }
            Destroy(plan.gameObject); plan = null;
        }
    }
}
