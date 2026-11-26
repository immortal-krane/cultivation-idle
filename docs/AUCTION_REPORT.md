# Auction report

Written by `npm run auction`. 60 boards a realm (360 lots), every hall in turn, played through the real `placeBid` by a bidder with endless stones who always bids the least allowed, so each price is the least a lot can be had for.

A rival chases a lot to so many times their interest, times its opening bid, or to their whole purse if that is less (`rivalLimit` and `RIVAL_REACH` in src/data/auction.ts). Interest runs from about a half to two and a half. "Stopped by interest" is a rival who let a raise go by that their purse could have covered. "Won at the opening bid" is a lot nobody answered at all.

## Before: the limit followed the bid (audit AD-0068)

The same lots at commit df206aa, where a rival's limit was worked out from the bid the player had just made, so it rose with every raise and only the purse ever stopped anyone.

| Realm | Lots | Opening bid (median) | Price paid (median) | Paid over opening (25% / median / 75%) | Least and most over opening | Paid over the richest rival's purse (median) | Rivals stopped by interest, not purse | Bids to win (median / 9 in 10 within) | Won at the opening bid |
|---|---|---|---|---|---|---|---|---|---|
| 1 Qi Refining | 360 | 392 | 18,443 | 25.7 / 37.9 / 81.2 | 6.75 to 473 | 1.01 | 0.0% of 1,068 | 20 / 27 | 0.0% |
| 2 Foundation Establishment | 360 | 1,123 | 63,494 | 21.2 / 55.0 / 97.7 | 1.00 to 1,211 | 0.99 | 0.0% of 1,106 | 22 / 29 | 0.3% |
| 3 Core Formation | 360 | 2,232 | 210,915 | 37.4 / 97.2 / 173 | 1.00 to 3,106 | 1.00 | 0.2% of 1,064 | 25 / 32 | 0.3% |
| 4 Nascent Soul | 360 | 3,543 | 741,996 | 35.8 / 172 / 369 | 1.77 to 1,703 | 1.01 | 0.5% of 1,062 | 28 / 34 | 0.0% |
| 5 Spirit Severing | 360 | 9,842 | 2,498,588 | 97.0 / 252 / 653 | 1.46 to 2,054 | 1.00 | 0.1% of 1,087 | 30 / 37 | 0.0% |
| 6 Void Refinement | 360 | 30,375 | 8,494,931 | 172 / 337 / 832 | 3.14 to 2,050 | 1.00 | 0.2% of 1,073 | 32 / 40 | 0.0% |
| 8 Great Ascension | 360 | 55,358 | 94,705,418 | 956 / 2,049 / 3,629 | 11.9 to 13,787 | 1.00 | 0.2% of 1,081 | 41 / 46 | 0.0% |
| 12 Golden Immortal | 360 | 219,144 | 13,130,586,957 | 35,744 / 52,333 / 118,073 | 539 to 515,522 | 1.00 | 0.2% of 1,087 | 58 / 66 | 0.0% |
| 17 Dao Ancestor | 360 | 3,321,506 | 5,916,526,883,537 | 402,422 / 1,957,441 / 8,994,427 | 11,389 to 50,009,591 | 1.00 | 0.0% of 1,074 | 77 / 90 | 0.0% |

| Realm | Renown a win (median) | Renown a win (mean) | Followed home, for someone who wins lot after lot |
|---|---|---|---|
| 1 Qi Refining | 7.00 | 6.91 | 35% |
| 2 Foundation Establishment | 7.00 | 7.06 | 35% |
| 3 Core Formation | 7.00 | 6.84 | 34% |
| 4 Nascent Soul | 7.00 | 7.04 | 35% |
| 5 Spirit Severing | 7.00 | 6.93 | 35% |
| 6 Void Refinement | 7.00 | 6.89 | 34% |
| 8 Great Ascension | 7.00 | 6.72 | 34% |
| 12 Golden Immortal | 7.00 | 6.98 | 35% |
| 17 Dao Ancestor | 7.00 | 6.92 | 35% |

In hunting (the yardstick further down), a lot at its median price then took: Qi Refining 3.32 hours, Foundation Establishment 12.4 hours, Core Formation 21.4 hours, Nascent Soul 1.69 hours, Spirit Severing 4.12 hours, Void Refinement 2.52 hours, Great Ascension 3.33 hours, Dao Ancestor 10.1 hours.

## Now: a rival goes to 2.2 times their interest, times the opening bid

| Realm | Lots | Opening bid (median) | Price paid (median) | Paid over opening (25% / median / 75%) | Least and most over opening | Paid over the richest rival's purse (median) | Rivals stopped by interest, not purse | Bids to win (median / 9 in 10 within) | Won at the opening bid |
|---|---|---|---|---|---|---|---|---|---|
| 1 Qi Refining | 360 | 392 | 1,716 | 3.15 / 3.81 / 4.61 | 1.47 to 5.70 | 0.09 | 100% of 1,068 | 8 / 9 | 0.0% |
| 2 Foundation Establishment | 360 | 1,123 | 4,279 | 2.64 / 3.80 / 3.83 | 1.00 to 5.60 | 0.07 | 87% of 1,106 | 8 / 9 | 0.3% |
| 3 Core Formation | 360 | 2,232 | 7,361 | 2.60 / 3.80 / 4.60 | 1.00 to 5.58 | 0.04 | 90% of 1,064 | 8 / 9 | 0.3% |
| 4 Nascent Soul | 360 | 3,543 | 13,664 | 2.60 / 3.80 / 3.80 | 1.21 to 5.58 | 0.02 | 92% of 1,062 | 8 / 9 | 0.0% |
| 5 Spirit Severing | 360 | 9,842 | 33,984 | 3.14 / 3.80 / 4.60 | 1.46 to 5.57 | 0.01 | 97% of 1,087 | 8 / 9 | 0.0% |
| 6 Void Refinement | 360 | 30,375 | 88,349 | 3.14 / 3.80 / 4.60 | 1.46 to 5.56 | 0.01 | 99% of 1,073 | 8 / 9 | 0.0% |
| 8 Great Ascension | 360 | 55,358 | 162,808 | 3.14 / 3.80 / 4.59 | 1.77 to 5.56 | 0.00 | 100% of 1,081 | 8 / 9 | 0.0% |
| 12 Golden Immortal | 360 | 219,144 | 832,214 | 3.14 / 3.80 / 4.59 | 1.77 to 5.56 | 0.00 | 100% of 1,087 | 8 / 9 | 0.0% |
| 17 Dao Ancestor | 360 | 3,321,506 | 11,398,995 | 3.14 / 3.80 / 4.59 | 1.46 to 5.56 | 0.00 | 100% of 1,074 | 8 / 9 | 0.0% |

