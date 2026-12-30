# The check of one walked day measures the first step out of the door

For World-e5, a check only: `LastLandsTour.DayWalked.cs`, one line. Not compiled or run. The game is not changed.

World-e4 said FAIL, "they come out by their own door (80.6 m from it at the most)". The fault was the check's. It took where they were in the last frame **before** they left, and of somebody at home the crowd says the place they work at (`Crowd.Place`, `Spot`). Their way to work begins at the door (`Crowd.Point`, stage Out), a body is only shown there or out of sight (`Bring`), and the 161 m they were seen to walk are twice the 80.6 m between door and work. That they set out at 5.1 for work at about 6.6 is meant: they leave as much earlier as the way takes.

**To play:** `-only daywalked`: six of six.
