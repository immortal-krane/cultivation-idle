// What stands on the upper floors of a house besides what its room was made with. The room models have beds, a table and a chest upstairs in every
// house alike, and nothing at all on some floors of the towers; this says what a weaver, a hunter, a cloth shop or a watch tower has there, and finds
// the place for it: against a wall, off the stair's head, with every bed and seat still to be walked to and nothing shut in behind it.
// Which models and which floor of which tower: the tables below. The builder works it out for every room of the kit (Editor/UpperRooms.cs) and the
// house takes its own when it is entered (Scripts/Game/UpperDress.cs). Tried on every room outside Unity (unity/Core.Tests/UpperTests.cs). Nothing
// is thrown: the same room is dressed the same way every time. Pure: nothing of Unity's.
using System;
using System.Collections.Generic;

namespace AscendantDao.Game
{
    public static class UpperFloors
    {
        /// <summary>A model in its place, in the room's own frame: the middle of its box, the floor it stands on, and which way it looks (0: +z).</summary>
        public struct Put { public string model; public float x, y, z, yaw, hx, hz; }
        /// <summary>The middle of a stair's end on a floor.</summary>
        public struct Head { public float x, z; }

        // ------------------------------------------------------------------ what belongs where

        // A purpose: its models, the ones that matter most first. `~`: on the open floor, not against a wall.
        static readonly Dictionary<string, string[]> purposes = Read(
            // the families
            "family: sleeveRack goodsBaskets sutraChest towelRack beanJar", "weaver: weaveFrame threadBox silkReel sleeveRack", "scholar: noviceShelf robeMenderBench sutraChest drawingBoard", "rich: sleeveRack cupShelf northTable sutraChest",
            "farmer: goodsBaskets beanJar sheaves stickRack", "hunter: stickRack beastHideFrame goodsBaskets sleeveRack", "cabin: peltRack beastHideFrame bowRack trapWall", "fisher: mooringRopes goodsBaskets goodsBarrels towelRack", "dry: goodsJars cupShelf beanJar goodsBaskets", "soldier: armourStand swordStand woodenArmsRack sutraChest",
            // over a shop: what it sells and has not put out yet
            "cloth: goodsRackWarm threadBox sleeveRack goodsBaskets", "herbs: pillCabinet pillDryingRack goodsBaskets noviceShelf", "pots: potRack goodsJars goodsCrates", "goods: goodsCrates cupShelf goodsBaskets goodsBarrels", "paper: paperRopes robeMenderBench goodsCrates", "arms: woodenArmsRack armourStand swordStand goodsCrates",
            "wine: vatRow goodsJars goodsBarrels beanJar", "valuables: strongCage goldScales sutraChest cupShelf", "fish: mooringRopes goodsBarrels fishWall goodsBaskets", "smith: toolWall goodsCrates boxBellows goodsBarrels", "wood: timberStack planingBench toolWall", "old: lostShelf goodsCrates northTable sutraChest", "arrays: sandTray drawingBoard noviceShelf",
            "guests: sleeveRack towelRack sutraChest", "tea: goodsJars cupShelf goodsBaskets", "kitchen: goodsJars beanJar goodsBaskets", "bids: goodsRackCool northTable strongCage", "grain: goodsBaskets beanJar sheaves",
            // the floors of towers, pagodas, gates and palaces
            "quarters: sleeveRack towelRack sutraChest", "armoury: woodenArmsRack armourStand swordStand goodsCrates", "stores: goodsCrates goodsBarrels goodsJars", "lookout: spyglassPost gongStand stickRack seatCushion~", "bells: gongStand toolWall mooringRopes seatCushion~", "sutras: noviceShelf sutraChest robeMenderBench lostShelf",
            "meditation: seatCushion~ seatCushion~ seatCushion~ lampIncenseRack", "copying: robeMenderBench paperRopes sutraChest", "council: teaTable~ roadMap cupShelf seatCushion~", "maps: roadMap drawingBoard townModel", "stars: nightSundial~ spyglassPost drawingBoard", "names: nameBoards lampIncenseRack sutraChest", "mending: robeMenderBench toolWall goodsBaskets");

