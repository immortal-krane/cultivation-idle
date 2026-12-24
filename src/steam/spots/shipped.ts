// The places whose words the owner has read, and what is done at them: this is all the game's engine knows of the new places.
// Written by `node scripts/ship-spots.mjs` from the drafts (lands/, tasks/lands/) and the list APPROVED in list.ts. Do not edit it.
import type { Task } from '../tasks/types';
import type { Tune } from '../tunes.types';
import type { Spot } from './types';

export const SHIPPED_SPOTS: Spot[] = [
  {
    "id": "willowmere:tipsyHeron",
    "standing": [
      [
        {
          "did": "willowmere:tipsyHeron.year"
        },
        {
          "met": "ying",
          "days": 2
        }
      ],
      [
        {
          "did": "willowmere:tipsyHeron.wine"
        },
        {
          "did": "willowmere:tipsyHeron.evening"
        }
      ],
      [
        {
          "did": "willowmere:tipsyHeron.barrel"
        },
        {
          "met": "storyteller",
          "days": 6
        }
      ],
      [
        {
          "did": "willowmere:tipsyHeron.jar"
        },
        {
          "craft": "brewing",
          "rank": 2
        }
      ]
    ],
    "people": [
      {
        "id": "ying",
        "name": "Mistress Ying",
        "who": "The brewer.",
        "look": "stallholder",
        "serves": [
          "restaurant"
        ],
        "offers": [
          "willowmere:tipsyHeron.wine",
          "willowmere:tipsyHeron.wall"
        ],
        "works": [
          {
            "is": "craft",
            "craft": "brewing",
            "teaches": true,
            "when": [
              {
                "did": "willowmere:tipsyHeron.wine"
              }
            ],
            "says": "Rice, water, and one thing more. Then you leave it alone. I can teach you the first two in a morning."
          }
        ],
        "lines": [
          {
            "says": "The step is lower than you think. The roof as well. People come in here bowing."
          },
          {
            "says": "I have not told you how your jar is doing. I have noticed that you have not asked. It is very hard on me.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.wine"
              },
              {
                "met": "ying",
                "days": 4
              }
            ]
          },
          {
            "says": "“Put it by the door and go away.” Forty years. I thought that it was the last thing she ever said to me, and it was a recipe.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.barrel"
              }
            ]
          },
          {
            "says": "You have a wine of your own coming on, down there. It wants a name. Do not call it after anybody. They change.",
            "when": [
              {
                "standing": 4
              }
            ]
          }
        ],
        "asks": [
          {
            "id": "old",
            "ask": "Ask how old a wine should be",
            "says": "It gets better up to the third year. After that it is the same wine, and a better story."
          }
        ]
      },
      {
        "id": "chun",
        "name": "Ying Chun",
        "who": "The eldest daughter. She would run it exactly like this, only properly.",
        "look": "townswoman",
        "hours": [
          8,
          23
        ],
        "offers": [
          "willowmere:tipsyHeron.barrel"
        ],
        "lines": [
          {
            "says": "Four hundred and eleven jars. Mother says that it is four hundred. That is what I mean."
          },
          {
            "says": "She has moved the whole stack to the door. All of it. She has gone away, as well: she is at my aunt’s. It has not happened since I was born.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.barrel"
              }
            ]
          }
        ]
      },
      {
        "id": "xia",
        "name": "Ying Xia",
        "who": "The middle daughter. She would knock through that wall and have music.",
        "look": "youthFemale",
        "offers": [
          "willowmere:tipsyHeron.year",
          "willowmere:tipsyHeron.evening",
          "willowmere:tipsyHeron.bed"
        ],
        "serves": [
          "bed"
        ],
        "lines": [
          {
            "says": "Did you know that nobody has ever danced in here? Look at that floor. It is crying out."
          },
          {
            "says": "You are a regular now, I am sorry to say. One guess, and when you lose I tell everybody. I tell them kindly.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.year"
              },
              {
                "met": "xia",
                "days": 4
              }
            ]
          },
          {
            "says": "What did you hear? On the stairs, with the jugs? I shall tell you mine. The man with the mule can read.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.evening"
              }
            ]
          }
        ]
      },
      {
        "id": "qiu",
        "name": "Ying Qiu",
        "who": "The youngest daughter. She would like to try a few things.",
        "look": "youthFemale",
        "offers": [
          "willowmere:tipsyHeron.leaf",
          "willowmere:tipsyHeron.jar"
        ],
        "lines": [
          {
            "says": "Taste this. Do not ask first. If I tell you, you will only taste what I tell you."
          },
          {
            "says": "You are quite right, there is turnip in it. But you finished the cup.",
            "when": [
              {
                "met": "qiu",
                "days": 2
              }
            ]
          },
          {
            "says": "Two spoons each. I dream about it. I have tried with grasshoppers, to get back to it. Do not tell Mother about the grasshoppers.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.leaf"
              }
            ]
          }
        ]
      },
      {
        "id": "storyteller",
        "name": "The storyteller",
        "who": "He is nearly at the end.",
        "look": "scholar",
        "hours": [
          18,
          2
        ],
        "lines": [
          {
            "says": "It is one long story, and I tell a piece of it each night. This is how it begins: there was a woman who had one jar, and she did not know what was in it."
          },
          {
            "says": "…so she carried it as far as the river, and there was a ferryman there who said that he would take her over for whatever was in the jar. “But I do not know what it is,” she said. “Then I might be getting a bargain,” said he. Tomorrow: what he got.",
            "when": [
              {
                "met": "storyteller",
                "days": 2
              }
            ]
          },
          {
            "says": "…and by now there were four of them, and the goose, and each of the four had looked into the jar when the others were asleep. Not one of them said so. They had all begun to be very kind to each other. Tomorrow I tell you why.",
            "when": [
              {
                "met": "storyteller",
                "days": 5
              }
            ]
          },
          {
            "says": "…the robber held it up to his ear. “It is empty,” he said. “Then why have you put it down so carefully?” she said. He had no answer to that. He is the fifth one, from here on. Nearly there now.",
            "when": [
              {
                "met": "storyteller",
                "days": 10
              }
            ]
          },
          {
            "says": "…they came over the hill, thirteen of them, and there was a lake where there had not been one. So she sat down. “This is as far as it goes,” she said. Somebody said that he was thirsty. Everybody looked at the jar. It is really very nearly the end.",
            "when": [
              {
                "met": "storyteller",
                "days": 18
              }
            ]
          },
          {
            "says": "…it was water, plain water, and it had come so far that they poured it on some rice, so as not to waste it, and forgot about it, and somebody built a roof over it for the time being. You are leaning on the wall. That is the end. I have never told it before. What do I do tomorrow?",
            "when": [
              {
                "met": "storyteller",
                "days": 30
              }
            ]
          }
        ],
        "asks": [
          {
            "id": "hum",
            "ask": "Ask what he was humming",
            "says": "Was I? I do that between two pieces, to keep the place, like a finger in a book. If you can play it, do. I should like to know how it goes on.",
            "when": [
              {
                "did": "willowmere:tipsyHeron.bed"
              }
            ]
          }
        ]
      }
    ],
    "things": [
      {
        "id": "cellar",
        "name": "The cellar",
        "use": "Walk to the back",
        "text": [
          {
            "says": [
              "Forty paces of jars, with names and years, and a smell that is a kind of drink by itself. Somebody’s wedding is down here, and somebody’s other wedding."
            ]
          },
          {
            "says": [
              "Forty paces of jars, and at the very back, one with your name. You had meant only to look in. You have wiped the dust off with your sleeve, and are telling it about the weather."
            ],
            "when": [
              {
                "did": "willowmere:tipsyHeron.wine"
              }
            ]
          }
        ],
        "seat": "It is cool and dark, and four hundred jars are busy doing nothing, all round you, extremely well."
      },
      {
        "id": "ownShelf",
        "name": "Your own place in the cellar",
        "use": "See to your jars",
        "hidden": {
          "until": [
            {
              "used": "willowmere:tipsyHeron.wine"
            }
          ],
          "hint": "There is a length of bare shelf at the back. The brewer says that it is not bare, it is being kept."
        },
        "works": [
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarOne",
            "label": "See to the first place"
          },
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarTwo",
            "label": "See to the second place"
          },
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarThree",
            "label": "See to the third place"
          },
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarFour",
            "label": "See to the fourth place"
          },
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarFive",
            "label": "See to the fifth place"
          },
          {
            "is": "leave",
            "kind": "jar",
            "as": "jarSix",
            "label": "See to the sixth place"
          }
        ],
        "text": [
          {
            "says": [
              "There is room for six. It has been scrubbed, and somebody has pushed a wedge under the one end, so that nothing of yours should roll."
            ]
          }
        ]
      },
      {
        "id": "coolWall",
        "name": "The wall that is cool on the wrong side",
        "use": "Lay your hand on it",
        "hidden": {
          "until": [
            {
              "sense": 135
            },
            {
              "did": "willowmere:tipsyHeron.wine"
            }
          ],
          "hint": "You are standing at the very back of the cellar, and there is a draught on your neck, and there is nothing behind you."
        },
        "text": [
          {
            "says": [
              "Behind it somebody has just laughed. It was a long time ago."
            ]
          }
        ]
      },
      {
        "id": "labels",
        "name": "The wall of old labels",
        "use": "Read the labels",
        "text": [
          {
            "says": [
              "“The year of the locusts.” “The year with two summers.” “Not for guests.” “For guests.” “Ask me again when I am dead.” That one has been opened."
            ]
          }
        ]
      },
      {
        "id": "plumTree",
        "name": "The plum tree in the yard",
        "use": "Look up into it",
        "works": [
          {
            "is": "raw",
            "raw": "mountainPlum"
          }
        ],
        "text": [
          {
            "says": [
              "It bears so well that they have had to prop it up, with a crutch of its own size. It looks like an uncle after dinner."
            ]
          }
        ]
      }
    ],
    "changed": [
      {
        "id": "jarsByDoor",
        "when": [
          {
            "did": "willowmere:tipsyHeron.barrel"
          }
        ]
      }
    ]
  },
  {
    "id": "willowmere:gooseDroverAtNight",
    "people": [
      {
        "id": "drover",
        "name": "The goose drover",
        "who": "He is one short.",
        "look": "oldMan",
        "hours": [
          20,
          24
        ],
        "faint": true,
        "offers": [
          "willowmere:gooseDroverAtNight.walk",
          "willowmere:gooseDroverAtNight.nights",
          "willowmere:gooseDroverAtNight.gate"
        ],
        "lines": [
          {
            "says": "…fifty-seven, fifty-eight, fifty-nine. Good evening! You are not a goose, by any chance?"
          },
          {
            "says": "There you are. I said to them, that one will be along. They do not believe a word I say. Look at their necks.",
            "when": [
              {
                "did": "willowmere:gooseDroverAtNight.walk"
              }
            ]
          },
          {
            "says": "My knee is so well, these days. I ought to have come out here years ago.",
            "when": [
              {
                "did": "willowmere:gooseDroverAtNight.nights"
              }
            ]
          },
          {
            "says": "Paddyford? Millrace? I do not mind. You choose. I have been thinking, you know, about what you did not say. It was very well put.",
            "when": [
              {
                "chose": "willowmere:gooseDroverAtNight.gate",
                "as": "walk"
              }
            ]
          },
          {
            "says": "I only came as far as the gate, to say that there are sixty. She bites them all into line. My daughter puts out a bowl. I thought that you would like to have it from me.",
            "when": [
              {
                "chose": "willowmere:gooseDroverAtNight.gate",
                "as": "tell"
              }
            ]
          }
        ],
        "asks": [
          {
            "id": "road",
            "ask": "Ask who the rest of them are",
            "says": "You see them too, now, don’t you? All of them, on the road. Nod. They like it if one nods. That one in front was a king of something, and he is ever so shy.",
            "when": [
              {
                "realm": 4
              }
            ]
          },
          {
            "id": "whistle",
            "ask": "Ask him what he whistles",
            "says": "That? That is only so that they know which of the noises is me. High, high, low, high, and then up, as if you had seen somebody. If you play it on a clear night, they will come. I cannot promise that I will.",
            "when": [
              {
                "did": "willowmere:gooseDroverAtNight.walk"
              }
            ]
          },
          {
            "id": "daughter",
            "ask": "Ask about his daughter",
            "says": "In Goosewater, by the inn. She leaves a light over the door. I have told her that it is a waste of oil. She never answers. She only turns it up.",
            "when": [
              {
                "did": "willowmere:gooseDroverAtNight.nights"
              }
            ]
          },
          {
            "id": "others",
            "ask": "Ask whether there are others like him",
            "says": "Like me? With geese? No. There is a girl who is for ever on that ferry, and a man on the dyke who does sums. There is one at the stud who wants his horse, and a woman with buns, in the middle of the day, poor thing. Your feather knows them. They are not difficult.",
            "when": [
              {
                "did": "willowmere:gooseDroverAtNight.walk"
              },
              {
                "met": "drover",
                "days": 2
              }
            ]
          }
        ]
      }
    ],
    "things": [
      {
        "id": "road",
        "name": "The meadow road",
        "use": "Look at the grass",
        "text": [
          {
            "says": [
              "By day it is a road with a meadow on each side. The grass has been trodden down in a stripe as wide as sixty geese. There are no droppings."
            ]
          },
          {
            "says": [
              "The stripe goes as far as Goosewater now, and through the gate, and does not come back out."
            ],
            "when": [
              {
                "chose": "willowmere:gooseDroverAtNight.gate",
                "as": "tell"
              }
            ]
          }
        ]
      },
      {
        "id": "white",
        "name": "A white feather on the gate",
        "use": "Look at it",
        "offers": [
          "willowmere:gooseDroverAtNight.sixtieth"
        ],
        "hidden": {
          "until": [
            {
              "did": "willowmere:gooseDroverAtNight.walk"
            }
          ]
        },
        "text": [
          {
            "says": [
              "It has been stuck into a crack by the wind, or not by the wind. It is real enough, and it is much whiter than yours. The innkeeper at Goosewater keeps a white goose. He will tell you so himself, with his sleeve pulled down over the bandage."
            ]
          }
        ]
      }
    ]
  }
];
export const SHIPPED_TASKS: Task[] = [
  {
    "id": "willowmere:tipsyHeron.evening",
    "title": "Whose is the last jug?",
    "land": "willowmere",
    "again": true,
    "when": {
      "hours": [
        17,
        23
      ]
    },
    "asks": [
      "“You have two arms,” says Ying Xia. She puts eleven jugs on them. You are to take them round. You are to remember who asked for what, and by the time you have set down ten, somebody has always changed tables."
    ],
    "parts": [
      {
        "is": "guess",
        "says": "One jug is left. It is plum, warm, with a lid on it. Who is it for?",
        "tries": 2,
        "wrong": "They say that it is not theirs. They say so with their hands already round it.",
        "among": [
          {
            "id": "carter",
            "label": "The carter by the door",
            "tell": "Somebody has moved a chair to the left, so as to go on seeing the mule."
          },
          {
            "id": "couple",
            "label": "The two in the corner",
            "tell": "The lid is so that it will keep. They have not looked at anything on the table since they sat down."
          },
          {
            "id": "storyteller",
            "label": "The storyteller",
            "tell": "He has said “and then” twice, and looked into an empty cup, and not gone on."
          },
          {
            "id": "monk",
            "label": "The monk, who does not drink",
            "tell": "Somebody has asked for it warm in both hands, because it is a cold night and warm hands are allowed."
          },
          {
            "id": "mother",
            "label": "The brewer, in the kitchen",
            "tell": "Nobody ordered it. All three daughters have asked you, each by herself, whether it has gone out yet."
          }
        ]
      }
    ],
    "end": "You sit down on the stairs. It is only now that you go through what you heard on your way round. A cousin is not a cousin. The ferryman can swim. Somebody is thinking of selling a boat, and has not told the boat.",
    "later": {
      "asks": [
        "Ying Xia puts the jugs on your arms, one after another, until she cannot see your face. There will be one left over. There always is."
      ],
      "ends": [
        "You sit down on the stairs and go through what you heard. The two in the corner are not quarrelling. They are choosing a name.",
        "You sit down on the stairs. Tonight it was mostly knees, and the price of rope.",
        "Somebody has put a coin in your sleeve, and somebody else a riddle. You get the coin.",
        "You sit down on the stairs. The man who said that he was never coming back is back. Nobody has mentioned it."
      ]
    }
  },
  {
    "id": "willowmere:tipsyHeron.barrel",
    "title": "Eight words on eight jars",
    "land": "willowmere",
    "gives": {
      "item": "wine_plum_ten"
    },
    "when": {
      "done": [
        "willowmere:tipsyHeron.wine"
      ]
    },
    "asks": [
      "The brewer’s mother once made a wine that nobody has managed since. “She wrote down how,” says Ying Chun. “It is on the jars. She was not speaking to my mother at the time, so she put one word on each, and stacked them wrong.”"
    ],
    "parts": [
      {
        "is": "solve",
        "says": "Eight jars, one word on each. The three daughters have tried it for years, and each has a different wine to show for it.",
        "right": [
          "put",
          "it",
          "by",
          "the",
          "door",
          "and",
          "go",
          "away"
        ],
        "wrong": "“We tried that one,” says Ying Qiu. “It exploded.”",
        "turns": [
          {
            "id": "go",
            "label": "GO"
          },
          {
            "id": "door",
            "label": "DOOR"
          },
          {
            "id": "it",
            "label": "IT"
          },
          {
            "id": "away",
            "label": "AWAY"
          },
          {
            "id": "by",
            "label": "BY"
          },
          {
            "id": "put",
            "label": "PUT"
          },
          {
            "id": "and",
            "label": "AND"
          },
          {
            "id": "the",
            "label": "THE"
          }
        ]
      }
    ],
    "end": "Nobody says anything. The brewer has come down the stairs. She reads it along the row, and then she sits on the bottom step. “I thought that she meant me,” she says."
  },
  {
    "id": "willowmere:tipsyHeron.wall",
    "title": "Cool on the wrong side",
    "land": "willowmere",
    "when": {
      "realm": 3,
      "done": [
        "willowmere:tipsyHeron.wine"
      ]
    },
    "asks": [
      "At the very back of the cellar, behind your jar, the wall is cool. All walls are cool down here. But this one is cool as a hand is that has just been taken out of water, and there is a room behind it, and there is nobody in the room. You are sure of that. You notice how sure you are."
    ],
    "parts": [
      {
        "is": "marks",
        "says": "Four stones come out as if they had been waiting to.",
        "inOrder": true,
        "marks": [
          {
            "id": "stones"
          },
          {
            "id": "room",
            "says": "A cellar, much older than this one, with a vaulted roof. There is a mud line all the way round, at the height of your eyes."
          },
          {
            "id": "jars",
            "says": "Three jars on a shelf above the line. They have been sealed with wax, and in each seal somebody has pressed a thumb."
          }
        ]
      },
      {
        "is": "choose",
        "says": "You put your ear against them. It is faint. In each of them an evening is going on.",
        "options": [
          {
            "id": "first",
            "label": "Drink from the first",
            "says": "A dinner. Somebody is late, and they have started without him, and somebody has just said that it will not rain. You are all laughing at something. You will never know what it was."
          },
          {
            "id": "second",
            "label": "Drink from the second",
            "says": "One person, alone, mending a boot by a lamp. It is a very good boot. He is humming. There is all the time in the world."
          },
          {
            "id": "leave",
            "label": "Leave all three",
            "says": "You take your ear away, and the evening goes on without you. You put the stones back. You are careful to put the last one in quietly."
          }
        ]
      }
    ],
    "end": "The brewer asks you what there is behind the wall. “Regulars,” you say. She thinks about that, and nods. Since then she sends a cup down, on cold nights, and has it set on the floor."
  },
  {
    "id": "willowmere:tipsyHeron.jar",
    "title": "Has it been long enough?",
    "land": "willowmere",
    "givesBy": {
      "open": {
        "item": "wine_plum_three"
      },
      "half": {
        "item": "wine_plum_year"
      },
      "leave": {
        "skill": "cuisine"
      }
    },
    "when": {
      "done": [
        "willowmere:tipsyHeron.wine"
      ]
    },
    "asks": [
      "Your jar is at the back, forty paces in. The wax has gone yellow. You had been told to forget about it, and you did, for nearly the whole of yesterday."
    ],
    "parts": [
      {
        "is": "choose",
        "says": "The brewer has come down with you. She holds the lamp, and looks at the ceiling.",
        "options": [
          {
            "id": "open",
            "label": "Open it",
            "says": "It is dark, and quiet, and it knows its own mind. “Well,” says the brewer. She has another. “Well,” she says."
          },
          {
            "id": "half",
            "label": "One cup, and shut it again",
            "says": "“That is not how it works,” she says. You have the cup, and she melts the wax for you. You have both agreed that it did not happen."
          },
          {
            "id": "leave",
            "label": "Leave it where it is",
            "says": "She lets out her breath. “Thirty-one years I have been doing this,” she says on the stairs, “and I have never once managed that.”"
          }
        ]
      }
    ]
  },
  {
    "id": "willowmere:tipsyHeron.leaf",
    "title": "What the smallest jar was shut with",
    "land": "willowmere",
    "keep": "a leaf about water: on what it was before",
    "use": {
      "is": "set",
      "set": "waterLeaves"
    },
    "when": {
      "done": [
        "willowmere:roofsBelow.notes",
        "willowmere:tipsyHeron.year"
      ]
    },
    "asks": [
      "The smallest jar in the cellar is the one from the year of the locusts. There was no wax that year, and no cloth. They shut it with a page, folded in eight. You have been looking at a wall of that handwriting, and now you see it on a jar."
    ],
    "parts": [
      {
        "is": "marks",
        "says": "You may have it, says Ying Qiu, if nothing is lost by it. She is holding a bowl.",
        "inOrder": true,
        "marks": [
          {
            "id": "jar"
          },
          {
            "id": "steam",
            "after": 10,
            "says": "You hold it over the kettle, and it opens by itself, fold by fold, like something that has been asleep."
          },
          {
            "id": "bowl",
            "says": "She has caught it all: four spoons. You have two each. It tastes like a year in which there was nothing else."
          }
        ],
        "spoilt": {
          "tore": "You pulled. It has begun to tear. Ying Qiu puts her thumb on it, and her other hand on your wrist. Begin again, and slower."
        }
      }
    ],
    "end": "“All of it was something else yesterday,” says the leaf. “Snow, soup, somebody crying. It is why one feels better for washing one’s face.”"
  },
  {
    "id": "willowmere:gooseDroverAtNight.nights",
    "title": "Four more nights",
    "land": "willowmere",
    "when": {
      "hours": [
        20,
        24
      ],
      "sky": [
        "clear"
      ],
      "done": [
        "willowmere:gooseDroverAtNight.walk"
      ]
    },
    "asks": [
      "“You again,” says the drover, very glad. “Not Goosewater tonight. They have had enough of me there.” The geese divide round you, as if you had been a post on this road for years."
    ],
    "parts": [
      {
        "is": "marks",
        "says": "To Paddyford.",
        "inOrder": true,
        "marks": [
          {
            "id": "meadow"
          },
          {
            "id": "paddyford",
            "says": "“My daughter married here,” he says, looking at a window. “There was a great deal of cake. I must have been standing at the back.”"
          }
        ],
        "spoilt": {
          "road": "They are on the road, and singing. Begin again from the meadow."
        }
      },
      {
        "is": "marks",
        "nextDay": true,
        "says": "To Millrace.",
        "inOrder": true,
        "marks": [
          {
            "id": "meadow"
          },
          {
            "id": "millrace",
            "says": "“It is an odd thing,” he says. “I had a bad knee.” He bends it. He stands on that leg for a while, among the geese, who are doing it too."
          }
        ],
        "spoilt": {
          "road": "They are on the road, and somebody has been bitten. Begin again from the meadow."
        }
      },
      {
        "is": "marks",
        "nextDay": true,
        "says": "To Dyke End.",
        "inOrder": true,
        "marks": [
          {
            "id": "meadow"
          },
          {
            "id": "dykeEnd",
            "says": "He says nothing the whole way. A dog comes out to bark, and sits down instead. “They used to bark,” he says."
          }
        ],
        "spoilt": {
          "road": "They are on the road. He has not noticed. Begin again from the meadow."
        }
      },
      {
        "is": "marks",
        "nextDay": true,
        "says": "He does not say where to.",
        "inOrder": true,
        "marks": [
          {
            "id": "meadow"
          },
          {
            "id": "hill",
            "after": 15,
            "says": "He has stopped on top of the rise. “You can see all of it from here,” he says. “I never used to stop. There was always the count.”"
          }
        ],
        "spoilt": {
          "road": "They are on the road, and going the right way, for once, and you have lost him. Begin again from the meadow."
        }
      }
    ],
    "end": "You sit there until the stars have moved. He has not counted them once tonight. You do not mention it."
  },
  {
    "id": "willowmere:gooseDroverAtNight.sixtieth",
    "title": "The sixtieth goose",
    "land": "willowmere",
    "when": {
      "hours": [
        7,
        18
      ],
      "done": [
        "willowmere:gooseDroverAtNight.walk"
      ]
    },
    "asks": [
      "There really was a sixtieth. In Goosewater they say that she stayed behind on the night when he did not come in, and that she has bitten everybody since. She lives behind the inn. There is a sign. It only says NO."
    ],
    "parts": [
      {
        "is": "marks",
        "says": "Go and see her.",
        "inOrder": true,
        "marks": [
          {
            "id": "goosewater",
            "says": "She is very old and very white, and she comes at you with her neck out like a poker."
          },
          {
            "id": "feather",
            "says": "You hold out the feather. She stops so short that she sits down."
          },
          {
            "id": "smelled",
            "after": 10,
            "says": "She goes over it from one end to the other. Then she tucks it under her own wing, looks at you, and bites you, but only as one signs for a parcel."
          }
        ]
      },
      {
        "is": "marks",
        "nextDay": true,
        "says": "In the evening she is standing at the gate, facing the meadow road. She would like it opened.",
        "inOrder": true,
        "marks": [
          {
            "id": "gate",
            "hours": [
              18,
              24
            ]
          }
        ]
      }
    ],
    "end": "She walks out without looking at you. In the morning she is back behind the inn, asleep in the sun. She has mud on both feet. She has not bitten anybody today, and they are all rather worried."
  },
  {
    "id": "willowmere:gooseDroverAtNight.gate",
    "title": "At the last gate",
    "land": "willowmere",
    "when": {
      "hours": [
        20,
        24
      ],
      "sky": [
        "clear"
      ],
      "done": [
        "willowmere:gooseDroverAtNight.nights",
        "willowmere:gooseDroverAtNight.sixtieth"
      ]
    },
    "asks": [
      "Goosewater, and the gate, and the light over the inn door. The geese are going in past him, white, one by one. “Sixty,” he says. He does not look surprised. There is an old one at the end, and she has stopped next to his boot. “I have been thinking,” he says."
    ],
    "parts": [
      {
        "is": "choose",
        "says": "He is looking at the light. He has his hand on the gate. You could say it now. You could also not.",
        "options": [
          {
            "id": "tell",
            "label": "Tell him",
            "says": "“Yes,” he says. “I thought that it would be something of the kind.” He takes off his hat to you. “It was kind of you all to go on answering.” Then he goes in, with his hand on her neck, and you hear somebody inside push back a chair."
          },
          {
            "id": "walk",
            "label": "Say that it is a fine night for a walk",
            "says": "“It is, isn’t it?” he says. He looks at you sideways, for quite some time. He shuts the gate again, from the outside. “Paddyford?” he says."
          }
        ]
      }
    ]
  },
  {
    "id": "willowmere:tipsyHeron.wine",
    "title": "Your name on a jar",
    "land": "willowmere",
    "keep": "a jar in the Heron’s cellar with your name on it",
    "use": {
      "is": "opens",
      "at": "willowmere:tipsyHeron.cellar",
      "says": "It stands at the very back, forty paces in, with your name on it and the wax still white. It is not ready. There is room beside it for six more, and the brewer has chalked your name on the wall there as well."
    },
    "gives": {
      "craft": "brewing",
      "piece": "brewing.mash"
    },
    "asks": [
      "“Wash your feet,” says the brewer. “No. Properly.”"
    ],
    "parts": [
      {
        "is": "marks",
        "says": "Wash, and tread the rice until it stops fighting you.",
        "inOrder": true,
        "marks": [
          {
            "id": "washed"
          },
          {
            "id": "trodden",
            "after": 40
          }
        ]
      },
      {
        "is": "choose",
        "nextDay": true,
        "says": "The vat has begun to sing. When do you strain it?",
        "options": [
          {
            "id": "singing",
            "label": "While it sings",
            "says": "It is sweet and thin, and very cheerful. The youngest daughter says it takes after you."
          },
          {
            "id": "quiet",
            "label": "When it goes quiet",
            "says": "“Who told you that?” says the brewer. Nobody did. She looks at her daughters, one after the other."
          },
          {
            "id": "late",
            "label": "A day after that",
            "says": "It is vinegar. “My mother did this once by mistake,” says the brewer. “We have sold it for fish ever since.”"
          }
        ]
      }
    ],
    "end": "She writes your name on the jar and puts it at the back of the cellar, forty paces in. “Forget about it,” she says. “That is the last thing that goes in.”"
  },
  {
    "id": "willowmere:tipsyHeron.year",
    "title": "Guess the year",
    "land": "willowmere",
    "again": true,
    "asks": [
      "The middle daughter brings a jar with its label turned away. Strangers have two guesses. Regulars have one, and lose it."
    ],
    "parts": [
      {
        "is": "guess",
        "says": "Which year is it?",
        "tries": 2,
        "wrong": "“No,” she says, and drinks to it.",
        "among": [
          {
            "id": "last",
            "label": "Last year",
            "tell": "The wax on the lid still takes a fingernail."
          },
          {
            "id": "flood",
            "label": "The wet year",
            "tell": "The label has run, and somebody has written over it in another hand."
          },
          {
            "id": "locusts",
            "label": "The year of the locusts",
            "tell": "It is the smallest jar you have ever seen."
          },
          {
            "id": "summers",
            "label": "The year with two summers",
            "tell": "You can smell it before she has the lid off."
          },
          {
            "id": "wedding",
            "label": "The year the brewer married",
            "tell": "There is a heart scratched on the bottom. Somebody has tried to scratch it off again."
          }
        ]
      }
    ],
    "end": "She turns the label round. The whole room is a little disappointed in you: now they have to pour you one.",
    "later": {
      "asks": [
        "Ying Xia has a jar behind her back, and half the room has stopped talking."
      ],
      "ends": [
        "You drink it with your eyes shut, because Ying Xia says that everybody does. When you open them they are all looking at you.",
        "A carter has lost four coins on you. He pays up, and would like to know how you did it.",
        "She turns the label round and reads it aloud, and then reads it again, with more of a voice, for the back."
      ]
    }
  },
  {
    "id": "willowmere:tipsyHeron.bed",
    "title": "A bed at the Heron",
    "land": "willowmere",
    "again": true,
    "when": {
      "hours": [
        20,
        24
      ]
    },
    "asks": [
      "A room over the cellars. The storyteller is still going downstairs. He says that he is nearly at the end."
    ],
    "parts": [
      {
        "is": "marks",
        "inOrder": true,
        "marks": [
          {
            "id": "bed"
          },
          {
            "id": "morning",
            "hours": [
              5,
              10
            ]
          }
        ],
        "spoilt": {
          "left": "You left before the morning. Begin again another night."
        }
      }
    ],
    "end": "Under the floor a vat was singing all night. In the morning the storyteller is asleep at his table, and nobody can tell you how it ended.",
    "later": {
      "asks": [
        "The room over the cellars is free. Downstairs the storyteller has asked for one more cup, so it will be a while."
      ],
      "ends": [
        "You hear a great shout of laughter through the floor, very late. In the morning they all tell you that you had to be there.",
        "The vat hums, and somebody else hums, a little lower. By the time you have made out that there are two of them, it is light.",
        "You went down for a glass of water, and stayed on the stairs for an hour. He had got as far as the river."
      ]
    }
  },
  {
    "id": "willowmere:gooseDroverAtNight.walk",
    "title": "One goose short",
    "land": "willowmere",
    "keep": "a goose feather",
    "use": {
      "is": "thing"
    },
    "gives": {
      "item": "goose_feather"
    },
    "when": {
      "hours": [
        20,
        24
      ],
      "sky": [
        "clear"
      ]
    },
    "asks": [
      "“Sixty I left with,” says the drover, “and fifty-nine I have. It is the same every night. Walk with me as far as Goosewater, and keep them off the road.”"
    ],
    "parts": [
      {
        "is": "marks",
        "says": "Keep the geese on the grass as far as Goosewater.",
        "inOrder": true,
        "marks": [
          {
            "id": "meadow"
          },
          {
            "id": "willows"
          },
          {
            "id": "bridge"
          },
          {
            "id": "stone"
          },
          {
            "id": "goosewater"
          }
        ],
        "spoilt": {
          "road": "They are on the road, all of them, and very pleased about it. Begin again from the meadow."
        }
      },
      {
        "is": "choose",
        "says": "He counts them in at the gate, and himself with them, and is still one short. What do you count?",
        "options": [
          {
            "id": "sixty",
            "label": "Sixty",
            "says": "“Sixty,” you say. He counts again with his finger, slowly, and stops at himself. He laughs so hard that the geese join in."
          },
          {
            "id": "fiftyNine",
            "label": "Fifty-nine",
            "says": "“You see it too,” he says, and is much comforted. You both look back along the road for a while."
          },
          {
            "id": "sixtyOne",
            "label": "Sixty-one",
            "says": "He goes quite still. “Then who did you count?” he says."
          }
        ]
      }
    ],
    "end": "He gives you a feather. In Goosewater they say that he died the winter before last. He has heard that too, and does not agree."
  }
];
export const SHIPPED_TUNES: Tune[] = [
  {
    "id": "geese",
    "name": "Sixty Geese",
    "notes": [
      "halfHigh",
      "halfHigh",
      "low",
      "halfHigh",
      "high"
    ],
    "place": "willowmere:gooseDroverAtNight",
    "learned": [
      {
        "did": "willowmere:gooseDroverAtNight.walk"
      }
    ],
    "hint": "One is whistled on a meadow road, on clear nights, to geese.",
    "answers": "There is nobody on the road. Something goes past your knees all the same, in a hurry and a good temper, for about as long as sixty geese would take.",
    "again": "The grass lies down in a line towards Goosewater, and gets up again."
  },
  {
    "id": "heron",
    "name": "Nearly the End",
    "notes": [
      "halfLow",
      "middle",
      "halfLow",
      "middle",
      "halfHigh"
    ],
    "place": "willowmere:tipsyHeron",
    "learned": [
      {
        "did": "willowmere:tipsyHeron.bed"
      }
    ],
    "hint": "One is hummed at an inn, late, between two stories.",
    "answers": "The talk stops at every table. “That is how it goes on,” says the storyteller, who was asleep. Then he cannot remember what.",
    "again": "The brewer’s daughters come in on the last note, one after the other. They have been practising."
  }
];
/** The activity that leaves a flute of one's own, or empty while its place has not shipped. */
export const SHIPPED_FLUTE = '';
