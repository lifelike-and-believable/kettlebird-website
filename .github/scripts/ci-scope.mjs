// Which slow checks a pull request needs, from the files it changes. Used by build.yml and
// rfr-process.yml on pull requests only: a push to main always runs everything that runs there.
// Anything not named here as safe to skip runs, and so does everything if this script fails.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// Documents the site is never built from. docs/user is the site's online help, and the tutorial runner
// follows docs/tutorials. Some unit tests read other docs, so the unit tests run whatever changes.
const isPlainDoc = (path) =>
  (path.startsWith('docs/') && !path.startsWith('docs/user/') && !path.startsWith('docs/tutorials/')) ||
  ['README.md', 'CLAUDE.md', 'LICENSE'].includes(path);

const MUTATION_CONFIG = ['stryker.config.mjs', 'vitest.config.ts'];

// changes: [{ status, path }], with git's A, M, T and D. mutate: stryker.config.mjs's list.
// before(path): the file's text before the change.
export function scope(changes, mutate, before) {
  const folders = mutate.filter((glob) => !glob.startsWith('!')).map((glob) => glob.split('*')[0]);
  const isCovered = (path) => folders.some((folder) => path.startsWith(folder)) && !mutate.includes(`!${path}`);
  // A test that was already there can stop catching bugs when it changes. A new one can't.
  const canWeaken = ({ status, path }) =>
    status !== 'A' &&
    (path.startsWith('tests/fixtures/') ||
      (path.startsWith('tests/unit/') && folders.some((folder) => before(path).includes(folder))));
  return {
    browser: !changes.length || changes.some(({ path }) => !isPlainDoc(path)),
    mutation:
      !changes.length ||
      changes.some((change) => isCovered(change.path) || MUTATION_CONFIG.includes(change.path) || canWeaken(change)),
  };
}

// git diff --name-status -z writes: status, path, status, path, ...
export function parseChanges(output) {
  const parts = output.split('\0').filter(Boolean);
  return Array.from({ length: parts.length / 2 }, (_, i) => ({ status: parts[i * 2], path: parts[i * 2 + 1] }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // On a pull request the checkout is its merge commit, whose first parent is the base branch.
  const [base = 'HEAD^1', head = 'HEAD'] = process.argv.slice(2);
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const { default: stryker } = await import('../../stryker.config.mjs');
  const changes = parseChanges(git('diff', '--name-status', '--no-renames', '-z', base, head));
  const result = scope(changes, stryker.mutate, (path) => git('show', `${base}:${path}`));
  const lines = Object.entries(result).map(([name, needed]) => `${name}=${needed}\n`).join('');
  process.stdout.write(lines);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines);
}
