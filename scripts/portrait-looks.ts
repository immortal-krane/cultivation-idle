/**
 * What each character of the cast looks like, for their portrait prompt (art/OTHER-ART-PROMPTS.txt).
 *
 * Written by hand, one per companion id in src/data/companions.ts, from the character's title,
 * personality and the scene where you meet them. The prompt adds the name, the style and the
 * framing; this is only the person. A test fails if a companion is added without one.
 *
 * Every weapon is kept at or below head height: the portrait is cropped to the head by finding the
 * top of the figure, and a spear tip above the head would be taken for it.
 */
export const LOOKS: Record<string, string> = {
  // ── The twelve rivals ──
  linTian:
    'Man. A sword cultivator with a heavenly spirit root, the most gifted person in the region by some distance, and he knows it. Immaculate azure and white robes, not a thread out of place, a sword hilt at his shoulder. Hair in a high, perfect topknot with a silver crown-pin. The particular boredom of someone waiting for you to catch up.',
  suMeiyue:
    'Woman. A soul cultivator, cold and precise and fair; she respects strength and remembers kindness. Pale blue and silver robes, hair severely pinned with a single frost-white lotus ornament. Composed, unreadable, and not unkind.',
  moQingyu:
    'Woman. An alchemist who trades in favours and prices everything, friendship included. Layered russet and amber robes, a little ornamented, sleeves that could hide things, a small pill gourd at her collar. She is smiling, and the smile should not be reassuring.',
  xueWuhen:
    'Man. Soft-spoken, utterly ruthless, collects grudges the way other people collect books. Dark crimson and black robes, long black hair half tied. Handsome, still, entirely calm - unsettling through stillness, never through anything gruesome: no blood, no wounds, no snarl.',
  guYan:
    'Man. A body cultivator of ordinary talent who has simply outworked everyone. Coarse brown-grey monk-like robes, shaven head, heavy shoulders, old scars across the knuckles of one raised fist. Weathered, plain and patient.',
  baiShou:
    'Man. A gu cultivator, quiet and patient, who never fights fair and never forgets. Drab green-brown robes, a little worn, with small sealed jars and gourds at the collar and belt. Watchful, half-lidded eyes. Restrained: no insects crawling anywhere, only the sense that he knows where they are.',
  jiangWanyin:
    'Woman. A saber cultivator, direct to the point of rudeness; she would rather lose plainly than win by cleverness. Steel-grey and white robes of a thunder sect with a storm-blue sash, a heavy broad saber resting across her shoulders behind her neck, short hair tied back hard. A firm set to her mouth and a level stare: she has already told you what she thinks.',
  tangShuang:
    'Woman. A spear cultivator, disciplined and unsmiling, who drills one thrust ten thousand times and calls it rest. Pale blue-grey robes bound tight at wrist and waist for training, the shaft of a plain spear held diagonally across her body, hair in one tight braid. Frost at the edges of her sleeves. Straight-backed and unsmiling.',
  chengYuanzhi:
    'Man. An array master who treats every duel as a diagram with a mistake in it. Scholar\'s ochre and grey robes, ink-stained fingers holding a small bronze compass disc, a rolled diagram tucked in his sash. Narrowed, calculating eyes and a faint smile, as if he has just spotted your error.',
  guWenshu:
    'Man. A calligrapher, stern and exact. Plain dark-grey scholar robes, ink-stained cuffs, a long writing brush held like a blade, a column of glowing black characters hanging in the air beside him. A severe face with the hint of a dry smile.',
  xueMochi:
    'Woman. A demonic calligrapher, imperious and unhurried. Black court robes with cinnabar-red trim, hair pinned high with a red brush, a scroll of red characters unrolling from her hand. A cool, unhurried, superior look; nothing gory.',
  meiQingshan:
    'Man. A painter, absent-minded and kind. Loose pale-blue scholar robes spotted with ink, a long brush tucked behind one ear and another in his hand, a half-unrolled landscape scroll under his arm with a small ink tiger stepping out of it. A distracted, warm smile.',
  baiYunxiu:
    'Woman. A painter, precise and proud. Crisp white and grey robes, hair in a high knot pinned with a brush, holding a scroll from which two ink cranes are lifting into the air. A cool, appraising look.',
  luoJiyuan:
    'Man. A puppeteer, polite, tireless and a little lonely. Plain blue-grey workshop robes with many small pockets, fine threads looped round every finger, a small jointed wooden puppet perched on one shoulder. A gentle, tired smile.',
  qinMuyao:
    'Woman. A demonic puppeteer, sweet-voiced and cold. Black and lacquer-red robes, hair pinned with red lacquer sticks, a porcelain-faced doll held at her side whose face looks a little like a real person. A sweet smile that does not reach her eyes; nothing gory.',
  yeLingxi:
    'Woman. A bow cultivator, proud, exact and fair. Pale blue and silver robes, hair bound high with a silver crescent pin, a long white bow across her back. A level, appraising gaze, as if correcting your stance.',
  lanFeiyu:
    'Man. A bow cultivator, quiet and impossible to hurry. Plain grey-green hunting robes, a lacquered quiver at the hip, a horn recurve bow held unstrung at his side. Calm, far-looking eyes that seem to be measuring the distance to you.',
  xiaoLinglong:
    'Woman. A fan cultivator, charming, mercenary and entirely unashamed of it. Layered green and gold robes, jade hairpins, a steel-ribbed fan held half open below her eyes. Bright, sly eyes above the fan: she is working out your price.',
  yanHongluan:
    'Woman. A demonic whip cultivator, delighted by everything, including losing - and she means it. Crimson and black robes, a long red whip coiled over one shoulder, hair loose with red ribbons. A wide, genuinely happy grin. Unsettling because she is sincere; nothing gory.',
  shiTiezhu:
    'Man. A staff cultivator, slow to anger and slower to move; nobody in the region has knocked him off his feet. Huge, broad and calm, in plain moss-green and brown robes, close-cropped hair, a thick wooden staff held upright against his shoulder, its top level with his ear. Placid, immovable.',

  // ── The sixteen wanderers ──
  yunQingxuan:
    'Woman. Gentle and unhurried; she plays the zither to calm turbulent qi, hers and anyone else\'s. Flowing pale blue robes, long sleeves, hair loosely pinned. Serene and slightly distant, as though listening to something you cannot hear.',
  huaLian:
    'Woman. A wandering herbalist, cheerful, curious and a little reckless - she tastes every herb at least once. Practical travelling robes in green and undyed cloth, sleeves tied back, a herb basket strap across her chest, a sprig of leaves in her hair. Young, windblown, mid-grin.',
  fengXiao:
    'Man. A swordsman, loud, generous and always hungry, who fights for the joy of it and never holds a grudge. Open, untidy robes in dull red and grey, a wine gourd on a cord at his shoulder, hair half escaping its tie. Broad-shouldered and openly delighted: the warmest face in the cast.',
  shenYue:
    'Man. A moon oracle who speaks softly and usually already knows what you were about to say. Dark blue robes with faint silver constellation embroidery, long loose hair, a thin silver circlet. Young and calm, looking slightly past the viewer rather than at them.',
  lanRuoxi:
    'Woman. A beast tamer, blunt and fiercely loyal, who trusts beasts more than people until you earn it. Hardwearing brown and grey robes with wolf fur at the collar, hair tied back out of the way, a healed scar across one cheekbone. Direct, guarded, sizing you up.',
  heiYao:
    'Woman. Beautiful, dangerous and honest about both; loyal to very few, fiercely. Elegant black robes with dark red lotus embroidery, hair immaculate, one red ornament. Poised and faintly amused - dangerous through composure, no weapon drawn, nothing gory.',
  muChengfeng:
    'Man in his fifties. A ferryman who has poled the marsh channels for thirty years and is unimpressed by cultivators. Weathered face, grey stubble, a wide conical bamboo hat pushed back on his head, faded dark-blue boatman\'s clothes with rolled sleeves, a coil of rope over one shoulder. Patient, unimpressed.',
  anQiyue:
    'Man. A master smith who speaks about four times a day, three of them about steel. A heavy leather apron over rolled-up grey robes, soot on his forearms, small burn scars, a smith\'s hammer resting on his shoulder, hair bound in a plain headcloth. A silent, measuring look.',
  weiZhaoyan:
    'Woman. A spear cultivator who buried her whole sect and does not discuss it; better company than that sounds. White mourning robes edged in ash grey, a dark red under-robe at the collar, hair bound with a plain white cord, the shafts of several spears slung across her back below her shoulders. Tired, steady, faintly wry.',
  luoQingtian:
    'Man. A kite rider, restless and delighted by weather, unable to sit still through a conversation he is enjoying. Young, wind-tousled hair, light green travelling clothes with sleeves tied back, the bamboo frame and paper of a great kite folded on his back below his shoulders, a streamer tied at his wrist. Grinning mid-laugh.',
  shangYinniang:
    'Woman. A harbour trader who knows what every crate on the quay cost and what it is worth. Merchant\'s dark teal robes, tally sticks tucked in her sash, a small abacus at her hip, a coiled rope-whip at her belt, hair up with a single silver pin. Shrewd and amused, one eyebrow raised.',
  gengWuyou:
    'Man, middle-aged. An array master who has drawn the same array for eleven years and says it is nearly right. Ochre robes dusted with chalk, a stick of chalk in his fingers, an untidy topknot, chalk on his cheek. Absorbed and half-smiling; he may be joking.',
  baiLuoxue:
    'Woman. An ice-walker, calm to the point of coldness and privately very funny. White fur-lined robes with pale blue trim, snow on her shoulders, a slim saber hilt at her hip, silver-white hair tied high. Cool, calm eyes with a hint of dry humour.',
  tuobaYe:
    'Man. A jungle gu-keeper, fond of his gu in a way that makes visitors uncomfortable. Layered green and brown jungle wraps, strings of beetle-shell beads, a small lacquered gu box held fondly in both hands, one iridescent beetle resting on his thumb. A warm, doting smile.',
  qiaoWanqing:
    'Woman. A stone reader who would rather read the inscription than take what it guards. Dusty ochre travelling robes, a satchel strap across her chest, a rolled paper rubbing and an ink brush in her hands, a writing brush pushed through her hair bun. Absorbed and sharp-eyed. The paper shows only soft grey smudges, never legible writing.',
  duZhanhun:
    'Man. A demonic debt collector, scrupulously fair and completely without mercy. Plain, immaculate dark grey robes, a thin straight blade at his side, a single iron token hanging at his collar. Gaunt face, level expressionless stare - menace through stillness, nothing gory.',
};
