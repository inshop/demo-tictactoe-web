// Structure check: folder size, subfolder size, file names and folder names
// under src/. Uses only Node built-ins. Limits match ARCHITECTURE.md and AGENTS.md.
import { readdirSync } from 'node:fs';
import { basename, extname, join, relative, sep } from 'node:path';

const SRC = 'src';
const MAX_FILES_PER_FOLDER = 12;
const MIN_FILES_PER_SUBFOLDER = 3;
const APP_LAYER = 'app';
const BANNED_FOLDER_NAMES = new Set(['utils', 'helpers', 'misc', 'common']);
// Next.js route file names are fixed by the framework, so they may repeat a folder.
const ROUTE_FILE_NAMES = new Set([
  'page',
  'layout',
  'loading',
  'error',
  'not-found',
  'template',
  'default',
  'route',
  'global-error',
  'middleware',
]);
const PRODUCT_FILE = /\.(ts|tsx|js|jsx|mjs|css)$/;
const TEST_FILE = /\.(test|spec)\./;

function isProductFile(name) {
  return PRODUCT_FILE.test(name) && !TEST_FILE.test(name);
}

// A subfolder is a folder below a layer folder (src/<layer>/<subfolder>).
// App Router route folders under src/app are exempt from the minimum.
function needsMinimumFiles(segments) {
  return segments.length >= 2 && segments[0] !== APP_LAYER;
}

function checkFolder(folder, files) {
  const violations = [];
  const segments = relative(SRC, folder).split(sep).filter(Boolean);
  const folderName = basename(folder);

  if (BANNED_FOLDER_NAMES.has(folderName)) {
    violations.push(`${folder}: folder name ${folderName} is not allowed`);
  }
  if (files.length > MAX_FILES_PER_FOLDER) {
    violations.push(
      `${folder}: ${files.length} product files, at most ${MAX_FILES_PER_FOLDER} allowed`,
    );
  }
  if (needsMinimumFiles(segments) && files.length < MIN_FILES_PER_SUBFOLDER) {
    violations.push(
      `${folder}: ${files.length} product files, at least ${MIN_FILES_PER_SUBFOLDER} required in a subfolder`,
    );
  }
  for (const file of files) {
    const name = basename(file, extname(file));
    if (name === folderName && !ROUTE_FILE_NAMES.has(name)) {
      violations.push(`${join(folder, file)}: file name repeats its folder`);
    }
  }
  return violations;
}

function walk(folder) {
  const entries = readdirSync(folder, { withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && isProductFile(entry.name))
    .map((entry) => entry.name);
  const subfolders = entries.filter((entry) => entry.isDirectory());
  return [
    ...checkFolder(folder, files),
    ...subfolders.flatMap((entry) => walk(join(folder, entry.name))),
  ];
}

const violations = walk(SRC);
for (const violation of violations) {
  console.error(violation);
}
process.exitCode = violations.length === 0 ? 0 : 1;