### Renown and being followed home

Renown for a win is ten for a price of 8,000 times 3.4 a realm, and never less than one. Each point is a quarter of a percent of being followed home after a win, to 35% at most, and being followed takes 20 back: the last column is where that settles for someone who wins lot after lot.

| Realm | Renown a win (median) | Renown a win (mean) | Followed home, for someone who wins lot after lot |
|---|---|---|---|
| 1 Qi Refining | 1.00 | 1.12 | 5.6% |
| 2 Foundation Establishment | 1.00 | 1.79 | 8.9% |
| 3 Core Formation | 1.00 | 1.68 | 8.4% |
| 4 Nascent Soul | 1.00 | 1.58 | 7.9% |
| 5 Spirit Severing | 1.00 | 1.32 | 6.6% |
| 6 Void Refinement | 1.00 | 1.18 | 5.9% |
| 8 Great Ascension | 1.00 | 1.00 | 5.0% |
| 12 Golden Immortal | 1.00 | 1.00 | 5.0% |
| 17 Dao Ancestor | 1.00 | 1.00 | 5.0% |

### Heaven and Earth Treasures

| Realm | Treasure lots | Opening bid (median) | Price paid (median) | Paid over opening (median) | Stopped by the purse |
|---|---|---|---|---|---|
| 2 | 51 | 26,704 | 55,911 | 1.77 | 91% of 154 |
| 3 | 54 | 48,491 | 139,159 | 2.59 | 51% of 160 |
| 4 | 67 | 91,205 | 346,361 | 3.14 | 31% of 201 |
| 5 | 31 | 286,243 | 951,145 | 3.14 | 19% of 93 |
| 6 | 28 | 658,956 | 2,425,399 | 3.80 | 0.0% of 73 |
| 8 | 43 | 1,933,680 | 7,343,158 | 3.80 | 0.0% of 132 |
| 12 | 18 | 17,129,094 | 65,047,718 | 3.80 | 0.0% of 52 |
| 17 | 18 | 257,106,273 | 878,441,086 | 3.47 | 0.0% of 51 |

### What a lot costs in hunting

Spirit stones from an hour of hunting a monster of your own realm, everything sold at its plain worth (kills a minute from docs/BALANCE_REPORT.md). One way of earning among many: it says how long a lot takes to earn, not what anyone has saved.

| Realm | An hour of hunting (median monster) | An item lot (median) | A whole board of item lots | A treasure (median) |
|---|---|---|---|---|
| 1 Qi Refining | 5,548 | 1,716 (18.6 min) | 10,296 (1.86 h) | none |
| 2 Foundation Establishment | 5,122 | 3,536 (41.4 min) | 21,216 (4.14 h) | 55,911 (10.9 h) |
| 3 Core Formation | 9,846 | 6,633 (40.4 min) | 39,798 (4.04 h) | 139,159 (14.1 h) |
| 4 Nascent Soul | 438,295 | 11,126 (1.52 min) | 66,756 (9.14 min) | 346,361 (47.4 min) |
| 5 Spirit Severing | 605,880 | 30,160 (2.99 min) | 180,960 (17.9 min) | 951,145 (1.57 h) |
| 6 Void Refinement | 3,371,940 | 73,426 (1.31 min) | 440,556 (7.84 min) | 2,425,399 (43.2 min) |
| 8 Great Ascension | 28,452,960 | 150,101 (19 s) | 900,606 (1.90 min) | 7,343,158 (15.5 min) |
| 17 Dao Ancestor | 587,527,938,000 | 10,424,318 (under a second) | 62,545,908 (under a second) | 878,441,086 (5 s) |

### The same goods elsewhere

Counting each item lot once for each realm it was played at: 99 can also be bought from a market or a merchant at that realm, and 98 are sold nowhere else. The auction's price is 6.78 / 9.24 / 14.9 times an item's worth (25% / median / 75%); a village market asks 2.6 times, a town 2.2, a city 1.9, and the three merchants 3 to 3.5, times 1.35 for each realm into the lot's band, as the auction's opening bid is. Where there is another way to buy, the auction's price is 1.81 / 2.96 / 4.22 times the cheapest of them: 1.38 / 1.68 / 2.82 times a merchant's price (46 of them), and 2.96 / 3.61 / 4.72 times a market's (53).

