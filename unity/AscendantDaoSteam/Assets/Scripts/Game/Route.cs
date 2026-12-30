// The first playable route: Cloudrest Town, the restaurant and the teahouse, the road down the slope
// to the waystation (Steam only), and the road's end at the gate of Red Dust Crossroads.
//
// Order on opening (the brief, part 4): the cultivator, the buildings near them and their companion are
// in the scene before the first frame is drawn; the scenery further off is switched on over the next
// frames, nearest first.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Route : MonoBehaviour
    {
        public Walker walker;
        public FollowCamera followCamera;
        public GameObject maleFigure, femaleFigure;
        public Companion[] companions;
        public string[] companionSpecies;
        public ParticleSystem strikeEffect;
        /// <summary>Scenery switched on after the first frame, nearest first (trees, far buildings).</summary>
        public GameObject[] distant;
        public int slot;

        public Content content;
        public SaveSession session;
        public Hud hud;
        public Controls controls;
        public readonly Dictionary<string, Spot> spots = new Dictionary<string, Spot>();
        public Spot Here { get; private set; }
        public Spot Near { get; private set; }
        public bool Ready { get; private set; }
        public float OpenedAt { get; private set; }
        readonly HashSet<string> found = new HashSet<string>();
        string sharedDir;
        /// <summary>The cave abode's room in this scene, furnished from the save (Abode.cs).</summary>
        Abode abode;

        public static string Arg(string name)
        {
            var a = Environment.GetCommandLineArgs();
            for (int i = 0; i < a.Length - 1; i++) if (a[i] == name) return a[i + 1];
            return null;
        }

        /// <summary>The names given after an option, comma between, without blanks; none where it was not given.</summary>
        public static string[] Names(string name) { return Array.FindAll(Array.ConvertAll((Arg(name) ?? "").Split(','), n => n.Trim()), n => n != ""); }

        public static bool Flag(string name) { return Array.IndexOf(Environment.GetCommandLineArgs(), name) >= 0; }

        void Awake()
        {
            Settings.ApplyPreset();
            if (!Application.isEditor) Settings.ApplyWindow();
            foreach (var s in FindObjectsByType<Spot>(FindObjectsInactive.Include))
            {
                spots[s.id] = s;
                foreach (var a in s.aliases) spots[a] = s;
            }
            foreach (var d in distant) if (d != null) d.SetActive(false);
            controls = new Controls();
            controls.Enable();
            walker.controls = controls;
            followCamera.controls = controls;
            followCamera.sensitivity = Settings.LookSensitivity;
            followCamera.invertY = Settings.InvertY; followCamera.calm = Settings.CalmCamera;
            hud = gameObject.AddComponent<Hud>();
            hud.controls = controls;
            hud.Build();
            Open();
        }

        IEnumerator Start()
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
            OpenedAt = Time.realtimeSinceStartup;
            Power.Init();
            // The first frame: the cultivator, nearby buildings, the companion. Then the rest, nearest first.
            yield return null;
            Ready = true;
            var order = new List<GameObject>(distant);
            var at = walker.transform.position;
            order.Sort((a, b) => (a == null ? 1e9f : (a.transform.position - at).sqrMagnitude).CompareTo(b == null ? 1e9f : (b.transform.position - at).sqrMagnitude));
            foreach (var d in order)
            {
                if (d == null) continue;
                d.SetActive(true);
                yield return null;
            }
        }

        /// <summary>Load the test account, read the cultivator, and stand them where they belong.</summary>
        void Open()
        {
            sharedDir = Arg("-shared") ?? Path.Combine(Application.streamingAssetsPath, "shared");
            content = Content.Load(sharedDir);
            var dir = Arg("-account") ?? Path.Combine(Application.persistentDataPath, "test-account");
            var account = new FileAccount(dir) { DropNextReply = Flag("-dropreply") };
            int.TryParse(Arg("-slot") ?? "0", out slot);
            if (!account.Has(slot))
            {
                var fixture = JsonValue.Parse(File.ReadAllText(Path.Combine(sharedDir, "fixtures", "late-game-two-lives.json")));
                var row = JsonValue.NewObject();
                row["stamp"] = fixture["stamp"];
                row["slot"] = JsonValue.Of(slot);
                row["data"] = fixture["data"];
                account.Seed(slot, row.Stringify());
            }
            session = new SaveSession(account, slot, content.SaveVersion);
            session.Open();
            abode = FindFirstObjectByType<Abode>(FindObjectsInactive.Include);
            if (abode != null) abode.Furnish(session.Data, sharedDir);
            var h = session.Hero;
            bool female = h != null && h.Gender == "female";
            if (maleFigure) maleFigure.SetActive(!female);
            if (femaleFigure) femaleFigure.SetActive(female);
            if (female && femaleFigure) walker.SetFigure(femaleFigure.GetComponentInChildren<Figure>());
            // The beast in the first companion slot walks beside you.
            string first = null;
            if (h != null) foreach (var c in h.Companions) if (c != null) { first = c; break; }
            for (int i = 0; i < companions.Length; i++) companions[i].gameObject.SetActive(companionSpecies[i] == first);
            var spot = session.ReturnSpot(content.RealmReq);
            Spot at;
            if (!spots.TryGetValue(spot.Spot, out at)) spots.TryGetValue("arrival", out at);
            StandAt(at);
            if (spot.Said != null) hud.Toast(spot.Said, 7);
            if (session.State == SyncState.UpdateRequired) hud.Toast(session.Note, 10);
            if (session.Waiting > 0) session.RetryOutbox();
            // The places found for fast travel are the save's (steam.found), so they follow the cultivator
            // to another PC. Cloudrest's arrival is always known.
            found.Add("arrival");
            foreach (var k in session.FoundInSave()) found.Add(k);
            Refresh();
        }

        public void StandAt(Spot s)
        {
            if (s == null) return;
            walker.Teleport(s.transform.position, s.facing);
            followCamera.yaw = s.facing;
            Here = s;
            foreach (var c in companions) if (c.gameObject.activeSelf) c.transform.position = s.transform.position + s.transform.right * 1.6f;
        }

        void Update()
        {
            if (session == null) return;
            // The nearest usable spot in reach, and its prompt.
            Spot best = null;
            float bestD = float.MaxValue;
            var p = walker.transform.position;
            foreach (var s in spots.Values)
            {
                float d = (s.transform.position - p).sqrMagnitude;
                if (d > s.reach * s.reach) continue;
                if (s.kind == SpotKind.Arrival || s.kind == SpotKind.Landmark) { Discover(s); continue; }
                if (d < bestD) { best = s; bestD = d; }
            }
            Near = best;
            hud.Prompt(best != null ? best.Verb : null);
            if (best != null && controls.Interact.WasPressedThisFrame()) Use(best);
            if (controls.Strike.WasPressedThisFrame() && walker.Drawn) Strike();
            if (!hud.MenuOpen)
            {
                if (controls.IdleMenu.WasPressedThisFrame()) Menus.Idle(this);
                else if (controls.Map.WasPressedThisFrame()) Menus.Map(this);
                else if (controls.Settings.WasPressedThisFrame()) Menus.SettingsMenu(this);
            }
            Power.Tick(this);
            // What the save writer has to say (it works off the main thread), and the card's place name.
            var note = session.TakeNote();
            if (note != null) hud.Toast(note, 8);
            followCamera.indoors = Here != null && Here.kind == SpotKind.Inside && (Here.transform.position - walker.transform.position).sqrMagnitude < 12 * 12;
            if (Time.unscaledTime >= nextCard) { nextCard = Time.unscaledTime + 0.5f; Refresh(); hud.Help(); }
        }

        float nextCard;

        /// <summary>Where the card says you are: a room you are in, else the nearest named place in sight of you, else the road.</summary>
        string PlaceName()
        {
            var p = walker.transform.position;
            if (Here != null && (Here.kind == SpotKind.Inside || Here.kind == SpotKind.Door) && (Here.transform.position - p).sqrMagnitude < 15 * 15) return Here.title;
            Spot best = null;
            float bestD = 70 * 70;
            foreach (var s in spots.Values)
            {
                if (s.kind != SpotKind.Arrival && s.kind != SpotKind.Landmark) continue;
                float d = (s.transform.position - p).sqrMagnitude;
                if (d < bestD) { best = s; bestD = d; }
            }
            return best != null ? best.title : "On the road to Red Dust Crossroads";
        }

        void Discover(Spot s)
        {
            if (Here == s) return;
            Here = s;
            if (found.Add(s.id))
            {
                hud.Toast(s.fastTravel ? s.title + " found. You can travel here from the map (M)." : s.title);
                Leave(s);
            }
            else Refresh();
        }

        public bool Found(Spot s) { return found.Contains(s.id); }

        public IEnumerable<Spot> FastTravelSpots()
        {
            var seen = new HashSet<Spot>();
            foreach (var s in spots.Values) if (s.fastTravel && seen.Add(s)) yield return s;
        }

        public void Use(Spot s)
        {
            switch (s.kind)
            {
                case SpotKind.Door:
                    Spot to;
                    if (s.leadsTo != null && spots.TryGetValue(s.leadsTo, out to)) { StandAt(to); Leave(to); }
                    break;
                case SpotKind.Keeper:
                    Menus.Keeper(this, s);
                    break;
                case SpotKind.Look:
                    if (abode != null) hud.Toast(abode.Summary(), 9);
                    break;
            }
        }

        public void Travel(Spot s)
        {
            hud.CloseAll();
            StandAt(s);
            Leave(s);
            hud.Toast("You travel to " + s.title + ".");
        }

        public void Strike()
        {
            if (walker.figure != null && !walker.figure.Once("SwordCut1")) walker.figure.Once("Attack");
            if (strikeEffect != null)
            {
                strikeEffect.transform.SetPositionAndRotation(walker.transform.position + walker.transform.forward * 1.2f + Vector3.up * 1.1f, walker.transform.rotation);
                strikeEffect.Play(true);
            }
            Bench.MarkEffect();
        }

        /// <summary>Write where the cultivator stands now: the only write the Steam client makes.</summary>
        public void Leave(Spot s)
        {
            if (session.Hero == null || session.State == SyncState.UpdateRequired) return;
            Here = s;
            var place = new SteamPlace
            {
                RegionId = s.regionId,
                Spot = s.id,
                X = Math.Round(-s.transform.position.x * 100) / 100,
                Z = Math.Round(s.transform.position.z * 100) / 100,
                Life = session.Hero.Lives,
                RealmReq = 0,
                At = Math.Floor((DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds),
            };
            var list = new List<string>(found);
            list.Sort(StringComparer.Ordinal);
            session.LeaveAt(place, list);
            Refresh();
        }

        public void Refresh()
        {
            var h = session.Hero;
            if (h == null) { hud.SetCard("No cultivator", session.Note ?? "", ""); return; }
            string comp = null;
            foreach (var c in h.Companions) if (c != null) { comp = content.Name(content.BeastName, c); break; }
            var lines = content.Realm(h) + "\n" + content.Activity(h) + (comp != null ? "\nAt your side: " + comp : "") + "\n" + PlaceName();
            hud.SetCard(h.Name, lines, SyncText());
        }

        public string SyncText()
        {
            switch (session.State)
            {
                case SyncState.Synced: return "Saved to your account " + (session.LastSynced.HasValue ? session.LastSynced.Value.ToString("HH:mm") : "") + (session.Waiting > 0 ? " · " + session.Waiting + " waiting to send" : "");
                case SyncState.Saving: return "Saving…";
                case SyncState.Offline: return "Offline: progress waits on this PC until you are back";
                case SyncState.UpdateRequired: return "Update required: read only";
                case SyncState.Conflict: return "Played elsewhere since: nothing overwritten";
            }
            return "";
        }

        void OnApplicationQuit()
        {
            if (Here != null) Leave(Here);
            // Quitting waits for the last write (at most five seconds), so closing never loses the place.
            session?.Flush();
        }
    }

    /// <summary>What the game does when its window is minimised, in the background, or closed (the brief, part 6).</summary>
    public static class Power
    {
#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
        delegate bool EachWindow(IntPtr hWnd, IntPtr data);
        [DllImport("user32.dll")] static extern bool EnumWindows(EachWindow each, IntPtr data);
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint process);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr hWnd, System.Text.StringBuilder name, int max);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hWnd);
        static IntPtr window;
        static uint me;

        /// <summary>
        /// This game's own window, found by its process and Unity's window class, so it is found even
        /// when the game started behind another window (asking for the active window then finds none).
        /// </summary>
        public static IntPtr Window { get { Init(); return window; } }

        public static void Init()
        {
            if (window != IntPtr.Zero) return;
            me = (uint)System.Diagnostics.Process.GetCurrentProcess().Id;
            EnumWindows(Mine, IntPtr.Zero);
        }

        [AOT.MonoPInvokeCallback(typeof(EachWindow))]
        static bool Mine(IntPtr hWnd, IntPtr data)
        {
            uint process;
            GetWindowThreadProcessId(hWnd, out process);
            if (process != me) return true;
            var name = new System.Text.StringBuilder(64);
            GetClassName(hWnd, name, name.Capacity);
            if (name.ToString() != "UnityWndClass") return true;
            window = hWnd;
            return false;
        }

        static bool Minimised() { var w = Window; return w != IntPtr.Zero && IsIconic(w); }
