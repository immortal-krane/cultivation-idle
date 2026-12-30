# after-e5-crowded-hall: the game no longer freezes where a hall is full

For World-e6; no switch, because without it the game stops for good.

**The fault (played, 30 December, World-e5 as packed):** coming to the Lamp Names in the Soul Valley (-3550/2560) the game froze, one core at full load, no line in the log. `Household.Appoint` took people out of a room until twelve were left, but only from the seats. The hall there asks for 21, of whom 2 sit: nobody was left to take, and it went on looking for ever. Any room with more than twelve who do not sit would do it.

**The mend:** it takes from the seats while there are seats. Whoever stands, keeps or lies there stays. The log says so once for a full room ("[Household] hall of hall asks for 21, of whom 2 sit").

**Played** in the World-e5 test copy: the same visit, picture taken, 3.0 ms a frame there, slowest 4.9. The same start without the mend hung four times out of four.
