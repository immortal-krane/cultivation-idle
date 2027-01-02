// What the cultivator has at the new places without being there: a crop in a bed of earth, an animal that knows them, something ordered
// that is ready, and a room paid for. The engine tells of them with the rest of a land (src/steam/clientMore.ts, "more" and "stay");
// this only stands them where they belong, and only while somebody is near enough to see. A bed's crop is as high as it is far on, a
// ripe order lies on its maker's bench or by their feet, and an animal looks round at whoever comes, the sooner the better it knows them.
//
// Where each stands is by a rule: at the thing that has the button for it, or beside the person. The layout can say it better ("kept",
// docs/world-plan/improve/CLIENT.md), and can name a piece of the kit for it, which the world builder puts down (Editor/LandSpots.cs). What
// has neither gets a plain shape made here; an animal the game has no body for has its bed of straw and its bowl.
//
// A room: in the inn it is in, one bed is theirs. No guest lies in it (Household.cs), a lantern stands by it, and the inn's door opens to them all night.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Kept : MonoBehaviour
    {
        const float Seen = 110f, Often = 0.5f; const int Solid = FollowCamera.Solid & ~(1 << 2);
        enum Is { Plot, Beast, Order }
        /// <summary>One of them. `look`: the herb it looks like, or the body it has; `on`: how far a crop is on, or how high an animal stands.</summary>
        sealed class Bit
        {
            public Is kind; public string id, by, look = ""; public float on; public int stage; public bool told;
            public GameObject go; public string stop = ""; public Transform crop; public string shown = ""; public float part = -1f, tried, yaw, turned; public Beast beast; public ResourceRequest coming; public bool bare, within;
        }
        sealed class View { public string place; public bool told; public readonly List<Bit> bits = new List<Bit>(); }

        static Kept here; readonly List<View> views = new List<View>(); string land = ""; float next; static readonly HashSet<string> without = new HashSet<string>();

        void Awake() { here = this; }
        void OnDestroy() { Empty(); Shut(); if (here == this) here = null; }
        void Empty() { foreach (var v in views) foreach (var b in v.bits) Gone(b); views.Clear(); }
        static void Gone(Bit b) { if (b.go != null) Destroy(b.go); b.go = null; b.crop = null; b.beast = null; b.coming = null; b.shown = ""; b.part = -1f; b.tried = 0f; }

        // ------------------------------------------------------------ what the engine says

        /// <summary>The engine's answer for a land. What is there already stays what it is, and only what changed is made anew.</summary>
        internal static void Told(string of, JsonValue v)
        {
            var h = here; if (h == null) return; if (h.land != of) { h.Empty(); h.land = of; } h.Stay(v["stay"]); var more = v["more"]; foreach (var w in h.views) { w.told = false; foreach (var b in w.bits) b.told = false; }
            if (more != null && more.IsObject) foreach (string place in more.Keys)
            {
                var w = h.views.Find(q => q.place == place); if (w == null) h.views.Add(w = new View { place = place }); w.told = true; var j = more[place];
                foreach (var p in j["plots"].Items) { var b = Of(w, Is.Plot, p); b.look = Hunts.S(p, "look"); b.on = Hunts.F(p, "part"); }
                foreach (var p in j["beasts"].Items) { var b = Of(w, Is.Beast, p); b.look = Hunts.S(p, "body"); b.on = Hunts.F(p, "tall"); b.stage = (int)Hunts.F(p, "stage"); if (b.look.Length == 0 && without.Add(Hunts.S(p, "name"))) Debug.Log("[Kept] no body for " + Hunts.S(p, "name") + " of " + place + ": its bed and its bowl stand there"); }
                foreach (var p in j["orders"].Items) Of(w, Is.Order, p);
            }
            foreach (var w in h.views) w.bits.RemoveAll(b => { if (b.told) return false; Gone(b); return true; }); h.views.RemoveAll(w => w.bits.Count == 0); h.next = 0f;
        }
        static Bit Of(View w, Is kind, JsonValue j) { string id = Hunts.S(j, "id"); var b = w.bits.Find(q => q.kind == kind && q.id == id); if (b == null) w.bits.Add(b = new Bit { kind = kind, id = id }); b.by = Hunts.S(j, "by"); b.told = true; return b; }

        /// <summary>Whether the kit's piece that the layout has for one of them is there now ("kept.smith"): 1, 0, or -1 while nobody has said (Changed.cs).</summary>
        internal static int Shows(string place, string id)
        {
            var h = here; if (h == null || h.land.Length == 0 || !place.StartsWith(h.land, System.StringComparison.Ordinal)) return -1;
            foreach (var w in h.views) if (w.place == place) foreach (var b in w.bits) if (id.Length == b.id.Length + 5 && string.CompareOrdinal(id, 5, b.id, 0, b.id.Length) == 0) return 1; return 0;
        }

        // ------------------------------------------------------------ where it stands

        void Update()
        {
            foreach (var w in views) foreach (var b in w.bits) if (b.beast != null) Look(b);
            if (Time.unscaledTime < next) return; next = Time.unscaledTime + Often; var school = School.Here; if (school == null || school.keeper == null || school.keeper.rig == null) return; var you = school.keeper.rig.walker.transform.position;
            if (school.Land_ != land) { if (views.Count > 0) Empty(); land = ""; }
            foreach (var w in views)
            {
                var p = School.Named(w.place); bool near = p != null && p.awake && p.want == p.stop && (School.Below(p) || Flat(p.middle, you) < Seen + p.wide);
                foreach (var b in w.bits)
                {
                    if (!near || b.go != null && b.stop != p.stop) { if (b.go != null) Gone(b); if (!near) continue; }
                    if (b.go != null && b.within) { Vector3 at; float yaw; bool thing, within; if (!School.Stood(p, b.by, you.y, out at, out yaw, out thing, out within)) { Gone(b); continue; } } // the house has been left, and its room may go
                    if (b.go == null && Time.unscaledTime >= b.tried) { b.tried = Time.unscaledTime + 1.5f; b.stop = p.stop; Set(p, b, you); }
                    if (b.go != null && b.kind == Is.Plot) Grow(b);
                }
            }
            Bed();
        }
        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        static void Set(School.Place p, Bit b, Vector3 you)
        {
            var laid = School.KeptAt(p, b.id); bool made = laid != null && laid.Has("model"); if (made && b.kind != Is.Plot) return; // the kit's own piece stands there, and comes and goes by itself
            Vector3 at; float yaw; bool thing = true, within = false, own = laid != null && laid.Has("at");
            if (own) { if (!School.KeptSpot(p, laid, out at, out yaw)) return; } else if (!School.Stood(p, b.by, you.y, out at, out yaw, out thing, out within)) return;
            b.within = within; var turn = Quaternion.Euler(0, yaw, 0);
            if (b.kind == Is.Plot)
            {
                // In a bed that stands there already the crop is put on its soil; else the bed is made here too, before whoever has it.
                bool there = made || laid != null && laid.Has("bed") && !Hunts.B(laid, "bed"); if (!own && !thing && !Nook(at, turn * Vector3.forward, 1.6f, out at)) return; if (there) at = Top(at, 1.2f);
                b.go = new GameObject("Bed " + b.id); b.go.transform.SetPositionAndRotation(at, turn); if (!there) Shape(b.go, "field bed", FieldBed.Soil);
                var crop = new GameObject("Crop"); b.crop = crop.transform; crop.transform.SetParent(b.go.transform, false); crop.transform.localPosition = Vector3.up * (there ? 0f : FieldBed.High); crop.AddComponent<MeshFilter>(); crop.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; crop.SetActive(false); return;
            }
            if (b.kind == Is.Order)
            {
                // On the maker's bench, or on whatever is before them, or by their feet.
                if (!own) at = Top(thing ? at : at + turn * Vector3.forward * 0.75f, 1.5f); b.go = new GameObject("Ready " + b.id); b.go.transform.SetPositionAndRotation(at, turn * Quaternion.Euler(0, 24f, 0)); Shape(b.go, "kept parcel", Parcel); return;
            }
            if (!own && !Nook(at, turn * (thing ? Vector3.forward : Vector3.right), thing ? 1.1f : 1.5f, out at)) return;
            if (b.look.Length > 0)
            {
                if (b.coming == null) b.coming = Resources.LoadAsync<GameObject>("Monsters/" + b.look); if (!b.coming.isDone) { b.tried = 0f; return; } var body = b.coming.asset as GameObject; b.coming = null;
                if (body != null && body.GetComponent<Beast>() != null)
                {
                    b.go = Instantiate(body, at, turn); b.go.name = "Kept " + b.id; b.beast = b.go.GetComponent<Beast>(); foreach (var c in b.go.GetComponentsInChildren<Collider>()) c.enabled = false; // nobody is stopped by it
                    b.go.transform.localScale *= Mathf.Clamp(b.on / Mathf.Max(0.05f, b.beast.tall), 0.05f, 1.5f); b.yaw = b.turned = yaw; b.beast.Travel(0f, b.beast.way == Beast.Way.Grazes); Belled(b); return;
                }
                if (without.Add(b.look)) Debug.Log("[Kept] this pack has no body called " + b.look); b.look = "";
            }
            b.go = new GameObject("Kept " + b.id); b.go.transform.SetPositionAndRotation(at, turn); Shape(b.go, "kept straw", Straw);
        }

        /// <summary>A free piece of ground close by, the asked side first: a floor at about that height, dry, and with room over it.</summary>
        static bool Nook(Vector3 from, Vector3 side, float far, out Vector3 at)
        {
            at = from; for (int k = 0; k < 8; k++)
            {
                var p = from + Quaternion.Euler(0, (k % 2 == 0 ? 1 : -1) * ((k + 1) / 2) * 45f, 0) * side * far; RaycastHit h; bool hot;
                if (!Physics.Raycast(p + Vector3.up * 1.1f, Vector3.down, out h, 2.2f, Solid, QueryTriggerInteraction.Ignore) || h.normal.y < 0.8f || Mathf.Abs(h.point.y - from.y) > 0.7f || Waters.Over(h.point, out hot) - h.point.y > 0.03f) continue;
                if (Physics.CheckCapsule(h.point + Vector3.up * 0.45f, h.point + Vector3.up * 0.7f, 0.3f, Solid, QueryTriggerInteraction.Ignore)) continue; at = h.point; return true;
            }
            return false;
        }
        /// <summary>What is uppermost there, up to so high over it: a table's top, or the ground.</summary>
        static Vector3 Top(Vector3 at, float high) { RaycastHit h; return Physics.Raycast(at + Vector3.up * high, Vector3.down, out h, high + 1f, Solid, QueryTriggerInteraction.Ignore) && h.normal.y > 0.8f ? h.point : at; }

        static void Shape(GameObject on, string name, System.Action<HandMesh> how) { on.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get(name, how); on.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; }

        /// <summary>As in the beds of their own fields (Fields.cs).</summary>
        static void Grow(Bit b)
        {
            if (b.look != b.shown) { b.shown = b.look; b.part = -1f; b.crop.gameObject.SetActive(b.look.Length > 0); if (b.look.Length > 0) b.crop.GetComponent<MeshFilter>().sharedMesh = PatchScene.Row(b.look); }
            if (b.look.Length == 0 || b.on == b.part) return; b.part = b.on; float k = Mathf.Lerp(0.16f, 1f, b.on); b.crop.localScale = new Vector3(0.7f + 0.3f * k, k, 0.7f + 0.3f * k);
        }

        /// <summary>It looks round at whoever comes: from close by when they are strangers, from across the yard when it knows them well.</summary>
        static void Look(Bit b)
        {
            var school = School.Here; if (school == null || school.keeper.rig == null || !b.beast.Seen) return; var d = school.keeper.rig.walker.transform.position - b.go.transform.position; float far = 3f + b.stage * 1.6f; bool looks = d.x * d.x + d.z * d.z < far * far && d.x * d.x + d.z * d.z > 0.2f;
            b.turned = Mathf.MoveTowardsAngle(b.turned, looks ? Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg : b.yaw, (50f + b.stage * 20f) * Time.deltaTime); b.go.transform.rotation = Quaternion.Euler(0, b.turned, 0);
        }

        // ------------------------------------------------------------ the plain shapes

        /// <summary>Something wrapped in cloth and tied, with a tag on the knot.</summary>
        static void Parcel(HandMesh h)
        {
            Color cloth = HandMesh.Ink("#8c6f4c"), cord = HandMesh.Ink("#4a3626"), tag = HandMesh.Ink("#d9cba6"); h.Box(new Vector3(0, 0.1f, 0), new Vector3(0.44f, 0.2f, 0.3f), cloth, Quaternion.identity, 0.94f, 0.92f);
            h.Box(new Vector3(0, 0.102f, 0), new Vector3(0.022f, 0.206f, 0.308f), cord).Box(new Vector3(0, 0.102f, 0), new Vector3(0.448f, 0.206f, 0.022f), cord).Lump(new Vector3(0, 0.215f, 0), new Vector3(0.06f, 0.04f, 0.05f), cord, 3); h.Box(new Vector3(0.1f, 0.209f, 0.06f), new Vector3(0.09f, 0.006f, 0.05f), tag, Quaternion.Euler(0, 24f, 0));
        }
        /// <summary>A flattened heap of straw, and a bowl before it.</summary>
        static void Straw(HandMesh h)
        {
            Color straw = HandMesh.Ink("#b99a5b"), pale = HandMesh.Ink("#cdb277"), clay = HandMesh.Ink("#7a5a44"); h.Mound(Vector3.zero, 0.55f, 0.13f, straw, 16, 4);
            for (int i = 0; i < 22; i++) { float a = i * 2.399f, r = 0.12f + 0.4f * (i % 7) / 6f; var at = new Vector3(Mathf.Cos(a) * r, 0.13f * (1f - r), Mathf.Sin(a) * r); h.Rod(at, at + new Vector3(Mathf.Cos(a * 1.7f) * 0.2f, 0.03f, Mathf.Sin(a * 1.7f) * 0.2f), 0.006f, 0.004f, pale, pale, 4); }
            h.Turned(new Vector3(0.1f, 0f, 0.78f), clay, 12, new Vector2(0.06f, 0f), new Vector2(0.12f, 0.07f), new Vector2(0.105f, 0.07f), new Vector2(0.05f, 0.02f), new Vector2(0f, 0.02f));
        }

        // ------------------------------------------------------------ the room they have paid for

        string inn = "", town = ""; int room, of; readonly Dictionary<Doorway, Vector2> open = new Dictionary<Doorway, Vector2>(); GameObject lantern; Doorway lit; float asked; static readonly List<Doorway> gone = new List<Doorway>();

        /// <summary>"land:place" is the inn of a new place, "land:room.town.inn" that of a town: every inn of a town is one inn to the engine, so each of them keeps the bed.</summary>
        void Stay(JsonValue v)
        {
            string now = v != null && v.IsObject ? Hunts.S(v, "place") : ""; if (now.Length > 0) { room = (int)Hunts.F(v, "room"); of = Mathf.Max(1, (int)Hunts.F(v, "of")); }
            if (now == inn) return; Shut(); inn = now; town = ""; asked = 0f; int a = inn.IndexOf(":room.", System.StringComparison.Ordinal); if (a >= 0) { a += 6; int b = inn.IndexOf('.', a); town = b > a ? inn.Substring(a, b - a) : ""; }
        }
        void Shut() { foreach (var d in open) if (d.Key != null) { d.Key.from = d.Value.x; d.Key.until = d.Value.y; } open.Clear(); if (lantern != null) Destroy(lantern); lantern = null; lit = null; }

        /// <summary>Whether a house is the inn they have a room in.</summary>
        bool Theirs(Vector3 house, Doorway.Kind kind)
        {
            if (inn.Length == 0) return false; if (town.Length > 0) return kind == Doorway.Kind.Inn && TownOf(house) == town;
            var p = School.Named(inn); if (p == null || Flat(p.middle, house) > p.wide + 30f) return false; if (kind == Doorway.Kind.Inn) return true; foreach (var r in p.rooms) if (Flat(r.at, house) < 7f) return kind == Doorway.Kind.Home; return false;
        }

        /// <summary>Which bed of a house is theirs, of so many, or -1. Of an inn's rooms each has a bed of its own as far as there are beds.</summary>
        internal static int BedIn(Vector3 house, Doorway.Kind kind, int beds)
        {
            var h = here; if (h == null || beds == 0 || !h.Theirs(house, kind)) return -1; return h.of < 2 ? beds - 1 : Mathf.Clamp(Mathf.RoundToInt((float)h.room / (h.of - 1) * (beds - 1)), 0, beds - 1);
        }

        /// <summary>The door opens to them at any hour, and a lantern stands by the bed while they are in the house. The hours are given back when the day is over.</summary>
        void Bed()
        {
            if (inn.Length == 0 || Time.unscaledTime < asked) return; asked = Time.unscaledTime + 1.5f; gone.Clear(); foreach (var d in open.Keys) if (d == null) gone.Add(d); foreach (var d in gone) open.Remove(d);
            foreach (var d in Doorway.All)
            {
                if (d == null || open.ContainsKey(d) || !Theirs(d.transform.position, d.kind)) continue; open[d] = new Vector2(d.from, d.until); d.from = d.until = 0f; // open all day and night
            }
            if (lit != null && lit.Occupied) return; if (lantern != null) { Destroy(lantern); lantern = null; } lit = null;
            foreach (var d in open.Keys)
            {
                if (d == null || !d.Occupied || d.Plan == null) continue; int n = 0; foreach (var q in d.Plan.places) if (q.act == "sleep") n++; int k = BedIn(d.transform.position, d.kind, n); if (k < 0) return;
                foreach (var q in d.Plan.places) if (q.act == "sleep" && k-- == 0)
                    {
                        // On the floor where one gets into it: at the end of the way to it, or at its side.
                        var at = d.transform.TransformPoint(q.way != null && q.way.Length > 0 ? q.way[q.way.Length - 1] : q.at + q.facing * 0.4f); RaycastHit f; if (Physics.Raycast(at + Vector3.up * 0.8f, Vector3.down, out f, 2f, Solid, QueryTriggerInteraction.Ignore)) at = f.point;
                        lantern = new GameObject("Their room"); lantern.transform.position = at; Shape(lantern, "changed light", Errand.Lantern); var b = new MaterialPropertyBlock(); b.SetColor(HandMesh.Glow, Paper.Gold * 1.6f); lantern.GetComponent<MeshRenderer>().SetPropertyBlock(b);
                        var l = new GameObject("Light").AddComponent<Light>(); l.transform.SetParent(lantern.transform, false); l.transform.localPosition = Vector3.up * 0.35f; l.type = LightType.Point; l.range = 5f; l.intensity = 1.6f; l.color = new Color(1f, 0.76f, 0.46f); l.shadows = LightShadows.None; lit = d; return;
                    }
            }
        }

        static string TownOf(Vector3 at)
        {
            var k = School.Here != null ? School.Here.keeper : null; string near = null, land = TileStreamer.HereId; float most = float.MaxValue; if (k == null || k.places == null) return null;
            foreach (var p in k.places) { if (p.region != land) continue; bool main = p.id == SaveKeeper.Arrival; if (!main && !p.id.StartsWith("town:", System.StringComparison.Ordinal)) continue; float d = Flat(p.centre, at); if (d < most) { most = d; near = main ? land : p.id.Substring(5); } } // as RoomThings names a town to the engine
            return near;
        }
    }
}
