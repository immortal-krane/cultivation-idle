// The cross-edition rules, ported from the website's TypeScript one for one (src/crossplay/*.ts,
// src/engine/save.ts cloudSum, src/platform/syncRules.ts resolveOpening). Each is held to the same
// answers as the TypeScript by shared/vectors (unity/Core.Tests). Change both together, then
// `npm run shared` and `npm run crossplay`.
//
// None of this touches progression. The idle simulation has one implementation, the website's engine;
// the Steam client reads the save, writes only its own `steam` record, and claims rewards as server
// receipts that the engine pays (docs/CROSSPLAY-DESIGN.md).
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;

namespace AscendantDao.Crossplay
{
    /// <summary>save.ts cloudSum: cyrb53 over the save with sorted keys, in base 36.</summary>
    public static class CloudSum
    {
        public static string Of(JsonValue state) { return Checksum(state.StringifySorted()); }

        public static string Checksum(string text)
        {
            unchecked
            {
                int h1 = (int)0xdeadbeef;
                int h2 = 0x41c6ce57;
                for (int i = 0; i < text.Length; i++)
                {
                    int ch = text[i];
                    h1 = (h1 ^ ch) * (int)2654435761;
                    h2 = (h2 ^ ch) * 1597334677;
                }
                h1 = ((h1 ^ (int)((uint)h1 >> 16)) * (int)2246822507) ^ ((h2 ^ (int)((uint)h2 >> 13)) * (int)3266489909);
                h2 = ((h2 ^ (int)((uint)h2 >> 16)) * (int)2246822507) ^ ((h1 ^ (int)((uint)h1 >> 13)) * (int)3266489909);
                ulong v = 4294967296UL * (ulong)(2097151 & h2) + (uint)h1;
                return Base36(v);
            }
        }

        static string Base36(ulong v)
        {
            if (v == 0) return "0";
            const string digits = "0123456789abcdefghijklmnopqrstuvwxyz";
            var sb = new StringBuilder();
            while (v > 0) { sb.Insert(0, digits[(int)(v % 36)]); v /= 36; }
            return sb.ToString();
        }
    }

    /// <summary>handoff.ts: one cultivator, read the same way by both editions.</summary>
    public sealed class Handoff
    {
        public double Identity, Realm, Stage, Lives, LastUpdate, PlaySec, SpiritStones;
        public string Name, RegionId, IdleActivity, Gender, Race, Physique;
        public List<string> Arts = new List<string>();
        public List<string> Companions = new List<string>();
        public string ActivityType, ActivityDetail;
        public bool HasActivity;

        static JsonValue Obj(JsonValue v) { return v != null && v.IsObject ? v : JsonValue.NewObject(); }
        static string Str(JsonValue v) { return v == null ? null : v.AsString(); }
        static double Num(JsonValue v, double d = 0) { var n = v == null ? null : v.AsNumber(); return n ?? d; }

        static readonly string[] DetailKeys = { "actionId", "monsterId", "dungeonId", "recipeId", "skill", "daoId", "regionId" };

        public static Handoff Of(JsonValue s)
        {
            var p = Obj(s["player"]);
            var beasts = Obj(s["beasts"]);
            var species = new Dictionary<double, string>();
            var owned = beasts["owned"];
            if (owned != null && owned.IsArray) foreach (var b in owned.Items) { var bo = Obj(b); species[Num(bo["uid"], -1)] = Str(bo["species"]); }
            var h = new Handoff();
            var comp = beasts["companions"];
            if (comp != null && comp.IsArray)
                foreach (var uid in comp.Items)
                {
                    string sp = null;
                    if (uid.Kind == JsonKind.Number) species.TryGetValue(uid.Number, out sp);
                    h.Companions.Add(sp);
                }
            var loadout = p["loadout"];
            if (loadout != null && loadout.IsArray) foreach (var a in loadout.Items) h.Arts.Add(Str(a));
            var action = s["action"];
            if (action != null && action.IsObject)
            {
                h.HasActivity = true;
                h.ActivityType = Str(action["type"]) ?? "unknown";
                foreach (var k in DetailKeys) { var v = Str(action[k]); if (v != null) { h.ActivityDetail = v; break; } }
            }
            h.Identity = Num(s["createdAt"]);
            h.Name = Str(p["name"]) ?? "";
            h.Realm = Num(p["realm"]);
            h.Stage = Num(p["stage"]);
            h.Lives = Num(Obj(s["legacy"])["lives"]);
            h.Gender = Str(p["gender"]);
            h.Race = Str(p["race"]);
            h.Physique = Str(p["physique"]);
            h.IdleActivity = Str(s["idleActivity"]);
            h.RegionId = Str(Obj(s["map"])["regionId"]) ?? "azureFoothills";
            h.LastUpdate = Num(s["lastUpdate"]);
            h.PlaySec = Num(s["playSec"]);
            h.SpiritStones = Num(s["spiritStones"]);
            return h;
        }

