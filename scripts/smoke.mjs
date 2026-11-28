// Smoke check: starts the built app the way a user will (next start) and
// checks that the home page answers 200. Uses only Node built-ins.
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3100;
const HOME_URL = `http://127.0.0.1:${PORT}/`;
const POLL_INTERVAL_MS = 500;
const TIMEOUT_MS = 30_000;
const REQUEST_TIMEOUT_MS = 2_000;

async function probe() {
  try {
    const response = await fetch(HOME_URL, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return { status: response.status };
  } catch (error) {
    return { error: String(error) };
  }
}

async function waitForHome(server) {
  const deadline = Date.now() + TIMEOUT_MS;
  let last = { error: 'no request made' };
  while (Date.now() < deadline && server.exitCode === null) {
    last = await probe();
    if (last.status === 200) {
      return last;
    }
    await sleep(POLL_INTERVAL_MS);
  }
  return last;
}

const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)],
  { stdio: 'inherit' },
);

try {
  const result = await waitForHome(server);
  if (result.status === 200) {
    console.log(`smoke: GET ${HOME_URL} answered 200`);
  } else {
    console.error(
      `smoke: GET ${HOME_URL} did not answer 200 (${result.status ?? result.error})`,
    );
    process.exitCode = 1;
  }
} finally {
  server.kill();
}
