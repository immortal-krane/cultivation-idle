// The way into a cave or a mine, and the cavern it leads to (docs/STEAM-BUILDING-KITS.md, "Underground"). The ground has
// no holes, so a cavern lies far below its mouth: walk into the dark at the back and you are there behind a short fade,
// walk out into the daylight and you are outside again. The cavern comes in as you near the mouth and goes when you are
// well away, as a building's room does (Doorway.cs).
//
// A save made down there is made at the mouth: the rock may not be in yet when the game opens.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Underground : MonoBehaviour
    {
        /// <summary>Every mouth of the tiles that are in.</summary>
        public static readonly List<Underground> All = new List<Underground>();
        /// <summary>The one the cultivator is down in, or null.</summary>
        public static Underground Now { get; private set; }

        public string title;
        /// <summary>The cavern's prefab, under a Resources folder.</summary>
        public string room;
        /// <summary>What takes you in, in the mouth's own frame.</summary>
        public Bounds entry;
        /// <summary>Where you come out, in the mouth's own frame: facing +z.</summary>
        public Vector3 outside;
        /// <summary>The cavern's place, in the mouth's own frame: straight below.</summary>
        public Vector3 below;
        public int seed;
        /// <summary>The new place this is the inside of ("<land>:<place>"), or "": a mine or a cave like any other.</summary>
        public string place = "";
        /// <summary>There is no hole to be seen at this way in: two sloping doors are made over it, as over a cellar.</summary>
        public bool hatch;
        /// <summary>Those of a place without a house are a stair between stones, with no doors to it.</summary>
        public bool stone;
        /// <summary>There is no way in until this, which comes by what the player did (Changed.cs), is there.</summary>
        public string when = "";
        /// <summary>Another way into what has one already: nobody is sent to it.</summary>
        public bool second;
        /// <summary>This is the cavern's second mouth: one comes in at that point of it ("mouth2"). "" for the first. Each mouth has the whole cavern below it, and out at the other end one comes out at the other mouth.</summary>
        public string into = "";
        /// <summary>What hangs over the way in until it has been found (SecretFind.cs takes it away); or nothing.</summary>
        public GameObject closed;

        /// <summary>Besides that, when it lets one in; or nothing: at any hour. Out one comes always (Lairs.cs).</summary>
        public System.Func<bool> open;

        const float Reach = 45f, Fade = 0.35f, Sight = 90f;
        ResourceRequest coming;
        RoomPlan plan;
        Household people;
        RoomPlan.Place arrive, leave; int back = -1; // where its second mouth is, or -1
        bool beside; // something stands beside the door, past the line at which one leaves: then only the door itself lets one out
        const float DoorHalf = 1.2f;
        float next, sight;
        bool moving, fitted;
        static Rig rig;
        Crowd crowd; // of its own land: two can be there at once at a border

        public bool Loaded { get { return plan != null; } }
        public RoomPlan Plan { get { return plan; } }
        /// <summary>The cavern's own frame.</summary>
        /// <summary>The cavern that came, by its own name: `cavernMine`, `cavern_kunlun`.</summary>
        public string Room { get { return came; } }
        public Transform Frame { get { return plan != null ? plan.transform : transform; } }
        /// <summary>Where a save made down there stands: before the mouth.</summary>
        public Vector3 Mouth { get { return transform.TransformPoint(outside); } }
        public float MouthFacing { get { return transform.eulerAngles.y; } }

        void OnEnable() { All.Add(this); if (hatch) Hatch(); if (name == "mineMouth") Board(); }

        /// <summary>The name of a mine on the board over its mouth, where it has one: "the Foothills mine" is, "the pale-clay pits" is not (Core/BoardNames.cs). The kit's own mouth only (country.py, mine): the lands' own have no board.</summary>
        void Board()
        {
            string says = BoardNames.Place(title); if (says == null || transform.Find("Boards") != null) return; Vector3 s = transform.lossyScale; if (s.x == 0f || s.y == 0f || s.z == 0f) return;
            var go = new GameObject("Boards"); go.transform.SetParent(transform, false); go.transform.localScale = new Vector3(1f / s.x, 1f / s.y, 1f / s.z); // Boards.cs measures in the world's own metres
            go.AddComponent<Boards>().all = new[] { new Boards.One { text = says, at = transform.TransformPoint(new Vector3(0f, 2.93f, 1.97f)), face = transform.forward, up = transform.up, wide = 1.5f * Mathf.Abs(s.x), high = 0.42f * Mathf.Abs(s.y) } };
        }

        void Hatch()
        {
            hatch = false; var go = new GameObject("Cellar doors"); go.transform.SetParent(transform, false); go.transform.localPosition = new Vector3(0f, 0f, entry.center.z - 0.55f);
            go.AddComponent<MeshFilter>().sharedMesh = stone ? HandMesh.Get("cellar stair", Stones) : HandMesh.Get("cellar doors", Leaves); go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint;
        }

        /// <summary>A cellar's mouth: earth banked against a sloping frame of old timbers, its two leaves lying open on the bank, and steps that go down into the dark between them. It opens along +Z.</summary>
        static void Leaves(HandMesh h)
        {
            Color earth = HandMesh.Ink("#5c5243"), wood = HandMesh.Ink("#574c3e"), pale = HandMesh.Ink("#6d604e"), step = HandMesh.Ink("#77705f"), dark = HandMesh.Ink("#0e0c0b"), iron = HandMesh.Ink("#34322f"); var lie = Quaternion.Euler(24f, 0f, 0f);
            h.Lump(new Vector3(0f, 0.12f, -1.12f), new Vector3(3.5f, 1.75f, 0.95f), earth, 17);
            foreach (int s in new[] { -1, 1 })
            {
                h.Lump(new Vector3(s * 1.5f, 0f, -0.45f), new Vector3(1.5f, 1.15f, 1.9f), earth, 20 + s).Lump(new Vector3(s * 1.4f, 0f, 0.55f), new Vector3(1.1f, 0.5f, 1.3f), earth, 30 + s); // the bank
                h.Box(new Vector3(s * 0.96f, 0.46f, 0f), new Vector3(0.16f, 0.2f, 1.86f), pale, lie).Box(new Vector3(s * 0.96f, 0.4f, -0.8f), new Vector3(0.16f, 0.95f, 0.16f), wood); // the frame
                var turn = Quaternion.Euler(20f, 0f, 0f) * Quaternion.Euler(0f, 0f, -s * 14f); var mid = new Vector3(s * 1.56f, 0.62f, -0.12f); // a leaf, of four boards and two ledges
                for (int k = 0; k < 4; k++) h.Box(mid + turn * new Vector3((k - 1.5f) * 0.25f, 0f, 0.02f * (k % 2)), new Vector3(0.235f, 0.05f, 1.66f), k % 2 == 0 ? wood : pale, turn);
                foreach (float z in new[] { -0.52f, 0.52f }) h.Box(mid + turn * new Vector3(0f, 0.045f, z), new Vector3(0.94f, 0.05f, 0.13f), wood, turn);
                h.Box(mid + turn * new Vector3(s * 0.33f, 0.06f, 0f), new Vector3(0.05f, 0.05f, 0.26f), iron, turn);
            }
            h.Box(new Vector3(0f, 0.42f, -0.9f), new Vector3(2f, 0.84f, 0.08f), wood).Box(new Vector3(0f, 0.9f, -0.84f), new Vector3(2.2f, 0.17f, 0.2f), pale).Box(new Vector3(0f, 0.05f, 0.86f), new Vector3(1.9f, 0.16f, 0.26f), step);
            h.Quad(new Vector3(-0.9f, 0.76f, -0.8f), new Vector3(-0.9f, 0.06f, 0.82f), new Vector3(0.9f, 0.06f, 0.82f), new Vector3(0.9f, 0.76f, -0.8f), dark).Quad(new Vector3(0.9f, 0.76f, -0.8f), new Vector3(0.9f, 0.06f, 0.82f), new Vector3(-0.9f, 0.06f, 0.82f), new Vector3(-0.9f, 0.76f, -0.8f), dark);
            for (int k = 0; k < 5; k++) { float z = 0.6f - 0.27f * k; h.Box(new Vector3(0f, 0.07f + (0.82f - z) * 0.432f, z), new Vector3(1.72f - 0.17f * k, 0.02f, 0.13f - 0.014f * k), Color.Lerp(step, dark, 0.15f + 0.19f * k), lie); } // each step lies deeper and darker
        }
        static void Stones(HandMesh h) { Frame_(h, HandMesh.Ink("#77756d")); }
        static void Frame_(HandMesh h, Color wood)
        {
            Color dark = HandMesh.Ink("#0e0c0b");
            h.Box(new Vector3(-0.95f, 0.33f, 0f), new Vector3(0.12f, 0.66f, 1.7f), wood, Quaternion.identity).Box(new Vector3(0.95f, 0.33f, 0f), new Vector3(0.12f, 0.66f, 1.7f), wood, Quaternion.identity).Box(new Vector3(0f, 0.42f, -0.84f), new Vector3(2f, 0.84f, 0.1f), wood);
            h.Quad(new Vector3(-0.9f, 0.62f, -0.8f), new Vector3(-0.9f, 0.06f, 0.82f), new Vector3(0.9f, 0.06f, 0.82f), new Vector3(0.9f, 0.62f, -0.8f), dark).Quad(new Vector3(0.9f, 0.62f, -0.8f), new Vector3(0.9f, 0.06f, 0.82f), new Vector3(-0.9f, 0.06f, 0.82f), new Vector3(-0.9f, 0.62f, -0.8f), dark);
        }
        void OnDisable()
        {
            All.Remove(this); if (people != null) people.Gone();
            if (Now == this) { Now = null; Light(false); }
        }

        void Update()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            if (crowd == null) { var l = Land.At(transform.position); if (l != null) crowd = l.crowd; }
            if (coming != null && coming.isDone) Arrive();
            if (plan != null && Now == this) { if (people != null) people.Tick(true, true); Lamps(); }
            if (moving || Time.time < next) return;
            next = Time.time + 0.1f;
            var you = rig.walker.transform.position;
            if (Mine && plan == null && coming == null && Vector3.Distance(you, transform.position) < Reach) coming = Resources.LoadAsync<GameObject>(Wanted); // a mine of the land's own first
            if (Now == this)
            {
                // Carried off by something else (a check, a later way to travel): no longer down here.
                if (you.y > plan.transform.position.y + 40f) { Now = null; Light(false); return; }
                var here = InFrame(plan.transform, you);
                if (AtBack(here)) { StartCoroutine(Go(false, into.Length == 0)); return; }
                if (here.z > leave.at.z && (!beside || Mathf.Abs(here.x - leave.at.x) < DoorHalf) && (back < 0 || (here - leave.at).sqrMagnitude < (here - plan.places[back].at).sqrMagnitude)) StartCoroutine(Go(false, into.Length > 0));
                return;
            }
            float far = Vector3.Distance(you, transform.position); if (!fitted && far < 14f) fitted = MouthGround.Fit(this);
            if (plan == null && coming == null && far < Reach) coming = Resources.LoadAsync<GameObject>(room);
            else if (plan != null && far > Reach + 20f) { if (people != null) people.Gone(); people = null; Destroy(plan.gameObject); plan = null; }
            if (plan != null && Now == null && !rig.Holding && rig.walker.riding == null && !rig.walker.Flying && entry.Contains(InFrame(transform, you)) && (open == null || open()) && !Hunts.Pinned() && (closed == null || !closed.activeSelf) && (when.Length == 0 || School.Shows(place, when) > 0)) StartCoroutine(Go(true));
        }

        /// <summary>Gone out into the dark behind the second mouth's point, which looks in.</summary>
        bool AtBack(Vector3 here)
        {
            if (back < 0) return false; var m = plan.places[back]; var way = new Vector3(m.facing.x, 0f, m.facing.z).normalized; var d = here - m.at; float on = Vector3.Dot(d, way);
            return on < -2.8f && on > -7f && Mathf.Abs(Vector3.Dot(d, Vector3.Cross(Vector3.up, way))) < 2.6f && Mathf.Abs(d.y - 0.5f) < 2.5f;
        }

        /// <summary>The other mouth of the same cavern, if its ground is in; else one comes out where one went in.</summary>
        Underground Other()
        {
            Underground best = null; float least = 900f; foreach (var u in All) { if (u == this || u.room != room || (u.into.Length > 0) == (into.Length > 0)) continue; float d = Vector3.Distance(u.transform.position, transform.position); if (d < least) { least = d; best = u; } } return best;
        }

        static Vector3 InFrame(Transform t, Vector3 at) { return t.InverseTransformPoint(at + Vector3.up * 0.5f); }

        /// <summary>How long the cavern took to be set up, in milliseconds: all in one frame, as one walks up to its mouth.</summary>
        public float Took { get; private set; }

        void Arrive()
        {
            float began = Time.realtimeSinceStartup;
            var prefab = coming.asset as GameObject; coming = null;
            if (prefab == null && !common) { common = true; coming = Resources.LoadAsync<GameObject>(room); return; }
            if (prefab == null) { Debug.LogError("[Underground] no cavern " + room); enabled = false; return; }
            var go = Instantiate(prefab, transform, false); go.name = "Cavern"; go.transform.localPosition = below;
            plan = go.GetComponent<RoomPlan>(); plan.Solidify(); CaveLamps.Dress(plan, prefab.name); ores = ""; if (Mine) Ores(prefab.name); CaveWater.Dress(plan); plan.Show(false, false); came = prefab.name; dressed = false; if (Mine) Dress();
            foreach (var p in plan.places) { if (p.act == "arrive") arrive = p; else if (p.act == "leave") leave = p; }
            back = plan.Named("mouth2"); if (back >= 0 && into.Length > 0) arrive = plan.places[back];
            beside = false; foreach (var p in plan.places) if (p.at.z > leave.at.z + 0.05f && Mathf.Abs(p.at.x - leave.at.x) >= DoorHalf) beside = true;
            bool court = room.EndsWith("cavernCourt"); // the buried court has a guardian and a copyist, not miners
            if (crowd != null && System.Array.Exists(plan.places, p => court ? !string.IsNullOrEmpty(p.look) : p.look == "miner")) people = new Household(new Household.House { frame = go.transform, use = court ? "court" : "cavern", seed = seed, from = 6f, until = 20f }, plan, crowd);
            Took = (Time.realtimeSinceStartup - began) * 1000f;
        }

        // ------------------------------------------------------------ a mine of each land's own

        /// <summary>One of the mines the lands share a shape for (Kilnrow's, once it asks for its own by name, is not).</summary>
        public bool Mine { get { return room != null && room.EndsWith("/cavernMine"); } }
        string LandId { get { var l = Land.At(transform.position); return l != null ? l.id : ""; } }
        /// <summary>A land's mine is `cavern_<land>` where one has been made (caves.py); until then, and in the Foothills, the one they share.</summary>
        string Wanted { get { return !common && Mine && LandId != "" && LandId != "azureFoothills" ? "Rooms/cavern_" + LandId : room; } }
        /// <summary>Which cavern came, for the checks.</summary>
        public string Came { get { return came + (dressed ? " in the rock of " + rock + ", which breaks in " + CutOf(rock) : "") + (ores != "" ? ", with " + ores : ""); } }
        string came = "", rock = ""; bool dressed;
        bool common; // no cavern of its land's own was found: the one every land shares
        /// <summary>For the checks: the land whose rock it is in; nothing where it keeps the rock it was made in.</summary>
        public string RockOf { get { return dressed ? rock : ""; } }

        struct Rock { public string wall, floor, lamp; public float damp, moss; public Rock(string wall, string floor, string lamp, float damp, float moss) { this.wall = wall; this.floor = floor; this.lamp = lamp; this.damp = damp; this.moss = moss; } }
        static Color Hex(string hex) { Color c; return ColorUtility.TryParseHtmlString(hex, out c) ? c : Color.grey; }
        /// <summary>A mine in its land's own rock, whether the shared one or `cavern_<land>`: all its rock takes the one wall colour, all its floor the other. Wall, floor, lamplight, how wet it is and how mossy.</summary>
        static readonly Dictionary<string, Rock> rocks = new Dictionary<string, Rock>
        {
            { "emberWastes", new Rock("#5a4038", "#3f322d", "#ff9e5c", 0.1f, 0f) }, { "redDust", new Rock("#8a4430", "#6b3a28", "#ffcc8c", 0.1f, 0f) },
            { "mirageSands", new Rock("#b08d56", "#a58450", "#ffd68c", 0f, 0f) }, { "kunlun", new Rock("#958d7a", "#74695a", "#ffcc8c", 0.3f, 0.2f) },
            { "frostpeak", new Rock("#8ba0ae", "#808f9a", "#f0ecff", 1f, 0f) }, { "cloudpiercer", new Rock("#83859a", "#5d5c66", "#ffe6c8", 0.5f, 0.1f) },
            { "soulValley", new Rock("#5c7567", "#4a5246", "#ffd9a0", 0.8f, 0.8f) }, { "leviathanCoast", new Rock("#526469", "#5c5b50", "#ffd9a0", 1f, 0.9f) },
            { "fallenBattlefield", new Rock("#57504e", "#4a4139", "#ffbf80", 0.2f, 0f) }
        };

        /// <summary>How a land's rock breaks (Cave.shader, _Cut): in beds, one over another; in tall columns; or in thin sharp slabs. The others, and the Foothills, keep the broken blocks they were made in. -onecut: all of them do.</summary>
        static readonly Dictionary<string, Vector4> cuts = new Dictionary<string, Vector4>
        {
            { "redDust", new Vector4(0.36f, 1.1f, 0.36f, 0.42f) }, { "mirageSands", new Vector4(0.30f, 0.9f, 0.30f, 0.5f) }, { "kunlun", new Vector4(0.42f, 1.3f, 0.42f, 0.3f) },
            { "emberWastes", new Vector4(1.05f, 0.15f, 1.05f, 0f) }, { "leviathanCoast", new Vector4(0.85f, 0.18f, 0.85f, 0f) },
            { "cloudpiercer", new Vector4(1.25f, 0.42f, 0.4f, 0f) }, { "soulValley", new Vector4(0.45f, 1.7f, 0.45f, 0.22f) }
        };
        static readonly int CutId = Shader.PropertyToID("_Cut"); static readonly Vector4 Blocks = new Vector4(0.62f, 0.45f, 0.62f, 0f);
        /// <summary>For the checks: how the rock of a land's mine breaks.</summary>
        public static string CutOf(string land) { Vector4 c; return Route.Flag("-onecut") || !cuts.TryGetValue(land, out c) ? "blocks" : c.w > 0f ? "beds" : c.y < 0.3f ? "columns" : "slabs"; }

        string ores = "";
        /// <summary>For the checks: a mine whose seams should have become its land's own ore, and did not.</summary>
        public bool OreAmiss { get { return Mine && plan != null && ores == "" && MineOre.Asked(plan, LandId); } }

        /// <summary>The ore of one of its seams, as the engine calls the work; null for what is no ore, and in a cave that is no land's mine.</summary>
        public string Ore(RoomPlan.Place p) { return Mine ? MineOre.At(LandId, p) : null; }

        /// <summary>For the checks: its water mirrors the day's sky (CaveWater.cs).</summary>
        public bool WaterAmiss { get { return plan != null && CaveWater.Amiss(plan); } }

        /// <summary>The seams, in the ore of the land (MineOre.cs), set off from its rock.</summary>
        void Ores(string cavern)
        {
            Rock look; bool own = rocks.TryGetValue(LandId, out look);
            ores = MineOre.Dress(plan, LandId, cavern, Hex(own ? look.wall : "#66675f"), Hex(own ? look.lamp : "#ffcc8c"));
        }

        void Dress()
        {
            rock = LandId; Rock look; if (!rocks.TryGetValue(rock, out look)) return; Vector4 cut; if (Route.Flag("-onecut") || !cuts.TryGetValue(rock, out cut)) cut = Blocks; Color wall = Hex(look.wall), floor = Hex(look.floor), lamp = Hex(look.lamp); var block = new MaterialPropertyBlock();
            foreach (var r in plan.GetComponentsInChildren<Renderer>(true))
            {
                var own = r.sharedMaterials;
                for (int i = 0; i < own.Length; i++)
                {
                    if (own[i] == null || !own[i].HasProperty("_Damp") || !own[i].HasProperty("_Moss") || !own[i].HasProperty("_Floor")) continue; // only cave rock (Cave.shader)
                    block.Clear(); block.SetColor("_BaseColor", own[i].GetFloat("_Floor") > 0.5f ? floor : wall); block.SetFloat("_Damp", look.damp); block.SetFloat("_Moss", look.moss); block.SetVector(CutId, cut); r.SetPropertyBlock(block, i); dressed = true;
                }
            }
            foreach (var l in plan.lamps) l.color = lamp;
        }

        /// <summary>Into the dark, or out of it.</summary>
        IEnumerator Go(bool down, bool over = false)
        {
            moving = true; Hunts.LetGo(); var w = rig.walker; bool held = w.frozen; w.frozen = true;
            yield return Curtain.Draw(1f, Fade);
            if (plan != null)
            {
                Now = down ? this : null;
                plan.Show(down, down); Light(down);
                if (down) { var f = plan.transform.TransformDirection(arrive.facing); Put(plan.transform.TransformPoint(arrive.at), Quaternion.LookRotation(f).eulerAngles.y); }
                else { var far = over ? Other() : null; if (far == null) far = this; Put(far.Mouth, far.MouthFacing); if (people != null) people.Tick(false, false); }
            }
            yield return null; yield return null; // the camera has come round behind them
            w.frozen = held;
            yield return Curtain.Draw(0f, Fade);
            moving = false;
        }

        /// <summary>They are carried out of it to somewhere else, behind a dark screen: no longer down here, whatever height they come to (Hunts.Off).</summary>
        public void Left() { if (Now != this) return; Now = null; Light(false); if (plan != null) plan.Show(false, false); if (people != null) people.Tick(false, false); }

        /// <summary>On the way in or out, behind the fade.</summary>
        public bool Moving { get { return moving; } }
        /// <summary>In, or out again, without walking there (the way home, AbodeHome.cs, which first asks whether they may). False when it cannot be now.</summary>
        public bool Pass(bool down) { if (plan == null || moving || (down ? Now != null : Now != this)) return false; StartCoroutine(Go(down)); return true; }

        void Put(Vector3 at, float facing)
        {
            RaycastHit h; if (Physics.Raycast(at + Vector3.up * 1.2f, Vector3.down, out h, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = h.point;
            rig.walker.Teleport(at + Vector3.up * 0.06f, facing); if (rig.follow != null) rig.follow.yaw = facing;
        }

        /// <summary>No sun and no far view down there.</summary>
        void Light(bool down)
        {
            var sky = DayClock.Now != null ? DayClock.Now.light : null; if (sky != null) sky.deep = down ? 1f : 0f;
            var eye = Camera.main; if (eye == null) return;
            if (down) { sight = eye.farClipPlane; eye.farClipPlane = Sight; } else if (sight > 0f) { eye.farClipPlane = sight; sight = 0f; }
        }

        /// <summary>Only the lamps one can see by are lit.</summary>
        void Lamps()
        {
            plan.Shine(DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f, true);
            var eye = rig.walker.transform.position; foreach (var l in plan.lamps) l.enabled = (l.transform.position - eye).sqrMagnitude < 34f * 34f;
        }
    }
}