| Realm | Lot | Worth (sells for) | Auction, a unit (median) | Times its worth | Cheapest market | Merchant | Auction against the cheapest other way |
|---|---|---|---|---|---|---|---|
| 1 Qi Refining | 3× Hundred-Year Jade Ginseng | 90.0 | 483 | 5.36 | none | 365 | 1.32× |
| 1 Qi Refining | 2× Thousand-Year Snow Lotus | 220 | 1,257 | 5.71 | 484 | none | 2.60× |
| 1 Qi Refining | 3× Dao Enlightenment Tea | 120 | 732 | 6.10 | none | none | only here |
| 1 Qi Refining | Ancient Stele Rubbing | 800 | 5,481 | 6.85 | none | none | only here |
| 1 Qi Refining | 40× Spirit Jade | 16.0 | 79.3 | 4.95 | 35.0 | none | 2.27× |
| 1 Qi Refining | Jade Moon Rabbit Egg | 30.0 | 196 | 6.53 | none | 142 | 1.38× |
| 1 Qi Refining | Nine-Tailed Cloud Fox Egg | 120 | 763 | 6.36 | none | 420 | 1.82× |
| 1 Qi Refining | 10× Qi Gathering Pill | 8.00 | 49.7 | 6.21 | 15.0 | none | 3.31× |
| 1 Qi Refining | 5× Body Tempering Pill | 30.0 | 174 | 5.79 | 57.0 | none | 3.05× |
| 1 Qi Refining | 5× Base Consolidation Pill | 40.0 | 230 | 5.75 | 76.0 | none | 3.02× |
| 1 Qi Refining | 8× First-Tier Beast Core | 35.0 | 188 | 5.37 | 67.0 | none | 2.80× |
| 1 Qi Refining | Meridian Breaking Pill | 450 | 2,269 | 5.04 | 855 | none | 2.65× |
| 1 Qi Refining | Foundation Establishment Pill | 600 | 4,111 | 6.85 | 1,140 | none | 3.61× |
| 2 Foundation Establishment | Ancient guqin | 2,400 | 13,680 | 5.70 | none | none | only here |
| 2 Foundation Establishment | 3× Hundred-Year Jade Ginseng | 90.0 | 649 | 7.21 | none | 492 | 1.32× |
| 2 Foundation Establishment | 2× Thousand-Year Snow Lotus | 220 | 1,404 | 6.38 | 484 | none | 2.90× |
| 2 Foundation Establishment | 3× Dao Enlightenment Tea | 120 | 990 | 8.25 | none | none | only here |
| 2 Foundation Establishment | Ancient Stele Rubbing | 800 | 7,394 | 9.24 | none | none | only here |
| 2 Foundation Establishment | 40× Spirit Jade | 16.0 | 107 | 6.69 | 35.0 | none | 3.06× |
| 2 Foundation Establishment | Jade Moon Rabbit Egg | 30.0 | 318 | 10.6 | none | 191 | 1.66× |
| 2 Foundation Establishment | Nine-Tailed Cloud Fox Egg | 120 | 1,242 | 10.3 | none | 567 | 2.19× |
| 2 Foundation Establishment | 10× Qi Gathering Pill | 8.00 | 67.4 | 8.43 | 15.0 | none | 4.49× |
| 2 Foundation Establishment | 5× Body Tempering Pill | 30.0 | 193 | 6.43 | 57.0 | none | 3.38× |
| 2 Foundation Establishment | 5× Base Consolidation Pill | 40.0 | 257 | 6.42 | 76.0 | none | 3.38× |
| 2 Foundation Establishment | 8× First-Tier Beast Core | 35.0 | 253 | 7.22 | 67.0 | none | 3.77× |
| 2 Foundation Establishment | Meridian Breaking Pill | 450 | 3,380 | 7.51 | 855 | none | 3.95× |
| 2 Foundation Establishment | Golden Core Condensing Pill | 2,400 | 14,993 | 6.25 | 4,560 | none | 3.29× |
| 2 Foundation Establishment | 8× Thunderstruck Wood Bark | 70.0 | 287 | 4.10 | 133 | none | 2.16× |
| 2 Foundation Establishment | 6× Frost Jade | 200 | 1,065 | 5.32 | 440 | none | 2.42× |
| 2 Foundation Establishment | 5× Golden Essence Ore | 280 | 1,597 | 5.70 | 616 | none | 2.59× |
| 2 Foundation Establishment | Heaven’s Fortune Pendant | 2,000 | 16,717 | 8.36 | none | none | only here |
| 2 Foundation Establishment | Method: Iron Bone Refining Art | 2,000 | 15,197 | 7.60 | none | none | only here |
| 2 Foundation Establishment | Frost Soul Serpent Egg | 700 | 5,862 | 8.37 | none | 2,450 | 2.39× |
| 3 Core Formation | Ancient guqin | 2,400 | 18,468 | 7.70 | none | none | only here |
| 3 Core Formation | 3× Hundred-Year Jade Ginseng | 90.0 | 876 | 9.73 | none | 665 | 1.32× |
| 3 Core Formation | 2× Thousand-Year Snow Lotus | 220 | 1,894 | 8.61 | 484 | none | 3.91× |
| 3 Core Formation | 3× Dao Enlightenment Tea | 120 | 1,333 | 11.1 | none | none | only here |
| 3 Core Formation | Ancient Stele Rubbing | 800 | 9,977 | 12.5 | none | none | only here |
| 3 Core Formation | Lesser Dao Fruit | 2,500 | 17,097 | 6.84 | none | none | only here |
| 3 Core Formation | 40× Spirit Jade | 16.0 | 144 | 9.01 | 35.0 | none | 4.12× |
| 3 Core Formation | Jade Moon Rabbit Egg | 30.0 | 424 | 14.1 | none | 258 | 1.64× |
| 3 Core Formation | Nine-Tailed Cloud Fox Egg | 120 | 1,674 | 13.9 | none | 765 | 2.19× |
| 3 Core Formation | 5× Base Consolidation Pill | 40.0 | 382 | 9.54 | 76.0 | none | 5.02× |
| 3 Core Formation | Meridian Breaking Pill | 450 | 6,044 | 13.4 | 855 | none | 7.07× |
| 3 Core Formation | Soul Condensation Pill | 12,000 | 82,034 | 6.84 | none | none | only here |
| 3 Core Formation | 8× Thunderstruck Wood Bark | 70.0 | 469 | 6.69 | 133 | none | 3.52× |
| 3 Core Formation | 6× Frost Jade | 200 | 1,188 | 5.94 | 440 | none | 2.70× |
| 3 Core Formation | 5× Golden Essence Ore | 280 | 1,782 | 6.36 | 616 | none | 2.89× |
| 3 Core Formation | Heaven’s Fortune Pendant | 2,000 | 22,566 | 11.3 | none | none | only here |
| 3 Core Formation | Method: Iron Bone Refining Art | 2,000 | 20,514 | 10.3 | none | none | only here |
| 3 Core Formation | Frost Soul Serpent Egg | 700 | 7,904 | 11.3 | none | 3,308 | 2.39× |
| 3 Core Formation | Thunder Roc Chick Egg | 1,500 | 13,680 | 9.12 | none | 5,250 | 2.61× |
| 3 Core Formation | 3× Dragon Blood Grass | 300 | 1,827 | 6.09 | 660 | none | 2.77× |
| 3 Core Formation | 3× Soul-Calming Orchid | 380 | 2,313 | 6.09 | none | none | only here |
| 3 Core Formation | Method: Sword Marrow Refinement | 4,000 | 36,464 | 9.12 | none | none | only here |
| 3 Core Formation | 3× Purple Cloud Lingzhi | 496 | 2,830 | 5.71 | 1,290 | none | 2.19× |
| 3 Core Formation | Three-Legged Moon Toad Egg | 40,000 | 187,929 | 4.70 | none | none | only here |
| 4 Nascent Soul | An immortal’s calligraphy | 3,600 | 20,514 | 5.70 | none | none | only here |
| 4 Nascent Soul | 2× Thousand-Year Snow Lotus | 220 | 3,089 | 14.0 | 484 | none | 6.38× |
| 4 Nascent Soul | 3× Dao Enlightenment Tea | 120 | 1,486 | 12.4 | none | none | only here |
| 4 Nascent Soul | Ancient Stele Rubbing | 800 | 12,295 | 15.4 | none | none | only here |
| 4 Nascent Soul | Lesser Dao Fruit | 2,500 | 23,084 | 9.23 | none | none | only here |
| 4 Nascent Soul | Nine-Tailed Cloud Fox Egg | 120 | 1,859 | 15.5 | none | 1,033 | 1.80× |
| 4 Nascent Soul | Meridian Breaking Pill | 450 | 5,570 | 12.4 | 855 | none | 6.51× |
| 4 Nascent Soul | 8× Thunderstruck Wood Bark | 70.0 | 522 | 7.45 | 133 | none | 3.92× |
| 4 Nascent Soul | 6× Frost Jade | 200 | 1,940 | 9.70 | 440 | none | 4.41× |
| 4 Nascent Soul | 5× Golden Essence Ore | 280 | 2,909 | 10.4 | 616 | none | 4.72× |
| 4 Nascent Soul | Heaven’s Fortune Pendant | 2,000 | 30,465 | 15.2 | none | none | only here |
| 4 Nascent Soul | Method: Iron Bone Refining Art | 2,000 | 30,604 | 15.3 | none | none | only here |
| 4 Nascent Soul | Frost Soul Serpent Egg | 700 | 10,672 | 15.2 | none | 4,465 | 2.39× |
| 4 Nascent Soul | Thunder Roc Chick Egg | 1,500 | 18,468 | 12.3 | none | 7,088 | 2.61× |
| 4 Nascent Soul | 3× Dragon Blood Grass | 300 | 2,251 | 7.50 | 660 | none | 3.41× |
| 4 Nascent Soul | 3× Soul-Calming Orchid | 380 | 3,121 | 8.21 | none | none | only here |
| 4 Nascent Soul | Method: Sword Marrow Refinement | 4,000 | 40,684 | 10.2 | none | none | only here |
| 4 Nascent Soul | Method: Thunder Body Scripture | 4,500 | 40,585 | 9.02 | none | none | only here |
| 4 Nascent Soul | Qilin Cub Egg | 20,000 | 227,858 | 11.4 | none | none | only here |
| 4 Nascent Soul | Heaven-Defying Spirit Fruit | 8,000 | 83,238 | 10.4 | none | none | only here |
| 4 Nascent Soul | 3× Purple Cloud Lingzhi | 496 | 3,819 | 7.70 | 1,290 | none | 2.96× |
| 4 Nascent Soul | 4× Dragonvein Jade | 545 | 3,107 | 5.70 | 1,199 | none | 2.59× |
| 4 Nascent Soul | Three-Legged Moon Toad Egg | 40,000 | 406,747 | 10.2 | none | 140,000 | 2.91× |
| 4 Nascent Soul | Kun-Peng Hatchling Egg | 150,000 | 690,909 | 4.61 | none | none | only here |
| 4 Nascent Soul | Spirit Severing Pill | 8,550 | 58,454 | 6.84 | none | none | only here |
| 5 Spirit Severing | 3× Dao Enlightenment Tea | 120 | 2,426 | 20.2 | none | none | only here |
| 5 Spirit Severing | Lesser Dao Fruit | 2,500 | 28,453 | 11.4 | none | none | only here |
| 5 Spirit Severing | 8× Thunderstruck Wood Bark | 70.0 | 852 | 12.2 | 133 | none | 6.41× |
| 5 Spirit Severing | 6× Frost Jade | 200 | 2,618 | 13.1 | 440 | none | 5.95× |
| 5 Spirit Severing | 5× Golden Essence Ore | 280 | 3,245 | 11.6 | 616 | none | 5.27× |
| 5 Spirit Severing | Heaven’s Fortune Pendant | 2,000 | 41,122 | 20.6 | none | none | only here |
| 5 Spirit Severing | Method: Iron Bone Refining Art | 2,000 | 37,388 | 18.7 | none | none | only here |
| 5 Spirit Severing | Frost Soul Serpent Egg | 700 | 17,422 | 24.9 | none | 6,028 | 2.89× |
| 5 Spirit Severing | Thunder Roc Chick Egg | 1,500 | 24,925 | 16.6 | none | 9,568 | 2.61× |
| 5 Spirit Severing | 3× Dragon Blood Grass | 300 | 2,748 | 9.16 | 660 | none | 4.16× |
| 5 Spirit Severing | 3× Soul-Calming Orchid | 380 | 4,212 | 11.1 | none | none | only here |
| 5 Spirit Severing | Method: Sword Marrow Refinement | 4,000 | 54,917 | 13.7 | none | none | only here |
| 5 Spirit Severing | Method: Thunder Body Scripture | 4,500 | 61,090 | 13.6 | none | none | only here |
| 5 Spirit Severing | Qilin Cub Egg | 20,000 | 372,204 | 18.6 | none | 70,000 | 5.32× |
| 5 Spirit Severing | Heaven-Defying Spirit Fruit | 8,000 | 123,051 | 15.4 | none | 24,000 | 5.13× |
| 5 Spirit Severing | 3× Purple Cloud Lingzhi | 496 | 5,153 | 10.4 | 1,290 | none | 3.99× |
| 5 Spirit Severing | 4× Dragonvein Jade | 545 | 4,635 | 8.50 | 1,199 | none | 3.87× |
| 5 Spirit Severing | 2× Bodhi Enlightenment Leaf | 1,400 | 8,512 | 6.08 | none | none | only here |
| 5 Spirit Severing | Star Marrow | 6,000 | 41,022 | 6.84 | 13,200 | none | 3.11× |
| 5 Spirit Severing | Three-Legged Moon Toad Egg | 40,000 | 664,422 | 16.6 | none | 189,000 | 3.52× |
| 5 Spirit Severing | Kun-Peng Hatchling Egg | 150,000 | 1,652,391 | 11.0 | none | none | only here |
| 5 Spirit Severing | Vermilion Phoenix Chick Egg | 600,000 | 2,717,956 | 4.53 | none | none | only here |
| 5 Spirit Severing | Void Crossing Pill | 20,600 | 140,820 | 6.84 | none | none | only here |
| 5 Spirit Severing | 3× Severed Spirit Shard | 5,000 | 28,485 | 5.70 | none | none | only here |
| 5 Spirit Severing | 6× Fourth-Tier Beast Core | 2,800 | 10,169 | 3.63 | none | none | only here |
| 5 Spirit Severing | 2× Bodhi Insight Pill | 4,450 | 27,046 | 6.08 | none | 24,330 | 1.11× |
| 5 Spirit Severing | 2× Tribulation Lotus Pill | 8,380 | 42,084 | 5.02 | none | 33,939 | 1.24× |
| 5 Spirit Severing | Black Tortoise Longevity Pill | 8,000 | 45,202 | 5.65 | none | 32,400 | 1.40× |
| 5 Spirit Severing | Formation Disc: Heaven’s Favour Array | 20,000 | 134,291 | 6.71 | none | none | only here |
| 6 Void Refinement | Ancient guqin | 2,400 | 45,417 | 18.9 | none | none | only here |
| 6 Void Refinement | An immortal’s calligraphy | 3,600 | 30,899 | 8.58 | none | none | only here |
| 6 Void Refinement | Lesser Dao Fruit | 2,500 | 42,057 | 16.8 | none | none | only here |
| 6 Void Refinement | Greater Dao Fruit | 40,000 | 273,429 | 6.84 | none | none | only here |
| 6 Void Refinement | Heaven-Defying Spirit Fruit | 8,000 | 166,116 | 20.8 | none | 32,400 | 5.13× |
| 6 Void Refinement | 3× Purple Cloud Lingzhi | 496 | 6,957 | 14.0 | 1,290 | none | 5.39× |
| 6 Void Refinement | 4× Dragonvein Jade | 545 | 5,662 | 10.4 | 1,199 | none | 4.72× |
| 6 Void Refinement | 2× Bodhi Enlightenment Leaf | 1,400 | 11,489 | 8.21 | none | none | only here |
| 6 Void Refinement | Star Marrow | 6,000 | 55,379 | 9.23 | 13,200 | none | 4.20× |
| 6 Void Refinement | Sky-Mending Stone | 3,380 | 19,105 | 5.65 | none | none | only here |
| 6 Void Refinement | Three-Legged Moon Toad Egg | 40,000 | 1,085,330 | 27.1 | none | 255,150 | 4.25× |
| 6 Void Refinement | Kun-Peng Hatchling Egg | 150,000 | 2,230,727 | 14.9 | none | 525,000 | 4.25× |
| 6 Void Refinement | Vermilion Phoenix Chick Egg | 600,000 | 5,882,612 | 9.80 | none | none | only here |
| 6 Void Refinement | 3× Severed Spirit Shard | 5,000 | 38,455 | 7.69 | none | none | only here |
| 6 Void Refinement | 6× Fourth-Tier Beast Core | 2,800 | 20,099 | 7.18 | none | none | only here |
| 6 Void Refinement | 2× Bodhi Insight Pill | 4,450 | 36,508 | 8.20 | none | 32,846 | 1.11× |
| 6 Void Refinement | 2× Tribulation Lotus Pill | 8,380 | 68,745 | 8.20 | none | 45,818 | 1.50× |
| 6 Void Refinement | Black Tortoise Longevity Pill | 8,000 | 61,021 | 7.63 | none | 43,740 | 1.40× |
| 6 Void Refinement | Formation Disc: Heaven’s Favour Array | 20,000 | 135,586 | 6.78 | none | none | only here |
| 6 Void Refinement | 2× Heaven’s Mandate Talisman | 10,900 | 54,738 | 5.02 | none | 32,700 | 1.67× |
| 6 Void Refinement | 3× Heavenly Tribulation Lotus | 3,020 | 17,205 | 5.70 | 5,738 | none | 3.00× |
| 6 Void Refinement | Formation Disc: Nine Palaces Refining Array | 45,000 | 273,429 | 6.08 | none | 182,250 | 1.50× |
| 8 Great Ascension | Ancient guqin | 2,400 | 75,582 | 31.5 | none | none | only here |
| 8 Great Ascension | An immortal’s calligraphy | 3,600 | 56,300 | 15.6 | none | none | only here |
| 8 Great Ascension | Greater Dao Fruit | 40,000 | 498,320 | 12.5 | none | none | only here |
| 8 Great Ascension | Heaven-Defying Spirit Fruit | 8,000 | 276,463 | 34.6 | none | 59,049 | 4.68× |
| 8 Great Ascension | 2× Bodhi Enlightenment Leaf | 1,400 | 19,118 | 13.7 | none | none | only here |
| 8 Great Ascension | Star Marrow | 6,000 | 100,920 | 16.8 | 13,200 | none | 7.65× |
| 8 Great Ascension | Sky-Mending Stone | 3,380 | 42,116 | 12.5 | none | none | only here |
| 8 Great Ascension | Kun-Peng Hatchling Egg | 150,000 | 4,065,487 | 27.1 | none | 956,813 | 4.25× |
| 8 Great Ascension | Vermilion Phoenix Chick Egg | 600,000 | 15,696,705 | 26.2 | none | 2,835,000 | 5.54× |
| 8 Great Ascension | 3× Severed Spirit Shard | 5,000 | 70,079 | 14.0 | none | none | only here |
| 8 Great Ascension | 6× Fourth-Tier Beast Core | 2,800 | 36,628 | 13.1 | none | none | only here |
| 8 Great Ascension | 2× Bodhi Insight Pill | 4,450 | 66,530 | 15.0 | none | none | only here |
| 8 Great Ascension | 2× Tribulation Lotus Pill | 8,380 | 103,537 | 12.4 | none | 83,503 | 1.24× |
| 8 Great Ascension | Black Tortoise Longevity Pill | 8,000 | 134,551 | 16.8 | none | 79,716 | 1.69× |
| 8 Great Ascension | Formation Disc: Heaven’s Favour Array | 20,000 | 247,107 | 12.4 | none | none | only here |
| 8 Great Ascension | 2× Heaven’s Mandate Talisman | 10,900 | 99,758 | 9.15 | none | 59,596 | 1.67× |
| 8 Great Ascension | 3× Heavenly Tribulation Lotus | 3,020 | 31,356 | 10.4 | 5,738 | none | 5.46× |
| 8 Great Ascension | Formation Disc: Nine Palaces Refining Array | 45,000 | 498,320 | 11.1 | none | 332,151 | 1.50× |
| 8 Great Ascension | 2× Ascendant Marrow | 9,000 | 69,215 | 7.69 | none | none | only here |
| 8 Great Ascension | Ascendant Robe | 16,000 | 108,469 | 6.78 | none | none | only here |
| 8 Great Ascension | Ascendant Charm | 16,000 | 131,248 | 8.20 | none | none | only here |
| 8 Great Ascension | 3× Immortal Peach Blossom | 3,960 | 22,562 | 5.70 | 7,524 | none | 3.00× |
| 8 Great Ascension | Immortal Peach Pill | 16,600 | 107,178 | 6.46 | none | 90,761 | 1.18× |
| 8 Great Ascension | Azure Dragon Whelp Egg | 2,000,000 | 18,227,999 | 9.11 | none | none | only here |
| 12 Golden Immortal | Ancient guqin | 2,400 | 251,036 | 105 | none | none | only here |
| 12 Golden Immortal | An immortal’s calligraphy | 3,600 | 226,246 | 62.8 | none | none | only here |
| 12 Golden Immortal | Greater Dao Fruit | 40,000 | 1,655,144 | 41.4 | none | none | only here |
| 12 Golden Immortal | Heavenly Dao Fruit | 900,000 | 5,084,259 | 5.65 | none | none | only here |
| 12 Golden Immortal | Heaven-Defying Spirit Fruit | 8,000 | 831,000 | 104 | none | none | only here |
| 12 Golden Immortal | Star Marrow | 6,000 | 335,176 | 55.9 | 13,200 | none | 25.4× |
| 12 Golden Immortal | Sky-Mending Stone | 3,380 | 127,734 | 37.8 | none | none | only here |
| 12 Golden Immortal | 2× Tribulation Lotus Pill | 8,380 | 379,999 | 45.3 | none | none | only here |
| 12 Golden Immortal | Black Tortoise Longevity Pill | 8,000 | 369,335 | 46.2 | none | none | only here |
| 12 Golden Immortal | 2× Heaven’s Mandate Talisman | 10,900 | 400,917 | 36.8 | none | none | only here |
| 12 Golden Immortal | 3× Heavenly Tribulation Lotus | 3,020 | 86,065 | 28.5 | 5,738 | none | 15.0× |
| 12 Golden Immortal | 3× Immortal Peach Blossom | 3,960 | 74,926 | 18.9 | 7,524 | none | 9.96× |
| 12 Golden Immortal | Immortal Peach Pill | 16,600 | 355,962 | 21.4 | none | none | only here |
| 12 Golden Immortal | Azure Dragon Whelp Egg | 2,000,000 | 60,544,400 | 30.3 | none | 17,222,625 | 3.52× |
| 12 Golden Immortal | Gate-Sundering Immortal Pill | 9,500 | 171,857 | 18.1 | none | none | only here |
| 12 Golden Immortal | 2× Immortal Jade | 40,000 | 560,602 | 14.0 | none | none | only here |
| 12 Golden Immortal | 4× Fifth-Tier Beast Core | 14,000 | 183,131 | 13.1 | none | none | only here |
| 12 Golden Immortal | Formation Disc: Heaven and Earth Great Gathering Array | 80,000 | 1,195,950 | 14.9 | none | none | only here |
| 12 Golden Immortal | Formation Disc: Heart-Guarding Array | 150,000 | 1,661,033 | 11.1 | none | 2,017,815 | 0.82× |
| 12 Golden Immortal | 2× Void-Forged Ascension Pill | 48,000 | 393,730 | 8.20 | none | 262,440 | 1.50× |
| 12 Golden Immortal | Void-Forged Robe | 192,000 | 1,574,912 | 8.20 | none | none | only here |
| 12 Golden Immortal | Void-Forged Charm | 192,000 | 1,574,912 | 8.20 | none | none | only here |
| 12 Golden Immortal | 2× Void Iron | 200,000 | 1,699,481 | 8.50 | none | none | only here |
| 12 Golden Immortal | Formation Disc: Longevity Array | 250,000 | 2,050,656 | 8.20 | none | 2,491,130 | 0.82× |
| 12 Golden Immortal | 3× Sixth-Tier Beast Core | 70,000 | 372,158 | 5.32 | none | none | only here |
| 17 Dao Ancestor | Ancient guqin | 2,400 | 1,018,647 | 424 | none | none | only here |
| 17 Dao Ancestor | An immortal’s calligraphy | 3,600 | 838,394 | 233 | none | none | only here |
| 17 Dao Ancestor | Heavenly Dao Fruit | 900,000 | 22,797,977 | 25.3 | none | none | only here |
| 17 Dao Ancestor | 2× Tribulation Lotus Pill | 8,380 | 1,865,814 | 223 | none | none | only here |
| 17 Dao Ancestor | Black Tortoise Longevity Pill | 8,000 | 2,003,861 | 250 | none | none | only here |
| 17 Dao Ancestor | 2× Heaven’s Mandate Talisman | 10,900 | 1,485,702 | 136 | none | none | only here |
| 17 Dao Ancestor | Immortal Peach Pill | 16,600 | 1,596,108 | 96.2 | none | none | only here |
| 17 Dao Ancestor | Gate-Sundering Immortal Pill | 9,500 | 636,830 | 67.0 | none | none | only here |
| 17 Dao Ancestor | 2× Void Iron | 200,000 | 6,896,393 | 34.5 | none | none | only here |
| 17 Dao Ancestor | Formation Disc: Zhou Tian Star Array | 500,000 | 10,090,744 | 20.2 | none | 16,548,606 | 0.61× |
| 17 Dao Ancestor | Dao Fragment | 900,000 | 12,613,425 | 14.0 | none | none | only here |
| 17 Dao Ancestor | 2× Eighth-Tier Beast Core | 1,800,000 | 12,919,095 | 7.18 | none | none | only here |
| 17 Dao Ancestor | 2× Origin Ascension Pill | 42,750,000 | 259,748,888 | 6.08 | none | 173,137,500 | 1.50× |
| 17 Dao Ancestor | Origin Robe | 171,000,000 | 1,038,995,548 | 6.08 | none | none | only here |
| 17 Dao Ancestor | Origin Charm | 171,000,000 | 1,038,995,548 | 6.08 | none | none | only here |

