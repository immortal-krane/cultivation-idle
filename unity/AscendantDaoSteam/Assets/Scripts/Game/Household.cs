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
            public float scale = 1f, from, until; public bool keeps;
            public GameObject go; public Figure figure; public CapsuleCollider solid; public Renderer[] all;
            public int own = -1; // the one place in here that is theirs
            public int at = -1, going = -1, leg; public bool leaving; public float phase, waits, moved = -10f; // moved: when they last came nearer to you, or were put somewhere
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
        int counter = -1;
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
            for (int i = 0; i < crowd.people.Length && people.Count < beds.Count; i++)
            {
                var p = crowd.people[i];
                if (door.inside == null || p.home.Length < 2 || !door.inside(p.home[p.home.Length - 1])) continue;
                people.Add(new Person { look = p.look, coat = p.coat, scale = p.scale, id = i, phase = p.phase });
            }
        }

        /// <summary>One person to each place that asks for somebody (Looks), each with hours of their own.</summary>
        void Appoint(System.Random rnd)
        {
            var places = new List<int>(); for (int i = 0; i < plan.places.Length; i++) if (!string.IsNullOrEmpty(plan.places[i].look) && (door.use != "cavern" || plan.places[i].act == "stand")) places.Add(i); // not at the ore, nor in a lair
            int seats = 0; foreach (int i in places) if (plan.places[i].act == "sit") seats++; if (places.Count > MostAtOnce) Debug.Log("[Household] " + door.use + " asks for " + places.Count + ", of whom " + seats + " sit");
            while (places.Count > MostAtOnce && seats > 0) { int k = rnd.Next(places.Count); if (plan.places[places[k]].act == "sit") { places.RemoveAt(k); seats--; } } // not every bench of the refectory; those who stand, keep or lie there all stay, however many they are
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
                if (p.go == null || !p.go.activeSelf || p.at < 0 || p.going >= 0 || p.leaving || (trades ? plan.places[p.at].act != "keep" : crowd.looks[p.look].name != "auctioneer")) continue;
                var d = p.go.transform.position - you; if (Mathf.Abs(d.y) > 1.5f) continue; d.y = 0f;
                if (d.sqrMagnitude < within * within) { who = p.go.transform; string look = crowd.looks[p.look].name; return door.kind != Doorway.Kind.Teahouse || look == "teaMaster" ? look : "host"; }
            }
            return null;
        }

        /// <summary>Whether any of them is that near, or on the way to sit down there.</summary>
        public bool Anyone(Vector3 at, float within) { foreach (var p in people) if (p.go != null && p.go.activeSelf && (Flat(p.go.transform.position, at) < within || p.going >= 0 && Flat(World(plan.places[p.going].at), at) < within)) return true; return false; }

        /// <summary>The room is going: whoever was held in it may go out to work again.</summary>
        public void Gone() { foreach (var p in people) { if (p.id >= 0) crowd.kept.Remove(p.id); if (p.go != null) Object.Destroy(p.go); } people.Clear(); }

        bool Home(Person p)
        {
            if (p.id >= 0) return crowd.Doing(p.id) == "Home" && !crowd.Called(p.id);
            if (DayClock.Now == null) return true;
            float h = DayClock.Now.hour, late = p.phase * 0.5f; // in ones and twos to a meal, not all at the stroke of the bell
            if (p.own >= 0 && door.use == "refectory" && plan.places[p.own].act == "sit") return DayClock.Within(h, 6f + late, 8f + late) || DayClock.Within(h, 11.5f + late, 13.3f + late) || DayClock.Within(h, 17.5f + late, 19.3f + late);
            return DayClock.Within(h, p.from, p.until);
        }

        /// <summary>Where each should be at this hour; -1: nowhere (there is no more room).</summary>
        int Wanted(int k)
        {
            var p = people[k]; float h = DayClock.Now != null ? DayClock.Now.hour : 10f;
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

        // ------------------------------------------------------------ nobody in you, nobody in each other

        const float Room = 0.9f, Apart = 0.7f; // what they leave to you, and to whoever walks before them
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
            foreach (var q in people) if (q != p && q.OnFoot && (comes ? q.leaving || Flat(q.go.transform.position, sill) < Apart + 0.1f : true)) return true;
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
                var there = q.go.transform.position; if (Flat(to, there) >= Apart || Vector3.Dot(there - from, way) <= 0f) continue;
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
            p.leaving = false; p.going = -1;
            if (want < 0)
            {
                if (youAreIn && p.at >= 0 && Ground(p.at) && p.go != null) { p.leaving = true; p.leg = plan.places[p.at].way.Length; Stand(p); return; }
                if (youAreIn && p.at >= 0 && InView(p.at)) return; // not in front of you
                Away(p); return;
            }
            if (youAreIn && p.at < 0 && Ground(want)) { Body(p); p.going = want; p.leg = 0; p.go.transform.position = World(plan.places[want].way[0]); Stand(p); return; }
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
            Body(p); p.at = i; p.going = -1; p.leaving = false; p.moved = Time.time;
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
            var step = Vector3.MoveTowards(t.position, to, 1.15f * dt);
            var d = to - t.position; var flat = new Vector3(d.x, 0, d.z);
            if (flat.sqrMagnitude > 1e-4f) t.rotation = Quaternion.Slerp(t.rotation, Quaternion.LookRotation(flat), 1f - Mathf.Exp(-7f * dt));
            // Turned first: who waits must face their own way, or two would wait for each other for good (Held asks which way they face).
            if (Held(p, t.position, step) && p.leaving && p.leg == n && Flat(t.position, World(place.at)) < 0.15f) Waited = Mathf.Max(Waited, p.waits += dt); else p.waits = 0f;
            if (Held(p, t.position, step)) { p.figure.Loop(p.figure.Has("Wait") ? "Wait" : "Stand", 0.3f); return; }
            p.figure.Loop("Walk", 0.3f); if (ToYou(step) < ToYou(t.position)) p.moved = Time.time;
            t.position = step;
            if ((t.position - to).sqrMagnitude > 1e-3f) return;
            p.leg = target;
            if (p.going >= 0 && target >= n) Settle(p, p.going);
        }
    }
}
