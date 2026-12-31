// The small life by still water and by a lamp: dragonflies by day, moths round lit lanterns after dusk, and frogs on the bank that leap in when one comes near. By code, as the
// owner allowed on 28 December 2026 ("yes, make the dragonflies, moths and frogs by code"): these three and no other creature. Butterflies, fireflies and midges are SmallLife.cs.
//
// Only round whoever walks there, never more than six dragonflies, nine moths and six frogs; none on the lighter setting, none below the ground, none by the lair of a terror that
// lives. They cannot be caught or hunted, nothing is asked, paid, told or saved. And in the Azure Foothills one old frog sits on the same stone by the water in every rain, one of the land's own (Wilds.cs).
// It starts itself. -nopondlife leaves all of it out; -nodragonflies, -nomoths and -nofrogs one kind.
using System;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class PondLife : MonoBehaviour
    {
        const int Flies = 6, Moths = 9, Frogs = 6, Rings = 4, Room = 16; const float Shy = 2.7f, Gone = 30f;
        /// <summary>The lands with still, sweet water that is neither frozen, burnt nor salt.</summary>
        static readonly string[] Wet = { "venomJungle", "blackwindMarsh", "ghostlightFens", "willowmere", "azureFoothills", "southernWilds" };
        const string StoneLand = "azureFoothills";
        static readonly int SeatsId = Shader.PropertyToID("_Seats"), HowsId = Shader.PropertyToID("_Hows"), TintsId = Shader.PropertyToID("_Tints"), SortId = Shader.PropertyToID("_Sort");

        sealed class Kind { public Mesh mesh; public MaterialPropertyBlock block; public readonly Vector4[] seats = new Vector4[Room], hows = new Vector4[Room]; }
        struct Fly { public bool used; public Vector3 home, at, from, to; public float began, lasts, waits, yaw, own, shown; }
        struct Moth { public bool used; public Vector3 lamp; public Vector2 off; public float own, shown; }
        enum Does { Nothing, Sits, Hops, Leaps, Under }
        struct Frog { public Does does; public Vector3 at, from, to, wet; public float began, lasts, yaw, size, shown, next, calls; public int coat; }

        readonly Fly[] flies = new Fly[Flies]; readonly Moth[] moths = new Moth[Moths]; readonly Frog[] frogs = new Frog[Frogs + 1]; /* the last is the old one on its stone */ readonly Vector4[] rings = new Vector4[Rings]; // w: when it began
        Kind flyKind, mothKind, ringKind; Material paint; Walker walker; bool noFlies, noMoths, noFrogs, rain, evening, wetLand; int wantFlies, wantMoths, wantFrogs, turn, ring; float look, next, mothRest, pace; Vector3 was; string land = "";
        bool stone, sought; int seeking; List<Vector4> perches; Vector3 stoneAt, stoneWet;

        public static PondLife Here { get; private set; }
        /// <summary>For the checks: none of them, and how many there are and where.</summary>
        [NonSerialized] public bool none;
        public int Dragonflies { get { int n = 0; foreach (var f in flies) if (f.used && f.shown > 0.5f) n++; return n; } }
        public int MothsOut { get { int n = 0; foreach (var m in moths) if (m.used && m.shown > 0.5f) n++; return n; } }
        public int FrogsOut { get { int n = 0; for (int i = 0; i < Frogs; i++) if (frogs[i].does != Does.Nothing && frogs[i].does != Does.Under) n++; return n; } }
        public int Leapt { get; private set; }
        public bool DragonflyAt(int i, out Vector3 at) { at = i < Flies ? flies[i].at : Vector3.zero; return i < Flies && flies[i].used && flies[i].shown > 0.5f; }
        public bool MothAt(int i, out Vector3 at, out Vector3 lamp) { at = i < Moths ? (Vector3)MothSeat(i) : Vector3.zero; lamp = i < Moths ? moths[i].lamp : Vector3.zero; return i < Moths && moths[i].used && moths[i].shown > 0.5f; }
        public bool FrogAt(int i, out Vector3 at, out Vector3 wet) { at = i < Frogs ? frogs[i].at : Vector3.zero; wet = i < Frogs ? frogs[i].wet : Vector3.zero; return i < Frogs && frogs[i].does == Does.Sits && frogs[i].shown > 0.9f; }
        public bool Stone(out Vector3 at) { at = stoneAt; return stone; }
        public bool OldFrog { get { return frogs[Frogs].does == Does.Sits; } }
        Vector4 MothSeat(int i) { return mothKind != null ? mothKind.seats[i] : Vector4.zero; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-nopondlife")) return;
            var go = new GameObject("Pond life"); DontDestroyOnLoad(go); Here = go.AddComponent<PondLife>();
        }
        void Awake() { noFlies = Route.Flag("-nodragonflies"); noMoths = Route.Flag("-nomoths"); noFrogs = Route.Flag("-nofrogs"); }
        void OnDestroy() { if (Here == this) Here = null; if (paint != null) Destroy(paint); if (flyKind != null) { Destroy(flyKind.mesh); Destroy(mothKind.mesh); Destroy(ringKind.mesh); } }

        // ------------------------------------------------------------ who belongs here now

        void Judge(Vector3 you)
        {
            wantFlies = wantMoths = wantFrogs = 0; rain = evening = false; var clock = DayClock.Now; var sky = Weather.Here; string now = TileStreamer.HereId ?? "";
            if (now != land) { land = now; stone = sought = false; perches = null; } wetLand = Array.IndexOf(Wet, land) >= 0;
            if (none || clock == null || Settings.Preset != 0 || walker == null || walker.Flying || LairKeeper.Quiet(you)) return;
            bool falls = sky != null && sky.Falling > 0.05f && sky.Now.falls != Weather.Falls.Motes, windy = sky != null && sky.Wind > 0.6f; rain = falls && sky.Now.falls == Weather.Falls.Rain; float dark = DayClock.Evening(clock.hour); evening = dark > 0.35f;
            if (!noFlies && wetLand && !falls && !windy && DayClock.Within(clock.hour, 8f, 17.5f)) wantFlies = Flies;
            if (!noMoths && SmallLife.Lives(land) && !falls && !windy && dark > 0.6f) wantMoths = Moths;
            if (!noFrogs && wetLand && (!falls || rain)) wantFrogs = rain || evening ? Frogs : Frogs / 2;
        }

        void Update()
        {
            Vector3 you; float dt = Time.deltaTime; if (!Beings.You(out you)) { Clear(); return; }
            if (dt > 0f) { float step = Beings.Flat(you, was); pace = step > 4f ? 0f : Mathf.Lerp(pace, step / dt, 1f - Mathf.Exp(-4f * dt)); was = you; }
            if (Time.time >= look) { look = Time.time + 0.5f; if (walker == null) walker = FindAnyObjectByType<Walker>(); Judge(you); }
            if (Time.time >= next && pace < 12f && dt > 0f)
            {
                next = Time.time + 0.1f; turn = (turn + 1) % 3;
                if (turn == 0 && wantFlies > 0) SeekFly(you); else if (turn == 1 && wantMoths > 0 && Time.time >= mothRest) SeekMoth(you); else if (turn == 2 && wantFrogs > 0) SeekFrog(you);
                if (!sought && !noFrogs && !none && land == StoneLand && Settings.Preset == 0) SeekStone(you);
            }
            LiveFlies(you, dt); LiveMoths(you, dt); LiveFrogs(you, dt); DrawRings(you);
        }

        void Clear()
        {
            for (int i = 0; i < Flies; i++) flies[i].used = false; for (int i = 0; i < Moths; i++) moths[i].used = false; for (int i = 0; i <= Frogs; i++) frogs[i].does = Does.Nothing; for (int i = 0; i < Rings; i++) rings[i].w = 0f; look = 0f; wantFlies = wantMoths = wantFrogs = 0;
        }

        static Vector3 Round(Vector3 you, float near, float far) { float way = UnityEngine.Random.value * Mathf.PI * 2f, off = Mathf.Sqrt(Mathf.Lerp(near * near, far * far, UnityEngine.Random.value)); return new Vector3(you.x + Mathf.Cos(way) * off, you.y, you.z + Mathf.Sin(way) * off); }

        // ------------------------------------------------------------ dragonflies: they stand in the air, and are somewhere else

        void SeekFly(Vector3 you)
        {
            int i = 0; while (i < wantFlies && flies[i].used) i++; if (i >= wantFlies) return; Vector3 at; if (!SmallLife.Still(Round(you, 4f, 20f), out at)) return;
            foreach (var o in flies) if (o.used && Beings.Flat(o.home, at) < 2.5f) return;
            flies[i] = new Fly { used = true, home = at, at = at + Vector3.up * 0.7f, own = UnityEngine.Random.value, yaw = UnityEngine.Random.value * 6.283f, waits = Time.time + 1f };
        }

        void LiveFlies(Vector3 you, float dt)
        {
            bool any = false; for (int i = 0; i < Flies; i++)
            {
                if (!flies[i].used) { if (flyKind != null) flyKind.hows[i] = Vector4.zero; continue; } var f = flies[i]; float t = Time.time; bool stays = i < wantFlies && Beings.Flat(f.home, you) < Gone;
                f.shown = Mathf.MoveTowards(f.shown, stays ? 1f : 0f, dt * 1.5f); if (f.shown <= 0f && !stays) { flies[i].used = false; if (flyKind != null) flyKind.hows[i] = Vector4.zero; continue; } any = true;
                if (f.lasts > 0f)
                {
                    float s = Mathf.Clamp01((t - f.began) / f.lasts); f.at = Vector3.Lerp(f.from, f.to, 1f - (1f - s) * (1f - s)); if (s >= 1f) { f.lasts = 0f; f.waits = t + UnityEngine.Random.Range(0.4f, 2.6f); }
                }
                else if (dt > 0f)
                {
                    bool near = Beings.Flat(you, f.at) < 2f; if (near || t >= f.waits)
                    {
                        var goal = f.home + new Vector3(UnityEngine.Random.Range(-2.2f, 2.2f), UnityEngine.Random.Range(0.25f, 1.25f), UnityEngine.Random.Range(-2.2f, 2.2f)); if (near) { var off = f.at - you; off.y = 0f; goal += off.normalized * 2f; }
                        if (Physics.Linecast(f.at, goal, Beings.Solid, QueryTriggerInteraction.Ignore) || Physics.CheckSphere(goal, 0.15f, Beings.Solid, QueryTriggerInteraction.Ignore)) f.waits = t + 0.2f;
                        else { f.from = f.at; f.to = goal; f.began = t; f.lasts = 0.12f + Vector3.Distance(f.at, goal) / 7f; var d = goal - f.at; f.yaw = Mathf.Atan2(d.x, d.z); }
                    }
                }
                flies[i] = f; if (flyKind == null) Make(); var p = f.at; if (f.lasts <= 0f) p.y += Mathf.Sin(t * 2.7f + f.own * 9f) * 0.03f;
                flyKind.seats[i] = new Vector4(p.x, p.y, p.z, f.yaw); flyKind.hows[i] = new Vector4(0.17f, f.shown, Mathf.Floor(f.own * 3.999f), f.own);
            }
            if (any) Put(flyKind, you, FlyTints, 0f, 0f);
        }

        // ------------------------------------------------------------ moths: round and round what shines

        void SeekMoth(Vector3 you)
        {
            int i = 0; while (i < wantMoths && moths[i].used) i++; if (i >= wantMoths) return; mothRest = Time.time + 0.6f; float best = 20f * 20f; Vector3 lamp = Vector3.zero; bool found = false;
            foreach (var set in LanternSet.All)
            {
                if (set == null || set.at == null) continue;
                foreach (var l in set.at) { var p = (Vector3)l; float d = (p - you).sqrMagnitude; if (d >= best || Served(p) >= 3 || Changed.Hides(p)) continue; best = d; lamp = p; found = true; }
            }
            if (!found) { mothRest = Time.time + 3f; return; }
            var centre = lamp + Vector3.up * 0.25f; RaycastHit hit; var off = Vector2.zero; // a lantern by a wall: they keep to its open side
            for (int k = 0; k < 4; k++) { var way = k == 0 ? Vector3.forward : k == 1 ? Vector3.right : k == 2 ? Vector3.back : Vector3.left; if (Physics.Raycast(centre, way, out hit, 0.8f, Beings.Solid, QueryTriggerInteraction.Ignore)) { off.x -= way.x * (0.8f - hit.distance); off.y -= way.z * (0.8f - hit.distance); } }
            moths[i] = new Moth { used = true, lamp = lamp, off = off, own = UnityEngine.Random.value };
        }
        int Served(Vector3 lamp) { int n = 0; foreach (var m in moths) if (m.used && (m.lamp - lamp).sqrMagnitude < 0.01f) n++; return n; }

        void LiveMoths(Vector3 you, float dt)
        {
            bool any = false; float t = Time.time; for (int i = 0; i < Moths; i++)
            {
                if (!moths[i].used) { if (mothKind != null) mothKind.hows[i] = Vector4.zero; continue; } var m = moths[i]; bool stays = i < wantMoths && Beings.Flat(m.lamp, you) < Gone;
                m.shown = Mathf.MoveTowards(m.shown, stays ? 1f : 0f, dt); if (m.shown <= 0f && !stays) { moths[i].used = false; if (mothKind != null) mothKind.hows[i] = Vector4.zero; continue; } moths[i] = m; any = true; if (mothKind == null) Make();
                float a = t * (2.6f + 1.8f * m.own) * (m.own > 0.5f ? 1f : -1f) + m.own * 40f, r = 0.42f + 0.16f * Mathf.Sin(t * 3.7f + m.own * 17f) + 0.09f * Mathf.Sin(t * 9.1f + m.own * 31f), y = 0.25f + 0.22f * Mathf.Sin(t * 2.3f + m.own * 23f) + 0.06f * Mathf.Sin(t * 11f + m.own * 7f);
                var p = m.lamp + new Vector3(m.off.x + Mathf.Cos(a) * r, y, m.off.y + Mathf.Sin(a) * r); var old = mothKind.seats[i]; float dx = p.x - old.x, dz = p.z - old.z, yaw = dx * dx + dz * dz > 1e-7f ? Mathf.Atan2(dx, dz) : old.w;
                mothKind.seats[i] = new Vector4(p.x, p.y, p.z, yaw); mothKind.hows[i] = new Vector4(0.045f * (0.8f + 0.5f * m.own), m.shown, Mathf.Floor(m.own * 3.999f), m.own);
            }
            if (any) Put(mothKind, you, MothTints, 1f, 0.7f);
        }

        // ------------------------------------------------------------ frogs

        /// <summary>Under water there, with the land's own ground as its bed: `top` is the water's height.</summary>
        static bool Deep(Vector3 p, out float top)
        {
            bool hot; top = Waters.Over(p, out hot); if (hot || top < -1000f) return false; Vector3 bed; p.y = top; return Beings.Ground(p, 5f, 8f, true, out bed) && bed.y < top - 0.1f;
        }

        /// <summary>From a wet place towards `way` to the water's edge: a dry spot just above it, and a wet one a leap from there.</summary>
        static bool Bank(Vector3 p, Vector3 way, out Vector3 bank, out Vector3 wet)
        {
            bank = wet = p; float top; if (!Deep(p, out top)) return false; p.y = top; float lo = 0f, hi = 0f; Vector3 g;
            for (float d = 3f; d <= 9f; d += 3f) { if (!Beings.Ground(p + way * d, 5f, 8f, true, out g)) return false; if (g.y > top + 0.04f) { hi = d; break; } lo = d; } if (hi <= 0f) return false;
            for (int k = 0; k < 5; k++) { float m = (lo + hi) * 0.5f; if (!Beings.Ground(p + way * m, 5f, 8f, true, out g)) return false; if (g.y > top + 0.04f) hi = m; else lo = m; }
            if (!Beings.Ground(p + way * hi, 5f, 8f, true, out bank) || bank.y > top + 0.35f) return false; // a steep bank is no seat for a frog
            wet = p + way * Mathf.Max(0f, hi - 1.5f); return Deep(wet, out top);
        }

        void SeekFrog(Vector3 you)
        {
            int i = 0; while (i < wantFrogs && frogs[i].does != Does.Nothing) i++; if (i >= wantFrogs) return; float a = UnityEngine.Random.value * Mathf.PI * 2f; Vector3 bank, wet;
            if (!Bank(Round(you, 6f, 22f), new Vector3(Mathf.Cos(a), 0f, Mathf.Sin(a)), out bank, out wet) || Beings.Flat(bank, you) < 7f || Mathf.Abs(bank.y - you.y) > 8f) return;
            for (int k = 0; k <= Frogs; k++) if (frogs[k].does != Does.Nothing && Beings.Flat(frogs[k].at, bank) < 1.6f) return;
            Seat(i, bank, wet);
        }

        void Seat(int i, Vector3 at, Vector3 wet)
        {
            bool old = i == Frogs; frogs[i] = new Frog { does = Does.Sits, at = at, wet = wet, yaw = old ? Beings.Yaw(wet - at) : UnityEngine.Random.value * 360f, size = old ? 1.45f : UnityEngine.Random.Range(0.85f, 1.2f), coat = old ? 1 : UnityEngine.Random.Range(0, 3), next = Time.time + UnityEngine.Random.Range(4f, 14f), calls = Time.time + UnityEngine.Random.Range(3f, 25f) };
        }

        void LiveFrogs(Vector3 you, float dt)
        {
            float t = Time.time;
            if (stone && rain && wantFrogs > 0 && frogs[Frogs].does == Does.Nothing && Beings.Flat(you, stoneAt) > 7f && Beings.Flat(you, stoneAt) < Gone) Seat(Frogs, stoneAt, stoneWet);
            for (int i = 0; i <= Frogs; i++)
            {
                if (frogs[i].does == Does.Nothing) continue; var f = frogs[i]; float far = Beings.Flat(f.at, you); bool stays = (i < wantFrogs || i == Frogs && rain && wantFrogs > 0) && far < Gone;
                if (f.does == Does.Under) { if (t - f.began > 25f && far > 9f) f.does = Does.Nothing; frogs[i] = f; continue; }
                if (f.does == Does.Sits && dt > 0f)
                {
                    f.shown = Mathf.MoveTowards(f.shown, far < Gone && wantFrogs > 0 ? 1f : 0f, dt * 2f); if (f.shown <= 0f && !stays) { f.does = Does.Nothing; frogs[i] = f; continue; }
                    if (far < (pace > 4f ? Shy * 1.7f : Shy) || !stays && far < Gone && wantFrogs > 0) Leap(ref f, f.wet, Does.Leaps); // whoever is no longer wanted goes in too: nobody sees a frog fade
                    else if (t >= f.next) { f.next = t + UnityEngine.Random.Range(6f, 20f); if (i < Frogs) Stir(ref f); }
                    if (f.does == Does.Sits && t >= f.calls) { f.calls = t + UnityEngine.Random.Range(14f, 45f); if (rain || evening) SoundBook.At("monster.venomFrog.idle", f.at, SoundBook.Rank.Place, 0.8f, 0.85f / f.size); }
                }
                else if (f.does == Does.Hops || f.does == Does.Leaps)
                {
                    float s = Mathf.Clamp01((t - f.began) / f.lasts); f.at = Vector3.Lerp(f.from, f.to, s); f.at.y += Mathf.Sin(s * Mathf.PI) * (f.does == Does.Leaps ? 0.42f : 0.14f);
                    if (s >= 1f) { if (f.does == Does.Hops) f.does = Does.Sits; else { f.does = Does.Under; f.began = t; Leapt++; rings[ring = (ring + 1) % Rings] = new Vector4(f.to.x, f.to.y + 0.015f, f.to.z, t); if (far < 12f) HandSound.Play(HandSound.Of.Plop, 0.35f * (1f - far / 12f), 1.35f); } }
                }
                frogs[i] = f; if (f.does == Does.Under || f.shown <= 0f) continue; bool flying = f.does != Does.Sits; float part = flying ? Mathf.Clamp01((t - f.began) / f.lasts) : 0f, breath = flying ? 1f : 1f + 0.03f * Mathf.Sin(t * 5f + i);
                Graphics.DrawMesh(HandMesh.Get(flying ? LeapNames[f.coat] : SitNames[f.coat], flying ? Leaping[f.coat] : Sitting[f.coat]), Matrix4x4.TRS(f.at, Quaternion.Euler(flying ? Mathf.Lerp(-35f, 40f, part) : 0f, f.yaw, 0f), new Vector3(breath, breath, 1f) * (f.size * f.shown)), HandMesh.Paint, 0);
            }
        }

        static void Leap(ref Frog f, Vector3 to, Does how) { f.from = f.at; f.to = to; f.does = how; f.began = Time.time; f.lasts = 0.16f + Beings.Flat(f.at, to) * 0.22f; f.yaw = Beings.Yaw(to - f.at); f.shown = Mathf.Max(f.shown, 0.9f); }

        /// <summary>Left alone it turns a little, or takes a hop along the bank.</summary>
        static void Stir(ref Frog f)
        {
            float turn = f.yaw + UnityEngine.Random.Range(-70f, 70f); Vector3 g; var p = f.at + Quaternion.Euler(0f, turn, 0f) * Vector3.forward * UnityEngine.Random.Range(0.25f, 0.5f); bool hot;
            if (UnityEngine.Random.value < 0.5f || !Beings.Ground(p, 0.4f, 0.4f, true, out g) || Mathf.Abs(g.y - f.at.y) > 0.15f || Waters.Over(g, out hot) > g.y - 0.02f) { f.yaw = turn; return; } Leap(ref f, g, Does.Hops);
        }

        /// <summary>Its stone is one of the land's own: of the small rocks round the first fishing place of the Foothills, the nearest with water a leap away. The land is the same each time, so the stone is.</summary>
        void SeekStone(Vector3 you)
        {
            if (perches == null)
            {
                var here = Land.Now; var sites = Sites.Here; if (here == null || here.wilds == null || sites == null || sites.region != StoneLand) return; Sites.Site by = null; foreach (var s in sites.sites) if (s.kind == "fish") { by = s; break; }
                if (by == null) { sought = true; return; } if (Beings.Flat(by.stand, you) > 70f || walker == null || walker.world == null || !walker.world.ReadyRound(by.stand, 65f)) return;
                perches = new List<Vector4>(); here.wilds.Perches(by.stand, 60f, perches); var mid = by.stand; perches.Sort((a, b) => Beings.Flat(a, mid).CompareTo(Beings.Flat(b, mid))); seeking = 0; while (seeking < perches.Count && Beings.Flat(perches[seeking], mid) < 4f) seeking++; // not at the feet of whoever fishes
            }
            for (int k = 0; k < 2; k++)
            {
                if (seeking >= perches.Count) { sought = true; return; } var rock = (Vector3)perches[seeking++];
                for (int w = 0; w < 24; w++)
                {
                    float top; var to = rock + Quaternion.Euler(0f, w % 8 * 45f, 0f) * Vector3.forward * (1.1f + 0.5f * (w / 8)); if (!Deep(to, out top) || rock.y < top + 0.15f || rock.y > top + 1.3f) continue;
                    to.y = top; if (Physics.Linecast(rock + Vector3.up * 0.3f, to + Vector3.up * 0.3f, Beings.Solid, QueryTriggerInteraction.Ignore)) continue; stoneAt = rock; stoneWet = to; stone = sought = true; return;
                }
            }
        }

        // ------------------------------------------------------------ how they are drawn

        void Put(Kind k, Vector3 you, Vector4[] tints, float sort, float lamp)
        {
            if (paint == null) return; k.block.SetVectorArray(SeatsId, k.seats); k.block.SetVectorArray(HowsId, k.hows); k.block.SetVectorArray(TintsId, tints); k.block.SetVector(SortId, new Vector4(sort, Time.time % 1000f, lamp, 0f)); Graphics.DrawMesh(k.mesh, Matrix4x4.Translate(you), paint, 0, null, 0, k.block, false, false);
        }

        void DrawRings(Vector3 you)
        {
            bool any = false; for (int i = 0; i < Rings; i++)
            {
                float s = rings[i].w > 0f ? (Time.time - rings[i].w) / 1.6f : 1f; if (s >= 1f) { if (ringKind != null) ringKind.hows[i] = Vector4.zero; continue; } if (ringKind == null) Make(); any = true; ringKind.seats[i] = new Vector4(rings[i].x, rings[i].y, rings[i].z, 0f); ringKind.hows[i] = new Vector4(0.12f + 0.75f * s, (1f - s) * 0.4f, 0f, 0f);
            }
            if (any) Put(ringKind, you, FlyTints, 2f, 0f);
        }

        static Vector4[] Tints(params string[] hex) { return Array.ConvertAll(hex, h => { Color c; ColorUtility.TryParseHtmlString(h, out c); return (Vector4)c.linear; }); }
        static readonly Vector4[] FlyTints = Tints("#2f86c4", "#3f9a5a", "#c4482e", "#3a6fb0"), MothTints = Tints("#cdbf9c", "#a08a68", "#d8d2c0", "#7d6a52");

        void Make()
        {
            var s = Resources.Load<Shader>("PondLife"); paint = s != null ? new Material(s) { name = "Pond life" } : null; flyKind = Shape("Dragonflies", Flies, Dragonfly); mothKind = Shape("Moths", Moths, MothShape); ringKind = Shape("Rings", Rings, RingShape);
        }

        sealed class Parts
        {
            public readonly List<Vector3> at = new List<Vector3>(), more = new List<Vector3>(); public readonly List<Vector2> which = new List<Vector2>(); public readonly List<int> tri = new List<int>(); public int one;
            public int Point(float x, float y, float z, float shade, float side, float pair, float solid) { at.Add(new Vector3(x, y, z)); which.Add(new Vector2(one, shade)); more.Add(new Vector3(side, pair, solid)); return at.Count - 1; }
            /// <summary>A round body along z: pairs of where and how thick, dark at both ends of its own shade.</summary>
            public void Body(float shade, params float[] line)
            {
                int first = at.Count, many = line.Length / 2; for (int j = 0; j < many; j++) for (int c = 0; c < 5; c++) { float a = c * Mathf.PI * 0.4f; Point(Mathf.Cos(a) * line[j * 2 + 1], Mathf.Sin(a) * line[j * 2 + 1], line[j * 2], shade * (0.75f + 0.35f * Mathf.Sin(a)) * (j <= 1 ? 0.45f : 1f), 0f, 0f, 1f); }
                for (int j = 0; j + 1 < many; j++) for (int c = 0; c < 5; c++) { int a = first + j * 5 + c, b = first + j * 5 + (c + 1) % 5; tri.Add(a); tri.Add(b); tri.Add(a + 5); tri.Add(b); tri.Add(b + 5); tri.Add(a + 5); }
            }
            /// <summary>One wing and its fellow: pairs of how far out and how far forward, as a fan from the first.</summary>
            public void Wings(float pair, float shade, float solid, params float[] line)
            {
                for (int side = -1; side <= 1; side += 2) { int first = at.Count, many = line.Length / 2; for (int j = 0; j < many; j++) Point(line[j * 2], 0f, line[j * 2 + 1], shade * (j == 0 ? 0.7f : 1f), side, pair, solid); for (int j = 1; j + 1 < many; j++) { tri.Add(first); tri.Add(first + j); tri.Add(first + j + 1); } }
            }
        }

        static void Dragonfly(Parts p)
        {
            p.Wings(1f, 1f, 0.4f, 0.03f, 0.02f, 0.3f, 0.05f, 0.56f, 0.01f, 0.55f, -0.08f, 0.32f, -0.14f, 0.05f, -0.06f); p.Wings(0f, 1f, 0.4f, 0.03f, 0.13f, 0.32f, 0.19f, 0.6f, 0.17f, 0.6f, 0.09f, 0.34f, 0.05f, 0.05f, 0.07f);
            p.Body(1f, 0.34f, 0.012f, 0.31f, 0.045f, 0.25f, 0.04f, 0.2f, 0.03f, 0.12f, 0.055f, 0f, 0.045f, -0.08f, 0.022f, -0.55f, 0.018f, -0.64f, 0.004f);
        }
        static void MothShape(Parts p)
        {
            p.Wings(0.3f, 0.8f, 1f, 0.04f, 0f, 0.5f, -0.05f, 0.66f, -0.36f, 0.42f, -0.6f, 0.1f, -0.4f); p.Wings(0f, 1f, 1f, 0.04f, 0.16f, 0.55f, 0.42f, 0.95f, 0.36f, 0.86f, 0.02f, 0.5f, -0.12f, 0.05f, -0.04f);
            p.Body(0.8f, 0.36f, 0.02f, 0.28f, 0.09f, 0.1f, 0.13f, -0.2f, 0.1f, -0.44f, 0.02f);
        }
        static void RingShape(Parts p)
        {
            int first = p.at.Count; for (int c = 0; c < 20; c++) { float a = c * Mathf.PI * 0.1f; for (int j = 0; j < 3; j++) p.Point(Mathf.Cos(a) * (0.82f + 0.09f * j), 0f, Mathf.Sin(a) * (0.82f + 0.09f * j), 1f, 0f, 0f, j == 1 ? 1f : 0f); }
            for (int c = 0; c < 20; c++) for (int j = 0; j < 2; j++) { int a = first + c * 3 + j, b = first + (c + 1) % 20 * 3 + j; p.tri.Add(a); p.tri.Add(b); p.tri.Add(a + 1); p.tri.Add(b); p.tri.Add(b + 1); p.tri.Add(a + 1); }
        }

        static Kind Shape(string name, int many, Action<Parts> how)
        {
            var p = new Parts(); for (int i = 0; i < many; i++) { p.one = i; how(p); } var mesh = new Mesh { name = name }; mesh.SetVertices(p.at); mesh.SetUVs(0, p.which); mesh.SetUVs(1, p.more); mesh.SetTriangles(p.tri, 0); mesh.bounds = new Bounds(Vector3.zero, Vector3.one * 80f); mesh.UploadMeshData(true); return new Kind { mesh = mesh, block = new MaterialPropertyBlock() };
        }

        static readonly string[] SitNames = { "frog green", "frog brown", "frog olive" }, LeapNames = { "frog green leaping", "frog brown leaping", "frog olive leaping" }, Coats = { "#6b8f3a", "#7a6440", "#56663a" };
        static readonly Action<HandMesh>[] Sitting = { h => FrogShape(h, 0, false), h => FrogShape(h, 1, false), h => FrogShape(h, 2, false) }, Leaping = { h => FrogShape(h, 0, true), h => FrogShape(h, 1, true), h => FrogShape(h, 2, true) };

        /// <summary>About eleven centimetres long, its feet at nought, looking along z.</summary>
        static void FrogShape(HandMesh h, int coat, bool leaps)
        {
            Color skin = HandMesh.Ink(Coats[coat]), belly = HandMesh.Ink("#cfc79e"), gold = HandMesh.Ink("#c9a03a"), dark = HandMesh.Ink("#15130f");
            h.Lump(new Vector3(0f, 0.034f, -0.012f), new Vector3(0.064f, 0.05f, 0.1f), skin, 4); h.Lump(new Vector3(0f, 0.049f, 0.04f), new Vector3(0.056f, 0.034f, 0.052f), skin, 9); h.Lump(new Vector3(0f, 0.034f, 0.034f), new Vector3(0.046f, 0.032f, 0.044f), belly, 5);
            for (int s = -1; s <= 1; s += 2)
            {
                h.Lump(new Vector3(s * 0.019f, 0.066f, 0.043f), Vector3.one * 0.016f, gold, 3); h.Box(new Vector3(s * 0.0262f, 0.067f, 0.045f), new Vector3(0.003f, 0.005f, 0.008f), dark);
                if (leaps) { h.Rod(new Vector3(s * 0.024f, 0.034f, -0.045f), new Vector3(s * 0.04f, 0.026f, -0.1f), 0.012f, 0.008f, skin, skin, 5); h.Rod(new Vector3(s * 0.04f, 0.026f, -0.1f), new Vector3(s * 0.026f, 0.018f, -0.155f), 0.007f, 0.004f, skin, skin, 5); h.Box(new Vector3(s * 0.026f, 0.015f, -0.172f), new Vector3(0.016f, 0.003f, 0.034f), skin); h.Rod(new Vector3(s * 0.025f, 0.032f, 0.025f), new Vector3(s * 0.034f, 0.014f, -0.012f), 0.007f, 0.004f, skin, skin, 5); continue; }
                h.Lump(new Vector3(s * 0.037f, 0.023f, -0.03f), new Vector3(0.028f, 0.032f, 0.062f), skin, 6); h.Rod(new Vector3(s * 0.043f, 0.02f, -0.004f), new Vector3(s * 0.05f, 0.006f, -0.048f), 0.008f, 0.005f, skin, skin, 5); h.Box(new Vector3(s * 0.054f, 0.003f, -0.028f), new Vector3(0.016f, 0.004f, 0.044f), skin);
                h.Rod(new Vector3(s * 0.025f, 0.034f, 0.026f), new Vector3(s * 0.035f, 0.005f, 0.044f), 0.007f, 0.005f, skin, skin, 5); h.Box(new Vector3(s * 0.036f, 0.002f, 0.05f), new Vector3(0.016f, 0.004f, 0.016f), skin);
            }
        }
    }
}
