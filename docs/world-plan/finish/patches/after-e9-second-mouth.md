# A cavern with two mouths (G20 L2947, CO7 L2220)

**NOT COMPILED YET (1 January, 03:50): too little memory was free beside a build. Do not take it in before this line is gone.**

In at one mouth and out at the other. Nothing of today changes: it acts only where a land's plan has "backways" and the cavern has a point "mouth2". The structures session makes two such caverns: cavernSmugglers (CO7) and cavern_kilnrow (Red Dust). No plan has "backways" yet.

"mouth2" stands 4.2 m inside the second opening and looks in, with 3.8 m of floor behind it. Coming in one stands there; 2.8 m behind it one is let out.

    "backways": [{"cavern": "cavernDen", "at": [east, north], "facing": degrees, "model": "a mouth piece", "title": "what the first mouth is called", "place": "land:place, if it is the inside of one"}]

The mouths must stand within 600 m of each other. If the far one's ground is not in, one comes out where one went in. A game saved below is saved at the mouth one came in by. The place must have a hill at its back: nothing looks for one, and the ground there is not levelled.
Files: LandInsides.cs, Underground.cs, new LandBackways.cs. To look at, once both are there: in and out at each end, four ways; the facing on coming out.
