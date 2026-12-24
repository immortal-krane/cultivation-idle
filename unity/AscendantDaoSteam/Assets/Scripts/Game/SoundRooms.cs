// What is heard inside a house, by what the house is for: a stove that burns when its people cook, pots and bowls in an inn, a smith's
// hammer in a workshop, pages in a library, timber that settles in a barn, and where many sit together the murmur of them. Each comes
// from its own place in the room (RoomPlan.places) and only while somebody is there to make it: a pot, a counter or an anvil only with
// somebody standing before it. The lines are room.<kind>.<number> in the
// list; the last column says which place, the hours and the seconds between two: "stand 7-19 12-35". "any" needs nobody: a house creaks alone.
//
// Only the house one is in, or the nearest whose room is to be seen, is heard: a wall between dulls it (SoundBook.At). It looks at the
// houses and changes nothing of them.
using System;
using System.Collections.Generic;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class SoundRooms : MonoBehaviour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || SoundBook.Under("room.").Count == 0) return; var go = new GameObject("Sounds of rooms"); DontDestroyOnLoad(go); go.AddComponent<SoundRooms>(); }

        /// <summary>What a house sounds like, by the client's word for what it is for (Doorway.use; RoomThings.cs has the engine's list).</summary>
        static readonly Dictionary<string, string> Like = new Dictionary<string, string>
        {
            { "inn", "inn" }, { "restaurant", "inn" }, { "refectory", "inn" }, { "schoolKitchen", "inn" }, { "teahouse", "teahouse" }, { "workshop", "workshop" }, { "forge", "workshop" }, { "shop", "shop" }, { "auction", "auction" }, { "auctionHouse", "auction" },
            { "herbs", "herbs" }, { "herbHall", "herbs" }, { "pharmacy", "herbs" }, { "infirmary", "herbs" }, { "pills", "herbs" }, { "pillHall", "herbs" },
            { "library", "library" }, { "scriptures", "library" }, { "study", "library" }, { "bookroom", "library" }, { "school", "library" }, { "lecture", "library" },
            { "office", "office" }, { "archive", "office" }, { "registry", "office" }, { "audience", "office" }, { "government", "office" }, { "mission", "office" }, { "hall", "office" }, { "talismans", "office" }, { "treasury", "office" },
            { "shrine", "shrine" }, { "temple", "shrine" }, { "pagoda", "shrine" }, { "bellHall", "shrine" }, { "meditation", "shrine" },
            { "barn", "barn" }, { "mill", "barn" }, { "granary", "barn" }, { "farm", "home" }, { "house", "home" }, { "dorm", "home" }, { "quarters", "home" }, { "pupils", "home" }, { "guard", "home" }, { "bathhouse", "bathhouse" },
        };

        const float Near = 16f, FireHears = 9f; const int Crowded = 4;
        sealed class Call { public string name, act; public float from, until, least, most, due; }
        readonly List<Call> calls = new List<Call>(); readonly List<int> places = new List<int>();
        Rig rig; Doorway house; string kind = ""; SoundLoop fire, murmur; float look, nextOf;

        void OnEnable() { WorkPost.Struck += Stroke; }
        void OnDisable() { WorkPost.Struck -= Stroke; }
        /// <summary>A stroke of work is seen in the house one is in (Household.cs): the sound that was to come in the next seconds comes with it, from their hands. No more of them than without.</summary>
        void Stroke(Transform who, PostKind at)
        {
            if (house == null || !house.Occupied || at != PostKind.Forge && at != PostKind.Stove || Acts.Working || Time.time < nextOf || !house.Inside(who.position)) return;
            foreach (var c in calls) if (c.act == "stand" && c.due < Time.time + 9f && SoundBook.At(c.name, who.position + who.forward * 0.6f + Vector3.up * 0.9f, SoundBook.Rank.Place)) { c.due = Time.time + UnityEngine.Random.Range(c.least, c.most); nextOf = Time.time + 1.5f; return; }
        }

        /// <summary>For the checks: what kind of house is heard now, or "".</summary>
        public static string Heard { get; private set; }

        void Update()
        {
            if (Time.unscaledTime >= look) { look = Time.unscaledTime + 0.25f; Look(); }
            float dt = Mathf.Min(Time.unscaledDeltaTime, 0.1f); if (fire != null) fire.Run(dt); if (murmur != null) murmur.Run(dt);
        }

        static string Kind(Doorway d)
        {
            string title = d.title ?? "", like; if (d.kind == Doorway.Kind.Inn) return "inn"; if (d.kind == Doorway.Kind.Teahouse) return title.StartsWith("restaurant", StringComparison.Ordinal) ? "inn" : "teahouse";
            if (d.use.Length > 0 && Like.TryGetValue(d.use, out like)) return like; if (d.use.Length > 0) return "";
            if (d.trade == "craft") return "workshop"; if (d.kind == Doorway.Kind.Shop) return "shop";
            return title.Contains("Barn") || title.Contains("Shed") || title.Contains("Mill") || title.StartsWith("countryStore", StringComparison.Ordinal) ? "barn" : "home";
        }

        void Look()
        {
            if (rig == null || rig.walker == null) { rig = FindAnyObjectByType<Rig>(); return; } var you = rig.walker.transform.position; Doorway now = null; float best = Near * Near;
            if (Underground.Now == null) foreach (var d in Doorway.All)
            {
                if (!d.Loaded || !d.Occupied && !d.Plan.Shown) continue; if (d.Occupied) { now = d; break; } // a shut house shows nothing and keeps its sounds to itself
                float far = (d.DoorAt - you).sqrMagnitude * (d == house ? 0.6f : 1f); if (far < best) /* between two doors it does not go to and fro */ { best = far; now = d; }
            }
            if (now != house) { house = now; kind = now != null ? Kind(now) : ""; Learn(); } Heard = kind;
            float hour = DayClock.Now != null ? DayClock.Now.hour : 10f; bool quiet = Hunts.Here != null && Hunts.Here.Threatened;
            Fire(hour); Murmur(); if (house == null || house.Plan == null || quiet || Time.time < nextOf) return;
            foreach (var c in calls)
            {
                if (Time.time < c.due) continue; Vector3 at;
                if (!SoundRules.Within(hour, c.from, c.until) || c.act != "any" && house.People == 0 || !Place(c.act, out at)) { c.due = Time.time + 4f; continue; }
                if (c.act == "stand" && Acts.Working) { c.due = Time.time + 6f; continue; } // the bench is theirs just now, and heard as such
                bool played = SoundBook.At(c.name, at, SoundBook.Rank.Place); c.due = Time.time + (played ? UnityEngine.Random.Range(c.least, c.most) : 2f); if (played) { nextOf = Time.time + 1.5f; return; }
            }
        }

        /// <summary>One of the room's places of that sort, by chance; for "any" one of them all, or the middle. The first "stand" is the stove or the anvil (RoomThings.cs), and the work is before whoever stands there.</summary>
        bool Place(string act, out Vector3 at, bool hearth = false)
        {
            var plan = house.Plan; at = house.transform.TransformPoint(house.within.center); places.Clear();
            for (int i = 0; i < plan.places.Length; i++) if (act == "any" || plan.places[i].act == act) { places.Add(i); if (act == "stand") break; }
            if (places.Count == 0) return act == "any"; var p = plan.places[places[UnityEngine.Random.Range(0, places.Count)]]; if (act == "stand" && !hearth || act == "keep") if (!Somebody(plan.transform.TransformPoint(p.at))) return false;
            at = plan.transform.TransformPoint(p.at + (act == "any" ? Vector3.up * 2.2f : p.facing.normalized * 0.6f + Vector3.up * 0.9f)); return true;
        }

        static readonly Collider[] by = new Collider[12];
        /// <summary>One of the household at a place: while they stand to their work they can be walked into, and while they walk they cannot (Household.cs).</summary>
        bool Somebody(Vector3 at)
        {
            int n = Physics.OverlapSphereNonAlloc(at + Vector3.up, 0.7f, by, ~0, QueryTriggerInteraction.Ignore);
            for (int i = 0; i < n; i++) if (by[i] is CapsuleCollider && !by[i].transform.IsChildOf(rig.walker.transform) && by[i].GetComponentInChildren<Figure>() != null) return true;
            return false;
        }

        void Learn()
        {
            calls.Clear(); if (kind.Length == 0) return;
            foreach (var e in SoundBook.Under("room." + kind + "."))
            {
                var p = e.extra.Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries); var c = new Call { name = e.name, act = p.Length > 0 ? p[0] : "any", until = 24f, least = 30f, most = 90f };
                if (p.Length > 1) Two(p[1], ref c.from, ref c.until); if (p.Length > 2) Two(p[2], ref c.least, ref c.most); c.due = Time.time + UnityEngine.Random.Range(0.1f, 0.7f) * c.most; calls.Add(c); SoundBook.Ready(e.name);
            }
        }
        static void Two(string s, ref float a, ref float b) { var p = s.Split('-'); float x, y; if (p.Length == 2 && float.TryParse(p[0], NumberStyles.Float, CultureInfo.InvariantCulture, out x) && float.TryParse(p[1], NumberStyles.Float, CultureInfo.InvariantCulture, out y)) { a = x; b = y; } }

        /// <summary>When its fire burns: a home cooks at dawn, noon and evening, as its smoke has it (Hearths.cs); an inn, a workshop and a herb room while they are open.</summary>
        bool Burns(float hour)
        {
            if (house == null || house.Plan == null || house.People == 0) return false;
            if (kind == "home") return SoundRules.Within(hour, 5.5f, 7.5f) || SoundRules.Within(hour, 11f, 12.8f) || SoundRules.Within(hour, 17f, 19.5f);
            return (kind == "inn" || kind == "teahouse" || kind == "workshop" || kind == "herbs") && house.Trading;
        }

        void Fire(float hour)
        {
            Vector3 at; if (!Burns(hour) || !Place("stand", out at, true)) { if (fire != null) fire.want = 0f; return; }
            if (fire == null || fire.Gone) { var c = Soundscape.Here != null ? Soundscape.Here.Clip("amb-fire") : null; if (c == null) return; fire = new SoundLoop(c, "Stove", transform, 1f) { pace = 0.4f }; fire.Reach(1.2f, FireHears, 30f); }
            if (!fire.Silent && (stove - at).sqrMagnitude > 1f) { fire.want = 0f; return; } // another house's: the last is faded first
            fire.At = stove = at; fire.cut = house.Occupied ? 22000f : 2500f; fire.want = house.Occupied ? 0.4f : 0.2f;
        }
        Vector3 stove, middle;

        /// <summary>Where many sit together. Softer than a street, and no word of it to be made out.</summary>
        void Murmur()
        {
            var e = SoundBook.Line("room.murmur"); bool many = e != null && house != null && house.Plan != null && house.People >= Crowded && (kind == "inn" || kind == "teahouse" || kind == "auction");
            if (!many) { if (murmur != null) murmur.want = 0f; return; }
            if (murmur == null || murmur.Gone) { bool waits; var c = SoundBook.Take("room.murmur", out waits); if (c == null) return; murmur = new SoundLoop(c, "Room full of people", transform, 1f, e.pitch) { pace = 0.15f }; }
            var at = house.transform.TransformPoint(house.within.center); if (!murmur.Silent && (middle - at).sqrMagnitude > 1f) { murmur.want = 0f; return; }
            murmur.At = middle = at; murmur.Reach(6f, Mathf.Max(8f, e.reach), 180f); murmur.cut = house.Occupied ? 9000f : 1600f; murmur.want = e.loud * Mathf.Clamp01((house.People - Crowded + 2) / 8f) * (house.Occupied ? 1f : 0.5f);
        }
    }
}