## If the reach were 3

| Realm | Lots | Opening bid (median) | Price paid (median) | Paid over opening (25% / median / 75%) | Least and most over opening | Paid over the richest rival's purse (median) | Rivals stopped by interest, not purse | Bids to win (median / 9 in 10 within) | Won at the opening bid |
|---|---|---|---|---|---|---|---|---|---|
| 1 Qi Refining | 360 | 392 | 2,197 | 3.86 / 4.82 / 5.62 | 1.78 to 7.07 | 0.12 | 99% of 1,068 | 9 / 11 | 0.0% |
| 2 Foundation Establishment | 360 | 1,123 | 5,421 | 3.81 / 4.62 / 5.58 | 1.00 to 6.99 | 0.09 | 86% of 1,106 | 9 / 11 | 0.3% |
| 3 Core Formation | 360 | 2,232 | 10,356 | 3.80 / 4.61 / 5.57 | 1.00 to 6.77 | 0.05 | 86% of 1,064 | 9 / 11 | 0.3% |
| 4 Nascent Soul | 360 | 3,543 | 18,332 | 3.80 / 4.60 / 5.56 | 1.77 to 6.76 | 0.03 | 88% of 1,062 | 9 / 11 | 0.0% |
| 5 Spirit Severing | 360 | 9,842 | 49,638 | 3.80 / 4.60 / 5.56 | 1.46 to 6.74 | 0.02 | 95% of 1,087 | 9 / 11 | 0.0% |
| 6 Void Refinement | 360 | 30,375 | 115,364 | 4.59 / 5.56 / 5.56 | 2.14 to 6.73 | 0.01 | 97% of 1,073 | 10 / 11 | 0.0% |
| 8 Great Ascension | 360 | 55,358 | 234,122 | 3.80 / 4.60 / 5.56 | 2.59 to 6.73 | 0.00 | 100% of 1,081 | 9 / 11 | 0.0% |
| 12 Golden Immortal | 360 | 219,144 | 1,163,443 | 4.60 / 5.08 / 5.56 | 2.59 to 6.73 | 0.00 | 100% of 1,087 | 10 / 11 | 0.0% |
| 17 Dao Ancestor | 360 | 3,321,506 | 15,262,245 | 4.40 / 4.60 / 5.56 | 1.77 to 6.73 | 0.00 | 100% of 1,074 | 9 / 11 | 0.0% |

