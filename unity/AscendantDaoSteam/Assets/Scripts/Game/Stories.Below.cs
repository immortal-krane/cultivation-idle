// Things to look at in the caves and mines: three to five in each, asked with the use key as a story's own are
// (Stories.cs). They say what is there to be seen and no more: no tale is told, nothing is found, nothing is paid and
// nothing is kept. Each is asked once on every way down.
//
// Points are as the cavern's own plan writes them (art/blender/steamkit/caverns.py, caves.py, cave_*.py, court.py):
// x, y into the hill, z up. In the game the x and y are turned about (as HermitsTea's cup in Wonders.cs).
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        static Beat See(string name, float x, float y, float z, float within, string ask, string line, string verb = "look")
        {
            return new Beat { name = name, cave = new Vector3(-x, z, -y), within = within, verb = verb, ask = ask, line = line };
        }

        /// <summary>By the cavern that came (Underground.Room). `cavernMine` lies under several lands, each in its own rock with its own ore: its words name neither.</summary>
        internal static readonly Dictionary<string, Beat[]> Caves = new Dictionary<string, Beat[]>
        {
            { "cavernMine", new[] {
                See("hoist", -3.2f, 31.2f, 0f, 2.8f, "Look at the hoist", "The shaft is boarded over. The rope still goes down between the planks."),
                See("rails", 24.6f, 32.7f, -4.15f, 2.3f, "Look at the cart", "The rails end here. What is dug further down is carried up to them by hand."),
                See("water", 4.6f, 55.4f, -6.4f, 3.6f, "Look into the water", "Water has filled the end of the old level. The floor slopes on down under it.") } },
            { "cavernSpring", new[] {
                See("shrine", -4.6f, 24.2f, -0.8f, 2f, "Look at the shrine", "A small tablet on a stone, and two red candles before it. Somebody still comes."),
                See("stones", -1.1f, 29f, -0.8f, 1.5f, "Look at the stepping stones", "Eight stones across the pool, set one stride apart."),
                See("sky", 2.4f, 31.6f, -0.8f, 1.8f, "Look up", "The rock is open above the pool, all the way up to the sky.") } },
            { "cavernDen", new[] {
                See("skull", 4.6f, 28.8f, 0.3f, 1.9f, "Look at the skull", "It had horns like an ox. Something brought it all this way in."),
                See("bones", -3.6f, 25f, 0.3f, 1.8f, "Look at the bones", "Long bones, picked clean, all over the floor."),
                See("bed", -10.6f, 31.4f, 0.9f, 2.2f, "Look at the straw", "Straw, trodden into a bed. It is wider than you are tall.") } },
            { "cavernHermit", new[] {
                See("scrolls", -6.5f, 24.35f, 1.6f, 1.8f, "Look at the scrolls", "Five scrolls lie side by side. The middle one is worn thin at the edges."),
                See("pool", 3.1f, 24.4f, 1.6f, 2.5f, "Look into the pool", "A small, still pool, with dew lotus growing along its edge."),
                See("sky", 0.4f, 22.4f, 1.6f, 3.4f, "Look up", "A round of open sky, straight above the mat.") } },
            { "cavern_kilnrow", new[] {
                See("bricks", 5.5f, 26f, -0.6f, 2.2f, "Look at the bricks", "Stacked with gaps between them, so the air can dry them. The darker ones have been through the fire."),
                See("pillar", -3.5f, 28.4f, -0.6f, 2.4f, "Look at the pillar", "Nobody built this. They dug round it and left it standing, to hold up the roof."),
                See("jars", -11.1f, 39f, -0.8f, 1.7f, "Look at the jars", "The jars come up to your chest. Most still have their lids on."),
                See("sherds", -12.6f, 45.6f, -0.8f, 1.8f, "Look at the pieces", "Only one jar has broken. Someone has gathered all the pieces.") } },
            { "cavern_kunlun", new[] {
                See("pillar", 2.75f, 20f, 0f, 2.2f, "Look at the pillar", "A gate pillar, finished, with a ram's horns on it and the ropes still round it. Nobody came to fetch it."),
                See("stone", 1.4f, 48.2f, -3f, 2.2f, "Look at the hanging stone", "It was lifted just clear of the floor, and left hanging."),
                See("years", -26.4f, 31.2f, 2.4f, 2.2f, "Read the wall", "One line cut for every year, and every tenth one longer. There are a hundred and sixty-five. The last is still white.", "read"),
                See("chisels", -23.4f, 32.5f, 2.4f, 1.6f, "Look at the table", "Three chisels, laid out side by side.") } },
            { "cavern_fallenBattlefield", new[] {
                See("fall", 0f, 26.2f, -1.2f, 2.2f, "Look at the fallen rock", "The roof came down here, timbers and all. The tunnels go round it on both sides."),
                See("basket", 8.4f, 30.4f, -1.8f, 1.9f, "Look in the basket", "Spearheads. They come out of the rock along with the iron."),
                See("brushwood", -3.7f, 44.1f, -2.4f, 2.4f, "Look at the brushwood", "Packed tight round the props, with jars of oil beside it. Nobody ever lit it."),
                See("table", 0f, 33.85f, -2.2f, 1.9f, "Look at the table", "Four bowls on the table, and four beds.") } },
            { "cavern_soulValley", new[] {
                See("gap", -5f, 24f, 0f, 2.3f, "Look through the gap", "Old jars in rows, and a lamp among them. One of the places is empty."),
                See("jug", -1.2f, 46.6f, -2f, 1.9f, "Look at the jar", "It stands open beside the spring, for anybody who is thirsty."),
                See("stream", 5.15f, 30.4f, -0.55f, 2f, "Look down", "The stream runs below, and the path goes along the far side of it.") } },
            { "cavernCourt", new[] {
                See("tablets", 0f, 11.1f, 0f, 2f, "Look at the tablets", "Three clay tablets, laid before an empty seat."),
                See("shelves", -8f, 13.5f, 0f, 1.8f, "Look at the shelves", "Clay tablets, set on edge, row upon row. Every one is a judgement."),
                See("guard", -2.12f, 20.6f, 0f, 1.9f, "Look at the guard", "Stone, down to the folds of the robe. There are eight of them, four to a side."),
                See("tomb", 0f, 42.2f, 0f, 2.6f, "Look into the tomb", "Empty. The lid lies where it was thrown down."),
                See("rope", 3.7f, 38.6f, 0f, 1.9f, "Look at the rope", "A rope, a basin and a lamp. Whoever broke in here left them.") } },
            { "cavernIceDen", new[] {
                See("wall", 3.6f, 9f, 0.1f, 2f, "Look at the wall", "Rubbed smooth on both sides, as high as your shoulder. Something goes in and out here, and it only just fits."),
                See("ring", 0f, 22.6f, -0.6f, 2.6f, "Look at the ring in the ice", "Its own weight wore this into the ice, turn upon turn. It lies down in the same place every winter."),
                See("skin", -3.8f, 26.4f, 0f, 1.8f, "Look at the skin", "Last year's skin, shed whole and torn in two places. You could crawl through it."),
                See("cairn", -12.4f, 17.6f, 0.2f, 1.9f, "Look at the cairn", "A pack, a rope, two staffs, and a cairn as high as your hip. This is the last one. They built it in here.") } },
            { "cavernNoonTomb", new[] {
                See("jars", 4.4f, 13f, -1.8f, 1.9f, "Look into the jars", "Water jars, more than thirty of them. Every one is dry."),
                See("skins", -3f, 17.3f, -1.8f, 1.9f, "Look at the water skins", "Caravan skins, hung up in a row. Not one of them has a hole in it."),
                See("walk", 2.6f, 23.7f, -1.8f, 1.6f, "Look at the floor", "A path worn into the stone, round and round the dry basin. One pair of feet made it."),
                See("lid", 0.9f, 32.8f, -1.8f, 1.9f, "Look at the lid", "The scratches are on the underside. It was pushed off from inside.") } },
            { "cavernCircle", new[] { // cellars.py: thirteen low stones about a still pool; the second is told to whoever sits down in the gap of the ring (Acts.Below)
                See("stones", 0f, 14.6f, -0.8f, 2.3f, "Look at the stones", "Thirteen, and every one of them faces in."),
                new Beat { name = "sit", seat = "the round room under the Circle", sat = 4f, line = "You sit where the circle has left room. Nobody turns away from you." } } },
        };

        /// <summary>The same for two rooms whose words wait for the owner (docs/world-plan/finish/WORDS-lands-c-2.md): asked only with -waitingwords, until a yes makes AllCaves true.</summary>
        static readonly Dictionary<string, Beat[]> CavesWaiting = new Dictionary<string, Beat[]>
        {
            { "cavernJaw", new[] {
                See("tooth", -2.4f, 15.6f, -1.9f, 1.8f, "Look at the root", "The root of a tooth, thicker than you are. It goes through the roof and on down into the floor."),
                See("shells", 1.2f, 15.8f, -1.9f, 1.5f, "Look at the shells", "Seven shells, laid in a line where the highest water stops."),
                See("net", -1.5f, 18f, -1.9f, 1.4f, "Look at the net", "A net, pulled up out of the wet. The lamp beside the mat has gone out.") } },
            { "cavernWreckHold", new[] {
                See("chest", -1.85f, 3.4f, 0f, 1.7f, "Look at the chest", "A sea chest, close by the hole you came in by. Nobody has carried it off."),
                See("mast", 0.9f, 4.8f, 0f, 1.4f, "Look up", "A square of sky, where a mast once stood."),
                See("line", 0f, 12.4f, -0.24f, 1.8f, "Look at the walls", "A dark line runs round the hold, as high as your knee. The tide comes up to it.") } }
        };
        const bool AllCaves = true;
        static bool HeldWords { get { return heldWords ?? (heldWords = AllCaves || Route.Flag("-waitingwords")).Value; } } static bool? heldWords;

        static bool Dumb { get { return dumb ?? (dumb = Route.Flag("-noreads")).Value; } } static bool? dumb; // to see the game, and the check, without them
        string below = ""; Beat[] things;

        /// <summary>For the checks: the beat asked now.</summary>
        public string Asking_ { get { return asking != null ? asking.key : ""; } }

        /// <summary>What there is to look at in the cavern that came. A mine a land has of its own (mines.py: `cavern_<land>`) is the shared one in other clothes, and its three things lie where they always did.</summary>
        internal static bool Sights(Underground u, out Beat[] things) { return Caves.TryGetValue(u.Room, out things) || HeldWords && CavesWaiting.TryGetValue(u.Room, out things) || clothed.Contains(u.Room) && Caves.TryGetValue("cavernMine", out things); }
        static readonly HashSet<string> clothed = new HashSet<string> { "cavern_emberWastes", "cavern_mirageSands", "cavern_frostpeak", "cavern_cloudpiercer", "cavern_leviathanCoast" }; // and no other: Soul Valley's, Kunlun's and the Battlefield's have a shape of their own

        static void NameCaves() { foreach (var all in new[] { Caves, CavesWaiting }) foreach (var c in all) foreach (var b in c.Value) { b.story = c.Key; b.key = c.Key + "/" + b.name; } }

        /// <summary>Which of the cavern's things is asked where they stand; null above ground and wherever something else has the key.</summary>
        Beat Below(Rig rig, Vector3 you)
        {
            var u = Underground.Now; string room = u != null && u.Loaded ? u.Room : "";
            if (room != below)
            {
                if (things != null) foreach (var b in things) shown.Remove(b.key); // the next way down they are asked again
                below = room; if (Dumb || room == "" || !Sights(u, out things)) things = null;
            }
            if (things != null) foreach (var b in things) if (b.seat.Length > 0 && b.seat == seatAt && Time.unscaledTime - seatSince >= (Loud ? 1f : b.sat)) Later(b, 0f);
            if (things == null || rig.walker.Drawn || rig.walker.riding != null || Acts.Working || Acts.Here != null && Acts.Here.Says || Hunts.Here != null && (Hunts.Here.Says || Hunts.Here.Threatened)) return null;
            Beat best = null; float least = float.MaxValue; var frame = u.Plan.transform; var eye = Camera.main; var ahead = eye != null ? eye.transform.forward : Vector3.zero; ahead.y = 0f; ahead.Normalize();
            foreach (var b in things)
            {
                if (b.seat.Length > 0 || shown.Contains(b.key)) continue; var at = frame.TransformPoint(b.cave); if (Mathf.Abs(at.y - you.y) > 1.4f) continue;
                float d = Flat(at, you); if (d > b.within || d >= least) continue;
                var to = at - you; to.y = 0f; if (d > 0.8f && b.ask != "Look up" && ahead != Vector3.zero && Vector3.Dot(to / d, ahead) < 0.5f) continue; // one looks at it: it lies within sixty degrees of straight ahead, or they stand on it; one looks up whichever way one faces
                least = d; best = b;
            }
            return best;
        }
    }
}
