// The Steam client's side of one cultivator (docs/CROSSPLAY-DESIGN.md).
//
// The prototype talks to a test account kept in a folder (FileAccount), with the same rules the real
// account server has: the server writes the version stamp, a write over a stamp that is no longer
// current is refused, and a commission claim answers a retry with the same receipt. The website side
// of the same folder is read by `npm run crossplay` (scripts/crossplay-check.test.ts). Signing in to
// the real account (Supabase, Steam linking) is a later stage and is not in this prototype.
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using AscendantDao.Crossplay;

namespace AscendantDao.Game
{
    public enum SyncState { Synced, Saving, Offline, UpdateRequired, Conflict, Unreadable }

    /// <summary>The account as the prototype sees it. Same rules as the real one; a folder for a server.</summary>
    public sealed class FileAccount
    {
        public readonly string Dir;
        /// <summary>The next claim is carried out, and its answer lost (acceptance case 2).</summary>
        public bool DropNextReply;

        public FileAccount(string dir) { Dir = dir; Directory.CreateDirectory(dir); }

        string SlotFile(int slot) { return Path.Combine(Dir, "slot" + slot + ".json"); }
        string ReceiptsFile { get { return Path.Combine(Dir, "receipts.json"); } }

        static long micro = DateTime.UtcNow.Ticks / 10;

        /// <summary>A server stamp, to the microsecond, as Postgres writes timestamptz. Never the client's opinion.</summary>
        static string Now()
        {
            long us = Math.Max(DateTime.UtcNow.Ticks / 10, micro + 1);
            micro = us;
            var t = new DateTime(us * 10, DateTimeKind.Utc);
            return t.ToString("yyyy-MM-ddTHH:mm:ss.ffffff", CultureInfo.InvariantCulture) + "+00:00";
        }

        public bool Has(int slot) { return SaveFile.Exists(SlotFile(slot)); }

        static bool IsRow(JsonValue v) { return v.IsObject && v["stamp"]?.AsString() != null && v["data"] != null && v["data"].IsObject && v["data"]["version"]?.AsNumber() != null; }

        public void Seed(int slot, string rowJson) { SaveFile.Write(SlotFile(slot), rowJson); }

        /// <summary>The row: its data and its stamp.</summary>
        public JsonValue Fetch(int slot) { SaveRead how; return Fetch(slot, out how); }

        public JsonValue Fetch(int slot, out SaveRead how) { return SaveFile.Read(SlotFile(slot), IsRow, out how); }

        /// <summary>Write over exactly the version read. The new stamp, or null when another device wrote first.</summary>
        public string Update(int slot, string baseStamp, JsonValue data)
        {
            var row = Fetch(slot);
            if (row == null || row["stamp"].AsString() != baseStamp) return null;
            var stamp = Now();
            var o = JsonValue.NewObject();
            o["stamp"] = JsonValue.Of(stamp);
            o["slot"] = JsonValue.Of(slot);
            o["data"] = data;
            SaveFile.Write(SlotFile(slot), o.Stringify());
            return stamp;
        }

        /// <summary>The same write, of a row the engine has just signed and written out: stored as it is, not read again.</summary>
        public string Update(int slot, string baseStamp, string data)
        {
            if (StampNow(slot) != baseStamp) return null;
            return Put(slot, data);
        }

        /// <summary>A new cultivator's first save. Null when the slot already holds one: never written over.</summary>
        public string Create(int slot, string data) { return Has(slot) ? null : Put(slot, data); }

        string Put(int slot, string data)
        {
            var stamp = Now();
            SaveFile.Write(SlotFile(slot), "{\"stamp\":" + JsonValue.Of(stamp).Stringify() + ",\"slot\":" + slot + ",\"data\":" + data + "}");
            return stamp;
        }

        /// <summary>The stamp on the row, from its first few letters when they hold it: a late save need not be read whole.</summary>
        string StampNow(int slot)
        {
            const string open = "{\"stamp\":\"";
            if (File.Exists(SlotFile(slot)))
                using (var r = new StreamReader(SlotFile(slot)))
                {
                    var head = new char[96];
                    int n = r.ReadBlock(head, 0, head.Length);
                    var s = new string(head, 0, n);
                    int end = s.StartsWith(open, StringComparison.Ordinal) ? s.IndexOf('"', open.Length) : -1;
                    if (end > 0) return s.Substring(open.Length, end - open.Length);
                }
            var row = Fetch(slot);
            return row == null ? null : row["stamp"].AsString();
        }

