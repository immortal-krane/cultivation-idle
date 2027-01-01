# A shop's word under the balcony (G10; rows S1587 L1440)
Files: `LandSigns.cs` (`Hang`), `Boards.cs`. Needs the lands built again (the boards are written into the tiles). Switch `-noplank` takes the plank away, not the word's place.
Cause: the kit's board is on the wall, and a balcony's deck 0.9 m out covers its upper half from the street ("Herbs" in Cloudrest; the tailor and the jeweller in Cinderforge).
Mend: where the deck covers a board from 5 m off, the word goes on a small plank hung under the deck's outer edge, if no awning, post or lantern of the house is there. The kit's board stays, blank, in the shade behind it. Found in the model's faces, since a balcony has no collider. Houses without a balcony keep their word where it is.
Look at: `azureFoothills-e3-sign-near`, `emberWastes-e3-trades-street` again; that the sign post by the step does not stand before the plank.
Blank boards: a house without a trade still has one; the report counts them ("have no name to put up").
