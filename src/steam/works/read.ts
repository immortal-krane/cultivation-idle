// Words that stand in the code of the works and not in a place's file. Each group is shown only once the owner has read it and said
// yes: they stand in docs/world-plan/finish/WORDS.md, and a yes is its name in this list.
export const READ: string[] = ['pledges', 'takeBack'];
export const wasRead = (group: 'takeBack' | 'pledges'): boolean => READ.includes(group);