        string BirthFile(int slot) { return Path.Combine(Dir, "birth-slot" + slot + ".json"); }
        /// <summary>The creation roll so far (EngineHost.Birth): kept here, as the website keeps it on the device.</summary>
        public string KeptBirth(int slot) { return File.Exists(BirthFile(slot)) ? File.ReadAllText(BirthFile(slot)) : null; }
        public void KeepBirth(int slot, string roll) { if (roll == null) File.Delete(BirthFile(slot)); else File.WriteAllText(BirthFile(slot), roll); }

        /// <summary>migration 034 claim_commission: one receipt per cultivator, commission and week; a retry gets the same one.</summary>
        public JsonValue ClaimCommission(string which, int slot, string week)
        {
            // As migration 034: no receipt for a cultivator this account has no save for. (The errand's id
            // comes from the shared data the scene was built from, so it is always one the game has.)
            if (!Has(slot)) throw new InvalidOperationException("no such cultivator");
            var all = File.Exists(ReceiptsFile) ? JsonValue.Parse(File.ReadAllText(ReceiptsFile)) : JsonValue.NewArray();
            JsonValue found = null;
            double next = 1;
            foreach (var r in all.Items)
            {
                next = Math.Max(next, r["id"].Number + 1);
                if (r["slot"].Number == slot && r["commission"].AsString() == which && r["week"].AsString() == week) found = r;
            }
            if (found == null)
            {
                found = JsonValue.NewObject();
                found["id"] = JsonValue.Of(next);
                found["slot"] = JsonValue.Of(slot);
                found["kind"] = JsonValue.Of("commission");
                found["commission"] = JsonValue.Of(which);
                found["week"] = JsonValue.Of(week);
                found["at"] = JsonValue.Of(Now());
                found["settled"] = JsonValue.Of(false);
                all.Items.Add(found);
                File.WriteAllText(ReceiptsFile, all.Stringify());
            }
            if (DropNextReply) { DropNextReply = false; throw new IOException("The connection dropped before the server answered."); }
            return found;
        }
    }

    /// <summary>One cultivator opened in the Steam client.</summary>
    public sealed class SaveSession
    {
        public readonly FileAccount Account;
        public readonly int Slot;
        public readonly int KnownVersion;
        public JsonValue Data { get; private set; }
        public string Stamp { get; private set; }
        public Handoff Hero { get; private set; }
        public SyncState State { get; private set; }
        public DateTime? LastSynced { get; private set; }
        public string Note { get; private set; }
        /// <summary>Claims sent but not yet answered: sent again until they are (never a second reward).</summary>
        readonly List<string> outbox = new List<string>();
        readonly string outboxFile;

        public SaveSession(FileAccount account, int slot, int knownVersion)
        {
            Account = account;
            Slot = slot;
            KnownVersion = knownVersion;
            outboxFile = Path.Combine(account.Dir, "outbox-slot" + slot + ".json");
            if (File.Exists(outboxFile)) foreach (var v in JsonValue.Parse(File.ReadAllText(outboxFile)).Items) outbox.Add(v.AsString());
        }

        public bool Open()
        {
            JsonValue row;
            SaveRead how;
            try { row = Account.Fetch(Slot, out how); }
            catch (Exception e) when (e is IOException || e is UnauthorizedAccessException)
            {
                State = SyncState.Unreadable;
                Note = "Another program is holding this cultivator's save, so it could not be opened. Nothing has been changed, and this visit will not be saved. Close the game and open it again.";
                return false;
            }
            if (how == SaveRead.Damaged)
            {
                State = SyncState.Unreadable;
                Note = "This cultivator's save is damaged and so is the copy before it. Both files are still on this PC, untouched, and this visit will not be saved.";
                return false;
            }
            if (row == null) { State = SyncState.Offline; Note = "No cultivator in this slot."; return false; }
            Data = row["data"];
            Stamp = row["stamp"].AsString();
            Hero = Handoff.Of(Data);
            var v = Data["version"]?.AsNumber() ?? 0;
            if (v > KnownVersion)
            {
                State = SyncState.UpdateRequired;
                Note = "This cultivator was last saved by a newer version of the game. Update the Steam client to play it here; nothing has been changed.";
            }
            else { State = SyncState.Synced; LastSynced = null; Note = how == SaveRead.Recovered ? "The last save was damaged, so the one just before it was opened." : null; }
            return true;
        }

        /// <summary>Opened between two lives: the website's wheel has turned and nobody is born of it yet. Only the website goes on from there, so nothing is ever written over such a save here, whoever asks.</summary>
        public bool Unborn { get { var made = Data != null ? Data["created"] : null; return made != null && made.Kind == JsonKind.Bool && !made.Bool; } }

        public ReturnSpot ReturnSpot(IDictionary<string, double> realmReq) { return Places.Return(Data, realmReq); }

