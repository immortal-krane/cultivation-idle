/**
 * Short tips shown under the painting while a walk or a room loads (src/ui/LoadingScroll.tsx). One
 * line each, about something the player can do and might not have found. A tip about keys is only
 * shown where there is a keyboard.
 */
export interface Tip {
  text: string;
  keys?: true;
}

const keys = (text: string): Tip => ({ text, keys: true });

export const TIPS: readonly Tip[] = [
  keys('On a walk, R mounts the beast you ride and M opens the map.'),
  keys('Walk up to a door and press F or Enter to go inside.'),
  keys('On a walk, J and K strike and L rolls out of the way.'),
  keys('Keys 1 to 4 use the arts on your belt while you walk.'),
  { text: 'Your Dao companion and the disciple at your side walk with you, and fight beside you.' },
  { text: 'Your beasts live in the Beast Pen. The ones you have out fight beside you.' },
  { text: 'Furniture of your own gives a small bonus wherever it stands. Some pieces give more set side by side.' },
  { text: 'Keep up to three layouts for each room of your abode, and set one out again in one press.' },
  { text: 'The finer furniture is sold only in the bigger towns.' },
  { text: 'Gear and art sets change what you wear and the arts on your belt in one press.' },
  { text: 'Track up to three goals. They stay in the sidebar on every page.' },
  { text: 'A travelling merchant sometimes lays out their goods beside a town’s market stalls.' },
];
