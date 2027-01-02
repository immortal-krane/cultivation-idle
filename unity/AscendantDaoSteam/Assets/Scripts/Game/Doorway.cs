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
    public sealed partial class Doorway : MonoBehaviour
    {
        /// <summary>Every doorway of the tiles that are in (the checks and the tour go through them).</summary>
        public static readonly List<Doorway> All = new List<Doorway>();

        /// <summary>For measuring (RoomTour.cs): -1 no rooms at all, 1 every door with its room in stands open.</summary>
        public static int Force;

        public string title;
        /// <summary>The room's prefab, under a Resources folder.</summary>
        public string room;
        /// <summary>Nobody lives here any more: after dusk no lamp is lit inside.</summary>
        public bool left;
        public enum Kind { Home, Shop, Teahouse, Inn }
        public Kind kind;
        /// <summary>"guard", "hall" or "office" where the building is not a home, and a sect hall's purpose ("refectory", "dorm"...): who is in it.</summary>
        public string use = "";
        /// <summary>What the town keeps it as ("craft", "farm", "shop"...), for what its things are (RoomThings.cs).</summary>
        public string trade = "";
        /// <summary>The trade the world builder dealt this house, best word first ("weapons mixed"), or "" (HouseTrades.cs). Who is in it and when it is open go by `use`, `trade` and `kind`, not by this.</summary>
        public string deal = "";
        /// <summary>The word of what the owner has made of this house (shared/world/house-kinds.json), or "": then somebody of the household does its work (Core/HouseWork.cs), once the engine knows such a house.</summary>
        public string became = "";
        /// <summary>The hours it is open.</summary>
        public float from = 6.5f, until = 20.5f;
        /// <summary>In the building's own frame: the middle of the opening at the floor, and the inside of the walls.</summary>
        public Vector3 door;
        public Bounds within;
        public Transform[] leaves = new Transform[0];
        public Renderer boards;
        public Collider shut;
        public int seed;

        // ---- A great building (Editor/GreatInsides.cs) has several insides, each a Doorway of its own. None of this is set on any other.
        /// <summary>A way in: its sill's own frame, +z out of the building; no leaves: an opening nothing shuts. `step`: how far out one stands before it.</summary>
        [System.Serializable] public struct Way { public Transform at; public Transform[] leaves; public Collider shut; public float step; /* its +z as it lies in the world, in a mirrored building too */ public Vector3 Out { get { return at.TransformVector(Vector3.forward).normalized; } } }
        public Way[] ways = new Way[0];
        /// <summary>The rest of this inside: a hallway's bends, the floors above.</summary>
        public Bounds[] also = new Bounds[0];
        /// <summary>No way in from outside: a neighbour's hallway leads here.</summary>
        public bool joined;
        /// <summary>The insides that are one house, this one too: every wing, where hallways join them. Their inner walls are in their rooms, so they come, show and go together. Huts and rooms with doors of their own stand alone.</summary>
        public Doorway[] house = new Doorway[0];
        /// <summary>From the building's middle to its corners.</summary>
        public float about;
        /// <summary>Why nobody can walk away from its door, where the land's plan says so of this one building ("on its own rock in the sea"), or "".</summary>
        public string cutOff = "";
        /// <summary>And how far from its middle one must still get there: the edge of its deck or rock.</summary>
        public float cutOffReach;
        public bool Great { get { return ways.Length > 0 || joined; } }
        /// <summary>The great inside the cultivator is in, or null: under a roof however high it is (Rig.cs).</summary>
        public static Doorway Hall { get; private set; }
        /// <summary>The cultivator is somewhere in the building.</summary>
        public bool In { get { if (Occupied) return true; foreach (var d in house) if (d != null && d.Occupied) return true; return false; } }
        /// <summary>Where one comes in from outside: this, or for a joined one the first of its neighbours with a door.</summary>
        public Doorway Front { get { if (joined) foreach (var d in house) if (d != null && d.ways.Length > 0) return d; return this; } }
        /// <summary>Straight out of the first door.</summary>
        public Vector3 Outward { get { var d = Front; return d.ways.Length > 0 ? d.ways[0].Out : transform.forward; } }
        /// <summary>In any of the building's insides.</summary>
        public bool Under(Vector3 at) { if (Inside(at)) return true; foreach (var d in house) if (d != null && d != this && d.Inside(at)) return true; return false; }
        float[] swung = new float[0], held = new float[0]; bool[] by = new bool[0]; Quaternion[][] hung = new Quaternion[0][]; bool glimpsed; float lastSeen = -10f;
        /// <summary>Every wing's room is in: until then its doors stay shut, for there would be no walls between the wings.</summary>
        public bool Ready { get { foreach (var d in house) if (d != null && d.plan == null) return false; return plan != null; } }

        public bool Loaded { get { return plan != null; } }
        public RoomPlan Plan { get { return plan; } }
        /// <summary>How far open the door is, 0 to 1.</summary>
        public float Ajar { get; private set; }
        public bool Occupied { get; private set; }
        /// <summary>For the check: as if one of its people were coming home now, for so many seconds.</summary>
        public void Expect(float seconds) { holdOpen = Time.time + seconds; for (int k = 0; k < held.Length; k++) held[k] = holdOpen; }
        /// <summary>Out of hours its door still opens for its own people. A stranger does not come in behind them: for one who is not in, and has not just stepped out, the way stays shut.</summary>
        bool Theirs { get { return (!Trading || Barred) && !In && Time.time - wasIn > 1.5f && Force <= 0; } }
        float wasIn = -10f;
        /// <summary>How many of its people are in.</summary>
        public int People { get { return family != null ? family.Count : 0; } }
        /// <summary>Whether somebody lies in the bed that is this place of its room (RoomLife.cs).</summary>
        public bool Abed(int place) { return family != null && family.Abed(place); }

        /// <summary>The body of one of a school's people while it is in here, or null (School.cs).</summary>
        public Transform Lodger(string who) { return family != null ? family.Lodger(who) : null; }

        /// <summary>Whoever keeps the counter before you, in any house near by (Folk.cs): what they look like, or null. `number` is always the same for one house.</summary>
        public static string Keeper(Vector3 you, float within, out Transform who, out int number)
        {
            who = null; number = 0;
            foreach (var d in All)
            {
                if (d.family == null || d.plan == null || !d.plan.Shown || (d.transform.position - you).sqrMagnitude > 3600f || RoomThings.Counter(d)) continue;
                string look = d.family.Keeper(you, within, out who); if (look != null) { number = 100000 + (d.seed & 0xffff); return look; }
            }
            return null;
        }

        /// <summary>Whoever stands at a counter's place in a sect's hall (Folk.cs): their body, and the engine's id of that hall's counter.</summary>
        internal static bool HallKeeper(SaveKeeper keeper, Vector3 you, float within, out Transform who, out string id)
        {
            who = null; id = null;
            foreach (var d in All)
            {
                if (d.family == null || d.plan == null || !d.plan.Shown || (d.transform.position - you).sqrMagnitude > 3600f) continue;
                var body = d.family.Behind(you, within); if (body == null) continue;
                id = RoomThings.HallCounter(keeper, d); if (id == null) continue; who = body; return true;
            }
            return false;
        }

        /// <summary>What somebody is who works in a house that has become something else: "The doctor", and their body; null for nobody near (Household.cs, Employ).</summary>
        internal static string Work(Vector3 you, float within, Transform of, out Transform who)
        {
            who = null; foreach (var d in All) { if (d.family == null || d.plan == null || !d.plan.Shown || (d.transform.position - you).sqrMagnitude > 3600f) continue; string title = d.family.Work(you, within, of, out who); if (title != null) return title; }
            return null;
        }

        /// <summary>Whether somebody of a house near by is there (Rest.cs).</summary>
        public static bool Anyone(Vector3 at, float within)
        {
            foreach (var d in All) if (d.family != null && d.plan != null && d.plan.Shown && (d.transform.position - at).sqrMagnitude < 3600f && d.family.Anyone(at, within)) return true;
            return false;
        }

        /// <summary>For the check: Household.Closest.</summary>
        public void Closest(Vector3 you, float seconds, ref float near, ref float pair) { if (family != null) family.Closest(you, seconds, ref near, ref pair); }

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
            Occupied = false; if (Hall == this) Hall = null;
        }

        void Awake()
        {
            swung = new float[ways.Length]; held = new float[ways.Length]; by = new bool[ways.Length]; hung = new Quaternion[ways.Length][];
            for (int k = 0; k < ways.Length; k++) hung[k] = System.Array.ConvertAll(ways[k].leaves, l => l.localRotation);
            closed = new Quaternion[leaves.Length];
            for (int i = 0; i < leaves.Length; i++) closed[i] = leaves[i].localRotation;
        }

        public Vector3 DoorAt { get { return transform.TransformPoint(door); } }

        public bool Inside(Vector3 at)
        {
            var p = transform.InverseTransformPoint(at + Vector3.up * 0.4f); if (within.Contains(p)) return true;
            foreach (var b in also) if (b.Contains(p)) return true;
            return false;
        }

        /// <summary>In a house, or at one's door (FollowCamera.cs). A shop's front is open, but its awning hangs low before it: `shops` counts those too.</summary>
        public static bool By(Vector3 at, bool shops)
        {
            foreach (var d in All)
            {
                if (d.plan == null) continue; if (d.Occupied) return true; if ((d.transform.position - at).sqrMagnitude > 3600f) continue;
                if (d.Great) { foreach (var w in d.ways) if ((w.at.position - at).sqrMagnitude < 9f) return true; }
                else if ((shops || d.kind != Kind.Shop) && (d.DoorAt - at).sqrMagnitude < 9f) return true;
            }
            return false;
        }

        /// <summary>How far off a great inside is: from its nearest door, or for a joined one from its walls. In it: 0.</summary>
        float Off(Vector3 you)
        {
            if (Occupied) return 0f; float off = float.MaxValue;
            foreach (var w in ways) off = Mathf.Min(off, Vector3.Distance(you, w.at.position));
            if (joined || In) { var p = transform.InverseTransformPoint(you); off = Mathf.Min(off, Mathf.Sqrt(within.SqrDistance(p))); foreach (var b in also) off = Mathf.Min(off, Mathf.Sqrt(b.SqrDistance(p))); }
            return off;
        }

        /// <summary>How far off the nearest of the house's wings is.</summary>
        float HouseOff(Vector3 you) { float off = Off(you); foreach (var d in house) if (d != null && d != this) off = Mathf.Min(off, d.Off(you)); return off; }
        bool Bare { get { foreach (var d in house) if (d != null) foreach (var w in d.ways) if (w.leaves.Length == 0) return true; return false; } }

        /// <summary>Which of a great inside's doors somebody is at.</summary>
        void AtDoors(Vector3 you, float far)
        {
            for (int k = 0; k < ways.Length; k++)
            {
                var at = ways[k].at.position; float m = Vector3.Distance(you, at); by[k] = Trading && !Barred && m < 3.2f || In && m < 3f || Force > 0;
                if (ways[k].leaves.Length > 0 && far < 40f && crowd != null && crowd.AnyoneAt(at, 1.5f)) held[k] = Time.time + 1f;
            }
        }

        /// <summary>Its doors, each for itself, and whether its room is to be seen: from inside the building, or through a door that is open.</summary>
        void Doors()
        {
            Ajar = 0f; glimpsed = false; var eye = Camera.main; bool ready = Ready;
            for (int k = 0; k < ways.Length; k++)
            {
                var w = ways[k]; bool bare = w.leaves.Length == 0, open = ready && (bare || by[k] || Time.time < held[k]);
                swung[k] = bare ? open ? 1f : 0f : Mathf.MoveTowards(swung[k], open ? 1f : 0f, Time.deltaTime * 1.6f);
                float swing = Mathf.SmoothStep(0f, 84f, swung[k]);
                for (int i = 0; i < w.leaves.Length; i++) w.leaves[i].localRotation = hung[k][i] * Quaternion.Euler(0, i == 0 ? -swing : swing, 0);
                if (w.shut != null) w.shut.enabled = swung[k] < 0.45f || Theirs;
                Ajar = Mathf.Max(Ajar, swung[k]);
                glimpsed |= swung[k] > 0f && (eye == null || Vector3.Dot(eye.transform.position - w.at.position, w.Out) > -0.6f);
            }
            if (plan == null) return;
            bool seen = In; foreach (var d in house) seen |= d != null && d.glimpsed;
            if (seen) lastSeen = Time.time; // and a moment longer: on a sill between two rooms one may be in neither
            plan.Show(Time.time - lastSeen < 0.7f, away < 14f);
            if (family != null && (away < 12f || family.Count > 0)) family.Tick(In, plan.Shown);
        }

        public bool Trading { get { var c = DayClock.Now; return (c == null || DayClock.Within(c.hour, from, until)) && !Fallen; } }
        /// <summary>A shop, a teahouse or an auction of a town that has fallen: shut until it is won back. Homes and inns still take people in.</summary>
        public bool Fallen { get { return (kind == Kind.Shop || kind == Kind.Teahouse || use == "auction" || use == "auctionHouse") && TownNews.Down(transform.position, ref town); } }
        string town;

        void Update()
        {
            if (asleep && Time.time < next) return; // a town has hundreds of doors: one far off looks round once a second
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            if (crowd == null) { var l = Land.At(transform.position); if (l != null) crowd = l.crowd; }
            var you = rig.walker.transform.position;
            if (Time.time >= next)
            {
                next = Time.time + 0.2f;
                bool was = Occupied; Occupied = Inside(you); if (In) wasIn = Time.time;
                // A house squeezed onto a narrow plot has a steeper stair than the hillsides one may walk up.
                if (was != Occupied && Great) { if (Occupied) Hall = this; else if (Hall == this) { Hall = null; foreach (var d in house) if (d != null && d.Occupied) Hall = d; } } // back out of where two overlap: still in the other
                if (was != Occupied && !(Great && !Occupied && Hall != null)) { var body = rig.walker.GetComponent<CharacterController>(); if (body != null) { if (hills <= 0f) hills = body.slopeLimit; body.slopeLimit = Occupied ? 50f : hills; } }
                float far = Great ? HouseOff(you) : Occupied ? 0f : Vector3.Distance(you, DoorAt), reach = Great ? (Bare ? 34f : 18f) : kind == Kind.Home ? 18f : 34f; // a shop's front is open: its room must be there before you can look in
                if (Force < 0) far = 1000f;
                away = far;
                if (plan == null && coming == null && far < reach) coming = Resources.LoadAsync<GameObject>(room);
                else if (plan != null && far > reach + 10f) Leave();
                // Somebody going in or out: one of the household, or of the crowd, at the sill.
                near = Trading && !Barred && far < 3.2f || Occupied && far < 4f && (you - DoorAt).sqrMagnitude < 9f || Force > 0;
                asleep = plan == null && coming == null && far > 60f && Ajar <= 0f; if (asleep) next = Time.time + 1f + seed % 10 * 0.03f;
                if (leaves.Length > 0 && far < 40f && crowd != null && crowd.AnyoneAt(DoorAt, 1.5f)) holdOpen = Time.time + 1f;
                if (Great) { AtDoors(you, far); if (Force >= 0) away = Off(you); }
                if (plan != null) plan.Shine(DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f);
            }
            if (coming != null && coming.isDone && Time.frameCount > lastIn + 2) { lastIn = Time.frameCount; Arrive(); } // one at a time, down a street of them
            if (Great) { Doors(); return; }

            bool open = plan != null && (kind == Kind.Shop ? Trading || Occupied : near || Time.time < holdOpen);
            Ajar = Mathf.MoveTowards(Ajar, open ? 1f : 0f, Time.deltaTime * 1.6f);
            float swing = Mathf.SmoothStep(0f, 84f, Ajar);
            for (int i = 0; i < leaves.Length; i++) leaves[i].localRotation = closed[i] * Quaternion.Euler(0, i == 0 ? -swing : swing, 0);
            if (boards != null) boards.enabled = !(Trading || Occupied);
            // Nobody walks through a leaf that is still shut, and the door never closes on anybody in it.
            if (shut != null) shut.enabled = kind == Kind.Shop ? !open : Ajar < 0.45f || Theirs;
            if (plan != null)
            {
                // Seen from in there, or from before the front: from behind or beside, the walls hide it.
                var eye = Camera.main; bool before = eye == null || transform.InverseTransformPoint(eye.transform.position).z > door.z - 0.6f;
                plan.Show(Occupied || Ajar > 0f && before, (Occupied || away < 14f) && !(left && DayClock.Now != null && DayClock.Evening(DayClock.Now.hour) > 0.3f));
            }
            if (family != null && (kind == Kind.Shop || away < 12f || family.Count > 0)) family.Tick(Occupied, plan.Shown); // nobody is called up behind a door you pass by
        }

        void Arrive()
        {
            var prefab = coming.asset as GameObject; coming = null;
            if (prefab == null) { Debug.LogError("[Doorway] no room " + room); enabled = false; return; }
            var go = Instantiate(prefab, transform, false);
            go.name = "Room";
            plan = go.GetComponent<RoomPlan>(); plan.Solidify(); var here = Land.At(transform.position); RoomLife.Dress(plan, here != null ? here.id : "", kind == Kind.Home && !Great, this); ElderRoom.Dress(plan, this);
            plan.Show(false, false); var dress = go.AddComponent<RoomDress>(); dress.door = this; dress.plan = plan; // what its trade has besides
            if (crowd != null) family = new Household(new Household.House { frame = transform, kind = kind, use = use, from = from, until = until, door = door, seed = seed, inside = Inside, still = joined, great = Great, root = Great ? transform.parent.parent : null }, plan, crowd);
        }

        void Leave()
        {
            if (family != null) { family.Gone(); family = null; }
            Destroy(plan.gameObject); plan = null;
        }
    }
}