        // One write at a time, off the main thread: copying and signing a late-game save takes long
        // enough to drop a frame (the first measured route had a 56 ms frame where a place was found).
        // A newer place asked for while one is being written replaces any that waits; the last one asked
        // for is always the one that ends up written.
        readonly object gate = new object();
        /// <summary>
        /// The engine's own writer, when it is running: given the client's record as text, the whole save as it
        /// stands now, signed. Without it only the record is written, into the save as it was opened.
        /// </summary>
        public Func<string, string> Engine;
        bool fresh, waiting;
        SteamPlace waitingPlace;
        List<string> waitingFound;
        System.Threading.Tasks.Task writer;
        string said;

        /// <summary>A cultivator just made, with no save yet: the next write is their first.</summary>
        public void BeginNew() { lock (gate) { fresh = true; State = SyncState.Synced; Note = null; } }

        /// <summary>
        /// Leave the cultivator here (null: wherever the save has them): write only the Steam record (where they stand, the places found),
        /// over the version read. Returns at once; <see cref="State"/> says how it went, and
        /// <see cref="TakeNote"/> hands the main thread anything to tell the player.
        /// </summary>
        public bool LeaveAt(SteamPlace place, IList<string> found = null)
        {
            lock (gate)
            {
                if (Data == null && !fresh || Unborn || State == SyncState.UpdateRequired || State == SyncState.Conflict || State == SyncState.Unreadable) return false;
                waiting = true;
                waitingPlace = place;
                waitingFound = found == null ? null : new List<string>(found);
                State = SyncState.Saving;
                if (writer == null || writer.IsCompleted) writer = System.Threading.Tasks.Task.Run(WriteWaiting);
            }
            return true;
        }

        void WriteWaiting()
        {
            while (true)
            {
                SteamPlace place;
                List<string> found;
                JsonValue data;
                string stamp;
                lock (gate)
                {
                    if (!waiting) return;
                    waiting = false;
                    place = waitingPlace; found = waitingFound; waitingPlace = null; waitingFound = null;
                    data = Data; stamp = Stamp;
                }
                string refused, newStamp = null;
                JsonValue patched = null;
                try
                {
                    if (Engine != null) patched = ByEngine(data, stamp, place, found, out newStamp);
                    else
                    {
                        patched = SteamWrite.Patch(data, place, KnownVersion, out refused, found);
                        if (patched != null) newStamp = Account.Update(Slot, stamp, patched);
                    }
                }
                catch (Exception e)
                {
                    lock (gate) { State = SyncState.Offline; said = "Could not save on this PC (" + e.Message + "). It will try again at your next step."; }
                    return;
                }
                lock (gate)
                {
                    if (patched == null) { State = SyncState.UpdateRequired; said = Note = "Update required before this cultivator can be saved here."; waiting = false; return; }
                    if (newStamp == null)
                    {
                        State = SyncState.Conflict;
                        said = Note = "This cultivator was played somewhere else since it was opened here. Nothing was overwritten. Reopen it to continue from the newer progress.";
                        waiting = false;
                        return;
                    }
                    Data = patched;
                    if (fresh) { fresh = false; Hero = Handoff.Of(Data); }
                    Stamp = newStamp;
                    LastSynced = DateTime.Now;
                    if (!waiting) State = SyncState.Synced;
                }
            }
        }

        JsonValue ByEngine(JsonValue data, string stamp, SteamPlace place, List<string> found, out string newStamp)
        {
            var row = Engine(SteamWrite.Record(null, place, found).Stringify());
            newStamp = data == null ? Account.Create(Slot, row) : Account.Update(Slot, stamp, row);
            if (data == null) return JsonValue.Parse(row);
            // The engine holds the cultivator from here on. What is kept beside it is only what was opened, with
            // the record as it was just written; it is never itself saved again (SaveKeeper opens the file anew
            // if the engine stops).
            var now = JsonValue.NewObject();
            foreach (var k in data.Keys) now[k] = data[k];
            now["steam"] = SteamWrite.Record(data["steam"], place, found);
            return now;
        }

        /// <summary>Something the last write wants the player told, once (read on the main thread).</summary>
        public string TakeNote() { lock (gate) { var s = said; said = null; return s; } }

        /// <summary>Wait for the write in hand (on quitting, and in the autotest before it reads the result).</summary>
        public void Flush(int timeoutMs = 5000)
        {
            System.Threading.Tasks.Task w;
            lock (gate) w = writer;
            if (w != null) w.Wait(timeoutMs);
        }

        /// <summary>The places found in the Steam walk, as the save keeps them.</summary>
        public List<string> FoundInSave() { lock (gate) return Found.Of(Data); }

