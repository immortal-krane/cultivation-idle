---
name: ship-game
description: Release Ascendant Dao. Verify, commit, push to GitHub, deploy to Cloudflare Pages and check the live headers. With "itch", also build and test the itch zip. Use when the owner types /ship-game (or /ship-game itch) or says "push and deploy".
---
# Ship game

Arguments: $ARGUMENTS

Run these steps in order. Stop at the first real failure and tell the owner
what broke. Don't work around a failing step.

Follow the project's CLAUDE.md instructions. Keep reports concise and include
only relevant failure details.

## 1. Look at what's changing

- Run `git status --short` and `git diff --stat`.
- Review both `git diff` and `git diff --cached`.
- Inspect any untracked files that belong to this change before staging them.
- Check that nothing secret is included: no `sb_secret_`, `.env.local`,
  credentials, or API keys.
- Check that nothing from the story outline has crept into the game.
- Check for unpushed commits with `git log origin/main..HEAD`.

If there is nothing to commit and nothing unpushed:

- Without `itch`: report this and stop.
- With `itch`: skip steps 2–5 and continue to step 6.

If there are unpushed commits but nothing to commit, run verification and
skip the commit step before continuing to push and deploy.

## 2. Verify

Delegate to the `check-runner` agent. Give it the working directory
(`C:\Users\keife\Project\cultivation-idle`) and the exact command `npm run verify`, with
the timeout-rerun rules below. Wait for it to finish and report every stage passing before
continuing. Don't rerun a check it reported passing unless relevant files changed since.

If launched in the background, wait for completion and confirm its exit code
before committing, pushing, deploying, or starting the itch build. Starting
the command is not evidence that verification passed.

It can take about 20 minutes. Avoid frequent polling and repeated full-log
reads.

The machine is often overloaded. If something fails on a timeout, rerun
only that part with fewer workers before treating it as a real failure:

- Unit tests: `npx vitest run --maxWorkers=4`, or the affected test file.
- Playwright: `npx playwright test --workers=2 --last-failed`.

If it still fails, or fails on an assertion, stop and report it.

After a timeout retry passes, complete any remaining verification stages
that the original command did not reach. Every required stage must pass.

## 3. Commit

Skip this step if there is nothing to commit.

Commit only the files that belong to this change. Never run `git add -A`
blindly. Skip zips, `dist*` folders, test output, and unrelated changes.

Review the staged diff before committing.

Use a plain sentence title saying what changed for the player, followed by
a short body explaining what changed and why. Follow any attribution
requirements in the active instructions.

Confirm that the commit succeeded before continuing.

## 4. Push

Run `git push origin main`.

Confirm that it succeeded. Never force-push or bypass a rejected push.

## 5. Deploy the web build

Run `npm run deploy`, then `npm run headers`.

Wait for deployment to finish successfully before checking the headers.
The headers check must print `ALL_HEADERS_PRESENT`.

If Wrangler isn't logged in, tell the owner to run
`npx wrangler login` themselves, then stop.

## 6. itch, only with the `itch` argument

Delegate to the `itch-packager` agent. Give it the working directory
(`C:\Users\keife\Project\cultivation-idle`) and the exact command `npm run itch-check`.
Wait for it to finish successfully before reporting.

This builds, zips, and tests the itch build. Wait for completion and confirm
that the command passed.

Confirm that `ascendant-dao-itch.zip` exists and report its absolute path.

Never upload it. Uploading is the owner's job.
Never run `npm run itch-push`.

## 7. Report

Report briefly, in plain words:

- The commit title and hash, if a commit was created or pushed.
- The verification result, if verification ran.
- Whether deployment succeeded and the headers result, if deployment ran.
- For itch, the ZIP path and its test result.
- Anything rerun because of timeouts.
- Any failure and the step where work stopped.

Only claim that the web release is live at https://ascendantdao.com when
deployment and the live headers check succeeded during this run.
