// What each command of a ranked season may be given, read from the game's own types.
//
// The server replays what a page says the player did (src/engine/rankedAscent.ts). TypeScript checks
// the pages; nothing checked what a hand-written request sent, and the engine trusts its arguments: a
// list where a name belongs claimed a once-a-life find as often as asked, and a word where a number
// belongs made a price of nothing (security audit, 2026-12-22). So every command a page can send is
// listed here with the type of each argument, and the server refuses anything else. A method no page
// calls, or one marked private, is not on the list and cannot be sent.
//
//   npm run ranked-args     writes src/engine/rankedArgs.ts
//
// src/engine/rankedArgs.test.ts fails when the list is out of date.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const OUT = path.join(ROOT, 'src/engine/rankedArgs.ts');

/** Numbers that count or point at something: whole, and never below nothing. Any other is only a number. */
const WHOLE = new Set([
  'uid', 'uids', 'eaterUid', 'foodUid', 'foodUids', 'intoUid', 'escortUid', 'index', 'indices', 'slot', 'plot', 'spot', 'i', 'id', 'line', 'socket', 'raider', 'bond',
  'qty', 'times', 'count', 'n', 'runs', 'loads', 'life', 'realm', 'toRank', 'choice', 'tier', 'from', 'to', 'picks', 'want', 'step', 'until', 'keep', 'make', 'keepHeal', 'a', 'b',
]);
/** Types too large to list, none of them a season's: the commands that take them are refused. */
const NOT_SENT = new Set(['GameState', 'CharacterOptions', 'RankingEntry', 'SectEntry', 'Receipt', 'Blow']);

function pageSource() {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const at = path.join(dir, e.name);
      if (e.isDirectory()) return walk(at);
      return /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [at] : [];
    });
  const src = path.join(ROOT, 'src');
  return walk(src)
    .filter((f) => !/^(engine|steam|crossplay)[\\/]/.test(path.relative(src, f)))
    .map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n');
}

export function rankedArgs() {
  const cfg = ts.parseJsonConfigFileContent(ts.readConfigFile(path.join(ROOT, 'tsconfig.app.json'), ts.sys.readFile).config, ts.sys, ROOT);
  const file = path.join(ROOT, 'src/engine/game.ts');
  const program = ts.createProgram([file, path.join(ROOT, 'src/vite-env.d.ts')].filter((f) => fs.existsSync(f)), { ...cfg.options, noEmit: true });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  const game = source.statements.find((n) => ts.isClassDeclaration(n) && n.name?.text === 'Game');
  const called = new Set([...pageSource().matchAll(/\.([a-zA-Z]\w*)\b/g)].map((m) => m[1]));

  const choices = [];
  const choice = (values) => {
    const sorted = [...values].sort((a, b) => (String(a) < String(b) ? -1 : 1));
    const key = JSON.stringify(sorted);
    let at = choices.findIndex((c) => JSON.stringify(c) === key);
    if (at < 0) at = choices.push(sorted) - 1;
    return at;
  };
  const shape = (type, name, node, depth) => {
    if (depth > 6) throw new Error(`${name}: nested too deep`);
    const f = type.flags;
    if (NOT_SENT.has(type.symbol?.name) || NOT_SENT.has(type.aliasSymbol?.name)) throw new Error(`${name}: not sent`);
    if (f & ts.TypeFlags.Boolean || f & ts.TypeFlags.BooleanLiteral) return 'b';
    if (f & ts.TypeFlags.Number) return WHOLE.has(name) ? 'w' : 'n';
    if (f & ts.TypeFlags.String) return 's';
    if (f & ts.TypeFlags.Null) return '0';
    if (type.isStringLiteral() || type.isNumberLiteral()) return choice([type.value]);
    if (type.isUnion()) {
      const parts = type.types.filter((t) => !(t.flags & ts.TypeFlags.Undefined));
      const literals = parts.filter((t) => t.isStringLiteral() || t.isNumberLiteral()).map((t) => t.value);
      const rest = parts.filter((t) => !t.isStringLiteral() && !t.isNumberLiteral()).map((t) => shape(t, name, node, depth));
      const all = [...(literals.length ? [choice(literals)] : []), ...rest].filter((x, i, xs) => xs.findIndex((y) => JSON.stringify(y) === JSON.stringify(x)) === i);
      return all.length === 1 ? all[0] : ['|', ...all];
    }
    if (checker.isArrayType(type)) return ['[]', shape(checker.getTypeArguments(type)[0], name, node, depth + 1)];
    if (f & ts.TypeFlags.Object) {
      const out = {};
      for (const p of checker.getPropertiesOfType(type)) {
        const inner = checker.getTypeOfSymbolAtLocation(p, node);
        const optional = p.flags & ts.SymbolFlags.Optional || (inner.isUnion() && inner.types.some((t) => t.flags & ts.TypeFlags.Undefined));
        out[(optional ? '?' : '') + p.name] = shape(inner, p.name, node, depth + 1);
      }
      return out;
    }
    throw new Error(`${name}: ${checker.typeToString(type)} has no shape`);
  };

  const commands = {};
  for (const m of game.members) {
    if (!ts.isMethodDeclaration(m) || ts.getCombinedModifierFlags(m) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected | ts.ModifierFlags.Static)) continue;
    const name = m.name.getText();
    if (!called.has(name)) continue;
    try {
      commands[name] = m.parameters.map((q) => {
        const type = checker.getTypeAtLocation(q);
        const s = shape(type, q.name.getText(), q, 0);
        const mayMiss = type.isUnion() && type.types.some((t) => t.flags & ts.TypeFlags.Undefined);
        return q.questionToken || q.initializer || mayMiss ? { '?': s } : s;
      });
    } catch (e) {
      if (!/not sent$/.test(e.message)) throw new Error(`${name}: ${e.message}`, { cause: e });
    }
  }
  const lines = Object.keys(commands).sort().map((k) => `  ${k}: ${JSON.stringify(commands[k])},`);
  return [
    '// Written by scripts/ranked-args.mjs (npm run ranked-args) from the types of game.ts. Do not edit by hand.',
    '',
    '/**',
    ' * What one argument may be: s text, n a number, w a whole number of 0 or more, b true or false, 0 null,',
    ' * a number for one of CHOICES, [|, ...] any of these, [[], x] a list, { name: x } a thing with parts',
    ' * (?name: a part that may be missing), and { ?: x } an argument that may be left out.',
    ' */',
    'export type ArgShape = string | number | ArgShape[] | { [key: string]: ArgShape };',
    '',
    'export const CHOICES: (string | number)[][] = [',
    ...choices.map((c) => `  ${JSON.stringify(c)},`),
    '];',
    '',
    'export const RANKED_ARGS: Record<string, ArgShape[]> = {',
    ...lines,
    '};',
    '',
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  fs.writeFileSync(OUT, rankedArgs());
  console.log(`Wrote ${path.relative(ROOT, OUT)}`);
}