        /// <summary>Claim a commission. The reward is paid by the engine wherever the cultivator opens next.</summary>
        public JsonValue Claim(string which, string week)
        {
            var key = which + "|" + week;
            if (!outbox.Contains(key)) { outbox.Add(key); SaveOutbox(); }
            try
            {
                var receipt = Account.ClaimCommission(which, Slot, week);
                outbox.Remove(key);
                SaveOutbox();
                return receipt;
            }
            catch (IOException e)
            {
                Note = e.Message + " It will be sent again; the reward cannot arrive twice.";
                return null;
            }
            catch (InvalidOperationException e)
            {
                // The server said no (not a lost reply): sending it again would get the same answer.
                outbox.Remove(key);
                SaveOutbox();
                Note = "The errand was not accepted (" + e.Message + ").";
                return null;
            }
        }

        /// <summary>Send again what was never answered.</summary>
        public int RetryOutbox()
        {
            int done = 0;
            foreach (var key in new List<string>(outbox))
            {
                var parts = key.Split('|');
                if (Claim(parts[0], parts[1]) != null) done++;
            }
            return done;
        }

        public int Waiting { get { return outbox.Count; } }

        void SaveOutbox()
        {
            var a = JsonValue.NewArray();
            foreach (var k in outbox) a.Items.Add(JsonValue.Of(k));
            File.WriteAllText(outboxFile, a.Stringify());
        }

        /// <summary>The sect week, as the server names it (015, sect_week_of: IYYY-IW).</summary>
        public static string WeekOf(DateTime utc)
        {
            int week = ISOWeek(utc);
            int year = utc.Year;
            if (week >= 52 && utc.Month == 1) year--;
            if (week == 1 && utc.Month == 12) year++;
            return year + "-" + week.ToString("00", CultureInfo.InvariantCulture);
        }

        static int ISOWeek(DateTime d)
        {
            var day = (int)d.DayOfWeek;
            if (day == 0) day = 7;
            var thursday = d.Date.AddDays(4 - day);
            return (thursday.DayOfYear - 1) / 7 + 1;
        }
    }

    /// <summary>Shared content (shared/content/ids.json): names for ids, and the map's realm requirements.</summary>
    public sealed class Content
    {
        public int SaveVersion;
        public readonly Dictionary<string, double> RealmReq = new Dictionary<string, double>();
        public readonly Dictionary<string, string> RegionName = new Dictionary<string, string>();
        public readonly Dictionary<string, string> ArtName = new Dictionary<string, string>();
        public readonly Dictionary<string, string> BeastName = new Dictionary<string, string>();
        public readonly Dictionary<string, string> ActionName = new Dictionary<string, string>();
        public readonly List<string> RealmNames = new List<string>();

        public static Content Load(string sharedDir)
        {
            var ids = JsonValue.Parse(File.ReadAllText(Path.Combine(sharedDir, "content", "ids.json")));
            var c = new Content { SaveVersion = (int)ids["saveVersion"].Number };
            foreach (var r in ids["regions"].Items) { c.RealmReq[r["id"].AsString()] = r["realmReq"].Number; c.RegionName[r["id"].AsString()] = r["name"].AsString(); }
            foreach (var a in ids["arts"].Items) c.ArtName[a["id"].AsString()] = a["name"].AsString();
            foreach (var b in ids["beasts"].Items) c.BeastName[b["id"].AsString()] = b["name"].AsString();
            foreach (var a in ids["skillActions"].Items) c.ActionName[a["id"].AsString()] = a["name"].AsString();
            foreach (var r in ids["realms"].Items) c.RealmNames.Add(r["name"].AsString());
            return c;
        }

        public string Name(Dictionary<string, string> map, string id) { string n; return id != null && map.TryGetValue(id, out n) ? n : id; }

        /// <summary>What the cultivator is doing, in words.</summary>
        public string Activity(Handoff h)
        {
            if (!h.HasActivity) return "Resting";
            switch (h.ActivityType)
            {
                case "meditate": return "Meditating";
                case "skill": return "Gathering: " + Name(ActionName, h.ActivityDetail);
                case "combat": return "Hunting";
                case "dungeon": return "In a dungeon";
                case "contemplate": return "Contemplating a Dao";
                default: return char.ToUpperInvariant(h.ActivityType[0]) + h.ActivityType.Substring(1);
            }
        }

        public string Realm(Handoff h)
        {
            int r = (int)h.Realm;
            return (r >= 0 && r < RealmNames.Count ? RealmNames[r] : "Realm " + r) + ", stage " + ((int)h.Stage + 1);
        }
    }
}
