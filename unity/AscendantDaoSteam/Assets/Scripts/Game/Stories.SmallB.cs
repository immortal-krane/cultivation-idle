// The second half of the small stories, numbers 40 to 84, as the owner approved them on 29 December 2026 (the first half
// is Stories.SmallA.cs; the form, the small things and the people are in Stories.cs and Stories.Things.cs). They pay
// nothing, ask for nothing and keep nothing in the save: a line already told lasts until the game is closed.
//
// 57 and 80 have no words of their own, and 84 is the way in which 67 is played, so none of the three is here.
// A story that crosses lands is several here, each after the one before. `things` that nobody has keep a piece shut: a
// name that begins with "sound" waits for the owner's ear, the others for something to be built.
//
// Points are east and north as the land reports write them (29 December 2026). The small things' own places are what was
// asked for in docs/world-plan/finish/SMALL-STORIES-PROPS.md, and are put right when the things are seen in the game.
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Stories
    {
        static partial void SmallB(List<Story> stories, List<Prop> things, List<Body> people)
        {
            stories.AddRange(new[]
            {
                // ================================================================ Mirage Sands
                new Story { id = "fiveShovels", land = "mirageSands", title = "Five Shovels", beats = new[] // 40
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(6518f, -3836f), within = 250f, needs = "secret|sandChest", line = "That charm was on Old Sha's belt. Five of them went out at the new moon with shovels. They paid for their beds a week ahead, which robbers never do." },
                    new Beat { name = "gate", site = "halfBuriedGate", within = 13f, verb = "look", ask = "Look at the sand by the gate", after = "told", line = "Somebody has dug here, five holes in a row, and stopped at the same depth in all five. Then they went on west." },
                    new Beat { name = "tomb", point = true, en = new Vector2(5408f, -3386f), within = 14f, from = 11.5f, until = 13f, after = "gate", line = "Out of the wind, just inside, the sand has kept five people's footprints. They all go in." },
                    new Beat { name = "beds", spoke = "towns", point = true, en = new Vector2(6518f, -3836f), within = 250f, after = "tomb", line = "Five beds, paid for a week. We have kept them made up. It seemed rude not to.", note = End },
                } },
                new Story { id = "whyLooksAway", land = "mirageSands", title = "Why She Looks Away", beats = new[] // 41: comes after From Her Shoulder
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(6518f, -3836f), within = 250f, needs = "secret|sandUrn", line = "My grandmother said she was told to watch the water. My grandfather said she had seen how they lived in the palace, and turned round. They were married for fifty years and never settled it." },
                } },

                // ================================================================ Leviathan Coast
                new Story { id = "isItDead", land = "leviathanCoast", title = "Is It Dead?", beats = new[] // 42
                {
                    new Beat { name = "ribstead", spoke = "towns", point = true, en = new Vector2(10540f, 1135f), within = 130f, line = "My mother dried her washing on the third rib. If it is alive, it has been very patient about the washing." },
                    new Beat { name = "ledger", spoke = "cast|shangYinniang", needs = "cast|shangYinniang", who = "Shang Yinniang", line = "Teeth, sold. Oil, forty barrels, sold. I have the page. Nobody ever entered a heart." },
                    new Beat { name = "stoneshelf", spoke = "towns", point = true, en = new Vector2(9436f, 462f), within = 130f, line = "My father put his ear to the tail once. He never told us what he heard. He moved us up the hill." },
                    new Beat { name = "hand", point = true, en = new Vector2(10735f, 850f), within = 18f, verb = "look", ask = "Put a hand on the bone", after = "ribstead, ledger, stoneshelf", line = "Cold, dry, and rough as a doorstep. You leave your hand there longer than you meant to. Dead, you decide. You say it quietly.", note = End },
                } },
                new Story { id = "underTheBoat", land = "leviathanCoast", title = "Under the Boat", things = "sound_underTheTide", beats = new[] // 43
                {
                    new Beat { name = "gullwatch", spoke = "towns", point = true, en = new Vector2(9735f, -165f), within = 130f, line = "On a still night you hear it under the boat. It is no voice. It is like somebody moving a cupboard in the room below." },
                    new Beat { name = "stoneshelf", spoke = "towns", point = true, en = new Vector2(9436f, 462f), within = 130f, line = "Three times, and then it stops. We take the nets in after the second." },
                    new Beat { name = "seat", seat = "the seat on the north shore", sat = 12f, from = 22f, until = 2f, sky = "still", after = "gullwatch, stoneshelf", line = "Low, under the tide, three times. When it stops, you find that you have lifted your feet off the ground.", note = End },
                } },
                new Story { id = "clearingBell", land = "leviathanCoast", title = "Clearing the Bell", things = "bellWeed, sound_tideBell", beats = new[] // 44
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9865f, 323f), within = 220f, needs = "landmark|tideBell", line = "She rang flat last time. It will be the weed. We go out and clear her every year, and this year each of us thought it was somebody else." },
                    new Beat { name = "weed", site = "tideBell", within = 8f, verb = "look", ask = "Pull out the weed", after = "told", line = "It comes away in long wet ropes. A crab comes with it, and looks at you as one looks at a landlord." },
                    new Beat { name = "rain", site = "tideBell", within = 30f, sky = "wet", after = "weed", line = "One clear note, and nobody near it. Along the shore, shutters are closing before the first drop.", note = End },
                } },
                new Story { id = "patientGoose", land = "leviathanCoast", title = "The Patient Goose", things = "stern, jar", beats = new[] // 45
                {
                    new Beat { name = "ledger", spoke = "cast|shangYinniang", needs = "cast|shangYinniang", who = "Shang Yinniang", line = "The Patient Goose. Nine aboard, and salt. Eleven days late. I have not had the plank cut yet." },
                    new Beat { name = "crates", point = true, en = new Vector2(10671.2f, 567.1f), within = 3.2f, verb = "look", ask = "Look at the crates", after = "ledger", line = "Two crates, one on top of the other, and a jar, all on dry sand. The sea does not stack things." },
                    new Beat { name = "stern", prop = "patientGoose/stern", within = 7f, verb = "look", ask = "Look at the stern", after = "ledger", line = "A goose is carved there, and somebody has given it a very calm face. There is no salt left in her, and nobody." },
                    new Beat { name = "again", spoke = "cast|shangYinniang", after = "crates, stern", who = "Shang Yinniang", line = "\"Stacked? Neatly?\" She puts the chisel back in the drawer. \"Then we shall wait a little longer.\"", note = End },
                } },
                new Story { id = "byHand", land = "leviathanCoast", title = "By Hand", things = "sound_tideBell", beats = new[] // 72
                {
                    new Beat { name = "ring", site = "tideBell", within = 8f, sky = "dry", verb = "ring", ask = "Ring it by hand", needs = "landmark|tideBell", line = "One deep note, a long way out over the water. The gulls go up. The sky stays blue." },
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(9865f, 323f), within = 220f, after = "ring", line = "Was that you? Half the town has taken its washing in.", note = End },
                } },
                new Story { id = "matterOfGate", land = "leviathanCoast", title = "The Matter of the Gate", beats = new[] // 81
                {
                    new Beat { name = "one", spoke = "towns", point = true, en = new Vector2(10150f, 1420f), within = 140f, line = "We have not spoken to them since the matter of the gate. That was my great-grandfather. I do not know which gate." },
                    new Beat { name = "other", spoke = "towns", point = true, en = new Vector2(10150f, 1420f), within = 140f, after = "one", line = "They think that it was about a gate? It was about a goat. No, we shall not tell them. Then we should have to talk.", note = End },
                } },

                // ================================================================ Valley of Wailing Souls
                new Story { id = "wordsLeadOn", land = "soulValley", title = "Words That Lead On", beats = new[] // 46: the same two lines are the third of 48 and the second of 49
                {
                    new Beat { name = "top", site = "hpLastWord", within = 8f, verb = "read", ask = "Read near the top", needs = "hidden|hpLastWord", line = "Cut with a soldier's knife, deep and in a hurry: 'Count the armour again.'" },
                    new Beat { name = "low", site = "hpLastWord", within = 8f, verb = "read", ask = "Read low down", needs = "hidden|hpLastWord", line = "Small, neat characters: 'Ren Daoyi. I was not cold. Eat without me.'" },
                } },
                new Story { id = "lastFlag", land = "soulValley", title = "The Last Flag", things = "down, up", beats = new[] // 47
                {
                    new Beat { name = "set", prop = "lastFlag/down", within = 6f, verb = "look", ask = "Set the last flag", needs = "secret|soulUrn", line = "You put it where her line was going. For a moment the wind stops to look." },
                    new Beat { name = "xuan", spoke = "elder|xuanJi", after = "set", who = "Xuan Ji", line = "\"Then it closes. Good. We can shut the hall door tonight.\" She does not get up. \"Or tomorrow.\"", note = End },
                } },
                new Story { id = "countAgain", land = "soulValley", title = "Count Them Again", beats = new[] // 48
                {
                    new Beat { name = "ranks", point = true, en = new Vector2(-1069f, 2476f), within = 13f, verb = "look", ask = "Look at the ranks", line = "Two ranks of armour, at attention, and nobody in it. Not one suit leans. Somebody has kept them very straight, or they have." },
                    new Beat { name = "muster", point = true, en = new Vector2(-3150f, 2150f), within = 13f, verb = "look", ask = "Look at the muster list", after = "ranks", line = "The night guard's list for the armoury. Every night the same number, in the same bored hand. On the last night, one more." },
                    new Beat { name = "back", point = true, en = new Vector2(-1069f, 2476f), within = 13f, after = "ranks, muster, wordsLeadOn/top", line = "You count them. You are nearly sure of the number. You do not count them again.", note = End },
                } },
                new Story { id = "eatWithoutMe", land = "soulValley", title = "Eat Without Me", beats = new[] // 49
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(-2608f, 1960f), within = 230f, line = "If you go up the slope, look for Ren Daoyi. He went to sit with the mourners in the autumn. His mother still puts a bowl out." },
                    new Beat { name = "seat", seat = "the seat under the needles", sat = 10f, after = "wordsLeadOn/low", line = "A dry place, out of the wind, with the whole valley below it. He chose well." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(-2608f, 1960f), within = 230f, after = "told, seat", line = "\"Eat without me. Yes, that is how he talks.\" A pause. \"She has put the bowl away. Then she took it out again, to wash it.\"", note = End },
                } },
                new Story { id = "firstSentence", land = "soulValley", title = "First the Sentence", beats = new[] // 50
                {
                    new Beat { name = "seal", point = true, en = new Vector2(-3150f, 2150f), within = 13f, verb = "look", ask = "Look at the seal", unless = "lair|terror_soulValley", line = "Every character on it faces the right way. Pressed on paper, they would all come out backwards." },
                    new Beat { name = "judgement", point = true, en = new Vector2(-3150f, 2150f), within = 13f, verb = "read", ask = "Read the judgement", unless = "lair|terror_soulValley", line = "It begins with the sentence. The crime comes after it. The name was put in last, in a different ink." },
                    new Beat { name = "xuan", spoke = "elder|xuanJi", unless = "lair|terror_soulValley", after = "seal, judgement", who = "Xuan Ji", line = "Qi goes the way the mind goes. He began with the sentence and walked back from there to look for the crime. Do that for forty years.", note = End },
                } },
                new Story { id = "missingPage", land = "soulValley", title = "The Missing Page", beats = new[] // 83
                {
                    new Beat { name = "lin", spoke = "elder|linShou", who = "Lin Shou", line = "There is a page missing from every copy that we have. An old master cut it out, so that nobody should ever learn it. That left one person who knew it. The old master slept very badly." },
                } },

                // ================================================================ Myriad Venom Jungle
                new Story { id = "threePlants", land = "venomJungle", title = "Not Three of the First", beats = new[] // 51
                {
                    new Beat { name = "ning", spoke = "elder|ningXiu", who = "Ning Xiu", line = "For a sting I need three plants. One has never seen the light. One has never touched the ground. One is never out of the sun. People bring me three of the first. It is easier to kneel." },
                    new Beat { name = "root", site = "motherTree", within = 16f, verb = "look", ask = "Look under the root", after = "ning", line = "A white root, as thick as your thumb, without a leaf on it. It smells of cellars." },
                    new Beat { name = "bark", point = true, en = new Vector2(4806f, -5305f), within = 8f, verb = "look", ask = "Look at the bark", after = "ning", line = "Grey moss, half way up, in the one place where the rain runs past without stopping." },
                    new Beat { name = "leaves", site = "hpHangedGarden", within = 16f, verb = "look", ask = "Look at the top leaves", needs = "hidden|hpHangedGarden", after = "ning", line = "One red leaf, higher than all the others. It is as warm as a cup." },
                    new Beat { name = "again", spoke = "elder|ningXiu", after = "root, bark, leaves", who = "Ning Xiu", line = "Good. Now chew them, in that order. Tell me when you can feel your lips again.", note = End },
                } },
                new Story { id = "sheMovedOver", land = "venomJungle", title = "She Moved Over", things = "fallsBeast", beats = new[] // 52
                {
                    new Beat { name = "shan", spoke = "elder|shanHu", who = "Shan Hu", line = "One stall is empty. The rope is not broken. It has been undone. I have told them for years not to tie knots in front of her." },
                    new Beat { name = "stall", point = true, en = new Vector2(4864f, -5464f), within = 16f, verb = "look", ask = "Look into the stall", after = "shan", line = "Clean straw, a full bowl, and one row of prints that leads toward the falls. They are not the prints of anything in a hurry." },
                    new Beat { name = "pool", point = true, en = new Vector2(5147f, -4619f), within = 12f, after = "stall", line = "She is sitting in the spray with her eyes shut. She opens one of them, looks at you, and moves over." },
                    new Beat { name = "again", spoke = "elder|shanHu", after = "pool", who = "Shan Hu", line = "Under the falls? She goes every year when it gets hot. I only wanted to know that she had company.", note = End },
                } },
                new Story { id = "tastesOfMud", land = "venomJungle", title = "It Tastes of Mud Again", things = "thread, seep", beats = new[] // 53
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(4975f, -5010f), within = 140f, line = "The water has been sweet since yesterday. Do not drink it. Our water has never been sweet." },
                    new Beat { name = "water", prop = "tastesOfMud/thread", within = 9f, verb = "look", ask = "Look at the water", after = "told", line = "One green thread runs down the middle of the stream, as thin as silk. It comes from further up." },
                    new Beat { name = "gap", prop = "tastesOfMud/seep", within = 9f, verb = "look", ask = "Stop the gap", after = "water", line = "The pool has found itself a new way out, no wider than a finger. It takes four stones. The last one has to be exactly right." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(4975f, -5010f), within = 140f, after = "gap", line = "It tastes of mud again. You cannot think how good that is.", note = End },
                } },

                // ================================================================ Thousand Isles
                new Story { id = "rudeToIt", land = "thousandIsles", title = "We Have Been Rude to It", things = "post, hole", beats = new[] // 54
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8835f, -2010f), within = 130f, line = "The tide is wrong here. Since the spring it comes a hand higher than it should. Only here. We have spoken to it." },
                    new Beat { name = "post", prop = "rudeToIt/post", within = 5f, verb = "look", ask = "Look at the tide post", after = "told", line = "The marks are old and exact. Two steps further up the beach is the hole in which the post used to stand." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(8835f, -2010f), within = 130f, after = "post", line = "\"My nephew moved it? For his nets?\" A long look at the sea. \"Since the spring. And we have been so rude to it.\"", note = End },
                } },

                // ================================================================ Ghostlight Fens
                new Story { id = "nearlyReady", land = "ghostlightFens", title = "Nearly Ready", things = "lantern", beats = new[] // 55
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(-2124f, -5120f), within = 180f, line = "She finishes eleven every night, and stops half way through the twelfth. It has been thirty years. If you ask her, she says that she got tired." },
                    new Beat { name = "bench", prop = "nearlyReady/lantern", within = 7f, from = 19f, until = 5f, verb = "look", ask = "Look at the lantern on the bench", after = "told", line = "Three sides have their paper. The fourth is open. The brush that lies across it is still wet." },
                    new Beat { name = "tree", site = "lanternTree", within = 18f, from = 19f, until = 5f, after = "bench", line = "Every branch is full. On the lowest one there is a gap, just wide enough for one more. No moss has grown there. Somebody wipes it." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(-2124f, -5120f), within = 180f, after = "tree", line = "A lamp on the tree is for somebody the fen has kept. Her husband went out for reeds. She says that his is nearly ready.", note = End },
                } },
                new Story { id = "leftEarly", land = "ghostlightFens", title = "He Left Early", beats = new[] // 56: before Are You Him?, in any order
                {
                    new Beat { name = "wedding", spoke = "towns", point = true, en = new Vector2(-1330f, -4655f), within = 140f, unless = "lair|terror_ghostlightFens", line = "I was at that wedding. I was six. There were forty lanterns, and I was allowed to carry one. We sang until it was light, and then we stopped, one after another." },
                    new Beat { name = "chair", prop = "leftEarly/chair", within = 12f, from = 7f, until = 18f, verb = "look", ask = "Look at the chair", unless = "lair|terror_ghostlightFens", line = "One chair, turned to the water. The boards in front of it are worn in two places, where the feet go." },
                    new Beat { name = "late", spoke = "towns", point = true, en = new Vector2(-150f, -5300f), within = 140f, unless = "lair|terror_ghostlightFens", line = "People say that he was late. He was not. He set out early, so as to be there on time. He took the short way." },
                } },
                new Story { id = "noTaxCollector", land = "ghostlightFens", title = "Thirty Years Without a Tax Collector", beats = new[] // 82
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(-150f, -5300f), within = 140f, line = "They say in Lampwick that this village is cursed. We say so too. We have not had a tax collector here for thirty years." },
                } },

                // ================================================================ Cloudpiercer Peaks
                new Story { id = "roomForName", land = "cloudpiercer", title = "Room for a Name", things = "names1, names2, names3, chisel", beats = new[] // 58
                {
                    new Beat { name = "first", prop = "roomForName/names1", within = 7f, verb = "look", ask = "Look at the names", line = "Hundreds of them. They were cut by people who still had the breath for it." },
                    new Beat { name = "second", prop = "roomForName/names2", within = 7f, verb = "look", ask = "Look at the names", after = "first", line = "Fewer. Some are the same names as below, cut smaller." },
                    new Beat { name = "third", prop = "roomForName/names3", within = 7f, verb = "look", ask = "Look at the names", after = "second", line = "'Lu Ping was here.' Under it, in another hand: 'So was his mother.'" },
                    new Beat { name = "last", prop = "roomForName/chisel", within = 7f, after = "third", line = "No names at all. On the ledge lies a chisel.", note = End },
                } },
                new Story { id = "rollsIt", land = "cloudpiercer", title = "When He Is Not Well He Rolls It", beats = new[] // 59
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8480f, 2915f), within = 230f, line = "Are you going up past the hut? Then take the hermit his rice. He never says thank you. He says what the weather will be." },
                    new Beat { name = "rice", point = true, en = new Vector2(7633f, 2589f), within = 11f, verb = "look", ask = "Put the rice down", after = "told", line = "An empty bag hangs by the door, washed and folded. You leave the full one, and take the empty one with you." },
                    new Beat { name = "wind", point = true, en = new Vector2(7633f, 2589f), within = 25f, after = "rice", line = "Wind from the west by evening." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(8480f, 2915f), within = 230f, after = "wind", line = "Folded? Then he is well. When he is not well, he only rolls it.", note = End },
                } },
                new Story { id = "outOfHabit", land = "cloudpiercer", title = "Out of Habit", things = "pineBridgeGap", beats = new[] // 60
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(6690f, 2640f), within = 140f, line = "There is a plank out of the pine bridge. It has been out since before I was born. One steps over. That is why nobody mends it." },
                    new Beat { name = "plank", point = true, en = new Vector2(8783f, 3279.5f), within = 6f, verb = "look", ask = "Lay the plank", after = "told", line = "It has been leaning against the rail all this time, with the nails beside it in a twist of paper. It fits." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(6690f, 2640f), within = 140f, after = "plank", line = "Mended? I was up there this morning. I stepped over it.", note = End },
                } },
                new Story { id = "blueThread", land = "cloudpiercer", title = "The One With the Blue Thread", beats = new[] // 61
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8480f, 2915f), within = 230f, line = "An old woman with an umbrella went up in the spring, on her own. She sang. We could hear her for two days, a little higher each time." },
                    new Beat { name = "seat", seat = "the seat at the edge of the cloud", sat = 8f, after = "told", line = "Somebody has tied a blue thread to a twig, at the height of a small person's hand. There is another where the cloud begins." },
                    new Beat { name = "umbrellas", point = true, en = new Vector2(8287f, 3262f), within = 8f, verb = "look", ask = "Look at the umbrellas", after = "seat", line = "Umbrellas in a jar, for whoever comes next. One has a blue thread round its handle. It is dry. It does not rain up here.", note = End },
                } },
                new Story { id = "tenGrooves", land = "cloudpiercer", title = "Ten Grooves", beats = new[] // 62
                {
                    new Beat { name = "edge", point = true, en = new Vector2(8461f, 3197f), within = 9f, verb = "look", ask = "Look at the edge", needs = "lair|terror_cloudpiercer", line = "A hundred years of scuffs, all going out. Under them, on the lip of the stone, are ten grooves, a finger deep. Somebody hung here once, one step from the top, and nobody came down.", note = End },
                } },

                // ================================================================ Southern Wilds
                new Story { id = "halfDone", land = "southernWilds", title = "Half Done, and Very Good", beats = new[] // 63: after the last page of The Watcher's Book, read in the same sitting
                {
                    new Beat { name = "roots", site = "terror_southernWilds", within = 20f, verb = "look", ask = "Look among the roots", needs = "lair|terror_southernWilds", after = "watchersBook/last", line = "A drawing stick, sharpened at both ends, and one page. Antlers. So it was drawn after all. It is half done, and very good.", note = End },
                } },
                new Story { id = "begunToKnock", land = "southernWilds", title = "It Has Begun to Knock", things = "nest", beats = new[] // 64
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, needs = "secret|wildsChest", line = "My boy brought home an egg. It is warm, and since last night it knocks. I should like it to be gone before its mother learns where we live." },
                    new Beat { name = "nest", prop = "begunToKnock/nest", within = 5f, verb = "look", ask = "Put the egg back", after = "told", line = "A hollow as wide as a cartwheel, lined with down. You lay it with the others, and turn it the way they lie." },
                    new Beat { name = "seat", seat = "the seat in the reeds", sat = 8f, after = "nest", line = "Something large settles down, out there in the reeds, and sighs." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, after = "seat", line = "He wants to know whether she counted them. I said that she did.", note = End },
                } },
                new Story { id = "countedTrees", land = "southernWilds", title = "Nobody Counted the Trees", things = "stump", beats = new[] // 65
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(10560f, -4830f), within = 140f, line = "The boar used to run from us. Now they stand and look at us first." },
                    new Beat { name = "stump", prop = "countedTrees/stump", within = 4f, verb = "look", ask = "Look at a cut stump", after = "told", line = "Cut clean, with a good axe. It has put up a new shoot, and the shoot has thorns. This kind of tree has none." },
                    new Beat { name = "again", spoke = "towns", point = true, en = new Vector2(10560f, -4830f), within = 140f, after = "stump", line = "My grandfather sold that wood. He counted the money twice. He never said how many trees it was.", note = End },
                } },
                new Story { id = "whoseTree", land = "southernWilds", title = "Whose Tree It Was", beats = new[] // 66
                {
                    new Beat { name = "paths", site = "terror_southernWilds", within = 24f, from = 7f, until = 18f, verb = "look", ask = "Look at the ground round the stump", line = "Paths come in from every side, worn deep, and none of them goes on. The hunters go to the Elder. This is where everybody else went.", note = End },
                } },
                new Story { id = "pathFirst", land = "southernWilds", title = "The Path Was First", things = "pit, loose, open", beats = new[] // 67: one does one of two things, and both are answers (84)
                {
                    new Beat { name = "pitDug", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, line = "Boar. Every night, straight through the field. We have dug a pit on their path. One night, and it is over." },
                    new Beat { name = "mother", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, after = "pitDug", line = "My mother laid out that field across their path. The path was first. She said so herself." },
                    new Beat { name = "pit", prop = "pathFirst/pit", within = 4f, verb = "look", ask = "Leave the pit open", after = "mother", bar = "fence", line = "You step round it. It has been dug with great care." },
                    new Beat { name = "fence", prop = "pathFirst/loose", within = 4f, verb = "look", ask = "Take down two lengths of fence", after = "mother", bar = "pit", line = "One on this side, one on that. It leaves a way through the middle, as wide as a boar and a little polite." },
                    new Beat { name = "quiet", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, after = "pit", nights = 1, line = "A quiet night. The field is whole. The path has grass on it already.", note = End },
                    new Beat { name = "row", spoke = "towns", point = true, en = new Vector2(8200f, -6480f), within = 140f, after = "fence", nights = 1, line = "They walk through in a row now, and eat the edges. He counts them. He gave up last night at forty-three.", note = End },
                } },

                // ================================================================ across the lands
                new Story { id = "ofEachOther", land = "azureFoothills", title = "What They Say of Each Other", beats = new[] // 68: six lines, each once one knows both
                {
                    new Beat { name = "yun", spoke = "cast|yunQingxuan", needs = "cast|huaLian", who = "Yun Qingxuan", line = "Hua Lian says that my music upsets the herbs. And then hums it all afternoon, on that rope." },
                } },
                new Story { id = "ofEachOtherMarsh", land = "blackwindMarsh", title = "What They Say of Each Other", beats = new[] // 68, goes on
                {
                    new Beat { name = "mu", spoke = "cast|muChengfeng", needs = "cast|heiYao", who = "Mu Chengfeng", line = "Hei Yao never pays, and I never ask. One of us owes the other something. We have both forgotten which." },
                } },
                new Story { id = "ofEachOtherFrost", land = "frostpeak", title = "What They Say of Each Other", beats = new[] // 68, goes on
                {
                    new Beat { name = "luo", spoke = "cast|luoQingtian", needs = "cast|baiLuoxue", who = "Luo Qingtian", line = "Bai Luoxue walks up. I fly up. Guess which of us is there first, with the tea made." },
                } },
                new Story { id = "ofEachOtherSoul", land = "soulValley", title = "What They Say of Each Other", beats = new[] // 68, goes on
                {
                    new Beat { name = "geng", spoke = "cast|gengWuyou", needs = "cast|shenYue", who = "Geng Wuyou", line = "Shen Yue knows how my work will end. I have asked not to be told. I now check everything twice." },
                } },
                new Story { id = "ofEachOtherField", land = "fallenBattlefield", title = "What They Say of Each Other", beats = new[] // 68, goes on
                {
                    new Beat { name = "feng", spoke = "cast|fengXiao", needs = "cast|weiZhaoyan", who = "Feng Xiao", line = "Wei Zhaoyan has never laughed at anything I said. I practise on the spears first now." },
                    new Beat { name = "qiao", spoke = "cast|qiaoWanqing", needs = "cast|fengXiao", who = "Qiao Wanqing", line = "Feng Xiao drinks to every stone here by name, and gets half of the names wrong. I have stopped correcting it. The stones do not mind." },
                } },
                new Story { id = "sameCup", land = "kunlun", title = "The Same Cup", things = "cup", beats = new[] // 69
                {
                    new Beat { name = "step", prop = "sameCup/cup", within = 8f, needs = "hidden|hpHermitsCave", line = "A cup beside the footprint, half full. Like the one in the hermit's cave. The tea is warm." },
                } },
                new Story { id = "sameCupWell", land = "cloudpiercer", title = "The Same Cup", things = "cup", beats = new[] // 69, goes on
                {
                    new Beat { name = "well", prop = "sameCupWell/cup", within = 8f, after = "sameCup/step", line = "On the well's rim, the same cup. Still warm. Whoever drinks from it is always one step ahead." },
                } },
                new Story { id = "sameCupCave", land = "azureFoothills", title = "The Same Cup", beats = new[] // 69, goes on
                {
                    new Beat { name = "cave", site = "hpHermitsCave", within = 3f, after = "sameCup/step, sameCupWell/well", line = "The cup stands where it stood. There is a little less in it.", note = End },
                } },
                new Story { id = "wrongPlace", land = "frostpeak", title = "In the Wrong Place", beats = new[] // 70
                {
                    new Beat { name = "fans", body = "wrongPlace/fan", verb = "talk", ask = "Speak with the pedlar", who = "Pedlar Fan", line = "Fans! Good fans. Yes, I know. That is why they are cheap." },
                } },
                new Story { id = "wrongPlaceSands", land = "mirageSands", title = "In the Wrong Place", beats = new[] // 70, goes on
                {
                    new Beat { name = "umbrellas", body = "wrongPlaceSands/fan", verb = "talk", ask = "Speak with the pedlar", who = "Pedlar Fan", line = "Umbrellas. It did rain here once. My father sold eleven." },
                } },
                new Story { id = "wrongPlaceCoast", land = "leviathanCoast", title = "In the Wrong Place", beats = new[] // 70, goes on
                {
                    new Beat { name = "salt", body = "wrongPlaceCoast/fan", verb = "talk", ask = "Speak with the pedlar", who = "Pedlar Fan", line = "Sea salt, from a very long way inland. I had not thought that through." },
                } },
                new Story { id = "wrongPlaceFens", land = "ghostlightFens", title = "In the Wrong Place", beats = new[] // 70, goes on
                {
                    new Beat { name = "lamps", body = "wrongPlaceFens/fan", verb = "talk", ask = "Speak with the pedlar", who = "Pedlar Fan", line = "Lamps. They were extremely kind about it." },
                } },
                // "Once one has met the pedlar three times": in any three of the four lands above
                new Story { id = "wrongPlaceDust", land = "redDust", title = "In the Wrong Place", beats = new[] // 70, goes on
                {
                    new Beat { name = "again", body = "wrongPlaceDust/fan", verb = "talk", ask = "Speak with the pedlar", after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps", least = 3, who = "Pedlar Fan", line = "You again! You get about a great deal, for somebody who never buys a fan." },
                } },
                new Story { id = "wrongPlaceHome", land = "willowmere", title = "In the Wrong Place", beats = new[] // 70, goes on
                {
                    new Beat { name = "home", body = "wrongPlaceHome/fan", verb = "talk", ask = "Speak with the pedlar", after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps, wrongPlaceDust/again", who = "Pedlar Fan", line = "I am going home for a week. They say there that everything I sell is in the wrong place. I think they mean me.", note = End },
                } },
                new Story { id = "neverRusted", land = "kunlun", title = "The Sword That Never Rusted", beats = new[] // 71: after the bright sword of The Unrusted Sword has been found
                {
                    new Beat { name = "cliff", site = "swordCliff", within = 14f, needs = "secret|fieldSword", line = "Every sword in this cliff has rusted. The one in the southern grave had not. Somebody kept it." },
                } },
                new Story { id = "neverRustedAzure", land = "azureFoothills", title = "The Sword That Never Rusted", beats = new[] // 71, goes on
                {
                    new Beat { name = "cut", site = "swordTestingStone", within = 9f, verb = "look", ask = "Look into the cut", needs = "secret|fieldSword", after = "neverRusted/cliff", line = "Straight, narrow, and not one chip. You think of the bright sword in the south. The cut is about as wide." },
                    new Beat { name = "lu", spoke = "elder|luChangfeng", needs = "secret|fieldSword", after = "cut", who = "Lu Changfeng", line = "A sword that does not rust has been kept by somebody. Swords do not keep themselves.", note = End },
                } },
                new Story { id = "fourBells", land = "frostpeak", title = "Four Bells", things = "sound_fourBells", beats = new[] // 73: heard in the order of the verse, in one sitting
                {
                    new Beat { name = "verse", spoke = "elder|jingYuan", who = "Jing Yuan", line = "My teacher had a verse. 'Rain has the first. The storm has the second. The third is for nothing. The fourth keeps the hour.' He said that one should hear them in that order. He did not say why. He was like that." },
                } },
                new Story { id = "fourBellsWest", land = "kunlun", title = "Four Bells", things = "sound_fourBells", beats = new[] // 73, goes on
                {
                    new Beat { name = "one", site = "westwindBell", within = 20f, sky = "wet", after = "fourBells/verse", line = "One. It is very low, and it goes on after you have stopped hearing it." },
                } },
                new Story { id = "fourBellsTide", land = "leviathanCoast", title = "Four Bells", things = "sound_fourBells", beats = new[] // 73, goes on
                {
                    new Beat { name = "two", site = "tideBell", within = 30f, sky = "wet", after = "fourBellsWest/one", line = "Two. It is higher than the first, by about a step." },
                } },
                new Story { id = "fourBellsStorm", land = "frostpeak", title = "Four Bells", things = "sound_fourBells", beats = new[] // 73, goes on
                {
                    new Beat { name = "three", site = "hpFrozenBell", within = 15f, from = 5f, until = 7f, after = "fourBellsTide/two", line = "Three. Now you find that you are waiting for something." },
                } },
                new Story { id = "fourBellsFen", land = "ghostlightFens", title = "Four Bells", things = "sound_fourBells", beats = new[] // 73, goes on
                {
                    new Beat { name = "four", site = "sunkenShrine", within = 40f, from = 20.5f, until = 3.5f, sky = "still", after = "fourBellsStorm/three", line = "Four. It is the beginning of a tune. You go on humming where it stops, and get it wrong, and it does not matter.", note = End },
                } },
                new Story { id = "songAddress", land = "redDust", title = "The Song With an Address", beats = new[] // 74
                {
                    new Beat { name = "song", body = "songAddress/singer", verb = "talk", ask = "Speak with the singer", line = "'Begin where all the roads are counted. / Ask the man who is not in. / Pay the dead what you still owe them, / and then sit down, and then begin.'" },
                    new Beat { name = "milestone", site = "milestoneOfRoads", within = 12f, after = "song", line = "Here the roads are counted. You catch yourself humming." },
                    new Beat { name = "customs", site = "oldCustomsHouse", within = 14f, after = "song", line = "Nobody is in. You ask all the same." },
                    new Beat { name = "well", site = "hpDebtorsWell", within = 6f, after = "milestone, customs", line = "You sit down on the edge. The song has no second verse. From here one can hear why: the wind does that part." },
                    new Beat { name = "again", body = "songAddress/singer", verb = "talk", ask = "Speak with the singer", after = "well", line = "You went? Most people only clap.", note = End },
                } },
                new Story { id = "beenTold", land = "fallenBattlefield", title = "He Has Been Told", beats = new[] // 75
                {
                    new Beat { name = "morning", prop = "beenTold/stone", within = 4f, from = 6f, until = 10f, verb = "read", ask = "Read the stone", line = "'Here lies a good husband.'" },
                    new Beat { name = "noon", prop = "beenTold/stone", within = 4f, from = 11f, until = 14f, verb = "read", ask = "Read the stone", line = "'Here lies a husband.'" },
                    new Beat { name = "dusk", prop = "beenTold/stone", within = 4f, from = 17f, until = 19.5f, verb = "read", ask = "Read the stone", line = "'Here lies.'" },
                    new Beat { name = "night", prop = "beenTold/stone", within = 4f, from = 20f, until = 5f, verb = "read", ask = "Read the stone", line = "The stone is blank. It is still warm from the sun." },
                    new Beat { name = "told", prop = "beenTold/stone", within = 4f, from = 6f, until = 10f, verb = "read", ask = "Read the stone", after = "morning, noon, dusk, night", nights = 1, line = "'Here lies a good husband. He has been told.'", note = End },
                } },
                new Story { id = "everybodyKnows", land = "redDust", title = "What Everybody Knows", beats = new[] // 76
                {
                    new Beat { name = "title", prop = "everybodyKnows/book", within = 3f, verb = "read", ask = "Open the book", line = "'What Everybody Knows. All of it was told to the author by somebody who was quite sure.'" },
                    new Beat { name = "azure", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "title", line = "'Azure Foothills. Cloudrest was built on a cloud. It came down slowly, and nobody was hurt.'" },
                    new Beat { name = "willow", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "azure", line = "'Willowmere. All the carp there are the same carp.'" },
                    new Beat { name = "marsh", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "willow", line = "'Blackwind Marsh. There is no lamp in the reeds. (See also: the lamp in the reeds.)'" },
                    new Beat { name = "ember", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "marsh", line = "'Ember Wastes. The giant comes nearer to the town by a finger's width in a hundred years. It is about the noise.'" },
                    new Beat { name = "frost", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "ember", line = "'Frostpeak. If one strikes the abbot, he rings.'" },
                    new Beat { name = "mirage", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "frost", line = "'Mirage Sands. There are eight wells. One was counted twice.'" },
                    new Beat { name = "coast", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "mirage", line = "'Leviathan Coast. The leviathan was about as big as a cow.'" },
                    new Beat { name = "stair", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn a page", after = "coast", line = "'Cloudpiercer. The stair has more steps going up than coming down.'" },
                    new Beat { name = "last", prop = "everybodyKnows/book", within = 3f, verb = "turn", ask = "Turn to the last page", after = "stair", line = "'Two of these are true. The author no longer knows which.'", note = End },
                } },
                new Story { id = "kettlefold", land = "kunlun", title = "Kettlefold", things = "kettlefold", beats = new[] // 77. "Core Formation at that age?" is only for who has reached it: that has to be asked of the engine before this opens
                {
                    new Beat { name = "board", point = true, en = new Vector2(5731f, 560f), within = 8f, line = "'Swords in the barrel, please.'" },
                    new Beat { name = "rule", spoke = "towns", point = true, en = new Vector2(5731f, 520f), within = 70f, after = "board", line = "Nobody flies here. It is the one rule. We walk to the well, and complain about our knees." },
                    new Beat { name = "kindling", spoke = "towns", point = true, en = new Vector2(5731f, 520f), within = 70f, after = "rule", line = "He used to split mountains. Now he splits kindling. He says that it is harder. One has to stop." },
                    new Beat { name = "thunder", spoke = "towns", point = true, en = new Vector2(5731f, 520f), within = 70f, after = "kindling", line = "We had a thunderstorm in the autumn. We all went out to look at it, and nobody asked whose it was." },
                    new Beat { name = "soup", spoke = "towns", point = true, en = new Vector2(5731f, 520f), within = 70f, after = "thunder", line = "Core Formation at that age? No, no, I am not impressed. I am sorry for you. Have some soup." },
                    new Beat { name = "leaving", point = true, en = new Vector2(5731f, 560f), within = 8f, after = "thunder", line = "Come again when you are tired. Not before.", note = End },
                } },
                new Story { id = "handsSoul", land = "soulValley", title = "Small things to do with one's hands", beats = new[] // 78: wherever such a thing stands (`things`), the second line at another of its kind
                {
                    new Beat { name = "stick", prop = "handsSoul/burner", within = 2.5f, verb = "look", ask = "Light a stick", line = "The smoke goes straight up, and then thinks better of it." },
                } },
                new Story { id = "handsCoast", land = "leviathanCoast", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "crooked", prop = "handsCoast/burner", within = 2.5f, verb = "look", ask = "Light a stick", line = "Three sticks are burning already. Yours is the crooked one." },
                } },
                new Story { id = "handsDust", land = "redDust", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "red", prop = "handsDust/board", within = 2.5f, verb = "look", ask = "Look at the board", line = "Red wins in four moves. It has been red's turn for a long time." },
                } },
                new Story { id = "handsAzure", land = "azureFoothills", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "pebble", prop = "handsAzure/board", within = 2.5f, verb = "look", ask = "Look at the board", line = "Somebody has put a pebble in place of the lost general. The pebble is winning." },
                } },
                new Story { id = "handsPeaks", land = "cloudpiercer", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "goose", prop = "handsPeaks/notices", within = 2.5f, verb = "read", ask = "Read the notices", line = "'Lost: one goose, grey. Answers to nobody.' Below it: 'Found: one goose. Please come. Please come soon.'" },
                } },
                new Story { id = "handsIsles", land = "thousandIsles", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "ladder", prop = "handsIsles/notices", within = 2.5f, verb = "read", ask = "Read the notices", line = "'Whoever took my ladder: I am on the roof.' The paper is quite old." },
                } },
                new Story { id = "handsField", land = "fallenBattlefield", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "weeds", prop = "handsField/grave", within = 2.5f, verb = "look", ask = "Pull out the weeds", line = "There are not many. Somebody else does this too." },
                } },
                new Story { id = "handsFens", land = "ghostlightFens", title = "Small things to do with one's hands", beats = new[] // 78, goes on
                {
                    new Beat { name = "name", prop = "handsFens/grave", within = 2.5f, verb = "look", ask = "Pull out the weeds", line = "You read the name aloud. It costs nothing, and it is a good name." },
                } },
                new Story { id = "cameFor", land = "azureFoothills", title = "What Was It You Came For?", things = "ridgeTemple", beats = new[] // 79
                {
                    new Beat { name = "told", spoke = "towns", point = true, en = new Vector2(0f, 0f), within = 450f, line = "Is that smoke, up on the ridge? Nobody lives there. My mother used to say so every evening, at about this time." },
                    new Beat { name = "yard", site = "ridgeTemple", within = 14f, line = "Weeds, as high as your knee. The doorstep has been swept." },
                    new Beat { name = "altar", site = "ridgeTempleAltar", within = 4f, verb = "look", ask = "Look behind the altar", after = "yard", line = "Steps, going down. The dust lies thick on them, and there is not one footprint in it. The smoke comes up from here." },
                    new Beat { name = "foot", site = "ridgeTempleRoom", within = 6f, after = "altar", line = "Somebody sat down here to think, a very long time ago, and is sitting here still, quite straight, with open hands. In a dish beside them an ember has not gone out." },
                    new Beat { name = "wall", site = "ridgeTempleRoom", within = 5f, verb = "read", ask = "Read the wall", after = "foot", line = "'I have nothing to leave you. I had a great deal once. It was heavy, and I put it down somewhere, and have been well since. If you came for it, sit down first. The mat is dry.'" },
                    new Beat { name = "mat", seat = "the mat under the ridge temple", sat = 20f, after = "wall", line = "When you get up, it is evening. You had gone out for something. Herbs, was it?", note = End },
                } },
                new Story { id = "rockGate", land = "thousandIsles", title = "The Village in the Rock", beats = new[] // on coming through the gate of the hollow rock
                {
                    new Beat { name = "gate", point = true, en = new Vector2(8414.4f, -2812f), within = 3.5f, line = "Lamps, washing, somebody's supper. People live in here." },
                } },
                new Story { id = "sternNames", land = "leviathanCoast", title = "The Names on the Stern", beats = new[] // one of the three old hulls
                {
                    new Beat { name = "names", point = true, en = new Vector2(10818f, 890f), within = 9f, verb = "read", ask = "Read the names on the stern", again = true, line = "Forty names are cut into the stern, one under the other. Somebody has come back since and smoothed three of them away." },
                } },
            });

            things.AddRange(new[]
            {
                new Prop { id = "clearingBell/bellWeed", land = "leviathanCoast", model = "bellWeed", en = new Vector2(10868f, 1060f), face = 270f, high = 1.6f, up = 0.3f, bar = "clearingBell/weed", hand = true, through = true }, // the rock is 1.5 m under the bell's mouth, and the weed hangs 1.2 m
                new Prop { id = "patientGoose/stern", land = "leviathanCoast", model = "gooseStern", en = new Vector2(10682.7f, 568.6f), face = 320f }, // in line with the bow, broken end to broken end: the goose looks north-east
                new Prop { id = "patientGoose/jar", land = "leviathanCoast", model = "potClay", en = new Vector2(10672.4f, 566.2f), face = 0f }, // the jar beside the two crates
                new Prop { id = "lastFlag/down", land = "soulValley", model = "smallFlagDown", en = new Vector2(-1984.4f, 3107.6f), face = 0f, bar = "lastFlag/set", hand = true, through = true },
                new Prop { id = "lastFlag/up", land = "soulValley", model = "smallFlagUp", en = new Vector2(-1984.4f, 3107.6f), face = 0f, after = "lastFlag/set", hand = true },
                new Prop { id = "tastesOfMud/thread", land = "venomJungle", model = "greenThread", en = new Vector2(4990f, -5095f), face = 107f, up = 1f, bar = "tastesOfMud/gap", through = true }, // in the stream under the last fall; water there is at least 1.2 m deep
                new Prop { id = "tastesOfMud/seep", land = "venomJungle", model = "venomSeep", en = new Vector2(4470f, -5092f), face = 55f, through = true }, // above the falls whose water runs down to Fernwater (campFalls); it leaks toward them
                new Prop { id = "rudeToIt/post", land = "thousandIsles", model = "tidePost", en = new Vector2(8806f, -2000f), face = 0f },
                new Prop { id = "rudeToIt/hole", land = "thousandIsles", model = "postHole", en = new Vector2(8807.4f, -2000.6f), face = 0f, through = true }, // two steps up the beach
                new Prop { id = "nearlyReady/lantern", land = "ghostlightFens", model = "openLantern", en = new Vector2(-2262.9f, -5119.5f), face = 90f, high = -0.4f }, // with its bench, on the hall's deck by the front wall, where one can come at night too
                new Prop { id = "leftEarly/chair", land = "ghostlightFens", model = "chairOnBoards", en = new Vector2(-901f, -6448f), face = 0f }, // on the grass before the shrine's platform, looking out over the water
                new Prop { id = "roomForName/names1", land = "cloudpiercer", model = "cutNames", en = new Vector2(8572f, 3078f), face = 0f, high = 140f }, // full of names
                new Prop { id = "roomForName/names2", land = "cloudpiercer", model = "cutNamesFew", en = new Vector2(8486f, 3120f), face = 0f, high = 170f },
                new Prop { id = "roomForName/names3", land = "cloudpiercer", model = "cutNamesTwo", en = new Vector2(8574f, 3162f), face = 0f, high = 200f },
                new Prop { id = "roomForName/chisel", land = "cloudpiercer", model = "chiselOnLedge", en = new Vector2(8490f, 3204f), face = 0f, high = 230f },
                new Prop { id = "begunToKnock/nest", land = "southernWilds", model = "reedNest", en = new Vector2(7935f, -6470f), face = 0f },
                new Prop { id = "countedTrees/stump", land = "southernWilds", model = "thornStump", en = new Vector2(7845f, -4935f), face = 0f },
                new Prop { id = "pathFirst/pit", land = "southernWilds", model = "boarPit", en = new Vector2(8139f, -6409f), face = 304f }, // on the path, half way from the plot's own marker to the fence
                new Prop { id = "pathFirst/loose", land = "southernWilds", model = "looseFence", en = new Vector2(8145f, -6413f), face = 304f, bar = "pathFirst/fence", hand = true },
                new Prop { id = "pathFirst/open", land = "southernWilds", model = "openFence", en = new Vector2(8145f, -6413f), face = 304f, after = "pathFirst/fence", hand = true, through = true },
                new Prop { id = "sameCup/cup", land = "kunlun", model = "teaCup", en = new Vector2(8262.2f, 1031.8f), face = 0f }, // beside the footprint
                new Prop { id = "sameCupWell/cup", land = "cloudpiercer", model = "teaCup", en = new Vector2(8940.23f, 3181.56f), face = 0f, high = 259f }, // on the well's rim, on the side one comes from
                new Prop { id = "beenTold/stone", land = "fallenBattlefield", model = "blankGrave", en = new Vector2(2431f, -3850f), face = 90f },
                new Prop { id = "everybodyKnows/book", land = "redDust", model = "bookOnStand", en = new Vector2(2392f, -1230f), face = 0f },
                new Prop { id = "handsSoul/burner", land = "soulValley", model = "incenseBurner", en = new Vector2(-2600f, 1975f), face = 0f },
                new Prop { id = "handsCoast/burner", land = "leviathanCoast", model = "incenseBurnerLit", en = new Vector2(10158f, 1425f), face = 0f }, // three sticks burning
                new Prop { id = "handsDust/board", land = "redDust", model = "chessLeft", en = new Vector2(1675f, -339f), face = 0f }, // red to move
                new Prop { id = "handsAzure/board", land = "azureFoothills", model = "chessPebble", en = new Vector2(-1082f, 1198f), face = 0f }, // a pebble for the lost general
                new Prop { id = "handsPeaks/notices", land = "cloudpiercer", model = "noticeBoard", en = new Vector2(8492f, 2925f), face = 0f },
                new Prop { id = "handsIsles/notices", land = "thousandIsles", model = "noticeBoard", en = new Vector2(8840f, -2014f), face = 0f },
                new Prop { id = "handsField/grave", land = "fallenBattlefield", model = "weedyGrave", en = new Vector2(2425f, -3856f), face = 90f },
                new Prop { id = "handsFens/grave", land = "ghostlightFens", model = "weedyGrave", en = new Vector2(-1310f, -4690f), face = 0f },
                new Prop { id = "countAgain/list", land = "soulValley", model = "musterList", en = new Vector2(-3148.68f, 2153.88f), face = 235f, high = 60.4f, through = true }, // on the desk; better with, open without (48)
                new Prop { id = "firstSentence/sheet", land = "soulValley", model = "sealAndSheet", en = new Vector2(-3148.99f, 2154.31f), face = 235f, high = 60.4f, through = true }, // on the desk; better with, open without (50)
                new Prop { id = "rollsIt/bag", land = "cloudpiercer", model = "foldedBag", en = new Vector2(7631.74f, 2587.47f), face = 228f, high = 111f, bar = "rollsIt/rice", hand = true, through = true }, // on the wall beside the door; better with, open without (59)
                new Prop { id = "halfDone/page", land = "southernWilds", model = "stickAndPage", en = new Vector2(7812f, -4958f), face = 0f, through = true }, // among the roots; better with, open without (63)
                // Pedlar Fan's cart, beside them in each land and gone the morning after they have spoken
                new Prop { id = "wrongPlace/cart", land = "frostpeak", model = "goodsCartSacks", en = new Vector2(4068.2f, 2825.6f), bar = "fans", barNights = 1 },
                new Prop { id = "wrongPlaceSands/cart", land = "mirageSands", model = "goodsCartSacks", en = new Vector2(6516.2f, -3835.4f), bar = "umbrellas", barNights = 1 },
                new Prop { id = "wrongPlaceCoast/cart", land = "leviathanCoast", model = "goodsCartSacks", en = new Vector2(9863.2f, 323.6f), bar = "salt", barNights = 1 },
                new Prop { id = "wrongPlaceFens/cart", land = "ghostlightFens", model = "goodsCartSacks", en = new Vector2(-2125.8f, -5119.4f), bar = "lamps", barNights = 1 },
                new Prop { id = "wrongPlaceDust/cart", land = "redDust", model = "goodsCartSacks", en = new Vector2(2318.2f, -1151.4f), after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps", least = 3, bar = "again", barNights = 1 },
                new Prop { id = "wrongPlaceHome/cart", land = "willowmere", model = "goodsCartSacks", en = new Vector2(-1841.8f, -1231.4f), after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps, wrongPlaceDust/again", bar = "home", barNights = 1 },
            });

            // Today's figures. 52 waits for a tame beast that can sit somewhere for a story (fallsBeast): a person's model will not do.
            people.AddRange(new[]
            {
                new Body { id = "wrongPlace/fan", land = "frostpeak", look = "merchant", en = new Vector2(4070f, 2825f), face = 180f, from = 7f, until = 19f, bar = "fans", barNights = 1 },
                new Body { id = "wrongPlaceSands/fan", land = "mirageSands", look = "merchant", en = new Vector2(6518f, -3836f), face = 180f, from = 7f, until = 19f, bar = "umbrellas", barNights = 1 },
                new Body { id = "wrongPlaceCoast/fan", land = "leviathanCoast", look = "merchant", en = new Vector2(9865f, 323f), face = 180f, from = 7f, until = 19f, bar = "salt", barNights = 1 },
                new Body { id = "wrongPlaceFens/fan", land = "ghostlightFens", look = "merchant", en = new Vector2(-2124f, -5120f), face = 180f, from = 7f, until = 19f, bar = "lamps", barNights = 1 },
                new Body { id = "wrongPlaceDust/fan", land = "redDust", look = "merchant", en = new Vector2(2320f, -1152f), face = 180f, from = 7f, until = 19f, after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps", least = 3, bar = "again", barNights = 1 },
                new Body { id = "wrongPlaceHome/fan", land = "willowmere", look = "merchant", en = new Vector2(-1840f, -1232f), face = 180f, from = 7f, until = 19f, after = "wrongPlace/fans, wrongPlaceSands/umbrellas, wrongPlaceCoast/salt, wrongPlaceFens/lamps, wrongPlaceDust/again", bar = "home", barNights = 1 },
                new Body { id = "songAddress/singer", land = "redDust", look = "townswoman", en = new Vector2(2300f, -1190f), face = 180f, from = 10f, until = 22f },
            });
        }
    }
}