        // The engine's words for a house (HouseTrades.Words, HouseKinds) and what is upstairs there.
        static readonly Dictionary<string, string> words = Turn("weaver: weaver", "scholar: scholar", "rich: residence", "farmer: farmer farm", "soldier: guard", "family: family house res home",
            "cloth: cloth tailorShop dyer", "herbs: pharmacy pillShop doctor", "pots: pottery potteryWorkshop furnitureShop", "goods: mixed shop beastSeller storage", "paper: paperMaker talismanSeller paperMill lanternMaker", "arms: weapons swordShop armourShop", "wine: wineShop",
            "valuables: moneychanger jewellery artifacts artifactWorkshop", "fish: fishmonger netShop", "smith: forge workshop", "wood: joiner carpenter", "old: antiqueShop pawnshop appraisal", "arrays: arrayShop", "guests: inn caravanserai", "tea: tea teahouse", "kitchen: restaurant", "bids: auctionHouse", "grain: mill granary loft barn shed");
        // Where a plain family lives by something else: by the beginning of its house's model.
        static readonly string[][] lands = { new[] { "hmCoast", "fisher" }, new[] { "hmIsles", "fisher" }, new[] { "hmFens", "fisher" }, new[] { "hmFrost", "hunter" }, new[] { "hmKunlun", "hunter" }, new[] { "hmWilds", "hunter" }, new[] { "hmJungle", "hunter" }, new[] { "hmMirage", "dry" }, new[] { "wtDust", "dry" }, new[] { "hmField", "soldier" } };
        // Building by building, from the first floor over the ground: what each floor is for. "-": left as it is.
        static readonly Dictionary<string, string[]> towers = Read("scriptureTower: copying sutras", "cloudPagoda: meditation sutras", "bellTemple: names", "cityGateGrand: quarters armoury council lookout", "redGate: quarters armoury council lookout", "drumTower: bells", "lakePagoda: sutras lookout", "wardBellTower: bells", "waterMill: grain", "canalMill: grain",
            "peakPagoda: sutras", "crossTower: maps quarters stores lookout", "tideTower: fisher", "cinderGate: lookout", "furnacePalace: council rich", "bloodHall: quarters", "bloodTower: soldier", "reedmoorPavilion: council lookout", "pearlPalace: rich", "lampHall: mending", "sunPagoda: sutras meditation lookout", "motherTree: council", "caravanserai: guests",
            // these have no rooms in the kit yet (in_*.py); each is dressed when they come
            "pillFurnaceTower: herbs stores", "pillSickHouse: herbs", "beastBirdLoft: grain", "thunderIronHall: armoury", "lampCouncil: council", "starTower: maps stars", "chartHall: maps", "masterTower: scholar", "soulTower: names meditation lookout", "bloodResidence: rich", "azureGuestHouse: guests", "lampNameHall: names", "mournersInn: guests", "needleHouse: weaver");

        static Dictionary<string, string[]> Read(params string[] lines) { var o = new Dictionary<string, string[]>(); foreach (var l in lines) { int c = l.IndexOf(':'); o[l.Substring(0, c)] = l.Substring(c + 1).Split(new[] { ' ' }, StringSplitOptions.RemoveEmptyEntries); } return o; }
        static Dictionary<string, string> Turn(params string[] lines) { var o = new Dictionary<string, string>(); foreach (var kv in Read(lines)) foreach (var w in kv.Value) o[w] = kv.Key; return o; }

        public static ICollection<string> Purposes { get { return purposes.Keys; } }
        public static ICollection<string> Towers { get { return towers.Keys; } }
        /// <summary>The purposes a house without a table of its own may have: one of them is taken when it is known whose house it is.</summary>
        public static readonly string[] Houses = new List<string>(new HashSet<string>(words.Values) { "fisher", "hunter", "dry", "soldier" }).ToArray();
        public static IEnumerable<string> Models { get { var o = new HashSet<string>(); foreach (var p in purposes.Values) foreach (var m in p) o.Add(m.TrimEnd('~')); return o; } }
        public static string[] ModelsOf(string purpose) { string[] o; return purposes.TryGetValue(purpose ?? "", out o) ? o : new string[0]; }

