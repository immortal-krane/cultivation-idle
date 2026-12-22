// At the doors of the optional walk, the abode in 3D, the sect walk and the storm faced in person:
// what can be done only there, and where leaving brings you back (the Foundations audit, 8 Dec 2026).
// Only the entry points say so; the scenes themselves, their timing and movement, are untouched.

export type OnFootPlace = 'walk' | 'abode' | 'sect' | 'storm';

export const ON_FOOT: Record<OnFootPlace, { only: string; back: string }> = {
  walk: {
    only: 'Only on foot: its king to hunt down yourself, and riding a big beast that follows you. What is hidden here can also be found by list, on this land’s own sheet.',
    back: 'Leave and you are back on the World page, your queue still running.',
  },
  abode: {
    only: 'Only inside: arranging your furniture, and working a craft by hand at a station beside your main work.',
    back: 'Leave and you are back on this page, your queue still running.',
  },
  sect: {
    only: 'Only on foot: walking your halls among your disciples, and meeting a raid at the gate blade in hand.',
    back: 'Leave and you are back on this page, your queue still running.',
  },
  storm: {
    only: 'Only in person: stepping out from under each bolt yourself, out in the region you stand in.',
    back: 'When the storm is done you are left standing on the World page.',
  },
};

/** One short line under an entry button: what is unique there, and where leaving returns you. */
export function OnFootNote({ place }: { place: OnFootPlace }) {
  const n = ON_FOOT[place];
  return (
    <span className="faint text-xs">
      {n.only} {n.back}
    </span>
  );
}
