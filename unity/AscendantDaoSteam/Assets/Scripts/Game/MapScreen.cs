// The map of the Mortal World, and going somewhere by it.
//
// The sheet itself (land, water, roads) is one picture worked out by a shader from three small textures; over it lie the marks
// and names MapPlan.cs finds room for. Closed, it holds nothing but a key to wait for. Open, the world behind is not drawn,
// and the map is laid out again only when the view has moved.
//
// What may be travelled to is the website's rule, asked of its engine (src/steam/travel.ts): the array and the road, with its
// prices and locks. Within the land they stand in, and the land their save counts them in, a place they have found can be gone
// back to freely. Nothing here knows a rule of the game.
//
// What a place offers, who is there and what they have begun is the engine's word too (src/steam/mapWords.ts), told of every place
// and shown only of those they know (MapScreen.Marks.cs). The filters hide what does not match, and let the rest be seen from one
// depth further out: they never show a place that is not known. Which are on is remembered.
using System;
using System.Collections;
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.InputSystem;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    [DefaultExecutionOrder(-40)] // after Rig, before the menus look at the same keys
    public sealed partial class MapScreen : MonoBehaviour
    {
        const float Nearest = 0.35f, Open0 = 4.2f, Fade = 0.5f;

        public SaveKeeper keeper;
        public Compass compass;
        /// <summary>On the way somewhere behind the curtain.</summary>
        public static bool Carried { get; private set; }

        Rig rig; Hud hud;
        InputActionMap keys; InputAction pan, zoom, wheel, next, before, me, go, second, mark, press;

        // Only while it is open.
        ResourceRequest coming; MapSheet sheet; Material paint; RectTransform root; CanvasGroup group; Transform layer;
        readonly MapPlan plan = new MapPlan(); readonly Dictionary<MapMark, View> views = new Dictionary<MapMark, View>(); Text[] names, unders;
        RectTransform arrow, middle, round, headPaper, footPaper; Text heading, foot; Camera eye; int eyeMask; bool blind;
        float want = Open0, aimX, aimY, glideE, glideN, shownAt, nextYou, cardAt; bool gliding, dirty, byKeys, dragging, pads; float dragged; Vector2 dragFrom;
        MapMark chosen; int land = -1; Transform card; string cardSays; Action first, other, third; float nextAsk;
        MapMark[] order; int step = -1; string here, counts, roadTo; float youE, youN, youTurn; int realm;
        // What the engine says of the places, and the filters. Without it (an engine packed before) there are neither.
        JsonValue told; readonly Dictionary<string, JsonValue> marksTold = new Dictionary<string, JsonValue>(), landsTold = new Dictionary<string, JsonValue>(); int tellings;
        InputAction[] filterKeys; UnityEngine.UI.Button[] filterButtons; readonly bool[] filters = new bool[Filters.Length]; MapMark[] drawn, reached, reached0;
        // For the whole visit.
        float kept = Open0, siftWide, siftTall; string lastHere; float nextWatch; bool busy;

        /// <summary>What is drawn of one mark: itself and its name, and beside it, where there is need, the bar of a shut place, a lamp for a day, the sign of the thing in hand, higher or lower, and how many it stands for.</summary>
        sealed class View { public Image sign, bar, lamp, lead, high, disc; public Text name, number; }

        /// <summary>Where they stand, as the map sees it: underground, the mouth they went in by.</summary>
        public static Vector3 Standing(Rig rig) { return Underground.Now != null ? Underground.Now.Mouth : rig.walker.transform.position; }

        static string S(JsonValue v, string key) { return v?[key]?.AsString() ?? ""; }
        static bool B(JsonValue v, string key) { var x = v?[key]; return x != null && x.Kind == JsonKind.Bool && x.Bool; }

        void Start()
        {
            rig = keeper.rig; Carried = false;
            compass = gameObject.AddComponent<Compass>(); compass.keeper = keeper;
            // The region the save was opened with: if a road ended while they were away, they are carried to its end.
            lastHere = keeper.Session != null && keeper.Session.Data != null ? S(keeper.Session.Data["map"], "regionId") : null; if (lastHere == "") lastHere = null;
            keys = new InputActionMap("Map of the world");
            pan = keys.AddAction("Pan", InputActionType.Value);
            pan.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/w").With("Down", "<Keyboard>/s").With("Left", "<Keyboard>/a").With("Right", "<Keyboard>/d");
            pan.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow").With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            pan.AddBinding("<Gamepad>/leftStick"); pan.AddBinding("<Gamepad>/rightStick");
            zoom = keys.AddAction("Zoom", InputActionType.Value);
            zoom.AddCompositeBinding("1DAxis").With("Positive", "<Keyboard>/equals").With("Negative", "<Keyboard>/minus");
            zoom.AddCompositeBinding("1DAxis").With("Positive", "<Keyboard>/numpadPlus").With("Negative", "<Keyboard>/numpadMinus");
            zoom.AddCompositeBinding("1DAxis").With("Positive", "<Gamepad>/rightTrigger").With("Negative", "<Gamepad>/leftTrigger");
            wheel = keys.AddAction("Wheel", InputActionType.Value, "<Mouse>/scroll/y");
            next = Key("Next", "<Keyboard>/e", "<Gamepad>/rightShoulder"); before = Key("Before", "<Keyboard>/q", "<Gamepad>/leftShoulder");
            me = Key("Me", "<Keyboard>/c", "<Gamepad>/buttonNorth"); go = Key("Go", "<Keyboard>/enter", "<Gamepad>/buttonSouth"); go.AddBinding("<Keyboard>/numpadEnter");
            second = Key("Second", "<Keyboard>/r", "<Gamepad>/buttonWest"); mark = Key("Mark", "<Keyboard>/f", "<Gamepad>/rightStickPress");
            var pads5 = new[] { "dpad/up", "dpad/right", "dpad/down", "dpad/left", "leftStickPress" }; filterKeys = new InputAction[Filters.Length];
            for (int i = 0; i < Filters.Length; i++) filterKeys[i] = Key("Filter " + (i + 1), "<Keyboard>/" + (i + 1), "<Gamepad>/" + pads5[i]);
            press = keys.AddAction("Press", InputActionType.Button, "<Mouse>/leftButton");
        }

        InputAction Key(string name, string key, string pad) { var a = keys.AddAction(name, InputActionType.Button); a.AddBinding(key); a.AddBinding(pad); return a; }

        void OnDestroy() { if (root != null || blind) Shut(); if (keys != null) keys.Dispose(); }

        // ------------------------------------------------------------ open and close

        /// <summary>The map has been opened, drawn yet or not.</summary>
        public bool Up { get { return root != null; } }

        /// <summary>The map is up and drawn.</summary>
        public bool Showing { get { return root != null && sheet != null && !Carried; } }

        /// <summary>Nothing has hold of them: a cave's dark, a boat, a blow being struck.</summary>
        bool Idle { get { return !hud.MenuOpen && !rig.Holding && !Ferry.Sailing && !rig.walker.frozen && !Carried && !busy; } }

        void Update()
        {
            hud = keeper.Hud; if (hud == null || hud.controls == null) return;
            if (root == null)
            {
                if (blind || sheet != null || coming != null) Shut(); // closed by Back, or by something that closes every menu
                Watch();
                if (hud.controls.Map.WasPressedThisFrame() && Idle && rig.walker.enabled) Open();
                return;
            }
            if (!hud.WholeOpen) return; // something lies over it
            if (hud.controls.Map.WasPressedThisFrame()) { hud.Close(); return; }
            if (sheet == null) { Arrived(); return; }
            if (group.alpha < 1f) { group.alpha = Mathf.Clamp01((Time.unscaledTime - shownAt) / 0.12f); if (group.alpha >= 1f) Blind(true); }
            if (busy || Carried) return;
            Steer(); Press(); Look();
            if (dirty) Draw();
        }

        public void Open()
        {
            root = hud.OpenWhole("Map", Back); group = root.GetComponent<CanvasGroup>(); group.alpha = 0f; shownAt = Time.unscaledTime;
            coming = Resources.LoadAsync<MapSheet>(MapSheet.Path); keys.Enable();
        }

        /// <summary>Back closes the card first.</summary>
        bool Back() { if (card == null) return false; Choose(null, -1); return true; }

        /// <summary>The world is not drawn behind a sheet that covers it.</summary>
        void Blind(bool on)
        {
            if (on == blind) return; blind = on;
            if (eye == null) eye = rig.walker.cam != null ? rig.walker.cam.GetComponentInChildren<Camera>() : Camera.main; if (eye == null) return;
            if (on) { eyeMask = eye.cullingMask; eye.cullingMask = 0; } else eye.cullingMask = eyeMask;
        }

        void Shut()
        {
            Blind(false); keys.Disable(); kept = want; root = null; card = null; chosen = null; land = -1; views.Clear(); names = unders = null; order = null; first = other = third = null; cardSays = null; dragging = gliding = false;
            told = null; marksTold.Clear(); landsTold.Clear(); filterButtons = null; drawn = reached = reached0 = null; Forget(); ForgetMarks();
            if (paint != null) { Destroy(paint); paint = null; }
            if (sheet == null && coming != null && coming.isDone) sheet = coming.asset as MapSheet;
            if (sheet != null) { Resources.UnloadAsset(sheet.lines); Resources.UnloadAsset(sheet.ground); Resources.UnloadAsset(sheet.lands); Resources.UnloadAsset(sheet); sheet = null; }
            else if (coming != null && !coming.isDone) return; // let go when it has come
            coming = null;
        }

        void Arrived()
        {
            if (coming == null || !coming.isDone) return;
            sheet = coming.asset as MapSheet; coming = null;
            if (sheet == null) { Debug.LogWarning("[Map] there is no map in this build: join the built regions again (BuildWorld)"); hud.Close(); hud.Toast("There is no map in this build."); return; }
            Build();
        }

        void Build()
        {
            paint = new Material(sheet.shader) { hideFlags = HideFlags.HideAndDontSave };
            paint.SetTexture("_Lines", sheet.lines); paint.SetTexture("_Ground", sheet.ground); paint.SetTexture("_Lands", sheet.lands);
            paint.SetVector("_World", new Vector4(sheet.world.x, sheet.world.y, 1f / sheet.world.z, 1f / sheet.world.w));
            Wash(null);
            var pic = Piece("Land", root, null, 0); pic.material = paint; Fill(pic.rectTransform);
            // The marks are many and small: a canvas of their own, so the words of the card are not laid out again with them.
            var l = new GameObject("Marks", typeof(RectTransform), typeof(Canvas)); l.transform.SetParent(root, false); layer = l.transform; Fill((RectTransform)layer);
            round = Piece("Chosen", layer, MapInk.Ring, 44).rectTransform; arrow = Piece("You", layer, MapInk.Arrow, 46).rectTransform;
            middle = Piece("Middle", layer, MapInk.Ring, 26).rectTransform; middle.GetComponent<Image>().color = new Color(1, 1, 1, 0.8f);
            names = new Text[sheet.names.Length]; unders = new Text[sheet.names.Length];
            // The screen's own words lie on paper of their own, over the marks.
            headPaper = Piece("Heading's paper", root, null, 0).rectTransform; footPaper = Piece("Help's paper", root, null, 0).rectTransform;
            foreach (var p in new[] { headPaper, footPaper }) { var i = p.GetComponent<Image>(); Paper.AsWash(i); i.color = new Color(Paper.Sheet.r, Paper.Sheet.g, Paper.Sheet.b, 0.88f); }
            heading = hud.Written(root, 30, Paper.Ink, FontStyle.Bold, TextAnchor.UpperLeft); Corner(heading.rectTransform, new Vector2(0, 1), new Vector2(40, -32));
            foot = hud.Written(root, 18, Paper.Ink, FontStyle.Normal, TextAnchor.LowerLeft); Corner(foot.rectTransform, Vector2.zero, new Vector2(40, 26));
            Recall(); Know(); You(); want = kept; plan.scale = want; plan.east = youE; plan.north = youN; aimX = aimY = 0f; byKeys = pads = Controls.UsingGamepad; Foot(); step = -1; dirty = true;
            if (keeper.Living) { keeper.Engine.AskMapWords(); Learn(); }
        }

        static Image Piece(string name, Transform on, Sprite s, float size)
        {
            var go = new GameObject(name, typeof(RectTransform), typeof(Image)); go.transform.SetParent(on, false); var i = go.GetComponent<Image>(); i.sprite = s; i.raycastTarget = false; i.rectTransform.sizeDelta = Vector2.one * size; return i;
        }
        const float Soft = 44f; // how wide the paper's edge fades: it is full only inside that, so the words begin there
        /// <summary>The paper behind the heading and the help, full as far as their words reach; no name is written under them or under the filters.</summary>
        void Lie()
        {
            float w = hud.Size.x * 0.5f, h = hud.Size.y * 0.5f, hw = heading.preferredWidth, ht = heading.preferredHeight, fw = foot.preferredWidth, ft = foot.preferredHeight;
            Corner(headPaper, new Vector2(0, 1), new Vector2(40f - Soft, -32f + Soft)); headPaper.sizeDelta = new Vector2(hw + Soft * 2f, ht + Soft * 2f);
            Corner(footPaper, Vector2.zero, new Vector2(40f - Soft, 26f - Soft)); footPaper.sizeDelta = new Vector2(fw + Soft * 2f, ft + Soft * 2f);
            plan.KeepNone(); plan.Keep(-w, h - 40f - ht, 54f + hw - w, h); plan.Keep(-w, -h, 54f + fw - w, 34f + ft - h);
            if (filterButtons != null) plan.Keep(-w, -h, siftWide - w, siftTall - h);
            dirty = true;
        }

        /// <summary>A name on the map stands on land, water and roads: a full edge of paper round its letters.</summary>
        static void Edged(Text t) { var o = t.GetComponent<Outline>(); o.effectColor = new Color(Paper.Sheet.r, Paper.Sheet.g, Paper.Sheet.b, 0.9f); o.effectDistance = new Vector2(2f, -2f); }

        static void Fill(RectTransform r) { r.anchorMin = Vector2.zero; r.anchorMax = Vector2.one; r.offsetMin = r.offsetMax = Vector2.zero; }
        static void Corner(RectTransform r, Vector2 at, Vector2 off) { r.anchorMin = r.anchorMax = r.pivot = at; r.anchoredPosition = off; r.sizeDelta = new Vector2(900, 60); }

        // ------------------------------------------------------------ what they know

        /// <summary>The save's own word on where they are and how far up they have come; without an engine, the save as it was opened.</summary>
        void Place()
        {
            here = TileStreamer.HereId; var v = keeper.Living ? keeper.Engine.View : null; var m = v != null ? v["map"] : null;
            if (m != null && m.IsObject) { realm = (int)m["realm"].Number; counts = S(m, "here"); roadTo = S(m, "to"); }
            else { realm = keeper.Session != null && keeper.Session.Hero != null ? (int)keeper.Session.Hero.Realm : 0; counts = here; roadTo = ""; }
        }

        /// <summary>What opens a land, or null when it is open to them.</summary>
        string Lock(string region)
        {
            double req; if (keeper.Shared == null || !keeper.Shared.RealmReq.TryGetValue(region, out req) || realm >= req) return null;
            var all = keeper.Shared.RealmNames; return "Opens at " + (req < all.Count ? all[(int)req] : "a higher realm");
        }

        const float Unseen = 0.6f; readonly float[] faint = new float[16];
        /// <summary>How far each land is faded into the paper: whole where they have been, half gone where they never were, and nearly bare where it is not built.</summary>
        void Wash(HashSet<string> trodden)
        {
            for (int i = 0; i < faint.Length; i++) faint[i] = i >= sheet.names.Length || !sheet.names[i].built ? 1f : trodden == null || trodden.Contains(sheet.names[i].id) ? 0f : Unseen;
            if (paint != null) paint.SetFloatArray("_Faint", faint);
        }
        /// <summary>For the checks: how far that land is faded, or -1 for one that is not on the map.</summary>
        public float Faded(string region) { for (int i = 0; sheet != null && i < sheet.names.Length && i < faint.Length; i++) if (sheet.names[i].id == region) return faint[i]; return -1f; }

        /// <summary>Found: they have stood there. Heard of: every land's town, and the open places of a land they have set foot in.</summary>
        void Know()
        {
            Place(); var trodden = new HashSet<string> { here, counts };
            foreach (var p in keeper.places) if (keeper.Found(p)) trodden.Add(p.region);
            Wash(trodden);
            var list = new List<MapMark>();
            foreach (var m in sheet.marks)
            {
                var p = keeper.Spot(m.region, m.id); bool found = p != null && keeper.Found(p);
                m.state = found ? MarkState.Found : m.secret ? MarkState.Unknown : m.kind == MarkKind.Town || trodden.Contains(m.region) ? MarkState.Heard : MarkState.Unknown;
                m.chosen = m.shown = m.named = false; m.wide = m.title.Length * 10.5f; // until it is written
                if (m.state != MarkState.Unknown && p != null) list.Add(m);
            }
            var at = Standing(rig); float e = -at.x, n = -at.z; reached = list.ToArray(); Array.Sort(reached, (a, b) => Far(a, e, n).CompareTo(Far(b, e, n))); reached0 = order = reached; drawn = sheet.marks;
            foreach (var l in sheet.names) { l.under = l.built ? Lock(l.id) : null; l.wide = l.name.Length * 15.5f; }
        }

        // ------------------------------------------------------------ what the places offer, and the filters

        static string Of(string region, string id) { return region + "|" + id; }
        JsonValue Told(MapMark m) { JsonValue v; return marksTold.TryGetValue(Of(m.region, m.id), out v) ? v : null; }
        JsonValue Told(MapLand l) { JsonValue v; return landsTold.TryGetValue(l.id, out v) ? v : null; }

        /// <summary>The engine's words have come, for the first time or anew.</summary>
        void Learn()
        {
            var now = keeper.Living ? keeper.Engine.MapWords : null; if (now == null || now == told) return;
            told = now; tellings++; marksTold.Clear(); landsTold.Clear(); if (now["marks"] == null || now["lands"] == null) return;
            foreach (var v in now["marks"].Items) marksTold[Of(S(v, "land"), S(v, "id"))] = v;
            foreach (var v in now["lands"].Items) landsTold[S(v, "id")] = v;
            Lay(now["places"], now["guide"]); if (filterButtons == null) Buttons();
            Sift();
        }

        /// <summary>The filters' row above the keys, as they left them. Made again when another device is taken up: each says what to press for it.</summary>
        // In one line at the foot of the sheet, or in two or three where the letters are large or the card is up: never under it, and never off the edge.
        const float FilterEdge = 40f, FilterHigh = 60f; RectTransform filterRows; int filterAcross; float filterWide;
        float FilterRoom { get { return MapRow.Room(hud.Size.x, FilterEdge, card != null, 520f); } }
        int FilterAcross(float room) { return MapRow.Across(room, Filters.Length, pads ? 290f : 236f, 10f); }
        void Buttons()
        {
            if (filterRows != null) { filterRows.gameObject.SetActive(false); Destroy(filterRows.gameObject); }
            filterWide = FilterRoom; filterAcross = FilterAcross(filterWide); int rows = MapRow.Rows(Filters.Length, filterAcross); Transform row = null; float each = Mathf.Min(pads ? 320f : 260f, (filterWide + 10f) / filterAcross);
            filterRows = new GameObject("Filters", typeof(RectTransform)).GetComponent<RectTransform>(); filterRows.SetParent(root, false); Corner(filterRows, Vector2.zero, new Vector2(FilterEdge, 88)); filterRows.sizeDelta = new Vector2(filterWide, rows * FilterHigh);
            filterButtons = new UnityEngine.UI.Button[Filters.Length];
            for (int i = 0; i < Filters.Length; i++)
            {
                if (i % filterAcross == 0) { row = hud.Row(filterRows); int n = Mathf.Min(filterAcross, Filters.Length - i); Corner((RectTransform)row, Vector2.zero, new Vector2(0f, (rows - 1 - i / filterAcross) * FilterHigh)); ((RectTransform)row).sizeDelta = new Vector2(each * n - 10f, 54); }
                int which = i; filterButtons[i] = hud.Button(row, hud.controls.Label(filterKeys[i]) + "   " + Filters[i].says, () => { byKeys = false; Toggle(which); });
                Hud.Chosen(filterButtons[i], filters[i]);
            }
            siftWide = FilterEdge + each * filterAcross; siftTall = 88f + rows * FilterHigh; Lie();
        }

        void Toggle(int i)
        {
            if (busy || Carried || filterButtons == null) return;
            filters[i] = !filters[i]; Remember(); Hud.Chosen(filterButtons[i], filters[i]); step = -1; Sift();
            if (filters[i] && order.Length == 0) hud.Toast("No place you know of matches.");
        }

        bool Filtering { get { return Array.IndexOf(filters, true) >= 0; } }

        /// <summary>The mark they have put on the compass is unfinished business of its own.</summary>
        bool Goal(MapMark m) { return compass.Goal != null && compass.Goal.id == m.id && compass.Goal.region == m.region; }

        bool Matches(MapMark m)
        {
            // Where the thing in hand leads is always wanted.
            return m.goal || filters[Mine] && Goal(m) || (SortsOf(m) & FiltersOn) != 0;
        }

        /// <summary>Which marks may be drawn, chosen and stepped through. What they know (Know) is not touched: a filter only takes away.</summary>
        void Sift()
        {
            bool on = Filtering; plan.sought = on; drawn = on ? Array.FindAll(Marks, Matches) : Marks; order = on ? Array.FindAll(reached, Matches) : reached;
            foreach (var m in Marks) m.shown = m.named = false; // Lay says again of those it is given
            foreach (var l in sheet.names)
            {
                var under = l.built ? Lock(l.id) : null; var says = on && l.built ? Told(l)?["under"] : null;
                if (says != null) for (int i = 0; i < Filters.Length; i++) if (filters[i]) foreach (var key in Filters[i].unders) { var w = S(says, key); if (w != "") under = under == null ? w : under + ". " + w; }
                l.under = under;
            }
            if (chosen != null && on && !Matches(chosen)) Choose(null, -1);
            cardSays = null; dirty = true;
        }

        static float Far(MapMark m, float e, float n) { return (m.east - e) * (m.east - e) + (m.north - n) * (m.north - n); }

        void You()
        {
            var p = Standing(rig); youE = -p.x; youN = -p.z; youTurn = rig.walker.transform.eulerAngles.y + 180f; // Unity's z runs south here
            Place(); MapLand l = Array.Find(sheet.names, q => q.id == here), c = Array.Find(sheet.names, q => q.id == counts);
            var say = (l != null ? l.name : "The Mortal World");
            if (roadTo != "") { var m = keeper.Engine.View["map"]; say += "\n<size=20>On the road to " + S(m, "toName") + ": " + S(m, "left") + " left</size>"; }
            else if (counts != here && c != null) say += "\n<size=20>You walked here. Your cultivation still counts you in " + c.name + ".</size>";
            if (goalTold != null) say += "\n<size=20>In hand: " + S(goalTold, "title") + "</size>";
            if (heading.text != say) { heading.text = say; Lie(); }
        }

        void Foot()
        {
            var c = hud.controls; pads = Controls.UsingGamepad; footZoom = plan.Zoom;
            foot.text = (pads ? "Left stick  move     RT, LT  closer, further     " + c.Label(go) + "  choose     " + c.Label(before) + ", " + c.Label(next) + "  the next place     " + c.Label(me) + "  where you are     " + c.Label(c.Back) + "  close"
                : "Drag or WASD  move     Wheel or + -  closer, further     Click or Enter  choose     Q, E  the next place     C  where you are     " + c.Label(c.Map) + "  close")
                + "\n" + MapZoom.Says(footZoom) + " " + (footZoom == MapZoom.World ? "Pale lands are not in this version yet." : footZoom == MapZoom.Settlement ? "" : "Full marks you have found, hollow ones you have heard of.");
            Lie();
        }

        // ------------------------------------------------------------ the keys, the stick and the mouse

        static readonly bool Plain = Route.Flag("-oldmap"); // the straight edge it had, to compare
        float Furthest { get { var z = hud.Size; return Mathf.Max(sheet.world.z / z.x, sheet.world.w / z.y) * 1.14f; } } // room above and below for the words

        void Steer()
        {
            // Nothing on this screen is walked to by the arrows, so nothing may hold the focus and answer Enter as well.
            if (EventSystem.current != null && EventSystem.current.currentSelectedGameObject != null) EventSystem.current.SetSelectedGameObject(null);
            float dt = Mathf.Min(Time.unscaledDeltaTime, 0.05f); var z = hud.Size; if (plan.width != z.x || plan.height != z.y) { plan.width = z.x; plan.height = z.y; dirty = true; if (filterButtons != null) Buttons(); else Lie(); }
            var by = pan.ReadValue<Vector2>();
            if (by.sqrMagnitude > 0.02f) { byKeys = true; gliding = false; aimX = aimY = 0f; plan.east += by.x * plan.scale * 900f * dt; plan.north += by.y * plan.scale * 900f * dt; dirty = true; }
            float turn = wheel.ReadValue<float>(), hold = zoom.ReadValue<float>();
            if (turn != 0f && !Over()) { Aim(); want *= Mathf.Pow(0.82f, Mathf.Clamp(Mathf.Abs(turn) > 20f ? turn / 120f : turn, -3f, 3f)); byKeys = false; gliding = false; }
            if (Mathf.Abs(hold) > 0.1f) { aimX = aimY = 0f; want *= Mathf.Pow(0.25f, hold * dt); byKeys = true; }
            want = Mathf.Clamp(want, Nearest, Furthest);
            if (Mathf.Abs(plan.scale - want) > want * 0.001f)
            {
                // What is under the pointer stays under it.
                float e = plan.East(aimX), n = plan.North(aimY); plan.scale = Mathf.Lerp(plan.scale, want, 1 - Mathf.Exp(-14f * dt)); if (Mathf.Abs(plan.scale - want) < want * 0.002f) plan.scale = want;
                if (!gliding) { plan.east = e - aimX * plan.scale; plan.north = n - aimY * plan.scale; }
                // Nearly all of it to be seen: the sheet comes to the middle by itself.
                float whole = want >= plan.scale && !gliding ? Mathf.InverseLerp(0.75f, 1f, plan.scale / Furthest) * (1 - Mathf.Exp(-14f * dt)) : 0f; if (whole > 0f) { plan.east = Mathf.Lerp(plan.east, sheet.world.x + sheet.world.z * 0.5f, whole); plan.north = Mathf.Lerp(plan.north, sheet.world.y + sheet.world.w * 0.5f, whole); }
                dirty = true;
            }
            if (gliding)
            {
                float k = 1 - Mathf.Exp(-9f * dt); float toE = glideE, toN = glideN; Within(ref toE, ref toN); // as far as may be from here; the place itself once it is near enough
                plan.east = Mathf.Lerp(plan.east, toE, k); plan.north = Mathf.Lerp(plan.north, toN, k); dirty = true;
                if (Mathf.Abs(plan.scale - want) <= want * 0.002f && Mathf.Abs(plan.east - toE) + Mathf.Abs(plan.north - toN) < plan.scale * 0.5f) gliding = false;
            }
            if (dirty) Within(ref plan.east, ref plan.north);
        }

        /// <summary>The middle of the screen stays where most of what is seen is map: anywhere from near by, about the middle of the sheet when all of it is seen.</summary>
        void Within(ref float east, ref float north)
        {
            var r = sheet.world; float free = Mathf.Lerp(0.5f, 0.08f, Mathf.InverseLerp(5f, Mathf.Max(5.1f, Furthest), plan.scale)), freeE = r.z * free, freeN = r.w * free, e = r.x + r.z * 0.5f, n = r.y + r.w * 0.5f;
            east = Mathf.Clamp(east, e - freeE, e + freeE); north = Mathf.Clamp(north, n - freeN, n + freeN);
        }
        /// <summary>For the checks: how far the middle of the screen is from the middle of the sheet, as a part of the sheet.</summary>
        public float OffMiddle { get { var r = sheet.world; return Mathf.Max(Mathf.Abs(plan.east - r.x - r.z * 0.5f) / r.z, Mathf.Abs(plan.north - r.y - r.w * 0.5f) / r.w); } }

        Vector2 Pointer() { var m = Mouse.current; if (m == null) return Vector2.zero; var p = m.position.ReadValue(); return new Vector2(p.x - Screen.width * 0.5f, p.y - Screen.height * 0.5f) / hud.Dots; }
        void Aim() { var p = Pointer(); aimX = p.x; aimY = p.y; }
        static bool Over() { return EventSystem.current != null && EventSystem.current.IsPointerOverGameObject(); }

        void Press()
        {
            if (press.WasPressedThisFrame() && !Over()) { dragging = true; dragged = 0f; dragFrom = Pointer(); gliding = false; }
            if (dragging)
            {
                var p = Pointer(); var d = p - dragFrom; dragFrom = p; dragged += d.magnitude;
                if (dragged > 5f && d != Vector2.zero) { plan.east -= d.x * plan.scale; plan.north -= d.y * plan.scale; byKeys = false; dirty = true; }
                if (!press.IsPressed()) { dragging = false; if (dragged <= 5f) { byKeys = false; Pick(p.x, p.y); } }
            }
            if (filterButtons != null) for (int i = 0; i < filterKeys.Length; i++) if (filterKeys[i].WasPressedThisFrame()) Toggle(i);
            if (me.WasPressedThisFrame()) { Glide(youE, youN); Choose(null, -1); byKeys = true; }
            int way = next.WasPressedThisFrame() ? 1 : before.WasPressedThisFrame() ? -1 : 0;
            if (way != 0 && order.Length > 0)
            {
                step = step < 0 ? (way > 0 ? 0 : order.Length - 1) : (step + way + order.Length) % order.Length; To(order[step]);
            }
            // With the keys the middle of the screen is the pointer: moved off what was chosen, the card goes.
            if (byKeys && !gliding && card != null && (chosen != null ? Mathf.Abs(plan.X(chosen.east)) + Mathf.Abs(plan.Y(chosen.north)) > 70f : sheet.LandAt(plan.east, plan.north) != land)) Choose(null, -1);
            if (go.WasPressedThisFrame()) { if (card == null || byKeys && chosen == null && plan.At(drawn, 0f, 0f, 26f) != null) Pick(0f, 0f); else if (Time.unscaledTime > cardAt + 0.2f && first != null) first(); }
            else if (second.WasPressedThisFrame() && other != null) other();
            else if (mark.WasPressedThisFrame() && third != null) third();
        }

        /// <summary>Over to a place, as the keys go, and its card.</summary>
        public void To(MapMark m)
        {
            byKeys = true; want = Mathf.Min(want, MapZoom.Good(Mathf.Max(MapZoom.Region, m.From))); Glide(m.east, m.north); Choose(m, -1);
        }

        void Glide(float e, float n) { glideE = e; glideN = n; gliding = true; dirty = true; }

        void Pick(float x, float y)
        {
            var m = plan.At(drawn, x, y, 26f) ?? InPatch(x, y); if (m != null)
            {
                // A mark that stands for several, pointed at again: closer, where they come apart.
                if (m == chosen && m.with > 0) { want = Mathf.Max(Nearest, want * 0.5f); Glide(m.east, m.north); return; }
                Choose(m, -1); return;
            }
            int l = sheet.LandAt(plan.East(x), plan.North(y)); Choose(null, l == land && chosen == null ? -1 : l); // the same land again puts its card away
        }

        /// <summary>A place, or a land, or neither.</summary>
        public void Choose(MapMark m, int l)
        {
            if (chosen != null) chosen.chosen = false; chosen = m; if (m != null) { m.chosen = true; Rises(); l = Array.FindIndex(sheet.names, q => q.id == m.region); }
            land = l; paint.SetFloat("_Chosen", m == null ? l : -1f); dirty = true; cardSays = null; cardAt = Time.unscaledTime; nextAsk = Time.unscaledTime + 3f;
            if (l >= 0 && keeper.Living) keeper.Engine.AskLand(sheet.names[l].id);
            AskPlace(m); Card();
        }

        /// <summary>The slow things: where they stand, a land's page come from the engine, the device in hand.</summary>
        void Look()
        {
            if (pads != Controls.UsingGamepad) { Foot(); if (filterButtons != null) Buttons(); cardSays = null; }
            if (filterButtons != null) { float room = FilterRoom; if (Mathf.Abs(room - filterWide) > 1f && (FilterAcross(room) != filterAcross || room < filterAcross * 236f)) Buttons(); }
            Learn(); Point(); if (footZoom != plan.Zoom) Foot();
            if (Time.unscaledTime >= nextYou) { nextYou = Time.unscaledTime + 0.5f; float e = youE, n = youN, t = youTurn; You(); Rises(); if (e != youE || n != youN || t != youTurn) dirty = true; }
            if (land < 0) return;
            if (keeper.Living && Time.unscaledTime > nextAsk) { nextAsk = Time.unscaledTime + 3f; keeper.Engine.AskLand(sheet.names[land].id); } // stones come and go while one looks
            var was = card; Card(); if (card != null) hud.FitSide(card, card != was);
        }

        // ------------------------------------------------------------ drawing

        void Draw()
        {
            dirty = false; float dots = plan.scale / hud.Dots;
            paint.SetVector("_View", new Vector4(plan.east, plan.north, plan.width * 0.5f * plan.scale, plan.height * 0.5f * plan.scale)); paint.SetFloat("_Scale", dots); paint.SetFloat("_Torn", Plain ? 0f : 1f);
            float x = plan.X(youE), y = plan.Y(youN); plan.Lay(sheet.names, drawn, x, y); Paths();
            arrow.anchoredPosition = new Vector2(x, y); arrow.localEulerAngles = new Vector3(0, 0, -youTurn);
            foreach (var m in Marks)
            {
                View v; bool known = views.TryGetValue(m, out v);
                if (!m.shown) { if (known && v.sign.enabled) { v.sign.enabled = v.name.enabled = false; Undress(m); Beside(m, v); } continue; }
                if (!known)
                {
                    bool found = m.state == MarkState.Found; v = new View { sign = Piece(m.id, layer, MapInk.Of(m.Look, found), m.kind == MarkKind.Town ? 25 : 22), name = hud.Written(layer, 21, found ? Paper.Ink : Paper.Faded, FontStyle.Normal, TextAnchor.MiddleCenter) };
                    Edged(v.name); v.name.text = m.title; m.wide = v.name.preferredWidth; v.name.rectTransform.sizeDelta = new Vector2(m.wide, MapPlan.NameTall); views[m] = v; dirty = true; // its true width is known now: laid out once more
                }
                v.sign.enabled = true; v.sign.rectTransform.anchoredPosition = new Vector2(m.x, m.y); v.name.enabled = m.named; if (!m.vague) v.sign.sprite = MapInk.Of(m.Look, m.state == MarkState.Found); Dress(m, v); Beside(m, v);
                if (m.named) { var r = v.name.rectTransform; r.pivot = new Vector2(m.align < 0 ? 0f : m.align > 0 ? 1f : 0.5f, 0.5f); r.anchoredPosition = new Vector2(m.nameX, m.nameY); }
            }
            for (int i = 0; i < names.Length; i++)
            {
                var l = sheet.names[i];
                if (names[i] == null)
                {
                    if (!l.shown) continue;
                    names[i] = hud.Written(layer, 30, Paper.Ink, FontStyle.Normal, TextAnchor.MiddleCenter); Edged(names[i]); names[i].text = l.name; names[i].rectTransform.sizeDelta = new Vector2(400, MapPlan.LandTall); l.wide = names[i].preferredWidth; dirty = true;
                }
                var below = l.under ?? "";
                if (l.shown && (unders[i] != null ? unders[i].text : "") != below)
                {
                    if (unders[i] == null) { unders[i] = hud.Written(layer, 19, Paper.Faded, FontStyle.Italic, TextAnchor.MiddleCenter); unders[i].rectTransform.sizeDelta = new Vector2(400, 26); }
                    unders[i].text = below; l.wide = Mathf.Max(names[i].preferredWidth, unders[i].preferredWidth); dirty = true;
                }
                names[i].enabled = l.shown; if (unders[i] != null) unders[i].enabled = l.shown; if (!l.shown) continue;
                names[i].rectTransform.anchoredPosition = new Vector2(l.x, l.y); if (unders[i] != null) unders[i].rectTransform.anchoredPosition = new Vector2(l.x, l.y - 29f);
            }
            round.gameObject.SetActive(chosen != null); if (chosen != null) round.anchoredPosition = new Vector2(chosen.x, chosen.y);
            middle.gameObject.SetActive(byKeys && chosen == null);
        }

        // ------------------------------------------------------------ the card

        /// <summary>The chosen place is the one on the compass. Told by name: the marks are read afresh each time the map is opened.</summary>
        bool Pinned { get { return chosen != null && compass.Goal != null && compass.Goal.id == chosen.id && compass.Goal.region == chosen.region; } }

        static readonly string[] Kinds = { "Town", "Village", "The sect", "Of the sect", "Place", "Way underground", "Shop or inn", "Workshop", "Training ground", "Shrine", "Landing", "It moves from place to place", "Wild ground" };

        /// <summary>The card of what is chosen. Made again only when something on it would read differently.</summary>
        void Card()
        {
            if (land < 0) { if (card != null) Destroy(card.gameObject); card = null; first = other = third = null; cardSays = null; return; }
            var l = sheet.names[land]; var page = keeper.Living ? keeper.Engine.LandPage : null; if (page != null && S(page, "id") != l.id) page = null;
            var a = page?["array"]; var r = page?["road"]; bool aloft = rig.walker.Flying;
            var place = chosen != null ? Told(chosen) : null; var whole = Told(l); string warn = l.built ? S(whole, "warn") : "";
            var says = tellings + "|" + placeTurns + "|" + l.id + "|" + (chosen != null ? chosen.id : "") + "|" + here + "|" + counts + "|" + roadTo + "|" + aloft + "|" + realm + "|" + pads + "|" + Pinned + "|" + MarkSays + "|" + (page == null ? "" : S(a, "why") + B(a, "can") + S(a, "cost") + S(r, "why") + B(r, "can") + S(r, "time"));
            if (says == cardSays) return;
            cardSays = says; if (card != null) Destroy(card.gameObject); first = other = third = null;
            card = hud.Side(root, chosen != null ? chosen.title : l.name, 520);
            if (chosen != null) hud.CardAside(card, KindWords(chosen) + ", " + l.name + (PlaceTold(chosen) != null ? ". " + S(placePage, "sub") : chosen.state == MarkState.Found ? "" : ". You have heard of it, and not been there."));
            if (chosen != null) { PlaceLines(); MarkLines(); }
            if (chosen != null && !small.Contains(chosen) && whole != null && l.built)
            {
                if (S(place, "line") != "") hud.Line(card, S(place, "line"));
                if (S(place, "closed") != "") hud.CardAside(card, S(place, "closed"));
                hud.Line(card, S(whole, "danger") + ".");
            }
            else if (chosen == null && page != null)
            {
                hud.Line(card, S(page, "terrain") + ". " + S(page, "weather") + ".");
                hud.Line(card, S(page, "danger") + (S(page, "held") != "" ? ". Held by " + S(page, "held") : "") + ".");
                hud.CardAside(card, S(page, "about"));
                if (S(whole, "line") != "") hud.CardAside(card, S(whole, "line"));
            }
            if (warn != "") hud.Line(card, warn, Paper.Cinnabar);
            // What they have begun: on the land's own card, and at a place of it that has to do with it.
            if (l.built && whole != null && whole["begun"] != null && (chosen == null || Tagged(place, "business"))) foreach (var b in whole["begun"].Items) hud.CardAside(card, b.AsString());
            if (!Extra(chosen) && !Signing) Ways(l, page, a, r, aloft); if (chosen != null) PlaceButtons();
            if (chosen != null && l.built && Settings.Compass && !chosen.vague && !Vague(chosen) && (PlaceTold(chosen) == null || chosen.state == MarkState.Found))
            {
                var m = chosen; bool on = Pinned; third = () => { float up; compass.Mark(on ? null : m, !on && Over(m, out up) ? Standing(rig).y + up : float.NaN); cardSays = null; if (Filtering) Sift(); };
                Button(mark, on ? "Take it off the compass" : "Show it on the compass", third);
            }
        }

        static bool Tagged(JsonValue place, string tag) { var tags = place?["tags"]; if (tags != null) foreach (var t in tags.Items) if (t.AsString() == tag) return true; return false; }

        void Button(InputAction key, string text, Action does) { hud.Button(card, hud.controls.Label(key) + "   " + text, () => { if (!busy && !Carried) does(); }); }

        void Ways(MapLand l, JsonValue page, JsonValue a, JsonValue r, bool aloft)
        {
            if (!l.built) { hud.Line(card, "Not in this version yet. It can be seen, but not travelled to."); return; }
            var shut = Lock(l.id); if (shut != null) { if (S(Told(l), "warn") == "") hud.Line(card, shut + "."); return; } // the warning above has said it
            if (aloft) { hud.Line(card, "Come down to the ground to travel."); return; }
            if (roadTo != "") { hud.Line(card, "You are on the road, and it has to be walked to its end."); return; }
            var town = keeper.Spot(l.id, SaveKeeper.Arrival); var spot = chosen != null ? keeper.Spot(chosen.region, chosen.id) : town; bool found = spot != null && keeper.Found(spot);
            // Walked into, but the cultivation still counts them elsewhere: the land's own card offers the journey, its marks the way on foot.
            bool walkedIn = l.id == here && here != counts;
            bool atIt = spot != null && l.id == here && Flat(spot.at, Standing(rig)) < Mathf.Max(30f, spot.reach * 0.5f);
            // A place of a land walked into, chosen from elsewhere in it: the walk there stays free, and the card says where the journey is made.
            string journeyIs = walkedIn ? "To make the journey here, choose " + l.name + " itself on the map, away from its marks." : null;
            if ((l.id == here || l.id == counts) && !(walkedIn && (chosen == null || atIt)))
            {
                if (atIt) { hud.Line(card, "You are here."); return; }
                if (spot != null && (found || spot == town && l.id == counts)) { var to = spot; first = () => StartCoroutine(Carry(to, null)); Button(go, chosen != null ? "Go there" : "Go to " + town.title, first); if (journeyIs != null) hud.CardAside(card, journeyIs); return; }
                hud.Line(card, "Walk there once, and you can come back to it by the map."); if (journeyIs != null) hud.CardAside(card, journeyIs); return;
            }
            if (!keeper.Living || !keeper.Engine.Maps) { hud.Line(card, "Cultivation is not running, so no way leads to another land."); return; }
            if (page == null) { hud.CardAside(card, "Asking the way…"); return; }
            if (walkedIn) { if (atIt) hud.Line(card, "You are here."); var c = Array.Find(sheet.names, q => q.id == counts); hud.CardAside(card, "You walked here, and your cultivation still counts you in " + (c != null ? c.name : "the land you left") + ". Make the journey, and you can hunt and gather here."); }
            var land = found ? spot : town; var id = l.id; var name = l.name;
            if (B(a, "can"))
            {
                first = () => StartCoroutine(Array_(id, land));
                Button(go, "By the array: " + S(a, "cost") + " spirit stones", first);
                hud.CardAside(card, "At once, to " + land.title + "." + (B(a, "first") ? " Dearer the first time, while the array has yet to find the way." : ""));
            }
            else hud.Line(card, S(a, "why"));
            if (B(r, "can"))
            {
                var told = "You set out for " + name + ": " + S(r, "time") + ", about " + S(r, "real") + ". Walk where you like until then; you circulate qi as on the road."; other = () => StartCoroutine(Road(id, told));
                Button(second, "By road: " + S(r, "supplies") + " spirit stones", other); hud.CardAside(card, S(r, "time") + ", about " + S(r, "real") + ", circulating qi as you go. It ends in " + town.title + ".");
            }
            else if (S(r, "way") != "") hud.CardAside(card, S(r, "way"));
            else if (S(r, "why") != S(a, "why")) hud.CardAside(card, "By road: " + S(r, "why"));
        }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }

        // ------------------------------------------------------------ for the checks (MapTour.cs)

        public float Scale { get { return plan.scale; } }
        /// <summary>Names that lie under the heading, the help or the filters (the check asks).</summary>
        public int Hidden { get { return plan.Hidden(sheet.names, drawn); } }
        /// <summary>How far the paper reaches beyond the heading's and the help's own words, on the side where it is least; its edge fades over 44.</summary>
        public float Backed { get { return Mathf.Min(Beyond(headPaper, heading), Beyond(footPaper, foot)); } }
        static float Beyond(RectTransform paper, Text t)
        {
            var by = t.rectTransform.anchoredPosition - paper.anchoredPosition; float x = Mathf.Abs(by.x), y = Mathf.Abs(by.y); var s = paper.sizeDelta;
            return Mathf.Min(Mathf.Min(x, s.x - x - t.preferredWidth), Mathf.Min(y, s.y - y - t.preferredHeight));
        }
        public float East { get { return plan.east; } }
        public float North { get { return plan.north; } }
        public MapMark Chosen { get { return chosen; } }
        public bool CardUp { get { return card != null; } }
        /// <summary>For the checks: how far the card runs off the screen, in dots, and how large it is drawn.</summary>
        public float CardOff { get { if (card == null) return 0f; var c = new Vector3[4]; ((RectTransform)card).GetWorldCorners(c); return Mathf.Max(Mathf.Max(-c[0].x, -c[0].y), Mathf.Max(c[2].x - Screen.width, c[2].y - Screen.height)); } }
        public float CardDrawn { get { return card != null ? card.localScale.x : 1f; } }
        /// <summary>The card offers a way there.</summary>
        public bool Offers { get { return first != null; } }
        public bool Loaded { get { return sheet != null || coming != null; } }
        public int Shown { get { int n = 0; if (sheet != null) foreach (var m in Marks) if (m.shown) n++; return n; } }
        public MapMark Find(string region, string id) { return sheet == null ? null : Array.Find(Marks, m => m.region == region && m.id == id); }
        public string Words { get { var s = ""; if (card != null) foreach (var t in card.GetComponentsInChildren<Text>()) s += (s == "" ? "" : " / ") + t.text; return s; } }

        // ------------------------------------------------------------ going

        IEnumerator Ask(string region, bool road)
        {
            busy = true; var e = keeper.Engine; e.Travel(region, road); float late = Time.unscaledTime + 10f; refused = null;
            while ((refused = e.TakeTravelled()) == null && e.State == EngineState.Ready && Time.unscaledTime < late) yield return null;
            if (refused == null) refused = "The way did not open. Try again in a moment.";
            busy = false; if (refused != "") { hud.Toast(refused); cardSays = null; if (land >= 0) e.AskLand(sheet.names[land].id); }
        }
        string refused;

        IEnumerator Array_(string region, NamedPlace to)
        {
            yield return Ask(region, false); if (refused != "") yield break;
            lastHere = region; yield return Carry(to, null);
        }

        IEnumerator Road(string region, string told)
        {
            yield return Ask(region, true); if (refused != "") yield break;
            hud.CloseAll(); hud.Toast(told, 9f);
        }

        /// <summary>Behind the curtain to a place, and stood there as a save is come back to.</summary>
        IEnumerator Carry(NamedPlace to, string said)
        {
            Carried = true; var w = rig.walker;
            if (w.riding != null) w.riding.Leave();
            w.frozen = true;
            yield return Curtain.Draw(1f, Fade);
            hud.CloseAll();
            var at = new List<Rig.Footing> { new Rig.Footing { at = to.at, facing = to.facing } }; var town = keeper.Spot(to.region, SaveKeeper.Arrival); if (town != null && town != to) at.Add(new Rig.Footing { at = town.at, facing = town.facing });
            rig.Return(at);
            while (rig.Holding) yield return null;
            w.frozen = false;
            yield return null; yield return null; // the camera has come round behind them
            yield return Curtain.Draw(0f, Fade);
            Carried = false; hud.Toast(rig.Astray ? "The way to " + to.title + " is blocked. " + (rig.Landed == "at the start" ? "You are set down where your road first began." : "You stand where you last stood.") : said ?? "You arrive at " + to.title + ".");
            yield return new WaitForSecondsRealtime(0.8f); keeper.Save(); // once they have stood there
        }

        /// <summary>A road walked by the engine ends by itself, here or while they were away: then the body follows.</summary>
        void Watch()
        {
            if (Time.unscaledTime < nextWatch) return; nextWatch = Time.unscaledTime + 0.5f;
            if (!keeper.Living || keeper.Engine.View == null || !Idle || rig.walker.Flying || !rig.walker.enabled) return;
            var now = S(keeper.Engine.View["map"], "here"); if (now == "" || now == lastHere) return;
            bool began = lastHere == null; lastHere = now; if (began || now == TileStreamer.HereId) return;
            var town = keeper.Spot(now, SaveKeeper.Arrival); string name; if (keeper.Shared == null || !keeper.Shared.RegionName.TryGetValue(now, out name)) name = "a land";
            if (town != null) StartCoroutine(Carry(town, "Your road ends in " + name + "."));
            else hud.Toast("Your road has ended in " + name + ", which is not in this version yet. You stay here until you go on by the map.", 10f);
        }
    }
}