        /// <summary>What a floor of a tower, a gate or a palace is for (`storey` 1: the first over the ground), "" where its table leaves it, or null: it has no table and goes by who lives there.</summary>
        public static string Tower(string building, int storey) { string[] o; if (!towers.TryGetValue(building ?? "", out o)) return null; return storey < 1 || storey > o.Length || o[storey - 1] == "-" ? "" : o[storey - 1]; }

        /// <summary>What is upstairs with these people: by the first of the house's words that anybody here knows (`all`: "weapons mixed"), and for a plain family by the land its house is of.</summary>
        public static string Family(string all, string room)
        {
            string got = "family"; foreach (var w in (all ?? "").Split(' ')) { string p; if (words.TryGetValue(w, out p)) { got = p; break; } } if (got != "family") return got;
            room = (room ?? "").Substring((room ?? "").LastIndexOf('/') + 1); foreach (var l in lands) if (room.StartsWith(l[0], StringComparison.Ordinal)) return l[1]; return got;
        }

        // ------------------------------------------------------------------ the place for it

        /// <summary>The stairs of a building on one of its floors. `ramps`: the points of each, x y z x y z. Every stair that ends on the floor, or goes up from it, has a head there; one that goes up is stood round, not under.</summary>
        public static List<Head> Stairs(List<float[]> ramps, float floor, List<HouseKinds.Box> into)
        {
            var from = new List<Head>(); var up = new List<Head>();
            foreach (var r in ramps)
            {
                float lo = float.MaxValue, hi = float.MinValue; var b = new HouseKinds.Box { x0 = lo, y0 = lo, z0 = lo, x1 = hi, y1 = hi, z1 = hi };
                for (int i = 0; i + 2 < r.Length; i += 3) { b.x0 = Math.Min(b.x0, r[i]); b.x1 = Math.Max(b.x1, r[i]); b.y0 = Math.Min(b.y0, r[i + 1]); b.y1 = Math.Max(b.y1, r[i + 1]); b.z0 = Math.Min(b.z0, r[i + 2]); b.z1 = Math.Max(b.z1, r[i + 2]); }
                if (b.y1 - b.y0 < 0.3f) continue; /* a winding stair is of many short flights */ bool ends = Math.Abs(b.y1 - floor) < 0.35f, begins = !ends && Math.Abs(b.y0 - floor) < 0.35f; if (!ends && !begins) continue;
                // Which way it climbs: from the middle of all its points to the middle of the highest.
                float tx = 0f, tz = 0f; int n = 0; for (int i = 0; i + 2 < r.Length; i += 3) if (r[i + 1] > b.y1 - 0.08f) { tx += r[i]; tz += r[i + 2]; n++; } tx /= n; tz /= n; float cx = (b.x0 + b.x1) * 0.5f, cz = (b.z0 + b.z1) * 0.5f, dx = tx - cx, dz = tz - cz; bool along = Math.Abs(dx) > Math.Abs(dz); float way = along ? Math.Sign(dx) : Math.Sign(dz), half = (along ? b.x1 - b.x0 : b.z1 - b.z0) * 0.5f, off = (ends ? 1f : -1f) * way * (half + 0.35f);
                (ends ? from : up).Add(new Head { x = along ? cx + off : cx, z = along ? cz : cz + off });
                if (begins) { if (along) { if (way > 0f) b.x0 += 0.5f; else b.x1 -= 0.5f; } else if (way > 0f) b.z0 += 0.5f; else b.z1 -= 0.5f; b.y0 = floor; into.Add(b); }
            }
            from.AddRange(up); return from;
        }

        /// <summary>One floor of a room: what one can stand on there, what stops one, and where one must still get to.</summary>
        public sealed class Storey
        {
            const float Cell = 0.1f, Step = 0.32f, Tall = 1.45f, Over = 0.06f, Back = 0.04f, Stair = 0.95f, Lost = 0.5f;
            static readonly float[] Wide = { 0.22f, 0.34f }; // half of a body, and half of a way two could pass on

