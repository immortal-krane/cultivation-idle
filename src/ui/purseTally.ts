import { createContext, useContext } from 'react';

/** What has been spent at the counter you stand at (ui/Purse.tsx, PurseBar). */
export const SpendTally = createContext<(stones: number) => void>(() => {});

/** Tell the purse line that this much was just spent here. */
export function useRecordSpend(): (stones: number) => void {
  return useContext(SpendTally);
}
