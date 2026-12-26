import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_URL = 'https://github.com/cahyadsn/serat-sandi.git';
const BRANCH = 'main';
const SKIP_NAMES = new Set(['.git', '.github', 'node_modules', 'dist']);

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const temp = mkdtempSync(join(tmpdir(), 'serat-compare-'));

function collect(base, dir = base, files = new Map()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_NAMES.has(entry.name) || entry.name.endsWith('.tsbuildinfo')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collect(base, full, files);
    else files.set(relative(base, full).split(sep).join('/'), full);
  }
  return files;
}

function cloneMain() {
  try {
    execFileSync('git', ['clone', '--depth', '1', '--quiet', '--branch', BRANCH, REPO_URL, temp], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
    return true;
  } catch (error) {
    console.error(
      error.code === 'ENOENT'
        ? 'Git tidak ditemukan. Pasang git untuk memakai skrip ini.'
        : 'Gagal mengunduh repo main.',
    );
    process.exitCode = 1;
    return false;
  }
}

function main() {
  try {
    if (!cloneMain()) return;

    const local = collect(root);
    const remote = collect(temp);
    const paths = Array.from(new Set([...local.keys(), ...remote.keys()])).sort();

    const localOnly = paths.filter((path) => local.has(path) && !remote.has(path));
    const remoteOnly = paths.filter((path) => remote.has(path) && !local.has(path));
    const changed = paths.filter(
      (path) =>
        local.has(path) &&
        remote.has(path) &&
        !readFileSync(local.get(path)).equals(readFileSync(remote.get(path))),
    );

    const sections = [
      ['Hanya di workspace', localOnly],
      [`Hanya di ${BRANCH}`, remoteOnly],
      ['Isi berbeda', changed],
    ].filter(([, list]) => list.length > 0);

    if (sections.length === 0) {
      console.log(`Workspace sama dengan ${BRANCH}.`);
      return;
    }

    for (const [title, list] of sections) {
      console.log(`${title} (${list.length}):`);
      for (const path of list) console.log(`  ${path}`);
    }
    const total = localOnly.length + remoteOnly.length + changed.length;
    console.log(`\nTotal berbeda: ${total} berkas.`);
    process.exitCode = 1;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

main();