        /// <summary>handoffKey: the fields the two editions must agree on, as the same JSON text.</summary>
        public string Key()
        {
            var a = JsonValue.NewArray();
            a.Items.Add(JsonValue.Of(Identity));
            a.Items.Add(JsonValue.Of(Realm));
            a.Items.Add(JsonValue.Of(Stage));
            a.Items.Add(JsonValue.Of(Lives));
            var arts = JsonValue.NewArray();
            foreach (var x in Arts) arts.Items.Add(JsonValue.Of(x));
            a.Items.Add(arts);
            var look = JsonValue.NewObject();
            look["gender"] = JsonValue.Of(Gender);
            look["race"] = JsonValue.Of(Race);
            look["physique"] = JsonValue.Of(Physique);
            a.Items.Add(look);
            var comps = JsonValue.NewArray();
            foreach (var x in Companions) comps.Items.Add(JsonValue.Of(x));
            a.Items.Add(comps);
            if (HasActivity)
            {
                var act = JsonValue.NewObject();
                act["type"] = JsonValue.Of(ActivityType);
                act["detail"] = JsonValue.Of(ActivityDetail);
                a.Items.Add(act);
            }
            else a.Items.Add(JsonValue.Null);
            a.Items.Add(JsonValue.Of(RegionId));
            return a.Stringify();
        }
    }

    /// <summary>steamPlace.ts: the one record the Steam client owns in the save.</summary>
    public sealed class SteamPlace
    {
        public string RegionId, Spot;
        public double X, Z, Life, RealmReq, At;
        /// <summary>The exact footing: metres up, the way they faced, the world's hour. Null in older records.</summary>
        public double? Y, Facing, Hour;
        /// <summary>The region the save counted them in, if they had walked into another one. Null otherwise.</summary>
        public string Counts;

        public JsonValue ToJson()
        {
            var o = JsonValue.NewObject();
            o["regionId"] = JsonValue.Of(RegionId);
            o["spot"] = JsonValue.Of(Spot);
            o["x"] = JsonValue.Of(X);
            o["z"] = JsonValue.Of(Z);
            o["life"] = JsonValue.Of(Life);
            o["realmReq"] = JsonValue.Of(RealmReq);
            o["at"] = JsonValue.Of(At);
            if (Y != null) o["y"] = JsonValue.Of(Y.Value);
            if (Facing != null) o["facing"] = JsonValue.Of(Facing.Value);
            if (Hour != null) o["hour"] = JsonValue.Of(Hour.Value);
            if (Counts != null) o["counts"] = JsonValue.Of(Counts);
            return o;
        }

        public static SteamPlace From(JsonValue save)
        {
            var steam = save["steam"];
            var p = steam != null && steam.IsObject ? steam["place"] : null;
            if (p == null || !p.IsObject || p["regionId"]?.AsString() == null || p["spot"]?.AsString() == null) return null;
            return new SteamPlace
            {
                RegionId = p["regionId"].AsString(),
                Spot = p["spot"].AsString(),
                X = p["x"]?.AsNumber() ?? 0,
                Z = p["z"]?.AsNumber() ?? 0,
                Life = p["life"]?.AsNumber() ?? 0,
                RealmReq = p["realmReq"]?.AsNumber() ?? 0,
                At = p["at"]?.AsNumber() ?? 0,
                Y = p["y"]?.AsNumber(),
                Facing = p["facing"]?.AsNumber(),
                Hour = p["hour"]?.AsNumber(),
                Counts = p["counts"]?.AsString(),
            };
        }
    }

    public sealed class ReturnSpot
    {
        public string RegionId, Spot, Reason, Said;
        public double X, Z;

        public string ToJsonText()
        {
            var o = JsonValue.NewObject();
            o["regionId"] = JsonValue.Of(RegionId);
            o["spot"] = JsonValue.Of(Spot);
            o["x"] = JsonValue.Of(X);
            o["z"] = JsonValue.Of(Z);
            o["reason"] = JsonValue.Of(Reason);
            o["said"] = JsonValue.Of(Said);
            return o.Stringify();
        }
    }

