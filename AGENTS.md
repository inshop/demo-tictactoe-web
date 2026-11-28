# AGENTS.md

Rules for every change to demo-tictactoe-web. Each is checked by a check or by a reviewer reading the diff. The layers and mechanisms are in [ARCHITECTURE.md](ARCHITECTURE.md). A change to a mechanism it describes goes into the one path the file names, and updates that section.

## Size and shape

- A product file has at most 400 counted lines. Blank lines and comments do not count.
- A function has complexity 20 at most.
- A folder holds at most 12 product files. Tests and fixtures do not count. Past that, split it into subfolders by responsibility.
- A subfolder holds at least 3 product files.
- A file is split before it passes about 85% of its limit. The split is a move-only change.
- Never squeeze code under a limit: no joined lines, no shortened names.
- A new responsibility goes in its own file, named for it, in the folder of that responsibility.
- A file name does not repeat its folder. No folder is named `utils`, `helpers`, `misc` or `common`.
- Search for an existing helper before writing one.
- Remove what a change leaves unused: a file, an export, an import, a comment.

## Tests

- Every task adds its own tests.
- A test fails when the change is reverted.
- A test checks behavior through the public interface. No private calls, no mock call counts, no large snapshots.
- Use fake time instead of sleeping.
- Product code never imports a test library.
- Never loosen, skip or delete a test, or raise a timeout or a retry count, to make a check pass.

## Changes

- Make the smallest change that does the task.
- Fix the cause, not the symptom.
- Write one general rule, with no special case for one input or one name.
- A capability goes away only when the task says so.
- No new dependency unless the task needs it.

## Code

- An external service sits behind an interface of its kind. Only `src/client` talks to the server. Tests replace it with a fake.
- Time, configuration and logs each go through one place. Configuration goes only through `src/config`.
- No value that belongs in the settings is written in the code.
- A secret is never logged, put in a URL or sent to the client.
- UI texts are in English.
- The server contract is `docs/protocol.md` of demo-tictactoe-server. Never guess it.

## Language

Code, comments and commit messages are in English.

## Checks

Run them in this order. CI (`.github/workflows/ci.yml`) and `.swarmloop.json` run the same commands.

1. `npm run format:check`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run knip`
5. `npm run structure`
6. `npm run test`
7. `npm run build`
8. `npm run smoke`
