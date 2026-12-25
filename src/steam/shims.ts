// What a page gives the engine and a bare JavaScript engine does not (the Steam client runs V8 with no
// page around it, unity/.../Engine/EngineHost.cs). Imported first by steam/engine.ts, so it is in place
// before any engine file loads. Only what is missing is added.
type Bare = Record<string, unknown>;
const g = globalThis as unknown as Bare;

/** What the engine told the console, for the host to put in its own log (Game.guard reports a fault there). */
export const said: string[] = [];
const say = (...a: unknown[]) => {
  if (said.length < 200) said.push(a.map((x) => (x instanceof Error ? (x.stack ?? x.message) : String(x))).join(' '));
};
// V8 has a console of its own that says nothing to anybody, so there being one is no reason to keep it: a bare engine is told by
// what else it lacks. The website and the tests keep theirs.
if (!g.console || !g.performance) g.console = { log: say, info: say, warn: say, error: say, debug: () => {} };
g.performance ??= { now: () => Date.now() };
g.structuredClone ??= (v: unknown) => JSON.parse(JSON.stringify(v));
// The save goes to the account through the host, never here: the main save written to storage is let go,
// and the small notes beside it (the away report not yet read) last as long as the game is open.
g.localStorage ??= (() => {
  const kept = new Map<string, string>();
  return {
    get length() {
      return kept.size;
    },
    key: (i: number) => [...kept.keys()][i] ?? null,
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void (k !== STORAGE_KEY && kept.set(k, String(v))),
    removeItem: (k: string) => void kept.delete(k),
    clear: () => kept.clear(),
  };
})();

export const STORAGE_KEY = 'steam';
