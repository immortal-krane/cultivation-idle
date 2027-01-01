// The small stories, first half: numbers 2 to 39 of the drafts (unity/out/handover/world-overhaul/ledger/drafts), Azure Foothills to
// Kunlun with one of the Fens and two of Cloudpiercer. The words are the owner's own, of 29 December 2026, letter for letter.
// 1 is the same as 22 and 3 the same as 34; 9, 10 and 11 are in the second half (Stories.SmallB.cs).
//
// A line that no key asks for comes by itself. Which pieces wait for a thing the kit has not got yet is in
// docs/world-plan/finish/SMALL-STORIES-PROPS.md. Points are east and north as the plans write them.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        static partial void SmallA(List<Story> stories, List<Prop> things, List<Body> people)
        {
            Vector2 At(float e, float n) { return new Vector2(e, n); }

            // ================================================================ Azure Foothills
            // 12. It goes on after the tale of the same name; the cave has its floor in its own frame (caverns.py, hermit).
            stories.Add(new Story { id = "cupGuest", land = "azureFoothills", title = "The Cup Still Warm", beats = new[]
            {
                new Beat { name = "bowl", prop = "cupGuest/bowl", within = 1.6f, verb = "look", ask = "Look at the second bowl", line = "A second bowl, upside down, and dry. It stands where a guest would sit." },
                new Beat { name = "wall", prop = "cupGuest/strokes", within = 1.9f, verb = "look", ask = "Look at the wall", line = "Small strokes, in fives. He was counting something. The last five has only four." },
                new Beat { name = "mat", after = "bowl, wall", seat = "seat_cavernHermit", sat = 10f, line = "From here you see what he saw: the way in. He was not hiding. He was waiting for somebody." },
            } });
            things.Add(new Prop { id = "cupGuest/bowl", land = "azureFoothills", model = "bowlTurned", room = "cavernHermit", cave = InCave(-0.25f, 19.8f, 1.6f) });
            things.Add(new Prop { id = "cupGuest/strokes", land = "azureFoothills", model = "strokesWall", room = "cavernHermit", cave = InCave(4.3f, 19.4f, 1.6f), up = 1.05f, face = 116f });

            // 13. Tent, boots and sticks stand there since World-e2; either end can come first.
            stories.Add(new Story { id = "smallBoots", land = "azureFoothills", title = "Small Boots", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", unless = "secret|azureCairn", line = "Every year an outer disciple is missing on the morning of the examination. Most of them turn up at their mothers'." },
                new Beat { name = "boots", point = true, en = At(794.7f, 661.1f), within = 2.2f, verb = "look", ask = "Look at the boots", line = "Small boots, side by side, with the laces tucked in. Nobody who does that means to be long." },
                new Beat { name = "sticks", point = true, en = At(765.4f, 632.2f), within = 2.2f, verb = "look", ask = "Look at the walking sticks", line = "One for everybody who went up without it. The shortest is still quite new." },
                new Beat { name = "cairn", found = "azureCairn", line = "She wrote: if I don't come back. The boots by the falls would have been about her size." },
                new Beat { name = "lace", point = true, en = At(794.7f, 661.1f), within = 2.2f, needs = "secret|azureCairn", after = "boots", verb = "look", ask = "Look at the boots", line = "You tuck one lace back in. The examination is still open.", note = End },
            } });

            // 14.
            stories.Add(new Story { id = "hookInIt", land = "azureFoothills", title = "A Hook Already in It", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(-540f, -220f), within = 130f, unless = "secret|azureChest", line = "I had a carp last week with a hook in it already. Spirit copper. My father lost a hook like that before I was born, and the carp was not a year old." },
                new Beat { name = "falls", seat = "the seat by Twin Falls", sat = 8f, unless = "secret|azureChest", line = "Below the falls the fish stand in the current, all facing up. For a moment, in one of them, something copper catches the light." },
                new Beat { name = "box", found = "azureChest", line = "You count the hooks. There is a place for twelve, and there are ten. One is in Riverside.", note = End },
            } });

            // 15. In Merchant town, by the road that comes in from Red Dust.
            stories.Add(new Story { id = "twelveJars", land = "azureFoothills", title = "Twelve Jars", things = "chalk", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(640f, -40f), within = 120f, line = "The sect sends down for twelve jars of oil and flies off with them. Paid, they say. By whom? To whom? They are always already in the air." },
                new Beat { name = "paid", body = "twelveJars/disciple", within = 2.7f, verb = "talk", ask = "Speak with the disciple", who = "A disciple", line = "I paid. I remember it, because I had to borrow two of the stones. Now I am a thief in front of forty mules." },
                new Beat { name = "eave", prop = "twelveJars/chalk", within = 2.4f, verb = "look", ask = "Look under the eave", line = "Chalk, where the rain does not reach. Twelve strokes, a sword, and the word 'paid'. It is the yard boy's hand. Nobody has asked the yard boy." },
                new Beat { name = "sorry", spoke = "towns", point = true, en = At(640f, -40f), within = 120f, after = "eave", line = "So he paid. I said it very loudly, too. How does one beg the pardon of somebody who can fly?", note = End },
            } });
            people.Add(new Body { id = "twelveJars/disciple", land = "azureFoothills", look = "discipleMale", en = At(668f, -52f), face = 270f, from = 7f, until = 19f, bar = "sorry", barNights = 1 });
            things.Add(new Prop { id = "twelveJars/chalk", land = "azureFoothills", model = "chalkWall", en = At(678f, -66f), face = 315f });

            // 16. The tea lane by the Lotus Pond.
            stories.Add(new Story { id = "stillOwing", land = "azureFoothills", title = "Still Owing", beats = new[]
            {
                new Beat { name = "seller", spoke = "towns", point = true, en = At(153f, -135f), within = 28f, needs = "hidden|hpHermitsCave", who = "The tea seller", line = "A cup half full, in a cave, and still warm? With a chip in the foot? Then he has not finished. That is one of ours. It is in the oldest book that we have, on the first page, under 'owing'." },
                new Beat { name = "foot", room = "cavernHermit", cave = InCave(-0.08f, 20.52f, 1.86f), within = 1.7f, after = "seller", verb = "look", ask = "Look at the foot of the cup", line = "There is the chip. You put it back exactly where it stood. It is not paid for.", note = End },
            } });

            // 17. One day long, and the morning after.
            stories.Add(new Story { id = "atNine", land = "azureFoothills", title = "He Did It at Nine", beats = new[]
            {
                new Beat { name = "early", body = "atNine/student", within = 2.9f, from = 6f, until = 8f, bar = "dusk", verb = "talk", ask = "Speak with the student", line = "The founder did it at nine years old. I am nineteen. So I have begun early." },
                new Beat { name = "noon", body = "atNine/student", within = 2.9f, from = 11.5f, until = 13.5f, bar = "dusk", verb = "talk", ask = "Speak with the student", line = "Four hundred and six. It hums when you hit it properly. Or that is my arm." },
                new Beat { name = "dusk", body = "atNine/student", within = 2.9f, from = 17f, until = 20f, verb = "talk", ask = "Speak with the student", line = "It is like a mirror. I have looked at it all day, and only now seen how I stand. My left foot is a disgrace." },
                new Beat { name = "foot", body = "atNine/student", within = 2.9f, from = 6f, until = 12f, after = "dusk", nights = 1, verb = "talk", ask = "Speak with the student", line = "I am not here to split it. I am here for the foot.", note = End },
            } });
            people.Add(new Body { id = "atNine/student", land = "azureFoothills", look = "discipleMale", site = "swordTestingStone", ahead = 1.6f, side = 1.3f, drills = true, from = 6f, until = 15f });
            people.Add(new Body { id = "atNine/student", land = "azureFoothills", look = "discipleMale", site = "swordTestingStone", ahead = 1.6f, side = 1.3f, rest = "Crouch", still = true, from = 15f, until = 20.5f });

            // ================================================================ Willowmere
            // 18. It stops once Mud-Jaw is dead.
            stories.Add(new Story { id = "boatsBack", land = "willowmere", title = "The River Gives Boats Back", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(-2690f, -1400f), within = 120f, unless = "lair|terror_willowmere", line = "Two ferries this year. The river took them, people say. But the river gives boats back. It always has. These it kept." },
                new Beat { name = "oar", point = true, en = At(-2250.9f, -966.6f), within = 2.6f, unless = "lair|terror_willowmere", verb = "look", ask = "Look at the oar", line = "The grip is worn to one pair of hands. Somebody carried it up here and stood it where the water could not have it." },
                new Beat { name = "post", prop = "boatsBack/post", within = 2.2f, unless = "lair|terror_willowmere", verb = "look", ask = "Look at the post", line = "Three ropes were tied here. One was untied. Two were not." },
                new Beat { name = "bell", prop = "boatsBack/post", within = 2.2f, after = "post", unless = "lair|terror_willowmere", verb = "ring", ask = "Ring the bell", act = "Use", line = "One note, over the water. It is how one calls the ferry. Out at the bend something turns over, and it is not a ferry.", note = End },
            } });
            things.Add(new Prop { id = "boatsBack/post", land = "willowmere", model = "ferryPost", en = At(-2330f, -1004f), face = 180f });

            // 19. Neither is the right one: the first pressed shuts the other, until the game is closed.
            stories.Add(new Story { id = "hisFlour", land = "willowmere", title = "His Flour", things = "sack", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", needs = "secret|willowChest", bar = "sack, door", line = "My mother baked with it once. It was the best bread that we ever had. She would never say why she did not do it twice." },
                new Beat { name = "sack", prop = "hisFlour/sack", within = 2f, needs = "secret|willowChest", bar = "door", from = 5f, until = 8f, verb = "take", ask = "Fill a sack for the village", act = "Use", line = "You set it down by the road, where somebody will take it for their own. It is very light, for flour." },
                new Beat { name = "door", point = true, en = At(-1622.6f, -992.8f), within = 2.4f, needs = "secret|willowChest", bar = "sack", from = 5f, until = 8f, verb = "shut", ask = "Pull the door to", act = "Use", line = "Behind it the stones go on grinding. It is his flour. He will know when there is enough." },
                new Beat { name = "shared", spoke = "towns", after = "sack", nights = 1, line = "Somebody left a sack at the roadside. We have all had some. Nobody has said anything yet, and everybody is being very kind.", note = End },
                new Beat { name = "quiet", spoke = "towns", after = "door", nights = 1, line = "It is quiet up at the mill, they say. Not silent. Quiet, like a house where somebody is working.", note = End },
            } });
            things.Add(new Prop { id = "hisFlour/sack", land = "willowmere", model = "flourSack", en = At(-1621.4f, -988.6f), face = 285f, needs = "secret|willowChest", bar = "sack", hand = true });
            things.Add(new Prop { id = "hisFlour/roadside", land = "willowmere", model = "flourSack", en = At(-1578f, -940f), face = 45f, after = "sack", bar = "sack", barNights = 1 });

            // 20. Three nights at one field, each between one noon and the next.
            stories.Add(new Story { id = "oneTooMany", land = "willowmere", title = "One Too Many", things = "one, two, three, four, fifth, hat, straw", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(-2000f, -240f), within = 110f, line = "We put up four scarecrows. My wife says four. I say four. Go and count them after dark." },
                new Beat { name = "first", point = true, en = At(-1937f, -180f), within = 24f, from = 20f, until = 4f, after = "told", line = "Five. The fifth has its back to you." },
                new Beat { name = "second", point = true, en = At(-1937f, -180f), within = 24f, from = 20f, until = 4f, after = "first", noons = 1, line = "Five. The fifth is nearer the house, and is wearing the farmer's other hat." },
                new Beat { name = "third", point = true, en = At(-1969f, -207f), within = 45f, from = 20f, until = 4f, after = "second", noons = 1, line = "Four. There is straw on the doorstep." },
                new Beat { name = "hatBack", spoke = "towns", point = true, en = At(-2000f, -240f), within = 110f, after = "third", beaten = "walkingScarecrow", line = "He has his hat back. He says that he will not wear it. She says that he will.", note = End },
            } });
            things.Add(new Prop { id = "oneTooMany/one", land = "willowmere", model = "scarecrowBig", en = At(-1944f, -188f), face = 200f });
            things.Add(new Prop { id = "oneTooMany/two", land = "willowmere", model = "scarecrowBig", en = At(-1928f, -184f), face = 165f });
            things.Add(new Prop { id = "oneTooMany/three", land = "willowmere", model = "scarecrowBig", en = At(-1932f, -170f), face = 230f });
            things.Add(new Prop { id = "oneTooMany/four", land = "willowmere", model = "scarecrowBig", en = At(-1948f, -173f), face = 190f });
            things.Add(new Prop { id = "oneTooMany/fifth", land = "willowmere", model = "scarecrowBig", en = At(-1938f, -178f), face = 30f, from = 20f, until = 5f, after = "told", bar = "first", barNoons = 1 });
            things.Add(new Prop { id = "oneTooMany/hat", land = "willowmere", model = "scarecrowHat", en = At(-1965f, -203f), face = 45f, from = 20f, until = 5f, after = "first", noons = 1, bar = "second", barNoons = 1 });
            things.Add(new Prop { id = "oneTooMany/straw", land = "willowmere", model = "strawStep", en = At(-2002f, -233.7f), face = 213f, after = "second", noons = 1, through = true });

            // ================================================================ Red Dust
            // 2. Xie Wen is of the Iron Abacus Hall, a new place: spoken with under its name.
            stories.Add(new Story { id = "threeSeals", land = "redDust", title = "The Three Seals", things = "prints, nest", beats = new[]
            {
                new Beat { name = "stolen", spoke = "spot|redDust:ironAbacusHall.xie", who = "Xie Wen", line = "Three houses have had their seals stolen. Small, square, very red. And nothing has been stamped with them. I do not like a thief who does not steal anything." },
                new Beat { name = "sill", prop = "threeSeals/prints", within = 2.2f, after = "stolen", verb = "look", ask = "Look at the window sill", line = "Red seal paste, in small prints. Three toes in front, and one behind." },
                new Beat { name = "nest", seat = "the seat under the old arches", sat = 6f, after = "stolen", line = "High up in the arch is an untidy nest. Something in it is square." },
                new Beat { name = "magpie", spoke = "spot|redDust:ironAbacusHall.xie", after = "nest", who = "Xie Wen", line = "\"A magpie.\" He looks at his page for a long time. \"I have a column for brothers, and one for partners. Leave them where they are until the eggs have hatched. I shall write 'in safe keeping'.\"", note = End },
            } });
            things.Add(new Prop { id = "threeSeals/prints", land = "redDust", model = "sillPrints", en = At(2671.4f, -602f), face = 305f });
            things.Add(new Prop { id = "threeSeals/nest", land = "redDust", model = "magpieNest", en = At(2322f, -1757f), up = 5.5f });

            // 23.
            stories.Add(new Story { id = "couldNotPay", land = "redDust", title = "Could Not Pay", beats = new[]
            {
                new Beat { name = "thin", prop = "couldNotPay/ledger", within = 1.7f, verb = "read", ask = "Read the thin ledger", line = "The others are rotted to lace. This one was wrapped in oilcloth. It is a list of what he let through for nothing. A midwife. A blind man's goat. One wedding, both ways." },
                new Beat { name = "last", prop = "couldNotPay/ledger", within = 1.7f, after = "thin", verb = "read", ask = "Read the last page", line = "'If anybody adds this up, it comes out of my own pay.' Somebody has added it up. It did." },
                new Beat { name = "stair", prop = "couldNotPay/book", within = 1.9f, after = "last", verb = "read", ask = "Read the book under the stair", line = "The same columns in a smaller hand: who would not pay, and who could not. He must have learnt it from somewhere.", note = End },
            } });
            things.Add(new Prop { id = "couldNotPay/ledger", land = "redDust", model = "thinLedger", en = At(3202.1f, -1091.7f), face = 0f, floor = 0.3f, up = 0.9f });
            things.Add(new Prop { id = "couldNotPay/book", land = "redDust", model = "thinLedger", en = At(3505.4f, -1993.1f), face = 340f, floor = 1.62f });

            // 24. The old salt road runs straight through the arch to the city, and the line at the belt says so (the owner's words, 30 December).
            // The worn grass leaves it to the right of whoever walks to the city, as the line says.
            stories.Add(new Story { id = "sentForTakings", land = "redDust", title = "The Man Sent for the Takings", things = "hat, belt, grass", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", line = "The city sent a man out for the toll-keeper's last takings. He signed for the key. That is all that we have of him: a very good signature." },
                new Beat { name = "peg", prop = "sentForTakings/hat", within = 2f, verb = "look", ask = "Look at the peg", line = "An official's hat, hung up properly. It has been there so long that the peg has bent." },
                new Beat { name = "belt", prop = "sentForTakings/belt", within = 2.2f, verb = "look", ask = "Look at the belt", line = "A belt of office, folded, and laid on the stone with the buckle up. Nobody took it from him. The road to the city goes straight on here, and the grass is worn to the right." },
                new Beat { name = "river", seat = "the seat by the Dust River", sat = 8f, after = "peg, belt", line = "It is a good place to sit without a hat.", note = End },
            } });
            things.Add(new Prop { id = "sentForTakings/hat", land = "redDust", model = "hatOnPeg", en = At(3202.5f, -1087.9f), face = 0f, floor = 0.3f, up = 1.6f });
            things.Add(new Prop { id = "sentForTakings/belt", land = "redDust", model = "beltFolded", en = At(2961.4f, -1475.1f), face = 45f });
            things.Add(new Prop { id = "sentForTakings/grass", land = "redDust", model = "wornGrass", en = At(2961.8f, -1472.4f), face = 50f, through = true });

            // ================================================================ Blackwind Marsh
            // 21. It goes on after the tale of the same name. The lamp's flame, the furrow and the prints are Wonders.cs's.
            stories.Add(new Story { id = "lampByDay", land = "blackwindMarsh", title = "Who Trims the Lamp", beats = new[]
            {
                new Beat { name = "day", site = "hpReedShrine", within = 9f, from = 8f, until = 17f, needs = "hidden|hpReedShrine", line = "By day the flame is hardly to be seen. The glass is clean, and the wick has been cut straight across." },
                new Beat { name = "bank", site = "hpReedShrine", way = true, within = 9f, from = 3.1f, until = 4.5f, needs = "hidden|hpReedShrine", verb = "look", ask = "Look at the bank", line = "A long furrow in the mud, where a boat was drawn up. It is still filling with water." },
                new Beat { name = "nearly", spoke = "cast|muChengfeng", after = "bank", needs = "cast|muChengfeng", who = "Mu Chengfeng", line = "So you were nearly in time. I was nearly in time once. Then I thought: somebody who comes at three does not want to be thanked." },
            } });

            // 22, and 1.
            stories.Add(new Story { id = "notThatOne", land = "blackwindMarsh", title = "Not That One", beats = new[]
            {
                new Beat { name = "anywhere", body = "notThatOne/boatman", within = 2.7f, unless = "lair|terror_blackwindMarsh", verb = "talk", ask = "Speak with the boatman", who = "The boatman", line = "Anywhere you like. Rushlight, Eelgrass, round the shrine. Not the channel behind the tall reeds. No, not for double." },
                new Beat { name = "sword", body = "notThatOne/boatman", within = 2.7f, after = "anywhere", unless = "lair|terror_blackwindMarsh", verb = "talk", ask = "Speak with the boatman", who = "The boatman", line = "I do not go in there with a sword on board. I do not go in there without one, either. So you see." },
                new Beat { name = "traps", prop = "notThatOne/traps", within = 11f, unless = "lair|terror_blackwindMarsh", line = "The eel traps hang on their stakes, quite dry. Nobody has set one here for a long time." },
                new Beat { name = "open", body = "notThatOne/boatman", within = 2.7f, needs = "lair|terror_blackwindMarsh", verb = "talk", ask = "Speak with the boatman", who = "The boatman", line = "They tell me it is open. I believe them. I shall go tomorrow.", note = End },
                new Beat { name = "tomorrow", body = "notThatOne/boatman", within = 2.7f, after = "open", needs = "lair|terror_blackwindMarsh", again = true, verb = "talk", ask = "Speak with the boatman", who = "The boatman", line = "Tomorrow." },
            } });
            people.Add(new Body { id = "notThatOne/boatman", land = "blackwindMarsh", look = "fisherman", en = At(-1474f, -3405f), face = 110f, from = 6f, until = 20f });
            things.Add(new Prop { id = "notThatOne/traps", land = "blackwindMarsh", model = "dryTraps", en = At(-2404f, -3759f), face = 45f });

            // ================================================================ Ember Wastes
            // 25. Three shards in any order.
            stories.Add(new Story { id = "fingersWidth", land = "emberWastes", title = "A Finger's Width", beats = new[]
            {
                new Beat { name = "crater", prop = "fingersWidth/crater", within = 2.4f, verb = "look", ask = "Look at the shard", line = "Fired clay as thick as your arm, and curved. The glaze is on the inside." },
                new Beat { name = "heap", prop = "fingersWidth/heap", within = 2.4f, verb = "look", ask = "Look at the shard", line = "The same clay. Somebody has used it to sharpen knives." },
                new Beat { name = "vents", prop = "fingersWidth/vents", within = 2.4f, verb = "look", ask = "Look at the shard", line = "The same curve. The ground is hot here, and the clay is quite cold." },
                new Beat { name = "furnace", site = "firstFurnace", within = 8f, after = "crater, heap, vents", line = "You hold your hands as the pieces curve. They would close the crack from lip to foot, all but a gap the width of a finger. Something left by that.", note = End },
            } });
            things.Add(new Prop { id = "fingersWidth/crater", land = "emberWastes", model = "furnaceShard", en = At(7338f, -660f), face = 218f });
            things.Add(new Prop { id = "fingersWidth/heap", land = "emberWastes", model = "furnaceShard", en = At(5063.6f, -860.8f), face = 230f });
            things.Add(new Prop { id = "fingersWidth/vents", land = "emberWastes", model = "furnaceShard", en = At(5497f, -1697f), face = 320f });

            // 26. She has no name. Nothing goes into the bag.
            stories.Add(new Story { id = "lastBlow", land = "emberWastes", title = "The Last Blow", things = "anvil, burnt", beats = new[]
            {
                new Beat { name = "hand", body = "lastBlow/smith", within = 2.7f, verb = "talk", ask = "Speak with the smith", who = "The smith", line = "It is nothing. It is the hammer hand, that is all. And there is a sword in there that wants three more things, and then one more blow." },
                new Beat { name = "charcoal", prop = "lastBlow/burnt", within = 2.6f, after = "hand", verb = "take", ask = "Take some charcoal", act = "Use", line = "Light, and black right through. It rings a little when you drop it." },
                new Beat { name = "jar", point = true, en = At(4838f, 28f), within = 6f, after = "hand", verb = "take", ask = "Fill the jar", act = "Use", line = "It is so cold that the jar sweats. That is what she wants it for." },
                new Beat { name = "glass", point = true, en = At(7345f, -652f), within = 5f, after = "hand", verb = "take", ask = "Pick up black glass", act = "Use", line = "Crushed fine, it keeps the air off the steel. She said 'a pinch'. You have brought a pinch." },
                new Beat { name = "stand", body = "lastBlow/smith", within = 2.7f, after = "charcoal, jar, glass", verb = "talk", ask = "Speak with the smith", who = "The smith", line = "Good. Now stand here. Not hard. Where the light is dullest, and only once." },
                new Beat { name = "strike", prop = "lastBlow/anvil", within = 2.4f, after = "stand", verb = "strike", ask = "Strike once", act = "Use", line = "It does not sound like much. She listens to it until it has quite stopped." },
                new Beat { name = "sword", body = "lastBlow/smith", within = 3.2f, after = "strike", verb = "talk", ask = "Speak with the smith", who = "The smith", line = "That is a sword. It is not for you, and it is not for me. But if it is ever any good, you will know why.", note = End },
            } });
            people.Add(new Body { id = "lastBlow/smith", land = "emberWastes", look = "townswoman", en = At(5041.4f, -878.6f), face = 339f, bound = true, from = 6f, until = 21f });
            things.Add(new Prop { id = "lastBlow/anvil", land = "emberWastes", model = "anvil", en = At(5043.2f, -877.4f), face = 339f });
            things.Add(new Prop { id = "lastBlow/burnt", land = "emberWastes", model = "trunkBurnt", en = At(5391f, -725f), face = 60f });

            // 27. The two marks are 4.7 m apart: six steps (the owner's words, 30 December).
            stories.Add(new Story { id = "bothFirst", land = "emberWastes", title = "Both of Them First", beats = new[]
            {
                new Beat { name = "dou", point = true, en = At(5442.5f, -1894.7f), within = 1.9f, needs = "hidden|hpGlassField", verb = "look", ask = "Look at the first mark", line = "Two feet, pressed into the glass. Beside the left heel, written with a finger before it set: 'Dou Qing. First.'" },
                new Beat { name = "yan", point = true, en = At(5443.5f, -1899.3f), within = 1.9f, needs = "hidden|hpGlassField", verb = "look", ask = "Look at the second mark", line = "Two feet, facing the others. Beside them, a little crooked: 'Yan Ze. First.'" },
                new Beat { name = "forty", point = true, en = At(5443f, -1897f), within = 1.2f, after = "dou, yan", stay = 2f, line = "It is six steps from the one to the other. Neither of them could have read what the other wrote.", note = End },
            } });

            // 28. The old smelter at Slagfoot. The lids lie where they were pushed until the game is closed.
            stories.Add(new Story { id = "itsLids", land = "emberWastes", title = "It Wanted Its Lids", things = "vent1, vent2, vent3, by1, by2, by3", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(5055f, -870f), within = 100f, bar = "third", line = "At noon and at midnight the cups walk off my shelf. It is the old smelter. Nobody has fired it since my father's time, and it has not been told." },
                new Beat { name = "hum", point = true, en = At(5103f, -905f), within = 24f, from = 11.5f, until = 12.75f, from2 = 23.5f, until2 = 0.75f, bar = "third", line = "The ground hums through your boots. Dust runs off the wall in small streams." },
                new Beat { name = "first", prop = "itsLids/by1", within = 2.2f, after = "hum", verb = "push", ask = "Push the stone over the vent", act = "Use", line = "It fits. Somebody cut it for this, and then somebody left it lying." },
                new Beat { name = "second", prop = "itsLids/by2", within = 2.2f, after = "first", verb = "push", ask = "Push the stone over the vent", act = "Use", line = "It takes both feet. The ground knocks once, like a neighbour." },
                new Beat { name = "third", prop = "itsLids/by3", within = 2.2f, after = "second", verb = "push", ask = "Push the stone over the vent", act = "Use", line = "And then it is quiet. You had not known how loud it was." },
                new Beat { name = "cup", spoke = "towns", point = true, en = At(5055f, -870f), within = 100f, after = "third", nights = 1, line = "I put a cup right on the edge last night. On purpose. It is still there.", note = End },
            } });
            var vents = new[] { At(5088f, -893f), At(5120f, -912f), At(5099f, -923f) }; var steps = new[] { "first", "second", "third" };
            for (int i = 0; i < 3; i++)
            {
                things.Add(new Prop { id = "itsLids/vent" + (i + 1), land = "emberWastes", model = "ventHole", en = vents[i] });
                things.Add(new Prop { id = "itsLids/by" + (i + 1), land = "emberWastes", model = "ventLid", en = vents[i] + At(1.3f, 0.4f), face = 70f, bar = steps[i], hand = true });
                things.Add(new Prop { id = "itsLids/over" + (i + 1), land = "emberWastes", model = "ventLid", en = vents[i], up = 0.25f, after = steps[i], hand = true });
            }

            // 29. Only while the Widow lives, and all of it well outside her reach.
            stories.Add(new Story { id = "notTheVent", land = "emberWastes", title = "Not the Vent", beats = new[]
            {
                new Beat { name = "cairn", prop = "notTheVent/cairn", within = 2.6f, unless = "lair|terror_emberWastes", verb = "look", ask = "Look at the cairn", line = "Burnt black, and only on the one side. Whatever it was went past, and did not stop." },
                new Beat { name = "glass", prop = "notTheVent/prints", within = 2.8f, unless = "lair|terror_emberWastes", verb = "look", ask = "Look at the glass", line = "A footprint as long as your arm, and the sand in it has run to glass. There is a second one a cart's length further on." },
                new Beat { name = "breath", prop = "notTheVent/vent", within = 5f, stay = 3f, unless = "lair|terror_emberWastes", line = "Warm air comes out of the rock, and stops, and comes again. You count it. Then you see that the vent is further to the left.", note = End },
            } });
            things.Add(new Prop { id = "notTheVent/cairn", land = "emberWastes", model = "cairnBurnt", en = At(6790f, -1698f), face = 90f });
            things.Add(new Prop { id = "notTheVent/prints", land = "emberWastes", model = "glassPrints", en = At(6846f, -1694f), face = 90f, through = true });
            things.Add(new Prop { id = "notTheVent/vent", land = "emberWastes", model = "ventHole", en = At(6902f, -1690f) });

            // ================================================================ Frostpeak
            // 30. In any order.
            stories.Add(new Story { id = "nothingWritten", land = "frostpeak", title = "Nothing Written, Three Times", beats = new[]
            {
                new Beat { name = "snow", site = "skyStele", within = 12f, sky = "wet", needs = "landmark|skyStele", line = "Snow lies on its cap and against both sides. On its face there is none." },
                new Beat { name = "dusk", site = "skyStele", within = 12f, sky = "dry", from = 17f, until = 19.5f, needs = "landmark|skyStele", line = "The low sun runs across the stone, and finds no scratch to catch on. This was not left blank. It was made smooth." },
                new Beat { name = "breath", site = "skyStele", within = 5.5f, from = 21f, until = 4f, needs = "landmark|skyStele", verb = "breathe", ask = "Breathe on the stone", line = "It mists over, and clears again from the edge inward. The last of it to go is as broad as a hand, just where one would put one's hand.", note = End },
            } });

            // 31.
            stories.Add(new Story { id = "wrongBell", land = "frostpeak", title = "The Wrong Bell", things = "cloth, staffs", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", line = "Four pilgrims went up for the dawn service, in thick snow. You cannot see in that, so you go by the bell. They went by the bell." },
                new Beat { name = "cloth", prop = "wrongBell/cloth", within = 2.2f, verb = "look", ask = "Look at the cloth", line = "Tied at the height of a shoulder, for those behind. The next post has none. They turned off here." },
                new Beat { name = "staffs", prop = "wrongBell/staffs", within = 2.4f, verb = "look", ask = "Look at the staffs", line = "Four staffs, side by side in the snow, as one leaves them at a temple door." },
                new Beat { name = "seat", seat = "the seat by the frozen lake", sat = 8f, after = "staffs", line = "From here you can just hear the temple. The other bell is much nearer." },
                new Beat { name = "answered", spoke = "elder|jingYuan", after = "seat", who = "Jing Yuan", line = "I rang at dawn, as always. They had already answered.", note = End },
            } });
            things.Add(new Prop { id = "wrongBell/cloth", land = "frostpeak", model = "clothPost", en = At(4122f, 2895.6f), face = 180f });
            things.Add(new Prop { id = "wrongBell/next", land = "frostpeak", model = "clothPostBare", en = At(4164f, 2902.6f), face = 180f });
            things.Add(new Prop { id = "wrongBell/staffs", land = "frostpeak", model = "fourStaffs", en = At(4016f, 2419f), face = 200f });

            // 32. On the kneeling stone the land has to the north-east of him.
            stories.Add(new Story { id = "leftKnee", land = "frostpeak", title = "As Far as the Left Knee", beats = new[]
            {
                new Beat { name = "knee", body = "leftKnee/kneeler", within = 2.7f, verb = "talk", ask = "Speak with the kneeler", line = "Do not mind me. I am trying to sit as he sits. I have been at it since the autumn, and have got as far as the left knee." },
                new Beat { name = "elbows", body = "leftKnee/kneeler", within = 2.7f, after = "knee", verb = "talk", ask = "Speak with the kneeler", line = "People ask me what he is thinking. I do not know what he is thinking. I do not even know what he does with his elbows." },
                new Beat { name = "night", body = "leftKnee/kneeler", within = 2.7f, after = "elbows, sagesBreath/night", verb = "talk", ask = "Speak with the kneeler", line = "I go down before dark. You have been up here at night? No, do not tell me. I am still at the knee.", note = End },
            } });
            people.Add(new Body { id = "leftKnee/kneeler", land = "frostpeak", look = "townsman", en = At(2492.8f, 2555.3f), face = 229f, floor = 0.15f, rest = "Crouch", still = true, from = 8f, until = 17f });

            // 33.
            stories.Add(new Story { id = "oursPolite", land = "frostpeak", title = "Ours Is Polite", beats = new[]
            {
                new Beat { name = "monk", body = "oursPolite/monk", within = 2.7f, needs = "hidden|hpFrozenBell", verb = "talk", ask = "Speak with the monk", who = "A monk", line = "I have measured them both. When the one in the ice rings, ours hums. When ours rings, that one does nothing. I have asked Elder Jing Yuan why. He says that ours is polite." },
                new Beat { name = "abbot", spoke = "elder|kongJue", after = "monk", who = "Kong Jue", line = "He has measured my bell eleven times. It is still a bell.", note = End },
            } });
            people.Add(new Body { id = "oursPolite/monk", land = "frostpeak", look = "monk", en = At(4153f, 2940f), face = 180f, from = 7f, until = 19f, needs = "hidden|hpFrozenBell" });

            // 34, and 3. The shelter is the one by the road over the pass, on this side of Coldforge.
            stories.Add(new Story { id = "ropeShort", land = "frostpeak", title = "One Rope Short", things = "rope, gloves, steps", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", point = true, en = At(4070f, 2825f), within = 150f, bar = "shelter", line = "Three went over the Wolf Pass, and two came in at Coldforge. They will not talk about it. They keep counting the ropes." },
                new Beat { name = "rope", prop = "ropeShort/rope", within = 2.2f, verb = "look", ask = "Look at the rope", line = "It is not cut. It was untied, in the cold, by somebody who had taken off their gloves to do it." },
                new Beat { name = "gloves", prop = "ropeShort/gloves", within = 2.2f, verb = "look", ask = "Look at the gloves", line = "A pair of gloves, one inside the other, under a stone. Anybody who does that means to come back for them." },
                new Beat { name = "steps", prop = "ropeShort/steps", within = 3f, bar = "shelter", verb = "look", ask = "Look at the snow", line = "One set of steps. They go in. You look for a long time for those that come out, and there are none." },
                new Beat { name = "shelter", body = "ropeShort/third", within = 2.6f, verb = "talk", ask = "Speak with whoever sits there", line = "I untied it. There were two of them on it, and one of me. Do you happen to have seen some gloves?" },
                new Beat { name = "back", spoke = "towns", point = true, en = At(4070f, 2825f), within = 150f, after = "shelter", nights = 1, line = "He came in this morning, on his own feet. The other two have not let go of him since.", note = End },
            } });
            people.Add(new Body { id = "ropeShort/third", land = "frostpeak", look = "porter", en = At(2472f, 2663f), face = 180f, floor = 0.2f, rest = "Crouch", still = true, bar = "shelter", barNights = 1 });
            things.Add(new Prop { id = "ropeShort/rope", land = "frostpeak", model = "ropeUntied", en = At(2560f, 2606f), face = 90f, bar = "back", through = true });
            things.Add(new Prop { id = "ropeShort/gloves", land = "frostpeak", model = "glovesStone", en = At(2512f, 2628f), face = 90f, bar = "shelter", barNights = 1, through = true });
            things.Add(new Prop { id = "ropeShort/steps", land = "frostpeak", model = "stepsInSnow", en = At(2472f, 2658f), face = 180f, bar = "shelter", barNights = 1, through = true });

            // 35. The first is the heap that stands; the second has to lie as its line says.
            stories.Add(new Story { id = "twoThatFell", land = "frostpeak", title = "Two That Fell", things = "ring", beats = new[]
            {
                new Beat { name = "first", point = true, en = At(3007.8f, 2665.3f), within = 3f, verb = "look", ask = "Look at the cairn", line = "It fell a long time ago. Somebody began to build it up again, and got to the third stone." },
                new Beat { name = "second", prop = "twoThatFell/ring", within = 3.4f, verb = "look", ask = "Look at the cairn", line = "This one did not fall. The stones lie in a wide half circle, all on the side away from the mountain.", note = End },
            } });
            things.Add(new Prop { id = "twoThatFell/ring", land = "frostpeak", model = "cairnHalfRing", en = At(2984f, 2660f), face = 234f, through = true });

            // ================================================================ Kunlun
            // 36. Four of the seven stones on the terrace of names.
            stories.Add(new Story { id = "windLeft", land = "kunlun", title = "What the Wind Left", beats = new[]
            {
                new Beat { name = "yard", point = true, en = At(8043.5f, 1110f), within = 1.8f, verb = "read", ask = "Read the stone", line = "The wind has had the beginning of every line. What is left says: '... and swept the yard.'" },
                new Beat { name = "late", point = true, en = At(8047.8f, 1111.5f), within = 1.8f, verb = "read", ask = "Read the stone", line = "'... of the second hall, who was never once ...' The rest is smooth. It might have been 'late'." },
                new Beat { name = "age", point = true, en = At(8056.2f, 1111.5f), within = 1.8f, verb = "read", ask = "Read the stone", line = "Only the numbers have lasted. He was eighty-one." },
                new Beat { name = "smooth", point = true, en = At(8060.5f, 1110f), within = 1.8f, verb = "read", ask = "Read the stone", line = "You cannot read it. You go over it with your fingers, and there is something there, and it stops." },
            } });

            // 37. In any order.
            stories.Add(new Story { id = "threeNames", land = "kunlun", title = "Three Names", beats = new[]
            {
                new Beat { name = "told", spoke = "towns", line = "There were masters up there. Good ones, my grandfather said. Ask him what they were called, and he would talk about the weather." },
                new Beat { name = "niche", point = true, en = At(8048.7f, 1116.4f), within = 2.4f, verb = "read", ask = "Read the niche", line = "The dust has kept this one. 'Wei Dan, who taught the left hand.'" },
                new Beat { name = "bench", prop = "threeNames/bench", within = 2.1f, verb = "look", ask = "Look under the bench", line = "Cut with a knife, by somebody who should have been listening: 'Master Gong says it again.'" },
                new Beat { name = "post", prop = "threeNames/post", within = 2.2f, verb = "read", ask = "Read the post", line = "Marks for height, as for a child, and a name at every one. The lowest says 'Ning'. The highest says 'Master Ning'." },
                new Beat { name = "aloud", point = true, en = At(7985f, 1009f), within = 13f, after = "niche, bench, post", line = "You say them aloud: Wei Dan, Gong, Ning. It is a large yard for three names. But it is quieter than it was.", note = End },
            } });
            things.Add(new Prop { id = "threeNames/bench", land = "kunlun", model = "benchCut", en = At(8073f, 1043f), face = 270f, floor = 0.6f });
            things.Add(new Prop { id = "threeNames/post", land = "kunlun", model = "heightPost", en = At(7976f, 1015f), face = 150f });

            // 38. It goes on beside the tale of the same name.
            stories.Add(new Story { id = "bellFoot", land = "kunlun", title = "The Bell Put Down", beats = new[]
            {
                new Beat { name = "foot", site = "westwindBell", within = 5f, needs = "landmark|westwindBell", verb = "look", ask = "Look at the foot of the bell", line = "The tower came down, and the bell did not break. It went into the turf up to here, and the turf has held it ever since. Nobody set it up. Nobody has been able to lift it." },
            } });

            // 39. Before the fight, and after it.
            stories.Add(new Story { id = "darnedSleeve", land = "kunlun", title = "The Darned Sleeve", beats = new[]
            {
                new Beat { name = "before", site = "terror_kunlun", within = 26f, unless = "lair|terror_kunlun", line = "An empty robe, with a sword before it. The left sleeve has been darned at the elbow, twice, in two different threads." },
                new Beat { name = "collar", prop = "darnedSleeve/robe", within = 2.4f, needs = "lair|terror_kunlun", verb = "look", ask = "Look at the robe", line = "Inside the collar somebody has sewn, in very small stitches, where only the wearer would find it: 'Teacher, please eat.'", note = End },
            } });
            things.Add(new Prop { id = "darnedSleeve/robe", land = "kunlun", model = "robeFallen", en = At(7993f, 1094f), face = 180f, needs = "lair|terror_kunlun", through = true });

            // ================================================================ Ghostlight Fens
            // 6.
            stories.Add(new Story { id = "oneMoreLamp", land = "ghostlightFens", title = "One More Lamp", beats = new[]
            {
                new Beat { name = "found", spoke = "towns", point = true, en = At(-2124f, -5120f), within = 200f, needs = "secret|fenBones", line = "\"You found them? Then there is a lamp to hang. What were they called?\" You do not know. \"No,\" she says. \"We hardly ever do. I shall write 'came a long way'.\"" },
                new Beat { name = "new", site = "lanternTree", within = 18f, from = 19f, until = 5f, after = "found", line = "One of the lamps is new. The glass is still clean. There are exactly enough.", note = End },
            } });

            // ================================================================ Cloudpiercer
            // 7. One board a little below each gate of the Long Stair, on the left of the way up.
            stories.Add(new Story { id = "gatesSay", land = "cloudpiercer", title = "What the Gates Say", beats = new[]
            {
                new Beat { name = "gate1", prop = "gatesSay/board1", within = 2.6f, verb = "read", ask = "Read the board", line = "'If you are counting the steps, stop. We have moved some.'" },
                new Beat { name = "gate2", prop = "gatesSay/board2", within = 2.6f, verb = "read", ask = "Read the board", line = "'Sit down. It is not cheating.'" },
                new Beat { name = "gate3", prop = "gatesSay/board3", within = 2.6f, verb = "read", ask = "Read the board", line = "'From here it is as far down as it is up.' Under it, in another hand: 'It is not. I have tried both.'" },
                new Beat { name = "gate4", prop = "gatesSay/board4", within = 2.6f, verb = "read", ask = "Read the board", line = "'You may leave things here.' On the ledge are a pot lid, a wedding shoe and half a letter." },
                new Beat { name = "gate5", prop = "gatesSay/board5", within = 2.6f, verb = "read", ask = "Read the board", line = "'Why?' Under it, very small: 'You were told that somebody would ask.'", note = End },
            } });
            things.Add(new Prop { id = "gatesSay/board1", land = "cloudpiercer", model = "gateBoard", en = At(8525.3f, 3057.5f), high = 124.3f, face = 244f });
            things.Add(new Prop { id = "gatesSay/board2", land = "cloudpiercer", model = "gateBoard", en = At(8530.1f, 3095.9f), high = 154.2f, face = 116f });
            things.Add(new Prop { id = "gatesSay/board3", land = "cloudpiercer", model = "gateBoard", en = At(8526.8f, 3142f), high = 184.3f, face = 244f });
            things.Add(new Prop { id = "gatesSay/board4", land = "cloudpiercer", model = "gateBoardLedge", en = At(8533.1f, 3179.9f), high = 214.2f, face = 117f });
            things.Add(new Prop { id = "gatesSay/board5", land = "cloudpiercer", model = "gateBoard", en = At(8521.7f, 3228.5f), high = 244.2f, face = 236f });

            // 8.
            stories.Add(new Story { id = "oneCupEach", land = "cloudpiercer", title = "One Cup Each", beats = new[]
            {
                new Beat { name = "jar", prop = "oneCupEach/jar", within = 2.1f, verb = "look", ask = "Look into the jar", line = "Tea leaves, picked above the cloud. On the inside of the lid it says: 'For the foot of the stair. One cup each. Also for those who are coming down.'", note = End },
            } });
            things.Add(new Prop { id = "oneCupEach/jar", land = "cloudpiercer", model = "teaJarOpen", en = At(9668f, 3108.6f), face = 310f });
        }
    }
}