### Renown and being followed home

Renown for a win is ten for a price of 8,000 times 3.4 a realm, and never less than one. Each point is a quarter of a percent of being followed home after a win, to 35% at most, and being followed takes 20 back: the last column is where that settles for someone who wins lot after lot.

| Realm | Renown a win (median) | Renown a win (mean) | Followed home, for someone who wins lot after lot |
|---|---|---|---|
| 1 Qi Refining | 1.00 | 1.28 | 6.4% |
| 2 Foundation Establishment | 1.00 | 1.91 | 9.5% |
| 3 Core Formation | 1.00 | 1.84 | 9.2% |
| 4 Nascent Soul | 1.00 | 1.79 | 8.9% |
| 5 Spirit Severing | 1.00 | 1.39 | 6.9% |
| 6 Void Refinement | 1.00 | 1.29 | 6.5% |
| 8 Great Ascension | 1.00 | 1.02 | 5.1% |
| 12 Golden Immortal | 1.00 | 1.00 | 5.0% |
| 17 Dao Ancestor | 1.00 | 1.00 | 5.0% |

### Heaven and Earth Treasures

| Realm | Treasure lots | Opening bid (median) | Price paid (median) | Paid over opening (median) | Stopped by the purse |
|---|---|---|---|---|---|
| 2 | 51 | 26,704 | 55,911 | 2.14 | 97% of 154 |
| 3 | 54 | 48,491 | 168,383 | 3.14 | 69% of 160 |
| 4 | 67 | 91,205 | 419,098 | 4.60 | 48% of 201 |
| 5 | 31 | 286,243 | 1,358,772 | 3.80 | 31% of 93 |
| 6 | 28 | 658,956 | 3,274,791 | 5.08 | 12% of 73 |
| 8 | 43 | 1,933,680 | 10,099,535 | 5.56 | 0.0% of 132 |
| 12 | 18 | 17,129,094 | 87,860,327 | 5.08 | 0.0% of 52 |
| 17 | 18 | 257,106,273 | 1,181,396,399 | 4.59 | 0.0% of 51 |