            readonly HouseKinds.Box[] all, walls; /* what reaches into this floor, and what of it a thing may have its back to */ readonly float floor, x0, z0; readonly int w, h; readonly bool[] ground; readonly bool[][] shut; readonly int[] queue; readonly bool[] seen; readonly List<HouseKinds.Box> put = new List<HouseKinds.Box>();
            readonly List<Head> heads; readonly List<HouseKinds.Mark> marks = new List<HouseKinds.Mark>(); readonly List<HouseKinds.Box> windows; readonly List<int>[] needs = new List<int>[2]; readonly int[] had = new int[2];
            /// <summary>Square metres one can walk about on, and square metres of furniture there was.</summary>
            public readonly float Walked, Furnished;
            public bool Any { get { return had[0] > 0; } }

            /// <summary>`boxes`: the room's furniture and inner walls with the building's own walls and floors. `lies`: how many of them, from the first, are the room's. `within`: x0, z0, x1, z1.</summary>
            public Storey(HouseKinds.Box[] boxes, int lies, HouseKinds.Mark[] places, List<Head> stairs, List<HouseKinds.Box> windows, float floor, float[] within)
            {
                all = Array.FindAll(boxes, b => b.y1 > floor + Over && b.y0 < floor + 3f); walls = Array.FindAll(all, b => b.y1 >= floor + 2f && b.y0 <= floor + 0.4f); this.floor = floor; this.windows = windows ?? new List<HouseKinds.Box>(); x0 = within[0]; z0 = within[1]; w = Math.Max(1, (int)Math.Round((within[2] - x0) / Cell)); h = Math.Max(1, (int)Math.Round((within[3] - z0) / Cell));
                ground = new bool[w * h]; shut = new[] { new bool[w * h], new bool[w * h] }; queue = new int[w * h]; seen = new bool[w * h]; heads = stairs;
                for (int i = 0; i < boxes.Length; i++)
                {
                    var b = boxes[i]; if (Math.Abs(b.y1 - floor) < 0.12f && b.x1 - b.x0 > 0.3f && b.z1 - b.z0 > 0.3f) Fill(ground, b, 0f, true);
                    if (Stops(b)) { for (int k = 0; k < 2; k++) Fill(shut[k], b, Wide[k], true); if (i < lies && b.y0 < floor + 0.2f && b.y1 < floor + 2.3f) Furnished += (b.x1 - b.x0) * (b.z1 - b.z0); }
                }
                foreach (var m in places) if (m.act != "use" && Math.Abs((m.act == "sleep" ? m.y - 0.5f : m.y) - floor) < 0.5f) marks.Add(m);
                for (int k = 0; k < 2; k++) { had[k] = Flood(k); needs[k] = new List<int>(); for (int i = 0; i < marks.Count; i++) if (Near(marks[i].x, marks[i].z, 1.05f)) needs[k].Add(i); for (int i = 0; i < heads.Count; i++) if (Near(heads[i].x, heads[i].z, 0.6f)) needs[k].Add(-1 - i); if (k == 0) Walked = had[0] * Cell * Cell; }
            }
            bool Stops(HouseKinds.Box b) { return b.y1 > floor + Step && b.y0 < floor + Tall; }
            void Fill(bool[] on, HouseKinds.Box b, float by, bool to)
            {
                int i0 = Math.Max(0, (int)Math.Ceiling((b.x0 - by - x0) / Cell - 0.5f)), i1 = Math.Min(w - 1, (int)Math.Floor((b.x1 + by - x0) / Cell - 0.5f)), j0 = Math.Max(0, (int)Math.Ceiling((b.z0 - by - z0) / Cell - 0.5f)), j1 = Math.Min(h - 1, (int)Math.Floor((b.z1 + by - z0) / Cell - 0.5f));
                for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++) on[j * w + i] = to;
            }
            /// <summary>How far one gets from the stair's head, in cells; `seen` has them.</summary>
            int Flood(int k)
            {
                Array.Clear(seen, 0, seen.Length); int n = 0, at = 0; var no = shut[k]; int start = -1; float best = 1.2f * 1.2f;
                foreach (var s in heads) { for (int j = 0; j < h; j++) for (int i = 0; i < w; i++) { if (no[j * w + i] || !ground[j * w + i]) continue; float dx = x0 + (i + 0.5f) * Cell - s.x, dz = z0 + (j + 0.5f) * Cell - s.z, d = dx * dx + dz * dz; if (d < best) { best = d; start = j * w + i; } } if (start >= 0) break; }
                if (start < 0) return 0; seen[start] = true; queue[n++] = start;
                for (; at < n; at++) { int c = queue[at], i = c % w, j = c / w; if (i > 0) Go(c - 1, no, ref n); if (i < w - 1) Go(c + 1, no, ref n); if (j > 0) Go(c - w, no, ref n); if (j < h - 1) Go(c + w, no, ref n); }
                return n;
            }
            void Go(int c, bool[] no, ref int n) { if (seen[c] || no[c] || !ground[c]) return; seen[c] = true; queue[n++] = c; }
            bool Near(float x, float z, float within)
            {
                int i0 = Math.Max(0, (int)((x - within - x0) / Cell)), i1 = Math.Min(w - 1, (int)((x + within - x0) / Cell)), j0 = Math.Max(0, (int)((z - within - z0) / Cell)), j1 = Math.Min(h - 1, (int)((z + within - z0) / Cell));
                for (int j = j0; j <= j1; j++) for (int i = i0; i <= i1; i++) if (seen[j * w + i]) { float dx = x0 + (i + 0.5f) * Cell - x, dz = z0 + (j + 0.5f) * Cell - z; if (dx * dx + dz * dz <= within * within) return true; }
                return false;
            }
            /// <summary>Every place and every stair is still got to that was got to before.</summary>
            public bool Whole() { for (int k = 0; k < 2; k++) { Flood(k); foreach (int n in needs[k]) if (n >= 0 ? !Near(marks[n].x, marks[n].z, 1.05f) : !Near(heads[-1 - n].x, heads[-1 - n].z, 0.6f)) return false; } return true; }

