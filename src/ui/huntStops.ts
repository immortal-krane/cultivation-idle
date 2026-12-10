import type { LogEntry } from '../engine/state';

// Why the last hunt or run stopped, read back from the chronicle (the Foundations audit, 8 Dec 2026):
// the engine already says it there when a fight ends by itself, but on the Combat page nothing did.

/** The chronicle lines that end a hunt or a run by themselves (systems/combat.ts, activityQueue.ts). */
const STOPS = [
  /^You leave the /,
  /^You cannot afford another run/,
  /^You were defeated by /,
  / drives you out of the /,
  / breaks your stand at the gate/,
  /^Queue: .*\b(kills?|runs?)\.$/,
  /^Queue: .* waits its turn again\. .*(run|spirit stones|Keeping your last)/,
];

/** The newest line that ended a hunt or a run, or null if none is still in the chronicle. */
export function lastHuntStop(log: LogEntry[]): LogEntry | null {
  for (let i = log.length - 1; i >= 0; i--) if (STOPS.some((re) => re.test(log[i].text))) return log[i];
  return null;
}
