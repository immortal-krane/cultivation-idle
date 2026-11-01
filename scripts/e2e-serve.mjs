// Runs a Playwright suite's server command and marks it as this checkout's while it runs, so the
// configs can tell their own server from another checkout's (scripts/e2e-port.mjs).
//
//   node scripts/e2e-serve.mjs <port> "<command>"
//
// Playwright stops the server by killing the whole process tree, which leaves the mark behind; it
// names this process, so once the process is gone the mark no longer counts.
import { spawn } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { serverLock } from './e2e-port.mjs';

const [port, command] = process.argv.slice(2);
if (!port || !command) throw new Error('usage: node scripts/e2e-serve.mjs <port> "<command>"');

const lock = serverLock(Number(port));
writeFileSync(lock, JSON.stringify({ pid: process.pid, command }));
const child = spawn(command, { shell: true, stdio: 'inherit' });
child.on('exit', (code, signal) => {
  rmSync(lock, { force: true });
  process.exit(code ?? (signal ? 1 : 0));
});