            struct Spot { public float x, z, score; public int turn; }

            /// <summary>Puts what belongs there into the room, as much as leaves it a room. `variant`: another house of the same sort begins further on in the list.</summary>
            public List<Put> Dress(string purpose, int variant, Func<string, HouseKinds.Size?> sizeOf)
            {
                var o = new List<Put>(); if (had[0] == 0) return o; var list = ModelsOf(purpose); float took = 0f, most = Math.Max(1.5f, Walked * 0.16f); int turn = list.Length > 2 && !list[0].EndsWith("~", StringComparison.Ordinal) ? variant % 2 : 0;
                for (int i = 0; i < list.Length && o.Count < 4; i++)
                {
                    string m = list[(i + turn) % list.Length]; bool open = m.EndsWith("~", StringComparison.Ordinal); if (open) m = m.TrimEnd('~'); var s = sizeOf(m); if (s == null || took + s.Value.w * s.Value.d > most && o.Count > 0) continue; Put p;
                    if (!Place(s.Value, open, out p)) continue; p.model = m; o.Add(p); took += s.Value.w * s.Value.d;
                }
                return o;
            }

            bool Place(HouseKinds.Size s, bool open, out Put got)
            {
                got = new Put(); var spots = new List<Spot>(); bool tall = s.h > 1.15f;
                for (int turn = 0; turn < 4; turn++)
                {
                    if (open && turn > 0) break; float hx = (turn % 2 == 0 ? s.w : s.d) * 0.5f, hz = (turn % 2 == 0 ? s.d : s.w) * 0.5f; int fx = turn == 1 ? 1 : turn == 3 ? -1 : 0, fz = turn == 0 ? 1 : turn == 2 ? -1 : 0;
                    for (int j = 0; j <= h; j++) for (int i = 0; i <= w; i++)
                    {
                        float x = x0 + i * Cell, z = z0 + j * Cell; if (x - hx < x0 || x + hx > x0 + w * Cell || z - hz < z0 || z + hz > z0 + h * Cell) continue; float wall = 0f;
                        if (!open) { wall = Behind(x, z, hx, hz, fx, fz); if (float.IsNaN(wall)) continue; x -= fx * (wall - Back); z -= fz * (wall - Back); }
                        if (!Stood(x - hx, z - hz, x + hx, z + hz)) continue;
                        if (!Clear(x - hx, z - hz, x + hx, z + hz, s.h) || AtStair(x, z, hx, hz) || AtMark(x, z, hx, hz) || tall && AtWindow(x, z, hx, hz)) continue;
                        spots.Add(new Spot { x = x, z = z, turn = turn, score = open ? Lonely(x, z, hx, hz) : Corner(x, z, hx, hz, fx, fz) });
                    }
                }
                spots.Sort((a, b) => { int c = b.score.CompareTo(a.score); if (c == 0) c = a.turn.CompareTo(b.turn); if (c == 0) c = a.z.CompareTo(b.z); return c != 0 ? c : a.x.CompareTo(b.x); }); int tried = 0; float lx = float.NaN, lz = 0f;
                foreach (var p in spots)
                {
                    if (!float.IsNaN(lx) && Math.Abs(p.x - lx) + Math.Abs(p.z - lz) < 0.25f) continue; if (++tried > 40) break; lx = p.x; lz = p.z; float hx = (p.turn % 2 == 0 ? s.w : s.d) * 0.5f, hz = (p.turn % 2 == 0 ? s.d : s.w) * 0.5f;
                    var b = new HouseKinds.Box { x0 = p.x - hx, x1 = p.x + hx, z0 = p.z - hz, z1 = p.z + hz, y0 = floor, y1 = floor + s.h }; if (!Keeps(b, p.turn, hx, hz, open)) continue;
                    put.Add(b); got.x = p.x; got.y = floor; got.z = p.z; got.yaw = p.turn * 90f; got.hx = hx; got.hz = hz; return true;
                }
                return false;
            }
            /// <summary>With this in its place one still gets everywhere, may stand before it, and no corner is shut off. It stays there if so.</summary>
            bool Keeps(HouseKinds.Box b, int turn, float hx, float hz, bool open)
            {
                if (!Stops(b)) return true; var was = new[] { (bool[])shut[0].Clone(), (bool[])shut[1].Clone() }; float x = (b.x0 + b.x1) * 0.5f, z = (b.z0 + b.z1) * 0.5f; bool ok = true; var held = new int[2];
                for (int k = 0; k < 2 && ok; k++)
                {
                    int under = 0; Flood(k); var before = (bool[])seen.Clone(); Fill(shut[k], b, Wide[k], true); for (int c = 0; c < before.Length; c++) if (before[c] && shut[k][c]) under++; int now = Flood(k); held[k] = now; if ((had[k] - under - now) * Cell * Cell > Lost) { ok = false; break; }
                    foreach (int n in needs[k]) if (n >= 0 ? !Near(marks[n].x, marks[n].z, 1.05f) : !Near(heads[-1 - n].x, heads[-1 - n].z, 0.6f)) { ok = false; break; }
                    if (ok && k == 0 && !open) { float fx = turn == 1 ? 1f : turn == 3 ? -1f : 0f, fz = turn == 0 ? 1f : turn == 2 ? -1f : 0f; ok = Near(x + fx * (hx + 0.35f), z + fz * (hz + 0.35f), 0.2f); }
                }
                if (!ok) { shut[0] = was[0]; shut[1] = was[1]; } else for (int k = 0; k < 2; k++) had[k] = held[k]; return ok;
            }
            bool Stood(float ax, float az, float bx, float bz) { for (float z = az + 0.05f; z < bz; z += 0.2f) for (float x = ax + 0.05f; x < bx; x += 0.2f) if (!On(x, z)) return false; return On(bx - 0.05f, bz - 0.05f) && On(ax + 0.05f, bz - 0.05f) && On(bx - 0.05f, az + 0.05f); }
            bool On(float x, float z) { int i = (int)((x - x0) / Cell), j = (int)((z - z0) / Cell); return i >= 0 && j >= 0 && i < w && j < h && ground[j * w + i]; }
            bool Clear(float ax, float az, float bx, float bz, float tall)
            {
                foreach (var b in all) if (b.y0 < floor + tall && b.y1 > floor + Over && b.x0 < bx && b.x1 > ax && b.z0 < bz && b.z1 > az) return false; foreach (var b in put) if (b.x0 < bx && b.x1 > ax && b.z0 < bz && b.z1 > az) return false; return true;
            }
            /// <summary>How far behind its back the wall is, or NaN: no wall there, or a gap in it. A cell's width is made up for.</summary>
            float Behind(float x, float z, float hx, float hz, int fx, int fz)
            {
                float far = float.NaN; for (int k = -1; k <= 1; k++)
                {
                    float px = fx == 0 ? x + k * hx * 0.85f : x - fx * hx, pz = fz == 0 ? z + k * hz * 0.85f : z - fz * hz, best = float.NaN;
                    foreach (var b in walls)
                    {
                        float d; if (fx != 0) { if (pz < b.z0 || pz > b.z1) continue; d = fx > 0 ? px - b.x1 : b.x0 - px; } else { if (px < b.x0 || px > b.x1) continue; d = fz > 0 ? pz - b.z1 : b.z0 - pz; }
                        if (d > -0.001f && d < Cell + Back && (float.IsNaN(best) || d < best)) best = d;
                    }
                    if (float.IsNaN(best) || k > -1 && Math.Abs(best - far) > 0.02f) return float.NaN; far = best;
                }
                return far;
            }
            bool AtStair(float x, float z, float hx, float hz) { foreach (var s in heads) { float dx = Math.Max(0f, Math.Abs(s.x - x) - hx), dz = Math.Max(0f, Math.Abs(s.z - z) - hz); if (dx * dx + dz * dz < Stair * Stair) return true; } return false; }
            bool AtMark(float x, float z, float hx, float hz) { foreach (var m in marks) { float dx = Math.Max(0f, Math.Abs(m.x - x) - hx), dz = Math.Max(0f, Math.Abs(m.z - z) - hz); if (dx * dx + dz * dz < 0.36f) return true; } return false; }
            bool AtWindow(float x, float z, float hx, float hz) { foreach (var b in windows) if (b.y1 > floor + 0.5f && b.y0 < floor + 2.2f && b.x0 < x + hx && b.x1 > x - hx && b.z0 < z + hz && b.z1 > z - hz) return true; return false; }
            /// <summary>In a corner or beside what stands there already, and not all of it on one side of the floor.</summary>
            float Corner(float x, float z, float hx, float hz, int fx, int fz)
            {
                float score = 0f; for (int k = -1; k <= 1; k += 2)
                {
                    float px = fx == 0 ? x + k * (hx + 0.12f) : x, pz = fz == 0 ? z + k * (hz + 0.12f) : z; bool by = !On(px, pz); if (!by) foreach (var b in all) if (b.y1 > floor + 0.35f && b.y0 < floor + 0.4f && px > b.x0 && px < b.x1 && pz > b.z0 && pz < b.z1) { by = true; break; } if (by) score += 1f;
                }
                foreach (var b in put) { float dx = (b.x0 + b.x1) * 0.5f - x, dz = (b.z0 + b.z1) * 0.5f - z; score -= 0.6f / (0.6f + (float)Math.Sqrt(dx * dx + dz * dz)); } foreach (var s in heads) { float dx = s.x - x, dz = s.z - z; score += 0.05f * Math.Min(4f, (float)Math.Sqrt(dx * dx + dz * dz)); } return (float)Math.Round(score, 3);
            }
            /// <summary>In the middle of the free floor, by the others of its sort.</summary>
            float Lonely(float x, float z, float hx, float hz)
            {
                float near = 9f; foreach (var b in all) if (Stops(b)) { float dx = Math.Max(0f, Math.Max(b.x0 - x, x - b.x1) - hx), dz = Math.Max(0f, Math.Max(b.z0 - z, z - b.z1) - hz); near = Math.Min(near, (float)Math.Sqrt(dx * dx + dz * dz)); } float score = Math.Min(near, 1.6f);
                foreach (var b in put) { float dx = (b.x0 + b.x1) * 0.5f - x, dz = (b.z0 + b.z1) * 0.5f - z, d = (float)Math.Sqrt(dx * dx + dz * dz); if (d < hx * 2f + 0.5f) return -9f; score -= 0.15f * d; } return (float)Math.Round(score, 3);
            }
        }
    }
}
