# Counter people in sect halls open the counter's page (row E468.20)

In a sect's hall, facing somebody who stands at a counter's place (within 2.6 m) now opens that hall's counter page, even when you are
not at the counter itself. Town counters and the market are unchanged. Their other duties are unchanged.

- Files: `Game/Folk.cs`, `Game/Household.cs`, `Game/Doorway.cs`, `Game/RoomThings.cs`. `friendly-bout-client.patch` also changed
  `Folk.cs` (already in), in other functions.
- Off: `-nohallkeepers`.
- Limits: only people of the house standing at a `keep` place. Workers elsewhere in a hall, the academy's people and halls whose words
  are not of the "sect" kind (herb hall, library, shrine) still do not answer.
- Look at: a hall with somebody behind a counter. Face them from the side away from the counter: the counter's page. Turn your back: the
  nearest furniture answers as before. It is not checked that any built hall has such a person standing there.
- Neither compiled nor seen.