    public static class Places
    {
        /// <summary>steamPlace.ts returnSpot. regionRealmReq: the map's realm requirement per region (shared/content/ids.json).</summary>
        public static ReturnSpot Return(JsonValue save, IDictionary<string, double> regionRealmReq)
        {
            var h = Handoff.Of(save);
            var place = SteamPlace.From(save);
            var map = save["map"];
            var travelling = map != null && map.IsObject ? map["travellingTo"]?.AsString() : null;
            Func<string, string, ReturnSpot> arrival = (reason, said) => new ReturnSpot { RegionId = h.RegionId, Spot = "arrival", X = 0, Z = 0, Reason = reason, Said = said };
            if (place == null) return arrival("none", null);
            if (place.Life != h.Lives) return arrival("reborn", "A new life begins where this one was born, not where the last one stood.");
            if (!string.IsNullOrEmpty(travelling)) return arrival("travelling", "You are on the road: you set out from here.");
            if (place.RegionId != h.RegionId && place.Counts != h.RegionId) return arrival("moved", "You travelled by the map since you were last here, so you arrive where the map left you.");
            double req;
            regionRealmReq.TryGetValue(place.RegionId, out req);
            if (h.Realm < Math.Max(place.RealmReq, req)) return arrival("sealed", "Your realm no longer opens the place you left, so you stand at its edge.");
            return new ReturnSpot { RegionId = place.RegionId, Spot = place.Spot, X = place.X, Z = place.Z, Reason = "kept", Said = null };
        }
    }

    /// <summary>steamWrite.ts: the only write the Steam client makes to a save.</summary>
    public static class SteamWrite
    {
        /// <summary>The new save, or null with a reason ("update-required", "not-a-save").</summary>
        public static JsonValue Patch(JsonValue row, SteamPlace place, int knownVersion, out string refused, IList<string> found = null)
        {
            refused = null;
            var version = row != null && row.IsObject ? row["version"]?.AsNumber() : null;
            if (version == null) { refused = "not-a-save"; return null; }
            if (version.Value > knownVersion) { refused = "update-required"; return null; }
            var data = row.DeepCopy();
            var claimed = data["csum"]?.AsString();
            data.Remove("csum");
            // A row changed by hand keeps the website's mark for it: signing it again must not make it look clean.
            if (claimed != null && claimed != CloudSum.Of(data)) data["edited"] = JsonValue.Of(true);
            data["steam"] = Record(data["steam"], place, found);
            data["csum"] = JsonValue.Of(CloudSum.Of(data));
            return data;
        }

        /// <summary>The client's own record over the one before it; what is null stays as it was.</summary>
        public static JsonValue Record(JsonValue old, SteamPlace place, IList<string> found)
        {
            var steam = JsonValue.NewObject();
            if (old != null && old.IsObject) foreach (var k in old.Keys) steam[k] = old[k];
            if (place != null) steam["place"] = place.ToJson();
            if (found != null)
            {
                var list = JsonValue.NewArray();
                foreach (var f in found) list.Items.Add(JsonValue.Of(f));
                steam["found"] = list;
            }
            return steam;
        }

        /// <summary>The result as steamPatch returns it, as JSON text: {ok, data} or {ok, reason}.</summary>
        public static string ResultText(JsonValue row, SteamPlace place, int knownVersion, IList<string> found = null)
        {
            string refused;
            var data = Patch(row, place, knownVersion, out refused, found);
            var o = JsonValue.NewObject();
            o["ok"] = JsonValue.Of(data != null);
            if (data != null) o["data"] = data; else o["reason"] = JsonValue.Of(refused);
            return o.Stringify();
        }
    }

    /// <summary>steamPlace.ts steamFoundOf: the places found in the Steam walk.</summary>
    public static class Found
    {
        public static List<string> Of(JsonValue save)
        {
            var list = new List<string>();
            var f = save?["steam"]?["found"];
            if (f != null && f.Kind == JsonKind.Array) foreach (var x in f.Items) if (x.AsString() != null) list.Add(x.AsString());
            return list;
        }

        // ---- Steam's own from here: the website keeps the list as it stands and never reads a name in it.
        /// <summary>The land whose places came first: their names stand in the save without it.</summary>
        const string First = "azureFoothills";

        /// <summary>What a place is called in the save: its land and its id, since two lands may use one id.</summary>
        public static string Name(string land, string id)
        {
            return land == First || id.StartsWith(land + ":", StringComparison.Ordinal) ? id : land + ":" + id;
        }

