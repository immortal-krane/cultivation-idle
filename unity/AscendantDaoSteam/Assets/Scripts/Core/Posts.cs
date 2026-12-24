// The places in a room or a yard where something is done, each beside the thing it is done at: a forge, a counter, a shelf, a
// bed. One person to a post. Whoever finds theirs taken, gone or out of reach takes the next best, and at last none.
// Pure, so that it can be tried without Unity; which mark of a room is which post is WorkPost.cs.
using System;

namespace AscendantDao.Game
{
    public enum PostKind : byte { None, Counter, Forge, Stove, Shelf, Loom, Desk, Seat, Bed, Mat, Well, Board, Goods, Altar, Bench, Stand, /* out of doors */ Rack, Field, Boat }

    public sealed class Posts
    {
        struct Post { public PostKind kind; public bool barred; public int holder; }
        const int Nobody = -1;
        Post[] all; int count;

        public Posts(int room) { all = new Post[Math.Max(1, room)]; }
        public int Count { get { return count; } }
        /// <summary>`reached`: somebody can walk up to it.</summary>
        public int Add(PostKind kind, bool reached) { if (count == all.Length) Array.Resize(ref all, count * 2); all[count] = new Post { kind = kind, barred = !reached, holder = Nobody }; return count++; }
        public PostKind Kind(int i) { return i < 0 || i >= count ? PostKind.None : all[i].kind; }
        public int Holder(int i) { return i < 0 || i >= count ? Nobody : all[i].holder; }
        public bool Barred(int i) { return i < 0 || i >= count || all[i].barred; }
        /// <summary>It is not there any more, or is again: whoever was at it looks for another.</summary>
        public void Bar(int i, bool barred) { if (i < 0 || i >= count) return; all[i].barred = barred; if (barred) all[i].holder = Nobody; }
        public int Of(int who) { for (int i = 0; i < count; i++) if (all[i].holder == who) return i; return -1; }
        public void Leave(int who) { for (int i = 0; i < count; i++) if (all[i].holder == who) all[i].holder = Nobody; }
        /// <summary>This one and no other, whoever is there: for somebody whose place it is. Who had to go for them, or -1.</summary>
        public int Claim(int i, int who) { if (i < 0 || i >= count) return Nobody; int was = all[i].holder; if (was == who) return Nobody; Leave(who); all[i].holder = who; return was; }

        /// <summary>
        /// A free post of the first kind there is one of, or -1. They keep the one they have while it is of the best kind to be had. Each begins to look
        /// at another place in the row, so that two shelves are not always used from the left.
        /// </summary>
        public int Seek(int who, PostKind[] wants, int from = 0)
        {
            int mine = Of(who);
            foreach (var want in wants)
            {
                if (mine >= 0 && !all[mine].barred && all[mine].kind == want) return mine;
                for (int k = 0; k < count; k++)
                {
                    int i = (int)(((long)from + k) % count); if (i < 0) i += count; if (all[i].kind != want || all[i].barred || all[i].holder != Nobody) continue;
                    if (mine >= 0) all[mine].holder = Nobody; all[i].holder = who; return i;
                }
            }
            if (mine >= 0) all[mine].holder = Nobody; return -1;
        }

        static readonly PostKind[] Sleep = { PostKind.Bed }, Eat = { PostKind.Seat, PostKind.Bench, PostKind.Desk, PostKind.Stand }, Cook = { PostKind.Stove, PostKind.Stand }, Rest = { PostKind.Seat, PostKind.Desk, PostKind.Mat, PostKind.Bench, PostKind.Stand, PostKind.Loom, PostKind.Stove },
            Still = { PostKind.Mat, PostKind.Seat, PostKind.Desk, PostKind.Stand }, Read = { PostKind.Desk, PostKind.Shelf, PostKind.Seat, PostKind.Mat, PostKind.Stand }, Train = { PostKind.Stand, PostKind.Mat, PostKind.Seat },
            Smith = { PostKind.Forge, PostKind.Bench, PostKind.Counter, PostKind.Stand, PostKind.Stove }, Counter = { PostKind.Counter, PostKind.Goods, PostKind.Shelf, PostKind.Stand }, Heal = { PostKind.Counter, PostKind.Shelf, PostKind.Stove, PostKind.Stand }, Books = { PostKind.Shelf, PostKind.Counter, PostKind.Desk, PostKind.Stand },
            Weave = { PostKind.Loom, PostKind.Desk, PostKind.Bench, PostKind.Seat }, Host = { PostKind.Counter, PostKind.Stove, PostKind.Stand }, Serve = { PostKind.Altar, PostKind.Mat, PostKind.Stand }, Papers = { PostKind.Desk, PostKind.Board, PostKind.Seat, PostKind.Stand }, Carry = { PostKind.Goods, PostKind.Stand }, Tend = { PostKind.Stove, PostKind.Goods, PostKind.Shelf, PostKind.Altar, PostKind.Stand, PostKind.Bench }, Any = { PostKind.Loom, PostKind.Desk, PostKind.Seat, PostKind.Bench, PostKind.Stand, PostKind.Stove };

