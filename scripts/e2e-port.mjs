// Which local port each Playwright suite serves the game on, and whether a server already on that
// port is this checkout's own.
//
// Every checkout (the main one and each .claude/worktrees/*) used to serve on the same fixed ports
// with reuseExistingServer on, so a run started while another checkout's was up silently tested
// that other build, then failed with ERR_CONNECTION_REFUSED when the other run ended and took its
// server with it (67 failures on 2026-10-31). Now:
//
//   - the main checkout keeps the old ports (4173, 4174, 4175, 4183);
//   - a git worktree gets its own block of ports, picked from its folder path;
//   - E2E_PORT_OFFSET=<n> adds n to every port, for when two worktrees happen to land on the same block;
//   - a server is reused only if scripts/e2e-serve.mjs started it from this checkout and it is
//     still running. Anything else on the port fails the run at once ("already used") instead of
//     being tested by mistake.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function isWorktree() {
  // A linked worktree's .git is a file pointing at the main repository; the main checkout's is a folder.
  try {
    return statSync(join(ROOT, '.git')).isFile();
  } catch {
    return false;
  }
}

function offset() {
  const forced = process.env.E2E_PORT_OFFSET;
  if (forced) return Number(forced);
  if (!isWorktree()) return 0;
  // 400 blocks of 20 from 20000 up: clear of the dev ports (5173, 5174) and Windows' dynamic range
  // (49152 up), and wide enough for every suite's base port (4173 to 4183) to sit in one block.
  const hash = createHash('sha1').update(ROOT.toLowerCase()).digest().readUInt32BE(0);
  return 16_000 + (hash % 400) * 20;
}

/** The port this checkout uses for a suite whose main-checkout port is `base`. */
export function checkoutPort(base) {
  return base + offset();
}

/** The itch suite's port. scripts/nest-itch.mjs bakes it into the frame before Playwright starts. */
export const ITCH_PORT = checkoutPort(4175);

/** The file scripts/e2e-serve.mjs writes while it serves on `port`. Ignored by git. */
export function serverLock(port) {
  return join(ROOT, `.e2e-server-${port}.json`);
}

/** True when the server on `port` was started from this checkout and is still running. */
export function ownsServer(port) {
  let pid;
  try {
    ({ pid } = JSON.parse(readFileSync(serverLock(port), 'utf8')));
  } catch {
    return false;
  }
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}
