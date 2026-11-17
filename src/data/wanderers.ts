import type { OpportunityDef } from './opportunities';

/**
 * Wandering meetings (roadmap stage 46, release 3): someone met only on foot, out in the wilds of a
 * land, on some days. Speak with them and they are an encounter like any other, answered there in
 * the walk, once a day in each land. Small rewards: the meeting is the point.
 */

/** The share of days a land has a traveller out in its wilds. */
export const WANDERER_CHANCE = 0.5;

export const WANDERERS: OpportunityDef[] = [
  {
    id: 'wanderTeaSeller', title: 'A Tea Seller on the Path', icon: '🍵', sources: [], minRealm: 0, weight: 0, followUpOnly: true, wanderer: true,
    text: 'An old woman has set a stove on a flat rock and is selling tea to nobody. "Sit," she says. "You walk like someone who has not sat down in a year."',
    choices: [
      { id: 'sit', label: 'Sit and drink with her', success: { text: 'The tea is bitter, then sweet, and you forget for an hour what you were walking toward.', daoHeart: 3, stability: 10 } },
      { id: 'buy', label: 'Pay for the whole pot, and leave it for the next walker', cost: { stones: 15 }, success: { text: 'She looks at you a long moment, then pours you one more cup for the road.', daoHeart: 5, insight: { dao: 'fated', amount: 20 } } },
    ],
  },
  {
    id: 'wanderLostChild', title: 'A Child Who Is Lost', icon: '🧒', sources: [], minRealm: 0, weight: 0, followUpOnly: true, wanderer: true,
    text: 'A child is sitting under a tree, not crying, very deliberately not crying. They have walked too far after a bird.',
    choices: [
      { id: 'home', label: 'Walk them home', success: { text: 'Their mother cries enough for both of them, and presses a little purse on you that you cannot refuse.', karma: 4, stones: 10 } },
      { id: 'point', label: 'Point them the way and walk on', success: { text: 'They go, looking back at you twice. You hope it was the right way.', karma: 1 } },
    ],
  },
  {
    id: 'wanderPainter', title: 'A Painter of Mountains', icon: '🖌️', sources: [], minRealm: 0, weight: 0, followUpOnly: true, wanderer: true,
    text: 'A man is painting the mountain in front of him, and the mountain in his painting is not the one in front of him. "This is how it looks," he says, "from the inside."',
    choices: [
      { id: 'look', label: 'Look at it a long time', success: { text: 'For a moment you see it too: the mountain as something that is still happening.', insight: { dao: 'fated', amount: 30 } } },
      { id: 'buy', label: 'Buy the painting', cost: { stones: 20 }, success: { text: 'He lets it go too easily. "I will paint it again," he says. "It will be different."', daoHeart: 4 } },
    ],
  },
  {
    id: 'wanderDuellist', title: 'A Wandering Swordsman', icon: '⚔️', sources: [], minRealm: 1, weight: 0, followUpOnly: true, wanderer: true,
    text: 'A swordsman in a straw hat blocks the path, not unkindly. "I ask everyone the same thing," he says. "Three exchanges. Nobody dies."',
    choices: [
      { id: 'spar', label: 'Three exchanges, then', cost: { hpPct: 0.1 }, success: { text: 'He is better than you on the second and worse on the third. He bows, and you both walk on lighter.', insight: { dao: 'highest', amount: 35 }, stones: 6 } },
      { id: 'bow', label: 'Bow and step around him', success: { text: 'He laughs and lets you pass. "Next time," he says, as if there will be one.' } },
    ],
  },
  {
    id: 'wanderPilgrim', title: 'A Pilgrim Going the Other Way', icon: '🙏', sources: [], minRealm: 0, weight: 0, followUpOnly: true, wanderer: true,
    text: 'A pilgrim with a bundle of incense is walking toward a shrine you have just come from. "Is it far?" she asks. "I have been walking since spring."',
    choices: [
      { id: 'share', label: 'Share your food and the road you know', success: { text: 'She thanks you with a stick of her incense, lit for you there and then.', karma: 3, daoHeart: 2 } },
      { id: 'tell', label: 'Tell her it is close', success: { text: 'It is not close. She smiles as if she knows that, and goes on.' } },
    ],
  },
  {
    id: 'wanderHerbalist', title: 'An Herbalist Who Knows This Land', icon: '🌿', sources: [], minRealm: 0, weight: 0, followUpOnly: true, wanderer: true,
    text: 'A herbalist with a basket full of things you have walked past all day stops to show you which of them you should not have walked past.',
    choices: [
      { id: 'learn', label: 'Walk with him a while', success: { text: 'He fills half your bag before he says goodbye, and names everything twice.', lootTable: [{ itemId: 'dew_lotus', qty: 6, weight: 3 }, { itemId: 'jade_ginseng', qty: 3, weight: 2 }, { itemId: 'bloodvine', qty: 5, weight: 2 }] } },
      { id: 'trade', label: 'Trade him a story for a root', success: { text: 'Your story is worth more than his root, he says, and gives you two.', items: [{ itemId: 'jade_ginseng', qty: 2 }] } },
    ],
  },
];
