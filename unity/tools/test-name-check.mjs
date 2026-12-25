// The world expansion's copy of the project has a name of its own, so that it never opens the real saves (Assets/Editor/TestCopyLock.cs).
// That name must not be committed. Run before each commit from that copy: node unity/tools/test-name-check.mjs
import { execFileSync } from 'node:child_process';

const files = ['unity/AscendantDaoSteam/ProjectSettings/ProjectSettings.asset', 'unity/AscendantDaoSteam/Assets/Editor/ProjectSetup.cs'];
const bad = files.filter((f) => execFileSync('git', ['show', `:${f}`], { encoding: 'utf8', maxBuffer: 1e8 }).includes('expansion test'));
if (bad.length) { console.error(`Not to be committed, the test name is in it: ${bad.join(', ')}. Take it out with: git restore --staged <file>`); process.exit(1); }
console.log('The test name is in nothing that is staged.');
