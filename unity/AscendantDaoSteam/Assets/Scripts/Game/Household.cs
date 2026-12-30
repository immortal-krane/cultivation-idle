// The people inside one building while its room is in (Doorway.cs): those of the crowd whose own door this is, once they
// have come home, and a few who keep the house. They eat and sit by day, cook before meals, and at night lie in the beds:
// never more of them than there are beds. Each has a day of their own (Core/DayPlan.cs), and does what they do at the thing it is
// done at: the cook at the stove, the smith at the forge (WorkPost.cs). Where the house has become a clinic or an eatery, one of them is its doctor or its cook (Core/HouseWork.cs). In a shop somebody keeps the counter; in the teahouse guests come and go. The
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
            public string work, title; public bool hired; public int post = -1; // of a house that has become something else: what they are there, and the place they do it at (Employ)
            public int claim = -1; // of a new place's people, in an ordinary house: where they are now (Claim)
            public int at = -1, going = -1, leg; public bool leaving; public float phase, waits, moved = -10f; // moved: when they last came nearer to you, or were put somewhere
            public Trade trade; public bool idle = true, cooks, plans, young, duties; public DayTurn[] day; public int turns, made; public readonly List<Vector3> route = new List<Vector3>(); public float stroke; // their day (Plan)
            public bool OnFoot { get { return go != null && go.activeSelf && (going >= 0 || leaving); } }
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
        readonly Posts posts; readonly string does; readonly Doorway front; int counter = -1; bool triedBeds;
        float next; readonly float born = Time.time;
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

        /// <summary>Whether somebody lies in this bed: those on their way to it or out of it do not.</summary>
        public bool Abed(int place) { foreach (var p in people) if (p.at == place && p.going < 0 && !p.leaving && p.go != null && p.go.activeSelf) return true; return false; }

        public Household(House door, RoomPlan plan, Crowd crowd)
        {
            this.door = door; this.plan = plan; this.crowd = crowd;
            for (int i = 0; i < plan.places.Length; i++)
            {
                string act = plan.places[i].act;
                (act == "sleep" ? beds : act == "sit" ? seats : stoves).Add(i);
                if (act == "keep") { counter = i; stoves.Remove(i); }
            }
            front = door.frame.GetComponent<Doorway>(); does = WorkPost.UseOf(front, door); posts = WorkPost.Of(plan, does);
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
            if (door.kind == Doorway.Kind.Shop) { if (people.Count == 0) Add(rnd, "townswoman", door.from, door.until); var k = people[0]; k.keeps = true; k.idle = false; k.from = door.from; k.until = door.until; k.trade = does == "workshop" ? Trade.Smith : does == "herbs" ? Trade.Pharmacist : Trade.Shopkeeper; }
            Neighbours(); int cook = door.kind == Doorway.Kind.Shop && people.Count > 1 ? 1 : 0; if (people.Count > cook) people[cook].cooks = true; // the keeper is busy
            foreach (var p in people) p.plans = true;
            // A workshop's own hand: at the forge by day, and at home elsewhere at night.
            bool forge = false; for (int i = 0; i < posts.Count; i++) forge |= posts.Kind(i) == PostKind.Forge || posts.Kind(i) == PostKind.Bench;
            if (does == "workshop" && forge && door.from != door.until) { var hand = Add(rnd, "porter", door.from + 0.2f + 0.6f * (float)rnd.NextDouble(), door.until - 0.3f - 0.8f * (float)rnd.NextDouble()); hand.trade = Trade.Smith; hand.idle = false; hand.plans = true; }
        }

        /// <summary>Everybody of the crowd whose own door this is, while there are beds.</summary>
        void Neighbours()
        {
            for (int i = 0; i < crowd.people.Length && people.Count < beds.Count; i++)
            {
                var p = crowd.people[i];
                if (door.inside == null || p.home.Length < 2 || !door.inside(p.home[p.home.Length - 1])) continue;
                people.Add(new Person { look = p.look, coat = p.coat, scale = p.scale, id = i, phase = p.phase, trade = crowd.TradeOf(i), young = crowd.looks[p.look].name.StartsWith("youth") });
            }
        }

        // ------------------------------------------------------------ a house that has become something else (Core/HouseWork.cs)

        bool employed; // it has been seen to, or there is nothing to see to

        /// <summary>
        /// Somebody of the household does the work of what the house has become, once the engine knows such a house; until then all is as it was. Nobody comes for it: whoever lives here
        /// keeps their looks, their bed and their way of the evening. In a shop it is the keeper. Who has a place of their own already is only called by it, if they look the part.
        /// </summary>
        void Employ()
        {
            if (front == null || string.IsNullOrEmpty(front.became) || door.kind != Doorway.Kind.Home && door.kind != Doorway.Kind.Shop) { employed = true; return; }
            var keeper = RoomDress.Keeper; if (keeper == null) return; bool sure; string word = RoomThings.Word(keeper, front, out sure); if (word == null) { employed = sure; return; }
            employed = true; if (word != front.became) return;
            var looks = new List<string>(); foreach (var p in people) looks.Add(p.id >= 0 || p.who != null || p.own >= 0 || p.young || p.keeps || p.plans && !p.idle ? null : crowd.looks[p.look].name); // a neighbour of the crowd has a living already
            var found = RoomThings.Things(front, plan, word, front.within); var marks = RoomThings.Marks(plan); float floor = RoomThings.Floor(plan); bool first = true;
            foreach (var r in HouseWork.For(word))
            {
                bool shop = first && people.Count > 0 && people[0].keeps; first = false; if (shop) { people[0].trade = r.trade; people[0].day = null; Call(people[0], r.name); continue; }
                int k = HouseWork.Who(r, looks);
                if (k < 0) { var has = people.Find(p => p.own >= 0 && p.id < 0 && p.work == null && System.Array.IndexOf(r.fits, crowd.looks[p.look].name) >= 0); if (has != null) Call(has, r.name); continue; }
                looks[k] = null; var one = people[k]; one.trade = r.trade; one.hired = true; one.idle = false; one.from = r.from + 0.4f * one.phase; one.until = r.until - 0.4f * one.phase; one.day = null; // a new day, with work in it
                one.post = HouseWork.Post(r, found, marks, floor, i => i != counter && !people.Exists(p => p.post == i || p.own == i)); Call(one, r.name);
            }
            // Whoever is at work has no time to cook for the house, if there is somebody else.
            var busy = people.Find(p => p.hired && p.cooks); var other = people.Find(p => p.id < 0 && p.who == null && p.plans && p.idle && !p.young); if (busy != null && other != null) { busy.cooks = false; other.cooks = true; other.day = null; }
        }
        void Call(Person p, string work) { p.work = work; p.title = "The " + work; if (p.go != null) p.go.name = Named(p); }
        string Named(Person p) { return "Inside: " + crowd.looks[p.look].name + (p.work != null ? ", the " + p.work : ""); }
        /// <summary>Their own place of work is theirs now: they are at work, and nobody with a name has it.</summary>
        bool AtPost(Person p) { return p.post >= 0 && Does_(p) == Game.Does.Work && !posts.Barred(p.post) && !people.Exists(q => q.who != null && q.claim == p.post); }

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
            int kept = Taken(); if (p.claim >= 0 && p.claim != kept && plan.places[p.claim].act == act) return p.claim; // where they were
            int any = -1;
            for (int i = 0; i < plan.places.Length; i++)
            {
                string own = plan.places[i].act; if (i == kept || own == "use" || own == "sleep" && act != "sleep" || own == "keep" && act != "keep" || people.Exists(q => q != p && q.who != null && q.claim == i)) continue;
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
            int seats = 0; foreach (int i in places) if (plan.places[i].act == "sit") seats++; if (places.Count > MostAtOnce) Debug.Log("[Household] " + does + " of " + door.use + " asks for " + places.Count + ", of whom " + seats + " sit");
            while (places.Count > MostAtOnce && seats > 0) { int k = rnd.Next(places.Count); if (plan.places[places[k]].act == "sit") { places.RemoveAt(k); seats--; } } // not every bench of the refectory; those who stand, keep or lie there all stay, however many they are
            foreach (int i in places)
            {
                var place = plan.places[i]; string[] may; if (!Looks.TryGetValue(place.look, out may)) may = OfTheSect; string look = may[rnd.Next(may.Length)];
                bool always = place.act == "sleep" || door.use == "quarters"; // a patient; an elder at home
                var p = Add(rnd, look, always ? 0f : place.act == "keep" ? door.from : 6f + (float)rnd.NextDouble() * 2.5f, always ? 0f : place.act == "keep" ? door.until : 18f + (float)rnd.NextDouble() * 3f);
                p.own = i; if (place.act == "keep" && (does == "library" || does == "scriptures" || does == "study" || does == "archive")) { p.trade = Trade.Librarian; p.idle = false; p.plans = true; }
                // The sect's own in its halls are at one duty after another there, and out at meals. Whoever is ill, at table, in a cavern or in their rooms stays as they are.
                else if ((place.look == "disciple" || place.look == "sword") && !always && place.act != "keep" && System.Array.IndexOf(Apart, door.use) < 0) { p.duties = p.plans = true; p.idle = false; }
            }
        }

        static readonly string[] Apart = { "refectory", "cavern", "infirmary", "dorm", "quarters" };
        /// <summary>Where a disciple is in one of the sect's halls: at a free place for the duty of the hour, else at their own. Nobody takes a place that is kept for another sort of person.</summary>
        int OnDuty(Person p, int k)
        {
            int at = posts.Seek(k, Posts.Wants(Trade.Disciple, Does_(p)), p.own); if (at < 0) return Take(k, p.own); string look = plan.places[at].look;
            return at == p.own || string.IsNullOrEmpty(look) || look == "disciple" || look == "sword" ? at : Take(k, p.own);
        }

        Person Add(System.Random rnd, string look, float from, float until)
        {
            var p = new Person { look = System.Array.FindIndex(crowd.looks, l => l.name == look), coat = rnd.Next(3), scale = 0.97f + 0.06f * (float)rnd.NextDouble(), phase = (float)rnd.NextDouble(), from = from, until = until };
            if (p.look < 0) p.look = 0; p.young = look.StartsWith("youth"); p.trade = DayPlan.TradeOf(look, false);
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

        /// <summary>Whoever of the household stands at a place behind a counter, that near, whatever the house is: their body, or null (Doorway.HallKeeper).</summary>
        public Transform Behind(Vector3 you, float within)
        {
            foreach (var p in people)
            {
                if (p.who != null || p.go == null || !p.go.activeSelf || p.at < 0 || p.going >= 0 || p.leaving || plan.places[p.at].act != "keep") continue;
                var d = p.go.transform.position - you; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < within * within) return p.go.transform;
            }
            return null;
        }

        /// <summary>Whoever does the work of the house and is nearest, for the words over their talk: "The doctor", or null. `of`: only that one.</summary>
        public string Work(Vector3 you, float within, Transform of, out Transform who)
        {
            who = null; string title = null; float best = within * within;
            foreach (var p in people) { if (p.title == null || p.go == null || !p.go.activeSelf || p.leaving || of != null && p.go.transform != of) continue; var d = p.go.transform.position - you; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f; if (d.sqrMagnitude < best) { best = d.sqrMagnitude; who = p.go.transform; title = p.title; } }
            return title;
        }

        /// <summary>Whether any of them is that near, or on the way to sit down there.</summary>
        public bool Anyone(Vector3 at, float within) { foreach (var p in people) if (p.go != null && p.go.activeSelf && (Flat(p.go.transform.position, at) < within || p.going >= 0 && Flat(World(plan.places[p.going].at), at) < within)) return true; return false; }

        /// <summary>The room is going: whoever was held in it may go out to work again.</summary>
        public void Gone() { foreach (var p in people) { if (p.id >= 0) crowd.kept.Remove(p.id); if (p.go != null) Object.Destroy(p.go); } people.Clear(); }

        bool Home(Person p)
        {
            if (p.id >= 0) return crowd.Doing(p.id) == "Home" && !crowd.Called(p.id);
            if (p.plans && (p.keeps || p.hired)) return true; // they live over the shop, or behind it
            if (p.plans && p.idle && Does_(p) == Game.Does.Feast) return false; // out with everybody else
            if (p.who != null) return true; // their hours are the school's
            if (p.duties && !SectDay.Duty(Does_(p))) return false; // at a meal, in bed, or at the feast
            if (DayClock.Now == null) return true;
            float h = DayClock.Now.hour, late = p.phase * 0.5f; // in ones and twos to a meal, not all at the stroke of the bell
            if (p.own >= 0 && door.use == "refectory" && plan.places[p.own].act == "sit") return DayClock.Within(h, 6f + late, 8f + late) || DayClock.Within(h, 11.5f + late, 13.3f + late) || DayClock.Within(h, 17.5f + late, 19.3f + late);
            return DayClock.Within(h, p.from, p.until);
        }

        /// <summary>Where each should be at this hour; -1: nowhere (there is no more room).</summary>
        int Wanted(int k)
        {
            int kept = Taken(); if (visit == null) { int usual = Usual(k); return usual >= 0 && usual == kept ? -1 : usual; } if (people[k].who != null) return people[k].claim;
            int at = Usual(k); if (at >= 0 && at == kept) return -1; if (at >= 0) foreach (var q in people) if (q.who != null && q.claim == at) return -1; return at;
        }

        /// <summary>The bed the cultivator has paid for here, or -1 (Kept.cs): nobody else lies in it, and whoever had it has another roof tonight.</summary>
        int Taken()
        {
            if (Time.time >= takenAsked) { takenAsked = Time.time + 1.5f; int b = beds.Count == 0 ? -1 : Kept.BedIn(door.frame.position, door.kind, beds.Count); taken = b < 0 ? -1 : beds[b]; }
            return taken;
        }
        int taken = -1; float takenAsked;

        int Usual(int k)
        {
            var p = people[k]; float h = DayClock.Now != null ? DayClock.Now.hour : 10f; bool fallen = front != null && front.Fallen; // no trade in a fallen town
            if (School.Keeps(door.use)) return Lodged(k, h); if (fallen && door.kind != Doorway.Kind.Shop) return -1;
            if (p.own >= 0 && p.trade == Trade.Librarian && p.plans) { int at = posts.Seek(k, Posts.Wants(p.trade, Does_(p)), k); return at >= 0 ? at : Take(k, p.own); } // between the desk and the shelves
            if (p.duties) return OnDuty(p, k);
            if (p.own >= 0) return door.use == "quarters" && beds.Count > 0 && DayClock.Within(h, 21.75f, 5.5f) ? beds[0] : p.own;
            if (door.kind == Doorway.Kind.Teahouse) return p.keeps ? counter : k - 1 < seats.Count ? seats[k - 1] : -1;
            if (door.kind == Doorway.Kind.Inn) { if (p.keeps) return counter; return DayClock.Within(h, 21.75f, 6.5f) ? beds[k - 1] : k - 1 < seats.Count ? seats[k - 1] : -1; }
            if (p.keeps && counter >= 0 && !fallen && DayClock.Within(h, door.from, door.until)) { posts.Claim(counter, k); return counter; }
            if (!fallen && AtPost(p)) return Take(k, p.post);
            // By their own day, at the thing it is done at; what is taken, or cannot be reached, is left for the next best.
            var now = DayPlan.Answer(Does_(p), true, false, false); // whoever would be out among people and is here has stayed in
            if (fallen && now == Game.Does.Work) now = Game.Does.Home;
            if (now == Game.Does.Sleep) { int bed = k < beds.Count ? beds[k] : -1; return bed >= 0 && !posts.Barred(bed) && (posts.Holder(bed) < 0 || posts.Holder(bed) == k) ? Take(k, bed) : posts.Seek(k, Posts.Wants(p.trade, now)); }
            if (p.young && now != Game.Does.Work && now != Game.Does.Cook) { int stands = posts.Seek(k, Upright, k); if (stands >= 0) return stands; } // the young have no way of sitting down yet
            return posts.Seek(k, Posts.Wants(p.trade, now), k + (int)(p.phase * 7f));
        }
        static readonly PostKind[] Upright = { PostKind.Stand, PostKind.Altar, PostKind.Shelf, PostKind.Goods, PostKind.Stove };
        int Take(int k, int i) { posts.Claim(i, k); return i; }

        /// <summary>What they do at this hour. Those of the crowd have their day from it; the others get one here, a new one when the day is new.</summary>
        Does Does_(Person p)
        {
            if (p.id >= 0) return crowd.Does(p.id); float h = DayClock.Now != null ? DayClock.Now.hour : 10f;
            if (p.day == null || p.made != crowd.Today) { if (p.day == null) p.day = new DayTurn[DayPlan.Most]; p.made = crowd.Today; p.turns = DayPlan.Make(new DayOf { trade = p.trade, seed = unchecked((uint)door.seed * 31u + (uint)(p.phase * 65536f)), idle = p.idle, from = p.from, until = p.until, keeps = !p.duties, lunches = p.duties, plain = p.trade != Trade.Librarian && !p.duties, rule = p.duties ? crowd.Rule : default(SectRule), cooks = p.cooks }, crowd.Feasts ? DayKind.Festival : DayKind.Ordinary, p.day, 0); }
            return DayPlan.At(p.day, 0, p.turns, h);
        }

        /// <summary>Before each look round: what nobody may use now, and what those with names have.</summary>
        void Sort()
        {
            if (!triedBeds) { if (beds.Count == 0) triedBeds = true; else { var why = WorkPost.BedsOf(plan, front != null ? front.room : plan.name); if (why != null) { triedBeds = true; foreach (int b in beds) if (why[b] != null) { unreached.Add(b); posts.Bar(b, true); Debug.Log("[Household] nobody sleeps in bed " + b + " of " + door.frame.name + ": " + why[b]); } } } }
            int mine = Taken(); if (mine != barred) { if (barred >= 0 && !unreached.Contains(barred)) posts.Bar(barred, false); barred = mine; if (mine >= 0) posts.Bar(mine, true); }
            for (int k = 0; k < people.Count; k++) { var p = people[k]; if (p.who != null && p.claim >= 0) posts.Claim(p.claim, k); else if (p.own >= 0 && !p.plans) posts.Claim(p.own, k); else if (p.who != null || !Home(p)) posts.Leave(k); else if (p.hired && AtPost(p)) posts.Claim(p.post, k); }
        }
        int barred = -1; readonly List<int> unreached = new List<int>();

        /// <summary>A stroke of work now and then, at the forge, the stove, the counter or the shelves, while you are there to see it.</summary>
        void Labour(Person p)
        {
            if (Time.time < p.stroke || p.at < 0 || p.going >= 0 || p.leaving) return; bool first = p.stroke == 0f; p.stroke = Time.time + 3.5f + 5f * Mathf.Repeat(p.phase * 7.3f + Time.time * 0.37f, 1f); if (first || !p.plans && !p.hired) return;
            var kind = posts.Kind(p.at); if (plan.places[p.at].act == "sit" || kind != PostKind.Forge && kind != PostKind.Stove && kind != PostKind.Counter && kind != PostKind.Shelf && kind != PostKind.Goods) return;
            var now = Does_(p); if (now != Game.Does.Work && now != Game.Does.Cook && now != Game.Does.Chores) return; if (p.figure.Once("Use", 0.25f)) WorkPost.Strike(p.go.transform, kind);
        }

        public void Tick(bool youAreIn, bool shown)
        {
            float dt = Mathf.Min(Time.deltaTime, 0.1f);
            bool look = Time.time >= next; if (look) next = Time.time + 0.4f;
            if (look && room == null && School.Keeps(door.use)) Lodge(new System.Random(door.seed));
            if (look && !School.Keeps(door.use)) Visits();
            if (look && !employed) Employ();
            if (look && !School.Keeps(door.use)) Sort();
            for (int k = 0; k < people.Count; k++)
            {
                var p = people[k];
                if (look)
                {
                    int want = Home(p) ? Wanted(k) : -1;
                    if (p.id >= 0) { if (want >= 0) crowd.kept.Add(p.id); else if (p.at < 0 && p.going < 0) crowd.kept.Remove(p.id); }
                    if (want != (p.going >= 0 ? p.going : p.at) && !(p.leaving && want < 0) && !(youAreIn && p.route.Count > 0)) // once on the way across the room, they get there
                    {
                        Change(p, want, youAreIn); if (!School.Keeps(door.use) && p.at >= 0 && p.going < 0 && !p.leaving && p.at != want) posts.Claim(p.at, k); // not in front of you: so nobody else has their place yet
                    }
                }
                if (p.go == null) continue;
                foreach (var r in p.all) r.enabled = shown;
                if (p.going >= 0 || p.leaving) Walk(p, dt); else if (youAreIn && shown && p.go.activeSelf) Labour(p);
            }
        }

        bool Ground(int i) { return !door.still && plan.places[i].way.Length > 1 && plan.places[i].at.y < door.door.y + 1f; }

        // ------------------------------------------------------------ nobody in you, nobody in each other

        const float Room = 0.9f, Between = 0.7f; // what they leave to you, and to whoever walks before them
        static float Flat(Vector3 a, Vector3 b) { if (Mathf.Abs(a.y - b.y) > 1.5f) return 99f; a.y = b.y = 0f; return Vector3.Distance(a, b); }
        float ToYou(Vector3 at) { return crowd.focus != null ? Flat(at, crowd.focus.position) : 99f; }

        bool Taken(Person p, int want) { if (want >= 0) foreach (var q in people) if (q != p && q.go != null && q.go.activeSelf && (q.at == want || q.going == want)) return true; return false; }

        /// <summary>Not now, while you are in there: you stand on the place, or they would meet or start inside another in the way. They stay as they are and ask again.</summary>
        bool NotYet(Person p, int want)
        {
            if (want >= 0 && ToYou(World(plan.places[want].at)) < 1f) return true;
            bool comes = want >= 0 && p.at < 0 && Ground(want), goes = want < 0 && p.at >= 0 && Ground(p.at); if (!comes && !goes) return false;
            // The way is narrow: they come in one behind the other, and get up to go only when nobody else is on foot, for their ways run together.
            var sill = comes ? World(plan.places[want].way[0]) : Vector3.zero; if (comes && ToYou(sill) < 1f) return true;
            if (goes && Shut(p.at)) return true;
            foreach (var q in people) if (q != p && q.OnFoot && (comes ? q.leaving || Flat(q.go.transform.position, sill) < Between + 0.1f : true)) return true;
            return false;
        }

        /// <summary>For the check: the longest anybody stood on their own seat, up already and with no way on.</summary>
        public static float Waited;

        /// <summary>You stand in the first steps of their way out. Up already, they would wait for you standing on their own cushion: they stay seated until it is free.</summary>
        bool Shut(int i)
        {
            var way = plan.places[i].way; var from = World(plan.places[i].at); float gone = 0f, now = ToYou(from);
            for (int k = way.Length - 1; k >= 0 && gone < 1.3f; k--)
            {
                var to = World(way[k]); float far = Vector3.Distance(from, to);
                for (float s = 0.2f; s <= far + 0.19f && gone + s <= 1.5f; s += 0.2f) { float then = ToYou(Vector3.Lerp(from, to, far > 0.01f ? s / far : 1f)); if (then < Room + 0.05f && then < now) return true; }
                gone += far; from = to;
            }
            return false;
        }

        /// <summary>That step would bring them into you, or into somebody walking before them: they wait. Of two who are each before the other, the first goes.</summary>
        bool Held(Person p, Vector3 from, Vector3 to)
        {
            float now = ToYou(from), then = ToYou(to); if (then < Room && then < now) return true;
            var way = to - from; way.y = 0f; bool after = false;
            foreach (var q in people)
            {
                if (q == p) { after = true; continue; } if (!q.OnFoot) continue;
                var there = q.go.transform.position; if (Flat(to, there) >= Between || Vector3.Dot(there - from, way) <= 0f) continue;
                if (!after || Vector3.Dot(from - there, q.go.transform.forward) <= 0f) return true; // "after": q comes later in the list than p
            }
            return false;
        }

        /// <summary>For the check: of those who came nearer or were put somewhere in the last so many seconds, the nearest to that point, and the nearest two on foot.</summary>
        public void Closest(Vector3 you, float seconds, ref float near, ref float pair)
        {
            for (int i = 0; i < people.Count; i++)
            {
                var p = people[i]; if (p.go == null || !p.go.activeSelf) continue; if (Time.time - p.moved <= seconds) near = Mathf.Min(near, Flat(p.go.transform.position, you)); if (!p.OnFoot) continue;
                for (int j = 0; j < i; j++) if (people[j].OnFoot) pair = Mathf.Min(pair, Flat(p.go.transform.position, people[j].go.transform.position));
            }
        }

        /// <summary>To another place: on foot by the door while you are in there and it is on the ground floor, otherwise unseen.</summary>
        void Change(Person p, int want, bool youAreIn)
        {
            if (youAreIn && p.go != null)
            {
                if (p.leaving || p.going >= 0 && want >= 0) return; // on their way: that first, and then the next
                if (p.going >= 0) // called out again: they turn round where they are, unless somebody comes in behind them
                {
                    foreach (var q in people) if (q != p && q.OnFoot && q.going >= 0) return;
                    p.at = p.going; p.going = -1; p.leg++; p.leaving = true; return;
                }
            }
            if (Taken(p, want) || youAreIn && NotYet(p, want)) return;
            if (want >= 0 && p.go == null) { if (made == Time.frameCount) { next = 0f; return; } made = Time.frameCount; } // one body a frame, in the whole street
            p.leaving = false; if (p.going >= 0) { p.going = -1; p.route.Clear(); }
            if (want < 0)
            {
                if (youAreIn && p.at >= 0 && Ground(p.at) && p.go != null) { p.leaving = true; p.leg = plan.places[p.at].way.Length; Stand(p); return; }
                if (youAreIn && p.at >= 0 && InView(p.at)) return; // not in front of you
                Away(p); return;
            }
            if (youAreIn && p.at < 0 && Ground(want)) { Body(p); p.going = want; p.leg = 0; p.go.transform.position = World(plan.places[want].way[0]); Stand(p); return; }
            // Across the room before your eyes: back the way they would leave by, as far as the two ways are one, and on. Not out of a bed or into one.
            if (youAreIn && p.at >= 0 && p.go != null && Ground(p.at) && Ground(want) && plan.places[p.at].act != "sleep" && plan.places[want].act != "sleep" && WorkPost.Between(plan.places[p.at], plan.places[want], p.route)) { p.going = want; p.leg = -1; Stand(p); return; }
            if (youAreIn && p.at >= 0 && (InView(p.at) || InView(want))) return; // not in front of you
            if (youAreIn && InView(want) && (door.great || Time.time - born > 3f)) return; // the first of them come with the room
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
            p.go.name = Named(p);
            p.go.transform.localScale = Vector3.one * p.scale;
            p.figure = p.go.GetComponentInChildren<Figure>(); p.solid = p.go.GetComponent<CapsuleCollider>();
            p.all = p.go.GetComponentsInChildren<Renderer>(true);
            if (look.coats.Length > 0) foreach (var r in p.all) if (r.sharedMaterial == look.coats[0]) r.sharedMaterial = look.coats[p.coat % look.coats.Length];
        }

        void Stand(Person p) { if (p.solid != null) p.solid.enabled = false; p.figure.Loop("Walk", 0.3f); }

        void Away(Person p)
        {
            p.at = p.going = -1; p.leaving = false; p.route.Clear();
            if (p.go != null) p.go.SetActive(false);
            if (p.id >= 0) crowd.kept.Remove(p.id);
        }

        void Settle(Person p, int i)
        {
            Body(p); p.at = i; p.going = -1; p.leaving = false; p.route.Clear(); p.moved = Time.time;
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
            if (p.going >= 0 && p.route.Count > 0) { if (!Go(p, World(p.route[p.leg + 1]), dt)) return; if (++p.leg + 1 < p.route.Count) return; p.route.Clear(); Settle(p, p.going); return; }
            var place = plan.places[p.going >= 0 ? p.going : p.at]; int n = place.way.Length;
            int target = p.going >= 0 ? p.leg + 1 : p.leg - 1;
            if (target < 0) { Away(p); return; }
            var to = World(target >= n ? place.at : place.way[target]); var now = p.go.transform.position; // for the check: up already, on their own seat, and no way on
            if (p.leaving && p.leg == n && Flat(now, World(place.at)) < 0.15f && Held(p, now, Vector3.MoveTowards(now, to, 1.15f * dt))) Waited = Mathf.Max(Waited, p.waits += dt); else p.waits = 0f;
            if (!Go(p, to, dt)) return;
            p.leg = target;
            if (p.going >= 0 && target >= n) Settle(p, p.going);
        }

        /// <summary>A step on; true when they are there.</summary>
        bool Go(Person p, Vector3 to, float dt)
        {
            var t = p.go.transform; var d = to - t.position; var flat = new Vector3(d.x, 0, d.z);
            if (flat.sqrMagnitude > 1e-4f) t.rotation = Quaternion.Slerp(t.rotation, Quaternion.LookRotation(flat), 1f - Mathf.Exp(-7f * dt));
            // Turned first: who waits must face their own way, or two would wait for each other for good (Held asks which way they face).
            var step = Vector3.MoveTowards(t.position, to, 1.15f * dt);
            if (Held(p, t.position, step)) { p.figure.Loop(p.figure.Has("Wait") ? "Wait" : "Stand", 0.3f); return false; }
            p.figure.Loop("Walk", 0.3f); if (ToYou(step) < ToYou(t.position)) p.moved = Time.time;
            t.position = step;
            return (t.position - to).sqrMagnitude <= 1e-3f;
        }
    }
}
