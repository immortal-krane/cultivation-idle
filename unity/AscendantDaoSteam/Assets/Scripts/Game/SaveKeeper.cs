// Keeps the cultivator's save while they walk a streamed place (the Azure Foothills): opens it before the
// first frame, stands them where they left off at the hour they left, remembers the places they find, and
// writes as they go. What is written, and when a save may not be written, is Core/Account.cs; this is when.
//
// Written: on finding a place, every minute if they have moved, when the window loses focus, and on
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
        /// <summary>Where one can stand, for coming back when the exact spot is gone.</summary>
        public Vector3 at;
        public Vector3 centre;
        public float reach = 10f, facing;
    }

    [DefaultExecutionOrder(-60)] // after Walker (-100) is awake, before Rig (-50) and the clock (-40)
    public sealed class SaveKeeper : MonoBehaviour
    {
        public const string Arrival = "arrival";
        public Rig rig;
        public DayClock clock;
        public GameObject male, female;
        public string regionId = "azureFoothills", regionName = "Azure Foothills";
        public NamedPlace[] places = new NamedPlace[0];
        public float every = 60f;

        public SaveSession Session { get; private set; }
        public Hud Hud { get; private set; }
        public string Told { get; private set; }
        Content content;
        readonly HashSet<string> found = new HashSet<string>();
        CharacterController body;
        Vector3 firm, saved;
        float firmFacing, nextLook, nextSave;
        bool standing, quitting;

        void Awake()
        {
            if (Bench.Active || FindAnyObjectByType<CharacterCheck>() != null) { enabled = false; return; }
            body = rig.walker.GetComponent<CharacterController>();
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
            var account = new FileAccount(Route.Arg("-account") ?? Path.Combine(Application.persistentDataPath, "test-account"));
            if (!account.Has(slot))
            {
                // Making a new cultivator needs the engine (phase 2B): until then a test one starts the folder.
                var fixture = JsonValue.Parse(File.ReadAllText(Path.Combine(shared, "fixtures", "late-game-two-lives.json")));
                var row = JsonValue.NewObject();
                row["stamp"] = fixture["stamp"]; row["slot"] = JsonValue.Of(slot); row["data"] = fixture["data"];
                account.Seed(slot, row.Stringify());
            }
            Session = new SaveSession(account, slot, content.SaveVersion);
            bool opened = Session.Open();
            found.Add(Arrival);
            if (!opened) { Told = Session.Note; return; }
            foreach (var id in Session.FoundInSave()) found.Add(id);

            bool woman = Session.Hero.Gender == "female" && female != null;
            if (woman)
            {
                if (male != null) male.SetActive(false);
                female.SetActive(true);
                rig.walker.SetFigure(female.GetComponentInChildren<Figure>());
            }

            var back = Session.ReturnSpot(content.RealmReq);
            Told = Session.Note ?? back.Said;
            if (back.Reason != "kept" || back.RegionId != regionId) return;
            var left = SteamPlace.From(Session.Data);
            var near = Array.Find(places, p => p.id == back.Spot);
            float facing = (float)(left.Facing ?? (near != null ? near.facing : 0));
            var again = new List<Rig.Footing>();
            if (left.Y != null && Sane(left.X) && Sane(left.Z) && Sane(left.Y.Value) && Inside(left.X, left.Z))
                again.Add(new Rig.Footing { at = new Vector3((float)-left.X, (float)left.Y.Value, (float)left.Z), facing = facing });
            if (near != null) again.Add(new Rig.Footing { at = near.at, facing = near.facing });
            rig.Return(again);
            if (left.Hour != null && Sane(left.Hour.Value) && clock != null) clock.hour = Mathf.Repeat((float)left.Hour.Value, 24f);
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
            if (Told != null) Hud.Toast(Told, 12f);
            Card();
        }

        void Update()
        {
            if (Hud.controls == null) Hud.controls = rig.controls;
            if (Time.unscaledTime < nextLook) return;
            nextLook = Time.unscaledTime + 0.5f;
            if (!rig.Holding && body.enabled && body.isGrounded)
            {
                firm = rig.walker.transform.position; firmFacing = rig.walker.transform.eulerAngles.y;
                if (!standing) { standing = true; saved = firm; nextSave = Time.unscaledTime + every; }
                bool anew = false;
                foreach (var p in places)
                    if (Reaches(p, firm) && found.Add(p.id)) { anew = true; if (Session.Data != null) Hud.Toast(p.title + " found."); }
                if (anew || Time.unscaledTime >= nextSave && ((firm - saved).sqrMagnitude > 4f || Session.State == SyncState.Offline)) Save();
            }
            var note = Session.TakeNote();
            if (note != null) Hud.Toast(note, 10f);
            Card();
            Hud.HelpWorld();
        }

        static bool Reaches(NamedPlace p, Vector3 at)
        {
            float x = at.x - p.centre.x, z = at.z - p.centre.z;
            return x * x + z * z < p.reach * p.reach && Mathf.Abs(at.y - p.centre.y) < Mathf.Max(14f, p.reach * 0.3f);
        }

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
            foreach (var p in places) { float e = (p.at - at).sqrMagnitude; if (e < d) { d = e; best = p; } }
            return best;
        }

        static double Round(double v) { return Math.Round(v * 100) / 100; }

        /// <summary>Write where they last stood firmly. False when nothing may be written.</summary>
        public bool Save()
        {
            if (!standing || Session == null || Session.Data == null) return false;
            var near = Nearest(firm);
            var list = new List<string>(found);
            list.Sort(StringComparer.Ordinal);
            saved = firm; nextSave = Time.unscaledTime + every;
            return Session.LeaveAt(new SteamPlace
            {
                RegionId = regionId,
                Spot = near != null ? near.id : Arrival,
                X = Round(-firm.x), Y = Round(firm.y), Z = Round(firm.z),
                Facing = Round(firmFacing),
                Hour = clock != null ? Round(clock.hour) : (double?)null,
                Life = Session.Hero.Lives,
                At = Math.Floor((DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds),
            }, list);
        }

        void Card()
        {
            var h = Session.Hero;
            var place = standing ? In(firm) : null;
            var where = place != null ? place.title : regionName;
            if (h == null) Hud.SetCard(where, "", Line()); else Hud.SetCard(h.Name, content.Realm(h) + "\n" + where, Line());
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

        void OnApplicationFocus(bool focused) { if (!focused && !quitting && enabled && standing) Save(); }

        void OnApplicationQuit()
        {
            quitting = true;
            if (!enabled || Session == null) return;
            Save();
            Session.Flush(); // closing waits for the last write, at most five seconds
        }
    }
}
