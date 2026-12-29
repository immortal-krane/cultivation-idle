// The way home, and arranging it. Home is gone into from its own page ("What is yours", "Your home", "Go home": Folk.cs), from
// wherever they stand, as on the website: the hall lies far below their feet (Underground.cs does the going and the coming back, and a
// save made there is made where they left from). What stands in it, and whether a piece may stand somewhere, is asked of
// the website's engine every time (src/steam/abode.ts): no rule of it is written here, and nothing here writes a save.
//
// Walk up to a piece and press the use key: move it, put it away, or set down one from the Storage Ring. What is in hand
// stands before them on the room's quarter-metre grid: use sets it down, R or X turns it, Esc or B leaves it as it was.
// It stands on the floor where it may, and hangs a hand above it where it may not, with the reason in words.
using System;
using System.Globalization;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class AbodeHome : MonoBehaviour
    {
        const string Hall = "hall", Prefab = "Rooms/abodeHall";
        const float Wide = 14f; /* the hall across, as shared/layout/abode.json has it */
        const float Down = -400f, Near = 2.4f, Ahead = 0.9f, Lift = 0.25f;

        static AbodeHome here;
        /// <summary>They are at home: the use key is this room's.</summary>
        public static bool Inside { get { return here != null && here.room != null; } }
        /// <summary>The words over the use key are this room's: nobody else wipes them (SaveKeeper.cs).</summary>
        public static bool Says { get { return here != null && here.shown; } }
        /// <summary>A piece is in hand: Esc lets go of it and opens nothing.</summary>
        public static bool InHand { get { return Inside && here.held != null; } }

        SaveKeeper keeper; Rig rig; Underground way; Abode room; JsonValue told;
        sealed class Held { public JsonValue what; public GameObject shape; public string name, why = "…"; public float half; public int turns, asks; public Vector2 aim = new Vector2(float.NaN, 0f); public bool asking, doing, dirty = true, may; public float asked; public double x, z, rot; }
        Held held; float ready, begun, stale = -1f; int page; bool calling, went, shown;
        /// <summary>How long the engine, and the hall itself, are waited for.</summary>
        const float Patience = 5f, Coming = 10f;

        Hud hud { get { return keeper.Hud; } }
        EngineHost Engine { get { return keeper.Engine; } }
        Vector3 Feet { get { return rig.walker.transform.position; } }

        /// <summary>Go home, if they can from here; what stops them is said.</summary>
        public static void Go()
        {
            if (here == null)
            {
                var k = FindAnyObjectByType<SaveKeeper>(); if (k == null) return;
                here = k.gameObject.AddComponent<AbodeHome>(); here.keeper = k; here.rig = k.rig;
            }
            here.Begin();
        }

        /// <summary>Why they cannot go home from where they are, or null.</summary>
        string Stopped()
        {
            var w = rig.walker;
            return Underground.Now != null ? "Come out from under the ground first." : rig.Holding || !w.enabled ? "Not yet: the ground is still coming in." : Ferry.Sailing ? "Not from a boat."
                : Acts.Working ? "Finish what you are at first." : Stories.Speaking ? "Somebody is waiting for your answer." : w.Flying ? "Land first." : w.riding != null ? "Get down first." : Rest.Seated ? "Get up first." : Hunts.Pinned() ? "Not in the middle of a fight." : null;
        }

        void Begin()
        {
            hud.CloseAll();
            if (Inside) { hud.Toast("You are at home."); return; }
            if (Engine == null || !Engine.Homes) { hud.Toast("Your cave abode could not be read."); return; }
            if (way != null || calling && Time.unscaledTime < begun + Patience) { hud.Toast("You are on your way."); return; }
            string no = Stopped(); if (no != null) { hud.Toast(no); return; }
            calling = true; float mine = begun = Time.unscaledTime;
            Engine.Home(Hall, v =>
            {
                if (mine != begun) return; calling = false; if (Time.unscaledTime > mine + Patience) return; // too late: they are about something else
                if (v == null || v["lock"].AsString().Length > 0) { hud.Toast(v == null ? "Your cave abode could not be read." : "You have no cave abode yet. " + v["lock"].AsString(), 7f); return; }
                string stops = Stopped(); if (stops != null) { hud.Toast(stops); return; }
                told = v; went = false; begun = Time.unscaledTime;
                var go = new GameObject("The way home"); Here(go.transform);
                way = go.AddComponent<Underground>(); way.title = "Your cave abode"; way.room = Prefab; way.outside = Vector3.zero; way.below = new Vector3(0, Down - go.transform.position.y, 0);
                way.entry = new Bounds(Vector3.down * 5000f, Vector3.zero); // nobody walks into it
            });
        }

        /// <summary>The way out again is where they stand now.</summary>
        void Here(Transform t) { t.SetPositionAndRotation(Feet, Quaternion.Euler(0, rig.walker.transform.eulerAngles.y, 0)); }

        /// <summary>They do not go after all.</summary>
        void NoWay(string why) { if (why != null) hud.Toast(why, 7f); Destroy(way.gameObject); way = null; }

        /// <summary>The hall is coming in. They go the moment it is there, or not at all: never later, out of something else.</summary>
        void Setting()
        {
            string no = Stopped();
            if (no != null) NoWay(no);
            else if (!way.enabled || Time.unscaledTime > begun + Coming) NoWay("Your hall could not be opened. Please tell the developer.");
            else if (way.Loaded) { Here(way.transform); if (!way.Pass(true)) return; went = true; if (rig.walker.Drawn) rig.walker.ToggleSword(); }
        }

        void Update()
        {
            if (Engine != null && (way != null || calling)) Engine.Answer();
            if (way == null) return;
            if (!went) { Setting(); return; }
            if (Underground.Now == way && room == null)
            {
                room = way.Plan.GetComponent<Abode>(); stale = -1f; ready = Time.unscaledTime + 0.5f;
                if (room != null) { room.Stand(told["pieces"], Feet); room.Shelf(told["shelf"], Wide); }
            }
            if (Underground.Now != way) { LetGo(); room = null; if (!way.Moving) NoWay(null); return; }
            if (room == null) return;
            room.Shut(Feet);
            if (stale >= 0f && Time.unscaledTime > stale + Patience) Again();
            if (held == null) return;
            if (held.doing) { if (Time.unscaledTime > held.asked + Patience) { LetGo(); Again(); hud.Toast("That was not answered. Look whether it stands there."); } return; }
            var c = rig.controls; if (c == null || !c.World.enabled) return;
            if (c.Back.WasPressedThisFrame()) { LetGo(); room.Stand(told["pieces"], Feet); return; }
            if (c.Turn.WasPressedThisFrame()) { held.turns = (held.turns + 1) % 4; held.dirty = true; }
            Aim();
        }

        void LateUpdate()
        {
            if (keeper == null || hud == null) return;
            if (room == null || hud.MenuOpen || way == null || way.Moving) { if (shown) { shown = false; hud.Say(null, null, false); } return; } // nobody else wipes these words
            shown = true;
            if (held == null) { hud.Say("Arrange your hall", null, true); return; }
            hud.Say((held.may ? "Set down the " : "The ") + held.name.ToLowerInvariant() + (held.may ? "" : " cannot stand there"), (held.may ? "" : held.why + "   ") + rig.controls.Label(rig.controls.Turn) + " turns it, " + rig.controls.Label(rig.controls.Back) + " leaves it be", held.may);
        }

        // ---- What is in hand.

        /// <summary>Where they stand and what lies before them, as the website counts a room's floor (AbodeEdit.cs: a mirror on x).</summary>
        Vector2 Web(Vector3 world) { var l = room.room.InverseTransformPoint(world); return new Vector2(-l.x, l.z); }

        void Aim()
        {
            var ahead = Quaternion.Euler(0, rig.follow != null ? rig.follow.yaw : rig.walker.transform.eulerAngles.y, 0) * Vector3.forward;
            var at = Web(Feet + ahead * (Ahead + held.half)); at.x = Mathf.Round(at.x * 4f) / 4f; at.y = Mathf.Round(at.y * 4f) / 4f;
            if (at != held.aim) { held.aim = at; held.dirty = true; }
            if (held.asking && Time.unscaledTime > held.asked + Patience) { held.asking = false; held.dirty = true; }
            if (held.dirty && !held.asking) Ask(false);
        }

        /// <summary>Asked of the engine; with `commit`, done if it may be. An answer to an older asking is not listened to.</summary>
        void Ask(bool commit)
        {
            var h = held; var me = Web(Feet); h.dirty = false; h.asking = true; h.doing = commit; h.asked = Time.unscaledTime; int mine = ++h.asks;
            h.what["x"] = JsonValue.Of((double)h.aim.x); h.what["z"] = JsonValue.Of((double)h.aim.y); h.what["turns"] = JsonValue.Of((double)h.turns);
            var m = JsonValue.NewObject(); m["x"] = JsonValue.Of((double)me.x); m["z"] = JsonValue.Of((double)me.y); h.what["me"] = m;
            Engine.Arrange(h.what.Stringify(), commit, v =>
            {
                if (h != held || mine != h.asks) { if (commit) Again(); return; }
                h.asking = h.doing = false;
                if (commit && v != null && v["done"].Bool) { LetGo(); Again(); Sound(0.5f); return; }
                if (v == null) h.dirty = true; else Show(v);
            });
        }

        void Show(JsonValue v)
        {
            held.why = v["why"].AsString() ?? ""; held.may = held.why.Length == 0; held.x = v["x"].Number; held.z = v["z"].Number; held.rot = v["rot"].Number;
            if (held.shape != null) Abode.Put(held.shape.transform, held.x, held.z, held.rot, held.may ? 0f : Lift);
        }

        /// <summary>The use key, at home: always this room's. True when it was taken.</summary>
        public static bool Press()
        {
            if (!Inside) return false; if (Time.unscaledTime < here.ready || here.hud.MenuOpen || here.way == null || here.way.Moving) return true;
            if (here.held != null) here.SetDown(); else if (here.stale < 0f) here.Menu(); // never by a list that is out of date
            return true;
        }

        void SetDown()
        {
            // Only what they have been shown: the answer for this very spot is in, and it is yes.
            if (held.dirty || held.asking) return; if (!held.may) { hud.Toast(held.why); return; }
            Ask(true);
        }

        void Sound(float loud) { if (Soundscape.Here != null) Soundscape.Here.Play("step-wood", loud, 0.7f); }

        void LetGo() { if (held != null && held.shape != null) Destroy(held.shape); held = null; }

        /// <summary>The room looked at again, as the engine has it now. Until it is, nothing is chosen from the old list.</summary>
        void Again()
        {
            if (room == null) return; float mine = stale = Time.unscaledTime;
            Engine.Home(Hall, v => { if (v == null || room == null || mine != stale) return; stale = -1f; told = v; if (held == null) room.Stand(told["pieces"], Feet); room.Shelf(told["shelf"], Wide); });
        }

        void Take(JsonValue what, string kind, string name, double half, int index)
        {
            hud.CloseAll(); LetGo(); if (index >= 0) room.Hide(index);
            held = new Held { what = what, name = name, half = (float)half, shape = room.Shape(kind) }; ready = Time.unscaledTime + 0.25f; Sound(0.25f);
        }

        // ---- What can be done here.

        void Menu()
        {
            var m = hud.OpenMenu("Arrange your hall", "What stands here is the same on the website.");
            int near = -1; float best = Near; var me = Web(rig.walker.transform.position); int i = 0;
            foreach (var p in told["pieces"].Items) { float d = Vector2.Distance(me, new Vector2((float)p["x"].Number, (float)p["z"].Number)) - (float)p["half"].Number; if (d < best) { best = d; near = i; } i++; }
            if (near < 0) hud.Aside(m, "Walk up to a piece to move it.");
            else
            {
                var p = told["pieces"].Items[near]; string kind = p["kind"].AsString(), name = p["name"].AsString(); int index = near;
                hud.Button(m, "Move the " + name.ToLowerInvariant(), () => Take(One("move", index, kind), kind, name, p["half"].Number, index));
                if (p["own"].Bool) hud.Button(m, "Put away the " + name.ToLowerInvariant(), () => { hud.CloseAll(); Do(One("store", index, kind)); });
            }
            var ring = told["ring"].Items; bool full = told["own"].Number >= told["most"].Number;
            if (ring.Count == 0) hud.Aside(m, "Your Storage Ring holds no furniture.");
            else if (full) hud.Aside(m, "The hall holds " + told["most"].Number.ToString("0", CultureInfo.InvariantCulture) + " pieces of your own. Put one away to set down another.");
            else
            {
                const int Some = 5; if (page * Some >= ring.Count) page = 0;
                for (int k = page * Some; k < ring.Count && k < (page + 1) * Some; k++)
                {
                    var r = ring[k]; string kind = r["kind"].AsString(), name = r["name"].AsString(); var what = One("place", -1, null); what["item"] = JsonValue.Of(r["item"].AsString());
                    hud.Button(m, "Set down: " + name + "   (" + r["have"].Number.ToString("0", CultureInfo.InvariantCulture) + " in your Storage Ring)", () => Take(what, kind, name, r["half"].Number, -1));
                }
                if (ring.Count > Some) hud.Button(m, "More from your Storage Ring", () => { page++; hud.CloseAll(); Menu(); });
            }
            if (told["cut"].Items.Count > 0) hud.Button(m, "Clear the way to the door", () => { hud.CloseAll(); Do(One("clear", -1, null)); });
            hud.Button(m, "Go back out", () => { hud.CloseAll(); way.Pass(false); });
            hud.Button(m, "Done", () => hud.Close());
        }

        static JsonValue One(string act, int index, string kind)
        {
            var o = JsonValue.NewObject(); o["room"] = JsonValue.Of(Hall); o["do"] = JsonValue.Of(act);
            if (index >= 0) { o["index"] = JsonValue.Of((double)index); o["kind"] = JsonValue.Of(kind); } return o;
        }

        void Do(JsonValue what) { stale = Time.unscaledTime; Engine.Arrange(what.Stringify(), true, v => { if (v != null && v["why"].AsString().Length > 0) hud.Toast(v["why"].AsString()); else Sound(0.4f); Again(); }); }
    }
}