        /// <summary>
        /// The list with every place told by its land. A place found before lands were written down goes to the land that has
        /// it; where several have, to each of them the save shows they have been in, or to all of them when it cannot tell.
        /// Names this build does not know stay as they are. `places`: the land and the id of every place.
        /// </summary>
        public static List<string> Settle(IList<string> was, IEnumerable<KeyValuePair<string, string>> places, JsonValue save)
        {
            var names = new HashSet<string>(); var lands = new Dictionary<string, List<string>>();
            foreach (var p in places)
            {
                names.Add(Name(p.Key, p.Value));
                List<string> of; if (!lands.TryGetValue(p.Value, out of)) lands[p.Value] = of = new List<string>();
                if (!of.Contains(p.Key)) of.Add(p.Key);
            }
            var been = new HashSet<string>(); Action<JsonValue> trod = x => { var id = x?.AsString(); if (id != null) been.Add(id); };
            var map = save?["map"]; var place = save?["steam"]?["place"];
            var visited = map?["visited"]; if (visited != null && visited.Kind == JsonKind.Array) foreach (var x in visited.Items) trod(x);
            trod(map?["regionId"]); trod(place?["regionId"]); trod(place?["counts"]);
            // They may have walked into a land without the journey: what only that land has says so.
            foreach (var f in was)
            {
                List<string> of; if (lands.TryGetValue(f, out of) && of.Count == 1) been.Add(of[0]);
                int colon = f.IndexOf(':'); if (colon > 0 && names.Contains(f)) been.Add(f.Substring(0, colon));
            }
            var list = new List<string>(); Action<string> keep = n => { if (!list.Contains(n)) list.Add(n); };
            foreach (var f in was)
            {
                List<string> of;
                if (names.Contains(f) || !lands.TryGetValue(f, out of)) { keep(f); continue; }
                var those = of.FindAll(been.Contains); if (those.Count == 0) those = of;
                foreach (var land in those) keep(Name(land, f));
            }
            return list;
        }
    }

    /// <summary>syncRules.ts: which copy of a cultivator to open.</summary>
    public static class SyncRules
    {
        public const double SameProgressSec = 30;

        /// <summary>A server stamp as epoch ms, as JavaScript's Date.parse reads it (to the millisecond).</summary>
        public static double? ParseStamp(string s)
        {
            if (s == null) return null;
            DateTimeOffset d;
            if (!DateTimeOffset.TryParse(s, CultureInfo.InvariantCulture, DateTimeStyles.AssumeUniversal, out d)) return null;
            return Math.Floor((d.UtcDateTime - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).Ticks / 10000.0);
        }

        public static bool SameStamp(string a, bool aUnknown, string b)
        {
            if (aUnknown) return false;
            if (a == b) return true;
            if (a == null || b == null) return false;
            var x = ParseStamp(a);
            return x != null && x == ParseStamp(b);
        }

        /// <summary>resolveOpening: "local", "cloud" or "ask". base null: this device has no record.</summary>
        public static string ResolveOpening(double localPlay, double localUpdate, bool hasBase, string baseStamp, bool baseUnknown, bool touched, double cloudPlay, double cloudUpdated, string cloudStamp)
        {
            if (hasBase && !baseUnknown)
            {
                if (SameStamp(baseStamp, false, cloudStamp)) return "local";
                return touched ? "ask" : "cloud";
            }
            if (hasBase && !touched) return "cloud";
            double dPlay = localPlay - cloudPlay;
            if (Math.Abs(dPlay) < SameProgressSec) return localUpdate > cloudUpdated ? "local" : "cloud";
            if (dPlay > 0 && localUpdate >= cloudUpdated - 5000) return "local";
            if (dPlay < 0 && cloudUpdated >= localUpdate - 5000) return "cloud";
            return "ask";
        }
    }

    /// <summary>accountChoice.ts linkStep: never onto an occupied slot.</summary>
    public static class Linking
    {
        public static string Step(double pc, IList<KeyValuePair<double, int>> account, int maxSlots, out int slot)
        {
            slot = -1;
            foreach (var a in account) if (a.Key == pc) { slot = a.Value; return "same"; }
            var used = new HashSet<int>();
            foreach (var a in account) used.Add(a.Value);
            for (int i = 0; i < maxSlots; i++) if (!used.Contains(i)) { slot = i; return "newSlot"; }
            return "full";
        }
    }
}