### What a lot costs in hunting

Spirit stones from an hour of hunting a monster of your own realm, everything sold at its plain worth (kills a minute from docs/BALANCE_REPORT.md). One way of earning among many: it says how long a lot takes to earn, not what anyone has saved.

| Realm | An hour of hunting (median monster) | An item lot (median) | A whole board of item lots | A treasure (median) |
|---|---|---|---|---|
| 1 Qi Refining | 5,548 | 2,197 (23.8 min) | 13,182 (2.38 h) | none |
| 2 Foundation Establishment | 5,122 | 4,844 (56.7 min) | 29,064 (5.67 h) | 55,911 (10.9 h) |
| 3 Core Formation | 9,846 | 8,469 (51.6 min) | 50,811 (5.16 h) | 168,383 (17.1 h) |
| 4 Nascent Soul | 438,295 | 14,085 (1.93 min) | 84,510 (11.6 min) | 419,098 (57.4 min) |
| 5 Spirit Severing | 605,880 | 41,022 (4.06 min) | 246,132 (24.4 min) | 1,358,772 (2.24 h) |
| 6 Void Refinement | 3,371,940 | 106,903 (1.90 min) | 641,418 (11.4 min) | 3,274,791 (58.3 min) |
| 8 Great Ascension | 28,452,960 | 194,814 (25 s) | 1,168,884 (2.46 min) | 10,099,535 (21.3 min) |
| 17 Dao Ancestor | 587,527,938,000 | 14,773,861 (under a second) | 88,643,166 (under a second) | 1,181,396,399 (7 s) |

