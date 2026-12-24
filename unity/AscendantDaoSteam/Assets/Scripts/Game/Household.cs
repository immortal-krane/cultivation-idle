// The people inside one building while its room is in (Doorway.cs): those of the crowd whose own door this is, once they
// have come home, and a few who keep the house. They eat and sit by day, cook before meals, and at night lie in the beds:
// never more of them than there are beds. In a shop somebody keeps the counter; in the teahouse guests come and go. The
// sect's halls have a place for each of those who work or study there (a place's `look`), and its refectory has mealtimes.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Household
    {
        sealed class Person
        {
            public int look, coat, id = -1; // id: their number in the crowd, or -1 for somebody who stays in
            public string who; // of a school: their name there (School.cs)
            public float scale = 1f, from, until; public bool keeps;
            public GameObject go; public Figure figure; public CapsuleCollider solid; public Renderer[] all;
            public int own = -1; // the one place in here that is theirs
            public int claim = -1; // of a new place's people, in an ordinary house: where they are now (Claim)
            public int at = -1, going = -1, leg; public bool leaving; public float phase;
        }

        /// <summary>What the household goes by: the building's frame, what it is for, its hours and its door.</summary>
        public sealed class House
        {
            public Transform frame; public Doorway.Kind kind; public string use = ""; public float from, until; public int seed;
            /// <summary>In the frame: the middle of the door's sill.</summary>
            public Vector3 door;
            /// <summary>Whether a place in the world is inside it; null: nobody of the crowd lives here.</summary>
            public System.Func<Vector3, bool> inside;
            /// <summary>No door of its own to come in by (a palace's wing): nobody comes or goes there while you look.</summary>
            public bool still;
            /// <summary>A great building: nobody is put in a place upstairs before your eyes.</summary>
            public bool great;
            /// <summary>What bodies are put under; null: the frame's parent. A great building's frame lies under the building, with its scale.</summary>
            public Transform root;
        }

        readonly House door; readonly RoomPlan plan; readonly Crowd crowd;
        readonly List<Person> people = new List<Person>();
        readonly List<int> beds = new List<int>(), seats = new List<int>(), stoves = new List<int>();
        int counter = -1;
        float next;
        static readonly string[] Stay = { "oldWoman", "townswoman", "oldMan", "townsman", "washerwoman" };
        static readonly string[] Guests = { "scholar", "townsman", "merchant", "oldMan", "townswoman", "monk", "discipleMale", "discipleFemale" };

        static readonly string[] Lodgers = { "merchant", "porter", "scholar", "townsman", "monk", "youthMale", "oldMan", "townswoman" };
        static readonly string[] Disciples = { "discipleMale", "discipleFemale", "discipleMale", "discipleFemale", "monk" };
        static readonly string[] OfTheSword = { "swordMale", "swordFemale" }, OfTheSect = { "discipleMale", "discipleFemale" };
        /// <summary>Who may take a place that asks for somebody by its `look` (the plans of art/blender/steamkit/sectrooms.py, cityrooms.py and caverns.py).</summary>
        static readonly Dictionary<string, string[]> Looks = new Dictionary<string, string[]>
        {
            { "elder", new[] { "sectElder" } }, { "sword", OfTheSword }, { "disciple", OfTheSect }, { "miner", new[] { "porter" } }, { "monk", new[] { "monk" } }, { "guard", new[] { "guard" } },
            { "auctioneer", new[] { "auctioneer" } }, { "buyer", new[] { "merchant", "scholar", "townsman", "townswoman", "sectElder", "discipleMale" } }, { "clerk", new[] { "scholar" } },
            { "governor", new[] { "merchant" } }, { "petitioner", new[] { "townsman", "farmer", "oldMan", "oldWoman", "townswoman" } }, { "pilgrim", new[] { "townswoman", "oldMan", "discipleFemale", "scholar" } }
        };
        const int MostAtOnce = 12;
        static int made;

        public int Count { get { int n = 0; foreach (var p in people) if (p.go != null && p.go.activeSelf) n++; return n; } }

        public Household(House door, RoomPlan plan, Crowd crowd)
        {
            this.door = door; this.plan = plan; this.crowd = crowd;
            for (int i = 0; i < plan.places.Length; i++)
            {
                string act = plan.places[i].act;
                (act == "sleep" ? beds : act == "sit" ? seats : stoves).Add(i);
                if (act == "keep") { counter = i; stoves.Remove(i); }
            }
            var rnd = new System.Random(door.seed);
            if (door.kind == Doorway.Kind.Teahouse)
            {
                Add(rnd, counter >= 0 && !string.IsNullOrEmpty(plan.places[counter].look) ? plan.places[counter].look : "teaMaster", door.from, door.until).keeps = true;
                for (int i = 0; i < seats.Count; i++)
                {
                    float came = door.from + 0.5f + (float)rnd.NextDouble() * 8f;
                    Add(rnd, Guests[rnd.Next(Guests.Length)], came, Mathf.Min(door.until - 0.3f, came + 3f + (float)rnd.NextDouble() * 5f));
                }
                foreach (int i in stoves) if (!string.IsNullOrEmpty(plan.places[i].look)) Add(rnd, plan.places[i].look, door.from, door.until).own = i; // a restaurant's cook, at one range; the other is for whoever comes to cook
                return;
            }
            if (door.kind == Doorway.Kind.Inn)
            {
                // The keeper is always up for a late knock; each guest has a bed here, and by day comes and goes.
                Add(rnd, "merchant", 0f, 0f).keeps = true;
                for (int i = 0; i < beds.Count; i++) Add(rnd, Lodgers[rnd.Next(Lodgers.Length)], 16f + (float)rnd.NextDouble() * 3f, 8f + (float)rnd.NextDouble() * 4f);
                return;
            }
            if (School.Keeps(door.use)) { Lodge(rnd); return; }
            if (System.Array.Exists(plan.places, p => !string.IsNullOrEmpty(p.look))) { Appoint(rnd); return; }
            if (door.use == "hall" || door.use == "office")
            {
                int most = Mathf.Min(seats.Count, door.use == "hall" ? 5 : 3);
                for (int i = 0; i < most; i++) Add(rnd, door.use == "office" ? "scholar" : i == 0 ? "sectElder" : Disciples[rnd.Next(Disciples.Length)], 7.5f + (float)rnd.NextDouble(), 17f + (float)rnd.NextDouble() * 2f);
                return;
            }
            if (door.use == "guard")
            {
                int off = Mathf.Min(beds.Count, 2 + rnd.Next(2)); for (int i = 0; i < off; i++) Add(rnd, "guard", 0f, 0f); // the watch that is off duty
            }
            // Those who stay in, then everybody in the crowd with this door of their own, while there are beds.
            bool dorm = door.use == "dorm"; int staying = door.use == "guard" ? 0 : dorm ? 1 : Mathf.Min(beds.Count, 1 + rnd.Next(2));
            for (int i = 0; i < staying; i++) Add(rnd, dorm ? OfTheSect[rnd.Next(2)] : Stay[rnd.Next(Stay.Length)], 0f, 0f);
            if (door.kind == Doorway.Kind.Shop) people[0].keeps = true;
            Neighbours();
        }

        /// <summary>Everybody of the crowd whose own door this is, while there are beds.</summary>
        void Neighbours()
        {
            for (int i = 0; i < crowd.people.Length && people.Count < beds.Count; i++)
            {
                var p = crowd.people[i];
                if (door.inside == null || p.home.Length < 2 || !door.inside(p.home[p.home.Length - 1])) continue;
                people.Add(new Person { look = p.look, coat = p.coat, scale = p.scale, id = i, phase = p.phase });
            }
        }

        // ------------------------------------------------------------ a school's house (School.cs)

        School.Room room; int named;

        /// <summary>The school's own people, who are here at their hours; its cook, who has no name; and in the pupils' houses the pupils whose door it is.</summary>
        void Lodge(System.Random rnd)
        {
            room = School.RoomAt(door.frame.position, door.use); if (room == null) return; // the school does not know its people yet: Tick asks again
            foreach (var p in School.Of(room)) Add(rnd, p.Value, 0f, 0f).who = p.Key;
            if (System.Array.Exists(plan.places, p => p.look == Cook)) Add(rnd, "townswoman", 0f, 0f).who = Cook;
            named = people.Count; if (door.use == "pupils") Neighbours();
        }
        const string Cook = "cook";

        /// <summary>Their place at this hour; -1: they are not in.</summary>
        int Lodged(int k, float h)
        {
            var p = people[k]; if (p.who == null) return DayClock.Within(h, 21f, 6f) ? k < beds.Count ? beds[k] : -1 : Spare(k);
            string does = p.who == Cook ? DayClock.Within(h, 5f, 20.5f) ? "stands" : "sleeps" : School.Does(p.who, room); if (does == null) return -1;
            string act = does == "sleeps" ? "sleep" : does == "sits" ? "sit" : "stand";
            for (int i = 0; i < plan.places.Length; i++) if (plan.places[i].look == p.who && plan.places[i].act == act) return i;
            return act == "sleep" ? k < beds.Count ? beds[k] : -1 : Spare(k);
        }

        /// <summary>A seat for whoever can sit down, or a place to stand: each takes what those before them left.</summary>
        int Spare(int k)
        {
            int seat = 0, stand = 0;
            for (int i = 0; i <= k; i++)
            {
                bool sits = !crowd.looks[people[i].look].name.StartsWith("youth"); // the young have no way of sitting down yet
                int at = sits && seat < seats.Count ? seats[seat++] : -1;
                if (at < 0) while (stand < stoves.Count && at < 0) { int s = stoves[stand++]; if (plan.places[s].act == "stand" && string.IsNullOrEmpty(plan.places[s].look)) at = s; }
                if (i == k) return at;
            }
            return -1;
        }

        // ------------------------------------------------------------ an ordinary house with somebody of a new place in it (School.cs)

        School.Room visit; float asked;

        /// <summary>
        /// An inn, a teahouse or a home where the plan of a new place has some of its people: they come to its household as guests with names. They
        /// have first choice of the places in it, and whoever is there every day finds another, or is out.
        /// </summary>
        void Visits()
        {
            if (visit == null)
            {
                if (Time.time < asked) return; asked = Time.time + 3f; visit = School.RoomAt(door.frame.position, door.use); if (visit == null) return;
                var rnd = new System.Random(door.seed ^ 0x5ea7); foreach (var p in School.Of(visit)) Add(rnd, p.Value, 0f, 0f).who = p.Key;
            }
            foreach (var p in people) if (p.who != null) p.claim = Claim(p);
        }

        int Claim(Person p)
        {
            string does = School.Does(p.who, visit); if (does == null) return -1;
            string act = does == "sleeps" ? "sleep" : does == "sits" ? "sit" : does == "keeps" ? "keep" : "stand";
            if (p.claim >= 0 && plan.places[p.claim].act == act) return p.claim; // where they were
            int any = -1;
            for (int i = 0; i < plan.places.Length; i++)
            {
                string own = plan.places[i].act; if (own == "use" || own == "sleep" && act != "sleep" || own == "keep" && act != "keep" || people.Exists(q => q != p && q.who != null && q.claim == i)) continue;
                if (own == act) return i; if (any < 0) any = i;
            }
            return any;
        }

        /// <summary>The body of one of them while it is to be seen in here, or null.</summary>
        public Transform Lodger(string who) { foreach (var p in people) if (p.who == who && p.go != null && p.go.activeSelf) return p.go.transform; return null; }

        /// <summary>One person to each place that asks for somebody (Looks), each with hours of their own.</summary>
        void Appoint(System.Random rnd)
        {
            var places = new List<int>(); for (int i = 0; i < plan.places.Length; i++) if (!string.IsNullOrEmpty(plan.places[i].look) && (door.use != "cavern" || plan.places[i].act == "stand")) places.Add(i); // not at the ore, nor in a lair
            while (places.Count > MostAtOnce) { int k = rnd.Next(places.Count); if (plan.places[places[k]].act == "sit") places.RemoveAt(k); } // not every bench of the refectory
            foreach (int i in places)
            {
                var place = plan.places[i]; string[] may; if (!Looks.TryGetValue(place.look, out may)) may = OfTheSect; string look = may[rnd.Next(may.Length)];
                bool always = place.act == "sleep" || door.use == "quarters"; // a patient; an elder at home
                var p = Add(rnd, look, always ? 0f : place.act == "keep" ? door.from : 6f + (float)rnd.NextDouble() * 2.5f, always ? 0f : place.act == "keep" ? door.until : 18f + (float)rnd.NextDouble() * 3f);
                p.own = i;
            }
        }

        Person Add(System.Random rnd, string look, float from, float until)
        {
            var p = new Person { look = System.Array.FindIndex(crowd.looks, l => l.name == look), coat = rnd.Next(3), scale = 0.97f + 0.06f * (float)rnd.NextDouble(), phase = (float)rnd.NextDouble(), from = from, until = until };
            if (p.look < 0) p.look = 0;
            people.Add(p); return p;
        }

        /// <summary>Whoever is at this house's counter, once they stand there and you are before it: what they are ("teaMaster", "host" of a kitchen, or as they look, in a shop), or null: an inn's keeper and an elder at a desk only talk. The auctioneer has no counter: they are asked where they stand.</summary>
        public string Keeper(Vector3 you, float within, out Transform who)
        {
            who = null; bool trades = door.kind == Doorway.Kind.Shop || door.kind == Doorway.Kind.Teahouse; if (!trades && door.use != "auction") return null;
            foreach (var p in people)
            {
                if (p.who != null || p.go == null || !p.go.activeSelf || p.at < 0 || p.going >= 0 || p.leaving || (trades ? plan.places[p.at].act != "keep" : crowd.looks[p.look].name != "auctioneer")) continue;
                var d = p.go.transform.position - you; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f;
                if (d.sqrMagnitude < within * within) { who = p.go.transform; string look = crowd.looks[p.look].name; return door.kind != Doorway.Kind.Teahouse || look == "teaMaster" ? look : "host"; }
            }
            return null;
        }

        /// <summary>The room is going: whoever was held in it may go out to work again.</summary>
        public void Gone() { foreach (var p in people) { if (p.id >= 0) crowd.kept.Remove(p.id); if (p.go != null) Object.Destroy(p.go); } people.Clear(); }

        bool Home(Person p)
        {
            if (p.id >= 0) return crowd.Doing(p.id) == "Home" && !crowd.Called(p.id);
            if (p.who != null) return true; // their hours are the school's
            if (DayClock.Now == null) return true;
            float h = DayClock.Now.hour, late = p.phase * 0.5f; // in ones and twos to a meal, not all at the stroke of the bell
            if (p.own >= 0 && door.use == "refectory" && plan.places[p.own].act == "sit") return DayClock.Within(h, 6f + late, 8f + late) || DayClock.Within(h, 11.5f + late, 13.3f + late) || DayClock.Within(h, 17.5f + late, 19.3f + late);
            return DayClock.Within(h, p.from, p.until);
        }

        /// <summary>Where each should be at this hour; -1: nowhere (there is no more room).</summary>
        int Wanted(int k)
        {
            if (visit == null) return Usual(k); if (people[k].who != null) return people[k].claim;
            int at = Usual(k); if (at >= 0) foreach (var q in people) if (q.who != null && q.claim == at) return -1; return at;
        }

        int Usual(int k)
        {
            var p = people[k]; float h = DayClock.Now != null ? DayClock.Now.hour : 10f;
            if (School.Keeps(door.use)) return Lodged(k, h);
            if (p.own >= 0) return door.use == "quarters" && beds.Count > 0 && DayClock.Within(h, 21.75f, 5.5f) ? beds[0] : p.own;
            if (door.kind == Doorway.Kind.Teahouse) return p.keeps ? counter : k - 1 < seats.Count ? seats[k - 1] : -1;
            if (door.kind == Doorway.Kind.Inn) { if (p.keeps) return counter; return DayClock.Within(h, 21.75f, 6.5f) ? beds[k - 1] : k - 1 < seats.Count ? seats[k - 1] : -1; }
            if (p.keeps && counter >= 0 && DayClock.Within(h, door.from, door.until)) return counter;
            if (DayClock.Within(h, 21.75f, 6f)) return k < beds.Count ? beds[k] : -1;
            bool cooking = DayClock.Within(h, 6f, 7.5f) || DayClock.Within(h, 11f, 12.5f) || DayClock.Within(h, 17f, 18.5f);
            int first = door.kind == Doorway.Kind.Shop && people.Count > 1 ? 1 : 0; // the keeper is busy
            if (k == first && cooking && stoves.Count > 0) return stoves[0];
            return k < seats.Count ? seats[k] : k - seats.Count < stoves.Count ? stoves[k - seats.Count] : -1;
        }

        public void Tick(bool youAreIn, bool shown)
        {
            float dt = Mathf.Min(Time.deltaTime, 0.1f);
            bool look = Time.time >= next; if (look) next = Time.time + 0.4f;
            if (look && room == null && School.Keeps(door.use)) Lodge(new System.Random(door.seed));
            if (look && !School.Keeps(door.use)) Visits();
            for (int k = 0; k < people.Count; k++)
            {
                var p = people[k];
                if (look)
                {
                    int want = Home(p) ? Wanted(k) : -1;
                    if (p.id >= 0) { if (want >= 0) crowd.kept.Add(p.id); else if (p.at < 0 && p.going < 0) crowd.kept.Remove(p.id); }
                    if (want != (p.going >= 0 ? p.going : p.at) && !(p.leaving && want < 0)) Change(p, want, youAreIn);
                }
                if (p.go == null) continue;
                foreach (var r in p.all) r.enabled = shown;
                if (p.going >= 0 || p.leaving) Walk(p, dt);
            }
        }

        bool Ground(int i) { return !door.still && plan.places[i].way.Length > 1 && plan.places[i].at.y < door.door.y + 1f; }

        /// <summary>To another place: on foot by the door while you are in there and it is on the ground floor, otherwise unseen.</summary>
        void Change(Person p, int want, bool youAreIn)
        {
            if (want >= 0 && p.go == null) { if (made == Time.frameCount) { next = 0f; return; } made = Time.frameCount; } // one body a frame, in the whole street
            p.leaving = false; p.going = -1;
            if (want < 0)
            {
                if (youAreIn && p.at >= 0 && Ground(p.at) && p.go != null) { p.leaving = true; p.leg = plan.places[p.at].way.Length; Stand(p); return; }
                if (youAreIn && p.at >= 0 && InView(p.at)) return; // not in front of you
                Away(p); return;
            }
            if (youAreIn && p.at < 0 && Ground(want)) { Body(p); p.going = want; p.leg = 0; p.go.transform.position = World(plan.places[want].way[0]); Stand(p); return; }
            if (youAreIn && p.at >= 0 && (InView(p.at) || InView(want))) return; // not in front of you
            if (youAreIn && door.great && InView(want)) return;
            Settle(p, want);
        }

        bool InView(int i)
        {
            var eye = Camera.main; if (eye == null) return false;
            var v = eye.WorldToViewportPoint(World(plan.places[i].at) + Vector3.up * 0.6f);
            return v.z > 0f && v.x > -0.1f && v.x < 1.1f && v.y > -0.1f && v.y < 1.1f && Vector3.Distance(eye.transform.position, World(plan.places[i].at)) < 14f;
        }

        Vector3 World(Vector3 local) { return door.frame.TransformPoint(local); }
        Vector3 Facing(int i) { var d = door.frame.TransformDirection(Vector3.Scale(plan.places[i].facing, new Vector3(Mathf.Sign(door.frame.lossyScale.x), 1, 1))); d.y = 0; return d.normalized; }

        void Body(Person p)
        {
            if (p.go != null) { p.go.SetActive(true); return; }
            var look = crowd.looks[p.look];
            p.go = Object.Instantiate(look.prefab, door.root != null ? door.root : door.frame.parent);
            p.go.name = "Inside: " + look.name;
            p.go.transform.localScale = Vector3.one * p.scale;
            p.figure = p.go.GetComponentInChildren<Figure>(); p.solid = p.go.GetComponent<CapsuleCollider>();
            p.all = p.go.GetComponentsInChildren<Renderer>(true);
            if (look.coats.Length > 0) foreach (var r in p.all) if (r.sharedMaterial == look.coats[0]) r.sharedMaterial = look.coats[p.coat % look.coats.Length];
        }

        void Stand(Person p) { if (p.solid != null) p.solid.enabled = false; p.figure.Loop("Walk", 0.3f); }

        void Away(Person p)
        {
            p.at = p.going = -1; p.leaving = false;
            if (p.go != null) p.go.SetActive(false);
            if (p.id >= 0) crowd.kept.Remove(p.id);
        }

        void Settle(Person p, int i)
        {
            Body(p); p.at = i; p.going = -1; p.leaving = false;
            var place = plan.places[i]; var at = World(place.at); var fwd = Facing(i); var t = p.go.transform;
            if (place.act == "sleep")
            {
                // On their back, the head on the pillow, the quilt over them.
                float tall = (p.solid != null ? p.solid.height : 1.7f) * p.scale;
                t.SetPositionAndRotation(at + fwd * (tall - 0.16f), Quaternion.LookRotation(Vector3.up, -fwd));
            }
            else t.SetPositionAndRotation(at, Quaternion.LookRotation(fwd));
            if (p.solid != null) p.solid.enabled = place.act == "keep" || place.act == "stand";
            string clip = place.act == "sleep" ? "Stand" : place.act == "sit" ? "Sit" : place.act == "meditate" ? "Meditate" : "Wait";
            p.figure.BeginLoop(p.figure.Has(clip) ? clip : "Stand", p.phase);
        }

        /// <summary>In from the door to their place, or from it out to the door.</summary>
        void Walk(Person p, float dt)
        {
            var place = plan.places[p.going >= 0 ? p.going : p.at]; int n = place.way.Length;
            int target = p.going >= 0 ? p.leg + 1 : p.leg - 1;
            if (target < 0) { Away(p); return; }
            var to = World(target >= n ? place.at : place.way[target]); var t = p.go.transform;
            var d = to - t.position; var flat = new Vector3(d.x, 0, d.z);
            if (flat.sqrMagnitude > 1e-4f) t.rotation = Quaternion.Slerp(t.rotation, Quaternion.LookRotation(flat), 1f - Mathf.Exp(-7f * dt));
            t.position = Vector3.MoveTowards(t.position, to, 1.15f * dt);
            if ((t.position - to).sqrMagnitude > 1e-3f) return;
            p.leg = target;
            if (p.going >= 0 && target >= n) Settle(p, p.going);
        }
    }
}