#else
        public static void Init() { }
        public static IntPtr Window { get { return IntPtr.Zero; } }
        static bool Minimised() { return false; }
#endif
        static int state = -1;
        static float awaySince;

        /// <summary>
        /// Minimised: nothing is drawn and the loop wakes five times a second. In the background but
        /// visible: 30 a second. In front: the display's own rate. Cultivation is counted from the
        /// save's own clock (lastUpdate) by the engine, so drawing less never costs progress.
        /// </summary>
        public static void Tick(Route r)
        {
            // The benchmark draws as fast as it can, focused or not.
            if (Bench.Active) return;
            int now = Minimised() ? 2 : Application.isFocused ? 0 : 1;
            if (now == state) return;
            if (state == 2 && now != 2)
            {
                float away = Time.realtimeSinceStartup - awaySince;
                if (away > 60) r.hud.Toast("Away " + Mathf.RoundToInt(away / 60) + " min. Your cultivation counts it from the save's clock, not from this window.");
            }
            if (now == 2) awaySince = Time.realtimeSinceStartup;
            state = now;
            var cam = r.followCamera.GetComponent<Camera>();
            if (cam) cam.enabled = now != 2;
            QualitySettings.vSyncCount = now == 0 ? 1 : 0;
            Application.targetFrameRate = now == 0 ? -1 : now == 1 ? 30 : 5;
        }

        public static string StateName { get { return state == 2 ? "minimised" : state == 1 ? "background" : "front"; } }
    }
}