        /// <summary>What somebody of a trade looks for when they do this under a roof, best first.</summary>
        public static PostKind[] Wants(Trade trade, Does does)
        {
            switch (does)
            {
                case Does.Sleep: return Sleep; case Does.Cook: return Cook; case Does.Meal: case Does.Talk: case Does.Feast: return Eat; case Does.Sit: return Still; case Does.Study: return Read; case Does.Train: return Train; case Does.Chores: return Tend; case Does.Home: case Does.Market: return Rest;
            }
            switch (trade)
            {
                case Trade.Smith: return Smith; case Trade.Shopkeeper: return Counter; case Trade.Pharmacist: return Heal; case Trade.Librarian: return Books; case Trade.Weaver: return Weave; case Trade.Host: return Host; case Trade.Monk: return Serve; case Trade.Scholar: case Trade.Elder: return Papers; case Trade.Porter: case Trade.Farmer: case Trade.Fisher: return Carry; case Trade.Disciple: return Train;
            }
            return Any;
        }

        /// <summary>By the name a piece of furniture has in the kit, or in a room's list of things, what is done at it.</summary>
        public static PostKind KindOf(string thing)
        {
            switch (thing)
            {
                case "counter": case "catalogue": case "backroom": return PostKind.Counter;
                case "anvil": case "forge": case "bellows": case "vice": case "smithy": return PostKind.Forge;
                case "stove": case "range": case "hearth": case "cauldron": case "furnace": case "vat": case "gluepot": case "kiln": return PostKind.Stove;
                case "shelf": case "shelves": case "books": case "drawers": case "rack": case "cabinet": case "stairs": return PostKind.Shelf;
                case "loom": case "wheel": return PostKind.Loom;
                case "desk": case "records": case "scales": case "map": case "exam": case "guestbook": return PostKind.Desk;
                case "table": case "tea": case "seat": case "stool": case "chair": return PostKind.Seat;
                case "bench": case "workbench": return PostKind.Bench;
                case "bed": return PostKind.Bed; case "cushion": case "mat": return PostKind.Mat; case "well": return PostKind.Well; case "board": case "rostrum": return PostKind.Board;
                case "sacks": case "boxes": case "goods": case "barrels": case "chest": return PostKind.Goods; case "altar": case "bowl": case "bell": return PostKind.Altar;
            }
            return PostKind.None;
        }

        /// <summary>The same for what stands out of doors, by the kit's own name for it (Editor/OutdoorPosts.cs). There is no loom among it yet.</summary>
        public static PostKind OutOfDoors(string thing)
        {
            if (string.IsNullOrEmpty(thing)) return PostKind.None; if (thing.EndsWith("Well", StringComparison.Ordinal)) return PostKind.Well; if (thing.StartsWith("goods", StringComparison.Ordinal)) return PostKind.Goods; if (thing.StartsWith("stall", StringComparison.Ordinal)) return PostKind.Counter;
            switch (thing)
            {
                case "artifactForge": case "smelter": return PostKind.Forge; case "alchemyFurnace": case "campFire": case "dyeVatBlue": case "dyeVatRed": return PostKind.Stove; case "teaAwning": return PostKind.Counter;
                case "stoneQuern": case "chopBlock": case "woodPile": return PostKind.Bench; case "oreHeap": case "oreCart": return PostKind.Goods; case "fishRack": case "netRack": case "hideRack": case "dyeRack": case "herbTrays": return PostKind.Rack;
                case "vegBed": return PostKind.Field; case "beastYard": case "waterTrough": return PostKind.Stand; case "ferryBoat": case "junkOpen": case "junkRedOpen": case "junkReefedOpen": return PostKind.Boat;
            }
            return PostKind.None;
        }
        /// <summary>What a household does for itself at such a place, on a day off: whoever has it at other hours is at their living.</summary>
        public static bool Household(PostKind k) { return k == PostKind.Well || k == PostKind.Field || k == PostKind.Bench; }
        /// <summary>Seconds between two strokes at it, at least; as long again at most.</summary>
        public static float Beat(PostKind k) { return k == PostKind.Forge ? 3.5f : k == PostKind.Rack || k == PostKind.Bench ? 6f : k == PostKind.Stove ? 7f : 8f; }
    }

    /// <summary>
    /// From one place in a room to another on foot. Every place has its own way from the door, tried when the room was made, and nothing else is known
    /// of the floor: so one goes back along one's own as far as the two are the same, and on along the other.
    /// </summary>
    public static class WayBetween
    {
        /// <summary>How many points there are to go to; 0: the two ways have nothing in common. `shared`: how many points they begin with alike.</summary>
        public static int Steps(int a, int b, int shared) { return shared < 1 || shared > a || shared > b ? 0 : a - shared + 1 + (b - shared) + 1; }
        /// <summary>The k-th of them: a point of the first way, or `other`: of the second, whose index past its end is the place itself.</summary>
        public static int Step(int k, int a, int shared, out bool other) { int back = a - shared + 1; other = k >= back; return other ? shared + k - back : a - 1 - k; }
    }
}