### The same goods elsewhere

Counting each item lot once for each realm it was played at: 99 can also be bought from a market or a merchant at that realm, and 98 are sold nowhere else. The auction's price is 9.32 / 12.6 / 20.4 times an item's worth (25% / median / 75%); a village market asks 2.6 times, a town 2.2, a city 1.9, and the three merchants 3 to 3.5, times 1.35 for each realm into the lot's band, as the auction's opening bid is. Where there is another way to buy, the auction's price is 2.56 / 4.05 / 5.92 times the cheapest of them: 2.00 / 2.21 / 3.74 times a merchant's price (46 of them), and 4.05 / 4.96 / 6.59 times a market's (53).

## If the reach were 1.5

| Realm | Lots | Opening bid (median) | Price paid (median) | Paid over opening (25% / median / 75%) | Least and most over opening | Paid over the richest rival's purse (median) | Rivals stopped by interest, not purse | Bids to win (median / 9 in 10 within) | Won at the opening bid |
|---|---|---|---|---|---|---|---|---|---|
| 1 Qi Refining | 360 | 392 | 1,171 | 2.15 / 2.60 / 3.15 | 1.00 to 3.88 | 0.06 | 100% of 1,068 | 6 / 7 | 0.3% |
| 2 Foundation Establishment | 360 | 1,123 | 2,921 | 2.14 / 2.60 / 2.61 | 1.00 to 3.82 | 0.04 | 90% of 1,106 | 6 / 7 | 0.3% |
| 3 Core Formation | 360 | 2,232 | 5,026 | 2.14 / 2.59 / 3.14 | 1.00 to 3.81 | 0.03 | 94% of 1,064 | 6 / 7 | 0.3% |
| 4 Nascent Soul | 360 | 3,543 | 9,331 | 2.14 / 2.59 / 2.60 | 1.00 to 3.81 | 0.01 | 96% of 1,062 | 6 / 7 | 0.8% |
| 5 Spirit Severing | 360 | 9,842 | 23,210 | 2.14 / 2.59 / 3.14 | 1.00 to 3.80 | 0.01 | 99% of 1,087 | 6 / 7 | 0.8% |
| 6 Void Refinement | 360 | 30,375 | 60,342 | 2.14 / 2.59 / 3.14 | 1.00 to 3.80 | 0.01 | 99% of 1,073 | 6 / 7 | 0.3% |
| 8 Great Ascension | 360 | 55,358 | 111,199 | 2.14 / 2.59 / 3.14 | 1.21 to 3.80 | 0.00 | 100% of 1,081 | 6 / 7 | 0.0% |
| 12 Golden Immortal | 360 | 219,144 | 568,412 | 2.14 / 2.59 / 3.14 | 1.21 to 3.80 | 0.00 | 100% of 1,087 | 6 / 7 | 0.0% |
| 17 Dao Ancestor | 360 | 3,321,506 | 7,785,665 | 2.14 / 2.59 / 3.14 | 1.00 to 3.80 | 0.00 | 100% of 1,074 | 6 / 7 | 0.3% |

