// Keeps the cultivator's save while they walk a streamed place (the Azure Foothills): opens it before the
// first frame, stands them where they left off at the hour they left, remembers the places they find, and
// writes as they go. What is written, and when a save may not be written, is Core/Account.cs; this is when.
//
// With the website's engine running (EngineHost), the cultivator also lives: the time away is caught up, they
// cultivate or gather as they walk, and the whole save is written, not only where they stand. Without it (a
// build that has no engine, or one that stopped) the walk still works and only the place is written.
//
// Written: on finding a place, when the engine asks, every minute (walking only: if they have moved), when the window loses focus, and on
// quitting. Only ever the last spot they stood firmly on, never mid-fall. The measuring runs (Bench) and
// the character checks neither open nor write a save.
using System;
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    /// <summary>A named place in the world, by the id the save keeps. An id never changes once shipped.</summary>
    [Serializable]
    public sealed class NamedPlace
    {
        public string id, title;
        /// <summary>The region it lies in.</summary>
        public string region;
        /// <summary>Where one can stand, for coming back when the exact spot is gone.</summary>
        public Vector3 at;
        public Vector3 centre;
        public float reach = 10f, facing;
        /// <summary>The mouth of a mine or a cave (Underground.cs).</summary>
        public bool underground;
    }

    [DefaultExecutionOrder(-60)] // after Walker (-100) is awake, before Rig (-50) and the clock (-40)
    public sealed class SaveKeeper : MonoBehaviour
    {
        public const string Arrival = "arrival";
        public Rig rig;
        public DayClock clock;
        public GameObject male, female;
        /// <summary>The region underfoot: each has its own places, and the save says which one it was left in.</summary>
        string regionId { get { return TileStreamer.HereId ?? Sect; } }
        string regionName { get { var h = rig.streamer != null ? rig.streamer.Here : null; return h != null ? h.title : "Azure Cloud Foothills"; } }
        /// <summary>Where every cultivator begins.</summary>
        const string Sect = "azureFoothills";
        public NamedPlace[] places = new NamedPlace[0];
        public float every = 60f;

        public SaveSession Session { get; private set; }
        public Hud Hud { get; private set; }
        public string Told { get; private set; }
        public EngineHost Engine { get; private set; }
        public Cultivation Cultivation { get; private set; }
        bool making, engineStopped;
        Content content;
        readonly HashSet<string> found = new HashSet<string>();
        CharacterController body;
        Vector3 firm, saved;
        float firmFacing, nextLook, nextSave;
        bool standing, quitting;

        void Awake()
        {
            if (Bench.Active || FindAnyObjectByType<CharacterCheck>() != null) { enabled = false; return; }
            body = rig.walker.GetComponent<CharacterController>(); rig.walker.realmNow = Realm; rig.tell = words => { if (Hud != null) Hud.Toast(words, 3f); }; // without a save there is no screen to say it on
            Open();
        }

        void Open()
        {
            var shared = Route.Arg("-shared") ?? Path.Combine(Application.streamingAssetsPath, "shared");
            try { content = Content.Load(shared); }
            catch (Exception e) { Debug.LogWarning("[Save] no shared content at " + shared + " (" + e.Message + "): playing without a save. Run node unity/tools/sync-shared.mjs"); enabled = false; return; }
            int slot;
            int.TryParse(Route.Arg("-slot") ?? "0", out slot);
            // A folder on this PC stands in for the account until signing in is built (phase 3).
            var account = new FileAccount(Route.Arg("-account") ?? Path.Combine(Application.persistentDataPath, "cultivators"));
            if (!account.Has(slot))
            {
                if (Route.Arg("-testcultivator") == null && File.Exists(EngineHost.ScriptPath))
                {
                    making = true;
                    found.Add(Arrival);
                    Session = new SaveSession(account, slot, content.SaveVersion);
                    Engine = new EngineHost(null, account.KeptBirth(slot));
                    Engine.KeepBirth(roll => account.KeepBirth(slot, roll));
                    return;
                }
                // Asked for by a check, or there is no engine here to make one with: the test cultivator.
                var fixture = JsonValue.Parse(File.ReadAllText(Path.Combine(shared, "fixtures", "late-game-two-lives.json")));
                var row = JsonValue.NewObject();
                row["stamp"] = fixture["stamp"]; row["slot"] = JsonValue.Of(slot); row["data"] = fixture["data"];
                account.Seed(slot, row.Stringify());
            }
            Session = new SaveSession(account, slot, content.SaveVersion);
            bool opened = Session.Open();
            found.Add(Arrival);
            if (!opened) { Told = Session.Note; return; }
            foreach (var id in Crossplay.Found.Settle(Session.FoundInSave(), Array.ConvertAll(places, p => new KeyValuePair<string, string>(p.region, p.id)), Session.Data)) found.Add(id);

            bool woman = Session.Hero.Gender == "female" && female != null;
            if (woman) Woman();
            if (Session.State == SyncState.Synced)
            {
                if (File.Exists(EngineHost.ScriptPath)) Engine = new EngineHost(Session.Data.Stringify(), null);
                else Debug.LogWarning("[Engine] no engine in this build: walking only. Run node unity/tools/sync-shared.mjs --fresh");
            }

            var back = Session.ReturnSpot(content.RealmReq);
            Told = Session.Note ?? back.Said;
            var near = Array.Find(places, p => p.region == back.RegionId && p.id == back.Spot);
            if (back.Reason != "kept")
            {
                // The map took them to another region since: they arrive at its town.
                if (near != null && near.region != Sect) rig.Return(new List<Rig.Footing> { new Rig.Footing { at = near.at, facing = near.facing } });
                return;
            }
            if (!Array.Exists(places, p => p.region == back.RegionId)) return;
            var left = SteamPlace.From(Session.Data);
            float facing = (float)(left.Facing ?? (near != null ? near.facing : 0));
            var again = new List<Rig.Footing>();
            if (left.Y != null && Sane(left.X) && Sane(left.Z) && Sane(left.Y.Value) && Inside(left.X, left.Z))
                again.Add(new Rig.Footing { at = new Vector3((float)-left.X, (float)left.Y.Value, (float)left.Z), facing = facing });
            if (near != null) again.Add(new Rig.Footing { at = near.at, facing = near.facing });
            rig.Return(again);
            if (left.Hour != null && Sane(left.Hour.Value) && clock != null) clock.hour = Mathf.Repeat((float)left.Hour.Value, 24f);
        }

        void Woman()
        {
            if (female == null) return;
            if (male != null) male.SetActive(false);
            female.SetActive(true);
            rig.walker.SetFigure(female.GetComponentInChildren<Figure>());
        }

        /// <summary>The cultivator just made steps into the world: their first save is written at once.</summary>
        void Born()
        {
            making = false;
            Session.BeginNew();
            Session.Engine = steam => Engine.Row(steam);
            if (Cultivation.Gender == "female") Woman();
            Hud.Toast("Your first three cycles of qi begin. Walk where you like: they turn as you go.", 10f);
            Save();
            Session.Account.KeepBirth(Session.Slot, null);
            var dial = GetComponent<Compass>(); if (dial != null) dial.Mark(null); // the mark of whoever was here before is not theirs
        }

        /// <summary>
        /// The engine stopped (a fault, never by itself): the visit goes on as a walk. The save on the PC may
        /// already hold more than the one opened, so it is opened again before anything more is written.
        /// </summary>
        void EngineStopped()
        {
            engineStopped = true;
            Hud.mustAnswer = false; Hud.CloseAll();
            Session.Flush();
            Session.Engine = null;
            if (!making) Session.Open();
            Hud.Toast("Cultivation stopped working, so nothing grows for the rest of this visit. Your last save is safe. Please tell the developer.", 14f);
        }

        static bool Sane(double v) { return !double.IsNaN(v) && Math.Abs(v) < 20000; }

        bool Inside(double east, double south)
        {
            if (rig.streamer == null) return true;
            return rig.streamer.Has(new Vector3((float)-east, 0, (float)south));
        }

        void Start()
        {
            Hud = gameObject.AddComponent<Hud>();
            Hud.Build();
            if (Engine != null) { Cultivation = new Cultivation(Hud, Engine, roll => Session.Account.KeepBirth(Session.Slot, roll), Born) { over = () => Over }; acts = gameObject.AddComponent<Acts>(); acts.keeper = this; hunts = gameObject.AddComponent<Hunts>(); hunts.keeper = this; folk = gameObject.AddComponent<Folk>(); folk.keeper = this; gameObject.AddComponent<School>().keeper = this; gameObject.AddComponent<Errand>().keeper = this; gameObject.AddComponent<Rides>().keeper = this; gameObject.AddComponent<Flute>().keeper = this; gameObject.AddComponent<Own>().keeper = this; }
            gameObject.AddComponent<MapScreen>().keeper = this;
            if (Told != null) Hud.Toast(Told, 12f);
            Card();
        }

        void Update()
        {
            if (Hud.controls == null) Hud.controls = rig.controls;
            // The settings: their own key, or Esc with nothing open. The same press that closed a menu does not open them.
            var keys = UnityEngine.InputSystem.Keyboard.current; bool asked = rig.controls.Settings.WasPressedThisFrame() || keys != null && keys.escapeKey.wasPressedThisFrame && !menuWas && !Bare.JustBack;
            if (asked && !Hud.MenuOpen && !rig.Holding && !AbodeHome.InHand) Menus.SettingsMenu(Hud, rig.controls, rig.follow, () => { Hud.CloseAll(); Application.Quit(); });
            menuWas = Hud.MenuOpen; if (rig.streamer != null) rig.streamer.Page = menuWas;
            if (Engine != null && !engineStopped)
            {
                Cultivation.Tick(); if (Engine.State == EngineState.Unborn || Over) Between();
                if (Running && Session.Engine == null) Session.Engine = steam => Engine.Row(steam);
                if (Over && !overSeen) { overSeen = true; if (!WasOver) Save(); } // at once: the website is where it goes on
                if (Engine.State == EngineState.Failed) EngineStopped();
            }
            if (Time.unscaledTime < nextLook) return;
            nextLook = Time.unscaledTime + 0.5f;
            if (!rig.Holding && !Ferry.Sailing && body.enabled && body.isGrounded && !rig.walker.Flying)
            {
                firm = rig.walker.transform.position; firm.y -= Breathing.Lift(Breathing.Under(firm)); firmFacing = rig.walker.transform.eulerAngles.y; firmIn = regionId;
                var under = Underground.Now; if (under != null) { firm = under.Mouth; firmFacing = under.MouthFacing; } // the rock may not be in when the save opens
                Drift.Ashore(rig.walker.transform.position, ref firm);
                if (!standing) { standing = true; saved = firm; nextSave = Time.unscaledTime + every; }
                bool anew = false;
                foreach (var p in places)
                    if (Reaches(p, firm) && found.Add(Known(p))) { anew = true; if (Session.Data != null && !Session.Unborn || Living) Hud.Toast(p.title + " found."); }
                if (anew || Time.unscaledTime >= nextSave && (Living || (firm - saved).sqrMagnitude > 4f || Session.State == SyncState.Offline)) Save();
            }
            if (Running && Engine.TakeWantsSave()) Save();
            var note = Session.TakeNote();
            if (note != null) { Bare.Show(); Hud.Toast(note, 10f); }
            Card();
            Hud.HelpWorld(Living, rig.walker.Flying, rig.UseSays, rig.walker.KnowsFlight);
            if ((acts == null || !acts.Says) && (hunts == null || !hunts.Says) && (folk == null || !folk.Says) && !Errand.Says && !Rest.Says && !Peek.Says && !YardHand.Says && !AbodeHome.Says) Hud.Prompt(Ferry.Near != null ? "Take the boat to " + Ferry.Near.where : null);
            if (rig.walker.Flying && air == null) { air = rig.walker.GetComponent<SwordFlight>(); if (air != null && Session.Data != null) { air.realm = (int)Session.Data["player"]["realm"].Number; air.element = SwordFlight.Purest(Session.Data["player"]); } }
            else if (!rig.walker.Flying) air = null; // asked again at each flight: they may have broken through
        }

        /// <summary>Their realm now: by the engine while it runs, for they may have broken through since the save was opened. -1 when nobody knows.</summary>
        int Realm()
        {
            var v = Running ? Engine.View : null; var m = v != null ? v["map"] : null; if (m != null && m.IsObject) return (int)m["realm"].Number;
            return Session != null && Session.Hero != null ? (int)Session.Hero.Realm : -1;
        }

        /// <summary>What a place is called among those found: by its land too, since two lands may use one id.</summary>
        public static string Known(NamedPlace p) { return Crossplay.Found.Name(p.region, p.id); }

        static bool Reaches(NamedPlace p, Vector3 at)
        {
            float x = at.x - p.centre.x, z = at.z - p.centre.z;
            return x * x + z * z < p.reach * p.reach && Mathf.Abs(at.y - p.centre.y) < Mathf.Max(14f, p.reach * 0.3f);
        }

        // ---- For the map (MapScreen.cs).
        public bool Found(NamedPlace p) { return found.Contains(Known(p)); }
        public NamedPlace Spot(string region, string id) { foreach (var p in places) if (p.id == id && p.region == region) return p; return null; }
        /// <summary>The names and locks the website and this game share.</summary>
        public Content Shared { get { return content; } }

        /// <summary>The smallest named place they are in, or null on the open road.</summary>
        NamedPlace In(Vector3 at)
        {
            NamedPlace best = null;
            foreach (var p in places) if (Reaches(p, at) && (best == null || p.reach < best.reach)) best = p;
            return best;
        }

        NamedPlace Nearest(Vector3 at)
        {
            NamedPlace best = null; float d = float.MaxValue;
            var here = firmIn ?? regionId;
            foreach (var p in places) if (p.region == here) { float e = (p.at - at).sqrMagnitude; if (e < d) { d = e; best = p; } }
            return best;
        }

        /// <summary>Where a save made now would stand.</summary>
        public Vector3 Where { get { return firm; } }

        /// <summary>The engine is running their life.</summary>
        public bool Living { get { return Running && !Over; } }
        /// <summary>The engine runs, whether they live or their life is over.</summary>
        bool Running { get { return Engine != null && Engine.State == EngineState.Ready && !making; } }

        static readonly bool silentEnd = Route.Flag("-silentend"); bool overSeen, overKept;
        /// <summary>Their years are spent: the life is over, and the next is chosen on the website. They can still walk, and leave. `-silentend`: nothing is made of it, as it was.</summary>
        public bool Over { get { var e = !silentEnd && Running && Engine.View != null ? Engine.View["ended"] : null; return e != null && e.Kind == JsonKind.Bool && e.Bool; } }
        /// <summary>It was over already in the save as it was opened: there is nothing to add to it.</summary>
        bool WasOver { get { var l = Session.Data != null ? Session.Data["legacy"] : null; var e = l != null && l.IsObject ? l["ending"] : null; return e != null && e.IsObject; } }

        string firmIn; // the land they last stood firmly in

        static double Round(double v) { return Math.Round(v * 100) / 100; }

        /// <summary>Write where they last stood firmly. False when nothing may be written.</summary>
        public bool Save()
        {
            if (Session == null || Session.Unborn) return false; // between two lives: the save is the website's to go on with
            bool over = Over; if (over && Session.State != SyncState.Offline && (overKept || WasOver)) return false; // and so it is once the end of a life is in it: to write on would stand in the way of the choice there
            bool kept = Written(); if (over && kept) overKept = true; return kept;
        }

        bool Written()
        {
            // The time away is still being caught up, or a cultivator still being made: the save is as it was
            // until then, and the engine counts the same time again from it.
            if (Engine != null && !engineStopped && !Running) return false;
            if (!standing) return Running && Session.LeaveAt(null);
            if (Session.Data == null && !Running) return false;
            var near = Nearest(firm);
            var list = new List<string>(found);
            list.Sort(StringComparer.Ordinal);
            saved = firm; nextSave = Time.unscaledTime + every;
            var stands = firmIn ?? regionId; string counts = null;
            if (Running && Engine.View != null && Engine.View["map"] != null && Engine.View["map"].IsObject) counts = Engine.View["map"]["here"]?.AsString();
            else if (Session.Data != null) counts = Handoff.Of(Session.Data).RegionId;
            return Session.LeaveAt(new SteamPlace
            {
                RegionId = stands, Counts = string.IsNullOrEmpty(counts) || counts == stands ? null : counts,
                Spot = near != null ? near.id : Arrival,
                X = Round(-firm.x), Y = Round(firm.y), Z = Round(firm.z),
                Facing = Round(firmFacing),
                Hour = clock != null ? Round(clock.hour) : (double?)null,
                Life = Session.Hero != null ? Session.Hero.Lives : 0,
                At = Math.Floor((DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds),
            }, list);
        }

        SwordFlight air; bool menuWas; Acts acts; Hunts hunts; Folk folk;

        void Card()
        {
            if (making) { Hud.SetCard("A new cultivator", regionName, ""); return; }
            if (Cultivation != null && Cultivation.Storming) return; // it would tell the end of the storm before it is over
            var h = Session.Hero;
            var v = Running ? Engine.View : null;
            var place = standing ? In(firm) : null;
            var where = place != null ? place.title : regionName;
            if (v != null) Hud.SetCard(v["name"].AsString(), v["stage"].AsString() + "\n" + where + "\n" + Cultivation.CardLine(), Line());
            else if (Engine != null && Engine.State == EngineState.CatchingUp) Hud.SetCard(h.Name, where + "\n" + Cultivation.CardLine(), Line(), true);
            else if (h == null || Session.Unborn) Hud.SetCard(where, "", Line()); else Hud.SetCard(h.Name, content.Realm(h) + "\n" + where, Line());
        }

        /// <summary>What a save between two lives says of itself, in the owner's approved words (29 December). Empty: the page says what the Chronicle says already.</summary>
        const string NextLife = "This cultivator is between two lives. Choose the next life on the website, then come back here.";
        Transform between; bool betweenSaid;
        /// <summary>The page of one who is between two lives is open (the check asks).</summary>
        public bool BetweenOpen { get { return between != null && Hud.MenuOpen; } }

        /// <summary>Nobody is born yet: said once as the world comes in, and again by the key that would lead to their cultivation. They can walk, and leave.</summary>
        void Between()
        {
            bool asks = rig.controls.IdleMenu.WasPressedThisFrame(); if (rig.Holding) return;
            if (Hud.MenuOpen) { if (asks && between != null) Hud.CloseAll(); return; } if (betweenSaid && !asks) return; betweenSaid = true;
            string end = ""; if (Over) foreach (var l in Engine.View["log"].Items) { var t = l["text"].AsString(); if (t.Contains(" passes away at ")) end = Cultivation.Plain(t) + "\n\n"; } // the Chronicle's own line of it
            between = Hud.OpenMenu("Reincarnation", end + (NextLife.Length > 0 ? NextLife : "The soul drifts toward the wheel of reincarnation."), 900);
            Hud.Button(between, "Save and leave the game", () => { Hud.CloseAll(); Application.Quit(); }); Hud.Button(between, "Close", () => Hud.Close());
        }

        public string Line()
        {
            switch (Session.State)
            {
                case SyncState.Synced: return Session.LastSynced.HasValue ? "Saved " + Session.LastSynced.Value.ToString("HH:mm") : "Save opened";
                case SyncState.Saving: return "Saving…";
                case SyncState.Offline: return Session.Data == null ? "No save" : "Not saved yet: trying again";
                case SyncState.UpdateRequired: return "Update required: read only";
                case SyncState.Conflict: return "Not saving: played elsewhere since";
                case SyncState.Unreadable: return "Not saving: the save could not be opened";
            }
            return "";
        }

        void OnApplicationFocus(bool focused) { if (!focused && !quitting && enabled && (standing || Running)) Save(); }

        void OnApplicationQuit()
        {
            quitting = true;
            if (!enabled || Session == null) return;
            Save();
            Session.Flush(); // closing waits for the last write, at most five seconds
        }

        void OnDestroy() { if (Engine != null) Engine.Dispose(); }
    }
}