### Renown and being followed home

Renown for a win is ten for a price of 8,000 times 3.4 a realm, and never less than one. Each point is a quarter of a percent of being followed home after a win, to 35% at most, and being followed takes 20 back: the last column is where that settles for someone who wins lot after lot.

| Realm | Renown a win (median) | Renown a win (mean) | Followed home, for someone who wins lot after lot |
|---|---|---|---|
| 1 Qi Refining | 1.00 | 1.01 | 5.0% |
| 2 Foundation Establishment | 1.00 | 1.63 | 8.1% |
| 3 Core Formation | 1.00 | 1.52 | 7.6% |
| 4 Nascent Soul | 1.00 | 1.39 | 6.9% |
| 5 Spirit Severing | 1.00 | 1.19 | 5.9% |
| 6 Void Refinement | 1.00 | 1.08 | 5.4% |
| 8 Great Ascension | 1.00 | 1.00 | 5.0% |
| 12 Golden Immortal | 1.00 | 1.00 | 5.0% |
| 17 Dao Ancestor | 1.00 | 1.00 | 5.0% |

### Heaven and Earth Treasures

| Realm | Treasure lots | Opening bid (median) | Price paid (median) | Paid over opening (median) | Stopped by the purse |
|---|---|---|---|---|---|
| 2 | 51 | 26,704 | 46,207 | 1.77 | 72% of 154 |
| 3 | 54 | 48,491 | 107,047 | 2.14 | 31% of 160 |
| 4 | 67 | 91,205 | 236,568 | 2.14 | 14% of 201 |
| 5 | 31 | 286,243 | 649,644 | 2.59 | 5.4% of 93 |
| 6 | 28 | 658,956 | 1,656,579 | 2.59 | 0.0% of 73 |
| 8 | 43 | 1,933,680 | 5,015,474 | 2.59 | 0.0% of 132 |
| 12 | 18 | 17,129,094 | 44,428,465 | 2.59 | 0.0% of 52 |
| 17 | 18 | 257,106,273 | 599,987,080 | 2.37 | 0.0% of 51 |

### What a lot costs in hunting

Spirit stones from an hour of hunting a monster of your own realm, everything sold at its plain worth (kills a minute from docs/BALANCE_REPORT.md). One way of earning among many: it says how long a lot takes to earn, not what anyone has saved.

| Realm | An hour of hunting (median monster) | An item lot (median) | A whole board of item lots | A treasure (median) |
|---|---|---|---|---|
| 1 Qi Refining | 5,548 | 1,171 (12.7 min) | 7,026 (76.0 min) | none |
| 2 Foundation Establishment | 5,122 | 2,413 (28.3 min) | 14,478 (2.83 h) | 46,207 (9.02 h) |
| 3 Core Formation | 9,846 | 4,529 (27.6 min) | 27,174 (2.76 h) | 107,047 (10.9 h) |
| 4 Nascent Soul | 438,295 | 7,598 (1.04 min) | 45,588 (6.24 min) | 236,568 (32.4 min) |
| 5 Spirit Severing | 605,880 | 20,599 (2.04 min) | 123,594 (12.2 min) | 649,644 (64.3 min) |
| 6 Void Refinement | 3,371,940 | 50,150 (54 s) | 300,897 (5.35 min) | 1,656,579 (29.5 min) |
| 8 Great Ascension | 28,452,960 | 98,074 (12 s) | 588,444 (1.24 min) | 5,015,474 (10.6 min) |
| 17 Dao Ancestor | 587,527,938,000 | 7,119,948 (under a second) | 42,719,688 (under a second) | 599,987,080 (4 s) |

### The same goods elsewhere

Counting each item lot once for each realm it was played at: 99 can also be bought from a market or a merchant at that realm, and 98 are sold nowhere else. The auction's price is 4.63 / 6.31 / 10.2 times an item's worth (25% / median / 75%); a village market asks 2.6 times, a town 2.2, a city 1.9, and the three merchants 3 to 3.5, times 1.35 for each realm into the lot's band, as the auction's opening bid is. Where there is another way to buy, the auction's price is 1.23 / 2.05 / 2.88 times the cheapest of them: 0.94 / 1.15 / 1.93 times a merchant's price (46 of them), and 2.02 / 2.46 / 3.22 times a market's (53).

